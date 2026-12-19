"""Capas de cabeza (pelo, barba, rostro) dibujadas por ChatGPT sobre el maniquí de PixelLab.

1) plantilla: python3 -I herramientas/capas_chatgpt.py plantilla <g> <cuerpo> salida.png
   Junta la cabeza del maniquí quieto (arte/personajes/maniqui_<g>_<cuerpo>_<frente|lado|espalda>_0.png)
   en una hoja de 1536x1024: tres cajas con marco magenta, cada píxel del juego = 11x11. Se adjunta a ChatGPT.
2) sacar: python3 -I herramientas/capas_chatgpt.py sacar <g> <cuerpo> <tipo> <id> imagen_de_chatgpt.png
   Busca los tres marcos, vuelve a 11 px por píxel (color más repetido de cada celda), se queda con lo que
   ChatGPT añadió o cambió respecto al maniquí y escribe arte/personajes/capa_<tipo>_<id>_<g>_<cuerpo>_<dir>.png.
   Con tipo "pelo" también separa lo que queda tapado por el cuerpo en ..._detras.png (melenas vistas de frente).
No redibuja: solo reduce, alinea y recorta. Revisar el resultado a ojo con la vista que escribe junto a la imagen."""
import sys, numpy as np
from PIL import Image

DIRS = ["frente", "lado", "espalda"]
E, CA, AR = 11, 40, 3            # escala, caja de 40x40 píxeles del juego, filas sobre la coronilla
FONDO, MARCO = (32, 32, 36), (255, 0, 255)
W, H = 1536, 1024
X0 = [(W - 3 * CA * E) // 4 * (i + 1) + i * CA * E for i in range(3)]
Y0 = (H - CA * E) // 2
CONTORNO = (0x1a, 0x14, 0x10)

def maniqui(g, c, d): return np.asarray(Image.open(f"arte/personajes/maniqui_{g}_{c}_{d}_0.png").convert("RGBA"))

def caja(a):
    """Ventana de 40x40 sobre la cabeza: devuelve (x, y) de su esquina en el sprite de 64x80."""
    t = np.nonzero(a[..., 3].any(1))[0].min(); xs = np.nonzero(a[t:t + 6, :, 3].any(0))[0]
    return int(round((xs.min() + xs.max()) / 2)) - CA // 2, t - AR

def recorte(a, x, y):
    out = np.zeros((CA, CA, 4), np.uint8); H_, W_ = a.shape[:2]
    for j in range(CA):
        for i in range(CA):
            if 0 <= y + j < H_ and 0 <= x + i < W_: out[j, i] = a[y + j, x + i]
    return out

def plantilla(g, c, sal):
    im = Image.new("RGB", (W, H), FONDO); px = np.array(im)
    for k, d in enumerate(DIRS):
        a = maniqui(g, c, d); r = recorte(a, *caja(a)); x0 = X0[k]
        px[Y0 - 6:Y0 + CA * E + 6, x0 - 6:x0 + CA * E + 6] = MARCO
        px[Y0:Y0 + CA * E, x0:x0 + CA * E] = FONDO
        for j in range(CA):
            for i in range(CA):
                if r[j, i, 3] > 128: px[Y0 + j * E:Y0 + (j + 1) * E, x0 + i * E:x0 + (i + 1) * E] = r[j, i, :3]
    Image.fromarray(px).save(sal); print("plantilla", sal)

def marcos(px):
    """Interior de las tres cajas: entre los lados verticales y las bandas horizontales del marco magenta."""
    m = (px[..., 0] > 200) & (px[..., 1] < 80) & (px[..., 2] > 200)
    grupos = lambda v: [g for g in np.split(v, np.nonzero(np.diff(v) > 1)[0] + 1) if len(g)]
    cols = grupos(np.nonzero(m.sum(0) > m.shape[0] * 0.2)[0]); filas = grupos(np.nonzero(m.sum(1) > m.shape[1] * 0.4)[0])
    assert len(cols) == 6 and len(filas) == 2, f"no encuentro los 3 marcos ({len(cols)} lados, {len(filas)} bandas)"
    return [(cols[2 * k][-1] + 1, filas[0][-1] + 1, cols[2 * k + 1][0], filas[1][0]) for k in range(3)]

def reducir(px, b):
    x0, y0, x1, y1 = b; cw, ch = (x1 - x0) / CA, (y1 - y0) / CA; out = np.zeros((CA, CA, 3), np.int16)
    for j in range(CA):
        for i in range(CA):
            cel = px[int(y0 + (j + .25) * ch):int(y0 + (j + .75) * ch), int(x0 + (i + .25) * cw):int(x0 + (i + .75) * cw)].reshape(-1, 3)
            v, n = np.unique(cel // 8, axis=0, return_counts=True); out[j, i] = v[n.argmax()] * 8 + 4
    return out

def dist(a, b): return np.abs(a.astype(np.int16) - np.asarray(b, np.int16)).sum(-1)

def sacar(g, c, tipo, id_, ruta):
    px = np.asarray(Image.open(ruta).convert("RGB")).astype(np.int16)
    for k, (d, b) in enumerate(zip(DIRS, marcos(px))):
        a = maniqui(g, c, d); cx, cy = caja(a); r = reducir(px, b); fondo = dist(r, FONDO) < 40
        # alinear: el desplazamiento (±2) que deja menos celdas distintas del maniquí
        mejor = None
        for oy in range(-2, 3):
            for ox in range(-2, 3):
                m = recorte(a, cx + ox, cy + oy); op = m[..., 3] > 128
                dif = (op != ~fondo) | (op & (dist(r, m[..., :3]) > 60))
                if mejor is None or dif.sum() < mejor[0]: mejor = (dif.sum(), ox, oy, dif, op)
        _, ox, oy, dif, op = mejor
        capa = np.zeros((80, 64, 4), np.uint8); detras = capa.copy()
        cuerpo = a[..., 3] > 128
        for j, i in zip(*np.nonzero(dif & ~fondo)):
            y, x = cy + oy + j, cx + ox + i
            if not (0 <= y < 80 and 0 <= x < 64): continue
            col = CONTORNO if r[j, i].max() < 50 else tuple(r[j, i])
            capa[y, x] = (*col, 255)
        if tipo == "pelo" and d == "frente":
            # pelo por debajo de los hombros que cae sobre el cuerpo: va detrás (lo que tapa el cuerpo no se ve)
            hombro = np.nonzero(cuerpo.any(1))[0].min() + 22
            detras[hombro:] = capa[hombro:]; capa[hombro:][cuerpo[hombro:]] = 0
        base = f"arte/personajes/capa_{tipo}_{id_}_{g}_{c}_{d}"
        Image.fromarray(capa).save(base + ".png")
        if detras[..., 3].any(): Image.fromarray(detras).save(base + "_detras.png")
        vista = Image.alpha_composite(Image.fromarray(detras), Image.fromarray(a)); vista = Image.alpha_composite(vista, Image.fromarray(capa))
        vista.resize((64 * 6, 80 * 6), Image.NEAREST).save(base.replace("arte/personajes/", "/tmp/vista_") + ".png")
        print(d, "desplazamiento", (ox, oy), "píxeles", int(capa[..., 3].astype(bool).sum()))

if __name__ == "__main__":
    a = sys.argv[1:]
    plantilla(*a[1:4]) if a[0] == "plantilla" else sacar(*a[1:6])
