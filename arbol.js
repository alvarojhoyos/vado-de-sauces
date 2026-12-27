// Árbol de habilidades en forma de sauce (T34) y subclase por estilo de juego, sin IA (T05).
// Arriba van las reglas puras (pasivas, rasgo en combate, elección de subclase); abajo, el dibujo de la pestaña Habilidades.

// ---------- pasivas ----------
// Pasivas de clase: [id, nivel, nombre, efecto]. El efecto usa las mismas claves que el rasgo de subclase (rz en combate.js):
// crit (puntos de crítico), dmg / dmgFis / vsJefe (fracción de daño extra), recibe / recibeMag / evade (en %), cura y oro (fracción).
const PASIVAS={
 barbaro:[["piel_curtida",4,"Piel curtida",{recibe:-10}],["sangre_en_el_ojo",8,"Sangre en el ojo",{crit:5}]],
 guerrero:[["brazo_templado",4,"Brazo templado",{dmgFis:.05}],["hombro_de_muro",8,"Hombro de muro",{recibe:-8}]],
 monje:[["respiracion_honda",4,"Respiración honda",{evade:5}],["nudillo_de_cana",8,"Nudillo de caña",{dmgFis:.05}]],
 picaro:[["bolsillo_hondo",4,"Bolsillo hondo",{oro:.1}],["ojo_de_rendija",8,"Ojo de rendija",{crit:5}]],
 custodio:[["raiz_en_el_suelo",4,"Raíz en el suelo",{recibe:-5}],["paciencia_de_piedra",8,"Paciencia de piedra",{recibeMag:-10}]],
 bardo:[["voz_que_cura",4,"Voz que cura",{cura:.1}],["compas",8,"Compás",{evade:8}]],
 brujo:[["marca_del_trato",4,"Marca del trato",{dmg:.05}],["piel_de_humo",8,"Piel de humo",{recibe:-12}]],
 clerigo:[["manos_tibias",4,"Manos tibias",{cura:.1}],["fe_de_cirio",8,"Fe de cirio",{recibeMag:-10}]],
 druida:[["corteza",4,"Corteza",{recibe:-5}],["savia",8,"Savia",{cura:.1}]],
 hechicero:[["pulso_de_brasa",4,"Pulso de brasa",{dmg:.05}],["chispa_suelta",8,"Chispa suelta",{crit:5}]],
 mago:[["tinta_firme",4,"Tinta firme",{dmg:.05}],["glosa_de_guarda",8,"Glosa de guarda",{recibeMag:-10}]],
 paladin:[["palabra_dada",4,"Palabra dada",{recibe:-5}],["brazo_bendito",8,"Brazo bendito",{vsJefe:.1}]],
 explorador:[["pulso_de_rastro",4,"Pulso de rastro",{crit:5}],["paso_sin_ruido",8,"Paso sin ruido",{evade:5}]]};
const PAS_PTS=2;
// Las pasivas también tienen tres rangos: +30 % y +60 % de su efecto (en puntos enteros). «Último en pie» deja más Vida.
function pasRango(rz,rg=1){const f=1+.3*(Math.min(RANGO_MAX,rg)-1);return Object.fromEntries(Object.entries(rz).map(([k,v])=>[k,k==="enPie"?rg:typeof v!=="number"?v:Math.abs(v)<1?Math.round(v*f*100)/100:Math.round(v*f)]))}
const enPieVida=(rg,max)=>rg>1?Math.max(1,Math.round(max*.1*(rg-1))):1;
// «Camino afianzado»: rasgo de subclase +50 % desde el nivel 15, por 3 puntos (+65 % y +80 % en los rangos II y III).
const AFIANZA={id:"afianzado",n:15,pts:3,f:.5};
const afianzaF=rg=>rg?pasRango({f:AFIANZA.f},rg).f:0;
const pct=x=>Math.round(Math.abs(x)*(Math.abs(x)<1?100:1));
function pasDesc(rz){const T={crit:v=>`+${coma(v)} puntos de probabilidad de crítico`,dmg:v=>`+${pct(v)} % de daño`,dmgFis:v=>`+${pct(v)} % de daño físico`,vsJefe:v=>`+${pct(v)} % de daño contra élites y jefes`,
  recibe:v=>`Recibes un ${pct(v)} % menos de daño`,recibeMag:v=>`Recibes un ${pct(v)} % menos de daño mágico`,evade:v=>`Los enemigos tienen −${coma(v)} % de acierto contra ti`,cura:v=>`Tus curaciones curan un ${pct(v)} % más`,oro:v=>`+${pct(v)} % de dinero del botín`,
  matarCura:v=>`Al derrotar a un enemigo recuperas un ${pct(v)} % de tu Vida`,matarEscudo:v=>`Al derrotar a un enemigo ganas un escudo (Poder ${Math.round(v)})`,
  enPie:v=>`Una vez por combate, quedas con ${v>1?`un ${10*(v-1)} % de tu Vida`:"1 de Vida"} en vez de caer`,noche:v=>`Entre las 00:00 y las 04:00 haces +${pct(v)} % de daño y no sufres la Flojera`,forja:v=>`+${v} a tus pruebas de Herrería`};
 return Object.entries(rz).filter(([k])=>T[k]).map(([k,v])=>T[k](v)).join("; ")}
// Rasgo total del personaje en combate: subclase (+50 % si está afianzada) más sus pasivas de clase.
function rzPJ(pj){const r={},pas=pj.pas||{},add=(o,f)=>{for(const k in o)if(typeof o[k]==="number")r[k]=(r[k]||0)+o[k]*f};
 const s=SUBRASGO[pj.subclase];if(s)add(s,1+afianzaF(pas[AFIANZA.id]));
 (PASIVAS[pj.clase]||[]).forEach(([id,,,rz])=>{if(pas[id])add(pasRango(rz,pas[id]),1)});return r}
// Sirve para aprender y para subir de rango, también en las pasivas de códice (que se aprenden con gastarCodice).
function precioPasiva(pj,id){const r=(pj.pas||{})[id]||0,cp=typeof CPAS!=="undefined"&&CPAS[id];if(r>=RANGO_MAX||cp&&!r)return null;
 const cl=(PASIVAS[pj.clase]||[]).find(x=>x[0]===id),[n,pts]=id===AFIANZA.id&&pj.subclase?[AFIANZA.n,AFIANZA.pts]:cp?[1,RAR_PTS[cp.r]]:cl?[cl[1],PAS_PTS]:[];
 return n?{pts:pts*(r===2?2:1),nivel:n+[0,1,3][r]}:null}
function gastarPasiva(pj,id){const p=precioPasiva(pj,id);if(!p)return"No disponible.";if(pj.nivel<p.nivel)return`Necesitas nivel ${p.nivel}.`;if(pj.puntosHab<p.pts)return"No tienes puntos suficientes.";
 pj.puntosHab-=p.pts;pj.pas=pj.pas||{};pj.pas[id]=(pj.pas[id]||0)+1;return null}

// ---------- subclase por estilo (T05) ----------
// Desde el nivel 10, la primera vez que llegas a cada nivel: 25 % en el 10 y +7,5 puntos por nivel, segura en el 20.
const probSubclase=n=>n<10?0:Math.min(1,.25+.075*(n-10));
// Cuánto de cada estilo tiene un jugador corriente. La métrica se divide por esto, para que atacar (lo más común) no gane siempre.
const EST_BASE={agr:.7,basico:.5,apoyo:.1,control:.1,area:.1,magia:.3,defensa:.1,objetos:.05,huida:.1,noche:.2,jefes:.1,social:.3,encargos:.5};
// Qué estilo pesa en cada subclase (sale de su «se asigna si»). Empate: gana la primera de la lista de su clase.
const REGLA_SUB={
 "Sangre Caliente":{agr:1,basico:1},"Pelaje del Oso":{apoyo:1,defensa:1},
 "Primer Brazo":{jefes:1,basico:1},"Veterano de Frontera":{control:1,area:1},"Espada Letrada":{magia:2,social:.5},
 "Palma Mansa":{basico:1,defensa:.5},"Senda del Cañaveral":{noche:1,huida:1},"Los Cuatro Vientos":{area:1,magia:1},
 "Rapiñero":{objetos:1,encargos:.5},"Cuchillo de Noche":{noche:1,agr:1},"Charlatán":{social:1,magia:1},
 "Baluarte":{defensa:1,apoyo:1},"Atalaya":{noche:1,encargos:1},
 "Juglar de Archivo":{social:1,encargos:1},"Juglar de Estandarte":{apoyo:1,agr:.5},
 "Pacto de la Niebla":{social:1,control:1},"Pacto de la Ceniza":{agr:1,basico:.5},"Pacto del Pozo":{noche:1,control:.5},
 "Llama del Hogar":{apoyo:2},"Cosecha":{area:1,encargos:.5},"Memoria":{social:1,control:.5},"Crecida":{jefes:1,area:.5},"Vigilia Armada":{basico:1,defensa:.5},
 "Cercado de Piedra":{apoyo:1,control:1},"Cercado de la Luna":{agr:1,noche:1},
 "Sangre de Brasa":{agr:1,area:1},"Don Desbocado":{magia:1,huida:.5},
 "Escuela de la Guarda":{defensa:1,apoyo:1},"Escuela de la Llamada":{objetos:1,area:.5},"Escuela del Presagio":{huida:1,encargos:.5},"Escuela del Embeleso":{social:1,control:1},
 "Escuela del Estallido":{agr:2},"Escuela del Espejismo":{huida:1,control:.5},"Escuela de la Ceniza":{noche:1,jefes:.5},"Escuela del Crisol":{objetos:1.5},
 "Juramento de la Llama":{apoyo:1,encargos:1},"Juramento del Sauce":{social:1,apoyo:.5},"Juramento de Deuda":{jefes:1,agr:1},
 "Montero":{jefes:2},"Pastor de Fieras":{control:1,social:.5}};
// t = E.estilo (contadores), enc = encargos y misiones cumplidos. Devuelve cada métrica como fracción (0 a 1).
function metricasEstilo(t,nivel,enc){const a=t.acc||{},h=t.hab||{},sum=o=>Object.values(o).reduce((s,x)=>s+x,0);
 const d={dano:0,apoyo:0,control:0,area:0,magia:0};
 for(const[id,n]of Object.entries(h)){const x=HAB[id];if(!x)continue;if(x.p)d.dano+=n;if(x.cura||x.escudo||x.protege||x.anima||x.presteza||(x.mej&&!x.p))d.apoyo+=n;if(x.est)d.control+=n;if(x.todos)d.area+=n;if(x.g==="mana")d.magia+=n}
 const usos=Math.max(1,sum(a),sum(h)),cb=Math.max(1,t.combates||0),ch=t.charlas||0;
 return{agr:((a.atacar||0)+d.dano)/usos,basico:(a.atacar||0)/usos,apoyo:d.apoyo/usos,control:d.control/usos,area:d.area/usos,magia:d.magia/usos,
  defensa:(a.defender||0)/usos,objetos:(a.objeto||0)/usos,huida:(t.huidas||0)/cb,noche:(t.noche||0)/cb,jefes:(t.jefes||0)/cb,
  social:ch/Math.max(1,ch+(t.combates||0)),encargos:Math.min(1,enc/Math.max(1,nivel))}}
function elegirSubclase(clase,m){let mejor=null,top=-1;
 for(const[nom]of SUBCLASES[clase]||[]){const r=REGLA_SUB[nom]||{};let s=0;for(const k in r)s+=r[k]*(m[k]||0)/EST_BASE[k];if(s>top){top=s;mejor=nom}}
 return mejor}
// Autocomprobación de la cuenta (sale en la consola si algo no cuadra).
console.assert(probSubclase(9)===0&&probSubclase(10)===.25&&Math.abs(probSubclase(15)-.625)<1e-9&&probSubclase(20)===1&&probSubclase(30)===1,"T05: probabilidad de subclase");
console.assert(Object.values(SUBCLASES).flat().every(([n])=>REGLA_SUB[n]),"T05: subclase sin regla de estilo");

// ---------- dibujo del sauce (pestaña Habilidades) ----------
let selArbol=null,U; // U: ayudas de juego.js (esc, iconoHab, objArte), que viven dentro de su ámbito
const ROM=["","I","II","III","✦"]; // ✦ = evolucionada (evoluciones.js)
// Hojas de cada rama. estado: tiene | puede (hay nivel y puntos) | abierta (hay nivel, faltan puntos) | sellada (aún no brota) | dormida (rama sin abrir).
function hojasArbol(pj){const pas=pj.pas||{},hoja=(o)=>o,lv=pj.nivel,pts=pj.puntosHab;
 const deHab=id=>{const h=HAB[id],rg=pj.hab[id],pr=precioRango(pj,id);
  if(rg)return hoja({k:"h:"+id,id,tipo:"hab",estado:"tiene",rg,n:h.n||1,pr});
  if(!pr)return hoja({k:"h:"+id,id,tipo:"hab",estado:"sellada",n:h.n||1});
  return hoja({k:"h:"+id,id,tipo:"hab",estado:lv<(h.n||1)?"sellada":pts>=pr.pts?"puede":"abierta",n:h.n||1,pr})};
 const dePas=(id,n,nombre,rz)=>{const pr=precioPasiva(pj,id);return hoja({k:"p:"+id,id,tipo:"pas",nombre,rz,n,pr,rg:pas[id],estado:pas[id]?"tiene":!pr||lv<n?"sellada":pts>=pr.pts?"puede":"abierta"})};
 // Clase: habilidades de clase y sus pasivas, por nivel.
 const clase=[...Object.keys(HAB).filter(id=>HAB[id].c===pj.clase&&!HAB[id].sub).map(deHab),...(PASIVAS[pj.clase]||[]).map(p=>dePas(...p))].sort((a,b)=>a.n-b.n);
 // Subclase: rasgo, habilidad y camino afianzado; luego la hoja que brota más allá del Valle (evolución de nivel 60).
 let sub;const lejos=[60].map(n=>({k:"s:lejos"+n,tipo:"lejos",estado:"sellada",n}));
 if(pj.subclase){const s=(SUBCLASES[pj.clase]||[]).find(x=>x[0]===pj.subclase)||[];
  sub=[{k:"s:rasgo",tipo:"rasgo",estado:"tiene",n:10,nombre:pj.subclase,texto:s[2]||""},deHab(SUBRASGO[pj.subclase].hab),dePas(AFIANZA.id,AFIANZA.n,"Camino afianzado",SUBRASGO[pj.subclase]),...lejos]}
 else sub=[{k:"s:rasgo",tipo:"rasgo",estado:"sellada",n:10},{k:"s:hab",tipo:"lejos",estado:"sellada",n:10},{k:"s:af",tipo:"lejos",estado:"sellada",n:AFIANZA.n},...lejos];
 // Códice (T39, codice.js): dormida hasta que se vincule uno; luego 3 ramas × 3 hojas que se abren en orden.
 const C=pj.codice&&typeof CODICES!=="undefined"&&CODICES[pj.codice.id];if(C)ajustarCodice(pj);
 const codice=C?C.hojas.map(id=>{const x=CPAS[id]||HAB[id],rg=(CPAS[id]?pas:pj.hab)[id],pr=rg?(CPAS[id]?precioPasiva:precioRango)(pj,id):precioCodice(pj,id);
   return{k:"c:"+id,id,cod:1,tipo:CPAS[id]?"pas":"hab",nombre:x.nombre,rz:CPAS[id]&&CPAS[id].rz,rama:x.rama,r:x.r,rg,pr,estado:rg?"tiene":pr.falta?"sellada":pts>=pr.pts?"puede":"abierta"}})
  :Array.from({length:9},(_,i)=>({k:"c:"+i,tipo:"codice",estado:"dormida"}));
 // Aprendidas: lo que no es de tu clase ni de tu subclase (talento, raza, Don Prestado, maestros, grimorios). Rama sin techo.
 const apr=Object.keys(pj.hab||{}).filter(id=>HAB[id]&&HAB[id].c!==pj.clase&&HAB[id].c!=="codice"&&!HAB[id].sub).map(deHab);apr.push({k:"a:mas",tipo:"mas",estado:"sellada"});
 return[{id:"subclase",nombre:"Subclase",sub:pj.subclase||"Camino sin revelar",hojas:sub},{id:"clase",nombre:"Clase",sub:CLASES[pj.clase].nombre,hojas:clase},
  {id:"codice",nombre:"Códice",sub:pj.codice?pj.codice.nombre:"Sin vincular",hojas:codice},{id:"aprendidas",nombre:"Aprendidas",sub:"Rama sin techo",hojas:apr}]}
const iconoPas=(nombre,rz)=>U.iconoHab(rz.recibe||rz.recibeMag||rz.evade?{nombre:"pas:"+nombre,mej:{def:1}}:rz.cura?{nombre:"pas:"+nombre,cura:1}:{nombre:"pas:"+nombre,anima:1});
function iconoHoja(x){if(x.tipo==="hab")return U.iconoHab(HAB[x.id]);if(x.tipo==="pas")return iconoPas(x.nombre,x.rz);if(x.tipo==="rasgo")return iconoPas(x.nombre,SUBRASGO[x.nombre]||{});return null}
// Texto de una pasiva en su rango. «Camino afianzado» dice cuánto suma al rasgo de la subclase.
const pasTxt=(x,rg=x.rg)=>x.id===AFIANZA.id?`Tu rasgo de subclase rinde un ${pct(afianzaF(rg||1))} % más: ${pasDesc(Object.fromEntries(Object.entries(x.rz).map(([k,v])=>[k,typeof v==="number"?Math.round(v*afianzaF(rg||1)*1e3)/1e3:v])))}`:pasDesc(pasRango(x.rz,rg||1));
// Pie común de toda hoja: qué gana en el siguiente rango y el botón para aprender o subir.
function ganaRango(pj,x){const h=HAB[x.id];return(h?cambiosRango(...[x.rg,x.rg+1].map(r=>habPartes(habRango(h,r),baseDe(pj),pj))):cambiosRango([pasTxt(x)],[pasTxt(x,x.rg+1)])).join("; ")}
function pieHoja(pj,x){const pr=x.pr,rg=x.rg;if(!pr)return`<p class="max">${rg>=EVO_RANGO?"Evolucionada":"Rango máximo"}</p>`;const evo=rg===RANGO_MAX,sube=evo?"Evolucionar":`Subir a rango ${ROM[rg+1]}`;const nv=pr.nivel&&pj.nivel<pr.nivel;
 return`${rg?`<p><b>${evo?`Al evolucionar a «${U.esc(EVO[x.id][0])}»`:`Al subir a rango ${ROM[rg+1]}`}:</b> ${U.esc(ganaRango(pj,x))}.${evo?` Pasa a costar ${costoHab(habRango(HAB[x.id],EVO_RANGO),pj.nivel)} (ahora ${costoHab(HAB[x.id],pj.nivel)}).`:""}</p>`:""}<button data-arb="${x.k}"${nv||pj.puntosHab<pr.pts?" disabled":""}>${rg?sube:"Aprender"} · ${pr.pts} punto${pr.pts>1?"s":""}${nv?`<small>desde nivel ${pr.nivel}</small>`:""}</button>`}
// Al pasar el ratón por una hoja que ya se conoce: nombre, qué hace y sus palabras clave (glosario.js).
function tipHoja(pj,x){if(!["tiene","puede","abierta"].includes(x.estado)||x.tipo==="mas"||x.tipo==="lejos")return"";const h=x.tipo==="hab"&&HAB[x.id],t=h?habDesc(habRango(h,x.rg),baseDe(pj),pj):x.tipo==="pas"?pasTxt(x):x.texto;
 return t?` data-tt="${U.esc(h?habRango(h,x.rg).nombre:x.nombre)}" data-td="${U.esc(t)}."`:""}
function detalleCodice(pj,x){const C=CODICES[pj.codice.id],h=HAB[x.id],pr=x.pr||{};
 const que=x.tipo==="pas"?`Pasiva · ${RAR_NOM[x.r]}`:`${h.g==="ene"?"Técnica · Energía":"Hechizo · Maná"} ${costoHab(h,pj.nivel)} · ${RAR_NOM[x.r]}`;
 const txt=x.tipo==="pas"?pasTxt(x):habDesc(habRango(h,x.rg),baseDe(pj),pj);
 const pie=pr.falta?`<p class="nota">Primero aprende ${U.esc((CPAS[pr.falta]||HAB[pr.falta]).nombre)}, la hoja anterior de esta rama.</p>`:pieHoja(pj,x);
 return`<h4>${U.esc(x.nombre)}${x.rg?" "+ROM[x.rg]:""}</h4><p class="nota">${U.esc(C.nombre)} · rama ${U.esc(x.rama)} · ${que}</p><p>${U.esc(txt)}.</p>${pie}`}
function detalleDormida(pj){const ls=typeof CODICES!=="undefined"?[...new Set(codicesEnBolsa(pj))]:[];
 return`<h4>Rama dormida</h4><p>Cuando vincules un códice, aquí brotarán sus habilidades: 3 ramas de 3 hojas. Solo puedes vincular uno, y es para siempre.</p>`+
  (ls.length?ls.map(cid=>{const c=CODICES[cid];return`<div class="talento"><b>${U.esc(c.nombre)}</b> <small>${RAR_LARGO[c.r]}</small><p>${U.esc(c.forma)}. Ramas: ${c.ramas.map(r=>U.esc(r[0])).join(", ")}. Combina bien con: ${U.esc(c.afin)}.</p><button data-vinc="${cid}">Vincular para siempre</button></div>`}).join("")
  :`<p class="nota">El Valle esconde 8 códices: algunos los guardan los jefes, otros te los confían vecinos que te aprecian, y alguno anda en malas manos.</p>`)}
function detalleHoja(pj,x){
 if(x.estado==="dormida")return detalleDormida(pj);
 if(x.cod)return detalleCodice(pj,x);
 if(x.tipo==="mas")return`<h4>Aún sin brotar</h4><p>Esta rama crece con lo que aprendas fuera de tu clase: maestros, grimorios y lo que te pase en el camino. No tiene techo.</p>`;
 if(x.estado==="sellada"&&x.tipo!=="hab"&&x.tipo!=="pas"||x.estado==="sellada"&&lv(pj)<x.n)return`<h4>Una hoja que aún no brota</h4><p>${x.n?`Se abre hacia el nivel ${x.n}.`:""}${x.k.startsWith("s:")&&!pj.subclase?" Tu camino se revela desde el nivel 10, según cómo juegues.":""}${x.n>20?" Más allá de lo que hoy se conoce del Valle.":""}</p>`;
 if(x.tipo==="rasgo")return`<h4>${U.esc(x.nombre)} · rasgo de subclase</h4><p>${U.esc(x.texto)}.${(pj.pas||{})[AFIANZA.id]?` Afianzado: +${pct(afianzaF(pj.pas[AFIANZA.id]))} %.`:""}</p><p class="nota">Pasiva: siempre activa. Mejora con la hoja «Camino afianzado», desde el nivel ${AFIANZA.n}.</p>`;
 if(x.tipo==="pas")return`<h4>${U.esc(x.nombre)}${x.rg?" "+ROM[x.rg]:""} · pasiva</h4><p>${U.esc(pasTxt(x))}.</p>${x.rg?`<p class="nota">Siempre activa.</p>`:""}${pieHoja(pj,x)}`;
 const h=habRango(HAB[x.id],x.rg);
 return`<h4>${U.esc(h.nombre)}${x.rg?" "+ROM[x.rg]:""}</h4><p class="nota">${h.g==="ene"?"Técnica · Energía":"Hechizo · Maná"} ${costoHab(h,pj.nivel)} · ${RAR_NOM[h.r]}</p><p>${U.esc(habDesc(h,baseDe(pj),pj))}.</p>${pieHoja(pj,x)}`}
const lv=pj=>pj.nivel;
// Dónde cuelga cada hoja en arte/arbol/sauce.png. rotulo: la punta de la rama [x,y] en %. hojas: [x,y,giro], de abajo arriba (ese es el orden
// que siguen las flechas: cada una más alta que la anterior); el giro apoya el rabillo en la madera con la punta hacia arriba. El árbol se ve 1,4 veces más ancho. Si cambia el dibujo del sauce, hay que volver a medirlas.
const RAMAS_SAUCE={
 subclase:{rotulo:[9.7,12.5],hojas:[[30.5,37.5,-80],[3.9,31.9,-95],[15.9,30.1,-45],[4.1,17,-45]]},
 clase:{rotulo:[35.3,1.2],hojas:[[43.4,27,-45],[28.9,21.9,-80],[39.6,20.7,-25],[45.5,16.9,5],[30.9,12.6,-45],[24.7,10.7,-65],[42.4,5.9,5],[36.6,5.7,-45]]},
 codice:{rotulo:[71.2,1.2],hojas:[[46.4,38.5,-80],[50.9,33.5,-45],[56.5,30.4,-25],[66.5,19.8,-25],[54.5,15.6,-95],[72.8,14.1,-25],[62.6,10.4,-10],[57.2,6.7,-45],[68,5.9,5]]},
 aprendidas:{rotulo:[90.3,15],hojas:[[62.6,40.7,-10],[73.9,38.4,5],[89.6,36.5,5],[68.8,36.3,-65],[78.6,32.9,-80],[84.3,31,-25],[73.6,28.5,-80],[88.7,24.8,-25],[94.9,23.7,5],[84.6,19.4,-80]]}};
// Código de color: cada hoja lleva el de la clase de la que viene; las del códice, uno propio.
const COLOR_CODICE="#f3e2b8",
// La hoja entera va teñida de su clase (arte/arbol/hoja_<clase>.png, herramientas/pintar_hojas.py).
 hojaClase=(pj,x)=>x.cod||x.tipo==="codice"?"codice":x.tipo==="hab"?(COLOR_DON[HAB[x.id].c]?HAB[x.id].c:""):x.k==="a:mas"?"":pj.clase,colorHoja=(pj,x)=>x.cod||x.tipo==="codice"?COLOR_CODICE:COLOR_DON[x.tipo==="hab"?HAB[x.id].c:x.k==="a:mas"?"":pj.clase]||"";
// Hoja a la que se pasa desde otra: arriba y abajo siguen la rama; izquierda y derecha van a la rama vecina, a la misma altura
// (o a su última hoja si es más corta). null si por ese lado no hay más. Lo usan las flechas del teclado y la cruceta (mando.js).
function hojaVecina(b,dir){const h=[...b.closest(".sauce-arbol").querySelectorAll(".hoja-h")],c=+b.dataset.col,f=+b.dataset.fila,
  de=n=>h.filter(x=>+x.dataset.col===n).sort((p,q)=>p.dataset.fila-q.dataset.fila);
 if(dir==="arriba"||dir==="abajo")return de(c)[f+(dir==="arriba"?1:-1)]||null;
 const v=de(c+(dir==="der"?1:-1));return v[Math.min(f,v.length-1)]||null}
// La hoja con el foco (flechas o mando) señala en sus vecinas la dirección que lleva a cada una.
const FLECHAS_HOJA={arriba:"▲",abajo:"▼",izq:"◀",der:"▶"};
if(typeof addEventListener==="function")addEventListener("focusin",e=>{const b=e.target;if(!b.matches||!b.matches(".hoja-h"))return;
 b.closest(".sauce-arbol").querySelectorAll("[data-va]").forEach(x=>delete x.dataset.va);
 for(const d in FLECHAS_HOJA){const n=hojaVecina(b,d);if(n)n.dataset.va=FLECHAS_HOJA[d]}});
// Teclado: las flechas recorren las hojas y Enter pasa al botón de aprender o subir. El mando mueve el foco él mismo.
if(typeof addEventListener==="function")addEventListener("keydown",e=>{const d={ArrowUp:"arriba",ArrowDown:"abajo",ArrowLeft:"izq",ArrowRight:"der"}[e.code];
 if(!d&&e.code!=="Enter"||e.ctrlKey||e.altKey||e.metaKey||!e.isTrusted)return;
 const z=document.querySelector("#libro .arbol-zona");if(!z||!z.getClientRects().length||e.target.closest("input,textarea,select,.hoja-detalle")&&!d)return;
 const foco=document.activeElement,enHoja=foco&&foco.matches(".hoja-h"),b=enHoja?foco:z.querySelector(".hoja-h.sel");if(!b)return;
 if(!d){if(!enHoja)return;e.preventDefault();b.click();const a=document.querySelector("#libro .hoja-detalle button:not([disabled])");if(a)a.focus();return}
 e.preventDefault();const n=hojaVecina(b,d)||b,k=n.dataset.k;n.click(); // el clic repinta el árbol: se enfoca la hoja nueva
 const q=document.querySelector(`#libro .hoja-h[data-k="${k}"]`);if(q){q.focus({preventScroll:true});q.scrollIntoView({block:"nearest"})}},true);
function pintarArbol(el,pj,hecho,u){U=u||U;const ramas=hojasArbol(pj),todas=ramas.flatMap(r=>r.hojas);
 if(!todas.some(x=>x.k===selArbol))selArbol=(todas.find(x=>x.estado==="puede")||todas.find(x=>x.estado==="tiene")||todas[0]).k;
 const brotan=todas.filter(x=>x.estado==="puede").length,sel=todas.find(x=>x.k===selArbol);
 const cuenta=r=>r.id==="codice"&&!pj.codice?"0 de 9":r.id==="aprendidas"?`${r.hojas.length-1} hoja${r.hojas.length===2?"":"s"}`:`${r.hojas.filter(x=>x.estado==="tiene").length} de ${r.hojas.length}`;
 const lbl={tiene:"aprendida",puede:"puede brotar",abierta:"faltan puntos",sellada:"sin brotar",dormida:"dormida"};
 const hojaBtn=(x,p,c,f)=>`<button data-col="${c}" data-fila="${f}" style="${p?`left:${p[0]}%;top:${p[1]}%;--giro:${p[2]}deg;`:""}--clase:${colorHoja(pj,x)||"#9a8c70"};${hojaClase(pj,x)?`--hoja:url(arte/arbol/hoja_${hojaClase(pj,x)}.png)`:""}" class="hoja-h ${x.estado}${x.tipo==="pas"||x.tipo==="rasgo"?" pasiva":""}${x.k===selArbol?" sel":""}" data-k="${x.k}"${tipHoja(pj,x)} aria-label="${x.estado==="tiene"||x.estado==="puede"||x.estado==="abierta"?U.esc(x.tipo==="hab"?HAB[x.id].nombre:x.nombre||""):"Hoja"}: ${lbl[x.estado]}">${iconoHoja(x)&&x.estado!=="sellada"?`<canvas width="16" height="16"></canvas>`:`<span>${x.estado==="dormida"?"":"?"}</span>`}${x.rg?`<i>${ROM[x.rg]}</i>`:""}${x.estado==="sellada"&&x.n?`<em>Nv ${x.n}</em>`:""}</button>`;
 // Cada rama enseña su rótulo y sus hojas en los huecos del dibujo; lo que no cabe va debajo del árbol.
 const dibujaRama=(r,c)=>{const g=RAMAS_SAUCE[r.id];return`<section class="rama rama-${r.id}" aria-label="Rama ${r.nombre}"><header style="left:${g.rotulo[0]}%;top:${g.rotulo[1]}%;--clase:${r.id==="codice"?COLOR_CODICE:r.id==="aprendidas"?"#9a8c70":COLOR_DON[pj.clase]}"><b>${r.nombre}</b><small>${U.esc(r.sub)}</small><small class="cuenta">${cuenta(r)}</small></header>
   ${r.hojas.slice(0,g.hojas.length).map((x,i)=>hojaBtn(x,g.hojas[i],c,i)).join("")}</section>`};
 const sobran=rs=>{const v=rs.flatMap((r,c)=>{const n=RAMAS_SAUCE[r.id].hojas.length;return r.hojas.slice(n).map((x,i)=>hojaBtn(x,null,c,n+i))});return v.length?`<div class="sauce-mas">${v.join("")}</div>`:""};
 // Leyenda: solo los colores que salen en este árbol.
 const colores=new Map([[COLOR_DON[pj.clase],CLASES[pj.clase].nombre]]);for(const x of todas){const c=x.tipo==="hab"&&!x.cod&&HAB[x.id].c;if(COLOR_DON[c])colores.set(COLOR_DON[c],CLASES[c].nombre)}
 if(pj.codice)colores.set(COLOR_CODICE,"Códice");
 const leyenda=`<p class="sauce-leyenda">${[...colores].map(([c,n])=>`<span style="--clase:${c}">${n}</span>`).join("")}</p>`;
 el.innerHTML=`<div class="arbol-zona"><div class="arbol-info"><div class="puntos"><b>${pj.puntosHab}</b><span>punto${pj.puntosHab===1?"":"s"} de habilidad<br><small>Ganas 2 por cada nivel${brotan?` · ${brotan} hoja${brotan>1?"s pueden":" puede"} brotar`:""}</small></span></div>
  ${leyenda}<p class="nota">Las pasivas (hojas con un aro de puntos) siempre están activas. Todas las hojas, también las pasivas, tienen tres rangos y mejoran en cada uno: elige una para ver qué gana. Desde el nivel 25, las de clase y subclase que estén en rango III pueden evolucionar. Las hojas con «?» aún no brotan: el árbol solo enseña hasta dónde puede crecer cada rama.</p></div>
  <div class="sauce-arbol"><div class="sauce-lienzo"><img class="sauce-dib" src="arte/arbol/sauce.png" alt="">
  ${ramas.map(dibujaRama).join("")}</div>${sobran(ramas)}</div>
  <div class="hoja-detalle" aria-live="polite">${detalleHoja(pj,sel)}</div></div>`;
 el.querySelectorAll(".hoja-h").forEach(b=>{const x=todas.find(y=>y.k===b.dataset.k),c=b.querySelector("canvas");if(c)c.getContext("2d").drawImage(iconoHoja(x),0,0);
  b.onclick=()=>{selArbol=x.k;pintarArbol(el,pj,hecho);const d=el.querySelector(".hoja-detalle");if(innerWidth<=760&&d.scrollIntoView)d.scrollIntoView({block:"nearest"})}});
 el.querySelectorAll("[data-arb]").forEach(b=>b.onclick=()=>{const k=b.dataset.arb,id=k.slice(2);hecho(k[0]==="c"&&!tieneHoja(pj,id)?gastarCodice(pj,id):k[0]==="p"||CPAS[id]?gastarPasiva(pj,id):gastarHab(pj,id))});
 el.querySelectorAll("[data-vinc]").forEach(b=>b.onclick=()=>{if(!b.dataset.seguro){b.dataset.seguro=1;b.textContent="¿Seguro? No se puede deshacer";return}
  const v=window.vivo&&window.vivo(),e=vincularCodice(pj,b.dataset.vinc,v?v.f.diaAbs:0);selArbol=null;hecho(e);if(!e&&U.aviso)U.aviso(`Has vinculado ${pj.codice.nombre}. Su rama ya brota en tu sauce.`)})}

