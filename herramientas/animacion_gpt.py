"""Animaciones de cuerpo dibujadas por GPT sobre una guía de PixelLab (hoja de 1536x1024, 4x2 cuadros, fondo amarillo). Uso, desde la raíz del repo:
  python3 -I herramientas/animacion_gpt.py guia <g> <cuerpo> <a|c> <dir> hoja.png      los 8 cuadros de caminar (a) o correr (c), para que GPT dibuje encima
  python3 -I herramientas/animacion_gpt.py quieto <g> <cuerpo> hoja.png                la figura de lado repetida 8 veces, para los gestos de combate
  python3 -I herramientas/animacion_gpt.py ficha <g> <cuerpo> hoja.png                 las tres vistas quietas
  python3 -I herramientas/animacion_gpt.py maniqui <g> <cuerpo> carpeta                saca maniqui_<g>_<cuerpo>_* de ficha.png, caminar-<dir>.png y correr-<dir>.png
  python3 -I herramientas/animacion_gpt.py capa <g> <cuerpo> <pelo|barba> <id> con.png sin.png   la capa de un peinado o barba: lo que cambia entre dos fichas de tres vistas
  python3 -I herramientas/animacion_gpt.py gestos <g> <cuerpo> carpeta salida          saca los 8 gestos (<gesto>.png) y da la orden de gestos.py
No redibuja: cada píxel del juego toma el color más repetido de su cuadrado, en la misma rejilla de la guía. Después, hacer_atlas.py."""
import sys, os, numpy as np
from PIL import Image

W, H, AMARILLO = 1536, 1024, (255, 255, 0)
DIRS = ["frente", "lado", "espalda"]
GESTOS = "tajo mazazo estocada punetazo patada embate disparo conjuro".split()
sprite = lambda g, c, d, f: Image.open(f"arte/personajes/maniqui_{g}_{c}_{d}_{f}.png").convert("RGBA")
# esquina de cada figura en la hoja: (celda), escala, lienzo y línea de pies
celda = lambda i, e, w, pies: (i % 4 * 384 + 192 - w * e // 2, i // 4 * 512 + 496 - (pies + 1) * e)
vista = lambda i: (i * 512 + 256 - 320, 100)

def poner(ims, e, sitio, sal):
    h = Image.new("RGB", (W, H), AMARILLO)
    for i, im in enumerate(ims):
        s = im.resize((im.width * e, im.height * e), Image.NEAREST); h.paste(s, sitio(i), s)
    h.save(sal); print(sal)

def abrir(ruta):
    im = Image.open(ruta).convert("RGB"); assert im.size == (W, H), f"{ruta} mide {im.size} y debería medir {W}x{H}"
    a = np.asarray(im).astype(int); return a, (a[..., 0] > 185) & (a[..., 1] > 185) & (a[..., 2] < 120)

def reducir(a, fondo, ox, oy, e, w, h, lim):
    """Una figura de w x h píxeles del juego; lim = columnas de su casilla, para no coger nada de la vecina."""
    o = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        for x in range(w):
            X, Y = ox + x * e, oy + y * e
            if Y < 0 or Y + e > H or X < lim[0] or X + e > lim[1]: continue
            s = (slice(Y + 1, Y + e - 1), slice(X + 1, X + e - 1)); f = fondo[s].ravel()
            if f.mean() >= .5: continue
            c = a[s].reshape(-1, 3)[~f]; v, k, n = np.unique(c // 20, axis=0, return_inverse=True, return_counts=True)
            o[y, x] = (*np.median(c[k.ravel() == n.argmax()], 0).astype(int), 255)
    return sin_motas(o)

def sin_motas(o):
    """Fuera los trozos sueltos de menos de 6 píxeles."""
    m = o[..., 3] > 0
    while m.any():
        g = []; pila = [tuple(np.argwhere(m)[0])]; m[pila[0]] = False
        while pila:
            y, x = pila.pop(); g.append((y, x))
            for j in range(max(0, y - 1), min(m.shape[0], y + 2)):
                for i in range(max(0, x - 1), min(m.shape[1], x + 2)):
                    if m[j, i]: m[j, i] = False; pila.append((j, i))
        if len(g) < 6:
            for p in g: o[p] = 0
    return Image.fromarray(o)

def hoja(ruta, e=6, w=64, h=80, pies=76):
    a, f = abrir(ruta); r = [reducir(a, f, *celda(i, e, w, pies), e, w, h, (i % 4 * 384, i % 4 * 384 + 384)) for i in range(8)]
    for i, im in enumerate(r):
        b = im.getbbox(); assert b, f"{ruta}: el cuadro {i + 1} está vacío"
        if b[0] == 0 or b[2] == w: print(f"ojo: {ruta}, el cuadro {i + 1} llega al borde del lienzo")
    return r

def maniqui(g, c, dir_):
    a, f = abrir(f"{dir_}/ficha.png")
    for i, d in enumerate(DIRS):
        base = f"arte/personajes/maniqui_{g}_{c}_{d}"; reducir(a, f, *vista(i), 10, 64, 80, (i * 512, i * 512 + 512)).save(f"{base}_0.png")
        for t, n in (("a", "caminar"), ("c", "correr")):
            r = hoja(f"{dir_}/{n}-{d}.png")
            for k, im in enumerate(r): im.save(f"{base}_{t}{k}.png")
            if t == "a": max(r, key=lambda im: np.ptp(np.nonzero(np.asarray(im)[68:77, :, 3].any(0))[0])).save(f"{base}_1.png")  # paso, para el código de dos cuadros

def capa(g, c, tipo, id_, con, sin):
    """Lo que cambia entre la ficha con pelo y la calva, a dos píxeles o menos de algo verde (el color marcador del pelo)."""
    A, B = abrir(con), abrir(sin)
    for i, d in enumerate(DIRS):
        p, q = (np.asarray(reducir(*h, *vista(i), 10, 64, 80, (i * 512, i * 512 + 512))).astype(int) for h in (A, B))
        cambia = (np.abs(p[..., :3] - q[..., :3]).sum(2) > 45) | (p[..., 3] != q[..., 3])
        cerca = cambia & (p[..., 3] > 0) & (p[..., 1] > p[..., 0] + 10) & (p[..., 2] < p[..., 1] + 16)
        for _ in range(2):
            n = np.pad(cerca, 1); cerca = np.any([n[1 + y:81 + y, 1 + x:65 + x] for y in (-1, 0, 1) for x in (-1, 0, 1)], 0)
        o = p.astype(np.uint8); o[~(cerca & cambia) | (p[..., 2] > p[..., 1] + 20)] = 0  # sin trozos de la túnica azul
        sin_motas(o).save(f"arte/personajes/capa_{tipo}_{id_}_{g}_{c}_{d}.png")

def main(m, g, c, *r):
    if m == "guia": poner([sprite(g, c, r[1], f"{r[0]}{i}") for i in range(8)], 6, lambda i: celda(i, 6, 64, 76), r[2])
    elif m == "quieto": poner([sprite(g, c, "lado", 0)] * 8, 5, lambda i: celda(i, 5, 64, 76), r[0])
    elif m == "ficha": poner([sprite(g, c, d, 0) for d in DIRS], 10, vista, r[0])
    elif m == "maniqui": maniqui(g, c, r[0])
    elif m == "capa": capa(g, c, *r)
    elif m == "gestos":
        for n in GESTOS:
            os.makedirs(f"{r[1]}/{n}", exist_ok=True)
            for k, im in enumerate(hoja(f"{r[0]}/{n}.png", 5, 76, 96, 92)): im.save(f"{r[1]}/{n}/{k}.png")
        q = Image.new("RGBA", (76, 96)); q.paste(sprite(g, c, "lado", 0), (6, 16)); q.save(f"{r[1]}/east.png")
        print("python3 -I herramientas/gestos.py", g, c, f"{r[1]}/east.png", *(f"{n}={r[1]}/{n}" for n in GESTOS))
    else: sys.exit(__doc__)

if __name__ == "__main__": main(*sys.argv[1:])
