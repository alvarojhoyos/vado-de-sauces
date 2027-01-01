// equipo-lugares.js — el equipo propio de cada lugar (plan de armas y armaduras). Va después de equipo-altos.js.
// Hechuras (comunes y poco comunes), piezas de jefe (se forjan), tesoros, legendarias de forja y equipo de la Torre y Oncellaves.
// Nombres y valores PROPUESTOS, sin aprobar. No cambiar ni borrar un id publicado. Los dibujos son opcionales (prendas.js).

// ---------- 1. hechuras: cada lugar hace las piezas corrientes con su material, con una ventaja y un coste ----------
// Los rasgos van según sea arma o lo demás (en lo que no es arma no cuentan ni el daño ni el acierto). familia = dibujo compartido.
const HECHURAS={
 vado_de_sauces:{etiqueta:"hierro del valle",familia:"verde",arma:{acierto:5,dan:-3},resto:{mod:{per:.04},def:-.04}},
 prado_hondo:{etiqueta:"crin de llano",familia:"verde",arma:{mod:{vel:.05},dan:-3},resto:{mod:{vel:.04},def:-.06}},
 pena_del_sauce:{etiqueta:"pizarra",familia:"verde",arma:{mod:{dff:.05,vel:-.04}},resto:{def:.08,mod:{vel:-.03}}},
 oasis_salobre:{etiqueta:"concha y sal",familia:"arena",arma:{crit:4,mod:{dff:-.04}},resto:{mod:{sue:.05},def:-.05}},
 mesa_quebrada:{etiqueta:"bronce y hueso",familia:"arena",arma:{perfora:6,acierto:-3},resto:{mod:{fue:.04,des:-.03}}},
 hornalba:{etiqueta:"obsidiana",familia:"fragua",arma:{dan:5,acierto:-3},resto:{mod:{fue:.05},res:{Hielo:.05}}},
 albanieve:{etiqueta:"asta de reno",familia:"escarcha",arma:{res:{Hielo:-.08},mod:{vel:-.03}},resto:{res:{Hielo:-.1},mod:{vel:-.03}}},
 redeluna:{etiqueta:"acero de camino",familia:"reino",arma:{acierto:3,mod:{dff:.02}},resto:{def:.04,mod:{per:.02}},precio:1.15},
 lago_alto:{etiqueta:"nácar",familia:"reino",arma:{mod:{mag:.05,fue:-.04}},resto:{mod:{mag:.05,fue:-.04}},precio:1.15},
 aurelia:{etiqueta:"acero de ciudad",familia:"reino",arma:{dan:4,mod:{dff:.02}},resto:{def:.08},precio:1.6}};
// Lo que va en la cabeza no es siempre un casco: se llama según la clase de quien lo compra o lo forja. [nombre, género]
const CABEZAS={mago:["Sombrero","m"],hechicero:["Tocado","m"],brujo:["Capirote","m"],clerigo:["Cofia","f"],druida:["Corona de ramas","f"],monje:["Cinta","f"],bardo:["Gorro","m"],picaro:["Capucha","f"],explorador:["Sombrero de ala","m"],barbaro:["Cimera","f"]};
function nombraCabeza(it,pj){const c=it&&it.tipo==="casco"&&!it.estilo&&!it.unica&&CABEZAS[pj&&pj.clase];if(c)it.nombre=c[0];return it}
function conHechura(it,a){const H=HECHURAS[a];if(!H||!it||!it.ranura||it.unica||it.hechura||!["Común","Poco común"].includes(it.rareza))return it;
 const r=it.ranura==="arma"?H.arma:H.resto,sello=(ALDEA&&ALDEA.sello)||"";
 it.nombre=`${sello?it.nombre.replace(sello,""):it.nombre} · ${H.etiqueta}`;it.hechura=a;it.familia=H.familia;if(H.precio)it.valorF=H.precio;
 it.rasgos=[...(it.rasgos||[]),JSON.parse(JSON.stringify(r))];return it}
for(const[aid,A]of Object.entries(ALDEAS))for(const id in A.tiendas||{}){const T=TIENDAS[id];if(!T||!["herreria","almacen"].includes(T.tipo))continue;const v=T.vende;
 T.vende=pj=>v(pj).map(it=>conHechura(nombraCabeza(it,pj),aid))}
// Lo que suelta una criatura corriente lleva la hechura de la tierra donde vive.
let _tierra=null;
const tierraDe=esp=>{if(!_tierra){_tierra={};for(const[id,M]of Object.entries(MAPAS))for(const s of M.spawns||[]){const a=/^alto_/.test(id)?"lago_alto":aldeaDeMapa(id);if(a)_tierra[s.especie]=_tierra[s.especie]||a}}return _tierra[esp]};
{const _b=botin;botin=function(m,rnd=Math.random){const r=_b(m,rnd);if((ESPECIES[m.esp]||{}).rango!=="jefe")r.items.forEach(it=>conHechura(it,tierraDe(m.esp)));return r}}

// ---------- piezas con nombre ----------
const elemDe=(t,n)=>({n:"Esencia de "+t.toLowerCase(),elem:{[t]:Math.round(2+.27*n)}}),guardaDe=(t,n)=>({n:"Guarda contra "+t.toLowerCase(),res:{[t]:-Math.min(.35,Math.round(10+n/5)/100)}});
// r = [rasgo, rasgo] de Rara; p = la pasiva que la hace Épica; l = la que la hace Legendaria.
function unica(id,tipo,nombre,nivel,rareza,rasgos){UNICAS[id]={tipo,nombre,nivel,rareza,r:rasgos}}
function piezaNombrada(id,rareza){const u=UNICAS[id],rr=rareza||u.rareza,n={"Poco común":1,"Raro":2,"Épico":3,"Legendario":4}[rr];
 return{...pieza(u.tipo,u.nivel,rr,"mag"),nombre:u.nombre,unica:id,rasgos:JSON.parse(JSON.stringify(u.r.slice(0,n)))}}

// ---------- 2. piezas de jefe: un arma y una defensa por jefe, con su material raro (el jefe suelta uno: tú eliges) ----------
// [jefe, insignia, [tipo, nombre, rasgo, daño extra, pasiva], [tipo, nombre, rasgo, resistencia, pasiva]]. La insignia puede salir Épica (dibujo propio: id_e).
const JEFES_EQUIPO=[
 ["juncia","d",["baculo","Vara de la Madre Juncia",{mod:{mag:.06}},"Hielo",{n:"Juncos que atan",est:{Enredado:20}}],["casco","Velo de juncos",{mod:{dfm:.08}},"Hielo",{n:"Agua quieta",mod:{mag:.08}}]],
 ["corteza","d",["maza","Puño de Corteza",{dan:5},"Fuego",{n:"Golpe de raíz",est:{Aturdido:10}}],["redondo","Rodela de roble viejo",{def:.1},"Fuego",{n:"Corteza que cierra",mod:{vit:.08}}]],
 ["engendro","a",["daga","Filo de piedra sed",{crit:6},"Rayo",{n:"La piedra bebe",vamp:7}],["casco","Casco de la Veta",{def:.1},"Rayo",{n:"Ojo de cristal",mod:{per:.1}}]],
 ["tajamontes","a",["hacha","Hacha del Paso",{dan:6},"Fuego",{n:"Parte troncos",perfora:10}],["cuero","Coraza de piel cosida",{mod:{vit:.06}},"Hielo",{n:"Lomo ancho",def:.12}]],
 ["jinete","a",["lanza","Lanza sin Riendas",{acierto:6},"Luz",{n:"Carga nocturna",mod:{vel:.08}}],["botas","Botas del Jinete",{mod:{vel:.07}},"Luz",{n:"Galope",esquiva:6}]],
 ["dosmarcas","d",["maza","Hierro de dos marcas",{dan:5},"Fuego",{n:"Marcado",est:{Quemadura:20}}],["casco","Sombrero de Dosmarcas",{mod:{car:.08}},"Fuego",{n:"Ala baja",esquiva:5}]],
 ["abuela_pizarra","d",["hacha","Filo de la Abuela",{perfora:8},"Hielo",{n:"Lasca viva",est:{Sangrado:20}}],["cometa","Losa de la Abuela",{def:.12},"Rayo",{n:"No se mueve",res:{Contundente:-.12}}]],
 ["hilandera_cornisa","d",["arco","Arco de la Cornisa",{acierto:6},"Hielo",{n:"Hilo pegajoso",est:{Ralentizado:25}}],["tela","Manto de la Hilandera",{mod:{des:.06}},"Rayo",{n:"Ocho pasos",esquiva:8}]],
 ["reina_salmuera","d",["baculo","Cetro de Salmuera",{mod:{mag:.08}},"Hielo",{n:"Sal en la herida",est:{Debilitado:20}}],["casco","Corona rota de la Reina",{mod:{dfm:.07}},"Luz",{n:"Sed saciada",mod:{agu:.1}}]],
 ["tenazas_pecio","a",["lanza","Pinza del Pecio",{perfora:8},"Rayo",{n:"No suelta",est:{Enredado:20}}],["redondo","Tapa del Pecio",{def:.1},"Fuego",{n:"Casco de barco",res:{Perforante:-.12}}]],
 ["guia_enterrado","d",["baculo","Bastón del Guía",{acierto:6},"Luz",{n:"Arena en los ojos",est:{Ceguera:20}}],["botas","Sandalias de la Promesa",{mod:{agu:.08}},"Fuego",{n:"Nunca se pierde",esquiva:6}]],
 ["pico_pelado","a",["arco","Arco de Pico Pelado",{crit:6},"Rayo",{n:"Ojo de buitre",acierto:8}],["casco","Cinta de plumas de Pico Pelado",{mod:{des:.07}},"Rayo",{n:"Presa firme",mod:{fue:.07}}]],
 ["el_fuelle","d",["maza","Martillo del Fuelle",{dan:6},"Fuego",{n:"Soplo de fragua",est:{Quemadura:25}}],["malla","Cota de escamas del Fuelle",{def:.1},"Fuego",{n:"Sangre caliente",res:{Hielo:-.15}}]],
 ["madre_escoria","d",["daga","Lágrima de vidrio negro",{crit:8},"Fuego",{n:"Filo que funde",perfora:12}],["cuero","Piel de escoria",{def:.08},"Fuego",{n:"Costra",res:{Cortante:-.1}}]],
 ["madre_blanca","d",["espada","Colmillo Blanco",{dan:5},"Hielo",{n:"Mordisco helado",est:{Ralentizado:25}}],["cuero","Pelliza de la Madre Blanca",{mod:{vit:.08}},"Hielo",{n:"Instinto de camada",mod:{vel:.08}}]],
 ["cojo_blanco","a",["espada","Sable del Cojo",{crit:5},"Hielo",{n:"Rastro de sangre",est:{Sangrado:20}}],["botas","Botas del Cojo Blanco",{mod:{agu:.07}},"Hielo",{n:"Pisada muda",esquiva:6}]],
 ["capitan_peaje","a",["espada","Sable del Portazgo",{acierto:6},"Rayo",{n:"Cobra su parte",vamp:6}],["guantes","Guantes del Portazgo",{mod:{sue:.1}},"Luz",{n:"Dedos largos",mod:{des:.07}}]],
 ["campanera","d",["maza","Badajo de la Campanera",{dan:5},"Rayo",{n:"Tañido",est:{Aturdido:10}}],["amuleto","Concha del Eco",{mod:{mag:.07}},"Rayo",{n:"Lo que se guarda",mod:{dfm:.1}}]],
 ["sierpe_esclusa","a",["lanza","Colmillo de la Sierpe",{dan:6},"Hielo",{n:"Veneno de esclusa",est:{Veneno:25}}],["malla","Malla de escamas verdes",{def:.1},"Rayo",{n:"Escurridiza",esquiva:7}]],
 ["cierzo","d",["arco","Arco del Cierzo",{acierto:8},"Hielo",{n:"Ráfaga",mod:{vel:.1}}],["tela","Capa del Ojo del Viento",{mod:{vel:.07}},"Hielo",{n:"Ni te roza",esquiva:9}]],
 ["llavero","a",["daga","La Llave Partida",{perfora:10},"Luz",{n:"Abre lo que sea",crit:8}],["cometa","Puerta del Llavero",{def:.14},"Luz",{n:"Cerrado a cal y canto",res:{Perforante:-.15}}]]];
function recetaUnica(id,tipo,clave,nivel,esp,fijos,relleno,desde){const r={mesa:"forja",nombre:UNICAS[id].nombre,da:{pieza:[tipo],unica:id,rareza:UNICAS[id].rareza,nivel,clave,esp},nivel,desde};r.pide=rellenar(r,[...fijos],relleno);RECETAS["f_"+id]=r}
for(const[j,insignia,a,d]of JEFES_EQUIPO){const F=FICHA[j],N=ESPECIES[j].nivel,raro=F.mat[2][0];
 for(const[k,[tipo,nombre,stat,t,p]]of[["a",a],["d",d]]){const id=`mj_${j}_${k}`,rs=[stat,(k==="a"?elemDe:guardaDe)(t,N),p];
  unica(id,tipo,nombre,N,"Raro",rs);if(k===insignia)unica(id+"_e",tipo,nombre+" despierta",N,"Épico",rs);
  recetaUnica(id,tipo,raro,N,j,[[raro,1],k==="a"?["lingote_hierro",1]:[F.mat[1][0],1]],F.mat[0][0],Math.max(1,N-3))}}

// ---------- 3. legendarias de forja: una por oficio, con el material raro de dos jefes ----------
// [id, tipo, nombre, nivel, jefe, otro jefe, rasgos]
[["lf_metal","espada","Juramento de las Dos Fraguas",30,"el_fuelle","madre_blanca",[{dan:8},elemDe("Fuego",30),{n:"Templada en hielo",est:{Ralentizado:30}},{n:"Dos temples",elem:{Hielo:10}}]],
 ["lf_malla","malla","Red del Herrero Paciente",30,"abuela_pizarra","sierpe_esclusa",[{def:.14},guardaDe("Rayo",30),{n:"Anilla sobre anilla",res:{Perforante:-.15}},{n:"Paciencia",mod:{vit:.12,dfm:.1}}]],
 ["lf_cuero","cuero","Piel de Mil Noches",30,"jinete","cojo_blanco",[{mod:{des:.1}},guardaDe("Hielo",30),{n:"Entre sombras",esquiva:8},{n:"La noche te cubre",esquiva:6,mod:{vel:.12}}]],
 ["lf_tela","tela","Hábito del Telar Alto",30,"reina_salmuera","hilandera_cornisa",[{mod:{mag:.1}},guardaDe("Luz",30),{n:"Trama cerrada",mod:{dfm:.12}},{n:"Hilo de don",mod:{mag:.1,car:.1}}]],
 ["lf_madera","arco","Rama Primera",35,"corteza","cierzo",[{acierto:8},elemDe("Luz",35),{n:"Savia",vamp:8},{n:"Brota de nuevo",mod:{vit:.12},crit:8}]],
 ["lf_joya","amuleto","Gota de Todas las Vetas",35,"engendro","llavero",[{mod:{sue:.1}},{n:"Piedra que ampara",res:{Rayo:-.2}},{n:"Brillo hondo",mod:{mag:.1}},{n:"Suerte del orfebre",mod:{dfm:.1,vit:.1}}]]].forEach(([id,tipo,nombre,N,j1,j2,rs])=>{
 unica(id,tipo,nombre,N,"Legendario",rs);const a=FICHA[j1].mat[2][0],b=FICHA[j2].mat[2][0];
 recetaUnica(id,tipo,a,N,j1,[[a,1],[b,1],["lingote_hierro",3]],FICHA[j1].mat[0][0],N-2)});

// La obra: probabilidad de subir un escalón. Nunca segura; solo en una obra lograda, con oficio y mano, y la suerte suma (tope 20 % en legendaria).
function probUnica(pj,calidad,mano,tope){if(calidad!=="logrado")return 0;const merito=Math.min(tope,(oficioDe(pj,"forja")-50)/2+Math.max(0,mano));return merito>0?merito+bonoSuerte(pj):0}
// Cada intento que no sale legendaria suma SUBE_LEG puntos al siguiente de esa receta (pj.intentosLeg). Sigue haciendo falta obra lograda.
const SUBE_LEG=15;
const probLegendaria=(pj,id,mano,calidad="logrado")=>{const p=probUnica(pj,calidad,mano,20);return p&&Math.min(100,p+SUBE_LEG*((pj.intentosLeg||{})[id]||0))};
// Lo que se lee en la receta antes de gastar los materiales.
function textoLegendaria(pj,id){if((pj.legendarias||{})[id])return"Ya la forjaste en legendaria: de esta receta no saldrá otra.";
 const n=(pj.intentosLeg||{})[id]||0,a=Math.round(probLegendaria(pj,id,0)),b=Math.round(probLegendaria(pj,id,15)),
  llevas=n?` Llevas ${n} ${n===1?"intento":"intentos"} sin que salga: tienes ${n*SUBE_LEG} puntos de más.`:"";
 return(b?`Solo puede salir legendaria si la obra sale lograda. Entonces la probabilidad es ${a===b?`del ${b} %`:a?`de entre el ${a} y el ${b} %, según tu trabajo`:`de hasta el ${b} %, según tu trabajo`}.`:"Con tu oficio de ahora todavía no puede salir legendaria.")+llevas+` Cada intento que no salga legendaria sube ${SUBE_LEG} puntos el siguiente.`}
function acabarUnica(r,pj,calidad,mano=0,rnd=Math.random){let id=r.da.unica,rr="Raro";const u=UNICAS[id],leg=u.rareza==="Legendario",hecha=leg&&(pj.legendarias||{})[id];
 if(calidad==="defectuoso")rr="Poco común";
 else if(leg){const p=hecha?0:probLegendaria(pj,id,mano,calidad);
  if(p&&rnd()*100<p){rr="Legendario";(pj.legendarias=pj.legendarias||{})[id]=1}else{const q=probUnica(pj,calidad,mano,50);if(q&&rnd()*100<q)rr="Épico"}}
 else if(UNICAS[id+"_e"]){const p=probUnica(pj,calidad,mano,50);if(p&&rnd()*100<p){id+="_e";rr="Épico"}}
 if(leg&&!hecha){const t=pj.intentosLeg=pj.intentosLeg||{};if(rr==="Legendario")delete t[id];else t[id]=(t[id]||0)+1}
 const it=piezaNombrada(id,rr);it.forjada=1;it.d=`${calidad==="logrado"?"Obra lograda. ":calidad==="defectuoso"?"Le faltó oficio. ":""}Hecha por ${pj.nombre}.`;
 if(calidad==="defectuoso")it.rasgos.push({n:"Uniones flojas",mod:{vel:-.03}});return it}

// ---------- 4. tesoros: una Épica por lugar, en un cofre que no se abre mientras su jefe siga en pie ----------
// [lugar, jefe, mapa, x, y, tipo, nombre, rasgos, qué se cuenta]. Cada jugador abre el suyo.
const TESOROS=[
 ["vado_de_sauces","corteza","bosque_3",18,10,"arco","Arco del Guardabosques",[{acierto:7},elemDe("Luz",13),{n:"Paso de ciervo",mod:{vel:.1}}],"Entre las raíces hay un arcón cubierto de musgo. El arco de dentro sigue encordado, como si alguien pensara volver."],
 ["prado_hondo","jinete","catacumba_2",22,5,"botas","Espuelas del Primer Pastor",[{mod:{vel:.08}},guardaDe("Luz",18),{n:"Nadie te alcanza",esquiva:6}],"Un nicho tapiado con cuidado. Alguien guardó aquí unas botas de montar y las engrasó antes de cerrar."],
 ["pena_del_sauce","abuela_pizarra","gruta_2",22,5,"redondo","Rodela del Naufragio",[{def:.12},guardaDe("Hielo",20),{n:"Contra la marejada",res:{Contundente:-.12}}],"Un cofre encajado entre dos rocas, donde llega el agua. Dentro, un escudo que no ha criado óxido."],
 ["oasis_salobre","reina_salmuera","cisternas_2",19,11,"daga","Aguijón de las Cisternas",[{crit:8},elemDe("Hielo",20),{n:"Sed del fondo",vamp:7}],"En el nivel seco queda un arcón sellado con cera. La daga de dentro está fría como agua de pozo."],
 ["mesa_quebrada","guia_enterrado","tumbas_2",19,9,"casco","Yelmo de la Primera Caravana",[{def:.12},guardaDe("Fuego",20),{n:"Ve lejos",mod:{per:.12}}],"Bajo una losa suelta hay un yelmo envuelto en tela de tienda. La tela se deshace; el yelmo no."],
 ["hornalba","el_fuelle","tubos_2",22,4,"guantes","Manoplas del Maestro Fundidor",[{mod:{fue:.08}},guardaDe("Fuego",20),{n:"Coge las brasas",mod:{vit:.1}}],"Un cofre de piedra, todavía tibio. Las manoplas tienen la forma exacta de unas manos grandes."],
 ["albanieve","madre_blanca","galerias_2",22,4,"cuero","Pelliza del Trampero Perdido",[{mod:{vit:.08}},guardaDe("Hielo",20),{n:"Calor guardado",mod:{agu:.12}}],"Un trineo atrapado en el hielo. En su caja, una pelliza doblada y una nota que ya no se lee."],
 ["redeluna","capitan_peaje","camino_2",9,23,"casco","Gorra del Correo Real",[{mod:{vel:.06}},guardaDe("Rayo",13),{n:"Buena estrella",mod:{sue:.12}}],"Lo que el Capitán no llegó a repartir: un cofre enterrado detrás de la venta, con una gorra de correo dentro, con su chapa todavía brillante."],
 ["lago_alto","campanera","alto_3",17,8,"baculo","Vara del Campanero Viejo",[{mod:{mag:.08}},elemDe("Rayo",18),{n:"Resonancia",est:{Aturdido:10}}],"En lo que fue la sacristía hay un arcón hinchado por el agua. La vara de dentro zumba al tocarla."],
 ["aurelia","sierpe_esclusa","vega_2",31,16,"espada","Espada del Guardián de la Esclusa",[{dan:7},elemDe("Luz",19),{n:"Hoja de guardia",acierto:8}],"El armario del esclusero, cerrado desde que llegó la sierpe. Dentro, una espada envuelta en hule."]];
for(const[a,jefe,mapa,x,y,tipo,nombre,rs,cuenta]of TESOROS){const id="te_"+a;unica(id,tipo,nombre,ESPECIES[jefe].nivel,"Épico",rs);
 HALLAZGOS.push({id:"tesoro_"+a,mapa,tipo:"cofre",x,y,pone:1,tema:"Un cofre olvidado",cuenta:[cuenta],ya:"Ya lo vaciaste.",dicen:{},unica:id,jefe})}

// ---------- 5. Torre de la Calma y Oncellaves: dos Épicas en el cofre del jefe y una Legendaria al completar el lugar ----------
[["torre_calma","cofre_azotea",[["tc_capucha","casco","Capucha de la Calma",[{mod:{per:.1}},guardaDe("Rayo",27),{n:"Silencio dentro",mod:{dfm:.12}}]],["tc_guantes","guantes","Guantes del Jardinero del Viento",[{mod:{des:.08}},guardaDe("Hielo",27),{n:"Manos ligeras",mod:{vel:.1}}]]],
  ["tc_leyenda","baculo","El Aire Quieto",[{mod:{mag:.12}},elemDe("Rayo",30),{n:"Calma antes",est:{Aturdido:15}},{n:"Ni una brisa",res:{Rayo:-.25},vamp:8}]]],
 ["oncellaves","cofre_llaves",[["ol_cinturon","amuleto","Las Once Cuentas",[{mod:{sue:.1}},{n:"Guarda de las familias",res:{Contundente:-.12}},{n:"Entre todos",mod:{vit:.12}}]],["ol_botas","botas","Botas del Portero",[{def:.12},guardaDe("Fuego",35),{n:"De aquí no pasas",res:{Perforante:-.12}}]]],
  ["ol_leyenda","hacha","Sin Apellido",[{dan:10},elemDe("Fuego",35),{n:"Once golpes",perfora:15},{n:"De todos",vamp:10,mod:{fue:.1}}]]]].forEach(([l,cofre,epicas,leg])=>{const L=LUGARES[l];if(!L||!L.usos[cofre])return;const N=l==="oncellaves"?35:27;
 epicas.forEach(([id,tipo,nombre,rs])=>unica(id,tipo,nombre,N,"Épico",rs));unica(leg[0],leg[1],leg[2],l==="oncellaves"?38:30,"Legendario",leg[3]);
 Object.assign(L.usos[cofre],{unicas:epicas.map(e=>e[0]),legendaria:leg[0]})});

// ---------- 6. legendarias de aventura (aprobadas por Alvaro 25-12): una por historia de zona, con cualquiera de sus finales ----------
// Cada personaje da sus propios pasos (pj.aventura). Los sitios solo aparecen cuando la historia ya está decidida y en orden.
const marcas=E=>(E&&E.hist&&E.hist.flags)||{},dado=(E,id)=>!!(E&&E.pj&&(E.pj.aventura||{})[id]),alguna=(E,l)=>l.some(f=>marcas(E)[f]),deNoche=E=>{const h=Math.floor(E.min/60)%24;return h>=20||h<6};
unica("av_candil","amuleto","Candil de los que no subieron",20,"Legendario",[{mod:{sue:.1}},{mod:{dfm:.08}},{res:{Rayo:-.2}},{n:"Luz en lo hondo",mod:{mag:.08},res:{"Psíquico":-.2}}]);
unica("av_nuno","cometa","Escudo sin nombre de Nuño Cascoalto",20,"Legendario",[{def:.14},{mod:{fue:.08}},{res:{Luz:-.2}},{n:"De aquí no me mueven",def:.1,res:{Contundente:-.15}}]);
unica("av_pertiga","lanza","La pértiga del último barquero",18,"Legendario",[{acierto:8},{perfora:12},elemDe("Hielo",18),{n:"Agua que frena",est:{Ralentizado:30}}]);
// [historia, nivel, cuándo se abre, pieza, pasos:[mapa, x, y, tipo, lo que se cuenta, solo de noche]]
const AVENTURAS=[
 ["candil",20,E=>alguna(E,["veta_sellada","veta_explotada","veta_destruida"]),"av_candil","Nombres en la mina",
  "Dicen que en la mina hay señales de gente que no llegó a salir.",[
  ["mina_1",20,14,"lapida","En un puntal hay un nombre grabado a cuchillo y tres rayas. Lo apuntas. Más adentro tiene que haber más."],
  ["mina_2",20,14,"lapida","Un segundo nombre, junto a una fiambrera oxidada. Falta uno."],
  ["faldas_2",18,14,"lapida","El tercero no llegó ni a la boca de la mina: su nombre está en una piedra, mirando al pueblo. Ahora hay que llevarlos a casa."],
  ["pueblo",20,4,"lapida","Dices los tres nombres en voz alta junto a la piedra del pueblo. Alguien que pasaba se quita el gorro. Al pie de la piedra queda un candil encendido que nadie ha traído."]]],
 ["nuno",20,E=>alguna(E,["ph_final_devolver","ph_final_callar","ph_final_pactar"]),"av_nuno","Las cosas de Nuño Cascoalto",
  "Del jinete quedaron cosas sueltas por la llanura, dicen los pastores.",[
  ["dehesa_1",20,14,"lapida","Medio enterrado junto a una piedra hay un estribo con dos letras: N. C."],
  ["tumulos_1",20,14,"lapida","En un túmulo sin nombre alguien dejó una hebilla de cinturón con las mismas letras."],
  ["catacumba_2",20,14,"cofre","Un escudo grande, con el blasón raspado a conciencia. Ya tienes las tres cosas: falta devolverle el dibujo, a la vista de todos."],
  ["ph_plaza",27,15,"lapida","Repintas el blasón en mitad de la plaza. Nadie dice nada, pero nadie te lo impide. El escudo ya no suena a hueco."]]],
 ["pertiga",18,E=>alguna(E,["au_final_abre","au_final_verdad","au_final_calla"]),"av_pertiga","El último barquero",
  "Un viejo del lago jura que la barca del último barquero sigue bajo el barro, en la orilla.",[
  ["alto_2",17,19,"redes","Entre los juncos asoma la proa de una barca. Se puede achicar. Del otro lado está Redeluna la Vieja, y el viejo barquero solo cruzaba de noche."],
  ["alto_3",19,14,"lapida","Atas la barca en lo que fue el muelle. Clavada en el fondo, derecha todavía, está la pértiga.",1]]]];
for(const[id,nivel,abre,pieza,tema,pista,pasos]of AVENTURAS)pasos.forEach(([mapa,x,y,tipo,cuenta,noche],i)=>{const hid=`av_${id}_${i}`,antes=i?`av_${id}_${i-1}`:null;
 HALLAZGOS.push({id:hid,mapa,x,y,tipo,pone:1,propio:1,nivel,tema,cuenta:[cuenta],ya:"Aquí ya hiciste lo tuyo.",dicen:{},...(i?{}:{pista}),toca:E=>abre(E)&&(!antes||dado(E,antes)),noche,da_pieza:i===pasos.length-1?pieza:null})});

// ---------- entrega ----------
{const ue=window.usarExtra;window.usarExtra=(o,c)=>{const h=hallazgoPor(o.usar),E=c.E,pj=E.pj;
  if(h&&h.propio){if(hallado(E,h))return c.aviso(h.ya,1);if(!h.toca(E))return c.aviso("Nada que hacer aquí todavía.",1);
   if(h.noche&&!deNoche(E))return c.aviso("De día no se puede cruzar: el barquero solo iba de noche.",1);
   if(h.da_pieza&&pj.inventario.length>=BOLSA_MAX)return c.aviso("No te cabe lo que hay aquí. Haz sitio en la bolsa y vuelve.",1);
   (pj.aventura=pj.aventura||{})[h.id]=1;c.pasar(c.TIEMPO.charla);const lin=[...h.cuenta,...(h.da_pieza?[c.darZona(piezaNombrada(h.da_pieza))]:[])];c.refrescar&&c.refrescar();return c.contarZona(lin)}
  if(h&&h.unica){const k="hallo_"+h.id;if((pj.unicas||{})[h.unica])return c.aviso(h.ya,1);
   if(!(E.vencidos||[]).includes(h.jefe))return c.aviso(`Un cofre cerrado. Mientras ${ESPECIES[h.jefe].nombre} siga en pie, no hay quien lo abra con calma.`,1);
   if(pj.inventario.length>=BOLSA_MAX)return c.aviso("No te cabe lo que hay dentro. Haz sitio en la bolsa y vuelve a abrirlo.",1);
   E.hist.flags[k]=1;c.pasar(c.TIEMPO.charla);return c.contarZona([...h.cuenta,c.darZona(piezaNombrada(h.unica))])}
  const[p,l,id]=String(o.usar||"").split(":"),u=p==="mz"&&LUGARES[l]&&LUGARES[l].usos[id];
  if(!u||!u.unicas)return ue?ue(o,c):undefined;
  const k=l+":"+id,abierto=()=>!!((E.mazm||{}).c||{})[k],antes=abierto(),r=antes?undefined:ue(o,c);
  if(!abierto())return r;
  // Las piezas propias: lo que no quepa queda en el cofre para la próxima vez.
  const L=LUGARES[l],saberes=Object.keys(L.usos).filter(x=>L.usos[x].clase==="saber"),van=saberes.filter(x=>((E.mazm||{}).s||{})[l+":"+x]).length;
  const toca=[...u.unicas,...(van===saberes.length?[u.legendaria]:[])].filter(x=>!(pj.unicas||{})[x]),lin=[];
  for(const x of toca){if(pj.inventario.length>=BOLSA_MAX){lin.push("Queda algo dentro: haz sitio en la bolsa y vuelve.");break}lin.push(c.darZona(piezaNombrada(x)))}
  if(antes&&!lin.length)return c.aviso(van<saberes.length&&!(pj.unicas||{})[u.legendaria]?`El cofre está vacío, pero el fondo suena a hueco. Quizá falte conocer el lugar entero (${van} de ${saberes.length} saberes).`:"Ya lo vaciaste.",1);
  return lin.length?c.contarZona(lin):r}}

// El material raro de un jefe: no se vende de golpe ni sin avisar.
const esMaterialDeJefe=it=>!!it&&!!it.material&&Object.entries(FICHA).some(([e,F])=>(ESPECIES[e]||{}).rango==="jefe"&&F.mat&&F.mat[2]&&F.mat[2][0]===it.id);
const AVISO_RARO="Es el material raro de un jefe: sirve para forjar su pieza. Si de verdad quieres venderlo, pulsa otra vez.",_raroVisto=new WeakSet();
const frenaVenta=it=>{if(!esMaterialDeJefe(it)||_raroVisto.has(it))return false;_raroVisto.add(it);return true};

// ---------- materiales de jefe: el jefe da unos pocos; lo que se pide en cantidad sale de otras criaturas de su zona ----------
// Un jefe vuelve como mucho 5 veces: ninguna receta puede pedirle decenas. Los ids de las recetas no cambian.
{const TOPE=[4,2]; // máximo del material común y del poco común del jefe
 const normal=k=>ESPECIES[k]&&FICHA[k]&&FICHA[k].mat[0]&&!ESPECIES[k].jefe&&ESPECIES[k].rango!=="jefe";
 const salenEn=re=>Object.keys(MAPAS).filter(re).flatMap(m=>(MAPAS[m].spawns||[]).filter(s=>!s.jefe&&!s.noche&&!s.ev&&normal(s.especie)).map(s=>s.especie));
 // La criatura de la zona del jefe con el nivel más parecido; si su zona no tiene, la más cercana de cualquier sitio sin pasar su nivel.
 window.materialDeZona=jefe=>{const N=ESPECIES[jefe].nivel,mapa=Object.keys(MAPAS).find(m=>(MAPAS[m].spawns||[]).some(s=>s.especie===jefe));
  let l=mapa?salenEn(m=>m.replace(/_\d+$/,"")===mapa.replace(/_\d+$/,"")):[];
  if(!l.some(k=>Math.abs(ESPECIES[k].nivel-N)<=8))l=salenEn(()=>true).filter(k=>ESPECIES[k].nivel<=N);
  const orden=k=>Math.abs(ESPECIES[k].nivel-N)*10+(ESPECIES[k].rango==="normal"?0:1);
  const k=l.sort((a,b)=>orden(a)-orden(b)||a.localeCompare(b))[0];return k&&FICHA[k].mat[0][0]};
 const DE_JEFE={};for(const k in FICHA)if(ESPECIES[k]&&(ESPECIES[k].jefe||ESPECIES[k].rango==="jefe"))(FICHA[k].mat||[]).slice(0,2).forEach((m,i)=>m&&(DE_JEFE[m[0]]=[k,i]));
 for(const[id,r]of Object.entries(RECETAS)){if(r.mesa!=="forja")continue;let valorSobra=0,jefe;
  const pide=r.pide.map(([m,n])=>{const q=DE_JEFE[m];if(!q||n<=TOPE[q[1]])return[m,n];jefe=jefe||q[0];valorSobra+=valorMat(m)*(n-TOPE[q[1]]);return[m,TOPE[q[1]]]});
  if(!jefe)continue;const z=materialDeZona(jefe);if(!z)continue;
  // Las que gastan la rareza del jefe están limitadas por ella: se pide una cantidad razonable. Las demás mantienen el precio.
  const rara=r.pide.some(([m])=>Object.keys(DE_JEFE).length&&FICHA[jefe].mat[2]&&m===FICHA[jefe].mat[2][0]),tope=!rara?Infinity:id.startsWith("f_lf_")?30:12;
  pide.push([z,Math.min(tope,Math.ceil(valorSobra/valorMat(z)))]);r.pide=pide}}
