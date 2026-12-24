// mazmorras.js — base de los lugares especiales: mazmorras y torres. Cada uno va en lugares/<id>.js con una sola llamada a lugar({...}).
// Son zonas aparte del sitio donde están: su propio interior, criaturas, tesoros, peces, saberes y códice. Guía: docs/lugares-especiales.md.
// REGLA (Alvaro, 20-12-2026): el nivel de un lugar NUNCA se enseña antes de entrar. Solo pistas contadas (carteles, rumores), que cada jugador lee o no.
// Guardado: E.mazm={c:{cofres abiertos}, s:{saberes leídos}, q:{pasos de una secuencia}}, de cada jugador. Llaves, palancas y puertas son marcas mz_… de la partida (E.hist.flags) y en red valen para todos.
// Reglas: no cambiar ni borrar un id ya publicado.
//
// lugar({id, nombre, tipo:"mazmorra"|"torre", de:aldea de cuya comarca cuelga, sitio:[x,y en el mapa total], valle:[x,y en el mapa de la comarca], junto:zona de la comarca con la que se une,
//  mapas:[ids; el primero es el exterior], jefe:especie, prueba:nivel para probarlo desde Admin (no se enseña al jugador),
//  descripcion:{mapa o zona:texto}, antes:[rumores hasta entrar], durante:[rumores hasta vencer al jefe], despues:[rumores al vencerlo],
//  entrada:{mapa, lado, en, ancho, cartel:[x,y], texto, suelo:[[tipo,x,y,w,h]], min:minutos de viaje, a:mapa, llegada:[x,y]},   la salida de vuelta la pone el propio mapa
//  ambiente:{mapa:{clima:"lluvia|nieve|ascuas|trueno|viento", penumbra:0 a 1, tinte:"r,g,b"}},
//  puertas:[{mapa, a:destino, pide:[marcas o {jefe:especie}], cerrada:texto}],
//  suelos:[{mapa, con:marca, pone:tipo, en:[x,y,w,h]}],   el suelo cambia cuando la marca está puesta (un puente, lava que se enfría)
//  usos:{id:{mapa, tipo, x, y, clase, texto, …}}, sobre el objeto de ese tipo más cercano a (x,y):
//    clase "llave" (llave, palanca, compuerta): cuenta:[líneas], ya, y opcional pide y falta. Pone la marca mz_<lugar>_<id>.
//    clase "cofre": cuenta, cobre, da:[[objeto,n]], pieza:{…}, y opcional pide y falta. Cada jugador abre el suyo.
//    clase "saber": titulo, cuenta. Cada jugador lee los suyos; al leer todos los del lugar aprende la habilidad `leccion`.
//    clase "paso": sec, texto. Se tocan en el orden de secuencias[sec].
//  secuencias:{id:{orden:[usos], bien:[línea por paso], fin:[líneas], mal:texto, dano:fracción de Vida}}, pone la marca mz_<lugar>_<id>
//  leccion:{id:habilidad, cuenta:[líneas]}, sucesos:[los de explorar.js]})
const LUGARES={},UTIL_LUGAR=(()=>{
 const{pngProp}=UTIL_MAPA,marca=(l,id)=>`mz_${l}_${id}`,partida=()=>{const D=window._dbg;return D&&D.E},flags=E=>E&&E.hist&&E.hist.flags||{};
 const mio=E=>{const M=E.mazm=E.mazm||{};M.c=M.c||{};M.s=M.s||{};M.q=M.q||{};return M};
 const cumple=(E,l,pide)=>(pide||[]).every(p=>p.jefe?(E&&E.vencidos||[]).includes(p.jefe):!!flags(E)[marca(l,p)]);
 const de=o=>{const[p,l,id]=String(o.usar||"").split(":");return p==="mz"&&LUGARES[l]&&LUGARES[l].usos[id]?{L:LUGARES[l],l,id,k:l+":"+id,u:LUGARES[l].usos[id]}:null};
 // Una pieza de premio para quien abre el cofre: tipo fijo, o «arma» = la que ya lleva su clase (el monje pelea sin arma: le tocan guantes).
 const premio=(p,pj)=>{let t=p.tipo;if(t==="arma"){t=(pj.equipo.arma||{}).tipo;if(!ATR_ARMA[t]&&t!=="laud")t=pj.clase==="monje"?"guantes":{mag:"baculo",des:"daga"}[CLASES[pj.clase].ataca]||"espada"}
  const it=pieza(t,p.nivel,p.rareza,CLASES[pj.clase].ataca);it.nombre=`${NOMBRE_PIEZA[t][0]} ${p.nombre}`;if(p.atr&&!ATR_ARMA[t])it.atr=p.atr;return it};
 // ---- montar: se puede repetir sobre un mapa cambiado con el Editor ----
 function montar(L){
  for(const id in L.ambiente)if(MAPAS[id])Object.assign(MAPAS[id],L.ambiente[id]);
  for(const p of L.puertas||[])MAPAS[p.mapa].salidas.filter(s=>s.destino===p.a).forEach(s=>Object.defineProperty(s,"cerrada",{enumerable:true,configurable:true,get:()=>cumple(partida(),L.id,p.pide)?undefined:p.cerrada}));
  for(const id in L.usos){const u=L.usos[id],m=MAPAS[u.mapa],k=`mz:${L.id}:${id}`,lejos=o=>Math.abs(o.x-u.x)+Math.abs(o.y-u.y);if(m.objs.some(o=>o.usar===k))continue;
   const o=m.objs.filter(o=>o.tipo===u.tipo&&!o.usar).sort((a,b)=>lejos(a)-lejos(b))[0];if(o){o.usar=k;o.texto=u.texto}else console.warn("mazmorras: no hay sitio para "+k)}
  // la boca del camino: abre el cerco, pinta el suelo y pone cartel y salida
  const e=L.entrada,m=MAPAS[e.mapa],v=e.lado==="arriba"||e.lado==="abajo",s=v?{x:e.en,y:e.lado==="arriba"?0:m.h-1,w:e.ancho,h:1}:{x:e.lado==="izq"?0:m.w-1,y:e.en,w:1,h:e.ancho},[cx,cy]=e.cartel;
  const toca=(x,y)=>[[s.x,s.y,s.w,s.h],...e.suelo.map(r=>r.slice(1))].some(([X,Y,w,h])=>x>=X&&x<X+w&&y>=Y&&y<Y+h);
  e.suelo.forEach(([k,x,y,w,h])=>rect(m,k,x,y,w,h));m.objs=m.objs.filter(o=>o.tipo==="casa"||!(o.x===cx&&o.y===cy)&&!toca(o.x,o.y)&&!(o.solido||[]).some(([x,y])=>toca(x,y)));obj(m,"cartel",cx,cy,{texto:e.texto});
  m.salidas=m.salidas.filter(q=>q.destino!==e.a);m.salidas.push({...s,destino:e.a,horas:0,llegada:e.llegada,dir:{arriba:"arriba",abajo:"abajo",izq:"izq",der:"der"}[e.lado],parte:1,min:e.min})}
 // El suelo que cambia con una marca se rehace al entrar en el mapa y al accionar la palanca.
 window.suelosLugar=(E,id)=>{const m=MAPAS[id];if(!m)return;for(const L of Object.values(LUGARES))for(const c of L.suelos||[]){if(c.mapa!==id)continue;const[x,y,w,h]=c.en,si=!!flags(E)[marca(L.id,c.con)];
   c.antes=c.antes||Array.from({length:h},(_,j)=>m.suelo[y+j].slice(x,x+w)); // el del mapa sin tocar
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=si?c.pone:c.antes[j][i];if(m.suelo[y+j][x+i]!==k){m.suelo[y+j][x+i]=k;m.listo=0}}}};
 window.lugar=d=>{const A=ALDEAS[d.de];LUGARES[d.id]=d;(A.mapas.especiales=A.mapas.especiales||[]).push(...d.mapas);
  A.zonas.push({id:d.id,nombre:d.nombre,nivel:"?",jefe:d.jefe,x:d.valle[0],y:d.valle[1],especial:1});A.caminos.push([d.junto,d.id,0]);Object.assign(A.lugares,d.descripcion);if(d.sucesos)A.sucesos=[...(A.sucesos||[]),...d.sucesos];montar(d)};
 {const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();Object.values(LUGARES).forEach(L=>{(L.suelos||[]).forEach(c=>{const[x,y]=c.en;if(c.antes)c.antes.forEach((f,j)=>f.forEach((k,i)=>{const F=MAPAS[c.mapa].suelo[y+j];if(F[x+i]===c.pone)F[x+i]=k}));delete c.antes;MAPAS[c.mapa].listo=0});montar(L)})}}
 // ---- usar ----
 const ue=window.usarExtra;window.usarExtra=(o,c)=>{const q=de(o);if(!q)return ue?ue(o,c):undefined;const{L,l,id,k,u}=q,E=c.E,pj=E.pj,M=mio(E),F=E.hist.flags,f=marca(l,id);
  const falta=!cumple(E,l,u.pide);
  if(u.clase==="llave"){if(F[f])return c.aviso(u.ya,1);if(falta)return c.aviso(u.falta,1);F[f]=1;c.pasar(c.TIEMPO.charla);c.contarZona(u.cuenta);return c.refrescar()}
  if(u.clase==="cofre"){if(M.c[k])return c.aviso("Ya lo vaciaste.",1);if(falta)return c.aviso(u.falta,1);
   const n=(u.da||[]).filter(([x])=>!pj.inventario.some(i=>i.id===x)).length+(u.pieza?1:0);if(pj.inventario.length+n>BOLSA_MAX)return c.aviso(`No te cabe lo que hay dentro. Haz sitio en la bolsa (${n}) y vuelve a abrirlo.`,1);
   M.c[k]=1;if(u.cobre)pj.cobre+=u.cobre;return c.contarZona([...u.cuenta,...(u.cobre?[`Recibes ${dinero(u.cobre)}.`]:[]),...(u.da||[]).map(([x,n])=>c.darZona(consumible(x,n))),...(u.pieza?[c.darZona(premio(u.pieza,pj))]:[])])}
  if(u.clase==="saber"){const T=saberes(L),nuevo=!M.s[k];if(!nuevo)return c.aviso(u.cuenta.join(" "),1);M.s[k]=1;c.pasar(c.TIEMPO.charla);
   const van=T.filter(x=>M.s[l+":"+x]).length,lin=[...u.cuenta,`Saber anotado: «${u.titulo}» (${van} de ${T.length}).`],h=L.leccion;
   if(h&&van===T.length&&!(pj.hab||{})[h.id]){pj.hab[h.id]=1;lin.push(...h.cuenta,`Aprendes ${HAB[h.id].nombre}.`);c.evento(`${pj.nombre} aprendió ${HAB[h.id].nombre} en ${L.nombre}.`)}
   return c.contarZona(lin)}
  if(u.clase==="paso"){const S=L.secuencias[u.sec],fs=marca(l,u.sec),kq=l+":"+u.sec,n=M.q[kq]||0;if(F[fs])return c.aviso(S.ya,1);
   if(S.orden[n]===id){if(n+1<S.orden.length){M.q[kq]=n+1;return c.contarZona([S.bien[n]])}delete M.q[kq];F[fs]=1;c.contarZona(S.fin);return c.refrescar()}
   M.q[kq]=0;const v=Math.min(pj.vida-1,Math.max(1,Math.round(recursos(pj).vida*S.dano)));pj.vida-=v;return c.contarZona([S.mal,`Pierdes ${v} de Vida.`])}};
 const saberes=L=>Object.keys(L.usos).filter(x=>L.usos[x].clase==="saber");
 // Brillo dorado: lo que a este jugador le queda por tocar.
 window.mazmorraPend=(E,o)=>{const q=de(o);if(!q)return false;const M=E.mazm||{},{l,id,k,u}=q;return u.clase==="cofre"?!(M.c||{})[k]:u.clase==="saber"?!(M.s||{})[k]:!flags(E)[marca(l,u.clase==="paso"?u.sec:id)]};
 // ---- lo que se cuenta en la comarca ----
 window.mazmorraRumores=E=>Object.values(LUGARES).filter(L=>L.de===ALDEA.id).flatMap(L=>(E.vencidos||[]).includes(L.jefe)?L.despues||[]:(E.zonas||[]).includes(L.id)?L.durante||[]:L.antes||[]);
 // ---- pestaña Mapa: saberes leídos en los lugares donde ya estuviste, y su punto en el mapa del continente ----
 window.mazmorraHTML=E=>{const l=Object.values(LUGARES).filter(L=>(E.zonas||[]).includes(L.id)),M=E.mazm||{};if(!l.length)return"";
  return`<h2>Lugares especiales</h2>${l.map(L=>{const T=saberes(L),s=T.filter(x=>(M.s||{})[L.id+":"+x]);return`<details><summary><b>${L.nombre}</b> · saberes ${s.length} de ${T.length}</summary>${s.map(x=>`<p><b>${L.usos[x].titulo}.</b> ${L.usos[x].cuenta.join(" ")}</p>`).join("")||"<p>Aún no has leído nada allí.</p>"}</details>`}).join("")}`};
 window.mazmorraSitios=(zonas,P)=>Object.values(LUGARES).filter(L=>zonas.includes(L.id)).map(L=>{const[x,y]=P(L.sitio);return`<g data-lugar="${L.id}"><path d="M${x} ${y-2}l1.8 2l-1.8 2l-1.8-2z" fill="#6a3a78"/><text x="${x}" y="${y+5.4}" style="text-anchor:middle">${L.nombre}</text></g>`}).join("");
 // ---- tiempo dentro del lugar: se pinta encima del mapa, después de la luz ----
 const quieto=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
 window.climaInterior=(x,clima,W,H,cam,t)=>{const mod=(a,b)=>(a%b+b)%b,q=quieto(),N={lluvia:110,nieve:80,ascuas:45,trueno:0,viento:36}[clima]||0;if(q)t=0;x.save();
  for(let i=0;i<N;i++){const a=ruido(i,1,7),b=ruido(i,2,7),v=.7+ruido(i,3,7)*.6;
   if(clima==="lluvia"){x.fillStyle="rgba(170,200,235,.5)";x.fillRect(mod(a*W-cam.x-t*60*v,W),mod(b*H-cam.y+t*420*v,H),1,7)}
   else if(clima==="nieve"){x.fillStyle="rgba(245,250,255,.8)";const s=i%3?1:2;x.fillRect(mod(a*W-cam.x+Math.sin(t+i)*12,W),mod(b*H-cam.y+t*32*v,H),s,s)}
   else if(clima==="ascuas"){x.fillStyle=i%2?"rgba(255,170,70,.8)":"rgba(230,90,40,.7)";x.fillRect(mod(a*W-cam.x+Math.sin(t*1.3+i)*9,W),mod(b*H-cam.y-t*26*v,H),i%4?1:2,1)}
   else{x.fillStyle="rgba(230,240,245,.28)";x.fillRect(mod(a*(W+60)-cam.x+t*260*v,W+60)-60,mod(b*H-cam.y,H),26+i%20,1)}}
  if(clima==="trueno"&&!q){const c=t%9,luz=c<.12?.22:c>.22&&c<.3?.12:0;if(luz){x.fillStyle=`rgba(225,235,255,${luz})`;x.fillRect(0,0,W,H)}}x.restore()};
 return{marca,cumple,montar,saberes,premio,pngProp}})();
