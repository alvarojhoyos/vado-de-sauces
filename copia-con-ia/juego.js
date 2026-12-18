// Bucle del juego: mapas, movimiento, cámara, luz, paneles y ventanas. Parte 1 (sin combate ni IA todavía).
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CLAVE="vado_partida_v1";
let E=null; // estado guardado
// Arte al doble: lo dibujado a 64 px (esc 2) va tal cual; lo viejo de 32 px se amplía x2.
const lienzo=px=>px.esc===2?lienzoDe(px.g):doble(lienzoDe(px.g));
const dib=(c,img,x,y)=>c.drawImage(img,x,y,img.width/2,img.height/2); // imagen al doble en coordenadas del mundo

// ---------- preparar mapas (fondo pintado una vez, 3 cuadros de agua) ----------
const CACHE={};
function objArte(o){
 const k=o.tipo+(o.v||0)+(o.w||"")+(o.h||"")+JSON.stringify(o.estilo||"");
 if(CACHE[k])return CACHE[k];
 let a;
 if(o.tipo==="casa")a=casa(o.w,o.h,o.estilo);else if(o.tipo==="arbol")a=arbol(o.v||0);else if(o.tipo==="pino")a=pino();else if(o.tipo==="sauce")a=sauce();
 else if(o.tipo==="flores_obj")a=PROP.flores();else if(o.tipo==="tablon_int")a=PROP.tablon();else if(o.tipo==="mostrador")a=PROP.mostrador(o.w||3);else a=PROP[o.tipo]();
 const im=lienzo(a.px);// PNG propio (arte/objetos/<tipo>.png) si carga; hasta entonces, o si falta, el dibujo por código
 if(typeof ARTE_LISTA!=="undefined"&&ARTE_LISTA.includes("objetos/"+o.tipo+".png"))return CACHE[k]={get img(){return ARTE[o.tipo]||im},ox:a.ox,oy:a.oy,plano:a.plano,luz:a.luz,fuego:a.fuego};
 return CACHE[k]={img:im,ox:a.ox,oy:a.oy,plano:a.plano,luz:a.luz,fuego:a.fuego}}
function solidosDe(o){
 if(o.solido)return o.solido;
 if(o.tipo==="casa"){const s=[];for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++)s.push([o.x+i,o.y-j]);return s}
 if(o.tipo==="mostrador"){const s=[];for(let i=0;i<(o.w||3);i++)s.push([o.x+i,o.y]);return s}
 if(["chimenea","forja","horno_pan","estante","altar","banco_igl","mesa","carro","ruina"].includes(o.tipo)){const w={chimenea:2,forja:2,horno_pan:2,estante:2,altar:2,banco_igl:2,mesa:1,carro:2,ruina:1}[o.tipo];return Array.from({length:w},(_,i)=>[o.x+i,o.y])}
 if(["flores_obj","ventana_int","tablon_int","alfombra"].includes(o.tipo))return[];
 return[[o.x,o.y]]}
function prepararMapa(id){
 const m=MAPAS[id];if(m.listo)return m;
 m.objs.filter(o=>o.tipo==="alfombra").forEach(o=>{for(let j=0;j<(o.h||1);j++)for(let i=0;i<(o.w||1);i++)m.suelo[o.y+j][o.x+i]="alfombra"});
 m.solido=Array.from({length:m.h},()=>Array(m.w).fill(0));
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(["agua","pared"].includes(m.suelo[y][x]))m.solido[y][x]=1;
 m.objs.forEach(o=>solidosDe(o).forEach(([x,y])=>{if(m.solido[y])m.solido[y][x]=1}));
 m.puertas.forEach(p=>m.solido[p.y][p.x]=1);
 const hayAgua=m.suelo.some(f=>f.includes("agua"));
 m.fondos=[0,1,2].map(fr=>{
  const c=document.createElement("canvas");c.width=m.w*T*2;c.height=m.h*T*2;const x=c.getContext("2d");
  if(fr&&!hayAgua)return m.fondos0; // sin agua los tres cuadros son iguales
  if(fr){x.drawImage(m.fondos0,0,0)}
  for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){let k=m.suelo[j][i],t;if(fr&&k!=="agua")continue;
   if(k==="flores")t=SUELO.pasto(i,j,1);else if(k==="pared")t=paredInt(i,j,m.pared);else if(k==="felpudo"){t=SUELO[m.suelo[7][6]==="alfombra"?"madera":(m.suelo[7][6]||"madera")](i,j);t.r(8,12,48,40,"#7a3a2a");t.r(12,16,40,32,"#a8562f");t.r(12,16,40,2,"#c06a3a")}else t=SUELO[k](i,j,k==="agua"?fr:0);
   const base=k==="flores"?"pasto":k;
   [["n",0,-1],["s",0,1],["o",-1,0],["e",1,0]].forEach(([l,dx,dy])=>{const v=(m.suelo[j+dy]||[])[i+dx];const vb=v==="flores"?"pasto":v;
    if(vb&&vb!==base&&base!=="pared"&&vb!=="pared"&&vb!=="felpudo"&&base!=="felpudo"){const prio={agua:0,arena:1,puente:5,tierra:2,adoquin:4,pasto:3,colina:3,trigo:3,arado:3,madera:1,piedra_int:1,alfombra:1};
     if((prio[vb]??0)>(prio[base]??0)&&!(base==="puente"||vb==="puente"))franja(t,l,SUELO[vb]?SUELO[vb](i,j,0):"#4c8838",i,j)}});
   x.drawImage(lienzo(t),i*T*2,j*T*2)}
  m.objs.forEach(o=>{if(["flores_obj","ventana_int","tablon_int"].includes(o.tipo)){const a=objArte(o);x.drawImage(a.img,(o.x*T+a.ox)*2,(o.y*T+a.oy)*2)}});
  if(!fr)m.fondos0=c;return c});
 m.dibujables=m.objs.filter(o=>!["flores_obj","ventana_int","tablon_int","alfombra"].includes(o.tipo)).map(o=>({o,a:objArte(o)}));
 m.luces=[];m.objs.filter(o=>o.tipo!=="alfombra").forEach(o=>{const a=objArte(o);if(a.luz)m.luces.push([o.x*T+a.ox+a.luz[0],o.y*T+a.oy+a.luz[1],a.fuego?90:o.tipo==="ventana_int"?50:70])});
 if(!m.interior)m.objs.filter(o=>o.tipo==="casa").forEach(o=>{for(let vx=T/2;vx<o.w*T-T/2;vx+=T*2)m.luces.push([o.x*T+vx+12,o.y*T+29,34])});
 m.listo=1;return m}

// ---------- entidades ----------
let mapa,cam={x:0,y:0},ents=[],jugador,ruta=[],teclas={},bloqueo=null,ultimoT=0,reloj=0,frAgua=0;
const SPR={};function sprMonstruo(esp,f,izq){const n=typeof ARTE!=="undefined"&&[`${esp}_lado_${f}`,`${esp}_frente_${f}`].find(n=>ARTE[n]);if(n)return izq?espejo(n,ARTE[n]):ARTE[n];const k=esp+f+izq;if(!SPR[k]){let px=MONSTRUO[esp](f);if(izq)px={...px,g:px.g.map(r=>r.slice().reverse())};SPR[k]=lienzo(px)}return SPR[k]}
function crearEntidades(){
 ents=[];const m=mapa;
 m.npcs.forEach(n=>ents.push({tipo:"npc",id:n.id,x:n.x,y:n.y,px:n.x*T,py:n.y*T,dir:n.dir,paso:0,sol:1}));
 (m.spawns||[]).forEach((s,si)=>{if(s.jefe&&(E.vencidos||[]).includes(s.especie))return;const muertos=((E.muertos||{})[E.mapa]||[]).filter(d=>d.si===si).length;
  for(let i=0;i<s.n-muertos;i++)nacer(s,si,0)});
}
// Ritmo (minutos de juego). Pensado para que un día dé para 1 o 2 salidas de caza (≈ 25-30 min reales de juego por día).
const TIEMPO={paso:1.5,combate:20,huida:5,charla:5,puerta:3,zona:30};
const REAPARECE=180; // minutos de juego hasta que vuelve un monstruo muerto (3 horas)
// Un ejemplar nace en un sitio libre de su área, separado de otros monstruos y lejos del jugador.
function nacer(s,si,lejos){const[x0,y0,x1,y1]=s.area;
 for(let k=0;k<60;k++){const x=x0+Math.floor(Math.random()*(x1-x0+1)),y=y0+Math.floor(Math.random()*(y1-y0+1));
  if(!libre(x,y))continue;if(ents.some(e=>e.tipo==="monstruo"&&Math.abs(e.x-x)+Math.abs(e.y-y)<(k<40?4:2)))continue;
  if(jugador&&Math.abs(jugador.x-x)+Math.abs(jugador.y-y)<(lejos||5))continue;
  ents.push({tipo:"monstruo",esp:s.especie,spawn:s,si,x,y,cx:x,cy:y,px:x*T,py:y*T,izq:0,f:0,t:Math.random()*2,calma:0});return true}return false}
function morirMonstruo(e){ents=ents.filter(x=>x!==e);if(e.spawn.jefe)return;E.muertos=E.muertos||{};(E.muertos[E.mapa]=E.muertos[E.mapa]||[]).push({si:e.si,t:E.min+REAPARECE})}
function reaparecer(){if(!mapa)return;const l=(E.muertos||{})[E.mapa];if(!l||!l.length||mapa.interior)return;
 E.muertos[E.mapa]=l.filter(d=>{if(d.t>E.min)return true;return!nacer(mapa.spawns[d.si],d.si,9)})}
function libre(x,y,yo){if(x<0||y<0||x>=mapa.w||y>=mapa.h)return false;if(mapa.solido[y][x])return false;return!ents.some(e=>e!==yo&&e.sol!==0&&e.tipo!=="monstruo"&&e.x===x&&e.y===y)&&!(jugador&&yo!==jugador&&jugador.x===x&&jugador.y===y)}
function entrarMapa(id,x,y,dir="abajo"){
 mapa=prepararMapa(id);E.mapa=id;
 jugador={tipo:"pj",x,y,px:x*T,py:y*T,dir,paso:0,mov:null};
 crearEntidades();ruta=[];E.x=x;E.y=y;
 const z=mapa.zona||"pueblo";E.zonas=E.zonas||[];if(!E.zonas.includes(z))E.zonas.push(z);revelar();guardar();actualizarHUD();
 $("lugar").textContent=mapa.nombre;
}

// ---------- tiempo ----------
function pasar(min){const antes=E.min;E.min+=min;
 {const r=recursos(E.pj);E.regen=(E.regen||0)+min/60*regenVida(E.pj);const k=Math.floor(E.regen);if(k){E.regen-=k;E.pj.vida=Math.min(r.vida,E.pj.vida+k)}} // la Vida vuelve sola, despacio
 for(let t=Math.floor(antes/60)+1;t<=Math.floor(E.min/60);t++){const h=fecha(t*60-1+1).h;
  if(h===22)aviso("Suena la Campana del Refugio. Es hora de buscar techo.");
  if(h===0){const r=recursos(E.pj);if(!E.bajoTecho){E.pj.mana=Math.max(0,E.pj.mana-Math.floor(r.mana/2));E.pj.energia=Math.max(0,E.pj.energia-Math.floor(r.energia/2));aviso("Medianoche. Sientes el Tirón: pierdes la mitad de tu Maná y tu Energía.")}else aviso("Medianoche. Bajo techo, el Tirón apenas te roza.")}
  if(h===1)aviso("Pasa la Flojera.");if(h===4)aviso("Terminan las Horas Lobunas.")}
 {const t=tramaDia(fecha(E.min).diaAbs);if((E.etapa||1)!==t.etapa){E.etapa=t.etapa;evento("En el pueblo: "+t.visible)}}
 reaparecer();actualizarHUD();guardar()}
const horaAhora=()=>fecha(E.min).h;
const esNoche=()=>{const h=horaAhora();return h>=20||h<5};

// ---------- movimiento ----------
const DIRS={arriba:[0,-1],abajo:[0,1],izq:[-1,0],der:[1,0]};
function intentarPaso(d){
 const[dx,dy]=DIRS[d];jugador.dir=d;const nx=jugador.x+dx,ny=jugador.y+dy;
 const sal=mapa.salidas.find(s=>nx>=s.x&&nx<s.x+s.w&&ny>=s.y&&ny<s.y+s.h)||((nx<0||ny<0||nx>=mapa.w||ny>=mapa.h)&&mapa.salidas.find(s=>jugador.x>=s.x&&jugador.x<s.x+s.w&&jugador.y>=s.y&&jugador.y<s.y+s.h));
 if(sal&&(mapa.interior||nx<0||ny<0||nx>=mapa.w||ny>=mapa.h||mapa.interior)){usarSalida(sal);return false}
 const pu=mapa.puertas.find(p=>p.x===nx&&p.y===ny);if(pu){entrarEdificio(pu);return false}
 if(mapa.interior&&mapa.salidas[0]&&nx===6&&ny===9){usarSalida(mapa.salidas[0]);return false}
 if(!libre(nx,ny,jugador)){return false}
 jugador.mov={x0:jugador.x,y0:jugador.y,t:0};jugador.x=nx;jugador.y=ny;E.x=nx;E.y=ny;revelar();pasar(TIEMPO.paso);
 return true}
function usarSalida(s){
 if(s.cerrada){aviso(s.cerrada);return}
 if(s.afuera){const pu=MAPAS.pueblo.puertas.find(p=>p.destino===s.afuera);E.bajoTecho=false;pasar(TIEMPO.puerta);entrarMapa("pueblo",pu.x,pu.y+1,"abajo");return}
 if(s.destino&&!s.horas){pasar(TIEMPO.zona);cargando(MAPAS[s.destino].nombre,()=>entrarMapa(s.destino,s.llegada[0],s.llegada[1],s.destino==="pueblo"?"abajo":"arriba"));return}
 if(s.destino)pedirViaje(s)}
// niebla: cada mapa exterior guarda qué casillas ya viste (cadena de 0/1)
function revelar(){if(mapa.interior)return;E.visto=E.visto||{};const id=E.mapa,R=6;
 const v=(E.visto[id]||"0".repeat(mapa.w*mapa.h)).split("");
 for(let y=jugador.y-R;y<=jugador.y+R;y++)for(let x=jugador.x-R;x<=jugador.x+R;x++)if(x>=0&&y>=0&&x<mapa.w&&y<mapa.h&&(x-jugador.x)**2+(y-jugador.y)**2<=R*R+2)v[y*mapa.w+x]="1";
 E.visto[id]=v.join("")}
function mapaLocal(id){const m=prepararMapa(id),v=(E.visto||{})[id]||"";
 const c=document.createElement("canvas");c.width=m.w*T;c.height=m.h*T;const x=c.getContext("2d");
 x.imageSmoothingEnabled=true;x.drawImage(m.fondos[0],0,0,m.w*T,m.h*T);m.dibujables.slice().sort((a,b)=>a.o.y-b.o.y).forEach(({o,a})=>dib(x,a.img,o.x*T+a.ox,o.y*T+a.oy));
 x.fillStyle="#0e1310";for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++)if(v[j*m.w+i]!=="1")x.fillRect(i*T,j*T,T,T);
 x.font="bold 22px 'Alegreya Sans',sans-serif";x.textAlign="center";
 m.puertas.forEach(p=>{if(v[(p.y+1)*m.w+p.x]!=="1")return;const tw=x.measureText(p.nombre).width+12;x.fillStyle="rgba(14,19,16,.8)";x.fillRect(p.x*T+16-tw/2,p.y*T+34,tw,28);x.fillStyle="#f6e39a";x.fillText(p.nombre,p.x*T+16,p.y*T+55)});
 const aqui=(MAPAS[E.mapa].interior?"pueblo":E.mapa)===id;
 if(aqui){const[px,py]=MAPAS[E.mapa].interior?[MAPAS.pueblo.puertas.find(p=>p.destino===E.mapa).x,MAPAS.pueblo.puertas.find(p=>p.destino===E.mapa).y+1]:[jugador.x,jugador.y];
  x.fillStyle="#d9572b";x.strokeStyle="#fff";x.lineWidth=4;x.beginPath();x.arc(px*T+16,py*T+16,13,0,7);x.fill();x.stroke()}
 $("contenido").innerHTML=`<div class="pergamino"><h2>${esc(m.nombre)}</h2><canvas id="mloc" class="mloc"></canvas><p>Lo que aún no has recorrido sigue en sombra.${aqui?" El punto naranja eres tú.":""}</p><button id="ok" class="sec">◀ Volver al valle <kbd>Esc</kbd></button></div>`;
 const d=$("mloc");d.width=c.width;d.height=c.height;d.getContext("2d").drawImage(c,0,0);$("ok").onclick=()=>{mapaAbierto=null;actualizarPanel()}}
// Pantalla de carga breve al cambiar de zona, para que no parezca congelado.
function cargando(nombre,fn){bloqueo={};const d=document.createElement("div");d.className="carga";d.innerHTML=`<p>${esc(nombre)}</p><div class="barra"><i></i></div>`;document.body.append(d);
 setTimeout(()=>{fn();bloqueo=null;teclas={};d.classList.add("fuera");setTimeout(()=>d.remove(),400)},350)}
function entrarEdificio(p){E.bajoTecho=true;pasar(TIEMPO.puerta);entrarMapa(p.destino,6,7,"arriba");
 if(E.guia===p.destino){E.guia=null;guardar();actualizarPanel();aviso("Lía te espera tras el mostrador. Habla con ella (E) para inscribirte.",1)}}
const esMostrador=(x,y)=>mapa.objs.some(o=>o.tipo==="mostrador"&&solidosDe(o).some(([a,b])=>a===x&&b===y));
function interactuar(){
 const[dx,dy]=DIRS[jugador.dir],tx=jugador.x+dx,ty=jugador.y+dy;
 const npc=ents.find(e=>e.tipo==="npc"&&((e.x===tx&&e.y===ty)||(esMostrador(tx,ty)&&e.x===tx+dx&&e.y===ty+dy)));if(npc)return hablar(npc);
 const o=mapa.objs.find(o=>o.texto&&solidosDe(o).some(([x,y])=>x===tx&&y===ty)||(o.texto&&o.x===tx&&(o.y===ty||(mapa.interior&&ty===2&&o.y===1))));if(o)return o.tipo==="tablon_int"?abrirMisiones():aviso(o.texto,1);
 const pu=mapa.puertas.find(p=>p.x===tx&&p.y===ty);if(pu)return entrarEdificio(pu);
}
function bfs(tx,ty){if(tx<0||ty<0||tx>=mapa.w||ty>=mapa.h)return[];
 const objetivoSolido=mapa.solido[ty][tx]||ents.some(e=>e.tipo==="npc"&&e.x===tx&&e.y===ty);
 const prev=new Map(),k=(x,y)=>x+","+y,q=[[jugador.x,jugador.y]];prev.set(k(jugador.x,jugador.y),null);let fin=null;
 const cruza=(x,y)=>Object.values(DIRS).some(([dx,dy])=>x+2*dx===tx&&y+2*dy===ty&&esMostrador(x+dx,y+dy));
 while(q.length){const[x,y]=q.shift();if(objetivoSolido?(Math.abs(x-tx)+Math.abs(y-ty)===1||cruza(x,y)):(x===tx&&y===ty)){fin=[x,y];break}
  for(const d in DIRS){const[dx,dy]=DIRS[d],nx=x+dx,ny=y+dy;if(!prev.has(k(nx,ny))&&libre(nx,ny,jugador)){prev.set(k(nx,ny),[x,y,d]);q.push([nx,ny])}}if(prev.size>4000)break}
 if(!fin)return[];const camino=[];let c=fin;while(prev.get(k(c[0],c[1]))){const p=prev.get(k(c[0],c[1]));camino.unshift(p[2]);c=[p[0],p[1]]}
 if(objetivoSolido){const d=Object.keys(DIRS).find(d=>[1,2].some(n=>fin[0]+n*DIRS[d][0]===tx&&fin[1]+n*DIRS[d][1]===ty));camino.push("mirar:"+d)}
 return camino}

// ---------- monstruos ----------
function moverMonstruos(dt){
 if(mapa.interior)return;const noche=esNoche(),lobunas=horaAhora()<4;
 ents.forEach(e=>{if(e.tipo!=="monstruo")return;const S=ESPECIES[e.esp];
  e.oculto=e.spawn.noche&&!noche;if(e.oculto)return;
  if(e.mov){e.mov.t+=dt/(S.lenta?.45:.32);if(e.mov.t>=1)e.mov=null}
  e.f=(e.f+dt*(S.vuela?6:3))%2;
  if(e.calma>0){e.calma-=dt;}
  const dist=Math.abs(e.x-jugador.x)+Math.abs(e.y-jugador.y);
  if(dist===0||(dist===1&&!e.mov&&e.calma<=0&&!jugador.mov)){if(e.calma<=0)return encuentro(e)}
  if(e.mov||S.jefe)return;
  e.t-=dt;if(e.t>0)return;
  const vista=S.vista+(lobunas?2:0);let d;
  if(e.calma<=0&&dist<=vista){d=Math.abs(jugador.x-e.x)>Math.abs(jugador.y-e.y)?(jugador.x>e.x?"der":"izq"):(jugador.y>e.y?"abajo":"arriba");e.t=S.lenta?.5:.38}
  else{d=Object.keys(DIRS)[Math.random()*4|0];e.t=1+Math.random()*2;
   const[dx,dy]=DIRS[d];if(Math.abs(e.x+dx-e.cx)>3||Math.abs(e.y+dy-e.cy)>3)return}
  const[dx,dy]=DIRS[d];const nx=e.x+dx,ny=e.y+dy;if(dx)e.izq=dx<0?1:0;
  if(nx===jugador.x&&ny===jugador.y)return;
  if(libre(nx,ny,e)&&!ents.some(o=>o!==e&&o.tipo==="monstruo"&&!o.oculto&&o.x===nx&&o.y===ny)){e.mov={x0:e.x,y0:e.y,t:0};e.x=nx;e.y=ny}
 })}
function encuentro(e){iniciarCombate(e)}

// ---------- dibujo ----------
const cv=$("mapa"),ctx=cv.getContext("2d");ctx.imageSmoothingEnabled=false;
const luzCv=document.createElement("canvas"),lctx=luzCv.getContext("2d");
// Escala del mapa: base según la pantalla (en pasos de 0,5) × zoom del jugador (botones + y −, o teclas + y −).
function ajustarTamano(){const caja=$("vista").getBoundingClientRect();const base=Math.max(caja.width<700?1.5:1,Math.min(4,Math.floor(Math.min(caja.width/480,caja.height/260)*2)/2))||2;const k=Math.max(1,Math.min(6,base*((()=>{try{return opc.zoom}catch(e){return 0}})()||1))); // celular: mínimo 1.5 para que los personajes no queden diminutos
 const vw=Math.ceil(caja.width/k),vh=Math.ceil(caja.height/k);cv.width=vw*2;cv.height=vh*2;cv.style.width=vw*k+"px";cv.style.height=vh*k+"px";luzCv.width=vw;luzCv.height=vh;ctx.imageSmoothingEnabled=false} // lienzo al doble: 1 px del arte = medio px del mundo
addEventListener("resize",ajustarTamano);
function posPix(e){if(e.mov){const t=Math.min(1,e.mov.t);return[(e.mov.x0+(e.x-e.mov.x0)*t)*T,(e.mov.y0+(e.y-e.mov.y0)*t)*T]}return[e.x*T,e.y*T]}
function dibujar(){
 if(!mapa)return;const W=cv.width/2,H=cv.height/2;ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=false;
 const[jx,jy]=posPix(jugador);
 cam.x=Math.round(Math.max(0,Math.min(mapa.w*T-W,jx+16-W/2)));cam.y=Math.round(Math.max(0,Math.min(mapa.h*T-H,jy+16-H/2)));
 if(mapa.w*T<W)cam.x=Math.round((mapa.w*T-W)/2);if(mapa.h*T<H)cam.y=Math.round((mapa.h*T-H)/2);
 ctx.fillStyle="#1a1410";ctx.fillRect(0,0,W,H);
 dib(ctx,mapa.fondos[frAgua],-cam.x,-cam.y);
 const lista=mapa.dibujables.map(({o,a})=>({y:o.orden??o.y,z:0,d:()=>dib(ctx,a.img,o.x*T+a.ox-cam.x,o.y*T+a.oy-cam.y)}));
 [...ents,jugador].forEach(e=>{if(e.oculto)return;const[x,y]=posPix(e);
  if(e.tipo==="monstruo"){const S=ESPECIES[e.esp];const img=sprMonstruo(e.esp,e.f|0,e.izq);const fly=S.vuela?Math.round(Math.sin(reloj*5)*3)-8:0;
   lista.push({y:y/T,z:1,d:()=>{ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();const k=(TAM[e.esp]||3)/3,w=img.width*k/2,h=img.height*k/2;ctx.ellipse(x+16-cam.x,y+29-cam.y,11*Math.min(1.2,k),3,0,0,7);ctx.fill();ctx.drawImage(img,x+16-w/2-cam.x,y+32-h-cam.y+fly,w,h);
    if(0){ctx.fillStyle="#1a1410";ctx.fillRect(x+22-cam.x,y-cam.y+2,13,9);ctx.fillStyle="#f6e39a";ctx.font="8px monospace";ctx.fillText("×"+e.grupo,x+23-cam.x,y+9-cam.y)}}})}
  else{const o=e.tipo==="pj"?aspectoPJ(E.pj):NPCS[e.id].a;const paso=e.mov?(Math.floor(Math.min(.999,e.mov.t)*2)+1+(e.x+e.y)%2*0)%3||1:0;
   const img=spritePJ(o,e.dir,e.mov?((e.x+e.y)%2?1:2):0);
   lista.push({y:y/T,z:1,d:()=>{ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.ellipse(x+16-cam.x,y+30-cam.y,10,3,0,0,7);ctx.fill();dib(ctx,img,x-cam.x,y-8-cam.y)}})}});
 lista.sort((a,b)=>a.y-b.y||a.z-b.z).forEach(o=>o.d());
 if(E.guia&&E.mapa==="pueblo"){const pu=mapa.puertas.find(p=>p.destino===E.guia);if(pu){const bote=Math.round(Math.sin(reloj*5)*4);
  let ax=pu.x*T+16-cam.x,ay=pu.y*T-58-cam.y+bote,ang=0;const M=34;
  if(ax<M||ax>W-M||ay<M||ay>H-M){const cx=W/2,cy=H/2,dx=ax-cx,dy=ay-cy,k=Math.min((W/2-M)/Math.abs(dx||1),(H/2-M)/Math.abs(dy||1));ax=cx+dx*k;ay=cy+dy*k;ang=Math.atan2(dy,dx)-Math.PI/2}
  ctx.save();ctx.translate(ax,ay);ctx.rotate(ang);
  ctx.fillStyle="#1a1410";ctx.beginPath();ctx.moveTo(-11,-2);ctx.lineTo(11,-2);ctx.lineTo(0,13);ctx.fill();ctx.fillRect(-6,-16,12,15);
  ctx.fillStyle="#f6d860";ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(8,0);ctx.lineTo(0,10);ctx.fill();ctx.fillRect(-4,-14,8,14);ctx.restore()}}
 // luz de noche
 const f=fecha(E.min);const os=mapa.interior?Math.min(.25,oscuridad(f.h,f.m)*.4):oscuridad(f.h,f.m);
 if(os>0){lctx.globalCompositeOperation="source-over";lctx.clearRect(0,0,W,H);lctx.fillStyle=`rgba(12,16,42,${os})`;lctx.fillRect(0,0,W,H);
  lctx.globalCompositeOperation="destination-out";
  const fl=1+Math.sin(reloj*9)*.04;
  [...mapa.luces,[jx+16,jy+12,46]].forEach(([x,y,r])=>{const g=lctx.createRadialGradient(x-cam.x,y-cam.y,2,x-cam.x,y-cam.y,r*fl);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");lctx.fillStyle=g;lctx.fillRect(x-cam.x-r*1.2,y-cam.y-r*1.2,r*2.4,r*2.4)});
  ctx.drawImage(luzCv,0,0,W,H);
  ctx.globalCompositeOperation="lighter";mapa.luces.forEach(([x,y,r])=>{const g=ctx.createRadialGradient(x-cam.x,y-cam.y,1,x-cam.x,y-cam.y,r*.6);g.addColorStop(0,`rgba(255,170,60,${os*.35})`);g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.fillRect(x-cam.x-r,y-cam.y-r,r*2,r*2)});ctx.globalCompositeOperation="source-over"}
 // fuego animado
 mapa.dibujables.forEach(({o,a})=>{if(!a.fuego)return;const x=o.x*T+a.ox+a.fuego[0]-cam.x,y=o.y*T+a.oy+a.fuego[1]-cam.y;for(let i=0;i<6;i++){const h=4+((reloj*12+i*3)%6);ctx.fillStyle=i%2?"#f6b04a":"#e0602a";ctx.fillRect(x-9+i*3,y-h,2,h)}});
}
function bucle(t){requestAnimationFrame(bucle);const dt=Math.min(.1,(t-ultimoT)/1000||0);ultimoT=t;reloj+=dt;frAgua=Math.floor(reloj*2)%3;
 if(E&&mapa&&!bloqueo){
  if(jugador.mov){jugador.mov.t+=dt/(teclas.correr||opc.correr?.17:.27);if(jugador.mov.t>=1)jugador.mov=null}
  if(!jugador.mov){const d=teclas.arriba?"arriba":teclas.abajo?"abajo":teclas.izq?"izq":teclas.der?"der":null;
   if(d){ruta=[];intentarPaso(d)}else if(ruta.length){const s=ruta.shift();if(s.startsWith("mirar:")){jugador.dir=s.slice(6);interactuar()}else if(!intentarPaso(s))ruta=[]}}
  ents.forEach(e=>{if(e.tipo==="npc"&&e.mov){e.mov.t+=dt/.3;if(e.mov.t>=1)e.mov=null}});
  moverMonstruos(dt);
 }
 dibujar()}

// ---------- entrada ----------
const TECLA={ArrowUp:"arriba",KeyW:"arriba",ArrowDown:"abajo",KeyS:"abajo",ArrowLeft:"izq",KeyA:"izq",ArrowRight:"der",KeyD:"der"};
addEventListener("keydown",e=>{if(e.target.closest("input,textarea,select"))return;if(bloqueo){if(e.code==="Escape"&&bloqueo.cerrable)cerrarModal();return}
 if(e.code==="Escape"&&E){abrirOpciones();return}
 if(e.key==="Shift")teclas.correr=1;if(TECLA[e.code]){teclas[TECLA[e.code]]=1;e.preventDefault()}if(e.code==="KeyE"||e.code==="Space"){interactuar();e.preventDefault()}});
addEventListener("keyup",e=>{if(e.key==="Shift")teclas.correr=0;if(TECLA[e.code])teclas[TECLA[e.code]]=0});
addEventListener("blur",()=>teclas={});
// controles táctiles: cruceta y botón de acción (solo se ven en pantallas táctiles, ver CSS #tactil)
$("vista").insertAdjacentHTML("beforeend",`<div id="tactil"><div class="cruz">${[["arriba","▲"],["izq","◀"],["der","▶"],["abajo","▼"]].map(([d,t])=>`<button data-dir="${d}" aria-label="Mover ${d}">${t}</button>`).join("")}</div><button id="tAccion" aria-label="Hablar o interactuar">✋</button><button id="tCorrer" aria-pressed="false" aria-label="Correr">🏃</button><button id="tOpc" aria-label="Opciones">⚙</button></div>`);
document.querySelectorAll("[data-dir]").forEach(b=>{const d=b.dataset.dir;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);teclas[d]=1};b.onpointerup=b.onpointercancel=()=>{teclas[d]=0}});
$("tAccion").onclick=()=>{if(!bloqueo)interactuar()};
// opciones del teléfono: tipo de mando y correr (se guardan aparte de la partida)
const OPC_K="vado_opciones";let opc={mando:"cruceta",correr:0};try{Object.assign(opc,JSON.parse(localStorage.getItem(OPC_K)||"{}"))}catch(e){}
function aplicarOpc(){document.body.classList.toggle("solo-tap",opc.mando==="tap");$("tCorrer").setAttribute("aria-pressed",!!opc.correr);try{localStorage.setItem(OPC_K,JSON.stringify(opc))}catch(e){}}
aplicarOpc();
// PC con pantalla ancha: los menús pasan a una columna a la izquierda, fuera del mapa.
if(matchMedia("(pointer:fine) and (min-width:1000px)").matches){document.body.classList.add("lateral");document.querySelector(".cuerpo").prepend($("dock"))}
$("vista").insertAdjacentHTML("beforeend",`<div id="zoom"><button data-z="1" aria-label="Acercar" title="Acercar (+)">+</button><button data-z="-1" aria-label="Alejar" title="Alejar (−)">−</button></div>`);
function zoom(d){opc.zoom=Math.max(.5,Math.min(3,+((opc.zoom||1)+d*.25).toFixed(2)));aplicarOpc();ajustarTamano()}
document.querySelectorAll("#zoom [data-z]").forEach(b=>b.onclick=()=>zoom(+b.dataset.z));
addEventListener("keydown",e=>{if(!E||bloqueo||e.target.closest("input,textarea"))return;if(e.key==="+"||e.key==="=")zoom(1);if(e.key==="-")zoom(-1)});
$("tCorrer").onclick=()=>{opc.correr=opc.correr?0:1;aplicarOpc()};
function abrirOpciones(){const b=(k,t)=>`<button data-mando="${k}"${opc.mando===k?' aria-pressed="true"':' class="sec" aria-pressed="false"'}>${t}</button>`;
 abrirModal(`<h2>Menú</h2><h3>Controles</h3><div class="botones">${b("cruceta","Cruceta y botones")}${b("tap","Solo tocar la pantalla")}</div>
  <p class="nota">Con «solo tocar», toca el suelo para caminar y toca a una persona o una puerta para hablar o entrar. El botón 🏃 para correr sigue a la vista en los dos modos.</p><h3>Inteligencia artificial</h3><p>Usando: <b>${PROV[iaCfg().prov].nombre}</b></p><div class="botones"><button id="opcIA" class="sec">Elegir IA</button></div>${usoHTML()}<p class="nota">Cuenta las veces que el juego le pide algo a la IA (conversaciones, rito, crónica, momentos de combate). Es una estimación: el límite real depende de tu plan.</p><h3>Partida</h3><div class="botones"><button id="opcCambiar" class="sec">Cambiar de personaje</button><button id="opcExportar" class="sec">Exportar partida</button><button id="opcBorrar" class="sec">Borrar personaje y crear otro</button></div><p class="nota">«Cambiar de personaje» guarda esta partida para seguirla luego y te deja crear otro o continuar uno guardado.</p><div class="botones"><button id="opcOk">Volver al juego</button></div>`,true);$("opcBorrar").onclick=borrarPersonaje;$("opcExportar").onclick=()=>{guardar();exportarPartida(E,abrirOpciones)};$("opcCambiar").onclick=abrirPartidas;$("opcIA").onclick=()=>abrirConfigIA(abrirOpciones);
 $("modal").querySelectorAll("[data-mando]").forEach(x=>x.onclick=()=>{opc.mando=x.dataset.mando;aplicarOpc();abrirOpciones()});$("opcOk").onclick=cerrarModal}
$("tOpc").onclick=()=>{if(!bloqueo)abrirOpciones()};
cv.addEventListener("click",e=>{if(bloqueo||!mapa)return;const r=cv.getBoundingClientRect();const k=r.width/(cv.width/2);const tx=Math.floor(((e.clientX-r.left)/k+cam.x)/T),ty=Math.floor(((e.clientY-r.top)/k+cam.y+8)/T);
 const sal=mapa.salidas.find(s=>tx>=s.x&&tx<s.x+s.w&&ty>=s.y&&ty<s.y+s.h);
 ruta=bfs(tx,ty);if(sal&&!mapa.interior){const d=sal.y===0?"arriba":sal.y>=mapa.h-1?"abajo":sal.x===0?"izq":"der";ruta.push(d)}
 if(mapa.interior&&sal)ruta.push("abajo");
 const pu=mapa.puertas.find(p=>p.x===tx&&p.y===ty);if(pu){ruta=bfs(tx,ty);}});

// ---------- ventanas ----------
function abrirModal(html,cerrable){bloqueo={cerrable};teclas={};$("modal").className="";$("modal").innerHTML=html;$("capa").hidden=false;const b=$("modal").querySelector("button,textarea,input");b&&b.focus()}
function cerrarModal(){charla=null;$("modal").className="";bloqueo=null;$("capa").hidden=true;$("modal").innerHTML=""}
$("capa").addEventListener("click",e=>{if(e.target.id==="capa"&&bloqueo&&bloqueo.cerrable)cerrarModal()});
let tAviso;function aviso(t,larga){const a=$("aviso");a.textContent=t;a.hidden=false;clearTimeout(tAviso);tAviso=setTimeout(()=>a.hidden=true,larga?6000:3500)}
// ---------- conversación con NPCs (parte 3: IA máster) ----------
let charla=null; // conversación abierta: {id, ocupado, rechazos}
const nuevaRel=()=>({confianza:0,recuerdos:[],imps:[],promesas:[],favores:[]});
// ---- Memoria por NPC: hilo propio, resumen dentro de la misma llamada (0 llamadas extra) ----
const LIGERO=()=>{const p=iaCfg().prov;return p==="groq"||p==="local"}; // modelos con poco contexto: memoria mínima
const charlaDe=id=>{E.charlas=E.charlas||{};return E.charlas[id]=E.charlas[id]||{ult:[],res:"",t:-1e9,imp:0}};
const hace=m=>{m=Math.max(0,Math.round(m));return m<60?m+" min":m<1440?Math.round(m/60)+" h":Math.round(m/1440)+" d"};
function memNPC(id,j,n,d,abre){const C=charlaDe(id);if(abre!==undefined)C.abre=String(abre||"").replace(/^—/,"").slice(0,140);C.ult.forEach(x=>delete x.d);C.ult.push({j:String(j||"").slice(0,120),n:String(n||"").slice(0,200),d:String(d||"").slice(0,160)});
 if(C.ult.length>(LIGERO()?4:10))C.ult.splice(0,C.ult.length-(LIGERO()?4:10));C.t=E.min}
function addRec(R,t,imp){R.recuerdos=R.recuerdos||[];R.imps=R.imps||[];while(R.imps.length<R.recuerdos.length)R.imps.unshift(1);R.recuerdos.push(t);R.imps.push(imp);
 if(R.recuerdos.length>14){let m=-1,mi=1e9;for(let i=0;i<R.recuerdos.length-1;i++){const v=R.imps[i]*100+i;if(v<mi){mi=v;m=i}}R.recuerdos.splice(m,1);R.imps.splice(m,1)}}
function recTop(R,texto,n){const rs=R.recuerdos||[],im=R.imps||[];if(rs.length<=n)return rs;const w=String(texto||"").toLowerCase().match(/[a-záéíóúñü]{4,}/g)||[];
 return rs.map((t,i)=>{const tl=t.toLowerCase();return[(im[i]||1)*2+i/rs.length*2+w.filter(x=>tl.includes(x)).length*1.5,i,t]}).sort((a,b)=>b[0]-a[0]).slice(0,n).sort((a,b)=>a[1]-b[1]).map(x=>x[2])}
function recadosPara(id){const l=encargosVivos().filter(x=>x.tipo==="recado"&&x.con===id&&!x.visto).map(x=>({de:NPCS[x.npc].nombre,mensaje:x.objetivo||x.titulo}));return l.length?{recados_para_ti:l}:{}}
function hiloNPC(id,texto){const C=charlaDe(id),L=LIGERO(),h={};
 if(C.ult.length){h.ult=(L?C.ult.slice(-2):C.ult).map(x=>[x.j,x.n]);h.hace=hace(E.min-C.t)}
 if(!L&&C.res)h.res=C.res;if(!L&&C.ult.length>=8)h.comprimir=4;
 if(C.animo&&E.min-C.animo.t<360)h.animo=C.animo.m;if(!L&&C.imp>=8)h.reflexionar=1;return h}
function misionActiva(){const M=E.misiones||{activas:{}};const id=Object.keys(M.activas)[0];return id&&MISIONES.find(m=>m.id===id)}
function misionLista(m){const pj=E.pj;return m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n>=m.n:(E.misiones.activas[m.id]||0)>=m.n}
function saludoNPC(id){const lx=listosDe(id)[0];if(lx)return`—¡Ah, eres tú! ¿Ya está lo de «${lx.titulo}»?`;const m=id==="lia"&&E.gremio&&misionActiva();
 if(m)return misionLista(m)?`—¡Volviste! Por tu cara, diría que traes buenas noticias de «${m.titulo}». ¿Vienes a entregarlo?`:`—¿Qué tal va «${m.titulo}»? Cuando lo termines, ven a verme y te pago.`;
 const C0=(E.charlas||{})[id];if(C0&&C0.ult.length){if(C0.abre)return C0.abre;if(E.min-C0.t<1440){const u=C0.ult[C0.ult.length-1];if(u.d)return u.d}}
 if(id==="lia"&&E.gremio)return"—¡Hola de nuevo! ¿Vienes por trabajo? Los avisos están en el tablón; elige uno y me lo pides.";
 const t=NPCS[id].saludo;return E.pj.aspecto.genero==="femenino"?t.replace(/muchacho/g,"muchacha").replace(/Novato/g,"Novata").replace(/¡Bienvenido/g,"¡Bienvenida"):t}
function hablar(npc){const N=NPCS[npc.id];
 const dd={arriba:"abajo",abajo:"arriba",izq:"der",der:"izq"}[jugador.dir];npc.dir=dd;
 E.relaciones[npc.id]={...nuevaRel(),...(E.relaciones[npc.id]||{})};
 abrirModal(`<div class="ch-esc"><div class="ch-caja"><canvas id="chCv" width="${W_ESC*2}" height="${H_ESC*2}"></canvas><div class="esc-log" id="chLog" aria-live="polite"></div></div>
  <div class="ch-pie"><div class="ch-dialogo"><div class="ch-nom"><b>${esc(N.nombre)}</b> <small>${esc(N.papel)} · ${fecha(E.min).anio-N.nacido} años</small><span class="rel" id="relNPC"></span></div>
  <p class="ch-yo" id="chYo"></p><p class="ch-dice" id="hist" aria-live="polite"></p><p class="ch-acc" id="chAcc"></p></div>
  <div class="opc" id="opc"></div><div class="botones" id="serv"></div>
  <div class="escribir"><textarea id="txt" rows="2" maxlength="400" placeholder="Escribe lo que dices o haces… (Enter para enviar)"></textarea><button id="enviar">Decir</button><button id="cerrar" class="sec">Despedirse</button></div>
  <div id="usoNPC"></div></div></div>`,1);
 $("modal").className="m-charla";
 charla={id:npc.id,saludo:saludoNPC(npc.id)};escenaCharla(N);linea(npc.id,charla.saludo);charla.gesto={g:"sonrie",t0:performance.now()};
 serviciosNPC(npc.id).forEach(([t,f])=>{const b=document.createElement("button");b.textContent=t;b.onclick=f;$("serv").append(b)});
 opciones(opcionesBase(npc.id));pintarRel(npc.id);
 $("enviar").onclick=()=>enviar($("txt").value);
 $("txt").onkeydown=e=>{if(e.key!=="Escape")e.stopPropagation();if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();enviar($("txt").value)}};
 $("cerrar").onclick=()=>{charla=null;cerrarModal()};
 const yo=charla;iaSample().then(s=>{if(s||charla!==yo)return;$("txt").placeholder="La IA aún no responde en esta vista. Escribe igual: al enviar se vuelve a intentar y, si falla, verás el motivo."})} // no se bloquea: use() puede dar null al principio y luego funcionar
// Escena cara a cara: el entorno real (difuminado) de fondo, el NPC de frente y tu personaje de espaldas. El gesto que pide la IA se ve como un globo y un movimiento.
const GESTO={neutral:["",""],sonrie:["🙂","respira"],rie:["😄","salta"],serio:["😐",""],enfadado:["💢","tiembla"],sorprendido:["❗","brinco"],triste:["💧","baja"],pensativo:["💭","ladea"],nervioso:["💦","tiembla"],asiente:["","asiente"],niega:["","niega"]};
function escenaCharla(N){const cvC=$("chCv"),x=cvC.getContext("2d"),yo=charla;x.imageSmoothingEnabled=false;
 const fondo=document.createElement("canvas");fondo.width=W_ESC;fondo.height=H_ESC;const f=fondo.getContext("2d");
 const k=Math.max(W_ESC/cv.width,H_ESC/cv.height);f.filter="blur(3px) brightness(.55)";f.drawImage(cv,(W_ESC-cv.width*k)/2,(H_ESC-cv.height*k)/2,cv.width*k,cv.height*k);f.filter="none";
 const g=f.createLinearGradient(0,H_ESC*.5,0,H_ESC);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.7)");f.fillStyle=g;f.fillRect(0,0,W_ESC,H_ESC);
 const npcImg=spritePJ(N.a,"abajo",0),pjImg=spritePJ(aspectoPJ(E.pj),"arriba",0),t0=performance.now();
 function cuadro(now){if(charla!==yo||!document.body.contains(cvC))return;requestAnimationFrame(cuadro);const t=(now-t0)/1000;
  x.setTransform(2,0,0,2,0,0);x.imageSmoothingEnabled=false;x.drawImage(fondo,0,0);
  const G=yo.gesto||{g:"neutral",t0},[emo,mov]=GESTO[G.g]||GESTO.neutral,tg=(now-G.t0)/1000,hab=(now-(yo.habla||0))/1000;
  let dx=0,dy=Math.sin(t*2)*1.5,ang=0;
  if(hab<1.6)dy-=Math.abs(Math.sin(hab*9))*3;
  if(tg<1.4){const q=1-tg/1.4;
   if(mov==="salta")dy-=Math.abs(Math.sin(tg*12))*10*q;else if(mov==="tiembla")dx+=Math.sin(tg*60)*3*q;else if(mov==="brinco")dy-=Math.sin(Math.min(1,tg*3)*Math.PI)*16;
   else if(mov==="asiente")dy+=Math.abs(Math.sin(tg*8))*6*q;else if(mov==="niega")dx+=Math.sin(tg*14)*6*q}
  if(mov==="baja")dy+=4;if(mov==="ladea")ang=-.06;
  const s=4,nx=440,ny=205;
  x.fillStyle="rgba(0,0,0,.35)";x.beginPath();x.ellipse(nx,ny+2,48,10,0,0,7);x.fill();
  x.save();x.translate(nx+dx,ny+dy);x.rotate(ang);x.drawImage(npcImg,-16*s,-40*s,32*s,40*s);x.restore();
  if(emo&&tg<6){const a=Math.min(1,tg*4)*(tg>5?6-tg:1);x.globalAlpha=a;x.fillStyle="#fffbe8";x.beginPath();x.ellipse(nx+70,ny-40*s+8-Math.min(1,tg*4)*6,22,18,0,0,7);x.fill();
   x.font="22px serif";x.textAlign="center";x.textBaseline="middle";x.fillText(emo,nx+70,ny-40*s+9-Math.min(1,tg*4)*6);x.globalAlpha=1}
  const ret=typeof retratoExt==="function"&&retratoExt(N.a.arte,G.g);if(ret){const rx=12,ry=12;x.fillStyle="rgba(0,0,0,.55)";x.fillRect(rx-4,ry-4,152,152);x.drawImage(ret,rx,ry,144,144)}
  const ps=5;x.drawImage(pjImg,120-16*ps,H_ESC-34*ps+Math.sin(t*2+1)*1.2,32*ps,40*ps)}
 requestAnimationFrame(cuadro)}
// Solo se ve el último mensaje: lo que dijiste, lo que dice el NPC y lo que hace. Las notas del juego salen como avisos.
function partirNarr(t){const p=String(t||"").split("—");if(p.length<2)return["",t.trim()];
 const dice=p.filter((_,i)=>i%2).join(" ").replace(/\s+/g," ").trim(),acc=p.filter((_,i)=>!(i%2)).map(z=>z.replace(/^[\s.,;:]+/,"").trim()).filter(Boolean).join(" ");return[dice,acc]}
function decir(r){if(!charla)return;let dice=String(r.dice||"").trim(),acc=String(r.accion||"").trim();
 if(!dice&&!acc)[dice,acc]=partirNarr(r.narracion);
 if(dice||acc){charla.habla=dice?performance.now():0;const h=$("hist");if(h)h.textContent=dice;const a=$("chAcc");if(a)a.textContent=acc}
 charla.gesto={g:GESTO[r.gesto]?r.gesto:"neutral",t0:performance.now()}}
function barraRel(c){const w=Math.abs(c)*5;return`<span class="rb"><i class="${c<0?"neg":""}" style="${c<0?`left:${50-w}%;`:""}width:${w}%"></i></span>`}
function relacionesHTML(){const l=Object.entries(E.relaciones||{}).filter(([id,R])=>NPCS[id]&&(R.confianza||(R.recuerdos||[]).length)).sort((a,b)=>b[1].confianza-a[1].confianza);
 return`<h3>Gente que conoces</h3>`+(l.length?`<ul class="rels">${l.map(([id,R])=>`<li><div class="rel"><b>${esc(NPCS[id].nombre)}</b> ${TRATO(R.confianza)}${barraRel(R.confianza)}</div>${R.recuerdos.length?`<small>${esc(R.recuerdos[R.recuerdos.length-1])}</small>`:""}</li>`).join("")}</ul>`:`<p class="nota">Habla con la gente del pueblo: lo que les digas y hagas cambia cómo te tratan.</p>`)}
function pintarRel(id){const u=$("usoNPC");if(u)u.innerHTML=usoHTML();const el=$("relNPC");if(!el)return;const c=(E.relaciones[id]||{confianza:0}).confianza;el.innerHTML=`Relación: <b>${TRATO(c)}</b>${barraRel(c)}`}
function opcionesBase(id){const m=id==="lia"&&E.gremio&&misionActiva();
 return[...(m&&misionLista(m)?[["Vengo a entregar el encargo",()=>entregarMision(m)]]:[]),...listosDe(id).map(x=>[`Vengo a entregar «${x.titulo}»`,()=>entregarEncargo(x)])]}
const listosDe=id=>encargosVivos().filter(x=>x.npc===id&&(x.tipo!=="recado"||x.visto)&&encListo(x));
// Entregar un encargo de la gente tampoco gasta IA: frase fija, paga el motor y queda en la memoria.
function entregarEncargo(x){const id=x.npc,out={lineas:[]},err=accionMision({accion:"completar",id:x.id},id,out),N=NPCS[id];
 if(err){linea(id,"—Mmm, todavía no está: "+err+".");return}
 const texto=`Vengo a entregar «${x.titulo}».`,fijo="—¡Lo hiciste! Sabía que podía contar contigo. Toma, te lo has ganado.",R=E.relaciones[id];
 if(R){R.confianza=clamp(R.confianza+1,-10,10);addRec(R,`Cumplió el encargo «${x.titulo}»`,2);out.lineas.push([`${N.nombre.split(" ")[0]} te aprecia más.`])}
 linea("yo",texto);linea(id,fijo);notas(out);pasar(TIEMPO.charla);memNPC(id,texto,fijo,fijo);
 guardar();actualizarHUD();pintarRel(id);opciones(opcionesBase(id))}
// Una línea del historial. quien: id de NPC, "yo" o "" (nota del juego).
function linea(quien,texto,sello){const h=$("hist");if(!h)return;
 if(quien==="yo"){$("chYo").textContent=texto;$("hist").textContent="";$("chAcc").textContent="";return}
 if(quien==="narr")return decir({narracion:texto});
 if(quien)return decir({narracion:"—"+String(texto).replace(/^—/,""),gesto:"sonrie"});
 const p=document.createElement("p");p.className="nota-j";p.textContent=texto;if(sello){const s=document.createElement("span");s.className="sello";s.textContent=sello;p.append(s)}
 $("chLog").append(p);setTimeout(()=>p.remove(),9000);return p}
function opciones(lista){const o=$("opc");if(!o)return;o.innerHTML="";lista.forEach(([t,f])=>{const b=document.createElement("button");b.className="chip";b.textContent=t;b.onclick=f||(()=>enviar(t));o.append(b)})}
function pensando(si){const h=$("hist");if(!h)return;const p=h.querySelector(".pensando");if(p)p.remove();if(si){const q=document.createElement("span");q.className="pensando";q.innerHTML="<i></i><i></i><i></i>";h.append(q)}
 ["txt","enviar"].forEach(k=>{if($(k))$(k).disabled=si});$("opc")&&$("opc").querySelectorAll("button").forEach(b=>b.disabled=si)}
function npcEntrada(id,texto){const R=E.relaciones[id]||nuevaRel(),c=R.confianza,[canon,sec]=CANON[id]||[NPCS[id].papel,[]];
 return{id,nombre:NPCS[id].nombre,canon:canon+" "+RUMORES,secretos:sec.map(([texto,n])=>({texto,revelar_si_confianza:n})),
  relacion:{confianza:c,trato:c<=-6?"enemigo":c<=-2?"rival":c<=1?(R.recuerdos.length?"conocido":"desconocido"):c<=5?"amigo":"aliado",promesas:R.promesas,favores:R.favores,recuerdos:recTop(R,texto,LIGERO()?3:5),...(R.op&&!LIGERO()?{opinion:R.op}:{})}}}
function tablonIA(){const M=E.misiones||{activas:{},hechas:[]};return MISIONES.filter(m=>!M.hechas.includes(m.id)).map(m=>({id:m.id,titulo:m.titulo,K:m.K,objetivo:m.desc,estado:M.activas[m.id]===undefined?"disponible":misionLista(m)?"lista_para_entregar":"activa"}))}
function entradaTurno(id,texto,corto){const f=fecha(E.min),pj=E.pj,r=recursos(pj),ord=ATR.slice().sort((a,b)=>pj.atr[b]-pj.atr[a]),M=E.misiones||{activas:{}};
 const L=LIGERO(),G=E.memoria.resumen||"",gp=G.split(/\s+/).filter(Boolean),
  mem=L?{resumen:gp.slice(-50).join(" ")}:{resumen:gp.length>300?gp.slice(-200).join(" "):G,...(gp.length>120?{comprimir:90}:{})};
 const e={fecha:{dia:f.dia,mes:f.mes,anio:f.anio,hora:f.hora,fase:fase(f.h)},
  lugar:{id:E.mapa,nombre:mapa.nombre,...(L?{}:{descripcion:LUGAR_DESC[E.mapa]||""}),presentes:ents.filter(x=>x.tipo==="npc").map(x=>x.id)},
  pj:{nombre:pj.nombre,genero:pj.aspecto.genero||"masculino",raza:RAZAS[pj.raza].nombre,edad:edad(pj,E.min),clase:CLASES[pj.clase].nombre,subclase:pj.subclase||null,talento:pj.talento,nivel:pj.nivel,
   vida:`${pj.vida}/${r.vida}`,mana:`${pj.mana}/${r.mana}`,energia:`${pj.energia}/${r.energia}`,oro:dinero(pj.cobre),rasgos:pj.rasgos,personalidad:pj.personalidad||"",
   miembro_gremio:!!E.gremio,atributos_altos:ord.slice(0,3).map(k=>ATR_NOMBRE[k]),atributos_bajos:ord.slice(-2).map(k=>ATR_NOMBRE[k]),
   inventario_resumen:pj.inventario.slice(0,L?6:12).map(i=>(i.n>1?i.n+" ":"")+i.nombre),
   misiones:[...Object.keys(M.activas).map(k=>{const m=MISIONES.find(x=>x.id===k);return{id:k,titulo:m.titulo,de:"gremio (Lía)",estado:misionLista(m)?"lista_para_entregar":"activa"}}),...encargosVivos().map(x=>({id:x.id,titulo:x.titulo,...(x.con?{con:x.con}:{}),objetivo:x.objetivo,de:x.npc,estado:encListo(x)?"lista_para_entregar":"activa"}))]},
  npcs:[npcEntrada(id,texto)],hilo:hiloNPC(id,texto),...recadosPara(id),trama:tramaDia(f.diaAbs),memoria:mem,
  catalogo:{...((OBJ_NPC[id]||[]).length?{objetos:OBJ_NPC[id]}:{}),...(id==="lia"&&E.gremio?{misiones_tablon:tablonIA()}:{}),monstruos_mision:ESP_MISION(),npcs_recado:Object.keys(NPCS).filter(k=>k!==id),materiales_mision:Object.keys(matsMision())},
  entrada:{texto}};
 if(corto){delete e.catalogo;delete e.trama;delete e.memoria;e.pj={nombre:pj.nombre,genero:e.pj.genero,raza:e.pj.raza,clase:e.pj.clase,nivel:pj.nivel,rasgos:pj.rasgos,personalidad:pj.personalidad||""}}
 return e}
// Envía lo que dice el jugador. motor: resultado ya resuelto por el juego (p. ej. encargo aceptado), para que la IA lo narre.
async function enviar(texto,motor){texto=String(texto||"").trim().slice(0,400);const yo=charla;if(!texto||!yo||yo.ocupado)return;const id=yo.id;
 linea("yo",texto);$("txt").value="";opciones([]);yo.ocupado=1;pensando(true);pasar(TIEMPO.charla);contar("charlas");
 const ent=entradaTurno(id,texto);if(yo.saludo&&!charlaDe(id).ult.length)ent.hilo.saludo=yo.saludo;yo.saludo=null;if(motor||yo.rechazos)ent.resultado_motor={...(motor||{}),...(yo.rechazos?{rechazado:yo.rechazos}:{})};yo.rechazos=null;
 let r,err;try{r=await llamarMaster("turno",ent)}catch(e){err=e&&e.code}
 if(charla!==yo)return;
 if(err){pensando(false);yo.ocupado=0;linea("",(SIN_IA[err]||"La IA no respondió.")+` (código: ${err})`);return}
 if(!r){pensando(false);yo.ocupado=0;linea("","El momento pasa sin más.");return}
 let out=aplicarSalida(r,id);
 if(out.prueba){decir(r);const e2=entradaTurno(id,texto,1);e2.resultado_motor=out.prueba;e2.previa=r.narracion;
  let r2=null;try{r2=await llamarMaster("resultado",e2)}catch(e){}if(charla!==yo)return;
  if(r2){out=aplicarSalida(r2,id);r=r2}else r={narracion:"",opciones:[]}}
 pensando(false);yo.ocupado=0;decir(r);notas(out);
 yo.rechazos=out.rechazos.length?out.rechazos:null;
 memNPC(id,texto,r.narracion,r.dice||partirNarr(r.narracion)[0],r.abre);
 encargosVivos().forEach(x=>{if(x.tipo==="recado"&&x.con===id&&!x.visto){x.visto=1;linea("",`Recado cumplido: hablaste con ${NPCS[id].nombre.split(" ")[0]}. Vuelve con ${NPCS[x.npc].nombre.split(" ")[0]}.`)}});guardar();
 opciones([...opcionesBase(id),...r.opciones.map(t=>[t])]);pintarRel(id);out.despues&&out.despues();$("txt")&&$("txt").focus()}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Ejecuta con el motor lo que pidió la IA (lista cerrada del contrato). Lo rechazado se le cuenta en la siguiente llamada.
function aplicarSalida(r,id){const out={rechazos:[],lineas:[]},pj=E.pj,dia=fecha(E.min).diaAbs;const grande=r.acciones.some(a=>a.tipo==="hecho");
 for(const a of r.acciones){let e=null;
  switch(a.tipo){
   case"prueba":{const p=resolverPrueba(pj,a.atributo,a.dificultad);if(!p){e="atributo o dificultad no válidos";break}
    if(!p.exito&&pj.talento==="Suerte del Sauce"){if(!E.sauce||E.sauce.d!==dia)E.sauce={d:dia,n:0};if(E.sauce.n<3){E.sauce.n++;Object.assign(p,resolverPrueba(pj,a.atributo,a.dificultad))}} // en silencio
    out.prueba={prueba:a.motivo||"",...p};break}
   case"mision":e=accionMision(a,id,out);break
   case"pago":{const c=cifraPago(a.nivel,pj.nivel);if(!c){e="nivel de pago no válido";break}
    if(a.de==="pj"){if(pj.cobre<c){e="no tiene suficiente dinero";break}pj.cobre-=c;out.lineas.push([`Pagas ${dinero(c)}.`])}else if(a.a==="pj"){pj.cobre+=c;out.lineas.push([`Recibes ${dinero(c)}.`])}else e="solo pagos con el jugador";break}
   case"dar_objeto":{const n=clamp(a.cantidad|0||1,1,3);
    if(a.a==="pj"){if(!(OBJ_NPC[a.de]||[]).includes(a.objeto)||!OBJ[a.objeto]){e="ese NPC no tiene ese objeto";break}if(!aBolsa(pj,consumible(a.objeto,n))){e="la bolsa está llena";break}out.lineas.push([`Recibes ${n} × ${OBJ[a.objeto].nombre}.`])}
    else if(a.de==="pj"){const it=pj.inventario.find(i=>i.id===a.objeto);if(!it||(it.n||1)<n){e="el jugador no tiene eso";break}it.n=(it.n||1)-n;if(it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1);out.lineas.push([`Entregas ${n} × ${it.nombre}.`])}
    else e="solo entre el jugador y un NPC";break}
   case"esperar":pasar(clamp(+a.horas||0,0,8)*60);break
   case"descansar":if(id==="remedios")out.despues=dormir;else e="solo se duerme en la posada";break
   case"usar_objeto":{const i=pj.inventario.findIndex(x=>x.id===a.objeto);if(i<0)e="no lo tiene";else usarFuera(i);break}
   case"hecho":{const H=E.hechos=E.hechos||[];H.push({dia,texto:String(a.texto||"").slice(0,200)});if(H.length>30)H.splice(0,H.length-30)}break
   default:e="no disponible en esta versión"}
  if(e)out.rechazos.push(`${a.tipo}: ${e}`)}
 r.relaciones.forEach(x=>{if(!NPCS[x.npc])return;const R=E.relaciones[x.npc]={...nuevaRel(),...(E.relaciones[x.npc]||{})},tope=grande?3:2;
  if(x.confianza){const antes=R.confianza;R.confianza=clamp(R.confianza+clamp(Math.round(+x.confianza)||0,-tope,tope),-10,10);if(R.confianza!==antes)out.lineas.push([`${NPCS[x.npc].nombre.split(" ")[x.npc==="ysolde"||x.npc==="remedios"?1:0]} ${R.confianza>antes?"te aprecia más":"te aprecia menos"}${TRATO(R.confianza)!==TRATO(antes)?` (ahora: ${TRATO(R.confianza).toLowerCase()})`:""}.`])}
  if(x.recuerdo){const im=clamp(Math.round(+x.imp)||1,1,3);addRec(R,`${String(x.recuerdo).slice(0,160)} (día ${dia})`,im);charlaDe(x.npc).imp+=im}
  if(x.animo)charlaDe(x.npc).animo={m:String(x.animo).slice(0,40),t:E.min};if(x.opinion){R.op=String(x.opinion).slice(0,200);charlaDe(x.npc).imp=0}
  if(x.promesa)R.promesas=[...R.promesas,x.promesa].slice(-4);if(x.favor)R.favores=[...R.favores,x.favor].slice(-4)});
 r.rasgos.forEach(x=>{if(!RASGOS.includes(x.rasgo))return;pj.evid=pj.evid||{};const v=pj.evid[x.rasgo]=(pj.evid[x.rasgo]||0)+(x.evidencia>0?1:-1);
  if(v>=5&&!pj.rasgos.includes(x.rasgo)&&pj.rasgos.length<5){pj.rasgos.push(x.rasgo);pj.evid[x.rasgo]=0;out.lineas.push([`Tu forma de ser cambia: ahora eres ${x.rasgo}.`])}
  if(v<=-5&&pj.rasgos.includes(x.rasgo)){pj.rasgos=pj.rasgos.filter(k=>k!==x.rasgo);pj.evid[x.rasgo]=0;out.lineas.push([`Ya no eres tan ${x.rasgo} como antes.`])}});
 const an=String(r.memoria.anotar||"").trim();if(an)E.memoria.resumen=(E.memoria.resumen+" "+an).trim();
 const mg=String(r.memoria.global||"").trim();if(mg)E.memoria.resumen=mg.slice(0,900);
 const mn=String(r.memoria.npc||"").trim(),C=charlaDe(id);if(mn&&C.ult.length>=8){C.res=mn.slice(0,500);C.ult.splice(0,4)}
 guardar();actualizarHUD();actualizarPanel();return out}
function aceptarMision(mid,out){const M=E.misiones=E.misiones||{activas:{},hechas:[]},m=MISIONES.find(x=>x.id===mid);
 if(!E.gremio)return"no es miembro del gremio";if(!m||M.hechas.includes(mid))return"ese encargo no está en el tablón";if(M.activas[mid]!==undefined)return null;if(misionActiva())return"ya lleva otro encargo";
 M.activas[mid]=0;out.lineas.push([`Encargo aceptado: ${m.titulo}. Lo tienes en tu diario (J).`,"Aceptado"]);return null}
function completarMision(mid,out){const M=E.misiones||{activas:{},hechas:[]},m=MISIONES.find(x=>x.id===mid),pj=E.pj;
 if(!m||M.activas[mid]===undefined)return M.hechas.includes(mid)?null:"no lleva ese encargo";if(!misionLista(m))return"aún no está cumplido";
 if(m.entrega){const it=pj.inventario.find(i=>i.id===m.entrega);it.n-=m.n;if(it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1)}
 const pr=premioMision(m);delete M.activas[mid];M.hechas.push(mid);pj.cobre+=pr.cobre;const sube=ganarXP(pj,pr.xp);evento(`${pj.nombre} cumplió el encargo del gremio «${m.titulo}».`);if(sube)evento(`${pj.nombre} subió al nivel ${pj.nivel}.`);
 out.lineas.push([`Lía te paga ${dinero(pr.cobre)}. +${pr.xp} XP.${sube?` ¡Subes al nivel ${pj.nivel}!`:""}`,"Pagado"]);return null}
// ---------- encargos que nacen de la historia (la IA los crea con mision crear; el motor pone la paga) ----------
const ESP_MISION=()=>Object.keys(ESPECIES).filter(k=>!ESPECIES[k].jefe);
function matsMision(){const r={};Object.values(FICHA).forEach(F=>{(F.mat||[]).forEach(m=>{if(m)r[m[0]]=m[1]});if(F.extra)r[F.extra[0]]=F.extra[1]});return r}
const encargosVivos=()=>(E.encargos||[]).filter(x=>!x.hecho);
function encListo(x){return x.tipo==="cazar"?x.prog>=x.n:x.tipo==="entregar"?(E.pj.inventario.find(i=>i.id===x.entrega)||{n:0}).n>=x.n:!x.con||!!x.visto}
function accionMision(a,id,out){const h=String(a.id||"").startsWith("h");
 if(a.accion==="crear")return crearEncargo(a,id,out);
 if(!h)return a.accion==="aceptar"?aceptarMision(a.id,out):a.accion==="completar"?completarMision(a.id,out):a.accion==="fallar"?(misionActiva()&&misionActiva().id===a.id?(delete E.misiones.activas[a.id],null):"no lleva ese encargo"):"acción de misión no válida";
 const x=encargosVivos().find(y=>y.id===a.id);if(!x)return"no lleva ese encargo";
 if(a.accion==="fallar"){x.hecho="fallado";return null}
 if(a.accion!=="completar")return"acción de misión no válida";if(!encListo(x))return"aún no está cumplido";
 const pj=E.pj;if(x.tipo==="entregar"){const it=pj.inventario.find(i=>i.id===x.entrega);it.n-=x.n;if(it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1)}
 const pr=premioMision(x);x.hecho="cumplido";pj.cobre+=pr.cobre;const sube=ganarXP(pj,pr.xp);evento(`${pj.nombre} cumplió el encargo «${x.titulo}» de ${NPCS[x.npc].nombre}.`);if(sube)evento(`${pj.nombre} subió al nivel ${pj.nivel}.`);
 out.lineas.push([`${NPCS[x.npc].nombre.split(" ")[0]} te paga ${dinero(pr.cobre)}. +${pr.xp} XP.${sube?` ¡Subes al nivel ${pj.nivel}!`:""}`,"Cumplido"]);return null}
function crearEncargo(a,id,out){if((id==="lia"||id==="hagen")&&!E.gremio)return"no es miembro del gremio: el gremio solo da encargos a sus miembros (que se inscriba con Lía)";if(encargosVivos().length>=3)return"ya lleva 3 encargos de gente del pueblo";
 const K=clamp(Math.round(+a.K)||1,1,5),tipo=["cazar","entregar","recado"].includes(a.meta)?a.meta:a.especie?"cazar":a.material?"entregar":"recado",x={id:"h"+(E.nEnc=(E.nEnc||0)+1),npc:id,titulo:String(a.titulo||"Un favor").slice(0,60),objetivo:String(a.objetivo||"").slice(0,200),K,nivel:E.pj.nivel,tipo,prog:0,dia:fecha(E.min).diaAbs};
 if(tipo==="recado"){if(!NPCS[a.con]||a.con===id)return"recado sin destinatario válido (campo con: id de otro NPC del pueblo)";x.con=a.con}
 if(tipo==="cazar"){if(!ESP_MISION().includes(a.especie))return"especie no válida";x.esp=a.especie;x.n=clamp(a.cantidad|0||3,1,8)}
 if(tipo==="entregar"){if(!matsMision()[a.material])return"material no válido";x.entrega=a.material;x.n=clamp(a.cantidad|0||1,1,5)}
 (E.encargos=E.encargos||[]).push(x);out.lineas.push([`Nuevo encargo de ${NPCS[id].nombre.split(" ")[0]}: ${x.titulo}. Está en tu diario (J).`,"Aceptado"]);return null}
// Registro de lo que pasa (para la crónica).
// Registro: lo último que le pasó al personaje (botín, oro, relaciones, encargos), para el apartado Registro (R).
function registrar(t){if(!E||!t)return;const f=fecha(E.min);(E.registro=E.registro||[]).push({f:`${f.dia} de ${f.mes}, ${f.hora}`,t});if(E.registro.length>80)E.registro.splice(0,E.registro.length-80);if(pestana==="registro")actualizarPanel()}
function notas(out){out.lineas.forEach(([t,s])=>{linea("",t,s);registrar(t)})}
function evento(t){(E.eventos=E.eventos||[]).push({dia:fecha(E.min).diaAbs,fecha:`${fecha(E.min).dia} de ${fecha(E.min).mes}`,texto:t});if(E.eventos.length>40)E.eventos.splice(0,E.eventos.length-40)}
// Pedir y entregar encargos hablando con Lía: el motor lo resuelve y la IA lo narra. Sin IA, Lía responde con frases fijas.
function hablarCon(id){const e=ents.find(x=>x.id===id);if(e)hablar(e);return e}
function pedirMision(m){if(!hablarCon("lia"))return;const out={lineas:[]},err=aceptarMision(m.id,out);if(err){linea("lia","—Uy, ahora mismo no puedo darte ese: "+err+".");return}
 guardar();actualizarPanel();conLia(`Vengo a pedir el encargo «${m.titulo}».`,{mision_aceptada:m.id,titulo:m.titulo},`—¡«${m.titulo}»! Buena elección. Te lo apunto… listo, es tuyo. Ten cuidado ahí fuera y vuelve a contarme.`,out)}
function entregarMision(m){const out={lineas:[]},err=completarMision(m.id,out);if(err){linea("lia","—Mmm, todavía no está: "+err+".");return}
 guardar();actualizarHUD();actualizarPanel();conLia("Vengo a entregar el encargo.",{mision_completada:m.id,titulo:m.titulo,pagado:true},`—¡Lo lograste! «${m.titulo}», cumplido. Aquí tienes lo tuyo, bien ganado.`,out)}
// Pedir y entregar encargos no gasta IA: Lía responde con frases fijas y queda en la memoria para las charlas siguientes.
function conLia(texto,motor,fijo,out){if(!charla)return;linea("yo",texto);linea("lia",fijo);notas(out);pasar(TIEMPO.charla);
 memNPC("lia",texto,fijo,fijo);guardar();opciones(opcionesBase("lia"))}
function pedirViaje(s){
 const min=s.horas*60,real=s.horas*7.5;const dest=MAPAS[s.destino].nombre;
 abrirModal(`<h2>Viajar a ${esc(dest)}</h2><p>El camino toma <b>${s.horas} hora${s.horas>1?"s":""}</b> de juego, que son <b>${real} minutos reales</b>. Mientras tanto no puedes jugar; al llegar verás lo que pasó en el camino.</p>
  ${fecha(E.min+min).h>=22||fecha(E.min+min).h<5?'<p class="alerta">Llegarías de noche. "Al que lo pilla la medianoche en el camino, el camino se lo queda."</p>':""}
  <div class="botones"><button id="ir">Emprender el viaje</button><button id="no" class="sec">Quedarme</button></div>`,1);
 $("no").onclick=cerrarModal;$("ir").onclick=()=>{E.viaje={destino:s.destino,llegada:s.llegada,min,inicio:Date.now(),fin:Date.now()+real*60000};guardar();mostrarViaje()}}
function mostrarViaje(){const v=E.viaje;const dest=MAPAS[v.destino].nombre;
 abrirModal(`<h2>De camino a ${esc(dest)}</h2><p id="vt"></p><div class="barra"><i id="vb"></i></div>
  <p class="nota">Puedes cerrar el juego: el viaje sigue y al volver llegas.</p><div class="botones"><button id="saltar">Saltar tiempo (prototipo)</button></div>`);
 const tick=()=>{if(!E.viaje)return;const resta=Math.max(0,v.fin-Date.now());$("vt")&&($("vt").textContent=`Faltan ${Math.floor(resta/60000)} min ${Math.floor(resta%60000/1000)} s reales.`);$("vb")&&($("vb").style.width=(100*(1-resta/(v.fin-v.inicio)))+"%");if(resta<=0)llegar();else setTimeout(tick,500)};
 $("saltar").onclick=llegar;tick()}
function llegar(){const v=E.viaje;if(!v)return;E.viaje=null;cerrarModal();E.bajoTecho=false;pasar(v.min);entrarMapa(v.destino,v.llegada[0],v.llegada[1],v.destino==="pueblo"?"abajo":"arriba");
 abrirModal(`<h2>Llegas a ${esc(MAPAS[v.destino].nombre)}</h2><p>El viaje fue tranquilo. Son las ${fecha(E.min).hora}.</p><p class="nota">En la parte 2 el camino podrá traer encuentros que tendrás que resolver al llegar.</p><div class="botones"><button id="ok">Continuar</button></div>`,1);$("ok").onclick=cerrarModal}

// ---------- HUD y panel ----------
function barra(id,v,max){$(id).style.width=Math.max(0,100*v/max)+"%";$(id+"t").textContent=`${Math.round(v)}/${max}`}
function actualizarHUD(){if(!E)return;const f=fecha(E.min),r=recursos(E.pj);
 $("fecha").textContent=`${f.dia} de ${f.mes} de ${f.anio} ER`;$("hora").textContent=`${f.hora} · ${fase(f.h)}${f.h<4&&f.h>=0?" · Horas Lobunas":""}`;
 barra("bv",E.pj.vida,r.vida);barra("bm",E.pj.mana,r.mana);barra("be",E.pj.energia,r.energia);}
// ---------- paneles a pantalla completa (se abren con teclas o con la barra de abajo) ----------
const PANELES=[["personaje","Personaje","KeyC","C"],["habilidades","Habilidades","KeyH","H"],["inventario","Inventario","KeyI","I"],["misiones","Misiones","KeyJ","J"],["bestiario","Bestiario","KeyB","B"],["mapa","Mapa","KeyM","M"],["registro","Registro","KeyR","R"]];
let pestana=null,pagBest=0,mapaAbierto=null,selInv=null;
function abrirPanel(p){if(CB)return;if(bloqueo&&!bloqueo.panel)return;if(pestana===p){cerrarPanel();return}
 const nuevo=!pestana;pestana=p;bloqueo={panel:1};teclas={};ruta=[];$("libro").hidden=false;$("libro").dataset.tema=p;if(nuevo){$("libro").classList.remove("abre");void $("libro").offsetWidth;$("libro").classList.add("abre")}
 if(p!=="mapa")mapaAbierto=null;actualizarPanel()}
function cerrarPanel(){pestana=null;bloqueo=null;$("libro").hidden=true;selInv=null}
$("dock").innerHTML=PANELES.map(([k,t,,l])=>`<button data-p="${k}"><canvas width="16" height="16" data-dk="${k}"></canvas><span>${t}</span><kbd>${l}</kbd></button>`).join("");
$("dock").querySelectorAll("canvas").forEach(c=>c.getContext("2d").drawImage(ICONO({personaje:"tela",habilidades:"baculo",inventario:"racion",misiones:"pergamino",bestiario:"libro",registro:"gema",mapa:"mapa"}[c.dataset.dk]),0,0));
$("libroTabs").innerHTML=PANELES.map(([k,t,,l])=>`<button data-p="${k}">${t} <kbd>${l}</kbd></button>`).join("")+`<button id="libroX" class="cerrar" aria-label="Cerrar">✕ <kbd>Esc</kbd></button>`;
document.querySelectorAll("[data-p]").forEach(b=>b.addEventListener("click",()=>abrirPanel(b.dataset.p)));
$("libroX").onclick=cerrarPanel;
addEventListener("keydown",e=>{if(!E||CB||e.target.closest("input,textarea"))return;const p=PANELES.find(x=>x[2]===e.code);
 if(p&&(!bloqueo||bloqueo.panel)){abrirPanel(p[0]);e.preventDefault();return}
 if(bloqueo&&bloqueo.panel){if(e.code==="Escape"){if(mapaAbierto){mapaAbierto=null;actualizarPanel()}else cerrarPanel()}
  if(pestana==="bestiario"&&(e.code==="ArrowRight"||e.code==="ArrowLeft")){pagBest+=e.code==="ArrowRight"?1:-1;actualizarPanel()}}},true);
const tip=t=>` data-tip="${esc(t)}"`;
function actualizarPanel(){if(!E||!pestana)return;document.querySelectorAll("#libroTabs [data-p]").forEach(b=>b.setAttribute("aria-selected",b.dataset.p===pestana));
 const pj=E.pj,r=recursos(pj),C=CLASES[pj.clase],el=$("contenido"),hecho=err=>{if(err)aviso(err);guardar();actualizarHUD();actualizarPanel()};
 const ico=(k,cls="ico")=>`<canvas class="${cls}" width="16" height="16" data-i="${k}"></canvas>`;
 if(pestana==="registro"){const l=(E.registro||[]).slice().reverse(),u=E.ultTurno;
  el.innerHTML=`<div class="reg-p"><h2>Registro</h2><p class="nota">Lo último que te ha pasado, lo más reciente arriba.</p>${u&&u.lineas.length?`<h3>Último turno de combate · ${esc(u.f)}</h3><ul>${u.lineas.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}
   <h3>Historia reciente</h3>${l.length?`<ul>${l.map(x=>`<li><small>${esc(x.f)}</small> ${esc(x.t)}</li>`).join("")}</ul>`:`<p class="nota">Aún no ha pasado nada que contar.</p>`}</div>`;return}
 if(pestana==="personaje"){const P=combatientePJ(pj);
  el.innerHTML=`<div class="pj3"><section class="pj-retrato"><canvas id="mini" width="64" height="80"></canvas><h2>${esc(pj.nombre)}</h2><p>${RAZAS[pj.raza].nombre} · ${C.nombre}${pj.subclase?` (${esc(pj.subclase)})`:""} · ${fecha(E.min).anio-pj.nacido} años</p>${pj.subclase?`<p class="nota"${tip("Rasgo de tu subclase")}>${esc((SUBCLASES[pj.clase].find(x=>x[0]===pj.subclase)||[])[2]||"")}</p>`:pj.nivel<5?`<p class="nota">Tu camino (subclase) se revela entre los niveles 3 y 5, según cómo juegues.</p>`:""}
   <p class="nivel">Nivel ${pj.nivel}</p><div class="xp"${tip(`Te faltan ${xpSubir(pj.nivel)-pj.xp} XP para el nivel ${pj.nivel+1}.`)}><i style="width:${100*pj.xp/xpSubir(pj.nivel)}%"></i><span>XP ${pj.xp}/${xpSubir(pj.nivel)}</span></div>
   <p class="dinero">${ico("moneda")} ${dinero(pj.cobre)}</p><button id="borrar" class="sec">Borrar personaje</button>${relacionesHTML()}</section>
  <section><h3>Atributos</h3>${pj.libres?`<p class="alerta">Tienes ${pj.libres} punto${pj.libres>1?"s":""} para repartir. Pasa el ratón por un atributo para ver para qué sirve.</p>`:`<p class="nota">Pasa el ratón por un atributo para ver para qué sirve. Al subir de nivel ganas 2 puntos para repartir.</p>`}
   <table class="atr">${ATR.map(k=>{const f=atrFinal(pj,k),dif=f-pj.atr[k];return`<tr${C.clave.includes(k)?' class="clave"':""}${tip(ATR_DESC[k])}><td>${ATR_NOMBRE[k]}</td><td>${pj.atr[k]}${dif>.05?` <small>(${f.toFixed(1)} con equipo)</small>`:""}</td><td>${pj.libres?`<button class="mas" data-l="${k}" aria-label="Subir ${ATR_NOMBRE[k]}">+</button>`:""}</td></tr>`}).join("")}</table>
   <p class="nota">En dorado, los atributos clave de tu clase: suben 2 por nivel en vez de 1.</p></section>
  <section><h3>Recursos</h3><table class="atr">
   <tr${tip("10 + 3 × Vitalidad + 3 × Nivel. Fuera de combate vuelve sola, poco a poco.")}><td>Vida</td><td>${Math.round(pj.vida)}/${r.vida}</td></tr>
   <tr${tip("Cuánta Vida recuperas por cada hora de juego, sin dormir ni curarte. 1 + Vitalidad ÷ 5.")}><td>Regeneración de Vida</td><td>${regenVida(pj)} por hora</td></tr>
   <tr${tip("2 × Magia + 3 × Nivel. Lo gastan los hechizos.")}><td>Maná</td><td>${Math.round(pj.mana)}/${r.mana}</td></tr>
   <tr${tip("En combate recuperas Voluntad ÷ 5 de Maná cada turno.")}><td>Maná por turno</td><td>${Math.max(1,Math.floor(pj.atr.vol/5))}</td></tr>
   <tr${tip("2 × Aguante + 3 × Nivel. La gastan las técnicas.")}><td>Energía</td><td>${Math.round(pj.energia)}/${r.energia}</td></tr>
   <tr${tip("En combate recuperas Aguante ÷ 5 de Energía cada turno.")}><td>Energía por turno</td><td>${Math.max(1,Math.floor(pj.atr.agu/5))}</td></tr>
   <tr${tip("5 % + Suerte ÷ 2, máximo 40 %. Un crítico hace ×1,5 de daño.")}><td>Crítico</td><td>${Math.round(Math.min(40,5+P.a.sue/2))} %</td></tr>
   <tr${tip("El tipo de daño de tu ataque básico depende de tu arma.")}><td>Daño del arma</td><td>${esc(P.base)}</td></tr>
   <tr${tip("Cuánto peso llevas (bolsa y equipo) frente a lo que puedes cargar: 15 + 2 × Fuerza. Pasarte resta velocidad y agilidad en combate.")}><td>Carga</td><td>${cargaDe(pj)}/${capacidad(pj)} kg</td></tr></table>
   <h3>Maestría con armas</h3><table class="atr">${MAESTRIA_TIPOS.map(t=>{const x=(pj.maestria||{})[t],m=maestriaDe(pj,t),act=(pj.equipo.arma?pj.equipo.arma.tipo:"no")===t;return`<tr${act?' class="clave"':""}${tip("Multiplica el daño que haces con esta arma (50–150 %). Sube poco a poco golpeando con ella en combate. En dorado, la que llevas.")}><td>${MAES_NOM[t]}</td><td>${m} %${x&&m<150?` <small>(${Math.floor(100*x.p/(4+.08*(m-50)))} % al siguiente)</small>`:""}</td></tr>`}).join("")}</table>
   <div class="talento"><b>Talento: ${esc(pj.talento)}</b><p>${esc(TALENTO_DESC[pj.talento]||"")}</p></div>
   <div class="talento"><b>Rasgo de raza (${RAZAS[pj.raza].nombre})</b><p>${esc(RAZAS[pj.raza].rasgo)}</p></div></section></div>`;
  $("mini").getContext("2d").drawImage(spritePJ(aspectoPJ(pj),"abajo",0),0,0);
  el.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{ponerLibre(pj,b.dataset.l);hecho()});
  $("borrar").onclick=borrarPersonaje}
 if(pestana==="habilidades"){
  const nuevas=Object.keys(HAB).filter(id=>HAB[id].c===pj.clase&&!HAB[id].sub&&!pj.hab[id]&&pj.nivel>=HAB[id].n),tuyas=habilidadesDe(pj);
  const carta=(id,btn)=>{const h=HAB[id],rg=pj.hab[id];return`<div class="hab"><canvas class="ico grande" width="16" height="16" data-hab="${id}"></canvas><div><b>${esc(h.nombre)}${rg?" "+["","I","II","III"][rg]:""}</b>
   <small>${h.g==="ene"?"Técnica · Energía":"Hechizo · Maná"} ${costoHab(h,pj.nivel)} · ${RAR_NOM[h.r]}</small><p>${esc(habDesc(h))}${rg>1&&h.p?` (Poder ${h.p+3*(rg-1)} con su rango)`:""}.</p></div>${btn}</div>`};
  el.innerHTML=`<div class="puntos"><b>${pj.puntosHab}</b><span>punto${pj.puntosHab===1?"":"s"} de habilidad<br><small>Ganas 2 por cada nivel</small></span></div>
   ${nuevas.length?`<h3>¡Nuevas para aprender!</h3><div class="habs">${nuevas.map(id=>carta(id,`<button data-h="${id}"${pj.puntosHab<1?" disabled":""}>Aprender · 1 punto</button>`)).join("")}</div>`:""}
   <h3>Tus habilidades</h3><div class="habs">${tuyas.map(id=>{const pr=precioRango(pj,id),rg=pj.hab[id];if(!pr)return carta(id,`<span class="max">Rango máximo</span>`);
    const nv=pr.nivel&&pj.nivel<pr.nivel;return carta(id,`<button class="sec" data-h="${id}"${nv||pj.puntosHab<pr.pts?" disabled":""}>Subir a rango ${["","","II","III"][rg+1]} · ${pr.pts} punto${pr.pts>1?"s":""}${nv?`<small>desde nivel ${pr.nivel}</small>`:""}</button>`)}).join("")}</div>
   <p class="nota">Cada rango suma +3 de Poder (o +10 a la probabilidad de su efecto). Al subir de nivel aparecen aquí las habilidades nuevas de tu clase: tú decides si las aprendes.</p>`;
  el.querySelectorAll("canvas[data-hab]").forEach(c=>c.getContext("2d").drawImage(iconoHab(HAB[c.dataset.hab]),0,0));
  el.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>hecho(gastarHab(pj,b.dataset.h)))}
 if(pestana==="inventario"){const eq=pj.equipo,pos={cabeza:"a2",cuello:"b3",arma:"b1",cuerpo:"c2",secundaria:"c3",manos:"c1",anillo1:"d1",pies:"d2",anillo2:"d3"};
  el.innerHTML=`<div class="inv3"><section class="muneco"><h3>Equipo</h3><div class="ranuras">${Object.entries(RANURAS).map(([rr,n])=>{const it=eq[rr]||(rr==="secundaria"&&eq.arma&&eq.arma.dosManos?{dos:1}:null);
    return`<button class="ranura${it&&!it.dos?" llena":""}${selInv&&selInv.r===rr?" sel":""}" data-r="${rr}" style="grid-area:${pos[rr]}">${it&&!it.dos?ico(it.tipo):""}<small>${it&&it.dos?"Dos manos":n}</small></button>`}).join("")}<canvas id="mini" width="64" height="80" style="grid-area:b2"></canvas></div>
    <p class="dinero">${ico("moneda")} ${dinero(pj.cobre)}</p></section>
   <section><h3>Bolsa <small class="nota">${pj.inventario.length}/${BOLSA_MAX}</small></h3><p class="${sobrecarga(pj)?"alerta":"nota"}">Carga ${cargaDe(pj)}/${capacidad(pj)} kg${sobrecarga(pj)?` · vas pasado de peso: −${Math.round(sobrecarga(pj)*100)} % de velocidad y agilidad en combate`:""}</p><div class="bolsa">${Array.from({length:BOLSA_MAX},(_,i)=>{const it=pj.inventario[i];return`<button class="celda${selInv&&selInv.b===i?" sel":""}" data-b="${i}"${it?"":" disabled"}>${it?ico(it.tipo||it.id)+(it.n>1?`<i>${it.n}</i>`:""):""}</button>`}).join("")}</div></section>
   <section class="detalle" id="detalle"></section></div>`;
  $("mini").getContext("2d").drawImage(spritePJ(aspectoPJ(pj),"abajo",0),0,0);
  const it=selInv?(selInv.r?eq[selInv.r]:pj.inventario[selInv.b]):null;
  if(!it)$("detalle").innerHTML=`<h3>Detalle</h3><p class="nota">Haz clic en un objeto de tu equipo o de la bolsa para ver qué hace.</p>`;
  else{const usable=OBJ[it.id]&&(OBJ[it.id].vida||OBJ[it.id].mana||OBJ[it.id].ene||OBJ[it.id].eneP);
   const stat=it.atr?`<p><b>${ATR_NOMBRE[it.atr]}</b>: ${pj.atr[it.atr]} → ${conEquipo(pj.atr[it.atr],it).toFixed(1)} <span class="nota">(+${(conEquipo(pj.atr[it.atr],it)-pj.atr[it.atr]).toFixed(1)})</span></p>`:"";
   $("detalle").innerHTML=`<div class="det-cab">${ico(it.tipo||it.id,"ico grande")}<div><h3>${esc(it.nombre)}${it.n>1?" ×"+it.n:""}</h3><p class="nota">${it.ranura?`${RANURAS[it.ranura==="anillo"?"anillo1":it.ranura]}${it.dosManos?" (dos manos)":""} · ${it.rareza} · nivel ${it.nivel}`:it.material?`Material ${it.rareza.toLowerCase()}`:"Consumible"}</p></div></div>
    ${stat}${reqHTML(pj,it)}${it.ranura==="arma"?`<p>Daño: ${esc(TIPO_ARMA[it.tipo]||"Contundente")}</p>`:""}${OBJ[it.id]?`<p>${esc(OBJ[it.id].d)}.</p>`:""}${it.material?`<p class="nota">Se vende en el almacén. Más adelante servirá para forjar.</p>`:""}
    ${it.nivel>pj.nivel?`<p class="alerta">Necesitas nivel ${it.nivel} para equiparlo.</p>`:""}<p class="nota">Vale ${dinero(valor(it))}.</p>
    <div class="botones">${selInv.r?`<button id="accion" class="sec">Quitar</button>`:it.ranura?`<button id="accion">Equipar</button>`:usable?`<button id="accion">Usar</button>`:""}</div>`;
   const a=$("accion");if(a)a.onclick=()=>{if(selInv.r){hecho(quitar(pj,selInv.r));selInv=null;actualizarPanel()}else if(it.ranura){const e=equipar(pj,selInv.b);selInv=null;hecho(e||(deficit(pj,it)?`Te queda grande: rendirás peor con ${it.nombre}.`:null))}else{usarFuera(selInv.b);selInv=null;actualizarPanel()}}}
  el.querySelectorAll("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
  el.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{if(!eq[b.dataset.r])return;selInv={r:b.dataset.r};actualizarPanel()});
  el.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{selInv={b:+b.dataset.b};actualizarPanel()})}
 if(pestana==="misiones"){const M=E.misiones||{activas:{},hechas:[]},act=MISIONES.filter(m=>M.activas[m.id]!==undefined);
  el.innerHTML=`<div class="diario"><h2>Diario de encargos</h2>`+(E.guia==="gremio"?`<div class="encargo"><b>Inscríbete en el gremio</b><p>Pip quiere que se inscriban juntos. La Casa del Gremio es la de piedra con techo azul, al noroeste de la plaza. Sigue la flecha.</p></div>`:"")+
   (act.length?act.map(m=>{const n=m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n:M.activas[m.id],pr=premioMision(m);return`<div class="encargo"><span class="sello">Aceptado</span><b>${esc(m.titulo)}</b> <small>nivel ${m.nivel}</small><p>${esc(m.desc)}</p><p class="prog">Progreso: ${Math.min(n,m.n)}/${m.n}${n>=m.n?" · ¡Listo! Cobra con Lía en el gremio.":""}</p><p class="nota">Recompensa: ${pr.xp} XP y ${dinero(pr.cobre)}</p></div>`}).join(""):`<p>No tienes ningún encargo. ${E.gremio?"Toma uno en el tablón del gremio.":"Inscríbete con Lía en el gremio para tomar trabajos."}</p>`)+
   (encargosVivos().length?`<h3>Encargos de la gente</h3>`+encargosVivos().map(x=>{const pr=premioMision(x),n=x.tipo==="cazar"?x.prog:x.tipo==="entregar"?(pj.inventario.find(i=>i.id===x.entrega)||{n:0}).n:0;return`<div class="encargo"><span class="sello">Aceptado</span><b>${esc(x.titulo)}</b> <small>de ${esc(NPCS[x.npc].nombre)}</small><p>${esc(x.objetivo)}</p>${x.tipo!=="recado"&&n>=x.n?`<p class="prog">¡Parece que ya está! Vuelve con ${esc(NPCS[x.npc].nombre)}.</p>`:""}<p class="nota">Recompensa: ${pr.xp} XP y ${dinero(pr.cobre)}</p></div>`}).join(""):"")+
   (M.hechas.length?`<h3>Cumplidos</h3><ul>${M.hechas.map(id=>`<li>${esc(MISIONES.find(m=>m.id===id).titulo)}</li>`).join("")}</ul>`:"")+`</div>`}
 if(pestana==="bestiario"){const ks=Object.keys(ESPECIES).filter(k=>E.bestiario[k]);
  if(!ks.length){el.innerHTML=`<div class="libro-b"><div class="pag"><h2>Bestiario</h2><p>Aún no has visto ningún monstruo. Lo que aprendas de cada especie se irá anotando en estas páginas.</p></div><div class="pag"></div></div>`;return}
  pagBest=(pagBest%ks.length+ks.length)%ks.length;const k=ks[pagBest],x=bestDe(k),S=ESPECIES[k],F=FICHA[k];
  const desc=n=>{const h=F.habs.find(y=>y.nombre===n);return h?h.d||habDesc(h):"Golpe básico."};
  el.innerHTML=`<div class="libro-b"><div class="pag izq"><h2>${esc(S.nombre)}</h2><canvas id="bspr"></canvas>
   <p>${x.derrotados?`Nivel ${S.nivel} · ${S.rango} · da ${xpEspecie(k)} XP`:"Nivel desconocido"}</p><p>Derrotados: <b>${x.derrotados}</b></p>${x.derrotados?"":`<p class="nota">Derrota uno para ver su barra de vida en combate.</p>`}</div>
   <div class="pag der"><h3>Ataques vistos</h3>${x.ataques.length?`<ul>${x.ataques.map(n=>`<li><b>${esc(n)}</b>: ${esc(desc(n))}</li>`).join("")}</ul>`:`<p class="nota">Aún no le has visto atacar.</p>`}
   <h3>Cómo le afecta</h3>${Object.keys(x.tipos).length?`<ul>${Object.entries(x.tipos).map(([t,e])=>`<li>${esc(t)}: <b>${esc(e)}</b></li>`).join("")}</ul>`:`<p class="nota">Golpéalo con distintos tipos de daño para descubrirlo.</p>`}
   ${Object.keys(x.estados).length?`<h3>Estados</h3><ul>${Object.entries(x.estados).map(([t,ok])=>`<li>${esc(t)}: ${ok?"le afecta":"lo resistió"}</li>`).join("")}</ul>`:""}</div>
   <button class="hoja-ant" id="bAnt" aria-label="Página anterior">◀</button><button class="hoja-sig" id="bSig" aria-label="Página siguiente">▶</button><p class="folio">${pagBest+1} / ${ks.length} · ← → para pasar página</p></div>`;
  const img=sprMonstruo(k,0,0),c=$("bspr");c.width=img.width;c.height=img.height;c.getContext("2d").drawImage(img,0,0);
  $("bAnt").onclick=()=>{pagBest--;actualizarPanel()};$("bSig").onclick=()=>{pagBest++;actualizarPanel()}}
 if(pestana==="mapa"){if(mapaAbierto)return mapaLocal(mapaAbierto);const zs=E.zonas||["pueblo"],aqui=MAPAS[E.mapa].interior?"pueblo":(MAPAS[E.mapa].zona||"pueblo");
  const nivelDe=id=>{const n=[...new Set(((MAPAS[id]||{}).spawns||[]).filter(sp=>E.bestiario[sp.especie]&&E.bestiario[sp.especie].derrotados).map(sp=>ESPECIES[sp.especie].nivel))];return n.length?`nivel ${Math.min(...n)}${n.length>1?"–"+Math.max(...n):""}`:""};
  el.innerHTML=`<div class="pergamino"><h2>Valle del Serena</h2><svg viewBox="0 0 100 80" class="valle">${CAMINOS.filter(([a,b])=>zs.includes(a)&&zs.includes(b)).map(([a,b,h])=>{const A=ZONAS_VALLE.find(z=>z.id===a),B=ZONAS_VALLE.find(z=>z.id===b);return`<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/>${h?`<text x="${(A.x+B.x)/2+1}" y="${(A.y+B.y)/2-1}" class="h">${h} h</text>`:""}`}).join("")}
   ${ZONAS_VALLE.filter(z=>zs.includes(z.id)).map(z=>`<g class="zona${z.id===aqui?" aqui":""}" data-z="${z.id}"><circle cx="${z.x}" cy="${z.y}" r="3.2"/><text x="${z.x}" y="${z.y+7}">${esc(z.nombre)}</text><text x="${z.x}" y="${z.y+11}" class="h">${nivelDe(z.id)}</text></g>`).join("")}
   <text x="92" y="10" class="rosa">N</text><path d="M92 12 L90 18 L92 16.5 L94 18 Z" class="rosa"/></svg>
   <p>Solo aparecen los lugares donde ya estuviste. Haz clic en uno para desplegar su mapa.</p></div>`;
  el.querySelectorAll("g[data-z]").forEach(g=>g.onclick=()=>{mapaAbierto=g.dataset.z;actualizarPanel()})}}

// ---------- guardar ----------
function guardar(){if(!E)return;E.t=Date.now();E.id=E.id||Date.now().toString(36);try{localStorage.setItem(CLAVE,JSON.stringify(E))}catch(e){}nubeGuardar()}
// ---------- guardado en la cuenta de Claude (privado de cada jugador) ----------
// La partida vive en el navegador y se copia a la cuenta cada pocos segundos; al abrir en otro equipo se trae la más reciente.
let nube=null,nubeT=null,nubeOcupada=0;
const nubeLista=(async()=>{try{if(!window.claude||!window.claude.use)return null;const[db,u]=await Promise.all([window.claude.use("db"),window.claude.use("user")]);if(!db||!u)return null;
 const id=await u.id();if(!id)return null;return nube=db.doc("data/users/"+id+"/partida")}catch(e){return null}})();
function nubeGuardar(){if(!nube||nubeT)return;nubeT=setTimeout(async()=>{nubeT=null;if(nubeOcupada||!E)return nubeGuardar();nubeOcupada=1;try{await nube.set({t:E.t,id:E.id,json:JSON.stringify(E)})}catch(e){}nubeOcupada=0},8000)}
async function nubeRevisar(){const d=await nubeLista;if(!d)return;let snap;try{snap=await d.get()}catch(e){return}
 if(!snap.exists||snap.metadata&&snap.metadata.fromCache){if(E)nubeGuardar();return}const r=snap.data();if(!r||!r.json)return;
 const usar=()=>{try{localStorage.setItem(CLAVE,r.json)}catch(e){}location.reload()};
 if(!E){if(!$("crear").hidden&&!$("nombre").value&&!listaPartidas().some(p=>p.id===r.id))usar();return}
 if(r.t>(E.t||0)+60000&&!bloqueo&&!(r.id&&E.id&&r.id!==E.id)){abrirModal(`<h2>Partida en tu cuenta</h2><p>Hay una partida más reciente guardada en tu cuenta de Claude (de otro equipo o de otra sesión). ¿Quieres seguir con esa?</p><div class="botones"><button id="si">Usar la de mi cuenta</button><button id="no" class="sec">Seguir con esta</button></div>`,1);$("si").onclick=usar;$("no").onclick=()=>{cerrarModal();nubeGuardar()}}
 else nubeGuardar()}
setInterval(guardar,5000);
// Varias partidas: la activa vive en CLAVE; las guardadas, en "vado_p_<id>" con un índice en LISTA_K.
// atajo: solo la partida activa se copia a la cuenta de Claude; las guardadas quedan en este navegador.
const LISTA_K="vado_lista";
function listaPartidas(){try{return JSON.parse(localStorage.getItem(LISTA_K))||[]}catch(e){return[]}}
function archivar(){guardar();const l=listaPartidas().filter(p=>p.id!==E.id);l.unshift({id:E.id,nombre:E.pj.nombre,clase:(CLASES[E.pj.clase]||{}).nombre||"",nivel:E.pj.nivel,t:E.t});
 try{localStorage.setItem("vado_p_"+E.id,JSON.stringify(E));localStorage.setItem(LISTA_K,JSON.stringify(l));localStorage.removeItem(CLAVE)}catch(e){return false}clearTimeout(nubeT);E=null;return true}
function abrirPartidas(){const l=listaPartidas();
 abrirModal(`<h2>${E?"Cambiar de personaje":"Partidas guardadas"}</h2>${E?`<p>Tu partida con <b>${esc(E.pj.nombre)}</b> se guarda y puedes volver a ella cuando quieras.</p>`:""}
  ${l.length?l.map(p=>`<div class="fila-partida"><span><b>${esc(p.nombre)}</b> · ${esc(p.clase)} nivel ${p.nivel}</span><button data-jugar="${esc(p.id)}">Continuar</button><button class="sec" data-exportar="${esc(p.id)}">Exportar</button><button class="sec" data-quitar="${esc(p.id)}">Borrar</button></div>`).join(""):`<p class="nota">No hay otras partidas guardadas.</p>`}
  <div class="botones">${E?`<button id="pNuevo">Crear otro personaje</button>`:""}<button id="pImportar" class="sec">Importar partida</button><button id="pVolver" class="sec">Volver</button></div>`,true);
 $("pImportar").onclick=abrirImportar;
 $("modal").querySelectorAll("[data-exportar]").forEach(b=>b.onclick=()=>{const g=localStorage.getItem("vado_p_"+b.dataset.exportar);if(g)exportarPartida(JSON.parse(g),abrirPartidas)});
 $("pVolver").onclick=()=>E?abrirOpciones():cerrarModal();
 const sinEspacio=()=>{$("modal").insertAdjacentHTML("beforeend",`<p class="nota">No hay espacio en el navegador para guardar otra partida. Borra alguna guardada.</p>`)};
 if(E)$("pNuevo").onclick=()=>{if(archivar())location.reload();else sinEspacio()};
 $("modal").querySelectorAll("[data-jugar]").forEach(b=>b.onclick=()=>{const id=b.dataset.jugar,g=localStorage.getItem("vado_p_"+id);if(!g)return;
  if(E&&!archivar())return sinEspacio();
  localStorage.setItem(CLAVE,g);localStorage.removeItem("vado_p_"+id);localStorage.setItem(LISTA_K,JSON.stringify(listaPartidas().filter(p=>p.id!==id)));location.reload()});
 $("modal").querySelectorAll("[data-quitar]").forEach(b=>b.onclick=()=>{const id=b.dataset.quitar;if(!b.dataset.seguro){b.dataset.seguro=1;b.textContent="¿Seguro? Borrar para siempre";return}
  localStorage.removeItem("vado_p_"+id);localStorage.setItem(LISTA_K,JSON.stringify(listaPartidas().filter(p=>p.id!==id)));abrirPartidas()})}
window.abrirPartidas=abrirPartidas;window.listaPartidas=listaPartidas;
// Misma preparación al cargar y al importar: migraciones existentes y campos que faltan.
function prepararPartida(g){migrarEquipo(g.pj);migrarPJ(g.pj);g.pj.aspecto=normalizar(g.pj.aspecto);g.bestiario=g.bestiario||{};g.relaciones=g.relaciones||{};g.memoria=g.memoria||{resumen:"",ultimos:[]};g.memoria.ultimos=[];g.charlas=g.charlas||{};return g}
// ---------- exportar e importar partidas (formato en docs/formato-partida.md) ----------
// La huella (FNV-1a de 32 bits) solo detecta archivos dañados o editados por accidente; no autentica nada.
const FORMATO="vado-partida",FORMATO_V=1,IMPORT_MAX=2e6;
function huella(t){let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)}return"fnv1a32:"+(h>>>0).toString(16).padStart(8,"0")}
function exportarPartida(g,volver){const json=JSON.stringify(g),fecha=new Date().toISOString();
 const txt=JSON.stringify({formato:FORMATO,version:FORMATO_V,exportado:fecha,huella:huella(json),partida:g});
 const nombre=`vado-${String(g.pj.nombre||"partida").normalize("NFD").replace(/[^\w-]+/g,"").toLowerCase()||"partida"}-nivel${g.pj.nivel}-${fecha.slice(0,10)}.json`;
 try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"application/json"}));a.download=nombre;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}catch(e){}
 abrirModal(`<h2>Exportar partida</h2><p>Se descargó <b>${esc(nombre)}</b>. Guárdalo como copia de seguridad o para llevar a <b>${esc(g.pj.nombre)}</b> a otro equipo.</p><p class="nota">Si no ves la descarga, copia este texto y guárdalo en un archivo .json:</p><textarea id="expTxt" readonly rows="5" style="width:100%">${esc(txt)}</textarea><div class="botones"><button id="expCopiar" class="sec">Copiar texto</button><button id="expOk">Listo</button></div>`,true);
 $("expCopiar").onclick=()=>{$("expTxt").select();try{navigator.clipboard.writeText(txt).catch(()=>document.execCommand("copy"))}catch(e){document.execCommand("copy")}$("expCopiar").textContent="Copiado"};
 $("expOk").onclick=()=>volver?volver():cerrarModal()}
// Lee y valida sin tocar nada guardado. Devuelve {g, sinHuella} o lanza un mensaje para el jugador.
function leerImportacion(txt){if(txt.length>IMPORT_MAX)throw"El archivo es demasiado grande para ser una partida.";
 let o;try{o=JSON.parse(txt)}catch(e){throw"El archivo está dañado o no es una partida (no es JSON válido)."}
 if(!o||typeof o!=="object")throw"El archivo no es una partida de Vado de Sauces.";
 let g=o,sinHuella=true;
 if(o.formato!==undefined){if(o.formato!==FORMATO)throw"El archivo no es una partida de Vado de Sauces.";
  if(!Number.isInteger(o.version)||o.version<1)throw"La versión del archivo no es válida.";
  if(o.version>FORMATO_V)throw"Esta partida se exportó con una versión más nueva del juego. Actualiza el juego para importarla.";
  if(!o.partida||typeof o.partida!=="object")throw"Al archivo le falta la partida.";
  if(o.huella!==huella(JSON.stringify(o.partida)))throw"El archivo está dañado o fue modificado: su huella no coincide. No se importó nada.";
  g=o.partida;sinHuella=false}
 const pj=g.pj,num=x=>typeof x==="number"&&isFinite(x);
 if(!pj||typeof pj!=="object"||typeof pj.nombre!=="string"||!CLASES[pj.clase]||!num(pj.nivel)||pj.nivel<1||!Array.isArray(pj.inventario)||!pj.equipo||typeof pj.equipo!=="object"||!MAPAS[g.mapa]||!num(g.x)||!num(g.y))
  throw"El archivo no tiene los datos mínimos de una partida (personaje, nivel, inventario o lugar).";
 g=JSON.parse(JSON.stringify(g)); // copia: las migraciones nunca tocan el original
 try{prepararPartida(g)}catch(e){throw"La partida no se pudo convertir al formato actual. No se importó nada."}
 if(typeof g.id!=="string"||!g.id){g.id=nuevoIdImportacion();if(!g.id)throw"No se pudo generar un identificador libre para la partida."}return{g,sinHuella}}
// Un ID está ocupado si figura en el índice, si existe su clave (aunque esté dañada) o si es la partida activa.
function estadoIdImportacion(id){let lista=[],indiceValido=false,indexada=false,existeClave=false;const activa=!!(E&&E.id===id);
 try{const raw=localStorage.getItem(LISTA_K);lista=raw===null?[]:JSON.parse(raw);indiceValido=Array.isArray(lista);if(!indiceValido)lista=[];indexada=lista.some(p=>p&&p.id===id)}catch(e){lista=[]}
 try{existeClave=localStorage.getItem("vado_p_"+id)!==null}catch(e){existeClave=true}
 return{indexada,activa,existeClave,indiceValido,conflicto:!indiceValido||indexada||activa||existeClave,inconsistente:!indiceValido||indexada!==existeClave}}
function nuevoIdImportacion(){for(let i=0;i<100;i++){const id=Date.now().toString(36)+Math.random().toString(36).slice(2,10);if(!estadoIdImportacion(id).conflicto)return id}return null}
// Guarda solo si el ID sigue libre justo antes de escribir. Nunca reemplaza claves existentes.
function guardarImportada(g){const estado=estadoIdImportacion(g.id);if(estado.conflicto)return{ok:false,conflicto:true,estado};
 const ks=["vado_p_"+g.id,LISTA_K],antes=ks.map(k=>localStorage.getItem(k));
 if(antes[0]!==null)return{ok:false,conflicto:true,estado:estadoIdImportacion(g.id)};
 const l=listaPartidas();if(!Array.isArray(l)||l.some(p=>p&&p.id===g.id))return{ok:false,conflicto:true,estado:estadoIdImportacion(g.id)};
 l.unshift({id:g.id,nombre:g.pj.nombre,clase:(CLASES[g.pj.clase]||{}).nombre||"",nivel:g.pj.nivel,t:g.t||Date.now()});
 try{localStorage.setItem(ks[0],JSON.stringify(g));localStorage.setItem(LISTA_K,JSON.stringify(l));return{ok:true}}
 catch(e){ks.forEach((k,i)=>{try{antes[i]===null?localStorage.removeItem(k):localStorage.setItem(k,antes[i])}catch(e2){}});return{ok:false,conflicto:false}}}
function abrirImportar(){
 abrirModal(`<h2>Importar partida</h2><p>Elige un archivo <b>.json</b> exportado desde el juego, o pega su texto. La partida se añade a tus partidas guardadas: tu partida actual no se toca.</p>
  <label class="campo">Archivo<input type="file" id="impArch" accept=".json,application/json"></label>
  <label class="campo">O pega el texto<textarea id="impTxt" rows="4" style="width:100%"></textarea></label><p id="impMsg" class="nota" role="status"></p>
  <div class="botones"><button id="impOk">Revisar e importar</button><button id="impVolver" class="sec">Volver</button></div>`,true);
 const msg=t=>{$("impMsg").textContent=t;$("impMsg").className="nota alerta"};
 $("impVolver").onclick=abrirPartidas;
 $("impOk").onclick=async()=>{const f=$("impArch").files[0];let txt=$("impTxt").value.trim();
  if(f){if(f.size>IMPORT_MAX)return msg("El archivo es demasiado grande para ser una partida.");try{txt=await f.text()}catch(e){return msg("No se pudo leer el archivo.")}}
  if(!txt)return msg("Elige un archivo o pega el texto de una partida.");
  let r;try{r=leerImportacion(txt)}catch(e){return msg(typeof e==="string"?e:"No se pudo importar la partida.")}
  confirmarImportacion(r)}}
function confirmarImportacion({g,sinHuella}){const pj=g.pj,estado=estadoIdImportacion(g.id);
 const mensajeConflicto=()=>!estado.indiceValido?"El índice de partidas está dañado o no tiene el formato esperado. No se modificará ni reparará automáticamente; restaura el índice antes de importar.":estado.inconsistente?(estado.indexada?"El índice anuncia esta partida, pero falta su archivo guardado. No se ha reparado ni sobrescrito nada.":"Existe un archivo de partida sin entrada en el índice. Se conserva intacto."):estado.activa?"Es la partida que estás jugando ahora. No se modificará.":"Ya existe una partida con este identificador. No se modificará.";
 const fin=r=>{if(!r.ok){abrirModal(`<h2>No se importó</h2><p>${r.conflicto?"El identificador dejó de estar libre antes de guardar. No se sobrescribió ningún dato.": "No hay espacio en el navegador o no se pudo escribir. Tus partidas quedaron como estaban."}</p><div class="botones"><button id="impFin">Volver</button></div>`,true);$("impFin").onclick=abrirPartidas;return}
  abrirModal(`<h2>Partida importada</h2><p><b>${esc(pj.nombre)}</b> ya está en tus partidas guardadas. Pulsa «Continuar» en la lista para jugarla.</p><div class="botones"><button id="impFin">Ver partidas</button></div>`,true);$("impFin").onclick=abrirPartidas};
 const comoCopia=()=>{const id=nuevoIdImportacion();if(!id){abrirModal(`<h2>No se pudo crear la copia</h2><p>No se encontró un identificador libre. No se modificó ninguna partida.</p><div class="botones"><button id="impFin">Volver</button></div>`,true);$("impFin").onclick=abrirPartidas;return}g.id=id;fin(guardarImportada(g))};
 abrirModal(`<h2>Importar a ${esc(pj.nombre)}</h2><p>${esc((CLASES[pj.clase]||{}).nombre||"")} nivel ${pj.nivel}.</p>
  ${sinHuella?`<p class="nota">El archivo no trae huella, así que no se pudo comprobar si estaba dañado. Los datos mínimos sí están bien.</p>`:""}
  ${estado.conflicto?`<p class="nota">${mensajeConflicto()}${estado.indiceValido?" Puedes guardar esta importación como una copia con otro identificador.":""}</p>`:""}
  <div class="botones">${estado.conflicto?(estado.indiceValido?`<button id="impCopia">Guardar como copia</button>`:""):`<button id="impSi">Importar</button>`}<button id="impNo" class="sec">Cancelar</button></div>`,true);
 $("impNo").onclick=abrirPartidas;
 if($("impSi"))$("impSi").onclick=()=>fin(guardarImportada(g));
 if($("impCopia"))$("impCopia").onclick=comoCopia}
const MAES_NOM={espada:"Espada",hacha:"Hacha",maza:"Maza",lanza:"Lanza",daga:"Daga",arco:"Arco",baculo:"Báculo",no:"Puños"};
function reqHTML(pj,it){if(!it.ranura&&it.peso===undefined&&!it.material&&!it.n)return"";const q=reqDe(it),p=pesoUni(it),d=deficit(pj,it);
 let h=`<p class="nota">Peso ${p} kg${(it.n||1)>1?` × ${it.n}`:""}</p>`;
 if(q)h=`<p${d?' class="alerta"':""}>Requiere ${ATR_NOMBRE[q.atr]} ${q.n} (tienes ${pj.atr[q.atr]})${d?`: ${it.ranura==="arma"?`−${Math.round(Math.min(70,8*d))} % de daño y −${Math.round(Math.min(40,4*d))} % de acierto`:`−${Math.round(Math.min(60,8*d))} % de su bono, −${3*d} % de velocidad y −${2*d} % de agilidad en combate`}`:""}</p>`+h;
 if(it.ranura==="arma")h+=`<p class="nota">Maestría con ${MAES_NOM[it.tipo]||it.tipo}: ${maestriaDe(pj,it.tipo)} % del daño del arma.</p>`;return h}
function borrarPersonaje(){cerrarPanel();abrirModal(`<h2>¿Borrar personaje?</h2><p>Se pierde esta partida y el mundo vuelve a su estado original.</p><div class="botones"><button id="si">Borrar y crear otro</button><button id="no" class="sec">Cancelar</button></div>`,1);
 $("no").onclick=cerrarModal;$("si").onclick=async()=>{$("si").disabled=true;clearTimeout(nubeT);try{localStorage.removeItem(CLAVE)}catch(e){}try{const d=await nubeLista;if(d)await d.delete()}catch(e){}location.reload()}}

// ---------- combate (parte 2): el motor resuelve, aquí solo se muestra como escena animada ----------
let CB=null;
const bestDe=esp=>{const b=E.bestiario[esp]=E.bestiario[esp]||{};b.visto=1;b.derrotados=b.derrotados||0;b.ataques=b.ataques||[];b.tipos=b.tipos||{};b.estados=b.estados||{};return b};
const COLOR_TIPO={Cortante:"#e8eef6",Contundente:"#d8c8a0",Perforante:"#f0f0d0",Fuego:"#ff7a30",Hielo:"#9ee0ff",Agua:"#4aa0ff",Rayo:"#ffe94a",Roca:"#b08a5a",Viento:"#c8f0d8",Naturaleza:"#6ad060",Ácido:"#b0e040",Luz:"#fff3a0",Sombra:"#9a5ae0",Necrótico:"#80a080",Psíquico:"#f070d0",Arcano:"#a08cff"};
const POS_ENEM=[[[470,222]],[[430,232],[548,206]],[[415,240],[525,206],[578,252]],[[408,244],[500,204],[590,236],[530,262]],[[408,244],[500,204],[590,236],[530,262],[450,196]],[[408,244],[500,204],[590,236],[530,262],[450,196],[600,190]]];
const W_ESC=640,H_ESC=360;
function iniciarCombate(e){const S=ESPECIES[e.esp];if(bloqueo)return;teclas={};ruta=[];
 const h=horaAhora(),n=S.jefe?1:tamGrupo(e.esp);
 const C={pj:combatientePJ(E.pj,h===0),pjBase:E.pj.atr,enem:Array.from({length:n},()=>crearMonstruo(e.esp,h<4?1:0)),rangos:E.pj.hab,clase:E.pj.clase,inv:E.pj.inventario,ent:e,sel:0,menu:"principal",lobunas:h<4,ocupado:1};
 C.best=(m,k,v,ok)=>{const b=bestDe(m.esp);if(k==="tipo")b.tipos[v]=ETIQ(relacion(m,v));else b.estados[v]=ok||b.estados[v]===true};
 C.bestVisto=(m,hb)=>{const b=bestDe(m.esp);if(!b.ataques.includes(hb.nombre))b.ataques.push(hb.nombre)};
 C.maest=def=>{if(def.N<E.pj.nivel-2)return;const t=E.pj.equipo.arma?E.pj.equipo.arma.tipo:"no",x=ganarMaestria(E.pj,t);if(x)(C.maestSube=C.maestSube||{})[t]=x.m};
C.sauce=()=>{if(E.pj.talento!=="Suerte del Sauce")return false;const d=fecha(E.min).diaAbs;if(!E.sauce||E.sauce.dia!==d)E.sauce={dia:d,n:0};if(E.sauce.n>=3)return false;E.sauce.n++;return true};
 bestDe(e.esp);CB=C;bloqueo={};
 const nombreN=n>1?`${n} ${S.nombre.toLowerCase().replace(/^(\S+)/,m=>m.endsWith("o")||m.endsWith("e")?m+"s":m.endsWith("a")?m+"s":m+"es")}`:S.nombre.toLowerCase();
 const d=document.createElement("div");d.id="escena";d.innerHTML=`<div class="esc-caja"><canvas width="${W_ESC*2}" height="${H_ESC*2}"></canvas>
  <div class="esc-banda arriba"></div><div class="esc-banda abajo"></div>
  <div class="esc-titulo">${S.jefe?"¡"+esc(S.nombre)+"!":"¡Te salen al paso "+esc(nombreN)+"!"}${C.lobunas?"<small>Horas Lobunas: están más fuertes</small>":""}</div>
  <div class="esc-log" id="cbLog" aria-live="polite"></div>
  <div id="cbCartas"></div>
  <div class="esc-pie"><div class="esc-yo" id="cbYo"></div><div class="esc-info" id="cbInfo"></div><div class="esc-menu" id="cbMenu"></div></div></div>`;
 document.body.append(d);C.dom=d;C.cv=d.querySelector("canvas");C.cx=C.cv.getContext("2d");C.cx.imageSmoothingEnabled=false;
 // actores de la escena
 const noche=esNoche();C.fondo=fondoEscena(noche);
 C.act=[{c:C.pj,img:spritePJ(aspectoPJ(E.pj),"der",0),x:150,y:262,s:1.5,dx:-320,dy:0,a:1,fl:0}];
 C.enem.forEach((m,i)=>C.act.push(actorEnem(C,m,i,320)));
 C.fx=[];C.tw=[];C.t0=performance.now();C.vivo=true;requestAnimationFrame(t=>cuadroEscena(C,t));
 C.cv.addEventListener("click",ev=>{if(C.ocupado)return;const r=C.cv.getBoundingClientRect(),x=(ev.clientX-r.left)*W_ESC/r.width,y=(ev.clientY-r.top)*H_ESC/r.height;
  const a=C.act.slice(1).filter(a=>a.c.vida>0&&!a.c.fuera).find(a=>Math.abs(x-a.x)<a.img.width*a.s/2&&y<a.y&&y>a.y-a.img.height*a.s);if(a){C.sel=C.enem.indexOf(a.c);pintarCartas();pintarMenu()}});
 // entrada: bandas negras, destello, los actores llegan desde los lados
 pintarCartas();pintarYo();
 if(S.jefe)narrarCombate(C,"inicio_jefe").then(t=>bandaNarr(C,t));
 (async()=>{d.classList.add("entra");await anim(C,550,p=>{const q=1-Math.pow(1-p,3);C.act.forEach((a,i)=>a.dx=(i?320:-320)*(1-q))});
  C.fx.push({t:"destello",v:1});await espera(700);d.classList.add("listo");C.ocupado=0;pintarMenu();
  $("cbLog").innerHTML=`<p>${S.jefe?"No se puede huir de un jefe.":"Elige tu acción. Haz clic en un enemigo para apuntarle."}</p>`})()}
const _vacio={};function vacioArriba(img){const k=img.width+"x"+img.height+img.toDataURL().length;if(_vacio[k]!==undefined)return _vacio[k];const d=img.getContext("2d").getImageData(0,0,img.width,img.height).data;let y=0;for(;y<img.height;y++){let hay=0;for(let x=0;x<img.width;x++)if(d[(y*img.width+x)*4+3]){hay=1;break}if(hay)break}return _vacio[k]=y}
function actorEnem(C,m,i,dx=0){const n=C.enem.length,pos=(POS_ENEM[Math.min(n,6)-1]||POS_ENEM[5])[i%6],img=sprMonstruo(m.esp,0,1),sc=(TAM[m.esp]||3)/2;return{c:m,img,x:Math.min(pos[0],630-img.width*sc/2),y:pos[1],s:sc,dx,dy:0,a:1,fl:0,f:0,vacio:vacioArriba(img)}}
const espera=ms=>new Promise(r=>setTimeout(r,ms));
function anim(C,dur,fn){return new Promise(r=>C.tw.push({t0:performance.now(),dur,fn,r}))}
function fondoEscena(noche){const c=document.createElement("canvas");c.width=W_ESC;c.height=H_ESC;const x=c.getContext("2d");x.imageSmoothingEnabled=false;
 const g=x.createLinearGradient(0,0,0,130);g.addColorStop(0,noche?"#0b1030":"#6fb2e6");g.addColorStop(1,noche?"#24305a":"#cfe8f0");x.fillStyle=g;x.fillRect(0,0,W_ESC,130);
 x.fillStyle=noche?"#2a3050":"#8aa6b8";for(let i=0;i<W_ESC;i+=2){const h=40+Math.sin(i/70)*18+Math.sin(i/23)*6;x.fillRect(i,110-h+20,2,h)}
 x.fillStyle=noche?"#1e3a2a":"#4f8a3c";for(let i=0;i<W_ESC;i+=2){const h=14+Math.sin(i/31)*6+Math.sin(i/9)*3;x.fillRect(i,124-h,2,h+6)}
 for(let j=0;j<8;j++)for(let i=0;i<20;i++)dib(x,lienzo(SUELO.pasto(i,j,ruido(i,j,5)<.1?1:0)),i*T,124+j*T);
 const pino=objArte({tipo:"pino"}).img,arb=objArte({tipo:"arbol",v:1}).img;[[10,70],[60,90],[560,60],[600,95]].forEach(([px,py],i)=>x.drawImage(i%2?arb:pino,px,py,(i%2?arb:pino).width*.35,(i%2?arb:pino).height*.35));
 const vg=x.createRadialGradient(W_ESC/2,H_ESC/2,120,W_ESC/2,H_ESC/2,420);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,noche?"rgba(5,8,25,.75)":"rgba(0,0,0,.35)");x.fillStyle=vg;x.fillRect(0,0,W_ESC,H_ESC);
 if(noche){x.fillStyle="rgba(20,30,80,.35)";x.fillRect(0,0,W_ESC,H_ESC)}return c}
function cuadroEscena(C,now){if(!C.vivo)return;requestAnimationFrame(t=>cuadroEscena(C,t));const x=C.cx;x.setTransform(2,0,0,2,0,0);x.imageSmoothingEnabled=false;const t=(now-C.t0)/1000;
 C.tw=C.tw.filter(w=>{const p=Math.min(1,(now-w.t0)/w.dur);w.fn(p);if(p>=1){w.r();return false}return true});
 x.drawImage(C.fondo,0,0);
 const lista=C.act.filter(a=>a.a>0).sort((a,b)=>a.y-b.y);
 lista.forEach(a=>{x.fillStyle="rgba(0,0,0,.28)";x.beginPath();x.ellipse(a.x+a.dx,a.y+2,a.img.width*a.s*.32,10,0,0,7);x.fill()});
 lista.forEach(a=>{const w=a.img.width*a.s,h=a.img.height*a.s,bob=a.c===C.pj?0:Math.round(Math.sin(t*3+a.x)*2),sx=a.sh?Math.round((Math.random()-.5)*a.sh):0;
  x.save();x.globalAlpha=a.a;x.drawImage(a.img,Math.round(a.x+a.dx-w/2+sx),Math.round(a.y+a.dy-h+bob),w,h);
  if(a.fl>0){x.globalCompositeOperation="lighter";x.globalAlpha=a.fl*a.a;x.drawImage(a.img,Math.round(a.x+a.dx-w/2+sx),Math.round(a.y+a.dy-h+bob),w,h);x.drawImage(a.img,Math.round(a.x+a.dx-w/2+sx),Math.round(a.y+a.dy-h+bob),w,h)}x.restore()});
 // flecha sobre el objetivo
 const sel=C.act.find(a=>a.c===C.enem[C.sel]);if(sel&&!C.ocupado&&sel.c.vida>0){const ax=sel.x+sel.dx,ay=sel.y-(sel.img.height-sel.vacio)*sel.s-8+Math.sin(t*6)*4;x.fillStyle="#1a1410";x.beginPath();x.moveTo(ax-10,ay-3);x.lineTo(ax+10,ay-3);x.lineTo(ax,ay+10);x.fill();x.fillStyle="#f6d860";x.beginPath();x.moveTo(ax-7,ay-1);x.lineTo(ax+7,ay-1);x.lineTo(ax,ay+7);x.fill()}
 // efectos
 C.fx=C.fx.filter(f=>{f.v-=f.vel||.04;if(f.v<=0)return false;x.save();
  if(f.t==="destello"){x.fillStyle=`rgba(255,255,255,${f.v})`;x.fillRect(0,0,W_ESC,H_ESC)}
  if(f.t==="corte"){x.strokeStyle=f.col;x.globalAlpha=f.v;x.lineWidth=5;x.beginPath();const k=1-f.v;x.moveTo(f.x-40,f.y-40+k*10);x.lineTo(f.x+40*(.4+k),f.y+40*(.4+k));x.stroke();x.lineWidth=2;x.strokeStyle="#fff";x.stroke();
   x.beginPath();x.moveTo(f.x+36,f.y-34);x.lineTo(f.x-36*(.4+k),f.y+36*(.4+k));x.strokeStyle=f.col;x.lineWidth=4;x.stroke()}
  if(f.t==="chispas")f.p.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=f.g||0;x.globalAlpha=f.v;x.fillStyle=f.col;x.fillRect(q.x,q.y,q.s,q.s)});
  if(f.t==="orbe"){x.globalAlpha=1;const g=x.createRadialGradient(f.x,f.y,1,f.x,f.y,16);g.addColorStop(0,"#fff");g.addColorStop(.4,f.col);g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(f.x-16,f.y-16,32,32)}
  if(f.t==="anillo"){x.strokeStyle=f.col;x.globalAlpha=f.v;x.lineWidth=3;x.beginPath();x.ellipse(f.x,f.y,50*(1.4-f.v),16*(1.4-f.v),0,0,7);x.stroke()}
  if(f.t==="num"){x.globalAlpha=Math.min(1,f.v*2);x.font=`bold ${f.big?30:22}px 'Pixelify Sans',monospace`;x.textAlign="center";x.lineWidth=5;x.strokeStyle="#140e0a";const yy=f.y-(1-f.v)*40;x.strokeText(f.txt,f.x,yy);x.fillStyle=f.col;x.fillText(f.txt,f.x,yy)}
  x.restore();return true})}
const chispas=(x,y,col,n=16,g=0)=>({t:"chispas",col,g,vel:.03,v:1,p:Array.from({length:n},()=>{const a=Math.random()*6.3,s=1+Math.random()*3;return{x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(g?2:0),s:2+Math.random()*3}})});
function actorDe(C,c){return C.act.find(a=>a.c===c)}
function centro(a){return[a.x+a.dx,a.y-(a.img.height-(a.vacio||0))*a.s*.55]}
async function reproducir(C,x){const log=$("cbLog");if(x.txt){const p=document.createElement("p");p.textContent=x.txt;if(x.crit)p.className="crit";log.append(p);while(log.children.length>7)log.firstChild.remove();const f=fecha(E.min);if(!E.ultTurno||E.ultTurno.n!==C.nTurno)E.ultTurno={n:C.nTurno,f:`${f.dia} de ${f.mes}, ${f.hora}`,lineas:[]};E.ultTurno.lineas.push(x.txt)}
 // aparecen enemigos nuevos (grito de banda)
 if(C.act.length-1<C.enem.length){for(let i=C.act.length-1;i<C.enem.length;i++){const a=actorEnem(C,C.enem[i],i,320);C.act.push(a);await anim(C,400,p=>a.dx=320*(1-p))}C.act.slice(1).forEach((a,i)=>{const pos=(POS_ENEM[Math.min(C.enem.length,6)-1])[i%6];a.x=pos[0];a.y=pos[1]})}
 const A=x.a&&actorDe(C,x.a),O=x.obj&&actorDe(C,x.obj);
 if((x.golpe||x.fallo)&&A&&O&&A!==O){const dir=O.x>A.x?1:-1;
  if(x.magico){const[sx,sy]=centro(A),[tx,ty]=centro(O),f={t:"orbe",x:sx,y:sy,col:COLOR_TIPO[x.tipo]||"#fff",v:1,vel:0};C.fx.push(f);await anim(C,120,p=>A.dy=-8*p);
   await anim(C,280,p=>{f.x=sx+(tx-sx)*p;f.y=sy+(ty-sy)*p-Math.sin(p*3.14)*30});f.v=0;A.dy=0}
  else{await anim(C,170,p=>A.dx=dir*60*p);}
  const[tx,ty]=centro(O);
  if(x.fallo){C.fx.push({t:"num",txt:"Falla",x:tx,y:ty-20,col:"#cfd8c8",v:1,vel:.025});await anim(C,180,p=>O.dx=dir*22*Math.sin(p*3.14))}
  else{if(!x.magico)C.fx.push({t:"corte",x:tx,y:ty,col:COLOR_TIPO[x.tipo]||"#fff",v:1,vel:.08});C.fx.push(chispas(tx,ty,COLOR_TIPO[x.tipo]||"#fff",x.crit?26:14));
   aplicarFoto(C,x.snap);O.fl=1;O.sh=x.crit?14:8;C.fx.push({t:"num",txt:x.dano+(x.crit?"!":""),x:tx,y:ty-20,col:x.crit?"#ffb030":x.rel>1?"#ff6a4a":x.rel<1?"#bfc8d0":"#ffffff",big:x.crit,v:1,vel:.02});
   if(x.rel>1)C.fx.push({t:"num",txt:"¡Eficaz!",x:tx,y:ty-50,col:"#ffd060",v:1,vel:.02});
   await anim(C,260,p=>{O.fl=1-p;O.sh=(x.crit?14:8)*(1-p)});O.sh=0}
  if(!x.magico)await anim(C,160,p=>A.dx=dir*60*(1-p))}
 else if(x.cura&&A){const[cx,cy]=centro(A);aplicarFoto(C,x.snap);C.fx.push(chispas(cx,cy+20,"#7de07a",18,-.05),{t:"num",txt:"+"+x.cura,x:cx,y:cy-20,col:"#7de07a",v:1,vel:.02});await espera(350)}
 else if(x.dano&&A){const[cx,cy]=centro(A);aplicarFoto(C,x.snap);A.fl=.8;C.fx.push({t:"num",txt:x.dano,x:cx,y:cy-20,col:"#c07ae0",v:1,vel:.02});await anim(C,250,p=>A.fl=.8*(1-p))}
 else if(x.mejora&&A){C.fx.push({t:"anillo",x:A.x+A.dx,y:A.y,col:"#f6d860",v:1,vel:.025},chispas(A.x+A.dx,A.y-30,"#f6d860",12,-.03));aplicarFoto(C,x.snap);await espera(350)}
 else if((x.estado||x.resiste)&&O){const[cx,cy]=centro(O);C.fx.push({t:"num",txt:x.estado||"Resiste",x:cx,y:cy-45,col:x.estado?"#d58cff":"#cfd8c8",v:1,vel:.02});aplicarFoto(C,x.snap);await espera(320)}
 else{aplicarFoto(C,x.snap);await espera(x.txt?380:0)}
 // caídos: se desvanecen
 for(const a of C.act)if(a.a===1&&((a.c.fuera)||(x.snap&&(a.c===C.pj?x.snap.p.v<=0:x.snap.e[C.enem.indexOf(a.c)]?.f)))){const ay=a.y;anim(C,450,p=>{a.a=1-p;a.dy=p*12;if(a.c.fuera&&a.c!==C.pj)a.dx=p*200})}}
// La foto de cada evento: las barras bajan en el momento del golpe, no al final.
function aplicarFoto(C,s){if(!s)return;C.foto=s;pintarYo();pintarCartas()}
function barraMini(v,max,cls){return`<div class="mini ${cls}"><i style="width:${Math.max(0,100*v/max)}%"></i><span>${Math.max(0,Math.round(v))}/${max}</span></div>`}
const chipsDe=l=>(l||[]).map(s=>`<em>${esc(s)}</em>`).join("");
function pintarYo(){const C=CB;if(!C)return;const P=C.pj,f=C.foto?C.foto.p:{v:P.vida,m:P.mana,e:P.ene,ch:[]};
 $("cbYo").innerHTML=`<b>${esc(P.nombre)}</b> <small>nivel ${P.N}</small><label>Vida</label>${barraMini(f.v,P.vidaMax,"v")}<label>Maná</label>${barraMini(f.m,P.manaMax,"m")}<label>Energía</label>${barraMini(f.e,P.eneMax,"e")}<div class="chips">${chipsDe(f.ch)}</div>`}
function pintarCartas(){const C=CB;if(!C)return;if(C.enem[C.sel]&&(C.enem[C.sel].vida<=0||C.enem[C.sel].fuera))C.sel=C.enem.findIndex(m=>m.vida>0&&!m.fuera);
 $("cbCartas").innerHTML=C.enem.map((m,i)=>{const a=actorDe(C,m);if(!a)return"";const f=C.foto?C.foto.e[i]:null,v=f?f.v:m.vida,fuera=f?f.f:(m.vida<=0||m.fuera),b=bestDe(m.esp);if(fuera)return"";
  return`<button class="carta${i===C.sel?" sel":""}" data-i="${i}" style="left:${100*a.x/W_ESC}%;top:${100*(a.y-(a.img.height-a.vacio)*a.s-30)/H_ESC}%"><b>${esc(m.nombre)}</b>${b.derrotados?`<div class="mini v"><i style="width:${Math.max(0,100*v/m.vidaMax)}%"></i></div>`:""}<div class="chips">${chipsDe(f?f.ch:[])}</div></button>`}).join("");
 $("cbCartas").querySelectorAll(".carta").forEach(bt=>bt.onclick=()=>{if(C.ocupado)return;C.sel=+bt.dataset.i;pintarCartas();pintarMenu()})}
function estimado(h,pw,atr,tipo){const C=CB,m=C.enem[C.sel];if(!m||!pw)return"";const b=bestDe(m.esp),et=b.tipos[tipo];
 if(!et)return`<p class="nota">Aún no sabes cómo le afecta ${esc(tipo.toLowerCase())} a ${esc(m.nombre.toLowerCase())}.</p>`;
 const[a,z]=rangoDanio(C.pj,m,pw,atr,tipo,!h||!h.t),g=h&&h.golpes||1;return`<p class="efi">Contra ${esc(m.nombre.toLowerCase())}: ${et} · ${a*g}–${z*g} de daño</p>`}
function info(html){$("cbInfo").innerHTML=html}
function pintarMenu(){const C=CB,P=C.pj,el=$("cbMenu");if(C.fin||C.ocupado){el.innerHTML="";return}
 const atrDe=h=>h.atr||(h.g==="mana"&&!["paladin","explorador"].includes(C.clase)?"mag":P.ataca);
 if(C.menu==="principal"){const jefe=C.enem.some(m=>m.jefe&&m.vida>0);
  const B=[["atacar","Atacar","⚔"],["tec","Técnicas","✦"],["hech","Hechizos","✧"],["obj","Objetos","⚗"],["defender","Defender","⛨"],["huir","Huir","➜"]];
  el.innerHTML=B.map(([k,t,ic],i)=>`<button data-a="${k}" class="${k==="defender"||k==="huir"?"sec":""}"${k==="huir"&&jefe?" disabled":""}><i>${ic}</i>${t}<kbd>${i+1}</kbd></button>`).join("");
  const desc=k=>{if(k==="atacar")return`<h4>Atacar</h4><p>${ACC_DESC.atacar} Tipo: ${esc(P.base)}.</p>${estimado(null,10,P.ataca,P.base)}`;if(k==="huir"&&jefe)return"<h4>Huir</h4><p>No se puede huir de un jefe.</p>";return`<h4>${{tec:"Técnicas",hech:"Hechizos",obj:"Objetos",defender:"Defender",huir:"Huir"}[k]}</h4><p>${ACC_DESC[k]}</p>`};
  info(desc("atacar"));
  el.querySelectorAll("[data-a]").forEach(b=>{const k=b.dataset.a;if(!TACTIL)b.onmouseenter=b.onfocus=()=>info(desc(k));b.onclick=()=>{if(["tec","hech","obj"].includes(k)){C.menu=k;pintarMenu()}else confirmar(C,b,desc(k),()=>turno({tipo:k,obj:C.sel}))}});return}
 let filas="",datos={};
 if(C.menu==="obj"){const l=E.pj.inventario.filter(i=>i.id&&OBJ[i.id]);l.forEach(i=>datos[i.id]=`<h4>${esc(i.nombre)} ×${i.n}</h4><p>${esc(OBJ[i.id].d)}. Gasta tu turno.</p>`);
  filas=l.map(i=>`<button class="fila-h" data-o="${i.id}"><canvas class="ico" width="16" height="16" data-ic="${OBJ[i.id].icono}"></canvas><b>${esc(i.nombre)}</b><small>×${i.n}</small></button>`).join("")||'<p class="nota">No llevas objetos que se puedan usar.</p>'}
 else{const g=C.menu==="tec"?"ene":"mana",ids=habilidadesDe(E.pj).filter(id=>HAB[id].g===g);
  filas=ids.map(id=>{const h=HAB[id],rg=C.rangos[id],c=costoHab(h,P.N),pw=h.p&&h.p+3*(rg-1),falta=(g==="ene"?P.ene:P.mana)<c;
   datos[id]=`<h4>${esc(h.nombre)}${rg>1?" "+["","I","II","III"][rg]:""}</h4><p>${esc(habDesc(h))}.</p><p class="nota">Cuesta ${c} de ${g==="ene"?"Energía":"Maná"}.${falta?" No te alcanza.":""}</p>${pw?estimado(h,pw,atrDe(h),h.t||P.base):""}`;
   return`<button class="fila-h" data-h="${id}"${falta?" disabled":""}><canvas class="ico" width="16" height="16" data-hab="${id}"></canvas><b>${esc(h.nombre)}</b><small>${c} ${g==="ene"?"En.":"Maná"}</small></button>`}).join("")||`<p class="nota">No conoces ${g==="ene"?"técnicas":"hechizos"}.</p>`}
 el.innerHTML=`<div class="lista-h">${filas}</div><button class="sec volver" id="cbVolver">Volver <kbd>Esc</kbd></button>`;
 el.querySelectorAll("canvas[data-ic]").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.ic),0,0));el.querySelectorAll("canvas[data-hab]").forEach(c=>c.getContext("2d").drawImage(iconoHab(HAB[c.dataset.hab]),0,0));
 info(Object.values(datos)[0]||`<h4>${{tec:"Técnicas",hech:"Hechizos",obj:"Objetos"}[C.menu]}</h4><p>${ACC_DESC[C.menu]}</p>`);
 $("cbVolver").onclick=()=>{C.menu="principal";pintarMenu()};
 el.querySelectorAll("[data-h],[data-o]").forEach(b=>{const k=b.dataset.h||b.dataset.o;if(!TACTIL)b.onmouseenter=b.onfocus=()=>info(datos[k]);b.onclick=()=>confirmar(C,b,datos[k],()=>turno(b.dataset.h?{tipo:"hab",id:k,obj:C.sel}:{tipo:"objeto",id:k}))})}
// En pantallas táctiles no hay "pasar el ratón": el primer toque muestra qué hace la acción y el segundo la usa.
const TACTIL=matchMedia("(pointer:coarse)").matches;
function confirmar(C,b,texto,fn){if(!TACTIL||C.armado===b.dataset.a+"|"+(b.dataset.h||b.dataset.o||"")){C.armado=null;return fn()}
 C.armado=b.dataset.a+"|"+(b.dataset.h||b.dataset.o||"");$("cbMenu").querySelectorAll(".armado").forEach(x=>x.classList.remove("armado"));b.classList.add("armado");info((texto||"")+`<p class="nota">Toca otra vez para usarla.</p>`)}
addEventListener("keydown",e=>{const C=CB;if(!C||C.ocupado||C.fin)return;
 if(e.code==="Escape"&&C.menu!=="principal"){C.menu="principal";pintarMenu();return}
 const n=+e.key;if(n>=1&&n<=9){const b=$("cbMenu").querySelectorAll("button:not(.volver)")[n-1];if(b&&!b.disabled){b.click();e.preventDefault()}}
 if(e.code==="Tab"&&C.menu==="principal"){const v=C.enem.map((m,i)=>i).filter(i=>C.enem[i].vida>0&&!C.enem[i].fuera);if(v.length){C.sel=v[(v.indexOf(C.sel)+1)%v.length];pintarCartas();pintarMenu();e.preventDefault()}}});
async function turno(acc){const C=CB;if(acc&&acc.tipo==="hab")contar("hab",acc.id);C.menu="principal";C.ocupado=1;C.nTurno=(C.nTurno||0)+1;pintarMenu();info("");$("cbLog").innerHTML="";
 const ev=ronda(C,acc);for(const x of ev){if(CB!==C)return;await reproducir(C,x)}
 C.ocupado=0;C.foto=null;pintarYo();pintarCartas();
 if(!C.fin&&!C.narroBaja&&C.pj.vida>0&&C.pj.vida<C.pj.vidaMax*.2){C.narroBaja=1;narrarCombate(C,"vida_baja").then(t=>bandaNarr(C,t))}
 if(C.fin){const t={victoria:"¡Victoria!",derrota:"Caes…",huida:"Escapas"}[C.fin];const b=document.createElement("div");b.className="esc-fin "+C.fin;b.textContent=t;C.dom.querySelector(".esc-caja").append(b);await espera(1200);terminarCombate(C)}
 else pintarMenu()}
function cerrarEscena(C){C.vivo=false;C.dom.classList.add("sale");setTimeout(()=>C.dom.remove(),350);bloqueo=null}
// Icono de cada habilidad: un símbolo de 16×16 según lo que hace, sobre el color de su tipo.
const GLIFO={golpe:["......##",".....###","....###.","#..###..",".####...","..##....",".#.#....","#...#..."],fuego:["...#....","..##....","..###.#.",".#####..",".######.","########",".######.","..####.."],hielo:["...#....",".#.#.#..","..###...","#######.","..###...",".#.#.#..","...#....","........"],
 rayo:["....###.","...###..","..###...",".######.","...###..","..###...",".##.....","#......."],hoja:["......##","....####","..#####.",".######.",".#####..",".####...","#.......","........"],sol:["#..#..#.",".#.#.#..","..###...","#######.","..###...",".#.#.#..","#..#..#.","........"],
 sombra:["..####..",".######.","##.##.##","########","########",".#.##.#.",".######.","..#..#.."],estrella:["...#....","...#....","..###...","#######.",".#####..","..#.#...",".#...#..","........"],cura:[".##.##..","########","########","########",".######.","..####..","...##...","........"],
 escudo:["########","#......#","#.####.#","#.####.#","#.####.#",".#.##.#.","..#..#..","...##..."],mejora:["...#....","..###...",".#####..","#######.","..###...","..###...","..###...","........"],estado:["..####..",".#....#.","#..##..#","#.#..#.#","#.#..#.#","#..##..#",".#....#.","..####.."],flecha:["......##",".....###","....###.","#..###..",".###....","..#.....",".#.#....","#......."]};
const _icoH={};function iconoHab(h){const k=h.nombre;if(_icoH[k])return _icoH[k];
 const tipo=h.t,g=h.cura||h.regen?"cura":h.escudo||h.mej&&(h.mej.def||h.mej.recibe||h.mej.evade)?"escudo":h.mej||h.anima||h.protege||h.esp==="aliento"||h.esp==="forma"||h.esp==="pacto"||h.esp==="pureza"?"mejora":!h.p&&h.est?"estado":
  {Fuego:"fuego",Hielo:"hielo",Rayo:"rayo",Naturaleza:"hoja",Luz:"sol",Sombra:"sombra",Arcano:"estrella",Psíquico:"estrella",Ácido:"hoja",Viento:"estrella"}[tipo]||(h.c==="explorador"?"flecha":"golpe");
 const col=g==="cura"?"#4fc36a":g==="escudo"?"#5f8fd0":g==="mejora"?"#e0a83a":g==="estado"?"#a060d0":COLOR_TIPO[tipo]?{Cortante:"#9aa6b6",Contundente:"#a08660",Perforante:"#8a9a70"}[tipo]||COLOR_TIPO[tipo]:"#9aa6b6";
 const t=new Px(16,16);t.el(8,8,7,7,"#1a1410");t.el(8,8,6,6,col);GLIFO[g].forEach((f,y)=>[...f].forEach((c,x)=>{if(c==="#")t.p(4+x,4+y,"#fff8e8")}));t.borde();return _icoH[k]=lienzoDe(t.g)}

function terminarCombate(C){const pj=E.pj,P=C.pj;CB=null;cerrarEscena(C);
 pj.vida=Math.max(0,Math.round(P.vida));pj.mana=Math.round(P.mana);pj.energia=Math.round(P.ene);
 const caidos=C.enem.filter(m=>m.vida<=0&&!m.fuera);
 if(C.fin==="derrota"){narrarCombate(C,"derrota").then(t=>{const q=$("modal").querySelector(".cb-n");if(q&&t)q.textContent=t});evento(`${pj.nombre} cayó en combate en ${mapa.nombre} y despertó en la posada.`);const perdido=morir(pj);registrar(`Caes en combate en ${mapa.nombre}${perdido?` y pierdes ${dinero(perdido)}`:""}. Despiertas en la posada.`);ents=ents.filter(x=>x!==C.ent);E.bajoTecho=true;pasar(8*60);
  abrirModal(`<h2>Caes en combate</h2><p>Todo se vuelve negro… Despiertas en la Posada de la Vela. Doña Remedios te cuidó toda la noche.</p><p>Pierdes ${perdido?dinero(perdido):"nada de dinero"}${pj.nivel>=1?` y vuelves al comienzo del nivel ${pj.nivel}`:""}. Te queda un cuarto de tu Vida.</p><p class="cb-n"></p><div class="botones"><button id="ok">Levantarse</button></div>`);
  $("ok").onclick=()=>{cerrarModal();entrarMapa("posada",6,7,"arriba");actualizarPanel()};guardar();actualizarHUD();return}
 contar("combates");if(esNoche())contar("noche");if(C.fin==="huida"){contar("huidas");registrar(`Huyes de ${ESPECIES[C.ent.esp].nombre.toLowerCase()} en ${mapa.nombre}.`);C.ent.calma=6;pasar(TIEMPO.huida);actualizarPanel();return}
 // victoria
 let xp=0,cobre=0;const items=[],avisos=[];
 caidos.forEach(m=>{xp+=xpEspecie(m.esp);bestDe(m.esp).derrotados++;const b=botin(m);cobre+=b.cobre;items.push(...b.items);
  const act=(E.misiones||{}).activas||{};MISIONES.forEach(mi=>{if(mi.esp===m.esp&&act[mi.id]!==undefined&&act[mi.id]<mi.n){act[mi.id]++;if(act[mi.id]===mi.n)avisos.push(`Misión cumplida: ${mi.titulo}. Vuelve con Lía al gremio a cobrar.`)}});
  encargosVivos().forEach(x=>{if(x.tipo==="cazar"&&x.esp===m.esp&&x.prog<x.n){x.prog++;if(x.prog===x.n)avisos.push(`Encargo cumplido: ${x.titulo}. Vuelve con ${NPCS[x.npc].nombre}.`)}})});
 if((SUBRASGO[pj.subclase]||{}).oro)cobre=Math.round(cobre*1.25);pj.cobre+=cobre;const sinSitio=items.filter(it=>!aBolsa(pj,it));const sube=ganarXP(pj,xp);
 morirMonstruo(C.ent);const jefe=ESPECIES[C.ent.esp].jefe&&caidos.length;if(jefe){(E.vencidos=E.vencidos||[]).push(C.ent.esp);evento(`${pj.nombre} derrotó a ${ESPECIES[C.ent.esp].nombre}.`);narrarCombate(C,"victoria_jefe").then(t=>{const q=$("modal").querySelector(".cb-n");if(q&&t)q.textContent=t})}
 if(sube)evento(`${pj.nombre} subió al nivel ${pj.nivel}.`);pasar(TIEMPO.combate);
 registrar(`Vences a ${caidos.length>1?caidos.length+" × ":""}${ESPECIES[C.ent.esp].nombre.toLowerCase()}: +${xp} XP${cobre?", "+dinero(cobre):""}${items.length?". Botín: "+Object.entries(items.reduce((o,i)=>(o[i.nombre]=(o[i.nombre]||0)+(i.n||1),o),{})).map(([n,k])=>n+(k>1?" ×"+k:"")).join(", "):""}.`);if(sube)registrar(`¡Subes al nivel ${pj.nivel}!`);avisos.forEach(registrar);
 abrirModal(`<h2>¡Victoria!</h2><p class="cb-n"></p><p>Ganas <b>${xp} XP</b>${cobre?` y <b>${dinero(cobre)}</b>`:""}.</p>
  ${items.length?`<p>Botín: ${items.map(i=>esc(i.nombre)+(i.n>1?" ×"+i.n:"")).join(", ")}.</p>`:"<p class=\"nota\">No dejó nada útil.</p>"}
  ${sinSitio.length?`<p class="alerta">La bolsa está llena: dejas ${sinSitio.map(i=>esc(i.nombre)).join(", ")}.</p>`:""}
  ${sube?`<p class="alerta">¡Subes al nivel ${pj.nivel}! Tienes puntos para repartir en la pestaña Personaje.</p>`:""}
  ${Object.entries(C.maestSube||{}).map(([t,m])=>`<p class="alerta">Tu maestría con ${MAES_NOM[t].toLowerCase()} sube al ${m} %.</p>`).join("")}${avisos.map(a=>`<p class="alerta">${esc(a)}</p>`).join("")}<div class="botones"><button id="ok">Continuar</button></div>`,1);
 $("ok").onclick=()=>{cerrarModal();revisarSubclase()};guardar();actualizarHUD();actualizarPanel()}
// La IA narra 1-3 frases en momentos clave (inicio contra jefe, Vida baja, derrota, victoria contra jefe). Nunca decide nada.
async function narrarCombate(C,momento){try{if(!(await iaSample()))return"";
  const r=await llamarMaster("combate",{fecha:{hora:fecha(E.min).hora,fase:fase(fecha(E.min).h)},lugar:{id:E.mapa,nombre:mapa.nombre},pj:{nombre:E.pj.nombre,raza:RAZAS[E.pj.raza].nombre,clase:CLASES[E.pj.clase].nombre,nivel:E.pj.nivel},
   npcs:[],memoria:{resumen:"",ultimos:[]},catalogo:{},entrada:{texto:""},resultado_motor:{momento,enemigos:C.enem.map(m=>m.nombre),vida_pj_pct:Math.round(100*Math.max(0,C.pj.vida)/C.pj.vidaMax),enemigos_en_pie:C.enem.filter(m=>m.vida>0&&!m.fuera).length}});
  return r?r.narracion:""}catch(e){return""}}
function bandaNarr(C,t){if(!t||!C.vivo)return;const b=document.createElement("div");b.className="esc-narr";b.textContent=t;C.dom.querySelector(".esc-caja").append(b);setTimeout(()=>b.remove(),9000)}

// ---------- crónica: al despertar o al volver tras una ausencia, la IA cuenta lo que pasó (solo eventos del motor) ----------
async function cronica(diasAus){const ev=(E.eventos||[]).slice(E.cronIdx||0);if(ev.length<2&&!ev.some(x=>x.texto.startsWith("En el pueblo:")))return;
 if(!(await iaSample()))return;let r=null;try{r=await llamarMaster("cronica",{fecha:{dia:fecha(E.min).dia,mes:fecha(E.min).mes,anio:fecha(E.min).anio,hora:fecha(E.min).hora},lugar:{id:E.mapa,nombre:mapa.nombre},
  pj:{nombre:E.pj.nombre,clase:CLASES[E.pj.clase].nombre,nivel:E.pj.nivel},npcs:[],trama:tramaDia(fecha(E.min).diaAbs),memoria:{resumen:E.memoria.resumen,ultimos:[]},catalogo:{},entrada:{texto:""},eventos:ev,dias_ausente:diasAus||0})}catch(e){return}
 if(!r||!r.narracion||bloqueo)return;E.cronIdx=(E.eventos||[]).length;guardar();
 abrirModal(`<div class="cronica"><h2>Crónica del Vado</h2><p class="nota">De la pluma de Doña Remedios</p><p class="cr-t"></p><div class="botones"><button id="ok">Cerrar</button></div></div>`,1);$("modal").querySelector(".cr-t").textContent=r.narracion;$("ok").onclick=cerrarModal}
// ---------- subclase: entre los niveles 3 y 5 la IA elige según cómo juegas (a nivel 5 siempre) ----------
async function revisarSubclase(){const pj=E.pj;if(pj.nivel<3||pj.subclase||(E.subIntento||0)>=pj.nivel||bloqueo)return;E.subIntento=pj.nivel;guardar();
 const lista=SUBCLASES[pj.clase]||[];if(!lista.length)return;let nom=null,narr="";
 if(await iaSample()){try{const r=await llamarMaster("subclase",{fecha:{dia:fecha(E.min).dia,mes:fecha(E.min).mes,hora:fecha(E.min).hora},lugar:{id:E.mapa,nombre:mapa.nombre},
   pj:{nombre:pj.nombre,clase:CLASES[pj.clase].nombre,nivel:pj.nivel,rasgos:pj.rasgos,personalidad:pj.personalidad||""},npcs:[],memoria:{resumen:E.memoria.resumen,ultimos:[]},
   catalogo:{subclases:lista.map(([n,si,ra])=>`${n}: se asigna si ${si.toLowerCase()}. Rasgo: ${ra}`),estilo:estiloPJ()},entrada:{texto:""}});
  const a=r&&r.acciones.find(x=>x.tipo==="asignar_subclase");if(a&&lista.some(l=>l[0]===a.subclase)){nom=a.subclase;narr=r.narracion}}catch(e){}}
 if(!nom&&pj.nivel>=5)nom=lista[Math.random()*lista.length|0][0];
 if(!nom||!asignarSubclase(pj,nom))return;const s=lista.find(l=>l[0]===nom),h=HAB[SUBRASGO[nom].hab];evento(`${pj.nombre} descubrió su camino: ${nom}.`);guardar();actualizarPanel();
 abrirModal(`<div class="cronica"><h2>${esc(nom)}</h2><p class="nota">Tu camino como ${esc(CLASES[pj.clase].nombre)}</p><p class="cr-t"></p><p><b>Rasgo:</b> ${esc(s[2])}</p><p><b>Nueva habilidad:</b> ${esc(h.nombre)}: ${esc(habDesc(h))}</p><div class="botones"><button id="ok">Seguir</button></div></div>`,1);
 $("modal").querySelector(".cr-t").textContent=narr||`Algo cambia en tu forma de pelear. Lo notas en el cuerpo antes que en la cabeza: tu camino es el de ${nom}.`;$("ok").onclick=cerrarModal}
// Contadores de estilo que ve la IA para elegir subclase.
function estiloPJ(){const t=E.estilo||{};return{habilidades_mas_usadas:Object.entries(t.hab||{}).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([id,n])=>`${HAB[id]?HAB[id].nombre:id} (${n})`),combates:t.combates||0,huidas:t.huidas||0,frases_con_npcs:t.charlas||0,salidas_de_noche:t.noche||0,encargos_cumplidos:(E.misiones||{hechas:[]}).hechas.length+(E.encargos||[]).filter(x=>x.hecho==="cumplido").length}}
function contar(k,sub){const t=E.estilo=E.estilo||{};if(sub){t[k]=t[k]||{};t[k][sub]=(t[k][sub]||0)+1}else t[k]=(t[k]||0)+1}
// ---------- servicios del pueblo ----------
function cobrar(c){if(E.pj.cobre<c){aviso("No te alcanza el dinero.");return false}E.pj.cobre-=c;return true}
function restaurar(f=1){const r=recursos(E.pj);E.pj.vida=Math.max(E.pj.vida,Math.round(r.vida*f));E.pj.mana=Math.max(E.pj.mana,Math.round(r.mana*f));E.pj.energia=Math.max(E.pj.energia,Math.round(r.energia*f))}
function dormir(){if(!cobrar(8))return;registrar("Duermes ocho horas en la posada.");E.bajoTecho=true;pasar(8*60);restaurar(1);guardar();actualizarHUD();actualizarPanel();
 abrirModal(`<h2>Duermes ocho horas</h2><p>Una cama limpia y el crepitar de la chimenea. Despiertas descansado: Vida, Maná y Energía al máximo. Son las ${fecha(E.min).hora}.</p><div class="botones"><button id="ok">Levantarse</button></div>`,1);$("ok").onclick=()=>{cerrarModal();cronica(0)}}
function comer(){if(!cobrar(3))return;pasar(30);const r=recursos(E.pj);E.pj.energia=Math.min(r.energia,E.pj.energia+Math.round(r.energia*.2));guardar();actualizarHUD();actualizarPanel();aviso("Guiso caliente y pan: +20 % de Energía.");registrar("Comes un guiso caliente en la posada.")}
function usarFuera(i){const it=E.pj.inventario[i],o=OBJ[it.id];if(!o)return;const pj=E.pj,r=recursos(pj);
 if(o.vida)pj.vida=Math.min(r.vida,pj.vida+o.vida);if(o.mana)pj.mana=Math.min(r.mana,pj.mana+o.mana);if(o.ene||o.eneP)pj.energia=Math.min(r.energia,pj.energia+(o.ene||Math.round(r.energia*o.eneP)));
 if(--it.n<=0)pj.inventario.splice(i,1);aviso(`Usas ${o.nombre}.`);registrar(`Usas ${o.nombre}.`);guardar();actualizarHUD();actualizarPanel()}
const resumenPieza=(pj,it)=>it.ranura?`${it.rareza} · nivel ${it.nivel}${it.atr?` · ${ATR_NOMBRE[it.atr]} +${(conEquipo(pj.atr[it.atr],it)-pj.atr[it.atr]).toFixed(1)}`:""}${it.dosManos?" · dos manos":""}`:it.id&&OBJ[it.id]?OBJ[it.id].d:it.material?`Material ${it.rareza.toLowerCase()}`:"";
function abrirTienda(id){const T=TIENDAS[id],pj=E.pj,N=NPCS[T.npc];const lista=T.vende(pj);
 const ico=k=>`<canvas class="ico" width="16" height="16" data-i="${k}"></canvas>`;
 abrirModal(`<h2>${esc(T.nombre)}</h2><p class="papel">${esc(N.nombre)} · Llevas <b>${dinero(pj.cobre)}</b> · Bolsa ${pj.inventario.length}/${BOLSA_MAX}</p>
  <div class="tienda"><div><h3>Comprar</h3><div class="lista-t">${lista.map((it,i)=>`<div class="art">${ico(it.tipo||it.id)}<div><b>${esc(it.nombre)}</b><small>${esc(resumenPieza(pj,it))}</small></div><button data-c="${i}"${it.nivel>pj.nivel?' class="sec" title="Aún no tienes el nivel para usarlo"':""}>${dinero(precioCompra(pj,it))}</button></div>`).join("")}</div></div>
  <div><h3>Vender</h3><div class="lista-t">${pj.inventario.length?pj.inventario.map((it,i)=>`<div class="art">${ico(it.tipo||it.id)}<div><b>${esc(it.nombre)}${it.n>1?" ×"+it.n:""}</b><small>${esc(resumenPieza(pj,it))}</small></div><button class="sec" data-v="${i}">${dinero(precioVentaPJ(pj,it))}</button></div>`).join(""):'<p class="nota">La bolsa está vacía.</p>'}</div><p class="nota">Lo que llevas puesto no se vende: quítatelo primero.</p></div></div>
  <div class="botones"><button id="ok" class="sec">Salir</button></div>`,1);
 $("modal").classList.add("ancho");$("modal").querySelectorAll("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
 const hecho=t=>{registrar(t);guardar();actualizarHUD();actualizarPanel();abrirTienda(id);aviso(t)};
 $("modal").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const it=lista[+b.dataset.c],p=precioCompra(pj,it);if(pj.cobre<p)return aviso("No te alcanza el dinero.");if(!aBolsa(pj,{...it}))return aviso("La bolsa está llena.");pj.cobre-=p;hecho(`Compras ${it.nombre} por ${dinero(p)}.`)});
 $("modal").querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{const i=+b.dataset.v,it=pj.inventario[i],p=precioVentaPJ(pj,it);pj.cobre+=p;if(it.n>1)it.n--;else pj.inventario.splice(i,1);hecho(`Vendes ${it.nombre} por ${dinero(p)}.`)});
 $("ok").onclick=cerrarModal}
function abrirMisiones(){const M=E.misiones=E.misiones||{activas:{},hechas:[]},pj=E.pj;
 if(!E.gremio){abrirModal(`<h2>Tablón del gremio</h2><p>Los avisos tienen el sello del gremio: solo los miembros pueden aceptarlos. Habla con Lía en el mostrador para inscribirte.</p><div class="botones"><button id="ok">Entendido</button></div>`,1);$("ok").onclick=cerrarModal;return}
 const listo=m=>m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n>=m.n:M.activas[m.id]>=m.n;
 const fila=m=>{const pr=premioMision(m),act=M.activas[m.id]!==undefined;
  return`<div class="mision"><b>${esc(m.titulo)}</b> <small>nivel ${m.nivel}</small><p>${esc(m.desc)}</p><p class="nota">Recompensa: ${pr.xp} XP y ${dinero(pr.cobre)}${act?` · Progreso: ${m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n:M.activas[m.id]}/${m.n}`:""}</p>
   ${act?(listo(m)?`<span class="nota">¡Cumplido! Ve a entregárselo a Lía en el mostrador.</span>`:`<button class="sec" data-x="${m.id}">Abandonar</button>`):Object.keys(M.activas).length?`<button disabled>Pedírselo a Lía</button><span class="nota"> Solo puedes llevar un encargo a la vez.</span>`:`<button data-a="${m.id}">Pedírselo a Lía</button>`}</div>`};
 const activas=MISIONES.filter(m=>M.activas[m.id]!==undefined),libres=MISIONES.filter(m=>M.activas[m.id]===undefined&&!M.hechas.includes(m.id));
 abrirModal(`<h2>Tablón del gremio</h2><p class="nota">Elige un aviso y pídeselo a Lía. Solo puedes llevar un encargo a la vez; al cumplirlo, vuelve con ella a cobrar.</p>${activas.length?`<h3>Aceptadas</h3>${activas.map(fila).join("")}`:""}<h3>Disponibles</h3>${libres.length?libres.map(fila).join(""):'<p class="nota">No queda trabajo en el tablón por ahora.</p>'}<div class="botones"><button id="ok" class="sec">Cerrar</button></div>`,1);
 $("modal").classList.add("tablon-m");
 const q=s=>$("modal").querySelectorAll(s);
 q("[data-a]").forEach(b=>b.onclick=()=>{cerrarModal();pedirMision(MISIONES.find(x=>x.id===b.dataset.a))});
 q("[data-x]").forEach(b=>b.onclick=()=>{delete M.activas[b.dataset.x];guardar();actualizarPanel();abrirMisiones()});
 $("ok").onclick=cerrarModal}
// Botones de cada NPC según su oficio.
function serviciosNPC(id){return({lia:E.gremio?[]:[["Inscribirme en el gremio",()=>{E.gremio=true;registrar("Te inscribes en el gremio de aventureros.");E.guia=null;guardar();actualizarPanel();abrirModal(`<h2>Ya eres del gremio</h2><p><b>Lía:</b> —¡Listo! Tu nombre ya está en el libro. Los trabajos están en el tablón: eliges uno, me lo pides, lo cumples y vuelves aquí a cobrar. Empieza por algo fácil, ¿eh? Las ratas del granero de los Trigal no muerden tan fuerte.</p><div class="botones"><button id="ok">Ver el tablón</button></div>`,1);$("ok").onclick=abrirMisiones}]],
 corvin:[["Comerciar",()=>abrirTienda("almacen")]],brokk:[["Comerciar",()=>abrirTienda("herreria")]],fenna:[["Comprar provisiones",()=>abrirTienda("horno")]],
 remedios:[["Dormir 8 horas (8 c)",dormir]],tobias:[["Comer un guiso (3 c)",comer]]})[id]||[]}

// ---------- arranque ----------
window._dbg={abrirMisiones,hablarCon,get charla(){return charla},get CB(){return CB},get jugador(){return jugador},get mapa(){return mapa},get ents(){return ents},bfs,interactuar,pasar,entrarMapa,get E(){return E}}; // solo para pruebas
window.empezarPartida=function(pj){migrarPJ(pj);pj.inventario.push(consumible("pocion_menor",2));
 E={pj,min:0,mapa:"pueblo",bestiario:{},relaciones:{},bajoTecho:false,memoria:{resumen:pj.ritoPorque||"",ultimos:[]}};
 $("crear").hidden=true;$("juego").hidden=false;ajustarTamano();entrarMapa("pueblo",...MAPAS.pueblo.inicio,"abajo");actualizarPanel();
 rito(pj,invitarGremio)};
// Tras el rito, Pip se acerca y te lleva al gremio (objetivo marcado con una flecha).
function invitarGremio(){const pip=ents.find(e=>e.id==="pip");if(pip){pip.x=jugador.x-1;pip.y=jugador.y;pip.px=pip.x*T;pip.py=pip.y*T;pip.dir="der"}jugador.dir="izq";
 const N=NPCS.pip,n=esc(E.pj.nombre),C=CLASES[E.pj.clase];
 abrirModal(`<div class="charla"><div class="retratos"><canvas id="rA" width="64" height="80"></canvas><canvas id="rB" width="64" height="80"></canvas></div>
  <h2>${esc(N.nombre)}</h2><p class="papel">${esc(N.papel)}</p>
  <div class="historial"><p><b>Pip:</b> —¡${n}! ¡¿Viste esa luz?! ¡${esc(C.nombre)}, nada menos! A mí casi se me caen las rodillas cuando Madre Ysolde me tocó la frente.</p>
  <p><b>Pip:</b> —Oye, ahora que tenemos el Don, podemos inscribirnos en el Gremio de Aventureros. Lía, la de la recepción, apunta a los nuevos y les da los primeros trabajos.</p>
  <p><b>Pip:</b> —Es la casa de piedra con techo azul y la espada en el letrero, ahí al noroeste de la plaza. ¡Vamos antes de que Teo se lleve las misiones buenas!</p></div>
  <div class="botones"><button id="vamos">Vamos al gremio</button></div></div>`);
 $("rA").getContext("2d").drawImage(spritePJ(aspectoPJ(E.pj),"der",0),0,0);$("rB").getContext("2d").drawImage(spritePJ(N.a,"izq",0),0,0);
 $("vamos").onclick=()=>{cerrarModal();E.guia="gremio";guardar();actualizarPanel();aviso(matchMedia("(pointer:coarse)").matches?"Sigue la flecha hasta la Casa del Gremio. Toca el suelo para caminar, y toca a alguien o una puerta para hablar o entrar. En ⚙ puedes elegir cruceta o solo tocar.":"Sigue la flecha hasta la Casa del Gremio. Camina con WASD o las flechas (Mayús para correr), o haz clic. E para hablar o entrar.",1)}}

// ---------- cinemática del rito ----------
const COLOR_DON={barbaro:"#e0503a",bardo:"#e070c0",brujo:"#9a5ae0",clerigo:"#f6d860",druida:"#6ad060",explorador:"#a0d070",guerrero:"#e0a040",hechicero:"#f08040",mago:"#5aa0f0",monje:"#70e0d0",paladin:"#fff0a0",picaro:"#a0a0c0",custodio:"#c0d8f0"};
function rito(pj,fin){
 const C=CLASES[pj.clase],col=COLOR_DON[pj.clase]||"#f6d860";bloqueo={};
 const cap=document.createElement("div");cap.className="cine";cap.innerHTML=`<canvas></canvas><div class="cine-txt"></div><button class="sec cine-saltar">Saltar</button><button class="cine-sig">Siguiente ▸</button>`;document.body.append(cap);
 const cv2=cap.querySelector("canvas"),x=cv2.getContext("2d"),txt=cap.querySelector(".cine-txt");
 const comun=spritePJ(vestir({...pj.aspecto,clase:"ninguna"}),"arriba",0),don=spritePJ(aspectoPJ(pj),"abajo",0),ys=spritePJ(NPCS.ysolde.a,"izq",0),sauceA=objArte({tipo:"sauce"});
 const parts=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),v:.05+Math.random()*.12,s:1+Math.random()*3}));
 const guion=[[0,`<p class="cine-f">1 de Siembra, 412 ER · Vado de Sauces</p>`],
  [3,`<p>Al cumplir dieciséis años, cada joven del Valle se arrodilla bajo el sauce de la plaza.</p>`],
  [6.5,`<p>Madre Ysolde apoya la mano en la frente de <b>${esc(pj.nombre)}</b>.<br>"Que Aurel diga lo que llevas dentro."</p>`],
  [10,`<p>Un calor sube desde el pecho...</p>`],
  [12.5,`<p class="cine-don" style="color:${col}">${esc(C.don)}</p>`],
  [14.6,`<p class="cine-don" style="color:${col}">${esc(C.don)}</p><h1 class="cine-clase">${esc(C.nombre)}</h1>`],
  [17,`<h1 class="cine-clase" style="font-size:44px">${esc(C.nombre)}</h1><p>Y algo más despierta en ti: <b style="color:${col}">${esc(pj.talento)}</b></p><p class="cine-desc">${esc(TALENTO_DESC[pj.talento]||"")}</p>${pj.ritoTexto?`<div class="cine-narr">${esc(pj.ritoTexto).replace(/\n+/g,"<br>")}</div>`:`<p class="cine-desc">Pip, Teo, Mirelle y Varo también recibieron su Don hoy.</p>`}<button class="cine-ok">Comenzar</button>`]];
 // El reloj corre hasta justo antes del siguiente texto y se detiene: el jugador avanza con Siguiente, clic, toque, flecha, Enter o espacio.
 let t=0,antes=performance.now(),paso=-1,hasta=0,vivo=true;const ult=guion.length-1,sig=cap.querySelector(".cine-sig");
 const avanzar=()=>{if(paso===hasta&&hasta<ult)hasta++};
 const tecla=e=>{if(["ArrowRight","Enter"," "].includes(e.key)){e.preventDefault();e.stopPropagation();avanzar()}};addEventListener("keydown",tecla,true);
 const cerrar=()=>{if(!vivo)return;vivo=false;removeEventListener("keydown",tecla,true);cap.classList.add("fuera");setTimeout(()=>cap.remove(),600);bloqueo=null;fin&&fin()};
 cap.querySelector(".cine-saltar").onclick=e=>{e.stopPropagation();hasta=ult;t=Math.max(t,guion[ult][0])};
 cap.addEventListener("click",e=>{if(e.target.classList.contains("cine-ok"))cerrar();else if(!e.target.closest(".cine-narr,.cine-saltar"))avanzar()});
 function cuadro(now){if(!vivo)return;requestAnimationFrame(cuadro);
  t=Math.min(t+Math.min(.1,(now-antes)/1000),hasta<ult?guion[hasta+1][0]-.001:Infinity);antes=now;sig.hidden=paso!==hasta||hasta>=ult;
  const W=cv2.width=innerWidth,H=cv2.height=innerHeight;x.imageSmoothingEnabled=false;
  while(paso<hasta&&t>=guion[paso+1][0]){paso++;txt.innerHTML=guion[paso][1];txt.classList.remove("ver");void txt.offsetWidth;txt.classList.add("ver")}
  const esc_=Math.max(3,Math.min(6,Math.floor(H/150))),cx=W/2,suelo=H*.62;
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#05070d");g.addColorStop(1,"#141a24");x.fillStyle=g;x.fillRect(0,0,W,H);
  const vis=Math.min(1,Math.max(0,(t-3)/2));x.globalAlpha=vis;
  for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,240,${.3+.3*Math.sin(t*2+i)})`;x.fillRect((i*137)%W,(i*71)%(H*.5),2,2)}
  x.fillStyle="#1a2418";x.fillRect(0,suelo,W,H-suelo);
  x.globalAlpha=vis*.55;x.drawImage(sauceA.img,cx-sauceA.img.width*esc_/8,suelo-sauceA.img.height*esc_/4+20,sauceA.img.width*esc_/4,sauceA.img.height*esc_/4);x.globalAlpha=vis;
  const luz=Math.min(1,Math.max(0,(t-9.5)/2.5)),post=t>=12.5;
  // haz de luz
  if(luz>0){const bw=(90+Math.sin(t*6)*6)*luz,gr=x.createLinearGradient(cx-bw,0,cx+bw,0);gr.addColorStop(0,"transparent");gr.addColorStop(.5,col);gr.addColorStop(1,"transparent");
   x.globalAlpha=vis*(post?.35+.1*Math.sin(t*3):.75*luz);x.fillStyle=gr;x.fillRect(cx-bw,0,bw*2,suelo+10);x.globalAlpha=vis;
   parts.forEach(p=>{p.y-=p.v*.016*(post?1.5:1);if(p.y<0)p.y=1;x.fillStyle=col;x.globalAlpha=vis*luz*(1-p.y)*.9;x.fillRect(cx+(p.x-.5)*bw*2.4,p.y*suelo,p.s,p.s)});x.globalAlpha=vis}
  if(post){const r=60*esc_/4+Math.sin(t*4)*6,au=x.createRadialGradient(cx,suelo-20*esc_,4,cx,suelo-20*esc_,r*1.6);au.addColorStop(0,col);au.addColorStop(1,"transparent");x.globalAlpha=.45;x.fillStyle=au;x.fillRect(cx-r*2,suelo-20*esc_-r*2,r*4,r*4);x.globalAlpha=1}
  const temb=luz>0&&!post?Math.round((Math.random()-.5)*4*luz):0;
  x.drawImage(post?don:comun,cx-16*esc_+temb,suelo-38*esc_,32*esc_,40*esc_);
  if(!post)x.drawImage(ys,cx+18*esc_,suelo-38*esc_,32*esc_,40*esc_);
  x.globalAlpha=1;const fl=t-12.5;if(fl>0&&fl<1.2){x.fillStyle=`rgba(255,255,255,${1-fl/1.2})`;x.fillRect(0,0,W,H)}}
 requestAnimationFrame(cuadro)}

function cargar(){let g=null;try{g=JSON.parse(localStorage.getItem(CLAVE))}catch(e){}
 if(!g)return false;E=prepararPartida(g);$("crear").hidden=true;$("juego").hidden=false;ajustarTamano();entrarMapa(E.mapa,E.x,E.y);actualizarPanel();if(E.viaje)mostrarViaje();
 const aus=Date.now()-(E.t||Date.now());if(aus>3*3600e3)setTimeout(()=>cronica(Math.floor(aus/864e5)),1500);return true}
requestAnimationFrame(bucle);
if(!cargar())window.iniciarCreador();
nubeRevisar();
}
