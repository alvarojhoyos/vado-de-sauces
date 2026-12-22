{
const $=id=>document.getElementById(id);
const OPC={genero:["masculino","femenino"],raza:Object.keys(RAZAS),piel:Object.keys(PIEL),altura:["baja","media","alta"],rostro:["cuadrado","redondo","ovalado","alargado"],pelo:["corto","largo","melena","coleta","trenza","mono","rizado","flequillo","cresta","rapado"],barba:["no","corta","larga"],peloColor:Object.keys(PELO),ropa:["azul","rojo","verde","morado","ocre","negro"],piernas:["pantalon","falda"],pantalon:Object.keys(PANT)};
const NOM={genero:"Género",barba:"Barba",piernas:"Piernas",pantalon:"Color del pantalón",raza:"Raza",piel:"Piel",altura:"Altura",rostro:"Rostro",pelo:"Peinado",peloColor:"Color de pelo",ropa:"Color de la ropa"};
const bonito=(k,v)=>k==="raza"?RAZAS[v].nombre:({castano:"castaño",marron:"marrón",mono:"moño",pantalon:"pantalón",no:"sin barba"}[v]||v);
let a={genero:"masculino",barba:"no",piernas:"pantalon",pantalon:"marron",raza:"humano",piel:"media",complexion:"mediano",altura:"media",rostro:"cuadrado",pelo:"corto",peloColor:"castano",ropa:"rojo",armadura:"tela",arma:"nada",escudo:"no"},dir=0,rasgos=[];
const DIRS=["abajo","der","arriba","izq"];
window.iniciarCreador=()=>{$("crear").hidden=false;$("hayPartidas").hidden=false;$("verPartidas").textContent=window.listaPartidas().length?"Continuar o importar una partida guardada":"Importar una partida";$("verPartidas").onclick=e=>{e.preventDefault();window.abrirPartidas()};
 $("apa").innerHTML=Object.keys(OPC).map(k=>`<div class="fila"><b>${NOM[k]}</b><button data-k="${k}" data-d="-1" aria-label="${NOM[k]} anterior">◀</button><span id="v_${k}"></span><button data-k="${k}" data-d="1" aria-label="${NOM[k]} siguiente">▶</button></div>`).join("");
 $("rasgos").innerHTML=RASGOS.map(r=>`<button aria-pressed="false" data-r="${r}">${r}</button>`).join("");
 sync();draw()};
const sync=()=>{for(const k in OPC)$("v_"+k).textContent=bonito(k,a[k])};
function draw(){const c=$("big").getContext("2d");c.clearRect(0,0,64,80);c.drawImage(spritePJ(a,DIRS[dir],0),0,0)}
$("apa").addEventListener("click",e=>{const b=e.target.closest("button[data-k]");if(!b)return;const k=b.dataset.k,l=OPC[k];a[k]=l[(l.indexOf(a[k])+(+b.dataset.d)+l.length)%l.length];sync();draw()});
document.querySelectorAll("[data-g]").forEach(b=>b.addEventListener("click",()=>{dir=(dir+(b.dataset.g==="der"?1:3))%4;draw()}));
$("rasgos").addEventListener("click",e=>{const b=e.target.closest("[data-r]");if(!b)return;const r=b.dataset.r;if(rasgos.includes(r))rasgos=rasgos.filter(x=>x!==r);else if(rasgos.length<3)rasgos.push(r);document.querySelectorAll("[data-r]").forEach(x=>x.setAttribute("aria-pressed",rasgos.includes(x.dataset.r)))});
$("azar").addEventListener("click",()=>{for(const k in OPC)a[k]=OPC[k][Math.random()*OPC[k].length|0];if(a.genero==="femenino")a.barba="no";sync();draw()});
RASGOS.push(...["disciplinado","protector","solitario","rebelde","místico","devoto","bromista","salvaje","ambicioso","tranquilo","observador","apasionado"].filter(r=>!RASGOS.includes(r)));
const AFIN2={disciplinado:["monje","guerrero","paladin"],protector:["custodio","paladin","clerigo"],solitario:["explorador","brujo","druida"],rebelde:["picaro","hechicero","barbaro"],"místico":["brujo","hechicero","druida"],devoto:["clerigo","paladin","monje"],bromista:["bardo","picaro"],salvaje:["barbaro","druida","explorador"],ambicioso:["hechicero","brujo","mago"],tranquilo:["monje","druida","clerigo"],observador:["explorador","mago","picaro"],apasionado:["hechicero","bardo","barbaro"]};
// Palabras de «cuéntanos de ti» que inclinan hacia cada clase (sin IA: el motor busca raíces en el texto).
const PALABRAS={guerrero:["espada","lucha","pelea","soldado","fuerte","entren","batalla"],paladin:["justicia","honor","juramento","luz","aurel","injusticia","noble"],barbaro:["furia","rabia","salvaje","grit","montana","romper","ira"],custodio:["proteg","defend","escudo","familia","guardia","muro","cuidar a"],explorador:["bosque","caza","arco","rastro","viaj","explor","camino"],mago:["libro","leer","estudi","saber","magia","biblioteca","aprender"],brujo:["secreto","oscur","pacto","poder","venganza","sombra","prohibid"],clerigo:["fe","rezar","templo","diosa","curar","ayudar","sanar"],druida:["naturaleza","animal","planta","arbol","rio","tierra","flores"],bardo:["music","cant","historia","cuento","reir","laud","fiesta"],hechicero:["sangre","fuego","intens","emocion","pasion","explot","chispa"],monje:["calma","disciplina","medit","silencio","cuerpo","puno","paz"],picaro:["robar","sigilo","truco","calle","cerradura","mentir","escond"]};
const AFIN={...AFIN2,valiente:["guerrero","paladin","barbaro","custodio"],cauto:["custodio","explorador","mago"],impulsivo:["barbaro","hechicero","picaro"],paciente:["druida","monje","clerigo"],curioso:["mago","bardo","explorador"],compasivo:["clerigo","paladin","druida"],orgulloso:["paladin","hechicero","brujo"],astuto:["picaro","bardo","brujo"],leal:["custodio","paladin","guerrero"],agresivo:["barbaro","guerrero","brujo"],inteligente:["mago","brujo","clerigo"],alegre:["bardo","monje","explorador"]};
const ROL={barbaro:"daño cuerpo a cuerpo, furia",bardo:"apoyo y control con la voz y la música",brujo:"magia oscura por un pacto",clerigo:"curación y fe en Aurel",druida:"magia de la naturaleza",explorador:"distancia y rastreo, arco",guerrero:"daño y aguante con armas",hechicero:"magia explosiva que nace de la sangre",mago:"magia versátil por el estudio",monje:"golpes rápidos sin armas, disciplina",paladin:"tanque sagrado, juramento",picaro:"sigilo y golpes críticos",custodio:"tanque que protege a los demás"};
const norm=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
function donAzar(){const peso={},perso=norm($("perso")?$("perso").value:""),pal={};Object.keys(CLASES).forEach(c=>peso[c]=.5);
  const tomadas=window.clasesTomadas?window.clasesTomadas():[]; // multijugador con «no repetir clase»rasgos.forEach(r=>(AFIN[r]||[]).forEach(c=>peso[c]+=3));
  for(const c in PALABRAS)PALABRAS[c].forEach(w=>{if(perso.includes(w)){peso[c]+=2;(pal[c]=pal[c]||[]).push(w)}});
  const w=Object.fromEntries(Object.entries(peso).filter(([c])=>!tomadas.includes(c)).map(([c,p])=>[c,p*p]));let t=Math.random()*Object.values(w).reduce((x,y)=>x+y),clase=Object.keys(w)[0];for(const c in w){t-=w[c];if(t<=0){clase=c;break}}
  const encaja=rasgos.filter(r=>(AFIN[r]||[]).includes(clase)),C=CLASES[clase];
  const texto=`Madre Ysolde te mira largo rato antes de hablar.\n—${encaja.length?`Te veo ${encaja.length>1?encaja.slice(0,-1).join(", ")+" y "+encaja[encaja.length-1]:encaja[0]}`:rasgos.length?`Te veo ${rasgos.join(", ")}, aunque el sauce mira más hondo`:"El sauce te conoce mejor que tú mismo"}${pal[clase]?", y por lo que cuentas de ti, el camino ya te llamaba":""}. El sauce te da el ${C.don}: serás ${C.nombre.toLowerCase()}.`;
  return{clase,talento:TALENTOS[Math.random()*TALENTOS.length|0],texto,porque:`Recibió el ${C.don} (${C.nombre}).${encaja.length?" Rasgos que encajan: "+encaja.join(", ")+".":""}`}}
$("rito").addEventListener("click",async()=>{const n=$("nombre").value.trim();if(!n){$("err").hidden=false;$("err").textContent="Escribe un nombre para tu personaje.";$("nombre").focus();return}
 const b=$("rito"),perso=$("perso").value.trim();b.dataset.t=b.dataset.t||b.textContent;b.disabled=true;b.textContent="Madre Ysolde te observa…";
 const don=donAzar();
 const asp={...a,clase:don.clase};delete asp.armadura;delete asp.arma;delete asp.escudo;
 const pj=crearPersonaje({nombre:n,raza:a.raza,clase:don.clase,talento:don.talento,aspecto:asp,personalidad:perso,rasgos});
 if(don.texto){pj.ritoTexto=don.texto;pj.ritoPorque=don.porque}
 window.empezarPartida(pj)});
}
