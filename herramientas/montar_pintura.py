#!/usr/bin/env python3
"""Monta un mapa repintado entero a partir de sus trozos (1536x1152, solapados).

python3 herramientas/montar_pintura.py <id> <carpeta o zip con id_trozoN.png> [salida.jpg]
Iguala el tono entre trozos en las zonas solapadas y los une por la línea donde menos se nota.
Las esquinas salen del tamaño del mapa actual (arte/mapas/<id>.jpg). Después hay que mirarlo en el juego."""
import io, os, sys, zipfile
import numpy as np
from PIL import Image

def posiciones(total, trozo):
    n = 1 if total <= trozo else -(-(total - trozo) // 1024) + 1
    return [min(i * (1024 if trozo == 1536 else 768), total - trozo) for i in range(n)]

def blur(a, r):
    """media de caja dos veces, con los bordes repetidos"""
    for eje in (0, 1, 0, 1):
        pad = [(r + 1, r) if e == eje else (0, 0) for e in range(a.ndim)]
        c = np.cumsum(np.pad(a, pad, mode='edge'), axis=eje, dtype=np.float64)
        n = a.shape[eje]
        a = (c.take(range(2 * r + 1, 2 * r + 1 + n), eje) - c.take(range(n), eje)) / (2 * r + 1)
    return a.astype(np.float32)

def unir(a, b, ov):
    """une a (izquierda) y b (derecha) que comparten ov columnas"""
    d = b[:, :ov] - a[:, -ov:]
    bajo = blur(d, 40)
    t = np.linspace(0, 1, ov)[None, :, None]
    x, y = a[:, -ov:] + bajo * t, b[:, :ov] - bajo * (1 - t)
    # corte de menor diferencia, lejos de los bordes del solape
    e = np.abs(x - y).sum(2)
    m = ov // 8
    e[:, :m] += 1e4
    e[:, -m:] += 1e4
    ac = e.copy()
    for j in range(1, len(e)):
        p = ac[j - 1]
        ac[j] += np.minimum(p, np.minimum(np.r_[p[1:], 1e18], np.r_[1e18, p[:-1]]))
    corte = np.empty(len(e), int)
    corte[-1] = ac[-1].argmin()
    for j in range(len(e) - 2, -1, -1):
        i = corte[j + 1]
        lo = max(i - 1, 0)
        corte[j] = lo + ac[j, lo:i + 2].argmin()
    w = np.clip((np.arange(ov)[None, :] - corte[:, None]) / 8 + .5, 0, 1)[..., None]
    return np.concatenate([a[:, :-ov], x * (1 - w) + y * w, b[:, ov:]], 1)

def igualar_luz(s, actual):
    """curva (gamma) que deja la luz media como la del mapa actual, sin quemar blancos ni negros"""
    peso = np.array([.299, .587, .114], np.float32)
    meta = (np.asarray(Image.open(actual).convert('RGB'), np.float32) @ peso).mean()
    lo, hi = .6, 1.6
    for _ in range(20):
        g = (lo + hi) / 2
        lo, hi = (lo, g) if (255 * (s / 255) ** g @ peso).mean() < meta else (g, hi)
    print('gamma de luz', round(g, 2))
    return 255 * (s / 255) ** g

def montar(mid, origen, salida=None):
    destino = 'arte/mapas/%s.jpg' % mid
    W, H = Image.open(destino).size
    z = zipfile.ZipFile(origen) if origen.endswith('.zip') else None
    xs, ys = posiciones(W, 1536), posiciones(H, 1152)
    filas, n = [], 0
    for _ in ys:
        fila = []
        for _ in xs:
            n += 1
            nombre = '%s_trozo%d.png' % (mid, n)
            f = io.BytesIO(z.read(nombre)) if z else os.path.join(origen, nombre)
            fila.append(np.asarray(Image.open(f).convert('RGB').resize((1536, 1152), Image.LANCZOS), np.float32))
        filas.append(fila)
    # un mismo tono para todos: desplazamiento por trozo que mejor iguala los solapes
    T = [t for f in filas for t in f]
    pos = [(x, y) for y in ys for x in xs]
    A, B = [], []
    for i, (xi, yi) in enumerate(pos):
        for j, (xj, yj) in enumerate(pos[:i]):
            x0, y0, x1, y1 = max(xi, xj), max(yi, yj), min(xi, xj) + 1536, min(yi, yj) + 1152
            if x1 <= x0 or y1 <= y0:
                continue
            r = np.zeros(len(T))
            r[i], r[j] = 1, -1
            A.append(r)
            B.append(T[j][y0 - yj:y1 - yj, x0 - xj:x1 - xj].mean((0, 1)) - T[i][y0 - yi:y1 - yi, x0 - xi:x1 - xi].mean((0, 1)))
    if A:
        A.append(np.ones(len(T)))
        B.append(np.zeros(3))
        for t, o in zip(T, np.linalg.lstsq(np.array(A), np.array(B), rcond=None)[0]):
            t += o.astype(np.float32)
            print('ajuste de tono', np.round(o, 1))
    tiras = []
    for f in filas:
        s = f[0]
        for k in range(1, len(f)):
            s = unir(s, f[k], xs[k - 1] + 1536 - xs[k])
        tiras.append(s)
    s = tiras[0].transpose(1, 0, 2)
    for k in range(1, len(tiras)):
        s = unir(s, tiras[k].transpose(1, 0, 2), ys[k - 1] + 1152 - ys[k])
    s = s.transpose(1, 0, 2)
    s = igualar_luz(np.clip(s, 0, 255), destino)
    Image.fromarray(np.uint8(np.clip(s + .5, 0, 255))).save(salida or destino, quality=88)
    print(salida or destino, s.shape[1], s.shape[0])

if __name__ == '__main__':
    montar(*sys.argv[1:])
