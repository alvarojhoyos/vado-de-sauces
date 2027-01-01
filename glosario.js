// Glosario: qué significa cada palabra clave de habilidades y combate, y la ventanita que lo explica al pasar el ratón (o tocar) en cualquier pantalla.
// Para añadir una palabra basta una línea en GLOSARIO: nombre:[explicación, patrón (si no es el propio nombre), 1 = solo al pasar por la palabra, no en el recuadro de combate].
// Los estados (Veneno, Aturdido…) salen de EST_EFECTO y los atributos de ATR_DESC. Va después de codice.js y antes de juego.js.
const TIPOS_DANO=["Cortante","Contundente","Perforante","Fuego","Hielo","Rayo","Viento","Agua","Roca","Naturaleza","Luz","Sombra","Arcano","Psíquico","Necrótico","Ácido"];
const GLOSARIO={
 Presteza:["+Velocidad durante 3 turnos (10 % + Carisma ÷ 4, máximo 50 %). Con más Velocidad tu barra de turnos avanza más rápido (actúas antes y más veces) y huyes mejor"],
 Ánimo:["Haces más daño durante 3 turnos: +10 % + Carisma ÷ 4 (máximo 50 %)"],
 Protección:["Más Defensa física y mágica durante 3 turnos: +10 % + Carisma ÷ 4 (máximo 50 %)"],
 Regeneración:["Recuperas Vida al final de cada turno, más cuanta más Magia tengas","Regeneración(?! de Vida)"],
 Prioridad:["Después de usarla, tu barra de turnos arranca adelantada: vuelves a actuar antes","[Pp]rioridad"],
 Escudo:["Absorbe daño antes de que pierdas Vida. Se va al gastarse o a los 3 turnos. Cuanto más Poder y atributo, más absorbe","Escudo(?= de Poder| \\d)|escudo(?= de \\d| \\(Poder)"],
 Crítico:["Golpe que hace ×1,5 de daño. Tu probabilidad es 5 % + Suerte ÷ 2 (máximo 40 %) y algunas habilidades suman más. «Seguro» = siempre sale","[Cc]rítico(?: seguro)?"],
 Inmune:["No le entra ningún estado alterado mientras dure","[Ii]nmune"],
 "Estado alterado":["Efecto malo que dura unos turnos: "+Object.keys(EST_EFECTO).join(", "),"[Ee]stados? alterados?"],
 "Élites y jefes":["Enemigos especiales, con más Vida y daño que los corrientes. De los jefes no se puede huir","[Éé]lites y jefes"],
 Flojera:["Normalmente de 00:00 a 01:00, tras el Tirón: −20 % de Destreza y de defensas"],
 "Criaturas alteradas":["Normalmente de 00:00 a 04:00, los monstruos son más fuertes y te ven desde más lejos"],
 Eficacia:["Muy eficaz: ×2 de daño o más. Eficaz: algo más de lo normal. Poco eficaz: menos. No le afecta: nada. Lo cura: recupera Vida","Muy eficaz|Poco eficaz|Eficaz|No le afecta|Lo cura"],
 Poder:["Cuánto pega la habilidad: Poder 10 es un golpe normal y Poder 20, el doble. Multiplica el daño de tu arma (o la fuerza propia del hechizo, que crece con tu nivel) más la mitad del atributo con el que escala. Después se descuenta la defensa del rival","Poder(?= \\d)",1],
 Precisión:["Probabilidad de acertar, según tu Destreza contra la del rival (entre 25 y 100 %)","[Pp]recisión|(?<=% de )acierto",1],
 Energía:["La gastan las técnicas. Es 2 × Aguante + 3 × Nivel, y recuperas Aguante ÷ 5 cada turno","",1],
 Maná:["Lo gastan los hechizos. Es 2 × Magia + 3 × Nivel, y recuperas Voluntad ÷ 5 cada turno","",1]};
for(const k in EST_EFECTO)GLOSARIO[k]=[EST_EFECTO[k]+(DUR[k]?`. Dura ${DUR[k]} turno${DUR[k]>1?"s":""}`:"")]; // solo con mayúscula, como los nombra el juego: «miedo» en minúscula es el sentimiento
for(const k of ATR)GLOSARIO[ATR_NOMBRE[k]]=[ATR_DESC[k].replace(/\.$/,""),k==="sue"?"Suerte(?! del Sauce)":"",1];
// Fuego, Luz, Agua… también son palabras corrientes: solo cuentan como tipo de daño junto a «Poder N de», «Daño» o «Tipo», o solas en una lista («Fuego: Eficaz»).
for(const t of TIPOS_DANO)GLOSARIO[t]=[`Tipo de daño ${["Cortante","Contundente","Perforante"].includes(t)?"físico, propio de las armas y los puños":"elemental o mágico"}. A los enemigos débiles a ${t} les hace más y a los resistentes, menos. Lo que descubras queda en el bestiario`,
 /nte$|ico$|Arcano/.test(t)?"":`(?<=\\d de |\\d |[Dd]año (?:de )?|[Tt]ipo:? |[Dd]ébil a )${t}|(?<=^)${t}(?=: ?$)`];
const GLO_K=Object.keys(GLOSARIO).sort((a,b)=>b.length-a.length);
const GLO_RE=new RegExp(`(?<!\\p{L})(?:${GLO_K.map(k=>`(${GLOSARIO[k][1]||k})`).join("|")})(?!\\p{L})`,"gu");
const claveGlo=m=>GLO_K[m.slice(1).findIndex(x=>x!==undefined)];
const may=t=>t[0].toUpperCase()+t.slice(1);
function explicaTermino(k){return GLOSARIO[k]?may(GLOSARIO[k][0])+".":""}
// Explicación de una etiqueta de combate: escudo, estado, palabra clave o la mejora que deja una habilidad.
function estDesc(s){const e=/^Escudo (\d+)/.exec(s);if(e)return`Absorbe los próximos ${e[1]} puntos de daño.`;if(GLOSARIO[s])return explicaTermino(s);
 if(s==="Pureza")return"Inmune: no le entra ningún estado alterado.";if(s==="Piel de bestia")return"Transformado en bestia: su ataque básico pega el doble o más y usa la Magia.";
 const h=[...Object.values(HAB),...Object.values(EVO).map(e=>e[1])].find(h=>[h.mej,h.y&&h.y.mej].some(m=>m&&m.id===s));return h?may(mejTxt([h.mej,h.y&&h.y.mej].find(m=>m&&m.id===s)).replace(/^.*?: /,""))+".":"Mejora temporal."}
const escGlo=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// Lista de definiciones de las palabras clave que salen en un texto (sin las básicas, como Poder o Energía, ni los estados que el texto ya explica).
function glosaDe(texto){const v=new Set();for(const m of String(texto).matchAll(GLO_RE)){const k=claveGlo(m);if(!GLOSARIO[k][2]&&!(EST_EFECTO[k]&&texto.includes(EST_EFECTO[k])))v.add(k)}return[...v].map(k=>`<p><b>${escGlo(k)}</b> ${escGlo(explicaTermino(k))}</p>`).join("")}
// Subraya las palabras clave dentro de un elemento. Fuera quedan los diálogos y las conversaciones, los títulos y los nombres de atributo que ya tienen su propia ayuda.
function marcarGlosario(raiz){const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;GLO_RE.lastIndex=0;
  return!p||p.closest("h1,h2,h3,h4,.kw,.charla,.ch-esc,.hoja-h,[data-est],tr[data-tip] td:first-child,script,style,textarea,input,option")||!GLO_RE.test(n.nodeValue)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}}),l=[];
 while(w.nextNode())l.push(w.currentNode);
 l.forEach(n=>{const f=document.createDocumentFragment(),s=n.nodeValue;let i=0;for(const m of s.matchAll(GLO_RE)){const sp=document.createElement("span");sp.className="kw";sp.dataset.kw=claveGlo(m);sp.textContent=m[0];f.append(s.slice(i,m.index),sp);i=m.index+m[0].length}f.append(s.slice(i));n.replaceWith(f)})}
// ---------- ventanita ----------
{const st=document.createElement("style");st.textContent="#gloTip{position:fixed;z-index:9999;max-width:min(380px,calc(100vw - 12px));background:#140e08f5;border:2px solid #d8b45a;border-radius:8px;padding:6px 10px;color:#f3e2b8;font-size:15px;line-height:1.35;text-align:left;pointer-events:none;box-shadow:0 6px 16px #0008}#gloTip b{color:#f6e39a}#gloTip>b{display:block}#gloTip p{margin:3px 0}[data-est],[data-td]{cursor:help}";document.head.append(st)}
function ponerTip(html,ancla){let t=document.getElementById("gloTip");if(!t){t=document.createElement("div");t.id="gloTip";t.setAttribute("role","tooltip")}
 document.body.append(t);t.innerHTML=html;const r=ancla.getBoundingClientRect(),w=t.getBoundingClientRect();
 t.style.left=Math.max(6,Math.min(innerWidth-w.width-6,r.left+r.width/2-w.width/2))+"px";t.style.top=Math.max(6,r.top-w.height-6>0?r.top-w.height-6:Math.min(r.bottom+6,innerHeight-w.height-6))+"px"}
function quitarTip(){const t=document.getElementById("gloTip");if(t)t.remove()}
// data-kw = palabra clave; data-est = etiqueta de combate; data-tt + data-td = título y texto de una habilidad.
function tipDe(q){const d=q.dataset;if(d.kw)return`<b>${escGlo(d.kw)}</b>${escGlo(explicaTermino(d.kw))}`;if(d.est){const t=estDesc(d.est);return`<b>${escGlo(d.est)}</b>${escGlo(t)}${GLOSARIO[d.est]?"":glosaDe(t)}`}
 return`<b>${escGlo(d.tt)}</b>${escGlo(d.td)}${glosaDe(d.td)}`}
{let act=null;const ver=e=>{const q=e.target.closest&&e.target.closest("[data-kw],[data-est],[data-td]");if(q){act=q;ponerTip(tipDe(q),q.closest(".esc-yo")||q)}else if(act){act=null;quitarTip()}};
 addEventListener("pointerover",ver);addEventListener("focusin",ver);
 // si la pantalla se repinta debajo del ratón, la explicación de algo que ya no está se va
 new MutationObserver(()=>{if(act&&!act.isConnected){act=null;quitarTip()}}).observe(document.documentElement,{childList:true,subtree:true})}
// Autocomprobación: toda palabra se reconoce a sí misma y todo tipo de daño del juego tiene explicación.
console.assert(Object.values(HAB).every(h=>!h.t||TIPOS_DANO.includes(h.t))&&Object.values(FICHA).every(F=>F.habs.every(h=>!h.t||TIPOS_DANO.includes(h.t))),"glosario: tipo de daño sin explicar");
