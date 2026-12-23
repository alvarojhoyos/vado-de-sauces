// Explorar abre historias (cualquier aldea). Cuatro campos opcionales de la ficha de cada aldea, todos con datos (se carga después de los contenidos aldeas/<id>-*.js):
// hallazgos: [{id, mapa, tipo, x, y, nivel, tema, cita, pregunta, cuenta:[líneas al encontrarlo], ya:"texto después", da:[[objeto,n]], cobre, pista:"rumor que lleva hasta él", hasta:[marcas con las que ese rumor ya no se cuenta], dicen:{npc:[[condición o 0, frase, gesto, frase al repetir]]}}]
//   Se pone sobre el objeto del mapa de ese tipo más cercano a (x, y) que no tenga ya otro uso. Cada jugador encuentra los suyos (marca hallo_<id>, personal); lo que hay de valor (da, cobre) es del primero que llega.
//   «dicen» añade el tema a «Hablar de un tema» de esos vecinos, con las mismas reglas que TEMAS_VIVOS (conversaciones.js).
// explora: {historia: [claves]}. Con una sola clave cumplida la historia se abre sin esperar días ni pedir confianza (salvo que le caigas mal a ese vecino).
//   Una clave es un hallazgo, «mapa:<id>» (has estado allí) o cualquier marca de historia. Lo que la historia exige aparte (jefe, encargo, nivel) se mantiene. La usa historiaLista (combate.js).
// cambios: [{mundo, mapa, tipo, x, y, texto}]. Cuando el pueblo tiene ese cambio (H.mundo), el objeto aparece en el mapa al entrar.
// sucesos: historias pequeñas de una zona, con una elección que no se deshace. Se tocan en un objeto del mapa, como los hallazgos.
//   [{id, mapa, tipo, x, y, nivel, tema, cita, pregunta, pista, dicen (como en hallazgos), cuenta:[líneas], op:[[botón, efecto, "qué pasa", condición S=>… opcional]], ya:"texto al volver" o [[marca | S=>… | 0, texto]],
//     req:[hallazgos, sucesos o marcas que deben cumplirse todos], si:S=>…, hasta:[marcas con las que ya no ocurre], antes:"texto del objeto mientras no toca",
//     pone:1 (el objeto lo pone el suceso; se va al resolverse, salvo queda:1 o queda:"marca"), despues:[[marca, días, "texto", efecto]]}]
//   El efecto es el de HISTORIAS (rel, flag, mundo, oro, dar, enc, evento, quitar, xp) y además combate:[especie, n], que empieza al cerrar el texto, y de:"vecino" (quien paga el encargo). Cada opción lleva su flag.
//   Marcas que deja: suc_<id>, la flag elegida, suc_<id>_gana al vencer su combate y suc_<id>_ok al cumplir su encargo. Todas sirven en «despues», en «dicen» y en las condiciones de otras historias.
//   En red decide quien lo abre primero y vale para todos; el dinero, los objetos y el aprecio son de quien decidió. Los demás se enteran al pasar por el sitio, y desde entonces siguen la subtrama.
// Reglas: no cambiar ni borrar un id publicado.
const HALLAZGOS=Object.values(ALDEAS).flatMap(A=>A.hallazgos||[]),CAMBIOS=Object.values(ALDEAS).flatMap(A=>A.cambios||[]),EXPLORA=juntarAldeas("explora"),SUCESOS=Object.values(ALDEAS).flatMap(A=>A.sucesos||[]);
const hallazgoPor=u=>u&&u.startsWith("hallo_")?HALLAZGOS.find(h=>"hallo_"+h.id===u):undefined;
const hallado=(E,h)=>!!(E&&E.hist&&E.hist.flags&&E.hist.flags["hallo_"+h.id]);
const hallazgoPend=(E,o)=>{const h=hallazgoPor(o.usar);return!!h&&!hallado(E,h)}; // para el brillo del mapa
const sucesoPor=u=>u&&u.startsWith("suc_")?SUCESOS.find(h=>"suc_"+h.id===u):undefined;
// ---- subtramas de cada jugador, consecuencias de todos ----
// H.hechas y H.flags cuentan lo que ya ocurrió en el mundo; en red, H.viv dice qué historias y sucesos ha vivido este jugador. Solo o sin H.viv, es lo mismo.
const vivido=(E,k)=>{const H=E&&E.hist;return!!H&&(E.multi&&H.viv?!!H.viv[k]:!!(H.hechas[k]||H.flags[k]))};
// Qué historia o suceso deja cada marca. Se arma al usarse, con las historias de todas las aldeas ya cargadas.
let origenes=null;
const origenDe=f=>{if(!origenes){origenes={};const de=(f,id)=>f&&(origenes[f]=origenes[f]||[]).push(id);
  HISTORIAS.forEach(b=>{[b.alCumplir,...Object.values(b.esc).flatMap(n=>(n.op||[]).map(o=>o[1]))].forEach(ef=>ef&&de(ef.flag,b.id));["_ok","_fallo"].forEach(x=>de(b.id+x,b.id))});
  SUCESOS.forEach(s=>{const u="suc_"+s.id;[u,u+"_ok",u+"_fallo",u+"_gana",...s.op.map(o=>o[1].flag),...(s.despues||[]).map(d=>d[3]&&d[3].flag)].forEach(f=>de(f,u))})}return origenes[f]};
// El estado visto por este jugador: no cuentan las marcas de lo que decidió otro y él todavía no ha vivido.
const estadoMio=S=>S.vive?{...S,flags:Object.fromEntries(Object.entries(S.flags).filter(([f])=>{const o=origenDe(f);return!o||o.some(S.vive)})),hecha:S.vive,eligio:(id,t)=>S.vive(id)&&S.eligio(id,t)}:S;
// Como si yo ya hubiera explorado y hecho todo lo mío: si ni así toca, es que el mundo ya cambió y esa escena no puede vivirse.
const estadoPleno=S=>({...S,nivel:Infinity,grupo:Infinity,dia:Infinity,etapa:Infinity,min:Infinity,combates:Infinity,noche:Infinity,oro:Infinity,gremio:true,hechas:{includes:()=>true},rel:()=>Infinity,mat:()=>Infinity,fue:()=>true,tiene:()=>Infinity,
 flags:{...S.flags,...Object.fromEntries(HALLAZGOS.map(h=>["hallo_"+h.id,1]))}});
// ¿Puede ocurrir ahora? S = estado de la partida (histEstado). Un jefe vencido vale para todos (S.cayo). Lo que se exige debe haberlo vivido este jugador; lo que lo impide mira el mundo entero.
const sucesoReq=(s,M)=>(s.req||[]).every(k=>M.flags[k]||M.flags["hallo_"+k]||M.flags["suc_"+k]);
const sucesoToca=(s,S0)=>{const S=S0.cayo?{...S0,vencido:S0.cayo}:S0,f=S.flags,M=estadoMio(S);return!f["suc_"+s.id]&&!(s.hasta||[]).some(k=>f[k])&&sucesoReq(s,M)&&(!s.si||!!s.si(S)&&!!s.si(M))};
// Lo decidió otro jugador y a mí me falta enterarme.
const sucesoAjeno=(s,S)=>!!(S.flags["suc_"+s.id]&&S.vive&&!S.vive("suc_"+s.id)&&sucesoReq(s,estadoMio(S)));
const sucesoYa=(s,S)=>typeof s.ya==="string"?s.ya:(s.ya.find(([c])=>!c||(typeof c==="function"?c(S):S.flags[c]))||["",""])[1];
// Consecuencias que ya tocan: [clave, texto, efecto]. vistas = claves ya contadas en esta partida; dia(suceso) = día en que se decidió.
const sucesoDespues=(S,vistas,dia)=>SUCESOS.filter(s=>S.vive("suc_"+s.id)).flatMap(s=>(s.despues||[]).map(([m,d,t,ef],i)=>({k:s.id+":"+i,t,ef,s,toca:S.flags[m]&&S.dia>=dia(s)+d}))).filter(x=>x.toca&&!vistas[x.k]);
const sucesoLista=E=>SUCESOS.filter(s=>vivido(E,"suc_"+s.id)).map(s=>({tema:s.tema,lugar:MAPAS[s.mapa].nombre,que:((E.hist.sucesos||{})[s.id]||{}).que||""}));
// Rumores que llevan a lo que falta por encontrar cerca de tu nivel (dos como mucho).
const hallazgoRumores=(E,S)=>{const cerca=l=>l.filter(h=>h.pista&&aldeaDeMapa(h.mapa)===ALDEA.id&&h.nivel<=E.pj.nivel+1).slice(-2).map(h=>h.pista);
 return[...cerca(HALLAZGOS.filter(h=>!hallado(E,h)&&!(h.hasta||[]).some(f=>E.hist&&E.hist.flags[f]))),...(S?cerca(SUCESOS.filter(s=>sucesoToca(s,S))):[])]};
const nombreCorto=id=>NPCS[id].corto||NPCS[id].nombre.split(" ")[0];
const hallazgoLista=E=>HALLAZGOS.filter(h=>hallado(E,h)).map(h=>({tema:h.tema,lugar:MAPAS[h.mapa].nombre,con:Object.keys(h.dicen||{}).map(nombreCorto)}));
// Deja en el mapa los objetos que tocan según los cambios del pueblo de esta partida. Se llama antes de entrar.
function cambiosMapa(E,id,solidosDe,S){const M=MAPAS[id];if(!M)return;
 const tapado=(x,y)=>!M.suelo[y]||!M.suelo[y][x]||[...(M.puertas||[]),...(M.npcs||[])].some(p=>p.x===x&&p.y===y)||M.objs.some(o=>!o.cambio&&solidosDe(o).some(([a,b])=>a===x&&b===y)); // en un mapa editado puede no haber sitio
 const puesto=s=>s.pone&&s.mapa===id&&S&&(S.flags["suc_"+s.id]?sucesoAjeno(s,S)||s.queda&&(s.queda===1||S.flags[s.queda]):sucesoToca(s,S));
 const son=[...CAMBIOS.filter(c=>c.mapa===id&&E.hist&&E.hist.mundo&&E.hist.mundo[c.mundo]),...SUCESOS.filter(puesto)].filter(c=>!tapado(c.x,c.y)),hay=M.objs.filter(o=>o.cambio);
 if(son.length===hay.length&&hay.every(o=>son.includes(o.cambio)))return;
 M.objs=M.objs.filter(o=>!o.cambio);son.forEach(c=>obj(M,c.tipo,c.x,c.y,c.cuenta?{texto:c.tema,usar:"suc_"+c.id,cambio:c}:{texto:c.texto,cambio:c}));M.listo=0}
{const ponerHallazgos=()=>[...HALLAZGOS.map(h=>[h,"hallo_"]),...SUCESOS.filter(s=>!s.pone).map(s=>[s,"suc_"])].forEach(([h,pre])=>{const M=MAPAS[h.mapa],u=pre+h.id;if(!M||M.objs.some(o=>o.usar===u))return;const lejos=o=>Math.abs(o.x-h.x)+Math.abs(o.y-h.y);
  const o=M.objs.filter(o=>o.tipo===h.tipo&&!o.usar).sort((a,b)=>lejos(a)-lejos(b))[0];if(o){o.usar=u;o.texto=pre==="suc_"?h.antes||o.texto||"Nada fuera de lo normal.":h.ya}else console.warn("explorar: no hay sitio para "+u)});
 ponerHallazgos();{const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();ponerHallazgos()}} // también sobre los mapas del editor
 [[HALLAZGOS,"h_",h=>S=>!!S.flags["hallo_"+h.id]],[SUCESOS,"s_",h=>S=>S.vive?S.vive("suc_"+h.id):!!S.flags["suc_"+h.id]]].forEach(([l,p,si])=>l.forEach(h=>Object.entries(h.dicen||{}).forEach(([npc,v])=>(TEMAS_VIVOS[npc]=TEMAS_VIVOS[npc]||[]).push({id:p+h.id,tema:h.tema,cita:h.cita,pregunta:h.pregunta,si:si(h),v}))));
 const ue=window.usarExtra;window.usarExtra=(o,c)=>{const h=hallazgoPor(o.usar);if(!h)return ue?ue(o,c):undefined;
  if(hallado(c.E,h))return c.aviso(h.ya,1);c.E.hist.flags["hallo_"+h.id]=1;c.pasar(c.TIEMPO.charla);const mio=!(h.da||h.cobre)||c.unico();if(h.cobre&&mio)c.E.pj.cobre+=h.cobre;
  const con=Object.keys(h.dicen||{}).map(nombreCorto);c.evento(`${c.E.pj.nombre} encontró algo en ${MAPAS[h.mapa].nombre}: ${h.tema.charAt(0).toLowerCase()+h.tema.slice(1)}.`);
  return c.contarZona([...h.cuenta,...(mio?[...(h.da||[]).map(([id,n])=>c.darZona(consumible(id,n))),...(h.cobre?[`Recibes ${dinero(h.cobre)}.`]:[])]:["Lo que había de valor ya se lo llevó un compañero."]),...(con.length?[`Quizá alguien del pueblo sepa algo: ${con.join(", ")}.`]:[])])}}
console.assert(HALLAZGOS.every(h=>MAPAS[h.mapa]&&h.ya&&h.cuenta&&Object.entries(h.dicen||{}).every(([n,v])=>NPCS[n]&&!v[v.length-1][0]&&v.every(x=>x[1]&&x[3]&&BIB_GESTOS.includes(x[2])))),"explorar: hallazgo incompleto");
console.assert(Object.keys(EXPLORA).every(id=>HISTORIAS.some(b=>b.id===id)),"explorar: historia que no existe");
console.assert(CAMBIOS.every(c=>MUNDO[c.mundo]&&MAPAS[c.mapa]),"explorar: cambio sin mapa o sin texto");
console.assert(new Set(SUCESOS.map(s=>s.id)).size===SUCESOS.length&&SUCESOS.every(s=>MAPAS[s.mapa]&&s.tema&&s.cuenta&&s.ya&&(!s.dicen||s.cita&&s.pregunta)&&s.op.every(([t,ef,q])=>t&&ef.flag&&q&&(!ef.mundo||MUNDO[ef.mundo])&&(!ef.enc||NPCS[ef.de])&&(!ef.combate||ESPECIES[ef.combate[0]]))
 &&(s.despues||[]).every(([m,d,t,ef])=>m&&d>=0&&t&&(!ef||!ef.mundo||MUNDO[ef.mundo]))&&Object.entries(s.dicen||{}).every(([n,v])=>NPCS[n]&&!v[v.length-1][0]&&v.every(x=>x[1]&&x[3]&&BIB_GESTOS.includes(x[2])))),"explorar: suceso incompleto o repetido");
