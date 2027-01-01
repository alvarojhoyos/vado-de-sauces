#!/usr/bin/env python3
"""Une un mapa pintado ENTERO (sus 4 trozos, 1536x1152 en (0,0),(1024,0),(0,768),(1024,768)):
se usa la pintura tal cual, igualando el tono entre trozos y fundiendo lo que se solapa.
Los mapas de 44x44 van con 6 trozos, en (0,0),(1280,0),(0,832),(1280,832),(0,1664),(1280,1664).
Si no están todos los trozos, usa herramientas/pintar_mapa.py.

python3 herramientas/unir_mapa.py arte/mapas/<id>.jpg trozo1 trozo2 trozo3 trozo4 [trozo5 trozo6]"""
import sys
import numpy as np
from PIL import Image

n = len(sys.argv[2:])
if n not in (4, 6):
    sys.exit('hacen falta los 4 trozos (o los 6 de un mapa de 44x44)')
# (columnas, filas): paso entre trozos y lo que se solapan
XS, YS = ([0, 1024], [0, 768]) if n == 4 else ([0, 1280], [0, 832, 1664])
SX, SY = 1536 - XS[1], 1152 - YS[1]
ANCHO, ALTO = XS[-1] + 1536, YS[-1] + 1152
SITIOS = [(x, y) for y in YS for x in XS]


def rampa(n, solape, antes, despues):
    r = np.ones(n, np.float32)
    if antes:
        r[:solape] = np.linspace(0, 1, solape)
    if despues:
        r[-solape:] = np.linspace(1, 0, solape)
    return r


suma = np.zeros((ALTO, ANCHO, 3), np.float32)
peso = np.zeros((ALTO, ANCHO, 1), np.float32)
for i, ((x, y), ruta) in enumerate(zip(SITIOS, sys.argv[2:])):
    t = np.asarray(Image.open(ruta).convert('RGB').resize((1536, 1152)), np.float32)
    zona = peso[y:y + 1152, x:x + 1536, 0] > .05
    if zona.any():  # iguala el tono con lo ya puesto, medido donde se solapan
        ya = suma[y:y + 1152, x:x + 1536][zona] / peso[y:y + 1152, x:x + 1536][zona]
        t = np.clip(t + np.clip(np.median(ya - t[zona], axis=0), -30, 30), 0, 255)
    w = (rampa(1152, SY, y > 0, y < YS[-1])[:, None] * rampa(1536, SX, x > 0, x < XS[-1])[None, :])[..., None] + 1e-4
    suma[y:y + 1152, x:x + 1536] += t * w
    peso[y:y + 1152, x:x + 1536] += w
Image.fromarray((suma / peso + .5).astype(np.uint8)).save(sys.argv[1], quality=86)
