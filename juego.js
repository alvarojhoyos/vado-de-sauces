
// Espera al arte y a los mapas guardados desde el editor (T92), y aplica estos antes de empezar.
Promise.all([window.ARTE_PRONTO,window.MAPAS_NUBE||{}]).then(([,nube])=>{
{const n=Object.keys(nube||{}).filter(id=>aplicarMapaGuardado(id,nube[id]));if(n.length){ponerCasas();if(window.decorarMapas)decorarMapas()}}
// Bucle del juego: mapas, movimiento, cámara, luz, paneles y ventanas. Parte 1 (sin combate ni IA todavía).
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Icono propio por objeto: si existe arte/iconos/icono_<id>.png se usa ese; si no, el del tipo de siempre (equipo siempre por tipo).
const icoK=it=>it.unica&&typeof ARTE!=="undefined"&&ARTE["icono_"+it.unica]?it.unica:it.estilo&&typeof ARTE!=="undefined"&&ARTE["icono_"+it.estilo]?it.estilo:it.familia&&typeof ARTE!=="undefined"&&ARTE["icono_fam_"+it.familia+"_"+it.tipo]?"fam_"+it.familia+"_"+it.tipo:!it.ranura&&it.id&&typeof ARTE!=="undefined"&&ARTE["icono_"+it.id]?it.id:(it.tipo||it.id);window.icoK=icoK;
// Rareza de un objeto (0 gris, 1 verde, 2 azul, 3 morado, 4 amarillo) para el borde de su icono; -1 si no tiene rangos.
const rarezaDe=it=>!it?-1:typeof PECES!=="undefined"&&PECES[it.id]?PECES[it.id].r:RAR_EQ.indexOf(it.rareza);
const rarAttr=it=>{const r=rarezaDe(it);return r<0?"":` data-rar="${r}"`};window.rarAttr=rarAttr;
const nombrePez=it=>"Pez "+RAREZAS_PEZ[PECES[it.id].r].toLowerCase();
// Dibujos de un encargo: el monstruo (el que hay que cazar o el que suelta el objeto) y el objeto que piden. Los pinta laud.js.
const espMision=m=>ESPECIES[m.esp]?m.esp:m.entrega?FICHA_DE(m.entrega):undefined;
const dibMision=m=>{const e=espMision(m),it=m.entrega&&itemBib(m.entrega);
 return(e?`<canvas class="mon-mis" data-mon="${e}" width="64" height="64" title="${esc(ESPECIES[e].nombre)}"></canvas>`:"")+(it?`<canvas class="mon-mis" data-obj="${esc(icoK(it))}" width="64" height="64" title="${esc(it.nombre)}"></canvas>`:"")};
const origenMision=m=>{const e=espMision(m),it=m.entrega&&itemBib(m.entrega);return it?`<p class="nota">Objeto: <b>${esc(it.nombre)}</b>${e?` · Lo suelta: <b>${esc(ESPECIES[e].nombre)}</b>`:""}</p>`:""};
const CLAVE="vado_partida_v1";
// La descargable empieza de cero en la 0.7.1 (Alvaro, 1-1-2027): las partidas de versiones anteriores se borran una sola vez.
// No cambies EPOCA_K ni su valor: las partidas creadas desde la 0.7.1 no se borran nunca. Los ajustes no se tocan y la web no se ve afectada.
const EPOCA_K="vado_epoca";
if(window.__TAURI__&&window.__TAURI__.core)try{if(localStorage.getItem(EPOCA_K)!=="0.7.1"){Object.keys(localStorage).filter(k=>k===CLAVE||k==="vado_lista"||k.startsWith("vado_p_")).forEach(k=>localStorage.removeItem(k));localStorage.setItem(EPOCA_K,"0.7.1")}}catch(e){}
let E=null; // estado guardado
let PRUEBA=null;try{PRUEBA=JSON.parse(sessionStorage.getItem("vado_probar"));sessionStorage.removeItem("vado_probar")}catch(e){} // partida de prueba que manda Admin (pestaña Mazmorras): {pj,mapa,lugar,aldea}. Se juega de verdad, pero nunca se guarda
let PROBADOR=null; // Admin abierto (admin.js): no se guarda nada y el mundo y el reloj se detienen
let TITULO=false; // pantalla de título abierta: el juego queda en pausa detrás
// Arte al doble: lo dibujado a 64 px (esc 2) va tal cual; lo viejo de 32 px se amplía x2.
const lienzo=px=>px.esc===2?lienzoDe(px.g):doble(lienzoDe(px.g));
const dib=(c,img,x,y)=>pintaFino(c,img,x,y,img.width/2,img.height/2); // imagen al doble en coordenadas del mundo

// ---------- preparar mapas (fondo pintado una vez, 3 cuadros de agua) ----------
const CACHE={};
function objArte(o){
 const tp=(window.tipoArte&&tipoArte(o))||o.tipo; // T-iconos: zarzas, veta, punto de pesca y trampilla tienen dibujo propio
 const k=ALDEA.id+tp+(o.v||0)+(o.w||"")+(o.h||"")+JSON.stringify(o.estilo||"");
 if(CACHE[k])return CACHE[k];
 let a;
 if(o.tipo==="casa")a=casa(o.w,o.h,o.estilo);else if(o.tipo==="arbol")a=arbol(o.v||0);else if(o.tipo==="pino")a=pino();else if(o.tipo==="sauce")a=sauce();
 else if(o.tipo==="flores_obj")a=PROP.flores();else if(o.tipo==="tablon_int")a=PROP.tablon();else if(o.tipo==="mostrador")a=PROP.mostrador(o.w||3);else a=PROP[tp]();
 const img=lienzo(a.px),de=a.px.png;if(de&&de.width===img.width)finoDe(img,()=>de.hd);
 return CACHE[k]={img,ox:a.ox,oy:a.oy,plano:a.plano,luz:a.luz,fuego:a.fuego,png:a.png}}
// En los interiores, ningún mueble asoma por los lados de la sala: si su dibujo se sale, se pinta corrido hacia dentro.
function dentroDeSala(m,o,a){if(!m.interior)return a;const{width:w,height:h}=a.img,d=a.img.getContext("2d").getImageData(0,0,w,h).data;let min=w,max=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>127){if(x<min)min=x;if(x>max)max=x}
 const izq=o.x*T+a.ox+min/2,der=o.x*T+a.ox+(max+1)/2,dx=max<0?0:izq<0?-izq:Math.min(0,m.w*T-der);return dx?{...a,ox:a.ox+dx}:a}
function solidosDe(o){
 if(o.tipo==="sauce")return huellaSauce(o);
 if(o.solido)return o.solido;{const h=huellaObj(o,objArte);if(h)return o.cambio&&h.length&&!h.some(([x,y])=>x===o.x&&y===o.y)?[...h,[o.x,o.y]]:h} // por dónde se pisa = lo que se ve; la casilla de un suceso nunca se pisa
 if(o.tipo==="casa"){const s=[];for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++)s.push([o.x+i,o.y-j]);return s}
 if(o.tipo==="mostrador"){const s=[];for(let i=0;i<(o.w||3);i++)s.push([o.x+i,o.y]);return s}
 if(["chimenea","forja","horno_pan","estante","altar","banco_igl","mesa","carro","ruina"].includes(o.tipo)){const w={chimenea:2,forja:2,horno_pan:2,estante:2,altar:2,banco_igl:2,mesa:1,carro:2,ruina:1}[o.tipo];return Array.from({length:w},(_,i)=>[o.x+i,o.y])}
 if(["flores_obj","ventana_int","tablon_int","alfombra"].includes(o.tipo))return[];
 return[[o.x,o.y]]}
// Cada mapa se pinta con los dibujos de su aldea, se pida desde donde se pida (al cargar la partida aún está puesta la de partida).
// Un camino o una mazmorra no son de ninguna: se pintan con la de la partida, igual que al entrar.
function prepararMapa(id){
 ponerBaulPosada(id);const m=MAPAS[id];if(m.listo)return m;
 const antes=ALDEA.id;usarAldea(aldeaDeMapa(id)||(E&&E.aldea)||antes);window.dentroDe=m&&m.interior?aldeaDeMapa(id):null;try{return pintarMapa(id,m)}finally{usarAldea(antes);window.dentroDe=null}}
function pintarMapa(id,m){
 if(window.guardarCofre)guardarCofre(id,m,solidosDe); // cofres.js: recinto y guardián
 if(window.pedirPintura)pedirPintura(id,()=>{if(mapa===m)prepararMapa(id)});
 m.objs.filter(o=>o.tipo==="alfombra").forEach(o=>{for(let j=0;j<(o.h||1);j++)for(let i=0;i<(o.w||1);i++)m.suelo[o.y+j][o.x+i]="alfombra"});
 m.solido=Array.from({length:m.h},()=>Array(m.w).fill(0));
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(SUELO_SOLIDO.has(m.suelo[y][x]))m.solido[y][x]=1;
 m.objs.forEach(o=>solidosDe(o).forEach(([x,y])=>{if(m.solido[y])m.solido[y][x]=1}));
 m.puertas.forEach(p=>m.solido[p.y][p.x]=1);
 const hayAgua=m.suelo.some(f=>f.includes("agua"));
 prepararSuave(m);
 m.fondos=[0,1,2].map(fr=>{
  const c=document.createElement("canvas");c.width=m.w*T*2;c.height=m.h*T*2;const x=c.getContext("2d");
  if(fr&&(!hayAgua||PINTURAS[id]))return m.fondos0; // sin agua, o con el mapa pintado, los tres cuadros son iguales
  if(fr){x.drawImage(m.fondos0,0,0)}
  for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){let k=m.suelo[j][i],t,su;if(fr&&k!=="agua"&&!(SUAVE.has(k)&&tocaAgua(m,i,j)))continue;
   if(t=cuadroRelieve(m,i,j)){x.drawImage(lienzo(t),i*T*2,j*T*2);continue} // desniveles (relieve.js)
   if(su=cuadroSuave(m,i,j,fr))t=su;else if(k==="flores")t=SUELO.pasto(i,j,1);else if(k==="pared")t=paredInt(i,j,m.pared);else if(k==="felpudo"){t=SUELO[m.suelo[j-1][i]==="alfombra"?m.suelo[j][i-1]||"madera":m.suelo[j-1][i]||"madera"](i,j);if(!ponFelpudo(t)){t.r(8,12,48,40,"#7a3a2a");t.r(12,16,40,32,"#a8562f");t.r(12,16,40,2,"#c06a3a")}}else t=SUELO[k](i,j,k==="agua"?fr:0);
   const base=k==="flores"?"pasto":k;
   [["n",0,-1],["s",0,1],["o",-1,0],["e",1,0]].forEach(([l,dx,dy])=>{const v=(m.suelo[j+dy]||[])[i+dx];const vb=v==="flores"?"pasto":v;
    if(su&&SUAVE.has(vb))return; // ese borde ya va redondeado (formas.js)
    if(vb&&vb!==base&&base!=="pared"&&vb!=="pared"&&vb!=="felpudo"&&base!=="felpudo"){const prio={agua:0,arena:1,puente:5,tierra:2,adoquin:4,pasto:3,colina:3,trigo:3,arado:3,madera:1,piedra_int:1,alfombra:1};
     if((prio[vb]??0)>(prio[base]??0)&&!(base==="puente"||vb==="puente"))franja(t,l,SUELO[vb]?SUELO[vb](i,j,0):"#4c8838",i,j)}});
   sombraRelieve(t,m,i,j);x.drawImage(lienzo(t),i*T*2,j*T*2)}
  if(m.formas&&!fr)pintaFormas(m,x); // montañas redondas, agujeros y vacío (formas.js)
  if(PINTURAS[id])x.drawImage(PINTURAS[id],0,0,c.width,c.height); // la pintura tapa el dibujo por código; por dónde se anda sigue saliendo de m.suelo
  m.objs.forEach(o=>{if(["flores_obj","ventana_int","tablon_int"].includes(o.tipo)){const a=objArte(o);x.drawImage(a.img,(o.x*T+a.ox)*2,(o.y*T+a.oy)*2)}});
  if(!fr)m.fondos0=c;return c});
 m.dibujables=m.objs.filter(o=>!["flores_obj","ventana_int","tablon_int","alfombra"].includes(o.tipo)).map(o=>({o,a:dentroDeSala(m,o,objArte(o))}));
 m.luces=m.formas?lucesFormas(m):[];m.objs.filter(o=>o.tipo!=="alfombra").forEach(o=>{const a=objArte(o);if(a.luz)m.luces.push([o.x*T+a.ox+a.luz[0],o.y*T+a.oy+a.luz[1],a.fuego?90:o.tipo==="ventana_int"?50:70])});
 if(!m.interior)m.objs.filter(o=>o.tipo==="casa").forEach(o=>{for(let vx=T/2;vx<o.w*T-T/2;vx+=T*2)m.luces.push([o.x*T+vx+12,o.y*T+29,34])});
 m.listo=1;
 // cada mapa pintado ocupa de 20 a 70 MB: solo se guardan los ocho últimos; los demás se pintan otra vez al volver
 const u=prepararMapa.ultimos=[...(prepararMapa.ultimos||[]).filter(q=>q!==m&&q.fondos),m];
 for(const q of u.slice(0,-8))if(q!==mapa){new Set(q.fondos).forEach(c=>c.width=0);q.fondos=q.fondos0=null;q.listo=0}
 return m}

// ---------- entidades ----------
let mapa,cam={x:0,y:0},ents=[],jugador,ruta=[],teclas={},bloqueo=null,ultimoT=0,reloj=0,frAgua=0;
const SPR={};window.sprMon=(e,f,i)=>sprMonstruo(e,f,i);function sprMonstruo(esp,f,izq){const n=typeof ARTE!=="undefined"&&[`${esp}_lado_${f}`,`${esp}_frente_${f}`].find(n=>ARTE[n]);if(n){return izq?espejo(n,ARTE[n]):ARTE[n]}const c=(ESPECIES[esp]||{}).como;if(c)return sprMonstruo(c,f,izq); // sin dibujo propio todavía: usa el de otra especie
 return SPR._vacio=SPR._vacio||document.createElement("canvas")} // su PNG aún está bajando: se ve en cuanto llega
// Animación en su sitio (jefes quietos): si hay <esp>_quieto_0, _1, ... en el arte, los pasa en bucle a 6 cuadros por segundo.
function sprQuieto(e){if(typeof ARTE==="undefined"||!ARTE[e.esp+"_quieto_0"])return null;let n=0;while(ARTE[`${e.esp}_quieto_${n}`])n++; // se cuenta cada vez: los cuadros pueden llegar sueltos
 const k=`${e.esp}_quieto_${Math.floor((e.q||0)*6)%n}`;return e.izq?espejo(k,ARTE[k]):ARTE[k]}
const acompana=id=>!!(enGrupo(id)||(E.escolta&&E.escolta.id===id)); // va contigo: compañero (T08) o persona escoltada (T31)
// ---------- T29: NPC con rutina ----------
// Los NPC de la calle pasean cerca de su puesto de día. Algunos tienen vida propia (Teo pasa la tarde en la taberna). A las 22:00 se van a casa hasta las 6:00.
// Los de puesto fijo (dentro de los comercios) y Urga se quedan donde están. Para añadir a otro NPC basta una fila en RUTINAS.
const RUTINAS={
 pip:{mapa:"pueblo",puesto:[18,17],radio:5,casa:[15,9]},
 teo:{mapa:"pueblo",puesto:[28,14],radio:4,casa:[24,9],tarde:{desde:19,hasta:22,mapa:"taberna",pos:[7,5]}},
 nilo:{mapa:"llanos_1",puesto:[8,15],radio:6,casa:[7,13]},
 ...juntarAldeas("rutinas")}; // las de las demás aldeas van en su ficha
const RUT_DORMIR=22,RUT_LEVANTAR=6; // horas del reloj de juego
function dondeNPC(id){const r=RUTINAS[id];if(!r)return"puesto";const h=fecha(E.min).h;
 if(h>=RUT_DORMIR||h<RUT_LEVANTAR)return"casa";
 if(r.tarde&&h>=r.tarde.desde&&h<r.tarde.hasta)return"tarde";return"puesto"}
const npcNuevo=(id,x,y,dir)=>({tipo:"npc",id,x,y,px:x*T,py:y*T,dir:dir||"abajo",paso:0,sol:1,ruta:[],espera:2+Math.random()*4});
const casillaNPC=(x,y)=>x>=0&&y>=0&&x<mapa.w&&y<mapa.h&&!mapa.solido[y][x]&&!(mapa.puertas||[]).some(p=>p.x===x&&p.y===y)&&!(mapa.salidas||[]).some(s=>x>=s.x&&x<s.x+s.w&&y>=s.y&&y<s.y+s.h);
function rutaNPC(e,tx,ty,max){const prev=new Map(),k=(x,y)=>x+","+y,q=[[e.x,e.y]];prev.set(k(e.x,e.y),null);
 while(q.length){const[x,y]=q.shift();
  if(x===tx&&y===ty){const r=[];let c=[x,y];while(prev.get(k(c[0],c[1]))){r.unshift(c);c=prev.get(k(c[0],c[1]))}return r}
  if(Math.abs(x-e.x)+Math.abs(y-e.y)>max)continue;
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(prev.has(k(nx,ny)))continue;if(!casillaNPC(nx,ny)&&!(nx===tx&&ny===ty))continue;prev.set(k(nx,ny),[x,y]);q.push([nx,ny])}}
 return null}
// ---------- visitas: quien tiene algo que decirte viene andando (quién y por qué, en visitas.js) ----------
// En red cada jugador ve solo a quienes vienen a buscarle a él: el paseo no se manda a los demás.
let visita=null,visAcum=0; // {e, c, fase:"va"|"vuelve", origen, dir, nuevo, quieto, atascado, meta}
const casaNPC=id=>Object.keys(MAPAS).find(m=>(MAPAS[m].npcs||[]).some(n=>n.id===id));
const trasMostrador=(M,x,y)=>(M.objs||[]).some(o=>o.tipo==="mostrador"&&solidosDe(o).some(([a,b])=>a===x&&b===y+1)); // puesto fijo: no sale
function rutaHastaMi(e){const l=Object.values(DIRS).map(([dx,dy])=>[jugador.x+dx,jugador.y+dy]).filter(([x,y])=>x===e.x&&y===e.y||casillaNPC(x,y)&&libre(x,y,e)).sort((a,b)=>Math.abs(a[0]-e.x)+Math.abs(a[1]-e.y)-Math.abs(b[0]-e.x)-Math.abs(b[1]-e.y));
 for(const[x,y]of l){const p=rutaNPC(e,x,y,80);if(p)return p}return null}
// Por dónde entra quien no está en este mapa: la puerta de su casa o el camino de donde viene.
function entradaVisita(id,casa){const r=RUTINAS[id],de=[casa,r&&r.mapa];
 const pu=mapa.puertas.find(p=>de.includes(p.destino));if(pu&&libre(pu.x,pu.y+1))return[pu.x,pu.y+1];
 for(const s of(mapa.salidas||[]).filter(s=>de.includes(s.destino)))for(let y=s.y-1;y<=s.y+s.h;y++)for(let x=s.x-1;x<=s.x+s.w;x++)if(casillaNPC(x,y)&&libre(x,y))return[x,y];
 return r&&r.mapa===E.mapa&&libre(r.casa[0],r.casa[1])?r.casa:null}
let andados=new Set(); // sucesos que ya te han venido a contar desde que entraste en este mapa
// Para quien trae un suceso y no tiene puerta ni camino directo hasta aquí: entra por cualquier camino o puerta del mapa, lejos de ti.
function entradaCualquiera(){const l=[];for(const s of mapa.salidas||[])for(let y=s.y-1;y<=s.y+s.h;y++)for(let x=s.x-1;x<=s.x+s.w;x++)if(casillaNPC(x,y)&&libre(x,y))l.push([x,y]);
 for(const p of mapa.puertas)if(libre(p.x,p.y+1))l.push([p.x,p.y+1]);
 return l.filter(([x,y])=>Math.abs(x-jugador.x)+Math.abs(y-jugador.y)>3&&rutaHastaMi({x,y}))[0]||null}
function visitaBuscar(){
 if(bloqueo||tapaArte||charla||CB||sucesoAbierto||jugador.mov||E.multi&&MJ.act||!E.hist)return;
 // Un suceso sin objeto en el mapa (s.anda): lo trae andando un vecino, a cualquier hora en que toque.
 const S=histEstado();
 for(const s of SUCESOS){if(!s.anda||s.mapa!==E.mapa||andados.has(s.id)||!(sucesoToca(s,S)||sucesoAjeno(s,S))||mjHistOcupada("suc_"+s.id))continue;
  // Si quien lo cuenta atiende un mostrador, te viene a buscar otro vecino.
  if([...s.anda,...Object.keys(NPCS).filter(n=>!s.anda.includes(n))].some(npc=>visitaVenir({s,npc})))return;
  andados.add(s.id);novedadAnota(histH(),E.min);abrirSuceso(s);return} // nadie puede llegar hasta ti: se cuenta sin paseo
 const h=fecha(E.min).h,V=E.visitas||{};if(h<VISITA.horas[0]||h>=VISITA.horas[1]||V.ult!=null&&E.min-V.ult<VISITA.pausa)return;
 // El compañero de tu historia, si aún no te lo ha propuesto.
 const yo=(ALDEAS[E.aldea]||ALDEA).companeroHistoria,compa=porHistoria(yo)&&quiereVenir(yo)&&(E.grupoPropuso||{})[yo]===undefined?[{k:"compa",npc:yo}]:[];
 for(const c of[...compa,...visitasPendientes(E,S,ALDEA.id,mjMio)]){
  const id=c.npc;if(!NPCS[id]||acompana(id)||mjLleva(id)||!c.h&&c.k!=="compa"&&!novedadLibre(histH(),E.min))continue;
  if(c.h){const b=HISTORIAS.find(x=>x.id===c.h);if(b.usaEnc&&encargosVivos().length>=HIST.maxEnc||mjHistOcupada(c.h))continue}
  if(visitaVenir(c))return}}
// Pone en camino hacia ti a c.npc. Devuelve si ha podido.
function visitaVenir(c){const id=c.npc;if(!NPCS[id]||acompana(id)||mjLleva(id))return false;
  let e=ents.find(x=>x.tipo==="npc"&&x.id===id),nuevo=0;
  if(e){const fijo=esRecep(id)||trasMostrador(mapa,e.x,e.y),p=!fijo&&rutaHastaMi(e);
   if(!p&&!mapa.interior)return false;e.ruta=p||[];visita={e,c,nuevo,fase:"va",origen:[e.x,e.y],dir:e.dir,quieto:p?0:1,atascado:0};e.visita=1;return true} // dentro y tras el mostrador, te llama desde ahí
  const casa=casaNPC(id),r=RUTINAS[id];
  if(!casa||mapa.interior||aldeaDeMapa(casa)!==aldeaDeMapa(E.mapa)||E.mapa!==ALDEA.centro&&!(r&&r.mapa===E.mapa))return false;
  const n=MAPAS[casa].npcs.find(n=>n.id===id);if(esRecep(id)||trasMostrador(MAPAS[casa],n.x,n.y))return false;
  const en=entradaVisita(id,casa)||c.s&&entradaCualquiera();if(!en)return false;e=npcNuevo(id,en[0],en[1],"abajo");const p=rutaHastaMi(e);if(!p)return false;
  e.ruta=p;e.visita=1;ents.push(e);visita={e,c,nuevo:1,fase:"va",origen:en,dir:"abajo",quieto:0,atascado:0};return true}
function visitaSoltar(){const{e,nuevo,dir}=visita;e.visita=0;e.ruta=[];e.destino="";e.dir=dir;if(nuevo)ents=ents.filter(z=>z!==e);visita=null}
function visitaEntregar(){const v=visita,{e,c}=v;v.fase="vuelve";e.ruta=[];e.visita=2;ruta=[];
 const V=E.visitas=E.visitas||{};V.ult=E.min;
 if(c.s){andados.add(c.s.id);novedadAnota(histH(),E.min);const r=(histH().eventos||{})[c.s.id];if(r)r.visto=1}
 const dx=Math.sign(e.x-jugador.x),dy=Math.sign(e.y-jugador.y);jugador.dir=dx>0?"der":dx<0?"izq":dy<0?"arriba":"abajo";
 if(c.h){if(!abrirHist(c.h,1))visitaSoltar();return}
 if(c.s){abrirSuceso(c.s,null,c.s.anda.includes(c.npc)?"":`${conocido(c.npc)?nombreCorto(c.npc):"Alguien del lugar"} viene a buscarte y te lleva a verlo.`);return}
 if(c.k==="compa"){hablar(e,1);if(!charla)return;charla.hilo={pasos:0,dichos:{},vuelta:0,rama:""};charlaMenu(c.npc);proponeCompania(c.npc,1);return}
 V[c.k]=1;novedadAnota(histH(),E.min);if(c.ev){const r=(histH().eventos||{})[c.ev];if(r)r.visto=1} // ya te lo han contado
 hablar(e,1);if(!charla)return;charla.hilo={pasos:0,dichos:{},vuelta:0,rama:""};charlaMenu(c.npc);charla.saludo=genSal(c.texto);linea(c.npc,charla.saludo);charla.gesto={g:c.gesto,t0:performance.now()};guardar()}
function visitaTick(dt){
 if(visita&&!ents.includes(visita.e))visita=null; // cambiaste de mapa: lo pendiente sigue pendiente
 if(!visita){visAcum+=dt;if(visAcum>=1){visAcum=0;visitaBuscar()}return}
 const v=visita,e=v.e;if(e.mov||charla)return;
 if(v.fase==="va"){
  if(v.quieto||Math.abs(e.x-jugador.x)+Math.abs(e.y-jugador.y)===1){e.ruta=[];if(!bloqueo&&!jugador.mov&&!sucesoAbierto&&!CB)visitaEntregar();return}
  const meta=jugador.x+","+jugador.y;if(!e.ruta.length||v.meta!==meta){v.meta=meta;e.ruta=rutaHastaMi(e)||[]}
 }else{
  if(!v.nuevo&&RUTINAS[e.id]&&RUTINAS[e.id].mapa===E.mapa||e.x===v.origen[0]&&e.y===v.origen[1])return visitaSoltar();
  if(!e.ruta.length)e.ruta=rutaNPC(e,v.origen[0],v.origen[1],90)||[]}
 const x=e.x,y=e.y;if(e.ruta.length)darPasoNPC(e);
 if(e.x!==x||e.y!==y)v.atascado=0;else if((v.atascado+=dt)>10)visitaSoltar()}
let rutAcum=0;
function moverNPCs(dt){
 if(!E||!mapa||!dt)return;
 escoltaTick();if(!antesDelRito())visitaTick(dt);
 rutAcum+=dt;const chequeo=rutAcum>=1;if(chequeo)rutAcum=0;
 const hablando=typeof charla!=="undefined"&&charla&&charla.id;
 if(chequeo)ponerAmbulantes();
 // una vez por segundo: salen de casa por la mañana, entran en la taberna y se van de ella
 if(chequeo)for(const[id,r]of Object.entries(RUTINAS)){if(acompana(id)||mjLleva(id))continue;const e=ents.find(x=>x.tipo==="npc"&&x.id===id),d=dondeNPC(id);
  if(E.mapa===r.mapa){if(!e&&d==="puesto"&&libre(r.casa[0],r.casa[1]))ents.push(npcNuevo(id,r.casa[0],r.casa[1],"abajo"))}
  else if(r.tarde&&E.mapa===r.tarde.mapa){
   if(!e&&d==="tarde"){const s=(mapa.salidas||[])[0],x=s?s.x:r.tarde.pos[0],y=s?s.y-1:r.tarde.pos[1];if(libre(x,y))ents.push(npcNuevo(id,x,y,"arriba"))}
   else if(e&&!e.visita&&d!=="tarde"&&!(hablando&&hablando===id))ents=ents.filter(z=>z!==e)}}
 for(const e of ents.slice()){if(e.ajeno||e.visita||e.reunion)continue;if(e.irse){irseDelRito(e);continue}if(e.tipo==="npc"&&acompana(e.id)){if(!e.mov&&!(hablando&&hablando===e.id))seguirNPC(e);continue}
  const r=e.tipo==="npc"&&RUTINAS[e.id];if(!r||e.mov||(hablando&&hablando===e.id))continue;
  e.ruta=e.ruta||[];
  const fuera=E.mapa===r.mapa,d=dondeNPC(e.id);let meta=null,salir=false;
  if(fuera){if(d==="casa"){meta=r.casa;salir=true}else if(d==="tarde"){const p=(mapa.puertas||[]).find(p=>p.destino===r.tarde.mapa);if(p){meta=[p.x,p.y+1];salir=true}}}
  else if(r.tarde&&E.mapa===r.tarde.mapa)meta=r.tarde.pos;
  if(meta){
   if(e.x===meta[0]&&e.y===meta[1]){if(salir)ents=ents.filter(z=>z!==e);continue}
   if(!e.ruta.length||e.destino!==meta.join()){const p=rutaNPC(e,meta[0],meta[1],70);e.ruta=p||[];e.destino=meta.join();if(!p)continue}
  }else if(!e.ruta.length){ // pasear cerca del puesto
   e.espera-=dt;if(e.espera>0)continue;e.espera=3+Math.random()*7;
   for(let i=0;i<10;i++){const x=r.puesto[0]+Math.round((Math.random()*2-1)*r.radio),y=r.puesto[1]+Math.round((Math.random()*2-1)*r.radio);
    if((x===e.x&&y===e.y)||!casillaNPC(x,y))continue;const p=rutaNPC(e,x,y,16);if(p&&p.length<=14){e.ruta=p;e.destino="";break}}
   continue}
  if(e.ruta.length)darPasoNPC(e)}}
function darPasoNPC(e){const[nx,ny]=e.ruta[0];if(!libre(nx,ny,e))return;
 e.ruta.shift();e.dir=nx>e.x?"der":nx<e.x?"izq":ny>e.y?"abajo":"arriba";e.mov={x0:e.x,y0:e.y,t:0};e.x=nx;e.y=ny}
// Casilla libre más cercana al jugador (y a quien busca sitio) para colocar o acercar a un compañero.
function casillaCercaDelJugador(yo,P=jugador){let mejor=null,md=1e9;for(let r=1;r<=3&&!mejor;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
  const x=P.x+dx,y=P.y+dy;if(!casillaNPC(x,y)||!libre(x,y,yo)||ents.some(o=>o!==yo&&o.tipo==="npc"&&o.sol===0&&o.x===x&&o.y===y))continue;const d=yo?Math.abs(x-yo.x)+Math.abs(y-yo.y):0;if(d<md){md=d;mejor=[x,y]}}return mejor}
// T08: el compañero te sigue de cerca por el mapa; si se queda muy atrás, se coloca a tu lado.
function seguirNPC(e){const P=mjSigue(e.id)||jugador,dist=Math.max(Math.abs(P.x-e.x),Math.abs(P.y-e.y));e.ruta=e.ruta||[];
 if(dist>9){const t=casillaCercaDelJugador(e,P);if(t){e.x=t[0];e.y=t[1];e.mov=null;e.ruta=[]}return}
 if(dist<=2){e.ruta=[];return}
 if(!e.ruta.length||(e.sigueT=(e.sigueT||0)+1)%12===0){const t=casillaCercaDelJugador(e,P);if(!t)return;const p=rutaNPC(e,t[0],t[1],30);e.ruta=p||[]}
 if(e.ruta.length)darPasoNPC(e)}
function crearEntidades(){
 ents=[];const m=mapa;
 m.npcs.forEach(n=>{if(acompana(n.id)||mjLleva(n.id))return; // va contigo (T08, T31)
   const r=RUTINAS[n.id];if(r&&r.mapa===E.mapa&&dondeNPC(n.id)!=="puesto")return; // de noche o de tarde no está aquí (T29)
   ents.push(r?npcNuevo(n.id,n.x,n.y,n.dir):{tipo:"npc",id:n.id,x:n.x,y:n.y,px:n.x*T,py:n.y*T,dir:n.dir,paso:0,sol:1})});
  Object.entries(RUTINAS).forEach(([id,r])=>{if(acompana(id)||mjLleva(id))return;if(r.tarde&&r.tarde.mapa===E.mapa&&dondeNPC(id)==="tarde")ents.push(npcNuevo(id,r.tarde.pos[0],r.tarde.pos[1],"abajo"))});
  [...grupoIds(),E.escolta&&E.escolta.id].filter(id=>id&&NPCS[id]).forEach(id=>{const t=casillaCercaDelJugador(null)||[jugador.x,jugador.y+1];const c=npcNuevo(id,t[0],t[1],"abajo");c.sol=0;ents.push(c)});
 ponerAmbulantes();
 poblar();
 if(antesDelRito()&&E.mapa===ALDEA.sauce.mapa)reunirPueblo();
}
// Comerciantes ambulantes (ambulantes.js): aparecen o se van según el día y la hora.
function ponerAmbulantes(){const l=window.ambulantesEn?ambulantesEn(E.mapa,mapa,fecha(E.min)):[];
 ents=ents.filter(e=>e.tipo!=="npc"||!NPCS[e.id].ambulante||(charla&&charla.id===e.id)||l.some(a=>a.id===e.id));
 l.forEach(a=>{if(!ents.some(e=>e.tipo==="npc"&&e.id===a.id)&&libre(a.x,a.y))ents.push({tipo:"npc",id:a.id,x:a.x,y:a.y,px:a.x*T,py:a.y*T,dir:"abajo",paso:0,sol:1})})}
function poblar(solo){(mapa.spawns||[]).forEach((s,si)=>{if(solo==="normales"&&s.jefe||s.cuando&&!s.cuando())return;if(s.jefe&&jefeFuera(E,s.especie))return;const muertos=((E.muertos||{})[E.mapa]||[]).filter(d=>d.si===si).length;
  for(let i=0;i<s.n-muertos;i++)nacer(s,si,0)});
}
// Reloj (Alvaro, 26-12-2026): corre igual hagas lo que hagas (andar, pelear, hablar, trabajar o estar quieto). Solo descansar y dormir
// lo adelantan. RITMO_RELOJ son minutos de juego por segundo real: 25/18 da un día de unos 17 minutos (antes, quieto, 11,5 y andando, 6).
const RITMO_RELOJ=25/18,T_PASO={caminar:.27,correr:.17}; // T_PASO: segundos reales por casilla
// Minutos sueltos que costaba cada acción: a cero. pasar(0) se mantiene porque además guarda y revisa historias.
const TIEMPO={charla:0};
const REAPARECE=180; // minutos de juego hasta que vuelve un monstruo muerto (3 horas)
// Un ejemplar nace en un sitio libre de su área, separado de otros monstruos y lejos del jugador.
function nacer(s,si,lejos){const[x0,y0,x1,y1]=s.area;
 for(let k=0;k<60;k++){const x=x0+Math.floor(Math.random()*(x1-x0+1)),y=y0+Math.floor(Math.random()*(y1-y0+1));
  if(!libre(x,y))continue;if(ents.some(e=>e.tipo==="monstruo"&&Math.abs(e.x-x)+Math.abs(e.y-y)<(s.guarda?1:k<40?4:2)))continue;
  if(jugador&&Math.abs(jugador.x-x)+Math.abs(jugador.y-y)<(s.guarda?2:lejos||5))continue;
  ents.push({tipo:"monstruo",esp:s.especie,spawn:s,si,x,y,cx:x,cy:y,px:x*T,py:y*T,izq:0,f:0,t:Math.random()*2,calma:0,uid:Math.random().toString(36).slice(2,9)});return true}return false}
function morirMonstruo(e){ents=ents.filter(x=>x!==e);if(e.spawn.jefe)return;if(e.spawn.suceso){histH().flags[e.spawn.suceso+"_gana"]=1;return}E.muertos=E.muertos||{};(E.muertos[E.mapa]=E.muertos[E.mapa]||[]).push({si:e.si,t:E.min+REAPARECE*(e.spawn.guarda?8:1)})}
function reaparecer(){if(!mapa||!mjGuia())return;const l=(E.muertos||{})[E.mapa];if(!l||!l.length||mapa.interior)return;
 E.muertos[E.mapa]=l.filter(d=>{if(d.t>E.min)return true;const c=mapa.spawns[d.si];if(c&&c.cuando&&!c.cuando())return false;return!nacer(mapa.spawns[d.si],d.si,9)})}
function libre(x,y,yo){if(x<0||y<0||x>=mapa.w||y>=mapa.h)return false;if(mapa.solido[y][x])return false;return!ents.some(e=>e!==yo&&e.sol!==0&&(e.tipo!=="monstruo"||e.spawn.guarda)&&e.x===x&&e.y===y)&&!(jugador&&yo!==jugador&&jugador.x===x&&jugador.y===y)}
// Un lugar no se enseña a medio cargar: la pantalla de carga sigue hasta que llegan su pintura y, si hay criaturas, sus dibujos (tope 8 s).
// De paso se piden las pinturas de los lugares de al lado, para no tener que esperar al llegar.
let tapaArte=null;
function esperarArte(){
 const m=mapa,id=E.mapa,pedir=window.pedirPintura||(()=>null);
 const faltan=[pedir(id,()=>{if(mapa===m)prepararMapa(id)}),m.spawns.length&&!window.BICHOS_LISTOS&&window.ARTE_BICHOS].filter(Boolean);
 for(const s of[...m.salidas,...m.puertas]){const d=s.destino||s.afuera;if(d)pedir(d)}
 if(tapaArte){tapaArte.remove();tapaArte=null}
 if(!faltan.length)return;
 const d=tapaArte=document.createElement("div");d.className="carga";d.style.animation="none";d.innerHTML=`<p>${esc(m.nombre)}</p><div class="barra"><i></i></div>`;document.body.append(d);
 Promise.race([Promise.all(faltan),new Promise(ok=>setTimeout(ok,8000))]).then(()=>{if(tapaArte!==d)return;tapaArte=null;teclas={};d.classList.add("fuera");setTimeout(()=>d.remove(),400)})}
function entrarMapa(id,x,y,dir="abajo"){
 {const M=MAPAS[id];if(M&&M.inicio&&!(x>=0&&y>=0&&x<M.w&&y<M.h))[x,y]=M.inicio} // un mapa editado puede haber encogido
 if(casaDe(id))MAPAS[id].nombre=nombreCasa(id)||"Casa";
 suelosLugar(E,id);cambiosMapa(E,id,solidosDe,histEstado());usarAldea(aldeaDeMapa(id)||E.aldea);llegadaAnota(histH(),aldeaDeMapa(id),E.min);mapa=prepararMapa(id);E.mapa=id;ajustarTamano();
 jugador={tipo:"pj",x,y,px:x*T,py:y*T,dir,paso:0,mov:null};andados=new Set();
 crearEntidades();ruta=[];E.x=x;E.y=y;
 const z=mapa.zona||ALDEA.centro;E.zonas=E.zonas||[];if(!E.zonas.includes(z))E.zonas.push(z);revelar();verEventos();guardar();actualizarHUD();
 $("lugar").textContent=mapa.nombre;esperarArte();
 if(E.gremio&&!E.casaDicha&&id===ALDEAS[E.aldea].centro&&miCasa()){E.casaDicha=1;const t="El concejo ha puesto tu casa a tu nombre, con su cama y su baúl. En el mapa sale como «Tu casa».";registrar(t);aviso(t,1)}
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
 const W=c.width=innerWidth,H=c.height=innerHeight,g=c.getContext("2d"),R=cv.getBoundingClientRect(),s=R.width/cv.width*RES,k=s/2;g.imageSmoothingEnabled=false;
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
// N06: Descanso (tecla Z, R3 en el mando o menú). Sin monstruos cerca y gastando comida. El corto, en cualquier sitio; el largo, solo
// junto a un fuego o una tienda de campaña al aire libre, o en tu casa. Cada comida da unas horas según su calidad. Las camas de la posada van aparte (dormir): se pagan con dinero.
const DESCANSO_DIST=8,DESCANSO_CORTO=2,DESCANSO_LARGO=8,DESCANSO_SITIOS=["fogata","tienda_campana","chimenea"]; // casillas mínimas a cualquier monstruo; horas de juego
const sitioLargo=()=>enCasa()||!mapa.interior&&mapa.objs.some(o=>DESCANSO_SITIOS.includes(o.tipo)&&[[o.x,o.y],...solidosDe(o)].some(([x,y])=>Math.max(Math.abs(x-jugador.x),Math.abs(y-jugador.y))<=2));
// Horas de descanso que da una comida: la raíz de su precio (hogaza 2, empanada 3, guiso 4, los mejores peces 8).
const horasComida=it=>{const o=OBJ[it.id];return o&&["racion","pescado"].includes(o.icono)?Math.max(1,Math.min(DESCANSO_LARGO,Math.round(Math.sqrt(o.precio||1)))):0};
// La comida más barata de la bolsa que cubre esas horas; si no llega, toda la que hay. {horas, usa:[[objeto, cuántas]]}
function planComida(inv,horas){let m=Array(horas+1).fill(null);m[0]={precio:0,usa:[]};
 for(const it of inv){const h=horasComida(it);if(!h)continue;const n=Math.min(it.n||1,Math.ceil(horas/h)),de=m;m=de.slice();
  de.forEach((p,k)=>{if(p)for(let c=1;c<=n;c++){const t=Math.min(horas,k+c*h),precio=p.precio+c*OBJ[it.id].precio;if(!m[t]||precio<m[t].precio)m[t]={precio,usa:[...p.usa,[it,c]]}}})}
 let k=horas;while(!m[k])k--;return{horas:k,usa:m[k].usa}}
function puedeDescansar(){
 const cerca=ents.filter(e=>e.tipo==="monstruo"&&!e.oculto&&Math.max(Math.abs(e.x-jugador.x),Math.abs(e.y-jugador.y))<DESCANSO_DIST);
 if(cerca.length)return aviso(`No puedes descansar: hay ${cerca.length>1?"monstruos":"un monstruo"} a menos de ${DESCANSO_DIST} pasos.`,1),false;
 if(!planComida(E.pj.inventario,DESCANSO_CORTO).usa.length)return aviso("Para descansar necesitas comida, y no llevas nada en la bolsa.",1),false;
 return true}
function abrirDescanso(){
 if(antesDelRito())return aviso(RITO_PRIMERO);
 if(!E||!mapa||CB||bloqueo||TITULO||!puedeDescansar())return;
 const inv=E.pj.inventario,corto=planComida(inv,DESCANSO_CORTO),largo=planComida(inv,DESCANSO_LARGO),sitio=sitioLargo(),cama=!sitio&&mapa.interior;
 const gasta=p=>"Comes "+p.usa.map(([it,n])=>`${esc(it.nombre)}${n>1?" ×"+n:""}`).join(", ")+".",falta=corto.horas<DESCANSO_CORTO;
 abrirModal(`<h2>Descansar</h2><div class="botones"><button id="deCorto">Descanso corto · ${duracion(corto.horas*60)}</button></div><p class="nota">${gasta(corto)} Recuperas Vida, Maná y Energía como en ${duracion(corto.horas*60)} de calma.${falta?" Con más comida descansarías más.":""}</p>
  ${falta?"":`<div class="botones"><button id="deLargo"${!sitio||largo.horas<=DESCANSO_CORTO?" disabled":""}>Descanso largo · ${!sitio||largo.horas<=DESCANSO_CORTO?duracion(DESCANSO_LARGO*60):duracion(largo.horas*60)}</button></div><p class="nota">${cama?"Aquí solo puedes hacer un descanso corto. Para dormir, alquila una cama en la posada.":!sitio?"Para el descanso largo busca una fogata, una tienda de campaña o tu casa.":largo.horas<=DESCANSO_CORTO?"No llevas comida para más de dos horas.":gasta(largo)+(largo.horas<DESCANSO_LARGO?` Tu comida da para ${largo.horas} de las ${DESCANSO_LARGO} horas: recuperas esa parte de lo que te falta.`:" Te levantas con Vida, Maná y Energía al máximo.")}</p>`}
  ${mjActivo()?'<p class="nota"><b>Para que el tiempo pase rápido tenéis que descansar todos a la vez.</b> Si no, te quedas descansando al ritmo de los demás.</p>':""}<div class="botones"><button id="deNo" class="sec">Ahora no</button></div>`,1);
 $("deNo").onclick=cerrarModal;$("deCorto").onclick=()=>descansar(DESCANSO_CORTO);if($("deLargo"))$("deLargo").onclick=()=>descansar(DESCANSO_LARGO)}
// Quien cae despierta en la posada de la última aldea donde descansó; si no ha descansado en ninguna, en la suya. Acampar en el campo no cambia ese sitio.
function anotaDescanso(){const A=ALDEAS[aldeaDeMapa(E.mapa)];if(A&&[].concat(A.mapas.aldea,A.mapas.edificios).includes(E.mapa))E.descanso=A.id}
const posadaDescanso=()=>(ALDEAS[E.descanso]||ALDEAS[E.aldea]||ALDEAS[ALDEA_BASE]).posada;
function descansar(horas){cerrarModal();if(!puedeDescansar()||horas===DESCANSO_LARGO&&!sitioLargo())return; // en red, con la ventana abierta puede haberse acercado algo
 const pj=E.pj,plan=planComida(pj.inventario,horas),min=plan.horas*60,a=[pj.vida,pj.mana,pj.energia];
 for(const[it,n]of plan.usa){it.n=(it.n||1)-n;if(it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1)}
 anotaDescanso();guardar();actualizarPanel();
 const listo=hecho=>{const r=recursos(pj);cambiosTrasReposo();
  if(horas===DESCANSO_LARGO)recuperarParte(hecho/60/DESCANSO_LARGO,a);
  else if(pj.talento==="Buen Descanso"){pj.mana=Math.min(r.mana,pj.mana+Math.max(0,pj.mana-a[1]));pj.energia=Math.min(r.energia,pj.energia+Math.max(0,pj.energia-a[2]))}
  actualizarHUD();actualizarPanel();guardar();const g=(v,k)=>Math.max(0,Math.round(v-a[k]));
  const t=`Descansas ${duracion(hecho)}. Recuperas ${g(pj.vida,0)} de Vida, ${g(pj.mana,1)} de Maná y ${g(pj.energia,2)} de Energía.`;registrar(t);aviso(t,1)};
 if(mjActivo())return reposoGrupo("descanso",min,listo);
 animarActividad("descanso",min,()=>{pasar(min);listo(min)})}
const duracion=min=>{const m=Math.max(0,Math.round(min)),h=Math.floor(m/60),q=m%60;return h&&!q?`${h} ${h>1?"horas":"hora"}`:h?`${h} h ${q} min`:`${q} ${q===1?"minuto":"minutos"}`};
// Descansar o dormir en grupo: te quedas hasta que pasa de verdad ese tiempo de juego. Tu reloj corre como si estuvieras quieto y sigue al del grupo;
// si todos descansan o duermen a la vez, pasa rápido hasta que se levanta el primero (quien acaba con menos de una hora de diferencia se levanta con él). A quien le quede más, como al que duerme en la posada, sigue acostado. fin(min) recibe los minutos que han pasado: puedes levantarte antes.
function reposoGrupo(tipo,min,fin){const otros=()=>E.multi.miembros.filter(m=>m.jid!==E.multi.jid).map(m=>mjViva(m.jid)?MJ.rem[m.jid]:null),ini=Math.max(E.min,...otros().map(R=>R?R.min:0));
 const D=MJ.des={fin:ini+min,juntos:0};let acum=0,vel=0;
 animarActividad(tipo,min,()=>{MJ.des=null;fin(Math.max(0,Math.min(min,E.min-ini)))},{D,
  avanza(seg){if(PAUSA_RED||!mjActivo())return 0;
   const l=otros(),fines=[D.fin,...l.map(R=>R?R.des:0).filter(Boolean)],hasta=Math.max(...fines.filter(f=>f<=Math.min(...fines)+60)),juntos=l.every(R=>R&&(R.des||R.min>=hasta-1));
   if(juntos&&!D.juntos)vel=Math.max(24,(hasta-E.min)/5);D.juntos=juntos;acum+=seg*(juntos?vel:RITMO_RELOJ);
   const tope=juntos?hasta:Infinity,meta=juntos&&D.fin<=hasta?hasta:D.fin,d=Math.min(tope,Math.max(E.min+acum,...l.map(R=>R?R.min:0)))-E.min;
   if(d>=(juntos?5:1)||d>0&&E.min+d>=Math.min(tope,meta)){acum=0;pasar(d)}
   return E.final||E.min>=meta-.01?1:0},
  txt:()=>D.juntos?"Descansáis todos: el tiempo pasa rápido…":(tipo==="dormir"?"Duermes":"Descansas")+" mientras los demás siguen…",
  nota:()=>`Faltan ${duracion(Math.ceil(D.fin-E.min))}.${D.juntos?"":" Para que el tiempo pase rápido tenéis que descansar todos."}<span class="quien">${quienDescansa(tipo)}</span>`})}
// Lista del grupo mientras descansas: quién descansa ya y quién falta.
const quienDescansa=tipo=>E.multi.miembros.map(m=>{const yo=m.jid===E.multi.jid,R=yo?{des:1,act:tipo}:mjViva(m.jid)?MJ.rem[m.jid]:null,si=R&&R.des;return`<i class="${si?"si":"no"}">${si?"✓":"✕"} ${yo?"Tú":esc(mjNombre(m.jid))}: ${!R?"sin conexión":!si?"no descansa todavía":R.act==="dormir"?"duerme":"descansa"}</i>`}).join("")
addEventListener("keydown",e=>{if(e.code==="KeyZ"&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!(e.target.closest&&e.target.closest("input,textarea")))abrirDescanso()});
// Lo que el cuerpo recupera en ese tiempo, sin mover el reloj.
function recuperar(min){
 {const r=recursos(E.pj);E.regen=(E.regen||0)+min/60*regenVida(E.pj);const k=Math.floor(E.regen);if(k){E.regen-=k;E.pj.vida=Math.min(r.vida,E.pj.vida+k)}} // la Vida vuelve sola, despacio
 {const r=recursos(E.pj),a=E.pj.atr;E.regenM=(E.regenM||0)+min/60*(1+Math.floor(a.vol/5)+r.mana*.05);E.regenE=(E.regenE||0)+min/60*(1+Math.floor(a.agu/5)+r.energia*.05); // Maná (Voluntad) y Energía (Aguante) también vuelven con el tiempo, por hora de juego
  const km=Math.floor(E.regenM),ke=Math.floor(E.regenE);if(km){E.regenM-=km;E.pj.mana=Math.min(r.mana,E.pj.mana+km)}if(ke){E.regenE-=ke;E.pj.energia=Math.min(r.energia,E.pj.energia+ke)}}}
function pasar(min){if(PROBADOR||E.final)return;const antes=E.min;E.min+=min;recuperar(min);
 for(const x of jefesDeVuelta(E)){registrar(x);aviso(x,1)}
 for(let t=Math.floor(antes/60)+1;t<=Math.floor(E.min/60);t++){const h=fecha(t*60-1+1).h;
  if(h===22)aviso("Suena la Campana del Refugio. Es hora de buscar techo.");
  if(h===0){const r=recursos(E.pj);if(!E.bajoTecho&&(CB||MJ.cbRem)&&!MJ.duelo){MJ.tiron=1;aviso("Medianoche. El Tirón te alcanza en plena pelea: lo notarás al terminar.")}else if(!E.bajoTecho){E.pj.mana=Math.max(0,E.pj.mana-Math.floor(r.mana/2));E.pj.energia=Math.max(0,E.pj.energia-Math.floor(r.energia/2));aviso("Medianoche. Sientes el Tirón: pierdes la mitad de tu Maná y tu Energía.");efectoTiron(false)}else{aviso("Medianoche. Bajo techo, el Tirón apenas te roza.");efectoTiron(true)}}
  const ti=horasTiron(E,fecha(t*60).diaAbs);if(h===ti.flojera)aviso("Pasa la Flojera.");if(h===ti.alteradas)aviso("Terminan las horas de las Criaturas alteradas.")}
 {const t=tramaDia(fecha(E.min).diaAbs);if((E.etapa||1)!==t.etapa){E.etapa=t.etapa}
  for(const x of cronicaNueva(E,ALDEA.id,fecha(E.min).diaAbs)){evento("En el pueblo: "+x);registrar(x)}
  const hoy=fecha(E.min).diaAbs,se=horaAhora()>=tironHoy().alteradas?senalNueva(E,hoy):"";if(se){evento("En todo el mundo: "+se);registrar(se);aviso(se,1)}
  if(plazoAgotado(E,hoy))E.final=hoy} // plazo.js: la partida se cierra (verFinal)
 renovarTablon(); // los avisos nuevos no se anuncian: se ven al mirar el tablón
 revisarHistorias();revisarGrupo();reaparecer();actualizarHUD();guardar()}
const horaAhora=()=>fecha(E.min).h;
const tironHoy=()=>horasTiron(E,fecha(E.min).diaAbs); // plazo.js
const alteradasYa=()=>horaAhora()<tironHoy().alteradas;
// Final malo (plazo.js): la partida ya no se puede jugar. Al volver a abrirla solo se ve este final.
function verFinal(){teclas={};cerrarModal();bloqueo={};$("aviso").hidden=true;const c=document.createElement("div");c.id="finAv";c.className="cine";document.body.append(c);let i=0;
 const pinta=()=>{const u=i>=FINAL_MALO.length;c.innerHTML=`<div class="cine-txt ver" style="bottom:auto;top:32vh">${u?`<h1 class="cine-clase" style="font-size:44px">La criatura ha despertado</h1><p class="cine-desc">Nadie llegó al norte a tiempo. La historia de ${esc(E.pj.nombre)} termina aquí, en el nivel ${E.pj.nivel}, tras ${PLAZO.fin} días.</p><p class="cine-desc">Esta partida ha terminado y no se puede continuar.</p><button class="cine-ok">Volver al menú principal</button>`:`<p>${esc(FINAL_MALO[i])}</p>`}</div>${u?"":`<button class="sec cine-saltar">Saltar</button><button class="cine-sig cine-ok">Siguiente ▸</button>`}`;
  const b=c.querySelector(".cine-ok");b.onclick=e=>{e.stopPropagation();if(!u){i++;return pinta()}c.remove();bloqueo=null;volverAlMenu()};if(!u)c.querySelector(".cine-saltar").onclick=e=>{e.stopPropagation();i=FINAL_MALO.length;pinta()};b.focus()};
 pinta()}
setInterval(()=>{if(!E||!E.final||TITULO||CB||MJ.des||PROBADOR||document.querySelector(".activ"))return;if(!bloqueo)bloqueo={};if(!tiron&&!$("finAv"))verFinal()},300); // espera a que acabe el efecto del Tirón
const esNoche=()=>{const h=horaAhora();return h>=20||h<5};

// ---------- movimiento ----------
const DIRS={arriba:[0,-1],abajo:[0,1],izq:[-1,0],der:[1,0]};
const corriendo=()=>!!(teclas.correr||opc.correr)&&puedeCorrer(E.pj);
let avisadoPeso=0;
function intentarPaso(d){
 const[dx,dy]=DIRS[d];jugador.dir=d;
 if(!puedeCaminar(E.pj)){aviso("Llevas demasiado peso y no puedes caminar. Tira algo de tu bolsa.");return false}
 if(puedeCorrer(E.pj))avisadoPeso=0;else if((teclas.correr||opc.correr)&&!avisadoPeso){avisadoPeso=1;aviso("Llevas peso de más: no puedes correr.")}
 let nx=jugador.x+dx,ny=jugador.y+dy;
 const sal=mapa.salidas.find(s=>nx>=s.x&&nx<s.x+s.w&&ny>=s.y&&ny<s.y+s.h)||((nx<0||ny<0||nx>=mapa.w||ny>=mapa.h)&&mapa.salidas.find(s=>jugador.x>=s.x&&jugador.x<s.x+s.w&&jugador.y>=s.y&&jugador.y<s.y+s.h));
 if(sal&&(mapa.interior||sal.arco||nx<0||ny<0||nx>=mapa.w||ny>=mapa.h)){usarSalida(sal);return false}
 const pu=mapa.puertas.find(p=>p.x===nx&&p.y===ny);if(pu){entrarEdificio(pu);return false}
 if(mapa.interior&&mapa.salidas[0]&&nx===mapa.salidas[0].x&&ny===mapa.salidas[0].y+1){usarSalida(mapa.salidas[0]);return false}
 const pasa=destinoPaso(mapa,nx,ny,d,(x,y)=>libre(x,y,jugador));if(!pasa)return false;[nx,ny]=pasa; // un escalón se salta hacia abajo
 const ritmo=ritmoPaso(mapa,jugador.x,jugador.y,nx,ny); // las cuestas se suben despacio
 jugador.mov={x0:jugador.x,y0:jugador.y,t:0,ritmo};jugador.x=nx;jugador.y=ny;E.x=nx;E.y=ny;revelar();mjPasoMio();
 return true}
function usarSalida(s){
 if(antesDelRito())return aviso(RITO_PRIMERO);
 if(s.cerrada){aviso(s.cerrada);return}
 if(s.afuera){const mf=mapa.fuera||ALDEA.centro,pu=MAPAS[mf]&&MAPAS[mf].puertas.find(p=>p.destino===s.afuera);E.bajoTecho=false;pasar(0);if(pu)entrarMapa(mf,pu.x,pu.y+1,"abajo");else entrarMapa(MAPAS[mf]?mf:ALDEA.centro,(MAPAS[mf]||MAPAS[ALDEA.centro]).inicio[0],(MAPAS[mf]||MAPAS[ALDEA.centro]).inicio[1],"abajo");return} // la torre sale a los Llanos, no al pueblo
 if(s.destino&&!s.horas){pasar(s.min||0);cargando(MAPAS[s.destino].nombre,()=>entrarMapa(s.destino,s.llegada[0],s.llegada[1],s.dir||(s.destino===ALDEA.centro?"abajo":"arriba")));return}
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
 m.puertas.forEach(p=>{if(v[(p.y+1)*m.w+p.x]!=="1")return;const nom=nombreCasa(p.destino)||p.nombre,tw=x.measureText(nom).width+12;x.fillStyle="rgba(14,19,16,.8)";x.fillRect(p.x*T+16-tw/2,p.y*T+34,tw,28);x.fillStyle="#f6e39a";x.fillText(nom,p.x*T+16,p.y*T+55)});
 const mfu=MAPAS[E.mapa].interior?(MAPAS[E.mapa].fuera||ALDEA.centro):E.mapa,pfu=MAPAS[E.mapa].interior&&MAPAS[mfu]&&MAPAS[mfu].puertas.find(p=>p.destino===E.mapa);const aqui=mfu===id;
 if(aqui){const[px,py]=MAPAS[E.mapa].interior?(pfu?[pfu.x,pfu.y+1]:[0,0]):[jugador.x,jugador.y];
  x.fillStyle="#8e2f2a";x.strokeStyle="#fff";x.lineWidth=4;x.beginPath();x.arc(px*T+16,py*T+16,13,0,7);x.fill();x.stroke()}
 $("mapaCaja").innerHTML=`<div class="pergamino"><h2>${esc(m.nombre)}</h2>${navPartes(id,E.visto)}<canvas id="mloc" class="mloc"></canvas><p>Lo que aún no has recorrido sigue en sombra.${aqui?" El punto naranja eres tú.":""}</p><button id="ok" class="sec">◂ Volver al valle <kbd>Esc</kbd></button></div>`;
 const d=$("mloc");d.width=c.width;d.height=c.height;d.getContext("2d").drawImage(c,0,0);$("ok").onclick=()=>{mapaAbierto=null;actualizarPanel()};document.querySelectorAll("[data-parte]").forEach(b=>b.onclick=()=>{mapaAbierto=b.dataset.parte;actualizarPanel()})}
// Pantalla de carga breve al cambiar de zona, para que no parezca congelado.
function cargando(nombre,fn){bloqueo={};const d=document.createElement("div");d.className="carga";d.innerHTML=`<p>${esc(nombre)}</p><div class="barra"><i></i></div>`;document.body.append(d);{const q=document.createElement("canvas");q.width=q.height=32;q.className="ico";q.getContext("2d").drawImage(ICONO("reloj_arena"),0,0);d.prepend(q)}
 setTimeout(()=>{fn();bloqueo=null;teclas={};d.classList.add("fuera");setTimeout(()=>d.remove(),400)},350)}
// Pantalla de actividad: tu personaje descansa, duerme o trabaja mientras el reloj corre. fn hace el cambio real (al terminar) si se da.
const ACTIVIDAD={descanso:["Descansas un rato…","icono_fogata",2600],dormir:["Duermes…","icono_racion",3600],forja:["Trabajas en la forja…","icono_lingote",2200],alquimia:["Preparas el remedio…","icono_frasco",2200],mineria:["Picas la veta…","icono_mena",2200],cocina:["Cocinas…","icono_carne",2200],pesca:["Pescas…","icono_pescado",0]};
// La cabeza de una figura, para la cama, con los ojos cerrados. El cuello está a una altura fija de cada cuerpo (filas de un lienzo de 80);
// por arriba vale lo que haya dibujado (cresta, moño, cuernos). cx: su centro.
const CUELLO={enano:40,mediano:43,gnomo:48,orco:26};
function cabezaPJ(img,raza){const c=document.createElement("canvas"),w=c.width=img.width,al=c.height=img.height,g=c.getContext("2d");g.drawImage(img,0,0);const I=g.getImageData(0,0,w,al),d=I.data,
 cuello=Math.round((CUELLO[raza]||27)*al/80),en=(x,y)=>(y*w+x)*4,blanco=i=>d[i+3]&&d[i]>232&&d[i+1]>232&&d[i+2]>215,oscuro=i=>d[i+3]&&d[i]+d[i+1]+d[i+2]<260,ojos=[];
 for(let y=cuello-11;y<cuello-3;y++)for(let x=3;x<w-3;x++)if(blanco(en(x,y)))for(const s of[-1,1])for(let k=0;k<4;k++){const i=en(x+s*k,y);if(!blanco(i)&&!oscuro(i))break;ojos.push(i)}
 for(const i of ojos)d.set([122,66,44],i);g.putImageData(I,0,0);
 let y0=cuello,x0=w,x1=0;for(let y=0;y<cuello;y++)for(let x=0;x<w;x++)if(d[en(x,y)+3]>8){y0=Math.min(y0,y);x0=Math.min(x0,x);x1=Math.max(x1,x)}
 const h=cuello-y0,r=document.createElement("canvas");r.width=w;r.height=h;r.getContext("2d").drawImage(c,0,y0,w,h,0,0,w,h);return{img:r,h,w:x1-x0+1,cx:(x0+x1+1)/2}}
// o (opcional): {avanza(segundos), txt(), nota(), D} para descansar en grupo: dura lo que diga avanza() y tiene botón para levantarse.
function animarActividad(tipo,min=0,fn,o){const[txt,ico,dur0]=ACTIVIDAD[tipo]||ACTIVIDAD.descanso,dur=dur0,desde=E.min,d=document.createElement("div"),tapa=e=>{e.stopImmediatePropagation();e.preventDefault();if(o&&!e.repeat&&["Escape","KeyZ"].includes(e.code))acabar()};let antes=performance.now(),hecho=0;
 const img=spritePJ(aspectoPJ(E.pj),"abajo",0),lado=[0,1].map(k=>spritePJ(aspectoPJ(E.pj),"der",k)),cabeza=tipo==="dormir"&&cabezaPJ(spritePJ(aspectoPJ({...E.pj,equipo:{}}),"abajo",0),E.pj.aspecto.raza); // en la cama, sin armas ni armadura
 if(fn)bloqueo={pausa:tipo==="descanso"||tipo==="dormir"};MJ.act=tipo;MJ.actT=o?Infinity:Date.now()+dur+1500;teclas={};d.className=o?"activ larga":"activ";d.innerHTML=`<canvas width="640" height="360"></canvas><p>${esc(txt)}</p><b></b>${o?'<small></small><button>Levantarse</button>':""}`;document.body.append(d);addEventListener("keydown",tapa,true);
 const x=d.querySelector("canvas").getContext("2d"),b=d.querySelector("b"),t0=performance.now();x.scale(2,2);x.imageSmoothingEnabled=false; // se dibuja en 320×180; los PNG de act_* traen el doble y salen a su tamaño
 // Arte propio (arte/fondos/act_* y arte/objetos/act_*). Lo que falte sigue con el dibujo por código.
 const fondo=ARTE[tipo==="dormir"&&E.mapa!==miCasa()&&ARTE.act_dormir_posada?"act_dormir_posada":"act_"+tipo],manta=ARTE.act_manta_0&&ARTE.act_manta_1,fogata=[0,1,2,3].map(i=>ARTE["act_fogata_"+i]).filter(Boolean),util=ARTE["act_"+({forja:"martillo",mineria:"pico",cocina:"cucharon",alquimia:"mano_mortero"}[tipo])];
 const acabar=()=>{if(hecho)return;hecho=1;clearInterval(iv);removeEventListener("keydown",tapa,true);d.classList.add("fuera");setTimeout(()=>d.remove(),400);if(o)MJ.actT=0;if(fn){bloqueo=null;teclas={};fn()}};
 if(o){o.D.parar=acabar;d.querySelector("button").onclick=acabar}
 const cuadro=()=>{const ahora=performance.now(),p=o?o.avanza((ahora-antes)/1000):Math.min(1,(ahora-t0)/dur),t=o?(ahora-t0)/1000:p*dur/1000,f=fecha(o?E.min:desde+min*p),noche=f.h>=20||f.h<6;antes=ahora;b.textContent=f.hora;
  if(o){const r=recursos(E.pj);d.querySelector("p").textContent=o.txt();b.textContent+=` · Vida ${Math.round(E.pj.vida)}/${r.vida} · Maná ${Math.round(E.pj.mana)}/${r.mana} · Energía ${Math.round(E.pj.energia)}/${r.energia}`;d.querySelector("small").innerHTML=o.nota()}
  if(fondo){x.drawImage(fondo,0,0,320,180);if(noche){x.fillStyle="rgba(10,16,46,.3)";x.fillRect(0,0,320,180)}}
  else{x.fillStyle=noche?"#10162e":"#3a2f22";x.fillRect(0,0,320,180);const g=x.createRadialGradient(160,120,10,160,120,150);g.addColorStop(0,"rgba(255,190,90,.45)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,320,180);
   x.fillStyle="#5a4128";x.fillRect(0,140,320,40)}
  if(tipo==="dormir"){ // tumbado sobre el colchón: la cabeza en la almohada y la manta desde el cuello, sea cual sea la raza
   const posada=fondo&&fondo===ARTE.act_dormir_posada,mx=posada?84:96,base=posada?129:122,almohada=posada?118:112;if(!fondo){x.fillStyle="#7a5230";x.fillRect(92,112,136,34);x.fillStyle="#efe6cf";x.fillRect(98,104,36,18)}x.save();x.translate(mx+10-cabeza.h/2,almohada-cabeza.w/2);x.rotate(-Math.PI/2);x.drawImage(cabeza.img,-cabeza.cx,-cabeza.h/2);x.restore();if(manta)x.drawImage(ARTE["act_manta_"+(Math.floor(t/1.3)%2)],mx,base-47,96,48);else{x.fillStyle="#7c3f3a";x.fillRect(mx+8,base-34+Math.sin(t*2.4)*1.5,90,34)}}
  else{const golpe=tipo==="descanso"?0:Math.abs(Math.sin(t*6)),q=tipo==="descanso"?img:lado[golpe>.5?1:0];x.drawImage(q,96,62+(tipo==="descanso"?Math.sin(t*2)*1.5:0),q.width*1.4,q.height*1.4);
   if(util){ // gira sobre el mango (abajo a la izquierda); en la olla y el mortero da vueltas en vez de golpear
    const vueltas=tipo==="cocina"||tipo==="alquimia";x.save();x.translate(150+(vueltas?Math.cos(t*5)*6:0),128+(vueltas?Math.sin(t*5)*3:0));x.rotate(vueltas?Math.sin(t*5)*.12:golpe*.9-.5);x.drawImage(util,0,-32,32,32);x.restore()}
   else if(tipo==="descanso"&&fogata.length)x.drawImage(fogata[Math.floor(t*7)%fogata.length],168,98,48,48);
   else{const I=ARTE[ico];if(I)x.drawImage(I,188,100-golpe*8,44,44)}
   if(golpe>.85){x.fillStyle="#ffd060";for(let i=0;i<6;i++)x.fillRect((util?178:205)+Math.random()*44-22,(util?112:92)+Math.random()*18-9,3,3)}}
  if(tipo==="dormir"||tipo==="descanso"){x.fillStyle="#f3e7c4";x.font="700 16px 'Cinzel',monospace";for(let i=0;i<3;i++){const s=(t*.6+i/3)%1;x.globalAlpha=1-s;x.fillText("z",150+i*8+s*14,92-s*46)}x.globalAlpha=1}
  if(p>=1)acabar()};
 const iv=setInterval(cuadro,50);cuadro()}
function entrarEdificio(p){if(antesDelRito())return aviso(RITO_PRIMERO);const c=casaDe(p.destino);if(c&&!casaAbierta(c))return aviso(c.centro===ALDEAS[E.aldea].centro?"Casa cerrada. El concejo la guarda para quien llegue.":"Casa cerrada. Aquí vive gente de la aldea.");E.bajoTecho=true;pasar(0);entrarMapa(p.destino,6,7,"arriba");
 if(E.guia===p.destino){E.guia=null;guardar();actualizarPanel();aviso(recN()+" te espera tras el mostrador. Habla con "+recN()+" (E) para inscribirte.",1)}}
const esMostrador=(x,y)=>mapa.objs.some(o=>o.tipo==="mostrador"&&solidosDe(o).some(([a,b])=>a===x&&b===y));
function interactuar(){
 if(antesDelRito())return aviso(RITO_PRIMERO);
 const[dx,dy]=DIRS[jugador.dir],tx=jugador.x+dx,ty=jugador.y+dy;
 const rj=ents.find(e=>e.tipo==="jugador"&&e.x===tx&&e.y===ty);if(rj)return menuJugador(rj.jid);
 const npc=ents.find(e=>e.tipo==="npc"&&((e.x===tx&&e.y===ty)||(esMostrador(tx,ty)&&e.x===tx+dx&&e.y===ty+dy)));if(npc)return visita&&npc===visita.e&&visita.fase==="va"?visitaEntregar():hablar(npc);
 const mon=ents.find(e=>e.tipo==="monstruo"&&!e.oculto&&!e.pelea&&e.x===tx&&e.y===ty);if(mon)return encuentro(mon);
 const o=mapa.objs.find(o=>o.texto&&solidosDe(o).some(([x,y])=>x===tx&&y===ty)||(o.texto&&o.x===tx&&(o.y===ty||(mapa.interior&&ty===2&&o.y===1))));if(o)return o.tipo==="tablon_int"&&!o.usar?abrirMisiones():o.usar?usarZona(o):leer([velaNombres(o.texto,E.mapa)+(DESCANSO_SITIOS.includes(o.tipo)?" Aquí puedes descansar (Z, o R3 en el mando).":"")]);
 const pu=mapa.puertas.find(p=>p.x===tx&&p.y===ty);if(pu)return entrarEdificio(pu);
}
function bfs(tx,ty){if(tx<0||ty<0||tx>=mapa.w||ty>=mapa.h)return[];
 const objetivoSolido=mapa.solido[ty][tx]||ents.some(e=>e.tipo==="npc"&&e.x===tx&&e.y===ty);
 const prev=new Map(),k=(x,y)=>x+","+y,q=[[jugador.x,jugador.y]];prev.set(k(jugador.x,jugador.y),null);let fin=null;
 const cruza=(x,y)=>Object.values(DIRS).some(([dx,dy])=>x+2*dx===tx&&y+2*dy===ty&&esMostrador(x+dx,y+dy));
 while(q.length){const[x,y]=q.shift();if(objetivoSolido?(Math.abs(x-tx)+Math.abs(y-ty)===1||cruza(x,y)):(x===tx&&y===ty)){fin=[x,y];break}
  for(const d in DIRS){const[dx,dy]=DIRS[d],a=destinoPaso(mapa,x+dx,y+dy,d,(p,q)=>libre(p,q,jugador));if(!a)continue;const[nx,ny]=a;if(!prev.has(k(nx,ny))){prev.set(k(nx,ny),[x,y,d]);q.push([nx,ny])}}if(prev.size>4000)break}
 if(!fin)return[];const camino=[];let c=fin;while(prev.get(k(c[0],c[1]))){const p=prev.get(k(c[0],c[1]));camino.unshift(p[2]);c=[p[0],p[1]]}
 if(objetivoSolido){const d=Object.keys(DIRS).find(d=>[1,2].some(n=>fin[0]+n*DIRS[d][0]===tx&&fin[1]+n*DIRS[d][1]===ty));camino.push("mirar:"+d)}
 return camino}

// ---------- monstruos ----------
function moverMonstruos(dt){
 const noche=esNoche(),lobunas=alteradasYa(),guia=mjGuia(),presas=[jugador,...ents.filter(j=>j.tipo==="jugador"&&!j.ocupado)];
 ents.forEach(e=>{if(e.tipo!=="monstruo")return;const S=ESPECIES[e.esp];e.q=(e.q||0)+dt; // e.q: reloj de la animación en su sitio
  e.oculto=e.spawn.noche&&!noche;if(e.oculto)return;
  if(e.mov){e.mov.t+=dt/(S.lenta?.45:.32);if(e.mov.t>=1)e.mov=null}
  e.f=(e.f+dt*(S.vuela?6:3))%2;
  if(e.calma>0){e.calma-=dt;}
  const dist=Math.abs(e.x-jugador.x)+Math.abs(e.y-jugador.y);
  if(e.pelea){if(Date.now()-e.pelea<6e5)return;e.pelea=0} // otro jugador está luchando con ella
  if(dist>1)e.dicho=0;
  if(!e.dicho&&(dist===0||(dist===1&&!e.mov&&e.calma<=0&&!jugador.mov))){if(e.calma<=0)return encuentro(e)}
  if(e.mov||S.jefe||e.spawn.guarda||mapa.interior||!guia)return; // guia: en multijugador las mueve un solo jugador; en interiores (Torre) no deambulan, pero sí se animan y atacan
  e.t-=dt;if(e.t>0)return;
  const vista=S.vista+(lobunas?2:0),lejos=p=>Math.abs(e.x-p.x)+Math.abs(e.y-p.y),p=presas.reduce((a,b)=>lejos(b)<lejos(a)?b:a);let d; // va a por el jugador más cercano
  if(e.calma<=0&&lejos(p)<=vista){d=Math.abs(p.x-e.x)>Math.abs(p.y-e.y)?(p.x>e.x?"der":"izq"):(p.y>e.y?"abajo":"arriba");e.t=S.lenta?.5:.38}
  else{d=Object.keys(DIRS)[Math.random()*4|0];e.t=1+Math.random()*2;
   const[dx,dy]=DIRS[d];if(Math.abs(e.x+dx-e.cx)>3||Math.abs(e.y+dy-e.cy)>3)return}
  const[dx,dy]=DIRS[d];const nx=e.x+dx,ny=e.y+dy;if(dx)e.izq=dx<0?1:0;
  if(presas.some(p=>p.x===nx&&p.y===ny))return;
  if(libre(nx,ny,e)&&!ents.some(o=>o!==e&&o.tipo==="monstruo"&&!o.oculto&&o.x===nx&&o.y===ny)){e.mov={x0:e.x,y0:e.y,t:0};e.x=nx;e.y=ny}
 })}
// Un jefe no salta a pelear sin avisar: se dice que lo es y se pregunta. Al decir que no, no vuelve a preguntar solo hasta que te apartes (e.dicho); si chocas otra vez con él, sí.
function encuentro(e){if(!e.spawn||!e.spawn.jefe)return iniciarCombate(e);if(bloqueo||CB)return;
 const S=ESPECIES[e.esp];e.dicho=1;teclas={};toque=null;ruta=[];
 abrirModal(`<h2>${esc(S.nombre)}</h2><p class="papel">Jefe de nivel ${S.nivel}. Tú eres de nivel ${E.pj.nivel}.</p><p>Es un jefe, mucho más fuerte que una criatura normal. Si empiezas la pelea no podrás huir.</p>${mjActivo()?`<p class="nota">Tus compañeros no entran solos: verán el combate y decidirán si se unen.</p>`:""}<p><b>¿Quieres enfrentarlo?</b></p><div class="botones"><button id="jefeSi">Enfrentarlo</button><button id="jefeNo" class="sec">Ahora no</button></div>`);
 $("jefeNo").onclick=cerrarModal;$("jefeNo").focus(); // que una tecla suelta no empiece la pelea
 $("jefeSi").onclick=()=>{cerrarModal();if(ents.includes(e)&&!e.pelea)iniciarCombate(e)}}

// ---------- dibujo ----------
const cv=$("mapa"),ctx=cv.getContext("2d");ctx.imageSmoothingEnabled=false;
let RES=2; // píxeles del lienzo por cada píxel del mundo: 4 en pantallas grandes, para que quepan los dibujos finos
const luzCv=document.createElement("canvas"),lctx=luzCv.getContext("2d");
// Escala del mapa: base según la pantalla (en pasos de 0,5) × zoom del jugador (botones + y −, o teclas + y −).
function ajustarTamano(){const caja=$("vista").getBoundingClientRect();const base=Math.max(caja.width<700?1.5:1,Math.min(4,Math.floor(Math.min(caja.width/480,caja.height/260)*2)/2))||2;let k=Math.max(1,Math.min(6,base*((()=>{try{return opc.zoom}catch(e){return 0}})()||1))); // celular: mínimo 1.5 para que los personajes no queden diminutos
 if(mapa&&mapa.interior)k=Math.max(k,Math.ceil(Math.max(caja.width/(mapa.w*T),caja.height/(mapa.h*T))*4)/4); // dentro, la sala llena siempre la pantalla (al salir vuelve tu zoom)
 const vw=Math.ceil(caja.width/k),vh=Math.ceil(caja.height/k);RES=k*(window.devicePixelRatio||1)>2?4:2;cv.width=vw*RES;cv.height=vh*RES;cv.style.width=vw*k+"px";cv.style.height=vh*k+"px";luzCv.width=vw;luzCv.height=vh;ctx.imageSmoothingEnabled=false} // lienzo al doble: 1 px del arte = medio px del mundo
addEventListener("resize",ajustarTamano);
function posPix(e){const D=mapa.desvio,d=(x,y)=>D&&D[x+","+y]||[0,0],b=d(e.x,e.y);
 if(e.mov){const t=Math.min(1,e.mov.t),a=d(e.mov.x0,e.mov.y0);return[(e.mov.x0+(e.x-e.mov.x0)*t)*T+a[0]+(b[0]-a[0])*t,(e.mov.y0+(e.y-e.mov.y0)*t)*T+a[1]+(b[1]-a[1])*t]}return[e.x*T+b[0],e.y*T+b[1]]}
function dibujar(){
 if(!mapa)return;const W=cv.width/RES,H=cv.height/RES;ctx.setTransform(RES,0,0,RES,0,0);ctx.imageSmoothingEnabled=false;
 const[jx,jy]=posPix(jugador);
 cam.x=Math.round(Math.max(0,Math.min(mapa.w*T-W,jx+16-W/2)));cam.y=Math.round(Math.max(0,Math.min(mapa.h*T-H,jy+16-H/2)));
 if(mapa.w*T<W)cam.x=Math.round((mapa.w*T-W)/2);if(mapa.h*T<H)cam.y=Math.round((mapa.h*T-H)/2);
 ctx.fillStyle="#1a1410";ctx.fillRect(0,0,W,H);
 if(mapa.formas)pintaLejos(ctx,W,H,cam,reloj,mapa);dib(ctx,mapa.fondos[frAgua],-cam.x,-cam.y);tironSuelo();
 const subiendo=subidaNivel(E.pj,reloj,!bloqueo&&!TITULO&&!document.querySelector(".cine"));pintaSubida(ctx,subiendo,"suelo",jx+16-cam.x,jy+30-cam.y);
 const tiempo=climaAqui(E);climaSuelo(ctx,mapa,tiempo,W,H,cam,reloj); // lo que el tiempo deja en el suelo (clima.js)
 const lista=mapa.dibujables.map(({o,a})=>({y:o.orden??o.y,z:0,d:()=>{const cd=window.cofreDibujo&&cofreDibujo(E,E.mapa,o);if(cd)a=objArte({...o,tipo:cd});
  (window.ambiente||((c,q,r,x,y)=>dib(c,r.img,x,y)))(ctx,o,a,o.x*T+a.ox-cam.x,o.y*T+a.oy-cam.y,reloj);
  if(o.usar&&o.usar.startsWith("rec_")&&window.zarzaLista&&zarzaLista(E,o)){ // T80: brillo en las zarzas que aún tienen algo que recoger hoy
   const bx=o.x*T-cam.x,by=o.y*T-cam.y;ctx.save();ctx.globalCompositeOperation="lighter";const g=ctx.createRadialGradient(bx+16,by+16,2,bx+16,by+16,20),p=.35+.2*Math.sin(reloj*3+o.x);g.addColorStop(0,`rgba(255,240,150,${p})`);g.addColorStop(1,"rgba(255,240,150,0)");ctx.fillStyle=g;ctx.fillRect(bx-6,by-6,44,44);ctx.restore();
   for(let i=0;i<3;i++){const t=(reloj*.8+i/3+o.x*.37)%1;ctx.fillStyle=`rgba(255,250,200,${1-t})`;const sx=bx+6+((i*11+o.y*5)%20),sy=by+24-t*20;ctx.fillRect(Math.round(sx),Math.round(sy),2,2)}}}}));
 [...ents,jugador].forEach(e=>{if(e.oculto)return;const[x,y]=posPix(e);
  if(e.tipo==="monstruo"){const S=ESPECIES[e.esp];const img=sprQuieto(e)||sprMonstruo(e.esp,e.f|0,e.izq);const fly=S.vuela?Math.round(Math.sin(reloj*5)*3)-8:0;
   lista.push({y:y/T,z:1,d:()=>{ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();const pq=(TAM[e.esp]||3)<=1.5,k=Math.max((TAM[e.esp]||3)/3,.7),w=img.width*k/2,h=img.height*k/2;ctx.ellipse(x+16-cam.x,y+29-cam.y,11*Math.min(1.2,k),3,0,0,7);ctx.fill();if(pq){ctx.save();ctx.shadowColor="rgba(255,236,170,.95)";ctx.shadowBlur=4}pintaFino(ctx,img,x+16-w/2-cam.x,y+32-h-cam.y+fly,w,h);if(pq)ctx.restore(); // bichos pequeños (ratas, zumbasangres): más grandes y con halo claro (T49)
    if(0){ctx.fillStyle="#1a1410";ctx.fillRect(x+22-cam.x,y-cam.y+2,13,9);ctx.fillStyle="#f6e39a";ctx.font="8px monospace";ctx.fillText("×"+e.grupo,x+23-cam.x,y+9-cam.y)}}})}
  else{const o=e.tipo==="pj"?miAspecto():e.tipo==="jugador"?(e.a||aspectoPJ(E.pj)):e.tipo==="vecino"?e.a:NPCS[e.id].a;const paso=e.mov?(Math.floor(Math.min(.999,e.mov.t)*2)+1+(e.x+e.y)%2*0)%3||1:0;
   const anim=(e.tipo==="pj"||e.tipo==="jugador")&&e.mov?((e.tipo==="pj"?corriendo():e.corre)?"c":"a")+((Math.floor(Math.min(.999,e.mov.t)*4)+(e.x+e.y)%2*4)%8):null; // 8 cuadros cada 2 casillas
   const img=spritePJ(o,e.dir,e.mov?((e.x+e.y)%2?1:2):0,anim);
   lista.push({y:y/T,z:1,d:()=>{if(e.recibe)luzDon(x+16-cam.x,y+14-cam.y,e.recibe);if(e===jugador)pintaSubida(ctx,subiendo,"detras",x+16-cam.x,y+30-cam.y);ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.ellipse(x+16-cam.x,y+30-cam.y,10,3,0,0,7);ctx.fill();dib(ctx,img,x-cam.x,y-8-cam.y-alturaSalto(mapa,e));if(e===jugador)pintaSubida(ctx,subiendo,"delante",x+16-cam.x,y+30-cam.y);if(e.tipo==="jugador")etiquetaJ(e,x-cam.x,y-cam.y);if(e.tipo==="npc"){const m=e.visita===1?"?":marcaDe(e.id);if(m)marcaHist(x-cam.x,y-cam.y,m)}}})}});
 lista.sort((a,b)=>a.y-b.y||a.z-b.z).forEach(o=>o.d());
 {const sc=antesDelRito()&&sauceAqui(),pu=sc?{x:sc.x,y:sc.y-3}:E.guia&&E.mapa===ALDEA.centro&&mapa.puertas.find(p=>p.destino===E.guia);if(pu){const bote=Math.round(Math.sin(reloj*5)*4);
  let ax=pu.x*T+16-cam.x,ay=pu.y*T-58-cam.y+bote,ang=0;const M=34;
  if(ax<M||ax>W-M||ay<M||ay>H-M){const cx=W/2,cy=H/2,dx=ax-cx,dy=ay-cy,k=Math.min((W/2-M)/Math.abs(dx||1),(H/2-M)/Math.abs(dy||1));ax=cx+dx*k;ay=cy+dy*k;ang=Math.atan2(dy,dx)-Math.PI/2}
  ctx.save();ctx.translate(ax,ay);ctx.rotate(ang);
  ctx.fillStyle="#1a1410";ctx.beginPath();ctx.moveTo(-11,-2);ctx.lineTo(11,-2);ctx.lineTo(0,13);ctx.fill();ctx.fillRect(-6,-16,12,15);
  ctx.fillStyle="#f6d860";ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(8,0);ctx.lineTo(0,10);ctx.fill();ctx.fillRect(-4,-14,8,14);ctx.restore()}}
 // luz de noche
 const f=fecha(E.min);const os=mapa.penumbra?Math.max(mapa.penumbra,oscuridad(f.h,f.m)*.6):mapa.interior?Math.min(.25,oscuridad(f.h,f.m)*.4):oscuridad(f.h,f.m),raza=RAZAS[E.pj.raza]||{}; // elfo y tiflin ven más (RAZAS, datos.js)
 if(os>0){lctx.globalCompositeOperation="source-over";lctx.clearRect(0,0,W,H);lctx.fillStyle=`rgba(${mapa.tinte||"12,16,42"},${os*(raza.vista||1)})`;lctx.fillRect(0,0,W,H);
  lctx.globalCompositeOperation="destination-out";
  const fl=1+Math.sin(reloj*9)*.04;
  [...mapa.luces,[jx+16,jy+12,raza.radio||46],...tironLuces(),...(subiendo?[[jx+16,jy+12,70*subiendo.entra*subiendo.fin+1]]:[])].forEach(([x,y,r])=>{const g=lctx.createRadialGradient(x-cam.x,y-cam.y,2,x-cam.x,y-cam.y,r*fl);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");lctx.fillStyle=g;lctx.fillRect(x-cam.x-r*1.2,y-cam.y-r*1.2,r*2.4,r*2.4)});
  ctx.drawImage(luzCv,0,0,W,H);
  ctx.globalCompositeOperation="lighter";mapa.luces.forEach(([x,y,r])=>{const g=ctx.createRadialGradient(x-cam.x,y-cam.y,1,x-cam.x,y-cam.y,r*.6);g.addColorStop(0,`rgba(255,170,60,${os*.35})`);g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.fillRect(x-cam.x-r,y-cam.y-r,r*2,r*2)});ctx.globalCompositeOperation="source-over"}
 climaAire(ctx,mapa,tiempo,W,H,cam,reloj); // lluvia, nieve, niebla… (clima.js)
 // brillo en los sitios donde aún se puede pescar hoy (azul) y en lo que queda por encontrar (dorado, explorar.js): va después de la noche para que se vea a oscuras
 mapa.dibujables.forEach(({o})=>{const hz=hallazgoPend(E,o)||sucesoPend(o)||mazmorraPend(E,o),c=hz?"255,205,90":"90,215,255";if(!hz&&!sitioPesca(E,o))return;const bx=o.x*T+16-cam.x,by=o.y*T+14-cam.y;if(bx<-40||by<-40||bx>W+40||by>H+40)return;
  const p=.6+.2*Math.sin(reloj*3+o.x),g=ctx.createRadialGradient(bx,by,2,bx,by,30);g.addColorStop(0,`rgba(${c},${p})`);g.addColorStop(.5,`rgba(${c},${p*.4})`);g.addColorStop(1,`rgba(${c},0)`);
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.fillStyle=g;ctx.fillRect(bx-30,by-30,60,60);ctx.restore();
  for(let i=0;i<4;i++){const t=(reloj*.6+i/4+o.x*.37)%1,k=Math.round(Math.sin(t*Math.PI)*4),x=Math.round(bx-15+(i*11+o.y*5)%30),y=Math.round(by+12-t*30);ctx.fillStyle="#f2fdff";ctx.fillRect(x-k,y,k*2+1,1);ctx.fillRect(x,y-k,1,k*2+1)}});
 // fuego animado
 mapa.dibujables.forEach(({o,a})=>{if(!a.fuego)return;const x=o.x*T+a.ox+a.fuego[0]-cam.x,y=o.y*T+a.oy+a.fuego[1]-cam.y;for(let i=0;i<6;i++){const h=4+((reloj*12+i*3)%6);ctx.fillStyle=i%2?"#f6b04a":"#e0602a";ctx.fillRect(x-9+i*3,y-h,2,h)}});
 pintaSubida(ctx,subiendo,"rotulo",jx+16-cam.x,jy+30-cam.y);
}
let pausaHasta=0,quieto=0,giro=0,andando=false,toque=null;const T_GIRO=.16; // lo que hay que mantener una dirección nueva para que, además de girar, camine
let PAUSA_RED=null,MULTI_EP=null; // pausa del multijugador: nadie se mueve mientras alguien se reconecta
// El reloj solo se para en el título, con el menú (Esc) abierto jugando a solas, en las cinemáticas, con la partida en pausa en red
// y mientras descansas o duermes (esos ya suman sus horas).
const relojCorre=()=>!TITULO&&!PAUSA_RED&&!MJ.des&&!(bloqueo&&bloqueo.pausa)&&!document.querySelector(".cine");
function bucle(t){requestAnimationFrame(bucle);if(PROBADOR||mapa&&!E)return;const dt=Math.min(.1,(t-ultimoT)/1000||0);ultimoT=t;reloj+=dt;frAgua=Math.floor(reloj*2)%3;
 if(bloqueo||tapaArte||TITULO||PAUSA_RED){pausaHasta=reloj+.8;toque=null;andando=false}
 if(E&&mapa&&!TITULO&&!PAUSA_RED)ents.forEach(e=>{if(e.tipo==="jugador"||e.ajeno)mjAndar(e,dt)}); // los demás siguen andando aunque tengas un menú abierto
 if(E&&mapa&&!bloqueo&&!TITULO&&!PAUSA_RED){
  if(jugador.mov){jugador.mov.t+=dt/((corriendo()?T_PASO.correr:T_PASO.caminar)*(jugador.mov.ritmo||1));if(jugador.mov.t>=1)jugador.mov=null}
  if(!jugador.mov&&antesDelRito())llegarAlSauce();
  if(!jugador.mov&&!bloqueo){const h=teclas.arriba?"arriba":teclas.abajo?"abajo":teclas.izq?"izq":teclas.der?"der":null,d=h||toque;toque=null;
   if(d){ruta=[];
    // pulsación corta: solo gira; si la tecla sigue apretada (o ya mirabas hacia ahí) camina. Andando se cambia de rumbo sin parar.
    if(jugador.dir!==d){jugador.dir=d;giro=andando?0:reloj+T_GIRO;if(!h)giro=Infinity}else if(!h)giro=0;
    if(reloj>=giro){andando=true;intentarPaso(d)}else if(!h)giro=0}
   else if(andando=false,giro=0,ruta.length){const s=ruta.shift();if(s.startsWith("mirar:")){jugador.dir=s.slice(6);interactuar()}else if(!intentarPaso(s))ruta=[]}}
  ents.forEach(e=>{if(e.tipo==="npc"&&e.mov&&!e.ajeno){e.mov.t+=dt/.3;if(e.mov.t>=1)e.mov=null}});
  moverMonstruos(reloj<pausaHasta||!$("aviso").hidden?0:dt);moverNPCs(reloj<pausaHasta||!$("aviso").hidden?0:dt);if(window.animales)animales(reloj<pausaHasta||!$("aviso").hidden?0:dt,{mapa,jugador,ents,solidosDe,id:E.mapa});
 }
 if(E&&mapa&&relojCorre()){quieto+=dt*RITMO_RELOJ;if(quieto>=1){pasar(quieto);quieto=0}}
 dibujar()}

// ---------- entrada ----------
const TECLA={ArrowUp:"arriba",KeyW:"arriba",ArrowDown:"abajo",KeyS:"abajo",ArrowLeft:"izq",KeyA:"izq",ArrowRight:"der",KeyD:"der"};
addEventListener("keydown",e=>{if(e.target.closest("input,textarea,select")||tapaArte)return;if(bloqueo){if(bloqueo.cerrable&&(e.code==="Escape"||bloqueo.lectura&&e.code==="KeyE"&&!e.repeat))cerrarModal();return}
 if(e.code==="Escape"&&E){abrirOpciones();return}
 if(e.key==="Shift")teclas.correr=1;if(TECLA[e.code]){teclas[TECLA[e.code]]=1;if(!e.repeat)toque=TECLA[e.code];e.preventDefault()}if(e.code==="KeyE"||e.code==="Space"){interactuar();e.preventDefault()}});
addEventListener("keyup",e=>{if(e.key==="Shift")teclas.correr=0;if(TECLA[e.code])teclas[TECLA[e.code]]=0});
addEventListener("blur",()=>teclas={});
// controles táctiles: cruceta y botón de acción (solo se ven en pantallas táctiles, ver CSS #tactil)
$("vista").insertAdjacentHTML("beforeend",`<div id="tactil"><div class="cruz">${[["arriba","▴"],["izq","◂"],["der","▸"],["abajo","▾"]].map(([d,t])=>`<button data-dir="${d}" aria-label="Mover ${d}">${t}</button>`).join("")}</div><button id="tAccion" aria-label="Hablar o interactuar">Usar</button><button id="tCorrer" aria-pressed="false" aria-label="Correr">Correr</button><button id="tOpc" aria-label="Opciones">Menú</button></div>`);
document.querySelectorAll("[data-dir]").forEach(b=>{const d=b.dataset.dir;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);teclas[d]=1;toque=d};b.onpointerup=b.onpointercancel=()=>{teclas[d]=0}});
$("tAccion").onclick=()=>{if(!bloqueo)interactuar()};
// opciones del teléfono: tipo de mando y correr (se guardan aparte de la partida)
const OPC_K="vado_opciones";let opc={mando:"cruceta",correr:0,autoUnir:0};try{Object.assign(opc,JSON.parse(localStorage.getItem(OPC_K)||"{}"))}catch(e){}
function aplicarOpc(){document.body.classList.toggle("solo-tap",opc.mando==="tap");$("tCorrer").setAttribute("aria-pressed",!!opc.correr);try{localStorage.setItem(OPC_K,JSON.stringify(opc))}catch(e){}}
aplicarOpc();
// PC con pantalla ancha: los menús pasan a una columna a la izquierda, fuera del mapa.
{document.body.classList.add("lateral");document.querySelector(".cuerpo").prepend($("dock"))}
$("vista").insertAdjacentHTML("beforeend",`<div id="zoom"><button data-z="1" aria-label="Acercar" title="Acercar (+)">+</button><button data-z="-1" aria-label="Alejar" title="Alejar (−)">−</button></div>`);
function zoom(d){opc.zoom=Math.max(.5,Math.min(3,+((opc.zoom||1)+d*.25).toFixed(2)));aplicarOpc();ajustarTamano()}
document.querySelectorAll("#zoom [data-z]").forEach(b=>b.onclick=()=>zoom(+b.dataset.z));
// Pantalla completa: botón junto al zoom y tecla F. Si no se puede (programa de Windows, página incrustada), solo avisa.
function pantallaCompleta(){const no=()=>aviso("Aquí no se puede poner en pantalla completa."),d=document;
 try{const p=d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen();if(p&&p.catch)p.catch(no)}catch(e){no()}}
$("zoom").insertAdjacentHTML("beforeend",`<button id="btnCompleta" aria-label="Pantalla completa" title="Pantalla completa (F)">⛶</button>`);
$("btnCompleta").onclick=e=>{e.currentTarget.blur();pantallaCompleta()};
addEventListener("keydown",e=>{if(e.code==="KeyF"&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!(e.target.closest&&e.target.closest("input,textarea,select,[contenteditable]")))pantallaCompleta()},true);
addEventListener("keydown",e=>{if(!E||bloqueo||e.target.closest("input,textarea"))return;if(e.key==="+"||e.key==="=")zoom(1);if(e.key==="-")zoom(-1)});
$("tCorrer").onclick=()=>{opc.correr=opc.correr?0:1;aplicarOpc()};
// Clic derecho sin «Copiar imagen» ni «Guardar imagen»; en los cuadros de texto sigue saliendo el menú normal.
addEventListener("contextmenu",e=>{if(!(e.target.closest&&e.target.closest('textarea,[contenteditable]:not([contenteditable="false"]),input:not([type=radio],[type=checkbox],[type=range],[type=button],[type=submit],[type=file])')))e.preventDefault()});
function abrirOpciones(){const b=(k,t)=>`<button data-mando="${k}"${opc.mando===k?' aria-pressed="true"':' class="sec" aria-pressed="false"'}>${t}</button>`;
 abrirModal(`<h2>Menú</h2><div class="botones"><button id="opcOk">Volver al juego</button><button id="opcMenu" class="sec">Guardar y salir al menú principal</button></div>${E.multi?`<p class="nota">Juegas en grupo: si sales, los demás se quedan en pausa hasta que vuelvas con «Continuar».</p>`:""}<h3>Controles</h3><div class="botones">${b("cruceta","Cruceta y botones")}${b("tap","Solo tocar la pantalla")}</div>
  <p class="nota">Con «solo tocar», toca el suelo para caminar y toca a una persona o una puerta para hablar o entrar. El botón «Correr» sigue a la vista en los dos modos.</p><details><summary>Botones del mando</summary>${MANDO_AYUDA}</details><h3>Combates en grupo</h3><label class="op-auto"><input type="checkbox" id="opcAuto"${opc.autoUnir?" checked":""}> Unirse automáticamente a combates de aliados</label><p class="nota">En multijugador. Si está apagada, abajo verás qué aliados pelean y podrás entrar al próximo turno.</p><h3>Descanso</h3><div class="botones"><button id="opcDescanso" class="sec">Descansar (tecla Z)</button></div><p class="nota">Junto a una fogata, una tienda de campaña, una chimenea o en tu casa, sin monstruos cerca. Gasta comida: cuanto mejor y más abundante, más horas descansas (2 el corto, hasta 8 el largo).</p><h3>Animaciones</h3><div class="botones"><button id="opcAnim" class="sec">Animaciones del Tirón: ${tirSiempre?"siempre":"según tu sistema"}</button></div><h3>Partida</h3><div class="botones"><button id="opcCambiar" class="sec">Cambiar de personaje</button><button id="opcExportar" class="sec">Exportar partida</button></div><p class="nota">«Cambiar de personaje» guarda esta partida para seguirla luego y te deja crear otro o continuar uno guardado.</p>`,true);$("opcMenu").onclick=volverAlMenu;$("opcExportar").onclick=()=>{guardar();exportarPartida(E,abrirOpciones)};$("opcCambiar").onclick=abrirPartidas;$("opcDescanso").onclick=()=>{cerrarModal();abrirDescanso()};$("opcAnim").onclick=()=>{tirSiempre=!tirSiempre;try{localStorage.setItem("tirSiempre",tirSiempre?"1":"0")}catch(e){}abrirOpciones()};
 $("modal").querySelectorAll("[data-mando]").forEach(x=>x.onclick=()=>{opc.mando=x.dataset.mando;aplicarOpc();abrirOpciones()});$("opcAuto").onchange=e=>{opc.autoUnir=e.target.checked?1:0;aplicarOpc()};$("opcOk").onclick=cerrarModal;if(!E||!E.multi)bloqueo.pausa=true}
$("tOpc").onclick=()=>{if(!bloqueo)abrirOpciones()};
// Vuelve a la pantalla de título. Solo: se abre encima, sin recargar (en el creador no se pierde lo elegido). En red hay que salir de la sala.
function volverAlMenu(){if(PRUEBA)return location.reload();if(MULTI||E&&E.multi)return salirMulti();guardar();cerrarModal();$("aviso").hidden=true;mostrarTitulo()}
$("crMenu").onclick=volverAlMenu;
cv.addEventListener("click",e=>{if(bloqueo||tapaArte||!mapa)return;const r=cv.getBoundingClientRect();const k=r.width/(cv.width/RES);const tx=Math.floor(((e.clientX-r.left)/k+cam.x)/T),ty=Math.floor(((e.clientY-r.top)/k+cam.y+8)/T);
 const sal=mapa.salidas.find(s=>tx>=s.x&&tx<s.x+s.w&&ty>=s.y&&ty<s.y+s.h);
 ruta=bfs(tx,ty);if(sal&&!mapa.interior&&!sal.arco){const d=sal.y===0?"arriba":sal.y>=mapa.h-1?"abajo":sal.x===0?"izq":"der";ruta.push(d)}
 if(mapa.interior&&sal)ruta.push("abajo");
 const pu=mapa.puertas.find(p=>p.x===tx&&p.y===ty);if(pu){ruta=bfs(tx,ty);}});

// ---------- ventanas ----------
function abrirModal(html,cerrable){bloqueo={cerrable};teclas={};$("modal").className="";$("modal").innerHTML=html;$("capa").hidden=false;const b=$("modal").querySelector("button,textarea,input");b&&b.focus()}
function cerrarModal(){charla=null;sucesoAbierto="";$("modal").className="";const leido=bloqueo&&bloqueo.lectura;bloqueo=null;$("capa").hidden=true;$("modal").innerHTML="";if(leido)refrescarMapa()}
$("capa").addEventListener("click",e=>{if(e.target.id==="capa"&&bloqueo&&bloqueo.cerrable)cerrarModal()});
let tAviso;function aviso(t,larga){const a=$("aviso");a.textContent=t;a.hidden=false;clearTimeout(tAviso);tAviso=setTimeout(()=>a.hidden=true,larga?6000:3500)}
// Textos de los objetos del mapa: se quedan hasta que el jugador pulsa el botón (A en el mando).
function leer(lineas){abrirModal(`${lineas.map(t=>`<p>${esc(t)}</p>`).join("")}<div class="botones"><button id="ok">Continuar</button></div>`,1);bloqueo.lectura=1;$("ok").onclick=cerrarModal}
// Mensaje flotante de recompensas, encargos nuevos y demás notas del juego; se apilan y no los pisa un aviso corriente.
function flotante(t,sello){let c=$("premios");if(!c){c=document.createElement("div");c.id="premios";c.setAttribute("role","status");document.body.append(c)}
 const p=document.createElement("p");p.textContent=sello?`${sello}: ${t}`:t;c.append(p);while(c.children.length>6)c.firstChild.remove();setTimeout(()=>p.remove(),9000)}
// ---------- conversación con NPCs (motor, sin IA): saludo, opciones, historias, servicios y encargos ----------
let charla=null; // conversación abierta: {id, ocupado, rechazos}
const nuevaRel=()=>({confianza:0,recuerdos:[],promesas:[],favores:[]});
// ---------- T08: compañeros sin IA ----------
// Un NPC que luche se ofrece a acompañarte, al final de una charla, si te tiene confianza y (los mayores) le hiciste un favor, o por la historia. Nadie entra solo en el grupo.
// Te sigue por el mapa y pelea con las habilidades de su clase. Cómo crece, qué sabe hacer y cómo decide está en companeros.js; «nivel» o «crece» dicen si ya llegó a su límite.
const COMPANEROS={
 urga:{conf:4,favor:1,crece:[6,35],si:"—Hmm. Cazar contigo… vale. Pero yo elijo el camino.",no:"—No te conozco lo bastante para cargar con tu espalda.",favor:"—Hazme un favor primero y hablamos.",adios:"—Cada uno por su lado. Vuelvo a mis árboles."},
 hagen:{conf:4,favor:1,nivel:24,si:"—Tengo una tarde libre. No te acostumbres.",no:"—Todavía no sé si aguantas un trabajo de verdad.",favor:"—Cumple un encargo del gremio y lo hablamos.",adios:"—Hasta aquí. Tengo papeles que firmar."},
 brokk:{conf:4,favor:1,nivel:18,si:"—Hmpf. Llevaré el martillo. Que se enteren los lobos.",no:"—Hmpf. Ni te conozco, ni te debo nada.",favor:"—Tráeme un trabajo hecho y hablamos de caminos.",adios:"—Mi yunque se enfría. Me vuelvo."},
 pip:{conf:3,si:"—¡Claro que voy! Los del Rito tenemos que apoyarnos.",no:"—Mmm… ¿y si primero nos conocemos un poco más?",adios:"—Vale, vuelvo al pueblo. ¡Me cuentas luego!"},
 teo:{conf:3,si:"—Voy contigo. Alguien tiene que vigilarte la espalda.",no:"—Todavía no me fío tanto de ti.",adios:"—Me vuelvo. Si me necesitas, ya sabes dónde estoy."},
 mirelle:{conf:3,si:"—Iré contigo. Con calma y con cuidado, ¿eh?",no:"—Aún no estoy segura de ti, perdona.",adios:"—Gracias por cuidar de mí. Me vuelvo a mis cosas."},
 varo:{conf:3,si:"—Si es por una buena causa, cuenta conmigo.",no:"—No te conozco bien. Quizá más adelante.",adios:"—Vuelvo al templo. Que Aurel te guíe."},
 ...juntarAldeas("companeros")}; // los de las demás aldeas van en su ficha, con su clase en «clase» (como en COMP_CLASE)
const CONF_COMPANERO=id=>(E.relaciones[id]||{confianza:0}).confianza;
const FAVOR_HECHO=id=>{const R=E.relaciones[id]||{};return R.favor||(R.recuerdos||[]).some(t=>/Cumpli/.test(t))||(R.favores||[]).length>0};
// ---------- Grupos: hasta 4 contando al líder; el tamaño crece con el nivel (5→2, 10→3, 15→4) ----------
const TAM_GRUPO_MAX=4; // los compañeros de historia los decide Alvaro (companeroHistoria en la ficha de la aldea natal)
// Lo que ganan los enemigos, [Vida, daño], por cada compañero: un jugador pesa más que un vecino, que pega y aguanta menos. Medido con herramientas/simular_grupo.js (niveles 1 a 20).
const ESCALA_NPC={todos:[.85,.5],juncia:[.9,1],corteza:[.9,.65],engendro:[.9,.65]},ESCALA_JUG={todos:[1,.72],juncia:[1,1.1],engendro:[1,.9],cierzo:[1.3,1],llavero:[1.3,1],pico_pelado:[1,1],capitan_peaje:[1,1],sierpe_esclusa:[1,1]};
// Ajusta Vida y daño del enemigo a los compañeros que hay ahora. m.esc = lo ya aplicado, así que se puede repetir cuando entra alguien o llegan refuerzos.
function escalarGrupo(m,alis){alis=alis.filter(a=>!a.mascota); // la mascota no hace más fuertes a los enemigos
 const e=[1,1],x=m.esc||e;m.esc=alis.reduce((s,a)=>{const T=a.hum?ESCALA_JUG:ESCALA_NPC,[v,d]=T[m.esp]||T.todos,k=a.pesa||1;return[s[0]+v*k,s[1]+d*k]},e);
 const f=m.esc[0]/x[0];m.vidaMax=Math.round(m.vidaMax*f);m.vida=Math.round(m.vida*f);m.dm=(m.dm||1)*m.esc[1]/x[1]}
const tamGrupoNivel=N=>N>=15?4:N>=10?3:N>=5?2:1;
function grupoIds(){if(E.companero){E.grupo=[...(E.grupo||[]),E.companero.id];E.companero=null} // migra partidas con un único compañero (T08)
 return E.grupo=(E.grupo||[]).filter((id,i,a)=>COMPANEROS[id]&&NPCS[id]&&a.indexOf(id)===i)}
const enGrupo=id=>grupoIds().includes(id);
const cupoGrupo=()=>Math.min(TAM_GRUPO_MAX,tamGrupoNivel(E.pj.nivel))-(E.multi?E.multi.n:1)-grupoIds().length; // plazas libres (los jugadores humanos ocupan plaza) de compañeros
const RAR_EQ=["Común","Poco común","Raro","Épico","Legendario"];
const equipoDe=id=>Object.values((E.equipoNPC||{})[id]||{});
// Clase de cada compañero (la historia es de Alvaro: aquí solo hay una propuesta). La subclase se muestra desde el nivel 10, como en el jugador.
const COMP_CLASE={urga:{c:"explorador",arma:"arco",arm:"cuero"},hagen:{c:"guerrero",sub:"Veterano de Frontera",arma:"espada",arm:"malla"},brokk:{c:"custodio",sub:"Baluarte",arma:"maza",arm:"malla"},
 pip:{c:"bardo",sub:"Juglar de Estandarte",arma:"daga",arm:"tela"},teo:{c:"guerrero",sub:"Primer Brazo",arma:"espada",arm:"cuero"},mirelle:{c:"mago",sub:"Escuela de la Guarda",arma:"baculo",arm:"tela"},varo:{c:"clerigo",sub:"Llama del Hogar",arma:"maza",arm:"tela"},
 ...Object.fromEntries(Object.entries(juntarAldeas("companeros")).map(([id,c])=>[id,c.clase]))};
const claseDe=id=>(COMP_CLASE[id]||{c:"guerrero"}).c;
// Nivel de cada compañero. E.compas[id] = {n, xp, d}; quien ya iba en el grupo en una partida anterior sigue con tu nivel.
const diaHoy=()=>fecha(E.min).diaAbs;
const nivelDe=id=>nivelCompa(COMPANEROS[id],(E.compas||{})[id],E.pj.nivel,diaHoy(),enGrupo(id));
const estadoCompa=id=>{const M=E.compas=E.compas||{};return M[id]=M[id]||{n:nivelDe(id),xp:0,d:diaHoy()}};
const muyFuerte=id=>nivelDe(id)>E.pj.nivel+COMPA.margen;
// Su ficha con lo suyo y los regalos que le sirvan. Si es mucho más fuerte que tú, pelea sin pasarse del margen.
const nivelPelea=id=>Math.min(nivelDe(id),E.pj.nivel+COMPA.margen);
function fichaDe(id,n=nivelDe(id)){return vestirCompa(fichaCompa(id,COMP_CLASE[id]||{c:"guerrero",arma:"espada",arm:"cuero"},n,NPCS[id].a.raza,NPCS[id].nombre,!!COMPANEROS[id].nivel),(E.equipoNPC||{})[id])}
const combatienteCompanero=id=>combatienteCompa(fichaDe(id,nivelPelea(id)),id,nivelPelea(id)-E.pj.nivel);
// Al ganar un combate. Devuelve las frases de quienes suben de nivel.
function entrenarGrupo(ids,xp){return ids.flatMap(id=>{const s=estadoCompa(id),n0=s.n,antes=fichaDe(id).hab;if(!entrenarCompa(COMPANEROS[id],s,xp,E.pj.nivel))return[];
 const sabe=Object.keys(fichaDe(id).hab).filter(h=>!antes[h]&&HAB[h]).map(h=>HAB[h].nombre);return[`${primerNombre(id)} sube al nivel ${s.n}${sabe.length?` y aprende ${sabe.join(", ")}`:""}${s.n>=crecimiento(COMPANEROS[id])[1]?". Ha llegado a su límite":""}.`]})}
const ponerCerca=id=>{let e=ents.find(x=>x.tipo==="npc"&&x.id===id);const t=casillaCercaDelJugador(e||null)||[jugador.x,jugador.y+1];
 if(!e){e=npcNuevo(id,t[0],t[1],"abajo");ents.push(e)}else{e.x=t[0];e.y=t[1];e.px=t[0]*T;e.py=t[1]*T;e.mov=null}e.sol=0;e.ruta=[]};
// Se ofrecen ellos (Alvaro, 24-12): no hay botón para invitar y nadie entra en el grupo sin una charla y tu sí.
// El de tu historia se ofrece en cuanto cabe en el grupo (nivel 5), y si no le has hablado, viene él a buscarte (visitaBuscar).
const porHistoria=id=>!E.histGrupo&&E.pj.nivel>=5&&!grupoIds().length&&id===(ALDEAS[E.aldea]||ALDEA).companeroHistoria&&CONF_COMPANERO(id)>=0;
// Querría ir contigo (te tiene confianza) y hay sitio; quiereVenir mira además que no sea demasiado fuerte para tu grupo.
function seFia(id){const C0=COMPANEROS[id];if(!C0||enGrupo(id)||(E.escolta&&E.escolta.id===id)||mjCompaDe(id)||cupoGrupo()<=0)return false;
 const s=(E.grupoSalio||{})[id];if(s!==undefined&&diaHoy()-s<2)return false;
 return porHistoria(id)||CONF_COMPANERO(id)>=C0.conf&&(!C0.favor||!!FAVOR_HECHO(id))}
const quiereVenir=id=>seFia(id)&&!muyFuerte(id);
const respuestaCompania=id=>opciones([["Ven conmigo",()=>unirCompania(id)],["Ahora no",()=>{linea("yo","Ahora no. Otro día.");opciones(opcionesBase(id))}]]);
// Al despedirte: la primera vez (y luego cada 3 días) lo saca el NPC; devuelve true si la charla sigue.
function proponeCompania(id,llega){const d=fecha(E.min).diaAbs,P=E.grupoPropuso=E.grupoPropuso||{};
 if(seFia(id)&&muyFuerte(id)){const D=E.compaEspera=E.compaEspera||{};if(D[id])return false;D[id]=1; // lo dice una sola vez
  linea(id,`—Iría contigo, pero a mi paso te llevaría a sitios que aún no puedes pisar. Cuando llegues al nivel ${nivelDe(id)-COMPA.margen}, vuelve y salimos.`);opciones(opcionesBase(id));guardar();return true}
 if(!quiereVenir(id)||P[id]!==undefined&&d-P[id]<3)return false;P[id]=d;
 linea(id,porHistoria(id)?`${llega?`${primerNombre(id)} viene a buscarte`:`Antes de que te vayas, ${primerNombre(id)} te detiene`}: lleva tiempo pensándolo y quiere salir a explorar y entrenar contigo.`:`Antes de que te vayas, ${primerNombre(id)} te detiene: quiere acompañarte en tu próxima salida.`);
 respuestaCompania(id);guardar();return true}
function unirCompania(id){if(!quiereVenir(id))return opciones(opcionesBase(id));
 const R=E.relaciones[id]=E.relaciones[id]||nuevaRel(),historia=porHistoria(id);linea("yo","Ven conmigo.");
 estadoCompa(id).n=nivelDe(id);E.grupo=[...grupoIds(),id];(E.grupoDesde=E.grupoDesde||{})[id]=fecha(E.min).diaAbs;R.recuerdos=[...(R.recuerdos||[]),"Se unió a tu grupo"].slice(-8);
 if(historia){E.histGrupo=1;cambiarRel(id,1,"Se ofreció a acompañarte")}
 linea(id,COMPANEROS[id].si);const e=ents.find(x=>x.tipo==="npc"&&x.id===id);if(e){e.sol=0;e.ruta=[]}aviso(`${primerNombre(id)} se une al grupo.`);
 pasar(TIEMPO.charla);guardar();actualizarHUD();opciones(opcionesBase(id))}
// Si ya lo propuso y le diste largas, el tema queda al final de la charla.
const opcionPendiente=id=>(E.grupoPropuso||{})[id]!==undefined&&quiereVenir(id)?[["Sobre lo de venir conmigo…",()=>{linea(id,`${primerNombre(id)} sigue queriendo acompañarte.`);respuestaCompania(id)}]]:[];
// El equipo que le das es un regalo: se lo queda aunque os separéis y nunca te pide nada a cambio. Si lo quieres de vuelta, se lo pides tú (una pieza, r, o todo).
function pedirEquipo(id,r){const q=(E.equipoNPC||{})[id]||{};let n=0;for(const k of r?[r]:Object.keys(q))if(q[k]&&aBolsa(E.pj,q[k])){delete q[k];n++}
 if(n)aviso(`${primerNombre(id)} te devuelve ${n>1?n+" piezas":"una pieza"}.`);if(r?q[r]:equipoDe(id).length)aviso("Tu bolsa está llena: no te cabe todo lo que le regalaste.",1);guardar();actualizarPanel();return n}
function despedirCompania(id){linea("yo","Aquí nos separamos. Gracias por la ayuda.");linea(id,COMPANEROS[id].adios);estadoCompa(id).d=diaHoy();E.grupo=grupoIds().filter(x=>x!==id);
 const e=ents.find(x=>x.tipo==="npc"&&x.id===id);if(e){e.sol=1;e.ruta=[]}aviso(`${primerNombre(id)} vuelve a lo suyo.`);
 pasar(TIEMPO.charla);guardar();actualizarHUD();opciones(opcionesBase(id))}
// Ventana encima de la charla; «Volver» regresa a ella.
function sobreCharla(html){const M=$("modal"),ch=M.querySelector(".ch-esc"),cls=M.className;let d=M.querySelector(".cp-ventana");
 if(!ch){abrirModal(`<div class="cp-ventana">${html}</div>`,1);d=M.querySelector(".cp-ventana")}else{if(!d){d=document.createElement("div");d.className="cp-ventana";d.dataset.cls=cls;M.append(d)}ch.style.display="none";M.className="";d.innerHTML=html}
 M.classList.add("ancho");d.querySelectorAll("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
 const cierra=()=>{if(!ch)return cerrarModal();M.className=d.dataset.cls;d.remove();ch.style.display="";const b=$("serv")&&$("serv").querySelector("button");if(b)b.focus()};
 d.querySelector(".cp-volver").onclick=cierra;return d}
// Con las flechas se pasa de un cuadro a otro; al señalar uno (ratón, flechas o mando) se ve su información.
function rejillaCompa(d,sel,ver){const l=[...d.querySelectorAll(sel)];l.forEach(b=>{b.onfocus=b.onclick=()=>{l.forEach(x=>x.classList.toggle("sel",x===b));ver(b)}});
 d.onkeydown=e=>{const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];if(!v)return;e.preventDefault();const todos=[...d.querySelectorAll("button:not(:disabled)")],a=document.activeElement,c=x=>{const q=x.getBoundingClientRect();return[q.left+q.width/2,q.top+q.height/2]};
  if(!todos.includes(a))return todos[0]&&todos[0].focus();const[x0,y0]=c(a);let m=1/0,b=null;for(const t of todos){const[x,y]=c(t),av=(x-x0)*v[0]+(y-y0)*v[1],la=Math.abs((x-x0)*v[1])+Math.abs((y-y0)*v[0]);if(av>4&&av+la*3<m){m=av+la*3;b=t}}if(b)b.focus()};
 return l}
const cabPieza=(it,nota="")=>`<div class="det-cab"${rarAttr(it)}><canvas class="ico grande" width="32" height="32" data-i="${icoK(it)}"></canvas><div><h3>${esc(it.nombre)}</h3><p class="nota">${RANURAS[it.ranura==="anillo"?"anillo1":it.ranura]}${it.dosManos?" (dos manos)":""} · ${it.rareza} · nivel ${it.nivel||1}${nota}</p></div></div>`;
const pintaDet=(d,html)=>{const t=d.querySelector(".detalle");t.innerHTML=html;t.querySelectorAll("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0))};
function ofrecerEquipo(id){const pj=fichaDe(id),l=E.pj.inventario.filter(i=>i.ranura&&i.tipo!=="no"),nom=esc(primerNombre(id));
 const d=sobreCharla(`<h2>Regalar equipo a ${nom}</h2><p class="nota">Lo que le des es suyo, también si os separáis. Si algún día lo quieres de vuelta, puedes pedírselo.</p><div class="cp-dos"><div>${cuadrosCat(l,catObjeto,icoK,(it,i)=>`<button class="celda"${rarAttr(it)} data-k="${i}" aria-label="${esc(it.nombre)}"><canvas class="ico" width="32" height="32" data-i="${icoK(it)}"></canvas></button>`,"regalo")||'<p class="nota">No llevas ningún equipo en la bolsa.</p>'}</div><div class="detalle"><p class="nota">Elige un tipo y una pieza para ver qué hace.</p></div></div><div class="botones"><button class="sec cp-volver">Volver</button></div>`);
 activarCats(()=>ofrecerEquipo(id));
 const b=rejillaCompa(d,"[data-k]",b=>{const it=l[+b.dataset.k],no=rechazaPieza(pj,it);
  pintaDet(d,`${cabPieza(it)}<p>${esc(resumenPieza(pj,it))}</p>${no?`<p class="alerta">${esc(no)}</p>`:compaCambios(pj,it)+`<div class="botones"><button id="cpDar">Regalar</button></div>`}`);
  if($("cpDar"))$("cpDar").onclick=()=>darEquipo(id,it)})[0]||d.querySelector("button");b.focus()}
// Qué atributos le cambian con esa pieza.
function compaCambios(pj,it){const p2=conPieza(pj,it),f=ATR.map(k=>[ATR_NOMBRE[k],atrFinal(pj,k),atrFinal(p2,k)]).concat([["Ataque con el arma","arma"],["Fuerza de sus hechizos","hechizo"]].map(([t,k])=>[t,ataquePJ(pj,k),ataquePJ(p2,k)])).filter(([,a,b])=>Math.abs(a-b)>=.05);
 return`<div class="cmp"><h4>Si se lo pone</h4><table>${f.map(([t,a,b])=>`<tr><td>${t}</td><td>${a.toFixed(1)} → ${b.toFixed(1)}</td><td style="color:${b>a?"#7de07a":"#ff7a6a"};font-weight:700">${b>a?"+":"−"}${Math.abs(b-a).toFixed(1)}</td></tr>`).join("")}</table></div>`}
function darEquipo(id,it){const R=E.relaciones[id]=E.relaciones[id]||nuevaRel(),q=(E.equipoNPC=E.equipoNPC||{})[id]=E.equipoNPC[id]||{},bolsa=E.pj.inventario,k=bolsa.indexOf(it),viejo=q[it.ranura];
 if((R.confianza||0)<1)return aviso(`${primerNombre(id)} prefiere no aceptar regalos de alguien a quien apenas conoce.`);
 if(k<0||rechazaPieza(fichaDe(id),it))return;bolsa.splice(k,1);delete it.de;q[it.ranura]=it;if(viejo)bolsa.push(viejo); // un regalo anterior que deja de usar vuelve a ti: ocupa el hueco que acabas de dejar
 E.regaloDia=E.regaloDia||{};if(!it.dado&&E.regaloDia[id]!==diaHoy()){E.regaloDia[id]=diaHoy();cambiarRel(id,2,"Le regalaste buen equipo",1)}it.dado=1; // pedirlo y volver a darlo no vale dos veces
 aviso(`${primerNombre(id)} se pone ${it.nombre}${viejo?` y te devuelve ${viejo.nombre}`:""}.`);guardar();actualizarPanel();ofrecerEquipo(id)}
// Perfil de un compañero: clase, subclase, nivel, lo que sabe hacer y su equipo.
// Figura de cuerpo entero con el equipo a los lados (perfil propio y de los compañeros). eq: piezas por ranura.
// La armadura y las defensas van a la izquierda; armas y joyas, a la derecha. Con ir=true cada pieza puesta abre su detalle.
function figuraEquipoHTML(eq,cv,ir){const hueco=r=>{const dos=r==="secundaria"&&eq.arma&&esDosManos(eq.arma),it=eq[r],n=RANURAS[r],t=it?`${n}: ${it.nombre} (${String(it.rareza).toLowerCase()}, nivel ${it.nivel||1})`:dos?`${n}: ocupada por el arma a dos manos`:`${n}: nada puesto`,
  tag=ir&&it?"button":"div";
  return`<${tag} class="pj-slot${it?" llena":""}"${rarAttr(it)}${it&&ir?` data-eq="${r}"`:""}${tip(t)} aria-label="${esc(t)}">${it?`<canvas class="ico" width="32" height="32" data-i="${icoK(it)}"></canvas>`:""}<small>${dos&&!it?"Dos manos":r==="arma"?"Arma":r==="secundaria"?"Otra mano":n}</small></${tag}>`};
 return`<div class="pj-figura"><div>${["cabeza","cuerpo","manos","pies"].map(hueco).join("")}</div><canvas id="${cv}" class="pj-cuerpo" width="64" height="80"></canvas><div>${["cuello","arma","secundaria","anillo1","anillo2"].map(hueco).join("")}</div></div>`}
function pintarFigura(el,cv,aspecto){const c=$(cv);try{const im=spritePJ(aspecto,"abajo",0);c.width=im.width;c.height=im.height;c.getContext("2d").drawImage(im,0,0)}catch(e){}
 el.querySelectorAll("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0))}
function perfilCompanero(id){const pj=fichaDe(id),n=pj.nivel,C0=COMPANEROS[id],tope=crecimiento(C0)[1],s=(E.compas||{})[id],reg=(E.equipoNPC||{})[id]||{},puesto=r=>pj.equipo[r],guarda=Object.entries(reg).filter(([,it])=>it&&!Object.values(pj.equipo).includes(it));
 const d=sobreCharla(`<h2 class="pf-nom">${esc(NPCS[id].nombre)}</h2><p class="pf-nom">${CLASES[pj.clase].nombre}${pj.subclase?` (${esc(pj.subclase)})`:""} · Nivel ${n}</p>
  <p class="nota pf-nom">${n>=tope?"Ya llegó a su límite: su nivel no cambia.":`${s?s.xp:0} de ${xpSubir(n)} XP para el nivel ${n+1}`}${nivelPelea(id)<n?` Contigo pelea sin pasarse del nivel ${nivelPelea(id)}.`:""}</p>
  <div class="cp-dos"><div>${figuraEquipoHTML(pj.equipo,"pfCv",true)}${guarda.length?`<h3>Regalos que guarda</h3><div class="bolsa">${guarda.map(([r,it])=>`<button class="celda"${rarAttr(it)} data-g="${r}" aria-label="${esc(it.nombre)}"><canvas class="ico" width="32" height="32" data-i="${icoK(it)}"></canvas></button>`).join("")}</div>`:""}</div>
  <div><div class="detalle"><p class="nota">Elige una pieza de su equipo para ver qué hace.</p></div><h3>Sabe hacer</h3><p>${habilidadesDe(pj).map(h=>esc(HAB[h].nombre)+(pj.hab[h]>1?" "+["","","II","III","IV"][pj.hab[h]]:"")).join(", ")}.</p></div></div><div class="botones"><button class="sec cp-volver">Volver</button></div>`);
 pintarFigura(d,"pfCv",NPCS[id].a);
 const b=rejillaCompa(d,"[data-eq],[data-g]",b=>{const it=b.dataset.g?reg[b.dataset.g]:puesto(b.dataset.eq),r=Object.keys(reg).find(k=>reg[k]===it);
  pintaDet(d,`${cabPieza(it,r?" · se lo regalaste tú":"")}<p>${esc(resumenPieza(pj,it))}</p>${r?`<div class="botones"><button class="sec" id="cpPide">Pedirle que te lo devuelva</button></div>`:""}`);
  if(r)$("cpPide").onclick=()=>{pedirEquipo(id,r);perfilCompanero(id)}})[0];if(b)b.focus()}
const opcionesCompania=id=>{if(!COMPANEROS[id]||(E.escolta&&E.escolta.id===id))return[];
 const pide=equipoDe(id).length?[["Pedirle que te devuelva lo que le diste",()=>{if(pedirEquipo(id))linea(id,"—Claro, toma. Me ha venido muy bien.");opciones(opcionesBase(id))}]]:[];
 if(enGrupo(id))return[["Ver su perfil",()=>perfilCompanero(id)],["Ofrecerle equipo",()=>{delete CAT_ABIERTA.regalo;ofrecerEquipo(id)}],...pide,["Aquí nos separamos",()=>despedirCompania(id)]];
 return pide};
// Los compañeros también deciden: tras unos días con el grupo cada uno puede irse; si ya no se fía de ti, se va enseguida.
function irseDelGrupo(id,motivo){estadoCompa(id).d=diaHoy();E.grupo=grupoIds().filter(x=>x!==id);(E.grupoSalio=E.grupoSalio||{})[id]=fecha(E.min).diaAbs;
 const R=E.relaciones[id]=E.relaciones[id]||nuevaRel();R.recuerdos=[...(R.recuerdos||[]),"Dejó tu grupo"].slice(-8);
 const e=ents.find(x=>x.tipo==="npc"&&x.id===id);if(e){e.sol=1;e.ruta=[]}
 const t=`${primerNombre(id)} deja el grupo: ${motivo}.`;aviso(t,1);registrar(t);evento(t)}
function revisarGrupo(){if(!E||!E.pj)return;const d=fecha(E.min).diaAbs;if(E.grupoDia===d)return;E.grupoDia=d;
 for(const id of grupoIds().slice()){const c=(E.relaciones[id]||{}).confianza||0,dias=d-((E.grupoDesde||{})[id]??d);
  if(c<0)irseDelGrupo(id,"ya no se fía de ti");
  else if(dias>=3&&Math.random()<Math.max(.01,.09-.01*c))irseDelGrupo(id,"tiene asuntos propios que atender")}
}
// ---------- T31: misiones de escolta ----------
// Una persona del pueblo (guerrera o no) te pide que la lleves a un sitio. Te sigue; si llegas con ella antes del plazo cobras. Si te derrotan o te pasas del plazo, la misión falla.
// Para añadir otra escolta basta una fila en ESCOLTAS. De momento los enemigos solo te atacan a ti, no a quien escoltas.
const ESCOLTAS={
 fenna:{titulo:"Acompañar a Fenna a la granja",destino:{mapa:"llanos_1",x:8,y:14,r:2,lugar:"la granja de Nilo, en los Campos de Trigo"},horas:4,K:1,nivelMin:1,
  pide:"—Nilo lleva horas en el campo sin comer y esas ratas me dan miedo. ¿Me acompañas con esta cesta hasta la granja, en los Llanos?",gracias:"—¡Qué alivio! Gracias por traerme sana y salva."},
 mirelle:{titulo:"Acompañar a Mirelle al estanque",destino:{mapa:"llanos_2",x:27,y:14,r:2,lugar:"el estanque de los Cerros"},horas:5,K:2,nivelMin:2,
  pide:"—Quiero dibujar el estanque de los Cerros, pero hay jabalíes por ahí. ¿Vendrías conmigo?",gracias:"—Es precioso. Gracias por cuidarme el camino."},
 corvin:{titulo:"Escoltar a Corvin hasta la Torre del Vigía",destino:{mapa:"llanos_3",x:33,y:13,r:2,lugar:"la Torre del Vigía"},horas:8,K:3,nivelMin:3,
  pide:"—Tengo un pedido para la Torre del Vigía y el camino está lleno de bichos. Te pagaré bien si me llevas hasta allí.",gracias:"—Entregado. Hacéis buen trabajo, jóvenes."},
 ...juntarAldeas("escoltas")};
const escoltaDe=()=>E.escolta&&encargosVivos().find(y=>y.id===E.escolta.enc);
function escoltaFin(x,ok,motivo){const id=x.npc,R=E.relaciones[id]=E.relaciones[id]||nuevaRel(),N=NPCS[id];E.escolta=null;
 if(ok){x.llego=1;const out={lineas:[]};accionMision({accion:"completar",id:x.id},id,out);notas(out);cambiarRel(id,2,`Llegasteis juntos hasta ${ESCOLTAS[id].destino.lugar}`);
  aviso(`${N.nombre}: ${ESCOLTAS[id].gracias.replace(/^—/,"")}`,1)}
 else{x.hecho="fallado";histEncargo(x,false);cambiarRel(id,-1,"No llegasteis juntos a su destino");registrar(motivo);aviso(motivo,1)}
 guardar();actualizarHUD()}
function escoltaTick(){if(!E.escolta)return;const x=escoltaDe();if(!x){E.escolta=null;return}
 if(E.min>x.limite)return escoltaFin(x,false,`Se hizo tarde y ${primerNombre(x.npc)} siguió por su cuenta.`);
 const D=x.destino,e=ents.find(z=>z.tipo==="npc"&&z.id===x.npc);
 if(E.mapa===D.mapa&&e&&Math.max(Math.abs(jugador.x-D.x),Math.abs(jugador.y-D.y))<=D.r&&Math.max(Math.abs(e.x-D.x),Math.abs(e.y-D.y))<=D.r+2)escoltaFin(x,true)}
// Solo se sale de día: tiene que dar tiempo a llegar antes de que la gente se recoja (RUT_DORMIR).
function escoltaAHora(C0){const f=fecha(E.min),t=f.h*60+f.m;return t>=RUT_LEVANTAR*60&&t<=(RUT_DORMIR-C0.horas)*60}
function tardeEscolta(id){const h=RUT_DORMIR-ESCOLTAS[id].horas;linea(id,fecha(E.min).h<RUT_LEVANTAR?`—Todavía es de noche. Búscame cuando amanezca, de ${RUT_LEVANTAR}:00 a ${h}:00.`:`—Hoy ya es tarde para salir. Vamos mañana: búscame de ${RUT_LEVANTAR}:00 a ${h}:00.`);opciones(opcionesBase(id))}
function ofrecerEscolta(id){const C0=ESCOLTAS[id];linea(id,C0.pide);
 if(!escoltaAHora(C0))return tardeEscolta(id);
 opciones([["Te acompaño",()=>aceptarEscolta(id)],["Ahora no puedo",()=>{linea("yo","Ahora no puedo, lo siento.");linea(id,"—Otro día, entonces.");opciones(opcionesBase(id))}]])}
function aceptarEscolta(id){const C0=ESCOLTAS[id],D=C0.destino,f=fecha(E.min+C0.horas*60);
 if(!escoltaAHora(C0))return tardeEscolta(id);
 const x={id:"h"+(E.nEnc=(E.nEnc||0)+1),npc:id,titulo:C0.titulo,objetivo:`Lleva a ${primerNombre(id)} hasta ${D.lugar}. Tiene que ir contigo todo el camino y llegar antes de las ${f.hora}.`,K:C0.K,nivel:E.pj.nivel,tipo:"escolta",prog:0,dia:fecha(E.min).diaAbs,destino:D,limite:E.min+C0.horas*60};
 (E.encargos=E.encargos||[]).push(x);E.escolta={id,enc:x.id};
 linea("yo","Te acompaño. Vamos.");linea(id,"—Gracias. Te sigo, ve tú delante.");
 const e=ents.find(z=>z.tipo==="npc"&&z.id===id);if(e){e.sol=0;e.ruta=[]}notas({lineas:[[`Nuevo encargo de ${primerNombre(id)}: ${x.titulo}. Está en tu diario (J)${indicaciones(x)?", con indicaciones para llegar":""}.`,"Aceptado"]]});
 pasar(TIEMPO.charla);guardar();actualizarHUD();opciones(opcionesBase(id))}
function dejarEscolta(id){const x=escoltaDe();linea("yo","Lo siento, aquí te dejo.");linea(id,"—Vaya… Me las apañaré.");if(x)escoltaFin(x,false,`Dejaste a ${primerNombre(id)} por el camino.`);
 const e=ents.find(z=>z.tipo==="npc"&&z.id===id);if(e){e.sol=1;e.ruta=[]}pasar(TIEMPO.charla);opciones(opcionesBase(id))}
const opcionesEscolta=id=>E.escolta&&E.escolta.id===id?[["Aquí te dejo",()=>dejarEscolta(id)]]:(ESCOLTAS[id]&&!E.escolta&&!enGrupo(id)&&E.pj.nivel>=ESCOLTAS[id].nivelMin&&encargosVivos().length<HIST.maxEnc&&!encargosVivos().some(x=>x.npc===id)?[["¿Necesitas que te acompañe a algún sitio?",()=>ofrecerEscolta(id)]]:[]);
{const morir0=morir;morir=function(pj){const x=E&&escoltaDe();if(x)escoltaFin(x,false,`Caíste en el camino y ${primerNombre(x.npc)} se volvió por su cuenta.`);return morir0(pj)}}
//<<COMBATE-GRUPO
// Combate en grupo: los aliados son una lista aparte (C.alis); C.act sigue siendo [jugador, ...enemigos].
const fotoC=c=>({t:c.ct||0,v:c.vida,m:c.mana,e:c.ene,f:c.fuera||(c.vida<=0?1:0),ch:Object.keys(c.estados).concat(c.mods.map(m=>m.id)).concat(c.escudo?["Escudo "+c.escudo.v]:[])});
const fotosAli=C=>(C.alis||[]).map(fotoC);
const esApoyo=h=>!!(h&&!h.grupo&&(h.cura||h.escudo||h.regen||h.anima||h.protege||h.y&&h.y.limpia&&!h.mej));
const objApoyo=o=>!!(o&&(o.vida||o.quita||o.mana||o.ene||o.eneP)),accApoyo=a=>a.tipo==="hab"?esApoyo(HAB[a.id]):a.tipo==="objeto"&&objApoyo(OBJ[a.id]);
const apoyoAli=(C,acc)=>!!((C.alis||[]).some(a=>a.vida>0)&&acc&&accApoyo(acc));
{const am0=accionMonstruo,ap0=accionPJ,KS=["vida","vidaMax","estados","mods","escudo"],KO=[...KS,"mana","manaMax","ene","eneMax"]; // un objeto también puede dar Maná o Energía; con una habilidad, el coste es de quien la usa
 // 2) Los enemigos reparten sus golpes entre el jugador y los aliados vivos.
 accionMonstruo=function(C,m,log,rnd){const al=(C.alis||[]).filter(a=>a.vida>0);if(!al.length)return am0(C,m,log,rnd);
  const log2=(t,x={})=>log(t,{...x,al:fotosAli(C)}),cand=(C.pj.vida>0?[null]:[]).concat(al),por=(m.estados.Provocado||{}).por,i=cand.findIndex(c=>(c||C.pj).mods.some(x=>x.id==="Interponerse")),j=i<0&&por?cand.findIndex(c=>(c||C.pj)===por):i,k=cand[j<0?rnd()*cand.length|0:j]; // Interponerse: quien lo usa recibe los ataques de todos. Provocado: va a por quien lo provocó
  if(!k)return am0(C,m,log2,rnd);
  const P=C.pj;C.pj=k;try{am0(C,m,log2,rnd)}finally{C.pj=P}};
 // 3) Habilidades de apoyo y objetos de curación pueden dirigirse a un aliado (acc.aliado = índice en C.alis).
 accionPJ=function(C,acc,log,rnd){const A=acc.aliado!==undefined?(C.alis||[])[acc.aliado]:null,P=C.pj;
  if(!A||A.vida<=0||P.estados.Confusión||!accApoyo(acc))return ap0(C,acc,log,rnd);const K=acc.tipo==="objeto"?KO:KS;
  const sp=K.map(k=>P[k]),nomP=P.nombre;K.forEach(k=>P[k]=A[k]);P.nombre=A.nombre;
  const log2=(t,x={})=>{const cur=K.map(k=>P[k]);K.forEach((k,i)=>P[k]=sp[i]);P.nombre=nomP;
   const fa=fotoC({...A,...Object.fromEntries(K.map((k,i)=>[k,cur[i]]))}),r={...x,al:C.alis.map(o=>o===A?fa:fotoC(o))};if(r.a===P)r.a=A;if(r.obj===P)r.obj=A;
   log(t&&t.indexOf(A.nombre)<0?`Para ${A.nombre}: ${t}`:t,r);K.forEach((k,i)=>P[k]=cur[i]);P.nombre=A.nombre};
  try{ap0(C,acc,log2,rnd)}finally{K.forEach(k=>A[k]=P[k]);K.forEach((k,i)=>P[k]=sp[i]);P.nombre=nomP}}}
//>>COMBATE-GRUPO
//<<COMBATE-MULTI (varios jugadores humanos en un mismo combate; el anfitrión del encuentro resuelve la ronda)
// Un jugador remoto es un aliado más (C.alis) con hum:1, jid y su propio contexto: rangos, clase, atributos base e inventario.
function conCtx(C,H,fn){const s=[C.pj,C.pjBase,C.rangos,C.clase,C.inv,C.sauce,C.best];C.pj=H;C.pjBase=H.pjBase;C.rangos=H.rangos;C.clase=H.clase;C.inv=H.inv;C.sauce=()=>H.talento==="Suerte del Sauce"&&H.sauceQ>0&&!!H.sauceQ--;C.best=()=>{}; // sus descubrimientos los apunta reproducir() en su propio juego
 try{return fn()}finally{[C.pj,C.pjBase,C.rangos,C.clase,C.inv,C.sauce,C.best]=s}}
function crearHumano(pj,jid,flojera){const H=combatientePJ(pj,!!flojera);H.hum=1;H.jid=jid;H.sauceQ=clamp(pj.sauceQ|0,0,3);H.rangos=pj.hab||{};H.clase=pj.clase;H.pjBase=pj.atr;H.habs=habilidadesDe(pj);
 H.inv=(pj.inventario||[]).filter(i=>i&&i.id).map(i=>({id:i.id,nombre:i.nombre,n:i.n||1,...(i.kg!==undefined?{kg:+i.kg}:{})}));H.inv0=H.inv.map(i=>({...i}));return H}
// acción recibida de la red -> acción válida para ese jugador
function accHumano(C,H,a){const ok={tipo:"defender"};if(!a||typeof a!=="object")return ok;const r={tipo:a.tipo,obj:Number.isInteger(a.obj)?a.obj:0};
 if(a.tipo==="atacar"||a.tipo==="defender")return r;
 if(a.tipo==="hab"){if(typeof a.id!=="string"||!H.habs.includes(a.id))return ok;r.id=a.id}
 else if(a.tipo==="objeto"){if(typeof a.id!=="string"||!OBJ[a.id]||OBJ[a.id].util||!H.inv.some(i=>i.id===a.id&&i.kg===a.kg))return ok;r.id=a.id;if(a.kg!==undefined)r.kg=a.kg}else return ok;
 if(a.dest&&typeof a.dest==="object"){if(a.dest.k==="h")r.dest="h";else if(a.dest.k==="a"&&Number.isInteger(a.dest.i)&&C.alis[a.dest.i])r.dest=a.dest.i}
 return r}
// Turno de un compañero: decide con las habilidades de su clase. La mascota solo da su golpe.
function ataqueAliadoNPC(C,A,log,rnd){if(A.npc){C.duenio=C.pj;return actuarAliado(C,A,eligeCompa(C,A,rnd),(t,x)=>log(textoCompa(t,A),x),rnd)}
 const vv=vivos(C.enem);if(!vv.length)return;const o=vv[rnd()*vv.length|0];
 const cm=A.ataca==="mag"?4:0;let pw=A.poder;if(cm&&A.mana>=cm){A.mana-=cm;pw=Math.round(pw*1.3)}else if(A.manaMax)A.mana=Math.min(A.manaMax,A.mana+3);
 const ce=A.ataca==="mag"?0:4;if(ce&&A.ene>=ce){A.ene-=ce;pw=Math.round(pw*1.3)}else if(ce)A.ene=Math.min(A.eneMax,A.ene+3);
 golpe(C,A,o,{nombre:"Golpe de "+A.nombre,p:pw,t:A.base},A.ataca,A.base,conFx(log,fxArma(A.armaEq,A.base)),rnd)}
//>>COMBATE-MULTI
// La barra de turnos (combate.js) usa estas piezas del combate en grupo y en red.
Object.assign(globalThis,{fotoC,fotosAli,conCtx,accHumano,accApoyo,ataqueAliadoNPC});
// Talento «Guardia del Vado»: una vez por turno y sin gastar la acción, golpe de Poder 10 al enemigo que ataca a un aliado (después de su ataque) o que intenta huir (antes de que se vaya).
// Vale para el anfitrión y para los jugadores que se unen (alis con hum).
{const am=accionMonstruo;accionMonstruo=function(C,m,log,rnd){
 const P=C.pj,todos=C.bando=[P,...(C.alis||[])],guardias=todos.filter(c=>c.talento==="Guardia del Vado");if(!guardias.length)return am(C,m,log,rnd);
 const atacados=new Set();
 const guardia=vale=>{for(const G of guardias){if(m.vida<=0)return;if(G.vida<=0||G.guardado||G.estados["Aturdido"]||G.estados["Sueño"]||!vale(G))continue;
   G.guardado=1;const pega=()=>golpe(C,G,m,{p:10,nombre:"Guardia del Vado",basico:1},G.ataca,G.base,log,rnd);G.hum?conCtx(C,G,pega):pega()}};
 const log2=(t,x={})=>{if(m.fuera==="huyó"){m.fuera=undefined;guardia(()=>true);if(m.vida<=0)return;m.fuera="huyó"}
  if(x.obj&&todos.includes(x.obj))atacados.add(x.obj);log(t,x)};
 am(C,m,log2,rnd);if(!m.fuera)guardia(G=>[...atacados].some(c=>c!==G))}}
// Los refuerzos que llegan a mitad de la pelea también se ajustan al tamaño del grupo.
{const am=accionMonstruo;accionMonstruo=function(C,m,log,rnd){const n=C.enem.length;am(C,m,log,rnd);if((C.alis||[]).length)C.enem.slice(n).forEach(x=>escalarGrupo(x,C.alis))}}

addEventListener("load",()=>Object.assign(window._dbg||{},{escalarGrupo,ESCALA_JUG,ESCALA_NPC})); // solo para pruebas
// Tablón vivo: se pone al día con la fecha del juego cada vez que se mira o pasa el tiempo.
const primerNombre=id=>NPCS[id].corto||NPCS[id].nombre.split(" ")[0];
// Gremio de la aldea donde estás: quien apunta y paga los encargos (recepción), y si alguien trabaja en el gremio de cualquier aldea.
const esRecep=id=>id===ALDEA.gremio.recepcion,recN=()=>primerNombre(ALDEA.gremio.recepcion),delGremio=id=>Object.values(ALDEAS).some(A=>A.gremio&&(id===A.gremio.recepcion||id===A.gremio.maestro));
// Las relaciones se tejen poco a poco. d = peso del gesto (1-5). Lo cotidiano (comun: charlar, halagar, regalar, dormir en la posada) suma décimas, y menos cuanto más cerca estáis;
// los encargos y decisiones suman según su peso: solo lo que de verdad marca a alguien (4-5) da un salto grande. La escala sigue siendo -10 a 10.
const REL_SUBE=[0,.4,.9,1.8,3,4.5],REL_BAJA=[0,.5,1.5,3,4,5];
function pesoGesto(d,comun,c){const n=Math.min(5,Math.abs(d));if(comun)return d<0?-.3*n:.1*n*(c>=7?.25:c>=4?.5:1);return d<0?-REL_BAJA[n]:REL_SUBE[n]}
function cambiarRel(id,d,recuerdo,comun){const R=E.relaciones[id]=E.relaciones[id]||{...nuevaRel()},antes=R.confianza||0;R.confianza=Math.round(clamp(antes+pesoGesto(d,comun,antes)*(d>0&&E.pj.talento==="Labia de Feria"?1.25:1)*(d>0&&(RAZAS[E.pj.raza]||{}).trato||1),-10,10)*1000)/1000;
 if(recuerdo){R.recuerdos=[...(R.recuerdos||[]).filter(t=>t!==recuerdo),recuerdo].slice(-8);if(/^Cumplió/.test(recuerdo))R.favor=1}else R.recuerdos=R.recuerdos||[];return R.confianza-antes}
const aprecia=(id,c)=>`${primerNombre(id)} te aprecia ${Math.abs(c)<.35?"un poco ":""}${c>0?"más":"menos"}.`;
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
function renovarTablon(){const M=E.misiones=E.misiones||{activas:{},hechas:[]};tablonDeAqui(M,E.aldea,fecha(E.min).diaAbs);
 const r=avanzarTablon(M,fecha(E.min).diaAbs,id=>{const m=MISIONES.find(x=>x.id===id);return!!m&&(misionLista(m)||misionAguanta(id))});
 r.vencidas.forEach(id=>falloMision(id,true));return r.nuevos}
const enTablon=id=>((E.misiones||{}).tablon||[]).some(p=>p.id===id);
function misionActiva(){const M=E.misiones||{activas:{}};const id=Object.keys(M.activas)[0];return id&&MISIONES.find(m=>m.id===id)}
function misionLista(m){const pj=E.pj;return m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n>=m.n:(E.misiones.activas[m.id]||0)>=m.n}
const genSal=t=>E.pj.aspecto.genero==="femenino"?t.replace(/muchacho/g,"muchacha").replace(/Novato/g,"Novata").replace(/¡Bienvenido/g,"¡Bienvenida"):t;
// Lo que ese vecino tiene presente al verte (conversaciones.js): primero un suceso que no te ha comentado; si no, y es otro día, lo último que hablasteis o los días sin verte.
function saludoMemoria(id){const S=histCharla(),C=E.charlas=E.charlas||{},r=C[id]=C[id]||{},V=r.nov=r.nov||{},hoy=S.dia,falta=r.visto===undefined?0:hoy-r.visto,u=r.ult;r.visto=hoy;
 const l=NOVEDADES.filter(([k,si,q])=>q[id]&&!V[k]&&si(S));if(l.length){l.forEach(([k])=>V[k]=1);gestoSaludo=l[l.length-1][2][id][1]||gestoSaludo;return l[l.length-1][2][id][0]}
 const M=MEMORIA[id];if(!M||S.rel(id)<-1)return"";
 if(M.falta&&falta>=5)return M.falta.replace("{n}",falta);
 if(M.tema&&u&&u.dia<hoy&&!u.dicho){u.dicho=1;const t=(TEMAS_VIVOS[id]||[]).find(t=>t.id===u.id);if(t)return M.tema.replace("{t}",t.cita).replace(/ de el /," del ")}
 return""}
let gestoSaludo="sonrie"; // gesto del último saludo
// Primer encuentro fuera de tu aldea: eres alguien de paso.
const SALUDO_EXTRANO=[["—No me suena tu cara. ¿Vienes de paso?","pensativo"],["—Buenas. No nos conocemos, ¿verdad?","neutral"],["—Cara nueva. ¿Se te ha perdido algo?","serio"],["—Hola. No eres de por aquí.","neutral"]];
function saludoNPC(id){gestoSaludo="sonrie";const nuevo=!conocido(id)&&!deMiAldea(id);let mem=DIALOGO[id]?saludoMemoria(id):"";if(nuevo)mem="";let s=mem&&!listosDe(id)[0]&&!(esRecep(id)&&E.gremio&&misionActiva()&&misionLista(misionActiva()))?genSal(mem):saludoBase(id,nuevo);if(esRecep(id)&&deMiAldea(id)&&ALDEA.gremio.consejo&&E.relaciones[id]&&!E.relaciones[id].consejoPosada){E.relaciones[id].consejoPosada=1;s+=" "+ALDEA.gremio.consejo}return s}
function saludoBase(id,nuevo){const lx=listosDe(id)[0];if(lx)return`—¡Ah, eres tú! ¿Ya está lo de «${lx.titulo}»?`;const m=esRecep(id)&&E.gremio&&misionActiva();
 if(m&&misionLista(m))return`—¡Volviste! Por tu cara, diría que traes buenas noticias de «${m.titulo}». ¿Vienes a entregarlo?`;
 const va=m&&`—¿Qué tal va «${m.titulo}»? Cuando lo termines, ven a verme y te pago.`;
 if(nuevo&&!va){if(E.relaciones[id])E.relaciones[id].saludado=1;const x=histSaludo(id);if(x)return x;
  if(esRecep(id))return"—Cara nueva. Si vienes por trabajo, los avisos están en el tablón.";
  const[t,g]=SALUDO_EXTRANO[[...id].reduce((n,c)=>n+c.charCodeAt(0),0)%SALUDO_EXTRANO.length];gestoSaludo=g;return t}
 if(SALUDOS[id]&&((E.relaciones[id]||{}).saludado||((E.relaciones[id]||{}).recuerdos||[]).length)){const C=E.charlas=E.charlas||{},r=C[id]=C[id]||{},x=elegirSaludo([...(va?[["mision:"+m.id,va]]:[]),...saludosDe(id,histCharla(),b=>(histH().hechas[b]||{}).dia||0)],r.sal=r.sal||[]);gestoSaludo=x[1];return genSal(x[0])}
 if(NPCS[id].ambulante){const R=E.relaciones[id]||{},o=NPCS[id].otra,t=R.saludado?o[fecha(E.min).diaAbs%o.length]:NPCS[id].saludo;R.saludado=1;return genSal(t)}
 if(E.relaciones[id])E.relaciones[id].saludado=1; // la primera vez, el saludo de su ficha; después, saludos.js
 const hs=histSaludo(id);if(hs)return hs;if(va)return va;
 if(esRecep(id)&&E.gremio)return"—¡Hola de nuevo! ¿Vienes por trabajo? Los avisos están en el tablón; elige uno y me lo pides.";
 return genSal(NPCS[id].saludo)}
// Los botones rojos de la charla: oficio del vecino, regalo y, si va en tu grupo, lo de compañero. Se repintan con cada respuesta (puede unirse o irse).
function pintarServ(id){const s=$("serv");if(!s)return;s.innerHTML="";
 [...serviciosNPC(id),...(DIALOGO[id]?[["Ofrecerle un regalo",()=>regaloMenu(id)]]:[]),...opcionesCompania(id)].forEach(([t,f])=>{const b=document.createElement("button");b.textContent=t;b.onclick=f;s.append(b)})}
function hablar(npc,callado){const N=NPCS[npc.id];
 const dd={arriba:"abajo",abajo:"arriba",izq:"der",der:"izq"}[jugador.dir];npc.dir=dd;
 E.relaciones[npc.id]={...nuevaRel(),...(E.relaciones[npc.id]||{})};
 if(!sabeNombre(npc.id))E.relaciones[npc.id].anonimo=1; // hasta que se presente
 abrirModal(`<div class="ch-esc"><div class="ch-caja"><canvas id="chCv" width="${W_ESC}" height="${H_ESC}"></canvas><div class="esc-log" id="chLog" aria-live="polite"></div></div>
  <div class="ch-pie"><canvas id="chRet" width="224" height="224"></canvas><div class="ch-dialogo"><div class="ch-nom"><b id="chNom">${esc(nombreVisto(npc.id))}</b> <small>${sabeNombre(npc.id)?esc(papelDe(npc.id))+" · ":""}${fecha(E.min).anio-N.nacido} años</small><span class="rel" id="relNPC"></span></div>
  <p class="ch-yo" id="chYo"></p><p class="ch-dice" id="hist" aria-live="polite"></p><p class="ch-acc" id="chAcc"></p></div>
  <div class="opc" id="opc"></div><div class="botones" id="serv"></div>
  <div class="escribir"><button id="cerrar" class="sec">Despedirse</button></div></div></div>`,1);
 $("modal").className="m-charla";
 charla={id:npc.id,saludo:saludoNPC(npc.id)};contar("charlas");escenaCharla(N);linea(npc.id,charla.saludo);charla.gesto={g:gestoSaludo,t0:performance.now()};
 opciones(opcionesBase(npc.id));pintarRel(npc.id);
 $("cerrar").onclick=()=>{if(proponeCompania(npc.id))return;charla=null;cerrarModal()};
 // lo que tiene que contarte («?») abre la charla; con callado, quien llama ya trae de qué hablar
 if(!callado&&marcaDe(npc.id)==="?")E.hist.pend.map(p=>HISTORIAS.find(b=>b.id===p.id)).filter(b=>b&&b.npc===npc.id).some(b=>abrirHist(b.id)); // si no cabe su encargo, avisa y la charla sigue normal
 }
// Cara a cara: el entorno (difuminado) de fondo y el retrato del NPC sobre el texto. El gesto de cada frase cambia el retrato y lo mueve.
const GESTO={neutral:"",sonrie:"respira",rie:"salta",serio:"",enfadado:"tiembla",sorprendido:"brinco",triste:"baja",pensativo:"ladea",nervioso:"tiembla",asiente:"asiente",niega:"niega"};
function escenaCharla(N){const f=$("chCv").getContext("2d"),cvR=$("chRet"),x=cvR.getContext("2d"),yo=charla,t0=performance.now();
 const k=Math.max(W_ESC/cv.width,H_ESC/cv.height);f.imageSmoothingEnabled=false;f.filter="blur(3px) brightness(.55)";f.drawImage(cv,(W_ESC-cv.width*k)/2,(H_ESC-cv.height*k)/2,cv.width*k,cv.height*k);f.filter="none";
 function cuadro(now){if(charla!==yo||!document.body.contains(cvR))return;requestAnimationFrame(cuadro);const t=(now-t0)/1000;
  const G=yo.gesto||{g:"neutral",t0},mov=GESTO[G.g],tg=(now-G.t0)/1000,hab=(now-(yo.habla||0))/1000;
  let dx=0,dy=Math.sin(t*2),ang=0;
  if(hab<1.6)dy-=Math.abs(Math.sin(hab*9))*2;
  if(tg<1.4){const q=1-tg/1.4;
   if(mov==="salta")dy-=Math.abs(Math.sin(tg*12))*6*q;else if(mov==="tiembla")dx+=Math.sin(tg*60)*2*q;else if(mov==="brinco")dy-=Math.sin(Math.min(1,tg*3)*Math.PI)*8;
   else if(mov==="asiente")dy+=Math.abs(Math.sin(tg*8))*4*q;else if(mov==="niega")dx+=Math.sin(tg*14)*4*q}
  if(mov==="baja")dy+=3;if(mov==="ladea")ang=-.06;
  const ret=retratoExt(N.a.arte||yo.id,G.g);cvR.hidden=!ret;if(!ret)return;
  x.clearRect(0,0,224,224);x.imageSmoothingEnabled=false;x.save();x.translate(112+dx,112+dy);x.rotate(ang);x.fillStyle="#2a1d12";x.fillRect(-100,-100,200,200);pintaFino(x,ret,-96,-96,192,192);x.restore()}
 requestAnimationFrame(cuadro)}
// Solo se ve el último mensaje: lo que dijiste, lo que dice el NPC y lo que hace. Las notas del juego salen como avisos.
function partirNarr(t){const p=String(t||"").split("—");if(p.length<2)return["",t.trim()];
 const dice=p.filter((_,i)=>i%2).join(" ").replace(/\s+/g," ").trim(),acc=p.filter((_,i)=>!(i%2)).map(z=>z.replace(/^[\s.,;:]+/,"").trim()).filter(Boolean).join(" ");return[dice,acc]}
function decir(r){if(!charla)return;let dice=String(r.dice||"").trim(),acc=String(r.accion||"").trim();
 if(!dice&&!acc)[dice,acc]=partirNarr(r.narracion);
 if(!sabeNombre(charla.id)&&dice.includes(primerNombre(charla.id)))sePresenta(charla.id);
 if(dice||acc){charla.habla=dice?performance.now():0;const h=$("hist");if(h)h.textContent=dice;const a=$("chAcc");if(a)a.textContent=acc}
 charla.gesto={g:GESTO[r.gesto]?r.gesto:"neutral",t0:performance.now()}}
function barraRel(c){const w=Math.abs(c)*5;return`<span class="rb"><i class="${c<0?"neg":""}" style="${c<0?`left:${50-w}%;`:""}width:${w}%"></i></span>`}
function relacionesHTML(){const l=Object.entries(E.relaciones||{}).filter(([id,R])=>NPCS[id]&&(R.confianza||(R.recuerdos||[]).length)).sort((a,b)=>b[1].confianza-a[1].confianza);
 return`<h3>Gente que conoces</h3>`+(l.length?`<ul class="rels">${l.map(([id,R])=>`<li><div class="rel"><b>${esc(nombreVisto(id))}</b> ${TRATO(R.confianza)}${barraRel(R.confianza)}</div>${R.recuerdos.length?`<small>${esc(R.recuerdos[R.recuerdos.length-1])}</small>`:""}</li>`).join("")}</ul>`:`<p class="nota">Habla con la gente del pueblo: lo que les digas y hagas cambia cómo te tratan.</p>`)}
function pintarRel(id){const el=$("relNPC");if(!el)return;const c=(E.relaciones[id]||{confianza:0}).confianza;el.innerHTML=`Relación: <b>${TRATO(c)}</b>${barraRel(c)}`}
function pruebaMision(m){if(!m||!m.esp||!ESPECIES[m.esp]||!(m.n===1||ESPECIES[m.esp].jefe))return null;if(!((E.bestiario||{})[m.esp]||{}).derrotados)return null;
 const F=FICHA[m.esp]||{},ids=(F.mat||[]).filter(Boolean).map(x=>x[0]).concat(F.extra?[F.extra[0]]:[]),nom=ESPECIES[m.esp].nombre.split(" ")[0].toLowerCase();
 return[...E.pj.inventario,...Object.values(E.pj.equipo||{})].find(i=>i&&(i.prueba===m.esp||(i.id&&ids.includes(i.id))||String(i.nombre||"").toLowerCase().includes(nom)))||null}
function mostrarPrueba(m,it){E.misiones.activas[m.id]=m.n;linea("yo",`Ya está hecho. Mira: ${it.nombre}.`);setTimeout(()=>entregarMision(m),900)}
function opcionesBase(id){const m=esRecep(id)&&E.gremio&&misionActiva(),pr=m&&!misionLista(m)&&pruebaMision(m);
 const quien=sabeNombre(id)?[]:[["Presentarte",()=>{linea("yo",`Soy ${E.pj.nombre}. ¿Y tú?`);linea(id,`—Yo soy ${NPCS[id].nombre}.`);pasar(TIEMPO.charla);guardar();opciones(opcionesBase(id))}]];
 return[...quien,...(NPCS[id].ambulante?[["¿Dónde estarás mañana?",()=>{linea("yo","¿Dónde estarás mañana?");linea(id,`—Si no me entretiene nadie, en ${MAPAS[zonaAmbulante(id,fecha(E.min).diaAbs+1)].nombre}. De día, claro.`)}]]:[]),...(m&&misionLista(m)?[["Vengo a entregar el encargo",()=>entregarMision(m)]]:[]),...(pr?[[`Ya lo hice: mostrarle ${pr.nombre}`,()=>mostrarPrueba(m,pr)]]:[]),...listosDe(id).map(x=>[`Vengo a entregar «${x.titulo}»`,()=>entregarEncargo(x)])]}
const listosDe=id=>encargosVivos().filter(x=>x.npc===id&&x.tipo!=="recado"&&encListo(x));
// Entregar un encargo de la gente: frase fija, paga el motor y queda en la memoria.
function entregarEncargo(x){const id=x.npc,out={lineas:[]},err=accionMision({accion:"completar",id:x.id},id,out),N=NPCS[id];
 if(err){linea(id,"—Mmm, todavía no está: "+err+".");return}
 const texto=`Vengo a entregar «${x.titulo}».`,fijo="—¡Lo hiciste! Sabía que podía contar contigo. Toma, te lo has ganado.",R=E.relaciones[id];
 if(R){const c=cambiarRel(id,1,`Cumplió el encargo «${x.titulo}»`);if(c)out.lineas.push([aprecia(id,c)])}
 linea("yo",texto);linea(id,fijo);notas(out);pasar(TIEMPO.charla);E.memoria.ultimos=[...E.memoria.ultimos,{jugador:`(a ${N.nombre}) ${texto}`,master:fijo}].slice(-4);
 guardar();actualizarHUD();pintarRel(id);opciones(opcionesBase(id))}
// Una línea del historial. quien: id de NPC, "yo" o "" (nota del juego).
function linea(quien,texto,sello){if(!quien)return flotante(texto,sello);const h=$("hist");if(!h)return;
 if(quien==="yo"){$("chYo").textContent=texto;$("hist").textContent="";$("chAcc").textContent="";return}
 if(quien==="narr")return decir({narracion:texto});
 decir({narracion:"—"+String(texto).replace(/^—/,""),gesto:"sonrie"})}
// Nunca más de tres respuestas a la vista; si hay más, la tercera enseña las siguientes. todas: elegir un objeto de la bolsa no es una respuesta.
function opciones(lista,desde=0,todas){const o=$("opc");if(!o)return;o.innerHTML="";
 const v=!todas&&lista.length>3?[...lista.slice(desde,desde+2),["Más respuestas…",()=>opciones(lista,desde+2<lista.length?desde+2:0)]]:lista;v.forEach(([t,f])=>{const b=document.createElement("button");b.className="chip";b.textContent=t;b.onclick=f;o.append(b)})}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function aceptarMision(mid,out){const M=E.misiones=E.misiones||{activas:{},hechas:[]},m=MISIONES.find(x=>x.id===mid);
 if(!E.gremio)return"no es miembro del gremio";renovarTablon();if(!m||!enTablon(mid))return"ese encargo no está en el tablón";if(M.activas[mid]!==undefined)return null;if(misionActiva())return"ya lleva otro encargo";
 M.activas[mid]=0;(M.plazo=M.plazo||{})[mid]=fecha(E.min).diaAbs+plazoMision(m);out.lineas.push([`Encargo aceptado: ${m.titulo}. Tienes ${plazoMision(m)} días para cumplirlo (diario: J).`,"Aceptado"]);return null}
function misionHecha(mid){const M=E.misiones;M.hechas.push(mid);renovarTablon();M.tablon=M.tablon.filter(p=>p.id!==mid);M.enfria[mid]=fecha(E.min).diaAbs+TABLON.enfria}
function completarMision(mid,out){const M=E.misiones||{activas:{},hechas:[]},m=MISIONES.find(x=>x.id===mid),pj=E.pj;
 if(!m||M.activas[mid]===undefined)return M.hechas.includes(mid)&&!enTablon(mid)?null:"no lleva ese encargo";if(!misionLista(m))return"aún no está cumplido";
 if(m.entrega){const it=pj.inventario.find(i=>i.id===m.entrega);it.n-=m.n;if(it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1)}
 const pr=mjParte(premioMision(m));misionCobrada(mid,pr);delete M.activas[mid];if(M.plazo)delete M.plazo[mid];misionHecha(mid);pj.cobre+=pr.cobre;const sube=ganarXP(pj,pr.xp);evento(`${pj.nombre} cumplió el encargo del gremio «${m.titulo}».`);if(sube)evento(`${pj.nombre} subió al nivel ${pj.nivel}.`);
 out.lineas.push([`${recN()} te paga ${dinero(pr.cobre)}. +${pr.xp} XP${mjNotaPago()}.${sube?` ¡Subes al nivel ${pj.nivel}!`:""}`,"Pagado"]);
 const cr=NPCS[m.pide]?cambiarRel(m.pide,pesoRel(m),`Cumplió el encargo «${m.titulo}»`):0;if(cr>0)out.lineas.push([aprecia(m.pide,cr)]);if(!esRecep(m.pide))cambiarRel(ALDEA.gremio.recepcion,2,"",1);return null}
// ---------- encargos de la gente del pueblo (los crean las historias de los NPC; el motor pone la paga) ----------
const ESP_MISION=()=>Object.keys(ESPECIES).filter(k=>!ESPECIES[k].jefe);
function matsMision(){const r={};Object.values(FICHA).forEach(F=>{(F.mat||[]).forEach(m=>{if(m)r[m[0]]=m[1]});if(F.extra)r[F.extra[0]]=F.extra[1]});r.moras="Moras";r.ruda_silvestre="Ruda silvestre";return r} // también lo que se recoge en el mapa
const encargosVivos=()=>(E.encargos||[]).filter(x=>!x.hecho);
// Objetos que piden tu encargo del tablón o los de la gente y que aún no tienes en la cantidad pedida.
function loQueFalta(inv,encargos){const act=(E.misiones||{}).activas||{},l=[...MISIONES.filter(m=>m.entrega&&act[m.id]!==undefined),...(Array.isArray(encargos)?encargos:[]).map(x=>x&&{entrega:x.entrega||x.e,n:x.n}).filter(x=>x&&x.entrega)];
 return new Set(l.filter(x=>((inv||[]).find(i=>i.id===x.entrega)||{n:0}).n<x.n).map(x=>x.entrega))}
const encLleva=x=>x.tipo==="entregar"?(E.pj.inventario.find(i=>i.id===x.entrega)||{n:0}).n:x.prog||0;
function encListo(x){return x.tipo==="cazar"||x.tipo==="entregar"?encLleva(x)>=x.n:x.tipo==="escolta"?!!x.llego:true} // la escolta solo cuenta al llegar (escoltaFin)
function accionMision(a,id,out){const h=String(a.id||"").startsWith("h");
 if(a.accion==="crear")return crearEncargo(a,id,out);
 if(!h)return a.accion==="aceptar"?aceptarMision(a.id,out):a.accion==="completar"?completarMision(a.id,out):a.accion==="fallar"?(misionActiva()&&misionActiva().id===a.id?(abandonarMision(a.id),null):"no lleva ese encargo"):"acción de misión no válida";
 const x=encargosVivos().find(y=>y.id===a.id);if(!x)return"no lleva ese encargo";
 if(a.accion==="fallar"){x.hecho="fallado";histEncargo(x,false);return null}
 if(a.accion!=="completar")return"acción de misión no válida";if(!encListo(x))return"aún no está cumplido";
 const pj=E.pj;if(x.tipo==="entregar"){const it=pj.inventario.find(i=>i.id===x.entrega);it.n-=x.n;if(it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1)}
 const pr=mjParte(premioMision(x));if(mjActivo())mjEnviar("mi_enc",{titulo:x.titulo,x:pr});x.hecho="cumplido";histEncargo(x,true);pj.cobre+=pr.cobre;const sube=ganarXP(pj,pr.xp);evento(`${pj.nombre} cumplió el encargo «${x.titulo}» de ${NPCS[x.npc].nombre}.`);if(sube)evento(`${pj.nombre} subió al nivel ${pj.nivel}.`);
 out.lineas.push([`${primerNombre(x.npc)} te paga ${dinero(pr.cobre)}. +${pr.xp} XP${mjNotaPago()}.${sube?` ¡Subes al nivel ${pj.nivel}!`:""}`,"Cumplido"]);return null}
function crearEncargo(a,id,out){if(delGremio(id)&&!E.gremio)return`no es miembro del gremio: el gremio solo da encargos a sus miembros (que se inscriba con ${recN()})`;if(encargosVivos().length>=HIST.maxEnc)return`ya lleva ${HIST.maxEnc} encargos de gente del pueblo`;
 const K=clamp(Math.round(+a.K)||1,1,5),tipo=["cazar","entregar","recado"].includes(a.meta)?a.meta:a.especie?"cazar":a.material?"entregar":"recado",x={id:"h"+(E.nEnc=(E.nEnc||0)+1),npc:id,titulo:String(a.titulo||"Un favor").slice(0,60),objetivo:String(a.objetivo||"").slice(0,200),K,nivel:E.pj.nivel,tipo,prog:0,dia:fecha(E.min).diaAbs};
 if(tipo==="cazar"){if(!ESP_MISION().includes(a.especie))return"especie no válida";x.esp=a.especie;x.n=clamp(a.cantidad|0||3,1,8)}
 if(tipo==="entregar"){if(!matsMision()[a.material])return"material no válido";x.entrega=a.material;x.n=clamp(a.cantidad|0||1,1,5)}
 (E.encargos=E.encargos||[]).push(x);out.lineas.push([`Nuevo encargo de ${primerNombre(id)}: ${x.titulo}. Está en tu diario (J)${indicaciones(x)?", con indicaciones para llegar":""}.`,"Aceptado"]);return null}
// Registro de lo que pasa (para la crónica).
// Registro: lo último que le pasó al personaje (botín, oro, relaciones, encargos), para el apartado Registro (R).
function registrar(t){if(!E||!t)return;const f=fecha(E.min);(E.registro=E.registro||[]).push({f:`${f.dia} de ${f.mes}, ${f.hora}`,t});if(E.registro.length>80)E.registro.splice(0,E.registro.length-80);if(pestana==="registro")actualizarPanel()}
function notas(out){out.lineas.forEach(([t,s])=>{linea("",t,s);registrar(t)})}
function evento(t){(E.eventos=E.eventos||[]).push({dia:fecha(E.min).diaAbs,fecha:`${fecha(E.min).dia} de ${fecha(E.min).mes}`,texto:t});if(E.eventos.length>40)E.eventos.splice(0,E.eventos.length-40)}
// ---------- historias de los NPC (motor, sin IA) ----------
const histH=()=>(E.hist=E.hist||{hechas:{},flags:{},mundo:{},pend:[],log:[],ult:-99,ultNpc:{}});
histMundo=id=>!!(E&&E.hist&&E.hist.mundo&&E.hist.mundo[id]);
const histCasa=id=>Object.keys(MAPAS).find(k=>(MAPAS[k].npcs||[]).some(n=>n.id===id));
// Quién te conoce: con quien ya hablaste, y los compañeros que hicieron el rito contigo (los de otra aldea son solo jóvenes de la suya).
const deMiAldea=id=>aldeaDeNpc(id)===(E.aldea||ALDEA_BASE);
const esDelRito=id=>/^Compañer[oa] del Rito$/.test(NPCS[id].papel);
const conocido=id=>((E.charlas||{})[id]||{}).visto!==undefined||!!(E.relaciones[id]||{}).saludado||esDelRito(id)&&deMiAldea(id);
const papelDe=id=>esDelRito(id)&&!deMiAldea(id)?"Joven de "+ALDEAS[aldeaDeNpc(id)].nombre:NPCS[id].papel;
// El nombre: el de la gente de tu aldea lo sabes; el de los demás, cuando se presentan (R.anonimo: ya habéis hablado y aún no lo dijo).
const sabeNombre=id=>{if(deMiAldea(id))return true;const R=E.relaciones[id]||{};return!R.anonimo&&!!(R.saludado||R.confianza||(R.recuerdos||[]).length||((E.charlas||{})[id]||{}).visto!==undefined)};
const nombreVisto=id=>sabeNombre(id)?NPCS[id].nombre:papelDe(id);
// Los textos de las zonas no nombran a quien tu personaje no conoce. Lo que va entre «» se oye o se lee tal cual, y en las plazas la gente está delante.
function velaNombres(t,mapa){if(!t||Object.values(ALDEAS).some(a=>a.centro===mapa))return t;
 const corto=n=>n.corto||n.nombre.split(" ")[0],sabidos=new Set(Object.keys(NPCS).filter(sabeNombre).map(id=>corto(NPCS[id])));
 const velos=Object.entries(NPCS).filter(([id,n])=>!sabeNombre(id)&&!sabidos.has(corto(n))).map(([id,n])=>{const A=Object.values(ALDEAS).find(a=>a.npcs[id]);
  return[new RegExp(`(?<!\\p{L})(${[...new Set([n.nombre,corto(n)])].join("|")})(?!\\p{L})`,"gu"),A?"alguien de "+A.nombre:"alguien"]});
 return t.split(/(«[^»]*»)/).map((x,i)=>i%2?x:velos.reduce((s,[re,q])=>s.replace(re,(m,_,pos,todo)=>/(^|[.!?…]\s+)$/.test(todo.slice(0,pos))?q[0].toUpperCase()+q.slice(1):q),x)).join("")}
window.sabeNombre=sabeNombre;window.velaNombres=velaNombres; // explorar.js y las pruebas
function sePresenta(id){const R=E.relaciones[id];if(R)delete R.anonimo;const h=$("chNom");if(h&&charla&&charla.id===id){h.textContent=NPCS[id].nombre;const s=h.nextElementSibling;if(s)s.textContent=`${papelDe(id)} · ${fecha(E.min).anio-NPCS[id].nacido} años`}}
// Alguien que no te conoce solo quiere hablarte si lo suyo nace de algo que hiciste (un hallazgo, una pelea, un encargo, una historia anterior) o si entraste al gremio de tu aldea.
const trata=b=>conocido(b.npc)||!!(b.req||[]).length||!!b.flag||/flags|venc|mat|tiene|fue|hechas|favores|peces|pez|vive|mio|hecha|eligio/.test(String(b.c))||/gremio/.test(String(b.c))&&deMiAldea(b.npc);
function histEstado(){const H=histH(),pj=E.pj,M=E.misiones||{hechas:[]},est=E.estilo||{},f=fecha(E.min);
 return{dia:f.diaAbs,h:f.h,nivel:pj.nivel,gremio:!!E.gremio,oro:pj.cobre,etapa:E.etapa||1,rel:id=>(E.relaciones[id]||{}).confianza||0,hechas:M.hechas,
  trata,mat:esp=>((E.bestiario||{})[esp]||{}).derrotados||0,combates:est.combates||0,noche:est.noche||0,flags:H.flags,semilla:eventoSemilla(),diaAldea:H.llego&&H.llego[ALDEA.id]!==undefined?f.diaAbs-H.llego[ALDEA.id]+1:1}}
const histPend=id=>!!(E&&E.hist&&E.hist.pend.some(p=>{const b=HISTORIAS.find(x=>x.id===p.id);return b&&b.npc===id}));
const genH=t=>E.pj.aspecto.genero==="femenino"?t.replace(/Novato ya no/g,"Novata ya no").replace(/encantado/g,"encantada"):t;
// ---------- los desenlaces llegan con el tiempo ----------
// Lo que decides en una charla no se cuenta ni cambia el pueblo al momento: H.verde guarda cuándo «madura» cada cosa
// ("h:historia", "f:marca", "m:cambio del pueblo"). Por defecto, al día siguiente a partir de las 6:00; lo que viaja lejos o lleva obra, más días.
const TARDA={ho_elvira_arena:3,ho_tizon_carta:4,ho_greta_mar:7,al_nieves_nevada:4,al_yrsa_hueco:3,al_joren_cuna:5,al_eirlys_renos:3,ps_fermin_pasaje:4,au_perpetua_si:3,os_iven_campana:3,ph_beltran_cartas:4};
const verde=k=>!!(E&&E.hist&&E.hist.verde&&E.hist.verde[k]>E.min);
function dejarVerde(k,dias){const H=histH(),d=Math.floor((E.min+HORA_INICIO)/1440)+(dias||1);(H.verde=H.verde||{})[k]=Math.max(d*1440+6*60-HORA_INICIO,E.min+8*60)}
// Aplica una elección: la marca vale ya para el motor, pero la gente tarda en hablar de ella.
function histDecidir(clave,ef,b,out){const H=histH(),dias=TARDA[b.id],nueva=ef&&ef.flag&&!H.flags[ef.flag];
 if(clave)dejarVerde(clave,dias);if(nueva)dejarVerde("f:"+ef.flag,dias);
 if(ef&&ef.mundo&&!H.mundo[ef.mundo]&&b.npc&&!b.id.startsWith("suc_")){const{mundo,...resto}=ef;dejarVerde("m:"+mundo,dias);ef=resto}
 histEfectos(ef,b,out)}
function madurar(){const H=histH();for(const k in H.verde||{})if(!verde(k)){if(k.startsWith("m:"))H.mundo[k.slice(2)]=1;delete H.verde[k]}}
// El estado tal como lo sabe la gente con la que hablas: sin lo que aún está verde.
function histCharla(S=histEstado()){const S0={...S};
 S.flags=Object.fromEntries(Object.entries(S0.flags).filter(([f])=>!verde("f:"+f)));
 S.hecha=id=>!verde("h:"+id)&&S0.hecha(id);S.mia=id=>!verde("h:"+id)&&S0.mia(id);S.mio=f=>!verde("f:"+f)&&S0.mio(f);S.eligio=(id,t)=>!verde("h:"+id)&&S0.eligio(id,t);S.verde=verde;return S}
// Mira si se abre un paso nuevo (cada media hora de juego como mucho). Un NPC que te busca viene andando (visitaTick); el resto te lo ofrece al hablarle.
// En red cada jugador abre sus propias historias. Si otro ya decidió una, la vive igual cuando le toca (escena «eco»: lo decidido no cambia, su aprecio sí) y sigue con la continuación.
const histViv=()=>{const H=histH();return H.viv=H.viv||Object.fromEntries([...Object.keys(H.hechas),...Object.keys(H.flags).filter(sucesoPor)].map(k=>[k,1]))}; // partidas anteriores: lo ya abierto queda como vivido
const histEsEco=b=>!!(E.multi&&histH().hechas[b.id]&&!histViv()[b.id]);
function histMias(vivos){const H=histH();if(!E.multi)return histProximos(H,histCharla(),vivos);
 const V=histViv(),S0=histEstado(),S={...S0,vencido:S0.cayo},T=estadoPleno(S); // los jefes caen para todos
 for(const b of HISTORIAS)if(H.hechas[b.id]&&!V[b.id]&&(b.req||[]).every(x=>V[x])&&aldeaDeNpc(b.npc)===ALDEA.id&&!historiaLista(b,T)){V[b.id]=1;H.pend=H.pend.filter(p=>p.id!==b.id);registrar(`Te cuentan lo que ${mjNombre(H.hechas[b.id].por)} habló con ${primerNombre(b.npc)}: «${H.hechas[b.id].eleccion}».`)}
 const M=histCharla(estadoMio(S));return histProximos({...H,hechas:V,flags:M.flags},M,vivos).filter(b=>historiaLista(b,S))}
function revisarHistorias(forzar){if(!E||!E.pj)return;madurar();const H=histH(),bl=Math.floor(E.min/30);
 if(forzar||H.chk!==bl){H.chk=bl;
  H.pend=H.pend.filter(p=>{const b=HISTORIAS.find(x=>x.id===p.id);return!b||!!DIA_HIST[p.id]||trata(b)}); // partidas anteriores: un desconocido ya no te busca
  const llego=H.llego=H.llego||{},hoy=fecha(E.min).diaAbs;if(llego[ALDEA.id]===undefined)llego[ALDEA.id]=hoy;
  for(const[id,p]of Object.entries(DIA_SUCESO)){const s=sucesoPor("suc_"+id),av=H.diaAviso=H.diaAviso||{};if(s&&!av[id]&&!H.flags["suc_"+id]&&aldeaDeMapa(s.mapa)===ALDEA.id&&hoy-llego[ALDEA.id]+1>=p.dia){av[id]=1;registrar(p.aviso);aviso(p.aviso,1)}}
  if(revisarSucesos()!==1&&(forzar||novedadLibre(H,E.min))){const paso=principalNueva(H,histCharla(),E.multi?histViv():H.hechas,ALDEA.id),l=paso?[paso]:histMias(encargosVivos().length);
   if(l.length){const b=l[0],d=histEstado().dia;H.pend.push({id:b.id,desde:d});novedadAnota(H,E.min);if(b.gana)H.ultGana=E.min;else{H.ult=d;H.ultNpc[b.npc]=d;H.ultMin=E.min;(H.ultNpcMin=H.ultNpcMin||{})[b.npc]=E.min}
    const t=b.busca?b.aviso:`${primerNombre(b.npc)} tiene algo que contarte o pedirte. Habla con ${primerNombre(b.npc)}.`;registrar(t);if(!b.busca)aviso(t,1);guardar()}}}}
function abrirHist(bid,auto){const b=HISTORIAS.find(x=>x.id===bid);if(!b)return false;
 if(b.usaEnc&&encargosVivos().length>=HIST.maxEnc){if(!auto)aviso("Ya llevas demasiados encargos de la gente. Termina alguno y vuelve.",1);return false} // sin sitio, su encargo se perdería
 {const o=mjHistOcupada(bid);if(o){if(!auto)aviso(`${o} está hablando de esto con ${primerNombre(b.npc)}.`,1);return false}}
 if(charla&&charla.id===b.npc){histArrancar(b);return true}
 if(bloqueo||charla)return false;const e=ents.find(x=>x.tipo==="npc"&&x.id===b.npc);if(!e)return false;
 hablar(e,1);histArrancar(b,auto);return true}
function histArrancar(b,auto){const yo=charla;if(!yo)return;yo.hist=b;yo.eco=histEsEco(b);mjTick();
 const w=document.querySelector(".escribir");if(w)w.style.display="none";const s=$("serv");if(s)s.style.display="none";
 if(auto)aviso(b.aviso||"",0);if(yo.eco)linea("",`${mjNombre(histH().hechas[b.id].por)} ya habló de esto y decidió: «${histH().hechas[b.id].eleccion}». Ahora te lo cuentan a ti.`);
 histNodo(b,"inicio")}
function histNodo(b,nid){const n=b.esc[nid];if(!n||!charla)return;const S=histEstado();
 const y=$("chYo");if(y)y.textContent="";const trae=nid==="inicio"&&(histH().traido||{})[b.id]&&TRAE[b.id]||{},eco=nid==="inicio"&&b.pf&&b.pf.eco.find(e=>S.flags[e[0]]);decir({dice:(eco?eco[1]+" ":"")+genH(trae.dice?trae.dice(S):n.dice),accion:[trae.accion,n.accion].filter(Boolean).join(" "),gesto:n.gesto||"neutral"});
 if(n.fin){histSalir(b);return}
 let l=(n.op||[]).filter(o=>!o[3]||o[3](S)).slice(0,b.pf&&nid.startsWith("pf_")?3:9),no=[];
 if(charla.eco&&n.op){const H=histH(),e=H.hechas[b.id].eleccion,ini=nid==="inicio",ya=n.op.filter(o=>ini?o[0]===e:o[1]&&o[1].flag&&H.flags[o[1].flag]);if(ya.length)l=ya;
  if(ini)no=[["Yo no habría hecho eso",()=>{histElegir(b,"Yo no habría hecho eso",null,"",n);histSalir(b)}]]}
 opciones([...l.map(([t,ef,sig])=>[t,()=>histElegir(b,t,ef,sig,n)]),...no])}
function histElegir(b,texto,ef,sig,nodo){const H=histH(),id=b.npc;
 if(!H.hechas[b.id]){H.hechas[b.id]={dia:histEstado().dia,eleccion:texto};H.pend=H.pend.filter(p=>p.id!==b.id);H.log.push({dia:histEstado().dia,t:`${primerNombre(id)}: ${texto}`});H.log=H.log.slice(-20);if(E.multi)histViv()[b.id]=1;pasar(TIEMPO.charla)}
 else if(histEsEco(b)){histViv()[b.id]=1;H.pend=H.pend.filter(p=>p.id!==b.id);pasar(TIEMPO.charla)}
 // eco: lo que cambia el mundo ya pasó; queda el aprecio, y el encargo si quien lo aceptó no está y sigue sin cumplir
 if(charla&&charla.eco&&ef)ef={rel:ef.rel,enc:!H.flags[b.id+"_ok"]&&!mjViva(H.hechas[b.id].por)?ef.enc:undefined};
 const out={lineas:[]};if(charla&&charla.eco)histEfectos(ef,b,out);else histDecidir("h:"+b.id,ef,b,out);linea("yo",texto);notas(out);
 E.memoria.ultimos=[...E.memoria.ultimos,{jugador:`(a ${NPCS[id].nombre}) ${texto}`,master:nodo.dice}].slice(-4);
 guardar();actualizarHUD();actualizarPanel();pintarRel(id);histNodo(b,sig)}
// Contado lo suyo, la charla queda ahí: despedirse o lo que ofrezca su puesto. Otro asunto es otra charla.
function histSalir(b){const w=document.querySelector(".escribir");if(w)w.style.display="";const s=$("serv");if(s)s.style.display="";
 if(charla){charla.hist=charla.eco=null;charla.hilo={pasos:0,dichos:{},vuelta:0,rama:""}}opciones([])}
function histEfectos(ef,b,out){if(!ef)return;const H=histH(),pj=E.pj;
 (ef.rel||[]).forEach(([id,d,rec])=>{const c=cambiarRel(id,d,rec);if(c)out.lineas.push([aprecia(id,c)])});
 if(ef.flag)H.flags[ef.flag]=1;
 if(ef.oro){pj.cobre=Math.max(0,pj.cobre+ef.oro);out.lineas.push([ef.oro>0?`Recibes ${dinero(ef.oro)}.`:`Entregas ${dinero(-ef.oro)}.`])}
 if(ef.dar){const it=consumible(ef.dar[0],ef.dar[1]);if(tomar(it))out.lineas.push([`Recibes ${it.nombre}${it.n>1?" ×"+it.n:""}.`]);else out.lineas.push([`Tu bolsa está llena: decide qué dejar para llevarte ${it.nombre}.`])}
 if(ef.enc){const err=crearEncargo({...ef.enc},b.npc,out);if(err)out.lineas.push([err]);else{const x=encargosVivos().slice(-1)[0];if(x)x.beat=b.id}}
 if(ef.mundo){H.mundo[ef.mundo]=1;if(MUNDO[ef.mundo])out.lineas.push(["En el pueblo: "+MUNDO[ef.mundo]])}
 if(ef.evento)evento(ef.evento)}
// Cumplir (o fallar) un encargo que nació de una historia deja una marca y puede cambiar el pueblo.
function histEncargo(x,ok){if(!x||!x.beat||!E)return;const H=histH(),b=HISTORIAS.find(y=>y.id===x.beat);H.flags[x.beat+(ok?"_ok":"_fallo")]=1;
 if(b&&ok&&b.alCumplir){const out={lineas:[]};histEfectos(b.alCumplir,b,out);notas(out);if(b.alCumplir.mundo)aviso(MUNDO[b.alCumplir.mundo]||"",1)}}
// Solo las de quien te busca: las demás asoman al hablar (hilo.js). todas=1 para quien no tiene conversación.
function histOpciones(id,todas){const E_=E.hist;if(!E_)return[];return E_.pend.map(p=>HISTORIAS.find(b=>b.id===p.id)).filter(b=>b&&b.npc===id&&(todas||b.busca)).map(b=>[b.tema,()=>abrirHist(b.id)])}
function histSaludo(id){const H=E.hist;if(!H)return"";const r=MUNDO_SALUDO.find(([f,n])=>n===id&&(H.flags[f]&&!verde("f:"+f)&&mjMio("f:"+f)||H.mundo[f]&&mjMio("m:"+f)));return r?r[2]:""}
// «!»: ya puedes entregarle un encargo. «?»: quiere decirte algo.
function marcaDe(id){const m=esRecep(id)&&E.gremio&&misionActiva();return m&&misionLista(m)||listosDe(id).length?"!":histPend(id)?"?":""}
function marcaHist(x,y,s){const b=Math.round(Math.sin(reloj*5)*2);ctx.fillStyle="#1a1410";ctx.beginPath();ctx.arc(x+16,y-14+b,8,0,7);ctx.fill();ctx.fillStyle="#f6d860";ctx.beginPath();ctx.arc(x+16,y-14+b,6,0,7);ctx.fill();ctx.fillStyle="#1a1410";ctx.font="bold 10px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(s,x+16,y-14+b+.5)}
function remedioYsolde(){const H=histH(),d=histEstado().dia;if(H.flags.remedio_dia===d){linea("ysolde","—Hoy ya te di lo que tenía. Mañana, criatura.");return}
 H.flags.remedio_dia=d;restaurar(.75);guardar();actualizarHUD();linea("ysolde","—Ven, ven. Que la Llama Quieta te devuelva el aliento.");aviso("Madre Ysolde te devuelve Vida, Maná y Energía.");pintarRel("ysolde")}
// El diario y el bestiario ordenan por región: cada aldea, pueblo o ciudad con sus alrededores (los mapas de su ficha).
const regionDe=mid=>aldeaDeMapa(mid)||(mid==="torre"?aldeaDeMapa("llanos_3"):"")||"";
const nomRegion=r=>r?ALDEAS[r].nombre:"Otros lugares";
// Primero la región donde estás, luego tu aldea y al final las demás por nombre.
function porRegion(lista,mapaDe){const g=new Map();for(const x of lista){const r=regionDe(mapaDe(x));if(!g.has(r))g.set(r,[]);g.get(r).push(x)}
 const aqui=regionDe(E.mapa),pos=r=>r===aqui?0:r===E.aldea?1:r?2:3;return[...g].sort((a,b)=>pos(a[0])-pos(b[0])||nomRegion(a[0]).localeCompare(nomRegion(b[0])))}
const diarioAbiertos=new Map(); // lo que has abierto o cerrado a mano; si no has tocado nada, solo se abre la región donde estás
function diarioRegiones(titulo,clave,lista,mapaDe,li){if(!lista.length)return"";const aqui=regionDe(E.mapa);
 return`<h3>${titulo}</h3>`+porRegion(lista,mapaDe).map(([r,l])=>{const k=clave+":"+r;return`<details class="dia-reg" data-k="${k}"${(diarioAbiertos.has(k)?diarioAbiertos.get(k):r===aqui)?" open":""}><summary>${esc(nomRegion(r))}${r?" y alrededores":""} <small>(${l.length})</small></summary><ul>${l.map(li).join("")}</ul></details>`}).join("")}
// Retrato solo de quien ya conoces (el mismo criterio que la pestaña Relaciones).
const conoces=id=>{const R=(E.relaciones||{})[id];return!!R&&!!(R.confianza||(R.recuerdos||[]).length)};
function pintarDiario(el){el.querySelectorAll("details[data-k]").forEach(d=>d.addEventListener("toggle",()=>diarioAbiertos.set(d.dataset.k,d.open)));
 pintarRetratos(el)}
function pintarRetratos(el){
 el.querySelectorAll("canvas[data-ret]").forEach(c=>{const id=c.dataset.ret,a=NPCS[id].a||{},ret=typeof retratoExt==="function"&&retratoExt(a.arte||id,""),x=c.getContext("2d");x.imageSmoothingEnabled=false;
  if(ret)x.drawImage(ret,0,0,c.width,c.height);else{const s=spritePJ(a,"abajo",0),l=s.width;x.drawImage(s,0,0,l,l,0,0,c.width,c.height)}})}
function histDiarioHTML(){const H=E.hist;if(!H)return"";
 const p=H.pend.map(q=>HISTORIAS.find(b=>b.id===q.id)).filter(Boolean),m=Object.keys(H.mundo||{}).filter(mundoTxt),l=(H.log||[]).slice(-6).reverse();
 const hoy=fecha(E.min).diaAbs,T=temporadaDe(ALDEA.id,hoy),P=estadoPueblo(ALDEA.id,E,hoy),fila=(t,x,ef)=>`<li>${t?`<b>${esc(t)}</b>: `:""}${esc(x)}${textoEfecto(ef)?` <small>${esc(textoEfecto(ef))}</small>`:""}</li>`;
 const se=senalPlazo(E);return(se?`<h3>El Tirón</h3><ul>${fila("",se,{})}</ul>`:"")+(P.texto||T?`<h3>Cómo está ${esc(ALDEA.nombre)}</h3><ul>${P.texto?fila("",P.texto,P.ef):""}${T?fila(T.titulo,T.texto,T.ef):""}</ul>`:"")+diarioRegiones("Alguien quiere hablar contigo","habla",p,b=>(ALDEAS[aldeaDeNpc(b.npc)].mapas.aldea||[])[0],b=>`<li class="dia-quien">${conoces(b.npc)?`<canvas data-ret="${b.npc}" width="96" height="96" aria-hidden="true"></canvas>`:""}<span><b>${esc(NPCS[b.npc].nombre)}</b>: ${esc(b.tema)}${b.busca?"":" (háblale)"}</span></li>`)+(eventoLista(E).length?`<h3>Está pasando ahora</h3><ul>${eventoLista(E).map(h=>`<li><b>${esc(h.tema)}</b> <small>(${esc(h.lugar)}${h.horas?`, de ${h.horas[0]}:00 a ${h.horas[1]}:00`:""}). ${h.quedan>=2880?`Quedan ${Math.floor(h.quedan/1440)} días.`:h.quedan>=120?`Quedan ${Math.floor(h.quedan/60)} horas.`:"Se acaba ya."}</small></li>`).join("")}</ul>`:"")+(eventoPerdido(E).length?`<h3>Lo que pasó sin ti</h3><ul>${eventoPerdido(E).map(h=>`<li><b>${esc(h.tema)}</b>: <small>${esc(h.que)}</small></li>`).join("")}</ul>`:"")+diarioRegiones("Lo que has encontrado","hallazgo",hallazgoLista(E),h=>h.mapa,h=>`<li><b>${esc(h.tema)}</b> <small>(${esc(h.lugar)}). Puedes hablarlo con ${esc(h.con.join(", "))}.</small></li>`)+diarioRegiones("Lo que pasó por los caminos","suceso",sucesoLista(E),h=>h.mapa,h=>`<li><b>${esc(h.tema)}</b> <small>(${esc(h.lugar)})${h.que?`: «${esc(h.que)}»`:""}</small></li>`)+
  ((m.length||l.length)?`<h3>Lo que ha cambiado en el pueblo</h3><ul>${m.map(k=>`<li>${esc(mundoTxt(k))}</li>`).join("")}${l.map(x=>`<li><small>${esc(x.t)}</small></li>`).join("")}</ul>`:"")}

function hablarCon(id,callado){const e=ents.find(x=>x.id===id);if(e)hablar(e,callado);return e}
function pedirMision(m,igual){const rec=ALDEA.gremio.recepcion;if(!(igual&&charla&&charla.id===rec)&&!hablarCon(rec,1))return;
 if(!igual&&m.nivel>E.pj.nivel){linea("yo",`Vengo a pedir el encargo «${m.titulo}».`);linea(rec,`—Uy… ese encargo es de nivel ${m.nivel} y tú vas por el ${E.pj.nivel}. Puede salirte caro. Si aun así lo quieres, te lo apunto.`);opciones([["Tomarlo igual",()=>pedirMision(m,1)],["Mejor elijo otro",()=>{cerrarModal();abrirMisiones()}]]);return}
 const out={lineas:[]},err=aceptarMision(m.id,out);if(err){linea(rec,"—Uy, ahora mismo no puedo darte ese: "+err+".");return}
 guardar();actualizarPanel();conLia(`Vengo a pedir el encargo «${m.titulo}».`,{mision_aceptada:m.id,titulo:m.titulo},`—¡«${m.titulo}»! Buena elección. Te lo apunto… listo, es tuyo. Ten cuidado ahí fuera y vuelve a contarme.`,out);
 const ruta=indicaciones(m);if(ruta&&charla){const rec=ALDEA.gremio.recepcion;opciones([["¿Hacia dónde tengo que ir?",()=>{linea("yo","¿Hacia dónde tengo que ir?");linea(rec,"—"+ruta);opciones(opcionesBase(rec))}],["Ya sé el camino",()=>opciones(opcionesBase(rec))]])}}
function entregarMision(m){const out={lineas:[]},err=completarMision(m.id,out);if(err){linea(ALDEA.gremio.recepcion,"—Mmm, todavía no está: "+err+".");return}
 guardar();actualizarHUD();actualizarPanel();conLia("Vengo a entregar el encargo.",{mision_completada:m.id,titulo:m.titulo,pagado:true},`—¡Lo lograste! «${m.titulo}», cumplido. Aquí tienes lo tuyo, bien ganado.`,out)}
// Pedir y entregar encargos: la recepción (Lía, en Vado) responde con frases fijas y queda en la memoria para las charlas siguientes.
function conLia(texto,motor,fijo,out){if(!charla)return;const rec=ALDEA.gremio.recepcion;linea("yo",texto);linea(rec,fijo);notas(out);pasar(TIEMPO.charla);
 E.memoria.ultimos=[...E.memoria.ultimos,{jugador:`(a ${recN()}) ${texto}`,master:fijo}].slice(-4);guardar();opciones(opcionesBase(rec))}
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
function actualizarHUD(){if(!E)return;if(E.pj.guiso&&E.min>=E.pj.guiso.hasta)delete E.pj.guiso; // se pasa el efecto de la comida
 const f=fecha(E.min),r=recursos(E.pj);
 $("fecha").textContent=`${f.dia} de ${f.mes} de ${f.anio} ER`;const cl=climaAqui(E);$("hora").textContent=`${f.hora} · ${fase(f.h)}${cl?" · "+Clima.NOMBRE[cl]:""}${alteradasYa()?" · Criaturas alteradas":""}`;
 barra("bv",E.pj.vida,r.vida);barra("bm",E.pj.mana,r.mana);barra("be",E.pj.energia,r.energia);}
// ---------- paneles a pantalla completa (se abren con teclas o con la barra de abajo) ----------
const PANELES=[["personaje","Personaje","KeyC","C"],["habilidades","Habilidades","KeyH","H"],["inventario","Inventario","KeyI","I"],["misiones","Misiones","KeyJ","J"],["bestiario","Bestiario","KeyB","B"],["mapa","Mapa","KeyM","M"],["registro","Registro","KeyR","R"],["relaciones","Relaciones","KeyN","N"]];
let pestana=null,pagBest=0,mapaAbierto=null,mapaPop=null,selInv=null; // mapaPop: aldea, pueblo o ciudad abierta sobre el mapa grande
function abrirPanel(p){if(CB)return;if(antesDelRito())return aviso(RITO_PRIMERO);if(bloqueo&&!bloqueo.panel)return;if(pestana===p){if(!PROBADOR)cerrarPanel();return}
 const nuevo=!pestana;pestana=p;bloqueo={panel:1};teclas={};ruta=[];$("libro").hidden=false;$("libro").dataset.tema=p;if(nuevo){$("libro").classList.remove("abre");void $("libro").offsetWidth;$("libro").classList.add("abre")}
 if(p!=="mapa")mapaAbierto=mapaPop=null;actualizarPanel()}
function cerrarPanel(){pestana=null;mapaAbierto=mapaPop=null;bloqueo=null;$("libro").hidden=true;selInv=null}
$("dock").innerHTML=PANELES.map(([k,t,,l])=>`<button data-p="${k}"><canvas width="32" height="32" data-dk="${k}"></canvas><span>${t}</span><kbd>${l}</kbd></button>`).join("")+`<button id="dockMenu"><canvas width="32" height="32" data-dk="menu" aria-hidden="true"></canvas><span>Menú</span><kbd>Esc</kbd></button>`;
$("dockMenu").onclick=()=>{if(bloqueo&&bloqueo.panel)cerrarPanel();if(!bloqueo)abrirOpciones()};
$("dock").querySelectorAll("canvas").forEach(c=>c.getContext("2d").drawImage(ICONO({personaje:"tela",habilidades:"baculo",inventario:"racion",misiones:"pergamino",bestiario:"libro",registro:"gema",mapa:"mapa",relaciones:"amuleto",menu:"llave"}[c.dataset.dk]),0,0));
$("libroTabs").innerHTML=PANELES.map(([k,t,,l])=>`<button data-p="${k}">${t} <kbd>${l}</kbd></button>`).join("")+`<button id="libroX" class="cerrar" aria-label="Cerrar">✕ <kbd>Esc</kbd></button>`;
document.querySelectorAll("[data-p]").forEach(b=>b.addEventListener("click",()=>abrirPanel(b.dataset.p)));
$("libroX").onclick=cerrarPanel;
addEventListener("keydown",e=>{if(!E||CB||e.target.closest("input,textarea"))return;const p=PANELES.find(x=>x[2]===e.code);
 if(p&&(!bloqueo||bloqueo.panel)){abrirPanel(p[0]);e.preventDefault();return}
 if(bloqueo&&bloqueo.panel){if(e.code==="Escape"){e.stopImmediatePropagation();if(mapaAbierto||mapaPop){if(mapaAbierto)mapaAbierto=null;else mapaPop=null;actualizarPanel()}else cerrarPanel()} // sin parar aquí, la misma pulsación abría el Menú
  if(pestana==="bestiario"&&(e.code==="ArrowRight"||e.code==="ArrowLeft")){pagBest+=e.code==="ArrowRight"?1:-1;actualizarPanel()}}},true);
const tip=t=>` data-tip="${esc(t)}"`;
const relAbiertos=new Set();
// Panel de Relaciones: la gente que conoces, agrupada por lugar y desplegable (se abre el lugar donde estás).
function relacionesPanelHTML(){
 const conocidos=Object.entries(E.relaciones||{}).filter(([id,R])=>NPCS[id]&&(R.confianza||(R.recuerdos||[]).length));
 // T-relaciones (V): por aldea o zona. Aldea = el pueblo y sus edificios (ficha de la aldea); fuera, la zona es lo que va antes de « · » en el nombre del mapa.
 const enAldea=mid=>Object.values(ALDEAS).find(A=>[...(A.mapas.aldea||[]),...(A.mapas.edificios||[])].includes(mid));
 const claveDe=mid=>enAldea(mid)?"aldea "+enAldea(mid).id:String(mid).split("_")[0],nomZona=mid=>mid==="torre"?"Llanos de Trigoalto":String(MAPAS[mid]&&MAPAS[mid].nombre||mid).split(" · ")[0];
 const lugarDe=id=>{for(const[mid,m]of Object.entries(MAPAS))if(m.npcs&&m.npcs.some(n=>n.id===id))return enAldea(mid)?[claveDe(mid),enAldea(mid).nombre,m.nombre]:[claveDe(mid==="torre"?"llanos_3":mid),mid==="torre"?"Llanos de Trigoalto":nomZona(mid),m.nombre];return["otros","Otros lugares",""]};
 const grupos=new Map();for(const[id,R]of conocidos){const[mid,nom,sitio]=lugarDe(id);if(!grupos.has(mid))grupos.set(mid,{nom,l:[]});grupos.get(mid).l.push([id,R,sitio])}
 const ORD=["aldea "+ALDEA.id,...ALDEA.zonas.map(z=>z.id)],aqui=claveDe(E.mapa==="torre"?"llanos_3":E.mapa),pos=k=>ORD.includes(k)?ORD.indexOf(k):99;
 const orden=[...grupos.entries()].sort((a,b)=>(b[0]===aqui)-(a[0]===aqui)||pos(a[0])-pos(b[0]));
 if(!orden.length)return`<div class="reg-p"><h2>Relaciones</h2><p class="nota">Aún no conoces a nadie. Habla con la gente: lo que les digas y hagas cambia cómo te tratan.</p></div>`;
 const sinElegir=relAbiertos.size===0;
 return`<div class="reg-p"><h2>Relaciones</h2><p class="nota">La gente que conoces, por aldea o zona. Toca una para abrirla o cerrarla.</p>${orden.map(([mid,g])=>`<details class="rel-l" data-m="${mid}"${relAbiertos.has(mid)||(sinElegir&&mid===aqui)?" open":""}><summary>${esc(g.nom)}<small>${g.l.length} ${g.l.length===1?"persona":"personas"}</small></summary><ul class="rels">${g.l.sort((a,b)=>b[1].confianza-a[1].confianza).map(([id,R,sitio])=>{const lug=sitio&&sitio!==g.nom?sitio.split(" · ").slice(sitio.includes(" · ")?1:0).join(" · "):"";return`<li><canvas data-ret="${id}" width="96" height="96" aria-hidden="true"></canvas><div><div class="rel"><b>${esc(nombreVisto(id))}</b> ${TRATO(R.confianza)}${barraRel(R.confianza)}</div><span class="papel">${esc(NPCS[id].papel||"")}${lug?" · "+esc(lug):""}</span>${(R.recuerdos||[]).length?`<small>${esc(R.recuerdos[R.recuerdos.length-1])}</small>`:""}</div></li>`}).join("")}</ul></details>`).join("")}</div>`}
function actualizarPanel(){if(!E||!pestana)return;document.querySelectorAll("#libroTabs [data-p]").forEach(b=>b.setAttribute("aria-selected",b.dataset.p===pestana));
 const pj=E.pj,r=recursos(pj),C=CLASES[pj.clase],el=$("contenido"),hecho=err=>{if(err)aviso(err);guardar();actualizarHUD();actualizarPanel()};
 const ico=(k,cls="ico")=>`<canvas class="${cls}" width="32" height="32" data-i="${k}"></canvas>`;
 if(pestana==="relaciones"){el.innerHTML=relacionesPanelHTML();pintarRetratos(el);el.querySelectorAll("details[data-m]").forEach(d=>d.addEventListener("toggle",()=>{d.open?relAbiertos.add(d.dataset.m):relAbiertos.delete(d.dataset.m)}));return}
 if(pestana==="registro"){const l=(E.registro||[]).slice().reverse(),u=E.ultTurno;
  el.innerHTML=`<div class="reg-p"><h2>Registro</h2><p class="nota">Lo último que te ha pasado, lo más reciente arriba.</p><h3>Historia reciente</h3>${l.length?`<ul>${l.map(x=>`<li><small>${esc(x.f)}</small> ${esc(x.t)}</li>`).join("")}</ul>`:`<p class="nota">Aún no ha pasado nada que contar.</p>`}
   ${u&&u.lineas.length?`<h3>Último turno de combate · ${esc(u.f)}</h3><ul>${u.lineas.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}</div>`;return}
 if(pestana==="personaje"){const P=combatientePJ(pj);
  el.innerHTML=`<div class="pj3"><section class="pj-retrato"><h2>${esc(pj.nombre)}</h2>${figuraEquipoHTML(pj.equipo,"mini",true)}<p>${RAZAS[pj.raza].nombre} · ${C.nombre}${pj.subclase?` (${esc(pj.subclase)})`:""} · ${fecha(E.min).anio-pj.nacido} años</p>${pj.subclase?`<p class="nota"${tip("Rasgo de tu subclase")}>${esc((SUBCLASES[pj.clase].find(x=>x[0]===pj.subclase)||[])[2]||"")}</p>`:pj.nivel<20?`<p class="nota">Tu camino (subclase) puede revelarse desde el nivel 10 y seguro en el 20, según cómo juegues.</p>`:""}
   <p class="nivel">Nivel ${pj.nivel}</p><div class="xp"${tip(`Te faltan ${xpSubir(pj.nivel)-pj.xp} XP para el nivel ${pj.nivel+1}.`)}><i style="width:${100*pj.xp/xpSubir(pj.nivel)}%"></i><span>XP ${pj.xp}/${xpSubir(pj.nivel)}</span></div>
   <p class="dinero">${ico("moneda")} ${dinero(pj.cobre)}</p></section>
  <section><h3>Atributos</h3>${pj.libres?`<p class="alerta">Tienes ${pj.libres} punto${pj.libres>1?"s":""} para repartir. Pasa el ratón por un atributo para ver para qué sirve.</p>`:`<p class="nota">Pasa el ratón por un atributo para ver para qué sirve. Al subir de nivel ganas 2 puntos para repartir.</p>`}
   <table class="atr">${ATR.map(k=>{const f=atrFinal(pj,k),dif=f-pj.atr[k];return`<tr${C.clave.includes(k)?' class="clave"':""}${tip(ATR_DESC[k])}><td>${ATR_NOMBRE[k]}</td><td>${pj.atr[k]}${dif>.05?` <small>(${f.toFixed(1)} con equipo)</small>`:""}</td><td>${pj.libres?`<button class="mas" data-l="${k}" aria-label="Subir ${ATR_NOMBRE[k]}">+</button>`:""}</td></tr>`}).join("")}</table>
   <p class="nota">En dorado, los atributos clave de tu clase: suben 2 por nivel en vez de 1.</p>${pj.guiso?`<p class="nota">Por lo que comiste: +${+pj.guiso.k} de ${ATR_NOMBRE[pj.guiso.atr]} durante ${Math.max(1,Math.ceil((pj.guiso.hasta-E.min)/60))} h más.</p>`:""}</section>
  <section><h3>Recursos</h3><table class="atr">
   <tr${tip("10 + 3 × Vitalidad + 3 × Nivel. Fuera de combate vuelve sola, poco a poco.")}><td>Vida</td><td>${Math.round(pj.vida)}/${r.vida}</td></tr>
   <tr${tip("Cuánta Vida recuperas por cada hora de juego, sin dormir ni curarte: 1 + Vitalidad ÷ 5, más el 5 % de tu Vida máxima. El Maná y la Energía igual, con Voluntad y Aguante.")}><td>Regeneración de Vida</td><td>${regenVida(pj)} por hora</td></tr>
   <tr${tip("2 × Magia + 3 × Nivel. Lo gastan los hechizos.")}><td>Maná</td><td>${Math.round(pj.mana)}/${r.mana}</td></tr>
   <tr${tip("En combate recuperas Voluntad ÷ 5 de Maná cada turno.")}><td>Maná por turno</td><td>${Math.max(1,Math.floor(pj.atr.vol/5))*((talentoSauce(pj)||{}).corriente||1)}</td></tr>
   <tr${tip("2 × Aguante + 3 × Nivel. La gastan las técnicas.")}><td>Energía</td><td>${Math.round(pj.energia)}/${r.energia}</td></tr>
   <tr${tip("En combate recuperas Aguante ÷ 5 de Energía cada turno.")}><td>Energía por turno</td><td>${Math.max(1,Math.floor(pj.atr.agu/5))*((talentoSauce(pj)||{}).corriente||1)}</td></tr>
   <tr${tip("5 % + Suerte ÷ 2, máximo 40 %. Un crítico hace ×1,5 de daño.")}><td>Crítico</td><td>${Math.round(Math.min(40,5+P.a.sue/2)+(P.critA||0))} %</td></tr>
   <tr${tip(`Lo que pega un golpe de Poder 10 antes de contar la defensa del enemigo: el daño de tu arma más la mitad de tu ${ATR_NOMBRE[P.escala]}.`)}><td>Ataque con el arma</td><td>${Math.round(P.a.arma)} ${esc(P.base)}</td></tr>
   <tr${tip("Lo que pega un hechizo de Poder 10 antes de contar la defensa: su fuerza propia, que crece con tu nivel (o el daño de tu arma, si escala con Magia y es mayor), más la mitad de tu Magia. También decide cuánto curas.")}><td>Fuerza de tus hechizos</td><td>${Math.round(P.a.hechizo)}</td></tr>
   <tr${tip("Porcentaje del daño que haces con el arma que llevas. Es mayor con las armas de tu clase y sube 1 por combate ganado con ella.")}><td>Maestría con el arma</td><td>${Math.round(P.maes*100)} %</td></tr></table>
   <div class="talento"><b>Talento: ${esc(pj.talento)}</b><p>${esc(TALENTO_DESC[pj.talento]||"")}</p>${(s=>s?`<p class="nota">Exclusivo del sauce de ${esc(ALDEAS[s.aldea].nombre)}.</p>`:"")(talentoSauce(pj))}${pj.talento==="Lomo Duro"?pj.lomo?`<p>Elegiste ${ATR_NOMBRE[pj.lomo]}: +3.</p>`:`<p class="alerta">Elige el atributo que sube 3 puntos. No se puede cambiar después.</p><p><select id="lomoA" aria-label="Atributo">${ATR.map(k=>`<option value="${k}">${ATR_NOMBRE[k]}</option>`).join("")}</select> <button id="lomoB">Subir 3</button></p>`:""}</div>
   <div class="talento"><b>Tu clase (${C.nombre})</b><p>${esc(descClase(pj.clase))}</p></div>
   <div class="talento"><b>Rasgo de raza (${RAZAS[pj.raza].nombre})</b><p>${esc(RAZAS[pj.raza].rasgo)}</p></div></section></div>`;
  pintarFigura(el,"mini",aspectoPJ(pj));el.querySelectorAll("[data-eq]").forEach(b=>b.onclick=()=>{selInv={r:b.dataset.eq};abrirPanel("inventario")});
  el.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{ponerLibre(pj,b.dataset.l);hecho()});
  if($("lomoB"))$("lomoB").onclick=()=>{const k=$("lomoA").value;if(pj.lomo||!ATR.includes(k))return;pj.lomo=k;pj.atr[k]+=3;hecho(`${ATR_NOMBRE[k]} sube 3 puntos.`)}}
 if(pestana==="habilidades")pintarArbol(el,pj,hecho,{esc,iconoHab,objArte,aviso});
 if(pestana==="inventario"){const eq=pj.equipo,pos={cabeza:"a2",cuello:"b3",arma:"b1",cuerpo:"c2",secundaria:"c3",manos:"c1",anillo1:"d1",pies:"d2",anillo2:"d3"};
  el.innerHTML=`<div class="inv3"><section class="muneco"><h3>Equipo</h3><div class="ranuras">${Object.entries(RANURAS).map(([rr,n])=>{const it=eq[rr]||(rr==="secundaria"&&eq.arma&&eq.arma.dosManos?{dos:1}:null);
    return`<button class="ranura${it&&!it.dos?" llena":""}${selInv&&selInv.r===rr?" sel":""}"${it&&!it.dos?rarAttr(piezaReal(pj,it)):""} data-r="${rr}" style="grid-area:${pos[rr]}">${it&&!it.dos?ico(icoK(it)):""}<small>${it&&it.dos?"Dos manos":n}</small></button>`}).join("")}<canvas id="mini" width="64" height="80" style="grid-area:b2"></canvas></div>
    ${eq.cabeza?`<button class="sec" id="verCasco" aria-pressed="${!pj.sinCasco}">Cabeza: ${pj.sinCasco?"oculta":"visible"}</button>`:""}<p class="dinero">${ico("moneda")} ${dinero(pj.cobre)}</p></section>
   <section><h3>Bolsa <small class="nota">${pj.inventario.length}/${BOLSA_MAX}</small></h3><div class="bolsa">${Array.from({length:BOLSA_MAX},(_,i)=>{const it=pj.inventario[i];return`<button class="celda${selInv&&selInv.b===i?" sel":""}"${rarAttr(piezaReal(pj,it))} data-b="${i}"${it?"":" disabled"}>${it?ico(icoK(it))+(it.n>1?`<i>${it.n}</i>`:""):""}</button>`}).join("")}</div><p class="peso${cargaDe(pj)>capacidad(pj)?" alerta":" nota"}" id="pesoTot">Peso: <b>${fmtPeso(cargaDe(pj))}</b> / ${fmtPeso(capacidad(pj))} kg <small>(equipo incluido)</small>${!puedeCorrer(pj)?`<br>Vas pasado de peso por ${fmtPeso(cargaDe(pj)-capacidad(pj))} kg: ${puedeCaminar(pj)?"no puedes correr.":"no puedes caminar. Tira algo."}`:""}</p></section>
   <section class="detalle" id="detalle"></section></div>`;
  $("mini").getContext("2d").drawImage(spritePJ(aspectoPJ(pj),"abajo",0),0,0);
  if($("verCasco"))$("verCasco").onclick=()=>{pj.sinCasco=!pj.sinCasco;guardar();abrirPanel("inventario")};
  const it=selInv?piezaReal(pj,selInv.r?eq[selInv.r]:pj.inventario[selInv.b]):null;
  if(!it)$("detalle").innerHTML=`<h3>Detalle</h3><p class="nota">Haz clic en un objeto de tu equipo o de la bolsa para ver qué hace.</p>`;
  else{const usable=OBJ[it.id]&&(OBJ[it.id].vida||OBJ[it.id].mana||OBJ[it.id].ene||OBJ[it.id].eneP||it.id==="vendas"&&pj.talento==="Manos de Sanador");
   const cod=OBJ[it.id]&&OBJ[it.id].codice,zur=selInv.r==="secundaria"&&it.ranura==="arma",stat=it.ranura==="arma"?`${zur?"<p>Segunda arma: tu ataque básico da otro golpe de Poder 5 con ella.</p>":""}<p><b>Daño ${Math.round(danoArma(it))} ${esc(baseArma(it,pj.clase))}</b> + la mitad de tu ${ATR_NOMBRE[escalaArma(pj.clase,it.tipo)]} <span class="nota">(ataque ${Math.round(ataquePJ(zur?pj:{...pj,equipo:{...pj.equipo,arma:it}},"arma",it))})</span></p>${!zur&&statArma(it)?`<p><b>${ATR_NOMBRE[escalaArma(pj.clase,it.tipo)]} +${statArma(it)}</b> mientras la llevas</p>`:""}`:it.atr?`<p><b>${ATR_NOMBRE[it.atr]}</b>: ${pj.atr[it.atr]} → ${conEquipo(pj.atr[it.atr],it).toFixed(1)} <span class="nota">(+${(conEquipo(pj.atr[it.atr],it)-pj.atr[it.atr]).toFixed(1)})</span></p>`:"";
   $("detalle").innerHTML=`<div class="det-cab"${rarAttr(it)}>${ico(icoK(it),"ico grande")}<div><h3>${esc(it.nombre)}${it.n>1?" ×"+it.n:""}</h3><p class="nota">${it.ranura?`${RANURAS[zur?"secundaria":it.ranura==="anillo"?"anillo1":it.ranura]}${it.dosManos?" (dos manos)":""} · ${it.rareza} · nivel ${it.nivel}`:it.material?`Material ${it.rareza.toLowerCase()}`:OBJ[it.id]&&OBJ[it.id].codice?"Códice":PECES[it.id]?nombrePez(it):OBJ[it.id]&&OBJ[it.id].util?"Para pescar":"Consumible"}</p></div></div>
    ${stat}${!selInv.r&&it.ranura&&!armaVetada(pj,it)?cmpEq(pj,it):""}${armaVetada(pj,it)?"":rasgosHTML(pj,it)}${OBJ[it.id]?`<p>${esc(objDe(it).d)}.</p>`:""}${it.ranura&&it.d?`<p class="nota">${esc(it.d)}.</p>`:""}${cod&&pj.codice?`<p class="nota">Ya tienes vinculado ${esc(pj.codice.nombre)}. Solo puedes llevar un códice.</p>`:""}${it.material?`<p class="nota">Se vende en el almacén y sirve en la forja, la alquimia o la cocina.</p>`:""}
    ${armaVetada(pj,it)?`<p class="alerta">Los monjes pelean con las manos desnudas: no puedes usar armas ni escudos.</p>`:it.nivel>pj.nivel?`<p class="alerta">Necesitas nivel ${it.nivel} para equiparlo.</p>`:!selInv.r&&faltaReq(pj,it)?`<p class="alerta">${faltaReq(pj,it)}</p>`:""}<p class="nota">Vale ${dinero(valor(it))}. Peso: ${fmtPeso(pesoUni(it))} kg${it.n>1?` c/u · ${fmtPeso(pesoUni(it)*it.n)} kg en total`:""}.</p>
    ${selInv.tirar&&!selInv.r?`<p class="alerta">¿Tirar ${esc(it.nombre)}${it.n>1?" ×"+it.n:""}? Se pierde para siempre.${E.misiones&&MISIONES.some(m=>m.entrega===it.id&&E.misiones.activas[m.id]!==undefined)?" Ojo: un encargo activo lo necesita.":""}</p><div class="botones">${it.n>1?`<button id="tirar1" class="sec">Tirar uno</button>`:""}<button id="tirarT">${it.n>1?"Tirar todos":"Sí, tirar"}</button><button id="tirarNo" class="sec">Cancelar</button></div>`:`<div class="botones">${selInv.r?`<button id="accion" class="sec">Quitar</button>`:it.ranura?`${armaVetada(pj,it)?"":`<button id="accion">Equipar</button>`}${puedeZurda(pj,it)?`<button id="zurda">En la otra mano</button>`:""}`:usable?`<button id="accion">Usar</button>`:cod&&!pj.codice?`<button id="vinc">${selInv.vinc?"¿Seguro? No se puede deshacer":"Vincular para siempre"}</button>`:""}${selInv.r?"":`<button id="tirar" class="sec">Tirar</button>`}</div>`}`;
   if($("vinc"))$("vinc").onclick=()=>{if(!selInv.vinc){selInv.vinc=true;return actualizarPanel()}const e=vincularCodice(pj,cod,fecha(E.min).diaAbs);selInv=null;hecho(e);if(!e)aviso(`Has vinculado ${pj.codice.nombre}. Su rama ya brota en tu sauce, en Habilidades.`,1)};
   const sueltas=[],avisarSueltas=()=>{if(sueltas.length)aviso(`Ya no te da la Fuerza para llevar ${sueltas.join(" y ")}: a la bolsa.`,1)};
   if($("zurda"))$("zurda").onclick=()=>{const e=equiparZurda(pj,selInv.b,sueltas);selInv=null;hecho(e);avisarSueltas()};
   const a=$("accion");if(a)a.onclick=()=>{if(selInv.r){hecho(quitar(pj,selInv.r,sueltas));selInv=null;actualizarPanel();avisarSueltas()}else if(it.ranura){const e=equipar(pj,selInv.b,sueltas);selInv=null;hecho(e);avisarSueltas()}else{usarFuera(selInv.b);selInv=null;actualizarPanel()}};
    // N08: tirar objetos de la bolsa, con confirmación dentro de la propia ventana
    {const bT=$("tirar");if(bT)bT.onclick=()=>{selInv.tirar=true;actualizarPanel()};
     const bN=$("tirarNo");if(bN)bN.onclick=()=>{delete selInv.tirar;actualizarPanel()};
     const b1=$("tirar1");if(b1)b1.onclick=()=>{it.n--;delete selInv.tirar;hecho("Tiras uno: "+it.nombre+".")};
     const bA=$("tirarT");if(bA)bA.onclick=()=>{const nom=it.nombre,c=it.n||1;pj.inventario.splice(selInv.b,1);selInv=null;hecho("Tiras "+nom+(c>1?" ×"+c:"")+".")}}}
  el.querySelectorAll("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
  el.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{selInv=eq[b.dataset.r]?{r:b.dataset.r}:null;actualizarPanel()});
  el.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{selInv={b:+b.dataset.b};actualizarPanel()})}
 if(pestana==="misiones"){const M=E.misiones||{activas:{},hechas:[]},act=MISIONES.filter(m=>M.activas[m.id]!==undefined);
  el.innerHTML=`<div class="diario"><h2>Diario de encargos</h2>`+(E.guia===ALDEA.gremio.mapa?`<div class="encargo"><b>Inscríbete en el gremio</b><p>${esc(primerNombre(ALDEA.bienvenida.npc))} quiere que se inscriban juntos. ${ALDEA.gremio.senas} Sigue la flecha.</p></div>`:"")+
   (act.length?act.map(m=>{const n=m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n:M.activas[m.id],pr=mjParte(premioMision(m));return`<div class="encargo">${dibMision(m)}<span class="sello">Aceptado</span><b>${esc(m.titulo)}</b> <small>nivel ${m.nivel}</small><p>${esc(m.desc)}</p>${origenMision(m)}${indicaHTML(m)}<p class="prog">Progreso: ${Math.min(n,m.n)}/${m.n}${n>=m.n?" · ¡Listo! Cobra con "+recN()+" en el gremio.":""}</p>${n>=m.n?"":`<p class="nota">Plazo: ${textoPlazo(diasPlazo(m.id))}. Si lo dejas vencer, ${NPCS[m.pide]?esc(primerNombre(m.pide)):"el pueblo"} confiará menos en ti. Abandonarlo pronto cuesta menos.</p>`}<p class="nota">Recompensa: ${pr.xp} XP y ${dinero(pr.cobre)}${mjNotaPago()}</p>${misionDeQuien(m.id)}</div>`}).join(""):`<p>No tienes ningún encargo. ${E.gremio?"Toma uno en el tablón del gremio.":"Inscríbete con "+recN()+" en el gremio para tomar trabajos."}</p>`)+
   (encargosVivos().length?`<h3>Encargos de la gente</h3>`+encargosVivos().map(x=>{const pr=mjParte(premioMision(x)),n=encLleva(x),listo=encListo(x),vuelve=`Vuelve con ${esc(NPCS[x.npc].nombre)}.`;return`<div class="encargo">${dibMision(x)}<span class="sello">Aceptado</span><b>${esc(x.titulo)}</b> <small>de ${esc(NPCS[x.npc].nombre)}</small><p>${esc(x.objetivo)}</p>${origenMision(x)}${indicaHTML(x)}${x.n?`<p class="prog">Progreso: ${Math.min(n,x.n)}/${x.n}${listo?" · ¡Listo! "+vuelve:""}</p>`:x.tipo==="escolta"&&listo?`<p class="prog">¡Parece que ya está! ${vuelve}</p>`:""}<p class="nota">Recompensa: ${pr.xp} XP y ${dinero(pr.cobre)}${mjNotaPago()}</p></div>`}).join(""):"")+encargosAjenosHTML()+
   histDiarioHTML()+(M.hechas.length?`<h3>Cumplidos</h3><ul>${Object.entries(M.hechas.reduce((a,id)=>(a[id]=(a[id]||0)+1,a),{})).filter(([id])=>MISIONES.some(m=>m.id===id)).map(([id,n])=>`<li>${esc(MISIONES.find(m=>m.id===id).titulo)}${n>1?` ×${n}`:""}</li>`).join("")}</ul>`:"")+`</div>`;pintarDiario(el)}
 if(pestana==="bestiario"&&libroExtra(el))return;
 if(pestana==="bestiario"){const ks=Object.keys(ESPECIES).filter(k=>E.bestiario[k]);
  if(!ks.length){el.innerHTML=`<div class="libro-b"><div class="pag"><h2>Bestiario</h2><p>Aún no has visto ningún monstruo. Lo que aprendas de cada especie se irá anotando en estas páginas.</p></div><div class="pag"></div></div>`;return}
  pagBest=(pagBest%ks.length+ks.length)%ks.length;const k=ks[pagBest],x=bestDe(k),S=ESPECIES[k],F=FICHA[k];
  const desc=n=>{const h=F.habs.find(y=>y.nombre===n);return h?h.d||habDesc(h):"Golpe básico."};
  el.innerHTML=`<div class="libro-b"><div class="pag izq"><h2>${esc(S.nombre)}</h2><canvas id="bspr"></canvas>
   <p>${x.derrotados?`Nivel ${S.nivel} · ${S.rango} · da ${xpEspecie(k)} XP`:"Nivel desconocido"}</p><p>Derrotados: <b>${x.derrotados}</b></p>${x.derrotados?"":`<p class="nota">Derrota uno para ver su barra de vida en combate.</p>`}<h3>Dónde la has visto</h3>${zonasVistasHTML(x)}</div>
   <div class="pag der"><h3>Ataques vistos</h3>${x.ataques.length?`<ul>${x.ataques.map(n=>`<li><b>${esc(n)}</b>: ${esc(desc(n))}</li>`).join("")}</ul>`:`<p class="nota">Aún no le has visto atacar.</p>`}
   <h3>Cómo le afecta</h3>${Object.keys(x.tipos).length?`<ul>${Object.entries(x.tipos).map(([t,e])=>`<li>${esc(t)}: <b>${esc(e)}</b></li>`).join("")}</ul>`:`<p class="nota">Golpéalo con distintos tipos de daño para descubrirlo.</p>`}
   ${Object.keys(x.estados).length?`<h3>Estados</h3><ul>${Object.entries(x.estados).map(([t,ok])=>`<li>${esc(t)}: ${ok?"le afecta":"lo resistió"}</li>`).join("")}</ul>`:""}</div>
   <button class="hoja-ant" id="bAnt" aria-label="Página anterior">◂</button><button class="hoja-sig" id="bSig" aria-label="Página siguiente">▸</button><p class="folio">${pagBest+1} / ${ks.length} · ← → para pasar página</p></div>`;
  const img=sprMonstruo(k,0,0),c=$("bspr"),g=img.hd||img;c.width=g.width;c.height=g.height;c.getContext("2d").drawImage(g,0,0);
  $("bAnt").onclick=()=>{pagBest--;actualizarPanel()};$("bSig").onclick=()=>{pagBest++;actualizarPanel()}}
 if(pestana==="mapa")pintarPanelMapa(el)}
// Pestaña Mapa: el mapa grande de Eredia (el de la presentación) y, encima, en una ventana, el lugar elegido y sus mapas.
function pintarPanelMapa(el){const zs=E.zonas||[ALDEA.centro],A=mapaPop&&ALDEAS[mapaPop];
 el.innerHTML=`<div class="pergamino mapa-grande">${continenteHTML(zs,ALDEA.id,E,!!A)}<p>Haz clic en un lugar donde ya estuviste para verlo de cerca.</p><div class="botones"><button id="mapaAqui">Ver ${esc(ALDEA.nombre)}</button></div>${mazmorraHTML(E)}</div>${A?`<div class="mapa-pop"><div id="mapaCaja">${lugarHTML(A,zs)}</div></div>`:""}`;
 const ir=(sel,fn)=>el.querySelectorAll(sel).forEach(n=>n.onclick=()=>{fn(n.dataset);actualizarPanel()});
 ir(".mapa-grande g.zona[data-aldea]",d=>mapaPop=d.aldea);ir("#mapaAqui",()=>mapaPop=ALDEA.id);
 if(!A)return;
 el.querySelector(".mapa-pop").onclick=e=>{if(e.target===e.currentTarget){mapaAbierto=mapaPop=null;actualizarPanel()}};
 if(mapaAbierto)return mapaLocal(mapaAbierto);
 ir("g[data-z]",d=>mapaAbierto=mapaDeZona(d.z,E.mapa,E.visto));ir("[data-vecina]",d=>mapaPop=d.vecina);ir("#mapaVolver",()=>mapaPop=null)}
// Las zonas recorridas de una aldea, pueblo o ciudad, con los lugares vecinos a los que llevan sus caminos.
function lugarHTML(A,zs){const aqui=A.id!==ALDEA.id?"":MAPAS[E.mapa].interior?ALDEA.centro:(MAPAS[E.mapa].zona||ALDEA.centro);
 const nivelDe=id=>{const n=[...new Set(spawnsZona(id).filter(sp=>E.bestiario[sp.especie]&&E.bestiario[sp.especie].derrotados).map(sp=>ESPECIES[sp.especie].nivel))];return n.length?`nivel ${Math.min(...n)}${n.length>1?"–"+Math.max(...n):""}`:""};
 const vecinas=RUTAS_CAMINO.VECINAS.filter(p=>p.includes(A.id)).map(p=>ALDEAS[p[0]===A.id?p[1]:p[0]]).filter(B=>B.zonas.some(z=>zs.includes(z.id)));
 return`<div class="pergamino"><h2>${esc(A.region)}</h2><svg viewBox="0 0 100 80" class="valle">${A.caminos.filter(([a,b])=>zs.includes(a)&&zs.includes(b)).map(([a,b,h])=>{const P=A.zonas.find(z=>z.id===a),Q=A.zonas.find(z=>z.id===b);return`<line x1="${P.x}" y1="${P.y}" x2="${Q.x}" y2="${Q.y}"/>${h?`<text x="${(P.x+Q.x)/2+1}" y="${(P.y+Q.y)/2-1}" class="h">${h} h</text>`:""}`}).join("")}
   ${A.zonas.filter(z=>zs.includes(z.id)).map(z=>`<g class="zona${z.id===aqui?" aqui":""}" data-z="${z.id}"><circle cx="${z.x}" cy="${z.y}" r="3.2"/><text x="${z.x}" y="${z.y+7}">${esc(z.nombre)}</text><text x="${z.x}" y="${z.y+11}" class="h">${nivelDe(z.id)}</text></g>`).join("")}
   <text x="92" y="10" class="rosa">N</text><path d="M92 12 L90 18 L92 16.5 L94 18 Z" class="rosa"/></svg>
   <p>Solo aparecen las zonas donde ya estuviste. Haz clic en una para ver su mapa.</p>
   <div class="botones">${vecinas.map(B=>`<button data-vecina="${B.id}">Ir a ${esc(B.nombre)}</button>`).join("")}<button id="mapaVolver" class="sec">Vista grande</button></div></div>`}

// ---------- guardar ----------
function guardar(){if(!E||PROBADOR||PRUEBA)return;E.t=Date.now();E.id=E.id||Date.now().toString(36);try{localStorage.setItem(CLAVE,JSON.stringify(E))}catch(e){}nubeGuardar()}
// ---------- guardado en la cuenta de Claude (privado de cada jugador) ----------
// La partida vive en el navegador y se copia a la cuenta cada pocos segundos; al abrir en otro equipo se trae la más reciente.
let nube=null,nubeT=null,nubeOcupada=0;
const nubeLista=(async()=>{try{if(!window.claude||!window.claude.use)return null;const[db,u]=await Promise.all([window.claude.use("db"),window.claude.use("user")]);if(!db||!u)return null;
 const id=await u.id();if(!id)return null;return nube=db.doc("data/users/"+id+"/partida")}catch(e){return null}})();
function nubeGuardar(){if(!nube||nubeT||PROBADOR||PRUEBA)return;nubeT=setTimeout(async()=>{nubeT=null;if(PROBADOR)return;if(nubeOcupada||!E)return nubeGuardar();nubeOcupada=1;try{await nube.set({t:E.t,id:E.id,json:JSON.stringify(E)})}catch(e){}nubeOcupada=0},8000)}
async function nubeRevisar(){if(PRUEBA)return;const d=await nubeLista;if(!d)return;let snap;try{snap=await d.get()}catch(e){return}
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
function archivar(){if(PRUEBA){PRUEBA=null;try{E=JSON.parse(localStorage.getItem(CLAVE))}catch(e){E=null}if(!E)return true} // lo que se archiva es la partida de verdad, no la de prueba
 guardar();const l=listaPartidas().filter(p=>p.id!==E.id);l.unshift({id:E.id,nombre:E.pj.nombre,clase:(CLASES[E.pj.clase]||{}).nombre||"",nivel:E.pj.nivel,t:E.t});
 try{localStorage.setItem("vado_p_"+E.id,JSON.stringify(E));localStorage.setItem(LISTA_K,JSON.stringify(l));localStorage.removeItem(CLAVE)}catch(e){return false}clearTimeout(nubeT);E=null;return true}
function abrirPartidas(){const l=listaPartidas();
 abrirModal(`<h2>${E?"Cambiar de personaje":"Partidas guardadas"}</h2>${E?`<p>Tu partida con <b>${esc(E.pj.nombre)}</b> se guarda y puedes volver a ella cuando quieras.</p>`:""}
  ${E&&TITULO?`<div class="fila-partida"><span><b>${esc(E.pj.nombre)}</b> · ${esc((CLASES[E.pj.clase]||{}).nombre||"")} nivel ${E.pj.nivel} (partida actual)</span><button class="sec" id="pBorrarActual">Borrar</button></div>`:""}
  ${l.length?l.map(p=>`<div class="fila-partida"><canvas data-sp="${esc(p.id)}" width="64" height="80" style="width:48px;height:60px;background:var(--pan2);border-radius:6px" aria-hidden="true"></canvas><span><b>${esc(p.nombre)}</b> · ${esc(p.clase)} nivel ${p.nivel}</span><button data-jugar="${esc(p.id)}">Continuar</button><button class="sec" data-exportar="${esc(p.id)}">Exportar</button><button class="sec" data-quitar="${esc(p.id)}">Borrar</button></div>`).join(""):`<p class="nota">No hay otras partidas guardadas.</p>`}
  <div class="botones">${E?`<button id="pNuevo">Crear otro personaje</button>`:""}<button id="pImportar" class="sec">Importar partida</button><button id="pVolver" class="sec">Volver</button></div>`,true);
 // Sprite de cada personaje guardado, para reconocerlo de un vistazo
 $("modal").querySelectorAll("[data-sp]").forEach(c=>{try{const g=JSON.parse(localStorage.getItem("vado_p_"+c.dataset.sp)||"null");if(g&&g.pj)c.getContext("2d").drawImage(spritePJ(aspectoPJ(g.pj),"abajo",0),0,0)}catch(e){c.remove()}});
 $("pImportar").onclick=abrirImportar;
 if($("pBorrarActual"))$("pBorrarActual").onclick=borrarPersonaje;
 $("modal").querySelectorAll("[data-exportar]").forEach(b=>b.onclick=()=>{const g=localStorage.getItem("vado_p_"+b.dataset.exportar);if(g)exportarPartida(JSON.parse(g),abrirPartidas)});
 $("pVolver").onclick=()=>E&&!TITULO?abrirOpciones():cerrarModal();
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
const PARTIDA_V=1;
// Aldea donde empieza un personaje nuevo: al azar entre las terminadas. ?aldea=<id> fuerza una, para probarla antes de darla por lista.
// En red la elige quien crea el mundo; «al azar» sale del código de la sala, así todo el grupo empieza en la misma.
// Aldea elegida en el título para la partida nueva; vacía = al azar.
const aldeaElegida=()=>{try{return sessionStorage.getItem("vado_aldea")||""}catch(e){return""}};
const opcionesAldea=sel=>`<option value="">Al azar entre las siete</option>${Object.values(ALDEAS).filter(a=>a.rito).map(a=>`<option value="${a.id}"${a.id===sel?" selected":""}>${esc(a.nombre)}</option>`).join("")}`;
function aldeaNueva(){const q=MULTI?MULTI.aldea:new URLSearchParams(location.search).get("aldea")||aldeaElegida(),l=aldeasDeInicio();if((ALDEAS[q]||{}).rito)return q; // pueblos y ciudades no tienen rito: no se empieza en ellos
 return l[MULTI?[...String(MULTI.codigo)].reduce((n,c)=>(n*31+c.charCodeAt(0))%9973,0)%l.length:Math.floor(Math.random()*l.length)]||ALDEA_BASE}
function prepararPartida(g){g.aldea=g.aldea||ALDEA_BASE;g.v=g.v||0;if(g.mapa==="llanos"){const n=g.y>=24?1:g.y>=11?2:3;g.mapa="llanos_"+n;g.x=23;g.y=n===1?27:14} /* partidas antiguas: los Llanos ahora son tres partes */ migrarEquipo(g.pj);migrarPJ(g.pj);sinContradiccion(g);g.pj.aspecto=normalizar(g.pj.aspecto);g.bestiario=g.bestiario||{};g.relaciones=g.relaciones||{};g.memoria=g.memoria||{resumen:"",ultimos:[]};g.v=PARTIDA_V;return g}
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
 if(!o||typeof o!=="object")throw"El archivo no es una partida de Los Sauces de Eredia.";
 let g=o,sinHuella=true;
 if(o.formato!==undefined){if(o.formato!==FORMATO)throw"El archivo no es una partida de Los Sauces de Eredia.";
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
function borrarPersonaje(){if(pestana)cerrarPanel();abrirModal(`<h2>¿Borrar personaje?</h2><p>Se pierde esta partida y el mundo vuelve a su estado original.</p><div class="botones"><button id="si">Borrar y crear otro</button><button id="no" class="sec">Cancelar</button></div>`,1);
 $("no").onclick=cerrarModal;$("si").onclick=async()=>{$("si").disabled=true;clearTimeout(nubeT);try{localStorage.removeItem(CLAVE)}catch(e){}try{const d=await nubeLista;if(d)await d.delete()}catch(e){}location.reload()}}

// ---------- combate (parte 2): el motor resuelve, aquí solo se muestra como escena animada ----------
let CB=null;
const bestDe=esp=>{if(!ESPECIES[esp])return{derrotados:1,ataques:[],tipos:{},estados:{}}; // el rival de un duelo no va al bestiario
 const b=E.bestiario[esp]=E.bestiario[esp]||{};b.visto=1;b.derrotados=b.derrotados||0;b.ataques=b.ataques||[];b.tipos=b.tipos||{};b.estados=b.estados||{};return b};
const COLOR_TIPO={Cortante:"#e8eef6",Contundente:"#d8c8a0",Perforante:"#f0f0d0",Fuego:"#ff7a30",Hielo:"#9ee0ff",Agua:"#4aa0ff",Rayo:"#ffe94a",Roca:"#b08a5a",Viento:"#c8f0d8",Naturaleza:"#6ad060",Ácido:"#b0e040",Luz:"#fff3a0",Sombra:"#9a5ae0",Necrótico:"#80a080",Psíquico:"#f070d0",Arcano:"#a08cff"};
const POS_ENEM=[[[468,238]],[[432,260],[552,190]],[[408,264],[492,176],[580,264]],[[410,192],[414,262],[540,196],[552,262]],[[398,190],[402,262],[488,226],[568,182],[576,262]],[[390,188],[392,262],[480,190],[482,262],[576,188],[576,262]]];
const W_ESC=640,H_ESC=360,POS_ALI=[[56,180],[92,270],[262,178]],POS_PJ=[190,236];
globalThis.POS_PJ=POS_PJ;
// rem: {enem, alis} cuando el combate lo resuelve otro jugador y aquí solo se muestra y se eligen las acciones propias.
// Mascota de «Amigo de Bestias»: un perro pastor que pelea a tu lado (Poder 6, como dice el talento). Solo en solitario; el multijugador queda pendiente. No se guarda en la partida.
function ponerPerro(C){if(mjActivo()||E.pj.talento!=="Amigo de Bestias")return;const N=E.pj.nivel,K=CLASES.guerrero,v=Math.max(25,Math.round(C.pj.vidaMax*.4)),a={};
 ATR.forEach(k=>{const crudo=K.clave.includes(k)?13+3*(N-1):7+1.5*(N-1);a[k]=(crudo+.45*(2*N+4)/3)*(1+.1/3)});
 const A={aliado:1,mascota:1,nombre:"Perro pastor",clase:"guerrero",N,a,vida:v,vidaMax:v,mana:0,manaMax:0,ene:0,eneMax:0,dm:1,ataca:K.ataca,base:"Cortante",poder:6,debil:{},estados:{},mods:[]};
 C.alis.push(A);C.actAli.push({c:A,img:ARTE.perro_pastor_lado_0||sprMonstruo("lobo",0,false),x:295,y:272,s:1.3,dx:-320,dy:0,a:1,fl:0,vacio:0,ali:1});C.alFoto=fotosAli(C)}
function iniciarCombate(e,rem){const du=rem&&rem.duelo,S=du?{nombre:rem.enem[0].nombre}:ESPECIES[e.esp];if(bloqueo)return;teclas={};ruta=[];
 const alt=alteradasYa(),flo=horaAhora()<tironHoy().flojera,n=rem?rem.enem.length:S.jefe?1:e.n||tamGrupo(e.esp);
 const C={pj:du?rem.pj:combatientePJ(E.pj,flo),pjBase:E.pj.atr,enem:rem?rem.enem:Array.from({length:n},()=>crearMonstruoNivel(e.esp,alt?1:0,E.pj.nivel)),rangos:E.pj.hab,clase:E.pj.clase,inv:E.pj.inventario,ent:e,sel:0,menu:"principal",lobunas:alt&&!du,flojera:flo,ocupado:1};
 if(du){C.duelo=du;C.alis=[];C.ali=null;C.inv=C.pj.inv;C.invR=C.inv.map(i=>({...i}))}
 else if(rem){C.remoto=1;C.alis=rem.alis;C.ali=C.alis[0]||null;C.invR=E.pj.inventario.map(i=>({...i}))}
 else{const ids=grupoIds();C.alis=ids.map(combatienteCompanero);C.ali=C.alis[0]||null; // grupo: los enemigos ganan Vida según cuántos sois
  C.enem.forEach(m=>escalarGrupo(m,C.alis))}
  C.best=(m,k,v,ok)=>{const b=bestDe(m.esp);if(k==="tipo")b.tipos[v]=ETIQ(relacion(m,v));else b.estados[v]=ok||b.estados[v]===true};
 C.bestVisto=(m,hb)=>{const b=bestDe(m.esp);if(!b.ataques.includes(hb.nombre))b.ataques.push(hb.nombre)};
 C.sauce=()=>{if(E.pj.talento!=="Suerte del Sauce")return false;const d=fecha(E.min).diaAbs;if(!E.sauce||E.sauce.dia!==d)E.sauce={dia:d,n:0};if(E.sauce.n>=3)return false;E.sauce.n++;return true};
 bestDe(e.esp);C.enem.forEach(m=>{if(!m.pj)vistaAqui(m.esp)});CB=C;bloqueo={};
 const nombreN=n>1?`${n} ${S.nombre.toLowerCase().replace(/^(\S+)/,m=>m.endsWith("o")||m.endsWith("e")?m+"s":m.endsWith("a")?m+"s":m+"es")}`:S.nombre.toLowerCase();
 const d=document.createElement("div");d.id="escena";d.className="combate";d.innerHTML=`<div class="esc-caja"><canvas width="${W_ESC*2}" height="${H_ESC*2}"></canvas>
  <div class="esc-banda arriba"></div><div class="esc-banda abajo"></div>
  <div class="esc-titulo">${du?"Duelo de entrenamiento contra "+esc(S.nombre):S.jefe?"¡"+esc(C.enem[0].nombre)+"!":"¡Te salen al paso "+esc(nombreN)+"!"}${C.lobunas?"<small>Criaturas alteradas: están más fuertes</small>":""}</div>
  <div class="esc-log" id="cbLog" aria-live="polite"></div>
  <div id="cbCartas"></div>
  <div class="esc-yo" id="cbYo"></div><div class="cb-ult" id="cbUlt"></div><button class="cb-verreg sec" id="cbVerReg" title="Registro del combate">Registro</button><div class="esc-info" id="cbInfo" hidden></div>
  <div class="esc-pie"><div class="esc-menu" id="cbMenu"></div><div class="cb-barra" id="cbBarra" aria-label="Orden de los turnos"><span class="cb-meta">¡Actúa!</span></div></div></div>`;
 document.body.append(d);C.dom=d;C.cv=d.querySelector("canvas");d.querySelector("#cbVerReg").onclick=()=>{C.verReg=!C.verReg;info("")};C.cx=C.cv.getContext("2d");C.cx.imageSmoothingEnabled=false;
 // actores de la escena
 const noche=esNoche();C.fondo=fondoEscena(noche);
 C.act=[{c:C.pj,img:spritePJ(aspectoPJ(E.pj),"der",0),x:POS_PJ[0],y:POS_PJ[1],s:1.5,dx:-320,dy:0,a:1,fl:0}];
 C.enem.forEach((m,i)=>C.act.push(actorEnem(C,m,i,320)));
 C.actAli=C.alis.map((A,i)=>{let img;try{img=spritePJ(A.ap||NPCS[A.id].a,"der",0)}catch(e){img=spritePJ(aspectoPJ(E.pj),"der",0)}const p=POS_ALI[i]||POS_ALI[0];return{c:A,img,x:p[0],y:p[1],s:1.3,dx:-320,dy:0,a:1,fl:0,vacio:0,ali:1}});C.alFoto=fotosAli(C);if(!rem&&!du)ponerPerro(C);
 C.fx=[];C.tw=[];C.t0=performance.now();C.vivo=true;requestAnimationFrame(t=>cuadroEscena(C,t));
 C.cv.addEventListener("click",ev=>{if(C.ocupado)return;const r=C.cv.getBoundingClientRect(),x=(ev.clientX-r.left)*W_ESC/r.width,y=(ev.clientY-r.top)*H_ESC/r.height;
  const a=C.act.slice(1).filter(a=>a.c.vida>0&&!a.c.fuera).find(a=>Math.abs(x-a.x)<a.img.width*a.s/2&&y<a.y&&y>a.y-a.img.height*a.s);if(a){C.sel=C.enem.indexOf(a.c);pintarCartas();pintarMenu()}});
 // entrada: bandas negras, destello, los actores llegan desde los lados
 pintarCartas();pintarYo();
 if(S.jefe)narrarCombate(C,"inicio_jefe").then(t=>bandaNarr(C,t));
 C.entrada=(async()=>{d.classList.add("entra");await anim(C,550,p=>{const q=1-Math.pow(1-p,3);C.act.forEach((a,i)=>a.dx=(i?320:-320)*(1-q));C.actAli.forEach(a=>a.dx=-320*(1-q))});
  C.fx.push({t:"destello",v:1});await espera(700);d.classList.add("listo");if(rem||CB!==C)return;
  cbDecir(S.jefe?"No se puede huir de un jefe.":"Haz clic en un enemigo para apuntarle.");C.ocupado=0;turno(null)})()}
// Mensaje corto sobre la escena (y en el registro).
function cbDecir(t){const l=$("cbLog");if(l){const p=document.createElement("p");p.textContent=t;l.append(p)}const u=$("cbUlt");if(u)u.textContent=t}
const _vacio={};function vacioArriba(img){const k=img.width+"x"+img.height+img.toDataURL().length;if(_vacio[k]!==undefined)return _vacio[k];const d=img.getContext("2d").getImageData(0,0,img.width,img.height).data;let y=0;for(;y<img.height;y++){let hay=0;for(let x=0;x<img.width;x++)if(d[(y*img.width+x)*4+3]){hay=1;break}if(hay)break}return _vacio[k]=y}
function actorEnem(C,m,i,dx=0){if(C.duelo){let img;try{img=spritePJ(m.ap,"izq",0)}catch(e){img=spritePJ(aspectoPJ(E.pj),"izq",0)}return{c:m,img,x:470,y:POS_PJ[1],s:1.5,dx,dy:0,a:1,fl:0,vacio:vacioArriba(img)}}const n=C.enem.length,pos=(POS_ENEM[Math.min(n,6)-1]||POS_ENEM[5])[i%6],img=sprMonstruo(m.esp,0,1),sc=(TAM[m.esp]||3)/2;return{c:m,img,x:Math.min(pos[0],630-img.width*sc/2),y:pos[1],s:sc,dx,dy:0,a:1,fl:0,f:0,vacio:vacioArriba(img)}}
// Pies en el suelo: los dibujos traen filas vacías debajo (3 a 10 px) y, al escalarlos, la figura quedaba en el aire sobre su sombra.
// Solo estas criaturas flotan a propósito: no se bajan y son las únicas que se mecen.
const FLOTAN=new Set(["chupasangre","arpia","buitre","murcielago_cantera","murcielago_ceniza","polilla_helada","chispa_suelta","catorce"]);
const _hueco=new WeakMap();function vacioAbajo(img){let n=_hueco.get(img);if(n!==undefined)return n;const c=document.createElement("canvas");c.width=img.width;c.height=img.height;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height).data;
 for(n=0;n<c.height;n++){const y=c.height-1-n;let hay=0;for(let i=0;i<c.width&&!hay;i++)hay=d[(y*c.width+i)*4+3]>60;if(hay)break} // los píxeles casi transparentes no cuentan como pies
 _hueco.set(img,n);return n}
const flota=a=>!!a.c&&FLOTAN.has(a.c.esp);
// Cuánto baja el dibujo para que los pies caigan en el centro de la sombra. img: la postura sobre la que se mide.
const bajar=(a,img=a.img)=>flota(a)?0:Math.round(vacioAbajo(img)*a.s)+2;
const espera=ms=>new Promise(r=>setTimeout(r,ms));
function anim(C,dur,fn){return new Promise(r=>C.tw.push({t0:performance.now(),dur,fn,r}))}
function fondoEscena(noche){noche=noche&&!(typeof mapa!=="undefined"&&mapa&&mapa.interior); /* T89: dentro de la Torre no hay cielo nocturno */const c=document.createElement("canvas");c.width=W_ESC;c.height=H_ESC;const x=c.getContext("2d");x.imageSmoothingEnabled=false;
 const fz=typeof mapa!=="undefined"&&mapa&&(ARTE["fondo_"+mapa.zona]||mapa.fondo&&arteDe("fondo_"+mapa.fondo)); // fondo de combate propio de la zona o, si falta, el del tipo de terreno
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
 C.tw=C.tw.filter(w=>{const p=Math.max(0,Math.min(1,(now-w.t0)/w.dur));w.fn(p);if(p>=1){w.r();return false}return true});
 x.drawImage(C.fondo,0,0);
 const lista=[...C.act,...(C.actAli||[])].filter(a=>a.a>0).sort((a,b)=>a.y-b.y);
 lista.forEach(a=>{x.fillStyle="rgba(0,0,0,.28)";x.beginPath();x.ellipse(a.x+a.dx,a.y+2,a.img.width*a.s*.32,10,0,0,7);x.fill()});
 C.fx.forEach(f=>{if(f.detras&&f.v>0)pintaFx(x,f)});
 lista.forEach(a=>{const im=a.gi||a.img,w=im.width*a.s,h=im.height*a.s,bob=flota(a)?Math.round(Math.sin(t*3+a.x)*2):0,py=bajar(a,a.gi?a.gi0:a.img),sx=a.sh?Math.round((Math.random()-.5)*a.sh):0;
  x.save();x.globalAlpha=a.a;pintaFino(x,im,Math.round(a.x+a.dx-w/2+sx),Math.round(a.y+a.dy+py-h+bob),w,h);
  if(a.fl>0){x.globalCompositeOperation="lighter";x.globalAlpha=a.fl*a.a;pintaFino(x,im,Math.round(a.x+a.dx-w/2+sx),Math.round(a.y+a.dy+py-h+bob),w,h);pintaFino(x,im,Math.round(a.x+a.dx-w/2+sx),Math.round(a.y+a.dy+py-h+bob),w,h)}x.restore()});
 // flecha sobre el objetivo
 const sel=C.act.find(a=>a.c===C.enem[C.sel]);if(sel&&!C.ocupado&&sel.c.vida>0){const ax=sel.x+sel.dx,ay=sel.y+bajar(sel)-(sel.img.height-sel.vacio)*sel.s-8+Math.sin(t*6)*4;x.fillStyle="#1a1410";x.beginPath();x.moveTo(ax-10,ay-3);x.lineTo(ax+10,ay-3);x.lineTo(ax,ay+10);x.fill();x.fillStyle="#f6d860";x.beginPath();x.moveTo(ax-7,ay-1);x.lineTo(ax+7,ay-1);x.lineTo(ax,ay+7);x.fill()}
 // efectos
 C.fx=C.fx.filter(f=>{f.v-=f.vel||.04;if(f.v<=0)return false;x.save();
  if(f.t==="hab"&&!f.detras)pintaFx(x,f);
  if(f.t==="destello"){x.fillStyle=`rgba(255,255,255,${f.v})`;x.fillRect(0,0,W_ESC,H_ESC)}
  if(f.t==="corte"){x.strokeStyle=f.col;x.globalAlpha=f.v;x.lineWidth=5;x.beginPath();const k=1-f.v;x.moveTo(f.x-40,f.y-40+k*10);x.lineTo(f.x+40*(.4+k),f.y+40*(.4+k));x.stroke();x.lineWidth=2;x.strokeStyle="#fff";x.stroke();
   x.beginPath();x.moveTo(f.x+36,f.y-34);x.lineTo(f.x-36*(.4+k),f.y+36*(.4+k));x.strokeStyle=f.col;x.lineWidth=4;x.stroke()}
  if(f.t==="chispas")f.p.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=f.g||0;x.globalAlpha=f.v;x.fillStyle=f.col;x.fillRect(q.x,q.y,q.s,q.s)});
  if(f.t==="orbe"){x.globalAlpha=1;const g=x.createRadialGradient(f.x,f.y,1,f.x,f.y,16);g.addColorStop(0,"#fff");g.addColorStop(.4,f.col);g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(f.x-16,f.y-16,32,32)}
  if(f.t==="anillo"){x.strokeStyle=f.col;x.globalAlpha=f.v;x.lineWidth=3;x.beginPath();x.ellipse(f.x,f.y,50*(1.4-f.v),16*(1.4-f.v),0,0,7);x.stroke()}
  if(f.t==="num"){x.globalAlpha=Math.min(1,f.v*2);x.font=`bold ${f.big?30:22}px 'Cinzel',monospace`;x.textAlign="center";x.lineWidth=5;x.strokeStyle="#140e0a";const yy=f.y-(1-f.v)*40;x.strokeText(f.txt,f.x,yy);x.fillStyle=f.col;x.fillText(f.txt,f.x,yy)}
  x.restore();return true})}
const chispas=(x,y,col,n=16,g=0)=>({t:"chispas",col,g,vel:.03,v:1,p:Array.from({length:n},()=>{const a=Math.random()*6.3,s=1+Math.random()*3;return{x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(g?2:0),s:2+Math.random()*3}})});
function actorDe(C,c){return C.act.find(a=>a.c===c)||(C.actAli||[]).find(a=>a.c===c)}
function centro(a){return[a.x+a.dx,a.y+bajar(a)-(a.img.height-(a.vacio||0))*a.s*.55]}
// Dónde has visto cada especie (ids de mapa), para volver a buscarla.
const vistaAqui=esp=>{if(!ESPECIES[esp]||!MAPAS[E.mapa])return;const b=bestDe(esp),z=b.zonas=b.zonas||[];if(!z.includes(E.mapa))z.push(E.mapa)};
function zonasVistasHTML(x){const l=(x.zonas||[]).filter(m=>MAPAS[m]);if(!l.length)return`<p class="nota">Vuelve a cruzarte con ella y quedará anotado dónde.</p>`;
 const zona=m=>{const r=regionDe(m),A=r&&ALDEAS[r];return A&&[...(A.mapas.aldea||[]),...(A.mapas.edificios||[])].includes(m)?A.nombre:m==="torre"?"Llanos de Trigoalto":String(MAPAS[m].nombre).split(" · ")[0]};
 return`<ul class="dia-vistas">${porRegion(l,m=>m).map(([r,ms])=>`<li><b>${esc(nomRegion(r))}</b>: ${esc([...new Set(ms.map(zona))].join(", "))}</li>`).join("")}</ul>`}
// En grupo, cada jugador apunta en su bestiario lo que ve en el combate, lo haga quien lo haga.
function aprenderDe(C,x){if(C.duelo||!(C.alis||[]).length)return;const m=C.enem.includes(x.obj)&&x.obj,q=!m&&C.enem.includes(x.a)&&x.a;
 if(m||q)vistaAqui((m||q).esp);
 if(m){const b=bestDe(m.esp),t=x.debil||(x.golpe?x.tipo:"");if(t&&x.a!==m)b.tipos[t]=ETIQ(relacion(m,t));const e=x.estado||x.resiste;if(e)b.estados[e]=!!x.estado||b.estados[e]===true}
 else if(q&&x.hab&&x.obj){const b=bestDe(q.esp);if(!b.ataques.includes(x.hab))b.ataques.push(x.hab)}}
// ---------- efectos de las habilidades: 6 cuadros de 64×64, fx_<id>_<0-5> (0-1 empieza o vuela, 2-3 golpe, 4-5 se apaga) ----------
const FX_VUELA=new Set(["dardo_envenenado","disparo_certero","flecha_de_escarcha","disparo_doble","sub_montero","aliento_draconido","cod_vigia_23","cod_contrabandista_12","burla_hiriente","descarga_sobrenatural","rafaga_sobrenatural","sub_llama_del_hogar","rayo_de_fuego","proyectil_magico","sub_sangre_de_brasa","rayo_de_escarcha","flecha_acida","cod_juncia_31","cod_cronica_12","com_flecha"]); // van de quien la usa al enemigo
// Dónde está la boca: se mide sin arma ni escudo, que pueden asomar por encima de la cabeza. dir: 1 mira a la derecha, -1 a la izquierda.
function boca(C,a,dir){const o=aspectoActor(C,a),im=o&&!o.arte?spritePJ({...o,arma:"nada",escudo:"no"},"der",0):a.img,v=vacioArriba(im);
 return[a.x+a.dx+dir*9*a.s,a.y+a.dy-(im.height-v-(im.height-v)*.22)*a.s]}
const FX_DETRAS=new Set(["cod_contrabandista_32","cod_garra_32","himno_heroico","forma_salvaje","cod_cronica_23"]); // se pintan por detrás del personaje
const hayFx=id=>!!id&&[0,1,2,3,4,5].every(i=>ARTE[`fx_${id}_${i}`]);
function ponFx(C,id,a,giro){const f={t:"hab",id,a,giro,k:0,v:1,vel:1e-9,detras:FX_DETRAS.has(id)};C.fx.push(f);return f}
const fxCuadros=(C,f,de,a)=>anim(C,(a-de)*90,p=>f.k=Math.min(a-1,de+Math.floor(p*(a-de))));
const fxAcaba=(C,f,de)=>fxCuadros(C,f,de,6).then(()=>f.v=0);
function pintaFx(x,f){const im=ARTE[`fx_${f.id}_${Math.max(0,f.k)}`],a=f.a,[cx,cy]=f.x===undefined?centro(a):[f.x,f.y],l=Math.round(64*a.s*Math.max(1,a.img.height/80)*(f.z||1));
 x.save();x.translate(Math.round(cx),Math.round(cy));if(f.giro)x.scale(-1,1);x.drawImage(im,-l/2,-l/2,l,l);x.restore()}
// Gestos del cuerpo (gestos.js): quien actúa mueve el cuerpo hasta el cuadro del golpe y luego vuelve a su postura. null = como siempre.
const aspectoActor=(C,a)=>a.c===C.pj?aspectoPJ(E.pj):a.c.ap||(a.ali?(NPCS[a.c.id]||{}).a:null);
function gestoActor(C,a,x){if(!a)return null;const o=aspectoActor(C,a),G=o&&gestoPJ(o,gestoDe(x.fx,o.arma,x.magico),C.act.indexOf(a)>0?"izq":"der");if(!G)return null;
 a.gi0=G.img(0);const turno=a.gt={},mover=(de,h,ms)=>anim(C,ms,p=>{if(a.gt===turno)a.gi=G.img(Math.round(de+(h-de)*p))});
 return{pega:ms=>mover(0,G.golpe,ms),vuelve:()=>mover(G.golpe,G.n-1,Math.max(1,G.n-1-G.golpe)*70).then(()=>{if(a.gt===turno)a.gi=null})}}
async function reproducir(C,x){aprenderDe(C,x);const log=$("cbLog");if(x.txt){const p=document.createElement("p");p.textContent=x.txt;if(x.crit)p.className="crit";log.append(p);$("cbUlt").textContent=x.txt;$("cbUlt").classList.toggle("crit",!!x.crit);while(log.children.length>12)log.firstChild.remove();if($("cbInfo").dataset.reg==="1")info("");const f=fecha(E.min);if(!E.ultTurno||E.ultTurno.n!==C.nTurno)E.ultTurno={n:C.nTurno,f:`${f.dia} de ${f.mes}, ${f.hora}`,lineas:[]};E.ultTurno.lineas.push(x.txt)}
 if(x.al)C.alFoto=x.al;
 if(x.turno){aplicarFoto(C,x.snap);await espera(x.a===C.pj?200:380);return} // la barra avanza hasta quien actúa
 // aparecen enemigos nuevos (grito de banda)
 if(C.act.length-1<C.enem.length){for(let i=C.act.length-1;i<C.enem.length;i++){const a=actorEnem(C,C.enem[i],i,320);C.act.push(a);await anim(C,400,p=>a.dx=320*(1-p))}C.act.slice(1).forEach((a,i)=>{const pos=(POS_ENEM[Math.min(C.enem.length,6)-1])[i%6];a.x=pos[0];a.y=pos[1]})}
 const A=x.a&&actorDe(C,x.a),O=x.obj&&actorDe(C,x.obj);
 const F=[x.fx,FX_PARECIDO[x.fx]].find(hayFx),giro=!!(A&&O&&O.x<A.x),vuela=F&&FX_VUELA.has(F);let f=null;
 const pega=x.golpe||x.fallo,G=gestoActor(C,pega?A!==O&&O&&A:x.por&&actorDe(C,x.por),x);if(G&&!pega){await G.pega(280);G.vuelve()}
 if(F&&!x.golpe&&!x.fallo){const l=!fxPropio(F)?[O]:x.fxG&&!C.enem.includes(x.a)?[C.act[0],...(C.actAli||[]).filter(a=>a.a===1)]:[A]; // sin golpe: sobre quien lo recibe, y a mitad del efecto sigue lo de siempre
  await Promise.all(l.filter(Boolean).map(a=>{const e=ponFx(C,F,a,giro);return fxCuadros(C,e,0,3).then(()=>{fxAcaba(C,e,3)})}))}
 if((x.golpe||x.fallo)&&!A&&O){const[tx,ty]=centro(O); // golpe de alguien sin actor en la escena (el compañero)
   if(x.fallo){C.fx.push({t:"num",txt:"Falla",x:tx,y:ty-20,col:"#e4d6b4",v:1,vel:.025});await espera(300)}
   else{C.fx.push({t:"corte",x:tx,y:ty,col:COLOR_TIPO[x.tipo]||"#fff",v:1,vel:.08},chispas(tx,ty,COLOR_TIPO[x.tipo]||"#fff",x.crit?26:14));aplicarFoto(C,x.snap);O.fl=1;O.sh=x.crit?14:8;C.fx.push({t:"num",txt:x.dano+(x.crit?"!":""),x:tx,y:ty-20,col:x.crit?"#ffb030":"#ffffff",big:x.crit,v:1,vel:.02});await anim(C,260,p=>{O.fl=1-p;O.sh=(x.crit?14:8)*(1-p)});O.sh=0}}
  else if((x.golpe||x.fallo)&&A&&O&&A!==O){const dir=O.x>A.x?1:-1;
  if(vuela){if(G)await G.pega(280);const B=FX_BOCA.has(x.fx),[bx,by]=B?boca(C,A,dir):centro(A),sx=B?bx+dir*11*A.s:bx,sy=by,[tx,ty]=centro(O);f=ponFx(C,F,B?A:O,giro);f.x=sx;f.y=sy; // de la boca sale pequeño y crece
   await anim(C,300,p=>{f.x=sx+(tx-sx)*p;f.y=sy+(ty-sy)*p;f.k=Math.floor(p*4)%2;if(B)f.z=.5+.5*p});if(x.fallo)f.v=0;f.x=f.z=undefined;f.a=O}
  else if(F&&!x.fallo){if(G){const g=G.pega(x.magico?280:350);if(x.magico)await g;else await espera(180)}if(!x.magico)await anim(C,170,p=>A.dx=dir*60*p);f=ponFx(C,F,O,giro);await fxCuadros(C,f,0,2)}
  else if(x.magico){const[sx,sy]=FX_BOCA.has(x.fx)?boca(C,A,dir):centro(A),[tx,ty]=centro(O),f={t:"orbe",x:sx,y:sy,col:COLOR_TIPO[x.tipo]||"#fff",v:1,vel:0};if(G)await G.pega(280);C.fx.push(f);if(!G)await anim(C,120,p=>A.dy=-8*p);
   await anim(C,280,p=>{f.x=sx+(tx-sx)*p;f.y=sy+(ty-sy)*p-Math.sin(p*3.14)*30});f.v=0;A.dy=0}
  else{if(G){G.pega(350);await espera(180)}await anim(C,170,p=>A.dx=dir*60*p);}
  if(G)G.vuelve();const[tx,ty]=centro(O);
  if(x.fallo){C.fx.push({t:"num",txt:"Falla",x:tx,y:ty-20,col:"#e4d6b4",v:1,vel:.025});await anim(C,180,p=>O.dx=dir*22*Math.sin(p*3.14))}
  else{if(f)fxAcaba(C,f,2);else{if(!x.magico)C.fx.push({t:"corte",x:tx,y:ty,col:COLOR_TIPO[x.tipo]||"#fff",v:1,vel:.08});C.fx.push(chispas(tx,ty,COLOR_TIPO[x.tipo]||"#fff",x.crit?26:14))}
   aplicarFoto(C,x.snap);O.fl=1;O.sh=x.crit?14:8;C.fx.push({t:"num",txt:x.dano+(x.crit?"!":""),x:tx,y:ty-20,col:x.crit?"#ffb030":x.rel>1?"#ff6a4a":x.rel<1?"#bfc8d0":"#ffffff",big:x.crit,v:1,vel:.02});
   if(x.rel>1)C.fx.push({t:"num",txt:"¡Eficaz!",x:tx,y:ty-50,col:"#ffd060",v:1,vel:.02});
   await anim(C,260,p=>{O.fl=1-p;O.sh=(x.crit?14:8)*(1-p)});O.sh=0}
  if(!x.magico&&!vuela)await anim(C,160,p=>A.dx=dir*60*(1-p))}
 else if(x.cura&&A){const[cx,cy]=centro(A);aplicarFoto(C,x.snap);if(!F)C.fx.push(chispas(cx,cy+20,"#7de07a",18,-.05));C.fx.push({t:"num",txt:"+"+x.cura,x:cx,y:cy-20,col:"#7de07a",v:1,vel:.02});await espera(350)}
 else if(x.dano&&A){const[cx,cy]=centro(A);aplicarFoto(C,x.snap);A.fl=.8;C.fx.push({t:"num",txt:x.dano,x:cx,y:cy-20,col:"#c07ae0",v:1,vel:.02});await anim(C,250,p=>A.fl=.8*(1-p))}
 else if(x.mejora&&A){if(!F)C.fx.push({t:"anillo",x:A.x+A.dx,y:A.y,col:"#f6d860",v:1,vel:.025},chispas(A.x+A.dx,A.y-30,"#f6d860",12,-.03));aplicarFoto(C,x.snap);await espera(350)}
 else if((x.estado||x.resiste)&&O){const[cx,cy]=centro(O);if(x.estado&&C.dom){const c=EST_COLOR[x.estado]||["#2f7f6f"],g=document.createElement("div");g.className="est-grande";g.style.background=c[0];g.style.color=c[1]||"#fff";g.textContent=`${(x.obj&&x.obj.nombre)||""}: ¡${x.estado}!`;C.dom.append(g);setTimeout(()=>g.remove(),1500)}C.fx.push({t:"num",txt:x.estado||"Resiste",x:cx,y:cy-45,col:x.estado?"#d58cff":"#cfd8c8",v:1,vel:.02});aplicarFoto(C,x.snap);await espera(320)}
 else{aplicarFoto(C,x.snap);await espera(x.txt?380:0)}
 // caídos: se desvanecen
 for(const a of (C.actAli||[]))if(a.a===1&&x.al&&x.al[C.alis.indexOf(a.c)]&&x.al[C.alis.indexOf(a.c)].f)anim(C,450,p=>{a.a=1-p;a.dy=p*12});
 for(const a of C.act)if(a.a===1&&(x.snap?(a.c===C.pj?x.snap.p.v<=0:x.snap.e[C.enem.indexOf(a.c)]?.f):a.c.fuera)){const ay=a.y;anim(C,450,p=>{a.a=1-p;a.dy=p*12;if(a.c.fuera&&a.c!==C.pj)a.dx=p*200})}}
// La foto de cada evento: las barras bajan en el momento del golpe, no al final.
function aplicarFoto(C,s){if(!s)return;C.foto=s;pintarYo();pintarCartas()}
function barraMini(v,max,cls,pre=""){return`<div class="mini ${cls}"><i style="width:${Math.max(0,100*v/max)}%"></i><span>${pre}${Math.max(0,Math.round(v))}/${max}</span></div>`}
// Color de cada estado: verde/naranja/rojo = daño por turno, amarillo/azul/marrón/violeta/rosa = pierde el turno o control, celeste/gris = debilita; verde azulado = mejora propia; azul = escudo.
const EST_COLOR={Veneno:["#2f7a34"],Quemadura:["#c2561e"],Sangrado:["#a02828"],Aturdido:["#d6b51f","#1a120a"],Sueño:["#3a5fb0"],Enredado:["#7a6a2c"],Miedo:["#6c3a94"],Confusión:["#b03a82"],Ceguera:["#6a6a6a"],Ralentizado:["#2a86a6"],Debilitado:["#5c6e82"],Marcado:["#c23a5a"],Provocado:["#a0602a"]};
const chVivo=c=>Object.keys(c.estados||{}).concat((c.mods||[]).map(m=>m.id)).concat(c.escudo?["Escudo "+c.escudo.v]:[]);
const chipsDe=l=>(l||[]).map(s=>{const c=EST_COLOR[s]||(/^Escudo/.test(s)?["#2f5fa0"]:["#2f7f6f"]);return`<em style="background:${c[0]};color:${c[1]||"#fff"}" data-est="${esc(s)}">${esc(s)}</em>`}).join("");
function pintarYo(){const C=CB;if(!C)return;const P=C.pj,f=C.foto?C.foto.p:{v:P.vida,m:P.mana,e:P.ene,ch:chVivo(P)};
 // Arriba a la izquierda, tus cifras; al pie de cada combatiente, solo su barra de Vida y sus estados.
 $("cbYo").innerHTML=`<b>${esc(P.nombre)}</b> <small>nivel ${P.N}</small><label>Vida</label>${barraMini(f.v,P.vidaMax,"v")}<label>Maná</label>${barraMini(f.m,P.manaMax,"m")}<label>Energía</label>${barraMini(f.e,P.eneMax,"e")}<div class="chips">${chipsDe(f.ch)}</div>`;pintarCartas()}
function pintarCartas(){const C=CB;if(!C)return;if(C.enem[C.sel]&&(C.enem[C.sel].vida<=0||C.enem[C.sel].fuera))C.sel=C.enem.findIndex(m=>m.vida>0&&!m.fuera);
 const pie=a=>`left:${100*a.x/W_ESC}%;top:${100*(a.y+4)/H_ESC}%`,vida=(v,max)=>`<div class="mini v"><i style="width:${Math.max(0,100*v/max)}%"></i></div>`;
 const amigo=(c,f,a)=>a&&a.a>0?`<div class="cb-pie ali" style="${pie(a)}"><b>${esc(c===C.pj?c.nombre:c.nombre.split(" ")[0])}</b>${vida(f?f.v:c.vida,c.vidaMax)}<div class="chips">${c===C.pj?"":chipsDe(f?f.ch:chVivo(c))}</div></div>`:"";
 $("cbCartas").innerHTML=amigo(C.pj,C.foto&&C.foto.p,actorDe(C,C.pj))+(C.alis||[]).map((c,i)=>amigo(c,(C.alFoto||[])[i],actorDe(C,c))).join("")+C.enem.map((m,i)=>{const a=actorDe(C,m);if(!a)return"";const f=C.foto?C.foto.e[i]:null,v=f?f.v:m.vida,fuera=f?f.f:(m.vida<=0||m.fuera);if(fuera)return"";
  return`<button class="carta cb-pie${i===C.sel?" sel":""}" data-i="${i}" style="${pie(a)}"><b>${esc(m.nombre)}</b>${vida(v,m.vidaMax)}<div class="chips">${chipsDe(f?f.ch:chVivo(m))}</div></button>`}).join("");
 $("cbCartas").querySelectorAll(".carta").forEach(bt=>bt.onclick=()=>{if(C.ocupado)return;C.sel=+bt.dataset.i;pintarCartas();pintarMenu()});pintarBarra(C)}
// La cara de cada combatiente sobre la barra: tus aliados por arriba y los enemigos por abajo.
function cara(a){if(!a.cara){const c=document.createElement("canvas");c.width=c.height=28;const x=c.getContext("2d"),im=a.img,l=Math.min(im.width,im.height-(a.vacio||0))*.62,y=a.vacio!==undefined&&a.vacio?a.vacio:vacioArriba(im);x.imageSmoothingEnabled=false;x.drawImage(im,(im.width-l)/2,y,l,l,0,0,28,28);a.cara=c}return a.cara}
function pintarBarra(C){const d=$("cbBarra");if(!d||!C.act)return;C.caras=C.caras||new Map();
 const l=[[C.pj,C.foto&&C.foto.p,1],...(C.alis||[]).map((c,i)=>[c,(C.alFoto||[])[i],1]),...C.enem.map((c,i)=>[c,C.foto&&C.foto.e[i],0])],vivos=new Set();
 for(const[c,f,ali]of l){const a=actorDe(C,c);if(!a||(f?f.f:c.vida<=0||c.fuera))continue;vivos.add(c);
  let e=C.caras.get(c);if(!e){e=document.createElement("span");e.className="cb-cara "+(ali?"ali":"ene");e.append(cara(a));d.append(e);C.caras.set(c,e)}
  const t=Math.min(100,f?f.t||0:c.ct||0);e.style.left=t+"%";e.classList.toggle("actua",t>=100);e.title=c.nombre}
 C.caras.forEach((e,c)=>{if(!vivos.has(c)){e.remove();C.caras.delete(c)}})}
function estimado(h,pw,atr,tipo){const C=CB,m=C.enem[C.sel];if(!m||!pw)return"";const b=bestDe(m.esp),et=m.pj?ETIQ(relacion(m,tipo)):b.tipos[tipo];
 if(!et)return`<p class="nota">Aún no sabes cómo le afecta ${esc(tipo.toLowerCase())} a ${esc(m.nombre.toLowerCase())}.</p>`;
 const[a,z]=rangoDanio(C.pj,m,pw,atr,tipo),g=h&&h.golpes||1;return`<p class="efi">Contra ${esc(m.pj?m.nombre:m.nombre.toLowerCase())}: ${et} · ${a*g}–${z*g} de daño</p>`}
function infoReg(){const L=[...$("cbLog").children].map(p=>`<p${p.className?` class="${p.className}"`:""}>${p.innerHTML}</p>`).join("");return`<div class="cb-reg">${L||"<p>…</p>"}</div>`}
function info(html){const q=$("cbInfo");if(!q)return;clearTimeout(CB&&CB.tInfo);q.dataset.reg=html?"":"1";q.innerHTML=html||(CB&&CB.verReg?infoReg():"");q.hidden=!q.innerHTML;q.scrollTop=html?0:q.scrollHeight} // sin nada señalado, el recuadro se quita (o enseña el registro si se ha pedido)
// Al señalar una acción: su descripción y, encima, qué significa cada palabra clave que nombra. Al salir, la descripción espera un momento y no se va mientras el ratón esté en ella, para poder pasar por sus palabras.
function verAccion(html){info(html);const q=$("cbInfo"),g=glosaDe(q.textContent);g?ponerTip(g,q):quitarTip();q.onmouseleave=dejarAccion}
function dejarAccion(){const C=CB;quitarTip();if(!C||C.fin)return;clearTimeout(C.tInfo);C.tInfo=setTimeout(()=>{if(CB===C&&$("cbInfo")&&!$("cbInfo").matches(":hover"))info("")},400)}
// Barra de abajo: habilidades como iconos (8 por página) a los lados y, en el centro, atacar, cubrirse y escapar.
const POR_PAG=8;
function paginar(l,p){const n=Math.max(1,Math.ceil(l.length/POR_PAG));p=((p||0)%n+n)%n;return{n,p,l:l.slice(p*POR_PAG,(p+1)*POR_PAG)}}
function pintarMenu(){if(PROBADOR&&PROBADOR.animando())return PROBADOR.menu();const C=CB,P=C.pj,el=$("cbMenu");quitarTip();
 const otro=C.turnoDe&&C.turnoDe!==P?C.turnoDe:null;
 if(C.fin||C.ocupado||otro||P.vida<=0){el.innerHTML=C.fin||C.ocupado?"":`<p class="cb-espera">${P.vida<=0?"Has caído. El resto del grupo sigue luchando…":`Turno de ${esc(otro.nombre)}…`}</p>`;if(!C.fin&&!C.ocupado)info("");return}
 if(C.menu==="objetivo"){const vivosA=C.alis.map((A,i)=>[A,i]).filter(([A])=>A.vida>0);
  el.innerHTML=`<div class="cb-quien"><button class="fila-h" data-t="yo"><b>${esc(P.nombre)} (tú)</b><small>${Math.max(0,Math.round(P.vida))}/${P.vidaMax}</small></button>`+vivosA.map(([A,i])=>`<button class="fila-h" data-t="${i}"><b>${esc(A.nombre)}</b><small>${Math.round(A.vida)}/${A.vidaMax}</small></button>`).join("")+`<button class="sec volver" id="cbVolver">Volver <kbd>Esc</kbd></button></div>`;
  info("<h4>¿A quién?</h4><p>Elige quién recibe la acción.</p>");$("cbVolver").onclick=()=>{C.menu="principal";pintarMenu()};
  el.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const acc={...C.pend};if(b.dataset.t!=="yo")acc.aliado=+b.dataset.t;C.pend=null;turno(acc)});return}
 const atrDe=h=>atrHab(h,P,C.clase),obj=C.menu==="obj",datos={};let filas,vacia;
 if(obj){const tope=C.duelo&&C.duelo.objs>=DUELO.objs,l=tope?[]:(C.invR||E.pj.inventario).filter(i=>i.id&&OBJ[i.id]&&!OBJ[i.id].util&&!(typeof pezReservado==="function"&&pezReservado(E.pj,i.id)));
  l.forEach(i=>datos[claveObj(i)]=`<h4>${esc(i.nombre)} ×${i.n}</h4><p>${esc(objDe(i).d)}. Gasta tu turno.${C.duelo?" Al acabar el duelo lo recuperas.":""}</p>`);
  filas=l.map(i=>[`data-o="${claveObj(i)}"${rarAttr(i)}`,`<canvas class="ico" width="32" height="32" data-ic="${icoK({id:i.id,tipo:OBJ[i.id].icono})}"></canvas><small>×${i.n}</small>`,i.nombre,""]);vacia=tope?`Ya has usado ${DUELO.objs} objetos, el máximo en un duelo.`:"No llevas objetos que se puedan usar."}
 else{filas=habilidadesDe(E.pj).map(id=>{const g=HAB[id].g,rg=C.rangos[id],h=habRango(HAB[id],rg),c=costoHab(h,P.N),pw=h.p,falta=(g==="ene"?P.ene:P.mana)<c,sinArma=armaFalta(id,P);
   datos[id]=`<h4>${esc(nomRango(HAB[id],rg))}</h4><p>${esc(habDesc(h,P.base,E.pj))}.</p><p class="nota">Cuesta ${c} de ${g==="ene"?"Energía":"Maná"}.${falta?" No te alcanza.":""}${sinArma?" "+sinArma+".":""}</p>${pw?estimado(h,pw,atrDe(h),h.t||P.base):""}`;
   return[`data-h="${id}"${falta||sinArma?' aria-disabled="true"':""}`,`<canvas class="ico" width="16" height="16" data-hab="${id}"></canvas><small class="${g}">${c}</small>`,h.nombre,""]});vacia="No conoces habilidades."}
 C.pags=C.pags||{};const pg=paginar(filas,C.pags[C.menu]),hueco=(f,i)=>f?`<button class="cb-ico" ${f[0]} aria-label="${esc(f[2])}">${f[1]}<kbd>${i+1}</kbd></button>`:'<span class="cb-ico vacio"></span>',
  lado=a=>`<div class="cb-lado">${[0,1,2,3].map(i=>hueco(pg.l[a+i],a+i)).join("")}</div>`,flecha=(d,t)=>`<button class="cb-pag sec" data-pag="${pg.p+d}" aria-label="${d<0?"Página anterior":"Página siguiente"}"${pg.n<2?" disabled":""}>${t}<kbd>${d<0?"Q":"E"}</kbd></button>`;
 const jefe=C.remoto||C.enem.some(m=>m.jefe&&m.vida>0),centro=(k,t,ic,tecla,no)=>`<button class="cb-accion ${k}" data-a="${k}"${no?" disabled":""}><i><canvas width="32" height="32" data-ic="${ic}"></canvas></i>${t}<kbd>${tecla}</kbd></button>`;
 el.innerHTML=flecha(-1,"◂")+lado(0)+`<div class="cb-centro">${centro("atacar","Atacar","espada","A")}${centro("defender","Cubrirse","broquel","C")}${centro("huir",C.duelo?"Rendirse":"Escapar","botas_viaje","H",jefe)}</div>`+lado(4)+flecha(1,"▸")+
  centro("obj",obj?"Habilidades":"Objetos",obj?"libro":"pocion","O")+(obj?'<button class="sec volver" id="cbVolver">Volver <kbd>Esc</kbd></button>':"")+(filas.length?pg.n>1?`<span class="cb-num">${pg.p+1}/${pg.n}</span>`:"":`<span class="cb-num">${vacia}</span>`);
 el.querySelectorAll("canvas[data-ic]").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.ic),0,0));el.querySelectorAll("canvas[data-hab]").forEach(c=>pintarIconoHab(c,iconoHab(HAB[c.dataset.hab])));
 info("");
 const desc=k=>{if(k==="atacar")return`<h4>Atacar</h4><p>${ACC_DESC.atacar} Tipo: ${esc(P.base)}.</p>${estimado(null,10,P.ataca,P.base)}`;
  if(k==="huir")return C.duelo?"<h4>Rendirse</h4><p>El duelo termina y gana tu rival. No pierdes nada.</p>":jefe?`<h4>Escapar</h4><p>${C.remoto?`Solo ${esc(C.alis[0].nombre)}, que empezó el combate, puede decidir la huida.`:"No se puede huir de un jefe."}</p>`:`<h4>Escapar</h4><p>${ACC_DESC.huir}</p>`;
  return`<h4>${k==="obj"?obj?"Habilidades":"Objetos":"Cubrirse"}</h4><p>${k==="obj"&&obj?"Vuelve a las habilidades.":ACC_DESC[k]}</p>`};
 const volver=$("cbVolver");if(volver)volver.onclick=()=>{C.menu="principal";pintarMenu()};
 el.querySelectorAll("[data-pag]").forEach(b=>b.onclick=()=>{C.pags[C.menu]=+b.dataset.pag;C.armado=null;pintarMenu()});
 const señala=(b,t)=>{if(!TACTIL){b.onmouseenter=b.onfocus=()=>verAccion(t);b.onmouseleave=b.onblur=dejarAccion}};
 el.querySelectorAll("[data-a]").forEach(b=>{const k=b.dataset.a;señala(b,desc(k));b.onclick=()=>{if(k==="obj"){C.menu=obj?"principal":"obj";pintarMenu()}else confirmar(C,b,desc(k),()=>turno({tipo:k,obj:C.sel}))}});
 el.querySelectorAll("[data-h],[data-o]").forEach(b=>{const k=b.dataset.h||b.dataset.o;señala(b,datos[k]);b.onclick=()=>b.getAttribute("aria-disabled")?verAccion(datos[k]):confirmar(C,b,datos[k],()=>{const acc=b.dataset.h?{tipo:"hab",id:k,obj:C.sel}:{tipo:"objeto",id:k.split("@")[0],...(k.includes("@")?{kg:+k.split("@")[1]}:{})};if(apoyoAli(C,acc)){C.pend=acc;C.menu="objetivo";pintarMenu()}else turno(acc)})});
 // con el teclado, la selección se queda donde estaba
 if(C.foco){const b=el.querySelector(C.foco);if(b)b.focus()}}
// En pantallas táctiles no hay "pasar el ratón": el primer toque muestra qué hace la acción y el segundo la usa.
const TACTIL=matchMedia("(pointer:coarse)").matches;
function confirmar(C,b,texto,fn){if(!TACTIL||C.armado===b.dataset.a+"|"+(b.dataset.h||b.dataset.o||"")){C.armado=null;return fn()}
 C.armado=b.dataset.a+"|"+(b.dataset.h||b.dataset.o||"");$("cbMenu").querySelectorAll(".armado").forEach(x=>x.classList.remove("armado"));b.classList.add("armado");verAccion((texto||"")+`<p class="nota">Toca otra vez para usarla.</p>`)}
addEventListener("keydown",e=>{const C=CB;if(!C||C.ocupado||C.fin||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 const m=$("cbMenu"),pulsa=q=>{const b=m.querySelector(q);if(b&&!b.disabled){b.click();e.preventDefault();return 1}};
 const marca=b=>{if(!b)return;const d=b.dataset;C.foco=d.h?`[data-h="${d.h}"]`:d.o?`[data-o="${d.o}"]`:d.a?`[data-a="${d.a}"]`:null;b.focus();e.preventDefault()};
 if(e.code==="Escape"&&C.menu!=="principal"){C.menu="principal";pintarMenu();return}
 if(e.code==="KeyQ")return void pulsa("[data-pag]");if(e.code==="KeyE")return void pulsa("[data-pag]:nth-of-type(n+2)");
 if(e.code==="KeyA")return void pulsa("[data-a=atacar]");if(e.code==="KeyC")return void pulsa("[data-a=defender]");if(e.code==="KeyH")return void pulsa("[data-a=huir]");if(e.code==="KeyO")return void pulsa("[data-a=obj]");
 if(e.code==="KeyT"){const l=C.enem.map((x,i)=>i).filter(i=>C.enem[i].vida>0&&!C.enem[i].fuera);if(l.length){C.sel=l[(l.indexOf(C.sel)+1)%l.length];pintarCartas();pintarMenu()}return}
 if(/^Arrow/.test(e.code)){const l=[...m.querySelectorAll("button:not(:disabled)")],i=l.indexOf(document.activeElement);if(!l.length)return;
  if(e.code==="ArrowUp")return marca(m.querySelector("[data-a=atacar]")||l[0]);if(e.code==="ArrowDown")return marca(m.querySelector("[data-a=defender]")||l[0]);
  return marca(i<0?m.querySelector("[data-a=atacar]")||l[0]:l[(i+(e.code==="ArrowRight"?1:-1)+l.length)%l.length])}
 const n=+e.key;if(n>=1&&n<=8){const b=[...m.querySelectorAll(".cb-lado>*")][n-1];if(b&&b.tagName==="BUTTON"){b.click();e.preventDefault()}}});
addEventListener("mousedown",()=>{if(CB)CB.foco=null},true);
// acc = lo que eliges en tu turno; null = empieza el combate (la barra avanza hasta que alguien tenga que elegir).
async function turno(acc){const C=CB;if(!C)return;if(acc&&(!C.turnoDe||C.turnoDe===C.pj)){if(acc.tipo==="hab")contar("hab",acc.id);contar("acc",acc.tipo);C.nTurno=(C.nTurno||0)+1;$("cbLog").innerHTML=""}C.menu="principal";C.ocupado=1;pintarMenu();info("");
 C.alFoto=fotosAli(C);const ev=acc?ronda(C,acc):arrancarCombate(C);for(const x of ev){if(CB!==C)return;await reproducir(C,x)}
 C.alFoto=fotosAli(C);C.ocupado=0;C.foto=null;pintarYo();pintarCartas();
 if(!C.fin&&!C.narroBaja&&C.pj.vida>0&&C.pj.vida<C.pj.vidaMax*.2){C.narroBaja=1;narrarCombate(C,"vida_baja").then(t=>bandaNarr(C,t))}
 if(C.fin){const t={victoria:"¡Victoria!",derrota:"Caes…",huida:"Escapas"}[C.fin];const b=document.createElement("div");b.className="esc-fin "+C.fin;b.textContent=t;C.dom.querySelector(".esc-caja").append(b);await espera(1200);terminarCombate(C)}
 else{pintarMenu();if(C.multi){C.tReq=Date.now();cbHostIntentar(C)}}}
function cerrarEscena(C){C.vivo=false;C.dom.classList.add("sale");setTimeout(()=>C.dom.remove(),350);bloqueo=null}
// Icono de cada habilidad: un símbolo de 16×16 según lo que hace, sobre el color de su tipo.
const GLIFO={golpe:["......##",".....###","....###.","#..###..",".####...","..##....",".#.#....","#...#..."],fuego:["...#....","..##....","..###.#.",".#####..",".######.","########",".######.","..####.."],hielo:["...#....",".#.#.#..","..###...","#######.","..###...",".#.#.#..","...#....","........"],
 rayo:["....###.","...###..","..###...",".######.","...###..","..###...",".##.....","#......."],hoja:["......##","....####","..#####.",".######.",".#####..",".####...","#.......","........"],sol:["#..#..#.",".#.#.#..","..###...","#######.","..###...",".#.#.#..","#..#..#.","........"],
 sombra:["..####..",".######.","##.##.##","########","########",".#.##.#.",".######.","..#..#.."],estrella:["...#....","...#....","..###...","#######.",".#####..","..#.#...",".#...#..","........"],cura:[".##.##..","########","########","########",".######.","..####..","...##...","........"],
 escudo:["########","#......#","#.####.#","#.####.#","#.####.#",".#.##.#.","..#..#..","...##..."],mejora:["...#....","..###...",".#####..","#######.","..###...","..###...","..###...","........"],estado:["..####..",".#....#.","#..##..#","#.#..#.#","#.#..#.#","#..##..#",".#....#.","..####.."],flecha:["......##",".....###","....###.","#..###..",".###....","..#.....",".#.#....","#......."]};
// Icono de habilidad: si un colaborador ha subido arte/iconos/icono_hab_<id>.png (32×32) se usa; si no, se dibuja por código. El lienzo toma el tamaño de la imagen (el CSS fija cómo se ve).
const pintarIconoHab=(c,img)=>{c.width=img.width;c.height=img.height;c.getContext("2d").drawImage(img,0,0)};
const _icoH={};function iconoHab(h){const id=Object.keys(HAB).find(i=>HAB[i]===h),png=id&&ARTE["icono_hab_"+id];if(png)return png;const k=h.nombre;if(_icoH[k])return _icoH[k];
 const tipo=h.t,g=h.cura||h.regen?"cura":h.escudo||h.mej&&(h.mej.def||h.mej.recibe||h.mej.evade)?"escudo":h.mej||h.anima||h.protege||h.esp==="aliento"||h.esp==="forma"||h.esp==="pacto"||h.esp==="pureza"?"mejora":!h.p&&h.est?"estado":
  {Fuego:"fuego",Hielo:"hielo",Rayo:"rayo",Naturaleza:"hoja",Luz:"sol",Sombra:"sombra",Arcano:"estrella",Psíquico:"estrella",Ácido:"hoja",Viento:"estrella"}[tipo]||(h.c==="explorador"?"flecha":"golpe");
 const col=g==="cura"?"#4fc36a":g==="escudo"?"#5f8fd0":g==="mejora"?"#e0a83a":g==="estado"?"#a060d0":COLOR_TIPO[tipo]?{Cortante:"#9aa6b6",Contundente:"#a08660",Perforante:"#8a9a70"}[tipo]||COLOR_TIPO[tipo]:"#9aa6b6";
 const t=new Px(16,16);t.el(8,8,7,7,"#1a1410");t.el(8,8,6,6,col);GLIFO[g].forEach((f,y)=>[...f].forEach((c,x)=>{if(c==="#")t.p(4+x,4+y,"#fff8e8")}));t.borde();return _icoH[k]=lienzoDe(t.g)}

// Entre dos o más jugadores, cada uno gana XP_GRUPO veces la experiencia que ganaría solo, en combates y misiones (Alvaro, 22-12). Los compañeros NPC siguen llevándose su parte.
const XP_GRUPO=1.5,xpGrupo=(xp,jugadores,npc=0)=>Math.max(1,Math.round(xp*(jugadores>1?XP_GRUPO:1)/(1+npc)));
console.assert(xpGrupo(12,1)===12&&xpGrupo(12,1,2)===4&&xpGrupo(12,2)===18&&xpGrupo(12,4)===18&&xpGrupo(12,2,1)===9,"xpGrupo");
function terminarCombate(C){if(PROBADOR){if(CB!==C)return;CB=null;cerrarEscena(C);return PROBADOR.fin(C)}C.alis=(C.alis||[]).filter(a=>!a.mascota); // ni se lleva experiencia
 const pj=E.pj,P=C.pj;CB=null;bonoBotin([P,...(C.alis||[]).filter(a=>a.hum)]);cerrarEscena(C);
 pj.vida=Math.max(0,Math.round(P.vida));pj.mana=Math.round(P.mana);pj.energia=Math.round(P.ene);tironPelea();
 const caidos=C.enem.filter(m=>m.vida<=0&&!m.fuera);
 if(C.fin==="derrota"){narrarCombate(C,"derrota").then(t=>{const q=$("modal").querySelector(".cb-n");if(q&&t)q.textContent=t});evento(`${pj.nombre} cayó en combate en ${mapa.nombre} y despertó en la posada.`);const P=posadaDescanso(),perdido=morir(pj);registrar(`Caes en combate en ${mapa.nombre}${perdido?` y pierdes ${dinero(perdido)}`:""}. Despiertas en la posada.`);ents=ents.filter(x=>x!==C.ent);E.bajoTecho=true;(mjActivo()&&(C.alis||[]).filter(a=>a.hum).length+1<E.multi.miembros.length?recuperar:pasar)(8*60);
  abrirModal(`<h2>Caes en combate</h2><p>Todo se vuelve negro… Despiertas en ${P.nombre}. ${P.cuida}</p><p>Pierdes ${perdido?dinero(perdido):"nada de dinero"}${pj.xpPerdida?` y ${pj.xpPerdida} XP`:" y ninguna experiencia, porque no tenías"}. ${pj.nivelesPerdidos?`Bajas al nivel ${pj.nivel} y te faltan ${xpSubir(pj.nivel)-pj.xp} XP para volver al ${pj.nivel+1}.`:"Conservas tu nivel."} Conservas tus atributos. Te queda un cuarto de tu Vida.</p>${pj.sinEquipo&&pj.sinEquipo.length?`<p>Ya no puedes llevar puesto: ${pj.sinEquipo.map(esc).join(", ")}. Quedó en tu bolsa.</p>`:""}${pj.nivelesPerdidos?`<p class="nota">Al volver a subir por niveles que ya habías alcanzado no ganas puntos nuevos; solo los ganas al superar tu nivel más alto (${pj.nivelMax}).</p>`:""}<p class="cb-n"></p><div class="botones"><button id="ok">Levantarse</button></div>`);
  bloqueo.fijo=1;$("ok").onclick=()=>{cerrarModal();entrarMapa(P.mapa,...P.despierta,"arriba");actualizarPanel()};guardar();actualizarHUD();return}
 contar("combates");if(esNoche())contar("noche");if(C.fin==="huida"){contar("huidas");registrar(`Huyes de ${ESPECIES[C.ent.esp].nombre.toLowerCase()} en ${mapa.nombre}.`);C.ent.calma=6;pasar(0);actualizarPanel();return}
 // victoria
 let xp=0,cobre=0;const items=[],avisos=[];
 caidos.forEach(m=>{xp+=Math.round(3*Math.max(m.N,ESPECIES[m.esp].nivel+(C.lobunas?1:0))*RANGO[ESPECIES[m.esp].rango][2]); /* T76 (V): las criaturas alteradas (0–4 h) nacen con +1 nivel, así que dan la XP de su nivel real (antes daban la de la especie) */bestDe(m.esp).derrotados++;const b=botinPedido(botin(m),m,loQueFalta(pj.inventario,encargosVivos()));cobre+=b.cobre;items.push(...b.items);
  const act=(E.misiones||{}).activas||{};MISIONES.forEach(mi=>{if(mi.esp===m.esp&&act[mi.id]!==undefined&&act[mi.id]<mi.n){act[mi.id]++;if(act[mi.id]===mi.n)avisos.push(`Misión cumplida: ${mi.titulo}. Vuelve con ${recN()} al gremio a cobrar.`)}});
  encargosVivos().forEach(x=>{if(x.tipo==="cazar"&&x.esp===m.esp&&x.prog<x.n){x.prog++;if(x.prog===x.n)avisos.push(`Encargo cumplido: ${x.titulo}. Vuelve con ${NPCS[x.npc].nombre}.`)}})});
 {const ro=rzPJ(pj).oro;if(ro)cobre=Math.round(cobre*(1+ro))}if(caidos.some(m=>m.jefe||m.elite))contar("jefes");pj.cobre+=cobre;const sinSitio=items.filter(it=>!tomar(it));const nHum=1+(C.alis||[]).filter(a=>a.hum).length,nNpc=(C.alis||[]).length+1-nHum;if(nHum>1||nNpc)xp=xpGrupo(xp,nHum,nNpc);const sube=ganarXP(pj,xp);entrenarGrupo((C.alis||[]).filter(a=>a.npc).map(a=>a.id),xp).forEach(t=>avisos.push(t));
 morirMonstruo(C.ent);const jefe=ESPECIES[C.ent.esp].jefe&&caidos.length,quien=jefe?(C.enem.find(m=>m.esp===C.ent.esp)||ESPECIES[C.ent.esp]).nombre:"",adios=jefe?despedidaJefe(C.ent.esp,(C.enem.find(m=>m.esp===C.ent.esp)||{}).vez):"";if(jefe){jefeCae(E,C.ent.esp);evento(`${pj.nombre} derrotó a ${quien}.`);if(adios)registrar(adios);narrarCombate(C,"victoria_jefe").then(t=>{const q=$("modal").querySelector(".cb-n");if(q&&t)q.textContent=t})}
 if(sube)evento(`${pj.nombre} subió al nivel ${pj.nivel}.`);pasar(0);
 registrar(`Vences a ${caidos.length>1?caidos.length+" × ":""}${ESPECIES[C.ent.esp].nombre.toLowerCase()}: +${xp} XP${cobre?", "+dinero(cobre):""}${items.length?". Botín: "+Object.entries(items.reduce((o,i)=>(o[i.nombre]=(o[i.nombre]||0)+(i.n||1),o),{})).map(([n,k])=>n+(k>1?" ×"+k:"")).join(", "):""}.`);if(sube)registrar(`¡Subes al nivel ${pj.nivel}!`);avisos.forEach(registrar);{const m=practicarArma(pj,caidos.map(x=>x.N));if(m)registrar(m)}
 abrirModal(`<h2>¡Victoria!</h2><p class="cb-n"></p>${adios?`<p>${esc(adios)}</p>`:""}<p>Ganas <b>${xp} XP</b>${nHum>1?` (×${String(XP_GRUPO).replace(".",",")} por ir en grupo)`:nNpc?` (repartida entre ${nNpc+1})`:""}${cobre?` y <b>${dinero(cobre)}</b>`:""}.</p>
  ${items.length?botinHTML(items):"<p class=\"nota\">No dejó nada útil.</p>"}
  ${sinSitio.length?`<p class="alerta">La bolsa está llena: al continuar eliges qué dejas.</p>`:""}
  ${sube?`<p class="alerta">¡Subes al nivel ${pj.nivel}! Tienes puntos para repartir en la pestaña Personaje.</p>`:""}
  ${avisos.map(a=>`<p class="alerta">${esc(a)}</p>`).join("")}<div class="botones"><button id="ok">Continuar</button></div>`,1);
 activarBotin();$("ok").onclick=()=>{cerrarModal();revisarSubclase()};guardar();actualizarHUD();actualizarPanel()}
// Momentos clave del combate (inicio contra jefe, Vida baja, derrota, victoria contra jefe). T07: aquí irán frases fijas variadas; hoy no dice nada.
// T07: frases fijas de BIB.combate (biblioteca.js). Mezcla las del jefe concreto con las generales y evita repetir la última.
const _ultFrase={};
async function narrarCombate(C,momento){const B=(typeof BIB!=="undefined"&&BIB.combate)||{},esp=C&&C.ent&&C.ent.esp,l=[...(B[momento+":"+esp]||[]),...(B[momento]||[])];if(!l.length)return"";
 let t=l[Math.floor(Math.random()*l.length)];if(l.length>1&&t===_ultFrase[momento])t=l[(l.indexOf(t)+1)%l.length];_ultFrase[momento]=t;
 return t.replace(/\{pj\}/g,E&&E.pj?E.pj.nombre:"").replace(/\{enemigo\}/g,(ESPECIES[esp]||{}).nombre||"el enemigo")}
function bandaNarr(C,t){if(!t||!C.vivo)return;const b=document.createElement("div");b.className="esc-narr";b.textContent=t;C.dom.querySelector(".esc-caja").append(b);setTimeout(()=>b.remove(),9000)}

// ---------- crónica: al despertar o al volver tras una ausencia. T06: un texto armado con los eventos del motor (E.eventos desde E.cronIdx); hoy no muestra nada ----------
function cronica(diasAus){}
// Animación al recibir la subclase: el Don despierta otra vez, dos anillos se cierran sobre ti y aparece el nombre del camino. Un toque, clic, Enter o espacio la adelanta.
function cineSubclase(pj,nom,fin){
 const col=COLOR_DON[pj.clase]||"#f6d860",img=spritePJ(aspectoPJ(pj),"abajo",0);bloqueo={};teclas={};ruta=[];$("aviso").hidden=true;
 const cap=document.createElement("div");cap.className="cine";cap.innerHTML=`<canvas></canvas><div class="cine-txt"></div><button class="cine-sig" hidden>Seguir ▸</button>`;document.body.append(cap);
 const cv=cap.querySelector("canvas"),x=cv.getContext("2d"),txt=cap.querySelector(".cine-txt"),sig=cap.querySelector(".cine-sig");
 const parts=Array.from({length:90},(_,i)=>({a:i*2.4,r:40+i*137%220,v:.4+i%7*.12,s:2+i%3}));
 let t=0,antes=performance.now(),paso=0,vivo=true;const NOMBRE=3;
 const decir=h=>{txt.innerHTML=h;txt.classList.remove("ver");void txt.offsetWidth;txt.classList.add("ver")};
 decir(`<p>Algo se mueve en tu Don...</p>`);
 const cerrar=()=>{if(!vivo)return;vivo=false;removeEventListener("keydown",tecla,true);cap.classList.add("fuera");setTimeout(()=>cap.remove(),600);bloqueo=null;fin()};
 const avanzar=()=>{if(t<NOMBRE)t=NOMBRE;else if(t>NOMBRE+.8)cerrar()};
 const tecla=e=>{e.stopPropagation();if(["Enter"," ","Escape","ArrowRight"].includes(e.key)){e.preventDefault();if(!e.repeat)avanzar()}};addEventListener("keydown",tecla,true);
 cap.addEventListener("click",avanzar);
 function cuadro(now){if(!vivo)return;requestAnimationFrame(cuadro);t+=Math.min(.1,(now-antes)/1000);antes=now;
  if(!paso&&t>=NOMBRE){paso=1;decir(`<p class="cine-don" style="color:${col}">Tu camino se abre</p><h1 class="cine-clase" style="color:#fff">${esc(nom)}</h1>`)}
  if(sig.hidden&&t>NOMBRE+.8){sig.hidden=false;sig.focus()}
  const W=cv.width=innerWidth,H=cv.height=innerHeight,e=Math.max(3,Math.min(6,Math.floor(H/150))),cx=W/2,cy=H*.42,carga=Math.min(1,t/NOMBRE),post=t>=NOMBRE;x.imageSmoothingEnabled=false;
  x.fillStyle="#05070d";x.fillRect(0,0,W,H);
  const au=x.createRadialGradient(cx,cy,4,cx,cy,60*e*(.4+carga));au.addColorStop(0,col);au.addColorStop(1,"transparent");x.globalAlpha=.25+.35*carga;x.fillStyle=au;x.fillRect(0,0,W,H);
  // chispas: se juntan mientras carga y estallan al llegar el nombre
  x.fillStyle=col;for(const p of parts){const r=post?(t-NOMBRE)*260*p.v+8:p.r*(1-carga*.92),a=p.a+t*p.v*(post?.3:2.2);x.globalAlpha=post?Math.max(0,1-(t-NOMBRE)/1.6):.35+.65*carga;x.fillRect(cx+Math.cos(a)*r*e/3,cy+Math.sin(a)*r*e/4,p.s,p.s)}
  x.strokeStyle=col;x.lineWidth=3;for(let i=0;i<2;i++){const r=(post?26+i*8:80*(1-carga)+26+i*8)*e;x.globalAlpha=post?.5:carga*.8;x.beginPath();x.ellipse(cx,cy+img.height*e*.42,r,r*.3,0,t*(i?-2:2),t*(i?-2:2)+5);x.stroke()}
  x.globalAlpha=1;const sube=post?0:Math.sin(carga*Math.PI/2)*6*e;x.drawImage(img,cx-img.width*e/2,cy-img.height*e/2-sube,img.width*e,img.height*e);
  if(post&&t<NOMBRE+.5){x.globalAlpha=1-(t-NOMBRE)/.5;x.fillStyle="#fff";x.fillRect(0,0,W,H);x.globalAlpha=1}}
 requestAnimationFrame(cuadro)}
// ---------- subclase (T05): sin IA, desde el nivel 10 con la probabilidad de probSubclase y la regla de estilo de arbol.js ----------
async function revisarSubclase(){const pj=E.pj;if(pj.subclase||pj.nivel<10||(E.subIntento||0)>=pj.nivel||bloqueo)return;E.subIntento=pj.nivel;guardar();
 const lista=SUBCLASES[pj.clase]||[];if(!lista.length||Math.random()>=probSubclase(pj.nivel))return;
 const enc=(E.misiones||{hechas:[]}).hechas.length+(E.encargos||[]).filter(x=>x.hecho==="cumplido").length,nom=elegirSubclase(pj.clase,metricasEstilo(E.estilo||{},pj.nivel,enc)),narr="";
 if(!nom||!asignarSubclase(pj,nom))return;const s=lista.find(l=>l[0]===nom),h=HAB[SUBRASGO[nom].hab];evento(`${pj.nombre} descubrió su camino: ${nom}.`);guardar();actualizarPanel();
 cineSubclase(pj,nom,()=>fichaSubclase(pj,nom,s,h,narr))}
function fichaSubclase(pj,nom,s,h,narr){
 abrirModal(`<div class="cronica"><h2>${esc(nom)}</h2><p class="nota">Tu camino como ${esc(CLASES[pj.clase].nombre)}</p><p class="cr-t"></p><p><b>Rasgo:</b> ${esc(s[2])}</p><p><b>Nueva habilidad:</b> ${esc(h.nombre)}: ${esc(habDesc(h,baseDe(pj)))}</p><div class="botones"><button id="ok">Seguir</button></div></div>`,1);
 $("modal").querySelector(".cr-t").textContent=narr||`Algo cambia en tu forma de pelear. Lo notas en el cuerpo antes que en la cabeza: tu camino es el de ${nom}.`;$("ok").onclick=cerrarModal}
// Contadores de estilo (los usará T05 para elegir subclase con reglas fijas).
function estiloPJ(){const t=E.estilo||{};return{habilidades_mas_usadas:Object.entries(t.hab||{}).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([id,n])=>`${HAB[id]?HAB[id].nombre:id} (${n})`),combates:t.combates||0,huidas:t.huidas||0,frases_con_npcs:t.charlas||0,salidas_de_noche:t.noche||0,encargos_cumplidos:(E.misiones||{hechas:[]}).hechas.length+(E.encargos||[]).filter(x=>x.hecho==="cumplido").length}}
function contar(k,sub){const t=E.estilo=E.estilo||{};if(sub){t[k]=t[k]||{};t[k][sub]=(t[k][sub]||0)+1}else t[k]=(t[k]||0)+1}
// ---------- servicios del pueblo ----------
function cobrar(c){if(E.pj.cobre<c){if(charla&&$("chLog")){linea(charla.id,"—Lo siento, no te alcanza el dinero: son "+dinero(c)+".");linea("","No te alcanza el dinero.")}else aviso("No te alcanza el dinero.");return false}E.pj.cobre-=c;return true}
function restaurar(f=1){const r=recursos(E.pj);E.pj.vida=Math.max(E.pj.vida,Math.round(r.vida*f));E.pj.mana=Math.max(E.pj.mana,Math.round(r.mana*f));E.pj.energia=Math.max(E.pj.energia,Math.round(r.energia*f))}
const precioCama=()=>Math.max(1,Math.round(8*(1+grupoIds().length)*factorEconomia(ALDEA.posada.mapa)));
// ---- la casa de cada jugador en su aldea natal (mapas en casas.js) ----
const casaN=()=>E.multi?E.multi.miembros.findIndex(m=>m.jid===E.multi.jid)+1:1,casaAbierta=c=>c.centro===ALDEAS[E.aldea].centro&&c.n<=(E.multi?E.multi.miembros.length:1);
const miCasa=()=>{const id=casaId(ALDEAS[E.aldea],casaN());return MAPAS[ALDEAS[E.aldea].centro].puertas.some(p=>p.destino===id)?id:""}; // en un mapa editado puede no haber sitio para todas: entonces, la posada
function nombreCasa(mid){const c=casaDe(mid);if(!c)return"";if(!casaAbierta(c))return"Casa";if(c.n===casaN())return"Tu casa";const d=E.multi.miembros[c.n-1];return"Casa de "+d.nombre}
function usarCasa(o){const mia=E.mapa===miCasa(),n=nombreCasa(E.mapa).replace("Casa de ","");
 if(o.usar==="casa_trofeos")return mia?abrirTrofeos():aviso(`Los trofeos de ${n}. Se miran, no se tocan.`,1);
 if(o.usar==="casa_baul")return mia?abrirBaul():aviso(`El baúl de ${n}. Tiene el candado echado.`,1);
 if(!mia)return aviso(`La cama de ${n}. Tú tienes la tuya.`,1);
 abrirModal(`<h2>Tu cama</h2><p>Aquí duermes sin pagar${grupoIds().length?", y tu grupo se acomoda junto al fuego":""}.</p><div class="botones"><button id="caSi">Dormir 8 horas</button><button id="caNo" class="sec">Ahora no</button></div>`,1);
 $("caNo").onclick=cerrarModal;$("caSi").onclick=()=>{cerrarModal();dormirYa(480,mjActivo()?1:0)}}
const BAUL_MAX=60;
const meter=(l,max,it,n)=>{const ig=it.id&&it.kg===undefined&&l.find(i=>i.id===it.id&&i.kg===undefined);if(ig)ig.n=(ig.n||1)+n;else if(l.length<max)l.push(it.n?{...it,n}:it);else return false;return true};
// Vuelve a pintar una ventana (tienda, baúl) sin perder el desplazamiento ni el botón en el que se estaba.
function repintar(abre){const M=$("modal"),a=document.activeElement,k=a&&M.contains(a)?a.id?"#"+a.id:Object.entries(a.dataset).filter(([n])=>n!=="tip"&&n!=="kw").map(([n,v])=>`[data-${n}="${v}"]`).join(""):"",
 sc=[M.scrollTop,...[...M.querySelectorAll(".lista-t")].map(e=>e.scrollTop)];abre();M.scrollTop=sc[0];M.querySelectorAll(".lista-t").forEach((e,i)=>e.scrollTop=sc[i+1]||0);
 const n=k&&M.querySelector(k);if(n&&!n.disabled)n.focus({preventScroll:true})}
const activarCats=abre=>$("modal").querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{const[k,c]=b.dataset.cat.split("|");CAT_ABIERTA[k]=b.getAttribute("aria-expanded")==="true"?"":c;repintar(abre)});
// El baúl de casa (E.baul) y los de las posadas de los demás lugares (E.baules[aldea]): cada uno guarda lo suyo.
const baulDe=aldea=>aldea?((E.baules=E.baules||{})[aldea]=E.baules[aldea]||[]):(E.baul=E.baul||[]);
function ponerBaulPosada(id){const m=MAPAS[id],A=m&&E&&E.aldea&&Object.values(ALDEAS).find(A=>A.posada&&A.posada.mapa===id);if(!A)return;
 const i=m.objs.findIndex(o=>o.usar==="posada_baul"),quiere=A.id!==E.aldea;if(quiere===(i>=0))return;
 if(!quiere)m.objs.splice(i,1);else{const oc=new Set([...m.objs.flatMap(solidosDe),...(m.npcs||[]).map(n=>[n.x,n.y]),...m.puertas.map(p=>[p.x,p.y]),A.posada.despierta||[],m.inicio||[]].map(String)),libre=(x,y)=>x>=0&&y>=2&&x<m.w&&y<m.h-1&&!oc.has(x+","+y)&&!SUELO_SOLIDO.has(m.suelo[y][x]);
  let s=null;for(const x of[m.w-1,0,7,6,4,m.w-2,1])for(let y=2;y<m.h-2&&!s;y++)if(libre(x,y)&&libre(x,y+1))s=[x,y];if(!s)return;
  obj(m,"cofre",s[0],s[1],{usar:"posada_baul",texto:"Un baúl para los viajeros. La posada te lo guarda."})}
 m.listo=false}
function abrirBaul(aldea,sigue){if(sigue!==1){delete CAT_ABIERTA.bolsa;delete CAT_ABIERTA.baul;reiniciaFiltro()}const pj=E.pj;usaFiltro(pj);const B=baulDe(aldea),fila=(it,i,k,t)=>`<div class="art" tabindex="-1"${rarAttr(it)}><canvas class="ico" width="32" height="32" data-i="${icoK(it)}"></canvas><div><b>${esc(it.nombre)}${it.n>1?" ×"+it.n:""}</b>${textoArt(pj,it)}</div><span style="display:flex;gap:4px">${it.n>1?`<button class="sec" data-${k}="${i}" data-n="1">${t} 1</button>`:""}<button data-${k}="${i}">${it.n>1?"Todo":t}</button></span></div>`;
 const otros=[["",E.baul||[]],...Object.entries(E.baules||{})].filter(([k,l])=>k!==(aldea||"")&&l.length).map(([k,l])=>`${k?ALDEAS[k].nombre:"tu casa"} (${l.length})`);
 abrirModal(`<h2>${aldea?`Tu baúl en ${esc(ALDEAS[aldea].posada.nombre)}`:"Tu baúl"}</h2><p class="papel">Bolsa ${pj.inventario.length}/${BOLSA_MAX} · Baúl ${B.length}/${BAUL_MAX}</p>${otros.length?`<p class="nota">También tienes cosas guardadas en: ${esc(otros.join(", "))}.</p>`:""}${filtroHTML(pj)}<div class="tienda"><div><h3>En la bolsa</h3><div class="lista-t">${cuadrosCat(pj.inventario,catObjeto,icoK,(it,i)=>fila(it,i,"g","Guardar"),"bolsa")||'<p class="nota">La bolsa está vacía.</p>'}</div>${pj.inventario.some(x=>x.material)?'<div class="botones"><button id="bMat" class="sec">Guardar todos los materiales</button></div>':""}</div><div><h3>En el baúl</h3><div class="lista-t">${cuadrosCat(B,catObjeto,icoK,(it,i)=>fila(it,i,"s","Sacar"),"baul")||'<p class="nota">El baúl está vacío.</p>'}</div></div></div><p class="nota">Lo que llevas puesto no se guarda: quítatelo primero. Para forjar, cocinar o entregar algo tienes que llevarlo en la bolsa.</p><div class="botones"><button id="ok" class="sec">Cerrar</button></div>`,1);
 const M=$("modal");M.classList.add("ancho");M.querySelectorAll("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
 const pasa=(de,a,max,it,n)=>{const t=it.n||1;n=Math.min(n||t,t);if(!meter(a,max,it,n))return false;if(t>n)it.n-=n;else de.splice(de.indexOf(it),1);return true};
 const otra=()=>abrirBaul(aldea,1),hecho=(ok,t)=>{if(!ok)return aviso(t);guardar();actualizarHUD();actualizarPanel();repintar(otra)};
 activarFiltro(pj,otra);
 M.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>hecho(pasa(pj.inventario,B,BAUL_MAX,pj.inventario[+b.dataset.g],+b.dataset.n),"El baúl está lleno."));
 M.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>hecho(pasa(B,pj.inventario,BOLSA_MAX,B[+b.dataset.s],+b.dataset.n),"La bolsa está llena."));
 if($("bMat"))$("bMat").onclick=()=>hecho(pj.inventario.filter(x=>x.material).map(it=>pasa(pj.inventario,B,BAUL_MAX,it)).some(Boolean),"El baúl está lleno.");
 $("ok").onclick=cerrarModal}
function dormir(){if(mjActivo())return mjDormir();dormirYa(8*60)}
const enCasa=()=>!!miCasa()&&E.mapa===miCasa();
function dormirYa(min,solo){const n=1+grupoIds().length;if(!enCasa()&&!cobrar(precioCama())){if(mjActivo())cerrarModal();return}anotaDescanso();charla=null;if(bloqueo)cerrarModal();if(solo){const pj=E.pj,a=[pj.vida,pj.mana,pj.energia];return reposoGrupo("dormir",min,h=>h>=min-1?dormido(n,min,1):despertar(h,h/min,a))}animarActividad("dormir",min,()=>dormido(n,min))}
// Te levantas antes de las ocho horas: recuperas la parte que has dormido.
function recuperarParte(p,[v,m,e]){const pj=E.pj,r=recursos(pj),k=(a,max,ya)=>Math.max(ya,Math.round(a+(max-a)*p));pj.vida=k(v,r.vida,pj.vida);pj.mana=k(m,r.mana,pj.mana);pj.energia=k(e,r.energia,pj.energia)}
function despertar(h,p,a){recuperarParte(p,a);cambiosTrasReposo();
 const t=`Te levantas antes de tiempo: has dormido ${duracion(h)} y has recuperado esa parte del descanso.`;registrar(t);aviso(t,1);guardar();actualizarHUD();actualizarPanel()}
function dormido(n,min,solo){registrar(`Duermes ocho horas ${enCasa()?"en tu casa":"en la posada"}${n>1?" con tu grupo":""}.`);if(n>1){E.dormirDia=E.dormirDia||{};const dd=fecha(E.min).diaAbs;grupoIds().forEach(id=>{if(E.dormirDia[id]!==dd){E.dormirDia[id]=dd;cambiarRel(id,1,"",1)}})}E.bajoTecho=true;if(!solo)pasar(min);restaurar(1);cambiosTrasReposo();guardar();actualizarHUD();actualizarPanel();
 abrirModal(`<h2>Duermes ocho horas</h2><p>${enCasa()?"Tu cama, tu manta y el crepitar de tu chimenea.":"Una cama limpia y el crepitar de la chimenea."} Despiertas descansado: Vida, Maná y Energía al máximo. Son las ${fecha(E.min).hora}.${n>1?" Tu grupo también ha descansado.":""}</p><div class="botones"><button id="ok">Levantarse</button></div>`,1);$("ok").onclick=()=>{cerrarModal();cronica(0)}}
const comeDoble=pj=>pj.talento==="Buen Descanso"?2:1;
function comer(){if(!cobrar(Math.max(1,Math.round(3*factorEconomia(E.mapa)))))return;const r=recursos(E.pj);E.pj.energia=Math.min(r.energia,E.pj.energia+Math.round(r.energia*.2*comeDoble(E.pj)));guardar();actualizarHUD();actualizarPanel();aviso(`Guiso caliente y pan: +${20*comeDoble(E.pj)} % de Energía.`);registrar("Comes un guiso caliente en la posada.")}
// Talento «Manos de Sanador»: una venda cura el 30 % de la Vida.
function vendar(it,i,pj,r){if(pj.vida>=r.vida)return aviso("No tienes heridas que vendar.",1);
 if(ents.some(e=>e.tipo==="monstruo"&&!e.oculto&&Math.max(Math.abs(e.x-jugador.x),Math.abs(e.y-jugador.y))<DESCANSO_DIST))return aviso("Hay monstruos demasiado cerca para vendarte.",1);
 const q=Math.min(r.vida-pj.vida,Math.round(r.vida*.3));pj.vida+=q;if(--it.n<=0)pj.inventario.splice(i,1);
 const t=`Te vendas las heridas: recuperas ${Math.round(q)} de Vida.`;aviso(t);registrar(t);guardar();actualizarHUD();actualizarPanel()}
function usarFuera(i){const it=E.pj.inventario[i];if(!OBJ[it.id])return;const o=objDe(it),pj=E.pj,r=recursos(pj);if(it.id==="vendas")return pj.talento==="Manos de Sanador"?vendar(it,i,pj,r):undefined;
 const cu=talentoSauce(pj);if(o.vida)pj.vida=Math.min(r.vida,pj.vida+Math.round(o.vida*(1+(cu&&cu.cuenco||0))));if(o.mana)pj.mana=Math.min(r.mana,pj.mana+o.mana);if(o.ene||o.eneP)pj.energia=Math.min(r.energia,pj.energia+(o.ene||Math.round(r.energia*o.eneP*comeDoble(pj))));
 const mas=typeof comerPez==="function"?comerPez(pj,it.id,E.min):"";if(--it.n<=0)pj.inventario.splice(i,1);aviso(`Usas ${it.nombre}.${mas}`);registrar(`Usas ${it.nombre}.${mas}`);guardar();actualizarHUD();actualizarPanel()}
// Ventaja o coste de la pieza, con la explicación de por qué a esta clase le va mejor o peor.
function rasgosHTML(pj,it){const t=rasgosEquipo(pj,it);if(!t)return"";const b=it.ranura==="arma"&&maestriaBase(pj.clase,it.tipo)+(favorito(pj,it)?FAVORITO:0),b0=b&&maestriaBase(pj.clase,it.tipo),am=TIPOS_ARMADURA.includes(it.tipo)&&modTxt(modEquipo(pj,it)).some(x=>!x[0]),es=estiloDe(it),raro=(EQUIPO_TIPO[it.tipo]||{}).raro&&!HECHAS_A_ESCUDO_Y_MALLA.includes(pj.clase),cl=CLASES[pj.clase].nombre.toLowerCase();
 return`<p><b>${esc(t)}.</b></p>${es?`<p class="nota">${esc(es.d)}</p>`:""}<p class="nota">${b?`${favorito(pj,it)?"Es un estilo favorito de tu clase":b0===100?"Es un arma de tu clase":b0===90?"Tu clase la conoce, pero no es la suya":"Tu clase no está hecha a esta arma"} (${cl}). Cada combate ganado con ella suma 1 %, hasta el ${b+MAESTRIA_SUBE} %.`:raro?`Tu clase (${cl}) no está hecha a esta pieza: por eso te frena más.`:it.k?"Un monje con túnica se defiende incluso mejor que otros con malla, porque no lleva escudo.":it.tipo==="tela"?"Buena para quien vive de la magia.":""}${am?` Cada combate ganado con ella te acostumbra: sus costes bajan poco a poco hasta la mitad (maestría ${(pj.maestria||{})[it.tipo]||0} de ${MAESTRIA_SUBE}).`:""}</p>`}
function cmpEq(pj,it){const e=pj.equipo,r=it.ranura==="anillo"?(!e.anillo1?"anillo1":!e.anillo2?"anillo2":"anillo1"):it.ranura,salen=[r];if(it.dosManos)salen.push("secundaria");if(r==="secundaria"&&e.arma&&e.arma.dosManos)salen.push("arma");
 const eq2={...e};salen.forEach(k=>delete eq2[k]);eq2[r]=it;const p2={...pj,equipo:eq2},quita=salen.map(k=>piezaReal(pj,e[k])).filter(Boolean);
 const filas=ATR.map(k=>[k,atrFinal(pj,k),atrFinal(p2,k)]).concat([["Ataque con el arma","arma"],["Fuerza de tus hechizos","hechizo"]].map(([t,k])=>[t,ataquePJ(pj,k),ataquePJ(p2,k)])).filter(([,a,b])=>Math.abs(a-b)>=.05);
 const arma=it.ranura==="arma"&&e.arma&&baseArma(e.arma,pj.clase)!==baseArma(it,pj.clase)?`<p class="nota">Tipo de daño: ${esc(baseArma(e.arma,pj.clase))} → ${esc(baseArma(it,pj.clase))}</p>`:"";
 return`<div class="cmp"><h4>Frente a lo que llevas</h4><p class="nota">${quita.length?"Te quitarías: "+quita.map(x=>`${esc(x.nombre)} (${x.rareza}, nivel ${x.nivel})`).join(", "):"Esa ranura está libre."}</p>`+
  (filas.length?`<table>${filas.map(([k,a,b])=>{a=Math.round(a*10)/10;b=Math.round(b*10)/10;const d=b-a;return`<tr><td>${ATR_NOMBRE[k]||k}</td><td>${a.toFixed(1)} → ${b.toFixed(1)}</td><td style="color:${d>0?"#7de07a":"#ff7a6a"};font-weight:700">${d>0?"+":"−"}${Math.abs(d).toFixed(1)}</td></tr>`}).join("")}</table>`:`<p class="nota">No cambia ninguna estadística.</p>`)+arma+`</div>`}
const resumenPieza=(pj,it)=>(it=piezaReal(pj,it)).ranura?`${it.rareza} · nivel ${it.nivel}${it.ranura==="arma"?" · "+danoTxt(pj,it):it.atr?` · ${ATR_NOMBRE[it.atr]} +${(conEquipo(pj.atr[it.atr],it)-pj.atr[it.atr]).toFixed(1)}`:""}${reqDe(it)?` · pide ${reqDe(it).n} de Fuerza`:""}${it.dosManos?" · dos manos":""}${armaVetada(pj,it)?" · un monje no puede usarlo":(r=>r?" · "+r:"")(rasgosEquipo(pj,it))}`:PECES[it.id]?`${nombrePez(it)} · ${objDe(it).d}`:it.id&&OBJ[it.id]?objDe(it).d:it.material?`Material ${it.rareza.toLowerCase()}`:"";
// En tiendas y baúl cada objeto ocupa poco: lo esencial a la vista y el resto al tocarlo (o al llegar con teclado o mando).
const textoArt=(pj,it)=>{const r=piezaReal(pj,it);if(!r.ranura)return`<small>${esc(resumenPieza(pj,it))}</small>`;const no=t=>`<span class="no">${t}</span>`,q=reqDe(r),niv=`nivel ${r.nivel}`;
 const corto=[r.rareza,r.nivel>pj.nivel?no(niv):niv,esc(r.ranura==="arma"?danoTxt(pj,r):r.atr?`${ATR_NOMBRE[r.atr]} +${(conEquipo(pj.atr[r.atr],r)-pj.atr[r.atr]).toFixed(1)}`:""),q?(faltaReq(pj,r)?no:t=>t)(`pide ${q.n} de ${ATR_NOMBRE[q.atr]}`):"",r.dosManos?"dos manos":"",armaVetada(pj,r)?no("un monje no puede usarlo"):""].filter(Boolean).join(" · ");
 return`<small class="corto">${corto}</small><small class="mas">${esc(resumenPieza(pj,it))}</small>`};
function activarFiltro(pj,abre){activarCats(abre);const M=$("modal"),q=$("tq"),pinta=()=>repintar(abre);
 // Al repintar se conserva el mismo campo: así no se pierde el cursor, la tilde a medias ni el teclado del mando.
 const busca=()=>{if(q.value===FILTRO.q)return;const s=q.selectionStart,escribiendo=document.activeElement===q;FILTRO.q=q.value;pinta();$("tq").replaceWith(q);if(escribiendo){q.focus({preventScroll:true});q.setSelectionRange(s,s)}};
 q.oninput=e=>{if(!e.isComposing)busca()};q.addEventListener("compositionend",busca);
 q.onkeydown=e=>{if(e.key!=="Escape")return;e.stopPropagation();if(q.value){q.value="";busca()}else cerrarModal()};
 $("tord").onchange=e=>{FILTRO.orden=e.target.value;pinta()};$("tuso").onchange=e=>{FILTRO.uso=e.target.checked;pinta()};
 M.querySelectorAll("[data-sub]").forEach(b=>b.onclick=()=>{const[k,n]=b.dataset.sub.split("|");SUB_ABIERTA[k]=n;pinta()});
 if(document.activeElement===q&&!q.value){const b=M.querySelector("[data-cat]")||$("ok");b.focus({preventScroll:true})} // al abrir no se entra solo en el buscador: «/» o un clic
 M.querySelectorAll(".lista-t .art").forEach(a=>a.onclick=e=>{if(!e.target.closest("button,input"))a.classList.toggle("abierta")})}
addEventListener("keydown",e=>{const q=$("tq");if(q&&e.key==="/"&&e.target!==q){e.preventDefault();q.focus()}});
const usaFiltro=pj=>{FILTRO.pj=pj;FILTRO.texto=it=>`${it.nombre} ${resumenPieza(pj,it)}`};
const fmtPeso=p=>(Math.round(p*10)/10).toString().replace(".",",");
// La caja es una sola para todo el grupo: cada compra o venta se avisa a los demás (n = movimientos ya contados).
function moverCaja(id,d,ajeno){const c=caja(E.cajas||(E.cajas={}),id,fecha(E.min).diaAbs);c.c=Math.max(0,c.c+d);c.n=(c.n||0)+1;if(ajeno)verCaja(id);else mjEnviar("ca",{id,d})}
function verCaja(id){const e=$("cajaT");if(e&&e.dataset.t===id)e.textContent=dinero(E.cajas[id].c)}
const factorTienda=id=>factorEconomia(E.mapa)*factorCronica(id,E,fecha(E.min).diaAbs)*(TIENDAS[id].recargo||1); // la economía del lugar y lo que pasa en el pueblo (cronica.js)
function abrirTienda(id,sigue){if(sigue!==1){delete CAT_ABIERTA.comprar;delete CAT_ABIERTA.vender;reiniciaFiltro()}const T=TIENDAS[id],pj=E.pj,N=NPCS[T.npc];if(typeof ventaPezDia==="function")ventaPezDia(pj,fecha(E.min).diaAbs);const lista=T.vende(pj);lista.forEach(it=>{if(it.estilo)(pj.armeria=pj.armeria||{})[it.estilo]=1});const C=caja(E.cajas||(E.cajas={}),id,fecha(E.min).diaAbs);
 const ico=k=>`<canvas class="ico" width="32" height="32" data-i="${k}"></canvas>`;usaFiltro(pj);
 abrirModal(`<h2>${esc(T.nombre)}</h2><p class="papel">${esc(nombreVisto(T.npc))} · Llevas <b>${dinero(pj.cobre)}</b> · Bolsa ${pj.inventario.length}/${BOLSA_MAX} · Caja de la tienda <b id="cajaT" data-t="${id}">${dinero(C.c)}</b></p>
  ${filtroHTML(pj)}
  <div class="tienda"><div><h3>Comprar</h3><div class="lista-t">${cuadrosCat(lista,catObjeto,icoK,(it,i)=>`<div class="art" tabindex="-1" data-art="c${i}"${rarAttr(it)}>${ico(icoK(it))}<div><b>${esc(it.nombre)}</b>${textoArt(pj,it)}</div><button data-c="${i}"${it.nivel>pj.nivel?' class="sec" title="Aún no tienes el nivel para usarlo"':""}>${dinero(Math.max(1,Math.round(precioCompra(pj,it)*factorTienda(id))))}</button></div>`,"comprar")}</div></div>
  <div><h3>Vender</h3><div class="lista-t">${pj.inventario.length?cuadrosCat(pj.inventario,catObjeto,icoK,(it,i)=>`<div class="art" tabindex="-1" data-art="v${i}"${rarAttr(it)}>${ico(icoK(it))}<div><b>${esc(it.nombre)}${it.n>1?" ×"+it.n:""}</b>${textoArt(pj,it)}</div>${it.n>1?`<input type="number" class="cant" data-q="${i}" min="1" max="${it.n}" value="1" title="Cuántos vender" style="width:46px">`:""}<button class="sec" data-v="${i}"${precioVentaPJ(pj,it)>C.c?' title="La tienda no tiene dinero para pagarlo" style="opacity:.45"':' title="Mantén pulsado para vender seguido"'}>${dinero(precioVentaPJ(pj,it))}</button>${it.n>1?`<button class="sec" data-vt="${i}" title="Vender todas">Todo</button>`:""}</div>`,"vender"):'<p class="nota">La bolsa está vacía.</p>'}</div>${pj.inventario.some(x=>x.material)?'<div class="botones"><button id="vMat" class="sec">Vender todos los materiales</button></div>':""}<p class="nota">Lo que llevas puesto no se vende: quítatelo primero. Mantén pulsado el precio para vender seguido. La tienda solo paga con lo que tiene en caja: lo que le compras la llena y cada día se repone un poco.</p></div></div>
  <div class="botones"><button id="ok" class="sec">Salir</button></div>`,1);
 $("modal").classList.add("ancho");$("modal").querySelectorAll("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
 activarFiltro(pj,()=>abrirTienda(id,1));
 const hecho=t=>{registrar(t);guardar();actualizarHUD();actualizarPanel();repintar(()=>abrirTienda(id,1));aviso(t)}; // al comprar o vender se conserva el desplazamiento de la tienda (antes volvía al inicio)
 $("modal").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const it=lista[+b.dataset.c],p=Math.max(1,Math.round(precioCompra(pj,it)*factorTienda(id)));if(pj.cobre<p)return aviso("No te alcanza el dinero.");if(!aBolsa(pj,{...it}))return aviso("La bolsa está llena.");pj.cobre-=p;moverCaja(id,p);hecho(`Compras ${it.nombre} por ${dinero(p)}.`)});
 const vende=(it,k)=>{if(typeof pezNoSeVende==="function"&&pezNoSeVende(it))return[-1,0];const u=precioVentaPJ(pj,it);k=Math.min(Math.max(1,Math.min(k|0,it.n||1)),Math.floor(C.c/u));if(k<1)return[0,0];const p=u*k;pj.cobre+=p;moverCaja(id,-p);if(typeof apuntarVentaPez==="function")apuntarVentaPez(pj,it.id,k);if((it.n||1)>k)it.n-=k;else pj.inventario.splice(pj.inventario.indexOf(it),1);return[k,p]};
 const msgV=(it,k,p)=>k<0?`${it.nombre} es único: no hay quien se atreva a ponerle precio.`:k?`Vendes ${k>1?k+" × ":""}${it.nombre} por ${dinero(p)}.`:`${N.nombre} no tiene dinero en caja para pagarte eso.`;
 if(!window._ventaParar){window._ventaParar=()=>{clearTimeout(window._ventaT);window._ventaT=null};document.addEventListener("pointerup",window._ventaParar);document.addEventListener("pointercancel",window._ventaParar)}
 $("modal").querySelectorAll("[data-v]").forEach(b=>{const i=+b.dataset.v,it=pj.inventario[i];const cant=()=>{const q=$("modal").querySelector(`[data-q="${i}"]`);return q?Math.max(1,+q.value||1):1};
  b.onpointerdown=e=>{if(e.button)return;e.preventDefault();if(frenaVenta(it))return aviso(AVISO_RARO);const k=cant(),[kk,p]=vende(it,k);hecho(msgV(it,kk,p));
   const rep=()=>{if(pj.inventario.indexOf(it)<0){window._ventaParar();return}const[k2,p2]=vende(it,k);if(!(k2>0)){window._ventaParar();return}hecho(msgV(it,k2,p2));window._ventaT=setTimeout(rep,110)};window._ventaT=setTimeout(rep,450)};
  b.onclick=e=>{if(e.detail===0){if(frenaVenta(it))return aviso(AVISO_RARO);const[k,p]=vende(it,cant());hecho(msgV(it,k,p))}}});
 $("modal").querySelectorAll("[data-vt]").forEach(b=>b.onclick=()=>{const it=pj.inventario[+b.dataset.vt];if(frenaVenta(it))return aviso(AVISO_RARO);const[k,p]=vende(it,it.n||1);hecho(msgV(it,k,p))});
 if($("vMat"))$("vMat").onclick=()=>{let n=0,t=0;pj.inventario.filter(x=>x.material&&!esMaterialDeJefe(x)).forEach(it=>{const[k,p]=vende(it,it.n||1);n+=k;t+=p});hecho(n?`Vendes ${n} materiales por ${dinero(t)}.${pj.inventario.some(x=>x.material)?" La caja no da para más.":""}`:`${N.nombre} no tiene dinero en caja para tus materiales.`)};
 $("ok").onclick=cerrarModal}
function abrirMisiones(){renovarTablon();const M=E.misiones,pj=E.pj,dia=fecha(E.min).diaAbs;
 if(!E.gremio){abrirModal(`<h2>Tablón del gremio</h2><p>Los avisos tienen el sello del gremio: solo los miembros pueden aceptarlos. Habla con ${recN()} en el mostrador para inscribirte.</p><div class="botones"><button id="ok">Entendido</button></div>`,1);$("ok").onclick=cerrarModal;return}
 const listo=m=>m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n>=m.n:M.activas[m.id]>=m.n;
 const quien=m=>{const N=NPCS[m.pide];return N?(sabeNombre(m.pide)?`${esc(N.nombre)} · `:"")+esc(papelDe(m.pide)):"El pueblo"};
 const cad=p=>{if(p.hasta-dia>1e6)return"sin fecha límite";const u=p.hasta-1,d=u-dia,f=fecha((u-1)*1440);return d<=0?"fecha límite: hoy":d===1?`fecha límite: mañana (${f.dia} de ${f.mes})`:`fecha límite: ${f.dia} de ${f.mes} (en ${d} días)`};
 const fila=m=>{const pr=mjParte(premioMision(m)),act=M.activas[m.id]!==undefined,p=M.tablon.find(x=>x.id===m.id),nuevo=p&&!act&&dia-p.desde<=1,hecho=act&&listo(m),sello=hecho?"Cumplido":act?"Aceptado":nuevo?"Nuevo":"";
  return`<article class="mision cartel"><button class="cartel-cab" data-c="${m.id}" aria-expanded="false">${dibMision(m)}<b>${esc(m.titulo)}</b><small>nivel ${m.nivel}</small>${sello?`<span class="sello">${sello}</span>`:""}</button>
   <div class="cartel-mas" hidden><p>${esc(m.desc)}</p>${origenMision(m)}${act?indicaHTML(m):""}<p class="nota">Lo pide: ${quien(m)}${p&&!act?` · ${cad(p)}`:""}</p><p class="nota">Recompensa: ${pr.xp} XP y ${dinero(pr.cobre)}${mjNotaPago()}${act?` · Progreso: ${m.entrega?(pj.inventario.find(i=>i.id===m.entrega)||{n:0}).n:M.activas[m.id]}/${m.n}`:""}</p>
   ${act?(hecho?`<p class="nota">¡Cumplido! Ve a entregárselo a ${recN()} en el mostrador.</p>`:`<button class="sec" data-x="${m.id}">Abandonar</button><p class="nota">Abandonarlo pronto (con la mitad del plazo por delante) cuesta menos; dejarlo vencer o abandonarlo tarde le resta confianza con ${NPCS[m.pide]?esc(primerNombre(m.pide)):"el pueblo"}.</p>`):Object.keys(M.activas).length?`<button disabled>Pedírselo a ${recN()}</button><p class="nota">Solo puedes llevar un encargo a la vez.</p>`:`<button data-a="${m.id}">Pedírselo a ${recN()}</button>`}</div></article>`};
 const activas=MISIONES.filter(m=>M.activas[m.id]!==undefined),
  libres=M.tablon.filter(p=>M.activas[p.id]===undefined).sort((x,y)=>y.desde-x.desde||x.hasta-y.hasta).map(p=>MISIONES.find(m=>m.id===p.id)).filter(Boolean);
 const muro=l=>`<div class="muro">${l.map(fila).join("")}</div>`;
 abrirModal(`<h2>Tablón del gremio</h2><p class="nota">Toca un cartel para desplegarlo. Solo puedes llevar un encargo a la vez y, al cumplirlo, se lo entregas a ${recN()}.</p>${activas.length?`<h3>Aceptadas</h3>${muro(activas)}`:""}${rumboTrabajo(pj.nivel)?`<p class="alerta">${esc(rumboTrabajo(pj.nivel))}</p>`:""}<h3>Disponibles</h3>${libres.length?muro(libres):'<p class="nota">No queda trabajo en el tablón por ahora. Vuelve en unos días.</p>'}<div class="botones"><button id="ok" class="sec">Cerrar</button></div>`,1);
 $("modal").classList.add("tablon-m");
 const q=s=>$("modal").querySelectorAll(s);
 q("[data-c]").forEach(b=>b.onclick=()=>{const abrir=b.getAttribute("aria-expanded")!=="true";
  q("[data-c]").forEach(o=>{const si=abrir&&o===b;o.setAttribute("aria-expanded",si);o.nextElementSibling.hidden=!si;o.parentElement.classList.toggle("abierto",si)});
  b.parentElement.scrollIntoView({block:"nearest"})});
 q("[data-a]").forEach(b=>b.onclick=()=>{cerrarModal();pedirMision(MISIONES.find(x=>x.id===b.dataset.a))});
 q("[data-x]").forEach(b=>b.onclick=()=>{const id=b.dataset.x,p=M.tablon.find(x=>x.id===id);abandonarMision(id);if(p)p.hasta=Math.max(p.hasta,dia+2);guardar();actualizarPanel();abrirMisiones()});
 $("ok").onclick=cerrarModal}
// Botones de cada NPC según su oficio, que sale de la ficha de su aldea: recepción del gremio, posada, comida, tiendas y mesas.
function serviciosNPC(id){const A=ALDEAS[aldeaDeNpc(id)],de=(o,f)=>Object.entries(o||{}).filter(([,x])=>x.npc===id).map(f);return[
 ...(A.gremio.recepcion===id&&!E.gremio?[["Inscribirme en el gremio",()=>{E.gremio=true;registrar("Te inscribes en el gremio de aventureros.");E.guia=null;guardar();actualizarPanel();abrirModal(`<h2>Ya eres del gremio</h2>${lienzoEscena(TARJETA_ALTO)}<p><b>${esc(primerNombre(id))}:</b> ${A.gremio.alta}</p><div class="botones"><button id="ok">Ver el tablón</button></div>`,1);$("ok").onclick=abrirMisiones;escenaTarjeta(id,{...paraEscena(),pj:E.pj,fecha:`${fecha(E.min).dia} de ${fecha(E.min).mes}`})}]]:[]),
 ...(id==="ysolde"&&histMundo("ysolde_remedio")?[["Pedir el remedio de la Llama (gratis)",remedioYsolde]]:[]),
 ...(A.posada.npc===id&&!(A.id===E.aldea&&miCasa())?[["Dormir 8 horas (8 c por cama; duerme todo el grupo)",dormir]]:[]),
 ...(A.comida===id?[["Comer un guiso (3 c)",comer]]:[]),
 ...de(A.tiendas,([k,t])=>[t.accion||"Comerciar",()=>abrirTienda(k)]),
 ...(NPCS[id].ambulante?[["Comerciar",()=>abrirTienda(id)]]:[]),
 ...de(A.mesas,([k,m])=>[m.accion||m.verbo,usarMesa(k)])]}
// Ventana de pesca (pesca.js): vive fuera de este bloque, así que recibe aquí lo que usa del juego.
JP={tomar:it=>tomar(it),W_ESC,H_ESC,esc,esNoche,barraMini,get MJ(){return MJ},mjActivo:()=>mjActivo(),mjViva:j=>mjViva(j),registrar,pasar:n=>pasar(n),guardar:()=>guardar(),actualizarHUD:()=>actualizarHUD(),actualizarPanel:()=>actualizarPanel(),pausa:()=>PAUSA_RED,E:()=>E,enBestiario:()=>pestana==="bestiario",abrirModal:(h,x)=>abrirModal(h,x),cerrarModal:()=>cerrarModal(),aviso:t=>aviso(t),enviar:(k,d)=>mjEnviar(k,d),bloquear:v=>{bloqueo=v;teclas={};ruta=[]}};
// Mesa de trabajo (forja.js, T09): se le pasan las utilidades del juego.
const usarMesa=m=>()=>abrirMesa(m,{E,enRed:mjActivo(),abrirModal:(h,c)=>abrirModal(h,c),cerrarModal,aviso,guardar,pasar:()=>{animarActividad(m);pasar(0)},registrar,esc,conf:confDe,resumen:resumenPieza,comparar:cmpEq,actualizar:()=>{actualizarHUD();actualizarPanel()}});

// ---------- arranque ----------
// ---------- zonas de la fase 2: misiones, historias y objetos (sin IA) ----------
window.pjMapa=()=>E&&E.mapa;
window.pjTablon=()=>E&&E.pj?{nivel:E.pj.nivel,vencidos:E.vencidos||[]}:null;
window.vivo=()=>E&&E.pj?{pj:E.pj,f:fecha(E.min),alteradas:alteradasYa()}:null; // T39: los códices miran tu personaje y la hora (botín, Faro en la noche)
const cuantos=id=>(E.pj.inventario.find(i=>i.id===id)||{n:0}).n;
{const he=histEstado;histEstado=function(){const S=he();S.vencido=esp=>(E.vencidos||[]).includes(esp)&&(!E.multi||S.mat(esp)>0);S.tiene=cuantos;S.min=E.min;S.llegada=(histH().llegada||{}).toca||"";S.plazo=criaturaVencida(E)?0:E.plazo||0;S.saludado=id=>{const R=E.relaciones[id]||{};return!!R.saludado||(R.recuerdos||[]).length>0};S.favores=(E.encargos||[]).filter(x=>x.hecho==="cumplido").length;S.pez=id=>((E.peces||{})[id]||{n:0}).n;S.peces=Object.values(E.peces||{}).reduce((a,x)=>a+x.n,0);S.grupo=nivelGrupo();
 S.fue=id=>!!(E.visto||{})[id];S.hecha=id=>!!E.hist.hechas[id];S.eligio=(id,t)=>((E.hist.hechas[id]||{}).eleccion||"").startsWith(t);S.mia=id=>{const h=E.hist.hechas[id];return!!h&&(!E.multi||!h.por||h.por===E.multi.jid)};S.mio=f=>!!E.hist.flags[f]&&mjMio("f:"+f);S.vive=k=>vivido(E,k);S.cayo=esp=>(E.vencidos||[]).includes(esp);
 const H=histH();if(!(H.turno||{})[ALDEA.id])turnosAvanza(H,S,ALDEA.id);S.turno=H.turno;return S}}
// Nivel medio de los jugadores conectados: marca el ritmo de las historias.
function nivelGrupo(){const l=[E.pj.nivel];if(mjActivo())E.multi.miembros.forEach(m=>{const n=m.jid!==E.multi.jid&&mjViva(m.jid)&&MJ.rem[m.jid].nv;if(n)l.push(n)});return Math.round(l.reduce((a,b)=>a+b,0)/l.length)}
{const hf=histEfectos;histEfectos=function(ef,b,out){if(!ef)return;
 if(ef.quitar){const[id,n]=ef.quitar,it=E.pj.inventario.find(i=>i.id===id);if(it&&it.n>=n){it.n-=n;if(it.n<=0)E.pj.inventario.splice(E.pj.inventario.indexOf(it),1);out.lineas.push([`Entregas ${it.nombre}${n>1?" ×"+n:""}.`])}}
 if(ef.xp){const sube=ganarXP(E.pj,ef.xp);out.lineas.push([`Ganas ${ef.xp} XP.`]);if(sube)evento(`${E.pj.nombre} subió al nivel ${E.pj.nivel}.`)}
 hf(ef,b,out)}}
// Usos de los objetos de las zonas: una vez al día (diario) o una sola vez (unico). Clave: mapa:x,y.
const zonaUsos=()=>(E.zona=E.zona||{dia:{},hecho:{}});
const clavObj=o=>E.mapa+":"+o.x+","+o.y;
function contarZona(lineas){lineas.forEach(t=>registrar(t));guardar();actualizarHUD();actualizarPanel();leer(lineas)}
function darZona(it){if(tomar(it))return`Recoges ${it.nombre}${it.n>1?" ×"+it.n:""}.`;return`Tu bolsa está llena: decide qué dejar para llevarte ${it.nombre}.`}
// Bolsa llena al recoger algo: queda pendiente (se guarda con la partida) y, al quedar libre la pantalla, el jugador elige qué deja.
function tomar(it){if(aBolsa(E.pj,it))return true;(E.porDecidir=E.porDecidir||[]).push(it);return false}
function decidirBolsa(sel){const pj=E.pj,it=E.porDecidir&&E.porDecidir[0];if(!it)return;
 const sig=t=>{E.porDecidir.shift();if(t)registrar(t);cerrarModal();guardar();actualizarHUD();actualizarPanel()};
 if(aBolsa(pj,it))return sig(`Guardas ${it.nombre} en la bolsa.`);
 const ico=x=>`<canvas class="ico" width="32" height="32" data-i="${icoK(x)}"></canvas>`,nom=x=>esc(x.nombre)+(x.n>1?" ×"+x.n:""),v=pj.inventario[sel];
 abrirModal(`<h2>La bolsa está llena</h2><p class="papel">Para llevarte lo nuevo tienes que dejar algo.</p><div class="art"${rarAttr(it)}>${ico(it)}<div><b>${nom(it)}</b><small>${esc(resumenPieza(pj,it))}</small></div></div><div class="bolsa dejar">${pj.inventario.map((x,i)=>`<button class="celda${i===sel?" sel":""}"${rarAttr(x)} data-dj="${i}" aria-label="${esc(x.nombre)}" data-tip="${esc(x.nombre)}">${ico(x)}${x.n>1?`<i>${x.n}</i>`:""}</button>`).join("")}</div>
  ${v?`<div class="art"${rarAttr(v)}>${ico(v)}<div><b>${nom(v)}</b><small>${esc(resumenPieza(pj,v))}</small></div></div>${E.misiones&&MISIONES.some(m=>m.entrega===v.id&&E.misiones.activas[m.id]!==undefined)?'<p class="alerta">Un encargo activo necesita esto.</p>':""}`:'<p class="nota">Elige un objeto de la bolsa para ver cuál dejarías.</p>'}
  <div class="botones">${v?`<button id="djSi">Dejar ${nom(v)} (se pierde)</button>`:""}<button id="djNo" class="sec">No llevarme ${nom(it)}</button></div>`);
 $("modal").querySelectorAll("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
 $("modal").querySelectorAll("[data-dj]").forEach(b=>b.onclick=()=>repintar(()=>decidirBolsa(+b.dataset.dj)));
 if(v)$("djSi").onclick=()=>{pj.inventario.splice(sel,1);aBolsa(pj,it);sig(`Dejas ${v.nombre} y te llevas ${it.nombre}.`)};
 $("djNo").onclick=()=>sig(`Dejas ${it.nombre}.`)}
setInterval(()=>{if(E&&E.porDecidir&&E.porDecidir.length&&!bloqueo&&!CB&&!charla&&!PAUSA_RED&&!$("juego").hidden&&$("capa").hidden&&$("libro").hidden)decidirBolsa()},300);
// Botín al ganar: un icono por objeto; el nombre y lo que hace salen al señalarlo o elegirlo.
function botinHTML(items){const l=[];items.forEach(it=>{const ig=it.id&&it.kg===undefined&&l.find(x=>x.it.id===it.id);if(ig)ig.n+=it.n||1;else l.push({it,n:it.n||1})});
 return`<div class="botin">${l.map(({it,n})=>{const t=`${it.nombre}${n>1?" ×"+n:""}: ${resumenPieza(E.pj,it)}`;return`<button class="celda"${rarAttr(it)} aria-label="${esc(t)}" data-tip="${esc(t)}" data-bt="${esc(t)}"><canvas class="ico" width="32" height="32" data-i="${icoK(it)}"></canvas>${n>1?`<i>${n}</i>`:""}</button>`}).join("")}</div><p class="nota botin-det" aria-live="polite"></p>`}
function activarBotin(){const M=$("modal");M.querySelectorAll(".botin canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
 M.querySelectorAll("[data-bt]").forEach(b=>b.onclick=b.onfocus=()=>M.querySelector(".botin-det").textContent=b.dataset.bt);const ok=M.querySelector("#ok");ok&&ok.focus()}
// Un trabajo corto: a solas se hace al momento; en red dura lo que su pantalla. El reloj sigue corriendo como siempre.
function tarea(tipo,min,fn){if(!mjActivo())return fn();animarActividad(tipo,0,fn)}
function usarZona(o){const Z=zonaUsos(),k=(o.usar==="cristal"?"yo:":"")+clavObj(o),hoy=fecha(E.min).diaAbs,H=histH(),diario=()=>{if(Z.dia[k]===hoy)return false;Z.dia[k]=hoy;return true},unico=()=>{if(Z.hecho[k])return false;Z.hecho[k]=1;return true};
 if(o.usar==="perla"&&Z.hecho["ribera_3:perla"])o={...o,usar:"pescar",texto:"Juncos espesos junto al agua negra. Ya no brilla nada."}; // sin la perla, el Remanso queda como sitio de pesca
 if(o.usar.startsWith("casa_"))return usarCasa(o);
 if(o.usar==="posada_baul")return abrirBaul((Object.values(ALDEAS).find(A=>A.posada&&A.posada.mapa===E.mapa)||{}).id);
 switch(o.usar){
  case"redes":if(!diario())return leer([o.texto+" Hoy ya miraste las redes."]);pasar(TIEMPO.charla);return contarZona([`${o.texto} Sacas algo de lo que cayó.`,darZona(material("cangrejo","extra",1))]);
  case"setas":if(!diario())return leer([o.texto+" Ya recogiste las buenas; mañana habrá más."]);pasar(TIEMPO.charla);return contarZona([darZona(consumible("seta_bosque",2))]);
  case"tronco":if(!unico())return leer([o.texto+" Ya no queda nada dentro."]);E.pj.cobre+=18;return contarZona(["Dentro del tronco hueco alguien escondió un hatillo: vendas y unas monedas.",darZona(consumible("vendas",2)),`Recibes ${dinero(18)}.`]);
  case"perla":Z.hecho["ribera_3:perla"]=1;return contarZona(["Apartas los juncos y sacas del lodo una perla de río.",darZona(material("cangrejo",2,1))]);
  case"cajas_contra":if(!unico())return leer([o.texto+" Ya las abriste."]);H.flags.cajas_sello=1;E.pj.cobre+=30;
   return contarZona(["Abres una caja: especias, pólvora y un sello de lacre igual al de la casa Merlán. Te guardas el sello y lo que hay suelto.",`Recibes ${dinero(30)}.`]);
  case"vagoneta_faldas":if(!unico())return leer([o.texto]);H.flags.mineros_noche=1;return contarZona(["En la vagoneta hay un pico con la marca de la casa Merlán y un jornal sin cobrar a nombre de «J. Brenn». Alguien trabaja aquí de noche."]);
  case"vagoneta_mina":if(!unico())return leer([o.texto+" Ya la revisaste."]);H.flags.jonas_pista=1;
   return contarZona(["Bajo la vagoneta volcada hay un casco de minero y una nota rayada en la madera: «Jonás Brenn. Subo por la galería este. No dejéis que Corvin baje a nadie más.» Quizá siga vivo."]);
  case"cristal":if(!diario())return leer(["El cristal late. Ya le diste bastante hoy."]);{const r=recursos(E.pj),q=Math.max(1,Math.round(r.vida*.15));E.pj.vida=Math.max(1,E.pj.vida-q);
   return contarZona([`Arrancas una esquirla. El cristal te bebe ${q} de Vida.`,darZona(material("engendro",0,1))])}
  case"veta":return veta(o);default:if(sucesoPor(o.usar))return abrirSuceso(sucesoPor(o.usar),o);if(window.usarExtra)return window.usarExtra(o,{E,k,diario,unico,darZona,contarZona,aviso:t=>leer([t]),pasar,tarea,TIEMPO,evento,refrescar:refrescarMapa})}}
// Sucesos de zona (explorar.js): se cuenta lo que pasa, se elige una vez y queda para todos. El brillo mira el estado como mucho una vez por segundo.
let sucesoAbierto="",sucT=0,sucS=null;
const sucesoPend=o=>{const s=sucesoPor(o.usar);if(!s)return false;if(Date.now()-sucT>1000){sucT=Date.now();sucS=histEstado()}return!!sucS&&(sucesoToca(s,sucS)||sucesoAjeno(s,sucS))};
const paraEscena=()=>({ap:aspectoPJ(E.pj),mon:sprMonstruo,obj:objArte});
function abrirSuceso(s,o,trae){const S=histEstado(),H=histH(),id="suc_"+s.id;sucT=0;
 if(sucesoAjeno(s,S)){histViv()[id]=1;let x=s.op.find((o,i)=>H.flags[id+"_op"+i])||s.op.find(o=>H.flags[o[1].flag])||s.op[0];{const a=x[1].azar;if(a&&H.flags[a.gana[0].flag])x=[x[0],...a.gana]}(H.sucesos=H.sucesos||{})[s.id]={dia:S.dia,que:x[0]};guardar();
  abrirModal(`<h2>${esc(s.tema)}</h2>${lienzoEscena()}${s.cuenta.map(t=>`<p>${esc(genSal(t))}</p>`).join("")}<p><b>${esc(mjNombre(mjPor("f:"+id)))} ya decidió por todos: «${esc(x[0])}».</b></p><p>${esc(genSal(x[2]))}</p><div class="botones"><button id="ok">Continuar</button></div>`,1);$("ok").onclick=cerrarModal;escenaSuceso(s,paraEscena(),{bien:alegra(x[1])});return}
 if(H.flags[id])return leer([velaNombres(sucesoYa(s,S),s.mapa)]);
 if(!sucesoToca(s,S))return leer([velaNombres(s.antes||(s.pone?"Aquí ya no pasa nada.":o.texto),s.mapa)]);
 {const q=mjHistOcupada(id);if(q)return leer([`${q} está con esto. Espera a ver qué decide.`])}
 const op=s.op.filter(x=>!x[3]||x[3](S));sucesoAbierto=id;mjTick();
 abrirModal(`<h2>${esc(s.tema)}</h2>${lienzoEscena()}${(trae?[trae,...s.cuenta]:s.cuenta).map(t=>`<p>${esc(velaNombres(genSal(t),s.mapa))}</p>`).join("")}<div class="opc suceso">${op.map((x,i)=>`<button data-n="${i}">${esc(velaNombres(x[0],s.mapa))}</button>`).join("")}</div><div class="botones"><button id="ok" class="sec">Ahora no</button></div>`,1);
 $("ok").onclick=cerrarModal;escenaSuceso(s,paraEscena());
 $("modal").querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{if(histH().flags[id]||histH().flags[id+"_pasa"]){cerrarModal();return abrirSuceso(s,o)} // otro se adelantó, o se acabó el plazo
 
  let[t,ef,que]=op[+b.dataset.n];const out={lineas:[]};
  if(ef.azar){H.flags[id+"_op"+s.op.indexOf(op[+b.dataset.n])]=1;if(Math.random()*100<ef.azar.p(E.pj))[ef,que]=ef.azar.gana} // el jugador elige qué hace; si sale o no, el motor
  dejarVerde("f:"+id);H.flags[id]=1;if(E.multi)histViv()[id]=1;(H.sucesos=H.sucesos||{})[s.id]={dia:histEstado().dia,que:t};histDecidir("",ef,{id,npc:ef.de||""},out);if(!ef.evento)evento(`${E.pj.nombre}, en ${MAPAS[s.mapa].nombre}: ${s.tema.charAt(0).toLowerCase()+s.tema.slice(1)}. «${t}».`);
  pasar(TIEMPO.charla);out.lineas.forEach(([x])=>registrar(x));guardar();actualizarHUD();actualizarPanel();
  abrirModal(`<h2>${esc(s.tema)}</h2>${lienzoEscena()}<p>${esc(velaNombres(genSal(que),s.mapa))}</p>${out.lineas.length?`<ul>${out.lineas.map(([x])=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}<div class="botones"><button id="ok">${ef.combate?"¡A pelear!":"Continuar"}</button></div>`,!ef.combate);
  $("ok").onclick=()=>{cerrarModal();if(ef.combate)iniciarCombate({tipo:"monstruo",esp:ef.combate[0],n:ef.combate[1],x:jugador.x,y:jugador.y,uid:"s"+Date.now().toString(36),spawn:{suceso:id}})};escenaSuceso(s,paraEscena(),ef.combate?{combate:ef.combate}:{bien:alegra(ef)})})}
// Lo que un suceso trae días después. El texto y los cambios del pueblo son de todos; dinero, objetos y aprecio, de quien decidió.
function revisarSucesos(){revisarEventos();const H=histH(),V=H.sucVistas=H.sucVistas||{},D=H.sucesos=H.sucesos||{},hoy=histEstado().dia;
 SUCESOS.forEach(s=>{if(vivido(E,"suc_"+s.id)&&!D[s.id])D[s.id]={dia:hoy,que:""}});
 {const S=histEstado();turnosAvanza(H,S,ALDEA.id)}
 for(const x of sucesoDespues(histEstado(),V,s=>D[s.id].dia)){if(!novedadLibre(H,E.min))break;novedadAnota(H,E.min);V[x.k]=1;const mio=mjMio("f:suc_"+x.s.id),{flag,mundo,quitar,...suyo}=x.ef||{},out={lineas:[]};
  histEfectos({flag,mundo,...(mio?suyo:{})},{id:"suc_"+x.s.id,npc:suyo.de||""},out);if(!suyo.evento||!mio)evento(x.t);registrar(x.t);out.lineas.forEach(([t,s])=>{registrar(t);flotante(t,s)});aviso(x.t,1);return guardar()}} // de una en una
// Eventos (explorar.js): empiezan por lo que haces, la hora o el día; tienen plazo y, si nadie va, terminan solos. No se avisan: se descubren yendo al sitio o hablando con la gente. H.eventos guarda cuándo empezó cada uno (dicho = empezó en esta partida; visto = el jugador lo ha visto).
const eventoSemilla=()=>E.multi?String(E.multi.codigo):E.semilla=E.semilla||Math.random().toString(36).slice(2,10);
function revisarEventos(){let fin=0;const H=histH(),R=H.eventos=H.eventos||{},f=H.flags;
 const nuevo=eventoNuevo(histEstado(),eventoSemilla(),fecha(E.min).dia,H.evFin??-EV_PAUSA,ALDEA.id);if(nuevo)f["ev_"+nuevo.id]=1;
 llegadaCubierta(H);
 for(const s of EVENTOS){const id="suc_"+s.id,pasa=id+"_pasa";if(!f["ev_"+s.id])continue;
  if(!R[s.id]){R[s.id]={fin:E.min+s.cuando.dura*1440};if(eventoVivo(s,f)){R[s.id].dicho=1;evento(s.anuncia);if(window.alEmpezarEvento)window.alEmpezarEvento(s)}}
  const r=R[s.id];if(r.cerrado)continue;
  if(eventoVivo(s,f)){if(E.min<r.fin||sucesoAbierto===id&&bloqueo)continue;f[pasa]=1}
  r.cerrado=E.min;H.evFin=E.min;
  if(f[pasa]&&!f[id]&&r.dicho){const out={lineas:[]},{rel,mundo}=s.pasa[1]||{},t=s.pasa[0];histEfectos({rel,mundo},{id,npc:""},out);evento(t);if(eventoVisto(E,s)){registrar(t);out.lineas.forEach(([x])=>registrar(x))}fin=1}}
 verEventos();refrescarMapa();if(fin)guardar()}
// Lo que ya está pasando en el mapa en el que estás queda visto, sin avisar.
function verEventos(){const H=histH();for(const s of EVENTOS){const r=(H.eventos||{})[s.id];if(r&&s.mapa===E.mapa&&eventoVivo(s,H.flags))r.visto=1}}
// Criatura de un evento: sin «con», mientras dura; con una marca, desde que se cerró y los días que diga.
window.eventoCriatura=(s,c)=>{if(!E||!E.hist)return false;const f=E.hist.flags,r=(E.hist.eventos||{})[s.id];return c.con?!!f[c.con]&&!!r&&(!c.dias||E.min<(r.cerrado??E.min)+c.dias*1440):eventoVivo(s,f)&&eventoHora(s,fecha(E.min).h)};
window.cronicaActiva=(aldea,ef)=>!!E&&efectosPueblo(aldea,E,fecha(E.min).diaAbs).includes(ef); // criaturas de más de cronica.js
// Los objetos de los sucesos nunca aparecen ni desaparecen delante de ti (Alvaro, 26-12-2026): solo al entrar en la zona o al levantarte de un descanso.
function cambiosTrasReposo(){if(!mapa||!jugador)return;revisarEventos();cambiosMapa(E,E.mapa,solidosDe,histEstado(),(x,y)=>[jugador,...ents].every(e=>Math.max(Math.abs(e.x-x),Math.abs(e.y-y))>1));if(!mapa.listo)mapa=prepararMapa(E.mapa)}
// Lo demás que cambia en el mapa en el que ya estás: el suelo de un lugar especial (una palanca) y las criaturas de un evento. Nunca encima ni pegado a nadie.
function refrescarMapa(){if(!mapa||bloqueo||charla||CB||PROBADOR||!jugador)return;
 suelosLugar(E,E.mapa);if(!mapa.listo)mapa=prepararMapa(E.mapa);
 if(mjGuia())(mapa.spawns||[]).forEach((s,si)=>{if(!s.cuando)return;const hay=ents.filter(e=>e.tipo==="monstruo"&&e.si===si),muertos=((E.muertos||{})[E.mapa]||[]).filter(d=>d.si===si).length;
  if(!s.cuando()){if(hay.length)ents=ents.filter(e=>!hay.includes(e)||e.pelea)}else for(let i=hay.length+muertos;i<s.n;i++)nacer(s,si,9)})}
// La piedra sed: tres finales. Solo cuando el Engendro ha caído y Hagen te lo ha pedido.
function veta(o){const H=histH();
 if(H.flags.veta_sellada||H.flags.veta_explotada||H.flags.veta_destruida)return leer([H.flags.veta_sellada?"Piedra y cera del gremio cubren la Veta. Ya no late.":H.flags.veta_destruida?"Cristal roto y gris. La Veta está muerta.":"Marcas de pico por todas partes: los hombres de Corvin trabajan aquí."]);
 if(!(E.vencidos||[]).includes("engendro"))return leer([o.texto+" Algo enorme respira detrás de los cristales."]);
 if(!H.flags.veta_pendiente)return leer([o.texto+" Quizá deberías hablar antes con Hagen."]);
 const agua=cuantos("agua_bendita");
 abrirModal(`<h2>La Veta</h2><p>El corazón de la piedra sed late ante ti. Lo que hagas ahora cambiará el Vado.</p>
 <div class="mision"><b>Sellarla</b><p>Tapiar la galería con piedra y el sello del gremio, como quiere Hagen. La Veta queda dormida, no muerta. El gremio te paga ${dinero(100)}.</p><button data-v="sellar">Sellar la Veta</button></div>
 <div class="mision"><b>Explotarla</b><p>Dejar que la casa Merlán la saque y la venda, como quiere Corvin. Te paga ${dinero(250)}. Hagen y Ysolde no lo olvidarán.</p><button data-v="explotar">Avisar a Corvin</button></div>
 <div class="mision"><b>Destruirla</b><p>Romper el corazón con el Agua de la Llama, como quiere Madre Ysolde. Hacen falta 3 (tienes ${agua}). No te paga nadie.</p><button data-v="destruir"${agua<3?" disabled":""}>Romper la Veta</button></div>
 <div class="botones"><button id="ok" class="sec">Todavía no</button></div>`,1);
 $("ok").onclick=cerrarModal;
 $("modal").querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{const v=b.dataset.v;if(v==="destruir"&&cuantos("agua_bendita")<3)return;E.multi?mjVotar(v):cerrarVeta(v)})}
// n: jugadores que se reparten el pago; otro: lo propuso otro jugador (él pone el agua y las horas).
function cerrarVeta(v,n=1,otro){const parte=x=>Math.round(x*(1+.1*(n-1))/n),out={lineas:[]},fin={
   sellar:{rel:[["hagen",4,"Selló la Veta de la Mina Honda"],["ysolde",1,"Selló la Veta"],["corvin",-2,"Selló la Veta que quería explotar"]],oro:100,mundo:"veta_sellada",flag:"veta_sellada",evento:`${E.pj.nombre} selló la Veta de la Mina Honda.`},
   explotar:{rel:[["corvin",4,"Le dejó explotar la Veta"],["brokk",1,"Le dejó piedra sed para la forja"],["hagen",-4,"Dejó que Corvin explotara la Veta"],["ysolde",-2,"Dejó que Corvin explotara la Veta"]],oro:250,mundo:"veta_explotada",flag:"veta_explotada",evento:`${E.pj.nombre} dejó la Veta de la Mina Honda en manos de la casa Merlán.`},
   destruir:{rel:[["ysolde",4,"Rompió el corazón de la Veta con el Agua de la Llama"],["hagen",2,"Destruyó la Veta"],["corvin",-3,"Destruyó la Veta que quería explotar"],["brokk",-1,"Destruyó la piedra sed"]],quitar:["agua_bendita",3],xp:300,mundo:"veta_destruida",flag:"veta_destruida",evento:`${E.pj.nombre} rompió el corazón de la Veta de la Mina Honda.`}}[v];
  if(fin.oro)fin.oro=parte(fin.oro);if(fin.xp)fin.xp=Math.round(fin.xp/n);if(otro)delete fin.quitar;
  if(E.multi){const P=histH().por=histH().por||{};P["f:"+fin.flag]=P["m:"+fin.mundo]="*"} // lo decidió todo el grupo
  histEfectos(fin,{npc:"hagen"},out);if(!otro)pasar(v==="sellar"?6*60:TIEMPO.charla*4);cerrarModal();
  const txt={sellar:"Pasas la tarde cargando piedra con los hombres del gremio. Hagen pone el sello de cera con la mano temblando. La Veta se apaga, dormida.",
   explotar:"Corvin llega con sus mineros antes del anochecer. Te da la mano sin guantes. Los picos empiezan a sonar.",
   destruir:"Viertes el Agua de la Llama sobre el corazón. El cristal grita, se raja y se vuelve gris. Por primera vez, la mina está en silencio."}[v];
  abrirModal(`<h2>La Veta</h2><p>${txt}</p><ul>${out.lineas.map(([t])=>`<li>${esc(t)}</li>`).join("")}</ul><div class="botones"><button id="ok">Continuar</button></div>`,1);$("ok").onclick=cerrarModal;
  out.lineas.forEach(([t])=>registrar(t));guardar();actualizarHUD();actualizarPanel()}
// ---------- conversaciones sin IA con todos los NPC (DIALOGO) ----------
// Cada NPC: charlar (1 vez al día sube la confianza si va bien), rumores, sobre ti, consejos de zona, halagar y regalar (1 vez al día) y pedir un favor (cada 3 días).
const confDe=id=>(E.relaciones[id]||{}).confianza||0;
const tramoConf=c=>c<=-2?0:c<=1?1:c<=5?2:3;
const charlaHoy=(id,k)=>{const C=E.charlas=E.charlas||{},d=fecha(E.min).diaAbs,r=C[id]=C[id]||{};if(r[k]===d)return false;r[k]=d;return true};
const nivelMat=()=>{const r={};Object.keys(FICHA).forEach(e=>{const F=FICHA[e];(F.mat||[]).concat(F.extra?[F.extra]:[]).forEach(m=>{if(m&&ESPECIES[e]&&r[m[0]]===undefined)r[m[0]]=ESPECIES[e].nivel})});return r};
function rumoresDe(id){const pj=E.pj,l=[],H=histH(),v=E.vencidos||[];
 l.push(...hallazgoRumores(E,histEstado()));l.push(...textosPueblo(ALDEA.id,E,fecha(E.min).diaAbs),senalPlazo(E));if(!l[l.length-1])l.pop();l.push(...mazmorraRumores(E));
 const M=E.misiones||{};(M.tablon||[]).filter(p=>M.activas&&M.activas[p.id]===undefined).slice(0,3).forEach(p=>{const m=MISIONES.find(x=>x.id===p.id);if(m)l.push(`En el tablón del gremio hay un aviso: «${m.titulo}». Paga bien, dicen.`)});
 // Lo que se cuenta de las zonas de Vado; las demás aldeas ponen lo suyo en «pistas» de su ficha.
 if(ALDEA.id!==ALDEA_BASE){Object.keys(H.mundo||{}).forEach(k=>{const t=mundoTxt(k);if(t)l.push("¿Te has enterado? "+t)});l.push(...(ALDEA.pistas||[]));return l}
 [["juncia","Dicen que alguien venció a Madre Juncia en el Remanso. El río huele menos a lodo.","Dicen que en el Remanso, al norte del Cañaveral, vive una bruja de juncos. Nadie que haya ido a verla volvió contento."],
  ["corteza","Cuentan que el roble que andaba en el Corazón del bosque ya no anda.","Urga jura que en el Corazón del bosque hay un roble viejo que se mueve y bebe de la tierra."],
  ["engendro","Desde que cayó lo que había en la Veta, la campana del templo ya no vibra sola.","En la Mina Honda algo respira. Los que pasan cerca de la boca dicen que huele a fruta pasada."]].forEach(([e,si,no])=>l.push(v.includes(e)?si:no));
 Object.keys(H.mundo||{}).forEach(k=>{const t=mundoTxt(k);if(t)l.push("¿Te has enterado? "+t)});
 if(pj.nivel>=1)l.push("PISTA_ROCAS");
 if(pj.nivel<8)l.push("Al este del pueblo está la Ribera del Serena. Para empezar está bien: sapos, cangrejos y serpientes.");
 else if(pj.nivel<13)l.push("Al oeste, el Bosque Hondaverde. Arañas, dríades y, de noche, huargos. No vayas sin antídoto.");
 else l.push("Al norte de los Llanos suben las Faldas de los Dientes Grises, camino de la vieja Mina Honda.");
 return l}
function sigRumor(id){const l=rumoresDe(id),C=E.charlas=E.charlas||{},r=C[id]=C[id]||{};r.rum=((r.rum===undefined?fecha(E.min).diaAbs:r.rum)+1)%l.length;if(l[r.rum]==="PISTA_ROCAS"){histH().flags.pista_rocas=1;return"Revisa lo que queda oculto entre las rocas de los Llanos. Dicen que algunos trabajadores escondían ahí lo que no querían perder."}return l[r.rum]}
function decirN(id,t,g){decir({dice:t,gesto:g||"neutral"})}
// T02: temas repetibles por NPC (BIB.charlas en biblioteca.js). La respuesta depende de la confianza y, si hay palabra clave, de lo que el NPC recuerda de ti.
// Los temas vivos (TEMAS_VIVOS, conversaciones.js) aparecen al descubrir cosas. temas[id] guarda la versión que ya oíste: si la partida la cambia, vuelve a salir como nuevo (✦).
function temasDe(id){const c=confDe(id),S=histCharla(),T=(((E.charlas||{})[id])||{}).temas||{},oido=(t,ver)=>T[t.id]===1||T[t.id]===ver;
 return[...(TEMAS_VIVOS[id]||[]).filter(t=>c>=-1&&t.si(S)).map(t=>{const i=t.v.findIndex(v=>!v[0]||v[0](S)),v=t.v[i];return{t,ver:"v"+i,nuevo:!oido(t,"v"+i),txt:v[1],g:v[2],luego:v[3]}}),
  ...(((typeof BIB!=="undefined"&&BIB.charlas)||{})[id]||[]).filter(t=>!t.retirado&&c>=(t.min===undefined?-1:t.min)).map(t=>{const tr=tramoConf(c),ver="t"+tr;return{t,ver,nuevo:!oido(t,ver),txt:Array.isArray(t.t)?t.t[tr]:t.t,g:t.g?t.g[tr]:["serio","neutral","sonrie","sonrie"][tr]}})]}
function regaloMenu(id){const pj=E.pj,l=pj.inventario.map((it,i)=>[it,i]).filter(([it])=>it.id&&(it.material||OBJ[it.id])).slice(0,10);
 if(!l.length){decirN(id,"No llevas nada que regalar. No pasa nada.","neutral");return charlaMenu(id)}
 opciones([...l.map(([it])=>[`${it.nombre}${it.n>1?" (×"+it.n+")":""}`,()=>darRegalo(id,it)]),["◂ Volver",()=>charlaMenu(id)]],0,1)}
function darRegalo(id,it){const D=DIALOGO[id],pj=E.pj;
 if(!charlaHoy(id,"regalo")){decirN(id,"Hoy ya me diste algo. Guárdalo para otro día.","sonrie");return charlaMenu(id)}
 linea("yo",`Toma: ${it.nombre}. Es para ti.`);if(--it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1);pasar(TIEMPO.charla);
 const tipo=it.tipo,valor=it.valor||(OBJ[it.id]||{}).precio||1;let d,t,g;
 if((D.odia||[]).includes(tipo)){d=-1;t="—¿Y esto? No, gracias. Bueno… lo guardo, para no hacerte un feo.";g="enfadado"}
 else if((D.gusta||[]).includes(tipo)){d=valor>=15?3:2;t="—¡Esto sí! ¿Cómo sabías que me gustaba? Gracias, de verdad.";g="rie"}
 else{d=valor>=10?1:0;t=d?"—Qué detalle. Gracias.":"—Eh… gracias. Lo pondré en algún sitio.";g=d?"sonrie":"neutral"}
 decirN(id,t,g);if(d){const c=cambiarRel(id,d,d>0?`Le regaló ${it.nombre}`:`Le regaló ${it.nombre}, que no le gustó`,1);if(c)linea("",aprecia(id,c))}
 registrar(`Regalas ${it.nombre} a ${NPCS[id].nombre}.`);guardar();actualizarPanel();pintarRel(id);charlaMenu(id)}
// Lo que se puede decir en cada momento lo decide hilo.js. Quien no tiene frases (DIALOGO) solo ofrece lo suyo.
function charlaMenu(id){opciones(opcionesBase(id))}
const HILO_CHARLA=hiloCharla({get E(){return E},get charla(){return charla},fecha,linea,pasar,TIEMPO,charlaHoy,cambiarRel,aprecia,histEstado,histCharla,confDe,tramoConf,abrirHist,encargosVivos,opcionesEscolta,histH,decir,guardar,pintarRel,delGremio,nivelMat,crearEncargo,notas,actualizarPanel,opciones,sigRumor,temasDe,primerNombre,histOpciones,charlaMenu});
{const ob=opcionesBase;opcionesBase=function(id){const l=ob(id);if(charla&&charla.id===id)pintarServ(id);return DIALOGO[id]&&charla?HILO_CHARLA.opcionesCharla(id,[...l,...opcionPendiente(id)]):[...histOpciones(id,1),...opcionesEscolta(id),...l,...opcionPendiente(id)]}}
// Admin: el personaje de prueba vive en una partida aparte que nunca se guarda; al salir se recarga la página.
function abrirAdmin(tab){const aspecto=E?E.pj.aspecto:{};if(E)guardar();TITULO=false;teclas={};bloqueo=null;E={min:(2280-HORA_INICIO%1440)%1440,mapa:ALDEA.centro,bestiario:Object.fromEntries(Object.keys(FICHA).map(e=>[e,{derrotados:1,ataques:FICHA[e].habs.map(h=>h.nombre),tipos:{},estados:{}}])),relaciones:{},memoria:{resumen:"",ultimos:[]}};
 PROBADOR={animando:()=>true,menu(){}};PROBADOR=crearAdmin({E,resumen:resumenPieza,comparar:cmpEq,iniciarCombate,reproducir,fondoEscena,actorEnem,pintarYo,pintarCartas,info,fotoC,iconoHab,aviso,abrirModal,cerrarModal,cerrarPanel,panel:p=>{pestana=null;bloqueo=null;abrirPanel(p)},ponMapa:m=>mapa=m,quitarCombate(){const C=CB;CB=null;C.vivo=false;C.dom.remove();bloqueo=null},get CB(){return CB}},aspecto);PROBADOR.ir(tab||"animaciones")}
window._dbg={tomar,botinHTML,activarBotin,abrirModal,revisarHistorias,abrirHist,cambiosTrasReposo,HILO_CHARLA,histDecidir,histCharla,dejarVerde,verde,usarFuera,actualizarHUD,conocido,papelDe,marcaDe,crearEncargo,notas,entregarEncargo,encargosVivos,mjPaso,mjAndar,prepararMapa,get remEnem(){return remEnem},get PROBADOR(){return PROBADOR},entrarEdificio,reproducir,mundoMsg,serviciosNPC,terminarCombate,get duelo(){return MJ.duelo},get DUELO(){return DUELO},dueloHumano,dueloFinal,iniciarCombate,abrirSuceso,histMias,histViv,revisarSucesos,revisarEventos,refrescarMapa,sucesoPend,pintarYo,pesoGesto,xpGrupo,esApoyo,cambiarRel,abrirDescanso,descansar,planComida,horasComida,sitioLargo,dormir,combatienteCompanero,crearHumano,usarZona,abrirTienda,revisarSubclase,abrirPanel,cerrarModal,charlaMenu,temasDe,saludoNPC,histEstado,revisarHistorias,abrirHist,histProximos,HISTORIAS,get H(){return histH()},abrirMisiones,hablarCon,get charla(){return charla},get CB(){return CB},get jugador(){return jugador},get mapa(){return mapa},get ents(){return ents},bfs,interactuar,pasar,get entrarMapa(){return entrarMapa},ESCOLTAS,aceptarEscolta,escoltaTick,encListo,listosDe,entregarEncargo,set ruta(r){ruta=r},get E(){return E}}; // solo para pruebas
window.empezarPartida=function(pj,camino){usarAldea(aldeaNueva());camino=camino&&ALDEA.sauce.mapa===ALDEA.centro; // sin sauce en la plaza de entrada (Aurelia, solo por ?aldea=) no hay paseo
 if(pj.talento===undefined)pj.talento=talentoAlAzar(ALDEA);migrarPJ(pj);pj.inventario.push(consumible("pocion_menor",2));
 if(pj.ritoTexto)pj.ritoTexto=pj.ritoTexto.replace("{oficia}",NPCS[ALDEA.rito.oficia].nombre); // habla quien oficia en esta aldea
 E={pj,aldea:ALDEA.id,v:PARTIDA_V,min:0,mapa:ALDEA.centro,bestiario:{},relaciones:{},bajoTecho:false,memoria:{resumen:pj.ritoPorque||"",ultimos:[]},semilla:Math.random().toString(36).slice(2,10),...(camino&&{antesDelRito:1})}; // la semilla va desde el principio: cargar la partida no la cambia
 $("crear").hidden=true;$("juego").hidden=false;ajustarTamano();entrarMapa(ALDEA.centro,...MAPAS[ALDEA.centro].inicio,"abajo");actualizarPanel();
 bloqueo={};presentacion(objArte({tipo:"sauce"}).img,camino?salirDeCasa:()=>rito(pj,invitarGremio))}; // presentación del mundo (presentacion.js) y después el paseo hasta el sauce (sin «camino», como en las pruebas, el rito va directo)
// ---------- de casa al sauce, antes del rito ----------
// La partida creada en el juego empieza frente a tu puerta; el rito empieza al llegar al sauce de la plaza. Mientras tanto (E.antesDelRito, se guarda)
// no hay clase a la vista, ni menús, ni puertas, ni salidas, ni charlas.
const antesDelRito=()=>!!(E&&E.antesDelRito),RITO_PRIMERO="Primero, el rito: te esperan bajo el sauce.";
const miAspecto=()=>antesDelRito()?vestir({...E.pj.aspecto,clase:"ninguna"}):aspectoPJ(E.pj);
const sauceAqui=()=>E.mapa===ALDEA.sauce.mapa&&mapa.objs.find(o=>o.tipo==="sauce");
// El pueblo espera el rito junto al sauce: los jóvenes que reciben don delante (con su luz), quien oficia a su lado y los vecinos
// detrás y a los lados. La columna del tronco queda libre para quien llega. Nadie estorba el paso (sol:0) y tras el rito cada uno se va.
const jovenesDelRito=()=>Object.keys(NPCS).filter(id=>esDelRito(id)&&aldeaDeNpc(id)===ALDEA.id);
const VECINOS=[["masculino","humano","verde","castano","tela"],["femenino","humano","rojo","negro","tela"],["masculino","enano","marron","rojizo","cuero"],["femenino","elfo","azul","rubio","tela"],
 ["masculino","humano","azul","gris","cuero"],["femenino","mediano","verde","castano","tela"],["masculino","humano","rojo","negro","tela"],["femenino","humano","marron","gris","tela"]]
 .map(([genero,raza,ropa,peloColor,armadura],i)=>({genero,raza,ropa,peloColor,armadura,piel:["media","clara","morena"][i%3],pelo:genero==="femenino"?["largo","trenza","coleta","mono"][i%4]:["corto","melena"][i%2],barba:i===2||i===4?"corta":"no",arma:"nada",escudo:"no"}));
function reunirPueblo(){const o=sauceAqui();if(!o)return;const s=solidosDe(o),xs=s.map(q=>q[0]),cx=Math.round((Math.min(...xs)+Math.max(...xs))/2),by=Math.max(...s.map(q=>q[1]));
 const usadas=new Set(),sitio=l=>{for(const[dx,dy]of l){const x=cx+dx,y=by+dy,k=x+","+y;if(!usadas.has(k)&&casillaNPC(x,y)){usadas.add(k);return[x,y,dx]}}return null};
 const detras=[];for(const[dx,dy]of[[-2,3],[2,3],[-4,2],[4,2],[-3,4],[3,4],[-5,3],[5,3],[-2,5],[2,5],[-4,4],[4,4],[-5,1],[5,1],[-6,2],[6,2],[-3,2],[3,2],[-5,5],[5,5],[-6,4],[6,4],[-4,0],[4,0],[-7,3],[7,3],[-7,1],[7,1],[-3,6],[3,6],[-5,0],[5,0]])detras.push([dx,dy]);
 const poner=(e,t)=>{if(!t)return;const[x,y,dx]=t;Object.assign(e,{x,y,px:x*T,py:y*T,mov:null,ruta:[],sol:0,reunion:1,dir:dx<-3?"der":dx>3?"izq":"arriba"});if(!ents.includes(e))ents.push(e)};
 const npc=id=>ents.find(e=>e.tipo==="npc"&&e.id===id)||npcNuevo(id,0,0,"arriba");
 const J=jovenesDelRito(),of=ALDEA.rito.oficia,gente=[...ALDEA.mapas.aldea,...ALDEA.mapas.edificios].flatMap(m=>(MAPAS[m].npcs||[]).map(n=>n.id)).filter(id=>id!==of&&!J.includes(id)&&!acompana(id)&&!mjLleva(id));
 J.forEach((id,i)=>{const e=npc(id);e.recibe=COLOR_DON[Object.keys(COLOR_DON)[(i*5+2)%Object.keys(COLOR_DON).length]];poner(e,sitio([[[-2,1],[2,1],[-3,1],[3,1]][i%4],[-4,1],[4,1],...detras]))});
 const ofi=npc(of);poner(ofi,sitio([[1,1],[1,0],[2,0],[3,1],[-1,1]]));ofi.dir="izq";
 [...new Set(gente)].forEach(id=>poner(npc(id),sitio(detras)));
 VECINOS.forEach(a=>poner({tipo:"vecino",a:vestir({...a,clase:"ninguna"}),paso:0},sitio(detras)))}
// Tras el rito: quien es de este mapa vuelve a su sitio; los demás caminan hasta su puerta y entran.
function disolverReunion(){for(const e of ents){if(!e.reunion)continue;e.reunion=0;e.recibe=0;
  const n=e.tipo==="npc"&&(mapa.npcs||[]).find(n=>n.id===e.id),r=e.tipo==="npc"&&RUTINAS[e.id],ps=mapa.puertas,pu=ps.find(p=>p.destino===(e.tipo==="npc"&&casaNPC(e.id)))||ps[Math.floor(Math.random()*ps.length)];
  if(r&&r.mapa===E.mapa){e.sol=1;continue}
  e.irse=n?[n.x,n.y]:pu?[pu.x,pu.y+1]:[e.x,e.y];e.fuera=!n}}
function irseDelRito(e){if(e.mov)return;const[x,y]=e.irse;
 if(e.x!==x||e.y!==y){if(!e.ruta.length)e.ruta=rutaNPC(e,x,y,80)||[];if(e.ruta.length)return darPasoNPC(e)}
 if(e.fuera)ents=ents.filter(z=>z!==e);else{e.irse=null;e.sol=1}}
function luzDon(x,y,col){const p=.65+.2*Math.sin(reloj*3+x*.05);ctx.save();ctx.globalAlpha=p;const g=ctx.createRadialGradient(x,y,2,x,y,24);g.addColorStop(0,col);g.addColorStop(1,"transparent");ctx.fillStyle=g;ctx.fillRect(x-24,y-24,48,48);
 ctx.fillStyle=col;for(let i=0;i<5;i++){const t=(reloj*.5+i/5)%1;ctx.globalAlpha=1-t;ctx.fillRect(Math.round(x-10+(i*13)%20),Math.round(y+14-t*34),2,2)}ctx.restore()}
// Se llama después de la presentación: en red, E.multi (que decide cuál es tu casa) ya está puesto.
function salirDeCasa(){const id=miCasa(),pu=MAPAS[ALDEA.centro].puertas.find(p=>p.destino===id);bloqueo=null;teclas={};
 if(pu)entrarMapa(ALDEA.centro,pu.x,pu.y+1,"abajo");
 aviso("Hoy es tu rito de los 16. Camina hasta el sauce de la plaza. "+(matchMedia("(pointer:coarse)").matches?"Toca el suelo para caminar.":"Muévete con WASD o las flechas, o haz clic."),1)}
function llegarAlSauce(){const o=sauceAqui();if(!o||!solidosDe(o).some(([x,y])=>Math.max(Math.abs(x-jugador.x),Math.abs(y-jugador.y))<=1))return;
 teclas={};toque=null;ruta=[];jugador.dir="arriba";$("aviso").hidden=true;rito(E.pj,()=>{delete E.antesDelRito;disolverReunion();guardar();invitarGremio()})}
// Tras el rito, un compañero del rito (bienvenida en la ficha; Pip, en Vado) se acerca y te lleva al gremio (objetivo marcado con una flecha).
function invitarGremio(){const B=ALDEA.bienvenida,pip=ents.find(e=>e.id===B.npc);const[dx,dy,dp,dj]=[[-1,0,"der","izq"],[1,0,"izq","der"],[0,1,"arriba","abajo"]].find(([a,b])=>libre(jugador.x+a,jugador.y+b,pip))||[-1,0,"der","izq"];
 if(pip){Object.assign(pip,{irse:null,sol:1,mov:null,ruta:[]});pip.x=jugador.x+dx;pip.y=jugador.y+dy;pip.px=pip.x*T;pip.py=pip.y*T;pip.dir=dp}jugador.dir=dj;
 const N=NPCS[B.npc],v={nombre:esc(E.pj.nombre),clase:esc(CLASES[E.pj.clase].nombre)};
 abrirModal(`<div class="charla"><div class="retratos"><canvas id="rB" width="96" height="96"></canvas></div>
  <h2>${esc(N.nombre)}</h2><p class="papel">${esc(N.papel)}</p>
  <div class="historial">${B.lineas.map(l=>`<p><b>${esc(primerNombre(B.npc))}:</b> ${l.replace(/\{(nombre|clase)\}/g,(_,k)=>v[k])}</p>`).join("")}</div>
  <div class="botones"><button id="vamos">Vamos al gremio</button></div></div>`);
 const ret=retratoExt(N.a.arte||B.npc,"sonrie");if(ret)$("rB").getContext("2d").drawImage(ret,0,0,96,96);else $("rB").hidden=true;
 $("vamos").onclick=()=>{cerrarModal();E.guia=ALDEA.gremio.mapa;guardar();actualizarPanel();aviso(matchMedia("(pointer:coarse)").matches?"Sigue la flecha hasta la Casa del Gremio. Toca el suelo para caminar, y toca a alguien o una puerta para hablar o entrar. En «Menú» puedes elegir cruceta o solo tocar.":"Sigue la flecha hasta la Casa del Gremio. Camina con WASD o las flechas (Mayús para correr), o haz clic. E para hablar o entrar.",1)}}

// ---------- cinemática del rito ----------
function rito(pj,fin){
 const C=CLASES[pj.clase],col=COLOR_DON[pj.clase]||"#f6d860";bloqueo={};
 const cap=document.createElement("div");cap.className="cine";cap.innerHTML=`<canvas></canvas><div class="cine-txt"></div><button class="sec cine-saltar">Saltar</button><button class="cine-sig">Siguiente ▸</button>`;document.body.append(cap);
 const cv2=cap.querySelector("canvas"),x=cv2.getContext("2d"),txt=cap.querySelector(".cine-txt");
 const comun=spritePJ(vestir({...pj.aspecto,clase:"ninguna"}),"arriba",0),don=spritePJ(aspectoPJ(pj),"abajo",0),ys=spritePJ(NPCS[ALDEA.rito.oficia].a,"izq",0),sauceA=objArte({tipo:"sauce"});
 const jovenes=jovenesDelRito().map(id=>spritePJ(NPCS[id].a,"arriba",0)),publico=VECINOS.map(a=>vestir({...a,clase:"ninguna"}));
 const parts=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),v:.05+Math.random()*.12,s:1+Math.random()*3}));
 const guion=[[0,`<p class="cine-f">1 de Siembra, 412 ER · ${esc(ALDEA.nombre)}</p>`],
  [3,`<p>${ALDEA.rito.intro}</p>`],
  [6.5,`<p>${ALDEA.rito.mano.replace("{nombre}",()=>esc(pj.nombre))}</p>`],
  [10,`<p>Un calor sube desde el pecho...</p>`],
  [12.5,`<p class="cine-don" style="color:${col}">${esc(C.don)}</p>`],
  [14.6,`<p class="cine-don" style="color:${col}">${esc(C.don)}</p><h1 class="cine-clase">${esc(C.nombre)}</h1>`],
  [17,`<h1 class="cine-clase" style="font-size:44px">${esc(C.nombre)}</h1><p>Y algo más despierta en ti: <b style="color:${col}">${esc(pj.talento)}</b></p><p class="cine-desc">${esc(TALENTO_DESC[pj.talento]||"")}</p>${(s=>s?`<p class="cine-desc">${esc(s.frase)} Solo el sauce de ${esc(ALDEAS[s.aldea].nombre)} da este talento.</p>`:"")(talentoSauce(pj))}${pj.ritoTexto?`<div class="cine-narr">${esc(pj.ritoTexto).replace(/\n+/g,"<br>")}</div>`:`<p class="cine-desc">${ALDEA.rito.otros}</p>`}<button class="cine-ok">Comenzar</button>`]];
 // El reloj corre hasta justo antes del siguiente texto y se detiene: el jugador avanza con Siguiente, clic, toque, flecha, Enter o espacio.
 let t=0,antes=performance.now(),paso=-1,hasta=0,vivo=true;const ult=guion.length-1,sig=cap.querySelector(".cine-sig");
 const avanzar=()=>{if(paso===hasta&&hasta<ult)hasta++};
 const tecla=e=>{if(["ArrowRight","Enter"," "].includes(e.key)){e.preventDefault();e.stopPropagation();avanzar()}};addEventListener("keydown",tecla,true);
 const cerrar=()=>{if(!vivo)return;vivo=false;removeEventListener("keydown",tecla,true);cap.classList.add("fuera");setTimeout(()=>cap.remove(),600);bloqueo=null;fin&&fin()};
 cap.querySelector(".cine-saltar").onclick=e=>{e.stopPropagation();hasta=ult;t=Math.max(t,guion[ult][0])};
 cap.addEventListener("click",e=>{if(e.target.classList.contains("cine-ok"))cerrar();else if(!e.target.closest(".cine-narr,.cine-saltar"))avanzar()});
 function cuadro(now){if(!vivo)return;requestAnimationFrame(cuadro);
  t=Math.min(t+Math.min(.1,(now-antes)/1000),hasta<ult?guion[hasta+1][0]-.001:Infinity);antes=now;const oculto=paso!==hasta||hasta>=ult;if(sig.hidden!==oculto)sig.hidden=oculto; // reescribirlo cada cuadro quitaba el foco del mando
  const W=cv2.width=innerWidth,H=cv2.height=innerHeight;x.imageSmoothingEnabled=false;
  while(paso<hasta&&t>=guion[paso+1][0]){paso++;txt.innerHTML=guion[paso][1];marcarGlosario(txt);txt.classList.remove("ver");void txt.offsetWidth;txt.classList.add("ver")}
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
  // el pueblo mira desde atrás; los otros jóvenes, delante del sauce, cada uno con su luz
  const ev=esc_*.65,tenue=t>=17?.35:1;x.globalAlpha=vis*.7*tenue; // al final, la gente se apaga para que se lea el textopublico.forEach((a,i)=>{const p=spritePJ(a,"arriba",0),lado=i%2?1:-1,n=i>>1;x.drawImage(p,cx+lado*(44+n*17)*esc_-16*ev,suelo-36*ev-(n%2)*3*esc_,32*ev,40*ev)});
  jovenes.forEach((p,i)=>{const dx=[-34,38,-56,60][i%4]*esc_+(i%4===1?18*esc_:0),jx=cx+dx;x.globalAlpha=vis*tenue*(.25+.08*Math.sin(t*3+i));const au=x.createRadialGradient(jx,suelo-18*esc_,2,jx,suelo-18*esc_,24*esc_);au.addColorStop(0,COLOR_DON[Object.keys(COLOR_DON)[(i*5+2)%Object.keys(COLOR_DON).length]]);au.addColorStop(1,"transparent");x.fillStyle=au;x.fillRect(jx-24*esc_,suelo-42*esc_,48*esc_,48*esc_);x.globalAlpha=vis*tenue;x.drawImage(p,jx-16*esc_,suelo-38*esc_,32*esc_,40*esc_)});
  x.globalAlpha=vis;
  const temb=luz>0&&!post?Math.round((Math.random()-.5)*4*luz):0;
  x.drawImage(post?don:comun,cx-16*esc_+temb,suelo-38*esc_,32*esc_,40*esc_);
  if(!post)x.drawImage(ys,cx+18*esc_,suelo-38*esc_,32*esc_,40*esc_);
  x.globalAlpha=1;const fl=t-12.5;if(fl>0&&fl<1.2){x.fillStyle=`rgba(255,255,255,${1-fl/1.2})`;x.fillRect(0,0,W,H)}}
 requestAnimationFrame(cuadro)}

// ---------- Multijugador local (fase 1): sala, lobby, presencia y pausa de reconexión (red.js) ----------
let MULTI=null; // {sala,codigo,jid,rol,n,pj,est,lobby,espera,jugando,vistoTodos}
const jidNuevo=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const sinTitulo=()=>{try{sessionStorage.setItem("vado_sin_titulo","1")}catch(e){}};
// Versión descargable: el PC del anfitrión abre un servidor (escritorio/src-tauri) y los demás entran con su dirección. En el navegador solo se conectan pestañas entre sí.
const ESCRITORIO=!!(window.__TAURI__&&window.__TAURI__.core);
let SERVIDOR=null; // {puerto, ips} cuando este PC es el anfitrión
// Versión de este juego y, si hay internet, la nueva publicada. Se pregunta una vez y no espera más de 5 s: sin internet se juega igual en red local.
let VERSION=null,BUSCA=null;const buscarVersion=()=>BUSCA=BUSCA||window.__TAURI__.core.invoke("buscar_actualizacion"),verVersion=()=>VERSION=VERSION||(async()=>{const{invoke}=window.__TAURI__.core,actual=await invoke("version");return{actual,nueva:(await Promise.race([buscarVersion().catch(()=>0),new Promise(r=>setTimeout(r,5000))])||{}).nueva||null}})();
const HOST_K="vado_anfitrion",hostGuardado=()=>{try{return localStorage.getItem(HOST_K)||""}catch(e){return""}};
const dirsServidor=()=>SERVIDOR?SERVIDOR.ips.map(i=>i+(SERVIDOR.puerto===Red.PUERTO?"":":"+SERVIDOR.puerto)):[];
const avisoServidor=()=>{const d=dirsServidor();return!SERVIDOR?"":d.length?`<p>Dirección de este PC: <b class="mj-dir">${esc(d[0])}</b>${d.length>1?` <small>(si no funciona, prueba ${d.slice(1).map(esc).join(" o ")})</small>`:""}</p>`:`<p class="alerta">Este PC no está conectado a ninguna red. Conéctalo al mismo wifi o cable que los demás.</p>`};
async function transporteMulti(o){if(!ESCRITORIO)return Red.transporteLocal(o.codigo);
 const v=await verVersion();o.version=v.actual;if(v.nueva)throw{vieja:`Hay una versión nueva del juego, la ${v.nueva}, y tú tienes la ${v.actual}. Para jugar en grupo hay que tener la última: vuelve al menú y pulsa «Actualizar».`};
 if(o.rol==="dueno"){SERVIDOR=SERVIDOR||await window.__TAURI__.core.invoke("iniciar_servidor");return Red.transporteWS("ws://127.0.0.1:"+SERVIDOR.puerto,o.codigo,o.version)}
 const u=Red.urlAnfitrion(o.host);if(!u)throw"La dirección del anfitrión no es válida.";return Red.transporteWS(u,o.codigo,o.version)}
function mostrarPausaRed(texto,salir,dir){PAUSA_RED={texto};teclas={};let d=$("pausaRed");if(!d){d=document.createElement("div");d.id="pausaRed";document.body.append(d)}
 dir=dir&&ESCRITORIO&&E&&E.multi&&MULTI&&MULTI.rol!=="dueno";
 const html=`<div class="pr-caja"><p>${esc(texto)}</p>${MULTI&&MULTI.rol==="dueno"&&SERVIDOR?avisoServidor()+`<p>Sala: <b>${esc(MULTI.codigo)}</b></p>`:""}${dir?`<label class="campo">Dirección del anfitrión<input id="prDir" autocomplete="off" value="${esc(E.multi.host||"")}"></label><button id="prDirOk">Conectar</button> `:""}${salir?'<button id="prSalir" class="sec">Salir al menú</button>':""}</div>`;
 if(d.dataset.h===html)return;d.dataset.h=html;d.innerHTML=html;if(salir)$("prSalir").onclick=salirMulti;
 if(dir)$("prDirOk").onclick=()=>{const v=$("prDir").value.trim();if(!Red.urlAnfitrion(v))return $("prDir").focus();E.multi.host=v;try{localStorage.setItem(HOST_K,v)}catch(e){}guardar();try{MULTI.sala&&MULTI.sala.cerrar()}catch(e){}MULTI=null;reanudarMultiSiToca()}}
function quitarPausaRed(){PAUSA_RED=null;const d=$("pausaRed");if(d)d.remove()}
function salirMulti(){try{if(E)guardar();if(MULTI&&MULTI.sala)MULTI.sala.cerrar()}catch(e){}MULTI=null;try{sessionStorage.removeItem("vado_sin_titulo");sessionStorage.removeItem("vado_multi")}catch(e){}location.reload()} // vuelve al título: la partida multijugador solo se reanuda al pulsar Continuar
addEventListener("pagehide",()=>{try{MULTI&&MULTI.sala&&MULTI.sala.cerrar()}catch(e){}});
addEventListener("keydown",e=>{if(PAUSA_RED)e.stopImmediatePropagation()},true);
async function abrirSala(o){const yo=MULTI={sala:null,codigo:o.codigo,jid:o.jid,rol:o.rol,n:o.n,host:o.host,unica:!!o.unica,aldea:o.aldea||"",pj:null,est:null,lobby:0,espera:0,jugando:!!o.reanudar,vistoTodos:false};
 let red;try{red=await transporteMulti(o)}catch(e){console.error(e);if(MULTI!==yo)return;const t=e&&e.vieja||(typeof e==="string"&&o.rol!=="dueno")?e.vieja||e:`No se pudo abrir el servidor de la partida en este PC. ${typeof e==="string"?e:""}`;MULTI.jugando?mostrarPausaRed(t,1,!e.vieja):(MULTI.espera=1,errorUnir(t));return}
 if(MULTI!==yo)return red.cerrar(); // se canceló mientras conectaba
 const sinSala=()=>ESCRITORIO&&!red.abierto?"No pude conectar con el PC del anfitrión. Comprueba la dirección, que los dos estéis en el mismo wifi o cable y que Windows le permita el juego en su firewall.":"";
 MULTI.sala=Red.crearSala({transporte:red,version:o.version,alJuego:m=>redJuego(m),rol:o.rol,unica:o.unica,aldea:o.aldea,codigo:o.codigo,jid:o.jid,nombre:o.nombre,n:o.n,miembros:o.miembros,
  alEstado:e=>{if(!MULTI)return;MULTI.est=e;
   if(MULTI.espera){MULTI.espera=0;cerrarModal();entrarCreadorMulti()}
   if(MULTI.jugando){const p=e.pausa||[];if(p.length)mostrarPausaRed(MULTI.vistoTodos?`${p.join(" y ")} reconectándose…`:`Esperando a ${p.join(", ")}…`,1);else{MULTI.vistoTodos=true;quitarPausaRed()}}
   pintarLobby();pintarBanner()},
  alInicio:d=>empezarMulti(d),
  alRechazo:m=>{if(MULTI&&MULTI.espera)errorUnir(m);else if(MULTI&&MULTI.jugando)mostrarPausaRed(m,1)},
  alClaseTomada:()=>{if(!MULTI)return;MULTI.pj=null;MULTI.lobby=0;cerrarModal();$("crear").hidden=false;const b=$("rito");b.disabled=false;b.textContent=b.dataset.t||"Hacer el rito";$("err").hidden=false;$("err").textContent="Otro jugador acaba de recibir esa misma clase. Repite el rito: el sauce te dará otra."},
  alDuenoCaido:()=>mostrarPausaRed("El anfitrión se desconectó. Si vuelve a abrir el mundo, seguiréis donde estabais.",1,1),
  alSinSala:()=>{if(MULTI&&MULTI.espera)errorUnir(sinSala()||"No encuentro esa sala. Comprueba el código y que el anfitrión la haya creado.");else if(MULTI&&MULTI.jugando)mostrarPausaRed(sinSala()||"No encuentro el mundo. ¿Lo ha abierto ya el anfitrión?",1,1)}});
 if(MULTI.pj)MULTI.sala.anunciar({nombre:MULTI.pj.nombre,clase:MULTI.pj.clase,listo:true})}
function errorUnir(m){if(!MULTI)return;MULTI.espera=0;abrirModal(`<h2>No se pudo entrar</h2><p>${esc(m)}</p><div class="botones"><button id="mjVolver2">Volver</button></div>`);$("mjVolver2").onclick=salirMulti}
function entrarCreadorMulti(){$("crear").hidden=false;if(!$("bannerMulti")){const h=document.querySelector("#crear h1");if(h)h.insertAdjacentHTML("afterend",'<p class="alerta" id="bannerMulti"></p>')}pintarBanner()}
function pintarBanner(){const b=$("bannerMulti");if(!b||!MULTI)return;const e=MULTI.est;b.textContent=`Multijugador · sala ${MULTI.codigo}${e?` · ${e.jugadores.length}/${e.n} jugadores`:""}${SERVIDOR&&dirsServidor()[0]?` · dirección ${dirsServidor()[0]}`:""}. Crea tu personaje; el mundo empieza cuando estén todos.${(e?e.unica:MULTI.unica)?" En este mundo no se repiten las clases.":""}`}
// «No repetir clase»: clases que ya recibieron otros jugadores de la sala (las mira el rito, creador.js).
window.clasesTomadas=()=>MULTI&&!MULTI.jugando&&MULTI.est&&MULTI.est.unica?MULTI.est.jugadores.filter(j=>j.jid!==MULTI.jid&&j.listo).map(j=>j.clase):[];
function iniciarMulti(cfg){abrirSala({...cfg,nombre:cfg.rol==="dueno"?"Anfitrión":"Jugador"});
 if(cfg.rol==="dueno")return entrarCreadorMulti();
 if(MULTI)MULTI.espera=1;abrirModal(`<h2>Buscando la sala ${esc(cfg.codigo)}…</h2><div class="botones"><button id="mjCancel" class="sec">Cancelar</button></div>`);$("mjCancel").onclick=salirMulti}
function menuMulti(cerrarTitulo){
 abrirModal(`<h2>Multijugador local</h2><p class="nota">Cada jugador en su equipo. Una partida multijugador empieza con unos miembros y no se pueden cambiar; cada uno entra con el personaje que creó en esa partida, y las partidas que ya existen no se pueden pasar a multijugador. ${ESCRITORIO?"Todos tienen que estar en el mismo wifi o cable. Uno crea el mundo y los demás se unen con la dirección y el código que le salen a él.":"<b>En el navegador solo se conectan pestañas del mismo equipo; para jugar en varios PC hace falta la versión descargable.</b>"}</p>
  <label class="campo">Jugadores del mundo<select id="mjN"><option>2</option><option>3</option><option>4</option></select></label>
  <label class="mj-op"><input type="checkbox" id="mjUnica"> No repetir clase: cada jugador recibe una distinta en el rito</label>
  <label class="campo">Aldea donde empieza el grupo<select id="mjAldea">${opcionesAldea(aldeaElegida())}</select></label>
  <div class="botones"><button id="mjCrear">Crear mundo</button></div>
  ${ESCRITORIO?`<p class="nota">Al crear el mundo, Windows puede preguntar si permites el juego en la red: marca «Redes privadas» y pulsa «Permitir acceso». Si no, los demás no podrán entrar.</p>
  <label class="campo">Dirección del anfitrión<input id="mjHost" maxlength="60" autocomplete="off" placeholder="192.168.1.20" value="${esc(hostGuardado())}"></label>`:""}
  <label class="campo">Código de sala<input id="mjCod" maxlength="4" autocomplete="off" placeholder="ABCD"></label>
  <div class="botones"><button id="mjUnir" class="sec">Unirme a una sala</button><button id="mjVolver" class="sec">Volver</button></div><p class="alerta" id="mjErr" hidden></p>`,true);
 const ir=cfg=>{if(E){ // hay una partida abierta: se archiva y se recarga para llegar al creador de personajes
   if(!archivar()){$("mjErr").hidden=false;$("mjErr").textContent="No hay espacio en el navegador para guardar tu partida actual. Borra alguna guardada.";return}
   try{sessionStorage.setItem("vado_multi",JSON.stringify(cfg))}catch(e){}sinTitulo();location.reload();return}
  cerrarModal();cerrarTitulo();iniciarMulti(cfg)};
 $("mjVolver").onclick=cerrarModal;
 $("mjCrear").onclick=()=>ir({rol:"dueno",codigo:Red.codigoSala(),jid:jidNuevo(),n:+$("mjN").value,unica:$("mjUnica").checked,aldea:$("mjAldea").value});
 $("mjUnir").onclick=()=>{const c=$("mjCod").value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c)){$("mjErr").hidden=false;$("mjErr").textContent="El código son 4 letras.";return}
  let host;if(ESCRITORIO){host=$("mjHost").value.trim();if(!Red.urlAnfitrion(host)){$("mjErr").hidden=false;$("mjErr").textContent="Escribe la dirección que le sale al anfitrión, por ejemplo 192.168.1.20.";return}try{localStorage.setItem(HOST_K,host)}catch(e){}}
  ir({rol:"cliente",codigo:c,jid:jidNuevo(),host})}}
function abrirLobby(){abrirModal(`<h2>Sala ${esc(MULTI.codigo)}</h2><p class="nota">Tu personaje está listo. ${MULTI.rol==="dueno"?"Cuando estén todos conectados y listos, inicia el mundo.":"Espera a que el anfitrión inicie el mundo."} Pide a los demás que elijan «Multijugador local» → «Unirme a una sala» y escriban ${SERVIDOR?"esta dirección y el código":"el código"}.</p>${avisoServidor()}<div id="lobbyLista"></div><div class="botones"><button id="lobbyIni" disabled>Iniciar mundo</button><button id="lobbySalir" class="sec">Salir al menú</button></div>`);
 MULTI.lobby=1;$("lobbyIni").onclick=()=>MULTI.sala.iniciar();$("lobbySalir").onclick=salirMulti;pintarLobby()}
function pintarLobby(){if(!MULTI||!MULTI.lobby||!$("lobbyLista")||!MULTI.est)return;const e=MULTI.est;
 $("lobbyLista").innerHTML=`<p>Jugadores ${e.jugadores.length}/${e.n}</p><ul>${e.jugadores.map(j=>`<li>${esc(j.nombre||"…")} — ${!j.conectado?"sin conexión":j.listo?"listo":"creando su personaje…"}</li>`).join("")}</ul>`;
 const b=$("lobbyIni");b.hidden=MULTI.rol!=="dueno";b.disabled=!e.puedeIniciar}
{const ep0=window.empezarPartida;MULTI_EP=ep0;
 window.empezarPartida=function(pj,camino){if(!MULTI||MULTI.jugando||MULTI.pj)return ep0(pj,camino);
  pj.jid=MULTI.jid;MULTI.pj=pj;$("crear").hidden=true;abrirLobby();if(MULTI.sala)MULTI.sala.anunciar({nombre:pj.nombre,clase:pj.clase,listo:true})}}
function empezarMulti(d){if(!MULTI||MULTI.jugando||!MULTI.pj)return;MULTI.jugando=true;MULTI.vistoTodos=true;MULTI.lobby=0;MULTI.aldea=d.aldea;cerrarModal();
 MULTI_EP(MULTI.pj,true);E.multi={codigo:d.codigo,jid:MULTI.jid,host:MULTI.host,dueno:d.dueno,n:d.n,miembros:d.miembros.map(m=>({jid:m.jid,nombre:m.nombre,clase:m.clase}))};guardar();const b=$("bannerMulti");if(b)b.remove()}
function reanudarMultiSiToca(){if(!E||!E.multi||MULTI||TITULO)return;const m=E.multi;
 mostrarPausaRed("Conectando con el mundo…",1);mjSinLista();
 abrirSala({rol:m.dueno===m.jid?"dueno":"cliente",codigo:m.codigo,jid:m.jid,nombre:E.pj.nombre,n:m.n,miembros:m.miembros,host:m.host,reanudar:1})}
//<<MULTI-FASE2 (jugadores en el mapa, reloj compartido, intercambio, un encargo del gremio por grupo)
const MJ={rem:{},trato:null,tAsp:0,aspK:"",guia:null,tGuia:0,conLista:true,act:"",actT:0,hechos:{},fines:{},dormir:null};
const mjNum=(v,a,b)=>Math.min(b,Math.max(a,Math.floor(+v)||0));
const mjMiembro=jid=>!!(E&&E.multi&&E.multi.miembros.some(x=>x.jid===jid));
const mjNombre=jid=>{const m=E&&E.multi&&E.multi.miembros.find(x=>x.jid===jid);return m?m.nombre||"Jugador":"Jugador"};
const mjClase=jid=>{const m=E&&E.multi&&E.multi.miembros.find(x=>x.jid===jid);return m&&m.clase?m.clase:""};
const mjViva=(jid,ms)=>{const R=MJ.rem[jid];return!!R&&Date.now()-R.vis<(ms||4000)};
function mjEnviar(k,d){try{if(MULTI&&MULTI.sala&&MULTI.jugando)MULTI.sala.enviar(k,d)}catch(e){}}
const mjActivo=()=>!!(E&&E.multi&&MULTI&&MULTI.jugando&&mapa&&jugador&&!TITULO);
const mjLibre=()=>!bloqueo&&!CB&&!TITULO&&!PAUSA_RED&&!charla;
function mjGremioN(){let n=0;try{n+=encargosVivos().filter(x=>delGremio(x.npc)).length;if(typeof misionActiva==="function"&&misionActiva())n++}catch(e){}return n}
function mjGremioOtro(){if(!E||!E.multi)return null;for(const m of E.multi.miembros){if(m.jid===E.multi.jid||!mjViva(m.jid,6000))continue;if(MJ.rem[m.jid].g>0)return`otro miembro del grupo (${mjNombre(m.jid)}) ya tiene un encargo del gremio: solo se permite uno por grupo`}return null}
{const ce0=crearEncargo,am0=aceptarMision;
 crearEncargo=function(a,id,out){if(delGremio(id)){const o=mjGremioOtro();if(o)return o}return ce0(a,id,out)};
 aceptarMision=function(mid,out){const M=E.misiones;if(!(M&&M.activas&&M.activas[mid]!==undefined)){const o=mjGremioOtro();if(o)return o}return am0(mid,out)}}
// ---- misiones del grupo: la que acepta uno en el gremio es de todos, las bajas de cualquiera cuentan, cada uno cobra la paga entera y la experiencia ----
// M.inst[misión]={i: número único, de: quién la aceptó, c: bajas aportadas por cada jugador}; M.cerr[i] recuerda las ya cerradas para que no vuelvan.
const mjParte=pr=>E.multi?{xp:xpGrupo(pr.xp,E.multi.miembros.length),cobre:pr.cobre}:pr;
const mjNotaPago=()=>E.multi?" para cada uno del grupo":"";
const encargosAjenosHTML=()=>{if(!mjActivo())return"";const t=(s,n)=>esc(String(s||"").slice(0,n)),l=E.multi.miembros.flatMap(m=>m.jid===E.multi.jid?[]:((MJ.rem[m.jid]||{}).en||[]).filter(x=>x&&typeof x==="object"&&NPCS[x.npc]).map(x=>`<div class="encargo"><b>${t(x.t,60)}</b> <small>de ${esc(NPCS[x.npc].nombre)}, lo lleva ${esc(mjNombre(m.jid))}</small><p>${t(x.o,200)}</p>${x.p?`<p class="prog">Progreso: ${t(x.p,9)}</p>`:""}</div>`));return l.length?`<h3>Encargos de tus compañeros</h3><p class="nota">Los entrega quien los lleva; la recompensa es para todos.</p>${l.join("")}`:""};
const misionDeQuien=id=>{const I=E.multi&&((E.misiones||{}).inst||{})[id];return I?`<p class="nota">Misión de todo el grupo${I.de===E.multi.jid?"":`: la aceptó ${esc(mjNombre(I.de))}`}. Cualquiera puede avanzarla y entregarla.</p>`:""};
const instTotal=(I,m)=>Math.min(m.n,Object.values(I.c).reduce((a,b)=>a+b,0));
function misionCerrar(i,d){const M=E.misiones;M.cerr[i]=d;const l=Object.keys(M.cerr);if(l.length>40)delete M.cerr[l[0]];if((M.inst[d.mid]||{}).i===i)delete M.inst[d.mid]}
// Pone al día lo mío: numera la recién aceptada, apunta mis bajas y avisa de la que abandoné o venció.
function misionesMias(){const M=E.misiones=E.misiones||{activas:{},hechas:[]},yo=E.multi.jid;M.inst=M.inst||{};M.cerr=M.cerr||{};
 for(const mid in M.inst)if(M.activas[mid]===undefined){const i=M.inst[mid].i;misionCerrar(i,{mid});mjEnviar("mi_fin",{i,mid})}
 for(const mid in M.activas){const m=MISIONES.find(x=>x.id===mid);if(!m)continue;const I=M.inst[mid]=M.inst[mid]||{i:jidNuevo(),de:yo,c:{}};if(m.entrega)continue;
  const t=instTotal(I,m);if(M.activas[mid]>t)I.c[yo]=(I.c[yo]||0)+M.activas[mid]-t}
 return M}
const misionesEstado=()=>{const M=E.misiones;return Object.entries(M.inst).map(([mid,I])=>[mid,I.i,I.de,I.c,(M.plazo||{})[mid],misionLista(MISIONES.find(m=>m.id===mid))?1:0])};
const encargosEstado=()=>encargosVivos().map(x=>({e:x.entrega,n:x.n,t:x.titulo,o:x.objetivo,npc:x.npc,p:x.n?`${Math.min(encLleva(x),x.n)}/${x.n}`:""}));
// La de otro no vence en mi copia: decide quien la aceptó. Y no vence si alguien ya tiene lo que piden.
const misionAguanta=id=>{const I=mjActivo()&&(E.misiones.inst||{})[id];return!!I&&(I.de!==E.multi.jid||Object.values(MJ.rem).some(R=>(R.ms||[]).some(l=>Array.isArray(l)&&l[1]===I.i&&l[5])))};
function misionesUnir(){const M=misionesMias(),nuevos=[];let cambia=0;
 for(const jid in MJ.rem)for(const l of MJ.rem[jid].ms||[]){if(!Array.isArray(l))continue;const[mid,i,de,c,plazo]=l,m=MISIONES.find(x=>x.id===mid);if(!m||typeof i!=="string"||!/^[a-z0-9]{6,24}$/.test(i)||!mjMiembro(de))continue;
  if(M.cerr[i]){if(Date.now()-(MJ.tFin||0)>2000){MJ.tFin=Date.now();mjEnviar("mi_fin",{i,...M.cerr[i]})}continue} // le falta saber que ya se cerró
  let I=M.inst[mid];if(I&&I.i!==i){if(i>I.i)continue;I.i=i;I.de=de} // la aceptaron dos a la vez: es la misma
  if(!I){renovarTablon();const dia=fecha(E.min).diaAbs;I=M.inst[mid]={i,de,c:{}};M.activas[mid]=0;(M.plazo=M.plazo||{})[mid]=Number.isFinite(plazo)?plazo:dia+plazoMision(m);
   if(!enTablon(mid))M.tablon.push({id:mid,desde:dia,hasta:dia+TABLON.minDur});cambia=1;nuevos.push(`${mjNombre(de)} ha aceptado «${m.titulo}» para todo el grupo. Está en tu diario (J).`)}
  if(c&&typeof c==="object")for(const j in c)if(mjMiembro(j))I.c[j]=Math.max(I.c[j]||0,mjNum(c[j],0,99));
  const t=m.entrega?0:instTotal(I,m);if(t>M.activas[mid]){M.activas[mid]=t;cambia=1;if(t>=m.n)nuevos.push(`Misión cumplida: ${m.titulo}. Volved con ${recN()} al gremio a cobrar.`)}}
 if(cambia){nuevos.forEach(registrar);if(nuevos.length)aviso(nuevos.join(" "),1);guardar();actualizarPanel()}}
function misionPago(jid,titulo,x){const xp=mjNum(x&&x.xp,0,1e6),cobre=mjNum(x&&x.cobre,0,1e7),pj=E.pj;pj.cobre+=cobre;const sube=ganarXP(pj,xp),t=`${mjNombre(jid)} ha cobrado «${titulo}». Tú también cobras: +${xp} XP y ${dinero(cobre)}.${sube?` ¡Subes al nivel ${pj.nivel}!`:""}`;
 registrar(t);if(sube)evento(`${pj.nombre} subió al nivel ${pj.nivel}.`);aviso(t,1);guardar();actualizarHUD();actualizarPanel()}
function misionFin(m){const M=misionesMias(),i=m.i,mi=MISIONES.find(x=>x.id===m.mid);if(!mi||typeof i!=="string"||!/^[a-z0-9]{6,24}$/.test(i)||M.cerr[i])return;
 const x=m.x&&typeof m.x==="object"?{xp:m.x.xp,cobre:m.x.cobre}:null,mia=(M.inst[mi.id]||{}).i===i;misionCerrar(i,{mid:mi.id,...(x?{x}:{})});
 if(mia){delete M.activas[mi.id];if(M.plazo)delete M.plazo[mi.id];if(x)misionHecha(mi.id)}
 if(x)return misionPago(m.de,mi.titulo,x);if(!mia)return;
 const t=`El grupo deja «${mi.titulo}»: ${mjNombre(m.de)} la abandonó o se acabó el plazo.`;registrar(t);aviso(t,1);guardar();actualizarPanel()}
function misionCobrada(mid,x){if(!mjActivo())return;const i=misionesMias().inst[mid].i;misionCerrar(i,{mid,x});mjEnviar("mi_fin",{i,mid,x})}
// ---- mensajes entrantes ----
function redJuego(m){if(!E||!E.multi||!mjMiembro(m.de))return;
 if(m.k==="pos"){const R=MJ.rem[m.de]=MJ.rem[m.de]||{};
  R.mapa=typeof m.mapa==="string"?m.mapa.slice(0,40):"";R.x=mjNum(m.x,0,999);R.y=mjNum(m.y,0,999);R.dir=["arriba","abajo","izq","der"].includes(m.dir)?m.dir:"abajo";R.min=Number.isFinite(+m.min)?+m.min:0;R.g=mjNum(m.g,0,9);R.b=m.b?1:0;R.cb=typeof m.cb==="string"?m.cb.slice(0,40):"";R.du=typeof m.du==="string"?m.du.slice(0,40):"";R.act=R.du?"duelo":ACTIVIDAD[m.act]?m.act:"";R.hi=typeof m.hi==="string"?m.hi:"";R.jf=typeof m.jf==="string"?m.jf:"";if(m.pe!==undefined)R.pe=m.pe&&typeof m.pe.id==="string"?{id:m.pe.id.slice(0,40),esp:ESPECIES[m.pe.esp]?m.pe.esp:"",h:m.pe.h?1:0,n:mjNum(m.pe.n,0,3)}:null;R.co=Array.isArray(m.co)?m.co.slice(0,4):[];R.cp=(Array.isArray(m.cp)?m.cp:[]).slice(0,5).filter(c=>Array.isArray(c)&&typeof c[0]==="string"&&Object.hasOwn(NPCS,c[0])).map(c=>[c[0],mjNum(c[1],0,999),mjNum(c[2],0,999),Object.hasOwn(DIRS,c[3])?c[3]:"abajo"]);R.nv=mjNum(m.nv,1,100);R.rl=m.rl&&typeof m.rl==="object"?m.rl:{};R.mh=m.mh;{const des=mjNum(m.des,0,1e9);if(des&&!R.des&&!MJ.des&&!CB)aviso(`${mjNombre(m.de)} está descansando. Si descansáis todos, el tiempo pasa rápido.`,1);R.des=des}R.c=m.c?1:0;R.vis=Date.now();R.ms=Array.isArray(m.ms)?m.ms.slice(0,6):[];if(Array.isArray(m.en))R.en=m.en.slice(0,3);
  if(m.a&&typeof m.a==="object"){let k="";try{k=JSON.stringify(m.a)}catch(e){}if(k&&k.length<3000&&k!==R.aK){try{spritePJ(m.a,"abajo",0);R.a=JSON.parse(k);R.aK=k}catch(e){}}}
  return}
 if(m.k==="pa"){const R=MJ.rem[m.de];if(!R)return;R.vis=Date.now();R.mapa=typeof m.mapa==="string"?m.mapa.slice(0,40):"";R.x=mjNum(m.x,0,999);R.y=mjNum(m.y,0,999);R.dir=DIRS[m.dir]?m.dir:"abajo";R.c=m.c?1:0;
  const e=mapa&&R.mapa===E.mapa&&ents.find(z=>z.tipo==="jugador"&&z.jid===m.de);if(e)mjPaso(e,R.x,R.y,R.dir,R.c);return}
 if(m.k==="mi_fin")return misionFin(m);
 if(m.k==="mi_enc")return void(typeof m.titulo==="string"&&misionPago(m.de,m.titulo.slice(0,60),m.x));
 if(m.k==="mk"){if(Array.isArray(m.en)&&!m.en.includes(E.multi.jid))(Array.isArray(m.esp)?m.esp:[]).slice(0,12).forEach(k=>encargosVivos().forEach(x=>{if(x.tipo==="cazar"&&x.esp===k&&x.prog<x.n&&++x.prog===x.n)registrar(`Encargo cumplido: ${x.titulo}. Vuelve con ${NPCS[x.npc].nombre}.`)}));return}
 if(m.k==="mo"||m.k==="mp"||m.k==="mm"||m.k==="ml")return criaturaMsg(m);
 if(m.k==="rz"){if(typeof m.id==="string"&&typeof recordGrupo==="function"&&recordGrupo(E,m.id,m.kg,m.quien))guardar();return}
 if(m.k==="ca"){if(typeof m.id==="string"&&Object.hasOwn(TIENDAS,m.id)&&Number.isInteger(m.d)&&Math.abs(m.d)<1e7)moverCaja(m.id,m.d,1);return}
 if(m.k==="mu")return void((MJ.muPend=MJ.muPend||{})[m.de]=m);
 if(typeof m.k==="string"&&m.k.startsWith("vo_"))return votoMsg(m);
 if(typeof m.k==="string"&&m.k.startsWith("so_"))return dormirMsg(m);
 if(typeof m.k==="string"&&m.k.startsWith("tr_")&&m.a===E.multi.jid)tratoMsg(m);
 else if(typeof m.k==="string"&&m.k.startsWith("du_")){if(m.a===E.multi.jid)dueloMsg(m)}
 else if(typeof m.k==="string"&&m.k.startsWith("cb_"))cbMsg(m)}
// ---- jugadores en el mapa ----
// Cada paso se avisa al darlo ("pa") y el otro lo anda al mismo ritmo; "pos" (cada 0,4 s) solo corrige.
function mjPasoMio(){mjEnviar("pa",{mapa:E.mapa,x:jugador.x,y:jugador.y,dir:jugador.dir,c:corriendo()?1:0})}
function mjPaso(e,x,y,dir,c){const u=e.cam[e.cam.length-1]||e;if(u.x!==x||u.y!==y)e.cam.push({x,y,dir,c});else if(u===e)e.dir=dir;else u.dir=dir}
// Con un paso en espera va a ritmo normal; sin ninguno, algo más lento para no pararse entre paso y paso; si se atrasa, acelera.
function mjAndar(e,dt){while(dt>0){
 if(!e.mov){const p=e.cam.shift();if(!p)return;const d=Math.abs(p.x-e.x)+Math.abs(p.y-e.y);e.dir=p.dir;if(d&&d<=2)e.mov={x0:e.x,y0:e.y,t:0};e.x=p.x;e.y=p.y;e.corre=p.c;if(!e.mov)continue}
 const n=e.cam.length,dur=(e.corre?T_PASO.correr:T_PASO.caminar)*ritmoPaso(mapa,e.mov.x0,e.mov.y0,e.x,e.y)*(n>3?.4:n>1?.8:n?1:1.12),u=Math.min(dt,(1-e.mov.t)*dur);e.mov.t+=u/dur;dt-=u;if(e.mov.t>.9999)e.mov=null}}
function mjSincEnts(){if(!mjActivo())return;const ahora=Date.now();
 for(const jid of Object.keys(MJ.rem)){const R=MJ.rem[jid];let e=ents.find(z=>z.tipo==="jugador"&&z.jid===jid);
  const ver=R.mapa===E.mapa&&ahora-R.vis<6000&&jid!==E.multi.jid;
  if(!ver){if(e)ents=ents.filter(z=>z!==e);continue}
  if(!e){ents.push({tipo:"jugador",jid,id:"jl_"+jid,nombre:mjNombre(jid),a:R.a,x:R.x,y:R.y,dir:R.dir,sol:0,mov:null,cam:[],ocupado:R.b,act:R.act});continue}
  e.a=R.a;e.ocupado=R.b;e.act=R.act;e.nombre=mjNombre(jid);mjPaso(e,R.x,R.y,R.dir,R.c)}
 ents.filter(z=>z.tipo==="jugador"&&!MJ.rem[z.jid]).forEach(z=>{ents=ents.filter(q=>q!==z)});mjSincCompas()}
// ---- compañeros de los demás: los mueve quien los lleva y aquí se copian; mientras van con alguien no están en su puesto para nadie ----
const mjSeguidores=()=>[...grupoIds(),E.escolta&&E.escolta.id].filter(id=>id&&NPCS[id]);
function mjCompas(){const ids=new Set([...grupoIds(),...Object.values(MJ.rem).flatMap(R=>R.co||[])]),rl={};ids.forEach(id=>{if(NPCS[id])rl[id]=(E.relaciones[id]||{}).confianza||0});
 return{nv:E.pj.nivel,rl,cp:mjSeguidores().map(id=>{const e=ents.find(z=>z.tipo==="npc"&&z.id===id)||jugador;return[id,e.x,e.y,e.dir]})}}
// Quién lleva a ese vecino, si no soy yo.
const mjLleva=id=>{if(!E.multi||!MULTI||acompana(id))return"";const m=E.multi.miembros.find(m=>m.jid!==E.multi.jid&&mjViva(m.jid,6000)&&(MJ.rem[m.jid].cp||[]).some(c=>c[0]===id));return m?m.jid:""};
// Sigue a quien lo añadió; cuando todos sois nivel 15, al del grupo que mejor le caiga, si está en el mismo mapa.
function mjSigue(id){if(!mjActivo()||!enGrupo(id)||E.pj.nivel<15)return null;let mejor=(E.relaciones[id]||{}).confianza||0,quien=null;
 for(const m of E.multi.miembros){if(m.jid===E.multi.jid)continue;const R=MJ.rem[m.jid];if(!R||!(R.nv>=15))return null;if(+R.rl[id]>mejor&&R.mapa===E.mapa){mejor=+R.rl[id];quien=m.jid}}
 return quien&&ents.find(z=>z.tipo==="jugador"&&z.jid===quien)||null}
function mjSincCompas(){const van={},hablo=charla&&charla.id;
 for(const m of E.multi.miembros)for(const c of (MJ.rem[m.jid]||{}).cp||[])if(!van[c[0]]&&mjLleva(c[0])===m.jid)van[c[0]]=c;
 for(const id in van){const[,x,y,dir]=van[id],jid=mjLleva(id);let e=ents.find(z=>z.tipo==="npc"&&z.id===id);
  if(MJ.rem[jid].mapa!==E.mapa){if(e&&hablo!==id)ents=ents.filter(z=>z!==e);continue}
  if(!e)ents.push(e=npcNuevo(id,x,y,dir));
  if(!e.ajeno){e.sol=0;e.ruta=[];e.mov=null;e.cam=[]}e.ajeno=jid;mjPaso(e,x,y,dir,0)}
 for(const e of ents)if(e.ajeno&&!van[e.id]){delete e.ajeno;e.mov=null;e.ruta=[];e.sol=acompana(e.id)?0:1} // dejó el grupo: vuelve a lo suyo, como para quien lo llevaba
 for(const id of MJ.iban||[])if(!van[id]&&!acompana(id)&&!RUTINAS[id]&&!ents.some(z=>z.tipo==="npc"&&z.id===id)){const n=mapa.npcs.find(n=>n.id===id);if(n)ents.push(npcNuevo(id,n.x,n.y,n.dir))}
 MJ.iban=Object.keys(van)}
function etiquetaJ(e,x,y){ctx.save();ctx.font="11px sans-serif";ctx.textAlign="center";const n=e.nombre+({descanso:" · descansa",dormir:" · duerme",forja:" · en la forja",alquimia:" · prepara remedios",mineria:" · pica piedra",cocina:" · cocina",pesca:" · pesca",duelo:" · en duelo"}[e.act]||""),w=ctx.measureText(n).width+8;ctx.fillStyle="rgba(10,12,8,.72)";ctx.fillRect(x+16-w/2,y-22,w,14);ctx.fillStyle="#f3e7c4";ctx.fillText(n,x+16,y-11);ctx.restore()}
// ---- reloj compartido: todos convergen al reloj más adelantado ----
// El Tirón que pasó durante una pelea: se cobra al acabar, porque la pelea lleva su propia cuenta de Maná y Energía.
function tironPelea(){if(!MJ.tiron)return;MJ.tiron=0;const pj=E.pj,r=recursos(pj);pj.mana=Math.max(0,pj.mana-Math.floor(r.mana/2));pj.energia=Math.max(0,pj.energia-Math.floor(r.energia/2))}
function mjRelojAlcanzar(){if(PAUSA_RED||MJ.des)return;let max=E.min;for(const m of E.multi.miembros){if(m.jid===E.multi.jid||!mjViva(m.jid))continue;const R=MJ.rem[m.jid];if(R.min>max)max=R.min}
 const d=max-E.min;if(d<.5)return;pasar(Math.min(d,Math.max(15,d/4)))}
// ---- criaturas compartidas: en cada mapa las mueve un solo jugador (el guía) y los demás las copian; los jefes no se mueven y su derrota viaja con el mundo compartido ----
// Si el guía abre un menú, pelea o se va, otro toma el relevo con las mismas criaturas.
const mjOtros=()=>mjActivo()?E.multi.miembros.filter(m=>m.jid!==E.multi.jid&&cbEnMapa(m.jid)):[];
const mjOrden=jid=>E.multi.miembros.findIndex(m=>m.jid===jid);
const mjGuia=()=>!mjActivo()||MJ.guia===E.multi.jid||!mjOtros().length;
const esCriatura=e=>e.tipo==="monstruo"&&!e.spawn.jefe;
{const em0=entrarMapa;entrarMapa=function(...a){em0(...a);MJ.guia=null;MJ.tGuia=Date.now();MJ.conLista=true;if(mjOtros().length)mjSinLista()}} // llega a un mapa con gente: espera sus criaturas
function mjMandaCriaturas(){mjEnviar("mo",{mapa:E.mapa,l:ents.filter(esCriatura).map(e=>[e.uid,e.si,e.x,e.y,e.cx,e.cy,e.izq?1:0,Math.max(0,Math.round((e.calma||0)*10)),e.pelea?1:0]),mu:((E.muertos||{})[E.mapa]||[]).slice(0,60)})}
function mjCriaturas(){const yo=E.multi.jid,ahora=Date.now(),otros=mjOtros().length;
 if(PAUSA_RED){if(!MJ.conLista)MJ.tGuia=ahora;return}
 if(!otros){if(MJ.conLista||ahora-MJ.tGuia>1500){MJ.guia=yo;MJ.tGuia=ahora}}
 else if(bloqueo||CB){if(MJ.guia===yo){MJ.guia=null;MJ.tGuia=ahora}return}
 else if(MJ.guia!==yo&&ahora-MJ.tGuia>1200+500*mjOrden(yo)){
  if(!MJ.conLista&&!MJ.pedida){MJ.pedida=true;MJ.tGuia=ahora;return mjEnviar("mp",{mapa:E.mapa})} // quien está en un menú o peleando no las mueve, pero sabe cuáles hay
  MJ.guia=yo}
 if(MJ.guia!==yo)return;
 if(!MJ.conLista){MJ.conLista=true;if(!ents.some(esCriatura))poblar("normales")} // nadie tenía criaturas que copiar
 if(otros)mjMandaCriaturas()}
function mjSinLista(){MJ.guia=null;MJ.tGuia=Date.now();MJ.conLista=MJ.pedida=false;ents=ents.filter(e=>!esCriatura(e))}
const muertoOk=(d,M)=>d&&Number.isInteger(d.si)&&M.spawns&&M.spawns[d.si]&&Number.isFinite(d.t)?{si:d.si,t:d.t}:null;
function criaturaMsg(m){const M=typeof m.mapa==="string"&&Object.hasOwn(MAPAS,m.mapa)?MAPAS[m.mapa]:null;if(!M)return;const aqui=mapa&&m.mapa===E.mapa;
 if(m.k==="mm"){const d=muertoOk({si:m.si,t:m.hasta},M);if(!d)return;const l=((E.muertos=E.muertos||{})[m.mapa]=E.muertos[m.mapa]||[]);if(l.length<200)l.push(d);if(aqui)ents=ents.filter(e=>!(esCriatura(e)&&e.uid===m.uid));return}
 if(!aqui)return;
 if(m.k==="mp"){if(MJ.conLista)mjMandaCriaturas();return}
 if(m.k==="ml"){const e=ents.find(z=>esCriatura(z)&&z.uid===m.uid);if(e){e.pelea=0;e.calma=6}return}
 if(!Array.isArray(m.l)||(MJ.guia===E.multi.jid&&!bloqueo&&!CB&&mjOrden(E.multi.jid)<mjOrden(m.de)))return; // dos guías a la vez: manda el primero de la lista
 MJ.guia=m.de;MJ.tGuia=Date.now();MJ.conLista=true;
 (E.muertos=E.muertos||{})[E.mapa]=(Array.isArray(m.mu)?m.mu:[]).slice(0,60).map(d=>muertoOk(d,mapa)).filter(Boolean);
 const mia=CB&&CB.ent||MJ.cbHost&&MJ.cbHost.e,vistos=new Set();
 m.l.slice(0,80).forEach(f=>{if(!Array.isArray(f)||typeof f[0]!=="string")return;const s=(mapa.spawns||[])[f[1]];if(!s||s.jefe)return;const uid=f[0].slice(0,12),x=mjNum(f[2],0,mapa.w-1),y=mjNum(f[3],0,mapa.h-1);vistos.add(uid);
  let e=ents.find(z=>esCriatura(z)&&z.uid===uid);if(e===mia&&e)return;
  if(!e)ents.push(e={tipo:"monstruo",esp:s.especie,spawn:s,si:f[1],uid,x,y,px:x*T,py:y*T,f:0,t:Math.random()});
  else if(e.x!==x||e.y!==y){e.mov=Math.abs(e.x-x)+Math.abs(e.y-y)<=2?{x0:e.x,y0:e.y,t:0}:null;e.x=x;e.y=y}
  e.cx=mjNum(f[4],0,mapa.w-1);e.cy=mjNum(f[5],0,mapa.h-1);e.izq=f[6]?1:0;e.calma=Math.max(0,Math.min(10,+f[7]/10||0));e.pelea=f[8]?e.pelea||Date.now():0});
 ents=ents.filter(e=>!esCriatura(e)||e===mia||vistos.has(e.uid))}
{const mm0=morirMonstruo;morirMonstruo=function(e){mm0(e);if(!e.spawn.jefe&&!e.spawn.suceso)mjEnviar("mm",{mapa:E.mapa,uid:e.uid,si:e.si,hasta:E.min+REAPARECE})}}
// ---- un solo mundo: jefes vencidos, historias vividas, marcas, cambios del pueblo y objetos ya usados valen para todos ----
// Todo solo crece, así que basta con unir lo de todos en cualquier orden. H.por guarda quién lo hizo ("*" = el grupo): su trato con los vecinos sigue siendo personal.
const PERSONAL=["remedio_dia","pista_rocas"],esPersonal=k=>PERSONAL.includes(k)||k.startsWith("hallo_"); // lo que cada uno encuentra explorando es suyo
const mjPor=k=>((E.hist||{}).por||{})[k];
const mjMio=k=>!E.multi||!mjPor(k)||mjPor(k)==="*"||mjPor(k)===E.multi.jid;
const mjHistOcupada=id=>{const m=mjActivo()&&E.multi.miembros.find(m=>m.jid!==E.multi.jid&&mjViva(m.jid)&&MJ.rem[m.jid].hi===id);return m?mjNombre(m.jid):""};
const mjCompaDe=id=>{const m=mjActivo()&&E.multi.miembros.find(m=>m.jid!==E.multi.jid&&mjViva(m.jid)&&MJ.rem[m.jid].co.includes(id));return m?mjNombre(m.jid):""};
// Combate en el que estoy, para la barra de abajo de los demás: h = lo empecé yo, n = aliados que ya van dentro (caben 3).
const mjPelea=()=>{const C=CB;return!C||C.fin?0:C.multi?{id:C.multi.id,esp:C.ent.esp,h:1,n:C.alis.length+C.pendHum.length}:C.remoto&&MJ.cbRem?{id:MJ.cbRem.id,esp:C.ent.esp}:0};
const mjMiJefe=()=>{const e=CB&&!CB.remoto?CB.ent:MJ.cbHost&&MJ.cbHost.e;return e&&e.spawn&&e.spawn.jefe?e.esp:""};
function mundoTxt(k){if(!MUNDO[k]||mjMio("m:"+k))return MUNDO[k]||"";return k==="gremio_secreto"?"":k==="remedios_anillo"?`Doña Remedios lleva al cuello el anillo que ${mjNombre(mjPor("m:"+k))} le trajo del Remanso.`:MUNDO[k]}
function mjMundo(){const yo=E.multi.jid,H=histH(),Z=zonaUsos(),P=H.por=H.por||{},ahora=Date.now();
 if(!CB&&!MJ.cbRem&&MJ.muPend){const l=Object.values(MJ.muPend);MJ.muPend=null;l.forEach(mundoMsg)} // en pleno combate espera: no adelanta el final
 const marca=(t,l)=>[...new Set(l)].sort().map(k=>[k,P[t+k]=P[t+k]||yo]);
 const d={v:marca("v:",E.vencidos||[]),r:Object.keys(E.regresos||{}).sort().map(k=>[k,E.regresos[k].n,E.regresos[k].t]),f:marca("f:",Object.keys(H.flags).filter(k=>!esPersonal(k))),m:marca("m:",Object.keys(H.mundo)),
  h:Object.keys(H.hechas).sort().map(k=>{const h=H.hechas[k];return[k,h.dia,h.eleccion,h.por=h.por||yo]}),
  z:Object.keys(Z.hecho).sort(),d:Object.keys(Z.dia).filter(k=>!k.startsWith("yo:")).sort().map(k=>[k,Z.dia[k]]),c:Object.keys(E.cajas||{}).sort().map(k=>{const c=E.cajas[k];return[k,c.c,c.dia,c.n||0]})},s=JSON.stringify(d);
 let n=0;for(let i=0;i<s.length;i++)n=(n*31+s.charCodeAt(i))|0;MJ.mh=n;
 // se manda al cambiar y otra vez si a alguien le sigue faltando algo
 const falta=E.multi.miembros.some(m=>{const R=MJ.rem[m.jid];if(m.jid===yo||!mjViva(m.jid)||R.mh===n){if(R)R.dif=0;return false}R.dif=R.dif||ahora;return ahora-R.dif>2500});
 if(s!==MJ.muUlt||falta&&ahora-MJ.muT>3000){MJ.muUlt=s;MJ.muT=ahora;mjEnviar("mu",d)}}
function mundoMsg(m){histViv();const H=histH(),Z=zonaUsos(),P=H.por=H.por||{},l=x=>(Array.isArray(x)?x:[]).slice(0,400).filter(Array.isArray),id=k=>typeof k==="string"&&/^[a-z0-9][\w:,]{0,60}$/i.test(k);
 const quien=p=>p==="*"||mjMiembro(p)?p:m.de,une=(t,k,p)=>{p=quien(p);if(!P[t+k]||p<P[t+k])P[t+k]=p},nuevos=[];let abierto=0;
 l(m.v).forEach(([k,p])=>{if(!id(k)||!Object.hasOwn(ESPECIES,k)||!ESPECIES[k].jefe)return;une("v:",k,p);if((E.vencidos=E.vencidos||[]).includes(k))return;
  jefeCae(E,k);ents=ents.filter(e=>!(e.tipo==="monstruo"&&e.spawn.jefe&&e.esp===k));evento(`${mjNombre(quien(p))} derrotó a ${ESPECIES[k].nombre}.`);nuevos.push(`${mjNombre(quien(p))} ha derrotado a ${ESPECIES[k].nombre}. Ha caído para todos.`);
  const act=(E.misiones||{}).activas||{};MISIONES.forEach(mi=>{if(mi.esp===k&&act[mi.id]!==undefined&&act[mi.id]<mi.n){act[mi.id]=mi.n;nuevos.push(`Misión cumplida: ${mi.titulo}. Vuelve con ${recN()} al gremio a cobrar.`)}})});
 // jefes que regresan: manda quien lleve más derrotas; a igualdad, la fecha de vuelta más temprana
 l(m.r).forEach(([k,n,t])=>{if(!id(k)||!Object.hasOwn(REGRESO,k)||!(E.vencidos||[]).includes(k))return;n=mjNum(n,0,9999);t=mjNum(t,0,1e9);const R=E.regresos=E.regresos||{},mia=R[k];
  if(!n||mia&&(mia.n>n||mia.n===n&&mia.t<=t))return;R[k]={n,t,av:mia&&mia.n===n?mia.av:0};
  if(E.min<t)ents=ents.filter(e=>!(e.tipo==="monstruo"&&e.spawn.jefe&&e.esp===k));if(mia&&n>mia.n)nuevos.push(`${ESPECIES[k].nombre}: otra vez derrotado, para todos.`)});
 l(m.f).forEach(([k,p])=>{if(!id(k)||esPersonal(k))return;une("f:",k,p);if(!H.flags[k]&&sucesoPor(k))registrar(`${mjNombre(quien(p))} decidió algo por los caminos: ${sucesoPor(k).tema}.`);if(!H.flags[k]&&k.startsWith("mz_"))abierto=1;H.flags[k]=H.flags[k]||1});
 l(m.m).forEach(([k,p])=>{if(!id(k)||!Object.hasOwn(MUNDO,k))return;une("m:",k,p);if(H.mundo[k])return;H.mundo[k]=1;const t=mundoTxt(k);if(t)nuevos.push("En el pueblo: "+t)});
 l(m.h).forEach(([k,dia,t,p])=>{const b=HISTORIAS.find(b=>b.id===k);if(!b)return;const h={dia:+dia||0,eleccion:typeof t==="string"?t.slice(0,200):"",por:quien(p)},mia=H.hechas[k];
  if(mia){if(JSON.stringify([h.por,h.dia,h.eleccion])<JSON.stringify([mia.por,mia.dia,mia.eleccion]))H.hechas[k]=h;return}
  H.hechas[k]=h;if(h.dia===histEstado().dia)dejarVerde("h:"+k,TARDA[k]);registrar(`${mjNombre(h.por)} habló con ${primerNombre(b.npc)}: «${h.eleccion}».`);if(charla&&charla.hist===b)histSalir(b,1)});
 (Array.isArray(m.z)?m.z:[]).slice(0,400).forEach(k=>{if(id(k))Z.hecho[k]=1});
 l(m.d).forEach(([k,v])=>{if(id(k)&&Number.isFinite(v)&&!(Z.dia[k]>=v))Z.dia[k]=v});
 l(m.c).forEach(([k,c,dia,n])=>{if(typeof k!=="string"||!Object.hasOwn(TIENDAS,k)||![c,dia,n].every(Number.isInteger)||c<0)return;const T=E.cajas=E.cajas||{},mia=T[k];
  if(mia&&(n-(mia.n||0)||dia-mia.dia||c-mia.c)<=0)return;T[k]=Object.assign(mia||{},{c,dia,n});verCaja(k)}); // gana la que cuenta más movimientos
 if(abierto)refrescarMapa(); // otro accionó una palanca de un lugar especial: el suelo cambia también aquí
 nuevos.forEach(registrar);if(nuevos.length){aviso(nuevos.join(" "),1);actualizarPanel()}guardar()}
// El final de la Veta lo decide todo el grupo: uno propone y los demás aceptan, estén donde estén.
const VETA_PLAN={sellar:"sellar la Veta de la Mina Honda",explotar:"dejar que Corvin explote la Veta de la Mina Honda",destruir:"destruir la Veta de la Mina Honda"};
function mjVotar(v){if(!mjActivo())return;MJ.voto={id:Math.random().toString(36).slice(2,9),v,mio:1,t:Date.now(),esperan:E.multi.miembros.filter(m=>m.jid!==E.multi.jid).map(m=>m.jid)};mjEnviar("vo_prop",{id:MJ.voto.id,v});
 abrirModal(`<h2>La Veta</h2><p>Propones ${VETA_PLAN[v]}. Esperando a que los demás respondan…</p><div class="botones"><button id="voX" class="sec">Cancelar</button></div>`);$("voX").onclick=()=>votoFin("")}
function votoFin(t){if(MJ.voto&&MJ.voto.mio)mjEnviar("vo_x",{id:MJ.voto.id});MJ.voto=null;cerrarModal();if(t)aviso(t,1)}
function votoMsg(m){const S=MJ.voto,yo=E.multi.jid;
 if(m.k==="vo_prop"){if(!Object.hasOwn(VETA_PLAN,m.v))return;if(S||!mjLibre())return mjEnviar("vo_no",{a:m.de,id:m.id,motivo:"está ocupado: inténtalo otra vez en un momento"});
  MJ.voto={id:m.id,v:m.v,con:m.de,t:Date.now()};abrirModal(`<h2>La Veta</h2><p>${esc(mjNombre(m.de))} propone ${VETA_PLAN[m.v]}. Lo que decidáis cambia el pueblo para todos y no se puede deshacer.</p><div class="botones"><button id="voSi">Estoy de acuerdo</button><button id="voNo" class="sec">No</button></div>`);
  $("voSi").onclick=()=>{mjEnviar("vo_si",{a:m.de,id:m.id});MJ.voto.t=Date.now();abrirModal("<h2>La Veta</h2><p>Esperando al resto del grupo…</p>")};$("voNo").onclick=()=>{mjEnviar("vo_no",{a:m.de,id:m.id,motivo:"no está de acuerdo"});votoFin("")};return}
 if(!S||S.id!==m.id)return;
 if(S.mio){if(m.a!==yo)return;if(m.k==="vo_no")return votoFin(`${mjNombre(m.de)} ${typeof m.motivo==="string"?m.motivo.slice(0,60):"no está de acuerdo"}.`);
  if(m.k==="vo_si"){S.esperan=S.esperan.filter(j=>j!==m.de);if(S.esperan.length)return;MJ.voto=null;mjEnviar("vo_ya",{id:S.id});cerrarVeta(S.v,E.multi.miembros.length)}return}
 if(m.de!==S.con)return;
 if(m.k==="vo_x")return votoFin("Al final no se decide nada sobre la Veta.");
 if(m.k==="vo_ya"){MJ.voto=null;cerrarVeta(S.v,E.multi.miembros.length,1)}}
// ---- posada: si están todos y quieren, duermen a la vez y pasan ocho horas; si no, duerme quien quiera y se queda en la cama hasta que pasen de verdad (reposoGrupo). Cada uno paga su cama ----
function mjDormir(){if(E.multi.miembros.some(m=>m.jid!==E.multi.jid&&!(mjViva(m.jid)&&MJ.rem[m.jid].mapa===E.mapa&&!MJ.rem[m.jid].des)))return dormirYa(480,1);
 if(E.pj.cobre<precioCama())return cobrar(precioCama());
 MJ.dormir={id:Math.random().toString(36).slice(2,9),mio:1,t:Date.now(),esperan:E.multi.miembros.filter(m=>m.jid!==E.multi.jid).map(m=>m.jid)};mjEnviar("so_prop",{id:MJ.dormir.id});
 charla=null;abrirModal(`<h2>Hora de dormir</h2><p>Esperando a que los demás se acuesten…</p><div class="botones"><button id="soSolo">Dormir solo</button><button id="soX" class="sec">Cancelar</button></div>`);const deja=()=>{mjEnviar("so_x",{id:MJ.dormir.id});dormirFin("")};$("soX").onclick=deja;$("soSolo").onclick=()=>{deja();dormirYa(480,1)}}
function dormirFin(t){MJ.dormir=null;cerrarModal();if(t)aviso(t,1)}
function dormirMsg(m){const S=MJ.dormir,yo=E.multi.jid;
 if(m.k==="so_prop"){if(S||!mjLibre()&&!(charla&&!CB&&!PAUSA_RED)||E.mapa!==ALDEA.posada.mapa||E.pj.cobre<precioCama())return mjEnviar("so_no",{a:m.de,id:m.id,motivo:E.mapa!==ALDEA.posada.mapa?"no está en la posada":E.pj.cobre<precioCama()?"no tiene dinero para la cama":"está ocupado"});
  MJ.dormir={id:m.id,con:m.de,t:Date.now()};charla=null;abrirModal(`<h2>¿Dormís ya?</h2><p>${esc(mjNombre(m.de))} propone dormir ocho horas. Dormiréis todos a la vez y tu cama cuesta ${dinero(precioCama())}.</p><div class="botones"><button id="soSi">Dormir</button><button id="soNo" class="sec">Todavía no</button></div>`);
  $("soSi").onclick=()=>{mjEnviar("so_si",{a:m.de,id:m.id});MJ.dormir.t=Date.now();abrirModal("<h2>Hora de dormir</h2><p>Esperando al resto del grupo…</p>")};$("soNo").onclick=()=>{mjEnviar("so_no",{a:m.de,id:m.id,motivo:"no quiere dormir todavía"});dormirFin("")};return}
 if(!S||S.id!==m.id)return;
 if(m.k==="so_no"&&m.a===yo&&S.mio){mjEnviar("so_x",{id:S.id});dormirFin("");abrirModal(`<h2>No dormís todos</h2><p>${esc(mjNombre(m.de))} ${typeof m.motivo==="string"?esc(m.motivo.slice(0,60)):"no puede dormir ahora"}. Puedes dormir tú solo: te quedarás en la cama hasta que pasen las ocho horas al ritmo de los demás, o hasta que te levantes.</p><div class="botones"><button id="soSolo">Dormir solo</button><button id="soX" class="sec">Ahora no</button></div>`,1);$("soX").onclick=cerrarModal;$("soSolo").onclick=()=>{cerrarModal();dormirYa(480,1)};return}
 if(m.k==="so_si"&&m.a===yo&&S.mio){S.esperan=S.esperan.filter(j=>j!==m.de);if(S.esperan.length)return;const hasta=E.min+480;mjEnviar("so_ya",{id:S.id,hasta});MJ.dormir=null;return dormirYa(480)}
 if(m.de!==S.con)return;
 if(m.k==="so_x")return dormirFin("Al final no se duerme todavía.");
 if(m.k==="so_ya"){MJ.dormir=null;dormirYa(Math.max(1,Math.min(600,(+m.hasta||0)-E.min||480)))}}
// ---- latido de presencia ----
function mjTick(){if(!mjActivo()){return}
 const ahora=Date.now(),d={mapa:E.mapa,x:jugador.x,y:jugador.y,dir:jugador.dir,min:E.min,g:mjGremioN(),b:bloqueo||CB?1:0,act:ahora<MJ.actT?MJ.act:"",cb:MJ.cbRem&&!MJ.cbRem.fin?MJ.cbRem.id+":"+(MJ.cbRem.sig||0):"",hi:charla&&charla.hist?charla.hist.id:sucesoAbierto,jf:mjMiJefe(),pe:mjPelea(),du:dueloEstado(),co:grupoIds(),...mjCompas(),des:MJ.des?Math.ceil(MJ.des.fin):0,c:teclas.correr||opc.correr?1:0};
 mjMundo();d.mh=MJ.mh;misionesUnir();d.ms=misionesEstado();
 if(ahora-MJ.tAsp>2000){MJ.tAsp=ahora;try{d.a=miAspecto()}catch(e){}d.en=encargosEstado()}
 mjEnviar("pos",d);mjSincEnts();mjCriaturas();mjRelojAlcanzar();mjBoton();
 if(mjLibre())grupoIds().forEach(id=>{const m=E.multi.miembros.slice(0,mjOrden(E.multi.jid)).find(m=>mjViva(m.jid)&&MJ.rem[m.jid].co.includes(id));if(m)irseDelGrupo(id,"va con "+mjNombre(m.jid))}); // lo llamaron dos a la vez
 const T=MJ.trato;if(T){if(T.fase==="esperando"&&ahora-T.t0>20000)tratoCancelar("No respondió.",1);else if(T.fase!=="esperando"&&T.fase!=="recibida"&&!mjViva(T.con,9000))tratoCancelar("Se perdió la conexión con "+mjNombre(T.con)+".",0);else if(T.conf.yo&&ahora-T.tConf>1500){T.tConf=ahora;mjEnviar("tr_conf",{a:T.con,v:T.suyo.v,id:T.id})}}
 if(MJ.voto&&ahora-MJ.voto.t>60000)votoFin("No respondieron todos: la Veta sigue como estaba.");
 if(MJ.dormir&&ahora-MJ.dormir.t>40000){if(MJ.dormir.mio)mjEnviar("so_x",{id:MJ.dormir.id});dormirFin("No respondieron todos: de momento no se duerme.")}}
setInterval(mjTick,400);
function mjBoton(){let b=$("mjBtn");if(!b){b=document.createElement("button");b.id="mjBtn";b.textContent="Grupo";b.title="Jugadores de la partida";b.onclick=()=>{if(!bloqueo&&!CB&&!PAUSA_RED)mjLista()};document.body.append(b)}b.hidden=!mjActivo()||!!bloqueo||!!CB}
function mjLista(){const yo=E.multi.jid,f=E.multi.miembros.filter(m=>m.jid!==yo);
 abrirModal(`<h2>Jugadores</h2><ul class="mj-l">${f.map(m=>{const R=MJ.rem[m.jid],v=mjViva(m.jid),aqui=v&&R.mapa===E.mapa;return`<li><b>${esc(m.nombre||"Jugador")}</b> ${m.clase?`<span class="nota">${esc(m.clase)}</span>`:""} — ${!v?"sin conexión":aqui?"en este mapa":"en otro mapa"} ${aqui?`<button data-j="${esc(m.jid)}">Intercambiar</button> <button data-du="${esc(m.jid)}">Duelo</button>`:""}</li>`}).join("")}</ul><div class="botones"><button id="mjLx" class="sec">Cerrar</button></div>`,true);
 $("mjLx").onclick=cerrarModal;$("modal").querySelectorAll("button[data-j]").forEach(b=>b.onclick=()=>{const j=b.dataset.j;cerrarModal();iniciarTrato(j)});$("modal").querySelectorAll("button[data-du]").forEach(b=>b.onclick=()=>{const j=b.dataset.du;cerrarModal();iniciarDuelo(j)})}
function menuJugador(jid){if(bloqueo||CB||MJ.trato)return;abrirModal(`<h2>${esc(mjNombre(jid))}</h2><p class="nota">${esc(mjClase(jid))}</p><div class="botones"><button id="mjTr">Intercambiar</button><button id="mjDu">Duelo de entrenamiento</button><button id="mjCx" class="sec">Cerrar</button></div>`,true);$("mjTr").onclick=()=>{cerrarModal();iniciarTrato(jid)};$("mjDu").onclick=()=>{cerrarModal();iniciarDuelo(jid)};$("mjCx").onclick=cerrarModal}
// ---- intercambio ----
const trNuevo=(con,fase)=>({con,fase,t0:Date.now(),mio:{cobre:0,sel:[],bloq:false,v:0},suyo:{cobre:0,items:[],bloq:false,v:0},conf:{yo:0,el:0}});
function iniciarTrato(jid){if(!mjLibre()||MJ.trato)return;const R=MJ.rem[jid];if(!mjViva(jid)||!R||R.mapa!==E.mapa){aviso("Tiene que estar conectado y en tu mismo mapa.");return}
 MJ.trato=trNuevo(jid,"esperando");MJ.trato.id=Math.random().toString(36).slice(2,9);mjEnviar("tr_prop",{a:jid,id:MJ.trato.id});abrirModal(`<h2>Intercambio</h2><p>Esperando a que ${esc(mjNombre(jid))} acepte…</p><div class="botones"><button id="trX" class="sec">Cancelar</button></div>`);$("trX").onclick=()=>tratoCancelar("",1)}
function tratoCerrar(msg){MJ.trato=null;cerrarModal();if(msg)aviso(msg,1)}
function tratoCancelar(msg,avisar){const T=MJ.trato;if(!T)return;if(avisar)mjEnviar("tr_cancela",{a:T.con});tratoCerrar(msg)}
function trLimpia(o){if(!o||typeof o!=="object"||typeof o.nombre!=="string")return null;let c;try{const s=JSON.stringify(o);if(s.length>4000)return null;c=JSON.parse(s)}catch(e){return null}
 delete c.__proto__;c.nombre=c.nombre.slice(0,60);if(c.n!==undefined)c.n=mjNum(c.n,1,99);if(typeof c.id!=="string"&&c.id!==undefined)delete c.id;return c}
function tratoMsg(m){let T=MJ.trato;const k=m.k;
 if(k==="tr_prop"){if(T||!mjLibre()||!mjViva(m.de)){mjEnviar("tr_no",{a:m.de,motivo:"está ocupado"});return}
  MJ.trato=trNuevo(m.de,"recibida");MJ.trato.id=typeof m.id==="string"?m.id.slice(0,12):"";abrirModal(`<h2>Intercambio</h2><p>${esc(mjNombre(m.de))} quiere intercambiar objetos y dinero contigo.</p><div class="botones"><button id="trSi">Aceptar</button><button id="trNo" class="sec">Rechazar</button></div>`);
  $("trSi").onclick=()=>{MJ.trato.fase="activo";mjEnviar("tr_si",{a:m.de});trPintar()};$("trNo").onclick=()=>tratoCancelar("",0)||mjEnviar("tr_no",{a:m.de,motivo:"no quiere intercambiar"});return}
 if(k==="tr_conf"&&MJ.hechos[m.id]!==undefined){if(!m.fin)mjEnviar("tr_conf",{a:m.de,v:MJ.hechos[m.id],id:m.id,fin:1});return} // ya lo cerré: le repito mi confirmación por si se perdió
 if(!T||T.con!==m.de)return;
 if(k==="tr_no"){tratoCerrar(`${mjNombre(m.de)} ${typeof m.motivo==="string"?m.motivo.slice(0,60):"no puede intercambiar"}.`);return}
 if(k==="tr_cancela"){tratoCerrar(`${mjNombre(m.de)} canceló el intercambio.`);return}
 if(k==="tr_si"&&T.fase==="esperando"){T.fase="activo";trPintar();return}
 if(T.fase!=="activo")return;
 if(k==="tr_of"){const it=(Array.isArray(m.items)?m.items:[]).slice(0,12).map(trLimpia).filter(Boolean);T.suyo={cobre:mjNum(m.cobre,0,1e7),items:it,bloq:!!m.bloq,v:mjNum(m.v,0,1e6)};T.conf={yo:0,el:0};trPintar();return}
 if(k==="tr_conf"){if(T.mio.bloq&&T.suyo.bloq&&m.v===T.mio.v){T.conf.el=1;trPintar();trEjecutar()}return}}
function trEnviarOferta(){const T=MJ.trato;T.mio.v++;mjEnviar("tr_of",{a:T.con,v:T.mio.v,cobre:T.mio.cobre,bloq:T.mio.bloq,items:T.mio.sel.map(s=>{try{return JSON.parse(JSON.stringify({...s.ref,n:s.n}))}catch(e){return{nombre:"?",n:1}}})})}
function trValidaMio(){const T=MJ.trato,pj=E.pj;if(T.mio.cobre>pj.cobre)return"No tienes tanto dinero.";
 for(const s of T.mio.sel){if(!pj.inventario.includes(s.ref)||s.n<1||s.n>(s.ref.n||1))return"Uno de los objetos ya no está en tu bolsa."}return null}
function trCabe(){const T=MJ.trato,inv=E.pj.inventario.map(i=>({id:i.id,n:i.n||1,ref:i}));
 T.mio.sel.forEach(s=>{const x=inv.find(z=>z.ref===s.ref);if(x)x.n-=s.n});
 const vivos=inv.filter(x=>x.n>0),pilas={};vivos.forEach(x=>{if(x.id&&x.ref.kg===undefined)pilas[x.id]=1});let slots=vivos.length;
 for(const it of T.suyo.items){const id=it.kg===undefined&&it.id;if(id&&pilas[id])continue;slots++;if(id)pilas[id]=1}return slots<=BOLSA_MAX}
function trEjecutar(){const T=MJ.trato;if(!T||!(T.conf.yo&&T.conf.el&&T.mio.bloq&&T.suyo.bloq))return;const pj=E.pj;
 const e=trValidaMio()||(trCabe()?null:"No te cabe todo en la bolsa.");if(e){tratoCancelar(e,1);return}
 T.mio.sel.forEach(s=>{const n0=s.ref.n||1;if(s.n>=n0)pj.inventario.splice(pj.inventario.indexOf(s.ref),1);else s.ref.n=n0-s.n});
 pj.cobre=pj.cobre-T.mio.cobre+T.suyo.cobre;T.suyo.items.forEach(it=>aBolsa(pj,it));
 const nom=mjNombre(T.con);try{evento(`${pj.nombre} intercambió objetos con ${nom}.`)}catch(x){}guardar();MJ.hechos[T.id]=T.suyo.v;MJ.trato=null;cerrarModal();actualizarPanel();aviso(`Intercambio completado con ${nom}.`,1)}
function trPintar(){const T=MJ.trato;if(!T||T.fase!=="activo")return;const pj=E.pj,nom=mjNombre(T.con),bl=T.mio.bloq;
 const filas=pj.inventario.filter(i=>!i.de).map((i,x)=>{const s=T.mio.sel.find(z=>z.ref===i),n=i.n||1;return`<li><label><input type="checkbox" data-x="${pj.inventario.indexOf(i)}" ${s?"checked":""} ${bl?"disabled":""}> ${esc(i.nombre)}${n>1?` ×${n}`:""}</label>${s&&n>1?` <input type="number" class="tr-q" data-q="${pj.inventario.indexOf(i)}" min="1" max="${n}" value="${s.n}" ${bl?"disabled":""}>`:""}</li>`}).join("");
 const o=Math.floor(T.mio.cobre/100),p=Math.floor(T.mio.cobre%100/10),c=T.mio.cobre%10;
 const suyo=T.suyo.items.map(i=>`<li>${esc(i.nombre)}${(i.n||1)>1?` ×${i.n}`:""}</li>`).join("")||"<li class='nota'>Nada</li>";
 abrirModal(`<h2>Intercambio con ${esc(nom)}</h2><div class="tr-cols"><div><h3>Tu oferta${bl?" (bloqueada)":""}</h3>
  <div class="tr-oro"><label>Oro <input type="number" id="trO" min="0" value="${o}" ${bl?"disabled":""}></label><label>Plata <input type="number" id="trP" min="0" max="9" value="${p}" ${bl?"disabled":""}></label><label>Cobre <input type="number" id="trC" min="0" max="9" value="${c}" ${bl?"disabled":""}></label></div>
  <p class="nota">Tienes ${dinero(pj.cobre)}</p><ul class="tr-l">${filas||"<li class='nota'>Bolsa vacía</li>"}</ul></div>
  <div><h3>Su oferta${T.suyo.bloq?" (bloqueada)":""}</h3><p>${dinero(T.suyo.cobre)}</p><ul class="tr-l">${suyo}</ul><p class="nota">${T.suyo.bloq?(T.conf.el?"Ha confirmado.":"Ha bloqueado su oferta."):"Está preparando su oferta…"}</p></div></div>
  <div class="botones"><button id="trB" ${T.conf.yo?"disabled":""}>${bl?"Desbloquear":"Bloquear mi oferta"}</button><button id="trOk" ${T.mio.bloq&&T.suyo.bloq&&!T.conf.yo?"":"disabled"}>${T.conf.yo?"Esperando…":"Confirmar"}</button><button id="trX" class="sec" ${T.conf.yo?"disabled":""}>Cancelar</button></div><p class="alerta" id="trE" hidden></p>`);
 const err=t=>{const q=$("trE");q.hidden=false;q.textContent=t};
 const cobreIn=()=>{T.mio.cobre=Math.min(pj.cobre,mjNum($("trO").value,0,1e6)*100+mjNum($("trP").value,0,9)*10+mjNum($("trC").value,0,9))};
 ["trO","trP","trC"].forEach(i=>{const q=$(i);if(q)q.onchange=()=>{cobreIn();T.conf={yo:0,el:0};trEnviarOferta();trPintar()}});
 $("modal").querySelectorAll("input[data-x]").forEach(q=>q.onchange=()=>{const it=pj.inventario[+q.dataset.x];if(q.checked)T.mio.sel.push({ref:it,n:1});else T.mio.sel=T.mio.sel.filter(s=>s.ref!==it);T.conf={yo:0,el:0};trEnviarOferta();trPintar()});
 $("modal").querySelectorAll("input[data-q]").forEach(q=>q.onchange=()=>{const it=pj.inventario[+q.dataset.q],s=T.mio.sel.find(z=>z.ref===it);if(s)s.n=mjNum(q.value,1,it.n||1)||1;T.conf={yo:0,el:0};trEnviarOferta();trPintar()});
 $("trB").onclick=()=>{if(!T.mio.bloq){const e=trValidaMio();if(e)return err(e);T.mio.bloq=true}else T.mio.bloq=false;T.conf={yo:0,el:0};trEnviarOferta();trPintar()};
 $("trOk").onclick=()=>{const e=trValidaMio()||(trCabe()?null:"No te cabe todo en la bolsa.");if(e)return err(e);T.conf.yo=1;T.tConf=Date.now();mjEnviar("tr_conf",{a:T.con,v:T.suyo.v,id:T.id});trPintar();trEjecutar()};
 $("trX").onclick=()=>tratoCancelar("Intercambio cancelado.",1)}
//>>MULTI-FASE2
//<<MULTI-FASE3 (combate con varios jugadores: el que provoca el encuentro es el anfitrión del combate)
const cbEnMapa=jid=>{const R=MJ.rem[jid];return mjViva(jid)&&!!R&&R.mapa===E.mapa};
MJ.ic0=iniciarCombate;MJ.turno0=turno;
const cbAbrir=(C,id)=>{C.multi={id,mapa:E.mapa,ofertas:{},sig:0};C.accsH={};C.pendHum=[]}; // empieza solo, pero otros pueden unirse
iniciarCombate=function(e){
 if(!mjActivo()||bloqueo||CB||MJ.cbHost||MJ.cbRem)return MJ.ic0(e);
 const jefe=e.spawn.jefe,ya=jefe&&E.multi.miembros.find(m=>m.jid!==E.multi.jid&&mjViva(m.jid)&&MJ.rem[m.jid].jf===e.esp);
 if(ya){e.calma=4;mjEnviar("cb_pide",{a:ya.jid});return aviso(`${mjNombre(ya.jid)} ya está luchando contra ${ESPECIES[e.esp].nombre}. Únete desde la barra de abajo si queda sitio.`,1)}
 const otros=mjOtros(),libres=otros.filter(m=>!MJ.rem[m.jid].b),id=jidNuevo();if(otros.length)mjEnviar("cb_ini",{id,mapa:E.mapa,esp:e.esp,uid:e.uid});
 if(!libres.length){MJ.ic0(e);if(CB)cbAbrir(CB,id);return} // quien esté en un menú, o llegue luego, decide si entra al siguiente turno (cbTick)
 const H=MJ.cbHost={id,e,esperan:libres.map(m=>m.jid),pjs:{},no:{},ini:0};
 H.t=setTimeout(cbComenzar,2500);bloqueo={};teclas={};ruta=[];aviso("¡Combate! Avisando a tus compañeros…")};
function cbComenzar(){const H=MJ.cbHost;if(!H||H.ini)return;H.ini=1;clearTimeout(H.t);bloqueo=null;
 MJ.ic0(H.e);const C=CB;if(!C){MJ.cbHost=null;return}
 C.multi={id:H.id,mapa:E.mapa,ofertas:H.no,sig:0};C.accsH={};C.pendHum=[];
 Object.keys(H.pjs).forEach(j=>cbAgregar(C,j,H.pjs[j],1));
 cbEnviarRonda(C,[])}
// Entran los que dijeron que sí mientras se eligen las acciones: es el comienzo del turno siguiente.
function cbEntran(C){if(C.fin||!C.pendHum.length||C.ocupado)return;const n=C.alis.length;C.pendHum.splice(0).forEach(p=>cbMeter(C,p));if(C.alis.length===n)return;
 C.alFoto=fotosAli(C);pintarYo();cbEnviarRonda(C,[])}
function cbMeter(C,p){if(!C.alis.some(a=>a.jid===p.jid)&&!cbAgregar(C,p.jid,p,0))mjEnviar("cb_x",{a:p.jid,id:C.multi.id,motivo:"No queda sitio en ese combate."})}
function cbAgregar(C,jid,d,inicial){if(C.alis.length>=3||!d||typeof d.pj!=="object"||!d.pj)return false;let Hm;
 try{const pj=JSON.parse(JSON.stringify(d.pj));if(!CLASES[pj.clase]||!pj.atr||!pj.equipo||!Number.isFinite(+pj.nivel))return false;Hm=crearHumano(pj,jid,C.flojera);Hm.nombre=mjNombre(jid)||Hm.nombre;Hm.ap=d.ap}catch(e){return false}
 let img;try{img=spritePJ(d.ap,"der",0)}catch(e){img=spritePJ(aspectoPJ(E.pj),"der",0)}
 const i=C.actAli.length,p=POS_ALI[i]||POS_ALI[0];C.alis.push(Hm);C.enem.forEach(m=>escalarGrupo(m,C.alis));C.actAli.push({c:Hm,img,x:p[0],y:p[1],s:1.3,dx:inicial?-320:0,dy:0,a:1,fl:0,vacio:0,ali:1});C.alFoto=fotosAli(C);return true}
function cbEstado(C){const f=c=>({t:c.ct||0,n:c.nombre,v:Math.max(0,Math.round(c.vida)),vm:c.vidaMax,m:Math.round(c.mana||0),mm:c.manaMax||0,e:Math.round(c.ene||0),em:c.eneMax||0,f:c.fuera||c.vida<=0?1:0,ch:chVivo(c)});
 return{en:C.enem.map(m=>({...f(m),esp:m.esp,N:m.N})),al:C.alis.map(a=>({...f(a),jid:a.jid||"",npc:a.id||""})),ho:f(C.pj)}}
// Cada ronda viaja con lo que pasó (los mismos eventos que anima la escena del anfitrión), con los combatientes por índice: "h" anfitrión, "e0" enemigo, "a0" aliado.
function cbEventos(C,ev){const ref=c=>!c?"":c===C.pj?"h":C.enem.includes(c)?"e"+C.enem.indexOf(c):C.alis.includes(c)?"a"+C.alis.indexOf(c):"";
 return ev.slice(0,160).map(x=>{const o={};for(const k in x)if(["string","number","boolean"].includes(typeof x[k]))o[k]=x[k];return{...o,a:ref(x.a),obj:ref(x.obj),por:ref(x.por),snap:x.snap,al:x.al}})}
function cbEnviarRonda(C,ev){const q=C.turnoDe;C.multi.ult={id:C.multi.id,esp:C.ent.esp,sig:++C.multi.sig,ev:cbEventos(C,ev),st:cbEstado(C),pide:q&&q!==C.pj&&q.hum?[q.jid]:[]};C.multi.tUlt=Date.now();mjEnviar("cb_ronda",C.multi.ult)}
{const r1=ronda,a1=arrancarCombate,grupo=C=>C.bando=[C.pj,...(C.alis||[])],envia=(C,ev)=>{if(C.multi){if(!C.fin){(C.pendHum||[]).splice(0).forEach(p=>cbMeter(C,p))}cbEnviarRonda(C,ev)}return ev};
 ronda=function(C,acc,rnd){grupo(C);return envia(C,r1(C,acc,rnd))};arrancarCombate=function(C,rnd){grupo(C);return envia(C,a1(C,rnd))}}
turno=function(acc){const C=CB;if(C&&C.duelo)return dueloElegir(C,acc);if(C&&C.remoto)return remElegir(C,acc);if(!C||!C.multi||!acc)return MJ.turno0(acc);if(C.ocupado||C.turnoDe!==C.pj)return;cbEntran(C);return MJ.turno0(acc)};
// Es el turno de alguien que se unió: se resuelve cuando llega lo que ha elegido (o, si tarda, se cubre).
function cbHostIntentar(C,forzar){const q=C.turnoDe;if(!q||q===C.pj||C.ocupado||C.fin||!C.accsH[q.jid]&&!forzar)return;MJ.turno0({tipo:"defender"})}
{const tc1=terminarCombate,tc0=C=>{tc1(C);if(C.fin!=="victoria"&&C.ent.uid&&mjActivo())mjEnviar("ml",{mapa:C.mapa0,uid:C.ent.uid})};terminarCombate=function(C){C.mapa0=E.mapa;if(!C.multi)return tc0(C);
 const hum=C.alis.filter(a=>a.hum),n=1+hum.length,P=C.pj,rep={};hum.forEach(h=>rep[h.jid]={cobre:0,items:[]});
 const caidos=C.enem.filter(m=>m.vida<=0&&!m.fuera);let xp=0;const b0=botin;
 if(C.fin==="victoria"){caidos.forEach(m=>{xp+=Math.round(3*Math.max(m.N,ESPECIES[m.esp].nivel+(C.lobunas?1:0))*RANGO[ESPECIES[m.esp].rango][2])});xp=xpGrupo(xp,n,C.alis.length-hum.length);
  // Cada jugador saca su propio botín, como si peleara solo. Lo único (códices y trofeos de jefe) sale una vez y le toca a uno al azar.
  const unico=it=>!!it.prueba||/^codice_/.test(it.id||"");
  botin=function(m,rnd){const b=b0(m,rnd),mine=b.items.filter(it=>!unico(it));
   hum.forEach(h=>{const x=botinPedido(b0(m,rnd),m,loQueFalta(h.inv,(MJ.rem[h.jid]||{}).en),rnd);rep[h.jid].cobre+=x.cobre;rep[h.jid].items.push(...x.items.filter(it=>!unico(it)))});
   b.items.filter(unico).forEach(it=>{const d=Math.random()*n|0;(d?rep[hum[d-1].jid].items:mine).push(it)});
   return{...b,items:mine}};
  if(P.vida<=0)P.vida=Math.max(1,Math.ceil(P.vidaMax*.1))}
 try{tc0(C)}finally{botin=b0}
 hum.forEach(h=>{const usados={};const q=[...h.inv];h.inv0.forEach(i=>{const x=q.findIndex(z=>claveObj(z)===claveObj(i)),k=i.n-(x<0?0:q.splice(x,1)[0].n);if(k>0)usados[claveObj(i)]=(usados[claveObj(i)]||0)+k});
  const fin={a:h.jid,todos:n===E.multi.miembros.length,id:C.multi.id,res:C.fin,vida:h.vida>0?Math.round(h.vida):C.fin==="victoria"?Math.max(1,Math.ceil(h.vidaMax*.1)):0,mana:Math.round(h.mana),ene:Math.round(h.ene),sauce:h.sauceQ,usados,xp,cobre:rep[h.jid].cobre,items:rep[h.jid].items,caidos:caidos.map(m=>m.esp),lobunas:!!C.lobunas};MJ.fines[h.jid]=fin;mjEnviar("cb_fin",fin)});
 if(caidos.length)mjEnviar("mk",{esp:caidos.map(m=>m.esp),en:[E.multi.jid,...hum.map(h=>h.jid)]});
 mjEnviar("cb_x",{id:C.multi.id,motivo:"Ese combate ya ha terminado."});MJ.cbHost=null}}
// ---- barra de abajo: aliados en combate y entrar al próximo turno (nunca te saca de un menú) ----
const cbTrans=()=>!!bloqueo&&($("capa").hidden?!bloqueo.panel:!!bloqueo.fijo)||!!document.querySelector(".activ:not(.fuera)"); // cargando, descansando, caído…: aún no se puede entrar
function cbPeleas(){const l={};for(const {jid} of E.multi.miembros){const R=MJ.rem[jid];if(jid===E.multi.jid||!mjViva(jid)||!R.pe||R.pe.t&&Date.now()-R.pe.t>8000)continue;
  const p=l[R.pe.id]=l[R.pe.id]||{id:R.pe.id,esp:R.pe.esp,mapa:R.mapa,quien:[]};p.quien.push(mjNombre(jid));if(R.pe.h){p.host=jid;p.n=R.pe.n}}return Object.values(l)}
const cbCabe=p=>!!p.host&&p.mapa===E.mapa&&p.n<3;
function cbUnirse(p){if(CB||MJ.cbRem||MJ.cbHost)return;if(MJ.des)MJ.des.parar();if(PESCA)PESCA.cerrar(1);if(FRAGUA)FRAGUA.cerrar(1);if(cbTrans())return aviso("Espera a terminar lo que estás haciendo.");
 if(MJ.trato)tratoCancelar("",1);if(MJ.voto){if(!MJ.voto.mio)mjEnviar("vo_no",{a:MJ.voto.con,id:MJ.voto.id,motivo:"ha entrado en un combate"});votoFin("")}
 if(MJ.dormir){const S=MJ.dormir;mjEnviar(S.mio?"so_x":"so_no",{a:S.con,id:S.id,motivo:"ha entrado en un combate"});dormirFin("")}
 if(MJ.duelo)dueloAnular("","ha entrado en un combate");
 if(pestana)cerrarPanel();cerrarModal();bloqueo={};teclas={};ruta=[];MJ.cbRem={id:p.id,host:p.host,esp:p.esp,t:Date.now(),panel:0};cbEnviarPJ(p.host,p.id);cbBarra()}
function cbBarra(){const R=MJ.cbRem,l=!mjActivo()||CB||MJ.cbHost||TITULO||PAUSA_RED?[]:R?R.panel?[]:[R]:cbPeleas(),contra=p=>ESPECIES[p.esp]?` contra ${esc(ESPECIES[p.esp].nombre)}`:"";
 let d=$("cbBar");if(!l.length){if(d){d.remove();document.body.style.removeProperty("--cbBar")}return}
 const html=(R?`<div><span>Entras al combate${contra(R)} en el próximo turno…</span><button id="cbDejar" class="sec">Dejar de esperar</button></div>`
  :l.map(p=>`<div><span><b>${p.quien.map(esc).join(", ")}</b> ${p.quien.length>1?"luchan":"lucha"}${contra(p)}</span>${cbCabe(p)?`<button data-u="${esc(p.id)}">${PESCA?"Dejar la pesca y entrar":FRAGUA?"Dejar la forja y entrar":MJ.des?"Levantarte y entrar":"Entrar al próximo turno"}</button>`:`<small>${p.mapa!==E.mapa?`en ${esc((MAPAS[p.mapa]||{}).nombre||"otro mapa")}`:p.host?"no queda sitio":""}</small>`}</div>`).join("")
  +`<label class="op-auto"><input type="checkbox" id="cbAuto"${opc.autoUnir?" checked":""}> Unirse automáticamente a combates de aliados</label>`);
 if(!d){d=document.createElement("div");d.id="cbBar";d.setAttribute("role","status");document.body.append(d)}
 if(d.html===html)return;d.html=html;d.innerHTML=html;document.body.style.setProperty("--cbBar",d.offsetHeight+20+"px");
 if(R)$("cbDejar").onclick=()=>{mjEnviar("cb_no",{a:R.host,id:R.id,no:1});cbRemCerrar("")};
 else{d.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>{const p=cbPeleas().find(x=>x.id===b.dataset.u);if(p&&cbCabe(p))cbUnirse(p)});
  $("cbAuto").onchange=e=>{opc.autoUnir=e.target.checked?1:0;aplicarOpc()}}}
// ---- mensajes ----
function cbMsg(m){if(!E||!E.multi)return;const yo=E.multi.jid,k=m.k;
 if(k==="cb_pj"&&m.a===yo){const H=MJ.cbHost;
  if(H&&!H.ini&&H.id===m.id){H.pjs[m.de]={pj:m.pj,ap:m.ap};H.esperan=H.esperan.filter(j=>j!==m.de);if(!H.esperan.length)cbComenzar();return}
  const C=CB;if(!C||!C.multi||C.multi.id!==m.id||C.fin)return mjEnviar("cb_x",{a:m.de,id:m.id,motivo:"Ese combate ya ha terminado."});
  if(C.alis.some(a=>a.jid===m.de))return;C.pendHum=C.pendHum.filter(p=>p.jid!==m.de);C.pendHum.push({jid:m.de,pj:m.pj,ap:m.ap});mjEnviar("cb_ok",{a:m.de,id:m.id});cbEntran(C);return}
 if(k==="cb_no"&&m.a===yo){const H=MJ.cbHost;if(H&&H.id===m.id&&!H.ini){if(m.no){H.no[m.de]="no";delete H.pjs[m.de]}H.esperan=H.esperan.filter(j=>j!==m.de);if(!H.esperan.length)cbComenzar()}else if(m.no&&CB&&CB.multi&&CB.multi.id===m.id){CB.multi.ofertas[m.de]="no";CB.pendHum=CB.pendHum.filter(p=>p.jid!==m.de)}return}
 if(k==="cb_acc"&&m.a===yo){const C=CB;if(C&&C.multi&&C.multi.id===m.id&&m.sig===C.multi.sig&&C.turnoDe&&C.turnoDe.jid===m.de){C.accsH[m.de]=m.acc;cbHostIntentar(C)}return}
 if(k==="cb_pide"){if(m.a===yo&&CB&&CB.multi)delete CB.multi.ofertas[m.de];return}
 if(k==="cb_x"){if(m.a&&m.a!==yo)return;if(MJ.rem[m.de]&&(MJ.rem[m.de].pe||{}).id===m.id&&!m.a)MJ.rem[m.de].pe=null;if(MJ.cbRem&&MJ.cbRem.id===m.id&&!MJ.cbRem.panel)cbRemCerrar(typeof m.motivo==="string"?m.motivo.slice(0,80):"");return}
 if(k==="cb_ok"&&m.a===yo){const R=MJ.cbRem;if(R&&R.id===m.id&&!R.panel){R.ok=1;R.t=Date.now()}return}
 if(k==="cb_ini"){let choca=0;const H=MJ.cbHost;if(H&&!H.ini&&m.mapa===E.mapa&&(H.e.spawn.jefe?H.e.esp===m.esp:H.e.uid===m.uid)&&mjOrden(m.de)<mjOrden(yo)){clearTimeout(H.t);MJ.cbHost=null;bloqueo=null;mjEnviar("cb_x",{id:H.id});choca=1} // los dos a la vez contra el mismo: un solo combate
  if(m.mapa===E.mapa){const e=ents.find(z=>z.tipo==="monstruo"&&!z.spawn.jefe&&z.uid===m.uid);if(e)e.pelea=Date.now()}
  if(m.mapa!==E.mapa||MJ.cbRem||CB||TITULO||PAUSA_RED||bloqueo||(!opc.autoUnir||(ESPECIES[m.esp]||{}).jefe)&&!choca){mjEnviar("cb_no",{a:m.de,id:m.id});if(m.mapa===E.mapa&&(ESPECIES[m.esp]||{}).jefe)aviso(`${mjNombre(m.de)} se enfrenta a ${ESPECIES[m.esp].nombre}. Si quieres entrar, únete desde la barra de abajo.`,1);return} // en un menú, o con la opción apagada, no te arrastra: sale en la barra de abajo
  bloqueo={};teclas={};ruta=[];MJ.cbRem={id:m.id,host:m.de,esp:m.esp,t:Date.now(),panel:0};cbEnviarPJ(m.de,m.id);return}
 if(k==="cb_oferta"&&m.a===yo){const O=MJ.rem[m.de];if(O&&(!O.pe||O.pe.t)&&typeof m.id==="string")O.pe={id:m.id,esp:m.esp,h:1,n:0,t:Date.now()};return} // solo hace falta si el otro lleva la 0.3.0, que no manda «pe»
 if(m.a&&m.a!==yo)return;
 if(k==="cb_ronda"&&!MJ.cbRem&&!CB&&!TITULO&&Array.isArray(m.pide)&&m.pide.includes(yo)&&!cbTrans()){if(pestana)cerrarPanel();MJ.cbRem={id:m.id,host:m.de,t:Date.now(),panel:0}} // vuelve a un combate del que se había caído
 const R=MJ.cbRem;if(!R||R.id!==m.id||R.host!==m.de)return;
 if(k==="cb_ronda"){if(!R.C&&!(m.st&&Array.isArray(m.st.al)&&m.st.al.some(a=>a&&a.jid===yo))){R.t=Date.now();return} // ronda en la que aún no estoy: sigo esperando
  const entra=m.sig===R.sig&&Array.isArray(m.st&&m.st.al)&&m.st.al.length>(R.nAl||0); // misma ronda con alguien más: acaba de entrar otro
  if(m.sig===R.sig&&!entra||R.fin||!ESPECIES[m.esp])return;R.nAl=((m.st||{}).al||[]).length;R.t=Date.now();R.panel=1;if(!$("capa").hidden){cerrarModal()}
  const t=x=>typeof x==="string"?x.slice(0,200):"",nn=v=>mjNum(v,0,99999),ch=l=>Array.isArray(l)?l.slice(0,10).map(t):[];
  const fc=c=>(c=c||{},{t:nn(c.t),n:t(c.n),v:nn(c.v),vm:nn(c.vm)||1,m:nn(c.m),mm:nn(c.mm),e:nn(c.e),em:nn(c.em),f:c.f?1:0,ch:ch(c.ch),jid:t(c.jid),npc:NPCS[c.npc]?c.npc:"",esp:ESPECIES[c.esp]?c.esp:m.esp,N:nn(c.N)});
  const ft=f=>(f=f||{},{t:nn(f.t),v:nn(f.v),m:nn(f.m),e:nn(f.e),f:f.f?1:0,ch:ch(f.ch)}),l=(x,n)=>(Array.isArray(x)?x:[]).slice(0,n),st=m.st||{};
  const ev=l(m.ev,160).map(x=>{const o={};for(const c in x)if(["number","boolean"].includes(typeof x[c]))o[c]=x[c];else if(typeof x[c]==="string")o[c]=t(x[c]);const s=x.snap||{};return{...o,snap:{p:ft(s.p),e:l(s.e,8).map(ft)},al:l(x.al,3).map(ft)}});
  const q={esp:m.esp,ev,pide:l(m.pide,4).map(t),st:{en:l(st.en,8).map(fc),al:l(st.al,3).map(fc),ho:fc(st.ho)}};R.sig=nn(m.sig);remCola(R,()=>entra&&R.C?remEstado(R,q.st):remRonda(R,q));return}
 if(k==="cb_fin"&&m.a===yo&&!R.fin){R.fin=1;remCola(R,()=>remFinal(R,m))}}
function cbEnviarPJ(host,id){try{mjEnviar("cb_pj",{a:host,id,pj:{...JSON.parse(JSON.stringify(E.pj)),sauceQ:sauceHoy()},ap:aspectoPJ(E.pj)})}catch(e){}}
// Cuántas veces le queda hoy a «Suerte del Sauce» (3 al día); con n, las que quedan tras un combate ajeno.
function sauceHoy(n){if(E.pj.talento!=="Suerte del Sauce")return 0;const dia=fecha(E.min).diaAbs;if(!E.sauce||E.sauce.dia!==dia)E.sauce={dia,n:0};if(n!==undefined)E.sauce.n=Math.max(E.sauce.n,3-n);return Math.max(0,3-E.sauce.n)}
function cbRemCerrar(msg){const R=MJ.cbRem;if(R)MJ.noAuto=R.id; // de ese combate ya salió: la opción automática no vuelve a meterlo
 if(R&&R.C){if(CB===R.C)CB=null;cerrarEscena(R.C)}else if(R&&!$("capa").hidden)cerrarModal();MJ.cbRem=null;bloqueo=null;teclas={};tironPelea();if(msg)aviso(msg,1)}
function remFin(m){const R=MJ.cbRem,pj=E.pj,num=mjNum,r=recursos(pj);
 pj.vida=num(m.vida,0,r.vida);pj.mana=num(m.mana,0,r.mana);pj.energia=num(m.ene,0,r.energia);if(m.sauce!==undefined)sauceHoy(num(m.sauce,0,3));
 const us=m.usados&&typeof m.usados==="object"?m.usados:{};for(const c in us){let k=num(us[c],0,99);for(const it of pj.inventario.filter(i=>i.id&&claveObj(i)===c)){const q=Math.min(k,it.n||1);k-=q;it.n=(it.n||1)-q;if(it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1)}}
 cbRemCerrar("");const res=m.res;
 if(res==="derrota"){try{evento(`${pj.nombre} cayó en combate en ${mapa.nombre} y despertó en la posada.`)}catch(e){}const P=posadaDescanso(),perdido=morir(pj);registrar(`Caes en combate en ${mapa.nombre}${perdido?` y pierdes ${dinero(perdido)}`:""}. Despiertas en la posada.`);E.bajoTecho=true;(m.todos?pasar:recuperar)(8*60);
  abrirModal(`<h2>Caes en combate</h2><p>Todo se vuelve negro… Despiertas en ${P.nombre}.</p><p>Pierdes ${perdido?dinero(perdido):"nada de dinero"}${pj.xpPerdida?` y ${pj.xpPerdida} XP`:""}. Te queda un cuarto de tu Vida.</p><div class="botones"><button id="ok">Levantarse</button></div>`);
  bloqueo.fijo=1;$("ok").onclick=()=>{cerrarModal();entrarMapa(P.mapa,...P.despierta,"arriba");actualizarPanel()};guardar();actualizarHUD();return}
 if(esNoche())contar("noche");if(res!=="victoria"){contar("combates");contar("huidas");registrar("El grupo huye del combate.");guardar();actualizarPanel();aviso("Escapáis del combate.",1);return}
 const cobre=Math.round(num(m.cobre,0,1e7)*(1+(rzPJ(pj).oro||0))),xp=num(m.xp,0,1e6),items=(Array.isArray(m.items)?m.items:[]).slice(0,40).map(trLimpia).filter(Boolean);
 pj.cobre+=cobre;const sin=items.filter(it=>!tomar(it)),sube=ganarXP(pj,xp);
 (Array.isArray(m.caidos)?m.caidos:[]).slice(0,12).forEach(esp=>{if(!ESPECIES[esp])return;bestDe(esp).derrotados++;if(ESPECIES[esp].jefe){const vez=jefeVeces(E,esp),nom=REGRESO[esp]?nombreJefe(esp,vez):ESPECIES[esp].nombre;if(jefeCae(E,esp)){ents=ents.filter(e=>!(e.tipo==="monstruo"&&e.esp===esp));evento(`${pj.nombre} derrotó a ${nom}.`);const x=despedidaJefe(esp,vez);if(x)registrar(x)}}const act=(E.misiones||{}).activas||{};MISIONES.forEach(mi=>{if(mi.esp===esp&&act[mi.id]!==undefined&&act[mi.id]<mi.n&&!(E.misiones.inst||{})[mi.id])act[mi.id]++});encargosVivos().forEach(x=>{if(x.tipo==="cazar"&&x.esp===esp&&x.prog<x.n)x.prog++})});
 try{contar("combates");if((Array.isArray(m.caidos)?m.caidos:[]).some(e=>["jefe","elite"].includes((ESPECIES[e]||{}).rango)))contar("jefes")}catch(e){}if(sube)evento(`${pj.nombre} subió al nivel ${pj.nivel}.`);pasar(0);
 registrar(`Vences en grupo: +${xp} XP${cobre?", "+dinero(cobre):""}${items.length?". Botín: "+items.map(i=>i.nombre+((i.n||1)>1?" ×"+i.n:"")).join(", "):""}.`);if(sube)registrar(`¡Subes al nivel ${pj.nivel}!`);{const n=practicarArma(pj,(Array.isArray(m.caidos)?m.caidos:[]).filter(e=>ESPECIES[e]).map(e=>ESPECIES[e].nivel));if(n)registrar(n)}
 abrirModal(`<h2>¡Victoria!</h2><p>Ganas <b>${xp} XP</b>${cobre?` y <b>${dinero(cobre)}</b>`:""}.</p>${items.length?botinHTML(items):'<p class="nota">No os dejó nada útil.</p>'}${sin.length?`<p class="alerta">La bolsa está llena: al seguir eliges qué dejas.</p>`:""}${sube?`<p>¡Subes al nivel ${pj.nivel}!</p>`:""}<div class="botones"><button id="ok">Seguir</button></div>`);
 activarBotin();$("ok").onclick=()=>{cerrarModal();actualizarPanel();revisarSubclase()};guardar();actualizarHUD();actualizarPanel()}
// ---- escena de quien se une: la misma del anfitrión, contada desde tu personaje ----
// Todo pasa en orden: cada ronda espera a que termine de verse la anterior.
function remCola(R,fn){R.cola=(R.cola||Promise.resolve()).then(()=>MJ.cbRem===R?fn():0).catch(e=>console.error(e))}
const remAliado=(R,a)=>{const A={nombre:a.n,id:a.npc,ap:a.jid?(MJ.rem[a.jid]||{}).a:null,estados:{},mods:[]};remPoner(A,a);return A};
const remPoner=(c,f)=>Object.assign(c,{ct:f.t,vida:f.f?0:f.v,vidaMax:f.vm,mana:f.m,manaMax:f.mm,ene:f.e,eneMax:f.em});
const remEnem=e=>{const m=crearMonstruo(e.esp,e.N?e.N-ESPECIES[e.esp].nivel:0); // con su nivel real, para que el daño estimado sea el bueno
 m.ct=e.t;m.vida=e.f?0:e.v;m.vidaMax=e.vm;if(typeof e.n==="string")m.nombre=e.n.slice(0,60);return m};
// Pone la escena como la tiene el anfitrión y añade a quien acabe de entrar, sin tocar el turno.
function remEstado(R,st){const C=R.C,k=st.al.findIndex(a=>a.jid===E.multi.jid);if(k<0||!C.vivo)return;const otros=st.al.filter((_,i)=>i!==k);
 for(let i=C.alis.length;i<otros.length+1;i++){const A=remAliado(R,otros[i-1]),p=POS_ALI[i]||POS_ALI[0];let img;try{img=spritePJ(A.ap||NPCS[A.id].a,"der",0)}catch(e){img=spritePJ(aspectoPJ(E.pj),"der",0)}C.alis.push(A);C.actAli.push({c:A,img,x:p[0],y:p[1],s:1.3,dx:0,dy:0,a:1,fl:0,vacio:0,ali:1})}
 remPoner(C.pj,st.al[k]);[st.ho,...otros].forEach((a,i)=>remPoner(C.alis[i],a));st.en.forEach((e,i)=>{C.enem[i].ct=e.t;C.enem[i].vida=e.f?0:e.v;C.enem[i].vidaMax=e.vm});
 C.alFoto=[st.ho,...otros];C.foto={p:st.al[k],e:st.en};pintarYo();pintarCartas();R.k=k;}
async function remRonda(R,m){const yo=E.multi.jid,k=m.st.al.findIndex(a=>a.jid===yo),st=m.st;
 if(k<0)return;
 const otros=st.al.filter((_,i)=>i!==k),nuevo=!R.C;
 if(nuevo){cerrarModal();MJ.ic0({esp:m.esp,spawn:{}},{enem:st.en.map(remEnem),alis:[{...remAliado(R,st.ho),ap:(MJ.rem[R.host]||{}).a},...otros.map(a=>remAliado(R,a))]});R.C=CB;if(!R.C)return cbRemCerrar("No se pudo entrar al combate.");
  const C=R.C;remPoner(C.pj,st.al[k]);C.alFoto=[st.ho,...otros];C.foto={p:st.al[k],e:st.en};pintarYo();await C.entrada}
 const C=R.C;C.ocupado=1;C.menu="principal";pintarMenu();
 if(!nuevo){for(let i=C.enem.length;i<st.en.length;i++)C.enem.push(remEnem(st.en[i]));
  $("cbLog").innerHTML="";info("");C.nTurno=(C.nTurno||0)+1;
  // el anfitrión y yo cambiamos de sitio: en mi escena el protagonista soy yo
  const quien=r=>!r?null:r==="h"?C.alis[0]:r[0]==="e"?C.enem[+r.slice(1)]:+r.slice(1)===k?C.pj:C.alis[+r.slice(1)+(+r.slice(1)<k?1:0)];
  for(const x of m.ev){if(MJ.cbRem!==R||!C.vivo)return;if(!x.al[k])continue;
   await reproducir(C,{...x,a:quien(x.a),obj:quien(x.obj),por:quien(x.por),snap:{p:x.al[k],e:x.snap.e},al:[x.snap.p,...x.al.filter((_,i)=>i!==k)]})}}
 if(MJ.cbRem!==R||!C.vivo)return;
 remEstado(R,st);
 const pide=m.pide[0],i=otros.findIndex(a=>a.jid===pide);C.turnoDe=pide===yo?C.pj:C.alis[i+1]||C.alis[0];
 C.ocupado=0;pintarMenu();if(nuevo)cbDecir("Haz clic en un enemigo para apuntarle.")}
function remElegir(C,acc){const R=MJ.cbRem;if(!R||R.C!==C||C.ocupado||!acc||C.turnoDe!==C.pj)return;const a={tipo:acc.tipo,id:acc.id,obj:C.sel};
 if(acc.aliado!==undefined)a.dest=acc.aliado===0?{k:"h"}:{k:"a",i:acc.aliado-1+(acc.aliado-1>=R.k?1:0)};
 if(acc.tipo==="hab")contar("hab",acc.id);contar("acc",acc.tipo);
 if(acc.tipo==="objeto"){const it=C.invR.find(i=>i.id===acc.id&&i.kg===acc.kg);if(it&&--it.n<=0)C.invR.splice(C.invR.indexOf(it),1)}
 mjEnviar("cb_acc",{a:R.host,id:R.id,sig:R.sig,acc:a});C.menu="principal";C.turnoDe={nombre:C.pj.nombre};C.ocupado=1;pintarMenu()}
async function remFinal(R,m){const C=R.C;if(C&&C.vivo){C.fin=["victoria","derrota"].includes(m.res)?m.res:"huida";pintarMenu();const b=document.createElement("div");b.className="esc-fin "+C.fin;b.textContent={victoria:"¡Victoria!",derrota:"Caes…",huida:"Escapáis"}[C.fin];C.dom.querySelector(".esc-caja").append(b);await espera(1200)}
 if(MJ.cbRem===R)remFin(m)}
// ---- latido del combate (anfitrión: tiempo de espera, caído, ofertas; remoto: conexión) ----
function cbTick(){if(!E||!E.multi)return;const C=CB,ahora=Date.now();
 if(C&&C.multi){const q=C.turnoDe;if(q&&q!==C.pj&&(ahora-C.tReq>45000||!mjViva(q.jid,10000)))cbHostIntentar(C,true); // 45 s sin elegir, o se cortó: se cubre
  if(C.multi.ult&&ahora-C.multi.tUlt>4000)C.alis.forEach(a=>{if(a.hum&&mjViva(a.jid)&&MJ.rem[a.jid].cb!==C.multi.id+":"+C.multi.ult.sig){C.multi.tUlt=ahora;mjEnviar("cb_ronda",{...C.multi.ult,a:a.jid})}}) // se le perdió la última ronda
  cbEntran(C);
  if(!C.fin)for(const m of E.multi.miembros){const j=m.jid,O=C.multi.ofertas;if(j===E.multi.jid||C.alis.some(a=>a.jid===j)||C.pendHum.some(p=>p.jid===j))continue;
   if(!cbEnMapa(j)){delete O[j];continue}if(C.alis.length+C.pendHum.length>=3||O[j]==="no"||ahora-(O[j]||0)<3000)continue;O[j]=ahora;mjEnviar("cb_oferta",{a:j,id:C.multi.id,mapa:C.multi.mapa,esp:C.ent.esp})}} // se repite hasta que conteste: puede estar cargando o en otra cosa
 if(opc.autoUnir&&mjActivo()&&!CB&&!MJ.cbRem&&!MJ.cbHost&&!bloqueo&&!TITULO&&!PAUSA_RED&&!cbTrans()){const p=cbPeleas().find(p=>cbCabe(p)&&p.id!==MJ.noAuto&&!(ESPECIES[p.esp]||{}).jefe);if(p)cbUnirse(p)}
 cbBarra();
 for(const j in MJ.fines){const f=MJ.fines[j],r=MJ.rem[j];if(r&&mjViva(j)&&String(r.cb).startsWith(f.id+":")&&ahora-(f.t||0)>3000){if(f.t)mjEnviar("cb_fin",f);f.t=ahora}} // se le perdió el final
 const R=MJ.cbRem;if(R){if(!R.panel&&(ahora-R.t>(R.ok?90000:8000)||!mjViva(R.host,10000)))cbRemCerrar("No se pudo entrar al combate.");
  else if(R.panel&&(ahora-R.t>600000||!mjViva(R.host,10000)))cbRemCerrar("Se perdió la conexión con el combate.")}}
setInterval(cbTick,500);
//>>MULTI-FASE3
//<<DUELO (combate de entrenamiento entre dos jugadores del mismo mapa)
// Pelean dos copias de los personajes, sanas y descansadas: E.pj no se toca, así que al acabar, o si se corta, no hay nada que devolver. Sin experiencia, botín, reloj ni contadores.
// Quien reta resuelve cada ronda (h) y el retado (r) la recibe; los dos la ven con el mismo código (dueloVer), cada uno desde su lado.
const DUELO={dano:.6,objs:3,rondas:60,turno:45000,espera:30000,corte:20000};
globalThis.DUELO=DUELO;
function dueloHumano(d,jid){try{const pj=JSON.parse(JSON.stringify(d.pj));if(!CLASES[pj.clase]||!pj.atr||!pj.equipo||!Number.isFinite(+pj.nivel))return null;
 const H=crearHumano(pj,jid,false);H.nombre=mjNombre(jid);H.ap=d.ap;H.vida=H.vidaMax;H.mana=H.manaMax;H.ene=H.eneMax;H.duelo=1;H.dm=DUELO.dano;return[H.vida,H.mana,H.ene,...Object.values(H.a)].every(Number.isFinite)?H:null}catch(e){return null}}
// null = sigue; g: "h", "r" o "" (empate)
function dueloFinal(C){const P=C.pj,B=C.enem[0],a=P.vida/P.vidaMax,b=B.vida/B.vidaMax;if(P.vida<=0)return{g:"r"};if(B.vida<=0)return{g:"h"};return(C.ronda||0)>=DUELO.rondas?{g:a>b?"h":b>a?"r":"",mot:"tiempo"}:null}
const dueloEstado=()=>{const D=MJ.duelo;return D&&["lista","pelea"].includes(D.fase)?D.id+":"+D.sig:""};
const dueloAp=()=>({pj:JSON.parse(JSON.stringify(E.pj)),ap:aspectoPJ(E.pj)});
const DUELO_REGLAS=`<p class="nota">Los dos empezáis con la Vida, el Maná y la Energía al máximo, y los golpes hacen el ${DUELO.dano*100} % del daño normal para que dure más. Al terminar todo vuelve a estar como antes: no se pierde ni se gana nada, y los objetos usados (hasta ${DUELO.objs}) vuelven a la bolsa. Si nadie cae en ${DUELO.rondas} turnos (contando los de los dos), gana quien conserve más Vida.</p>`;
const dueloNivel=jid=>{const n=(MJ.rem[jid]||{}).nv;return`${esc((CLASES[mjClase(jid)]||{}).nombre||mjClase(jid)).toLowerCase()}${n?` de nivel ${n}`:""}`};
function iniciarDuelo(jid){if(!mjLibre()||MJ.duelo||MJ.trato)return;const R=MJ.rem[jid];if(!mjViva(jid)||!R||R.mapa!==E.mapa)return aviso("Tiene que estar conectado y en tu mismo mapa.");
 MJ.duelo={id:jidNuevo(),con:jid,host:1,fase:"esperando",t:Date.now(),sig:0,objs:0};mjEnviar("du_prop",{a:jid,id:MJ.duelo.id});
 abrirModal(`<h2>Duelo de entrenamiento</h2><p>Esperando a que ${esc(mjNombre(jid))} (${dueloNivel(jid)}) acepte…</p>${DUELO_REGLAS}<div class="botones"><button id="duX" class="sec">Cancelar</button></div>`);$("duX").onclick=()=>dueloAnular("","ha retirado el reto")}
// Termina sin ganador, en cualquier momento. motivo = lo que leerá el otro, detrás de tu nombre.
function dueloAnular(msg,motivo){const D=MJ.duelo;if(!D)return;MJ.duelo=null;if(motivo)mjEnviar("du_x",{a:D.con,id:D.id,motivo});
 if(D.C){if(CB===D.C)CB=null;cerrarEscena(D.C)}else cerrarModal();teclas={};if(msg)aviso(msg,1)}
function dueloMsg(m){const k=m.k,D=MJ.duelo;if(typeof m.id!=="string"||!/^[a-z0-9]{6,24}$/.test(m.id))return;
 if(k==="du_prop"){if(D&&D.con===m.de&&D.fase==="esperando"){if(mjOrden(E.multi.jid)<mjOrden(m.de))return;MJ.duelo=null;cerrarModal();MJ.duelo={id:m.id,con:m.de,fase:"recibida",t:Date.now(),sig:0,objs:0};return dueloAceptar()} // os retáis a la vez: es el mismo duelo
  if(D||!mjLibre()||!mjViva(m.de)||MJ.rem[m.de].mapa!==E.mapa)return mjEnviar("du_x",{a:m.de,id:m.id,motivo:"está ocupado"});
  MJ.duelo={id:m.id,con:m.de,fase:"recibida",t:Date.now(),sig:0,objs:0};
  abrirModal(`<h2>Duelo de entrenamiento</h2><p>${esc(mjNombre(m.de))} (${dueloNivel(m.de)}) te reta a un duelo amistoso.</p>${DUELO_REGLAS}<div class="botones"><button id="duSi">Aceptar</button><button id="duNo" class="sec">Rechazar</button></div>`);
  $("duSi").onclick=dueloAceptar;$("duNo").onclick=()=>dueloAnular("","no quiere pelear ahora");return}
 if(!D||D.id!==m.id||D.con!==m.de){if(k==="du_si"||k==="du_acc"&&!(MJ.duUlt&&MJ.duUlt.m.id===m.id))mjEnviar("du_x",{a:m.de,id:m.id,motivo:"ya no está en el duelo"});return}
 if(k==="du_x")return D.fin?0:dueloAnular(`${mjNombre(m.de)} ${typeof m.motivo==="string"?m.motivo.slice(0,60):"ha dejado el duelo"}.`);
 if(k==="du_si"&&D.host&&D.fase==="esperando"){const yo=dueloHumano(dueloAp(),E.multi.jid),el=dueloHumano(m,m.de);if(!yo||!el)return dueloAnular("No se pudo empezar el duelo.","no puede empezar el duelo");
  dueloEscena(D,yo,el);D.aus={h:0,r:0};mjEnviar("du_ini",{a:D.con,id:D.id,...dueloAp()});return dueloManda(D,arrancarCombate(D.C))}
 if(k==="du_ini"&&!D.host&&D.fase==="lista"){const yo=dueloHumano(dueloAp(),E.multi.jid),el=dueloHumano(m,m.de);if(!yo||!el)return dueloAnular("No se pudo empezar el duelo.","no puede empezar el duelo");return dueloEscena(D,yo,el)}
 if(k==="du_acc"&&D.host&&D.C&&!D.fin){const a=m.acc;if(!a||typeof a!=="object")return;if(a.tipo==="rendirse")return dueloManda(D,[],{g:"h",mot:"rinde"});if(m.sig===D.sig&&D.C.turnoDe===D.C.enem[0]){D.aus.r=0;dueloResolver(D,a)}return}
 if(k==="du_ronda"&&!D.host&&D.C&&!D.fin&&Number.isInteger(m.sig)&&m.sig>D.sig){
  const t=x=>typeof x==="string"?x.slice(0,200):"",nn=v=>mjNum(v,0,99999),ft=f=>(f=f||{},{t:nn(f.t),v:nn(f.v),m:nn(f.m),e:nn(f.e),f:f.f?1:0,ch:(Array.isArray(f.ch)?f.ch:[]).slice(0,10).map(t)}),ff=f=>[0,1].map(i=>ft(Array.isArray(f)?f[i]:0)),l=["h","r"];
  const ev=(Array.isArray(m.ev)?m.ev:[]).slice(0,160).filter(x=>x&&typeof x==="object").map(x=>{const o={};for(const c in x)if(["number","boolean"].includes(typeof x[c]))o[c]=x[c];else if(typeof x[c]==="string")o[c]=t(x[c]);return{...o,f:ff(x.f)}});
  return dueloVer(D,{sig:m.sig,ev,st:ff(m.st),de:m.de2==="r"?"r":"h",fin:m.fin&&typeof m.fin==="object"?{g:l.includes(m.fin.g)?m.fin.g:"",mot:t(m.fin.mot)}:null})}}
function dueloAceptar(){const D=MJ.duelo;if(!D)return;D.fase="lista";D.t=Date.now();mjEnviar("du_si",{a:D.con,id:D.id,...dueloAp()});
 abrirModal("<h2>Duelo de entrenamiento</h2><p>Preparando el duelo…</p>")}
function dueloEscena(D,yo,el){cerrarModal();$("aviso").hidden=true;ruta=[];[[yo,el],[el,yo]].forEach(([c,o])=>{if(c.talento==="Cortadones"&&MAGICOS.has(o.ataca))c.dm*=1.2});MJ.ic0({spawn:{}},{duelo:D,pj:yo,enem:[el]});D.C=CB;D.fase="pelea";D.tReq=Date.now();D.cola=D.C.entrada}
// Solo quien reta: cierra la ronda, la manda y la enseña.
function dueloManda(D,ev,fin){const C=D.C,ref=c=>c===C.pj?"h":c===C.enem[0]?"r":"";
 const m={id:D.id,sig:D.sig+1,de2:C.turnoDe===C.enem[0]?"r":"h",ev:ev.map(x=>{const o={};for(const k in x)if(["string","number","boolean"].includes(typeof x[k]))o[k]=x[k];return{...o,a:ref(x.a),obj:ref(x.obj),por:ref(x.por),q:ref(x.q),f:x.f}}),st:[fotoC(C.pj),fotoC(C.enem[0])],fin:fin||null};
 MJ.duUlt={a:D.con,m,t:Date.now()};mjEnviar("du_ronda",{a:D.con,...m});dueloVer(D,{...m,de:m.de2})}
function dueloResolver(D,acc){const C=D.C;if(D.fin)return;dueloManda(D,ronda(C,acc),dueloFinal(C))}
// Se acabó el tiempo de quien tenía el turno: se cubre; a la segunda vez seguida, el duelo se anula.
function dueloTarde(D){const k=D.C.turnoDe===D.C.enem[0]?"r":"h";if(++D.aus[k]>1)return dueloAnular(`El duelo queda anulado: ${k==="h"?"llevas":mjNombre(D.con)+" lleva"} dos turnos sin elegir.`,k==="h"?"lleva dos turnos sin elegir. El duelo queda anulado":"ha anulado el duelo: llevabas dos turnos sin elegir");
 dueloResolver(D,{tipo:"defender"})}
function dueloElegir(C,acc){const D=C.duelo;if(!acc||C.ocupado||D.fin||MJ.duelo!==D||C.turnoDe!==C.pj)return;const a={tipo:acc.tipo==="huir"?"rendirse":acc.tipo,id:acc.id};
 if(D.host&&a.tipo==="rendirse")return dueloManda(D,[],{g:"r",mot:"rinde"});
 if(a.tipo==="objeto"){D.objs++;const it=C.invR.find(i=>i.id===a.id&&i.kg===a.kg);if(it&&--it.n<=0)C.invR.splice(C.invR.indexOf(it),1)}
 C.menu="principal";C.ocupado=1;pintarMenu();info("");
 if(D.host){D.aus.h=0;return dueloResolver(D,a)}
 D.acc={a:D.con,id:D.id,sig:D.sig,acc:a};D.tAcc=Date.now();mjEnviar("du_acc",D.acc)}
// El motor habla de tú a quien actúa: para el rival se pasa a tercera persona.
const DUELO_TXT=[[/^Te pones/,"se pone"],[/^Te transformas/,"se transforma"],[/^Bebes/,"bebe"],[/^Usas/,"usa"]];
function dueloTxt(t,q,propio){if(!t||propio||t.includes(q))return t;for(const[re,b]of DUELO_TXT)if(re.test(t))return q+" "+t.replace(re,b);return`${q}: ${t}`}
// Cada ronda espera a que termine de verse la anterior.
function dueloVer(D,m){D.sig=m.sig;D.acc=null;if(m.fin)D.fin=m.fin;D.cola=D.cola.then(async()=>{const C=D.C,vale=()=>MJ.duelo===D&&C.vivo;if(!vale())return;
 const y=D.host?0:1,yo="hr"[y],quien=r=>r===yo?C.pj:r?C.enem[0]:null,foto=f=>({p:f[y],e:[f[1-y]]});
 C.ocupado=1;C.menu="principal";pintarMenu();C.nTurno=(C.nTurno||0)+1;info("");
 for(const x of m.ev){if(!vale())return;await reproducir(C,{...x,txt:dueloTxt(x.txt,(quien(x.q)||{}).nombre,x.q===yo),a:quien(x.a),obj:quien(x.obj),por:quien(x.por),snap:foto(x.f)})}
 if(!vale())return;
 if(!D.host)[C.pj,C.enem[0]].forEach((c,i)=>{const f=m.st[i?1-y:y];c.ct=f.t;c.vida=f.f?0:f.v;c.mana=f.m;c.ene=f.e});
 C.foto=foto(m.st);pintarYo();pintarCartas();
 if(m.fin)return dueloCerrar(D,m.fin,yo);
 D.tReq=Date.now();if(!D.host)C.turnoDe=m.de===yo?C.pj:C.enem[0];C.ocupado=0;pintarMenu()}).catch(e=>{console.error(e);if(MJ.duelo===D)dueloAnular("El duelo se ha interrumpido.","ha tenido un problema con el duelo")})}
async function dueloCerrar(D,f,yo){const C=D.C,n=mjNombre(D.con),r=!f.g?"huida":f.g===yo?"victoria":"derrota";C.fin=r;pintarMenu();
 const b=document.createElement("div");b.className="esc-fin "+r;b.textContent={victoria:"¡Ganas!",derrota:"Pierdes",huida:"Empate"}[r];C.dom.querySelector(".esc-caja").append(b);await espera(1200);if(MJ.duelo!==D)return;
 dueloAnular();const t=(r==="huida"?`Empatas el duelo con ${n}`:r==="victoria"?`Ganas el duelo contra ${n}`:`Pierdes el duelo contra ${n}`)+(f.mot==="rinde"?r==="victoria"?", que se rinde":" al rendirte":f.mot==="tiempo"?` tras ${DUELO.rondas} turnos${r==="huida"?"":", por la Vida que os quedaba"}`:"")+".";
 registrar(t);abrirModal(`<h2>${{victoria:"Ganas el duelo",derrota:"Pierdes el duelo",huida:"Empate"}[r]}</h2><p>${esc(t)}</p><p class="nota">Era un entrenamiento: tu Vida, tu Maná, tu Energía y tus objetos están como antes.</p><div class="botones"><button id="ok">Seguir</button></div>`,1);$("ok").onclick=cerrarModal}
// Mensajes perdidos, turnos sin elegir y cortes.
function dueloTick(){if(!mjActivo())return;const ahora=Date.now(),U=MJ.duUlt,D=MJ.duelo;
 if(U&&ahora-U.t>3000&&mjViva(U.a)){const[id,s]=String(MJ.rem[U.a].du||"").split(":");if(id===U.m.id&&+s<U.m.sig){U.t=ahora;mjEnviar("du_ronda",{a:U.a,...U.m})}}
 if(!D)return;const R=MJ.rem[D.con],n=mjNombre(D.con);
 if(D.fase==="esperando"||D.fase==="recibida"){if(ahora-D.t>DUELO.espera)dueloAnular(D.host?`${n} no respondió.`:"","no respondió");else if(!mjViva(D.con,9000))dueloAnular(`Se perdió la conexión con ${n}.`);return}
 if(D.fin)return;
 if(PAUSA_RED)D.tReq=ahora;
 if(!mjViva(D.con,DUELO.corte))return dueloAnular(`Se cortó la conexión con ${n}. El duelo queda anulado y todo sigue como antes.`,"perdió la conexión. El duelo queda anulado");
 if(!mjViva(D.con)||String(R.du||"").startsWith(D.id+":"))D.fuera=0;else if(!D.fuera)D.fuera=ahora;else if(ahora-D.fuera>8000)return dueloAnular(`${n} ya no está en el duelo: queda anulado y todo sigue como antes.`,"ya no está en el duelo"); // cerró el juego y volvió a entrar
 if(!D.host&&D.C&&!D.fin&&ahora-D.tReq>3*DUELO.turno)return dueloAnular(`${n} no responde: el duelo queda anulado.`,"ha anulado el duelo por falta de respuesta"); // p. ej. tiene el juego minimizado
 if(D.acc&&ahora-D.tAcc>4000){D.tAcc=ahora;mjEnviar("du_acc",D.acc)}
 if(D.host&&D.C&&!D.C.ocupado&&ahora-D.tReq>DUELO.turno){D.tReq=ahora;dueloTarde(D)}}
setInterval(dueloTick,500);
//>>DUELO
function cargar(){let g=null;try{g=JSON.parse(localStorage.getItem(CLAVE))}catch(e){}
 if(!g)return false;E=prepararPartida(g);$("crear").hidden=true;$("juego").hidden=false;ajustarTamano();{const m=prepararMapa(E.mapa);if(m.solido[E.y]&&m.solido[E.y][E.x]&&!(window.animalEn&&animalEn(m,E.x,E.y,solidosDe)))[E.x,E.y]=m.inicio} /* donde guardaste puede haber ahora una casa */ entrarMapa(E.mapa,E.x,E.y);actualizarPanel();if(E.viaje)llegar();if(E.pj.avisoPunos){delete E.pj.avisoPunos;aviso("Los monjes pelean con las manos desnudas: el arma o el escudo que llevabas está en tu bolsa.",1)}
 const aus=Date.now()-(E.t||Date.now());if(aus>3*3600e3)setTimeout(()=>cronica(Math.floor(aus/864e5)),1500);return true}
requestAnimationFrame(bucle);
// Partida de prueba en un lugar especial: el personaje ya viene hecho de Admin. Al salir se recarga y vuelve la partida guardada.
function entrarPrueba(){const P=PRUEBA,m=MAPAS[P.mapa],b=document.createElement("button");E=prepararPartida({pj:P.pj,aldea:P.aldea,min:1440*3+600-HORA_INICIO%1440,mapa:P.mapa,gremio:1});
 $("crear").hidden=true;$("juego").hidden=false;ajustarTamano();entrarMapa(P.mapa,...m.inicio,"arriba");actualizarPanel();
 b.id="pruebaSalir";b.textContent="Partida de prueba · Salir";b.title="No se guarda nada. Vuelve al título.";b.style.cssText="position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:20;min-height:44px;padding:0 14px;box-shadow:none";b.onclick=()=>location.reload();document.body.append(b)}
if(PRUEBA)entrarPrueba();else if(!cargar())window.iniciarCreador();
nubeRevisar();
// ---------- pantalla de título: nueva partida, continuar, cargar, instrucciones y controles ----------
// Va por encima de todo y pausa el juego (TITULO). Si ya hay una partida cargada detrás, "Continuar" solo la descubre.
function mostrarTitulo(){
 let saltar=false;try{saltar=sessionStorage.getItem("vado_sin_titulo")==="1";sessionStorage.removeItem("vado_sin_titulo")}catch(e){}
 if(saltar||PRUEBA)return;
 TITULO=true;document.body.classList.add("titulo");
 const st=document.createElement("style");st.textContent=`#titulo{position:fixed;inset:0;z-index:25;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 30%,#4a3019,#100a06 70%);color:#f4ecd0;text-align:center;padding:16px;overflow:auto}
.tt-caja{width:min(420px,100%)}.tt-aldea{display:grid;gap:6px;margin-top:16px;font:16px "Alegreya Sans",sans-serif;color:#d8c7a0}.tt-aldea select{font:inherit;min-height:44px;padding:0 10px;background:#241910;color:#f4ecd0;border:1px solid #6a5a30;border-radius:6px}#titulo h1{font:700 clamp(34px,8vw,56px) "Cinzel",sans-serif;margin:0 0 6px;color:#f6e39a;text-shadow:0 3px 0 rgba(0,0,0,.4)}
.tt-sub{color:#d8c7a0;margin:0 0 24px;font:16px "Alegreya Sans",sans-serif}.tt-bot{display:grid;gap:10px}
.tt-bot button{width:100%;font-size:18px;display:flex;flex-direction:column;align-items:center;gap:2px}.tt-bot button small{font:14px "Alegreya Sans",sans-serif;opacity:.85;font-weight:400}
.tt-bot button:disabled{background:#453a30!important;border-color:#2e261f!important;color:#a09484!important;filter:grayscale(1);opacity:.55;cursor:default;transform:none!important;box-shadow:none!important}.tt-bot button:disabled{background:#453a30!important;border-color:#2e261f!important;color:#a09484!important;filter:grayscale(1);opacity:.55;cursor:default;transform:none!important;box-shadow:none!important}.tt-pie{margin-top:18px;color:#a89470;font-size:13px}.tt-err{color:#ffb090;font-size:14px}body.titulo #capa{z-index:30}`;
 document.head.append(st);
 const d=document.createElement("div");d.id="titulo";document.body.append(d);
 const cerrar=()=>{TITULO=false;document.body.classList.remove("titulo");d.remove();st.remove();teclas={};reanudarMultiSiToca()};
 const saltarTitulo=()=>{try{sessionStorage.setItem("vado_sin_titulo","1")}catch(e){}};
 const ultima=()=>E?{nombre:E.pj.nombre,clase:(CLASES[E.pj.clase]||{}).nombre||"",nivel:E.pj.nivel}:(listaPartidas()[0]||null);
 const volver='<div class="botones"><button id="ttVolver" class="sec">Volver</button></div>';
 const instrucciones=`<h2>Instrucciones</h2>
  <h3>Qué haces</h3><p>Creas a alguien que cumple 16 años en una de las siete aldeas del sauce, al azar o la que elijas en el título. En el rito del sauce se revela tu clase y tu talento. Cada sauce guarda algunos talentos que solo salen en su aldea. Después, alguien de la aldea te lleva al <b>Gremio de Aventureros</b>: inscríbete en la recepción y toma encargos en el tablón. Los avisos van cambiando con los días.</p>
  <h3>Combate</h3><p>Si un monstruo te alcanza, la pelea es por turnos: Atacar, Técnicas (gastan Energía), Hechizos (gastan Maná), Objetos, Defender o Huir. Haz clic en un enemigo para apuntarle. Pasa el ratón por una acción para ver qué hace y cuánto daño estimas. Los estados (veneno, aturdido, enredado…) tienen color y explican su efecto.</p>
  <h3>Subir de nivel</h3><p>Con experiencia subes de nivel. Cada nivel te da <b>5 puntos de atributo</b> para repartir a tu gusto (pestaña Personaje) y <b>2 puntos de habilidad</b> (pestaña Habilidades). Los atributos clave de tu clase suben solos.</p>
  <h3>Si caes</h3><p>Despiertas en la posada de la última aldea donde descansaste, con un cuarto de tu Vida. Pierdes el 10 % del dinero y la mitad de la experiencia que pide tu nivel. Si no tienes tanta, lo que falta se descuenta del nivel anterior y bajas de nivel. No pierdes atributos, pero al volver a subir por niveles que ya habías alcanzado no ganas puntos nuevos: solo al superar tu nivel más alto. Si un objeto exige un nivel que ya no tienes, se desequipa.</p>
  <h3>El tiempo</h3><p>El reloj del juego avanza con lo que haces. A las 22 h suena la Campana del Refugio. A medianoche llega el <b>Tirón</b>: si no estás bajo techo pierdes la mitad de tu Maná y tu Energía. Normalmente, de 0 a 4 h las criaturas están alteradas (<b>Criaturas alteradas</b>): son más fuertes y te ven desde más lejos. Duerme en tu casa o en una posada para recuperarte del todo. La Vida, el Maná y la Energía también vuelven poco a poco con las horas.</p>
  <h3>Hablar con la gente</h3><p>Los vecinos responden con frases fijas, te cuentan sus historias y te dan encargos. Recuerdan lo que haces, y eso cambia cómo te tratan. Lo que puedes decir cambia según lo que descubras y lo que vayáis hablando: lo que lleva ✦ es nuevo. Nadie te pide ayuda nada más verte. Cada cosa que dices lleva la charla por un camino y cambia cómo te ven. Cuando no quede nada que añadir, despídete. A quien no es de tu aldea no lo conoces por su nombre hasta que os presentéis.</p>
  <h3>Partidas</h3><p>El juego se guarda solo en este navegador. En «Cargar o importar partida» puedes tener varios personajes, exportarlos a un archivo y llevarlos a otro equipo.</p>${volver}`;
 const controles=`<h2>Controles</h2>
  <h3>Teclado y ratón</h3><ul><li><b>Moverte:</b> flechas o W A S D. Con <b>Shift</b> corres.</li><li><b>Hablar, entrar o mirar:</b> E o Espacio, o toca a la persona o la puerta con el ratón.</li><li><b>Caminar a un sitio:</b> clic en el suelo.</li><li><b>Zoom:</b> teclas + y −, o los botones del mapa.</li><li><b>Paneles:</b> C Personaje, H Habilidades, I Inventario, J Misiones, B Bestiario, M Mapa, R Registro, N Relaciones. Esc cierra el panel.</li><li><b>Menú del juego:</b> Esc (con nada abierto) o el botón «Menú». Desde ahí se vuelve al menú principal.</li></ul>
  <h3>En combate</h3><ul><li><b>Acciones:</b> teclas 1 a 6, o clic en el botón.</li><li><b>Cambiar de objetivo:</b> Tab, o clic en el enemigo.</li><li><b>Volver atrás:</b> Esc.</li></ul>
  <h3>Con mando</h3>${MANDO_AYUDA}
  <h3>En el móvil o la tableta</h3><ul><li>Usa la cruceta y el botón de acción, o elige «solo tocar» en «Menú» y toca el suelo para caminar.</li><li>El botón «Correr» activa o quita la carrera.</li><li>En combate, el primer toque en una acción muestra qué hace y el segundo la usa.</li></ul>${volver}`;
 // Admin solo se ofrece a quien puede editar el prototipo (los lectores y comentadores solo juegan) y a quien lo abre en su equipo; nunca en la versión descargable.
 const esEditor=(async()=>{if(ESCRITORIO)return false;if(!window.claude)return/^(localhost|127\.0\.0\.1)?$/.test(location.hostname);try{const u=await window.claude.use("user");return!!(u&&await u.canEdit())}catch(e){return false}})();
 // Versión descargable: número de versión y, si hay otra publicada, botón para bajarla y abrirla (escritorio/src-tauri/src/actualizar.rs).
 const avisoVersion=async()=>{const{invoke,Channel}=window.__TAURI__.core;let v;try{v=await buscarVersion()}catch(e){return}
  if(!$("ttVer"))return;$("ttVer").textContent=" Versión "+v.actual+".";if(!v.nueva)return;
  const b=document.createElement("button");b.id="ttAct";b.innerHTML=`Actualizar a la versión ${esc(v.nueva)}<small>Tus partidas se conservan. En multijugador, todos necesitáis la misma versión.</small>`;
  d.querySelector(".tt-bot").prepend(b);
  b.onclick=async()=>{const antes=b.innerHTML,bs=[...d.querySelectorAll(".tt-bot button:enabled")],canal=new Channel();$("ttErr").textContent="";
   bs.forEach(x=>x.disabled=true);b.textContent="Descargando…";canal.onmessage=p=>{b.textContent=p<100?`Descargando… ${p} %`:"Abriendo la versión nueva…"};guardar();
   try{await invoke("actualizar",{avance:canal})}catch(e){canal.onmessage=()=>{};b.innerHTML=antes;bs.forEach(x=>x.disabled=false);$("ttErr").textContent=String(e)}}};
 const pintar=()=>{const u=ultima();
  d.innerHTML=`<div class="tt-caja"><h1>Los Sauces de Eredia</h1><p class="tt-sub">Siete aldeas, siete sauces y un mundo por explorar</p><div class="tt-bot">
   <button id="ttCont"${u?"":" disabled"}>Continuar${u?`<small>${!E&&listaPartidas().length>1?"Elegir entre "+listaPartidas().length+" personajes":esc(u.nombre)+" · "+esc(u.clase)+" nivel "+u.nivel}</small>`:""}</button>
   <button id="ttNueva" class="sec">Nueva partida</button><button id="ttCarga" class="sec">Cargar o importar partida</button><button id="ttMulti" class="sec">Multijugador local</button>
   <button id="ttInst" class="sec">Instrucciones</button><button id="ttCtrl" class="sec">Controles</button><button id="ttAdmin" class="sec" hidden>Admin</button></div>
   <label class="tt-aldea">Aldea de la partida nueva<select id="ttAldea">${opcionesAldea(aldeaElegida())}</select></label><p class="tt-err" id="ttErr" role="status"></p><p class="tt-pie">Tu partida se guarda sola.<span id="ttVer"></span></p></div>`;
  const modal=(html)=>{abrirModal(html,true);$("ttVolver").onclick=cerrarModal};
  $("ttInst").onclick=()=>modal(instrucciones);$("ttCtrl").onclick=()=>modal(controles);$("ttCarga").onclick=()=>abrirPartidas();$("ttMulti").onclick=()=>menuMulti(cerrar);
  $("ttAdmin").onclick=()=>abrirAdmin("");esEditor.then(ok=>{if(ok&&$("ttAdmin"))$("ttAdmin").hidden=false});
  if(ESCRITORIO)avisoVersion();$("ttAldea").onchange=e=>{try{sessionStorage.setItem("vado_aldea",e.target.value)}catch(_){}};
  $("ttCont").onclick=()=>{if(E)return cerrar();
   if(listaPartidas().length>1)return abrirPartidas(); // varios personajes: se elige cuál continuar
   const l=listaPartidas()[0],g=l&&localStorage.getItem("vado_p_"+l.id);if(!g)return abrirPartidas();
   try{localStorage.setItem(CLAVE,g);localStorage.removeItem("vado_p_"+l.id);localStorage.setItem(LISTA_K,JSON.stringify(listaPartidas().filter(p=>p.id!==l.id)))}catch(e){$("ttErr").textContent="No se pudo abrir la partida guardada.";return}
   saltarTitulo();location.reload()};
  $("ttNueva").onclick=()=>{if(!E)return cerrar(); // sin partida activa, el creador de personajes ya está detrás
   if(!archivar()){$("ttErr").textContent="No hay espacio en el navegador para guardar tu partida actual. Borra alguna guardada.";return}
   saltarTitulo();location.reload()}};
 pintar();$("ttCont").focus();
 // desde el editor de mapas se vuelve a otra pestaña de Admin
 if(!ESCRITORIO)try{const t=sessionStorage.getItem("vado_admin");sessionStorage.removeItem("vado_admin");if(t)esEditor.then(ok=>{if(ok&&TITULO)abrirAdmin(t)})}catch(e){console.error(e)}}
// mientras el título está abierto, las teclas del juego no hacen nada (salvo escribir en un campo o cerrar una ventana)
addEventListener("keydown",e=>{if((TITULO||PROBADOR&&PROBADOR.sinTeclas())&&$("capa").hidden&&!e.target.closest("input,textarea"))e.stopImmediatePropagation()},true);
mostrarTitulo();
{let p=null;try{p=JSON.parse(sessionStorage.getItem("vado_multi"));sessionStorage.removeItem("vado_multi")}catch(e){}if(p&&!E)iniciarMulti(p);else if(!TITULO)reanudarMultiSiToca()}
}

});



