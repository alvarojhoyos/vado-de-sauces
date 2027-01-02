{
const $=id=>document.getElementById(id);
const OPC={genero:["masculino","femenino"],raza:Object.keys(RAZAS),piel:Object.keys(PIEL),pelo:["corto","largo","melena","coleta","trenza","mono","rizado","flequillo","cresta","rapado"],barba:["no","corta","larga"],peloColor:Object.keys(PELO),ropa:Object.keys(ROPA),pantalon:Object.keys(PANT)};
const NOM={genero:"Género",barba:"Barba",pantalon:"Color del pantalón",raza:"Raza",piel:"Piel",pelo:"Peinado",peloColor:"Color de pelo",ropa:"Color de la ropa"};
const bonito=(k,v)=>k==="raza"?RAZAS[v].nombre:({castano:"castaño",marron:"marrón",mono:"moño",palida:"pálida",ebano:"ébano",pantalon:"pantalón",no:"sin barba"}[v]||v);
let a={genero:"masculino",barba:"no",piernas:"pantalon",pantalon:"marron",raza:"humano",piel:"media",complexion:"mediano",altura:"media",rostro:"ovalado",pelo:"corto",peloColor:"castano",ropa:"rojo",armadura:"tela",arma:"nada",escudo:"no"},dir=0,rasgos=[];
const DIRS=["abajo","der","arriba","izq"];
window.iniciarCreador=()=>{$("crear").hidden=false;$("hayPartidas").hidden=false;$("verPartidas").textContent=window.listaPartidas().length?"Continuar o importar una partida guardada":"Importar una partida";$("verPartidas").onclick=e=>{e.preventDefault();window.abrirPartidas()};
 const COL={piel:PIEL,peloColor:PELO,ropa:ROPA,pantalon:PANT};
 for(const p in GRUPOS)$("cr_"+p).innerHTML=GRUPOS[p].map(k=>`<fieldset><legend>${NOM[k]}</legend><div class="cr-ops">${OPC[k].map(v=>`<label><input type="radio" name="cr_${k}" data-k="${k}" value="${v}"><span>${COL[k]&&COL[k][v]?`<i style="background:${COL[k][v]}"></i>`:["raza","genero","pelo","barba"].includes(k)?`<canvas width="32" height="32" data-k="${k}" data-v="${v}"></canvas>`:""}${bonito(k,v)}</span></label>`).join("")}</div></fieldset>${k==="raza"?`<div id="razaInfo" class="talento" aria-live="polite"></div>`:""}`).join("");
 for(const[ev,fn]of[["mouseover",e=>e.target.closest("label")],["focusin",e=>e.target.closest("label")],["mouseout",()=>null],["focusout",()=>null]])$("cr_raza").addEventListener(ev,e=>{const x=fn(e)?.querySelector("input");infoRaza(x&&x.dataset.k==="raza"?x.value:a.raza)});
 $("rasgos").innerHTML=RASGOS.map(r=>`<button aria-pressed="false" data-r="${r}">${r}</button>`).join("");
 pestana("raza");sync();if(window.ARTE_PRONTO)window.ARTE_PRONTO.then(draw)};
const GRUPOS={raza:["raza","genero"],cuerpo:["piel"],pelo:["pelo","peloColor","barba"],ropa:["ropa","pantalon"]};
// Las mujeres no eligen barba (ni conservan la que hubiera antes de cambiar de género).
const sync=()=>{const fem=a.genero==="femenino",bf=document.querySelector("#cr_pelo input[data-k=barba]");if(fem)a.barba="no";
 document.querySelectorAll("#crear input[data-k]").forEach(x=>x.checked=a[x.dataset.k]===x.value);if(bf)bf.closest("fieldset").hidden=fem;
 document.querySelector("#crear [data-t=pelo]").textContent=fem?"Pelo":"Pelo y barba";draw()};
function infoRaza(v){const R=RAZAS[v],el=$("razaInfo");if(!el||el.dataset.r===v)return;el.dataset.r=v;const b=Object.entries(R.bono),todos=b.length===ATR.length;
 el.innerHTML=`<b>${R.nombre}</b><p>${R.rasgo}</p><p class="nota">${todos?"+1 a todos los atributos":b.map(([k,n])=>`+${n} ${ATR_NOMBRE[k]}`).join(" · ")}</p>`}
// La vista grande y las miniaturas se pintan al doble; mientras baja el dibujo fino se ven al normal y se repintan.
let reFino=0,vueltas=0;
function draw(repite){infoRaza(a.raza);clearTimeout(reFino);if(repite!==true)vueltas=0;let falta=false;
 const fino=s=>{const h=s.hd;if(!h)falta=true;return h||s},pon=(c,w,h)=>{if(c.width!==w){c.width=w;c.height=h}const x=c.getContext("2d");x.imageSmoothingEnabled=false;x.clearRect(0,0,w,h);return x};
 const g=fino(spritePJ(a,DIRS[dir],0));pon($("big"),g.width,g.height).drawImage(g,0,0);
 document.querySelectorAll("#crear .cr-pan:not([hidden]) canvas[data-k]").forEach(m=>{const s=spritePJ({...a,[m.dataset.k]:m.dataset.v},"abajo",0),h=fino(s),k=h.width/s.width;
  pon(m,32*k,32*k).drawImage(h,16*k,Math.max(0,arriba(s)-2)*k,32*k,32*k,0,0,32*k,32*k)});
 if(falta&&vueltas++<20&&!$("crear").hidden)reFino=setTimeout(draw,250,true)}
// Primera fila dibujada de la figura: cada raza tiene la cabeza a una altura, y la miniatura se encuadra desde ella.
function arriba(s){if(s._arriba!==undefined)return s._arriba;const c=document.createElement("canvas");c.width=s.width;c.height=s.height;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(s,0,0);
 const d=x.getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i])return s._arriba=(i>>2)/c.width|0;return s._arriba=0}
function pestana(t){document.querySelectorAll("#crear [data-t]").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===t));document.querySelectorAll("#crear .cr-pan").forEach(p=>p.hidden=p.id!=="cr_"+t);draw()}
const gira=n=>{dir=(dir+n+4)%4;draw()};
document.querySelectorAll("#crear [data-t]").forEach(b=>b.addEventListener("click",()=>pestana(b.dataset.t)));
$("apa").addEventListener("change",e=>{const k=e.target.dataset.k;if(k){a[k]=e.target.value;k==="genero"?sync():draw()}});
document.querySelectorAll("#crear [data-g]").forEach(b=>b.addEventListener("click",()=>gira(b.dataset.g==="der"?1:3)));
$("big").addEventListener("keydown",e=>{if(e.key==="ArrowRight")gira(1);if(e.key==="ArrowLeft")gira(3)});
let px=null;$("big").onpointerdown=e=>{px=e.clientX;$("big").setPointerCapture(e.pointerId)};$("big").onpointermove=e=>{if(px!==null&&Math.abs(e.clientX-px)>40){gira(e.clientX>px?1:3);px=e.clientX}};$("big").onpointerup=$("big").onpointercancel=()=>px=null;
$("rasgos").addEventListener("click",e=>{const b=e.target.closest("[data-r]");if(!b)return;const r=b.dataset.r;if(rasgos.includes(r))rasgos=rasgos.filter(x=>x!==r);else if(rasgos.length<3)rasgos.push(r);document.querySelectorAll("[data-r]").forEach(x=>x.setAttribute("aria-pressed",rasgos.includes(x.dataset.r)))});
$("azar").addEventListener("click",()=>{for(const k in OPC)a[k]=OPC[k][Math.random()*OPC[k].length|0];sync()});
RASGOS.push(...["disciplinado","protector","solitario","rebelde","místico","devoto","bromista","salvaje","ambicioso","tranquilo","observador","apasionado"].filter(r=>!RASGOS.includes(r)));
const AFIN2={disciplinado:["monje","guerrero","paladin"],protector:["custodio","paladin","clerigo"],solitario:["explorador","brujo","druida"],rebelde:["picaro","hechicero","barbaro"],"místico":["brujo","hechicero","druida"],devoto:["clerigo","paladin","monje"],bromista:["bardo","picaro"],salvaje:["barbaro","druida","explorador"],ambicioso:["hechicero","brujo","mago"],tranquilo:["monje","druida","clerigo"],observador:["explorador","mago","picaro"],apasionado:["hechicero","bardo","barbaro"]};
// Palabras de «cuéntanos de ti» que inclinan hacia cada clase (sin IA: el motor busca raíces en el texto).
const PALABRAS={guerrero:["espada","lucha","pelea","soldado","fuerte","entren","batalla"],paladin:["justicia","honor","juramento","luz","aurel","injusticia","noble"],barbaro:["furia","rabia","salvaje","grit","montana","romper","ira"],custodio:["proteg","defend","escudo","familia","guardia","muro","cuidar a"],explorador:["bosque","caza","arco","rastro","viaj","explor","camino"],mago:["libro","leer","estudi","saber","magia","biblioteca","aprender"],brujo:["secreto","oscur","pacto","poder","venganza","sombra","prohibid"],clerigo:["fe","rezar","templo","diosa","curar","ayudar","sanar"],druida:["naturaleza","animal","planta","arbol","rio","tierra","flores"],bardo:["music","cant","historia","cuento","reir","laud","fiesta"],hechicero:["sangre","fuego","intens","emocion","pasion","explot","chispa"],monje:["calma","disciplina","medit","silencio","cuerpo","puno","paz"],picaro:["robar","sigilo","truco","calle","cerradura","mentir","escond"]};
const AFIN={...AFIN2,valiente:["guerrero","paladin","barbaro","custodio"],cauto:["custodio","explorador","mago"],impulsivo:["barbaro","hechicero","picaro"],paciente:["druida","monje","clerigo"],curioso:["mago","bardo","explorador"],compasivo:["clerigo","paladin","druida"],orgulloso:["paladin","hechicero","brujo"],astuto:["picaro","bardo","brujo"],leal:["custodio","paladin","guerrero"],agresivo:["barbaro","guerrero","brujo"],inteligente:["mago","brujo","clerigo"],alegre:["bardo","monje","explorador"]};
const norm=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
function donAzar(){const peso={},perso=norm($("perso")?$("perso").value:""),pal={};Object.keys(CLASES).forEach(c=>peso[c]=.5);
  const tomadas=window.clasesTomadas?window.clasesTomadas():[]; // multijugador con «no repetir clase»
  rasgos.forEach(r=>(AFIN[r]||[]).forEach(c=>peso[c]+=3));
  for(const c in PALABRAS)PALABRAS[c].forEach(w=>{if(perso.includes(w)){peso[c]+=2;(pal[c]=pal[c]||[]).push(w)}});
  const w=Object.fromEntries(Object.entries(peso).filter(([c])=>!tomadas.includes(c)).map(([c,p])=>[c,p*p]));let t=Math.random()*Object.values(w).reduce((x,y)=>x+y),clase=Object.keys(w)[0];for(const c in w){t-=w[c];if(t<=0){clase=c;break}}
  const encaja=rasgos.filter(r=>(AFIN[r]||[]).includes(clase)),C=CLASES[clase];
  const texto=`{oficia} te mira largo rato antes de hablar.\n—${encaja.length?`Te veo ${encaja.length>1?encaja.slice(0,-1).join(", ")+" y "+encaja[encaja.length-1]:encaja[0]}`:rasgos.length?`Te veo ${rasgos.join(", ")}, aunque el sauce mira más hondo`:"El sauce te conoce mejor que tú mismo"}${pal[clase]?", y por lo que cuentas de ti, el camino ya te llamaba":""}. El sauce te da el ${C.don}: serás ${C.nombre.toLowerCase()}.\n${descClase(clase)}`;
  return{clase,texto,porque:`Recibió el ${C.don} (${C.nombre}).${encaja.length?" Rasgos que encajan: "+encaja.join(", ")+".":""}`}}
$("rito").addEventListener("click",async()=>{const n=$("nombre").value.trim();if(!n){$("err").hidden=false;$("err").textContent="Escribe un nombre para tu personaje.";pestana("quien");$("nombre").focus();return}
 const b=$("rito"),perso=$("perso").value.trim();b.dataset.t=b.dataset.t||b.textContent;b.disabled=true;b.textContent="El sauce te observa…";
 const don=donAzar();
 const asp={...a,clase:don.clase};delete asp.armadura;delete asp.arma;delete asp.escudo;
 // sin talento: lo sortea empezarPartida, cuando ya se sabe en qué aldea nace (talentoAlAzar)
 const pj=crearPersonaje({nombre:n,raza:a.raza,clase:don.clase,aspecto:asp,personalidad:perso,rasgos});
 if(don.texto){pj.ritoTexto=don.texto;pj.ritoPorque=don.porque}
 window.empezarPartida(pj,true)});
}
