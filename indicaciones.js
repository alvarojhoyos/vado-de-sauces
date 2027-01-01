// Indicaciones de un encargo: por dónde se va andando hasta las criaturas (o los objetos que sueltan) que pide.
const zonaDe=id=>{const a=aldeaDeMapa(id),A=a&&ALDEAS[a];return A&&[...(A.mapas.aldea||[]),...(A.mapas.edificios||[])].includes(id)?A.nombre:String(MAPAS[id].nombre).split(" · ")[0]};
// Rumbo de un borde del mapa.
const ladoDe=(s,M)=>s.y<=0?"al norte":s.y+(s.h||1)>=M.h?"al sur":s.x<=0?"al oeste":s.x+(s.w||1)>=M.w?"al este":"";
// Camino más corto (en mapas) desde donde estás hasta alguno de los destinos: lista de pasos [mapa, lado].
function caminoA(desde,destinos){const ant={[desde]:null},cola=[desde];
 while(cola.length){const id=cola.shift(),M=MAPAS[id];if(destinos.has(id)){const l=[];for(let k=id;ant[k];k=ant[k][0])l.unshift([k,ant[k][1]]);return l}
  const salidas=[...(M.salidas||[]).map(s=>[s.destino,ladoDe(s,M)]),...(M.puertas||[]).map(p=>[p.destino,""]),...(M.fuera?[[M.fuera,""]]:[]),
   // De una casa se sale a donde está su puerta.
   ...((M.salidas||[]).some(s=>s.afuera)?Object.keys(MAPAS).filter(k=>(MAPAS[k].puertas||[]).some(p=>p.destino===id)).map(k=>[k,""]):[])];
  for(const[d,lado]of salidas)if(d&&MAPAS[d]&&!(d in ant)){ant[d]=[id,lado];cola.push(d)}}
 return null}
// Dónde, dentro del mapa.
function rincon(M,area){const[x0,y0,x1,y1]=area,x=(x0+x1)/2/M.w,y=(y0+y1)/2/M.h,v=y<.36?"norte":y>.64?"sur":"",h=x<.36?"oeste":x>.64?"este":"";
 const ambos={norteeste:"noreste",norteoeste:"noroeste",sureste:"sureste",suroeste:"suroeste"};
 return v||h?`en la parte ${v&&h?ambos[v+h]:v||h}`:"por el centro"}
window.indicaciones=m=>{if(m.tipo==="recado"||m.tipo==="escolta")return"";
 if(m.entrega==="moras"||m.entrega==="ruda_silvestre")return"Se recoge de las zarzas de los Llanos de Trigoalto. Cada zarza da una vez al día.";
 const esp=ESPECIES[m.esp]?m.esp:m.entrega?FICHA_DE(m.entrega):"",aqui=window.pjMapa&&pjMapa();if(!esp||!aqui)return"";
 const sitios={};for(const[id,M]of Object.entries(MAPAS))for(const s of M.spawns||[])if(s.especie===esp&&!s.ev&&(!sitios[id]||sitios[id].noche))sitios[id]=s;
 const ids=Object.keys(sitios);if(!ids.length)return"";
 const nombre=ESPECIES[esp].nombre,camino=caminoA(aqui,new Set(ids)),fin=camino&&camino.length?camino[camino.length-1][0]:camino?aqui:ids[0],s=sitios[fin];
 const pasos=[];let antes=zonaDe(aqui);for(const[id,lado]of camino||[]){const z=zonaDe(id);if(z!==antes)pasos.push(`${lado?lado+", ":""}${z}`);antes=z}
 const ruta=!camino?`Están en ${zonaDe(fin)}. Desde aquí no se llega andando: búscalo en la pestaña Mapa.`:pasos.length?`Ve ${pasos.join("; luego ")}.`:"Están en esta misma zona.";
 return`${ruta} Allí, ${rincon(MAPAS[fin],s.area)}, encontrarás: ${nombre}.${s.noche?" Solo de noche.":""}`};
window.indicaHTML=m=>{const t=indicaciones(m);return t?`<details class="indica"><summary>Pedir indicaciones</summary><p class="nota">${t.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}</p></details>`:""};
