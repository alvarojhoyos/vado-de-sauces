// Explorar abre historias (cualquier aldea). Cuatro campos opcionales de la ficha de cada aldea, todos con datos (se carga después de los contenidos aldeas/<id>-*.js):
// hallazgos: [{id, mapa, tipo, x, y, nivel, tema, cita, pregunta, cuenta:[líneas al encontrarlo], ya:"texto después", da:[[objeto,n]], cobre, pista:"rumor que lleva hasta él", hasta:[marcas con las que ese rumor ya no se cuenta], dicen:{npc:[[condición o 0, frase, gesto, frase al repetir]]}}]
//   Se pone sobre el objeto del mapa de ese tipo más cercano a (x, y) que no tenga ya otro uso. Cada jugador encuentra los suyos (marca hallo_<id>, personal); lo que hay de valor (da, cobre) es del primero que llega.
//   Con pone:1 el objeto lo pone el hallazgo, y con mes:n solo existe desde ese mes de señales del plazo (senales.js).
//   «dicen» añade el tema a la charla de esos vecinos, con las mismas reglas que TEMAS_VIVOS (conversaciones.js).
// explora: {historia: [claves]}. Con una sola clave cumplida la historia se abre sin esperar días ni pedir confianza (salvo que le caigas mal a ese vecino).
//   Una clave es un hallazgo, «mapa:<id>» (has estado allí) o cualquier marca de historia. Lo que la historia exige aparte (jefe, encargo, nivel) se mantiene. La usa historiaLista (combate.js).
// cambios: [{mundo, mapa, tipo, x, y, texto}]. Cuando el pueblo tiene ese cambio (H.mundo), el objeto aparece en el mapa al entrar.
// sucesos: historias pequeñas de una zona, con una elección que no se deshace. Se tocan en un objeto del mapa, como los hallazgos.
//   [{id, mapa, tipo, x, y, nivel, tema, cita, pregunta, pista, dicen (como en hallazgos), cuenta:[líneas], op:[[botón, efecto, "qué pasa", condición S=>… opcional]], ya:"texto al volver" o [[marca | S=>… | 0, texto]],
//     req:[hallazgos, sucesos o marcas que deben cumplirse todos], si:S=>…, hasta:[marcas con las que ya no ocurre], antes:"texto del objeto mientras no toca",
//     pone:1 (el objeto lo pone el suceso; se va al resolverse, salvo queda:1 o queda:"marca"), despues:[[marca, días, "texto", efecto]]}]
//     Con enPuerta:1 el objeto no queda suelto: se pinta sobre la puerta de la casa sin interior más cercana a (x, y). Para lo que pasa en la puerta de alguien.
//   El efecto es el de HISTORIAS (rel, flag, mundo, oro, dar, enc, evento, quitar, xp) y además combate:[especie, n], que empieza al cerrar el texto, y de:"vecino" (quien paga el encargo). Cada opción lleva su flag.
//   El jugador elige lo que hace, nunca cómo sale. Si puede salir bien o mal, el efecto y el texto de la opción son los de fallar, y el efecto lleva azar:{p:pj=>0-100, gana:[efecto, "qué pasa"]}. Decide el motor.
//   Marcas que deja: suc_<id>, la flag elegida, suc_<id>_gana al vencer su combate y suc_<id>_ok al cumplir su encargo. Todas sirven en «despues», en «dicen» y en las condiciones de otras historias.
//   En red decide quien lo abre primero y vale para todos; el dinero, los objetos y el aprecio son de quien decidió. Los demás se enteran al pasar por el sitio, y desde entonces siguen la subtrama.
// eventos: un suceso con el campo «cuando» no está ahí esperando: lo desata lo que hace el jugador, una hora o un día fijo, puede no ocurrir en una partida, y si nadie va a tiempo termina solo.
//   cuando:{si:S=>… lo que lo desata, prob:de cada 100 partidas, en cuántas ocurre (100), dias:[días del mes en que puede empezar], horas:[desde, hasta] en que se ve (puede cruzar la medianoche), dura:días de juego que espera}
//     llegar:1 = empieza cuando un jugador llega a la región desde otra (o vuelve tras un día fuera), sin mirar la fecha ni la pausa entre eventos: uno por llegada, antes que los demás. Admite también si, prob y horas. En aldeas/llegadas.js.
//   Al empezar se llama a window.alEmpezarEvento(suceso) en cada jugador conectado, si alguien la define: ahí se engancha quien quiera mover vecinos (el primero de «dicen» es el protagonista). No se repite al cargar la partida.
//   anuncia:"texto al empezar", pasa:["qué ocurre si nadie va", efecto con rel y mundo],
//   criaturas:[{mapa, especie, n, area, con:marca | nada = mientras dura, dias:cuántos días desde que se decidió o se pasó}]: criaturas de más en una zona. Van siempre al final de la lista del mapa.
//   Marcas: ev_<id> al empezar y suc_<id>_pasa si se acaba el plazo. En «dicen», la última frase es la de mientras dura. Hay uno a la vez por aldea, desde el segundo día y con el gremio ya visto.
//   En red el azar sale del código de la sala, así que a todos les ocurre lo mismo; el plazo que se acabe primero vale para todos.
// Reglas: no cambiar ni borrar un id publicado.
const HALLAZGOS=Object.values(ALDEAS).flatMap(A=>A.hallazgos||[]),CAMBIOS=Object.values(ALDEAS).flatMap(A=>A.cambios||[]),EXPLORA=juntarAldeas("explora"),SUCESOS=Object.values(ALDEAS).flatMap(A=>A.sucesos||[]);
const hallazgoPor=u=>u&&u.startsWith("hallo_")?HALLAZGOS.find(h=>"hallo_"+h.id===u):undefined;
const hallado=(E,h)=>h.propio?!!(E&&E.pj&&(E.pj.aventura||{})[h.id]):!!(E&&E.hist&&E.hist.flags&&E.hist.flags["hallo_"+h.id]); // propio: los pasos de una aventura son de cada personaje
const hallazgoToca=(E,h)=>(!h.toca||!!h.toca(E))&&(!h.mes||(E&&E.plazo||0)>=h.mes); // los indicios de senales.js solo existen desde su mes
const hallazgoPend=(E,o)=>{const h=hallazgoPor(o.usar);return!!h&&!hallado(E,h)}; // para el brillo del mapa
const sucesoPor=u=>u&&u.startsWith("suc_")?SUCESOS.find(h=>"suc_"+h.id===u):undefined;
// ---- con qué se activa (Alvaro, 26-12-2026: nada de objetos porque sí) ----
// Un árbol no aparece ni desaparece: el suceso usa uno que ya está en el mapa.
SUCESOS.forEach(s=>{if(["pino","roble","palmera"].includes(s.tipo))delete s.pone});
// Las llegadas, el correo y la campana no dejan objeto (s.anda): al entrar en su mapa viene andando un vecino a contarlo (visitaBuscar, juego.js). La yegua sí está: es un animal.
SUCESOS.forEach(s=>{if(s.cuando&&s.id!=="lle_ph_yegua"&&(s.cuando.llegar||s.id.endsWith("_e_correo")||s.id==="rl_e_campana"))s.anda=Object.keys(s.dicen||{})});
// ---- subtramas de cada jugador, consecuencias de todos ----
// H.hechas y H.flags cuentan lo que ya ocurrió en el mundo; en red, H.viv dice qué historias y sucesos ha vivido este jugador. Solo o sin H.viv, es lo mismo.
const vivido=(E,k)=>{const H=E&&E.hist;return!!H&&(E.multi&&H.viv?!!H.viv[k]:!!(H.hechas[k]||H.flags[k]))};
// Qué historia o suceso deja cada marca. Se arma al usarse, con las historias de todas las aldeas ya cargadas.
let origenes=null;
const origenDe=f=>{if(!origenes){origenes={};const de=(f,id)=>f&&(origenes[f]=origenes[f]||[]).push(id);
  HISTORIAS.forEach(b=>{[b.alCumplir,...Object.values(b.esc).flatMap(n=>(n.op||[]).map(o=>o[1]))].forEach(ef=>ef&&de(ef.flag,b.id));["_ok","_fallo"].forEach(x=>de(b.id+x,b.id))});
  SUCESOS.forEach(s=>{const u="suc_"+s.id;[u,u+"_ok",u+"_fallo",u+"_gana",...s.op.flatMap(o=>[o[1].flag,o[1].azar&&o[1].azar.gana[0].flag]),...(s.despues||[]).map(d=>d[3]&&d[3].flag)].forEach(f=>de(f,u))})}return origenes[f]};
// El estado visto por este jugador: no cuentan las marcas de lo que decidió otro y él todavía no ha vivido.
const estadoMio=S=>S.vive?{...S,flags:Object.fromEntries(Object.entries(S.flags).filter(([f])=>{const o=origenDe(f);return!o||o.some(S.vive)})),hecha:S.vive,eligio:(id,t)=>S.vive(id)&&S.eligio(id,t)}:S;
// Como si yo ya hubiera explorado y hecho todo lo mío: si ni así toca, es que el mundo ya cambió y esa escena no puede vivirse.
const estadoPleno=S=>({...S,nivel:Infinity,grupo:Infinity,dia:Infinity,etapa:Infinity,min:Infinity,combates:Infinity,noche:Infinity,oro:Infinity,favores:Infinity,peces:Infinity,pez:()=>Infinity,gremio:true,hechas:{includes:()=>true},rel:()=>Infinity,mat:()=>Infinity,fue:()=>true,tiene:()=>Infinity,
 flags:{...S.flags,...Object.fromEntries(HALLAZGOS.map(h=>["hallo_"+h.id,1]))}});
// ---- eventos (sucesos con «cuando») ----
const EVENTOS=SUCESOS.filter(s=>s.cuando),EV_PAUSA=1440; // minutos de juego entre el final de un evento y el principio del siguiente
const eventoVivo=(s,f)=>!!f["ev_"+s.id]&&!f["suc_"+s.id]&&!f["suc_"+s.id+"_pasa"];
const eventoHora=(s,h)=>{const q=s.cuando.horas;return!q||(q[0]<q[1]?h>=q[0]&&h<q[1]:h>=q[0]||h<q[1])};
const azarDe=t=>{let n=2166136261;for(const c of t)n=Math.imul(n^c.charCodeAt(0),16777619);n^=n>>>13;n=Math.imul(n,1540483477);return((n^n>>>15)>>>0)%100}; // 0-99, siempre igual para el mismo texto
// El evento que empieza ahora en esta aldea, si alguno: S = estado, semilla = la de la partida, dm = día del mes, ult = minuto en que acabó el último.
const eventoNuevo=(S,semilla,dm,ult,aldea)=>{const f=S.flags,de=EVENTOS.filter(s=>aldeaDeMapa(s.mapa)===aldea);
 if(!S.gremio||S.dia<2||de.some(s=>eventoVivo(s,f)))return;const pausa=S.min-ult<EV_PAUSA;
 return de.filter(s=>{const c=s.cuando;return(typeof diaPermite!=="function"||diaPermite(s,S))&&(c.llegar?S.llegada===aldea:!pausa)&&!f["ev_"+s.id]&&s.nivel<=S.grupo+1&&!(s.hasta||[]).some(k=>f[k])&&sucesoReq(s,S)&&(!c.dias||c.dias.includes(dm))&&(!c.si||!!c.si(S))&&azarDe(semilla+s.id)<(c.prob||100)})
  .sort((a,b)=>(b.cuando.llegar||0)-(a.cuando.llegar||0)||azarDe(semilla+a.id+"o")-azarDe(semilla+b.id+"o"))[0]};
// H.llegada = {aqui: región, toca: región a la que se acaba de llegar y que aún debe su evento, de:{región: minuto en que se salió}}. Es de cada jugador. La primera región de la partida no cuenta como llegada.
const llegadaAnota=(H,aldea,min)=>{if(!aldea)return;const L=H.llegada=H.llegada||{aqui:aldea,toca:"",de:{}};if(L.aqui===aldea)return;L.de[L.aqui]=min;L.aqui=aldea;L.toca=min-(L.de[aldea]??-1e9)>=1440?aldea:""};
// Si ya hay aquí un evento de llegada en marcha (el mío o el que abrió un compañero), mi llegada está servida.
const llegadaCubierta=H=>{const L=H.llegada;if(L&&L.toca&&EVENTOS.some(s=>s.cuando.llegar&&eventoVivo(s,H.flags)&&aldeaDeMapa(s.mapa)===L.toca))L.toca=""};
// Las criaturas de más: van con su condición, que mira la partida abierta (window.eventoCriatura, en index.html).
const ponerCriaturas=()=>EVENTOS.forEach(s=>(s.criaturas||[]).forEach((c,i)=>{const l=MAPAS[c.mapa].spawns,ev=s.id+":"+i;if(!l.some(q=>q.ev===ev))l.push({especie:c.especie,area:c.area,n:c.n||1,ev,cuando:()=>window.eventoCriatura(s,c)})}));
ponerCriaturas();{const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();ponerCriaturas()}} // también sobre los mapas del editor
// ¿Puede ocurrir ahora? S = estado de la partida (histEstado). Un jefe vencido vale para todos (S.cayo). Lo que se exige debe haberlo vivido este jugador; lo que lo impide mira el mundo entero.
const sucesoReq=(s,M)=>(s.req||[]).every(k=>M.flags[k]||M.flags["hallo_"+k]||M.flags["suc_"+k]);
const sucesoToca=(s,S0)=>{const S=S0.cayo?{...S0,vencido:S0.cayo}:S0,f=S.flags,M=estadoMio(S);return(!s.cuando||eventoVivo(s,f)&&eventoHora(s,S.h))&&turnoDe(S,s)&&(typeof diaPermite!=="function"||diaPermite(s,S))&&!f["suc_"+s.id]&&!(s.hasta||[]).some(k=>f[k])&&sucesoReq(s,M)&&(!s.si||!!s.si(S)&&!!s.si(M))};
// Lo decidió otro jugador y a mí me falta enterarme.
const sucesoAjeno=(s,S)=>!!(S.flags["suc_"+s.id]&&S.vive&&!S.vive("suc_"+s.id)&&sucesoReq(s,estadoMio(S)));
const sucesoYa=(s,S)=>typeof s.ya==="string"?s.ya:(s.ya.find(([c])=>!c||(typeof c==="function"?c(S):S.flags[c]))||["",""])[1];
// Consecuencias que ya tocan: [clave, texto, efecto]. vistas = claves ya contadas en esta partida; dia(suceso) = día en que se decidió.
const sucesoDespues=(S,vistas,dia)=>SUCESOS.filter(s=>S.vive("suc_"+s.id)).flatMap(s=>(s.despues||[]).map(([m,d,t,ef],i)=>({k:s.id+":"+i,t,ef,s,toca:S.flags[m]&&S.dia>=dia(s)+d}))).filter(x=>x.toca&&!vistas[x.k]);
const sucesoLista=E=>SUCESOS.filter(s=>vivido(E,"suc_"+s.id)).map(s=>({tema:s.tema,mapa:s.mapa,lugar:MAPAS[s.mapa].nombre,que:((E.hist.sucesos||{})[s.id]||{}).que||""}));
// Rumores que llevan a lo que falta por encontrar cerca de tu nivel (dos como mucho).
// Visto: estuviste en el sitio mientras pasaba o alguien te lo contó. Solo lo visto sale en el diario.
const eventoVisto=(E,s)=>!!(((E.hist&&E.hist.eventos||{})[s.id]||{}).visto||Object.values(E.charlas||{}).some(c=>c.temas&&c.temas["s_"+s.id]));
const eventoLista=E=>{const f=E.hist&&E.hist.flags||{},R=E.hist&&E.hist.eventos||{};return EVENTOS.filter(s=>eventoVivo(s,f)&&R[s.id]&&eventoVisto(E,s)).map(s=>({tema:s.tema,lugar:MAPAS[s.mapa].nombre,horas:s.cuando.horas,quedan:Math.max(0,R[s.id].fin-E.min)}))};
const eventoPerdido=E=>{const f=E.hist&&E.hist.flags||{},R=E.hist&&E.hist.eventos||{};return EVENTOS.filter(s=>f["suc_"+s.id+"_pasa"]&&!f["suc_"+s.id]&&R[s.id]&&eventoVisto(E,s)).map(s=>({tema:s.tema,que:s.pasa[0]}))};
const hallazgoRumores=(E,S)=>{const cerca=l=>l.filter(h=>h.pista&&aldeaDeMapa(h.mapa)===ALDEA.id&&h.nivel<=E.pj.nivel+1).slice(-2).map(h=>h.pista);
 return[...cerca(HALLAZGOS.filter(h=>hallazgoToca(E,h)&&!hallado(E,h)&&!(h.hasta||[]).some(f=>E.hist&&E.hist.flags[f]))),...(S?cerca(SUCESOS.filter(s=>!s.cuando&&sucesoToca(s,S))):[]),...(S?EVENTOS.filter(s=>eventoVivo(s,S.flags)&&aldeaDeMapa(s.mapa)===ALDEA.id).map(s=>s.pista||s.anuncia):[])]};
const nombreCorto=id=>NPCS[id].corto||NPCS[id].nombre.split(" ")[0];
const hallazgoLista=E=>HALLAZGOS.filter(h=>hallado(E,h)).map(h=>({tema:h.tema,mapa:h.mapa,lugar:MAPAS[h.mapa].nombre,con:Object.keys(h.dicen||{}).map(nombreCorto)}));
// Deja en el mapa los objetos que tocan según los cambios del pueblo de esta partida. Se llama antes de entrar.
// cabe: con el jugador ya dentro, qué casillas están lejos de la gente.
function cambiosMapa(E,id,solidosDe,S,cabe){const M=MAPAS[id];if(!M)return;
 const tapado=(x,y)=>!M.suelo[y]||!M.suelo[y][x]||[...(M.puertas||[]),...(M.npcs||[])].some(p=>p.x===x&&p.y===y)||M.objs.some(o=>!o.cambio&&solidosDe(o).some(([a,b])=>a===x&&b===y)); // en un mapa editado puede no haber sitio
 const puesto=s=>s.pone&&!s.anda&&s.mapa===id&&S&&(S.flags["suc_"+s.id]?sucesoAjeno(s,S)||s.queda&&(s.queda===1||S.flags[s.queda]):sucesoToca(s,S));
 const son=[...CAMBIOS.filter(c=>c.mapa===id&&E.hist&&E.hist.mundo&&E.hist.mundo[c.mundo]),...SUCESOS.filter(puesto),...HALLAZGOS.filter(h=>h.pone&&h.mapa===id&&hallazgoToca(E,h))].filter(c=>(!c.conArte||ARTE["obj_"+c.mundo])&&(c.enPuerta||!tapado(c.x,c.y))&&(!cabe||M.objs.some(o=>o.cambio===c)||cabe(c.x,c.y))),hay=M.objs.filter(o=>o.cambio);
 if(son.length===hay.length&&hay.every(o=>son.includes(o.cambio)))return;
 M.objs=M.objs.filter(o=>!o.cambio);son.forEach(c=>{const [x,y]=c.enPuerta?puertaCerca(M,c):[c.x,c.y];obj(M,c.tipo,x,y,{...(c.cuenta?{texto:c.op?c.tema:c.ya,usar:(c.op?"suc_":"hallo_")+c.id}:{texto:c.texto}),...(c.enPuerta?{orden:y+.1}:{}),cambio:c})});M.listo=0}
// La puerta de la casa sin interior más cercana (en un mapa editado las casas pueden haberse movido; sin ninguna, el sitio del suceso).
function puertaCerca(M,c){const lejos=([x,y])=>Math.abs(x-c.x)+Math.abs(y-c.y);
 return M.objs.filter(o=>o.tipo==="casa").map(o=>[o.x+(o.estilo.puerta??Math.floor(o.w/2)),o.y]).filter(([x,y])=>!(M.puertas||[]).some(p=>p.x===x&&p.y===y)).sort((a,b)=>lejos(a)-lejos(b))[0]||[c.x,c.y]}
// Dibujo propio de un suceso o de un cambio del pueblo: obj_<id del suceso> u obj_<clave de MUNDO>. Sin él se ve el objeto de su «tipo»; un cambio con «conArte» solo aparece cuando su dibujo existe.
{const ta=window.tipoArte;window.tipoArte=o=>{const c=o.cambio,id=c&&(c.id||c.mundo),k="suc_"+id;if(!id||!ARTE["obj_"+id]||!PROP[o.tipo])return ta?ta(o):o.tipo;if(!PROP[k]){const im=ARTE["obj_"+id];PROP[k]=UTIL_MAPA.pngProp(id,PROP[o.tipo],{luz:PROP[o.tipo]().luz&&[im.width/4,im.height/4]})}return k}}
{const ponerHallazgos=()=>[...HALLAZGOS.filter(h=>!h.pone).map(h=>[h,"hallo_"]),...SUCESOS.filter(s=>!s.pone).map(s=>[s,"suc_"])].forEach(([h,pre])=>{const M=MAPAS[h.mapa],u=pre+h.id;if(!M||M.objs.some(o=>o.usar===u))return;const lejos=o=>Math.abs(o.x-h.x)+Math.abs(o.y-h.y);
  const o=M.objs.filter(o=>o.tipo===h.tipo&&!o.usar).sort((a,b)=>lejos(a)-lejos(b))[0];if(o){o.usar=u;o.texto=pre==="suc_"?h.antes||o.texto||"Nada fuera de lo normal.":h.ya}else console.warn("explorar: no hay sitio para "+u)});
 ponerHallazgos();{const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();ponerHallazgos()}} // también sobre los mapas del editor
 [[HALLAZGOS,"h_",h=>S=>!!S.flags["hallo_"+h.id]],[SUCESOS,"s_",h=>S=>(S.vive?S.vive("suc_"+h.id):!!S.flags["suc_"+h.id])||!!h.cuando&&(eventoVivo(h,S.flags)||!!S.flags["suc_"+h.id+"_pasa"])]].forEach(([l,p,si])=>l.forEach(h=>Object.entries(h.dicen||{}).forEach(([npc,v])=>(TEMAS_VIVOS[npc]=TEMAS_VIVOS[npc]||[]).push({id:p+h.id,tema:h.tema,cita:h.cita,pregunta:h.pregunta,si:si(h),v}))));
 const ue=window.usarExtra;window.usarExtra=(o,c)=>{const h=hallazgoPor(o.usar);if(!h)return ue?ue(o,c):undefined;
  if(hallado(c.E,h))return c.aviso(velaNombres(h.ya,h.mapa),1);c.E.hist.flags["hallo_"+h.id]=1;c.pasar(c.TIEMPO.charla);const mio=!(h.da||h.cobre)||c.unico();if(h.cobre&&mio)c.E.pj.cobre+=h.cobre;
  const quien=Object.keys(h.dicen||{}),con=quien.filter(sabeNombre).map(nombreCorto),pueblos=[...new Set(quien.map(id=>Object.values(ALDEAS).find(a=>a.npcs[id])).filter(Boolean).map(a=>a.nombre))];
  const aQuien=con.length?`Quizá alguien del pueblo sepa algo: ${con.join(", ")}.`:pueblos.length?`Quizá en ${pueblos.join(" o en ")} alguien sepa algo.`:quien.length?"Quizá alguien sepa algo de esto.":"";c.evento(`${c.E.pj.nombre} encontró algo en ${MAPAS[h.mapa].nombre}: ${h.tema.charAt(0).toLowerCase()+h.tema.slice(1)}.`);
  return c.contarZona([...h.cuenta.map(t=>velaNombres(t,h.mapa)),...(mio?[...(h.da||[]).map(([id,n])=>c.darZona(consumible(id,n))),...(h.cobre?[`Recibes ${dinero(h.cobre)}.`]:[])]:["Lo que había de valor ya se lo llevó un compañero."]),...(aQuien?[aQuien]:[])])}}
console.assert(HALLAZGOS.every(h=>MAPAS[h.mapa]&&h.ya&&h.cuenta&&Object.entries(h.dicen||{}).every(([n,v])=>NPCS[n]&&!v[v.length-1][0]&&v.every(x=>x[1]&&x[3]&&BIB_GESTOS.includes(x[2])))),"explorar: hallazgo incompleto");
console.assert(Object.keys(EXPLORA).every(id=>HISTORIAS.some(b=>b.id===id)),"explorar: historia que no existe");
console.assert(CAMBIOS.every(c=>MUNDO[c.mundo]&&MAPAS[c.mapa]),"explorar: cambio sin mapa o sin texto");
console.assert(new Set(SUCESOS.map(s=>s.id)).size===SUCESOS.length&&SUCESOS.every(s=>MAPAS[s.mapa]&&s.tema&&s.cuenta&&s.ya&&(!s.dicen||s.cita&&s.pregunta)&&s.op.every(([t,ef,q])=>t&&ef.flag&&q&&(!ef.mundo||MUNDO[ef.mundo])&&(!ef.enc||NPCS[ef.de])&&(!ef.combate||ESPECIES[ef.combate[0]]))
 &&(s.despues||[]).every(([m,d,t,ef])=>m&&d>=0&&t&&(!ef||!ef.mundo||MUNDO[ef.mundo]))&&Object.entries(s.dicen||{}).every(([n,v])=>NPCS[n]&&!v[v.length-1][0]&&v.every(x=>x[1]&&x[3]&&BIB_GESTOS.includes(x[2])))),"explorar: suceso incompleto o repetido");
console.assert(EVENTOS.every(s=>s.anuncia&&s.pone&&s.cuando.dura>0&&s.pasa&&s.pasa[0]&&!(s.pasa[1]||{}).flag&&(!(s.pasa[1]||{}).mundo||MUNDO[s.pasa[1].mundo])&&(s.criaturas||[]).every(c=>ESPECIES[c.especie]&&c.area.length===4)),"explorar: evento incompleto");
