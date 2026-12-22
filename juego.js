// Espera al arte y a los mapas guardados desde el editor (T92), y aplica estos antes de empezar.
Promise.all([window.ARTE_PRONTO,window.MAPAS_NUBE||{}]).then(([,nube])=>{
{const n=Object.keys(nube||{}).filter(id=>aplicarMapaGuardado(id,nube[id]));if(n.length&&window.decorarMapas)decorarMapas()}
// Bucle del juego: mapas, movimiento, cámara, luz, paneles y ventanas. Parte 1 (sin combate ni IA todavía).
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CLAVE="vado_partida_v1";
let E=null; // estado guardado
let TITULO=false; // pantalla de título abierta: el juego queda en pausa detrás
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
 return CACHE[k]={img:lienzo(a.px),ox:a.ox,oy:a.oy,plano:a.plano,luz:a.luz,fuego:a.fuego}}
function solidosDe(o){
 if(o.solido)return o.solido;{const h=huellaObj(o,objArte);if(h)return h} // por dónde se pisa = lo que se ve
 if(o.tipo==="casa"){const s=[];for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++)s.push([o.x+i,o.y-j]);return s}
 if(o.tipo==="mostrador"){const s=[];for(let i=0;i<(o.w||3);i++)s.push([o.x+i,o.y]);return s}
 if(["chimenea","forja","horno_pan","estante","altar","banco_igl","mesa","carro","ruina"].includes(o.tipo)){const w={chimenea:2,forja:2,horno_pan:2,estante:2,altar:2,banco_igl:2,mesa:1,carro:2,ruina:1}[o.tipo];return Array.from({length:w},(_,i)=>[o.x+i,o.y])}
 if(["flores_obj","ventana_int","tablon_int","alfombra"].includes(o.tipo))return[];
 return[[o.x,o.y]]}
function prepararMapa(id){
 const m=MAPAS[id];if(m.listo)return m;
 m.objs.filter(o=>o.tipo==="alfombra").forEach(o=>{for(let j=0;j<(o.h||1);j++)for(let i=0;i<(o.w||1);i++)m.suelo[o.y+j][o.x+i]="alfombra"});
 m.solido=Array.from({length:m.h},()=>Array(m.w).fill(0));
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(["agua","lava","pared","pared_piedra","pared_mina"].includes(m.suelo[y][x]))m.solido[y][x]=1;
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
const SPR={};window.sprMon=(e,f,i)=>sprMonstruo(e,f,i);function sprMonstruo(esp,f,izq){const n=typeof ARTE!=="undefined"&&[`${esp}_lado_${f}`,`${esp}_frente_${f}`].find(n=>ARTE[n]);if(n)return izq?espejo(n,ARTE[n]):ARTE[n];const k=esp+f+izq;if(!SPR[k]){let px=MONSTRUO[esp](f);if(izq)px={...px,g:px.g.map(r=>r.slice().reverse())};SPR[k]=lienzo(px)}return SPR[k]}
// Animación en su sitio (jefes quietos): si hay <esp>_quieto_0, _1, ... en el arte, los pasa en bucle a 6 cuadros por segundo.
function sprQuieto(e){if(typeof ARTE==="undefined"||!ARTE[e.esp+"_quieto_0"])return null;let n=0;while(ARTE[`${e.esp}_quieto_${n}`])n++; // se cuenta cada vez: los cuadros pueden llegar sueltos
 const k=`${e.esp}_quieto_${Math.floor((e.q||0)*6)%n}`;return e.izq?espejo(k,ARTE[k]):ARTE[k]}
function crearEntidades(){
 ents=[];const m=mapa;
 m.npcs.forEach(n=>ents.push({tipo:"npc",id:n.id,x:n.x,y:n.y,px:n.x*T,py:n.y*T,dir:n.dir,paso:0,sol:1}));
 (m.spawns||[]).forEach((s,si)=>{if(s.jefe&&(E.vencidos||[]).includes(s.especie))return;const muertos=((E.muertos||{})[E.mapa]||[]).filter(d=>d.si===si).length;
  for(let i=0;i<s.n-muertos;i++)nacer(s,si,0)});
}
// Ritmo (minutos de juego). Pensado para que un día dé para 1 o 2 salidas de caza (≈ 25-30 min reales de juego por día).
// Minutos de juego por acción. RELOJ acelera todo el reloj: con 1.5 el tiempo corre un 50 % más rápido (antes 1).
const RELOJ=1.5,T_PASO={caminar:.27,correr:.17}; // T_PASO: segundos reales por casilla
const TIEMPO=Object.fromEntries(Object.entries({paso:.75,combate:10,huida:2.5,charla:2.5,puerta:1.5,zona:15}).map(([k,v])=>[k,v*RELOJ]));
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
 {const M=MAPAS[id];if(M&&M.inicio&&!(x>=0&&y>=0&&x<M.w&&y<M.h))[x,y]=M.inicio} // un mapa editado puede haber encogido
 mapa=prepararMapa(id);E.mapa=id;
 jugador={tipo:"pj",x,y,px:x*T,py:y*T,dir,paso:0,mov:null};
 crearEntidades();ruta=[];E.x=x;E.y=y;
 const z=mapa.zona||ALDEA.centro;E.zonas=E.zonas||[];if(!E.zonas.includes(z))E.zonas.push(z);revelar();guardar();actualizarHUD();
 $("lugar").textContent=mapa.nombre;setTimeout(histEntrada,700);
}

// ---------- tiempo ----------
// ---------- El Tirón de medianoche: algo de la tierra toma la energía de los seres ----------
let tiron=null,tirSiempre=false;try{tirSiempre=localStorage.getItem("tirSiempre")==="1"}catch(e){}
// El Tirón: una ventosa de luz se abre en el suelo bajo cada ser y su energía baja en espiral por un embudo (sprites fx_*; sin ellos, raíces de luz por código).
let tironEst=null;
function tironFase(){if(!tironEst)return null;const t=(performance.now()-tironEst.t0)/tironEst.dur;return t<0||t>=1?null:{t,env:t<.15?t/.15:t>.8?(1-t)/.2:1}}
// Los llama dibujar(): la ventosa se pinta en el suelo, bajo los pies de cada ser, y su luz no la apaga la noche.
function tironSuelo(){const F=tironFase();if(!F||!ARTE.fx_ventosa)return;const{t,env}=F,Q=tironEst,fi=t<.08?0:t<.16?1:Q.quieto?3:2+((t*12|0)%4);
 ctx.globalAlpha=Math.min(1,env*1.2)*(Q.techo?.7:1);for(const f of Q.fu){const[x,y]=posPix(f.e);ctx.drawImage(ARTE.fx_ventosa,fi*128,0,128,64,Math.round(x+16-32-cam.x),Math.round(y+29-16-cam.y),64,32)}ctx.globalAlpha=1}
function tironLuces(){const F=tironFase();return F&&ARTE.fx_ventosa?tironEst.fu.map(f=>{const[x,y]=posPix(f.e);return[x+16,y+28,38*F.env]}):[]}
function efectoTiron(techo){try{efectoTironX(techo)}catch(e){tiron=null;document.querySelectorAll("#tiron,#tirBan").forEach(n=>n.remove());document.body.classList.remove("tiron");console.error(e);aviso("No pude mostrar el Tirón: "+(e&&e.message||e))}}
function efectoTironX(techo){
 if(tiron||!mapa)return;tiron=1;
 const v=document.body,dur=techo?2400:4000,reducido=matchMedia("(prefers-reduced-motion: reduce)").matches&&!tirSiempre;
 const ban=document.createElement("div");ban.id="tirBan";ban.style.animationDuration=dur+"ms";
 ban.innerHTML=`<b>Medianoche</b><span>${techo?"Bajo techo, el Tirón apenas te roza":"El Tirón toma tu energía"}</span>`;v.append(ban);
 const quieto=reducido;if(quieto)ban.style.animation="tirBanQ "+dur+"ms both";
 document.body.classList.add("tiron");
 let c=null;const fin=()=>{tiron=null;tironEst=null;ban.remove();c&&c.remove();document.body.classList.remove("tiron")};
 c=document.createElement("canvas");c.id="tiron";v.append(c);
 const W=c.width=innerWidth,H=c.height=innerHeight,g=c.getContext("2d"),R=cv.getBoundingClientRect(),s=R.width/cv.width*2,k=s/2;g.imageSmoothingEnabled=false;
 const SP=!!ARTE.fx_ventosa;
 const punto=e=>{const[x,y]=posPix(e);return[R.left+(x+16-cam.x)*s,R.top+(y+28-cam.y)*s]};
 const[ax,ay]=punto(jugador),el=document.elementFromPoint(ax,ay),verMapa=!!el&&!!el.closest("#vista");
 const fu=[];
 if(verMapa){fu.push({e:jugador,n:techo?4:8,m:techo?12:40});if(!techo)for(const e of ents){if(fu.length>8)break;if(e.oculto||e===jugador)continue;const[x,y]=punto(e);if(x>0&&x<W&&y>0&&y<H)fu.push({e,n:5,m:10})}}
 for(const f of fu){f.raices=[];for(let i=0;i<f.n;i++)f.raices.push({a:(i+Math.random()*.7)/f.n*6.283,r:(20+Math.random()*30)*s,w:Math.random()*6,j:3+Math.random()*5});
  f.motas=[];for(let i=0;i<f.m;i++)f.motas.push({dx:(Math.random()-.5)*15*s,dy:-(2+Math.random()*14)*s/2,ty:(2+Math.random()*10)*s/2,d:Math.random()*.45,vida:.35+Math.random()*.3,w:Math.random()*6,k:3+(Math.random()*3|0)})}
 const t0=performance.now();tironEst={t0,dur,fu,techo,quieto};
 const paso=ahora=>{try{paso2(ahora)}catch(e){fin();console.error(e);aviso("No pude mostrar el Tirón: "+(e&&e.message||e))}};
 const paso2=ahora=>{const t=(ahora-t0)/dur;if(t>=1)return fin();
  const env=t<.15?t/.15:t>.8?(1-t)/.2:1;g.clearRect(0,0,W,H);
  if(t<.1&&!quieto){g.fillStyle=`rgba(190,225,255,${(techo?.15:.3)*(1-t/.1)})`;g.fillRect(0,0,W,H)}
  const a=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.75);a.addColorStop(0,"rgba(110,150,255,0)");a.addColorStop(1,`rgba(110,150,255,${(techo?.15:.32)*env})`);g.fillStyle=a;g.fillRect(0,0,W,H);
  for(const f of fu){const[fx,fy]=punto(f.e);
   if(SP)continue; // con sprites, el efecto es solo la ventosa del suelo (la pinta tironSuelo() dentro del mapa)
   g.save();g.translate(fx,fy);g.scale(1,.42);const d=g.createRadialGradient(0,0,2,0,0,60*s);d.addColorStop(0,`rgba(175,218,255,${(techo?.35:.65)*env})`);d.addColorStop(.6,`rgba(120,170,255,${(techo?.15:.3)*env})`);d.addColorStop(1,"rgba(120,170,255,0)");g.fillStyle=d;g.fillRect(-60*s,-60*s,120*s,120*s);g.restore();
   for(const r of f.raices){const x0=fx+Math.cos(r.a)*r.r,y0=fy+Math.sin(r.a)*r.r*.42,N=16,sw=quieto?0:t*6;
    const pos=u=>[x0+(fx-x0)*u+Math.sin(u*9+r.w+sw)*r.j*s/2*(1-u),y0+(fy-y0)*u-Math.sin(u*Math.PI)*(10+r.j)*s/2];
    const crece=quieto?1:Math.min(1,env*1.4);
    for(let q=0;q<=N*crece;q++){const u=q/N,[x,y]=pos(u);g.fillStyle=`rgba(205,232,255,${(.3+.7*u)*env})`;g.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,4,4)}
    if(!quieto){const u=1-((t*2.2+r.w/6)%1),[x,y]=pos(u);g.fillStyle=`rgba(255,255,255,${.95*env})`;g.fillRect(Math.round(x/2)*2-2,Math.round(y/2)*2-2,8,8)}}
   if(!quieto){
    if(f.e===jugador){for(const p of[.08,.5].slice(0,techo?1:2)){const q=(t-p)/.32;if(q>0&&q<1){g.strokeStyle=`rgba(160,205,255,${.6*(1-q)})`;g.lineWidth=3;g.beginPath();g.ellipse(fx,fy,(12+q*70)*s/2,(12+q*70)*s/6,0,0,7);g.stroke()}}
     const hy=fy-10*s,h2=g.createRadialGradient(fx,hy,4,fx,hy,38*s);h2.addColorStop(0,`rgba(170,215,255,${(techo?.18:.4)*env})`);h2.addColorStop(1,"rgba(170,215,255,0)");g.fillStyle=h2;g.fillRect(fx-40*s,hy-40*s,80*s,80*s)}
    for(const m of f.motas){const q=(t-m.d)/m.vida;if(q<=0||q>=1)continue;const y0=fy+m.dy,x=Math.round((fx+m.dx+Math.sin(q*5+m.w)*5)/2)*2,y=Math.round((y0+(fy+m.ty-y0)*q*q)/2)*2;
     g.fillStyle=`rgba(185,225,255,${q<.15?q/.15:1-q*q})`;g.fillRect(x,y,m.k*2,m.k*2);if(m.k>3){g.fillStyle=`rgba(255,255,255,${.8*(1-q)})`;g.fillRect(x+2,y+2,2,2)}}}}
  requestAnimationFrame(paso)};
 requestAnimationFrame(paso)}
addEventListener("keydown",e=>{if(e.ctrlKey&&e.altKey&&e.code==="KeyT"&&E&&mapa)efectoTiron(!!E.bajoTecho)},true); // vista previa del efecto, sin gastar Maná ni Energía
// N06: Descanso corto (tecla Z o menú). Solo si no hay monstruos cerca; deja pasar 2 horas y recupera lo mismo que dejar pasar ese tiempo normal.
const DESCANSO_DIST=8,DESCANSO_MIN=120; // casillas mínimas a cualquier monstruo; minutos de juego
function descansoCorto(){
 if(!E||!mapa||CB||bloqueo||TITULO)return;
 const cerca=ents.filter(e=>e.tipo==="monstruo"&&!e.oculto&&Math.max(Math.abs(e.x-jugador.x),Math.abs(e.y-jugador.y))<DESCANSO_DIST);
 if(cerca.length)return aviso(`No puedes descansar: hay ${cerca.length>1?"monstruos":"un monstruo"} a menos de ${DESCANSO_DIST} pasos.`,1);
 const v0=E.pj.vida,m0=E.pj.mana,e0=E.pj.energia;
 cargando("Descansas un rato…",()=>{pasar(DESCANSO_MIN);actualizarHUD();guardar();
  const dv=Math.round(E.pj.vida-v0),dm=Math.round(E.pj.mana-m0),de=Math.round(E.pj.energia-e0);
  aviso(`Descansas 2 horas. Recuperas ${dv} de Vida, ${dm} de Maná y ${de} de Energía.`,1)})}
addEventListener("keydown",e=>{if(e.code==="KeyZ"&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!(e.target.closest&&e.target.closest("input,textarea")))descansoCorto()});
function pasar(min){const antes=E.min;E.min+=min;
 {const r=recursos(E.pj);E.regen=(E.regen||0)+min/60*regenVida(E.pj);const k=Math.floor(E.regen);if(k){E.regen-=k;E.pj.vida=Math.min(r.vida,E.pj.vida+k)}} // la Vida vuelve sola, despacio
 {const r=recursos(E.pj),a=E.pj.atr;E.regenM=(E.regenM||0)+min/60*(1+Math.floor(a.vol/5)+r.mana*.05);E.regenE=(E.regenE||0)+min/60*(1+Math.floor(a.agu/5)+r.energia*.05); // Maná (Voluntad) y Energía (Aguante) también vuelven con el tiempo, por hora de juego
  const km=Math.floor(E.regenM),ke=Math.floor(E.regenE);if(km){E.regenM-=km;E.pj.mana=Math.min(r.mana,E.pj.mana+km)}if(ke){E.regenE-=ke;E.pj.energia=Math.min(r.energia,E.pj.energia+ke)}}
 for(let t=Math.floor(antes/60)+1;t<=Math.floor(E.min/60);t++){const h=fecha(t*60-1+1).h;
  if(h===22)aviso("Suena la Campana del Refugio. Es hora de buscar techo.");
  if(h===0){const r=recursos(E.pj);if(!E.bajoTecho){E.pj.mana=Math.max(0,E.pj.mana-Math.floor(r.mana/2));E.pj.energia=Math.max(0,E.pj.energia-Math.floor(r.energia/2));aviso("Medianoche. Sientes el Tirón: pierdes la mitad de tu Maná y tu Energía.");efectoTiron(false)}else{aviso("Medianoche. Bajo techo, el Tirón apenas te roza.");efectoTiron(true)}}
  if(h===1)aviso("Pasa la Flojera.");if(h===4)aviso("Terminan las horas de las Criaturas alteradas.")}
 {const t=tramaDia(fecha(E.min).diaAbs);if((E.etapa||1)!==t.etapa){E.etapa=t.etapa;evento("En el pueblo: "+t.visible)}}
 {const nv=renovarTablon();if(nv.length&&E.gremio){nv.forEach(id=>{const m=MISIONES.find(x=>x.id===id);if(m)registrar(`Nuevo aviso en el tablón del gremio: «${m.titulo}».`)});
  aviso(nv.length===1?`Hay un aviso nuevo en el tablón del gremio: «${MISIONES.find(x=>x.id===nv[0]).titulo}».`:`Hay ${nv.length} avisos nuevos en el tablón del gremio.`,1)}}
 revisarHistorias();reaparecer();actualizarHUD();guardar()}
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
 jugador.mov={x0:jugador.x,y0:jugador.y,t:0};jugador.x=nx;jugador.y=ny;E.x=nx;E.y=ny;revelar();pasar(TIEMPO.paso*(teclas.correr||opc.correr?T_PASO.correr/T_PASO.caminar:1)); // correr no acelera el reloj: cuesta menos tiempo por casilla, así el reloj avanza igual por segundo real y solo te mueves más rápido
 return true}
function usarSalida(s){
 if(s.cerrada){aviso(s.cerrada);return}
 if(s.afuera){const mf=mapa.fuera||ALDEA.centro,pu=MAPAS[mf]&&MAPAS[mf].puertas.find(p=>p.destino===s.afuera);E.bajoTecho=false;pasar(TIEMPO.puerta);if(pu)entrarMapa(mf,pu.x,pu.y+1,"abajo");else entrarMapa(MAPAS[mf]?mf:ALDEA.centro,(MAPAS[mf]||MAPAS[ALDEA.centro]).inicio[0],(MAPAS[mf]||MAPAS.pueblo).inicio[1],"abajo");return} // la torre sale a los Llanos, no al pueblo
 if(s.destino&&!s.horas){pasar(s.parte?TIEMPO.paso*4:TIEMPO.zona);cargando(MAPAS[s.destino].nombre,()=>entrarMapa(s.destino,s.llegada[0],s.llegada[1],s.dir||(s.destino===ALDEA.centro?"abajo":"arriba")));return}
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
 const mfu=MAPAS[E.mapa].interior?(MAPAS[E.mapa].fuera||ALDEA.centro):E.mapa,pfu=MAPAS[E.mapa].interior&&MAPAS[mfu]&&MAPAS[mfu].puertas.find(p=>p.destino===E.mapa);const aqui=mfu===id;
 if(aqui){const[px,py]=MAPAS[E.mapa].interior?(pfu?[pfu.x,pfu.y+1]:[0,0]):[jugador.x,jugador.y];
  x.fillStyle="#d9572b";x.strokeStyle="#fff";x.lineWidth=4;x.beginPath();x.arc(px*T+16,py*T+16,13,0,7);x.fill();x.stroke()}
 $("contenido").innerHTML=`<div class="pergamino"><h2>${esc(m.nombre)}</h2>${navPartes(id,E.visto)}<canvas id="mloc" class="mloc"></canvas><p>Lo que aún no has recorrido sigue en sombra.${aqui?" El punto naranja eres tú.":""}</p><button id="ok" class="sec">◀ Volver al valle <kbd>Esc</kbd></button></div>`;
 const d=$("mloc");d.width=c.width;d.height=c.height;d.getContext("2d").drawImage(c,0,0);$("ok").onclick=()=>{mapaAbierto=null;actualizarPanel()};document.querySelectorAll("[data-parte]").forEach(b=>b.onclick=()=>{mapaAbierto=b.dataset.parte;actualizarPanel()})}
// Pantalla de carga breve al cambiar de zona, para que no parezca congelado.
function cargando(nombre,fn){bloqueo={};const d=document.createElement("div");d.className="carga";d.innerHTML=`<p>${esc(nombre)}</p><div class="barra"><i></i></div>`;document.body.append(d);
 setTimeout(()=>{fn();bloqueo=null;teclas={};d.classList.add("fuera");setTimeout(()=>d.remove(),400)},350)}
function entrarEdificio(p){E.bajoTecho=true;pasar(TIEMPO.puerta);entrarMapa(p.destino,6,7,"arriba");
 if(E.guia===p.destino){E.guia=null;guardar();actualizarPanel();aviso("Lía te espera tras el mostrador. Habla con ella (E) para inscribirte.",1)}}
const esMostrador=(x,y)=>mapa.objs.some(o=>o.tipo==="mostrador"&&solidosDe(o).some(([a,b])=>a===x&&b===y));
function interactuar(){
 const[dx,dy]=DIRS[jugador.dir],tx=jugador.x+dx,ty=jugador.y+dy;
 const npc=ents.find(e=>e.tipo==="npc"&&((e.x===tx&&e.y===ty)||(esMostrador(tx,ty)&&e.x===tx+dx&&e.y===ty+dy)));if(npc)return hablar(npc);
 const mon=ents.find(e=>e.tipo==="monstruo"&&!e.oculto&&e.x===tx&&e.y===ty);if(mon)return encuentro(mon);
 const o=mapa.objs.find(o=>o.texto&&solidosDe(o).some(([x,y])=>x===tx&&y===ty)||(o.texto&&o.x===tx&&(o.y===ty||(mapa.interior&&ty===2&&o.y===1))));if(o)return o.tipo==="tablon_int"?abrirMisiones():o.usar?usarZona(o):aviso(o.texto,1);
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
 const noche=esNoche(),lobunas=horaAhora()<4;
 ents.forEach(e=>{if(e.tipo!=="monstruo")return;const S=ESPECIES[e.esp];e.q=(e.q||0)+dt; // e.q: reloj de la animación en su sitio
  e.oculto=e.spawn.noche&&!noche;if(e.oculto)return;
  if(e.mov){e.mov.t+=dt/(S.lenta?.45:.32);if(e.mov.t>=1)e.mov=null}
  e.f=(e.f+dt*(S.vuela?6:3))%2;
  if(e.calma>0){e.calma-=dt;}
  const dist=Math.abs(e.x-jugador.x)+Math.abs(e.y-jugador.y);
  if(dist===0||(dist===1&&!e.mov&&e.calma<=0&&!jugador.mov)){if(e.calma<=0)return encuentro(e)}
  if(e.mov||S.jefe||mapa.interior)return; // en interiores (Torre) no deambulan, pero sí se animan y atacan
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
 dib(ctx,mapa.fondos[frAgua],-cam.x,-cam.y);tironSuelo();
 const lista=mapa.dibujables.map(({o,a})=>({y:o.orden??o.y,z:0,d:()=>{dib(ctx,a.img,o.x*T+a.ox-cam.x,o.y*T+a.oy-cam.y);
  if(o.usar&&o.usar.startsWith("rec_")&&((E.zona||{}).dia||{})[E.mapa+":"+o.x+","+o.y]!==fecha(E.min).diaAbs){ // T80: brillo en las zarzas que aún tienen algo que recoger hoy
   const bx=o.x*T-cam.x,by=o.y*T-cam.y;ctx.save();ctx.globalCompositeOperation="lighter";const g=ctx.createRadialGradient(bx+16,by+16,2,bx+16,by+16,20),p=.35+.2*Math.sin(reloj*3+o.x);g.addColorStop(0,`rgba(255,240,150,${p})`);g.addColorStop(1,"rgba(255,240,150,0)");ctx.fillStyle=g;ctx.fillRect(bx-6,by-6,44,44);ctx.restore();
   for(let i=0;i<3;i++){const t=(reloj*.8+i/3+o.x*.37)%1;ctx.fillStyle=`rgba(255,250,200,${1-t})`;const sx=bx+6+((i*11+o.y*5)%20),sy=by+24-t*20;ctx.fillRect(Math.round(sx),Math.round(sy),2,2)}}}}));
 [...ents,jugador].forEach(e=>{if(e.oculto)return;const[x,y]=posPix(e);
  if(e.tipo==="monstruo"){const S=ESPECIES[e.esp];const img=sprQuieto(e)||sprMonstruo(e.esp,e.f|0,e.izq);const fly=S.vuela?Math.round(Math.sin(reloj*5)*3)-8:0;
   lista.push({y:y/T,z:1,d:()=>{ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();const pq=(TAM[e.esp]||3)<=1.5,k=Math.max((TAM[e.esp]||3)/3,.7),w=img.width*k/2,h=img.height*k/2;ctx.ellipse(x+16-cam.x,y+29-cam.y,11*Math.min(1.2,k),3,0,0,7);ctx.fill();if(pq){ctx.save();ctx.shadowColor="rgba(255,236,170,.95)";ctx.shadowBlur=4}ctx.drawImage(img,x+16-w/2-cam.x,y+32-h-cam.y+fly,w,h);if(pq)ctx.restore(); // bichos pequeños (ratas, zumbasangres): más grandes y con halo claro (T49)
    if(0){ctx.fillStyle="#1a1410";ctx.fillRect(x+22-cam.x,y-cam.y+2,13,9);ctx.fillStyle="#f6e39a";ctx.font="8px monospace";ctx.fillText("×"+e.grupo,x+23-cam.x,y+9-cam.y)}}})}
  else{const o=e.tipo==="pj"?aspectoPJ(E.pj):NPCS[e.id].a;const paso=e.mov?(Math.floor(Math.min(.999,e.mov.t)*2)+1+(e.x+e.y)%2*0)%3||1:0;
   const anim=e.tipo==="pj"&&e.mov?(teclas.correr||opc.correr?"c":"a")+((Math.floor(Math.min(.999,e.mov.t)*4)+(e.x+e.y)%2*4)%8):null; // 8 cuadros cada 2 casillas
   const img=spritePJ(o,e.dir,e.mov?((e.x+e.y)%2?1:2):0,anim);
   lista.push({y:y/T,z:1,d:()=>{ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.ellipse(x+16-cam.x,y+30-cam.y,10,3,0,0,7);ctx.fill();dib(ctx,img,x-cam.x,y-8-cam.y);if(e.tipo==="npc"&&histPend(e.id))marcaHist(x-cam.x,y-cam.y)}})}});
 lista.sort((a,b)=>a.y-b.y||a.z-b.z).forEach(o=>o.d());
 if(E.guia&&E.mapa===ALDEA.centro){const pu=mapa.puertas.find(p=>p.destino===E.guia);if(pu){const bote=Math.round(Math.sin(reloj*5)*4);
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
  [...mapa.luces,[jx+16,jy+12,46],...tironLuces()].forEach(([x,y,r])=>{const g=lctx.createRadialGradient(x-cam.x,y-cam.y,2,x-cam.x,y-cam.y,r*fl);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");lctx.fillStyle=g;lctx.fillRect(x-cam.x-r*1.2,y-cam.y-r*1.2,r*2.4,r*2.4)});
  ctx.drawImage(luzCv,0,0,W,H);
  ctx.globalCompositeOperation="lighter";mapa.luces.forEach(([x,y,r])=>{const g=ctx.createRadialGradient(x-cam.x,y-cam.y,1,x-cam.x,y-cam.y,r*.6);g.addColorStop(0,`rgba(255,170,60,${os*.35})`);g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.fillRect(x-cam.x-r,y-cam.y-r,r*2,r*2)});ctx.globalCompositeOperation="source-over"}
 // fuego animado
 mapa.dibujables.forEach(({o,a})=>{if(!a.fuego)return;const x=o.x*T+a.ox+a.fuego[0]-cam.x,y=o.y*T+a.oy+a.fuego[1]-cam.y;for(let i=0;i<6;i++){const h=4+((reloj*12+i*3)%6);ctx.fillStyle=i%2?"#f6b04a":"#e0602a";ctx.fillRect(x-9+i*3,y-h,2,h)}});
}
let pausaHasta=0,quieto=0;
function bucle(t){requestAnimationFrame(bucle);const dt=Math.min(.1,(t-ultimoT)/1000||0);ultimoT=t;reloj+=dt;frAgua=Math.floor(reloj*2)%3;
 if(bloqueo||TITULO)pausaHasta=reloj+.8;
 if(E&&mapa&&!bloqueo&&!TITULO){
  if(jugador.mov){jugador.mov.t+=dt/(teclas.correr||opc.correr?T_PASO.correr:T_PASO.caminar);if(jugador.mov.t>=1)jugador.mov=null}
  if(!jugador.mov){const d=teclas.arriba?"arriba":teclas.abajo?"abajo":teclas.izq?"izq":teclas.der?"der":null;
   if(d){ruta=[];intentarPaso(d)}else if(ruta.length){const s=ruta.shift();if(s.startsWith("mirar:")){jugador.dir=s.slice(6);interactuar()}else if(!intentarPaso(s))ruta=[]}}
  ents.forEach(e=>{if(e.tipo==="npc"&&e.mov){e.mov.t+=dt/.3;if(e.mov.t>=1)e.mov=null}});
  moverMonstruos(reloj<pausaHasta||!$("aviso").hidden?0:dt);
  // T14: el reloj corre aunque estés quieto (0,5 min de juego por segundo real); en menús, charlas y textos se detiene
  if(!jugador.mov){quieto+=dt*.5;if(quieto>=1){pasar(quieto);quieto=0}}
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
{document.body.classList.add("lateral");document.querySelector(".cuerpo").prepend($("dock"))}
$("vista").insertAdjacentHTML("beforeend",`<div id="zoom"><button data-z="1" aria-label="Acercar" title="Acercar (+)">+</button><button data-z="-1" aria-label="Alejar" title="Alejar (−)">−</button></div>`);
function zoom(d){opc.zoom=Math.max(.5,Math.min(3,+((opc.zoom||1)+d*.25).toFixed(2)));aplicarOpc();ajustarTamano()}
document.querySelectorAll("#zoom [data-z]").forEach(b=>b.onclick=()=>zoom(+b.dataset.z));
addEventListener("keydown",e=>{if(!E||bloqueo||e.target.closest("input,textarea"))return;if(e.key==="+"||e.key==="=")zoom(1);if(e.key==="-")zoom(-1)});
$("tCorrer").onclick=()=>{opc.correr=opc.correr?0:1;aplicarOpc()};
function abrirOpciones(){const b=(k,t)=>`<button data-mando="${k}"${opc.mando===k?' aria-pressed="true"':' class="sec" aria-pressed="false"'}>${t}</button>`;
 abrirModal(`<h2>Menú</h2><h3>Controles</h3><div class="botones">${b("cruceta","Cruceta y botones")}${b("tap","Solo tocar la pantalla")}</div>
  <p class="nota">Con «solo tocar», toca el suelo para caminar y toca a una persona o una puerta para hablar o entrar. El botón 🏃 para correr sigue a la vista en los dos modos.</p><h3>Descanso</h3><div class="botones"><button id="opcDescanso" class="sec">Descanso corto · 2 horas (tecla Z)</button></div><p class="nota">Solo si no hay monstruos cerca. Recuperas Vida, Maná y Energía como si dejaras pasar esas dos horas.</p><h3>El Tirón</h3><div class="botones"><button id="opcTiron" class="sec">Ver el Tirón de medianoche</button><button id="opcAnim" class="sec">Animaciones del Tirón: ${tirSiempre?"siempre":"según tu sistema"}</button></div><h3>Partida</h3><div class="botones"><button id="opcCambiar" class="sec">Cambiar de personaje</button><button id="opcExportar" class="sec">Exportar partida</button><button id="opcBorrar" class="sec">Borrar personaje y crear otro</button></div><p class="nota">«Cambiar de personaje» guarda esta partida para seguirla luego y te deja crear otro o continuar uno guardado.</p><div class="botones"><button id="opcOk">Volver al juego</button></div>`,true);$("opcBorrar").onclick=borrarPersonaje;$("opcExportar").onclick=()=>{guardar();exportarPartida(E,abrirOpciones)};$("opcCambiar").onclick=abrirPartidas;$("opcTiron").onclick=()=>{cerrarModal();efectoTiron(!!E.bajoTecho)};$("opcDescanso").onclick=()=>{cerrarModal();descansoCorto()};$("opcAnim").onclick=()=>{tirSiempre=!tirSiempre;try{localStorage.setItem("tirSiempre",tirSiempre?"1":"0")}catch(e){}abrirOpciones()};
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
// ---------- conversación con NPCs (motor, sin IA): saludo, opciones, historias, servicios y encargos ----------
let charla=null; // conversación abierta: {id, ocupado, rechazos}
const nuevaRel=()=>({confianza:0,recuerdos:[],promesas:[],favores:[]});
// Tablón vivo: se pone al día con la fecha del juego cada vez que se mira o pasa el tiempo.
const primerNombre=id=>NPCS[id].nombre.split(" ")[id==="ysolde"||id==="remedios"?1:0];
function cambiarRel(id,d,recuerdo){const R=E.relaciones[id]=E.relaciones[id]||{...nuevaRel()};R.recuerdos=R.recuerdos||[];const antes=R.confianza||0;R.confianza=clamp(antes+d,-10,10);
 if(recuerdo)R.recuerdos=[...R.recuerdos,recuerdo].slice(-8);return R.confianza-antes}
// Un encargo tomado que no se cumple (vence o se abandona) le cuesta confianza a quien lo pedía. Cumplirlo se la da.
// Abandonar pronto (aún queda al menos la mitad del plazo) avisa a quien lo pidió a tiempo y cuesta una unidad menos que dejarlo vencer o abandonarlo tarde.
const aTiempoMision=id=>{const m=MISIONES.find(x=>x.id===id),d=diasPlazo(id);return!!m&&d!==null&&d>=Math.ceil(plazoMision(m)/2)};
function falloMision(id,vencio,pronto){const m=MISIONES.find(x=>x.id===id);if(!m||!NPCS[m.pide])return;
 const d=cambiarRel(m.pide,-(pronto?Math.max(0,pesoRel(m)-1):pesoRel(m)),pronto?`Avisó a tiempo de que no podía con «${m.titulo}»`:`No cumplió el encargo «${m.titulo}»${vencio?" a tiempo":""}`),n=primerNombre(m.pide);
 registrar(vencio?`Se acabó el plazo de «${m.titulo}».${d?` ${n} confía menos en ti.`:""}`:pronto?`Abandonas «${m.titulo}» a tiempo.${d?` ${n} confía algo menos en ti.`:` ${n} lo entiende y buscará a otro.`}`:`Abandonas «${m.titulo}» tarde.${d?` ${n} confía menos en ti.`:""}`);
 evento(`${E.pj.nombre} ${vencio?"dejó vencer":"abandonó"} el encargo del gremio «${m.titulo}».`);
 if(vencio)aviso(`Se acabó el plazo de «${m.titulo}».${d?` ${n} confía menos en ti.`:""}`,1)}
function abandonarMision(id){const M=E.misiones;if(!M||M.activas[id]===undefined)return false;const pronto=aTiempoMision(id);delete M.activas[id];if(M.plazo)delete M.plazo[id];falloMision(id,false,pronto);return true}
const diasPlazo=id=>{const M=E.misiones||{},p=(M.plazo||{})[id];return p===undefined?null:p-fecha(E.min).diaAbs};
const textoPlazo=d=>d===null?"":d<=0?"vence hoy":d===1?"queda 1 día":`quedan ${d} días`;
function renovarTablon(){const M=E.misiones=E.misiones||{activas:{},hechas:[]};
 const r=avanzarTablon(M,fecha(E.min).diaAbs,id=>{const m=MISIONES.find(x=>x.id===id);return!!m&&misionLista(m)});
 r.vencidas.forEach(id=>falloMision(id,true));return r.nuevos}
const enTablon=id=>((E.misiones||{}).tablon||[]).some(p=>p.id===id);
function misionActiva(){const M=E.misiones||{activas:{}};const id=Object.keys(M.activas)[0];return id&&MISIONES.find(m=>m.id===id)}
function misionLista(m){const pj=E.pj;return m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n>=m.n:(E.misiones.activas[m.id]||0)>=m.n}
function saludoNPC(id){let s=saludoBase(id);if(id==="lia"&&E.relaciones.lia&&!E.relaciones.lia.consejoPosada){E.relaciones.lia.consejoPosada=1;s+=" Y un consejo de amiga: cuando acabes molido de pelear, ve a la Posada de la Vela. Doña Remedios tiene camas limpias y te deja como nuevo."}return s}
function saludoBase(id){const hs=histSaludo(id);if(hs&&!listosDe(id)[0])return hs;const lx=listosDe(id)[0];if(lx)return`—¡Ah, eres tú! ¿Ya está lo de «${lx.titulo}»?`;const m=id==="lia"&&E.gremio&&misionActiva();
 if(m)return misionLista(m)?`—¡Volviste! Por tu cara, diría que traes buenas noticias de «${m.titulo}». ¿Vienes a entregarlo?`:`—¿Qué tal va «${m.titulo}»? Cuando lo termines, ven a verme y te pago.`;
 if(id==="lia"&&E.gremio)return"—¡Hola de nuevo! ¿Vienes por trabajo? Los avisos están en el tablón; elige uno y me lo pides.";
 const t=NPCS[id].saludo;return E.pj.aspecto.genero==="femenino"?t.replace(/muchacho/g,"muchacha").replace(/Novato/g,"Novata").replace(/¡Bienvenido/g,"¡Bienvenida"):t}
function hablar(npc){const N=NPCS[npc.id];
 const dd={arriba:"abajo",abajo:"arriba",izq:"der",der:"izq"}[jugador.dir];npc.dir=dd;
 E.relaciones[npc.id]={...nuevaRel(),...(E.relaciones[npc.id]||{})};
 abrirModal(`<div class="ch-esc"><div class="ch-caja"><canvas id="chCv" width="${W_ESC*2}" height="${H_ESC*2}"></canvas><div class="esc-log" id="chLog" aria-live="polite"></div></div>
  <div class="ch-pie"><div class="ch-dialogo"><div class="ch-nom"><b>${esc(N.nombre)}</b> <small>${esc(N.papel)} · ${fecha(E.min).anio-N.nacido} años</small><span class="rel" id="relNPC"></span></div>
  <p class="ch-yo" id="chYo"></p><p class="ch-dice" id="hist" aria-live="polite"></p><p class="ch-acc" id="chAcc"></p></div>
  <div class="opc" id="opc"></div><div class="botones" id="serv"></div>
  <div class="escribir"><button id="cerrar" class="sec">Despedirse</button></div></div></div>`,1);
 $("modal").className="m-charla";
 charla={id:npc.id,saludo:saludoNPC(npc.id)};contar("charlas");escenaCharla(N);linea(npc.id,charla.saludo);charla.gesto={g:"sonrie",t0:performance.now()};
 serviciosNPC(npc.id).forEach(([t,f])=>{const b=document.createElement("button");b.textContent=t;b.onclick=f;$("serv").append(b)});
 opciones(opcionesBase(npc.id));pintarRel(npc.id);
 $("cerrar").onclick=()=>{charla=null;cerrarModal()};
 }
// Escena cara a cara: el entorno real (difuminado) de fondo, el NPC de frente y tu personaje de espaldas. El gesto de cada frase se ve como un globo y un movimiento.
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
  const ret=typeof retratoExt==="function"&&retratoExt(N.a.arte||yo.id,G.g);if(ret){const rx=12,ry=12;x.fillStyle="rgba(0,0,0,.55)";x.fillRect(rx-4,ry-4,152,152);x.drawImage(ret,rx,ry,144,144);x.fillRect(rx-4,ry+148,152,20);x.font="700 13px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillStyle="#fffbe8";x.fillText(G.g,rx+72,ry+158)}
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
function pintarRel(id){const el=$("relNPC");if(!el)return;const c=(E.relaciones[id]||{confianza:0}).confianza;el.innerHTML=`Relación: <b>${TRATO(c)}</b>${barraRel(c)}`}
function pruebaMision(m){if(!m||!m.esp||!ESPECIES[m.esp]||!(m.n===1||ESPECIES[m.esp].jefe))return null;if(!((E.bestiario||{})[m.esp]||{}).derrotados)return null;
 const F=FICHA[m.esp]||{},ids=(F.mat||[]).filter(Boolean).map(x=>x[0]).concat(F.extra?[F.extra[0]]:[]),nom=ESPECIES[m.esp].nombre.split(" ")[0].toLowerCase();
 return[...E.pj.inventario,...Object.values(E.pj.equipo||{})].find(i=>i&&(i.prueba===m.esp||(i.id&&ids.includes(i.id))||String(i.nombre||"").toLowerCase().includes(nom)))||null}
function mostrarPrueba(m,it){E.misiones.activas[m.id]=m.n;linea("yo",`Ya está hecho. Mira: ${it.nombre}.`);setTimeout(()=>entregarMision(m),900)}
function opcionesBase(id){const m=id==="lia"&&E.gremio&&misionActiva(),pr=m&&!misionLista(m)&&pruebaMision(m);
 return[...histOpciones(id),...(m&&misionLista(m)?[["Vengo a entregar el encargo",()=>entregarMision(m)]]:[]),...(pr?[[`Ya lo hice: mostrarle ${pr.nombre}`,()=>mostrarPrueba(m,pr)]]:[]),...listosDe(id).map(x=>[`Vengo a entregar «${x.titulo}»`,()=>entregarEncargo(x)])]}
const listosDe=id=>encargosVivos().filter(x=>x.npc===id&&x.tipo!=="recado"&&encListo(x));
// Entregar un encargo de la gente: frase fija, paga el motor y queda en la memoria.
function entregarEncargo(x){const id=x.npc,out={lineas:[]},err=accionMision({accion:"completar",id:x.id},id,out),N=NPCS[id];
 if(err){linea(id,"—Mmm, todavía no está: "+err+".");return}
 const texto=`Vengo a entregar «${x.titulo}».`,fijo="—¡Lo hiciste! Sabía que podía contar contigo. Toma, te lo has ganado.",R=E.relaciones[id];
 if(R){R.confianza=clamp(R.confianza+1,-10,10);R.recuerdos=[...(R.recuerdos||[]),`Cumplió el encargo «${x.titulo}»`].slice(-8);out.lineas.push([`${primerNombre(id)} te aprecia más.`])}
 linea("yo",texto);linea(id,fijo);notas(out);pasar(TIEMPO.charla);E.memoria.ultimos=[...E.memoria.ultimos,{jugador:`(a ${N.nombre}) ${texto}`,master:fijo}].slice(-4);
 guardar();actualizarHUD();pintarRel(id);opciones(opcionesBase(id))}
// Una línea del historial. quien: id de NPC, "yo" o "" (nota del juego).
function linea(quien,texto,sello){const h=$("hist");if(!h)return;
 if(quien==="yo"){$("chYo").textContent=texto;$("hist").textContent="";$("chAcc").textContent="";return}
 if(quien==="narr")return decir({narracion:texto});
 if(quien)return decir({narracion:"—"+String(texto).replace(/^—/,""),gesto:"sonrie"});
 const p=document.createElement("p");p.className="nota-j";p.textContent=texto;if(sello){const s=document.createElement("span");s.className="sello";s.textContent=sello;p.append(s)}
 $("chLog").append(p);setTimeout(()=>p.remove(),9000);return p}
function opciones(lista){const o=$("opc");if(!o)return;o.innerHTML="";lista.forEach(([t,f])=>{const b=document.createElement("button");b.className="chip";b.textContent=t;b.onclick=f;o.append(b)})}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function aceptarMision(mid,out){const M=E.misiones=E.misiones||{activas:{},hechas:[]},m=MISIONES.find(x=>x.id===mid);
 if(!E.gremio)return"no es miembro del gremio";renovarTablon();if(!m||!enTablon(mid))return"ese encargo no está en el tablón";if(M.activas[mid]!==undefined)return null;if(misionActiva())return"ya lleva otro encargo";
 M.activas[mid]=0;(M.plazo=M.plazo||{})[mid]=fecha(E.min).diaAbs+plazoMision(m);out.lineas.push([`Encargo aceptado: ${m.titulo}. Tienes ${plazoMision(m)} días para cumplirlo (diario: J).`,"Aceptado"]);return null}
function completarMision(mid,out){const M=E.misiones||{activas:{},hechas:[]},m=MISIONES.find(x=>x.id===mid),pj=E.pj;
 if(!m||M.activas[mid]===undefined)return M.hechas.includes(mid)&&!enTablon(mid)?null:"no lleva ese encargo";if(!misionLista(m))return"aún no está cumplido";
 if(m.entrega){const it=pj.inventario.find(i=>i.id===m.entrega);it.n-=m.n;if(it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1)}
 const pr=premioMision(m);delete M.activas[mid];if(M.plazo)delete M.plazo[mid];M.hechas.push(mid);renovarTablon();M.tablon=M.tablon.filter(p=>p.id!==mid);M.enfria[mid]=fecha(E.min).diaAbs+TABLON.enfria;pj.cobre+=pr.cobre;const sube=ganarXP(pj,pr.xp);evento(`${pj.nombre} cumplió el encargo del gremio «${m.titulo}».`);if(sube)evento(`${pj.nombre} subió al nivel ${pj.nivel}.`);
 out.lineas.push([`Lía te paga ${dinero(pr.cobre)}. +${pr.xp} XP.${sube?` ¡Subes al nivel ${pj.nivel}!`:""}`,"Pagado"]);
 if(NPCS[m.pide]&&cambiarRel(m.pide,pesoRel(m),`Cumplió el encargo «${m.titulo}»`)>0)out.lineas.push([`${primerNombre(m.pide)} te aprecia más.`]);return null}
// ---------- encargos de la gente del pueblo (los crean las historias de los NPC; el motor pone la paga) ----------
const ESP_MISION=()=>Object.keys(ESPECIES).filter(k=>!ESPECIES[k].jefe);
function matsMision(){const r={};Object.values(FICHA).forEach(F=>{(F.mat||[]).forEach(m=>{if(m)r[m[0]]=m[1]});if(F.extra)r[F.extra[0]]=F.extra[1]});return r}
const encargosVivos=()=>(E.encargos||[]).filter(x=>!x.hecho);
function encListo(x){return x.tipo==="cazar"?x.prog>=x.n:x.tipo==="entregar"?(E.pj.inventario.find(i=>i.id===x.entrega)||{n:0}).n>=x.n:true}
function accionMision(a,id,out){const h=String(a.id||"").startsWith("h");
 if(a.accion==="crear")return crearEncargo(a,id,out);
 if(!h)return a.accion==="aceptar"?aceptarMision(a.id,out):a.accion==="completar"?completarMision(a.id,out):a.accion==="fallar"?(misionActiva()&&misionActiva().id===a.id?(abandonarMision(a.id),null):"no lleva ese encargo"):"acción de misión no válida";
 const x=encargosVivos().find(y=>y.id===a.id);if(!x)return"no lleva ese encargo";
 if(a.accion==="fallar"){x.hecho="fallado";histEncargo(x,false);return null}
 if(a.accion!=="completar")return"acción de misión no válida";if(!encListo(x))return"aún no está cumplido";
 const pj=E.pj;if(x.tipo==="entregar"){const it=pj.inventario.find(i=>i.id===x.entrega);it.n-=x.n;if(it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1)}
 const pr=premioMision(x);x.hecho="cumplido";histEncargo(x,true);pj.cobre+=pr.cobre;const sube=ganarXP(pj,pr.xp);evento(`${pj.nombre} cumplió el encargo «${x.titulo}» de ${NPCS[x.npc].nombre}.`);if(sube)evento(`${pj.nombre} subió al nivel ${pj.nivel}.`);
 out.lineas.push([`${primerNombre(x.npc)} te paga ${dinero(pr.cobre)}. +${pr.xp} XP.${sube?` ¡Subes al nivel ${pj.nivel}!`:""}`,"Cumplido"]);return null}
function crearEncargo(a,id,out){if((id==="lia"||id==="hagen")&&!E.gremio)return"no es miembro del gremio: el gremio solo da encargos a sus miembros (que se inscriba con Lía)";if(encargosVivos().length>=3)return"ya lleva 3 encargos de gente del pueblo";
 const K=clamp(Math.round(+a.K)||1,1,5),tipo=["cazar","entregar","recado"].includes(a.meta)?a.meta:a.especie?"cazar":a.material?"entregar":"recado",x={id:"h"+(E.nEnc=(E.nEnc||0)+1),npc:id,titulo:String(a.titulo||"Un favor").slice(0,60),objetivo:String(a.objetivo||"").slice(0,200),K,nivel:E.pj.nivel,tipo,prog:0,dia:fecha(E.min).diaAbs};
 if(tipo==="cazar"){if(!ESP_MISION().includes(a.especie))return"especie no válida";x.esp=a.especie;x.n=clamp(a.cantidad|0||3,1,8)}
 if(tipo==="entregar"){if(!matsMision()[a.material])return"material no válido";x.entrega=a.material;x.n=clamp(a.cantidad|0||1,1,5)}
 (E.encargos=E.encargos||[]).push(x);out.lineas.push([`Nuevo encargo de ${primerNombre(id)}: ${x.titulo}. Está en tu diario (J).`,"Aceptado"]);return null}
// Registro de lo que pasa (para la crónica).
// Registro: lo último que le pasó al personaje (botín, oro, relaciones, encargos), para el apartado Registro (R).
function registrar(t){if(!E||!t)return;const f=fecha(E.min);(E.registro=E.registro||[]).push({f:`${f.dia} de ${f.mes}, ${f.hora}`,t});if(E.registro.length>80)E.registro.splice(0,E.registro.length-80);if(pestana==="registro")actualizarPanel()}
function notas(out){out.lineas.forEach(([t,s])=>{linea("",t,s);registrar(t)})}
function evento(t){(E.eventos=E.eventos||[]).push({dia:fecha(E.min).diaAbs,fecha:`${fecha(E.min).dia} de ${fecha(E.min).mes}`,texto:t});if(E.eventos.length>40)E.eventos.splice(0,E.eventos.length-40)}
// ---------- historias de los NPC (motor, sin IA) ----------
const histH=()=>(E.hist=E.hist||{hechas:{},flags:{},mundo:{},pend:[],log:[],ult:-99,ultNpc:{}});
histMundo=id=>!!(E&&E.hist&&E.hist.mundo&&E.hist.mundo[id]);
const histCasa=id=>Object.keys(MAPAS).find(k=>(MAPAS[k].npcs||[]).some(n=>n.id===id));
function histEstado(){const H=histH(),pj=E.pj,M=E.misiones||{hechas:[]},est=E.estilo||{},f=fecha(E.min);
 return{dia:f.diaAbs,h:f.h,nivel:pj.nivel,gremio:!!E.gremio,oro:pj.cobre,etapa:E.etapa||1,rel:id=>(E.relaciones[id]||{}).confianza||0,hechas:M.hechas,
  mat:esp=>((E.bestiario||{})[esp]||{}).derrotados||0,combates:est.combates||0,noche:est.noche||0,flags:H.flags}}
const histPend=id=>!!(E&&E.hist&&E.hist.pend.some(p=>{const b=HISTORIAS.find(x=>x.id===p.id);return b&&b.npc===id}));
const genH=t=>E.pj.aspecto.genero==="femenino"?t.replace(/Novato ya no/g,"Novata ya no").replace(/encantado/g,"encantada"):t;
// Mira si se abre un paso nuevo (cada media hora de juego como mucho). Un NPC que te busca avisa; el resto te lo ofrece al hablarle.
function revisarHistorias(forzar){if(!E||!E.pj)return;const H=histH(),bl=Math.floor(E.min/30);
 if(forzar||H.chk!==bl){H.chk=bl;
  if(H.pend.length<HIST.maxPend){const l=histProximos(H,histEstado(),encargosVivos().length);
   if(l.length){const b=l[0],d=histEstado().dia;H.pend.push({id:b.id,desde:d});H.ult=d;H.ultNpc[b.npc]=d;
    const t=b.busca?b.aviso:`${primerNombre(b.npc)} tiene algo que contarte o pedirte. Habla con ${primerNombre(b.npc)}.`;registrar(t);aviso(t,1);guardar()}}}
 histEntrada()}
// Si alguien te busca y está en este mapa, se te acerca a hablar (cuando estés libre).
let histTimer=0;
function histEntrada(){if(!E||histTimer||!E.hist)return;const p=E.hist.pend.find(p=>{const b=HISTORIAS.find(x=>x.id===p.id);return b&&b.busca&&ents.some(e=>e.tipo==="npc"&&e.id===b.npc)});
 if(!p)return;histTimer=setTimeout(()=>{histTimer=0;if(!E||bloqueo||charla||(typeof CB!=="undefined"&&CB))return;
  const q=E.hist.pend.find(q=>q.id===p.id);if(q)abrirHist(p.id,1)},1200)}
function abrirHist(bid,auto){const b=HISTORIAS.find(x=>x.id===bid);if(!b)return false;
 if(charla&&charla.id===b.npc){histArrancar(b);return true}
 if(bloqueo||charla)return false;const e=ents.find(x=>x.tipo==="npc"&&x.id===b.npc);if(!e)return false;
 hablar(e);histArrancar(b,auto);return true}
function histArrancar(b,auto){const yo=charla;if(!yo)return;yo.hist=b;
 const w=document.querySelector(".escribir");if(w)w.style.display="none";const s=$("serv");if(s)s.style.display="none";
 if(auto)aviso(b.aviso||"",0);histNodo(b,"inicio")}
function histNodo(b,nid){const n=b.esc[nid];if(!n||!charla)return;const S=histEstado();
 const y=$("chYo");if(y)y.textContent="";decir({dice:genH(n.dice),accion:n.accion||"",gesto:n.gesto||"neutral"});
 if(n.fin){opciones([["Seguir hablando",()=>histSalir(b,0)],["Despedirse",()=>histSalir(b,1)]]);return}
 opciones((n.op||[]).filter(o=>!o[3]||o[3](S)).map(([t,ef,sig])=>[t,()=>histElegir(b,t,ef,sig,n)]))}
function histElegir(b,texto,ef,sig,nodo){const H=histH(),id=b.npc;
 if(!H.hechas[b.id]){H.hechas[b.id]={dia:histEstado().dia,eleccion:texto};H.pend=H.pend.filter(p=>p.id!==b.id);H.log.push({dia:histEstado().dia,t:`${primerNombre(id)}: ${texto}`});H.log=H.log.slice(-20);pasar(TIEMPO.charla)}
 const out={lineas:[]};histEfectos(ef,b,out);linea("yo",texto);notas(out);
 E.memoria.ultimos=[...E.memoria.ultimos,{jugador:`(a ${NPCS[id].nombre}) ${texto}`,master:nodo.dice}].slice(-4);
 guardar();actualizarHUD();actualizarPanel();pintarRel(id);histNodo(b,sig)}
function histSalir(b,cerrar){if(cerrar){charla=null;cerrarModal();return}
 const w=document.querySelector(".escribir");if(w)w.style.display="";const s=$("serv");if(s)s.style.display="";if(charla)charla.hist=null;opciones(opcionesBase(b.npc))}
function histEfectos(ef,b,out){if(!ef)return;const H=histH(),pj=E.pj;
 (ef.rel||[]).forEach(([id,d,rec])=>{const c=cambiarRel(id,d,rec);if(c)out.lineas.push([`${primerNombre(id)} te aprecia ${c>0?"más":"menos"}.`])});
 if(ef.flag)H.flags[ef.flag]=1;
 if(ef.oro){pj.cobre=Math.max(0,pj.cobre+ef.oro);out.lineas.push([ef.oro>0?`Recibes ${dinero(ef.oro)}.`:`Entregas ${dinero(-ef.oro)}.`])}
 if(ef.dar){const it=consumible(ef.dar[0],ef.dar[1]);if(aBolsa(pj,it))out.lineas.push([`Recibes ${it.nombre}${it.n>1?" ×"+it.n:""}.`]);else out.lineas.push(["Tu bolsa está llena: no pudiste llevarte el regalo."])}
 if(ef.enc){const err=crearEncargo({...ef.enc},b.npc,out);if(err)out.lineas.push([err]);else{const x=encargosVivos().slice(-1)[0];if(x)x.beat=b.id}}
 if(ef.mundo){H.mundo[ef.mundo]=1;if(MUNDO[ef.mundo])out.lineas.push(["En el pueblo: "+MUNDO[ef.mundo]])}
 if(ef.evento)evento(ef.evento)}
// Cumplir (o fallar) un encargo que nació de una historia deja una marca y puede cambiar el pueblo.
function histEncargo(x,ok){if(!x||!x.beat||!E)return;const H=histH(),b=HISTORIAS.find(y=>y.id===x.beat);H.flags[x.beat+(ok?"_ok":"_fallo")]=1;
 if(b&&ok&&b.alCumplir){const out={lineas:[]};histEfectos(b.alCumplir,b,out);notas(out);if(b.alCumplir.mundo)aviso(MUNDO[b.alCumplir.mundo]||"",1)}}
function histOpciones(id){const E_=E.hist;if(!E_)return[];return E_.pend.map(p=>HISTORIAS.find(b=>b.id===p.id)).filter(b=>b&&b.npc===id).map(b=>[`💬 ${b.tema}`,()=>abrirHist(b.id)])}
function histSaludo(id){const H=E.hist;if(!H)return"";const r=MUNDO_SALUDO.find(([f,n])=>n===id&&(H.flags[f]||H.mundo[f]));return r?r[2]:""}
function marcaHist(x,y){const b=Math.round(Math.sin(reloj*5)*2);ctx.fillStyle="#1a1410";ctx.beginPath();ctx.arc(x+16,y-14+b,8,0,7);ctx.fill();ctx.fillStyle="#f6d860";ctx.beginPath();ctx.arc(x+16,y-14+b,6,0,7);ctx.fill();ctx.fillStyle="#1a1410";ctx.font="bold 10px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("!",x+16,y-14+b+.5)}
function remedioYsolde(){const H=histH(),d=histEstado().dia;if(H.flags.remedio_dia===d){linea("ysolde","—Hoy ya te di lo que tenía. Mañana, criatura.");return}
 H.flags.remedio_dia=d;restaurar(.75);guardar();actualizarHUD();linea("ysolde","—Ven, ven. Que la Llama Quieta te devuelva el aliento.");aviso("Madre Ysolde te devuelve Vida, Maná y Energía.");pintarRel("ysolde")}
function histDiarioHTML(){const H=E.hist;if(!H)return"";
 const p=H.pend.map(q=>HISTORIAS.find(b=>b.id===q.id)).filter(Boolean),m=Object.keys(H.mundo||{}).filter(k=>MUNDO[k]),l=(H.log||[]).slice(-6).reverse();
 return(p.length?`<h3>Alguien quiere hablar contigo</h3><ul>${p.map(b=>`<li><b>${esc(NPCS[b.npc].nombre)}</b>: ${esc(b.tema)}${b.busca?"":" (háblale)"}</li>`).join("")}</ul>`:"")+
  ((m.length||l.length)?`<h3>Lo que ha cambiado en el pueblo</h3><ul>${m.map(k=>`<li>${esc(MUNDO[k])}</li>`).join("")}${l.map(x=>`<li><small>${esc(x.t)}</small></li>`).join("")}</ul>`:"")}

function hablarCon(id){const e=ents.find(x=>x.id===id);if(e)hablar(e);return e}
function pedirMision(m,igual){if(!(igual&&charla&&charla.id==="lia")&&!hablarCon("lia"))return;
 if(!igual&&m.nivel>E.pj.nivel){linea("yo",`Vengo a pedir el encargo «${m.titulo}».`);linea("lia",`—Uy… ese encargo es de nivel ${m.nivel} y tú vas por el ${E.pj.nivel}. Puede salirte caro. Si aun así lo quieres, te lo apunto.`);opciones([["Tomarlo igual",()=>pedirMision(m,1)],["Mejor elijo otro",()=>{cerrarModal();abrirMisiones()}]]);return}
 const out={lineas:[]},err=aceptarMision(m.id,out);if(err){linea("lia","—Uy, ahora mismo no puedo darte ese: "+err+".");return}
 guardar();actualizarPanel();conLia(`Vengo a pedir el encargo «${m.titulo}».`,{mision_aceptada:m.id,titulo:m.titulo},`—¡«${m.titulo}»! Buena elección. Te lo apunto… listo, es tuyo. Ten cuidado ahí fuera y vuelve a contarme.`,out)}
function entregarMision(m){const out={lineas:[]},err=completarMision(m.id,out);if(err){linea("lia","—Mmm, todavía no está: "+err+".");return}
 guardar();actualizarHUD();actualizarPanel();conLia("Vengo a entregar el encargo.",{mision_completada:m.id,titulo:m.titulo,pagado:true},`—¡Lo lograste! «${m.titulo}», cumplido. Aquí tienes lo tuyo, bien ganado.`,out)}
// Pedir y entregar encargos: Lía responde con frases fijas y queda en la memoria para las charlas siguientes.
function conLia(texto,motor,fijo,out){if(!charla)return;linea("yo",texto);linea("lia",fijo);notas(out);pasar(TIEMPO.charla);
 E.memoria.ultimos=[...E.memoria.ultimos,{jugador:`(a Lía) ${texto}`,master:fijo}].slice(-4);guardar();opciones(opcionesBase("lia"))}
function pedirViaje(s){
 const min=s.horas*60;const dest=MAPAS[s.destino].nombre;
 abrirModal(`<h2>Viajar a ${esc(dest)}</h2><p>El camino toma <b>${s.horas} hora${s.horas>1?"s":""}</b> de juego. El viaje es inmediato: el reloj del juego avanza ese tiempo y llegas al instante.</p>
  ${fecha(E.min+min).h>=22||fecha(E.min+min).h<5?'<p class="alerta">Llegarías de noche. "Al que lo pilla la medianoche en el camino, el camino se lo queda."</p>':""}
  <div class="botones"><button id="ir">Emprender el viaje</button><button id="no" class="sec">Quedarme</button></div>`,1);
 $("no").onclick=cerrarModal;$("ir").onclick=()=>{E.viaje={destino:s.destino,llegada:s.llegada,min};llegar()}}
function mostrarViaje(){const v=E.viaje;const dest=MAPAS[v.destino].nombre;
 abrirModal(`<h2>De camino a ${esc(dest)}</h2><p id="vt"></p><div class="barra"><i id="vb"></i></div>
  <p class="nota">Puedes cerrar el juego: el viaje sigue y al volver llegas.</p><div class="botones"><button id="saltar">Saltar tiempo (prototipo)</button></div>`);
 const tick=()=>{if(!E.viaje)return;const resta=Math.max(0,v.fin-Date.now());$("vt")&&($("vt").textContent=`Faltan ${Math.floor(resta/60000)} min ${Math.floor(resta%60000/1000)} s reales.`);$("vb")&&($("vb").style.width=(100*(1-resta/(v.fin-v.inicio)))+"%");if(resta<=0)llegar();else setTimeout(tick,500)};
 $("saltar").onclick=llegar;tick()}
function llegar(){const v=E.viaje;if(!v)return;E.viaje=null;cerrarModal();E.bajoTecho=false;pasar(v.min);entrarMapa(v.destino,v.llegada[0],v.llegada[1],v.destino===ALDEA.centro?"abajo":"arriba");
 abrirModal(`<h2>Llegas a ${esc(MAPAS[v.destino].nombre)}</h2><p>El viaje fue tranquilo. Son las ${fecha(E.min).hora}.</p><p class="nota">En la parte 2 el camino podrá traer encuentros que tendrás que resolver al llegar.</p><div class="botones"><button id="ok">Continuar</button></div>`,1);$("ok").onclick=cerrarModal}

// ---------- HUD y panel ----------
function barra(id,v,max){$(id).style.width=Math.max(0,100*v/max)+"%";$(id+"t").textContent=`${Math.round(v)}/${max}`}
function actualizarHUD(){if(!E)return;const f=fecha(E.min),r=recursos(E.pj);
 $("fecha").textContent=`${f.dia} de ${f.mes} de ${f.anio} ER`;$("hora").textContent=`${f.hora} · ${fase(f.h)}${f.h<4&&f.h>=0?" · Criaturas alteradas":""}`;
 barra("bv",E.pj.vida,r.vida);barra("bm",E.pj.mana,r.mana);barra("be",E.pj.energia,r.energia);}
// ---------- paneles a pantalla completa (se abren con teclas o con la barra de abajo) ----------
const PANELES=[["personaje","Personaje","KeyC","C"],["habilidades","Habilidades","KeyH","H"],["inventario","Inventario","KeyI","I"],["misiones","Misiones","KeyJ","J"],["bestiario","Bestiario","KeyB","B"],["mapa","Mapa","KeyM","M"],["registro","Registro","KeyR","R"],["relaciones","Relaciones","KeyN","N"]];
let pestana=null,pagBest=0,mapaAbierto=null,selInv=null;
function abrirPanel(p){if(CB)return;if(bloqueo&&!bloqueo.panel)return;if(pestana===p){cerrarPanel();return}
 const nuevo=!pestana;pestana=p;bloqueo={panel:1};teclas={};ruta=[];$("libro").hidden=false;$("libro").dataset.tema=p;if(nuevo){$("libro").classList.remove("abre");void $("libro").offsetWidth;$("libro").classList.add("abre")}
 if(p!=="mapa")mapaAbierto=null;actualizarPanel()}
function cerrarPanel(){pestana=null;bloqueo=null;$("libro").hidden=true;selInv=null}
$("dock").innerHTML=PANELES.map(([k,t,,l])=>`<button data-p="${k}"><canvas width="32" height="32" data-dk="${k}"></canvas><span>${t}</span><kbd>${l}</kbd></button>`).join("");
$("dock").querySelectorAll("canvas").forEach(c=>c.getContext("2d").drawImage(ICONO({personaje:"tela",habilidades:"baculo",inventario:"racion",misiones:"pergamino",bestiario:"libro",registro:"gema",mapa:"mapa",relaciones:"amuleto"}[c.dataset.dk]),0,0));
$("libroTabs").innerHTML=PANELES.map(([k,t,,l])=>`<button data-p="${k}">${t} <kbd>${l}</kbd></button>`).join("")+`<button id="libroX" class="cerrar" aria-label="Cerrar">✕ <kbd>Esc</kbd></button>`;
document.querySelectorAll("[data-p]").forEach(b=>b.addEventListener("click",()=>abrirPanel(b.dataset.p)));
$("libroX").onclick=cerrarPanel;
addEventListener("keydown",e=>{if(!E||CB||e.target.closest("input,textarea"))return;const p=PANELES.find(x=>x[2]===e.code);
 if(p&&(!bloqueo||bloqueo.panel)){abrirPanel(p[0]);e.preventDefault();return}
 if(bloqueo&&bloqueo.panel){if(e.code==="Escape"){if(mapaAbierto){mapaAbierto=null;actualizarPanel()}else cerrarPanel()}
  if(pestana==="bestiario"&&(e.code==="ArrowRight"||e.code==="ArrowLeft")){pagBest+=e.code==="ArrowRight"?1:-1;actualizarPanel()}}},true);
const tip=t=>` data-tip="${esc(t)}"`;
const relAbiertos=new Set();
// Panel de Relaciones: la gente que conoces, agrupada por lugar y desplegable (se abre el lugar donde estás).
function relacionesPanelHTML(){
 const conocidos=Object.entries(E.relaciones||{}).filter(([id,R])=>NPCS[id]&&(R.confianza||(R.recuerdos||[]).length));
 const lugarDe=id=>{for(const[mid,m]of Object.entries(MAPAS))if(m.npcs&&m.npcs.some(n=>n.id===id))return[mid,m.nombre];return["otros","Otros lugares"]};
 const grupos=new Map();for(const[id,R]of conocidos){const[mid,nom]=lugarDe(id);if(!grupos.has(mid))grupos.set(mid,{nom,l:[]});grupos.get(mid).l.push([id,R])}
 const orden=[...grupos.entries()].sort((a,b)=>(b[0]===E.mapa)-(a[0]===E.mapa));
 if(!orden.length)return`<div class="reg-p"><h2>Relaciones</h2><p class="nota">Aún no conoces a nadie. Habla con la gente: lo que les digas y hagas cambia cómo te tratan.</p></div>`;
 const sinElegir=relAbiertos.size===0;
 return`<div class="reg-p"><h2>Relaciones</h2><p class="nota">La gente que conoces, por lugar. Toca un lugar para abrirlo o cerrarlo.</p>${orden.map(([mid,g])=>`<details class="rel-l" data-m="${mid}"${relAbiertos.has(mid)||(sinElegir&&mid===E.mapa)?" open":""}><summary>${esc(g.nom)}<small>${g.l.length} ${g.l.length===1?"persona":"personas"}</small></summary><ul class="rels">${g.l.sort((a,b)=>b[1].confianza-a[1].confianza).map(([id,R])=>`<li><div class="rel"><b>${esc(NPCS[id].nombre)}</b> ${TRATO(R.confianza)}${barraRel(R.confianza)}</div><span class="papel">${esc(NPCS[id].papel||"")}</span>${(R.recuerdos||[]).length?`<small>${esc(R.recuerdos[R.recuerdos.length-1])}</small>`:""}</li>`).join("")}</ul></details>`).join("")}</div>`}
function actualizarPanel(){if(!E||!pestana)return;document.querySelectorAll("#libroTabs [data-p]").forEach(b=>b.setAttribute("aria-selected",b.dataset.p===pestana));
 const pj=E.pj,r=recursos(pj),C=CLASES[pj.clase],el=$("contenido"),hecho=err=>{if(err)aviso(err);guardar();actualizarHUD();actualizarPanel()};
 const ico=(k,cls="ico")=>`<canvas class="${cls}" width="32" height="32" data-i="${k}"></canvas>`;
 if(pestana==="relaciones"){el.innerHTML=relacionesPanelHTML();el.querySelectorAll("details[data-m]").forEach(d=>d.addEventListener("toggle",()=>{d.open?relAbiertos.add(d.dataset.m):relAbiertos.delete(d.dataset.m)}));return}
 if(pestana==="registro"){const l=(E.registro||[]).slice().reverse(),u=E.ultTurno;
  el.innerHTML=`<div class="reg-p"><h2>Registro</h2><p class="nota">Lo último que te ha pasado, lo más reciente arriba.</p>${u&&u.lineas.length?`<h3>Último turno de combate · ${esc(u.f)}</h3><ul>${u.lineas.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}
   <h3>Historia reciente</h3>${l.length?`<ul>${l.map(x=>`<li><small>${esc(x.f)}</small> ${esc(x.t)}</li>`).join("")}</ul>`:`<p class="nota">Aún no ha pasado nada que contar.</p>`}</div>`;return}
 if(pestana==="personaje"){const P=combatientePJ(pj);
  el.innerHTML=`<div class="pj3"><section class="pj-retrato"><canvas id="mini" width="64" height="80"></canvas><h2>${esc(pj.nombre)}</h2><p>${RAZAS[pj.raza].nombre} · ${C.nombre}${pj.subclase?` (${esc(pj.subclase)})`:""} · ${fecha(E.min).anio-pj.nacido} años</p>${pj.subclase?`<p class="nota"${tip("Rasgo de tu subclase")}>${esc((SUBCLASES[pj.clase].find(x=>x[0]===pj.subclase)||[])[2]||"")}</p>`:pj.nivel<20?`<p class="nota">Tu camino (subclase) puede revelarse desde el nivel 10 y seguro en el 20, según cómo juegues.</p>`:""}
   <p class="nivel">Nivel ${pj.nivel}</p><div class="xp"${tip(`Te faltan ${xpSubir(pj.nivel)-pj.xp} XP para el nivel ${pj.nivel+1}.`)}><i style="width:${100*pj.xp/xpSubir(pj.nivel)}%"></i><span>XP ${pj.xp}/${xpSubir(pj.nivel)}</span></div>
   <p class="dinero">${ico("moneda")} ${dinero(pj.cobre)}</p><button id="borrar" class="sec">Borrar personaje</button></section>
  <section><h3>Atributos</h3>${pj.libres?`<p class="alerta">Tienes ${pj.libres} punto${pj.libres>1?"s":""} para repartir. Pasa el ratón por un atributo para ver para qué sirve.</p>`:`<p class="nota">Pasa el ratón por un atributo para ver para qué sirve. Al subir de nivel ganas 2 puntos para repartir.</p>`}
   <table class="atr">${ATR.map(k=>{const f=atrFinal(pj,k),dif=f-pj.atr[k];return`<tr${C.clave.includes(k)?' class="clave"':""}${tip(ATR_DESC[k])}><td>${ATR_NOMBRE[k]}</td><td>${pj.atr[k]}${dif>.05?` <small>(${f.toFixed(1)} con equipo)</small>`:""}</td><td>${pj.libres?`<button class="mas" data-l="${k}" aria-label="Subir ${ATR_NOMBRE[k]}">+</button>`:""}</td></tr>`}).join("")}</table>
   <p class="nota">En dorado, los atributos clave de tu clase: suben 2 por nivel en vez de 1.</p></section>
  <section><h3>Recursos</h3><table class="atr">
   <tr${tip("10 + 3 × Vitalidad + 3 × Nivel. Fuera de combate vuelve sola, poco a poco.")}><td>Vida</td><td>${Math.round(pj.vida)}/${r.vida}</td></tr>
   <tr${tip("Cuánta Vida recuperas por cada hora de juego, sin dormir ni curarte: 1 + Vitalidad ÷ 5, más el 5 % de tu Vida máxima. El Maná y la Energía igual, con Voluntad y Aguante.")}><td>Regeneración de Vida</td><td>${regenVida(pj)} por hora</td></tr>
   <tr${tip("2 × Magia + 3 × Nivel. Lo gastan los hechizos.")}><td>Maná</td><td>${Math.round(pj.mana)}/${r.mana}</td></tr>
   <tr${tip("En combate recuperas Voluntad ÷ 5 de Maná cada turno.")}><td>Maná por turno</td><td>${Math.max(1,Math.floor(pj.atr.vol/5))}</td></tr>
   <tr${tip("2 × Aguante + 3 × Nivel. La gastan las técnicas.")}><td>Energía</td><td>${Math.round(pj.energia)}/${r.energia}</td></tr>
   <tr${tip("En combate recuperas Aguante ÷ 5 de Energía cada turno.")}><td>Energía por turno</td><td>${Math.max(1,Math.floor(pj.atr.agu/5))}</td></tr>
   <tr${tip("5 % + Suerte ÷ 2, máximo 40 %. Un crítico hace ×1,5 de daño.")}><td>Crítico</td><td>${Math.round(Math.min(40,5+P.a.sue/2))} %</td></tr>
   <tr${tip("El tipo de daño de tu ataque básico depende de tu arma.")}><td>Daño del arma</td><td>${esc(P.base)}</td></tr></table>
   <div class="talento"><b>Talento: ${esc(pj.talento)}</b><p>${esc(TALENTO_DESC[pj.talento]||"")}</p></div>
   <div class="talento"><b>Rasgo de raza (${RAZAS[pj.raza].nombre})</b><p>${esc(RAZAS[pj.raza].rasgo)}</p></div></section></div>`;
  $("mini").getContext("2d").drawImage(spritePJ(aspectoPJ(pj),"abajo",0),0,0);
  el.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{ponerLibre(pj,b.dataset.l);hecho()});
  $("borrar").onclick=borrarPersonaje}
 if(pestana==="habilidades")pintarArbol(el,pj,hecho,{esc,iconoHab,objArte,aviso});
 if(pestana==="inventario"){const eq=pj.equipo,pos={cabeza:"a2",cuello:"b3",arma:"b1",cuerpo:"c2",secundaria:"c3",manos:"c1",anillo1:"d1",pies:"d2",anillo2:"d3"};
  el.innerHTML=`<div class="inv3"><section class="muneco"><h3>Equipo</h3><div class="ranuras">${Object.entries(RANURAS).map(([rr,n])=>{const it=eq[rr]||(rr==="secundaria"&&eq.arma&&eq.arma.dosManos?{dos:1}:null);
    return`<button class="ranura${it&&!it.dos?" llena":""}${selInv&&selInv.r===rr?" sel":""}" data-r="${rr}" style="grid-area:${pos[rr]}">${it&&!it.dos?ico(it.tipo):""}<small>${it&&it.dos?"Dos manos":n}</small></button>`}).join("")}<canvas id="mini" width="64" height="80" style="grid-area:b2"></canvas></div>
    <p class="dinero">${ico("moneda")} ${dinero(pj.cobre)}</p></section>
   <section><h3>Bolsa <small class="nota">${pj.inventario.length}/${BOLSA_MAX}</small></h3><div class="bolsa">${Array.from({length:BOLSA_MAX},(_,i)=>{const it=pj.inventario[i];return`<button class="celda${selInv&&selInv.b===i?" sel":""}" data-b="${i}"${it?"":" disabled"}>${it?ico(it.tipo||it.id)+(it.n>1?`<i>${it.n}</i>`:""):""}</button>`}).join("")}</div><p class="peso${cargaDe(pj)>capacidad(pj)?" alerta":" nota"}" id="pesoTot">Peso: <b>${fmtPeso(cargaDe(pj))}</b> / ${fmtPeso(capacidad(pj))} kg <small>(equipo incluido)</small>${cargaDe(pj)>capacidad(pj)?`<br>Vas pasado de peso por ${fmtPeso(cargaDe(pj)-capacidad(pj))} kg.`:""}</p></section>
   <section class="detalle" id="detalle"></section></div>`;
  $("mini").getContext("2d").drawImage(spritePJ(aspectoPJ(pj),"abajo",0),0,0);
  const it=selInv?(selInv.r?eq[selInv.r]:pj.inventario[selInv.b]):null;
  if(!it)$("detalle").innerHTML=`<h3>Detalle</h3><p class="nota">Haz clic en un objeto de tu equipo o de la bolsa para ver qué hace.</p>`;
  else{const usable=OBJ[it.id]&&(OBJ[it.id].vida||OBJ[it.id].mana||OBJ[it.id].ene||OBJ[it.id].eneP);
   const stat=it.atr?`<p><b>${ATR_NOMBRE[it.atr]}</b>: ${pj.atr[it.atr]} → ${conEquipo(pj.atr[it.atr],it).toFixed(1)} <span class="nota">(+${(conEquipo(pj.atr[it.atr],it)-pj.atr[it.atr]).toFixed(1)})</span></p>`:"";
   $("detalle").innerHTML=`<div class="det-cab">${ico(it.tipo||it.id,"ico grande")}<div><h3>${esc(it.nombre)}${it.n>1?" ×"+it.n:""}</h3><p class="nota">${it.ranura?`${RANURAS[it.ranura==="anillo"?"anillo1":it.ranura]}${it.dosManos?" (dos manos)":""} · ${it.rareza} · nivel ${it.nivel}`:it.material?`Material ${it.rareza.toLowerCase()}`:"Consumible"}</p></div></div>
    ${stat}${!selInv.r&&it.ranura?cmpEq(pj,it):""}${it.ranura==="arma"?`<p>Daño: ${esc(TIPO_ARMA[it.tipo]||"Contundente")}</p>`:""}${OBJ[it.id]?`<p>${esc(OBJ[it.id].d)}.</p>`:""}${it.ranura&&it.d?`<p class="nota">${esc(it.d)}.</p>`:""}${it.material?`<p class="nota">Se vende en el almacén y sirve en la forja, la alquimia o la cocina.</p>`:""}
    ${it.nivel>pj.nivel?`<p class="alerta">Necesitas nivel ${it.nivel} para equiparlo.</p>`:""}<p class="nota">Vale ${dinero(valor(it))}. Peso: ${fmtPeso(pesoUni(it))} kg${it.n>1?` c/u · ${fmtPeso(pesoUni(it)*it.n)} kg en total`:""}.</p>
    ${selInv.tirar&&!selInv.r?`<p class="alerta">¿Tirar ${esc(it.nombre)}${it.n>1?" ×"+it.n:""}? Se pierde para siempre.${E.misiones&&MISIONES.some(m=>m.entrega===it.id&&E.misiones.activas[m.id]!==undefined)?" Ojo: un encargo activo lo necesita.":""}</p><div class="botones">${it.n>1?`<button id="tirar1" class="sec">Tirar uno</button>`:""}<button id="tirarT">${it.n>1?"Tirar todos":"Sí, tirar"}</button><button id="tirarNo" class="sec">Cancelar</button></div>`:`<div class="botones">${selInv.r?`<button id="accion" class="sec">Quitar</button>`:it.ranura?`<button id="accion">Equipar</button>`:usable?`<button id="accion">Usar</button>`:""}${selInv.r?"":`<button id="tirar" class="sec">Tirar</button>`}</div>`}`;
   const a=$("accion");if(a)a.onclick=()=>{if(selInv.r){hecho(quitar(pj,selInv.r));selInv=null;actualizarPanel()}else if(it.ranura){const e=equipar(pj,selInv.b);selInv=null;hecho(e)}else{usarFuera(selInv.b);selInv=null;actualizarPanel()}};
    // N08: tirar objetos de la bolsa, con confirmación dentro de la propia ventana
    {const bT=$("tirar");if(bT)bT.onclick=()=>{selInv.tirar=true;actualizarPanel()};
     const bN=$("tirarNo");if(bN)bN.onclick=()=>{delete selInv.tirar;actualizarPanel()};
     const b1=$("tirar1");if(b1)b1.onclick=()=>{it.n--;delete selInv.tirar;hecho("Tiras uno: "+it.nombre+".")};
     const bA=$("tirarT");if(bA)bA.onclick=()=>{const nom=it.nombre,c=it.n||1;pj.inventario.splice(selInv.b,1);selInv=null;hecho("Tiras "+nom+(c>1?" ×"+c:"")+".")}}}
  el.querySelectorAll("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
  el.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{if(!eq[b.dataset.r])return;selInv={r:b.dataset.r};actualizarPanel()});
  el.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{selInv={b:+b.dataset.b};actualizarPanel()})}
 if(pestana==="misiones"){const M=E.misiones||{activas:{},hechas:[]},act=MISIONES.filter(m=>M.activas[m.id]!==undefined);
  el.innerHTML=`<div class="diario"><h2>Diario de encargos</h2>`+(E.guia==="gremio"?`<div class="encargo"><b>Inscríbete en el gremio</b><p>Pip quiere que se inscriban juntos. La Casa del Gremio es la de piedra con techo azul, al noroeste de la plaza. Sigue la flecha.</p></div>`:"")+
   (act.length?act.map(m=>{const n=m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n:M.activas[m.id],pr=premioMision(m);return`<div class="encargo">${m.esp&&ESPECIES[m.esp]?`<canvas class="mon-mis" data-mon="${m.esp}" width="64" height="64" title="${esc(ESPECIES[m.esp].nombre)}"></canvas>`:""}<span class="sello">Aceptado</span><b>${esc(m.titulo)}</b> <small>nivel ${m.nivel}</small><p>${esc(m.desc)}</p><p class="prog">Progreso: ${Math.min(n,m.n)}/${m.n}${n>=m.n?" · ¡Listo! Cobra con Lía en el gremio.":""}</p>${n>=m.n?"":`<p class="nota">Plazo: ${textoPlazo(diasPlazo(m.id))}. Si lo dejas vencer, ${NPCS[m.pide]?esc(primerNombre(m.pide)):"el pueblo"} confiará menos en ti. Abandonarlo pronto cuesta menos.</p>`}<p class="nota">Recompensa: ${pr.xp} XP y ${dinero(pr.cobre)}</p></div>`}).join(""):`<p>No tienes ningún encargo. ${E.gremio?"Toma uno en el tablón del gremio.":"Inscríbete con Lía en el gremio para tomar trabajos."}</p>`)+
   (encargosVivos().length?`<h3>Encargos de la gente</h3>`+encargosVivos().map(x=>{const pr=premioMision(x),n=x.tipo==="cazar"?x.prog:x.tipo==="entregar"?(pj.inventario.find(i=>i.id===x.entrega)||{n:0}).n:0;return`<div class="encargo">${x.esp&&ESPECIES[x.esp]?`<canvas class="mon-mis" data-mon="${x.esp}" width="64" height="64" title="${esc(ESPECIES[x.esp].nombre)}"></canvas>`:""}<span class="sello">Aceptado</span><b>${esc(x.titulo)}</b> <small>de ${esc(NPCS[x.npc].nombre)}</small><p>${esc(x.objetivo)}</p>${x.tipo!=="recado"&&n>=x.n?`<p class="prog">¡Parece que ya está! Vuelve con ${esc(NPCS[x.npc].nombre)}.</p>`:""}<p class="nota">Recompensa: ${pr.xp} XP y ${dinero(pr.cobre)}</p></div>`}).join(""):"")+
   histDiarioHTML()+(M.hechas.length?`<h3>Cumplidos</h3><ul>${Object.entries(M.hechas.reduce((a,id)=>(a[id]=(a[id]||0)+1,a),{})).filter(([id])=>MISIONES.some(m=>m.id===id)).map(([id,n])=>`<li>${esc(MISIONES.find(m=>m.id===id).titulo)}${n>1?` ×${n}`:""}</li>`).join("")}</ul>`:"")+`</div>`}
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
 if(pestana==="mapa"){if(mapaAbierto)return mapaLocal(mapaAbierto);const zs=E.zonas||[ALDEA.centro],aqui=MAPAS[E.mapa].interior?ALDEA.centro:(MAPAS[E.mapa].zona||ALDEA.centro);
  const nivelDe=id=>{const n=[...new Set(spawnsZona(id).filter(sp=>E.bestiario[sp.especie]&&E.bestiario[sp.especie].derrotados).map(sp=>ESPECIES[sp.especie].nivel))];return n.length?`nivel ${Math.min(...n)}${n.length>1?"–"+Math.max(...n):""}`:""};
  el.innerHTML=`<div class="pergamino"><h2>Valle del Serena</h2><svg viewBox="0 0 100 80" class="valle">${CAMINOS.filter(([a,b])=>zs.includes(a)&&zs.includes(b)).map(([a,b,h])=>{const A=ZONAS_VALLE.find(z=>z.id===a),B=ZONAS_VALLE.find(z=>z.id===b);return`<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/>${h?`<text x="${(A.x+B.x)/2+1}" y="${(A.y+B.y)/2-1}" class="h">${h} h</text>`:""}`}).join("")}
   ${ZONAS_VALLE.filter(z=>zs.includes(z.id)).map(z=>`<g class="zona${z.id===aqui?" aqui":""}" data-z="${z.id}"><circle cx="${z.x}" cy="${z.y}" r="3.2"/><text x="${z.x}" y="${z.y+7}">${esc(z.nombre)}</text><text x="${z.x}" y="${z.y+11}" class="h">${nivelDe(z.id)}</text></g>`).join("")}
   <text x="92" y="10" class="rosa">N</text><path d="M92 12 L90 18 L92 16.5 L94 18 Z" class="rosa"/></svg>
   <p>Solo aparecen los lugares donde ya estuviste. Haz clic en uno para desplegar su mapa.</p></div>`;
  el.querySelectorAll("g[data-z]").forEach(g=>g.onclick=()=>{mapaAbierto=mapaDeZona(g.dataset.z,E.mapa,E.visto);actualizarPanel()})}}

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
  ${l.length?l.map(p=>`<div class="fila-partida"><canvas data-sp="${esc(p.id)}" width="64" height="80" style="width:48px;height:60px;background:var(--pan2);border-radius:6px" aria-hidden="true"></canvas><span><b>${esc(p.nombre)}</b> · ${esc(p.clase)} nivel ${p.nivel}</span><button data-jugar="${esc(p.id)}">Continuar</button><button class="sec" data-exportar="${esc(p.id)}">Exportar</button><button class="sec" data-quitar="${esc(p.id)}">Borrar</button></div>`).join(""):`<p class="nota">No hay otras partidas guardadas.</p>`}
  <div class="botones">${E?`<button id="pNuevo">Crear otro personaje</button>`:""}<button id="pImportar" class="sec">Importar partida</button><button id="pVolver" class="sec">Volver</button></div>`,true);
 // Sprite de cada personaje guardado, para reconocerlo de un vistazo
 $("modal").querySelectorAll("[data-sp]").forEach(c=>{try{const g=JSON.parse(localStorage.getItem("vado_p_"+c.dataset.sp)||"null");if(g&&g.pj)c.getContext("2d").drawImage(spritePJ(aspectoPJ(g.pj),"abajo",0),0,0)}catch(e){c.remove()}});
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
// Versión de los datos de la partida (sube cuando cambie el formato) y aldea inicial. Las partidas sin aldea son de Vado de Sauces.
const PARTIDA_V=1,ALDEA_INICIAL=ALDEA_ID; // la aldea sale de datos.js (ficha en aldeas/)
function prepararPartida(g){g.aldea=g.aldea||ALDEA_INICIAL;g.v=g.v||0;if(g.mapa==="llanos"){const n=g.y>=24?1:g.y>=11?2:3;g.mapa="llanos_"+n;g.x=23;g.y=n===1?27:14} /* partidas antiguas: los Llanos ahora son tres partes */ migrarEquipo(g.pj);migrarPJ(g.pj);g.pj.aspecto=normalizar(g.pj.aspecto);g.bestiario=g.bestiario||{};g.relaciones=g.relaciones||{};g.memoria=g.memoria||{resumen:"",ultimos:[]};g.v=PARTIDA_V;return g}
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
 C.sauce=()=>{if(E.pj.talento!=="Suerte del Sauce")return false;const d=fecha(E.min).diaAbs;if(!E.sauce||E.sauce.dia!==d)E.sauce={dia:d,n:0};if(E.sauce.n>=3)return false;E.sauce.n++;return true};
 bestDe(e.esp);CB=C;bloqueo={};
 const nombreN=n>1?`${n} ${S.nombre.toLowerCase().replace(/^(\S+)/,m=>m.endsWith("o")||m.endsWith("e")?m+"s":m.endsWith("a")?m+"s":m+"es")}`:S.nombre.toLowerCase();
 const d=document.createElement("div");d.id="escena";d.innerHTML=`<div class="esc-caja"><canvas width="${W_ESC*2}" height="${H_ESC*2}"></canvas>
  <div class="esc-banda arriba"></div><div class="esc-banda abajo"></div>
  <div class="esc-titulo">${S.jefe?"¡"+esc(S.nombre)+"!":"¡Te salen al paso "+esc(nombreN)+"!"}${C.lobunas?"<small>Criaturas alteradas: están más fuertes</small>":""}</div>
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
function fondoEscena(noche){noche=noche&&!(typeof mapa!=="undefined"&&mapa&&mapa.interior); /* T89: dentro de la Torre no hay cielo nocturno */const c=document.createElement("canvas");c.width=W_ESC;c.height=H_ESC;const x=c.getContext("2d");x.imageSmoothingEnabled=false;
 const fz=typeof mapa!=="undefined"&&mapa&&mapa.fondo&&ARTE["fondo_"+mapa.fondo]; // zonas nuevas: fondo de combate propio (PNG de Alvaro)
 const conPNG=fz||ARTE.fondo_pueblo&&(typeof mapa==="undefined"||!mapa||["llanos","pueblo"].includes(mapa.zona));
 if(conPNG){x.drawImage(fz||ARTE.fondo_pueblo,0,0,W_ESC,H_ESC);if(noche){x.fillStyle="rgba(8,14,50,.45)";x.fillRect(0,0,W_ESC,H_ESC)}}else{
 const g=x.createLinearGradient(0,0,0,130);g.addColorStop(0,noche?"#0b1030":"#6fb2e6");g.addColorStop(1,noche?"#24305a":"#cfe8f0");x.fillStyle=g;x.fillRect(0,0,W_ESC,130);
 x.fillStyle=noche?"#2a3050":"#8aa6b8";for(let i=0;i<W_ESC;i+=2){const h=40+Math.sin(i/70)*18+Math.sin(i/23)*6;x.fillRect(i,110-h+20,2,h)}
 x.fillStyle=noche?"#1e3a2a":"#4f8a3c";for(let i=0;i<W_ESC;i+=2){const h=14+Math.sin(i/31)*6+Math.sin(i/9)*3;x.fillRect(i,124-h,2,h+6)}
 for(let j=0;j<8;j++)for(let i=0;i<20;i++)dib(x,lienzo(SUELO.pasto(i,j,ruido(i,j,5)<.1?1:0)),i*T,124+j*T);
 const pino=objArte({tipo:"pino"}).img,arb=objArte({tipo:"arbol",v:1}).img;[[10,70],[60,90],[560,60],[600,95]].forEach(([px,py],i)=>x.drawImage(i%2?arb:pino,px,py,(i%2?arb:pino).width*.35,(i%2?arb:pino).height*.35));
 }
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
 else if((x.estado||x.resiste)&&O){const[cx,cy]=centro(O);if(x.estado&&C.dom){const c=EST_COLOR[x.estado]||["#2f7f6f"],g=document.createElement("div");g.className="est-grande";g.style.background=c[0];g.style.color=c[1]||"#fff";g.textContent=`${(x.obj&&x.obj.nombre)||""}: ¡${x.estado}!`;C.dom.append(g);setTimeout(()=>g.remove(),1500)}C.fx.push({t:"num",txt:x.estado||"Resiste",x:cx,y:cy-45,col:x.estado?"#d58cff":"#cfd8c8",v:1,vel:.02});aplicarFoto(C,x.snap);await espera(320)}
 else{aplicarFoto(C,x.snap);await espera(x.txt?380:0)}
 // caídos: se desvanecen
 for(const a of C.act)if(a.a===1&&((a.c.fuera)||(x.snap&&(a.c===C.pj?x.snap.p.v<=0:x.snap.e[C.enem.indexOf(a.c)]?.f)))){const ay=a.y;anim(C,450,p=>{a.a=1-p;a.dy=p*12;if(a.c.fuera&&a.c!==C.pj)a.dx=p*200})}}
// La foto de cada evento: las barras bajan en el momento del golpe, no al final.
function aplicarFoto(C,s){if(!s)return;C.foto=s;pintarYo();pintarCartas()}
function barraMini(v,max,cls){return`<div class="mini ${cls}"><i style="width:${Math.max(0,100*v/max)}%"></i><span>${Math.max(0,Math.round(v))}/${max}</span></div>`}
// Color de cada estado: verde/naranja/rojo = daño por turno, amarillo/azul/marrón/violeta/rosa = pierde el turno o control, celeste/gris = debilita; verde azulado = mejora propia; azul = escudo.
const EST_COLOR={Veneno:["#2f7a34"],Quemadura:["#c2561e"],Sangrado:["#a02828"],Aturdido:["#d6b51f","#1a120a"],Sueño:["#3a5fb0"],Enredado:["#7a6a2c"],Miedo:["#6c3a94"],Confusión:["#b03a82"],Ceguera:["#6a6a6a"],Ralentizado:["#2a86a6"],Debilitado:["#5c6e82"],Marcado:["#c23a5a"],Provocado:["#a0602a"]};
const chVivo=c=>Object.keys(c.estados||{}).concat((c.mods||[]).map(m=>m.id)).concat(c.escudo?["Escudo "+c.escudo.v]:[]);
const chipsDe=l=>(l||[]).map(s=>{const c=EST_COLOR[s]||(/^Escudo/.test(s)?["#2f5fa0"]:["#2f7f6f"]);return`<em style="background:${c[0]};color:${c[1]||"#fff"}" title="${esc(EST_EFECTO[s]||"")}">${esc(s)}</em>`}).join("");
function pintarYo(){const C=CB;if(!C)return;const P=C.pj,f=C.foto?C.foto.p:{v:P.vida,m:P.mana,e:P.ene,ch:chVivo(P)};
 $("cbYo").innerHTML=`<b>${esc(P.nombre)}</b> <small>nivel ${P.N}</small><label>Vida</label>${barraMini(f.v,P.vidaMax,"v")}<label>Maná</label>${barraMini(f.m,P.manaMax,"m")}<label>Energía</label>${barraMini(f.e,P.eneMax,"e")}<div class="chips">${chipsDe(f.ch)}</div>`}
function pintarCartas(){const C=CB;if(!C)return;if(C.enem[C.sel]&&(C.enem[C.sel].vida<=0||C.enem[C.sel].fuera))C.sel=C.enem.findIndex(m=>m.vida>0&&!m.fuera);
 $("cbCartas").innerHTML=C.enem.map((m,i)=>{const a=actorDe(C,m);if(!a)return"";const f=C.foto?C.foto.e[i]:null,v=f?f.v:m.vida,fuera=f?f.f:(m.vida<=0||m.fuera),b=bestDe(m.esp);if(fuera)return"";
  return`<button class="carta${i===C.sel?" sel":""}" data-i="${i}" style="left:${100*a.x/W_ESC}%;top:${100*(a.y-(a.img.height-a.vacio)*a.s-30)/H_ESC}%"><b>${esc(m.nombre)}</b>${b.derrotados?`<div class="mini v"><i style="width:${Math.max(0,100*v/m.vidaMax)}%"></i></div>`:""}<div class="chips">${chipsDe(f?f.ch:chVivo(m))}</div></button>`}).join("");
 $("cbCartas").querySelectorAll(".carta").forEach(bt=>bt.onclick=()=>{if(C.ocupado)return;C.sel=+bt.dataset.i;pintarCartas();pintarMenu()})}
function estimado(h,pw,atr,tipo){const C=CB,m=C.enem[C.sel];if(!m||!pw)return"";const b=bestDe(m.esp),et=b.tipos[tipo];
 if(!et)return`<p class="nota">Aún no sabes cómo le afecta ${esc(tipo.toLowerCase())} a ${esc(m.nombre.toLowerCase())}.</p>`;
 const[a,z]=rangoDanio(C.pj,m,pw,atr,tipo),g=h&&h.golpes||1;return`<p class="efi">Contra ${esc(m.nombre.toLowerCase())}: ${et} · ${a*g}–${z*g} de daño</p>`}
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
  filas=l.map(i=>`<button class="fila-h" data-o="${i.id}"><canvas class="ico" width="32" height="32" data-ic="${OBJ[i.id].icono}"></canvas><b>${esc(i.nombre)}</b><small>×${i.n}</small></button>`).join("")||'<p class="nota">No llevas objetos que se puedan usar.</p>'}
 else{const g=C.menu==="tec"?"ene":"mana",ids=habilidadesDe(E.pj).filter(id=>HAB[id].g===g);
  filas=ids.map(id=>{const h=HAB[id],rg=C.rangos[id],c=costoHab(h,P.N),pw=h.p&&h.p+3*(rg-1),falta=(g==="ene"?P.ene:P.mana)<c,sinArma=armaFalta(id,P);
   datos[id]=`<h4>${esc(h.nombre)}${rg>1?" "+["","I","II","III"][rg]:""}</h4><p>${esc(habDesc(h))}.</p><p class="nota">Cuesta ${c} de ${g==="ene"?"Energía":"Maná"}.${falta?" No te alcanza.":""}${sinArma?" "+sinArma+".":""}</p>${pw?estimado(h,pw,atrDe(h),h.t||P.base):""}`;
   return`<button class="fila-h" data-h="${id}"${falta||sinArma?" disabled":""}><canvas class="ico" width="16" height="16" data-hab="${id}"></canvas><b>${esc(h.nombre)}</b><small>${c} ${g==="ene"?"En.":"Maná"}</small></button>`}).join("")||`<p class="nota">No conoces ${g==="ene"?"técnicas":"hechizos"}.</p>`}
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
async function turno(acc){const C=CB;if(acc&&acc.tipo==="hab")contar("hab",acc.id);contar("acc",acc&&acc.tipo||"atacar");C.menu="principal";C.ocupado=1;C.nTurno=(C.nTurno||0)+1;pintarMenu();info("");$("cbLog").innerHTML="";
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
  abrirModal(`<h2>Caes en combate</h2><p>Todo se vuelve negro… Despiertas en la Posada de la Vela. Doña Remedios te cuidó toda la noche.</p><p>Pierdes ${perdido?dinero(perdido):"nada de dinero"}${pj.xpPerdida?` y ${pj.xpPerdida} XP`:" y ninguna experiencia, porque no tenías"}. ${pj.nivelesPerdidos?`Bajas al nivel ${pj.nivel} y te faltan ${xpSubir(pj.nivel)-pj.xp} XP para volver al ${pj.nivel+1}.`:"Conservas tu nivel."} Conservas tus atributos. Te queda un cuarto de tu Vida.</p>${pj.sinEquipo&&pj.sinEquipo.length?`<p>Ya no tienes nivel para llevar puesto: ${pj.sinEquipo.map(esc).join(", ")}. Quedó en tu bolsa.</p>`:""}${pj.nivelesPerdidos?`<p class="nota">Al volver a subir por niveles que ya habías alcanzado no ganas puntos nuevos; solo los ganas al superar tu nivel más alto (${pj.nivelMax}).</p>`:""}<p class="cb-n"></p><div class="botones"><button id="ok">Levantarse</button></div>`);
  $("ok").onclick=()=>{cerrarModal();entrarMapa("posada",6,7,"arriba");actualizarPanel()};guardar();actualizarHUD();return}
 contar("combates");if(esNoche())contar("noche");if(C.fin==="huida"){contar("huidas");registrar(`Huyes de ${ESPECIES[C.ent.esp].nombre.toLowerCase()} en ${mapa.nombre}.`);C.ent.calma=6;pasar(TIEMPO.huida);actualizarPanel();return}
 // victoria
 let xp=0,cobre=0;const items=[],avisos=[];
 caidos.forEach(m=>{xp+=Math.round(3*(ESPECIES[m.esp].nivel+(C.lobunas?1:0))*RANGO[ESPECIES[m.esp].rango][2]); /* T76 (V): las criaturas alteradas (0–4 h) nacen con +1 nivel, así que dan la XP de su nivel real (antes daban la de la especie) */bestDe(m.esp).derrotados++;const b=botin(m);cobre+=b.cobre;items.push(...b.items);
  const act=(E.misiones||{}).activas||{};MISIONES.forEach(mi=>{if(mi.esp===m.esp&&act[mi.id]!==undefined&&act[mi.id]<mi.n){act[mi.id]++;if(act[mi.id]===mi.n)avisos.push(`Misión cumplida: ${mi.titulo}. Vuelve con Lía al gremio a cobrar.`)}});
  encargosVivos().forEach(x=>{if(x.tipo==="cazar"&&x.esp===m.esp&&x.prog<x.n){x.prog++;if(x.prog===x.n)avisos.push(`Encargo cumplido: ${x.titulo}. Vuelve con ${NPCS[x.npc].nombre}.`)}})});
 {const ro=rzPJ(pj).oro;if(ro)cobre=Math.round(cobre*(1+ro))}if(caidos.some(m=>m.jefe||m.elite))contar("jefes");pj.cobre+=cobre;const sinSitio=items.filter(it=>!aBolsa(pj,it));const sube=ganarXP(pj,xp);
 morirMonstruo(C.ent);const jefe=ESPECIES[C.ent.esp].jefe&&caidos.length;if(jefe){(E.vencidos=E.vencidos||[]).push(C.ent.esp);evento(`${pj.nombre} derrotó a ${ESPECIES[C.ent.esp].nombre}.`);narrarCombate(C,"victoria_jefe").then(t=>{const q=$("modal").querySelector(".cb-n");if(q&&t)q.textContent=t})}
 if(sube)evento(`${pj.nombre} subió al nivel ${pj.nivel}.`);pasar(TIEMPO.combate);
 registrar(`Vences a ${caidos.length>1?caidos.length+" × ":""}${ESPECIES[C.ent.esp].nombre.toLowerCase()}: +${xp} XP${cobre?", "+dinero(cobre):""}${items.length?". Botín: "+Object.entries(items.reduce((o,i)=>(o[i.nombre]=(o[i.nombre]||0)+(i.n||1),o),{})).map(([n,k])=>n+(k>1?" ×"+k:"")).join(", "):""}.`);if(sube)registrar(`¡Subes al nivel ${pj.nivel}!`);avisos.forEach(registrar);
 abrirModal(`<h2>¡Victoria!</h2><p class="cb-n"></p><p>Ganas <b>${xp} XP</b>${cobre?` y <b>${dinero(cobre)}</b>`:""}.</p>
  ${items.length?`<p>Botín: ${items.map(i=>esc(i.nombre)+(i.n>1?" ×"+i.n:"")).join(", ")}.</p>`:"<p class=\"nota\">No dejó nada útil.</p>"}
  ${sinSitio.length?`<p class="alerta">La bolsa está llena: dejas ${sinSitio.map(i=>esc(i.nombre)).join(", ")}.</p>`:""}
  ${sube?`<p class="alerta">¡Subes al nivel ${pj.nivel}! Tienes puntos para repartir en la pestaña Personaje.</p>`:""}
  ${avisos.map(a=>`<p class="alerta">${esc(a)}</p>`).join("")}<div class="botones"><button id="ok">Continuar</button></div>`,1);
 $("ok").onclick=()=>{cerrarModal();revisarSubclase()};guardar();actualizarHUD();actualizarPanel()}
// Momentos clave del combate (inicio contra jefe, Vida baja, derrota, victoria contra jefe). T07: aquí irán frases fijas variadas; hoy no dice nada.
// T07: frases fijas de BIB.combate (biblioteca.js). Mezcla las del jefe concreto con las generales y evita repetir la última.
const _ultFrase={};
async function narrarCombate(C,momento){const B=(typeof BIB!=="undefined"&&BIB.combate)||{},esp=C&&C.ent&&C.ent.esp,l=[...(B[momento+":"+esp]||[]),...(B[momento]||[])];if(!l.length)return"";
 let t=l[Math.floor(Math.random()*l.length)];if(l.length>1&&t===_ultFrase[momento])t=l[(l.indexOf(t)+1)%l.length];_ultFrase[momento]=t;
 return t.replace(/\{pj\}/g,E&&E.pj?E.pj.nombre:"").replace(/\{enemigo\}/g,(ESPECIES[esp]||{}).nombre||"el enemigo")}
function bandaNarr(C,t){if(!t||!C.vivo)return;const b=document.createElement("div");b.className="esc-narr";b.textContent=t;C.dom.querySelector(".esc-caja").append(b);setTimeout(()=>b.remove(),9000)}

// ---------- crónica: al despertar o al volver tras una ausencia. T06: un texto armado con los eventos del motor (E.eventos desde E.cronIdx); hoy no muestra nada ----------
function cronica(diasAus){}
// ---------- subclase (T05): sin IA, desde el nivel 10 con la probabilidad de probSubclase y la regla de estilo de arbol.js ----------
async function revisarSubclase(){const pj=E.pj;if(pj.subclase||pj.nivel<10||(E.subIntento||0)>=pj.nivel||bloqueo)return;E.subIntento=pj.nivel;guardar();
 const lista=SUBCLASES[pj.clase]||[];if(!lista.length||Math.random()>=probSubclase(pj.nivel))return;
 const enc=(E.misiones||{hechas:[]}).hechas.length+(E.encargos||[]).filter(x=>x.hecho==="cumplido").length,nom=elegirSubclase(pj.clase,metricasEstilo(E.estilo||{},pj.nivel,enc)),narr="";
 if(!nom||!asignarSubclase(pj,nom))return;const s=lista.find(l=>l[0]===nom),h=HAB[SUBRASGO[nom].hab];evento(`${pj.nombre} descubrió su camino: ${nom}.`);guardar();actualizarPanel();
 abrirModal(`<div class="cronica"><h2>${esc(nom)}</h2><p class="nota">Tu camino como ${esc(CLASES[pj.clase].nombre)}</p><p class="cr-t"></p><p><b>Rasgo:</b> ${esc(s[2])}</p><p><b>Nueva habilidad:</b> ${esc(h.nombre)}: ${esc(habDesc(h))}</p><div class="botones"><button id="ok">Seguir</button></div></div>`,1);
 $("modal").querySelector(".cr-t").textContent=narr||`Algo cambia en tu forma de pelear. Lo notas en el cuerpo antes que en la cabeza: tu camino es el de ${nom}.`;$("ok").onclick=cerrarModal}
// Contadores de estilo (los usará T05 para elegir subclase con reglas fijas).
function estiloPJ(){const t=E.estilo||{};return{habilidades_mas_usadas:Object.entries(t.hab||{}).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([id,n])=>`${HAB[id]?HAB[id].nombre:id} (${n})`),combates:t.combates||0,huidas:t.huidas||0,frases_con_npcs:t.charlas||0,salidas_de_noche:t.noche||0,encargos_cumplidos:(E.misiones||{hechas:[]}).hechas.length+(E.encargos||[]).filter(x=>x.hecho==="cumplido").length}}
function contar(k,sub){const t=E.estilo=E.estilo||{};if(sub){t[k]=t[k]||{};t[k][sub]=(t[k][sub]||0)+1}else t[k]=(t[k]||0)+1}
// ---------- servicios del pueblo ----------
function cobrar(c){if(E.pj.cobre<c){if(charla&&$("chLog")){linea(charla.id,"—Lo siento, no te alcanza el dinero: son "+dinero(c)+".");linea("","No te alcanza el dinero.")}else aviso("No te alcanza el dinero.");return false}E.pj.cobre-=c;return true}
function restaurar(f=1){const r=recursos(E.pj);E.pj.vida=Math.max(E.pj.vida,Math.round(r.vida*f));E.pj.mana=Math.max(E.pj.mana,Math.round(r.mana*f));E.pj.energia=Math.max(E.pj.energia,Math.round(r.energia*f))}
function dormir(){if(!cobrar(8))return;registrar("Duermes ocho horas en la posada.");E.bajoTecho=true;pasar(8*60);restaurar(1);guardar();actualizarHUD();actualizarPanel();
 abrirModal(`<h2>Duermes ocho horas</h2><p>Una cama limpia y el crepitar de la chimenea. Despiertas descansado: Vida, Maná y Energía al máximo. Son las ${fecha(E.min).hora}.</p><div class="botones"><button id="ok">Levantarse</button></div>`,1);$("ok").onclick=()=>{cerrarModal();cronica(0)}}
function comer(){if(!cobrar(3))return;pasar(30);const r=recursos(E.pj);E.pj.energia=Math.min(r.energia,E.pj.energia+Math.round(r.energia*.2));guardar();actualizarHUD();actualizarPanel();aviso("Guiso caliente y pan: +20 % de Energía.");registrar("Comes un guiso caliente en la posada.")}
function usarFuera(i){const it=E.pj.inventario[i],o=OBJ[it.id];if(!o)return;const pj=E.pj,r=recursos(pj);
 if(o.vida)pj.vida=Math.min(r.vida,pj.vida+o.vida);if(o.mana)pj.mana=Math.min(r.mana,pj.mana+o.mana);if(o.ene||o.eneP)pj.energia=Math.min(r.energia,pj.energia+(o.ene||Math.round(r.energia*o.eneP)));
 if(--it.n<=0)pj.inventario.splice(i,1);aviso(`Usas ${o.nombre}.`);registrar(`Usas ${o.nombre}.`);guardar();actualizarHUD();actualizarPanel()}
function cmpEq(pj,it){const e=pj.equipo,r=it.ranura==="anillo"?(!e.anillo1?"anillo1":!e.anillo2?"anillo2":"anillo1"):it.ranura,salen=[r];if(it.dosManos)salen.push("secundaria");if(r==="secundaria"&&e.arma&&e.arma.dosManos)salen.push("arma");
 const eq2={...e};salen.forEach(k=>delete eq2[k]);eq2[r]=it;const p2={...pj,equipo:eq2},quita=salen.map(k=>e[k]).filter(Boolean);
 const filas=ATR.map(k=>[k,atrFinal(pj,k),atrFinal(p2,k)]).filter(([,a,b])=>Math.abs(a-b)>=.05);
 const arma=it.ranura==="arma"&&e.arma&&(TIPO_ARMA[e.arma.tipo]||"Contundente")!==(TIPO_ARMA[it.tipo]||"Contundente")?`<p class="nota">Daño: ${esc(TIPO_ARMA[e.arma.tipo]||"Contundente")} → ${esc(TIPO_ARMA[it.tipo]||"Contundente")}</p>`:"";
 return`<div class="cmp"><h4>Frente a lo que llevas</h4><p class="nota">${quita.length?"Te quitarías: "+quita.map(x=>`${esc(x.nombre)} (${x.rareza}, nivel ${x.nivel})`).join(", "):"Esa ranura está libre."}</p>`+
  (filas.length?`<table>${filas.map(([k,a,b])=>{a=Math.round(a*10)/10;b=Math.round(b*10)/10;const d=b-a;return`<tr><td>${ATR_NOMBRE[k]}</td><td>${a.toFixed(1)} → ${b.toFixed(1)}</td><td style="color:${d>0?"#7de07a":"#ff7a6a"};font-weight:700">${d>0?"+":"−"}${Math.abs(d).toFixed(1)}</td></tr>`}).join("")}</table>`:`<p class="nota">No cambia ninguna estadística.</p>`)+arma+`</div>`}
const resumenPieza=(pj,it)=>it.ranura?`${it.rareza} · nivel ${it.nivel}${it.atr?` · ${ATR_NOMBRE[it.atr]} +${(conEquipo(pj.atr[it.atr],it)-pj.atr[it.atr]).toFixed(1)}`:""}${it.dosManos?" · dos manos":""}`:it.id&&OBJ[it.id]?OBJ[it.id].d:it.material?`Material ${it.rareza.toLowerCase()}`:"";
const fmtPeso=p=>(Math.round(p*10)/10).toString().replace(".",",");
function abrirTienda(id){const T=TIENDAS[id],pj=E.pj,N=NPCS[T.npc];const lista=T.vende(pj),C=caja(E.cajas||(E.cajas={}),id,fecha(E.min).diaAbs);
 const ico=k=>`<canvas class="ico" width="32" height="32" data-i="${k}"></canvas>`;
 abrirModal(`<h2>${esc(T.nombre)}</h2><p class="papel">${esc(N.nombre)} · Llevas <b>${dinero(pj.cobre)}</b> · Bolsa ${pj.inventario.length}/${BOLSA_MAX} · Caja de la tienda <b>${dinero(C.c)}</b></p>
  <div class="tienda"><div><h3>Comprar</h3><div class="lista-t">${lista.map((it,i)=>`<div class="art">${ico(it.tipo||it.id)}<div><b>${esc(it.nombre)}</b><small>${esc(resumenPieza(pj,it))}</small></div><button data-c="${i}"${it.nivel>pj.nivel?' class="sec" title="Aún no tienes el nivel para usarlo"':""}>${dinero(precioCompra(pj,it))}</button></div>`).join("")}</div></div>
  <div><h3>Vender</h3><div class="lista-t">${pj.inventario.length?pj.inventario.map((it,i)=>`<div class="art">${ico(it.tipo||it.id)}<div><b>${esc(it.nombre)}${it.n>1?" ×"+it.n:""}</b><small>${esc(resumenPieza(pj,it))}</small></div>${it.n>1?`<input type="number" class="cant" data-q="${i}" min="1" max="${it.n}" value="1" title="Cuántos vender" style="width:46px">`:""}<button class="sec" data-v="${i}"${precioVentaPJ(pj,it)>C.c?' title="La tienda no tiene dinero para pagarlo" style="opacity:.45"':' title="Mantén pulsado para vender seguido"'}>${dinero(precioVentaPJ(pj,it))}</button>${it.n>1?`<button class="sec" data-vt="${i}" title="Vender todas">Todo</button>`:""}</div>`).join(""):'<p class="nota">La bolsa está vacía.</p>'}</div>${pj.inventario.some(x=>x.material)?'<div class="botones"><button id="vMat" class="sec">Vender todos los materiales</button></div>':""}<p class="nota">Lo que llevas puesto no se vende: quítatelo primero. Mantén pulsado el precio para vender seguido. La tienda solo paga con lo que tiene en caja: lo que le compras la llena y cada día se repone un poco.</p></div></div>
  <div class="botones"><button id="ok" class="sec">Salir</button></div>`,1);
 $("modal").classList.add("ancho");$("modal").querySelectorAll("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
 const hecho=t=>{registrar(t);guardar();actualizarHUD();actualizarPanel();const M=$("modal"),sc=[M.scrollTop,...[...M.querySelectorAll(".lista-t")].map(e=>e.scrollTop)];abrirTienda(id);M.scrollTop=sc[0];M.querySelectorAll(".lista-t").forEach((e,k)=>e.scrollTop=sc[k+1]||0);aviso(t)}; // al comprar o vender se conserva el desplazamiento de la tienda (antes volvía al inicio)
 $("modal").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const it=lista[+b.dataset.c],p=precioCompra(pj,it);if(pj.cobre<p)return aviso("No te alcanza el dinero.");if(!aBolsa(pj,{...it}))return aviso("La bolsa está llena.");pj.cobre-=p;C.c+=p;hecho(`Compras ${it.nombre} por ${dinero(p)}.`)});
 const vende=(it,k)=>{const u=precioVentaPJ(pj,it);k=Math.min(Math.max(1,Math.min(k|0,it.n||1)),Math.floor(C.c/u));if(k<1)return[0,0];const p=u*k;pj.cobre+=p;C.c-=p;if((it.n||1)>k)it.n-=k;else pj.inventario.splice(pj.inventario.indexOf(it),1);return[k,p]};
 const msgV=(it,k,p)=>k?`Vendes ${k>1?k+" × ":""}${it.nombre} por ${dinero(p)}.`:`${N.nombre} no tiene dinero en caja para pagarte eso.`;
 if(!window._ventaParar){window._ventaParar=()=>{clearTimeout(window._ventaT);window._ventaT=null};document.addEventListener("pointerup",window._ventaParar);document.addEventListener("pointercancel",window._ventaParar)}
 $("modal").querySelectorAll("[data-v]").forEach(b=>{const i=+b.dataset.v,it=pj.inventario[i];const cant=()=>{const q=$("modal").querySelector(`[data-q="${i}"]`);return q?Math.max(1,+q.value||1):1};
  b.onpointerdown=e=>{if(e.button)return;e.preventDefault();const k=cant(),[kk,p]=vende(it,k);hecho(msgV(it,kk,p));
   const rep=()=>{if(pj.inventario.indexOf(it)<0){window._ventaParar();return}const[k2,p2]=vende(it,k);if(!k2){window._ventaParar();return}hecho(msgV(it,k2,p2));window._ventaT=setTimeout(rep,110)};window._ventaT=setTimeout(rep,450)};
  b.onclick=e=>{if(e.detail===0){const[k,p]=vende(it,cant());hecho(msgV(it,k,p))}}});
 $("modal").querySelectorAll("[data-vt]").forEach(b=>b.onclick=()=>{const it=pj.inventario[+b.dataset.vt],[k,p]=vende(it,it.n||1);hecho(msgV(it,k,p))});
 if($("vMat"))$("vMat").onclick=()=>{let n=0,t=0;pj.inventario.filter(x=>x.material).forEach(it=>{const[k,p]=vende(it,it.n||1);n+=k;t+=p});hecho(n?`Vendes ${n} materiales por ${dinero(t)}.${pj.inventario.some(x=>x.material)?" La caja no da para más.":""}`:`${N.nombre} no tiene dinero en caja para tus materiales.`)};
 $("ok").onclick=cerrarModal}
function abrirMisiones(){renovarTablon();const M=E.misiones,pj=E.pj,dia=fecha(E.min).diaAbs;
 if(!E.gremio){abrirModal(`<h2>Tablón del gremio</h2><p>Los avisos tienen el sello del gremio: solo los miembros pueden aceptarlos. Habla con Lía en el mostrador para inscribirte.</p><div class="botones"><button id="ok">Entendido</button></div>`,1);$("ok").onclick=cerrarModal;return}
 const listo=m=>m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n>=m.n:M.activas[m.id]>=m.n;
 const quien=m=>{const N=NPCS[m.pide];return N?`${esc(N.nombre)} · ${esc(N.papel)}`:"El pueblo"};
 const cad=p=>{const d=p.hasta-dia;if(d>1e6)return"sin fecha límite";return d<=0?"caduca hoy":d===1?"caduca mañana":`caduca en ${d} días`};
 const fila=m=>{const pr=premioMision(m),act=M.activas[m.id]!==undefined,p=M.tablon.find(x=>x.id===m.id),nuevo=p&&!act&&dia-p.desde<=1;
  return`<div class="mision">${m.esp&&ESPECIES[m.esp]?`<canvas class="mon-mis" data-mon="${m.esp}" width="64" height="64" title="${esc(ESPECIES[m.esp].nombre)}"></canvas>`:""}<b>${esc(m.titulo)}</b> <small>nivel ${m.nivel}</small>${nuevo?' <span class="sello">Nuevo</span>':""}<p>${esc(m.desc)}</p><p class="nota">Lo pide: ${quien(m)}${p&&!act?` · ${cad(p)}`:""}${act?(!listo(m)?` · Plazo: ${textoPlazo(diasPlazo(m.id))}`:""):` · ${urgencia(m)}: ${plazoMision(m)} días para cumplirlo`}</p><p class="nota">Recompensa: ${pr.xp} XP y ${dinero(pr.cobre)}${act?` · Progreso: ${m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n:M.activas[m.id]}/${m.n}`:""}</p>
   ${act?(listo(m)?`<span class="nota">¡Cumplido! Ve a entregárselo a Lía en el mostrador.</span>`:`<button class="sec" data-x="${m.id}">Abandonar</button><span class="nota"> Abandonarlo pronto (con la mitad del plazo por delante) cuesta menos; dejarlo vencer o abandonarlo tarde le resta confianza con ${NPCS[m.pide]?esc(primerNombre(m.pide)):"el pueblo"}.</span>`):Object.keys(M.activas).length?`<button disabled>Pedírselo a Lía</button><span class="nota"> Solo puedes llevar un encargo a la vez.</span>`:`<button data-a="${m.id}">Pedírselo a Lía</button>`}</div>`};
 const activas=MISIONES.filter(m=>M.activas[m.id]!==undefined),
  libres=M.tablon.filter(p=>M.activas[p.id]===undefined).sort((x,y)=>y.desde-x.desde||x.hasta-y.hasta).map(p=>MISIONES.find(m=>m.id===p.id)).filter(Boolean);
 abrirModal(`<h2>Tablón del gremio</h2><p class="nota">Aquí se apuntan las necesidades del pueblo. Elige un aviso y pídeselo a Lía; solo puedes llevar un encargo a la vez y, al cumplirlo, vuelves con ella a cobrar. Los avisos que nadie toma caducan y con los días llegan otros nuevos.</p>${activas.length?`<h3>Aceptadas</h3>${activas.map(fila).join("")}`:""}<h3>Disponibles</h3>${libres.length?libres.map(fila).join(""):'<p class="nota">No queda trabajo en el tablón por ahora. Vuelve en unos días.</p>'}<div class="botones"><button id="ok" class="sec">Cerrar</button></div>`,1);
 $("modal").classList.add("tablon-m");
 const q=s=>$("modal").querySelectorAll(s);
 q("[data-a]").forEach(b=>b.onclick=()=>{cerrarModal();pedirMision(MISIONES.find(x=>x.id===b.dataset.a))});
 q("[data-x]").forEach(b=>b.onclick=()=>{const id=b.dataset.x,p=M.tablon.find(x=>x.id===id);abandonarMision(id);if(p)p.hasta=Math.max(p.hasta,dia+2);guardar();actualizarPanel();abrirMisiones()});
 $("ok").onclick=cerrarModal}
// Botones de cada NPC según su oficio.
function serviciosNPC(id){return({lia:E.gremio?[]:[["Inscribirme en el gremio",()=>{E.gremio=true;registrar("Te inscribes en el gremio de aventureros.");E.guia=null;guardar();actualizarPanel();abrirModal(`<h2>Ya eres del gremio</h2><p><b>Lía:</b> —¡Listo! Tu nombre ya está en el libro. Los trabajos están en el tablón: eliges uno, me lo pides, lo cumples y vuelves aquí a cobrar. Empieza por algo fácil, ¿eh? Las ratas del granero de los Trigal no muerden tan fuerte.</p><div class="botones"><button id="ok">Ver el tablón</button></div>`,1);$("ok").onclick=abrirMisiones}]],
 corvin:[["Comerciar",()=>abrirTienda("almacen")]],brokk:[["Comerciar",()=>abrirTienda("herreria")],["Usar la forja",usarMesa("forja")]],fenna:[["Comprar provisiones",()=>abrirTienda("horno")]],
 ysolde:[...(histMundo("ysolde_remedio")?[["Pedir el remedio de la Llama (gratis)",remedioYsolde]]:[]),["Preparar remedios (alquimia)",usarMesa("alquimia")]],remedios:[["Dormir 8 horas (8 c)",dormir]],tobias:[["Comer un guiso (3 c)",comer],["Usar la cocina",usarMesa("cocina")]]})[id]||[]}
// Mesa de trabajo (forja.js, T09): se le pasan las utilidades del juego.
const usarMesa=m=>()=>abrirMesa(m,{E,abrirModal,cerrarModal,aviso,guardar,pasar,registrar,esc,conf:confDe,actualizar:()=>{actualizarHUD();actualizarPanel()}});

// ---------- arranque ----------
// ---------- zonas de la fase 2: misiones, historias y objetos (sin IA) ----------
window.pjTablon=()=>E&&E.pj?{nivel:E.pj.nivel,vencidos:E.vencidos||[]}:null;
window.vivo=()=>E&&E.pj?{pj:E.pj,f:fecha(E.min)}:null; // T39: los códices miran tu personaje y la hora (botín, Faro en la noche)
const cuantos=id=>(E.pj.inventario.find(i=>i.id===id)||{n:0}).n;
{const he=histEstado;histEstado=function(){const S=he();S.vencido=esp=>(E.vencidos||[]).includes(esp);S.tiene=cuantos;return S}}
{const hf=histEfectos;histEfectos=function(ef,b,out){if(!ef)return;
 if(ef.quitar){const[id,n]=ef.quitar,it=E.pj.inventario.find(i=>i.id===id);if(it&&it.n>=n){it.n-=n;if(it.n<=0)E.pj.inventario.splice(E.pj.inventario.indexOf(it),1);out.lineas.push([`Entregas ${it.nombre}${n>1?" ×"+n:""}.`])}}
 if(ef.xp){const sube=ganarXP(E.pj,ef.xp);out.lineas.push([`Ganas ${ef.xp} XP.`]);if(sube)evento(`${E.pj.nombre} subió al nivel ${E.pj.nivel}.`)}
 hf(ef,b,out)}}
// Usos de los objetos de las zonas: una vez al día (diario) o una sola vez (unico). Clave: mapa:x,y.
const zonaUsos=()=>(E.zona=E.zona||{dia:{},hecho:{}});
const clavObj=o=>E.mapa+":"+o.x+","+o.y;
function contarZona(lineas){lineas.forEach(t=>registrar(t));aviso(lineas.join(" "),1);guardar();actualizarHUD();actualizarPanel()}
function darZona(it){if(aBolsa(E.pj,it))return`Recoges ${it.nombre}${it.n>1?" ×"+it.n:""}.`;return"Tu bolsa está llena."}
function usarZona(o){const Z=zonaUsos(),k=clavObj(o),hoy=fecha(E.min).diaAbs,H=histH(),diario=()=>{if(Z.dia[k]===hoy)return false;Z.dia[k]=hoy;return true},unico=()=>{if(Z.hecho[k])return false;Z.hecho[k]=1;return true};
 switch(o.usar){
  case"redes":if(!diario())return aviso(o.texto+" Hoy ya miraste las redes.",1);pasar(TIEMPO.charla);return contarZona([`${o.texto} Sacas algo de lo que cayó.`,darZona(material("cangrejo","extra",1))]);
  case"setas":if(!diario())return aviso(o.texto+" Ya recogiste las buenas; mañana habrá más.",1);pasar(TIEMPO.charla);return contarZona([darZona(consumible("seta_bosque",2))]);
  case"tronco":if(!unico())return aviso(o.texto+" Ya no queda nada dentro.",1);E.pj.cobre+=18;return contarZona(["Dentro del tronco hueco alguien escondió un hatillo: vendas y unas monedas.",darZona(consumible("vendas",2)),`Recibes ${dinero(18)}.`]);
  case"perla":if(Z.hecho["ribera_3:perla"])return aviso("Juncos espesos junto al agua negra. Ya no brilla nada.",1);Z.hecho["ribera_3:perla"]=1;return contarZona(["Apartas los juncos y sacas del lodo una perla de río.",darZona(material("cangrejo",2,1))]);
  case"cajas_contra":if(!unico())return aviso(o.texto+" Ya las abriste.",1);H.flags.cajas_sello=1;E.pj.cobre+=30;
   return contarZona(["Abres una caja: especias, pólvora y un sello de lacre igual al de la casa Merlán. Te guardas el sello y lo que hay suelto.",`Recibes ${dinero(30)}.`]);
  case"vagoneta_faldas":if(!unico())return aviso(o.texto,1);H.flags.mineros_noche=1;return contarZona(["En la vagoneta hay un pico con la marca de la casa Merlán y un jornal sin cobrar a nombre de «J. Brenn». Alguien trabaja aquí de noche."]);
  case"vagoneta_mina":if(!unico())return aviso(o.texto+" Ya la revisaste.",1);H.flags.jonas_pista=1;
   return contarZona(["Bajo la vagoneta volcada hay un casco de minero y una nota rayada en la madera: «Jonás Brenn. Subo por la galería este. No dejéis que Corvin baje a nadie más.» Quizá siga vivo."]);
  case"cristal":if(!diario())return aviso("El cristal late. Ya le diste bastante hoy.",1);{const r=recursos(E.pj),q=Math.max(1,Math.round(r.vida*.15));E.pj.vida=Math.max(1,E.pj.vida-q);
   return contarZona([`Arrancas una esquirla. El cristal te bebe ${q} de Vida.`,darZona(material("engendro",0,1))])}
  case"veta":return veta(o);default:if(window.usarExtra)return window.usarExtra(o,{E,k,diario,unico,darZona,contarZona,aviso,pasar,TIEMPO})}}
// La piedra sed: tres finales. Solo cuando el Engendro ha caído y Hagen te lo ha pedido.
function veta(o){const H=histH();
 if(H.flags.veta_sellada||H.flags.veta_explotada||H.flags.veta_destruida)return aviso(H.flags.veta_sellada?"Piedra y cera del gremio cubren la Veta. Ya no late.":H.flags.veta_destruida?"Cristal roto y gris. La Veta está muerta.":"Marcas de pico por todas partes: los hombres de Corvin trabajan aquí.",1);
 if(!(E.vencidos||[]).includes("engendro"))return aviso(o.texto+" Algo enorme respira detrás de los cristales.",1);
 if(!H.flags.veta_pendiente)return aviso(o.texto+" Quizá deberías hablar antes con Hagen.",1);
 const agua=cuantos("agua_bendita");
 abrirModal(`<h2>La Veta</h2><p>El corazón de la piedra sed late ante ti. Lo que hagas ahora cambiará el Vado.</p>
 <div class="mision"><b>Sellarla</b><p>Tapiar la galería con piedra y el sello del gremio, como quiere Hagen. La Veta queda dormida, no muerta. El gremio te paga ${dinero(100)}.</p><button data-v="sellar">Sellar la Veta</button></div>
 <div class="mision"><b>Explotarla</b><p>Dejar que la casa Merlán la saque y la venda, como quiere Corvin. Te paga ${dinero(250)}. Hagen y Ysolde no lo olvidarán.</p><button data-v="explotar">Avisar a Corvin</button></div>
 <div class="mision"><b>Destruirla</b><p>Romper el corazón con el Agua de la Llama, como quiere Madre Ysolde. Hacen falta 3 (tienes ${agua}). No te paga nadie.</p><button data-v="destruir"${agua<3?" disabled":""}>Romper la Veta</button></div>
 <div class="botones"><button id="ok" class="sec">Todavía no</button></div>`,1);
 $("ok").onclick=cerrarModal;
 $("modal").querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{const v=b.dataset.v,out={lineas:[]},fin={
   sellar:{rel:[["hagen",4,"Selló la Veta de la Mina Honda"],["ysolde",1,"Selló la Veta"],["corvin",-2,"Selló la Veta que quería explotar"]],oro:100,mundo:"veta_sellada",flag:"veta_sellada",evento:`${E.pj.nombre} selló la Veta de la Mina Honda.`},
   explotar:{rel:[["corvin",4,"Le dejó explotar la Veta"],["brokk",1,"Le dejó piedra sed para la forja"],["hagen",-4,"Dejó que Corvin explotara la Veta"],["ysolde",-2,"Dejó que Corvin explotara la Veta"]],oro:250,mundo:"veta_explotada",flag:"veta_explotada",evento:`${E.pj.nombre} dejó la Veta de la Mina Honda en manos de la casa Merlán.`},
   destruir:{rel:[["ysolde",4,"Rompió el corazón de la Veta con el Agua de la Llama"],["hagen",2,"Destruyó la Veta"],["corvin",-3,"Destruyó la Veta que quería explotar"],["brokk",-1,"Destruyó la piedra sed"]],quitar:["agua_bendita",3],xp:300,mundo:"veta_destruida",flag:"veta_destruida",evento:`${E.pj.nombre} rompió el corazón de la Veta de la Mina Honda.`}}[v];
  if(v==="destruir"&&cuantos("agua_bendita")<3)return;
  histEfectos(fin,{npc:"hagen"},out);pasar(v==="sellar"?6*60:TIEMPO.charla*4);cerrarModal();
  const txt={sellar:"Pasas la tarde cargando piedra con los hombres del gremio. Hagen pone el sello de cera con la mano temblando. La Veta se apaga, dormida.",
   explotar:"Corvin llega con sus mineros antes del anochecer. Te da la mano sin guantes. Los picos empiezan a sonar.",
   destruir:"Viertes el Agua de la Llama sobre el corazón. El cristal grita, se raja y se vuelve gris. Por primera vez, la mina está en silencio."}[v];
  abrirModal(`<h2>La Veta</h2><p>${txt}</p><ul>${out.lineas.map(([t])=>`<li>${esc(t)}</li>`).join("")}</ul><div class="botones"><button id="ok">Continuar</button></div>`,1);$("ok").onclick=cerrarModal;
  out.lineas.forEach(([t])=>registrar(t));guardar();actualizarHUD();actualizarPanel()})}
// ---------- conversaciones sin IA con todos los NPC (DIALOGO) ----------
// Cada NPC: charlar (1 vez al día sube la confianza si va bien), rumores, sobre ti, consejos de zona, halagar y regalar (1 vez al día) y pedir un favor (cada 3 días).
const confDe=id=>(E.relaciones[id]||{}).confianza||0;
const tramoConf=c=>c<=-2?0:c<=1?1:c<=5?2:3;
const charlaHoy=(id,k)=>{const C=E.charlas=E.charlas||{},d=fecha(E.min).diaAbs,r=C[id]=C[id]||{};if(r[k]===d)return false;r[k]=d;return true};
const nivelMat=()=>{const r={};Object.keys(FICHA).forEach(e=>{const F=FICHA[e];(F.mat||[]).concat(F.extra?[F.extra]:[]).forEach(m=>{if(m&&ESPECIES[e]&&r[m[0]]===undefined)r[m[0]]=ESPECIES[e].nivel})});return r};
function rumoresDe(id){const pj=E.pj,l=[],H=histH(),v=E.vencidos||[];
 l.push(tramaDia(fecha(E.min).diaAbs).visible);
 const M=E.misiones||{};(M.tablon||[]).filter(p=>M.activas&&M.activas[p.id]===undefined).slice(0,3).forEach(p=>{const m=MISIONES.find(x=>x.id===p.id);if(m)l.push(`En el tablón del gremio hay un aviso: «${m.titulo}». Paga bien, dicen.`)});
 [["juncia","Dicen que alguien venció a Madre Juncia en el Remanso. El río huele menos a lodo.","Dicen que en el Remanso, al norte del Cañaveral, vive una bruja de juncos. Nadie que haya ido a verla volvió contento."],
  ["corteza","Cuentan que el roble que andaba en el Corazón del bosque ya no anda.","Urga jura que en el Corazón del bosque hay un roble viejo que se mueve y bebe de la tierra."],
  ["engendro","Desde que cayó lo que había en la Veta, la campana del templo ya no vibra sola.","En la Mina Honda algo respira. Los que pasan cerca de la boca dicen que huele a fruta pasada."]].forEach(([e,si,no])=>l.push(v.includes(e)?si:no));
 Object.keys(H.mundo||{}).forEach(k=>{if(MUNDO[k])l.push("¿Te has enterado? "+MUNDO[k])});
 if(pj.nivel>=1)l.push("PISTA_ROCAS");
 if(pj.nivel<8)l.push("Al este del pueblo está la Ribera del Serena. Para empezar está bien: sapos, cangrejos y serpientes.");
 else if(pj.nivel<13)l.push("Al oeste, el Bosque Hondaverde. Arañas, dríades y, de noche, huargos. No vayas sin antídoto.");
 else l.push("Al norte de los Llanos suben las Faldas de los Dientes Grises, camino de la vieja Mina Honda.");
 return l}
function sigRumor(id){const l=rumoresDe(id),C=E.charlas=E.charlas||{},r=C[id]=C[id]||{};r.rum=((r.rum===undefined?fecha(E.min).diaAbs:r.rum)+1)%l.length;if(l[r.rum]==="PISTA_ROCAS"){histH().flags.pista_rocas=1;return"Revisa lo que queda oculto entre las rocas de los Llanos. Dicen que algunos trabajadores escondían ahí lo que no querían perder."}return l[r.rum]}
function decirN(id,t,g){decir({dice:t,gesto:g||"neutral"})}
function charlaMenu(id){const D=DIALOGO[id];if(!D)return opciones(opcionesBase(id));const c=confDe(id);
 const zonas=Object.keys(D.zona||{});
 opciones([
  ["¿Qué tal todo?",()=>{linea("yo","¿Qué tal todo?");pasar(TIEMPO.charla);const t=tramoConf(c);decirN(id,D.tal[t],["serio","neutral","sonrie","sonrie"][t]);
   if(t>=1&&charlaHoy(id,"charla")){const d=cambiarRel(id,1,"Charló un rato sin prisa");if(d)linea("",`${primerNombre(id)} te aprecia más.`)}
   guardar();pintarRel(id);charlaMenu(id)}],
  ["¿Qué se cuenta por ahí?",()=>{linea("yo","¿Qué se cuenta por ahí?");pasar(TIEMPO.charla);decirN(id,c<=-2?"No tengo nada que contarte.":sigRumor(id),c<=-2?"serio":"pensativo");guardar();charlaMenu(id)}],
  ["Háblame de ti",()=>{linea("yo","Háblame de ti.");pasar(TIEMPO.charla);
   if(c<=-2)decirN(id,"No te conozco tanto.","serio");else if(D.sec&&c>=D.sec[0]){decirN(id,D.sec[1],"triste");const R=E.relaciones[id];if(R&&!(R.recuerdos||[]).includes("Le confió un secreto")){R.recuerdos=[...(R.recuerdos||[]),"Le confió un secreto"].slice(-8)}}
   else decirN(id,D.ti+(D.sec?" …Algún día, quizá, te cuente más.":""),"neutral");guardar();charlaMenu(id)}],
  ...(((typeof BIB!=="undefined"&&BIB.charlas)||{})[id]?[["Hablar de un tema…",()=>temasMenu(id)]]:[]),
  ...(zonas.length?[["Pedir consejo sobre los alrededores",()=>{opciones([...zonas.map(z=>[{ribera:"La Ribera",bosque:"El Bosque",faldas:"Las Faldas",mina:"La Mina Honda"}[z],()=>{linea("yo",`¿Qué sabes de ${{ribera:"la Ribera",bosque:"el Bosque Hondaverde",faldas:"las Faldas",mina:"la Mina Honda"}[z]}?`);pasar(TIEMPO.charla);decirN(id,c<=-2?"Pregúntale a otro.":D.zona[z],"pensativo");charlaMenu(id)}]),["◀ Volver",()=>charlaMenu(id)]])}]]:[]),
  ["Decirle algo amable",()=>{linea("yo","Me alegra verte. Se nota que aquí haces falta.");pasar(TIEMPO.charla);
   if(!charlaHoy(id,"halago")){decirN(id,"Ya me lo dijiste hoy. No lo gastes.","sonrie");return charlaMenu(id)}
   const h=D.halago,[t,g]=HALAGO[h];decirN(id,t,g);if(h){const d=cambiarRel(id,h,h>0?"Le dijo algo amable":"Le soltó un halago que no le gustó");if(d)linea("",`${primerNombre(id)} te aprecia ${d>0?"más":"menos"}.`)}guardar();pintarRel(id);charlaMenu(id)}],
  ["Ofrecerle un regalo",()=>regaloMenu(id)],
  ["¿Necesitas ayuda con algo?",()=>pedirFavor(id)],
  ["◀ Volver",()=>opciones(opcionesBase(id))]])}
// T02: temas repetibles por NPC (BIB.charlas en biblioteca.js). La respuesta depende de la confianza y, si hay palabra clave, de lo que el NPC recuerda de ti.
function temasMenu(id){const l=((typeof BIB!=="undefined"&&BIB.charlas)||{})[id]||[],c=confDe(id),ver=l.filter(t=>!t.retirado&&c>=(t.min===undefined?-1:t.min)),ocultos=l.filter(t=>!t.retirado).length-ver.length;
 opciones([...ver.map(t=>[t.tema,()=>hablarTema(id,t)]),["¿Recuerdas lo que he hecho?",()=>recordarNPC(id)],["◀ Volver",()=>charlaMenu(id)]]);
 if(ocultos>0)linea("",`Hay temas de los que ${primerNombre(id)} aún no te habla.`)}
function hablarTema(id,t){linea("yo",t.pregunta||`Cuéntame sobre ${t.tema.toLowerCase()}.`);pasar(TIEMPO.charla);
 const c=confDe(id),tr=tramoConf(c),R=E.relaciones[id]||{},rec=R.recuerdos||[];
 let txt=Array.isArray(t.t)?t.t[tr]:t.t;const m=(t.mem||[]).find(([k])=>rec.some(r=>r.includes(k)));if(m)txt=m[1]+txt;
 decirN(id,txt,t.g?t.g[tr]:["serio","neutral","sonrie","sonrie"][tr]);
 const C=E.charlas=E.charlas||{},r=C[id]=C[id]||{},T=r.temas=r.temas||{};
 if(!T[t.id]){T[t.id]=1;if(tr>=2){const d=cambiarRel(id,1,"Le escuchó hablar de "+t.tema.toLowerCase());if(d)linea("",`${primerNombre(id)} te aprecia más.`)}}
 guardar();pintarRel(id);temasMenu(id)}
function recordarNPC(id){linea("yo","¿Recuerdas lo que he hecho por aquí?");pasar(TIEMPO.charla);
 const R=E.relaciones[id]||{},rec=(R.recuerdos||[]).slice(-3),tr=tramoConf(confDe(id));
 if(!rec.length)decirN(id,"Poco, todavía. Dame motivos para recordarte.","neutral");
 else{decirN(id,["Lo recuerdo todo, aunque preferiría olvidarlo.","Algo recuerdo.","Claro que me acuerdo. Cosas que se agradecen.","Cómo olvidarlo. Contigo no hace falta apuntar nada."][tr],["serio","neutral","sonrie","sonrie"][tr]);linea("",`${primerNombre(id)} recuerda: ${rec.join(" · ")}.`)}
 temasMenu(id)}
function regaloMenu(id){const pj=E.pj,l=pj.inventario.map((it,i)=>[it,i]).filter(([it])=>it.id&&(it.material||OBJ[it.id])).slice(0,10);
 if(!l.length){decirN(id,"No llevas nada que regalar. No pasa nada.","neutral");return charlaMenu(id)}
 opciones([...l.map(([it])=>[`${it.nombre}${it.n>1?" (×"+it.n+")":""}`,()=>darRegalo(id,it)]),["◀ Volver",()=>charlaMenu(id)]])}
function darRegalo(id,it){const D=DIALOGO[id],pj=E.pj;
 if(!charlaHoy(id,"regalo")){decirN(id,"Hoy ya me diste algo. Guárdalo para otro día.","sonrie");return charlaMenu(id)}
 linea("yo",`Toma: ${it.nombre}. Es para ti.`);if(--it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1);pasar(TIEMPO.charla);
 const tipo=it.tipo,valor=it.valor||(OBJ[it.id]||{}).precio||1;let d,t,g;
 if((D.odia||[]).includes(tipo)){d=-1;t="—¿Y esto? No, gracias. Bueno… lo guardo, para no hacerte un feo.";g="enfadado"}
 else if((D.gusta||[]).includes(tipo)){d=valor>=15?3:2;t="—¡Esto sí! ¿Cómo sabías que me gustaba? Gracias, de verdad.";g="rie"}
 else{d=valor>=10?1:0;t=d?"—Qué detalle. Gracias.":"—Eh… gracias. Lo pondré en algún sitio.";g=d?"sonrie":"neutral"}
 decirN(id,t,g);if(d){const c=cambiarRel(id,d,d>0?`Le regaló ${it.nombre}`:`Le regaló ${it.nombre}, que no le gustó`);if(c)linea("",`${primerNombre(id)} te aprecia ${c>0?"más":"menos"}.`)}
 registrar(`Regalas ${it.nombre} a ${NPCS[id].nombre}.`);guardar();actualizarPanel();pintarRel(id);charlaMenu(id)}
function pedirFavor(id){const D=DIALOGO[id],pj=E.pj,c=confDe(id);linea("yo","¿Necesitas ayuda con algo?");pasar(TIEMPO.charla);
 if(c<=-2){decirN(id,"De ti, no.","serio");return charlaMenu(id)}
 if(encargosVivos().some(x=>x.npc===id)){decirN(id,"Primero termina lo que ya te pedí.","neutral");return charlaMenu(id)}
 const C=E.charlas=E.charlas||{},r=C[id]=C[id]||{},hoy=fecha(E.min).diaAbs;if(r.favor!==undefined&&hoy-r.favor<3){decirN(id,"Por ahora no, gracias. Vuelve en unos días.","sonrie");return charlaMenu(id)}
 const nm=nivelMat(),niv=f=>f[0]==="cazar"?(ESPECIES[f[1]]||{}).nivel:nm[f[1]];
 const l=(D.pide||[]).filter(f=>{const n=niv(f);return n&&n<=pj.nivel+1});if(!l.length){decirN(id,"Nada que puedas hacer aún. Cuando tengas más oficio, quizá.","neutral");return charlaMenu(id)}
 const f=l.reduce((a,b)=>Math.abs(niv(b)-pj.nivel)<Math.abs(niv(a)-pj.nivel)?b:a),out={lineas:[]};
 const err=crearEncargo({meta:f[0],especie:f[0]==="cazar"?f[1]:undefined,material:f[0]==="entregar"?f[1]:undefined,cantidad:f[2],K:f[3],titulo:f[4],objetivo:f[5]},id,out);
 if(err){decirN(id,err.startsWith("ya lleva")?"Ya cargas con muchos encargos. Termina alguno y vuelve.":"Ahora mismo no puedo pedirte eso.","neutral");return charlaMenu(id)}
 r.favor=hoy;decirN(id,"Pues mira, sí. "+f[5],"asiente");notas(out);guardar();actualizarPanel();charlaMenu(id)}
{const ob=opcionesBase;opcionesBase=function(id){const l=ob(id);return DIALOGO[id]?[...l,["💬 Conversar",()=>charlaMenu(id)]]:l}}
window._dbg={usarZona,abrirTienda,revisarSubclase,abrirPanel,cerrarModal,charlaMenu,histEstado,revisarHistorias,abrirHist,histProximos,HISTORIAS,get H(){return histH()},abrirMisiones,hablarCon,get charla(){return charla},get CB(){return CB},get jugador(){return jugador},get mapa(){return mapa},get ents(){return ents},bfs,interactuar,pasar,entrarMapa,get E(){return E}}; // solo para pruebas
window.empezarPartida=function(pj){migrarPJ(pj);pj.inventario.push(consumible("pocion_menor",2));
 E={pj,aldea:ALDEA_INICIAL,v:PARTIDA_V,min:0,mapa:ALDEA.centro,bestiario:{},relaciones:{},bajoTecho:false,memoria:{resumen:pj.ritoPorque||"",ultimos:[]}};
 $("crear").hidden=true;$("juego").hidden=false;ajustarTamano();entrarMapa(ALDEA.centro,...MAPAS[ALDEA.centro].inicio,"abajo");actualizarPanel();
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
 if(!g)return false;E=prepararPartida(g);$("crear").hidden=true;$("juego").hidden=false;ajustarTamano();entrarMapa(E.mapa,E.x,E.y);actualizarPanel();if(E.viaje)llegar();
 const aus=Date.now()-(E.t||Date.now());if(aus>3*3600e3)setTimeout(()=>cronica(Math.floor(aus/864e5)),1500);return true}
requestAnimationFrame(bucle);
if(!cargar())window.iniciarCreador();
nubeRevisar();
// ---------- pantalla de título: nueva partida, continuar, cargar, instrucciones y controles ----------
// Va por encima de todo y pausa el juego (TITULO). Si ya hay una partida cargada detrás, "Continuar" solo la descubre.
function mostrarTitulo(){
 let saltar=false;try{saltar=sessionStorage.getItem("vado_sin_titulo")==="1";sessionStorage.removeItem("vado_sin_titulo")}catch(e){}
 if(saltar)return;
 TITULO=true;document.body.classList.add("titulo");
 const st=document.createElement("style");st.textContent=`#titulo{position:fixed;inset:0;z-index:25;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 30%,#1f3a2a,#0b0f0d 70%);color:#f4ecd0;text-align:center;padding:16px;overflow:auto}
.tt-caja{width:min(420px,100%)}#titulo h1{font:700 clamp(34px,8vw,56px) "Pixelify Sans",sans-serif;margin:0 0 6px;color:#f6e39a;text-shadow:0 3px 0 rgba(0,0,0,.4)}
.tt-sub{color:#b9c9b4;margin:0 0 24px;font:16px "Alegreya Sans",sans-serif}.tt-bot{display:grid;gap:10px}
.tt-bot button{width:100%;font-size:18px;display:flex;flex-direction:column;align-items:center;gap:2px}.tt-bot button small{font:14px "Alegreya Sans",sans-serif;opacity:.85;font-weight:400}
.tt-bot button:disabled{background:#3a423c!important;border-color:#2a302c!important;color:#8a948c!important;filter:grayscale(1);opacity:.55;cursor:default;transform:none!important;box-shadow:none!important}.tt-bot button:disabled{background:#3a423c!important;border-color:#2a302c!important;color:#8a948c!important;filter:grayscale(1);opacity:.55;cursor:default;transform:none!important;box-shadow:none!important}.tt-pie{margin-top:18px;color:#8fa38b;font-size:13px}.tt-err{color:#ffb090;font-size:14px}body.titulo #capa{z-index:30}`;
 document.head.append(st);
 const d=document.createElement("div");d.id="titulo";document.body.append(d);
 const cerrar=()=>{TITULO=false;document.body.classList.remove("titulo");d.remove();st.remove();teclas={}};
 // mientras el título está abierto, las teclas del juego no hacen nada (salvo escribir en un campo o cerrar una ventana)
 addEventListener("keydown",e=>{if(TITULO&&$("capa").hidden&&!e.target.closest("input,textarea"))e.stopImmediatePropagation()},true);
 const saltarTitulo=()=>{try{sessionStorage.setItem("vado_sin_titulo","1")}catch(e){}};
 const ultima=()=>E?{nombre:E.pj.nombre,clase:(CLASES[E.pj.clase]||{}).nombre||"",nivel:E.pj.nivel}:(listaPartidas()[0]||null);
 const volver='<div class="botones"><button id="ttVolver" class="sec">Volver</button></div>';
 const instrucciones=`<h2>Instrucciones</h2>
  <h3>Qué haces</h3><p>Creas a un joven del Valle que cumple 16 años. En el rito del sauce se revela tu clase y tu talento. Después, Pip te lleva al <b>Gremio de Aventureros</b>: inscríbete con Lía y toma encargos en el tablón. Los avisos van cambiando con los días.</p>
  <h3>Combate</h3><p>Si un monstruo te alcanza, la pelea es por turnos: Atacar, Técnicas (gastan Energía), Hechizos (gastan Maná), Objetos, Defender o Huir. Haz clic en un enemigo para apuntarle. Pasa el ratón por una acción para ver qué hace y cuánto daño estimas. Los estados (veneno, aturdido, enredado…) tienen color y explican su efecto.</p>
  <h3>Subir de nivel</h3><p>Con experiencia subes de nivel. Cada nivel te da <b>5 puntos de atributo</b> para repartir a tu gusto (pestaña Personaje) y <b>2 puntos de habilidad</b> (pestaña Habilidades). Los atributos clave de tu clase suben solos.</p>
  <h3>Si caes</h3><p>Despiertas en la posada con un cuarto de tu Vida. Pierdes el 10 % del dinero y la mitad de la experiencia que pide tu nivel. Si no tienes tanta, lo que falta se descuenta del nivel anterior y bajas de nivel. No pierdes atributos, pero al volver a subir por niveles que ya habías alcanzado no ganas puntos nuevos: solo al superar tu nivel más alto. Si un objeto exige un nivel que ya no tienes, se desequipa.</p>
  <h3>El tiempo</h3><p>El reloj del juego avanza con lo que haces. A las 22 h suena la Campana del Refugio. A medianoche llega el <b>Tirón</b>: si no estás bajo techo pierdes la mitad de tu Maná y tu Energía. De 0 a 4 h las criaturas están alteradas (<b>Criaturas alteradas</b>): son más fuertes y te ven desde más lejos. Duerme en la Posada de la Vela para recuperarte del todo. La Vida, el Maná y la Energía también vuelven poco a poco con las horas.</p>
  <h3>Hablar con la gente</h3><p>Los vecinos responden con frases fijas, te cuentan sus historias y te dan encargos. Recuerdan lo que haces, y eso cambia cómo te tratan.</p>
  <h3>Partidas</h3><p>El juego se guarda solo en este navegador. En «Cargar o importar partida» puedes tener varios personajes, exportarlos a un archivo y llevarlos a otro equipo.</p>${volver}`;
 const controles=`<h2>Controles</h2>
  <h3>Teclado y ratón</h3><ul><li><b>Moverte:</b> flechas o W A S D. Con <b>Shift</b> corres.</li><li><b>Hablar, entrar o mirar:</b> E o Espacio, o toca a la persona o la puerta con el ratón.</li><li><b>Caminar a un sitio:</b> clic en el suelo.</li><li><b>Zoom:</b> teclas + y −, o los botones del mapa.</li><li><b>Paneles:</b> C Personaje, H Habilidades, I Inventario, J Misiones, B Bestiario, M Mapa, R Registro, N Relaciones. Esc cierra el panel.</li><li><b>Menú del juego:</b> Esc (con nada abierto).</li></ul>
  <h3>En combate</h3><ul><li><b>Acciones:</b> teclas 1 a 6, o clic en el botón.</li><li><b>Cambiar de objetivo:</b> Tab, o clic en el enemigo.</li><li><b>Volver atrás:</b> Esc.</li></ul>
  <h3>En el móvil o la tableta</h3><ul><li>Usa la cruceta y el botón de acción, o elige «solo tocar» en el menú ⚙ y toca el suelo para caminar.</li><li>El botón 🏃 activa correr.</li><li>En combate, el primer toque en una acción muestra qué hace y el segundo la usa.</li></ul>${volver}`;
 // El Editor de mapas solo se ofrece a quien puede editar el prototipo (los lectores y comentadores solo juegan).
 const esEditor=(async()=>{try{const u=window.claude&&await window.claude.use("user");return!!(u&&await u.canEdit())}catch(e){return false}})();
 const pintar=()=>{const u=ultima();
  d.innerHTML=`<div class="tt-caja"><h1>Vado de Sauces</h1><p class="tt-sub">Un RPG de aventuras en el Valle del Serena</p><div class="tt-bot">
   <button id="ttCont"${u?"":" disabled"}>Continuar${u?`<small>${!E&&listaPartidas().length>1?"Elegir entre "+listaPartidas().length+" personajes":esc(u.nombre)+" · "+esc(u.clase)+" nivel "+u.nivel}</small>`:""}</button>
   <button id="ttNueva" class="sec">Nueva partida</button><button id="ttCarga" class="sec">Cargar o importar partida</button>
   <button id="ttInst" class="sec">Instrucciones</button><button id="ttCtrl" class="sec">Controles</button><button id="ttEditor" class="sec" hidden>Editor de mapas</button></div>
   <p class="tt-err" id="ttErr" role="status"></p><p class="tt-pie">Tu partida se guarda sola.</p></div>`;
  const modal=(html)=>{abrirModal(html,true);$("ttVolver").onclick=cerrarModal};
  esEditor.then(ok=>{const b=$("ttEditor");if(ok&&b){b.hidden=false;b.onclick=()=>{location.href="editor-mapas.html"}}}); // solo quien puede editar el prototipo
  $("ttInst").onclick=()=>modal(instrucciones);$("ttCtrl").onclick=()=>modal(controles);$("ttCarga").onclick=()=>abrirPartidas();
  $("ttCont").onclick=()=>{if(E)return cerrar();
   if(listaPartidas().length>1)return abrirPartidas(); // varios personajes: se elige cuál continuar
   const l=listaPartidas()[0],g=l&&localStorage.getItem("vado_p_"+l.id);if(!g)return abrirPartidas();
   try{localStorage.setItem(CLAVE,g);localStorage.removeItem("vado_p_"+l.id);localStorage.setItem(LISTA_K,JSON.stringify(listaPartidas().filter(p=>p.id!==l.id)))}catch(e){$("ttErr").textContent="No se pudo abrir la partida guardada.";return}
   saltarTitulo();location.reload()};
  $("ttNueva").onclick=()=>{if(!E)return cerrar(); // sin partida activa, el creador de personajes ya está detrás
   if(!archivar()){$("ttErr").textContent="No hay espacio en el navegador para guardar tu partida actual. Borra alguna guardada.";return}
   saltarTitulo();location.reload()}};
 pintar();$("ttCont").focus()}
mostrarTitulo();
}

});


