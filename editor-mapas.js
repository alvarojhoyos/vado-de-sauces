// Editor de mapas de Vado de Sauces (versión 2). Página aparte: no forma parte del juego.
// Usa los mismos archivos del juego (arte.js, mapas.js, zonas.js…) y el mismo dibujo del suelo y los objetos.
// Lo que haces queda como una lista de cambios y se puede exportar de dos formas:
//  - Mapa completo de una zona (mapa_<id>.js): reemplaza esa zona entera en el juego, tal como la dejaste.
//  - Parche (mapas_editados.js): solo los cambios, aplicados encima de los mapas originales.
(function(){
const T=32,$=id=>document.getElementById(id);

// ---------- el parche: esta función va tal cual dentro del archivo exportado ----------
function aplicarParche(M,P){const L={npc:"npcs",puerta:"puertas",salida:"salidas",spawn:"spawns"},cp=o=>JSON.parse(JSON.stringify(o));
 const pu=o=>({x:o.x+(o.estilo&&o.estilo.puerta!=null?o.estilo.puerta:Math.floor(o.w/2)),y:o.y});
 for(const p of P){const m=M[p.m];if(!m)continue;
  if(p.t==="suelo"){for(const[x,y]of p.c)if(m.suelo[y]&&x>=0&&x<m.w)m.suelo[y][x]=p.k}
  else if(p.t==="poner")m.objs.push({...p.o});
  else if(p.t==="casa"){m.objs.push({tipo:"casa",x:p.x,y:p.y,w:p.w,h:p.h,estilo:{...p.estilo}});if(p.destino)m.puertas.push({x:p.x+(p.estilo.puerta!=null?p.estilo.puerta:Math.floor(p.w/2)),y:p.y,destino:p.destino,nombre:p.nombre||""})}
  else if(p.t==="e_poner")(m[L[p.k]]=m[L[p.k]]||[]).push(cp(p.e));
  else if(p.t==="e_quitar"){const a=m[L[p.k]];if(a)a.splice(p.i,1)}
  else if(p.t==="e_editar"){const e=(m[L[p.k]]||[])[p.i];if(e)Object.assign(e,cp(p.c))}
  else if(p.t==="inicio")m.inicio=[p.x,p.y];
  else if(p.t==="tam"){const s=[];for(let y=0;y<p.h;y++){const r=[],sy=Math.min(y,m.h-1);for(let x=0;x<p.w;x++)r.push(m.suelo[sy][Math.min(x,m.w-1)]);s.push(r)}m.suelo=s;m.w=p.w;m.h=p.h}
  else{const i=m.objs.findIndex(o=>o.tipo===p.tipo&&o.x===p.x&&o.y===p.y);if(i<0)continue;const o=m.objs[i],d=o.tipo==="casa"?pu(o):null,j=d?(m.puertas||[]).findIndex(q=>q.x===d.x&&q.y===d.y):-1;
   if(p.t==="quitar"){m.objs.splice(i,1);if(j>=0)m.puertas.splice(j,1)}
   else if(p.t==="mover"){const dx=p.nx-o.x,dy=p.ny-o.y;o.x=p.nx;o.y=p.ny;if(o.solido)o.solido=o.solido.map(([a,b])=>[a+dx,b+dy]);if(j>=0){m.puertas[j].x+=dx;m.puertas[j].y+=dy}}}}}

// ---------- estado ----------
const clon=o=>JSON.parse(JSON.stringify(o));
const JUEGO={},ORIGINAL={};Object.keys(MAPAS).forEach(id=>{JUEGO[id]=clon(MAPAS[id]);ORIGINAL[id]=clon(MAPAS[id])});
const COMPLETOS=new Set(); // mapas cuya base viene de un mapa completo importado
const CLAVE="vado_editor_v2";
let ops=[],mid="pueblo",m=null,bg=null,zoom=1.5,herr="mover",suelo="pasto",obj="farol",sel=null,arrastre=null,ghost=null,mouse=null,pintando=null,rectIni=null,dirty=1;
let ver={rejilla:1,pisable:0,puertas:1,npcs:1};
const CACHE={};
const KIND={npc:"npcs",puerta:"puertas",salida:"salidas",spawn:"spawns"};

// ---------- dibujo (misma lógica que prepararMapa y objArte de juego.js) ----------
const lienzo=px=>px.esc===2?lienzoDe(px.g):doble(lienzoDe(px.g));
function objArte(o){
 const k=o.tipo+(o.v||0)+(o.w||"")+(o.h||"")+JSON.stringify(o.estilo||"");
 if(CACHE[k])return CACHE[k];
 let a;
 if(o.tipo==="casa")a=casa(o.w,o.h,o.estilo);else if(o.tipo==="arbol")a=arbol(o.v||0);else if(o.tipo==="pino")a=pino();else if(o.tipo==="sauce")a=sauce();
 else if(o.tipo==="flores_obj")a=PROP.flores();else if(o.tipo==="tablon_int")a=PROP.tablon();else if(o.tipo==="mostrador")a=PROP.mostrador(o.w||3);
 else if(o.tipo==="alfombra"){const w=o.w||1,h=o.h||1,c=document.createElement("canvas");c.width=w*T*2;c.height=h*T*2;const x=c.getContext("2d");for(let j=0;j<h;j++)for(let i=0;i<w;i++)x.drawImage(lienzo(SUELO.alfombra(i,j,0)),i*T*2,j*T*2);return CACHE[k]={img:c,ox:0,oy:0}}
 else a=PROP[o.tipo]();
 return CACHE[k]={img:lienzo(a.px),ox:a.ox,oy:a.oy,plano:a.plano,luz:a.luz,fuego:a.fuego}}
function solidosDe(o){
 if(o.tipo==="sauce")return huellaSauce(o);
 if(o.solido)return o.solido;{const h=huellaObj(o,objArte);if(h)return h}
 if(o.tipo==="casa"){const s=[];for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++)s.push([o.x+i,o.y-j]);return s}
 if(o.tipo==="mostrador"){const s=[];for(let i=0;i<(o.w||3);i++)s.push([o.x+i,o.y]);return s}
 if(["chimenea","forja","horno_pan","estante","altar","banco_igl","mesa","carro","ruina"].includes(o.tipo)){const w={chimenea:2,forja:2,horno_pan:2,estante:2,altar:2,banco_igl:2,mesa:1,carro:2,ruina:1}[o.tipo];return Array.from({length:w},(_,i)=>[o.x+i,o.y])}
 if(["flores_obj","ventana_int","tablon_int","alfombra"].includes(o.tipo))return[];
 return[[o.x,o.y]]}
const PRIO={agua:0,arena:1,puente:5,tierra:2,adoquin:4,pasto:3,colina:3,trigo:3,arado:3,madera:1,piedra_int:1,alfombra:1};
function celda(x,i,j){const k=m.suelo[j][i];let t=cuadroRelieve(m,i,j);if(t)return x.drawImage(lienzo(t),i*T*2,j*T*2); // desniveles (relieve.js)
 const su=cuadroSuave(m,i,j,0);if(su)t=su;else if(k==="flores")t=SUELO.pasto(i,j,1);else if(k==="pared")t=paredInt(i,j,m.pared);
 else if(k==="felpudo"){t=SUELO[m.suelo[7][6]==="alfombra"?"madera":(m.suelo[7][6]||"madera")](i,j);t.r(8,12,48,40,"#7a3a2a");t.r(12,16,40,32,"#a8562f");t.r(12,16,40,2,"#c06a3a")}
 else t=(SUELO[k]||SUELO.pasto)(i,j,0);
 const base=k==="flores"?"pasto":k;
 [["n",0,-1],["s",0,1],["o",-1,0],["e",1,0]].forEach(([l,dx,dy])=>{const v=(m.suelo[j+dy]||[])[i+dx];const vb=v==="flores"?"pasto":v;
  if(su&&SUAVE.has(vb))return;
  if(vb&&vb!==base&&base!=="pared"&&vb!=="pared"&&vb!=="felpudo"&&base!=="felpudo"){
   if((PRIO[vb]??0)>(PRIO[base]??0)&&!(base==="puente"||vb==="puente"))franja(t,l,SUELO[vb]?SUELO[vb](i,j,0):"#4c8838",i,j)}});
 sombraRelieve(t,m,i,j);x.drawImage(lienzo(t),i*T*2,j*T*2)}
function hornear(){bg=document.createElement("canvas");bg.width=m.w*T*2;bg.height=m.h*T*2;const x=bg.getContext("2d");prepararSuave(m);
 for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++)celda(x,i,j);if(m.formas)pintaFormas(m,x)}
function repintar(cs){if(m.formas)return hornear();prepararSuave(m);const x=bg.getContext("2d"),vistos=new Set();
 cs.forEach(([i,j])=>[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const u=i+a,v=j+b,k=u+","+v;if(u<0||v<0||u>=m.w||v>=m.h||vistos.has(k))return;vistos.add(k);celda(x,u,v)}))}
function preparar(){
 m.objs.filter(o=>o.tipo==="alfombra").forEach(o=>{for(let j=0;j<(o.h||1);j++)for(let i=0;i<(o.w||1);i++)if(m.suelo[o.y+j])m.suelo[o.y+j][o.x+i]="alfombra"});
 hornear();calcSolido();dirty=1}
function calcSolido(){
 m.solido=Array.from({length:m.h},()=>Array(m.w).fill(0));
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(SUELO_SOLIDO.has(m.suelo[y][x]))m.solido[y][x]=1;
 m.objs.forEach(o=>{let s=[];try{s=solidosDe(o)}catch(e){}s.forEach(([x,y])=>{if(m.solido[y])m.solido[y][x]=1})});
 (m.puertas||[]).forEach(p=>{if(m.solido[p.y])m.solido[p.y][p.x]=1})}

// ---------- cargar un mapa aplicando los cambios ----------
function estadoMapa(id){const c=clon(ORIGINAL[id]),M={[id]:c};aplicarParche(M,ops.filter(p=>p.m===id));return c}
function cargar(id){mid=id;sel=null;MAPAS[id]=estadoMapa(id);m=MAPAS[id];preparar();ajustar();panel()}
function ajustar(){const c=$("lienzo");c.width=Math.round(m.w*T*zoom);c.height=Math.round(m.h*T*zoom);dirty=1}
function nuevoOp(p,quedar){ops.push(p);guardarLocal();const s=quedar&&sel?{...sel}:null;cargar(mid);return s}

const ord=o=>o.tipo==="alfombra"?-1e9:(o.orden??o.y);
// ---------- dibujo del lienzo ----------
function dibujar(){requestAnimationFrame(dibujar);if(!dirty||!m)return;dirty=0;
 const c=$("lienzo"),x=c.getContext("2d"),z=zoom;x.imageSmoothingEnabled=false;x.clearRect(0,0,c.width,c.height);
 x.drawImage(bg,0,0,m.w*T*z,m.h*T*z);
 const lista=m.objs.map((o,n)=>({o,n,a:objArte(o)})).sort((p,q)=>ord(p.o)-ord(q.o)||p.n-q.n);
 lista.forEach(({o,a})=>{const ox=o.x*T+a.ox,oy=o.y*T+a.oy;
  if(arrastre&&arrastre.s.k==="obj"&&arrastre.s.o===o)x.globalAlpha=.35;
  x.drawImage(a.img,ox*z,oy*z,a.img.width/2*z,a.img.height/2*z);x.globalAlpha=1});
 if(ver.pisable){x.fillStyle="rgba(220,50,50,.38)";for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++)if(m.solido[j][i])x.fillRect(i*T*z,j*T*z,T*z,T*z)}
 if(ver.rejilla){x.strokeStyle="rgba(255,255,255,.16)";x.lineWidth=1;x.beginPath();for(let i=0;i<=m.w;i++){x.moveTo(Math.round(i*T*z)+.5,0);x.lineTo(Math.round(i*T*z)+.5,m.h*T*z)}for(let j=0;j<=m.h;j++){x.moveTo(0,Math.round(j*T*z)+.5);x.lineTo(m.w*T*z,Math.round(j*T*z)+.5)}x.stroke()}
 x.font=Math.max(10,9*z)+"px sans-serif";x.textBaseline="top";
 if(ver.puertas){(m.puertas||[]).forEach(p=>{x.fillStyle="rgba(240,200,60,.55)";x.fillRect(p.x*T*z,p.y*T*z,T*z,T*z);x.strokeStyle="#f0c83c";x.strokeRect(p.x*T*z+.5,p.y*T*z+.5,T*z-1,T*z-1);rotulo(x,"→ "+(p.destino||""),p.x*T*z,p.y*T*z+T*z+2)});
  (m.salidas||[]).forEach(s=>{x.fillStyle="rgba(70,140,255,.35)";x.fillRect(s.x*T*z,s.y*T*z,(s.w||1)*T*z,(s.h||1)*T*z);x.strokeStyle="#5a9bff";x.strokeRect(s.x*T*z+.5,s.y*T*z+.5,(s.w||1)*T*z-1,(s.h||1)*T*z-1);rotulo(x,"→ "+(s.destino||s.afuera||"cerrada"),s.x*T*z,s.y*T*z+2)})}
 if(ver.npcs){(m.npcs||[]).forEach(n=>{x.fillStyle="rgba(90,210,110,.8)";x.beginPath();x.arc((n.x+.5)*T*z,(n.y+.5)*T*z,T*z*.3,0,7);x.fill();rotulo(x,n.id,n.x*T*z,(n.y+1)*T*z)});
  (m.spawns||[]).forEach(s=>{const[a,b,c2,d]=s.area;x.setLineDash([6,4]);x.strokeStyle="rgba(255,120,200,.8)";x.strokeRect(a*T*z+.5,b*T*z+.5,(c2-a+1)*T*z-1,(d-b+1)*T*z-1);x.setLineDash([]);rotulo(x,s.especie+" ×"+s.n,a*T*z+3,b*T*z+3)});
  if(m.inicio){x.strokeStyle="#fff";x.lineWidth=2;x.strokeRect(m.inicio[0]*T*z+2,m.inicio[1]*T*z+2,T*z-4,T*z-4);x.lineWidth=1;rotulo(x,"inicio",m.inicio[0]*T*z,m.inicio[1]*T*z)}}
 const r=rectSel();if(r){x.strokeStyle="#fff";x.setLineDash([5,3]);x.lineWidth=2;x.strokeRect(r[0]*z,r[1]*z,r[2]*z,r[3]*z);x.setLineDash([]);x.lineWidth=1}
 if(mouse){const[i,j]=mouse;
  if((herr==="poner"||herr==="casa")&&ghost){const a=ghost.a;x.globalAlpha=.65;x.drawImage(a.img,(i*T+a.ox)*z,(j*T+a.oy)*z,a.img.width/2*z,a.img.height/2*z);x.globalAlpha=1;x.strokeStyle="#fff";x.strokeRect(i*T*z+.5,j*T*z+.5,T*z-1,T*z-1)}
  else if(herr==="pincel"){const n=+$("grosor").value,rr=Math.floor(n/2);x.strokeStyle="#fff";x.lineWidth=2;x.strokeRect((i-rr)*T*z+1,(j-rr)*T*z+1,n*T*z-2,n*T*z-2);x.lineWidth=1}
  else if(herr==="rect"&&rectIni){const[a,b,c2,d]=rectDe(rectIni,[i,j]);x.fillStyle="rgba(255,255,255,.25)";x.fillRect(a*T*z,b*T*z,(c2-a+1)*T*z,(d-b+1)*T*z);x.strokeStyle="#fff";x.strokeRect(a*T*z+.5,b*T*z+.5,(c2-a+1)*T*z-1,(d-b+1)*T*z-1)}
  else if(["rect","cuentagotas","borrar","anadir"].includes(herr)){x.strokeStyle="#fff";x.strokeRect(i*T*z+.5,j*T*z+.5,T*z-1,T*z-1)}
  if(arrastre&&arrastre.moviendo&&arrastre.s.k==="obj"){const o=arrastre.s.o,a=objArte(o),ni=i-arrastre.dx,nj=j-arrastre.dy;x.globalAlpha=.8;x.drawImage(a.img,(ni*T+a.ox)*z,(nj*T+a.oy)*z,a.img.width/2*z,a.img.height/2*z);x.globalAlpha=1}
  else if(arrastre&&arrastre.moviendo){x.strokeStyle="#fff";x.lineWidth=2;x.strokeRect((i-arrastre.dx)*T*z+1,(j-arrastre.dy)*T*z+1,T*z-2,T*z-2);x.lineWidth=1}}
}
function rotulo(x,t,px,py){const w=x.measureText(t).width+6,h=parseInt(x.font)+4;x.fillStyle="rgba(10,10,8,.72)";x.fillRect(px,py,w,h);x.fillStyle="#fff";x.fillText(t,px+3,py+2)}
const rectDe=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
// Rectángulo (en px del mundo) de lo elegido.
function elDe(s){return s&&s.k==="e"?(m[KIND[s.t]]||[])[s.i]:null}
function rectSel(){if(!sel)return null;
 if(sel.k==="obj"){const o=sel.o;if(!m.objs.includes(o))return null;const a=objArte(o);return[o.x*T+a.ox,o.y*T+a.oy,a.img.width/2,a.img.height/2]}
 const e=elDe(sel);if(!e)return null;
 if(sel.t==="spawn"){const[a,b,c,d]=e.area;return[a*T,b*T,(c-a+1)*T,(d-b+1)*T]}
 return[e.x*T,e.y*T,(e.w||1)*T,(e.h||1)*T]}

// ---------- ratón ----------
function casilla(e){const r=$("lienzo").getBoundingClientRect(),k=$("lienzo").width/r.width;const px=(e.clientX-r.left)*k/zoom,py=(e.clientY-r.top)*k/zoom;return{i:Math.floor(px/T),j:Math.floor(py/T),px,py}}
function objetoEn(px,py){const lista=m.objs.map((o,n)=>({o,a:objArte(o),n})).sort((p,q)=>ord(q.o)-ord(p.o)||q.n-p.n);
 for(const{o,a}of lista){const lx=(px-(o.x*T+a.ox))*2,ly=(py-(o.y*T+a.oy))*2;if(lx<0||ly<0||lx>=a.img.width||ly>=a.img.height)continue;
  try{if(a.img.getContext("2d").getImageData(lx|0,ly|0,1,1).data[3]>10)return o}catch(e){return o}}
 return null}
function elementoEn(i,j){
 if(ver.npcs){const k=(m.npcs||[]).findIndex(n=>n.x===i&&n.y===j);if(k>=0)return{k:"e",t:"npc",i:k}}
 if(ver.puertas){const p=(m.puertas||[]).findIndex(n=>n.x===i&&n.y===j);if(p>=0)return{k:"e",t:"puerta",i:p};
  const s=(m.salidas||[]).findIndex(n=>i>=n.x&&i<n.x+(n.w||1)&&j>=n.y&&j<n.y+(n.h||1));if(s>=0)return{k:"e",t:"salida",i:s}}
 return null}
const elegirEn=(i,j,px,py)=>elementoEn(i,j)||(()=>{const o=objetoEn(px,py);return o?{k:"obj",o}:null})();
const dentro=(i,j)=>i>=0&&j>=0&&i<m.w&&j<m.h;
function pintarCeldas(cs){const nuevo=cs.filter(([i,j])=>dentro(i,j)&&m.suelo[j][i]!==suelo);if(!nuevo.length)return;
 nuevo.forEach(([i,j])=>m.suelo[j][i]=suelo);repintar(nuevo);calcSolido();dirty=1}
function celdasPincel(i,j){const n=+$("grosor").value,r=Math.floor(n/2),cs=[];for(let a=0;a<n;a++)for(let b=0;b<n;b++)cs.push([i-r+a,j-r+b]);return cs}
function aviso(t){const e=$("aviso");e.textContent=t;e.hidden=!t;clearTimeout(aviso.t);if(t)aviso.t=setTimeout(()=>e.hidden=true,3500)}
function quitarSel(s){if(!s)return;if(s.k==="obj")nuevoOp({t:"quitar",m:mid,tipo:s.o.tipo,x:s.o.x,y:s.o.y});else nuevoOp({t:"e_quitar",m:mid,k:s.t,i:s.i});sel=null;panel()}

const lienzoEl=$("lienzo");
let vista=null;const mesaEl=$("mesa");lienzoEl.addEventListener("contextmenu",e=>e.preventDefault());
lienzoEl.addEventListener("pointerdown",e=>{if(!m)return;e.preventDefault();lienzoEl.setPointerCapture(e.pointerId);const{i,j,px,py}=casilla(e);mouse=[i,j];
 // Arrastrar la vista: rueda o botón derecho con cualquier herramienta; botón izquierdo con «mover» sobre un hueco vacío.
 if(e.button===1||e.button===2||(e.button===0&&herr==="mover"&&!elegirEn(i,j,px,py))){if(e.button===0){sel=null;panel()}vista={x:e.clientX,y:e.clientY,l:mesaEl.scrollLeft,t:mesaEl.scrollTop};lienzoEl.style.cursor="grabbing";dirty=1;return}
 if(herr==="pincel"){pintando={k:suelo,c:[],ver:new Set()};paso(i,j)}
 else if(herr==="rect"){rectIni=[i,j]}
 else if(herr==="cuentagotas"){if(dentro(i,j))elegirSuelo(m.suelo[j][i])}
 else if(herr==="poner"){nuevoOp({t:"poner",m:mid,o:objNuevo(i,j)})}
 else if(herr==="casa"){const c=casaForm();if(c)nuevoOp({t:"casa",m:mid,x:i,y:j,...c})}
 else if(herr==="anadir"){anadir(i,j)}
 else if(herr==="borrar"){const s=elegirEn(i,j,px,py);if(s)quitarSel(s)}
 else if(herr==="mover"){const s=elegirEn(i,j,px,py);sel=s;if(s){const e=s.k==="obj"?s.o:elDe(s),ex=s.t==="spawn"?e.area[0]:e.x,ey=s.t==="spawn"?e.area[1]:e.y;arrastre={s,dx:i-ex,dy:j-ey,moviendo:0}}panel()}
 dirty=1});
function paso(i,j){celdasPincel(i,j).forEach(([a,b])=>{const k=a+","+b;if(dentro(a,b)&&!pintando.ver.has(k)){pintando.ver.add(k);if(m.suelo[b][a]!==pintando.k)pintando.c.push([a,b])}});
 pintarCeldas(celdasPincel(i,j))}
lienzoEl.addEventListener("pointermove",e=>{if(!m)return;if(vista){mesaEl.scrollLeft=vista.l-(e.clientX-vista.x);mesaEl.scrollTop=vista.t-(e.clientY-vista.y);return}const{i,j,px,py}=casilla(e);if(!mouse||mouse[0]!==i||mouse[1]!==j){mouse=[i,j];dirty=1;
  $("pos").textContent=dentro(i,j)?`casilla ${i}, ${j} · suelo: ${m.suelo[j][i]}`:""}
 if(pintando)paso(i,j);
 if(arrastre){arrastre.moviendo=1;dirty=1}
 const o=!pintando&&!arrastre&&(herr==="mover"||herr==="borrar")?elegirEn(i,j,px,py):null;lienzoEl.style.cursor=o?"pointer":herr==="mover"?"grab":"crosshair"});
lienzoEl.addEventListener("pointerup",e=>{if(!m)return;if(vista){vista=null;lienzoEl.style.cursor=herr==="mover"?"grab":"crosshair";return}const{i,j}=casilla(e);
 if(pintando){const c=pintando.c;pintando=null;if(c.length){ops.push({t:"suelo",m:mid,k:suelo,c});guardarLocal();panel()}return}
 if(herr==="rect"&&rectIni){const[a,b,c2,d]=rectDe(rectIni,[i,j]);rectIni=null;const c=[];for(let y=b;y<=d;y++)for(let x=a;x<=c2;x++)if(dentro(x,y)&&m.suelo[y][x]!==suelo)c.push([x,y]);
  if(c.length){ops.push({t:"suelo",m:mid,k:suelo,c});pintarCeldas(c);guardarLocal();panel()}dirty=1;return}
 if(arrastre){const{s,dx,dy,moviendo}=arrastre;arrastre=null;const nx=i-dx,ny=j-dy;
  if(moviendo){if(s.k==="obj"){const o=s.o;if(nx!==o.x||ny!==o.y){nuevoOp({t:"mover",m:mid,tipo:o.tipo,x:o.x,y:o.y,nx,ny});sel={k:"obj",o:m.objs.find(q=>q.tipo===o.tipo&&q.x===nx&&q.y===ny)||null};if(!sel.o)sel=null;panel()}}
   else{const e=elDe(s);if(s.t==="spawn"){const[a,b,c,d]=e.area;if(nx!==a||ny!==b){const k=sel;nuevoOp({t:"e_editar",m:mid,k:"spawn",i:s.i,c:{area:[nx,ny,nx+c-a,ny+d-b]}});sel=k;panel()}}
    else if(nx!==e.x||ny!==e.y){const k=sel;nuevoOp({t:"e_editar",m:mid,k:s.t,i:s.i,c:{x:nx,y:ny}});sel=k;panel()}}}
  dirty=1}});
lienzoEl.addEventListener("pointerleave",()=>{mouse=null;dirty=1;$("pos").textContent=""});
function objNuevo(i,j){const o={tipo:obj,x:i,y:j};const w=$("o_w").value,h=$("o_h").value,v=$("o_v").value;
 if(obj==="mostrador"||obj==="alfombra")o.w=+w||(obj==="mostrador"?3:1);if(obj==="alfombra")o.h=+h||1;if(obj==="arbol"&&v)o.v=+v;if(obj==="tablon_int")o.texto="Tablón";return o}
function casaForm(){const w=Math.max(2,+$("c_w").value||5),h=Math.max(2,+$("c_h").value||4),estilo={techo:$("c_techo").value,pared:$("c_pared").value,puerta:Math.max(0,Math.min(w-1,+$("c_puerta").value||0))};
 const l=$("c_letrero").value;if(l)estilo.letrero=l;const ch=$("c_chimenea").value;if(ch!=="")estilo.chimenea=Math.max(0,Math.min(w-1,+ch));
 return{w,h,estilo,destino:$("c_destino").value,nombre:$("c_nombre").value.trim()}}
function actCasaGhost(){const c=casaForm();try{ghost={a:objArte({tipo:"casa",w:c.w,h:c.h,estilo:c.estilo})}}catch(e){ghost=null}dirty=1}
["c_w","c_h","c_techo","c_pared","c_letrero","c_puerta","c_chimenea"].forEach(id=>$(id).onchange=actCasaGhost);
function anadir(i,j){const k=$("a_tipo").value;let e;
 if(k==="npc"){const id=$("a_npc").value;if(!id){aviso("Elige qué NPC poner.");return}e={id,x:i,y:j,dir:"abajo"}}
 else if(k==="puerta"){const d=$("a_destino").value;if(!d){aviso("Elige el destino de la puerta.");return}e={x:i,y:j,destino:d,nombre:""}}
 else if(k==="salida"){e=m.interior?{x:i,y:j,w:1,h:1,afuera:mid}:{x:i,y:j,w:2,h:1,destino:$("a_destino").value||"",horas:0,llegada:[0,0]};if(!m.interior&&!e.destino){aviso("Elige el destino de la salida.");return}}
 else{const esp=$("a_esp").value;e={especie:esp,area:[i,j,Math.min(m.w-1,i+4),Math.min(m.h-1,j+4)],n:2}}
 const lista=m[KIND[k]]||[];nuevoOp({t:"e_poner",m:mid,k,e});sel={k:"e",t:k,i:lista.length};panel()}

// ---------- paletas ----------
function miniatura(canvas,max){const c=document.createElement("canvas"),s=Math.min(1,max/Math.max(canvas.width,canvas.height));c.width=Math.max(1,Math.round(canvas.width*s));c.height=Math.max(1,Math.round(canvas.height*s));const x=c.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(canvas,0,0,c.width,c.height);return c}
const TIPOS_OBJ=()=>{const k=Object.keys(PROP).map(n=>n==="flores"?"flores_obj":n==="tablon"?"tablon_int":n);return["arbol","pino","sauce","alfombra",...k].filter((v,i,a)=>a.indexOf(v)===i)};
function paletaSuelo(){const p=$("pSuelo");p.innerHTML="";[...Object.keys(SUELO),"flores","pared"].forEach(k=>{const b=document.createElement("button");b.className="ficha";b.dataset.k=k;b.title=k;
  try{let t=k==="flores"?SUELO.pasto(0,0,1):k==="pared"?paredInt(0,0,"piedra"):SUELO[k](0,0,0);b.append(miniatura(lienzo(t),44))}catch(e){}
  const s=document.createElement("span");s.textContent=k;b.append(s);b.onclick=()=>elegirSuelo(k);p.append(b)});elegirSuelo(suelo,1)}
function elegirSuelo(k,sinHerr){suelo=k;document.querySelectorAll("#pSuelo .ficha").forEach(b=>b.classList.toggle("on",b.dataset.k===k));$("sueloAct").textContent=k;if(!sinHerr&&herr==="cuentagotas")usar("pincel")}
function paletaObj(){const p=$("pObj");p.innerHTML="";TIPOS_OBJ().forEach(k=>{const b=document.createElement("button");b.className="ficha";b.dataset.k=k;b.title=k;
  try{b.append(miniatura(objArte({tipo:k}).img,56))}catch(e){b.classList.add("sinarte")}
  const s=document.createElement("span");s.textContent=k;b.append(s);b.onclick=()=>elegirObj(k);p.append(b)});elegirObj(obj,1)}
function elegirObj(k,sinHerr){obj=k;document.querySelectorAll("#pObj .ficha").forEach(b=>b.classList.toggle("on",b.dataset.k===k));$("objAct").textContent=k;
 $("extra").hidden=!["mostrador","alfombra","arbol"].includes(k);$("f_w").hidden=!["mostrador","alfombra"].includes(k);$("f_h").hidden=k!=="alfombra";$("f_v").hidden=k!=="arbol";
 try{ghost={a:objArte({tipo:k,w:+$("o_w").value||undefined,h:+$("o_h").value||undefined,v:+$("o_v").value||undefined})}}catch(e){ghost=null}
 if(!sinHerr)usar("poner");dirty=1}
["o_w","o_h","o_v"].forEach(id=>$(id).onchange=()=>elegirObj(obj,1));
function opcionesMapa(sel,conVacio){sel.innerHTML="";if(conVacio){const o=document.createElement("option");o.value="";o.textContent="(ninguno)";sel.append(o)}Object.keys(ORIGINAL).forEach(id=>{const o=document.createElement("option");o.value=id;o.textContent=id;sel.append(o)})}
function llenarListas(){opcionesMapa($("c_destino"),1);opcionesMapa($("a_destino"),1);
 const npcs=new Set();Object.values(JUEGO).forEach(q=>(q.npcs||[]).forEach(n=>npcs.add(n.id)));const a=$("a_npc");a.innerHTML="";[...npcs].sort().forEach(id=>{const o=document.createElement("option");o.value=id;o.textContent=id;a.append(o)});
 const es=$("a_esp");es.innerHTML="";Object.keys(ESPECIES).forEach(id=>{const o=document.createElement("option");o.value=id;o.textContent=id;es.append(o)})}
$("a_tipo").onchange=()=>{const k=$("a_tipo").value;$("a_f_npc").hidden=k!=="npc";$("a_f_dest").hidden=!(k==="puerta"||(k==="salida"&&!(m&&m.interior)));$("a_f_esp").hidden=k!=="spawn"};

// ---------- herramientas, vista y atajos ----------
function usar(h){herr=h;rectIni=null;document.querySelectorAll("[data-h]").forEach(b=>b.classList.toggle("on",b.dataset.h===h));
 $("pSueloCaja").hidden=!["pincel","rect","cuentagotas"].includes(h);$("pObjCaja").hidden=h!=="poner";$("grosorCaja").hidden=h!=="pincel";$("casaCaja").hidden=h!=="casa";$("anadirCaja").hidden=h!=="anadir";
 if(h==="casa")actCasaGhost();if(h==="anadir")$("a_tipo").onchange();
 const ayuda={mover:"Pulsa un objeto, NPC, puerta o salida para elegirlo y arrástralo. Arrastra en un hueco vacío para mover la vista. Los datos salen a la derecha.",pincel:"Elige un suelo y pinta arrastrando.",rect:"Arrastra para rellenar un rectángulo con el suelo elegido.",cuentagotas:"Pulsa una casilla para copiar su suelo.",poner:"Elige un objeto y pulsa en el mapa. Se coloca en la casilla de su base (abajo a la izquierda).",casa:"Pon el tamaño y el estilo y pulsa en el mapa. La casilla es la esquina de abajo a la izquierda; la puerta se crea sola si eliges destino.",anadir:"Elige qué añadir y pulsa en el mapa. Después ajusta sus datos a la derecha.",borrar:"Pulsa un objeto, NPC, puerta o salida para quitarlo."}[h];$("ayuda").textContent=ayuda;dirty=1}
document.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>usar(b.dataset.h));
document.querySelectorAll("[data-v]").forEach(b=>{b.onclick=()=>{ver[b.dataset.v]=b.getAttribute("aria-pressed")==="true"?0:1;b.setAttribute("aria-pressed",ver[b.dataset.v]?"true":"false");dirty=1};b.setAttribute("aria-pressed",ver[b.dataset.v]?"true":"false")});
addEventListener("keydown",e=>{if(e.target.closest("input,textarea,select"))return;
 if((e.key==="Delete"||e.key==="Backspace")&&sel){quitarSel(sel);e.preventDefault()}
 else if((e.ctrlKey||e.metaKey)&&e.key==="z"){deshacer();e.preventDefault()}
 else if(e.key==="Escape"){sel=null;arrastre=null;rectIni=null;panel();dirty=1}});
function deshacer(){if(!ops.length)return;ops.pop();guardarLocal();cargar(mid)}
$("btnDeshacer").onclick=deshacer;
$("zoom").onchange=()=>{zoom=+$("zoom").value;ajustar()};
$("mapa").onchange=()=>cargar($("mapa").value);

// ---------- datos de lo elegido ----------
const DIRS=["abajo","arriba","izq","der"];
function campo(id,etq,tipo,val,opc){const l=document.createElement("label");l.append(etq+" ");let i;
 if(tipo==="sel"){i=document.createElement("select");opc.forEach(o=>{const op=document.createElement("option");op.value=o;op.textContent=o||"(ninguno)";i.append(op)});i.value=val??""}
 else{i=document.createElement("input");i.type=tipo==="num"?"number":"text";i.value=val??"";if(tipo==="num")i.className="peque"}
 i.dataset.c=id;l.append(i);return l}
function props(){const c=$("props");c.innerHTML="";$("propsTit").textContent="Lo elegido";
 if(!sel||(sel.k==="obj"&&!m.objs.includes(sel.o))||(sel.k==="e"&&!elDe(sel))){c.append(Object.assign(document.createElement("p"),{className:"nota",textContent:"Nada elegido. Con la herramienta Mover, pulsa algo del mapa o de la lista."}));return}
 const f=document.createElement("div");f.className="fila";const maps=Object.keys(ORIGINAL);
 let aplicar;
 if(sel.k==="obj"){const o=sel.o;$("propsTit").textContent="Elegido: "+o.tipo;f.append(campo("x","x","num",o.x),campo("y","y","num",o.y));
  aplicar=v=>{const nx=+v.x,ny=+v.y;if(nx!==o.x||ny!==o.y){nuevoOp({t:"mover",m:mid,tipo:o.tipo,x:o.x,y:o.y,nx,ny});sel={k:"obj",o:m.objs.find(q=>q.tipo===o.tipo&&q.x===nx&&q.y===ny)||null};if(!sel.o)sel=null}}}
 else{const e=elDe(sel);$("propsTit").textContent={npc:"NPC "+e.id,puerta:"Puerta",salida:"Salida",spawn:"Zona de "+e.especie}[sel.t];
  if(sel.t==="npc"){f.append(campo("x","x","num",e.x),campo("y","y","num",e.y),campo("dir","mira","sel",e.dir,DIRS));aplicar=v=>({x:+v.x,y:+v.y,dir:v.dir})}
  else if(sel.t==="puerta"){f.append(campo("x","x","num",e.x),campo("y","y","num",e.y),campo("destino","va a","sel",e.destino,maps),campo("nombre","nombre","txt",e.nombre));aplicar=v=>({x:+v.x,y:+v.y,destino:v.destino,nombre:v.nombre})}
  else if(sel.t==="salida"){f.append(campo("x","x","num",e.x),campo("y","y","num",e.y),campo("w","ancho","num",e.w||1),campo("h","alto","num",e.h||1));
   if(e.destino!==undefined){f.append(campo("destino","va a","sel",e.destino,["",...maps]),campo("llx","llegada x","num",(e.llegada||[0,0])[0]),campo("lly","llegada y","num",(e.llegada||[0,0])[1]))}
   aplicar=v=>{const c={x:+v.x,y:+v.y,w:Math.max(1,+v.w),h:Math.max(1,+v.h)};if(e.destino!==undefined){c.destino=v.destino;c.llegada=[+v.llx,+v.lly]}return c}}
  else{f.append(campo("especie","especie","sel",e.especie,Object.keys(ESPECIES)),campo("n","cuántos","num",e.n),campo("x0","x desde","num",e.area[0]),campo("y0","y desde","num",e.area[1]),campo("x1","x hasta","num",e.area[2]),campo("y1","y hasta","num",e.area[3]));
   aplicar=v=>({especie:v.especie,n:Math.max(1,+v.n),area:[+v.x0,+v.y0,+v.x1,+v.y1]})}}
 c.append(f);
 const b=document.createElement("button");b.textContent="Aplicar";b.onclick=()=>{const v={};f.querySelectorAll("[data-c]").forEach(i=>v[i.dataset.c]=i.value);
  if(sel.k==="obj"){aplicar(v)}else{const s=sel,cc=aplicar(v);nuevoOp({t:"e_editar",m:mid,k:s.t,i:s.i,c:cc});sel=s}panel()};
 const q=document.createElement("button");q.textContent="Quitar";q.onclick=()=>quitarSel(sel);
 const d=document.createElement("div");d.className="fila";d.append(b,q);c.append(d)}
function lista(){const l=$("elementos");l.innerHTML="";
 const add=(k,i,txt)=>{const li=document.createElement("li"),b=document.createElement("button");b.textContent=txt;b.onclick=()=>{sel={k:"e",t:k,i};usar("mover");panel();dirty=1};if(sel&&sel.k==="e"&&sel.t===k&&sel.i===i)b.classList.add("on");li.append(b);l.append(li)};
 (m.npcs||[]).forEach((n,i)=>add("npc",i,`NPC ${n.id} (${n.x}, ${n.y})`));(m.puertas||[]).forEach((p,i)=>add("puerta",i,`Puerta → ${p.destino} (${p.x}, ${p.y})`));
 (m.salidas||[]).forEach((s,i)=>add("salida",i,`Salida → ${s.destino||s.afuera||"cerrada"} (${s.x}, ${s.y})`));(m.spawns||[]).forEach((s,i)=>add("spawn",i,`Zona ${s.especie} ×${s.n}`))}

// ---------- cambios, exportar e importar ----------
function resumen(p){const a=p.m+": ";return a+(p.t==="suelo"?`suelo ${p.k} en ${p.c.length} casilla${p.c.length>1?"s":""}`:p.t==="poner"?`poner ${p.o.tipo} en ${p.o.x}, ${p.o.y}`:p.t==="casa"?`poner casa ${p.w}×${p.h} en ${p.x}, ${p.y}${p.destino?" → "+p.destino:""}`:p.t==="quitar"?`quitar ${p.tipo} de ${p.x}, ${p.y}`:p.t==="mover"?`mover ${p.tipo} de ${p.x}, ${p.y} a ${p.nx}, ${p.ny}`:p.t==="e_poner"?`añadir ${p.k}`:p.t==="e_quitar"?`quitar ${p.k} n.º ${p.i+1}`:p.t==="e_editar"?`cambiar ${p.k} n.º ${p.i+1}`:p.t==="tam"?`tamaño ${p.w}×${p.h}`:`inicio en ${p.x}, ${p.y}`)}
function textoParche(){const P=ops.filter(p=>!COMPLETOS.has(p.m));return `// Parche de mapas hecho con el editor de mapas (editor-mapas.html).
// No borra nada de los mapas originales: se aplica encima al cargar. Cargar DESPUÉS de zonas.js.
// Para seguir editando, impórtalo en el editor.
window.PARCHE_MAPAS=[
${P.map(p=>JSON.stringify(p)).join(",\n")}
];
if(!window.EDITOR_MAPAS)(${aplicarParche.toString()})(MAPAS,window.PARCHE_MAPAS);
`}
const LETRAS="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function textoMapa(id){const c=estadoMapa(id),leyenda={},rev={};
 c.suelo.forEach(f=>f.forEach(k=>{if(!(k in rev)){const ch=LETRAS[Object.keys(rev).length];rev[k]=ch;leyenda[ch]=k}}));
 const filas=c.suelo.map(f=>f.map(k=>rev[k]).join("")),datos={...c};delete datos.suelo;["solido","listo","pintado","espera","clave","fondos","olas","dibujables","luces"].forEach(k=>delete datos[k]);
 const linea=(k,v)=>Array.isArray(v)&&v.length&&typeof v[0]==="object"&&!Array.isArray(v[0])?`${JSON.stringify(k)}:[\n${v.map(e=>JSON.stringify(e)).join(",\n")}\n]`:`${JSON.stringify(k)}:${JSON.stringify(v)}`;
 return `// Mapa completo «${id}» hecho con el editor de mapas (editor-mapas.html).
// Reemplaza esa zona entera tal como quedó en el editor. Cargar DESPUÉS de zonas.js.
// No cambia ningún id: el mapa sigue llamándose «${id}». Para seguir editando, impórtalo en el editor.
window.MAPA_COMPLETO=window.MAPA_COMPLETO||{};
window.MAPA_COMPLETO[${JSON.stringify(id)}]={
"leyenda":${JSON.stringify(leyenda)},
"datos":{
${Object.entries(datos).map(([k,v])=>linea(k,v)).join(",\n")}
},
"suelo":[
${filas.map(f=>JSON.stringify(f)).join(",\n")}
]
};//fin
if(!window.EDITOR_MAPAS)(function(id){const c=window.MAPA_COMPLETO[id],d=c.datos;d.suelo=c.suelo.map(r=>Array.from(r,ch=>c.leyenda[ch]));MAPAS[id]=d})(${JSON.stringify(id)});
`}
function mapaDeTexto(c){const d=c.datos;d.suelo=c.suelo.map(r=>Array.from(r,ch=>c.leyenda[ch]));return d}
function panel(){
 const l=$("lista");l.innerHTML="";ops.slice(-40).reverse().forEach(p=>{const li=document.createElement("li");li.textContent=resumen(p);l.append(li)});
 $("cuentaOps").textContent=ops.length?`${ops.length} cambio${ops.length>1?"s":""}`:"Sin cambios todavía";
 $("btnDeshacer").disabled=!ops.length;
 const modo=$("modo").value,t=modo==="mapa"?textoMapa(mid):ops.some(p=>!COMPLETOS.has(p.m))?textoParche():"";
 $("salida").value=t;$("btnCopiar").disabled=!t;$("nombreArchivo").textContent=modo==="mapa"?`mapas/mapa_${mid}.js`:"mapas_editados.js";
 $("notaModo").textContent=modo==="mapa"?`Reemplaza la zona «${mid}» entera en el juego. Súbelo al artefacto del juego como mapas/mapa_${mid}.js y añade "${mid}" a la lista ZONAS_EDITADAS al final de zonas.js; el juego lo carga solo.`:"Solo los cambios, aplicados encima de los mapas originales. Guárdalo como mapas_editados.js y cárgalo después de zonas.js.";
 $("tamW").value=m.w;$("tamH").value=m.h;$("iniX").value=m.inicio?m.inicio[0]:"";$("iniY").value=m.inicio?m.inicio[1]:"";
 props();lista();
 [...$("mapa").options].forEach(o=>o.textContent=(ORIGINAL[o.value].nombre?ORIGINAL[o.value].nombre+" · ":"")+o.value+(COMPLETOS.has(o.value)?" (importado)":"")+(ops.some(p=>p.m===o.value)?" ●":""))}
$("modo").onchange=panel;
function guardarLocal(){try{const comp={};COMPLETOS.forEach(id=>comp[id]=ORIGINAL[id]);localStorage.setItem(CLAVE,JSON.stringify({ops,comp}))}catch(e){}}
$("btnCopiar").onclick=()=>{const t=$("salida").value,b=$("btnCopiar");const ok=()=>{b.textContent="Copiado";setTimeout(()=>b.textContent="Copiar archivo",1500)};
 const fb=()=>{$("salida").select();b.textContent="Selecciona y copia";setTimeout(()=>b.textContent="Copiar archivo",2500)};
 try{navigator.clipboard.writeText(t).then(ok,fb)}catch(e){fb()}};
$("btnImportar").onclick=()=>{const t=$("entrada").value;let n=0;
 const re=/window\.MAPA_COMPLETO\[("[^"]+")\]=(\{[\s\S]*?\n\});\/\/fin/g;let r;
 while((r=re.exec(t))){try{const id=JSON.parse(r[1]),c=JSON.parse(r[2]);if(!ORIGINAL[id]){aviso("La zona «"+id+"» no existe en el juego.");continue}
  ORIGINAL[id]=mapaDeTexto(c);COMPLETOS.add(id);ops=ops.filter(p=>p.m!==id);n++}catch(e){aviso("Un mapa completo no se pudo leer.")}}
 const rp=/window\.PARCHE_MAPAS\s*=\s*(\[[\s\S]*?\n?\]);/.exec(t);
 if(rp){try{const P=JSON.parse(rp[1]).filter(p=>!COMPLETOS.has(p.m));ops=[...P,...ops.filter(p=>COMPLETOS.has(p.m))];n++}catch(e){aviso("El parche no se pudo leer.")}}
 if(!n){aviso("No encontré un mapa ni un parche en ese texto.");return}
 guardarLocal();$("entrada").value="";cargar(mid);aviso("Importado.")};
$("btnVaciar").onclick=()=>{const b=$("btnVaciar");if(b.dataset.seguro!=="1"){b.dataset.seguro="1";b.textContent="Pulsa otra vez para borrar todo";setTimeout(()=>{b.dataset.seguro="";b.textContent="Empezar de cero"},3500);return}
 b.dataset.seguro="";b.textContent="Empezar de cero";ops=[];COMPLETOS.clear();Object.keys(JUEGO).forEach(id=>ORIGINAL[id]=clon(JUEGO[id]));guardarLocal();cargar(mid)};
$("btnTam").onclick=()=>{const w=Math.max(4,Math.min(120,+$("tamW").value||m.w)),h=Math.max(4,Math.min(120,+$("tamH").value||m.h));if(w===m.w&&h===m.h)return;nuevoOp({t:"tam",m:mid,w,h})};
$("btnIni").onclick=()=>{const x=+$("iniX").value,y=+$("iniY").value;if(Number.isInteger(x)&&Number.isInteger(y)&&dentro(x,y))nuevoOp({t:"inicio",m:mid,x,y})};

// ---------- arranque ----------
function arrancar(){
 const lm=$("mapa");Object.keys(MAPAS).forEach(id=>{const o=document.createElement("option");o.value=id;lm.append(o)});
 try{const g=JSON.parse(localStorage.getItem(CLAVE)||"null");if(g&&Array.isArray(g.ops)){Object.entries(g.comp||{}).forEach(([id,d])=>{if(ORIGINAL[id]){ORIGINAL[id]=d;COMPLETOS.add(id)}});ops=g.ops}}catch(e){}
 llenarListas();$("zoom").value=String(zoom);paletaSuelo();paletaObj();usar("mover");cargar("pueblo");$("carga").hidden=true;requestAnimationFrame(dibujar)}
window.ARTE_PRONTO.then(arrancar).catch(e=>{console.error(e);$("carga").textContent="No se pudo abrir el editor: "+e.message});
})();
