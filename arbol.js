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
 brujo:[["marca_del_trato",4,"Marca del trato",{dmg:.05}],["piel_de_humo",8,"Piel de humo",{recibeMag:-10}]],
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
// El sauce se dibuja a la medida de las hojas: tronco, una rama por columna y el tallo de cada hoja. Así crece con «Aprendidas», que no tiene techo.
function pintarSauce(caja){const c=caja.querySelector(".sauce-madera"),W=caja.offsetWidth,H=caja.offsetHeight,P=3;if(!c||!W||!H)return;
 c.width=Math.ceil(W/P);c.height=Math.ceil(H/P);c.style.width=c.width*P+"px";c.style.height=c.height*P+"px";const g=c.getContext("2d");
 let s=7;const azar=()=>(s=s*16807%2147483647)/2147483647; // siempre el mismo árbol
 const punto=(x,y,an,al,col)=>{g.fillStyle=col;g.fillRect(Math.round(x/P-an/2),Math.round(y/P-al/2),an,al)};
 // Curva de Bézier a base de cuadrados enteros, para que quede en pixel art. g0 y g1: grosor al empezar y al acabar.
 const curva=([a,b,d,e],t)=>[0,1].map(i=>(1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*d[i]+t**3*e[i]);
 const trazo=(q,g0,g1,[borde,base,luz])=>{const n=Math.ceil(q.slice(1).reduce((m,p,i)=>m+Math.hypot(p[0]-q[i][0],p[1]-q[i][1]),0)/2)+1;
  for(const[col,mas,dx,parte]of[[borde,2,0,1],[base,0,0,1],[luz,0,-.22,.3]])for(let i=0;i<=n;i++){const t=i/n,[x,y]=curva(q,t),w=Math.max(1,Math.round((g0+(g1-g0)*t)/P));
   punto(x+dx*w*P,y,Math.max(1,Math.round(w*parte))+mas,Math.max(1,Math.round(w*parte))+mas,col)}};
 const MADERA=["#24160b","#6b4a2a","#96703f"],SECA=["#1c1610","#4a3d30","#655443"],TALLO=["#1f3014","#4f7a34","#6f9a44"],VERDES=["#2f4a1e","#3f6427","#54802f","#6f9a3a"];
 const hojita=(x,y,v=azar()*4|0)=>punto(x,y,1,2,VERDES[v]);
 // Mechón que cuelga, como los del sauce.
 const mechon=(x,y,largo,v)=>{const fase=azar()*6;for(let d=0;d<largo;d+=P){const px=x+Math.sin(d/17+fase)*3;punto(px,y+d,1,1,VERDES[v]);if(azar()<.5)hojita(px+(azar()<.5?-P:P),y+d,v)}};
 const sitio=e=>{let x=e.offsetWidth/2,y=0;for(let n=e;n&&n!==caja;n=n.offsetParent){x+=n.offsetLeft;y+=n.offsetTop}return[x,y,e.offsetHeight]};
 const cx=W/2,cruz=92,grueso=Math.max(14,Math.min(44,W/15)),ramas=[...caja.querySelectorAll(".rama")].map(r=>({seca:!!r.querySelector(".hoja-h.dormida"),cab:sitio(r.querySelector("header")),hojas:[...r.querySelectorAll(".hoja-h")].map(sitio)}));
 // Copa, detrás de las ramas: matas redondas en cúpula, con mechones colgando.
 const mata=(x,y,r,v)=>{for(let dy=-r;dy<=r;dy+=P){const a=Math.sqrt(r*r-dy*dy)*1.5;for(let dx=-a;dx<=a;dx+=P)if(azar()<.86)punto(x+dx,y+dy,1,1,VERDES[Math.max(0,Math.min(3,v+(dy<-r*.3?1:dy>r*.4?-1:0)+(azar()<.15?1:0)))])}};
 for(let i=0;i<W/22;i++){const x=W*.07+(i+azar())*W*.86/(W/22),d=Math.min(1,Math.abs(x-cx)/cx),y=24+d*d*40+azar()*18,r=12+azar()*11*(1.2-d);
  for(let j=0;j<3;j++)mechon(x+(azar()-.5)*r*2.4,y+r*.4,18+azar()*46*(1.15-d),azar()*3|0);mata(x,y,r,i%3?1:0)}
 // Tronco, corteza y raíces.
 const fuste=[[cx,H-16],[cx+grueso*.55,H*.66],[cx-grueso*.55,H*.3],[cx,cruz]];
 trazo(fuste,grueso*1.35,grueso*.7,MADERA);
 for(let i=0;i<H/9;i++){const t=azar(),[x,y]=curva(fuste,t),w=grueso*(1.35-.65*t),dx=(azar()-.5)*w*.75;for(let d=0,l=6+azar()*16;d<l;d+=P)punto(x+dx,y-d,1,1,azar()<.7?MADERA[0]:MADERA[2])}
 for(const[dx,dy]of[[-3,8],[-1.5,11],[1.6,11],[2.9,7]])trazo([[cx,H-42],[cx+dx*grueso*.3,H-18],[cx+dx*grueso*.6,H-14],[cx+dx*grueso,H-16+dy]],grueso*.6,3,MADERA);
 // Una rama por columna: sube desde la cruz del tronco, se arquea y baja hasta su letrero.
 ramas.forEach(r=>{const[x,y]=r.cab;trazo([[cx,cruz+16],[cx+(x-cx)*.2,y-62],[x,y-44],[x,y+6]],grueso*.6,grueso*.3,r.seca?SECA:MADERA)});
 // De cada letrero cuelga su vara, y de la vara, las hojas.
 ramas.forEach(({seca,cab:[x,y,alto],hojas})=>{if(!hojas.length)return;const tono=seca?SECA:TALLO,pie=y+alto-4,fin=hojas[hojas.length-1],y1=fin[1]+fin[2]+14,
   vx=v=>x+Math.sin((v-pie)/46)*4*Math.min(1,(v-pie)/60);
  for(let v=pie;v<y1;v+=2){const w=v<pie+(y1-pie)*.55?2:1;punto(vx(v),v,w+1,1,tono[0]);punto(vx(v),v,w,1,tono[1]);if(!seca&&azar()<.3){const l=azar()<.5?-1:1;hojita(vx(v)+l*2*P,v);hojita(vx(v)+l*3*P,v+P)}}
  hojas.forEach(([hx,hy,h])=>{const m=hy+h/2,n=hy-6;trazo([[vx(n),n],[vx(n),m-10],[(vx(n)+hx)/2,m-6],[hx,m]],4,3,tono)})});
 // Follaje sobre lo alto de las ramas y briznas al pie.
 ramas.forEach(r=>{const[x,y]=r.cab;for(let i=0;i<46;i++){const t=.25+azar()*.7,[px,py]=curva([[cx,cruz+16],[cx+(x-cx)*.2,y-62],[x,y-44],[x,y+6]],t);
   hojita(px+(azar()-.5)*24,py+(azar()-.5)*14,1+(azar()*3|0));if(!r.seca&&i%9===0)mechon(px+(azar()-.5)*30,py,14+azar()*26,1+(azar()*3|0))}});
 for(let i=0;i<70;i++){const x=cx+(azar()-.5)*Math.min(W*.8,360);punto(x,H-6-azar()*6,1,1+(azar()*3|0),VERDES[azar()*4|0])}}
function pintarArbol(el,pj,hecho,u){U=u||U;const ramas=hojasArbol(pj),todas=ramas.flatMap(r=>r.hojas);
 if(!todas.some(x=>x.k===selArbol))selArbol=(todas.find(x=>x.estado==="puede")||todas.find(x=>x.estado==="tiene")||todas[0]).k;
 const brotan=todas.filter(x=>x.estado==="puede").length,sel=todas.find(x=>x.k===selArbol);
 const cuenta=r=>r.id==="codice"&&!pj.codice?"0 de 9":r.id==="aprendidas"?`${r.hojas.length-1} hoja${r.hojas.length===2?"":"s"}`:`${r.hojas.filter(x=>x.estado==="tiene").length} de ${r.hojas.length}`;
 const lbl={tiene:"aprendida",puede:"puede brotar",abierta:"faltan puntos",sellada:"sin brotar",dormida:"dormida"};
 el.innerHTML=`<div class="puntos"><b>${pj.puntosHab}</b><span>punto${pj.puntosHab===1?"":"s"} de habilidad<br><small>Ganas 2 por cada nivel${brotan?` · ${brotan} hoja${brotan>1?"s pueden":" puede"} brotar`:""}</small></span></div>
  <div class="arbol-zona"><div class="sauce-arbol"><canvas class="sauce-madera" aria-hidden="true"></canvas>
  <div class="ramas">${ramas.map(r=>`<section class="rama rama-${r.id}" aria-label="Rama ${r.nombre}"><header><b>${r.nombre}</b><small>${U.esc(r.sub)}</small><small class="cuenta">${cuenta(r)}</small></header>
   <ol>${r.hojas.map(x=>`<li><button class="hoja-h ${x.estado}${x.tipo==="pas"||x.tipo==="rasgo"?" pasiva":""}${x.k===selArbol?" sel":""}" data-k="${x.k}"${tipHoja(pj,x)} aria-label="${x.estado==="tiene"||x.estado==="puede"||x.estado==="abierta"?U.esc(x.tipo==="hab"?HAB[x.id].nombre:x.nombre||""):"Hoja"}: ${lbl[x.estado]}">${iconoHoja(x)&&x.estado!=="sellada"?`<canvas width="16" height="16"></canvas>`:`<span>${x.estado==="dormida"?"":"?"}</span>`}${x.rg?`<i>${ROM[x.rg]}</i>`:""}${x.estado==="sellada"&&x.n?`<em>Nv ${x.n}</em>`:""}</button></li>`).join("")}</ol></section>`).join("")}</div></div>
  <div class="hoja-detalle" aria-live="polite">${detalleHoja(pj,sel)}</div></div>
  <p class="nota">Las pasivas (hojas con borde de puntos) siempre están activas. Todas las hojas, también las pasivas, tienen tres rangos y mejoran en cada uno: elige una para ver qué gana. Desde el nivel 25, las de clase y subclase que estén en rango III pueden evolucionar. Las hojas con «?» aún no brotan: el árbol solo enseña hasta dónde puede crecer cada rama.</p>`;
 const arbol=el.querySelector(".sauce-arbol");pintarSauce(arbol);if(window.ResizeObserver)new ResizeObserver(()=>pintarSauce(arbol)).observe(arbol);
 el.querySelectorAll(".hoja-h").forEach(b=>{const x=todas.find(y=>y.k===b.dataset.k),c=b.querySelector("canvas");if(c)c.getContext("2d").drawImage(iconoHoja(x),0,0);
  b.onclick=()=>{selArbol=x.k;pintarArbol(el,pj,hecho);const d=el.querySelector(".hoja-detalle");if(innerWidth<=760&&d.scrollIntoView)d.scrollIntoView({block:"nearest"})}});
 el.querySelectorAll("[data-arb]").forEach(b=>b.onclick=()=>{const k=b.dataset.arb,id=k.slice(2);hecho(k[0]==="c"&&!tieneHoja(pj,id)?gastarCodice(pj,id):k[0]==="p"||CPAS[id]?gastarPasiva(pj,id):gastarHab(pj,id))});
 el.querySelectorAll("[data-vinc]").forEach(b=>b.onclick=()=>{if(!b.dataset.seguro){b.dataset.seguro=1;b.textContent="¿Seguro? No se puede deshacer";return}
  const v=window.vivo&&window.vivo(),e=vincularCodice(pj,b.dataset.vinc,v?v.f.diaAbs:0);selArbol=null;hecho(e);if(!e&&U.aviso)U.aviso(`Has vinculado ${pj.codice.nombre}. Su rama ya brota en tu sauce.`)})}

