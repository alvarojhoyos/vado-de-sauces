// La historia principal de cada lugar avanza por días y lo demás es contenido adicional (Alvaro, 26-12). Se carga después de ritmo.js.
// Día 1 = el primer día que juegas en ese lugar (H.llego). El día es el mínimo: los pasos que exigen otro anterior lo siguen exigiendo.
// Lo que sale de aquí no se borra: se apaga, y las partidas que ya lo resolvieron conservan sus consecuencias.
// PAUSAS.libre=1 (ritmo.js) quita días, sorteo y apagados, para las pruebas que recorren todos los sucesos.
const DIAS_PRINCIPAL={
 vado_de_sauces:{nilo_trigo:1,tobias_jarra:3,fenna_brenn:3,pip_piedra:5,hagen_ronda:8,corvin_oferta:8,urga_raices:11,hagen_catorce:17},
 prado_hondo:{ph_milo_carro:1,ph_quico_consejo:3,ph_tilda_copa:5,ph_gaspar_bronce:8,ph_aldara_ajuar:11,ph_quico_cuaderno:14,ph_milo_sabe:17},
 pena_del_sauce:{ps_dorna_cabras:1,ps_tome_vaso:3,ps_borin_burbuja:5,ps_hilda_agua:8,ps_runa_medidas:11,ps_dorna_regla:14,ps_borin_grapas:17},
 oasis_salobre:{os_zaida_vaso:1,os_coral_turno:3,os_simun_sal:5,os_omar_poza:8,os_rashid_pozas:11,os_nadir_gnolls:14,os_zaida_nivel:17},
 mesa_quebrada:{mq_kaldrax_ruta:1,mq_zarina_mapa:3,mq_alba_repisa:5,mq_leonor_hueco:8,mq_yago_version:11,mq_kaldrax_corta:14,mq_yago_ruta:17},
 hornalba:{ho_ignara_reparto:1,ho_brasa_madre:3,ho_marga_cuentas:5,ho_pascual_ojos:8,ho_durgan_canal:11,ho_ignara_hermana:14,ho_ignara_bajar:17},
 albanieve:{al_sigrid_despensa:1,al_joren_cepos:3,al_sigrid_paja:5,al_eirlys_renos:8,al_grom_hogueras:11,al_grom_clan:14,al_yrsa_hueco:17,al_yrsa_puerta:18,al_sigrid_galerias:19},
 redeluna:{rl_candela_ventanas:1,rl_ginebra_pasarela:3,rl_amparo_lampara:5,rl_zacarias_baile:8,rl_catalina_firma:11,rl_oliva_campana:14},
 aurelia:{au_berta_septimo:1,au_hortensia_pagina:4,au_leocadia_firma:7,au_pulga_lago:10,au_clara_pan:13}};
const DIA_HIST=Object.assign({},...Object.values(DIAS_PRINCIPAL));
// Sucesos que son un paso de la historia principal: salen siempre desde su día y no esperan turno. aviso: cómo te enteras (APROBADO por Alvaro, 26-12).
const DIA_SUCESO={minero_huido:{dia:14,aviso:"Dicen que en las Faldas hay un hombre escondido que no quiere volver a bajar a la mina."},
 golpes_mina:{dia:20,aviso:"Los que duermen cerca de las Faldas dicen que de noche se oyen golpes dentro de la Mina Honda."}};
// Contenido adicional que se queda, con el día desde el que puede salir. De cada lugar, cada partida saca 4.
const ADICIONALES={
 vado_de_sauces:{ev_jabalies:0,saco_llanos:0,trasgo_ruina:0,peaje_puente:0,vigia:8,tarros_remanso:0,cepo_linde:0,ev_marca:0},
 prado_hondo:{ph_s_dientes:14,ph_e_potrillo:0,ph_s_herido:3,ph_e_yeguas:3,ph_e_carrera:0},
 pena_del_sauce:{ps_e_cascotes:14,ps_g_almuerzo:11,ps_s_nieto:8,ps_e_queso:0,ps_e_cabras:0},
 oasis_salobre:{os_e_vaso:0,os_s_cantaro:11,os_s_odres:14,os_g_puerta:17,os_e_tormenta:0},
 mesa_quebrada:{mq_s_lacre:8,mq_e_kaldrax:14,mq_s_registro:17,mq_e_huespedes:0,mq_e_puente:0},
 hornalba:{ho_e_ceniza:0,ho_g_herrero:5,ho_s_huevo:8,ho_s_barca:14,ho_e_rio:0},
 albanieve:{al_s_zorra:3,al_e_zorros:5,al_s_ogo:11,al_g_trineo:14,al_s_puerta:17,al_e_puerta:0,al_e_hielo:0},
 redeluna:{rl_e_campana:0,rl_g_verde:8,rl_g_leccion:14,rl_s_mesa:14},
 aurelia:{au_e_subasta:0,au_g_rejilla:1}};
const POR_PARTIDA=4;
// Fijo: sale en todas las partidas desde su día. El titiritero abre lo que Hagen cuenta el día 17.
const FIJOS={ev_titiritero:14};
const APAGADOS=new Set(`carro_volcado tumba_espesura ev_velas lle_vd_baul lle_vd_apuesta
 ph_s_potro ph_s_dados ph_g_carta ph_g_encina ph_g_ropa ph_g_flauta ph_g_relevo ph_g_potro ph_g_mozo lle_ph_yegua lle_ph_aire
 ps_s_mojon ps_s_cepo ps_s_luz ps_g_boda ps_g_reloj ps_g_gaitero ps_g_escultor ps_g_ancla ps_g_escalon lle_ps_bulto lle_ps_banco
 os_s_fuego os_s_criado os_e_medusas os_g_hamaca os_g_vigia os_g_columpio os_g_botella os_g_barquero os_g_mudanza lle_os_caja lle_os_sombra
 mq_s_eco mq_s_farol mq_g_cabra mq_g_pintor mq_g_apuesta mq_g_camello mq_g_escuela mq_g_sopa mq_g_carta lle_mq_registro lle_mq_cuerda
 ho_s_vale ho_s_voz ho_e_enviada ho_g_pala ho_g_carrera ho_g_pareja ho_g_pescador ho_g_coro ho_g_soplador lle_ho_gatos lle_ho_vidrio
 al_s_cartas al_g_muneco al_g_canto al_g_nudo al_g_nombre al_g_correo al_g_eco lle_al_plato lle_al_reno
 rl_s_peaje rl_s_novia rl_s_red rl_g_cartero rl_g_vaca rl_g_practicas rl_g_coro rl_g_pollo rl_g_barril rl_g_mentiras lle_rl_hora lle_rl_lombrices
 au_s_espantajo au_s_pan au_s_cola au_s_estatua au_g_cola au_g_mapa au_g_hermanas au_g_gato au_g_barquitos au_g_nombre au_g_duelo au_g_relevo lle_au_moneda lle_au_silla`.split(/\s+/));
// Los adicionales de esta partida: siempre los mismos para la misma semilla.
const sorteados=(aldea,semilla)=>Object.keys(ADICIONALES[aldea]||{}).sort((a,b)=>azarDe(semilla+a+"s")-azarDe(semilla+b+"s")||(a<b?-1:1)).slice(0,POR_PARTIDA);
// ¿Puede salir este suceso en esta partida y hoy? Sin semilla o sin día (funciones puras de las pruebas) no se filtra por ellos.
function diaPermite(s,S){if(PAUSAS.libre)return true;if(APAGADOS.has(s.id))return false;
 const d=(DIA_SUCESO[s.id]||{}).dia||FIJOS[s.id],aldea=aldeaDeMapa(s.mapa),A=ADICIONALES[aldea]||{};
 if(A[s.id]!==undefined&&S.semilla&&!sorteados(aldea,S.semilla).includes(s.id))return false;
 const min=d||A[s.id]||0;return S.diaAldea===undefined||S.diaAldea>=min}
const diaPermiteHist=(b,S)=>!!PAUSAS.libre||S.diaAldea===undefined||!DIA_HIST[b.id]||S.diaAldea>=DIA_HIST[b.id];
// El titiritero sale en todas las partidas: cualquier día del mes.
{const t=SUCESOS.find(s=>s.id==="ev_titiritero");if(t){delete t.cuando.dias;t.cuando.prob=100}}
// Frase que une cada suceso adicional con la historia principal de su lugar (APROBADO por Alvaro, 26-12). Se lee al final de lo que ves, antes de elegir.
const ENLACES={
 ev_jabalies:"Nilo aplasta una espiga entre los dedos. Está gris. «Esto ya venía enfermo antes de que lo pisaran», dice.",
 saco_llanos:"En el fondo del saco hay granos grises. El trigo de los Trigal ya no sale todo sano.",
 trasgo_ruina:"El trasgo señala hacia la mina y se tapa los oídos. Algo de allí lo echó de su casa.",
 peaje_puente:"El falso cobrador apunta cada carro que pasa. Los que bajan de la mina con barriles no pagan.",
 vigia:"El muchacho dice que de noche cargan barriles muy pesados, llenos de piedra.",
 tarros_remanso:"El tarro más viejo es del año 392, el año en que la mina se cerró con gente dentro.",
 cepo_linde:"Junto al cepo hay un árbol seco. Los animales bajan hacia el trigo porque arriba se están muriendo los árboles.",
 ev_marca:"Uno de ellos dice que desde que la mina falla hay menos trabajo honrado y más gente como ellos.",
 ph_s_dientes:"La hebilla no la ha encontrado en el suelo. Alguien está abriendo los túmulos y vendiendo lo que hay dentro.",
 ph_e_potrillo:"Junto al túmulo hay roderas de carro recientes. Alguien ha estado aquí de noche.",
 ph_s_herido:"«Nosotros robamos caballos», dice. «Los túmulos los abre otra gente. No somos nosotros.»",
 ph_e_yeguas:"Aquí hay nueve yeguas y ninguna pieza de bronce. Los cuatreros se llevan caballos, no tesoros.",
 ph_e_carrera:"Antes se corría entre los túmulos. Ahora hay tierra removida y el recorrido va por otro lado.",
 ps_e_cascotes:"El derrumbe es reciente. La peña ya no cruje solo de noche: ahora atrapa gente.",
 ps_g_almuerzo:"Ya huyeron de la cantera una vez, el día en que la peña empezó a moverse.",
 ps_s_nieto:"Cada sillar que Lope saca deja la peña con menos apoyo.",
 ps_e_queso:"El queso baja la escalera torcido. Hace un año ese escalón estaba recto.",
 ps_e_cabras:"Las cabras no suben por gusto. No quieren pisar el suelo cuando la peña cruje.",
 os_e_vaso:"El gnoll cuenta que su pozo también sabe a sal. Por eso ha venido.",
 os_s_cantaro:"Se van porque su pozo ya da agua salada.",
 os_s_odres:"El agua de los odres es dulce. Los gnolls todavía tienen un pozo bueno.",
 os_g_puerta:"La anciana destapa su pozo. Es de la ciudad enterrada, y el agua sube cada semana.",
 os_e_tormenta:"Venía de las pozas nuevas. Dice que allí la sal ya sale por encima de la arena.",
 mq_s_lacre:"El lacre es igual al de las cartas que Leonor guarda sin entregar.",
 mq_e_kaldrax:"Kaldrax no habla de su ruta. Solo repite que a su hija la mandó él.",
 mq_s_registro:"En las tumbas cada viaje quedó apuntado. Quien sepa leerlo puede saber por dónde se perdieron.",
 mq_e_huespedes:"Desde que se perdió la última caravana, nadie quiere salir sin alguien que conozca el camino.",
 mq_e_puente:"Lucio dice que este puente es la única vuelta segura desde que la ruta vieja se perdió.",
 ho_e_ceniza:"Hay tres tejados y calor para arreglar uno. Cada vez alcanza para menos.",
 ho_g_herrero:"No es la única forja apagada esta semana. El calor ya no llega para todos.",
 ho_s_huevo:"El nido está junto a la vieja tubería. Antes pasaba calor por debajo, y ya no.",
 ho_s_barca:"Si ella deja su baño, alcanza para otra persona. Ígnara conoce bien esa cuenta.",
 ho_e_rio:"El río va por donde nunca había ido. Algo ha cambiado bajo la montaña.",
 al_s_zorra:"Los cepos de Joren ya no atrapan solo comida. Atrapan a lo poco que queda en el monte.",
 al_e_zorros:"El hambre del monte ha llegado a la plaza.",
 al_s_ogo:"Es del Humo Largo. Su clan está al otro lado del paso y también pasa hambre.",
 al_g_trineo:"Quien se llevó la media carga barrió sus huellas. En la nieve queda una pisada muy grande, de orco.",
 al_s_puerta:"La voz dice que viene por las Galerías. Es el camino que Yrsa dejó cerrado.",
 al_e_puerta:"Aquí las puertas no se cierran. Desde la noche del cerrojo, nadie sabe qué pensar de una.",
 al_e_hielo:"El hielo suena así desde que las hogueras del clan se ven al otro lado.",
 rl_e_campana:"La campana del pueblo responde a otra que suena bajo el agua.",
 rl_g_verde:"Dice que bailó aquí antes de que el agua subiera. Para ella la fiesta no ha terminado.",
 rl_g_leccion:"Abajo no pasa el tiempo. Lleva sesenta y dos años preparando la misma lección.",
 rl_s_mesa:"Treinta y un platos. Son los mismos que se quedaron abajo, y aún esperan a alguien.",
 au_e_subasta:"Los Merlán venden todo. La casa se quedó sin dinero aunque sus molinos siguen girando.",
 au_g_rejilla:"«Esto no es basura de la ciudad», dice. «Viene del lago, por la Esclusa.»"};
for(const id in ENLACES){const s=SUCESOS.find(x=>x.id===id);if(s)s.cuenta=[].concat(s.cuenta,ENLACES[id])}
// Dos escenas nuevas de Aurelia (APROBADO por Alvaro, 26-12): lo que ya pasa en los Muelles y lo que costaría abrir la Esclusa.
HISTORIAS.push(
 {id:"au_pulga_lago",npc:"pulga",arco:"au_agua",tema:"El agua en los Muelles",c:()=>true,
  esc:{inicio:{dice:"Pulga duerme abajo, junto al canal. Anoche el agua llegó hasta la manta. No llovía. Trajo una cuchara de madera con un nombre grabado. Pulga no sabe leer. ¿Lo lees?",accion:"Te enseña la cuchara. Pone «Blas».",gesto:"serio",
    op:[["Leérselo y avisar a Hortensia",{rel:[["pulga",2,"Le leyó el nombre de la cuchara"],["hortensia",1,"Le avisó de que el agua llega a los Muelles"]],flag:"au_pulga_avisa"},"avisa"],["Buscarle un sitio seco para dormir",{rel:[["pulga",3,"Le buscó un sitio seco"]],flag:"au_pulga_cama"},"cama"],["Será basura del canal",{rel:[["pulga",-1,"No hizo caso de la cuchara"]]},"basura"]]},
   avisa:{dice:"Blas. Pulga se acordará. La señora del agua ha venido corriendo con su regla. Nunca corre.",gesto:"sorprendido",fin:1},cama:{dice:"¿Arriba? Arriba no hay agua. Pulga acepta, pero la cuchara viene también.",gesto:"sonrie",fin:1},basura:{dice:"La basura no lleva nombre.",gesto:"serio",fin:1}}},
 {id:"au_clara_pan",npc:"clara",arco:"au_agua",tema:"Si paran los molinos",c:()=>true,
  esc:{inicio:{dice:"Dicen que quieren abrir la Esclusa. Si la abren, el canal baja y los molinos se paran. Sin molinos, el pan de los Muelles cuesta el doble. Aquí hay gente que ya come una vez al día. Antes de decidir, quiero que lo sepas.",accion:"Cuenta las hogazas dos veces y aparta una.",gesto:"serio",
    op:[["Los de abajo también merecen algo",{rel:[["clara",1,"Le habló de los que quedaron bajo el agua"],["hortensia",1,"Defendió que se sepa lo que pasó"]]},"abajo"],["Habrá que buscar otro molino",{rel:[["clara",2,"Se puso a pensar con ella cómo dar de comer"]],flag:"au_clara_molino_otro"},"otro"],["No dejaré que falte el pan",{rel:[["clara",2,"Prometió que no faltaría el pan"]],flag:"au_clara_promesa"},"promesa"]]},
   abajo:{dice:"Sí. No digo que no. Digo que alguien va a pagarlo, y suele ser el de siempre.",gesto:"triste",fin:1},otro:{dice:"Los hornos ya los tenemos. Un molino de viento en la loma se puede hacer. No es rápido. Pero es algo.",gesto:"asiente",fin:1},promesa:{dice:"Las promesas no se amasan. Aun así, te la apunto.",gesto:"sonrie",fin:1}}});
// Los pasos principales vienen a buscarte, aunque no los conozcas ni hayas explorado.
for(const id in DIA_HIST){const b=HISTORIAS.find(x=>x.id===id);if(b){b.busca=1;b.aviso=b.aviso||`${NPCS[b.npc].nombre.split(" ")[0]} te busca: quiere contarte algo.`}}
// Lo que se añade a la escena cuando llega por el calendario y no habías encontrado lo que la abría (APROBADO por Alvaro, 26-12).
const TRAE={tobias_jarra:{accion:"Tobías pone en la barra una jarra rota que le han traído del camino de la mina."},
 ph_quico_cuaderno:{accion:"Quico te pone delante su cuaderno de plazos, abierto."},
 ps_dorna_regla:{accion:"Dorna te pone delante sus medidas y espera a que las leas."},
 hagen_catorce:{dice:S=>(S.flags.suc_ev_titiritero?"Viste la función del titiritero. ":"")+"Fueron catorce los que no salieron de la mina en el 392. La capataz era mi hermana, Ilse. Llevaba un pañuelo rojo al cuello. Si bajas y ves sombras, mira si alguna lo lleva."}};
// El siguiente paso principal que ya toca y aún no ha salido. vistas = las historias que este jugador ya vivió.
function principalNueva(H,S,vistas,aldea){if(!S.gremio)return;
 for(const id in DIAS_PRINCIPAL[aldea]||{}){const b=HISTORIAS.find(x=>x.id===id);
  if(!b||vistas[id]||H.pend.some(p=>p.id===id)||S.diaAldea<DIAS_PRINCIPAL[aldea][id]||(b.req||[]).some(x=>!vistas[x]))continue;
  const todo={...S,rel:()=>Infinity,mat:()=>Infinity,etapa:Infinity,flags:{...S.flags,...Object.fromEntries(HALLAZGOS.map(h=>["hallo_"+h.id,1])),["hallo_"+id]:1}};
  let toca=false,solo=false;try{toca=!!b.c(todo);solo=!!b.c(S)}catch(e){}
  if(toca){if(!solo)(H.traido=H.traido||{})[id]=1;return b}}}
