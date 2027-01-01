"""Pasa un personaje de PixelLab (rotaciones + GIF de caminar/correr) a los PNG de 64x80 del juego.
Uso: python3 -I herramientas/pixellab.py config.json
config.json: {"prefijo": "pj_m_mediano_ovalado_corto", "salida": "arte/personajes", "alto": 71,
              "rot": {"frente": "south.png", "lado": "east.png", "espalda": "north.png"},
              "anim": {"a": {"frente": "walk_south.gif", ...}, "c": {"frente": "run_south.gif", ...}}}
Salida: <prefijo>_<dir>_0.png (quieto), _1.png (paso, para el código viejo), _a0.._a7 (caminar), _c0.._c7 (correr).
Escala con vecino más cercano hasta "alto" píxeles (pies en y=76, cabeza centrada en x=32). No redibuja nada."""
import sys, json, numpy as np
from PIL import Image, ImageSequence

PIES = 76

def cuadros(ruta):
    im = Image.open(ruta)
    return [f.convert("RGBA").copy() for f in ImageSequence.Iterator(im)] if getattr(im, "n_frames", 1) > 1 else [im.convert("RGBA")]

def escalar(im, k):
    if abs(k - 1) < 1e-3: return im
    return im.resize((round(im.width * k), round(im.height * k)), Image.NEAREST)

def caja(ims):
    """Línea de pies común (la suela más baja) y centro horizontal: de la cabeza si es un solo cuadro,
    de todo lo que ocupa la animación si son varios (el mismo para todos, así no tiembla y cabe en 64)."""
    y1 = max(np.nonzero(np.asarray(i)[..., 3].any(1))[0].max() for i in ims)
    if len(ims) > 1:
        x = np.concatenate([np.nonzero(np.asarray(i)[..., 3].any(0))[0] for i in ims])
        return y1, (x.min() + x.max() + 1) / 2
    a = np.asarray(ims[0])[..., 3] > 0; top = np.nonzero(a.any(1))[0].min()
    hx = np.nonzero(a[top:top + 10].any(0))[0]
    return y1, (hx.min() + hx.max() + 1) / 2

def colocar(ims, k):
    ims = [escalar(i, k) for i in ims]; y1, cx = caja(ims); out = []
    for i in ims:
        c = Image.new("RGBA", (64, 80)); c.paste(i, (int(round(32 - cx)), PIES - y1), i)
        out.append(c)
    return out

def main(cfg):
    sal, pre = cfg["salida"], cfg["prefijo"]
    alto0 = max(np.ptp(np.nonzero(np.asarray(Image.open(r).convert("RGBA"))[..., 3].any(1))[0]) + 1 for r in cfg["rot"].values())
    k = cfg.get("alto", alto0) / alto0; hechos = []
    for d, r in cfg["rot"].items():
        im, = colocar([Image.open(r).convert("RGBA")], k); im.save(f"{sal}/{pre}_{d}_0.png"); hechos.append(f"{pre}_{d}_0")
    for t, por_dir in cfg.get("anim", {}).items():
        for d, g in por_dir.items():
            fr = colocar(cuadros(g), k)
            for n, im in enumerate(fr): im.save(f"{sal}/{pre}_{d}_{t}{n}.png"); hechos.append(f"{pre}_{d}_{t}{n}")
            if t == "a":  # cuadro de paso para el código que solo sabe de 0/1: el de piernas más abiertas
                ab = [np.ptp(np.nonzero(np.asarray(f)[PIES - 8:PIES + 1, :, 3].any(0))[0]) for f in fr]
                fr[int(np.argmax(ab))].save(f"{sal}/{pre}_{d}_1.png"); hechos.append(f"{pre}_{d}_1")
    print(f"escala {k:.3f} (de {alto0} a {round(alto0 * k)} px)"); print("\n".join(hechos))

if __name__ == "__main__":
    main(json.load(open(sys.argv[1])))
