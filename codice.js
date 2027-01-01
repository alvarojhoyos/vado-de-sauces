// ===================== CÓDICES DEL VALLE (T39, 18-12-2026) =====================
// Diseño APROBADO 12-12 (05-decisiones y Motor Parte 2b): un códice se vincula para siempre, uno por personaje,
// y abre un árbol propio de 3 ramas × 3 hojas (común, poco común y la rareza del códice).
// Cada hoja cuesta puntos de habilidad según su rareza (común 1, poco común 2, raro 3, épico 4, legendario 5)
// y se abre en orden dentro de su rama. Todo por reglas del motor, sin IA.
// Va después de arbol.js y antes de juego.js.
// Guardado: solo añade pj.codice {id, nombre, dia, nivel}. Las hojas aprendidas van en pj.hab (activas) y pj.pas (pasivas),
// igual que las de clase. Las partidas viejas cargan igual.
// El árbol de «Juramento del Vigía» es el aprobado; los otros 7 son PROPUESTA de Claude (nombres y números cambiables).

Object.assign(RAR_COSTO,{E:13,L:16});Object.assign(RAR_NOM,{E:"Épico",L:"Legendario"});Object.assign(RAR_PTS,{E:4,L:5});
const RAR_LARGO={C:"Común",P:"Poco común",R:"Raro",E:"Épico",L:"Legendario"};

// Hoja activa: los mismos campos que HAB (p, t, est, todos, cura, escudo, mej…). Dos campos nuevos que resuelve este archivo (y sirve también para las subclases):
//  y: segundo efecto tras el principal {est:[estado,%] al objetivo, mej:{…} sobre sí, limpia:1 quita sus estados, debil:1 descubre una debilidad}
//  vidaCosto: fracción de la Vida máxima que paga al usarla (nunca baja de 1).
// Hoja pasiva: {pas:{…}} con las claves del rasgo (crit, dmg, recibe, evade, cura, oro, matarCura…) y tres nuevas:
//  enPie (una vez por combate queda con 1 de Vida en vez de caer), noche (daño extra de 00:00 a 04:00 y sin Flojera), forja (suma a la prueba de Herrería).
// atr: atributo con el que pega; una lista = el más alto del personaje (y si es Magia gasta Maná).
const CODICES={
 vigia:{nombre:"Juramento del Vigía",forma:"Emblema de bronce de la vieja guardia",r:"R",atr:"fue",g:"ene",icono:"amuleto",precio:200,
  afin:"Custodio, paladín, guerrero",donde:"Lo lleva Grukk el Tuerto en la Torre del Vigía",
  ramas:[["Guardia",[
    {nombre:"Postura del vigía",protege:1,y:{est:["Provocado",30]}},
    {nombre:"Muralla viva",mej:{id:"Muralla viva",t:2,recibe:-25}},
    {nombre:"Último en pie",pas:{enPie:1}}]],
   ["Lanza",[
    {nombre:"Estocada larga",p:10,t:"Perforante",prio:1},
    {nombre:"Barrido de asta",p:13,todos:1},
    {nombre:"Lanza del faro",p:23,t:"Luz",nofalla:1}]],
   ["Faro",[
    {nombre:"Ojo de la torre",est:["Marcado",100],y:{debil:1}},
    {nombre:"Señal de fuego",est:["Ceguera",50],todos:1},
    {nombre:"Faro en la noche",pas:{noche:.2}}]]]},
 contrabandista:{nombre:"Manual del Contrabandista",forma:"Cuaderno de trucos y códigos",r:"P",atr:"des",g:"ene",icono:"libro",precio:60,
  afin:"Pícaro, explorador, bardo",donde:"A veces lo lleva un contrabandista del Cañaveral",
  ramas:[["Trucos",[
    {nombre:"Pimienta en los ojos",p:6,est:["Ceguera",40]},
    {nombre:"Petardo de río",p:12,t:"Fuego",todos:1},
    {nombre:"Humo de brea",prio:1,est:["Ceguera",60],todos:1}]],
   ["Filo sucio",[
    {nombre:"Hoja untada",p:8,est:["Veneno",50]},
    {nombre:"Corte de anzuelo",p:12,est:["Sangrado",50]},
    {nombre:"Cuchillo de mil sellos",p:16,esp:"furtivo"}]],
   ["Lengua",[
    {nombre:"Cháchara",est:["Confusión",40],atr:"car"},
    {nombre:"Salida por la trastienda",prio:1,mej:{id:"Trastienda",t:2,evade:50,huida:100}},
    {nombre:"Precio de amigo",pas:{oro:.15}}]]]},
 garra:{nombre:"Garra del Huargo",forma:"Colmillo ritual de los cazadores orcos",r:"P",atr:["fue","des"],g:"ene",icono:"colmillo",precio:60,
  afin:"Bárbaro, explorador, druida de la Luna",donde:"Urga, si confía en ti",
  ramas:[["Manada",[
    {nombre:"Aullido de manada",anima:1,grupo:1},
    {nombre:"Lomo con lomo",mej:{id:"Lomo con lomo",t:3,def:25,atk:10}},
    {nombre:"Sangre de la manada",pas:{matarCura:.08}}]],
   ["Caza",[
    {nombre:"Olfato",est:["Marcado",100]},
    {nombre:"Tras el rastro",p:14,crit:20},
    {nombre:"Desjarrete",p:16,est:["Ralentizado",60]}]],
   ["Bestia",[
    {nombre:"Colmillo",p:12,t:"Perforante",est:["Sangrado",30]},
    {nombre:"Furia del huargo",mej:{id:"Furia del huargo",t:3,atk:30,def:-15}},
    {nombre:"Dentellada",p:18,roba:.25}]]]},
 juncia:{nombre:"Libro de Juncia",forma:"Grimorio de la bruja del Remanso",r:"R",atr:"mag",g:"mana",icono:"libro",precio:200,
  afin:"Brujo, mago, pícaro embaucador",donde:"Lo guarda Madre Juncia en el Remanso",
  ramas:[["Maldición",[
    {nombre:"Mal de junco",est:["Debilitado",60]},
    {nombre:"Maldición de la orilla",est:["Marcado",100],y:{est:["Debilitado",60]}},
    {nombre:"Palabra de la bruja",p:22,t:"Sombra",esp:"mortal"}]],
   ["Engaño",[
    {nombre:"Voz entre juncos",p:10,t:"Psíquico",est:["Confusión",30]},
    {nombre:"Doble de niebla",prio:1,mej:{id:"Doble de niebla",t:2,evade:40}},
    {nombre:"Pesadilla",p:15,t:"Psíquico",todos:1,est:["Miedo",50]}]],
   ["Pantano",[
    {nombre:"Escupitajo de cieno",p:12,t:"Ácido"},
    {nombre:"Agua estancada",p:12,t:"Agua",todos:1,est:["Ralentizado",30]},
    {nombre:"Abrazo del fango",p:20,t:"Ácido",est:["Enredado",60]}]]]},
 cronica:{nombre:"Crónica de Aurel",forma:"Libro de oraciones viejo",r:"R",atr:"mag",g:"mana",icono:"libro",precio:200,
  afin:"Clérigo, paladín, custodio",donde:"Doña Remedios, si te considera digno",
  ramas:[["Llama Quieta",[
    {nombre:"Vela del camino",cura:12},
    {nombre:"Página de la Llama",p:15,t:"Luz",nofalla:1},
    {nombre:"Luz de vigilia",cura:22,prio:1}]],
   ["Vigilia",[
    {nombre:"Rezo breve",y:{limpia:1}},
    {nombre:"Velador",pas:{noche:.1}},
    {nombre:"Vigilia de Aurel",esp:"pureza"}]],
   ["Refugio",[
    {nombre:"Manto de la Crónica",escudo:12},
    {nombre:"Umbral sagrado",mej:{id:"Umbral sagrado",t:3,recibe:-30}},
    {nombre:"Refugio de Aurel",pas:{recibe:-10,recibeMag:-10}}]]]},
 forja:{nombre:"Notas de la Forja Negra",forma:"Cuaderno de Brokk",r:"R",atr:"fue",g:"ene",icono:"libro",precio:200,
  afin:"Guerrero, custodio, cualquiera que forje",donde:"Brokk, al ganarte su confianza",
  ramas:[["Yunque",[
    {nombre:"Ojo de fragua",pas:{forja:5}},
    {nombre:"Mano de Yunquehondo",pas:{forja:10}},
    {nombre:"Secreto de la Forja Negra",pas:{forja:15}}]],
   ["Martillo",[
    {nombre:"Martillazo",p:14,t:"Contundente"},
    {nombre:"Golpe de fragua",p:14,t:"Fuego",est:["Quemadura",40]},
    {nombre:"Yunque que cae",p:24,t:"Contundente",est:["Aturdido",40]}]],
   ["Temple",[
    {nombre:"Templado",mej:{id:"Templado",t:3,def:30}},
    {nombre:"Piel de acero",pas:{recibe:-8}},
    {nombre:"Temple negro",escudo:28,atr:"fue"}]]]},
 vientos:{nombre:"Cuaderno de los Vientos",forma:"Libreta de Brisela, con un viento apretado entre las tapas",r:"R",atr:["des","mag"],icono:"libro",precio:400,
  afin:"Explorador, pícaro, mago, hechicero, bardo",donde:"Lo guarda el viento en lo alto de una torre sin viento",
  ramas:[["Racha",[
    {nombre:"Racha",p:11,t:"Viento"},
    {nombre:"Remolino",p:12,t:"Viento",todos:1},
    {nombre:"Cuarenta años de aire",p:25,t:"Viento",est:["Aturdido",30]}]],
   ["Calma",[
    {nombre:"Ni una hoja",est:["Ralentizado",60]},
    {nombre:"Ojo de la tormenta",prio:1,mej:{id:"Ojo de la tormenta",t:2,evade:40}},
    {nombre:"Pulmones de sierra",pas:{evade:6}}]],
   ["Parte del tiempo",[
    {nombre:"Leer las nubes",est:["Marcado",100]},
    {nombre:"Viento a favor",mej:{id:"Viento a favor",t:3,evade:15},grupo:1},
    {nombre:"Frente frío",p:16,t:"Hielo",todos:1,est:["Ralentizado",30]}]]]},
 llaves:{nombre:"Libro de las Once Llaves",forma:"Registro de cuentas con once broches",r:"E",atr:"fue",g:"ene",icono:"libro",precio:900,
  afin:"Custodio, guerrero, paladín, bárbaro",donde:"Lo lleva el último guardián de una fortaleza cerrada por dentro",
  ramas:[["Cerradura",[
    {nombre:"Echar la llave",est:["Enredado",60]},
    {nombre:"Doble vuelta",p:15,t:"Contundente",est:["Enredado",40]},
    {nombre:"Once cerrojos",p:28,t:"Roca",todos:1}]],
   ["Guardia",[
    {nombre:"Turno de noche",mej:{id:"Turno de noche",t:3,def:25}},
    {nombre:"Hombro con hombro",protege:1,grupo:1},
    {nombre:"Puerta que no se abre",pas:{recibe:-10}}]],
   ["Cuentas",[
    {nombre:"Cobrar lo que se debe",p:12,roba:.25},
    {nombre:"Interés compuesto",p:16,est:["Sangrado",50]},
    {nombre:"Deuda saldada",pas:{matarCura:.1,dmg:.06}}]]]},
 cantar:{nombre:"Cantar del Círculo",forma:"Tatuaje élfico del linaje de Sareth",r:"E",atr:"mag",g:"mana",icono:"pergamino",precio:600,
  afin:"Druida, clérigo, bardo",donde:"En la savia del Viejo Corteza, en el Corazón del bosque",
  ramas:[["Raíz",[
    {nombre:"Raíz que sujeta",est:["Enredado",60]},
    {nombre:"Piedra del círculo",p:16,t:"Roca",est:["Aturdido",30]},
    {nombre:"Bosque que despierta",p:28,t:"Naturaleza",todos:1}]],
   ["Sello",[
    {nombre:"Sello menor",escudo:15},
    {nombre:"Purificar",p:16,t:"Luz",nofalla:1},
    {nombre:"Sello del Círculo",escudo:30,y:{mej:{id:"Sello del Círculo",t:3,inmune:1}}}]],
   ["Canto",[
    {nombre:"Canto de savia",regen:6},
    {nombre:"Canto de los viejos",anima:1,protege:1,grupo:1},
    {nombre:"Canto del linaje",pas:{cura:.2,dmg:.08}}]]]},
 piedra:{nombre:"Fragmento de Piedra Sed",forma:"Esquirla negra incrustada en la piel",r:"L",atr:["mag","fue"],icono:"gema",precio:2000,
  afin:"Brujo, bárbaro, mago nigromante",donde:"En lo hondo de la Mina Honda, en el Engendro de la Veta",
  ramas:[["Sed",[
    {nombre:"Sorbo",p:10,t:"Necrótico",roba:.3},
    {nombre:"Sed de piedra",p:16,t:"Necrótico",roba:.5},
    {nombre:"Abrazo de la Veta",p:20,t:"Necrótico",todos:1,roba:.4}]],
   ["Ceniza",[
    {nombre:"Ceniza en la piel",p:10,t:"Necrótico",est:["Debilitado",40]},
    {nombre:"Lluvia de ceniza",p:13,t:"Necrótico",todos:1},
    {nombre:"Ceniza gris",p:26,t:"Necrótico",est:["Miedo",60]}]],
   ["Precio",[
    {nombre:"Trato de piedra",esp:"pacto",gratis:1},
    {nombre:"Sangre por fuerza",vidaCosto:.15,mej:{id:"Sangre por fuerza",t:3,atk:40}},
    {nombre:"El precio",p:40,t:"Necrótico",vidaCosto:.25}]]]}};
const NODO_R=c=>["C","P",c.r];

// Registro: activas en HAB (c:"codice"), pasivas en CPAS. Ids estables: cod_<códice>_<rama><hoja>.
const CPAS={};
for(const[cid,c]of Object.entries(CODICES)){
 c.hojas=[];
 c.ramas.forEach(([rama,nodos],ri)=>nodos.forEach((x,ni)=>{const id=`cod_${cid}_${ri+1}${ni+1}`,r=NODO_R(c)[ni],base={id,cod:cid,rama,ri,ni,r,nombre:x.nombre};
  if(x.pas)CPAS[id]={...base,rz:x.pas};
  else HAB[id]={c:"codice",n:1,g:c.g||"ene",atr:typeof c.atr==="string"?c.atr:c.atr[0],...x,...base};
  c.hojas.push(id)}));
 OBJ["codice_"+cid]={nombre:c.nombre,icono:c.icono,precio:c.precio,codice:cid,
  d:`Códice ${RAR_LARGO[c.r].toLowerCase()}: ${c.forma.toLowerCase()}. Se vincula desde el inventario o en la pestaña Habilidades. Solo puedes vincular uno, y es para siempre`}}
const esCodice=id=>!!(HAB[id]&&HAB[id].c==="codice"||CPAS[id]);

// ---------- reglas ----------
// Con atributo a elegir, el códice pega con el más alto del personaje (y si es Magia, sus hojas gastan Maná).
function ajustarCodice(pj){const c=pj&&pj.codice&&CODICES[pj.codice.id];if(!c||typeof c.atr==="string")return;
 const atr=c.atr.reduce((a,k)=>(pj.atr[k]||0)>(pj.atr[a]||0)?k:a);c.hojas.forEach(id=>{const h=HAB[id];if(h&&!h.atrFijo){h.atr=atr;h.g=c.g||(atr==="mag"?"mana":"ene")}})}
const tieneHoja=(pj,id)=>!!(CPAS[id]?(pj.pas||{})[id]:(pj.hab||{})[id]);
// Precio de una hoja: null si ya la tienes o no es de tu códice; si no, {pts, falta} (falta = hoja anterior de la rama).
function precioCodice(pj,id){const x=CPAS[id]||HAB[id];if(!x||!pj.codice||x.cod!==pj.codice.id||tieneHoja(pj,id))return null;
 const prev=x.ni>0?CODICES[x.cod].hojas[x.ri*3+x.ni-1]:null;return{pts:RAR_PTS[x.r],falta:prev&&!tieneHoja(pj,prev)?prev:null}}
function gastarCodice(pj,id){const p=precioCodice(pj,id);if(!p)return"No disponible.";
 if(p.falta)return`Primero aprende ${(CPAS[p.falta]||HAB[p.falta]).nombre}.`;if(pj.puntosHab<p.pts)return"No tienes puntos suficientes.";
 pj.puntosHab-=p.pts;if(CPAS[id])(pj.pas=pj.pas||{})[id]=1;else pj.hab[id]=1;return null}
// Vincular: gasta el objeto de la bolsa y queda para siempre. dia = día absoluto del calendario del juego.
function vincularCodice(pj,cid,dia){if(pj.codice)return"Ya tienes un códice vinculado.";const c=CODICES[cid],it=c&&pj.inventario.find(i=>i.id==="codice_"+cid);
 if(!it)return"No llevas ese códice.";if(--it.n<=0)pj.inventario.splice(pj.inventario.indexOf(it),1);
 pj.codice={id:cid,nombre:c.nombre,dia:dia||0,nivel:pj.nivel};ajustarCodice(pj);return null}
const codicesEnBolsa=pj=>(pj.inventario||[]).filter(i=>i.id&&OBJ[i.id]&&OBJ[i.id].codice).map(i=>OBJ[i.id].codice);

// Rasgo en combate: se suman las pasivas del códice. noche = más daño de 00:00 a 04:00.
const horasAlteradas=()=>{const v=window.vivo&&window.vivo();return!!v&&v.alteradas}; // normalmente de 00:00 a 04:00 (plazo.js)
{const _rz=rzPJ;rzPJ=function(pj){const r=_rz(pj);ajustarCodice(pj);
 for(const id in pj.pas||{})if(CPAS[id]&&pj.pas[id])for(const[k,v]of Object.entries(pasRango(CPAS[id].rz,pj.pas[id])))r[k]=(r[k]||0)+v;
 if(r.noche&&horasAlteradas())r.dmg=(r.dmg||0)+r.noche;return r}}
// Faro en la noche / Velador: sin Flojera entre las 00:00 y las 04:00.
{const _cpj=combatientePJ;combatientePJ=function(pj,flojera){if(flojera&&horasAlteradas()&&Object.keys(pj.pas||{}).some(id=>CPAS[id]&&CPAS[id].rz.noche))flojera=false;return _cpj(pj,flojera)}}
// Último en pie: una vez por combate queda con 1 de Vida (10 % o 20 % de la máxima en los rangos II y III) (se suma a la furia orca, no la sustituye).
{const _so=salvaOrco;salvaOrco=function(c,log){const s=_so(c,log);if(s)return s;
 if(c.pj&&(c.rz||{}).enPie&&!c.usado.enPie){c.usado.enPie=1;const v=enPieVida(c.rz.enPie,c.vidaMax);log(`Último en pie: el juramento del vigía te mantiene con ${v} de Vida.`);return v}return 0}}
// Segundo efecto (y) y precio en Vida (vidaCosto). Solo si la hoja llegó a usarse (se pagó su costo).
{const _acc=accionPJ;accionPJ=function(C,acc,log,rnd){const h=acc.tipo==="hab"&&HAB[acc.id]&&habRango(HAB[acc.id],C.rangos[acc.id]);if(!h||!(h.y||h.vidaCosto))return _acc(C,acc,log,rnd);
 const P=C.pj,rec=h.g==="mana"?"mana":"ene",antes=P[rec],vivoAntes=P.vida;_acc(C,acc,log,rnd);
 if(!(P[rec]<antes||costoHab(h,P.N)===0)||P.vida<=0&&vivoAntes>0&&h.vidaCosto)return;
 if(h.vidaCosto){const d=Math.min(P.vida-1,Math.round(P.vidaMax*h.vidaCosto));if(d>0){P.vida-=d;log(`${h.nombre}: pagas ${d} de Vida.`,{a:P,dano:d})}}
 const y=h.y;if(!y)return;let obj=C.enem[acc.obj];if(!obj||obj.vida<=0||obj.fuera)obj=vivos(C.enem)[0];
 if(y.est&&obj&&obj.vida>0)ponerEstado(C,P,obj,y.est[0],y.est[1],atrHab(h,P,C.clase),log,rnd,y.est[2]);
 if(y.mej){P.mods=P.mods.filter(m=>m.id!==y.mej.id);P.mods.push({...y.mej})}
 if(y.limpia){const n=Object.keys(P.estados).length;P.estados={};log(n?"Quedas limpio de estados alterados.":"No tenías estados alterados.",{a:P,mejora:1,fx:h.mej||h.cura?undefined:acc.id})}
 if(y.debil&&obj&&C.best){const d=Object.entries(obj.debil||{}).filter(([,v])=>v>1).sort((a,b)=>b[1]-a[1])[0];
  if(d){C.best(obj,"tipo",d[0]);log(`Descubres que ${obj.nombre} es débil a ${d[0]}.`,{obj,debil:d[0]})}else log(`${obj.nombre} no tiene una debilidad clara.`)}}}
// Herrería: lo suma forja.js (extraPrueba) si existe.
const forjaCodice=(pj,mesa)=>mesa!=="forja"?0:Object.keys(pj.pas||{}).reduce((s,id)=>s+(CPAS[id]&&pj.pas[id]&&pasRango(CPAS[id].rz,pj.pas[id]).forja||0),0);

// ---------- dónde se consiguen ----------
// Botín: los jefes lo sueltan seguro; los contrabandistas, a veces. No vuelve a salir si ya lo llevas o lo tienes vinculado.
const BOTIN_CODICE={grukk:["vigia",1],juncia:["juncia",1],corteza:["cantar",1],engendro:["piedra",1],cierzo:["vientos",1],llavero:["llaves",1],contrabandista:["contrabandista",.1]};
const codiceHallado=(pj,cid)=>!!pj&&((pj.codice&&pj.codice.id===cid)||(pj.inventario||[]).some(i=>i.id==="codice_"+cid));
{const _b=botin;botin=function(m,rnd=Math.random){const r=_b(m,rnd),x=BOTIN_CODICE[m.esp],v=window.vivo&&window.vivo();
 if(x&&!codiceHallado(v&&v.pj,x[0])&&rnd()<x[1])r.items.push(consumible("codice_"+x[0]));return r}}
// Regalos de confianza: Urga, Brokk y Doña Remedios (historias, una sola vez). PROPUESTA de Claude: diálogos y umbrales cambiables.
HISTORIAS.push(
 {id:"urga_garra",npc:"urga",arco:"codices",tema:"Urga quiere darte algo de su clan",
  c:S=>S.rel("urga")>=5&&S.nivel>=5,
  esc:{inicio:{dice:"Esto era de mi madre. Garra del Huargo. Los cazadores de mi clan la llevan cuando ya no cazan solos. Yo ya no cazo sola. Tómala… si quieres. Si la atas a ti, es para siempre.",accion:"Urga deja un colmillo tallado sobre la mesa, sin mirarte.",gesto:"serio",
    op:[["La llevaré con honra",{dar:["codice_garra",1],rel:[["urga",1,"Aceptó la Garra del Huargo de su madre"]]},"si"],
     ["Es demasiado, Urga",{rel:[["urga",1,"Rechazó con respeto la Garra del Huargo"]]},"no"]]},
   si:{dice:"Bien. Ahora no huyas de ningún lobo. Sería vergonzoso.",accion:"Casi sonríe.",gesto:"sonrie",fin:1},
   no:{dice:"Hm. Mejor así. Un colmillo que no se quiere, muerde.",accion:"Guarda el colmillo en su bolsa.",gesto:"neutral",fin:1}}},
 {id:"brokk_notas",npc:"brokk",arco:"codices",tema:"Brokk tiene un cuaderno viejo",
  c:S=>S.rel("brokk")>=6&&S.nivel>=6,
  esc:{inicio:{dice:"Treinta años de forja en este cuaderno. Lo que aprendí en la Forja Negra, antes del Derrumbe. No es para cualquiera, muchacho. Pero tú trabajas como un enano. Casi.",accion:"Brokk se limpia las manos y saca un cuaderno ennegrecido de hollín.",gesto:"serio",
    op:[["Lo cuidaré como al acero",{dar:["codice_forja",1],rel:[["brokk",1,"Le confió las Notas de la Forja Negra"]]},"si"],
     ["Guárdalo para tu obra maestra",{rel:[["brokk",2,"Le pidió que guardara sus notas para su obra maestra"]]},"no"]]},
   si:{dice:"Hmpf. Si lo mojas, te forjo a ti.",gesto:"sonrie",fin:1},
   no:{dice:"…Mi obra maestra. Sí. Quizá aún me quede una.",accion:"Brokk vuelve al yunque con más fuerza que antes.",gesto:"neutral",fin:1}}},
 {id:"remedios_cronica",npc:"remedios",arco:"codices",tema:"Doña Remedios quiere enseñarte un libro",
  c:S=>S.rel("remedios")>=6&&S.nivel>=7,
  esc:{inicio:{dice:"Criatura, siéntate. Cuando yo era joven y llevaba la Llama por los caminos, rezaba con este libro. La Crónica de Aurel. Busqué mucho tiempo a alguien digno de heredarlo. Creo que ya lo encontré.",accion:"Doña Remedios saca de un arcón un libro de tapas gastadas.",gesto:"sonrie",
    op:[["Gracias, doña Remedios",{dar:["codice_cronica",1],rel:[["remedios",1,"Heredó la Crónica de Aurel"]]},"si"],
     ["No soy digno todavía",{rel:[["remedios",1,"Le dijo que aún no era digno de la Crónica"]]},"no"]]},
   si:{dice:"Al que madruga, Aurel le ayuda. Y al que reza, también. Cuídalo.",gesto:"sonrie",fin:1},
   no:{dice:"La humildad también es una oración, criatura. Lo guardaré para quien venga.",gesto:"neutral",fin:1}}});

// Autocomprobaciones (salen en la consola si algo no cuadra).
console.assert(Object.values(CODICES).every(c=>c.hojas.length===9),"T39: cada códice tiene 9 hojas");
console.assert(Object.values(CODICES).find(c=>c.nombre==="Juramento del Vigía").hojas.reduce((s,id)=>s+RAR_PTS[(CPAS[id]||HAB[id]).r],0)===18,"T39: el Vigía cuesta 18 puntos");
console.assert(Object.keys(HAB).filter(id=>HAB[id].c==="codice").every(id=>RAR_COSTO[HAB[id].r]),"T39: rareza sin costo");
