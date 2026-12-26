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
 aurelia:{au_berta_septimo:1,au_hortensia_pagina:4,au_leocadia_firma:7}};
const DIA_HIST=Object.assign({},...Object.values(DIAS_PRINCIPAL));
// Sucesos que son un paso de la historia principal: salen siempre desde su día y no esperan turno. aviso: cómo te enteras (PROPUESTO).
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
// Los pasos principales vienen a buscarte, aunque no los conozcas ni hayas explorado.
for(const id in DIA_HIST){const b=HISTORIAS.find(x=>x.id===id);if(b){b.busca=1;b.aviso=b.aviso||`${NPCS[b.npc].nombre.split(" ")[0]} te busca: quiere contarte algo.`}}
// Lo que se añade a la escena cuando llega por el calendario y no habías encontrado lo que la abría (PROPUESTO).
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
