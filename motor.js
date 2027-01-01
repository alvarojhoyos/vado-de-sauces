/* T43 (V) */ 
// Motor: reglas y números (Parte 1). Sin IA.
const MESES=["Siembra","Brote","Flor","Sol Alto","Siega","Espiga","Vendimia","Hojarasca","Bruma","Escarcha","Hielo","Deshielo"];
const INICIO_ANIO=412, HORA_INICIO=10*60; // el juego empieza el 1 de Siembra de 412 ER, 10:00, tras el rito
function fecha(min){const t=Math.floor(min)+HORA_INICIO,dia=Math.floor(t/1440),h=Math.floor(t%1440/60),m=t%60;
 const anio=INICIO_ANIO+Math.floor(dia/360),dA=dia%360;return{dia:dA%30+1,mes:MESES[Math.floor(dA/30)],anio,h,m,diaAbs:dia+1,hora:String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")}}
function fase(h){return h<5?"noche":h<7?"amanecer":h<12?"mañana":h<18?"tarde":h<20?"atardecer":"noche"}
function oscuridad(h,m){const t=h+m/60;if(t>=7&&t<18)return 0;if(t>=18&&t<20.5)return(t-18)/2.5*.6;if(t>=5&&t<7)return(7-t)/2*.6;return .6}
const xpSubir=n=>n<=20?n*(n+9):Math.round(29*n*(1+(n-20)/80)); // T43 (V): XP para subir del nivel n al n+1. Hasta el 20 igual que antes (de 3 a ~10 enemigos de tu nivel por nivel); después crece despacio (21-100): unos 10 enemigos de tu nivel por nivel.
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
const LIGERAS={daga:14,arco:7}; // cortas o de lejos: a quien las lleva le aciertan menos; la daga, además, +5 puntos de crítico
function efectosPieza(it){const r={esquiva:it&&LIGERAS[it.tipo]||0,dan:0,crit:it&&it.tipo==="daga"?5:0,acierto:0,perfora:0,def:1,vamp:0,mod:{},res:{},est:{},elem:{}},n=x=>+x||0;
 for(const e of[estiloDe(it),...(it&&Array.isArray(it.rasgos)?it.rasgos:[])])if(e){for(const k of["dan","crit","acierto","perfora","def","vamp","esquiva"])r[k]+=n(e[k]);for(const g of["mod","res","est","elem"])for(const k in e[g]||{})r[g][k]=n(r[g][k])+n(e[g][k])}
 return r}
const RANURAS={anillo1:"Anillo",cabeza:"Cabeza",cuello:"Collar",arma:"Arma principal",cuerpo:"Armadura",secundaria:"Mano secundaria",manos:"Guantes",pies:"Botas",anillo2:"Anillo"};
const BOLSA_MAX=35; // espacios; los objetos iguales se apilan en uno
// ---- Requisitos, peso y maestría con arma ----
// Fuerza que piden la malla y los escudos (nivel 1); sube +3 cada 4 niveles de la pieza. Sin ella no te los puedes poner; lo que ya llevabas puesto en una partida guardada se queda.
const REQ_TIPO={malla:["fue",12],cometa:["fue",12],redondo:["fue",10]};
const PESO_TIPO={espada:3,hacha:4,maza:5,lanza:4,arco:2,baculo:3,daga:1,no:0,tela:2,cuero:5,malla:12,redondo:3,cometa:5,casco:2,guantes:1,botas:1.5,amuleto:.3,anillo:.1};
function reqDe(it){const r=it&&!it.inicial&&REQ_TIPO[it.tipo];return r?{atr:r[0],n:r[1]+Math.floor(((it.nivel||1)-1)*.75)}:null}
// Para el requisito cuenta el total del momento: el atributo más lo que suma lo que llevas puesto (atrFinal, combate.js), sin contar la propia pieza ni el plato que hayas comido.
const atrSin=(pj,k,sin)=>{const e={...pj.equipo};sin.forEach(r=>delete e[r]);return atrFinal({...pj,equipo:e,guiso:null},k)};
// Lo que tendrías para ponerte esa pieza: sin lo que saldría al hacerlo.
function atrParaPieza(pj,it,k){const r=it.ranura==="anillo"?(!pj.equipo.anillo1?"anillo1":!pj.equipo.anillo2?"anillo2":"anillo1"):it.ranura,sin=[r];
 if(it.dosManos)sin.push("secundaria");if(r==="secundaria"&&pj.equipo.arma&&pj.equipo.arma.dosManos)sin.push("arma");return atrSin(pj,k,sin)}
const faltaReq=(pj,it)=>{const q=reqDe(it);if(!q)return"";const v=atrParaPieza(pj,it,q.atr);return v+1e-9<q.n?`Necesitas ${q.n} de ${ATR_NOMBRE[q.atr]} para llevarlo (con lo que llevas puesto tienes ${Math.floor(v+1e-9)}).`:""};
// Ranuras cuyo requisito se cumple ahora mismo.
const cumpleReq=(pj,r)=>{const q=reqDe(pj.equipo[r]);return!q||atrSin(pj,q.atr,[r])+1e-9>=q.n};
const conReqCumplido=pj=>Object.keys(pj.equipo).filter(r=>reqDe(pj.equipo[r])&&cumpleReq(pj,r));
// Tras cambiar el equipo: lo que se cumplía antes («antes» = conReqCumplido) y ya no, vuelve a la bolsa, aunque esté llena: no se pierde nada. Lo que ya llevabas sin cumplirlo (partidas viejas) se queda.
function soltarSinReq(pj,antes,sueltas=[]){let cambia=true;while(cambia){cambia=false;for(const r of antes){const it=pj.equipo[r];if(it&&!cumpleReq(pj,r)){pj.inventario.push(it);delete pj.equipo[r];sueltas.push(it.nombre);cambia=true}}}return sueltas}
const pesoUni=it=>it.peso!==undefined?it.peso:it.ranura?(PESO_TIPO[it.tipo]!==undefined?PESO_TIPO[it.tipo]:2):it.material?.8:.4;
function cargaDe(pj){let t=0;pj.inventario.forEach(i=>t+=pesoUni(i)*(i.n||1));Object.values(pj.equipo).forEach(i=>t+=pesoUni(i));return Math.round(t*10)/10}
const capacidad=pj=>Math.round(30+3*pj.atr.fue);
// Pasado de peso no corres; por encima de PESO_TOPE veces tu capacidad tampoco caminas.
const PESO_TOPE=1.5;
const puedeCorrer=pj=>cargaDe(pj)<=capacidad(pj),puedeCaminar=pj=>cargaDe(pj)<=capacidad(pj)*PESO_TOPE;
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
 tela:{def:.8,mod:{mag:.2},d:"Ligera"},
 cuero:{def:1,mod:{des:.08},d:"Flexible"},
 malla:{def:1.4,mod:{vel:-.15},d:"Pesada",raro:{vel:-.15}},
 redondo:{def:1,mod:{},d:"Manejable",raro:{vel:-.1}},
 cometa:{def:1.25,mod:{vel:-.1},d:"Grande y pesado",raro:{vel:-.15}},
 casco:{def:.15,mod:{},d:"Pieza pequeña"},guantes:{def:.15,mod:{},d:"Pieza pequeña"},botas:{def:.15,mod:{},d:"Pieza pequeña"}};
// ---- Daño de las armas ----
// Cada arma tiene daño propio y escala con un atributo, al que además suma puntos (statArma). Ataque = daño del arma + la mitad del atributo, ya con esos puntos. Un golpe de Poder 10 usa el ataque entero; uno de Poder 20, el doble.
// Para no contar el arma dos veces, lo que sus puntos aportan al ataque se descuenta de su daño: el ataque con el arma es el mismo que si no los diera, y lo que mejora es el resto (precisión, hechizos, golpes sin arma).
// refAtr: atributo de ataque de un personaje que lo entrena, por nivel. La mitad de esa cifra va en el arma y la otra mitad la pone el jugador.
const ESCALA=.5,refAtr=n=>11+3*n;
const ARMA_A_STAT=.5; // qué parte de lo que una pieza de su nivel y rareza subiría va al atributo
const mejoraArma=it=>{const[f,p]=RAREZA[it.rareza],n=it.nivel||1;return(f*(2*n+4)*(1+p)+p*refAtr(n))*(it.dosManos?2:1)};
// Puntos que suma al atributo con el que escala. Los puños del monje no son una pieza: no suman.
const statArma=it=>it&&RAREZA[it.rareza]&&it.tipo!=="no"&&it.tipo!=="nada"?Math.max(1,Math.round(ARMA_A_STAT*mejoraArma(it))):0;
const danoArma=it=>refAtr(it.nivel||1)*(1-ESCALA)+mejoraArma(it)-ESCALA*statArma(it);
// Con qué escala: las armas de tu clase, con el atributo de ataque de tu clase (la espada del pícaro con Destreza, la maza del clérigo con Magia); las demás, con el suyo.
const ESCALA_ARMA={espada:"fue",hacha:"fue",maza:"fue",lanza:"fue",daga:"des",arco:"des",baculo:"mag",laud:"mag"};
const escalaArma=(clase,t)=>ARMAS_CLASE[clase][0].split(" ").includes(t)?CLASES[clase].ataca:ESCALA_ARMA[t]||"fue";
// Fuerza propia de lo que no sale del arma (hechizos sin báculo, aliento, puñetazos): la de un arma Común de tu nivel.
const danoPropio=n=>refAtr(n)*(1-ESCALA)+mejoraArma({rareza:"Común",nivel:n});
const HECHAS_A_ESCUDO_Y_MALLA=["guerrero","paladin","custodio","clerigo"];
const TUNICA_MONJE=1.8; // el monje defiende con la túnica más que nadie con malla: no puede llevar escudo
const modEquipo=(pj,it)=>{if(!it)return{};const e=EQUIPO_TIPO[it.tipo]||{},m={...e.mod},x=efectosPieza(it).mod;for(const k in x)m[k]=(m[k]||0)+x[k];if(e.raro&&!HECHAS_A_ESCUDO_Y_MALLA.includes(pj.clase))for(const k in e.raro)m[k]=(m[k]||0)+e.raro[k];
 if(TIPOS_ARMADURA.includes(it.tipo)){const c=costeArmadura(pj,it),v=1+.01*((pj.maestria||{})[it.tipo]||0);for(const k in m)m[k]*=m[k]<0?c:v}return m};
// Ventajas [1, texto] y costes [0, texto] de una pieza, sin contar los atributos (esos salen de modEquipo).
const pctTxt=v=>`${v>0?"+":"−"}${(Math.round(Math.abs(v)*10)/10).toString().replace(".",",")}`;
const EFECTO_TXT={dan:["% de daño",1],crit:["puntos de crítico",1],acierto:["% de precisión",1]};
function efectosTxt(it,ef=efectosPieza(it)){const l=[];for(const k in EFECTO_TXT)if(ef[k])l.push([ef[k]>0?1:0,`${pctTxt(ef[k])} ${EFECTO_TXT[k][0]}`]);
 if(ef.esquiva)l.push([1,`los enemigos te aciertan un ${ef.esquiva} % menos`]);
 if(ef.perfora)l.push([ef.perfora>0?1:0,ef.perfora>0?`ignora un ${Math.round(ef.perfora)} % de la defensa`:`el enemigo defiende un ${Math.round(-ef.perfora)} % más`]);
 for(const k in ef.elem)if(ef.elem[k]>0)l.push([1,`+${ef.elem[k]} de daño de ${k} al golpear con el arma`]);
 if(ef.vamp>0)l.push([1,`recuperas un ${ef.vamp} % del daño que hace tu arma`]);
 for(const k in ef.est)if(ef.est[k]>0)l.push([1,`tu ataque básico puede causar ${k} (${Math.round(ef.est[k])} %)`]);
 for(const k in ef.res)if(ef.res[k])l.push([ef.res[k]<0?1:0,`recibes un ${Math.round(Math.abs(ef.res[k])*100)} % ${ef.res[k]<0?"menos":"más"} de daño de ${k}`]);
 return l}
const modTxt=m=>Object.entries(m).filter(([,v])=>Math.abs(v)>=.0005).map(([k,v])=>[v>0?1:0,`${pctTxt(v*100)} % de ${ATR_NOMBRE[k]}`]);
// Lo que se lee en el objeto y en la tienda.
function rasgosEquipo(pj,it){const ex=[...efectosTxt(it),...(it.ranura==="arma"||!EQUIPO_TIPO[it.tipo]?modTxt(modEquipo(pj,it)):[])].map(x=>x[1]).join(", "),nr=(Array.isArray(it.rasgos)?it.rasgos:[]).map(r=>r&&r.n).filter(x=>typeof x==="string").join(" y "),cola=(ex?" · "+ex:"")+(nr?" · "+nr:"");
 if(it.ranura==="arma")return it.tipo==="nada"?"":`Maestría: haces el ${maestriaDe(pj,it.tipo,it)} % de daño${cola}`;const e=EQUIPO_TIPO[it.tipo];if(!e)return cola.slice(3);
 const m=modTxt(modEquipo(pj,it)).map(x=>x[1]).join(", "),def=(it.k||e.def)*efectosPieza(it).def;
 return`${(estiloDe(it)||{}).tag||e.d}: ${def>1.001?"mucha defensa":def<.999?"poca defensa":"defensa normal"}${m?", "+m:""}${cola}`}
// Partidas guardadas antes de las ranuras usaban arma/armadura/escudo/accesorio.
function migrarEquipo(pj){const e=pj.equipo,m={armadura:"cuerpo",escudo:"secundaria",accesorio:"cuello"};
 for(const[v,n]of Object.entries(m))if(e[v]){e[n]=e[v];delete e[v]}
 for(const[k,it]of Object.entries(e)){it.ranura=it.ranura||(k.startsWith("anillo")?"anillo":k);if(it.inicial===undefined&&it.nivel===1&&it.rareza==="Común"&&["arma","cuerpo","secundaria"].includes(k))it.inicial=1;if(k==="arma")it.dosManos=esDosManos(it);if(k==="cuello"&&!it.tipo)it.tipo="amuleto"}}
function aBolsa(pj,it){if(it.unica)(pj.unicas=pj.unicas||{})[it.unica]=1; // ya la tuviste: la tienda no la vuelve a ofrecer
 if(it.estilo)(pj.armeria=pj.armeria||{})[it.estilo]=1; // lo que ya has tenido en las manos: la forja solo repite estilos conocidos
 const ig=it.id&&it.kg===undefined&&pj.inventario.find(i=>i.id===it.id&&i.kg===undefined);if(ig){ig.n+=it.n||1;return true}if(pj.inventario.length>=BOLSA_MAX)return false;pj.inventario.push(it);return true}
// Devuelve un texto de error o null si se pudo.
function quitar(pj,r,sueltas){const it=pj.equipo[r];if(!it)return null;const antes=conReqCumplido(pj);if(!aBolsa(pj,it))return"La bolsa está llena.";delete pj.equipo[r];soltarSinReq(pj,antes,sueltas);return null}
// Talento «Mano Zurda»: una segunda arma de una mano en la mano secundaria (pieza de ranura "arma" guardada en equipo.secundaria).
const ARMAS_ZURDA=["espada","hacha","maza","daga"];
const puedeZurda=(pj,it)=>!!it&&pj.talento==="Mano Zurda"&&it.ranura==="arma"&&ARMAS_ZURDA.includes(it.tipo)&&!esDosManos(it)&&!!pj.equipo.arma&&ARMAS_ZURDA.includes(pj.equipo.arma.tipo)&&!esDosManos(pj.equipo.arma);
function equiparZurda(pj,idx,sueltas){const it=pj.inventario[idx];if(!puedeZurda(pj,it))return"Necesitas un arma de una mano en cada mano.";if(it.nivel>pj.nivel)return`Necesitas nivel ${it.nivel}.`;
 const antes=conReqCumplido(pj).filter(r=>r!=="secundaria");pj.inventario.splice(idx,1);if(pj.equipo.secundaria)pj.inventario.push(pj.equipo.secundaria);pj.equipo.secundaria=it;soltarSinReq(pj,antes,sueltas);return null}
// El monje pelea con las manos desnudas: no puede llevar armas ni escudo (las vendas de tipo "no" son sus puños).
const armaVetada=(pj,it)=>pj.clase==="monje"&&!!it&&(it.ranura==="arma"&&it.tipo!=="no"||it.ranura==="secundaria");
function equipar(pj,idx,sueltas){const it=pj.inventario[idx];if(!it||!it.ranura)return"Eso no se puede equipar.";
 if(armaVetada(pj,it))return"Los monjes pelean con las manos desnudas: no pueden usar armas ni escudos.";
 if(it.nivel>pj.nivel)return`Necesitas nivel ${it.nivel}.`;
 {const f=faltaReq(pj,it);if(f)return f}
 let r=it.ranura==="anillo"?(!pj.equipo.anillo1?"anillo1":!pj.equipo.anillo2?"anillo2":"anillo1"):it.ranura;
 const salen=[r];if(it.dosManos)salen.push("secundaria");if(r==="secundaria"&&pj.equipo.arma&&pj.equipo.arma.dosManos)salen.push("arma");
 const ocupan=salen.filter(k=>pj.equipo[k]).length;if(pj.inventario.length-1+ocupan>BOLSA_MAX)return"No cabe lo que te quitarías.";
 const antes=conReqCumplido(pj).filter(k=>!salen.includes(k));pj.inventario.splice(idx,1);salen.forEach(k=>{if(pj.equipo[k]){pj.inventario.push(pj.equipo[k]);delete pj.equipo[k]}});pj.equipo[r]=it;soltarSinReq(pj,antes,sueltas);return null}
// Aspecto visible según lo que lleva puesto.
function aspectoPJ(pj){const e=pj.equipo,sec=e.secundaria;return vestir({...pj.aspecto,armadura:e.cuerpo?e.cuerpo.tipo:"tela",arma:e.arma?e.arma.tipo:"nada",escudo:sec&&["redondo","cometa"].includes(sec.tipo)?sec.tipo:"no",...aspectoPrendas(e,pj.sinCasco)})}

