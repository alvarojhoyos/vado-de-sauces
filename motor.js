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
 const tb={"Pies Ligeros":["des",2],"Lengua de Plata":["car",3],"Observador":["per",5]}[d.talento];if(tb)a[tb[0]]+=tb[1];
 const[arm,arma,esc]=EQUIPO_CLASE[d.clase];
 const eq={arma:{nombre:ARMA_NOMBRE[arma],ranura:"arma",tipo:arma,dosManos:DOS_MANOS.includes(arma),rareza:"Común",nivel:1,atr:CLASES[d.clase].ataca},cuerpo:{nombre:ARMADURA_NOMBRE[arm],ranura:"cuerpo",tipo:arm,rareza:"Común",nivel:1,atr:"dff"},cuello:{nombre:"Amuleto de hueso",ranura:"cuello",tipo:"amuleto",rareza:"Común",nivel:1,atr:"dfm"}};
 if(esc!=="no")eq.secundaria={nombre:esc==="cometa"?"Escudo de cometa":"Escudo redondo",ranura:"secundaria",tipo:esc,rareza:"Común",nivel:1};
 const pj={nombre:d.nombre,raza:d.raza,clase:d.clase,talento:d.talento,nacido:396,aspecto:normalizar(d.aspecto),personalidad:d.personalidad,rasgos:d.rasgos,
  nivel:1,xp:0,atr:a,azar,libres:0,puntosHab:0,cobre:20,equipo:eq,inventario:[{id:"racion",nombre:"Ración de viaje",n:2}]};
 const r=recursos(pj);pj.vida=r.vida;pj.mana=r.mana;pj.energia=r.energia;return pj}
function recursos(pj){const a=pj.atr,N=pj.nivel;let vida=10+3*a.vit+3*N;if(pj.talento==="Piel de Roble")vida=Math.round(vida*1.1);return{vida,mana:2*a.mag+3*N,energia:2*a.agu+3*N}}
// Bono de equipo (Parte 1): atributo final = (atributo + fijo) × (1 + %)
const RAREZA={"Común":[.3,.05],"Poco común":[.45,.10],"Raro":[.6,.15],"Épico":[.8,.22],"Legendario":[1,.30]};
function conEquipo(valor,pieza){if(!pieza)return valor;const[f,p]=RAREZA[pieza.rareza];return(valor+f*(2*pieza.nivel+4))*(1+p)}
function dinero(c){const o=Math.floor(c/100),p=Math.floor(c%100/10),k=c%10;return[o&&o+" o",p&&p+" p",(k||!(o||p))&&k+" c"].filter(Boolean).join(" ")}
function edad(pj,min){return fecha(min).anio-pj.nacido}
if(typeof module!=="undefined")module.exports={fecha,fase,oscuridad,crearPersonaje,recursos,conEquipo,dinero,xpSubir};

// ---------- equipo e inventario ----------
const DOS_MANOS=["lanza","arco","baculo"];
const RANURAS={anillo1:"Anillo",cabeza:"Cabeza",cuello:"Collar",arma:"Arma principal",cuerpo:"Armadura",secundaria:"Mano secundaria",manos:"Guantes",pies:"Botas",anillo2:"Anillo"};
const BOLSA_MAX=20; // espacios; los objetos iguales se apilan en uno
// Partidas guardadas antes de las ranuras usaban arma/armadura/escudo/accesorio.
function migrarEquipo(pj){const e=pj.equipo,m={armadura:"cuerpo",escudo:"secundaria",accesorio:"cuello"};
 for(const[v,n]of Object.entries(m))if(e[v]){e[n]=e[v];delete e[v]}
 for(const[k,it]of Object.entries(e)){it.ranura=it.ranura||(k.startsWith("anillo")?"anillo":k);if(k==="arma")it.dosManos=DOS_MANOS.includes(it.tipo);if(k==="cuello"&&!it.tipo)it.tipo="amuleto"}}
function aBolsa(pj,it){const ig=it.id&&pj.inventario.find(i=>i.id===it.id);if(ig){ig.n+=it.n||1;return true}if(pj.inventario.length>=BOLSA_MAX)return false;pj.inventario.push(it);return true}
// Devuelve un texto de error o null si se pudo.
function quitar(pj,r){const it=pj.equipo[r];if(!it)return null;if(!aBolsa(pj,it))return"La bolsa está llena.";delete pj.equipo[r];return null}
function equipar(pj,idx){const it=pj.inventario[idx];if(!it||!it.ranura)return"Eso no se puede equipar.";
 if(it.nivel>pj.nivel)return`Necesitas nivel ${it.nivel}.`;
 let r=it.ranura==="anillo"?(!pj.equipo.anillo1?"anillo1":!pj.equipo.anillo2?"anillo2":"anillo1"):it.ranura;
 const salen=[r];if(it.dosManos)salen.push("secundaria");if(r==="secundaria"&&pj.equipo.arma&&pj.equipo.arma.dosManos)salen.push("arma");
 const ocupan=salen.filter(k=>pj.equipo[k]).length;if(pj.inventario.length-1+ocupan>BOLSA_MAX)return"No cabe lo que te quitarías.";
 pj.inventario.splice(idx,1);salen.forEach(k=>{if(pj.equipo[k]){pj.inventario.push(pj.equipo[k]);delete pj.equipo[k]}});pj.equipo[r]=it;return null}
// Aspecto visible según lo que lleva puesto.
function aspectoPJ(pj){const e=pj.equipo,sec=e.secundaria;return vestir({...pj.aspecto,armadura:e.cuerpo?e.cuerpo.tipo:"tela",arma:e.arma?e.arma.tipo:"nada",escudo:sec&&["redondo","cometa"].includes(sec.tipo)?sec.tipo:"no"})}
