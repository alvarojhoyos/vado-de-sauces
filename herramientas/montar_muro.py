#!/usr/bin/env python3
"""Monta muros con relieve sobre el fondo de un mapa a partir de un trozo pintado por el Taller.
python3 herramientas/montar_muro.py base.png|jpg pintura.png salida.jpg fila:x0-x1:esc,esc ...
Del trozo salen un tramo liso de muro y una escalera; se repiten en cada muro (fila = casilla de arriba,
x0-x1 = columnas de muro, esc = primera columna de cada escalera de 2). El resto del mapa no cambia."""
import sys
from PIL import Image, ImageDraw
T, M = 64, 28
base = Image.open(sys.argv[1]).convert('RGB')
t = Image.open(sys.argv[2]).convert('RGB').resize((1536, 1152))
liso = t.crop((340, 576, 1320, 706))      # muro sin escalera, 2 casillas de alto
esc = t.crop((178, 566, 340, 722))        # escalera con sus muretes
hueco = Image.new('L', esc.size, 255)      # arriba, entre muretes, se ve el suelo del mapa
ImageDraw.Draw(hueco).rectangle((34, 0, esc.width - 35, 22), fill=0)
funde = Image.new('L', liso.size, 255)
for i in range(16):
    ImageDraw.Draw(funde).line([(i, 0), (i, liso.height)], fill=16 * i)
for muro in sys.argv[4:]:
    fila, cols, escs = muro.split(':')
    x0, x1 = (int(v) for v in cols.split('-'))
    y, ini, fin = int(fila) * T, x0 * T, (x1 + 1) * T
    # borra el borde que dejó el muro viejo arriba y abajo con el suelo de una casilla más allá
    for a, de in ((y - M, y - M - T), (y + 2 * T, y + 3 * T)):
        base.paste(base.crop((ini, de, fin, de + M)), (ini, a))
    capa = base.crop((ini, y, fin, y + liso.height))
    for k, x in enumerate(range(0, fin - ini, liso.width - 16)):
        capa.paste(liso, (x, 0), funde if k else None)
    base.paste(capa, (ini, y))
    # sombra al pie, sobre el suelo del juego
    pie = y + liso.height
    for i in range(24):
        f = .5 + .5 * i / 24
        linea = base.crop((ini, pie + i, fin, pie + i + 1)).point(lambda v, f=f: int(v * f))
        base.paste(linea, (ini, pie + i))
    for e in escs.split(','):
        base.paste(esc, ((int(e) + 1) * T - esc.width // 2, y - 10), hueco)
    if x0:  # remate donde el muro no llega al borde del mapa
        base.paste(esc.crop((0, 0, 34, esc.height)), (ini - 4, y - 10))
base.save(sys.argv[3], quality=90)
