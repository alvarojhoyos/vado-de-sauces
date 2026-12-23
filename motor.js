// Motor: reglas y números (Parte 1). Sin IA.
const MESES=["Siembra","Brote","Flor","Sol Alto","Siega","Espiga","Vendimia","Hojarasca","Bruma","Escarcha","Hielo","Deshielo"];
const INICIO_ANIO=412, HORA_INICIO=10*60; // el juego empieza el 1 de Siembra de 412 ER, 10:00, tras el rito
function fecha(min){const t=Math.floor(min)+HORA_INICIO,dia=Math.floor(t/1440),h=Math.floor(t%1440/60),m=t%60;
 const anio=INICIO_ANIO+Math.floor(dia/360),dA=dia%360;return{dia:dA%30+1,mes:MESES[Math.floor(dA/30)],anio,h,m,diaAbs:dia+1,hora:String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")}}
function fase(h){return h<5?"noche":h<7?"amanecer":h<12?"mañana":h<18?"tarde":h<20?"atardecer":"noche"}
function oscuridad(h,m){const t=h+m/60;if(t>=7&&t<18)return 0;if(t>=18&&t<20.5)return(t-18)/2.5*.6;if(t>=5&&t<7)return(7-t)/2*.6;return .6}
const xpSubir=n=>n*(n+9);
function crearPersonaje(d){// d: {nombre, raza, clase, talento, aspecto, personalidad, rasgos}
 const a=Object.fromEntries(ATR.map(k=>[k,10]));
 CLASES[d.clase].clave.forEach(k=>a[k]+=3);
 for(const[k,v]of Object.entries(RAZAS[d.raza].bono))a[k]+=v;
 const azar=d.azar||[0,1,2].map(()=>ATR[Math.random()*ATR.length|0]);azar.forEach(k=>a[k]+=1);
 const tb=TALENTO_ATR[d.talento];if(tb)a[tb[0]]+=tb[1];
 const[arm,arma,esc]=EQUIPO_CLASE[d.clase];
 const eq={arma:{nombre:ARMA_NOMBRE[arma],ranura:"arma",tipo:arma,dosManos:DOS_MANOS.includes(arma),rareza:"Común",nivel:1,inicial:1,atr:CLASES[d.clase].ataca},cuerpo:{nombre:ARMADURA_NOMBRE[arm],ranura:"cuerpo",tipo:arm,rareza:"Común",nivel:1,inicial:1,atr:"dff"},cuello:{nombre:"Amuleto de hueso",ranura:"cuello",tipo:"amuleto",rareza:"Común",nivel:1,atr:"dfm"}};
 if(esc!=="no")eq.secundaria={nombre:esc==="cometa"?"Escudo de cometa":"Escudo redondo",ranura:"secundaria",tipo:esc,rareza:"Común",nivel:1,inicial:1};
 const pj={nombre:d.nombre,raza:d.raza,clase:d.clase,talento:d.talento,nacido:396,aspecto:normalizar(d.aspecto),personalidad:d.personalidad,rasgos:d.rasgos,
  nivel:1,xp:0,atr:a,azar,libres:0,puntosHab:0,cobre:20,equipo:eq,inventario:[{id:"racion",nombre:"Ración de viaje",n:2}]};
 const r=recursos(pj);pj.vida=r.vida;pj.mana=r.mana;pj.energia=r.energia;return pj}
function recursos(pj){const a=pj.atr,N=pj.nivel;let vida=10+3*a.vit+3*N;if(pj.talento==="Piel de Roble")vida=Math.round(vida*1.1);return{vida,mana:2*a.mag+3*N,energia:2*a.agu+3*N}}
// Bono de equipo (Parte 1): atributo final = (atributo + fijo) × (1 + %)
const RAREZA={"Común":[.3,.05],"Poco común":[.45,.10],"Raro":[.6,.15],"Épico":[.8,.22],"Legendario":[1,.30]};
// Un arma de dos manos da el doble de bono que una de una mano, a cambio de no poder llevar escudo.
function conEquipo(valor,pieza){if(!pieza)return valor;const[f,p]=RAREZA[pieza.rareza],v=(valor+f*(2*pieza.nivel+4))*(1+p);return valor+(v-valor)*(pieza.dosManos?2:pieza.atr==="dff"?(pieza.k||(EQUIPO_TIPO[pieza.tipo]||{def:1}).def)*efectosPieza(pieza).def:1)}
function dinero(c){const o=Math.floor(c/100),p=Math.floor(c%100/10),k=c%10;return[o&&o+" oro",p&&p+" plata",(k||!(o||p))&&k+" cobre"].filter(Boolean).join(" · ")}
function edad(pj,min){return fecha(min).anio-pj.nacido}
if(typeof module!=="undefined")module.exports={fecha,fase,oscuridad,crearPersonaje,recursos,conEquipo,dinero,xpSubir};

// ---------- equipo e inventario ----------
const DOS_MANOS=["lanza","arco","baculo"];
// Las manos que pide una pieza: las de su tipo, salvo que su estilo diga otra cosa (mandoble a dos, varita a una).
const estiloDe=it=>it&&it.estilo&&typeof ESTILOS!=="undefined"&&Object.hasOwn(ESTILOS,it.estilo)?ESTILOS[it.estilo]:null; // estilos.js
const esDosManos=it=>{const e=estiloDe(it);return e&&e.dosManos!==undefined?!!e.dosManos:DOS_MANOS.includes(it.tipo)};
// Lo que suman el estilo de la pieza y sus rasgos (it.rasgos, los pone la forja). dan, crit, acierto y perfora en puntos de porcentaje; def multiplica la defensa de la pieza;
// mod = atributos en fracción; res = daño de ese tipo que recibes, en fracción (−0,2 = un 20 % menos); est = {estado: % con el ataque básico}.
function efectosPieza(it){const r={dan:0,crit:0,acierto:0,perfora:0,def:1,mod:{},res:{},est:{}},n=x=>+x||0;
 for(const e of[estiloDe(it),...(it&&Array.isArray(it.rasgos)?it.rasgos:[])])if(e){for(const k of["dan","crit","acierto","perfora","def"])r[k]+=n(e[k]);for(const g of["mod","res","est"])for(const k in e[g]||{})r[g][k]=n(r[g][k])+n(e[g][k])}
 return r}
const RANURAS={anillo1:"Anillo",cabeza:"Cabeza",cuello:"Collar",arma:"Arma principal",cuerpo:"Armadura",secundaria:"Mano secundaria",manos:"Guantes",pies:"Botas",anillo2:"Anillo"};
const BOLSA_MAX=20; // espacios; los objetos iguales se apilan en uno
// ---- Requisitos, peso y maestría con arma ----
// Requisito de atributo por tipo de pieza (nivel 1); sube +3 cada 4 niveles de la pieza. No bloquea: penaliza.
const REQ_TIPO={espada:["fue",11],hacha:["fue",12],maza:["fue",13],lanza:["fue",12],arco:["des",12],daga:["des",10],baculo:["mag",13],malla:["fue",12],cometa:["fue",12],redondo:["fue",10]};
const PESO_TIPO={espada:3,hacha:4,maza:5,lanza:4,arco:2,baculo:3,daga:1,no:0,tela:2,cuero:5,malla:12,redondo:3,cometa:5,casco:2,guantes:1,botas:1.5,amuleto:.3,anillo:.1};
function reqDe(it){const r=it&&!it.inicial&&REQ_TIPO[it.tipo];return r?{atr:r[0],n:r[1]+Math.floor(((it.nivel||1)-1)*.75)}:null}
function deficit(pj,it){const q=reqDe(it);return q?Math.max(0,q.n-pj.atr[q.atr]):0}
const pesoUni=it=>it.peso!==undefined?it.peso:it.ranura?(PESO_TIPO[it.tipo]!==undefined?PESO_TIPO[it.tipo]:2):it.material?.8:.4;
function cargaDe(pj){let t=0;pj.inventario.forEach(i=>t+=pesoUni(i)*(i.n||1));Object.values(pj.equipo).forEach(i=>t+=pesoUni(i));return Math.round(t*10)/10}
const capacidad=pj=>Math.round(15+2*pj.atr.fue);
// Fracción de velocidad y agilidad que se pierde por ir pasado de peso (1 % por cada 1 % de exceso, máximo 60 %).
const sobrecarga=pj=>Math.max(0,Math.min(.6,cargaDe(pj)/capacidad(pj)-1));
// Maestría con arma: porcentaje del daño que haces con ella puesta. Armas de tu clase [0]: 100 %; que conoces [1]: 90 %; las demás: 80 %. Las vendas y las manos vacías solo son arma del monje.
// Sube 1 punto por combate ganado con esa arma contra enemigos de tu altura, hasta MAESTRIA_SUBE puntos. pj.maestria guarda solo los puntos ganados.
const ARMAS_CLASE={barbaro:["hacha maza","espada lanza"],bardo:["laud daga espada","arco"],brujo:["baculo daga","espada maza"],clerigo:["maza","baculo lanza espada"],druida:["baculo lanza","daga arco maza"],
 explorador:["arco daga","espada lanza hacha"],guerrero:["espada hacha lanza maza","daga arco"],hechicero:["baculo daga","arco"],mago:["baculo daga","arco"],monje:["no",""],paladin:["espada maza lanza","hacha baculo"],
 picaro:["daga espada","arco lanza"],custodio:["maza espada lanza","hacha daga"]};
const MAESTRIA_SUBE=20;
const maestriaBase=(clase,t)=>{const[a,b]=ARMAS_CLASE[clase].map(x=>x.split(" "));return a.includes(t)?100:b.includes(t)?90:80};
const FAVORITO=5; // un arma de estilo favorito de tu clase: +5 % de maestría
const favorito=(pj,it)=>{const e=estiloDe(it);return!!(e&&e.de&&e.de.includes(pj.clase))};
const maestriaDe=(pj,t,it)=>maestriaBase(pj.clase,t)+((pj.maestria||{})[t]||0)+(favorito(pj,it)?FAVORITO:0);
// Maestría con armaduras y escudos: los mismos puntos y la misma regla. Cada punto quita un 2,5 % de los costes de esa pieza y suma un 1 % a sus ventajas (con 20: la mitad de coste y un quinto más de ventaja).
// Si el estilo es favorito de tu clase, los costes se quedan además en la mitad.
const TIPOS_ARMADURA=["tela","cuero","malla","redondo","cometa"];
const costeArmadura=(pj,it)=>(1-.025*((pj.maestria||{})[it.tipo]||0))*(favorito(pj,it)?.5:1);
// Al ganar un combate. niveles = los de los enemigos caídos. Devuelve la frase para el registro cada 5 puntos, o "".
function practicarArma(pj,niveles){const t=pj.equipo.arma?pj.equipo.arma.tipo:"no",M=pj.maestria=pj.maestria||{},r=[];if(!niveles.some(n=>n>=pj.nivel-3))return"";
 const sube=k=>(M[k]||0)<MAESTRIA_SUBE&&(M[k]=(M[k]||0)+1)%5===0;
 if(sube(t))r.push(`Tu maestría con ${ARMA_CON[t]||t} sube al ${maestriaDe(pj,t)} %.`);
 for(const k of["cuerpo","secundaria"]){const a=pj.equipo[k]&&pj.equipo[k].tipo;if(TIPOS_ARMADURA.includes(a)&&sube(a))r.push(`Te acostumbras a llevar ${ARMADURA_CON[a]}: maestría ${M[a]} de ${MAESTRIA_SUBE}.`)}
 return r.join(" ")}
const ARMADURA_CON={tela:"túnica",cuero:"cuero",malla:"malla",redondo:"escudo redondo",cometa:"escudo grande"};
const ARMA_CON={espada:"la espada",hacha:"el hacha",maza:"la maza",lanza:"la lanza",arco:"el arco",baculo:"el báculo",daga:"la daga",laud:"el laúd",no:"los puños"};
// ---- Ventajas y costes del equipo ----
// def: cuánto de su defensa da la pieza (1 = normal). mod: cambio en otros atributos al llevarla. raro: coste extra para las clases que no están hechas a ella.
const EQUIPO_TIPO={
 tela:{def:.8,mod:{mag:.12},d:"Ligera"},
 cuero:{def:1,mod:{des:.05},d:"Flexible"},
 malla:{def:1.4,mod:{vel:-.15},d:"Pesada",raro:{fue:-.15,des:-.15,mag:-.15}},
 redondo:{def:1,mod:{},d:"Manejable",raro:{fue:-.1,des:-.1,mag:-.1}},
 cometa:{def:1.25,mod:{vel:-.1},d:"Grande y pesado",raro:{fue:-.15,des:-.15,mag:-.15}},
 casco:{def:.15,mod:{},d:"Pieza pequeña"},guantes:{def:.15,mod:{},d:"Pieza pequeña"},botas:{def:.15,mod:{},d:"Pieza pequeña"}};
const HECHAS_A_ESCUDO_Y_MALLA=["guerrero","paladin","custodio","clerigo"];
const TUNICA_MONJE=1.8; // el monje defiende con la túnica más que nadie con malla: no puede llevar escudo
const modEquipo=(pj,it)=>{if(!it)return{};const e=EQUIPO_TIPO[it.tipo]||{},m={...e.mod},x=efectosPieza(it).mod;for(const k in x)m[k]=(m[k]||0)+x[k];if(e.raro&&!HECHAS_A_ESCUDO_Y_MALLA.includes(pj.clase))for(const k in e.raro)m[k]=(m[k]||0)+e.raro[k];
 if(TIPOS_ARMADURA.includes(it.tipo)){const c=costeArmadura(pj,it),v=1+.01*((pj.maestria||{})[it.tipo]||0);for(const k in m)m[k]*=m[k]<0?c:v}return m};
// Ventajas [1, texto] y costes [0, texto] de una pieza, sin contar los atributos (esos salen de modEquipo).
const pctTxt=v=>`${v>0?"+":"−"}${(Math.round(Math.abs(v)*10)/10).toString().replace(".",",")}`;
const EFECTO_TXT={dan:["% de daño",1],crit:["puntos de crítico",1],acierto:["% de precisión",1]};
function efectosTxt(it,ef=efectosPieza(it)){const l=[];for(const k in EFECTO_TXT)if(ef[k])l.push([ef[k]>0?1:0,`${pctTxt(ef[k])} ${EFECTO_TXT[k][0]}`]);
 if(ef.perfora)l.push([ef.perfora>0?1:0,ef.perfora>0?`ignora un ${Math.round(ef.perfora)} % de la defensa`:`el enemigo defiende un ${Math.round(-ef.perfora)} % más`]);
 for(const k in ef.est)if(ef.est[k]>0)l.push([1,`tu ataque básico puede causar ${k} (${Math.round(ef.est[k])} %)`]);
 for(const k in ef.res)if(ef.res[k])l.push([ef.res[k]<0?1:0,`recibes un ${Math.round(Math.abs(ef.res[k])*100)} % ${ef.res[k]<0?"menos":"más"} de daño de ${k}`]);
 return l}
const modTxt=m=>Object.entries(m).filter(([,v])=>Math.abs(v)>=.0005).map(([k,v])=>[v>0?1:0,`${pctTxt(v*100)} % de ${ATR_NOMBRE[k]}`]);
// Lo que se lee en el objeto y en la tienda.
function rasgosEquipo(pj,it){const ex=[...efectosTxt(it),...(it.ranura==="arma"||!EQUIPO_TIPO[it.tipo]?modTxt(modEquipo(pj,it)):[])].map(x=>x[1]).join(", "),nr=(Array.isArray(it.rasgos)?it.rasgos:[]).map(r=>r&&r.n).filter(x=>typeof x==="string").join(" y "),cola=(ex?" · "+ex:"")+(nr?" · "+nr:"");
 if(it.ranura==="arma")return it.tipo==="nada"?"":`Maestría: haces el ${maestriaDe(pj,it.tipo,it)} % de daño${cola}`;const e=EQUIPO_TIPO[it.tipo];if(!e)return cola.slice(3);
 const m=modTxt(modEquipo(pj,it)).map(x=>x[1]).join(", "),def=(it.k||e.def)*efectosPieza(it).def;
 return`${e.d}: ${def>1.001?"mucha defensa":def<.999?"poca defensa":"defensa normal"}${m?", "+m:""}${cola}`}
// Partidas guardadas antes de las ranuras usaban arma/armadura/escudo/accesorio.
function migrarEquipo(pj){const e=pj.equipo,m={armadura:"cuerpo",escudo:"secundaria",accesorio:"cuello"};
 for(const[v,n]of Object.entries(m))if(e[v]){e[n]=e[v];delete e[v]}
 for(const[k,it]of Object.entries(e)){it.ranura=it.ranura||(k.startsWith("anillo")?"anillo":k);if(it.inicial===undefined&&it.nivel===1&&it.rareza==="Común"&&["arma","cuerpo","secundaria"].includes(k))it.inicial=1;if(k==="arma")it.dosManos=esDosManos(it);if(k==="cuello"&&!it.tipo)it.tipo="amuleto"}}
function aBolsa(pj,it){if(it.estilo)(pj.armeria=pj.armeria||{})[it.estilo]=1; // lo que ya has tenido en las manos: libro de armas y armaduras (estilos.js)
 const ig=it.id&&pj.inventario.find(i=>i.id===it.id);if(ig){ig.n+=it.n||1;return true}if(pj.inventario.length>=BOLSA_MAX)return false;pj.inventario.push(it);return true}
// Devuelve un texto de error o null si se pudo.
function quitar(pj,r){const it=pj.equipo[r];if(!it)return null;if(!aBolsa(pj,it))return"La bolsa está llena.";delete pj.equipo[r];return null}
// Talento «Mano Zurda»: una segunda arma de una mano en la mano secundaria (pieza de ranura "arma" guardada en equipo.secundaria).
const ARMAS_ZURDA=["espada","hacha","maza","daga"];
const puedeZurda=(pj,it)=>!!it&&pj.talento==="Mano Zurda"&&it.ranura==="arma"&&ARMAS_ZURDA.includes(it.tipo)&&!esDosManos(it)&&!!pj.equipo.arma&&ARMAS_ZURDA.includes(pj.equipo.arma.tipo)&&!esDosManos(pj.equipo.arma);
function equiparZurda(pj,idx){const it=pj.inventario[idx];if(!puedeZurda(pj,it))return"Necesitas un arma de una mano en cada mano.";if(it.nivel>pj.nivel)return`Necesitas nivel ${it.nivel}.`;
 pj.inventario.splice(idx,1);if(pj.equipo.secundaria)pj.inventario.push(pj.equipo.secundaria);pj.equipo.secundaria=it;return null}
// El monje pelea con las manos desnudas: no puede llevar armas ni escudo (las vendas de tipo "no" son sus puños).
const armaVetada=(pj,it)=>pj.clase==="monje"&&!!it&&(it.ranura==="arma"&&it.tipo!=="no"||it.ranura==="secundaria");
function equipar(pj,idx){const it=pj.inventario[idx];if(!it||!it.ranura)return"Eso no se puede equipar.";
 if(armaVetada(pj,it))return"Los monjes pelean con las manos desnudas: no pueden usar armas ni escudos.";
 if(it.nivel>pj.nivel)return`Necesitas nivel ${it.nivel}.`;
 let r=it.ranura==="anillo"?(!pj.equipo.anillo1?"anillo1":!pj.equipo.anillo2?"anillo2":"anillo1"):it.ranura;
 const salen=[r];if(it.dosManos)salen.push("secundaria");if(r==="secundaria"&&pj.equipo.arma&&pj.equipo.arma.dosManos)salen.push("arma");
 const ocupan=salen.filter(k=>pj.equipo[k]).length;if(pj.inventario.length-1+ocupan>BOLSA_MAX)return"No cabe lo que te quitarías.";
 pj.inventario.splice(idx,1);salen.forEach(k=>{if(pj.equipo[k]){pj.inventario.push(pj.equipo[k]);delete pj.equipo[k]}});pj.equipo[r]=it;return null}
// Aspecto visible según lo que lleva puesto.
function aspectoPJ(pj){const e=pj.equipo,sec=e.secundaria;return vestir({...pj.aspecto,armadura:e.cuerpo?e.cuerpo.tipo:"tela",arma:e.arma?e.arma.tipo:"nada",escudo:sec&&["redondo","cometa"].includes(sec.tipo)?sec.tipo:"no"})}
