"""Hace los dibujos finos (<nombre>_hd.png, el doble de píxeles) de criaturas que ya están en el juego, desde el original grande del Taller.
Uso, desde la raíz del repo (necesita Pillow, numpy y scipy):
  python3 herramientas/dibujo_fino.py <carpeta con los originales> [especie ...]
Cada figura cae justo donde está en el PNG normal, así que el juego no cambia ninguna medida.
No escribe el fino si el original ya no es el del juego (otra silueta) o si apenas se notaría.
También apunta los finos en arte/lista.js. Después hay que pasar hacer_atlas.py."""
import re, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

MON = Path(__file__).resolve().parent.parent / "arte" / "monstruos"
IGUAL = 0.80   # parecido mínimo de la silueta con la del PNG normal (1 = idéntica)
GANA = 0.26    # diferencia mínima con el normal agrandado para que valga la pena


def figuras(a, n):
    """Las n figuras del original (fondo magenta), de izquierda a derecha, cada una con sus trozos sueltos cercanos."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    puro = (r > 185) & (b > 185) & (g < 75)  # el fondo; lo rosado solo es fondo si lo toca (así no se borran los morados del dibujo)
    fig = ~(puro | (r - g > 60) & (b - g > 60) & (abs(r - b) < 70) & ndimage.binary_dilation(puro, np.ones((3, 3)), 3))
    et, k = ndimage.label(fig, np.ones((3, 3)))
    if not k: return []
    area = np.bincount(et.ravel()); area[0] = 0
    caj = ndimage.find_objects(et)
    orden = [i for i in np.argsort(area)[::-1] if area[i] > a.shape[0] * a.shape[1] / 40000]
    ppal = orden[:n]
    grupos = {i: [i] for i in ppal}; cajas = {i: caj[i - 1] for i in ppal}
    hueco = lambda p, q: max(max(p[0].start, q[0].start) - min(p[0].stop, q[0].stop), max(p[1].start, q[1].start) - min(p[1].stop, q[1].stop), 0)
    for i in orden[n:]:
        d = min(ppal, key=lambda p: hueco(cajas[p], caj[i - 1]))
        if hueco(cajas[d], caj[i - 1]) <= a.shape[1] / 60:
            grupos[d].append(i); p, q = cajas[d], caj[i - 1]
            cajas[d] = tuple(slice(min(p[e].start, q[e].start), max(p[e].stop, q[e].stop)) for e in (0, 1))
    return [(cajas[i], np.isin(et[cajas[i]], grupos[i])) for i in sorted(ppal, key=lambda i: cajas[i][1].start + cajas[i][1].stop)]


def reducir(a, m, w, h):
    """Mitad color más repetido de cada bloque (conserva líneas y ojos), mitad promedio (suaviza el ruido)."""
    H, W = m.shape
    red = lambda z: np.asarray(Image.fromarray(z.astype(np.float32), "F").resize((w, h), Image.BOX))
    al = red(m * 1.0); s = al >= 0.5
    prom = np.sqrt(np.clip(np.stack([red((a[..., i] / 255) ** 2 * m) for i in range(3)], -1) / np.maximum(al, 1e-3)[..., None], 0, 1)) * 255
    p = np.pad(prom, ((1, 1), (1, 1), (0, 0)), "edge"); ps = np.pad(s * 1.0, 1); num = den = 0
    for dy in range(3):
        for dx in range(3):
            g = ps[dy:dy + h, dx:dx + w, None]; num = num + p[dy:dy + h, dx:dx + w] * g; den = den + g
    prom = np.clip(prom + 0.5 * (prom - num / np.maximum(den, 1)), 0, 255)
    dentro = ps[:-2, 1:-1] * ps[2:, 1:-1] * ps[1:-1, :-2] * ps[1:-1, 2:]
    filo = (dentro < 1) & s; prom[filo] = prom[filo] * .6 + np.array([26, 15, 12]) * .4  # la silueta conserva su contorno oscuro
    out = np.zeros((h, w, 4), np.uint8); bw, bh = W / w, H / h
    for y, x in zip(*np.where(s)):
        Y, X = slice(int((y + .15) * bh), max(int((y + .15) * bh) + 1, int(np.ceil((y + .85) * bh)))), slice(int((x + .15) * bw), max(int((x + .15) * bw) + 1, int(np.ceil((x + .85) * bw))))
        q = a[Y, X][m[Y, X]]
        if len(q):
            k = (q // 16).astype(int) @ [256, 16, 1]; v, c = np.unique(k, return_counts=True); moda = q[k == v[c.argmax()]].mean(0)
        else: moda = prom[y, x]
        out[y, x, :3] = (moda + prom[y, x]) / 2; out[y, x, 3] = 255
    r, g, b = (out[..., i].astype(int) for i in range(3)); rosa = filo & (r - g > 60) & (b - g > 60) & (abs(r - b) < 70)
    out[rosa, :3] = (26, 20, 16)
    return out


def encajar(m, n):
    """Escala y sitio (en píxeles finos) con que la silueta m del original cae mejor sobre la n del PNG normal."""
    g = n.repeat(2, 0).repeat(2, 1); ys, xs = np.where(g); et, _ = ndimage.label(m, np.ones((3, 3))); t = np.bincount(et.ravel()); t[0] = 0
    cy, cx = np.where(et == t.argmax()); eg, _ = ndimage.label(g, np.ones((3, 3))); t = np.bincount(eg.ravel()); t[0] = 0; gy, gx = np.where(eg == t.argmax())
    im = Image.fromarray(m.astype(np.float32), "F"); mejor = (0,)
    base = [np.ptp(a) / np.ptp(b) for a, b in ((gy, cy), (gx, cx), (ys, np.where(m)[0]), (xs, np.where(m)[1]))]
    for k in sorted({round(b * f, 4) for b in base for f in (.97, .985, 1, 1.015, 1.03)}):
        w, h = round(m.shape[1] * k), round(m.shape[0] * k); q = np.asarray(im.resize((w, h), Image.BOX)) >= .5
        qy = round(gy.max() - cy.max() * k); qx = [round((gx.min() + gx.max()) / 2 - (cx.min() + cx.max()) / 2 * k), round(gx.min() - cx.min() * k), round(gx.max() - cx.max() * k)]
        for oy in range(qy - 2, qy + 3):
            for ox in sorted({x + d for x in qx for d in (-2, -1, 0, 1, 2)}):
                z = np.zeros_like(g); pega(z, q, ox, oy); u = (z & g).sum() / (z | g).sum()
                if u > mejor[0]: mejor = (u, w, h, ox, oy)
    return mejor


def pega(lienzo, f, ox, oy):
    H, W = lienzo.shape[:2]; h, w = f.shape[:2]; x0, y0, x1, y1 = max(ox, 0), max(oy, 0), min(ox + w, W), min(oy + h, H)
    if x1 > x0 and y1 > y0: lienzo[y0:y1, x0:x1] = f[y0 - oy:y1 - oy, x0 - ox:x1 - ox]


def especie(esp, original):
    """[(png normal, dibujo fino, parecido de la silueta, ganancia)]; la ganancia es la diferencia con el normal agrandado, sobre el contraste del dibujo."""
    nom = sorted(p for p in MON.glob(f"{esp}_*_[01].png") if re.fullmatch(re.escape(esp) + r"_(frente|lado)_[01]\.png", p.name))
    a = np.asarray(Image.open(original).convert("RGB")).astype(float); fs = figuras(a, len(nom)); res = []
    if len(fs) != len(nom): return [(p, None, 0, 0) for p in nom]
    for p, (c, m) in zip(nom, fs):
        n = np.asarray(Image.open(p).convert("RGBA")); u, w, h, ox, oy = encajar(m, n[..., 3] > 127)
        o = np.zeros((n.shape[0] * 2, n.shape[1] * 2, 4), np.uint8); pega(o, reducir(a[c], m, w, h), ox, oy)
        g = n.repeat(2, 0).repeat(2, 1); amb = (o[..., 3] > 0) & (g[..., 3] > 127)
        res.append((p, o, u, np.abs(o[amb, :3].astype(float) - g[amb, :3]).mean() / g[amb, :3].std()))
    return res


if __name__ == "__main__":
    orig = {re.sub(r"_(frente|lado)_0$", "", p.stem): p for p in sorted(Path(sys.argv[1]).rglob("*.png"))}
    quiero = sys.argv[2:] or sorted(orig)
    hechos = 0
    for e in quiero:
        r = especie(e, orig[e]); vale = all(o is not None and u >= IGUAL for _, o, u, _ in r) and max(d for *_, d in r) >= GANA  # las dos posturas o ninguna
        for p, o, igual, dif in r:
            print(f"{'fino ' if vale else 'FUERA'} {p.stem} silueta {igual:.2f} ganancia {dif:.2f}")
            if vale: Image.fromarray(o).save(p.with_name(p.stem + "_hd.png"), optimize=True); hechos += 1
    lista = MON.parent / "lista.js"; t = lista.read_text(encoding="utf-8"); puestos = set(re.findall(r'"([^"]+)"', t))
    nuevos = [r for r in sorted("monstruos/" + p.name for p in MON.glob("*_hd.png")) if r not in puestos]
    if nuevos:
        i = t.rindex("]"); lista.write_text(t[:i].rstrip().rstrip(",") + ",\n" + "".join(f' "{r}",\n' for r in nuevos) + t[i:], encoding="utf-8")
    print(hechos, "dibujos finos;", len(nuevos), "nuevos en lista.js")
