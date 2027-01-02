// Mapa de la comarca para orientarse: todos los mapas por los que ya anduviste, puestos uno al lado del otro según sus caminos.
// Se desplaza y se acerca (mando, teclado, ratón o dedo), marca dónde estás y el camino hasta lo que pide cada encargo. Solo se consulta: no viaja.
{
const CW=1340,CH=1020,AN=1280,AL=960; // casilla de la rejilla y tamaño de un mapa en ella (40×30 casillas de 32 px)
const cache={};let V=null; // V: lo que se está mirando; se conserva aunque la ventana se vuelva a pintar
let E,jugador,prepararMapa,dib,nombreCasa,encargosVivos,encListo,primerNombre,esc; // los presta juego.js al abrir

// La puerta por la que se sale de un interior (o el mismo mapa si ya es exterior).
function fuera(id){const M=MAPAS[id];if(!M||!M.interior)return{mapa:id};
 for(const[k,F]of Object.entries(MAPAS)){if(F.interior)continue;const p=(F.puertas||[]).find(p=>p.destino===id);if(p)return{mapa:k,x:p.x,y:p.y+1}}
 return{mapa:M.fuera||ALDEA.centro}}
// Hacia qué lado queda el mapa de destino: por el borde por el que se llega.
function rumbo(s){const[x,y]=s.llegada||[20,28],M=MAPAS[s.destino];return x<=2?[1,0]:x>=M.w-3?[-1,0]:y<=3?[0,1]:[0,-1]}
// Rejilla de una comarca: cada mapa exterior en su casilla, partiendo del centro del pueblo.
function rejilla(aldea){const ids=Object.keys(MAPAS).filter(k=>aldeaDeMapa(k)===aldea&&!MAPAS[k].interior),pos={},ocupada={};
 const pon=(id,x,y,v)=>{while(ocupada[x+","+y]){x+=v[0];y+=v[1]}ocupada[x+","+y]=id;pos[id]=[x,y]};
 const raices=[ALDEAS[aldea].centro,...ids];
 for(const r of raices){if(pos[r]||!ids.includes(r))continue;pon(r,0,0,[-1,0]);const cola=[r];
  while(cola.length){const id=cola.shift();for(const s of MAPAS[id].salidas||[]){const d=s.destino;if(pos[d]||!ids.includes(d))continue;const v=rumbo(s);pon(d,pos[id][0]+v[0],pos[id][1]+v[1],v);cola.push(d)}}}
 return pos}
const visto=id=>!!(E.visto||{})[id];

// Dibujo de un mapa a media resolución, con la sombra sobre lo que aún no se ha recorrido.
function dibujo(id){const v=E.visto[id],clave=id+":"+v.split("1").length;if(cache[id]&&cache[id].clave===clave)return cache[id];
 const m=prepararMapa(id);if(m.espera)pedirPintura(id,()=>delete cache[id]); // el fondo pintado llega después: se vuelve a dibujar
 const c=document.createElement("canvas");c.width=m.w*T/2;c.height=m.h*T/2;const x=c.getContext("2d");x.scale(.5,.5);
 x.imageSmoothingEnabled=true;x.drawImage(m.fondos[0],0,0,m.w*T,m.h*T);m.dibujables.slice().sort((a,b)=>a.o.y-b.o.y).forEach(({o,a})=>dib(x,a.img,o.x*T+a.ox,o.y*T+a.oy));
 x.fillStyle="#0e1310";for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++)if(v[j*m.w+i]!=="1")x.fillRect(i*T,j*T,T,T);
 const puertas=m.puertas.filter(p=>v[(p.y+1)*m.w+p.x]==="1").map(p=>({x:p.x,y:p.y,n:nombreCasa(p.destino)||p.nombre}));
 return cache[id]={clave,c,w:m.w,h:m.h,nombre:m.nombre,puertas}}

// Niveles de las criaturas que ya venciste en ese mapa.
const niveles=id=>{const n=(MAPAS[id].spawns||[]).filter(s=>(E.bestiario[s.especie]||{}).derrotados).map(s=>ESPECIES[s.especie].nivel),a=Math.min(...n),b=Math.max(...n);return n.length?`nivel ${a}${b>a?"–"+b:""}`:""};

// ---------- a dónde hay que ir ----------
const dondeNpc=npc=>{const e=Object.entries(MAPAS).find(([,M])=>(M.npcs||[]).some(n=>n.id===npc));return e?[{mapa:e[0]}]:[]};
function dondeCriatura(m){if(m.entrega==="moras"||m.entrega==="ruda_silvestre")return Object.keys(MAPAS).filter(k=>MAPAS[k].zona==="llanos").map(k=>({mapa:k}));
 const esp=ESPECIES[m.esp]?m.esp:m.entrega?FICHA_DE(m.entrega):"";if(!esp)return[];const l=[];
 for(const[id,M]of Object.entries(MAPAS)){const s=(M.spawns||[]).filter(s=>s.especie===esp&&!s.ev).sort((a,b)=>!!a.noche-!!b.noche)[0];
  if(s)l.push({mapa:id,x:(s.area[0]+s.area[2])/2,y:(s.area[1]+s.area[3])/2,noche:s.noche})}
 return l}
function objetivos(){const l=[],M=E.misiones||{activas:{}},gremio=()=>[{mapa:ALDEA.gremio.mapa}];
 if(E.guia)l.push({titulo:"Inscribirte en el gremio",sitios:[{mapa:E.guia}]});
 for(const m of MISIONES){if(M.activas[m.id]===undefined)continue;const n=m.entrega?(E.pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n:M.activas[m.id];
  l.push(n>=m.n?{titulo:`Cobrar «${m.titulo}» en el gremio`,sitios:gremio()}:{titulo:m.titulo,sitios:dondeCriatura(m)})}
 for(const x of encargosVivos()){const listo=encListo(x),vuelve=`Volver con ${primerNombre(x.npc)}: «${x.titulo}»`;
  l.push(listo?{titulo:vuelve,sitios:dondeNpc(x.npc)}:{titulo:x.titulo,sitios:x.tipo==="cazar"||x.tipo==="entregar"?dondeCriatura(x):dondeNpc(x.npc)})}
 return l.filter(o=>o.sitios.length)}

// Camino desde donde estás hasta el objetivo: el sitio más cercano, los mapas que se cruzan y las indicaciones en palabras.
function ruta(o){if(!o)return null;const destinos=new Set(o.sitios.map(s=>s.mapa)),paso=caminoA(E.mapa,destinos);
 const fin=paso&&paso.length?paso[paso.length-1][0]:destinos.has(E.mapa)?E.mapa:o.sitios[0].mapa,s=o.sitios.find(s=>s.mapa===fin),f=fuera(fin);
 const destino={mapa:f.mapa,x:s.x!==undefined?s.x:f.x,y:s.y!==undefined?s.y:f.y};
 const pasos=[];let antes=zonaDe(E.mapa);for(const[id,lado]of paso||[]){const z=zonaDe(id);if(z!==antes)pasos.push(`${lado?lado+", ":""}${z}`);antes=z}
 const texto=(!paso&&fin!==E.mapa?`Está en ${zonaDe(fin)}. Desde aquí no se llega andando.`:pasos.length?`Ve ${pasos.join("; luego ")}.`:"Está en esta misma zona.")+(s.noche?" Solo de noche.":"");
 // puntos [mapa, x, y] de la línea: salida de cada mapa y entrada al siguiente
 const puntos=[];let id=E.mapa;for(const[sig]of paso||[]){const sal=(MAPAS[id].salidas||[]).find(q=>q.destino===sig);
  if(sal&&!MAPAS[id].interior&&!MAPAS[sig].interior){puntos.push([id,sal.x+(sal.w||1)/2,sal.y+(sal.h||1)/2]);if(sal.llegada)puntos.push([sig,...sal.llegada])}id=sig}
 return{destino,puntos,texto}}

// ---------- la vista ----------
const yo=()=>{const f=fuera(E.mapa),dentro=MAPAS[E.mapa].interior;return{mapa:f.mapa,x:dentro?f.x:jugador.x,y:dentro?f.y:jugador.y}};
// de casillas de un mapa a puntos de la rejilla
const punto=(id,x,y)=>{const p=V.pos[id];if(!p)return null;const M=MAPAS[id],w=M.w||40,h=M.h||30,k=Math.min(AN/(w*T),AL/(h*T));
 return[p[0]*CW+((x===undefined?w/2:x+.5)*T)*k,p[1]*CH+((y===undefined?h/2:y+.5)*T)*k]};
const centrar=(id,x,y)=>{const p=punto(id,x,y);if(p)[V.cx,V.cy]=p};
function limites(){const l=Object.values(V.pos);V.cx=Math.max(Math.min(...l.map(p=>p[0]))*CW,Math.min((Math.max(...l.map(p=>p[0]))+1)*CW,V.cx));
 V.cy=Math.max(Math.min(...l.map(p=>p[1]))*CH,Math.min((Math.max(...l.map(p=>p[1]))+1)*CH,V.cy))}
const zoom=f=>{V.z=Math.max(.06,Math.min(1.2,V.z*f))};
const mueve=(dx,dy)=>{if(!V||!V.z||!(dx||dy))return; /* antes del primer cuadro aún no hay escala */V.cx+=dx/V.z;V.cy+=dy/V.z;limites()};
function comarca(aldea,mapa){V.aldea=aldea;V.pos=rejilla(aldea);const j=yo(),id=V.pos[mapa]?mapa:V.pos[j.mapa]?j.mapa:Object.keys(V.pos).find(visto)||ALDEAS[aldea].centro;
 if(id===j.mapa)centrar(id,j.x,j.y);else centrar(id)}
const comarcas=()=>Object.keys(ALDEAS).filter(a=>Object.keys(E.visto||{}).some(k=>MAPAS[k]&&!MAPAS[k].interior&&aldeaDeMapa(k)===a));

function etiqueta(g,texto,x,y,color="#f6e39a",tam=15){g.font=`700 ${tam}px 'Alegreya Sans',sans-serif`;const w=g.measureText(texto).width+12;
 g.fillStyle="rgba(14,19,16,.85)";g.fillRect(x-w/2,y-tam,w,tam+8);g.fillStyle=color;g.textAlign="center";g.fillText(texto,x,y+1)}
function pinta(t){const cv=V.cv,W=cv.clientWidth,H=cv.clientHeight;if(!W)return;const dpr=Math.min(2,devicePixelRatio||1);
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 if(!V.z){V.z=Math.max(.2,Math.min(.6,Math.min(W/(CW*2.1),H/(CH*1.6))))}
 const g=cv.getContext("2d"),z=V.z,P=(x,y)=>[(x-V.cx)*z+W/2,(y-V.cy)*z+H/2],R=V.ruta,j=yo();
 g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle="#0a0e0c";g.fillRect(0,0,W,H);g.imageSmoothingEnabled=true;
 const conocidos=Object.keys(V.pos).filter(visto),vecinos=new Set();
 for(const id of conocidos)for(const s of MAPAS[id].salidas||[])if(V.pos[s.destino]&&!visto(s.destino))vecinos.add(s.destino);
 if(R&&V.pos[R.destino.mapa]&&!visto(R.destino.mapa))vecinos.add(R.destino.mapa);
 const marco=id=>{const p=V.pos[id],[x,y]=P(p[0]*CW,p[1]*CH);return[x,y,AN*z,AL*z]};
 for(const id of vecinos){const[x,y,w,h]=marco(id);g.fillStyle="#161e1a";g.fillRect(x,y,w,h);g.strokeStyle="#6a7a70";g.setLineDash([8,6]);g.lineWidth=2;g.strokeRect(x,y,w,h);g.setLineDash([]);
  etiqueta(g,"Sin explorar",x+w/2,y+h/2,"#b9c4bd")}
 for(const id of conocidos){const[x,y,w,h]=marco(id);if(x>W||y>H||x+w<0||y+h<0)continue;const d=dibujo(id),k=Math.min(AN/(d.w*T),AL/(d.h*T));
  g.drawImage(d.c,x,y,d.w*T*k*z,d.h*T*k*z);g.strokeStyle=id===j.mapa?"#f0a23c":"#8a6a3a";g.lineWidth=id===j.mapa?3:1.5;g.strokeRect(x,y,w,h);
  if(z>.33)for(const q of d.puertas){const[a,b]=P(...punto(id,q.x,q.y+1));etiqueta(g,q.n,a,b+10,"#f6e39a",13)}
  if(z>.2){etiqueta(g,d.nombre,x+w/2,y+18,"#fff");const n=niveles(id);if(n)etiqueta(g,n,x+w/2,y+40,"#b9c4bd",12)}}
 // de lejos, un solo nombre por zona para que no se pisen
 if(z<=.2){const puestas=new Set();for(const id of conocidos){const n=MAPAS[id].nombre.split(" · ")[0];if(puestas.has(n))continue;puestas.add(n);const[x,y,w]=marco(id);etiqueta(g,n,x+w/2,y+14,"#fff",12)}}
 // salidas hacia otra comarca
 for(const id of conocidos)for(const s of MAPAS[id].salidas||[]){const a=s.destino&&aldeaDeMapa(s.destino);if(!a||a===V.aldea||MAPAS[s.destino].interior)continue;
  const[x,y]=P(...punto(id,s.x,s.y));etiqueta(g,"A "+ALDEAS[a].nombre,Math.max(70,Math.min(W-70,x)),Math.max(20,Math.min(H-10,y)),"#9fd0ff",13)}
 if(R){const pts=[[j.mapa,j.x,j.y],...R.puntos,[R.destino.mapa,R.destino.x,R.destino.y]];g.beginPath();let pluma=false;
  for(const[id,x,y]of pts){const p=punto(id,x,y);if(!p){if(pluma)break;continue}const q=P(...p);pluma?g.lineTo(...q):g.moveTo(...q);pluma=true}
  g.strokeStyle="#1a1206";g.lineWidth=6;g.stroke();g.strokeStyle="#ffd34d";g.lineWidth=3;g.setLineDash([10,7]);g.lineDashOffset=-t/60;g.stroke();g.setLineDash([])}
 const marca=(p,texto,color,signo)=>{const[x,y]=P(...p),m=28,dentro=x>m&&y>m&&x<W-m&&y<H-m,a=Math.max(m,Math.min(W-m,x)),b=Math.max(m,Math.min(H-m,y)),r=11+Math.sin(t/250)*2;
  g.fillStyle=color;g.strokeStyle="#fff";g.lineWidth=3;g.beginPath();g.arc(a,b,r,0,7);g.fill();g.stroke();g.fillStyle="#fff";g.font="700 14px sans-serif";g.textAlign="center";g.fillText(signo,a,b+5);
  if(!dentro){const n=Math.atan2(y-b,x-a);g.fillStyle=color;g.beginPath();g.moveTo(a+Math.cos(n)*27,b+Math.sin(n)*27);g.lineTo(a+Math.cos(n+.5)*16,b+Math.sin(n+.5)*16);g.lineTo(a+Math.cos(n-.5)*16,b+Math.sin(n-.5)*16);g.fill()}
  etiqueta(g,texto,Math.max(60,Math.min(W-60,a)),b>H-60?b-24:b+32,"#fff",14)};
 if(R){const p=punto(R.destino.mapa,R.destino.x,R.destino.y);if(p)marca(p,"Objetivo","#b8860b","★")}
 const yp=punto(j.mapa,j.x,j.y);if(yp)marca(yp,"Tú","#b0402f","●")}
function bucle(t){if(!V||!V.cv.isConnected){V&&(V.vivo=false);return}pinta(t);requestAnimationFrame(bucle)}

function eligeObjetivo(n,mirar){const l=V.objs;if(!l.length)return;V.i=(n+l.length)%l.length;V.ruta=ruta(l[V.i]);
 const caja=document.getElementById("expObj");if(caja)caja.innerHTML=`<b>★ ${esc(l[V.i].titulo)}</b>${l.length>1?` <small>(${V.i+1} de ${l.length})</small>`:""}<br>${esc(V.ruta.texto)}`;
 if(mirar){const d=V.ruta.destino,a=aldeaDeMapa(d.mapa);if(a&&!V.pos[d.mapa]&&ALDEAS[a]){V.aldea=a;V.pos=rejilla(a)}centrar(d.mapa,d.x,d.y)}}
const otraComarca=()=>{const l=comarcas();if(l.length>1)comarca(l[(l.indexOf(V.aldea)+1)%l.length]);titulo()};
const titulo=()=>{const h=document.getElementById("expTit");if(h)h.textContent="Mapa de "+ALDEAS[V.aldea].nombre};
const alYo=()=>{const j=yo(),a=aldeaDeMapa(j.mapa);if(a!==V.aldea){V.aldea=a;V.pos=rejilla(a);titulo()}centrar(j.mapa,j.x,j.y)};

window.exploraMapa=(el,mapa,volver,juego)=>{({E,jugador,prepararMapa,dib,nombreCasa,encargosVivos,encListo,primerNombre,esc}=juego);const inicio=fuera(mapa).mapa,aldea=aldeaDeMapa(inicio)||ALDEA.id;
 const nueva=!V||V.pedido!==mapa||!V.vivo;
 if(nueva){V={pedido:mapa,z:0,cx:0,cy:0,i:0};comarca(aldea,inicio)}
 V.objs=objetivos();
 el.innerHTML=`<div class="pergamino mapa-explora"><div id="mapaCaja"><h2 id="expTit"></h2><canvas id="mloc" class="mloc" aria-label="Mapa de la comarca"></canvas>
  <p id="expObj">No tienes encargos a los que ir.</p>
  <div class="botones"><button id="expYo" data-mando="0">Ver dónde estoy <kbd>Intro</kbd></button>${V.objs.length?`<button id="expSig" data-mando="3">Ir al objetivo <kbd>O</kbd></button>`:""}<button id="expMenos" class="sec" data-mando="6" aria-label="Alejar">−</button><button id="expMas" class="sec" data-mando="7" aria-label="Acercar">+</button>${comarcas().length>1?`<button id="expOtra" class="sec" data-mando="2">Otra comarca</button>`:""}<button id="ok" class="sec" data-mando="1">◂ Volver <kbd>Esc</kbd></button></div>
  <p class="nota">Muévete con las flechas o arrastrando. Con mando: palanca o cruceta para moverte, LT y RT acercan, A te busca, Y pasa al objetivo y B vuelve.</p></div></div>`;
 const cv=el.querySelector("#mloc"),$e=id=>el.querySelector("#"+id);V.cv=cv;titulo();eligeObjetivo(V.i,false);
 let toque=null;cv.onpointerdown=e=>{toque=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};cv.onpointerup=cv.onpointercancel=()=>toque=null;
 cv.onpointermove=e=>{if(!toque)return;mueve(toque[0]-e.clientX,toque[1]-e.clientY);toque=[e.clientX,e.clientY]};
 cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15)};
 $e("expYo").onclick=alYo;$e("expMas").onclick=()=>zoom(1.35);$e("expMenos").onclick=()=>zoom(1/1.35);
 // la primera pulsación enseña el objetivo que ya se ve escrito; las siguientes pasan al otro
 if($e("expSig"))$e("expSig").onclick=()=>{eligeObjetivo(V.mirado?V.i+1:V.i,true);V.mirado=true;titulo()};
 if($e("expOtra"))$e("expOtra").onclick=otraComarca;
 $e("ok").onclick=volver;V.vivo=true;requestAnimationFrame(bucle)};
// para el mando (palanca) y las pruebas
window.exploraMover=mueve;window.exploraVista=()=>V&&V.vivo?{x:V.cx,y:V.cy,z:V.z,aldea:V.aldea,mapas:Object.keys(V.pos).filter(visto),ruta:V.ruta}:null;
addEventListener("keydown",e=>{if(!V||!V.vivo||!V.cv.isConnected||e.ctrlKey||e.metaKey)return;const k=e.code,paso=90,
 d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]}[k];
 if(d)mueve(d[0]*paso,d[1]*paso);else if(/^(Equal|NumpadAdd|BracketRight)$/.test(k)||e.key==="+")zoom(1.25);else if(/^(Minus|NumpadSubtract|Slash)$/.test(k)||e.key==="-")zoom(1/1.25);
 else if(k==="KeyO"){const b=document.getElementById("expSig");if(b)b.click()}else if(k==="Enter"&&!e.target.closest("button"))alYo();else return;
 e.preventDefault();e.stopImmediatePropagation()},true);
}
