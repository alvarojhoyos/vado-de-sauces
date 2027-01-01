"""Reduce una hoja de ChatGPT (3 filas frente/lado/espalda x 2 cuadros, fondo oscuro) a 6 PNG de 64x80.
Uso: python3 -I herramientas/reducir_hoja.py hoja.png prefijo carpeta_salida [escala] [pies_y]
La escala es cuántos píxeles de la hoja forman un píxel del sprite. Pies en y=76, cabeza centrada en x=32.
No redibuja nada: reduce, quita el fondo y pone el contorno en #1a1410."""
import sys, numpy as np
from collections import deque
from PIL import Image

def celdas(im):
    """Cajas de las 6 figuras: 3 bandas horizontales y, en cada una, la mitad izquierda y la derecha."""
    mx = im.max(2); fg = mx > 70; H, W = fg.shape
    out = []
    for r in range(3):
        band = fg[r*H//3:(r+1)*H//3]
        for c in range(2):
            sub = band[:, c*W//2:(c+1)*W//2]; ys, xs = np.nonzero(sub)
            out.append((c*W//2 + xs.min(), r*H//3 + ys.min(), c*W//2 + xs.max() + 1, r*H//3 + ys.max() + 1))
    return out

def reducir(im, caja, s):
    x0, y0, x1, y1 = caja; m = int(2*s)
    x0, y0, x1, y1 = x0 - m, y0 - m, x1 + m, y1 + m
    w, h = round((x1 - x0)/s), round((y1 - y0)/s)
    px = np.zeros((h, w, 3), np.uint8); claro = np.zeros((h, w), bool); somb = np.zeros((h, w), bool); oscuro = np.zeros((h, w), bool)
    for j in range(h):
        for i in range(w):
            b = im[int(y0 + j*s):int(y0 + (j+1)*s), int(x0 + i*s):int(x0 + (i+1)*s)].reshape(-1, 3)
            q = (b >> 4).astype(int); k = q[:, 0]*256 + q[:, 1]*16 + q[:, 2]
            v, n = np.unique(k, return_counts=True); moda = b[k == v[n.argmax()]].mean(0)
            px[j, i] = moda.round(); mxb = b.max(1)
            rel = (mxb - b.min(1)) / np.maximum(mxb, 1)
            sat = mxb - b.min(1); tenue = (mxb < 115) & (((sat >= 14) & (sat < 50)) | ((rel >= .1) & (rel < .42)))  # resplandor del fondo: apagado y poco teñido (las botas son gris neutro)
            claro[j, i] = ((mxb > 70) & ~tenue).mean() > .5
            oscuro[j, i] = moda.max() < 70
    # contorno: bloques oscuros pegados a la figura; luego todo lo que el fondo no alcanza es figura
    fig = claro.copy()
    vec = np.zeros_like(claro)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            vec |= np.roll(np.roll(claro, dy, 0), dx, 1)
    borde = vec & oscuro & ~claro
    pared = fig | borde; fondo = np.zeros_like(fig); cola = deque()
    for j in range(h):
        for i in range(w):
            if (j in (0, h-1) or i in (0, w-1)) and not pared[j, i]: fondo[j, i] = True; cola.append((j, i))
    while cola:
        j, i = cola.popleft()
        for dj, di in ((1,0),(-1,0),(0,1),(0,-1)):
            a, b = j+dj, i+di
            if 0 <= a < h and 0 <= b < w and not fondo[a, b] and not pared[a, b]: fondo[a, b] = True; cola.append((a, b))
    mask = ~fondo
    # huecos cercados (nuca oscura entre pelo y hombros): figura arriba y abajo, cerca
    def hay(m, dy, dx, r):  # ¿hay figura a menos de r píxeles en esa dirección? (sin dar la vuelta al borde)
        o = np.zeros_like(m); H, W = m.shape
        for k in range(1, r+1):
            sy, sx = dy*k, dx*k
            o[max(0,-sy):H-max(0,sy), max(0,-sx):W-max(0,sx)] |= m[max(0,sy):H-max(0,-sy), max(0,sx):W-max(0,-sx)]
        return o
    pm = px.max(2).astype(int); rel = (pm - px.min(2)) / np.maximum(pm, 1)
    noresp = (pm < 30) | (rel >= .42)  # casi negro o sombra con color; el resplandor es apagado y poco teñido
    hueco = ~mask & oscuro & noresp & hay(mask, 1, 0, 6) & hay(mask, -1, 0, 6)
    mask |= hueco
    # agujeros pequeños rodeados por los cuatro lados (sombras del pelo)
    for _ in range(2):
        mask |= ~mask & hay(mask, 1, 0, 3) & hay(mask, -1, 0, 3) & hay(mask, 0, 1, 3) & hay(mask, 0, -1, 3)
    # huecos totalmente encerrados por la figura (no tocan el fondo exterior)
    fuera = np.zeros_like(mask); fuera[0, :] = fuera[-1, :] = fuera[:, 0] = fuera[:, -1] = True
    fuera &= ~mask
    while True:
        n = fuera.copy()
        n[1:] |= fuera[:-1]; n[:-1] |= fuera[1:]; n[:, 1:] |= fuera[:, :-1]; n[:, :-1] |= fuera[:, 1:]
        n &= ~mask
        if (n == fuera).all(): break
        fuera = n
    mask = ~fuera
    rgba = np.zeros((h, w, 4), np.uint8); rgba[..., :3] = px; rgba[..., 3] = mask*255
    rgba[mask & (pm < 70) & ((rel < .35) | (pm < 30))] = (0x1a, 0x14, 0x10, 255)  # contorno; las sombras con color se quedan
    return rgba

def colocar(spr, pies=76):
    a = spr[..., 3] > 0; ys, xs = np.nonzero(a); top, bot = ys.min(), ys.max()
    cab = a[top:top + max(4, (bot - top)//5)]; cx = np.nonzero(cab)[1].mean()
    out = np.zeros((80, 64, 4), np.uint8)
    dy = pies - bot; dx = int(round(32 - cx))
    for y, x in zip(ys, xs):
        Y, X = y + dy, x + dx
        if 0 <= Y < 80 and 0 <= X < 64: out[Y, X] = spr[y, x]
    return out

if __name__ == "__main__":
    hoja, pref, dest = sys.argv[1:4]; s = float(sys.argv[4]) if len(sys.argv) > 4 else 5.5
    im = np.asarray(Image.open(hoja).convert("RGB")).astype(np.int32)
    nombres = [f"{d}_{f}" for d in ("frente", "lado", "espalda") for f in (0, 1)]
    for caja, n in zip(celdas(im), nombres):
        Image.fromarray(colocar(reducir(im, caja, s)), "RGBA").save(f"{dest}/{pref}_{n}.png")
