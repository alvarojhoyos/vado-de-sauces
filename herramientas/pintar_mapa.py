#!/usr/bin/env python3
"""Monta el fondo pintado de un mapa: solo se pega de la pintura lo que cambió respecto a la guía
(el relieve); el suelo sigue siendo el del juego, así no hay cambios de tono entre trozos.

python3 herramientas/pintar_mapa.py guia.png arte/mapas/<id>.jpg trozo.png:0,0 [otro.png:1024,0 ...]
Un argumento +x,y,ancho,alto (en casillas) pega a la fuerza ese trozo, si quedó algo del dibujo viejo.
(la esquina de cada trozo va en píxeles de la guía; los trozos miden 1536x1152 en ella)
Además imprime por filas qué casillas quedaron pintadas (#), para calcar el paso."""
import os, sys
from PIL import Image, ImageChops, ImageFilter, ImageStat

def arena(im):
    r, g, b = im.filter(ImageFilter.GaussianBlur(3)).split()
    calido = ImageChops.subtract(r, b).point(lambda v: 255 if v > 60 else 0)
    return ImageChops.darker(calido, g.point(lambda v: 255 if 90 < v < 150 else 0))


guia = Image.open(sys.argv[1]).convert('RGB')
# BASE=png: pegar sobre una captura más nueva que la guía que se le dio a quien pintó
fin, total = Image.open(os.environ['BASE']).convert('RGB') if os.environ.get('BASE') else guia.copy(), Image.new('L', guia.size, 0)
fuerza = [tuple(int(v) * 64 for v in a[1:].split(',')) for a in sys.argv[3:] if a[0] == '+']
for arg in [a for a in sys.argv[3:] if a[0] != '+']:
    ruta, esquina = arg.rsplit(':', 1)
    x, y = map(int, esquina.split(','))
    t = Image.open(ruta).convert('RGB').resize((1536, 1152))
    base = guia.crop((x, y, x + 1536, y + 1152))
    # borroso, para que un corrimiento de 1-2 px en la textura del suelo no cuente como cambio
    r, g, b = ImageChops.difference(t.filter(ImageFilter.GaussianBlur(7)), base.filter(ImageFilter.GaussianBlur(7))).split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), b)
    # crece desde los cambios fuertes hacia los flojos que los tocan: así los matices del suelo o del camino no cuentan
    peq = (384, 288)
    # donde había camino de arena y sigue habiendo camino, se queda el del juego
    ambos = ImageChops.darker(arena(t), arena(base))
    m = ImageChops.subtract(m, ambos)
    flojo = m.point(lambda v: 255 if v > 11 else 0).resize(peq)
    sem = m.point(lambda v: 255 if v > 45 else 0).filter(ImageFilter.MinFilter(7)).resize(peq)
    while True:
        mas = ImageChops.darker(sem.filter(ImageFilter.MaxFilter(3)), flojo)
        if ImageChops.difference(mas, sem).getbbox() is None:
            break
        sem = mas
    # tapa los huecos: paredes pintadas que se parecen a la pared que ya dibujaba el juego
    sem = sem.filter(ImageFilter.MaxFilter(27)).filter(ImageFilter.MinFilter(27))
    m = ImageChops.subtract(sem.resize((1536, 1152)).point(lambda v: 255 if v > 127 else 0), ambos)
    # quita motas sueltas, ensancha el borde y lo funde
    m = m.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(31)).filter(ImageFilter.GaussianBlur(5))
    for fx, fy, fw, fh in fuerza:  # casillas que se pegan sí o sí
        m.paste(255, (fx - x, fy - y, fx - x + fw, fy - y + fh))
    # iguala el tono del suelo pintado con el del juego, medido donde no hay relieve
    suelo = m.point(lambda v: 255 if v == 0 else 0)
    suelo = ImageChops.subtract(suelo, arena(base))
    dif = [a - b for a, b in zip(ImageStat.Stat(base, suelo).median, ImageStat.Stat(t, suelo).median)]
    t = Image.merge('RGB', [c.point(lambda v, d=d: v + d) for c, d in zip(t.split(), dif)])
    print('ajuste de tono', ruta.split('/')[-1], dif)
    fin.paste(t, (x, y), m)
    total.paste(255, (x, y), m.point(lambda v: 255 if v > 127 else 0))
fin.save(sys.argv[2], quality=86)
total.save(os.environ.get('MASCARA', '/tmp/mascara.png'))
for j, f in enumerate(range(0, guia.height, 64)):
    print('%2d ' % j + ''.join('#' if total.crop((i, f, i + 64, f + 64)).resize((1, 1), Image.BOX).getpixel((0, 0)) > 110 else '.'
                                for i in range(0, guia.width, 64)))
