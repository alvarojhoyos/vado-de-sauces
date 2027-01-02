"""Monta las figuras del jugador dibujadas al doble de detalle (hojas de 1536x1024 del Taller, fondo amarillo).
Uso, desde la raíz del repo (necesita Pillow, numpy y scipy):
  python3 herramientas/montar_pj_hd.py <carpeta con las hojas originales>
Hojas: pjf_<g>_<cuerpo> (tres vistas), pjw_ y pjc_<g>_<cuerpo>_<dir> (caminar y correr), pjp_<g>_<capa> (peinado o barba),
pjg_<g>_<cuerpo>_<gesto>. El hombre humano se llama pj_calvo_m (vistas), pj_muestra_m (con el pelo corto) y pj_m_caminar_frente.
De cada figura salen el PNG normal y su _hd, colocados donde estaba el dibujo anterior, así que el juego no cambia medidas.
Lo que falte se queda como estaba y se avisa al final. Después hay que pasar dibujo_fino.apuntar (lo hace solo) y hacer_atlas.py."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.signal import fftconvolve
sys.path.insert(0, str(Path(__file__).resolve().parent))
from dibujo_fino import guardar, apuntar

ARTE = Path(__file__).resolve().parent.parent / "arte"
PJ, GE = ARTE / "personajes", ARTE / "gestos"
DIRS = ["frente", "lado", "espalda"]
RAZAS = "mediano enano halfling gnomo orco tiflin draconido".split()
GESTOS = "tajo mazazo estocada punetazo patada embate disparo conjuro".split()
PELOS = "corto largo melena coleta trenza mono rizado flequillo cresta".split()
faltan = []


def abrir(ruta):
    a = np.asarray(Image.open(ruta).convert("RGB").resize((1536, 1024))).astype(float)
    fondo = (a[..., 0] > 180) & (a[..., 1] > 180) & (a[..., 2] < 110)
    return a, fondo


def figura(a, fondo, zona):
    """La figura de esa zona (x0, y0, x1, y1): su trozo mayor y los sueltos cercanos. Devuelve (caja, máscara)."""
    x0, y0, x1, y1 = zona
    m = np.zeros(fondo.shape, bool); m[y0:y1, x0:x1] = ~fondo[y0:y1, x0:x1]
    lab, n = ndimage.label(m, np.ones((3, 3)))
    if not n: return None
    t = ndimage.sum(m, lab, range(1, n + 1)); grande = 1 + int(np.argmax(t))
    cerca = ndimage.binary_dilation(lab == grande, iterations=12)
    m = np.isin(lab, [i for i in range(1, n + 1) if t[i - 1] > 40 and cerca[lab == i].any()])
    ys, xs = np.nonzero(m)
    return (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1), m


def reducir(a, mascara, ox, oy, paso, w, h, dx, dy):
    """w x h píxeles al doble, tomando cuadrados de «paso» desde (ox, oy), puestos en (dx, dy)."""
    o = np.zeros((h, w, 2 and 4), np.uint8)
    H, W = mascara.shape
    for y in range(h):
        for x in range(w):
            X, Y = ox + (x - dx) * paso, oy + (y - dy) * paso
            xa, ya = int(np.floor(X)), int(np.floor(Y)); xb, yb = max(int(X + paso), xa + 1), max(int(Y + paso), ya + 1)
            if xa < 0 or ya < 0 or xb > W or yb > H: continue
            f = mascara[ya:yb, xa:xb].ravel()
            if f.mean() < .5: continue
            c = a[ya:yb, xa:xb].reshape(-1, 3)[f]
            _, k, n = np.unique(c // 20, axis=0, return_inverse=True, return_counts=True)
            o[y, x] = (*((np.median(c[k.ravel() == n.argmax()], 0) + c.mean(0)) / 2).astype(int), 255)
    return Image.fromarray(o)


def normal(hd):
    """El PNG de siempre a partir del doble: cada 2x2 con dos píxeles o más pintados, su color medio."""
    a = np.asarray(hd).astype(int); h, w = a.shape[0] // 2, a.shape[1] // 2
    b = a.reshape(h, 2, w, 2, 4).swapaxes(1, 2).reshape(h, w, 4, 4)
    n = (b[..., 3] > 127).sum(2)
    c = (b[..., :3] * (b[..., 3:] > 127)).sum(2) // np.maximum(n, 1)[..., None]
    o = np.dstack([c, np.full((h, w), 255)]).astype(np.uint8); o[n < 2] = 0
    return Image.fromarray(o)


def poner(hd, destino):
    normal(hd).save(destino)
    guardar(hd, destino.with_name(destino.stem + "_hd.png"))


def encajar(a, fondo, zona, antes):
    """La figura de la zona, al doble, con la altura, el centro y los pies del dibujo anterior «antes»."""
    f = figura(a, fondo, zona)
    if not f: return None
    (sx0, sy0, sx1, sy1), m = f
    bx0, by0, bx1, by1 = antes.getbbox()
    H = (by1 - by0) * 2; paso = (sy1 - sy0) / H; W = round((sx1 - sx0) / paso)
    lw, lh = antes.width * 2, antes.height * 2
    return reducir(a, m, sx0, sy0, paso, lw, lh, (bx0 + bx1) - W // 2, by0 * 2)


def vistas(hoja, bases):
    """Tres figuras en fila; «bases» son los PNG normales que había, en el orden de DIRS."""
    a, f = abrir(hoja)
    return [encajar(a, f, (i * 512, 0, i * 512 + 512, 1024), Image.open(b).convert("RGBA")) for i, b in enumerate(bases)]


def cuadros(hoja, bases):
    """Ocho figuras en dos filas de cuatro."""
    a, f = abrir(hoja)
    return [encajar(a, f, (i % 4 * 384, i // 4 * 512, i % 4 * 384 + 384, i // 4 * 512 + 512), Image.open(b).convert("RGBA")) for i, b in enumerate(bases)]


def hoja(nombre):
    p = ORIGEN / f"{nombre}.png"
    if p.exists(): return p
    faltan.append(nombre); return None


def capa(g, id_, con, calva, bases):
    """Lo que cambia entre la ficha con pelo y la calva, cerca de algo verde (el color marcador)."""
    A, B = abrir(con), abrir(calva)
    for i, d in enumerate(DIRS):
        antes = Image.open(bases[i]).convert("RGBA")
        zona = (i * 512, 0, i * 512 + 512, 1024)
        (x0, y0, x1, y1), m = figura(*B, zona)
        bx0, by0, bx1, by1 = antes.getbbox()
        paso = (y1 - y0) / ((by1 - by0) * 2); dx = (bx0 + bx1) - round((x1 - x0) / paso) // 2
        corta = lambda h: np.asarray(reducir(h[0], ~h[1], x0, y0, paso, 128, 160, dx, by0 * 2)).astype(int)
        p, q = corta(A), corta(B)
        cambia = (np.abs(p[..., :3] - q[..., :3]).sum(2) > 45) | (p[..., 3] != q[..., 3])
        verde = cambia & (p[..., 3] > 0) & (p[..., 1] > p[..., 0] + 10) & (p[..., 2] < p[..., 1] + 16)
        cerca = ndimage.binary_dilation(verde, np.ones((3, 3)), iterations=4)
        o = p.astype(np.uint8); o[~(cerca & cambia) | (p[..., 2] > p[..., 1] + 20)] = 0
        lab, n = ndimage.label(o[..., 3] > 0, np.ones((3, 3)))
        if n:
            t = ndimage.sum(o[..., 3] > 0, lab, range(1, n + 1))
            o[np.isin(lab, [k + 1 for k in range(n) if t[k] < 24])] = 0
        poner(Image.fromarray(o), PJ / f"capa_{id_}_{g}_mediano_{d}.png")


def cuerpo(g, c):
    base = [PJ / f"maniqui_{g}_{c}_{d}_0.png" for d in DIRS]
    v = hoja("pj_calvo_m" if (g, c) == ("m", "mediano") else f"pjf_{g}_{c}")
    if v:
        for hd, b in zip(vistas(v, base), base): poner(hd, b)
    for t, pref in (("a", "pjw"), ("c", "pjc")):
        for d in DIRS:
            s = hoja("pj_m_caminar_frente" if (g, c, t, d) == ("m", "mediano", "a", "frente") else f"{pref}_{g}_{c}_{d}")
            if not s: continue
            destinos = [PJ / f"maniqui_{g}_{c}_{d}_{t}{k}.png" for k in range(8)]
            r = cuadros(s, destinos)
            for hd, b in zip(r, destinos): poner(hd, b)
            if t == "a":  # el paso, para el código de dos cuadros: el de piernas más abiertas
                paso = max(r, key=lambda im: np.ptp(np.nonzero(np.asarray(im)[136:154, :, 3].any(0))[0]))
                poner(paso, PJ / f"maniqui_{g}_{c}_{d}_1.png")
    for gesto in GESTOS:
        s = hoja(f"pjg_{g}_{c}_{gesto}")
        if not s: continue
        destinos = [GE / f"gesto_{g}_{c}_{gesto}_{k}.png" for k in range(8)]
        for hd, b in zip(cuadros(s, destinos), destinos): poner(hd, b)


def casar(plantilla, masc, marco):
    """Dónde cae «plantilla» (con su máscara) en «marco»: la diferencia de color más pequeña, sin salirse."""
    I = np.asarray(marco).astype(float); I = I[..., :3] * (I[..., 3:] > 127) - 255 * (I[..., 3:] <= 127)
    M = masc[::-1, ::-1].astype(float); e = 0
    for k in range(3):
        T = plantilla[..., k] * masc
        e = e + fftconvolve(I[..., k] ** 2, M, "valid") - 2 * fftconvolve(I[..., k], T[::-1, ::-1], "valid") + (T ** 2).sum()
    y, x = np.unravel_index(np.argmin(e), e.shape)
    return x, y


def gestos_oreja(g, c, humano, parche):
    """Los gestos de elfo y semielfo: los del humano con las orejas de lado, puestas donde quede la cabeza en cada cuadro."""
    x0, y0, x1, _ = humano.getbbox()
    caja = (x0, y0, x1, y0 + 40)
    t = np.asarray(humano.crop(caja)).astype(float)
    for gesto in GESTOS:
        for k in range(8):
            origen = GE / f"gesto_{g}_mediano_{gesto}_{k}_hd.png"
            if not origen.exists(): continue
            q = Image.open(origen).convert("RGBA")
            x, y = casar(t[..., :3], t[..., 3] > 127, q)
            capa_ = Image.new("RGBA", q.size); capa_.paste(parche, (int(x) - x0, int(y) - y0))
            a, o = np.array(q), np.array(capa_)
            o[(a[..., 3] > 0) & (a[..., 2] > a[..., 0].astype(int) + 25)] = 0  # la manga delante tapa la oreja
            q.alpha_composite(Image.fromarray(o))
            poner(q, GE / f"gesto_{g}_{c}_{gesto}_{k}.png")


def orejas(g, c):
    """Elfo y semielfo: el cuerpo humano nuevo con sus orejas, en cada cuadro, donde quede la coronilla."""
    ficha = hoja(f"pjf_{g}_{c}")
    if not ficha or not (PJ / f"maniqui_{g}_{c}_frente_0.png").exists(): return
    base = [PJ / f"maniqui_{g}_mediano_{d}_0_hd.png" for d in DIRS]
    if not all(b.exists() for b in base): return
    elfo = vistas(ficha, [PJ / f"maniqui_{g}_mediano_{d}_0.png" for d in DIRS])
    alto = lambda im: im.getbbox()[1]
    centro = lambda im: (lambda b: (b[0] + b[2]) // 2)(im.crop((0, alto(im), im.width, alto(im) + 12)).getbbox())
    parches, h_lado = {}, None
    for d, e, b in zip(DIRS, elfo, base):
        h = Image.open(b).convert("RGBA")
        # primero se casan las dos cabezas por la coronilla, que está por encima de las orejas
        x0, y0, x1, _ = h.getbbox(); t = np.asarray(h.crop((x0, y0, x1, y0 + 16))).astype(float)
        x, y = casar(t[..., :3], t[..., 3] > 127, e.crop((0, 0, e.width, h.height // 2)))
        e = e.transform(e.size, Image.AFFINE, (1, 0, int(x) - x0, 0, 1, int(y) - y0))
        E, H = np.asarray(e).astype(int), np.asarray(h).astype(int)
        cambia = (np.abs(E - H).sum(2) > 60) & (E[..., 3] > 0)
        cambia[:y0 + 12] = False; cambia[y0 + 44:] = False
        lab, n = ndimage.label(ndimage.binary_closing(cambia, np.ones((3, 3))), np.ones((3, 3)))
        t = ndimage.sum(cambia, lab, range(1, n + 1))
        orejas_ = np.isin(lab, [i for i in range(1, n + 1) if t[i - 1] >= (t.max() if d == "lado" else max(t.max() / 3, 8))])
        orejas_ = ndimage.binary_dilation(ndimage.binary_fill_holes(orejas_), np.ones((3, 3))) & (E[..., 3] > 0)
        parche = Image.fromarray(np.where(orejas_[..., None], E, 0).astype(np.uint8))
        cx, cy = centro(h), alto(h)
        parches[d] = parche
        if d == "lado": h_lado = h
        for f in ["0", "1"] + [t + str(k) for t in "ac" for k in range(8)]:
            origen = PJ / f"maniqui_{g}_mediano_{d}_{f}_hd.png"
            if not origen.exists(): continue
            q = Image.open(origen).convert("RGBA")
            q.alpha_composite(Image.new("RGBA", q.size)); capa_ = Image.new("RGBA", q.size)
            capa_.paste(parche, (centro(q) - cx, alto(q) - cy)); q.alpha_composite(capa_)
            poner(q, PJ / f"maniqui_{g}_{c}_{d}_{f}.png")
    gestos_oreja(g, c, h_lado, parches["lado"])


def craneo(im):
    """Centro, coronilla y ancho del cráneo: la piel de la cabeza, sin contar cuernos ni orejas."""
    a = np.asarray(im).astype(int)
    piel = (a[..., 3] > 0) & (a[..., 0] > 110) & (a[..., 0] > a[..., 1] + 15) & (a[..., 1] > a[..., 2] - 8)
    lab, n = ndimage.label(ndimage.binary_opening(piel, np.ones((3, 3))), np.ones((3, 3)))
    cajas, t = ndimage.find_objects(lab), np.bincount(lab.ravel())
    cabeza = min((i for i in range(1, n + 1) if t[i] > 150), key=lambda i: cajas[i - 1][0].start)
    m = lab == cabeza; top = cajas[cabeza - 1][0].start
    xs = np.nonzero(m[top + 10:top + 14])[1]
    return (xs.min() + xs.max()) / 2, top, xs.max() - xs.min() + 1


def ojos(im):
    """Fila de los ojos: lo blanco rodeado de piel en la cabeza, contada desde la coronilla."""
    a = np.asarray(im).astype(int)
    _, top, _ = craneo(im)
    blanco = (a[..., 3] > 0) & (a[..., :3].min(2) > 140) & (a[..., :3].max(2) - a[..., :3].min(2) < 60)
    piel = (a[..., 3] > 0) & (a[..., 0] > 110) & (a[..., 0] > a[..., 1] + 15) & (a[..., 2] < a[..., 1] + 8)
    m = blanco & np.roll(piel, 3, 0) & np.roll(piel, -4, 0)
    m[:top + 10] = False; m[top + 45:] = False
    ys = np.nonzero(m)[0]
    return np.median(ys) - top if len(ys) else None


def capas_razas(g, c):
    """Los peinados y barbas del humano, llevados a la cabeza de la raza y a su tamaño, dejando fuera cuernos y orejas."""
    sube = 0
    for d in DIRS:
        hb, rb = PJ / f"maniqui_{g}_mediano_{d}_0_hd.png", PJ / f"maniqui_{g}_{c}_{d}_0_hd.png"
        if not (hb.exists() and rb.exists()): continue
        h, r = Image.open(hb).convert("RGBA"), Image.open(rb).convert("RGBA")
        (hx, hy, hw), (rx, ry, rw) = craneo(h), craneo(r)
        k = min(max(rw / hw, .85), 1.25)
        if d == "frente" and None not in (eh := ojos(h), er := ojos(r)): sube = int(min(max(round(er - eh * k), -6), 0))
        ry += sube  # las cabezas chatas tienen los ojos más arriba: el pelo sube con ellos
        llevar = lambda im: im.transform(im.size, Image.AFFINE, (1 / k, 0, hx - rx / k, 0, 1 / k, hy - ry / k), Image.NEAREST)
        H, R = np.asarray(llevar(h)).astype(int), np.asarray(r).astype(int)
        fuera = (R[..., 3] > 0) & ~ndimage.binary_dilation(H[..., 3] > 0) & (R[..., 2] <= R[..., 0] + 25)
        fuera[int(ry) + 36:] = False
        if c in ("enano", "halfling"): fuera[:] = False
        for capa_ in PJ.glob(f"capa_*_{g}_mediano_{d}_hd.png"):
            o = np.array(llevar(Image.open(capa_).convert("RGBA")))
            q = fuera.copy()
            if "_barba_" in capa_.name and d == "lado": q[int(ry) + 26:] = False
            o[q] = 0
            poner(Image.fromarray(o), PJ / capa_.name.replace(f"_{g}_mediano_{d}_hd", f"_{g}_{c}_{d}"))


def pelo_corto_entero():
    """La figura entera del hombre de pelo corto (pj_m_mediano_ovalado_corto_*): el cuerpo nuevo con su pelo."""
    for d in DIRS:
        pelo = PJ / f"capa_pelo_corto_m_mediano_{d}_hd.png"; q = PJ / f"maniqui_m_mediano_{d}_0_hd.png"
        if not (pelo.exists() and q.exists()): continue
        P, Q = Image.open(pelo).convert("RGBA"), Image.open(q).convert("RGBA")
        punto = lambda im: (lambda y: ((lambda b: (b[0] + b[2]) // 2)(im.crop((0, y, im.width, y + 12)).getbbox()), y))(im.getbbox()[1])
        qx, qy = punto(Q)
        for f in ["0", "1"] + [t + str(k) for t in "ac" for k in range(8)]:
            m = PJ / f"maniqui_m_mediano_{d}_{f}_hd.png"
            destino = PJ / f"pj_m_mediano_ovalado_corto_{d}_{f}.png"
            if not (m.exists() and destino.exists()): continue
            o = Image.open(m).convert("RGBA"); mx, my = punto(o)
            c = Image.new("RGBA", o.size); c.paste(P, (mx - qx, my - qy)); o.alpha_composite(c)
            poner(o, destino)


def main(origen):
    global ORIGEN
    ORIGEN = Path(origen)
    for g in "mf":
        for c in RAZAS: cuerpo(g, c)
        base = [PJ / f"maniqui_{g}_mediano_{d}_0.png" for d in DIRS]
        calva = ORIGEN / ("pj_calvo_m.png" if g == "m" else "pjf_f_mediano.png")
        for tipo, id_ in [("pelo", k) for k in PELOS] + ([("barba", "corta"), ("barba", "larga")] if g == "m" else []):
            s = hoja("pj_muestra_m" if (g, id_) == ("m", "corto") else f"pjp_{g}_{tipo}_{id_}")
            if s and calva.exists(): capa(g, f"{tipo}_{id_}", s, calva, base)
        for c in ("elfo", "semielfo"): orejas(g, c)
        for c in "enano halfling gnomo orco tiflin elfo semielfo".split(): capas_razas(g, c)
    pelo_corto_entero()
    print("apuntados en lista.js:", apuntar())
    print("faltan:", len(faltan), faltan[:40])


if __name__ == "__main__":
    main(sys.argv[1])
