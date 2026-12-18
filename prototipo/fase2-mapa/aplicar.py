import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf8').read()
z=open('/home/user/w/zonas.js',encoding='utf8').read()
anchor='<script>\nwindow.ARTE_PRONTO.then(()=>{'
assert s.count(anchor)==1 and 'Fase 2 del prototipo' not in s
s=s.replace(anchor,'<script>\n'+z+'</script>\n'+anchor)
reps=[
('if(s.destino&&!s.horas){pasar(TIEMPO.zona);cargando(MAPAS[s.destino].nombre,()=>entrarMapa(s.destino,s.llegada[0],s.llegada[1],s.destino==="pueblo"?"abajo":"arriba"));return}',
 'if(s.destino&&!s.horas){pasar(s.parte?TIEMPO.paso*4:TIEMPO.zona);cargando(MAPAS[s.destino].nombre,()=>entrarMapa(s.destino,s.llegada[0],s.llegada[1],s.dir||(s.destino==="pueblo"?"abajo":"arriba")));return}'),
('mapaAbierto=g.dataset.z;actualizarPanel()','mapaAbierto=mapaDeZona(g.dataset.z,E.mapa,E.visto);actualizarPanel()'),
('((MAPAS[id]||{}).spawns||[])','spawnsZona(id)'),
('$("ok").onclick=()=>{mapaAbierto=null;actualizarPanel()}}','$("ok").onclick=()=>{mapaAbierto=null;actualizarPanel()};document.querySelectorAll("[data-parte]").forEach(b=>b.onclick=()=>{mapaAbierto=b.dataset.parte;actualizarPanel()})}'),
('<div class="pergamino"><h2>${esc(m.nombre)}</h2><canvas id="mloc"','<div class="pergamino"><h2>${esc(m.nombre)}</h2>${navPartes(id,E.visto)}<canvas id="mloc"'),
(' const conPNG=ARTE.fondo_pueblo&&(typeof mapa==="undefined"||!mapa||["llanos","pueblo"].includes(mapa.zona));\n if(conPNG){x.drawImage(ARTE.fondo_pueblo,0,0,W_ESC,H_ESC);',
 ' const fz=typeof mapa!=="undefined"&&mapa&&mapa.fondo&&ARTE["fondo_"+mapa.fondo]; // zonas nuevas: fondo de combate propio (PNG de Alvaro)\n const conPNG=fz||ARTE.fondo_pueblo&&(typeof mapa==="undefined"||!mapa||["llanos","pueblo"].includes(mapa.zona));\n if(conPNG){x.drawImage(fz||ARTE.fondo_pueblo,0,0,W_ESC,H_ESC);'),
]
for a,b in reps:
  assert s.count(a)==1,a[:60]
  s=s.replace(a,b)
open(dst,'w',encoding='utf8').write(s)
a='\n// ---------- tiempo ----------'
t=s.replace(a,'\nwindow.__t={entrarMapa:(...q)=>entrarMapa(...q),get mapa(){return mapa},get ents(){return ents},usarSalida:x=>usarSalida(x),iniciarCombate:e=>iniciarCombate(e),get E(){return E},prepararMapa:id=>prepararMapa(id)};'+a,1)
open(dst.replace('index.html','test.html'),'w',encoding='utf8').write(t)
print('ok')
