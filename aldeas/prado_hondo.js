// Ficha de la aldea Prado Hondo (praderas del sureste). Textos PROPUESTOS hasta que Alvaro los apruebe. Guía de los campos: docs/ficha-aldea.md.
// Sus criaturas y mapas están en prado_hondo-mapas.js; sus encargos, historias y charlas, en prado_hondo-historias.js.
(globalThis.ALDEAS=globalThis.ALDEAS||{}).prado_hondo={
 id:"prado_hondo",
 nombre:"Prado Hondo",
 tipo:"aldea_inicial",
 lista:1, // aprobada por Alvaro (22-12-2026): entra en el sorteo de la aldea donde empieza una partida
 region:"Praderas de Prado Hondo",
 habitantes:260,
 centro:"ph_plaza",
 mapas:{
  aldea:["ph_plaza"],
  edificios:["ph_gremio","ph_taberna","ph_posada","ph_herreria","ph_templo","ph_tienda"],
  alrededores:["dehesa_1","dehesa_2","carrizo_1","carrizo_2","tumulos_1","tumulos_2","catacumba_1","catacumba_2"]},

 sauce:{mapa:"ph_plaza",edad:"unos 250 años en 412 ER",
  talentos:[ // exclusivos: solo pueden salir en el rito de esta aldea
   {nombre:"Rienda Suelta",desc:"En el primer turno de cada combate tienes +30 % de Velocidad y haces un 20 % más de daño.",frase:"Los de Prado Hondo aprenden a correr antes que a frenar.",velIni:30,danoIni:.2},
   {nombre:"Contra la Manada",desc:"Haces un 12 % más de daño mientras haya dos o más enemigos en pie.",frase:"Una yegua sola no se asusta de diez lobos. Se enfada.",manada:.12},
   {nombre:"Potro Terco",desc:"+4 de Velocidad.",frase:"Te soltaron la rienda y todavía no has parado.",atr:["vel",4]}]},
 rito:{oficia:"lino",
  intro:"En Prado Hondo, cada joven llega al sauce guiando al potro que crió, y lo suelta antes de tocar el tronco.",
  mano:"El Hermano Lino apoya la mano en la frente de <b>{nombre}</b>.<br>\"Suelta la rienda. Que Aurel vea hacia dónde corres.\"",
  otros:"Jara, Milo y Osric también recibieron su Don hoy."},
 bienvenida:{npc:"milo",lineas:[
  "—¡{nombre}! ¡Así que te ha tocado {clase}! Con el grito que hemos dado todos, tu potro se ha asustado y ha saltado la valla del corral. Tranquilidad: ya lo han cogido.",
  "—Jara ya va camino del gremio, y dice que nos va a sacar ventaja. Beltrán, el de la recepción, apunta a los nuevos. Ve con paciencia, porque lo apunta todo dos veces.",
  "—Es la casa de piedra con techo azul, al oeste del corral grande. ¡Vamos! Osric ya nos espera en la puerta, estornudando, que los caballos le dan alergia."]},
 companeroHistoria:"milo",
 gremio:{mapa:"ph_gremio",recepcion:"beltran",maestro:"aldara",
  senas:"La Casa del Gremio es la de piedra con techo azul, al oeste del corral grande.",
  alta:"—Inscripción completada. Hora, fecha y firma. Los encargos están en el tablón: elija uno, solicítelo aquí, cúmplalo y vuelva a cobrar. Le recomiendo empezar por las ratas de los pajares. Es una sugerencia oficial.",
  consejo:"Y, si me permite una nota al margen: cuando vuelva con heridas, vaya a casa. El concejo ya la ha puesto a su nombre: cama, baúl y un candado que funciona, lo he comprobado tres veces. Fuera de aquí, busque posada antes de las diez."},
 tablon:["ph_ratas","ph_zumba","ph_carne","ph_lobos","ph_uros"],
 casas:[], // casas de los jugadores: bastan las cuatro de la plaza (casas.js)
 posada:{mapa:"ph_posada",npc:"rosalba",nombre:"El Relevo",cuida:"Rosalba te arropó y echó al viento de la habitación.",despierta:[6,7]},
 comida:"tilda",
 sello:" de Clavijo",

 lugares:{
  ph_plaza:"Aldea de unos 260 habitantes en las praderas del sureste. Donde otros pueblos ponen la plaza, aquí hay un corral. El Sauce del Viento crece peinado hacia un solo lado, lleno de cintas.",
  ph_gremio:"Casa del Gremio: riendas colgadas en la pared, un libro de registro enorme y olor a cera.",
  ph_taberna:"La Espuela: mesas largas, guiso de avena y un precio para cada cosa.",
  ph_posada:"El Relevo: posada de postas, mantas de lana y ventanas que silban.",
  ph_herreria:"Herrería Clavijo: cien herraduras en la pared y una sola espada, sin terminar.",
  ph_templo:"Templo de Aurel: la Llama Quieta, un muro con los nombres de los jinetes y el gran cencerro del Refugio.",
  ph_tienda:"Casa Trébol: sillas de montar, sacos y un mostrador hecho para la altura de su dueño.",
  dehesa:"Dehesa de las Yeguas: pasto alto, encinas sueltas y las manadas del pueblo.",
  carrizo:"Cañada del Carrizo: un arroyo entre carrizales por donde pasan los rebaños… y quien no quiere ser visto.",
  tumulos:"Colinas de los Túmulos: cada jinete de Prado Hondo descansa aquí con los arreos de su caballo.",
  catacumbas:"Catacumbas de la llanura: galerías de los primeros jinetes, más viejas que el pueblo."},

 npcs:{
  aldara:{nombre:"Aldara Riendalarga",papel:"Maestra del gremio",nacido:354,
   a:{complexion:"mediano",altura:"alta",rostro:"alargado",armadura:"cuero",arma:"nada",escudo:"no",raza:"humano",genero:"femenino",piel:"media",pelo:"trenza",peloColor:"plata",ropa:"verde"},
   saludo:"—¿Montas? No importa. Aquí se aprende o se camina.",
   canon:"Maestra del gremio de Prado Hondo, humana, 58 años. Jinete de familia vieja, habla con órdenes cortas y mira primero las manos de la gente. Quiere que la feria de otoño salga bien, porque de ella vive el pueblo todo el invierno. Madrina de medio pueblo.",
   secretos:[["Sabe desde primavera que falta el ajuar de su propio abuelo. Se calla porque un escándalo hundiría la feria.", 6]]},
  beltran:{nombre:"Beltrán Cinta",papel:"Recepción del gremio",nacido:389,
   a:{complexion:"mediano",altura:"media",rostro:"alargado",armadura:"tela",arma:"nada",escudo:"no",raza:"humano",genero:"masculino",piel:"clara",pelo:"corto",peloColor:"rubio",ropa:"azul"},
   saludo:"—Buenos días. O buenas tardes. Un momento, que lo apunto. Sí: buenos días. ¿En qué puede servirle esta recepción?",
   canon:"Recepcionista del gremio, humano, 23 años. Correcto hasta el exceso, todo lo apunta con hora y firma. Quiere que lo tomen en serio. Inscribe a los nuevos, entrega los encargos del tablón y paga los cumplidos.",
   secretos:[["Escribe por encargo las cartas de amor de medio pueblo. Una pareja se casó sin saber que las dos partes le habían pagado a él.", 4]]},
  tilda:{nombre:"Tilda Avena",papel:"Taberna y cocina",nacido:363,
   a:{complexion:"mediano",altura:"baja",rostro:"redondo",armadura:"tela",arma:"nada",escudo:"no",raza:"mediano",genero:"femenino",piel:"media",pelo:"mono",peloColor:"castano",ropa:"rojo"},
   saludo:"—¡Siéntate! Guiso de la casa, tres cobres. ¿Que huele a cinco? Pues ya ves qué ganga.",
   canon:"Tabernera y cocinera de La Espuela, mediana, 49 años. Todo lo cuenta con su precio y casi siempre exagera el descuento. Quiere un puesto fijo en la feria de Aurelia.",
   secretos:[["Compró, sin preguntar de dónde venía, una copa de bronce que salió de un túmulo. La esconde detrás de los tarros de avena.", 5]],
   regala:["racion"]},
  gaspar:{nombre:"Gaspar Clavijo",papel:"Herrador y herrero",nacido:368,
   a:{complexion:"robusto",altura:"media",rostro:"cuadrado",armadura:"cuero",arma:"nada",escudo:"no",raza:"humano",genero:"masculino",piel:"morena",pelo:"rapado",peloColor:"negro",ropa:"marron"},
   saludo:"—Pasa. Si traes caballo, átalo ahí. Si traes una espada… enséñamela, anda. Solo verla.",
   canon:"Herrador de Prado Hondo, humano, 44 años. Manso y soñador; lleva veinte años herrando y suspira cada vez que alguien le pide otra herradura. Quiere que lo recuerden por una espada.",
   secretos:[["Alguien le paga por fundir bronce antiguo de noche. No preguntó de dónde sale, y no preguntar ya le pesa.", 5]],
   regala:[]},
  lino:{nombre:"Hermano Lino",corto:"Lino",papel:"Templo de Aurel y rito",nacido:376,
   a:{complexion:"delgado",altura:"alta",rostro:"alargado",armadura:"tela",arma:"nada",escudo:"no",raza:"humano",genero:"masculino",piel:"clara",pelo:"flequillo",peloColor:"castano",ropa:"blanco"},
   saludo:"—Que la Llama te guarde. Perdona si hablo bajo. Es que aquí al lado duermen muchos.",
   canon:"Hermano Lino, sacerdote de Aurel, humano, 36 años. Suave, sincero, se disculpa con las puertas al cerrarlas. Oficia el rito de los dieciséis y cuida los nombres de los jinetes enterrados. Quiere que se respete a los muertos.",
   secretos:[["Le da miedo bajar a las catacumbas. Lleva tres años firmando la visita anual sin pasar del primer escalón.", 5]],
   regala:["pocion_menor", "agua_bendita", "vendas"]},
  rosalba:{nombre:"Rosalba Merino",papel:"Posadera",nacido:345,
   a:{complexion:"mediano",altura:"baja",rostro:"redondo",armadura:"tela",arma:"nada",escudo:"no",raza:"humano",genero:"femenino",piel:"media",pelo:"mono",peloColor:"blanco",ropa:"morado"},
   saludo:"—Entra, corazón, que el viento no paga cama. Límpiate las botas y cuéntame de dónde vienes.",
   canon:"Posadera de El Relevo, humana, 67 años. Cálida, mandona con cariño, habla del viento como de un huésped pesado. Crió sola a su nieto Andrés, que dejó de montar el otoño pasado. Cama por 8 cobres la noche.",
   secretos:[["Vendió a Lucero, el caballo de su nieto, para pagar deudas. Al niño le dijo que se había escapado.", 4]],
   regala:["vendas", "racion"]},
  quico:{nombre:"Quico Trébol",papel:"Tienda y tratante",nacido:381,
   a:{complexion:"mediano",altura:"baja",rostro:"redondo",armadura:"tela",arma:"nada",escudo:"no",raza:"mediano",genero:"masculino",piel:"media",pelo:"rizado",peloColor:"pelirrojo",ropa:"ocre"},
   saludo:"—¡Adelante, adelante! Mirar es gratis, tocar es medio gratis y llevárselo tiene precio de amistad. ¿Trato?",
   canon:"Tendero y tratante, mediano, 31 años. Simpático, rápido, cierra cada frase buscando un apretón de manos. Crió a su hermano Milo. Quiere comprar la dehesa vecina antes de que la compre alguien de fuera.",
   secretos:[["Es quien saca y vende los ajuares de los túmulos. Empezó con uno, para pagar la primera letra de la dehesa. Ya van nueve.", 9]],
   regala:[]},
  jara:{nombre:"Jara Montesinos",papel:"Compañera del Rito",nacido:396,
   a:{complexion:"mediano",altura:"alta",rostro:"cuadrado",armadura:"cuero",arma:"nada",escudo:"no",raza:"humano",genero:"femenino",piel:"morena",pelo:"coleta",peloColor:"negro",ropa:"rojo"},
   saludo:"—¿Has visto la salida que hice con el potro? No hace falta que digas nada. Ya lo sé.",
   canon:"Jara Montesinos, humana, 16 años. Monta mejor que nadie y lo sabe. Recibió el Don hoy. Quiere domar a la yegua blanca que nadie ha podido marcar.",
   secretos:[]},
  milo:{nombre:"Milo Trébol",papel:"Compañero del Rito",nacido:396,
   a:{complexion:"mediano",altura:"baja",rostro:"redondo",armadura:"tela",arma:"nada",escudo:"no",raza:"mediano",genero:"masculino",piel:"media",pelo:"rizado",peloColor:"pelirrojo",ropa:"verde"},
   saludo:"—¡Mi potro me ha pisado, pero con cariño! ¿El tuyo también? ¿A cuántos palmos has saltado?",
   canon:"Milo Trébol, mediano, 16 años, hermano pequeño de Quico. Recibió el Don hoy. Lo mide todo en palmos y lo pregunta todo dos veces. Admira a su hermano más que a nadie.",
   secretos:[]},
  osric:{nombre:"Osric Varga",papel:"Compañero del Rito",nacido:396,
   a:{complexion:"delgado",altura:"media",rostro:"ovalado",armadura:"tela",arma:"nada",escudo:"no",raza:"humano",genero:"masculino",piel:"clara",pelo:"melena",peloColor:"castano",ropa:"gris"},
   saludo:"—Hola. No te acer… ¡achís! No eres tú. Es el caballo. Siempre es el caballo.",
   canon:"Osric Varga, humano, 16 años, hijo de criadores y alérgico a los caballos. Recibió el Don hoy. Seco, irónico, estornuda en los peores momentos. Quiere que su familia lo quiera aunque no monte.",
   secretos:[]}
 },

 tiendas:{
  ph_tienda:{tipo:"almacen",npc:"quico",nombre:"Casa Trébol",vende:[
   {objetos:["pocion_menor","pocion","tonico_mana_menor","tonico_mana","tonico_ene_menor","tonico_ene","antidoto","vendas","unguento","agua_bendita","racion","cana_pescar","lombrices","grillos","masa","cebo_carrizo"]},
   {piezas:["arco","baculo","amuleto","tela"],niveles:[1,3],rareza:"Común"},
   {piezas:["tela"],niveles:[5],rareza:"Común"},
   {piezas:["arco","baculo","tela"],niveles:[9],rareza:"Poco común",si:"ph_callado"},
   {piezas:["amuleto"],niveles:[9],rareza:"Poco común",si:"ph_pactado"}]},
  ph_herreria:{tipo:"herreria",npc:"gaspar",nombre:"Herrería Clavijo",vende:[
   {piezas:["espada","hacha","maza","lanza","daga","cuero","malla","redondo"],niveles:[1,3,5],rareza:"Común"},
   {piezas:["lanza","maza","cuero","redondo","cometa"],niveles:[3,5],rareza:"Poco común"},
   {piezas:["espada","lanza","malla"],niveles:[7],rareza:"Poco común",si:"ph_espada"}]},
  ph_cocina:{accion:"Comprar provisiones",npc:"tilda",nombre:"Despensa de La Espuela",vende:[{objetos:["racion"]}]}},
 mesas:{
  forja:{nombre:"Fragua de Clavijo",npc:"gaspar",oficio:"herreria",oficioN:"Herrería",atr:["fue","des"],talento:"Manos de Forja",min:60,verbo:"Forjar",accion:"Usar la forja"},
  alquimia:{nombre:"Botica del templo",npc:"lino",oficio:"alquimia",oficioN:"Alquimia",atr:["int","per"],talento:"Nariz de Alquimista",min:30,verbo:"Preparar",accion:"Preparar remedios (alquimia)"},
  cocina:{nombre:"Fogones de La Espuela",npc:"tilda",oficio:"cocina",oficioN:"Cocina",atr:["per","agu"],talento:null,min:20,verbo:"Cocinar",accion:"Usar la cocina"}},

 rutinas:{
  jara:{mapa:"ph_plaza",puesto:[23,17],radio:4,casa:[31,4]},
  milo:{mapa:"ph_plaza",puesto:[17,21],radio:5,casa:[17,27]},
  osric:{mapa:"ph_plaza",puesto:[29,14],radio:3,casa:[23,27],tarde:{desde:19,hasta:22,mapa:"ph_taberna",pos:[8,6]}}},
 // Quién puede viajar contigo: conf = confianza que pide, favor = antes hay que hacerle uno. clase = cómo pelea.
 companeros:{
  aldara:{conf:4,favor:1,poder:12,si:"—De acuerdo. Yo abro camino. Tú miras y aprendes.",no:"—Todavía no sé cómo galopas cuando hay miedo.",favor:"—Cumple un encargo mío y lo hablamos.",adios:"—Hasta aquí. La feria no se organiza sola.",clase:{c:"paladin",arma:"lanza",arm:"malla"}},
  gaspar:{conf:4,favor:1,poder:11,si:"—¿Yo? ¿A pelear? Bueno… cojo el martillo grande.",no:"—Te tengo aprecio, pero no tanto como a mis rodillas.",favor:"—Échame una mano primero y vemos.",adios:"—Me vuelvo a la fragua. Hay seis yeguas esperando zapatos.",clase:{c:"custodio",arma:"maza",arm:"cuero"}},
  jara:{conf:3,poder:10,si:"—Claro. Alguien tiene que hacerlo bonito.",no:"—Demuéstrame que sigues el paso y hablamos.",adios:"—Me voy. Intenta no aburrirte.",clase:{c:"explorador",arma:"arco",arm:"cuero"}},
  milo:{conf:3,poder:9,si:"—¿De verdad? ¿De verdad de verdad? ¡Voy, voy!",no:"—Quico dice que no me vaya con cualquiera. Tú no eres cualquiera, pero casi.",adios:"—¡Vuelvo a casa! ¡Cuéntame luego hasta el último palmo!",clase:{c:"picaro",arma:"daga",arm:"tela"}},
  osric:{conf:3,poder:10,si:"—Si vamos a pie, voy al fin del mundo.",no:"—Aún no te conozco. Y hueles a establo.",adios:"—Me vuelvo. Ha sido… ¡achís! …un placer.",clase:{c:"mago",arma:"baculo",arm:"tela"}}},
 escoltas:{
  tilda:{titulo:"Acompañar a Tilda a la dehesa",destino:{mapa:"dehesa_1",x:9,y:14,r:2,lugar:"la majada de la dehesa"},horas:4,K:1,nivelMin:1,
   pide:"—Llevo el almuerzo a los pastores de la majada. Seis raciones, dos quesos y ni un solo guardaespaldas. ¿Te apuntas? Pago en moneda, no en queso.",gracias:"—¡Entregado y caliente! Eso sube la propina."},
  lino:{titulo:"Escoltar al Hermano Lino hasta los túmulos",destino:{mapa:"tumulos_1",x:21,y:20,r:2,lugar:"las Colinas de los Túmulos"},horas:8,K:3,nivelMin:7,
   pide:"—Debo leer los nombres en las colinas antes de la feria. Antes iba solo. Ahora… preferiría no ir solo.",gracias:"—Los he leído todos. En voz alta. Gracias por quedarte."}},

 // x, y en % del pergamino. Desde el pueblo se elige: norte (dehesa) o este (cañada); las colinas se alcanzan por los dos lados.
 zonas:[
  {id:"ph_plaza",nombre:"Prado Hondo",nivel:"Seguro",x:38,y:62},
  {id:"dehesa",nombre:"Dehesa de las Yeguas",nivel:"1–4",x:30,y:34},
  {id:"carrizo",nombre:"Cañada del Carrizo",nivel:"4–8",x:72,y:56},
  {id:"tumulos",nombre:"Colinas de los Túmulos",nivel:"8–13",x:60,y:24},
  {id:"catacumbas",nombre:"Catacumbas de la llanura",nivel:"12–18",jefe:"jinete",x:82,y:10}],
 caminos:[["ph_plaza","dehesa",0],["ph_plaza","carrizo",0],["dehesa","tumulos",0],["carrizo","tumulos",0],["tumulos","catacumbas",0]],

 trama:[
  [1,"Falta poco para la feria de otoño y las yeguas de Prado Hondo no quieren pastar cerca de las colinas."],
  [20,"Han aparecido dos túmulos abiertos. En el pueblo se habla de forasteros."],
  [45,"Por las noches se oyen cascos en las colinas, y por la mañana no hay huellas."],
  [75,"Las familias han dejado de atar cintas en el sauce: dicen que el viento ya no sopla hacia el mismo lado."]],
 ritmo:{ph_aldara_feria:1,ph_osric_carrera:2,ph_jara_yegua:2,ph_milo_carro:3,ph_beltran_cartas:3,ph_quico_consejo:5,ph_rosalba_lucero:5,ph_gaspar_bronce:6,ph_tilda_copa:7,
  ph_aldara_ajuar:9,ph_lino_miedo:10,ph_gaspar_espada:11,ph_quico_cuaderno:13,ph_milo_sabe:13,ph_decidir:18,ph_quico_despues:18,ph_lino_nombres:18},
 rumores:"Lo que todo Prado Hondo sabe: la feria de otoño se acerca, las yeguas evitan las colinas, hay cuatreros en la Cañada del Carrizo y una yegua blanca que nadie consigue marcar.",
 pistas:[
  "En la dehesa, al norte, hay una yegua blanca que nadie ha podido marcar. Jara dice que será suya. La yegua no opina.",
  "En la Cañada del Carrizo acampan cuatreros. Al este del pueblo, siguiendo el arroyo.",
  "Dicen que en las colinas hay túmulos abiertos. Quien lo dice no se ha acercado a mirar.",
  "Mi abuelo contaba que bajo la llanura hay galerías enteras de jinetes. Y que uno enterraron sin riendas, a propósito.",
  "Las yeguas saben cosas. Si no quieren pasar por un sitio, tú tampoco."]
};
if(typeof module!=="undefined")module.exports=globalThis.ALDEAS.prado_hondo;
