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
function conEquipo(valor,pieza){if(!pieza)return valor;const[f,p]=RAREZA[pieza.rareza],v=(valor+f*(2*pieza.nivel+4))*(1+p);return pieza.dosManos?2*v-valor:v}
function dinero(c){const o=Math.floor(c/100),p=Math.floor(c%100/10),k=c%10;return[o&&o+" oro",p&&p+" plata",(k||!(o||p))&&k+" cobre"].filter(Boolean).join(" · ")}
function edad(pj,min){return fecha(min).anio-pj.nacido}
if(typeof module!=="undefined")module.exports={fecha,fase,oscuridad,crearPersonaje,recursos,conEquipo,dinero,xpSubir};

// ---------- equipo e inventario ----------
const DOS_MANOS=["lanza","arco","baculo"];
const RANURAS={anillo1:"Anillo",cabeza:"Cabeza",cuello:"Collar",arma:"Arma principal",cuerpo:"Armadura",secundaria:"Mano secundaria",manos:"Guantes",pies:"Botas",anillo2:"Anillo"};
const BOLSA_MAX=20; // espacios; los objetos iguales se apilan en uno
// ---- Requisitos, peso y maestría con arma ----
// Requisito de atributo por tipo de pieza (nivel 1); sube +3 cada 4 niveles de la pieza. No bloquea: penaliza.
const REQ_TIPO={espada:["fue",11],hacha:["fue",12],maza:["fue",13],lanza:["fue",12],arco:["des",12],daga:["des",10],baculo:["mag",13],malla:["fue",12],cometa:["fue",12],redondo:["fue",10]};
const PESO_TIPO={espada:3,hacha:4,maza:5,lanza:4,arco:2,baculo:3,daga:1,no:0,tela:2,cuero:5,malla:12,redondo:3,cometa:5,amuleto:.3,anillo:.1};
function reqDe(it){const r=it&&!it.inicial&&REQ_TIPO[it.tipo];return r?{atr:r[0],n:r[1]+Math.floor(((it.nivel||1)-1)*.75)}:null}
function deficit(pj,it){const q=reqDe(it);return q?Math.max(0,q.n-pj.atr[q.atr]):0}
const pesoUni=it=>it.peso!==undefined?it.peso:it.ranura?(PESO_TIPO[it.tipo]!==undefined?PESO_TIPO[it.tipo]:2):it.material?.8:.4;
function cargaDe(pj){let t=0;pj.inventario.forEach(i=>t+=pesoUni(i)*(i.n||1));Object.values(pj.equipo).forEach(i=>t+=pesoUni(i));return Math.round(t*10)/10}
const capacidad=pj=>Math.round(15+2*pj.atr.fue);
// Fracción de velocidad y agilidad que se pierde por ir pasado de peso (1 % por cada 1 % de exceso, máximo 60 %).
const sobrecarga=pj=>Math.max(0,Math.min(.6,cargaDe(pj)/capacidad(pj)-1));
// Maestría con arma: 50–150 % del daño del arma. Empieza según la afinidad de la clase.
const AFIN={barbaro:{hacha:100,maza:100,espada:80,lanza:70,daga:60,no:80},bardo:{daga:100,espada:100,arco:80,baculo:70,lanza:60},brujo:{baculo:100,daga:100,espada:70,maza:60},
 clerigo:{maza:100,baculo:100,lanza:70,espada:60},druida:{baculo:100,lanza:100,daga:70,arco:70,maza:60},explorador:{arco:100,daga:100,espada:80,lanza:80,hacha:60},
 guerrero:{espada:100,hacha:100,lanza:100,maza:90,daga:70,arco:60},hechicero:{baculo:100,daga:100,arco:60},mago:{baculo:100,daga:80,arco:60},
 monje:{no:100,baculo:100,lanza:80,daga:80,espada:60,maza:60},paladin:{espada:100,maza:100,lanza:90,hacha:80,baculo:60},
 picaro:{daga:100,espada:90,arco:90,lanza:60},custodio:{maza:100,hacha:80,espada:100,lanza:100,daga:60}};
const MAESTRIA_TIPOS=["espada","hacha","maza","lanza","daga","arco","baculo","no"];
const maestriaBase=(clase,t)=>(AFIN[clase]||{})[t]||(t==="no"?60:50);
const maestriaDe=(pj,t)=>{const x=(pj.maestria||{})[t];return x?x.m:maestriaBase(pj.clase,t)};
// Una vez por golpe con el arma: lento (4 golpes por 1 % al principio, hasta ~10 cerca del 150 %).
function ganarMaestria(pj,t){const M=pj.maestria=pj.maestria||{},x=M[t]=M[t]||{m:maestriaBase(pj.clase,t),p:0};if(x.m>=150)return null;
 x.p++;const need=4+.08*(x.m-50);if(x.p>=need){x.p-=need;x.m++;return x}return null}
// Partidas guardadas antes de las ranuras usaban arma/armadura/escudo/accesorio.
function migrarEquipo(pj){const e=pj.equipo,m={armadura:"cuerpo",escudo:"secundaria",accesorio:"cuello"};
 for(const[v,n]of Object.entries(m))if(e[v]){e[n]=e[v];delete e[v]}
 for(const[k,it]of Object.entries(e)){it.ranura=it.ranura||(k.startsWith("anillo")?"anillo":k);if(it.inicial===undefined&&it.nivel===1&&it.rareza==="Común"&&["arma","cuerpo","secundaria"].includes(k))it.inicial=1;if(k==="arma")it.dosManos=DOS_MANOS.includes(it.tipo);if(k==="cuello"&&!it.tipo)it.tipo="amuleto"}}
function aBolsa(pj,it){const ig=it.id&&pj.inventario.find(i=>i.id===it.id);if(ig){ig.n+=it.n||1;return true}if(pj.inventario.length>=BOLSA_MAX)return false;pj.inventario.push(it);return true}
// Devuelve un texto de error o null si se pudo.
function quitar(pj,r){const it=pj.equipo[r];if(!it)return null;if(!aBolsa(pj,it))return"La bolsa está llena.";delete pj.equipo[r];return null}
// Talento «Mano Zurda»: una segunda arma de una mano en la mano secundaria (pieza de ranura "arma" guardada en equipo.secundaria).
const ARMAS_ZURDA=["espada","hacha","maza","daga"];
const puedeZurda=(pj,it)=>!!it&&pj.talento==="Mano Zurda"&&it.ranura==="arma"&&ARMAS_ZURDA.includes(it.tipo)&&!!pj.equipo.arma&&ARMAS_ZURDA.includes(pj.equipo.arma.tipo);
function equiparZurda(pj,idx){const it=pj.inventario[idx];if(!puedeZurda(pj,it))return"Necesitas un arma de una mano en cada mano.";if(it.nivel>pj.nivel)return`Necesitas nivel ${it.nivel}.`;
 pj.inventario.splice(idx,1);if(pj.equipo.secundaria)pj.inventario.push(pj.equipo.secundaria);pj.equipo.secundaria=it;return null}
// El monje pelea con los puños: no puede llevar armas (las vendas de tipo "no" son sus puños).
const armaVetada=(pj,it)=>pj.clase==="monje"&&!!it&&it.ranura==="arma"&&it.tipo!=="no";
function equipar(pj,idx){const it=pj.inventario[idx];if(!it||!it.ranura)return"Eso no se puede equipar.";
 if(armaVetada(pj,it))return"Los monjes pelean con los puños: no pueden usar armas.";
 if(it.nivel>pj.nivel)return`Necesitas nivel ${it.nivel}.`;
 let r=it.ranura==="anillo"?(!pj.equipo.anillo1?"anillo1":!pj.equipo.anillo2?"anillo2":"anillo1"):it.ranura;
 const salen=[r];if(it.dosManos)salen.push("secundaria");if(r==="secundaria"&&pj.equipo.arma&&pj.equipo.arma.dosManos)salen.push("arma");
 const ocupan=salen.filter(k=>pj.equipo[k]).length;if(pj.inventario.length-1+ocupan>BOLSA_MAX)return"No cabe lo que te quitarías.";
 pj.inventario.splice(idx,1);salen.forEach(k=>{if(pj.equipo[k]){pj.inventario.push(pj.equipo[k]);delete pj.equipo[k]}});pj.equipo[r]=it;return null}
// Aspecto visible según lo que lleva puesto.
function aspectoPJ(pj){const e=pj.equipo,sec=e.secundaria;return vestir({...pj.aspecto,armadura:e.cuerpo?e.cuerpo.tipo:"tela",arma:e.arma?e.arma.tipo:"nada",escudo:sec&&["redondo","cometa"].includes(sec.tipo)?sec.tipo:"no"})}
