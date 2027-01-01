// Regreso de los jefes (25-12-2026): al vencerlos escapan y prometen volver, o los releva otro de su especie. Idea de Alvaro; plazo, niveles y textos PROPUESTOS.
// E.vencidos sigue significando «lo venciste alguna vez»: misiones, puertas, rumores y diálogos no cambian. Aquí solo se decide cuándo vuelve a estar en su sitio.
// Los jefes con «tras» cierran una historia: su sucesor no llega hasta que se decide el final (Alvaro, 25-12). Máximo 5 regresos (Alvaro, 25-12).
const ESPERA_JEFE=7*1440, // minutos de juego hasta que vuelve
 SUBE_JEFE=4, // niveles que gana en cada regreso
 MAX_REGRESOS=5;
const hecha=id=>E=>!!((E.hist||{}).hechas||{})[id],marcado=(...l)=>E=>l.some(f=>((E.hist||{}).flags||{})[f]);
const REGRESO={
 huargo_colinas:{relevo:"El Huargo Joven",cae:"El Huargo de las Colinas cae entre los túmulos.",vuelve:"Vuelve a faltar ganado en las colinas: hay un huargo nuevo."},
 guardian_arreos:{relevo:"El Segundo Guardián",cae:"El Guardián de los Arreos se parte en pedazos.",vuelve:"Otra estatua se ha puesto en pie en la Galería de los Arreos."},
 derrumbe_cantera:{relevo:"El Segundo Derrumbe",cae:"El Derrumbe se deshace en piedras sueltas.",vuelve:"Las piedras de la cantera se han vuelto a juntar."},
 losa_vieja:{relevo:"La Losa Joven",cae:"La Losa Vieja queda volcada y no se mueve más.",vuelve:"La acequia vuelve a estar tapada: hay otra losa con pinzas."},
 gusano_ciudad:{relevo:"La Cría de la Ciudad",cae:"El Gusano de la Ciudad se queda tieso sobre la arena.",vuelve:"La arena de la ciudad enterrada vuelve a moverse."},
 sanguijuela_madre:{relevo:"La Hija del Aljibe",cae:"La Sanguijuela Madre se hunde y no sale.",vuelve:"El agua de las cisternas vuelve a moverse sola."},
 capataz_vendado:{relevo:"El Segundo Capataz",cae:"El Capataz Vendado cae y sus vendas se sueltan.",vuelve:"Las caravanas avisan: otro muerto da órdenes en la fila de faroles."},
 chacal_mayor:{relevo:"El Chacal Heredero",cae:"El Chacal Mayor cae y la manada se calla.",vuelve:"Se vuelven a oír risas en las tumbas: la manada tiene jefe nuevo."},
 gran_cieno:{relevo:"El Nuevo Cieno",cae:"El Gran Cieno se deshace por el canal.",vuelve:"El canal de los baños vuelve a estar atascado."},
 escarbador_rojo:{relevo:"La Cría Roja",cae:"El Escarbador Rojo se queda quieto junto a la pared.",vuelve:"Vuelven a sonar golpes en los tubos de lava."},
 oso_orilla:{relevo:"El Oso Joven",cae:"El Oso de la Orilla cae sobre el hielo.",vuelve:"Lúa avisa: otro oso grande ronda la orilla de enfrente."},
 armino_mayor:{relevo:"El Armiño Heredero",cae:"El Gran Armiño queda tendido en el hielo.",vuelve:"Se ven huellas nuevas y enormes en las galerías."},
 toro_viejo:{relevo:"El Novillo Manchado",cae:"El Toro Viejo se tumba en la hierba y no vuelve a levantarse.",vuelve:"Otro toro ha ocupado el prado del oeste de la dehesa."},
 cuerno_partido:{relevo:"El Hijo de Cuernopartido",cae:"Cuernopartido cae. Más arriba, un cabrito grande se queda mirando.",vuelve:"Otra vez hay un macho de risco que no deja sembrar las terrazas."},
 aguijon_negro:{relevo:"La Cría del Aguijón",cae:"La Aguijón Negro deja de moverse. Algo pequeño y oscuro se entierra en la sal.",vuelve:"Vuelve a haber un escorpión negro en las salinas."},
 gran_cornudo:{relevo:"El Segundo Cornudo",cae:"El Gran Cornudo vuelca y se queda patas arriba.",vuelve:"Otro escarabajo enorme corta la senda del barranco."},
 chispa_negra:{relevo:"Chispanegra la Joven",cae:"Chispanegra se apaga. Los demás diablillos ya discuten quién manda.",vuelve:"Los diablillos tienen jefe nuevo en las laderas."},
 asta_vieja:{relevo:"La Nieta de Astavieja",cae:"Astavieja cae sobre la nieve. Los cazadores podrán revisar sus trampas.",vuelve:"Otra liebre enorme rompe trampas en el valle."},
 grukk:{relevo:"Grukk el Joven",cae:"Grukk no vuelve a levantarse. Entre los suyos ya discuten quién se queda con la Torre.",vuelve:"Dicen que la banda de la Torre tiene jefe nuevo, y que también se hace llamar Grukk."},
 juncia:{relevo:"La Hija de Juncia",cae:"Madre Juncia se hunde entre los juncos. Más allá, algo que la llamaba madre se queda mirando.",vuelve:"Los pescadores dicen que vuelve a haber humo de caldero en el Remanso."},
 corteza:{relevo:"El Retoño de Corteza",cae:"El Viejo Corteza se queda quieto. A sus pies, un brote ya se mueve un poco.",vuelve:"En el Corazón del bosque hay otro roble que no está donde estaba ayer."},
 dosmarcas:{cae:"Dosmarcas salta a un caballo ajeno. «¡Me debes un sombrero! ¡Vendré a cobrarlo!»",vuelve:"Faltan reses otra vez: Dosmarcas ha vuelto al carrizal."},
 capitan_peaje:{cae:"El Capitán huye cuneta abajo. «¡El portazgo sigue debido, y con recargo!»",vuelve:"Los carreteros avisan: el Capitán Portazgo vuelve a cobrar en el camino."},
 tajamontes:{cae:"Tajamontes se aleja cojeando ladera arriba. «Hoy ganas. El monte se acuerda. Volveré.»",vuelve:"Han vuelto a rodar peñascos en las Faldas: Tajamontes está allí."},
 cojo_blanco:{cae:"El Cojo Blanco escapa hacia la ventisca. Desde lejos, se vuelve a mirarte antes de perderse.",vuelve:"Se oye otra vez el aullido del Cojo Blanco sobre la escarcha."},
 sierpe_esclusa:{cae:"La Sierpe se escurre por la compuerta rota. El agua tarda mucho en quedarse quieta.",vuelve:"La compuerta de la esclusa vuelve a golpear sola: la Sierpe ha regresado."},
 tenazas_pecio:{relevo:"Tenazas el Nuevo",cae:"Tenazas queda panza arriba. Bajo el casco hundido algo más pequeño afila ya sus pinzas.",vuelve:"Otro cangrejo enorme se ha quedado con el pecio."},
 hilandera_cornisa:{relevo:"La Tejedora de la Cornisa",cae:"La Hilandera cae al vacío. Más arriba quedan sacos de huevos.",vuelve:"Hay telaraña nueva en la cornisa, más gruesa que la anterior."},
 pico_pelado:{relevo:"El heredero de Pico Pelado",cae:"Pico Pelado se desploma. La bandada da vueltas, decidiendo quién manda ahora.",vuelve:"Un buitre enorme vuelve a seguir a las caravanas."},
 madre_escoria:{relevo:"La Hija de la Escoria",cae:"La Madre Escoria se enfría y se agrieta. Una burbuja se mueve entre los restos.",vuelve:"La escoria del volcán vuelve a moverse donde no debe."},
 // los que cierran una historia: la primera derrota la cuenta la historia, así que «cae» solo se lee al vencer a un sucesor
 madre_blanca:{tras:hecha("al_decidir"),relevo:"La Loba Blanca Joven",cae:"La loba joven se aparta del paso y se pierde en la nieve.",vuelve:"En Albanieve dicen que otra loba blanca, más joven, ronda las Galerías de Hielo."},
 campanera:{tras:hecha("au_decidir"),relevo:"La Nueva Campanera",cae:"El último toque se apaga bajo el agua.",vuelve:"Bajo el lago vuelve a sonar una campana, tocada por otras manos."},
 el_fuelle:{tras:hecha("ho_decidir"),relevo:"El Segundo Fuelle",cae:"El Segundo Fuelle suelta todo el aire y se queda quieto.",vuelve:"En los Tubos de Lava algo joven y enorme ha empezado a resoplar."},
 guia_enterrado:{tras:hecha("mq_decidir"),relevo:"El Segundo Guía",cae:"El bastón cae a la arena. La fila se deshace.",vuelve:"En las Tumbas de la arena otro muerto ha recogido el bastón del Guía."},
 reina_salmuera:{tras:hecha("os_decidir"),relevo:"La Princesa Salmuera",cae:"La corona rueda por la cisterna vacía.",vuelve:"Alguien más joven, y con la misma sed, ocupa la última cisterna."},
 abuela_pizarra:{tras:hecha("ps_decidir"),relevo:"La Nieta Pizarra",cae:"La Nieta Pizarra se hunde en la roca, con un quejido largo.",vuelve:"La Peña vuelve a temblar: algo más joven remueve la gruta."},
 jinete:{tras:hecha("ph_decidir"),relevo:"El Jinete sin Silla",cae:"El jinete desmonta por fin. El caballo sigue solo hacia la niebla.",vuelve:"Se oyen cascos en los túmulos: otro jinete hace la ronda."},
 engendro:{tras:marcado("veta_sellada","veta_destruida","veta_explotada"),relevo:"El Brote de la Veta",cae:"El Brote se rompe en esquirlas, que tardan en dejar de vibrar.",vuelve:"Hagen avisa: en lo hondo de la Mina ha crecido otro Engendro, más pequeño que la Veta y más listo."},
 cierzo:{tras:marcado("vientos_libres","vientos_mansos","vientos_guardados"),relevo:"El Hijo del Cierzo",cae:"El viento se enrosca sobre sí mismo y se va por una ventana.",vuelve:"Vuelve a soplar raro en lo alto de la Torre de la Calma."},
 llavero:{tras:marcado("once_abre","once_cuenta","once_calla"),relevo:"El Nuevo Llavero",cae:"El manojo de llaves cae al suelo y nadie lo recoge todavía.",vuelve:"En Oncellaves se oyen llaves otra vez: alguien ha heredado el manojo."}};
const registroJefe=(E,k)=>{const R=E.regresos=E.regresos||{};return R[k]||(R[k]={n:1,t:E.min+ESPERA_JEFE})}; // las partidas de antes empiezan a contar ahora
const esperaFinal=(E,k)=>!!REGRESO[k].tras&&!REGRESO[k].tras(E);
// ¿No está en su sitio? Vencido y: sin regreso, sin final decidido, ya sin regresos o todavía fuera.
function jefeFuera(E,k){if(!(E.vencidos||[]).includes(k))return false;if(!REGRESO[k]||esperaFinal(E,k))return true;const r=registroJefe(E,k);return r.n>MAX_REGRESOS||E.min<r.t}
// Anota una derrota. Devuelve false si ya estaba anotada (en red el aviso puede llegar dos veces).
function jefeCae(E,k){const V=E.vencidos=E.vencidos||[];
 if(!V.includes(k)){V.push(k);if(REGRESO[k]&&!esperaFinal(E,k))registroJefe(E,k);return true}
 if(jefeFuera(E,k))return false;const r=registroJefe(E,k);r.n++;r.t=E.min+ESPERA_JEFE;r.av=0;return true}
// Cuántas veces lo han vencido ya (0 = primera pelea).
const jefeVeces=(E,k)=>E&&REGRESO[k]&&(E.vencidos||[]).includes(k)?((E.regresos||{})[k]||{n:1}).n:0;
const nombreJefe=(k,vez)=>vez&&REGRESO[k].relevo||ESPECIES[k].nombre;
// Lo que se lee al vencerlo. vez = cuántas veces había caído antes.
const despedidaJefe=(k,vez=0)=>!REGRESO[k]||REGRESO[k].tras&&!vez?"":vez>=MAX_REGRESOS?`${nombreJefe(k,vez)} cae. Esta vez no habrá regreso.`:REGRESO[k].cae;
// Noticias de quien ha vuelto, una sola vez por regreso.
function jefesDeVuelta(E){for(const k of E.vencidos||[])if(REGRESO[k])jefeFuera(E,k); // pone en marcha la cuenta de los que ya pueden volver
 return Object.entries(E.regresos||{}).filter(([k,r])=>REGRESO[k]&&!r.av&&r.n<=MAX_REGRESOS&&E.min>=r.t).map(([k,r])=>{r.av=1;return REGRESO[k].vuelve})}
{const c0=crearMonstruoNivel;crearMonstruoNivel=function(esp,noche,nivelPJ){
 const vez=jefeVeces(window._dbg&&window._dbg.E,esp);if(!vez)return c0(esp,noche,nivelPJ);
 // vuelve con más nivel; si quien pelea ya lo supera, con el suyo
 const N=ESPECIES[esp].nivel,n=Math.min(100,Math.max(N+SUBE_JEFE*Math.min(vez,MAX_REGRESOS),nivelPJ||0)),m=crearMonstruo(esp,n-N+noche);
 m.vez=vez;m.nombre=nombreJefe(esp,vez);return reforzarJefe(m,nivelPJ)}}
