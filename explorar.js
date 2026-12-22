// Explorar abre historias (cualquier aldea). Tres campos opcionales de la ficha de cada aldea, todos con datos (se carga después de los contenidos aldeas/<id>-*.js):
// hallazgos: [{id, mapa, tipo, x, y, nivel, tema, cita, pregunta, cuenta:[líneas al encontrarlo], ya:"texto después", da:[[objeto,n]], cobre, pista:"rumor que lleva hasta él", hasta:[marcas con las que ese rumor ya no se cuenta], dicen:{npc:[[condición o 0, frase, gesto, frase al repetir]]}}]
//   Se pone sobre el objeto del mapa de ese tipo más cercano a (x, y) que no tenga ya otro uso. Se encuentra una vez y vale para todo el grupo: deja la marca hallo_<id>.
//   «dicen» añade el tema a «Hablar de un tema» de esos vecinos, con las mismas reglas que TEMAS_VIVOS (conversaciones.js).
// explora: {historia: [claves]}. Con una sola clave cumplida la historia se abre sin esperar días ni pedir confianza (salvo que le caigas mal a ese vecino).
//   Una clave es un hallazgo, «mapa:<id>» (has estado allí) o cualquier marca de historia. Lo que la historia exige aparte (jefe, encargo, nivel) se mantiene. La usa historiaLista (combate.js).
// cambios: [{mundo, mapa, tipo, x, y, texto}]. Cuando el pueblo tiene ese cambio (H.mundo), el objeto aparece en el mapa al entrar.
// Reglas: no cambiar ni borrar un id publicado.
const HALLAZGOS=Object.values(ALDEAS).flatMap(A=>A.hallazgos||[]),CAMBIOS=Object.values(ALDEAS).flatMap(A=>A.cambios||[]),EXPLORA=juntarAldeas("explora");
const hallazgoPor=u=>u&&u.startsWith("hallo_")?HALLAZGOS.find(h=>"hallo_"+h.id===u):undefined;
const hallado=(E,h)=>!!(E&&E.hist&&E.hist.flags&&E.hist.flags["hallo_"+h.id]);
const hallazgoPend=(E,o)=>{const h=hallazgoPor(o.usar);return!!h&&!hallado(E,h)}; // para el brillo del mapa
// Rumores que llevan a lo que falta por encontrar cerca de tu nivel (dos como mucho).
const hallazgoRumores=E=>HALLAZGOS.filter(h=>h.pista&&aldeaDeMapa(h.mapa)===ALDEA.id&&!hallado(E,h)&&h.nivel<=E.pj.nivel+1&&!(h.hasta||[]).some(f=>E.hist&&E.hist.flags[f])).slice(-2).map(h=>h.pista);
const nombreCorto=id=>NPCS[id].corto||NPCS[id].nombre.split(" ")[0];
const hallazgoLista=E=>HALLAZGOS.filter(h=>hallado(E,h)).map(h=>({tema:h.tema,lugar:MAPAS[h.mapa].nombre,con:Object.keys(h.dicen||{}).map(nombreCorto)}));
// Deja en el mapa los objetos que tocan según los cambios del pueblo de esta partida. Se llama antes de entrar.
function cambiosMapa(E,id,solidosDe){const M=MAPAS[id];if(!M)return;
 const tapado=(x,y)=>!M.suelo[y]||!M.suelo[y][x]||[...(M.puertas||[]),...(M.npcs||[])].some(p=>p.x===x&&p.y===y)||M.objs.some(o=>!o.cambio&&solidosDe(o).some(([a,b])=>a===x&&b===y)); // en un mapa editado puede no haber sitio
 const son=CAMBIOS.filter(c=>c.mapa===id&&E.hist&&E.hist.mundo&&E.hist.mundo[c.mundo]&&!tapado(c.x,c.y)),hay=M.objs.filter(o=>o.cambio);
 if(son.length===hay.length&&hay.every(o=>son.includes(o.cambio)))return;
 M.objs=M.objs.filter(o=>!o.cambio);son.forEach(c=>obj(M,c.tipo,c.x,c.y,{texto:c.texto,cambio:c}));M.listo=0}
{const ponerHallazgos=()=>HALLAZGOS.forEach(h=>{const M=MAPAS[h.mapa],u="hallo_"+h.id;if(!M||M.objs.some(o=>o.usar===u))return;const lejos=o=>Math.abs(o.x-h.x)+Math.abs(o.y-h.y);
  const o=M.objs.filter(o=>o.tipo===h.tipo&&!o.usar).sort((a,b)=>lejos(a)-lejos(b))[0];if(o){o.usar=u;o.texto=h.ya}else console.warn("explorar: no hay sitio para el hallazgo "+h.id)});
 ponerHallazgos();{const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();ponerHallazgos()}} // también sobre los mapas del editor
 HALLAZGOS.forEach(h=>Object.entries(h.dicen||{}).forEach(([npc,v])=>(TEMAS_VIVOS[npc]=TEMAS_VIVOS[npc]||[]).push({id:"h_"+h.id,tema:h.tema,cita:h.cita,pregunta:h.pregunta,si:S=>!!S.flags["hallo_"+h.id],v})));
 const ue=window.usarExtra;window.usarExtra=(o,c)=>{const h=hallazgoPor(o.usar);if(!h)return ue?ue(o,c):undefined;
  if(hallado(c.E,h))return c.aviso(h.ya,1);c.E.hist.flags["hallo_"+h.id]=1;c.pasar(c.TIEMPO.charla);if(h.cobre)c.E.pj.cobre+=h.cobre;
  const con=Object.keys(h.dicen||{}).map(nombreCorto);c.evento(`${c.E.pj.nombre} encontró algo en ${MAPAS[h.mapa].nombre}: ${h.tema.charAt(0).toLowerCase()+h.tema.slice(1)}.`);
  return c.contarZona([...h.cuenta,...(h.da||[]).map(([id,n])=>c.darZona(consumible(id,n))),...(h.cobre?[`Recibes ${dinero(h.cobre)}.`]:[]),...(con.length?[`Quizá alguien del pueblo sepa algo: ${con.join(", ")}.`]:[])])}}
console.assert(HALLAZGOS.every(h=>MAPAS[h.mapa]&&h.ya&&h.cuenta&&Object.entries(h.dicen||{}).every(([n,v])=>NPCS[n]&&!v[v.length-1][0]&&v.every(x=>x[1]&&x[3]&&BIB_GESTOS.includes(x[2])))),"explorar: hallazgo incompleto");
console.assert(Object.keys(EXPLORA).every(id=>HISTORIAS.some(b=>b.id===id)),"explorar: historia que no existe");
console.assert(CAMBIOS.every(c=>MUNDO[c.mundo]&&MAPAS[c.mapa]),"explorar: cambio sin mapa o sin texto");
