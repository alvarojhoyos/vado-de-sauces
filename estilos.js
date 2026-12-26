// estilos.js — biblioteca de estilos de armas, armaduras y lo demás que llevan los personajes. Se carga justo después de combate.js.
// Un estilo es una variante de un tipo (estoque = espada): cambia para bien y para mal cómo pelea. El tipo manda en lo demás (maestría, habilidades que lo exigen, dibujo del cuerpo).
// La pieza solo guarda it.estilo = id; los números se leen de aquí. Sin estilo, es la pieza clásica de siempre.
// Nunca cambiar ni borrar un id ya publicado: rompería partidas guardadas.
// Campos (unidades en efectosPieza, en el motor): dan, crit, acierto, perfora (puntos de porcentaje) · est {estado: %} con el ataque básico · base = tipo de daño del ataque ·
// dosManos 1/0 si no es lo normal de su tipo · def = se suma al multiplicador de defensa · mod {atributo: fracción} · res {tipo de daño: fracción} · atr = atributo que sube (joyas) ·
// de = clases que lo prefieren (arma: +5 % de maestría; armadura: mitad de costes) · aldea = donde se vende siempre (en las demás aparece algún día).
// Arte: arte/iconos/icono_<id>.png (32×32). Si falta, se usa el icono de su tipo.
const ESTILOS={
 // --- espadas ---
 estoque:{tipo:"espada",nombre:"Estoque",base:"Perforante",dan:-8,crit:8,perfora:5,de:["picaro","bardo"],aldea:"hornalba",d:"Hoja fina para pinchar. Pega menos, pero busca el hueco de la armadura"},
 sable:{tipo:"espada",nombre:"Sable",dan:-4,acierto:2,mod:{vel:.08,dff:-.02},de:["bardo","explorador"],aldea:"oasis_salobre",d:"Curvo y ligero, de gente de costa. Golpeas antes, no más fuerte"},
 espada_ancha:{tipo:"espada",nombre:"Espada ancha",dan:-6,mod:{dff:.1,vel:-.04},de:["paladin","custodio"],aldea:"vado_de_sauces",d:"Hoja gruesa que también sirve para parar golpes"},
 mandoble:{tipo:"espada",nombre:"Mandoble",dosManos:1,crit:5,acierto:-5,mod:{vel:-.06},de:["guerrero","barbaro"],aldea:"prado_hondo",d:"Pide las dos manos: el doble de Fuerza a cambio del escudo"},
 // --- hachas ---
 hacha_barbada:{tipo:"hacha",nombre:"Hacha barbada",dan:-3,acierto:-10,perfora:15,mod:{dff:-.04},de:["guerrero"],aldea:"prado_hondo",d:"El gancho de la hoja aparta escudos y corazas, si aciertas"},
 hachuela:{tipo:"hacha",nombre:"Hachuela",dan:-5,acierto:3,mod:{vel:.08},de:["explorador"],aldea:"pena_del_sauce",d:"De leñador, corta y rápida. Llega antes y pega menos"},
 gran_hacha:{tipo:"hacha",nombre:"Gran hacha",dosManos:1,crit:10,acierto:-11,mod:{vel:-.06},de:["barbaro"],aldea:"albanieve",d:"A dos manos y sin medias tintas: o falla o parte en dos"},
 // --- mazas ---
 mangual:{tipo:"maza",nombre:"Mangual",dan:13,acierto:-10,mod:{dff:-.04},de:["barbaro"],aldea:"hornalba",d:"Una bola con cadena. Pega como una coz, cuando llega adonde quieres"},
 lucero:{tipo:"maza",nombre:"Lucero del alba",dan:-7,est:{Sangrado:18},de:["clerigo","paladin"],aldea:"mesa_quebrada",d:"Cabeza de púas. El golpe duele menos que la herida que deja"},
 almadena:{tipo:"maza",nombre:"Almádena",dosManos:1,acierto:-5,est:{Aturdido:12},mod:{vel:-.1},de:["barbaro","guerrero"],aldea:"pena_del_sauce",d:"Mazo de cantero a dos manos. Lento, pero deja atontado"},
 // --- lanzas ---
 lanza_corta:{tipo:"lanza",nombre:"Lanza corta",dosManos:0,dan:-2,mod:{vel:.03},de:["custodio","paladin"],aldea:"vado_de_sauces",d:"Se lleva con una mano y deja sitio al escudo. Da la mitad de Fuerza que una lanza normal"},
 guja:{tipo:"lanza",nombre:"Guja",base:"Cortante",dan:6,acierto:-2,mod:{vel:-.09},de:["guerrero"],aldea:"mesa_quebrada",d:"Una hoja larga en la punta de un palo largo. Corta, y pesa"},
 pica:{tipo:"lanza",nombre:"Pica",dan:-5,acierto:-9,perfora:14,mod:{dff:.03,vel:-.05},de:["guerrero","custodio"],aldea:"mesa_quebrada",d:"Mantiene lejos al enemigo y atraviesa corazas. Cuesta apuntarla"},
 // --- dagas ---
 misericordia:{tipo:"daga",nombre:"Misericordia",dan:-15,perfora:16,de:["picaro"],aldea:"hornalba",d:"Un punzón sin filo. No impresiona a nadie hasta que encuentra la rendija"},
 daga_curva:{tipo:"daga",nombre:"Daga curva",base:"Cortante",dan:-7,est:{Sangrado:18},de:["picaro","brujo"],aldea:"oasis_salobre",d:"Hecha para rajar. La herida sigue trabajando cuando tú ya te has ido"},
 daga_guarda:{tipo:"daga",nombre:"Daga de guarda",dan:-6,mod:{dff:.1},de:["bardo","brujo"],aldea:"vado_de_sauces",d:"Con guarda ancha para trabar la hoja contraria"},
 // --- arcos ---
 ballesta:{tipo:"arco",nombre:"Ballesta",dan:8,acierto:-5,perfora:5,mod:{vel:-.17},de:["guerrero"],aldea:"pena_del_sauce",d:"Virotes que entran en la malla. Recargarla lleva su tiempo"},
 arco_jinete:{tipo:"arco",nombre:"Arco de jinete",dan:-5,crit:3,mod:{vel:.08},de:["picaro"],aldea:"prado_hondo",d:"Corto y nervioso, para tirar sin pararse"},
 arco_caza:{tipo:"arco",nombre:"Arco de caza",dan:-7,acierto:10,de:["explorador"],aldea:"albanieve",d:"Tensa poco y apunta bien. La pieza no se escapa"},
 // --- báculos ---
 varita:{tipo:"baculo",nombre:"Varita",dosManos:0,dan:8,mod:{vel:.04},de:["hechicero","brujo"],aldea:"oasis_salobre",d:"Una mano libre para el escudo, y la mitad de Magia que un báculo"},
 cayado:{tipo:"baculo",nombre:"Cayado",dan:-5,mod:{vol:.12,dfm:.06},de:["druida","clerigo"],aldea:"prado_hondo",d:"De pastor viejo. Apoyado en él, cuesta más doblegarte"},
 baculo_tormenta:{tipo:"baculo",nombre:"Báculo de tormenta",base:"Rayo",crit:10,acierto:-5,mod:{dff:-.03},de:["hechicero"],aldea:"pena_del_sauce",d:"Zumba cuando va a llover. Imprevisible, para lo bueno y para lo malo"},
 baculo_brasa:{tipo:"baculo",nombre:"Báculo de brasa",base:"Fuego",dan:4,mod:{dfm:-.07},de:["mago"],aldea:"hornalba",d:"La punta nunca se apaga. Calienta los hechizos y distrae a quien lo lleva"},
 baculo_herrado:{tipo:"baculo",nombre:"Báculo herrado",dan:-6,mod:{dff:.1},de:["mago","druida"],aldea:"albanieve",d:"Con conteras de hierro, para magos que han aprendido a parar un palo"},
 // --- laúdes (solo bardos) ---
 lira:{tipo:"laud",nombre:"Lira",dan:-4,mod:{car:.15},aldea:"mesa_quebrada",d:"Suena dulce. Anima mejor a los tuyos y asusta menos a los demás"},
 tamboril:{tipo:"laud",nombre:"Tamboril",dan:-4,mod:{vel:.09},aldea:"albanieve",d:"Marca el paso y lo acelera"},
 viola:{tipo:"laud",nombre:"Viola de arco",crit:9,acierto:-5,aldea:"hornalba",d:"Cuando afina, parte el alma. Cuando no, también, pero de otra manera"},
 // --- túnicas (de serie: poca defensa, +12 % Magia) ---
 toga:{tipo:"tela",nombre:"Toga de erudito",def:-.2,mod:{mag:.05},de:["mago"],aldea:"hornalba",d:"Tela fina llena de bolsillos. Pensada para leer, no para que te peguen"},
 habito:{tipo:"tela",nombre:"Hábito de peregrino",mod:{mag:-.06,vol:.12,dfm:.06},de:["clerigo","monje"],aldea:"prado_hondo",d:"Lana áspera y cabeza clara. Menos Magia y más Voluntad"},
 vestidura_acolchada:{tipo:"tela",nombre:"Vestidura acolchada",def:.15,mod:{mag:-.07},de:["brujo","bardo"],aldea:"albanieve",d:"Tres capas de lana. Para el golpe y también un poco el gesto"},
 manto_viaje:{tipo:"tela",nombre:"Manto de viaje",mod:{mag:-.06,vel:.08},de:["druida","hechicero"],aldea:"mesa_quebrada",d:"Ligero y con polvo de muchos caminos"},
 // --- cuero (de serie: +5 % Destreza) ---
 brigantina:{tipo:"cuero",nombre:"Brigantina",def:.15,mod:{vel:-.07,des:-.05},de:["barbaro","explorador"],aldea:"vado_de_sauces",d:"Placas cosidas entre dos cueros. Casi una malla, casi igual de incómoda"},
 cuero_sombra:{tipo:"cuero",nombre:"Cuero de sombra",def:-.18,mod:{des:.07},de:["picaro"],aldea:"oasis_salobre",d:"Fino, oscuro y sin hebillas que suenen"},
 pieles_norte:{tipo:"cuero",nombre:"Pieles del norte",def:.05,res:{Hielo:-.25,Fuego:.2},de:["barbaro","druida"],aldea:"albanieve",d:"Pelo por dentro y por fuera. No te acerques mucho a la hoguera"},
 mandil_fragua:{tipo:"cuero",nombre:"Mandil de fragua",def:.05,res:{Fuego:-.25,Hielo:.2},de:["explorador"],aldea:"hornalba",d:"Cuero curado al calor. Las chispas resbalan; el frío, no"},
 // --- malla (de serie: mucha defensa, −15 % Velocidad) ---
 loriga:{tipo:"malla",nombre:"Loriga ligera",def:-.15,mod:{vel:.08},de:["clerigo"],aldea:"prado_hondo",d:"Media manga y anilla fina. Protege menos y deja correr más"},
 armadura_placas:{tipo:"malla",nombre:"Armadura de placas",def:.2,mod:{vel:-.08,des:-.05},de:["paladin","custodio"],aldea:"pena_del_sauce",d:"Acero entero. Nada te mueve, ni siquiera tú"},
 coraza_laminar:{tipo:"malla",nombre:"Coraza laminar",res:{Cortante:-.12,Contundente:.1},de:["guerrero"],aldea:"mesa_quebrada",d:"Láminas atadas donde los filos resbalan. Un mazazo las hunde"},
 malla_forrada:{tipo:"malla",nombre:"Malla forrada",res:{Contundente:-.12,Perforante:.1},de:["guerrero"],aldea:"vado_de_sauces",d:"Con guata debajo para los golpes. Las puntas entran mejor"},
 // --- escudos ---
 broquel:{tipo:"redondo",nombre:"Broquel",def:-.3,mod:{des:.06},de:["bardo","picaro"],aldea:"oasis_salobre",d:"Pequeño como un plato. No tapa, desvía"},
 escudo_pulido:{tipo:"redondo",nombre:"Escudo pulido",def:-.2,mod:{dfm:.1},de:["paladin","clerigo"],aldea:"mesa_quebrada",d:"Brilla como un espejo y a los hechizos no les gusta verse"},
 escudo_puas:{tipo:"redondo",nombre:"Escudo de púas",def:-.2,mod:{fue:.05},de:["barbaro","guerrero"],aldea:"prado_hondo",d:"Para quien cree que un escudo también es un arma"},
 escudo_torre:{tipo:"cometa",nombre:"Escudo de torre",def:.2,mod:{vel:-.08},de:["custodio"],aldea:"pena_del_sauce",d:"Una puerta con asas"},
 escudo_blason:{tipo:"cometa",nombre:"Escudo de blasón",def:-.15,mod:{car:.12,vol:.06},de:["paladin"],aldea:"vado_de_sauces",d:"Las armas de una casa antigua. Los tuyos pelean mejor si lo ven en pie"},
 // --- cabeza ---
 yelmo:{tipo:"casco",nombre:"Yelmo cerrado",def:.6,mod:{des:-.03},aldea:"pena_del_sauce",d:"Protege toda la cara y enseña la mitad del mundo"},
 capucha:{tipo:"casco",nombre:"Capucha",def:-.5,mod:{des:.03},aldea:"oasis_salobre",d:"No para un golpe, pero ayuda a no recibirlo"},
 diadema:{tipo:"casco",nombre:"Diadema",def:-.6,mod:{mag:.03},aldea:"mesa_quebrada",d:"Un aro fino que ordena las ideas"},
 casco_cuernos:{tipo:"casco",nombre:"Casco con cuernos",def:-.1,mod:{fue:.03,vel:-.03},aldea:"albanieve",d:"Nadie los lleva para protegerse"},
 // --- manos ---
 manoplas:{tipo:"guantes",nombre:"Manoplas de hierro",def:.6,mod:{des:-.03},aldea:"hornalba",d:"Dedos de acero, y torpes como el acero"},
 mitones:{tipo:"guantes",nombre:"Mitones",def:-.5,mod:{des:.03},aldea:"prado_hondo",d:"La punta de los dedos libre para lo delicado"},
 guantes_hilo:{tipo:"guantes",nombre:"Guantes de hilo",def:-.6,mod:{mag:.03},aldea:"oasis_salobre",d:"Bordados con signos que solo entiende quien los cosió"},
 // --- pies ---
 grebas:{tipo:"botas",nombre:"Grebas",def:.6,mod:{vel:-.04},aldea:"vado_de_sauces",d:"Hierro hasta la rodilla. Se te oye venir"},
 botas_viaje:{tipo:"botas",nombre:"Botas de viaje",def:-.4,mod:{vel:.04},aldea:"mesa_quebrada",d:"Suela buena y poco más. Es lo que importa"},
 botas_fieltro:{tipo:"botas",nombre:"Botas de fieltro",res:{Hielo:-.08,Agua:.08},aldea:"albanieve",d:"Calientes en la nieve. En un charco, una esponja"},
 sandalias:{tipo:"botas",nombre:"Sandalias de peregrino",def:-.6,mod:{vol:.06},aldea:"oasis_salobre",d:"Quien cruza el desierto con ellas ya no se asusta de nada"},
 // --- cuello y dedos: cada uno sube un atributo distinto y pide algo a cambio ---
 talisman_suerte:{tipo:"amuleto",nombre:"Talismán de la suerte",atr:"sue",mod:{vol:-.04},aldea:"prado_hondo",d:"Una herradura diminuta. Quien confía en ella se esfuerza menos"},
 medallon_firme:{tipo:"amuleto",nombre:"Medallón firme",atr:"vol",mod:{vel:-.03},aldea:"pena_del_sauce",d:"Piedra de la Peña en plata. Pesa, y ancla"},
 colgante_voz:{tipo:"amuleto",nombre:"Colgante de la voz",atr:"car",mod:{dfm:-.04},aldea:"mesa_quebrada",d:"Quien lo lleva se hace oír sin gritar"},
 anillo_viento:{tipo:"anillo",nombre:"Anillo del viento",atr:"vel",mod:{dff:-.04},aldea:"albanieve",d:"Siempre está frío. Empuja hacia delante y descuida la guardia"},
 anillo_vigia:{tipo:"anillo",nombre:"Anillo del vigía",atr:"per",mod:{car:-.04},aldea:"vado_de_sauces",d:"Lo ves todo. A la gente no siempre le gusta"},
 anillo_trebol:{tipo:"anillo",nombre:"Anillo de trébol",atr:"sue",mod:{dfm:-.04},aldea:"oasis_salobre",d:"Cuatro hojas de cobre. Dicen que funciona aunque no creas"}};
const estilosDe=tipo=>Object.keys(ESTILOS).filter(id=>ESTILOS[id].tipo===tipo&&!ESTILOS[id].retirado);

// ---------- dónde salen ----------
const TIENDA_ESTILO={herreria:["espada","hacha","maza","lanza","daga","cuero","malla","redondo","cometa","casco","guantes"],almacen:["arco","baculo","laud","tela","botas","amuleto","anillo"]};
const ESTILOS_DIA=3; // además de los de la aldea, cuántos de fuera trae cada tienda cada día
const nivelTienda=n=>[1,3,5,8,11,14,17,20,23,26,29,32,35,38,41,44,47,50].filter(x=>x<=n).pop();
const diaTienda=()=>{try{return fecha(JP.E().min).diaAbs}catch(e){return 1}};
// Los mismos para todos los jugadores del grupo: salen de la tienda y del día.
function estilosTienda(id,aldea,tipo,dia){const l=Object.keys(ESTILOS).filter(k=>TIENDA_ESTILO[tipo].includes(ESTILOS[k].tipo)&&!ESTILOS[k].retirado),suyos=l.filter(k=>ESTILOS[k].aldea===aldea),
  azar=k=>{let h=2166136261;for(const c of id+dia+k)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;return Math.imul(h,2246822507)>>>0};
 return[...suyos,...l.filter(k=>!suyos.includes(k)).sort((a,b)=>azar(a)-azar(b)).slice(0,ESTILOS_DIA)]}
for(const[aid,A]of Object.entries(ALDEAS))for(const id in A.tiendas||{}){const T=TIENDAS[id];if(!TIENDA_ESTILO[T.tipo])continue;const v=T.vende;
 T.vende=pj=>{const n=nivelTienda(pj.nivel),r=n>=5?"Poco común":"Común",a=CLASES[pj.clase].ataca,mio=t=>t!=="laud"||pj.clase==="bardo";
  return[...v(pj),...TIENDA_ESTILO[T.tipo].filter(t=>["casco","guantes","botas","anillo"].includes(t)).map(t=>pieza(t,n,r,a)),...estilosTienda(id,aid,T.tipo,diaTienda()).filter(k=>mio(ESTILOS[k].tipo)).map(k=>pieza(ESTILOS[k].tipo,n,r,a,k))]}}
// Legendarias a la venta en Aurelia (prendas.js): las cinco del sorteo de esta partida, una compra de cada una.
function piezaUnica(id){const u=UNICAS[id];return{...pieza(u.tipo,NIVEL_VENTA,"Legendario","mag"),nombre:u.nombre,unica:id,rasgos:u.r.map(x=>({...x}))}}
if(typeof TIENDAS!=="undefined"&&TIENDAS.au_herreria){const v=TIENDAS.au_herreria.vende;
 TIENDAS.au_herreria.vende=pj=>{const s=pj.sorteo||(pj.sorteo=typeof eventoSemilla==="function"?eventoSemilla():"partida");return[...v(pj),...sorteoLegendarias(s).filter(id=>!(pj.unicas||{})[id]).map(piezaUnica)]}}
// Lo que a veces deja un enemigo normal (antes, siempre una espada común): cualquier pieza de su nivel, la mitad de las veces con estilo.
function piezaSuelta(n,rnd=Math.random){const al=l=>l[Math.floor(rnd()*l.length)],t=al(["espada","hacha","maza","lanza","daga","arco","baculo","tela","cuero","malla","redondo","casco","guantes","botas"]);return pieza(t,n,"Común","fue",rnd()<.5?al(estilosDe(t)):undefined)}

// ---------- libros de armas y armaduras: partes del Bestiario, junto a Criaturas y Peces ----------
const TIPO_NOMBRE={espada:"Espadas",hacha:"Hachas",maza:"Mazas",lanza:"Lanzas",daga:"Dagas",arco:"Arcos y ballestas",baculo:"Báculos",laud:"Instrumentos",tela:"Túnicas",cuero:"Cuero",malla:"Malla y placas",redondo:"Escudos redondos",cometa:"Escudos grandes",casco:"Cabeza",guantes:"Manos",botas:"Pies",amuleto:"Cuello",anillo:"Anillos"};
const LIBROS={criaturas:"Criaturas",peces:"Peces",armas:"Armas",armaduras:"Armaduras"};
const LIBRO_TIPOS={armas:["espada","hacha","maza","lanza","daga","arco","baculo","laud"],armaduras:["tela","cuero","malla","redondo","cometa","casco","guantes","botas","amuleto","anillo"]};
let libroVe="criaturas";
function tabsLibro(el){const b=document.createElement("div");b.className="pz-tabs";b.innerHTML=Object.entries(LIBROS).map(([k,t])=>`<button data-v="${k}" aria-pressed="${k===libroVe}" class="${k===libroVe?"":"sec"}">${t}</button>`).join("");
 el.prepend(b);b.querySelectorAll("button").forEach(z=>z.onclick=()=>{libroVe=z.dataset.v;JP.actualizarPanel()})}
// true = ya pintó otra parte y el Bestiario no debe pintar las criaturas.
function libroExtra(el){if(libroVe==="criaturas"){queueMicrotask(()=>{if(JP.enBestiario()&&libroVe==="criaturas"&&!el.querySelector(".pz-tabs"))tabsLibro(el)});return false}
 libroVe==="peces"?libroPeces(el):libroEquipo(el,LIBRO_TIPOS[libroVe]);tabsLibro(el);return true}
// Ventajas y costes de un estilo para un personaje: [[1 ventaja | 0 coste, texto]].
function rasgosEstilo(pj,it){const ef=efectosPieza(it),l=[...efectosTxt(it,ef),...modTxt(modEquipo(pj,it))],es=estiloDe(it),e=EQUIPO_TIPO[it.tipo],d=e?e.def*ef.def:0;
 if(e)l.unshift([d>=1||e.def<.5&&ef.def>=1?1:0,`defensa de la pieza: ${Math.round(d*100)} %`]);
 if(es&&es.base)l.push([1,`daño ${es.base}`]);if(it.ranura==="arma"&&it.dosManos)l.push([1,"doble bono por usar las dos manos"],[0,"sin escudo"]);else if(es&&es.dosManos===0)l.push([1,"deja una mano libre para el escudo"],[0,"la mitad de bono que a dos manos"]);
 if(["amuleto","anillo"].includes(it.tipo))l.unshift([1,`sube ${ATR_NOMBRE[it.atr]}`]);return l}
function libroEquipo(el,tipos){const{esc}=JP,pj=JP.E().pj,V=pj.armeria=pj.armeria||{},armas=tipos.includes("espada");
 [...pj.inventario,...Object.values(pj.equipo)].forEach(i=>{if(i&&i.estilo)V[i.estilo]=1});
 const ids=tipos.flatMap(estilosDe),clases=l=>l.map(c=>CLASES[c].nombre.toLowerCase()).join(", ").replace(/, ([^,]+)$/," y $1"),
  cab=t=>{const p=(pj.maestria||{})[t]||0;if(armas){if(pj.clase==="monje")return"Un monje pelea con las manos desnudas";const b=maestriaBase(pj.clase,t);return`Tu maestría: ${maestriaDe(pj,t)} % (${b===100?"arma de tu clase":b===90?"tu clase la conoce":"ajena a tu clase"}; llega al ${b+MAESTRIA_SUBE} %)`}
   return TIPOS_ARMADURA.includes(t)?["redondo","cometa"].includes(t)&&pj.clase==="monje"?"Un monje no lleva escudo":`Tu maestría: ${p} de ${MAESTRIA_SUBE}. Costes −${Math.round(p*2.5)} %, ventajas +${p} %`:""},
  carta=(t,id)=>{const it=pieza(t,1,"Común",CLASES[pj.clase].ataca,id),es=id&&ESTILOS[id],ve=!id||V[id],r=ve?rasgosEstilo(pj,it):[],lista=q=>r.filter(x=>x[0]===q).map(x=>`<li class="${q?"si":"no"}">${esc(x[1])}</li>`).join("");
   return`<article class="${ve?"":"oculto"}"><canvas width="32" height="32" data-eq="${window.icoK(it)}"></canvas><div><b>${ve?id?esc(es.nombre):"Clásica":"Sin descubrir"}</b>${ve?`<p>${id?esc(es.d)+".":"La de siempre, sin sorpresas."}</p><ul class="eq-r">${lista(1)}${lista(0)}</ul>`:""}
    ${ve&&es&&es.de?`<p class="nota${es.de.includes(pj.clase)?" eq-tuya":""}">La prefieren: ${clases(es.de)}. ${armas?`+${FAVORITO} % de maestría`:"La mitad de costes"}.</p>`:""}${id?`<p class="nota">Se vende en ${esc(ALDEAS[es.aldea].nombre)}. En otras aldeas, algún día.</p>`:""}</div></article>`};
 el.innerHTML=`<div class="pz-libro"><h2>${armas?"Libro de armas":"Libro de armaduras"}</h2><p>${ids.filter(k=>V[k]).length} de ${ids.length} estilos descubiertos. Se anotan al verlos en una tienda o tenerlos en las manos.</p>${tipos.map(t=>`<h3 class="eq-t">${TIPO_NOMBRE[t]} <small>${cab(t)}</small></h3><div class="pz-lista eq">${[undefined,...estilosDe(t)].map(id=>carta(t,id)).join("")}</div>`).join("")}</div>`;
 el.querySelectorAll("[data-eq]").forEach(c=>{const x=c.getContext("2d");x.drawImage(ICONO(c.dataset.eq),0,0,32,32);if(c.closest(".oculto")){x.globalCompositeOperation="source-in";x.fillStyle="#6a5236";x.fillRect(0,0,32,32)}})}
if(typeof module!=="undefined")module.exports={ESTILOS,estilosDe};
