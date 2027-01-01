// ---------- movimiento del mapa: humo de las casas, vapor, chispas y plantas que mece el viento ----------
// No cambia los PNG: recorta en memoria el humo ya pintado y lo mueve. Las medidas son píxeles del dibujo (arte al doble).
// HUMO: por dibujo de casa, [x0,y0,x1,y1, bocaX] = zona con humo pintado (su borde de abajo, y1, es la boca);
// [x,y] = chimenea o tubo sin humo que recortar: le salen bocanadas sueltas. Una casa nueva sin entrada se queda quieta.
(()=>{
const HUMO={
 almacen_hornalba:[[278,0,336,38,290]],almacen_pena_del_sauce:[[103,7]],almacen_prado_hondo:[[278,0,320,27,285]],
 gremio:[[347,24]],gremio_albanieve:[[324,10]],gremio_hornalba:[[101,0,143,33,108],[324,0,365,26,331],[8,160],[399,158]],
 gremio_pena_del_sauce:[[85,0,134,36,93]],gremio_prado_hondo:[[337,0,392,46,346]],
 herreria:[[210,0,251,25,218]],herreria_albanieve:[[90,0,139,35,99]],herreria_hornalba:[[76,0,165,34,89],[66,112],[355,112]],
 herreria_mesa_quebrada:[[204,0,249,34,211]],herreria_oasis_salobre:[[223,8]],herreria_pena_del_sauce:[[203,0,248,31,209]],
 herreria_prado_hondo:[[218,0,263,26,225]],horno:[[53,0,108,36,61]],paja_yeso:[[82,5]],
 posada:[[363,0,420,31,372]],posada_albanieve:[[425,30,446,51,435]],
 posada_hornalba:[[95,40,131,74,100],[136,20,178,54,140],[309,0,360,35,315]],
 posada_mesa_quebrada:[[326,0,374,31,331]],posada_oasis_salobre:[[335,0,379,28,341]],
 posada_pena_del_sauce:[[322,0,379,34,331]],posada_prado_hondo:[[326,0,383,40,336]],
 taberna:[[109,11]],taberna_pena_del_sauce:[[69,0,116,28,78]],taberna_prado_hondo:[[83,0,122,25,90]],
 templo_hornalba:[[0,105,25,143,11],[361,112,384,143,371]],
 vecinos2_pena_del_sauce:[[80,8]],vecinos_hornalba:[[69,0,122,34,75]],vecinos_pena_del_sauce:[[234,10]],vecinos_prado_hondo:[[238,10]]};
const VAPOR={columna_vapor:[[0,0,64,58,27]]};
// viento: [vaivén de la copa en px, parte de arriba que se mueve]
const VIENTO={arbol:[2,.6],pino:[2,.7],roble:[2,.6],palmera:[2,.65],sauce:[3,.7],arbusto:[1,.6],juncos:[2,.75]};
const FUEGO={fogata:[32,30],antorcha:[14,12]};

const dib=(c,img,x,y)=>pintaFino(c,img,x,y,img.width/2,img.height/2); // imagen al doble en coordenadas del mundo
const lienzoDe=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
// separa el humo pintado: devuelve la casa sin él y cada columna en su propio lienzo
function separar(img,zonas){
 const base=lienzoDe(img.width,img.height),x=base.getContext("2d");x.drawImage(img,0,0);
 return{base,humos:zonas.map(z=>{
  if(z.length<3)return{x:z[0],y:z[1]};
  const[x0,y0,x1,y1,boca]=z,p=lienzoDe(x1-x0,y1-y0);p.getContext("2d").drawImage(img,-x0,-y0);x.clearRect(x0,y0,x1-x0,y1-y0);
  return{x:boca,y:y1,img:p,dx:x0,dy:y0}})}}
function preparar(o,a){
 let zonas=null;
 if(o.tipo==="casa"){const e=o.estilo||{};zonas=a.png?HUMO[a.png]:e.chimenea!=null?[[e.chimenea*64+30,2]]:null}
 else zonas=VAPOR[o.tipo];
 return zonas?separar(a.img,zonas):{}}

// bocanadas redondas que suben desde una boca (coordenadas del mundo)
function bocanadas(ctx,x,y,t,n,alto,g=1){
 for(let i=0;i<n;i++){const p=(t*.32+i/n)%1,r=Math.round((3+p*3)*g),
   cx=Math.round(x+p*p*9+Math.sin(p*6+i*2)*1.5),cy=Math.round(y-2-p*alto);
  ctx.globalAlpha=.9*Math.min(1,p*6)*(1-p*p);
  ctx.fillStyle="#b9a8a0";ctx.fillRect(cx-r,cy-r+1,r*2,r*2-2);ctx.fillRect(cx-r+1,cy-r,r*2-2,r*2);
  ctx.fillStyle="#efe4da";ctx.fillRect(cx-r+1,cy-r+1,r*2-2,r*2-3)}
 ctx.globalAlpha=1}

// Corta de arriba abajo en tiras de `paso` px corridas `d(f)`; las seguidas con el mismo corrimiento van en un solo dibujo (se ve igual y son 5 en vez de 50).
function tiras(alto,paso,d,pinta){for(let f=0,de=0,v=d(0);f<alto;){f+=paso;const s=f<alto?d(f):NaN;if(s!==v){const h=Math.min(f,alto);pinta(de,h-de,v);de=h;v=s}}}

// la columna pintada ondea (más cuanto más alto) y de su punta se desprenden jirones que suben y se deshacen
function columna(ctx,h,px,py,t){
 const W=h.img.width,H=h.img.height,x=px+h.dx/2,y=py+h.dy/2;
 tiras(H,2,f=>Math.round(Math.sin(t*2.2+f*.16)*2.5*(1-f/H)),(f,n,d)=>ctx.drawImage(h.img,0,f,W,n,x+d/2,y+f/2,W/2,n/2));
 const tw=W>>1,th=H>>1; // la punta: el cuarto de arriba a la derecha
 for(let i=0;i<2;i++){const p=(t*.35+i/2)%1,k=.9-p*.4;
  ctx.globalAlpha=.8*Math.min(1,p*5)*(1-p);
  ctx.drawImage(h.img,W-tw,0,tw,th,x+(W-tw)/2+p*10+Math.sin(p*5+i)*2,y-p*14,tw*k/2,th*k/2)}
 ctx.globalAlpha=1}

function viento(ctx,img,px,py,o,t,[amp,parte]){
 const W=img.width,H=img.height,lim=Math.round(H*parte),PASO=4,g=cabeFino(ctx,img,W/2)?img.hd:img,k=g.width/W,liso=ctx.imageSmoothingEnabled, // con el dibujo fino, las mismas tiras con más píxeles
  fase=o.x*.7+o.y*.45,racha=.75+.25*Math.sin(t*.37+o.x*.11);
 if(k>1)ctx.imageSmoothingEnabled=true;
 tiras(lim,PASO,f=>Math.round(Math.sin(t*1.5+fase+f*.025)*amp*racha*(1-f/lim)),(f,h,d)=>ctx.drawImage(g,0,f*k,W*k,h*k,px+d/2,py+f/2,W/2,h/2));
 ctx.drawImage(g,0,lim*k,W*k,(H-lim)*k,px,py+lim/2,W/2,(H-lim)/2);ctx.imageSmoothingEnabled=liso}

function chispas(ctx,x,y,t,s){
 ctx.save();ctx.globalCompositeOperation="lighter";
 const r=11+Math.sin(t*11+s)*1.5+Math.sin(t*7.3+s)*1,g=ctx.createRadialGradient(x,y,1,x,y,r);
 g.addColorStop(0,"rgba(255,170,60,.35)");g.addColorStop(1,"rgba(255,170,60,0)");ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
 for(let i=0;i<4;i++){const p=(t*1.1+i/4+s*.13)%1;ctx.globalAlpha=1-p;ctx.fillStyle=i%2?"#ffd25a":"#f07a2a";
  ctx.fillRect(Math.round(x+Math.sin(p*7+i*1.9)*4),Math.round(y-p*16),1,p<.5?2:1)}
 ctx.globalAlpha=1}

// ---------- animales del mapa: pasean cerca de su sitio, pacen y te miran cuando te acercas ----------
// El dibujo mira a la derecha. Se mueven de casilla en casilla, así que lo que bloquean va con ellos; al cambiar de mapa vuelven a su sitio.
const ANIMAL={yegua:1,yegua_torda:1,yegua_blanca:1},ATADOS={carrizo_2:1},PASO=.9;
const marca=(m,o,v)=>o.an.huella.forEach(([dx,dy])=>{if(m.solido[o.y+dy])m.solido[o.y+dy][o.x+dx]=v});
const ponEn=(m,o,x,y)=>{marca(m,o,0);o.x=x;o.y=y;o.solido=o.an.huella.map(([dx,dy])=>[x+dx,y+dy]);marca(m,o,1)};
let mapaAn=null,mapa,jugador,ents,solidosDe;
function cabeEn(o,x,y){ // con un paso libre alrededor, para no cerrar nunca un camino ni tapar una salida o una puerta
 if(Math.max(Math.abs(x-o.an.casa[0]),Math.abs(y-o.an.casa[1]))>2)return false;
 const mia=(a,b)=>o.an.huella.some(([dx,dy])=>o.x+dx===a&&o.y+dy===b);
 return o.an.huella.every(([dx,dy])=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=x+dx+i,b=y+dy+j;
  if(a<1||b<1||a>=mapa.w-1||b>=mapa.h-1||mapa.solido[b][a]&&!mia(a,b))return false;
  if((mapa.salidas||[]).some(s=>a>=s.x&&a<s.x+s.w&&b>=s.y&&b<s.y+s.h)||(mapa.puertas||[]).some(p=>p.x===a&&p.y===b)||ents.some(e=>e.x===a&&e.y===b)||jugador.x===a&&jugador.y===b)return false}return true})}
window.animales=(dt,ctxJ)=>{({mapa,jugador,ents,solidosDe}=ctxJ); // juego.js los guarda dentro de su bloque: los pasa él

 if(mapaAn!==mapa){if(mapaAn)for(const o of mapaAn.objs)if(o.an){ponEn(mapaAn,o,...o.an.casa);delete o.an}mapaAn=mapa}
 for(const{o}of mapa.dibujables){if(!ANIMAL[o.tipo])continue;
  const A=o.an||(o.an={casa:[o.x,o.y],huella:solidosDe(o).map(([x,y])=>[x-o.x,y-o.y]),izq:(o.x+o.y)%2,que:"quieta",t:1+Math.random()*3,k:0});
  A.k+=dt;A.t-=dt;
  if(A.mov){A.mov.k+=dt/PASO;if(A.mov.k>=1)A.mov=null;continue}
  if(Math.max(Math.abs(jugador.x-o.x),Math.abs(jugador.y-o.y))<=2){A.que="mira";A.t=1.5;if(jugador.x!==o.x)A.izq=jugador.x<o.x?1:0;continue} // levanta la cabeza y no se va: se puede hablar con ella
  if(A.t>0)continue;
  const r=Math.random();
  if(r<.4){A.que="pace";A.t=3+Math.random()*4;A.k=0}
  else if(r<.75&&!ATADOS[ctxJ.id]){const l=[[1,0],[-1,0],[1,0],[-1,0],[0,1],[0,-1]].filter(([i,j])=>cabeEn(o,o.x+i,o.y+j));
   if(!l.length){A.que="quieta";A.t=1;continue}
   const[i,j]=l[Math.random()*l.length|0];if(i)A.izq=i<0?1:0;A.mov={x:o.x,y:o.y,k:0};ponEn(mapa,o,o.x+i,o.y+j);A.que="anda";A.t=PASO}
  else{A.que="quieta";A.t=1.5+Math.random()*3;if(r>.9)A.izq^=1}}};
// al cargar partida: la casilla de un animal no cuenta como pared (pudo haberse apartado antes de guardar)
window.animalEn=(m,x,y,solidosDe)=>m.objs.some(o=>ANIMAL[o.tipo]&&solidosDe(o).some(([a,b])=>a===x&&b===y));
// Pacer: la parte de delante baja poco a poco (cuello y cabeza); el resto respira.
function animal(ctx,o,a,px,py){
 const A=o.an,img=a.img,W=img.width,H=img.height,w=W/2,h=H/2,corte=Math.round(H*.62),piv=Math.round(W*.6);
 if(A.mov){px-=(o.x-A.mov.x)*(1-A.mov.k)*T;py-=(o.y-A.mov.y)*(1-A.mov.k)*T;py-=Math.abs(Math.sin(A.mov.k*Math.PI*3))}
 const resp=!A.mov&&Math.sin(A.k*2+o.x)>.6?.5:0,baja=A.que==="pace"?Math.max(0,Math.min(1,A.k/.8,A.t/.6))*(H*.36+(Math.sin(A.k*7)>.5?2:0)):0;
 ctx.save();ctx.translate(Math.round(px+w/2),Math.round(py));if(A.izq)ctx.scale(-1,1);ctx.translate(-w/2,0);
 ctx.drawImage(img,0,corte,W,H-corte,0,corte/2,w,(H-corte)/2); // patas
 ctx.drawImage(img,0,0,piv,corte,0,resp,w*piv/W,corte/2);
 for(let x=piv;x<W;x+=2){const p=(x-piv)/(W-piv),n=Math.min(2,W-x);ctx.drawImage(img,x,0,n,corte,x/2,resp+baja*p*Math.sqrt(p)/2,n/2,corte/2)}
 ctx.restore()}

// dibuja un objeto del mapa en (px,py), coordenadas de pantalla del mundo, con su movimiento
window.ambiente=(ctx,o,a,px,py,t)=>{
 const w=a.img.width/2,h=a.img.height/2,c=ctx.canvas,e=ctx.getTransform().a;
 if(px>c.width/e+40||px+w<-40||py>c.height/e+40||py+h<-40)return; // fuera de la pantalla
 if(o.an)return animal(ctx,o,a,px,py);
 const m=a.amb||(a.amb=preparar(o,a));
 const mec=VIENTO[o.tipo];
 if(mec)viento(ctx,a.img,px,py,o,t,mec);
 else dib(ctx,m.base||a.img,px,py+(o.tipo==="nenufares"?Math.round(Math.sin(t*1.6+o.x*1.3+o.y))/2:0)); // los nenúfares suben y bajan
 if(m.humos)m.humos.forEach((q,i)=>{const s=t+o.x*.53+i*.9;
  if(q.img)columna(ctx,q,px,py,s);else bocanadas(ctx,px+q.x/2,py+q.y/2,s,q.y>60?3:4,q.y>60?16:28,q.y>60?.6:1)});
 const f=FUEGO[o.tipo];if(f)chispas(ctx,px+f[0]/2,py+f[1]/2,t,o.x+o.y)}
})();
