"""Reutiliza las animaciones de un personaje base de PixelLab con la cabeza de otro (misma ropa y cuerpo).
Uso: python3 -I herramientas/cambiar_cabeza.py config.json
config.json: {"base": "carpeta/rotations del personaje animado", "nuevo": "carpeta/rotations del personaje nuevo",
              "gifs": {"south": ["walk.gif", "run.gif"], "east": [...], "north": [...]}, "salida": "carpeta"}
En cada cuadro busca la cabeza del base (las primeras FILAS filas desde la coronilla), la borra y pega la del nuevo.
Escribe un PNG animado por GIF en "salida", listos para herramientas/pixellab.py. No redibuja nada.
Límite: el pelo que cae más abajo de FILAS (melenas hasta los hombros) no se copia; revisar a ojo."""
import sys, os, json, numpy as np
from PIL import Image, ImageSequence

FILAS = 21

def A(im): return np.asarray(im.convert("RGBA")).astype(np.int16)
def top(a): return np.nonzero(a[..., 3].any(1))[0].min()
def centro(a, t, n=10):
    c = np.nonzero(a[t:t + n, :, 3].any(0))[0]; return (c.min() + c.max()) / 2

def cambiar(fr, bh, nh, dx):
    full = np.zeros((fr.shape[0] + 20, fr.shape[1] + 20, 4), np.int16); full[10:-10, 10:-10] = fr
    t = top(full); x0 = int(centro(full, t) - centro(bh, 0)); best = None; ma = bh[..., 3] > 0
    for y in range(t - 2, t + 4):
        for x in range(x0 - 4, x0 + 5):
            sub = full[y:y + FILAS, x:x + bh.shape[1]]
            if sub.shape[:2] != bh.shape[:2]: continue
            m = ma & (sub[..., 3] > 0)
            if not m.any(): continue
            d = np.abs(sub[..., :3] - bh[..., :3]).sum(2)[m].mean() + 200 * (ma != (sub[..., 3] > 0)).mean()
            if best is None or d < best[0]: best = (d, y, x)
    _, y, x = best
    full[y:y + FILAS, x:x + bh.shape[1]][ma] = 0
    for yy, xx in zip(*np.nonzero(nh[..., 3] > 0)):
        X = x + xx + dx
        if 0 <= X < full.shape[1]: full[y + yy, X] = nh[yy, xx]
    return Image.fromarray(full[10:-10, 10:-10].astype(np.uint8))

def main(c):
    os.makedirs(c["salida"], exist_ok=True)
    for d, gifs in c["gifs"].items():
        b = A(Image.open(f'{c["base"]}/{d}.png')); n = A(Image.open(f'{c["nuevo"]}/{d}.png'))
        bh = b[top(b):top(b) + FILAS]; nh = n[top(n):top(n) + FILAS]
        bx = np.nonzero(bh[..., 3].any(0))[0]; nx = np.nonzero(nh[..., 3].any(0))[0]
        dx = int(round((bx.min() + bx.max()) / 2 - (nx.min() + nx.max()) / 2))
        for g in gifs:
            im = Image.open(g); fr = [cambiar(A(f), bh, nh, dx) for f in ImageSequence.Iterator(im)]
            sal = f'{c["salida"]}/{os.path.splitext(os.path.basename(g))[0]}.png'  # PNG animado: conserva la transparencia
            fr[0].save(sal, save_all=True, append_images=fr[1:], duration=im.info.get("duration", 100), loop=0)
            print(d, os.path.basename(g), len(fr))

if __name__ == "__main__":
    main(json.load(open(sys.argv[1])))
