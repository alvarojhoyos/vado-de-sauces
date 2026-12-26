# Tiñe arte/arbol/hoja_viva.png con el color de cada clase (arte/arbol/hoja_<clase>.png). Respeta contorno y rabillo.
# Uso, desde la raíz del repo: python3 herramientas/pintar_hojas.py
from PIL import Image
import re,colorsys
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
cols=dict(re.findall(r'(\w+):"(#\w{6})"',[l for l in open(R+'datos.js') if l.startswith('const COLOR_DON=')][0]))
cols['codice']='#f3e2b8'
src=Image.open(R+'arte/arbol/hoja_viva.png').convert('RGBA')
lum=lambda r,g,b:(.299*r+.587*g+.114*b)/255
verde=lambda r,g,b:g>=r*.95 and g>b and lum(r,g,b)>.22
ls=[lum(*p[:3]) for p in src.getdata() if p[3] and verde(*p[:3])];med=sum(ls)/len(ls)
for n,c in cols.items():
  base=[int(c[i:i+2],16) for i in (1,3,5)];im=src.copy();px=im.load()
  for y in range(im.height):
    for x in range(im.width):
      r,g,b,a=px[x,y]
      if not a or not verde(r,g,b):continue
      f=lum(r,g,b)/med*.88
      o=[v*f for v in base] if f<=1 else [v+(255-v)*min(1,f-1)*.7 for v in base]
      px[x,y]=tuple(min(255,int(v)) for v in o)+(a,)
  im.save(R+'arte/arbol/hoja_%s.png'%n)
print(len(cols),'hojas')
