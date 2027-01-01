#!/usr/bin/env python3
"""Une un mapa pintado ENTERO (sus 4 trozos, 1536x1152 en (0,0),(1024,0),(0,768),(1024,768)):
se usa la pintura tal cual, igualando el tono entre trozos y fundiendo lo que se solapa.
Si no están los 4 trozos, usa herramientas/pintar_mapa.py.

python3 herramientas/unir_mapa.py arte/mapas/<id>.jpg trozo1 trozo2 trozo3 trozo4"""
import sys
import numpy as np
from PIL import Image

SITIOS = [(0, 0), (1024, 0), (0, 768), (1024, 768)]


def rampa(n, solape, antes, despues):
    r = np.ones(n, np.float32)
    if antes:
        r[:solape] = np.linspace(0, 1, solape)
    if despues:
        r[-solape:] = np.linspace(1, 0, solape)
    return r


suma = np.zeros((1920, 2560, 3), np.float32)
peso = np.zeros((1920, 2560, 1), np.float32)
for i, ((x, y), ruta) in enumerate(zip(SITIOS, sys.argv[2:6])):
    t = np.asarray(Image.open(ruta).convert('RGB').resize((1536, 1152)), np.float32)
    zona = peso[y:y + 1152, x:x + 1536, 0] > .05
    if zona.any():  # iguala el tono con lo ya puesto, medido donde se solapan
        ya = suma[y:y + 1152, x:x + 1536][zona] / peso[y:y + 1152, x:x + 1536][zona]
        t = np.clip(t + np.clip(np.median(ya - t[zona], axis=0), -30, 30), 0, 255)
    w = (rampa(1152, 384, i >= 2, i < 2)[:, None] * rampa(1536, 512, i % 2 == 1, i % 2 == 0)[None, :])[..., None] + 1e-4
    suma[y:y + 1152, x:x + 1536] += t * w
    peso[y:y + 1152, x:x + 1536] += w
Image.fromarray((suma / peso + .5).astype(np.uint8)).save(sys.argv[1], quality=86)
