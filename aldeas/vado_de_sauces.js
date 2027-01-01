// Ficha de la aldea Vado de Sauces (T40). Todo lo que hace de Vado una aldea concreta vive aquí, en datos.
// Una aldea nueva = otra ficha igual en aldeas/<id>.js, cargada en index.html antes de datos.js (guía: docs/ficha-aldea.md).
//
// Qué va aquí y qué va en los mapas:
//  - DÓNDE está cada cosa (casas, puertas, NPC, sauce, objetos, salidas, monstruos, punto de inicio) vive en los
//    mapas (mapas.js, zonas.js) y se cambia con el Editor de mapas. Sus archivos mapas/mapa_<id>.js reemplazan
//    un mapa entero sin cambiar su id, así que esta ficha sigue valiendo: solo nombra los mapas por su id.
//  - QUÉ ES cada cosa (quién es cada NPC, qué vende cada tienda, qué zonas hay alrededor, la trama del pueblo)
//    vive en esta ficha.
// Reglas: nunca cambiar ni borrar un id ya publicado (rompería partidas guardadas). Los textos sí se pueden pulir.
(globalThis.ALDEAS=globalThis.ALDEAS||{}).vado_de_sauces={
 id:"vado_de_sauces",
 nombre:"Vado de Sauces",
 tipo:"aldea_inicial", // aldea_inicial · pueblo · ciudad · tribu (canon 14-12)
 lista:1, // terminada: entra en el sorteo de la aldea donde empieza una partida
 region:"Valle del Serena", // zona verde: valles
 habitantes:300,

 // Mapa donde empieza la partida y al que se vuelve por defecto. El punto exacto es el «inicio» de ese mapa (se cambia en el editor).
 centro:"pueblo",
 // Mapas que forman la aldea y sus alrededores (ids de MAPAS; el editor los muestra con estos mismos ids).
 mapas:{
  aldea:["pueblo"],
  edificios:["gremio","taberna","posada","herreria","templo","horno","almacen"],
  alrededores:["llanos_1","llanos_2","llanos_3","torre","ribera_1","ribera_2","ribera_3","bosque_1","bosque_2","bosque_3","faldas_1","faldas_2","mina_1","mina_2","cripta_1","cripta_2","cripta_3"]},

 // El sauce del rito. Su sitio es el objeto «sauce» del mapa del centro. Las 13 clases son las mismas en todas las aldeas;
 // «talentos» son los exclusivos de este sauce: se suman a la lista común (TALENTOS) en el sorteo del rito de esta aldea. Sus efectos se leen en combate.js (talentoSauce).
 sauce:{mapa:"pueblo",edad:"casi 300 años en 412 ER",
  talentos:[ // exclusivos: solo pueden salir en el rito de esta aldea
   {nombre:"Agua Mansa",desc:"La primera vez en cada combate que tu Vida baja de la mitad, recuperas un 10 %.",frase:"El río del Vado se lleva lo que duele.",alivio:.1},
   {nombre:"Buena Corriente",desc:"En combate recuperas el doble de Maná y Energía al final de cada turno.",frase:"Quien cruza el Serena aprende a no pelearse con el agua.",corriente:2},
   {nombre:"Sedal de Sauce",desc:"+3 de Perspicacia. Al pescar, los peces empiezan la lucha con un 25 % menos de fuerza.",frase:"Las ramas del sauce llevan trescientos años tocando el río. Algo saben.",atr:["per",3],pesca:.25}]},

 // El rito de los 16: quién lo oficia y lo que se lee mientras ocurre. {nombre} = el jugador.
 rito:{oficia:"ysolde",
  intro:"Al cumplir dieciséis años, cada joven del Valle se arrodilla bajo el sauce de la plaza.",
  mano:"Madre Ysolde apoya la mano en la frente de <b>{nombre}</b>.<br>\"Que Aurel diga lo que llevas dentro.\"",
  otros:"Pip, Teo, Mirelle y Varo también recibieron su Don hoy."},
 // Tras el rito, este compañero se acerca y te lleva al gremio. {nombre} y {clase} = los del jugador.
 bienvenida:{npc:"pip",lineas:[
  "—¡{nombre}! ¡¿Viste esa luz?! ¡Te ha tocado {clase}, nada menos! A mí me temblaban las rodillas cuando Madre Ysolde me tocó la frente.",
  "—Oye, ahora que tenemos el Don, podemos inscribirnos en el Gremio de Aventureros. Lía, la de la recepción, apunta a los nuevos y les da los primeros trabajos.",
  "—Es la casa de piedra con techo azul y la espada en el letrero, ahí al noroeste de la plaza. ¡Vamos antes de que Teo se lleve las misiones buenas!"]},
 companeroHistoria:"pip", // quien viene a proponerte viajar en grupo al llegar al nivel 5
 // Gremio: su edificio, quién apunta y paga los encargos, y quién manda. tablon = encargos del primer día (ids de MISIONES).
 gremio:{mapa:"gremio",recepcion:"lia",maestro:"hagen",
  senas:"La Casa del Gremio es la de piedra con techo azul, al noroeste de la plaza.",
  alta:"—¡Listo! Tu nombre ya está en el libro. Los trabajos están en el tablón: eliges uno, me lo pides, lo cumples y vuelves aquí a cobrar. Empieza por algo fácil, ¿eh? Las ratas del granero de los Trigal no muerden tan fuerte.",
  consejo:"Y un consejo de amiga: cuando acabes molido de pelear, duerme. El concejo ha puesto tu casa a tu nombre, con su cama y su baúl. Y si andas lejos, busca una posada antes de las diez."},
 tablon:["ratas","chupa","carne","lobos","trasgos","grukk"],
 // Casas de los jugadores: usa las de la plaza que no tienen puerta y, hasta llegar a cuatro, levanta estas (x, y, ancho, alto, estilo). Ver casas.js.
 casas:[[2,14,5,4,{techo:"paja",pared:"madera",puerta:2,chimenea:3}],[14,25,5,4,{techo:"rojo",pared:"madera",puerta:2}]],
 // Posada donde se duerme y donde despiertas si caes en combate (despierta = casilla), y quién sirve comida caliente.
 posada:{mapa:"posada",npc:"remedios",nombre:"la Posada de la Vela",cuida:"Doña Remedios te cuidó toda la noche.",despierta:[5,6]},
 comida:"tobias",
 sello:" de Yunquehondo", // lo que añade el herrero de aquí al nombre de sus piezas Poco común

 // Lo que se cuenta de cada lugar (por id de mapa).
 lugares:{
  pueblo:"Pueblo de unos 300 habitantes junto a un vado del río Serena. En la plaza, un sauce de casi 300 años. Vivió de la plata de la Mina Honda hasta el Derrumbe de 392 ER.",
  gremio:"Casa de piedra con techo azul. Mostrador de Lía, tablón de misiones, olor a cuero y tinta.",
  taberna:"El Sauce Torcido: chimenea, mesas de roble, risas y rumores.",
  posada:"Posada de la Vela: suelo que cruje, camas limpias, una vela siempre encendida en la ventana.",
  herreria:"Herrería Yunquehondo: calor de fragua, martillo y yunque.",
  templo:"Templo de Aurel: piedra blanca, la Llama Quieta en el altar y la Campana del Refugio.",
  horno:"Horno y Despensa Trigal: pan caliente, sacos de harina y chismes.",
  almacen:"Almacén Merlán: estantes ordenados, balanza de latón, todo con su precio.",
  llanos:"Llanos de Trigoalto: trigales, colinas bajas, granjas y la Torre del Vigía en ruinas."},

 // Gente de la aldea. a = aspecto en el mapa; nacido = año (ER); canon = ficha de la biblia; secretos = [texto, confianza que pide];
 // corto = cómo se le llama si no es la primera palabra de su nombre; regala = objetos que puede dar (lo demás se compra en su tienda). Dónde está cada uno lo dice el mapa.
 npcs:{
  hagen:{nombre:"Hagen Duro",papel:"Maestro del gremio",nacido:361,
   a:{raza:"humano",piel:"clara",complexion:"robusto",altura:"alta",rostro:"cuadrado",pelo:"rapado",peloColor:"negro",ropa:"verde",armadura:"cuero",arma:"nada",escudo:"no",capa:"verde",genero:"masculino",cara:"cuadrada",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"hagen"},
   saludo:"—Novato. Los Llanos no son un paseo. Vuelve cuando sepas lo que haces.",
   canon:"Maestro del gremio, humano, 51 años. Habla seco, frases cortas, como un sargento; elogia poco y en serio. Guerrero retirado con la rodilla destrozada. Su hermana Ilse era capataz de la Mina Honda y murió en el Derrumbe de 392 ER. Quiere que la mina siga cerrada y que ningún novato muera por exceso de confianza. Protege a Lía como a una sobrina; amigo de infancia de Tobías; viejo compañero de Brokk.",
   secretos:[["Él guió la expedición del gremio que rompió una cámara sellada en la Mina Honda en 392 ER y causó el Derrumbe. Culpa a la mina para no culparse a sí mismo.",8]]},
  lia:{nombre:"Lía Merino",papel:"Recepcionista del gremio",nacido:391,
   a:{raza:"humano",piel:"media",complexion:"delgado",altura:"media",rostro:"ovalado",pelo:"coleta",peloColor:"castano",ropa:"azul",armadura:"tela",arma:"nada",escudo:"no",genero:"masculino",cara:"ovalada",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"lia"},
   saludo:"—¡Bienvenido al gremio! ¿Ya viste el tablón? Hay ratas en el granero de los Trigal, y dicen que Grukk anda otra vez por la Torre.",
   canon:"Recepcionista del gremio, humana, 21 años. Habla rápido y alegre, siempre sabe el último rumor. Su rito le dio un Don menor (memoria perfecta) y ninguna clase de combate; le dolió más de lo que admite. Quiere ser aventurera de todos modos y entrena a escondidas con Urga. Es hija de Tobías. Su trabajo: inscribe a los nuevos, entrega los encargos del tablón y paga los cumplidos. Encargos: si el jugador pide uno que en catalogo.misiones_tablon está 'disponible', dáselo con la acción mision aceptar y ese id (solo uno a la vez; si ya lleva otro, díselo). Solo da encargos (del tablón o nuevos) a miembros del gremio: si miembro_gremio es false, ofrécele inscribirse primero y no uses mision aceptar ni crear. Si dice que viene a entregar uno con estado 'lista_para_entregar', págalo con mision completar y ese id. Si el estado es 'activa', aún no está cumplido: anímalo. Nunca digas cifras: el motor paga.",
   secretos:[["Leyó el informe sellado de 392 ER en el archivo del gremio y sabe que Hagen guió la expedición que causó el Derrumbe. No se lo ha dicho a nadie.",7]],
   regala:[]},
  tobias:{nombre:"Tobías Merino",papel:"Tabernero",nacido:366,
   a:{raza:"humano",piel:"clara",complexion:"robusto",altura:"media",rostro:"redondo",pelo:"corto",peloColor:"castano",ropa:"blanco",armadura:"tela",arma:"nada",escudo:"no",genero:"masculino",cara:"redonda",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"tobias"},
   saludo:"—¡Pasa, pasa! ¿Sabes la del rapiñero que quiso cobrar peaje en el puente? Ja, ja… bueno, ¿qué te sirvo?",
   canon:"Tabernero de El Sauce Torcido, humano, 46 años, padre de Lía. Campechano, exagera cada historia y se ríe antes del final. Amigo de infancia de Hagen. Su esposa Clara se fue a Aurelia en 408 ER y no volvió. Quiere salvar la taberna y que Lía deje la idea de ser aventurera. Vende guiso caliente (3 cobres).",
   secretos:[["Debe 300 de oro a la Casa Merlán. Corvin lo presiona para que apoye la reapertura de la mina.",6]],
   regala:["racion"]},
  remedios:{nombre:"Doña Remedios Alba",corto:"Remedios",papel:"Posadera",nacido:338,
   a:{raza:"humano",piel:"clara",complexion:"mediano",altura:"baja",rostro:"redondo",pelo:"largo",peloColor:"blanco",ropa:"morado",armadura:"tela",arma:"nada",escudo:"no",genero:"masculino",cara:"redonda",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"remedios"},
   saludo:"—Ay, criatura, ya tienes tu Don. Aquí siempre habrá una cama para ti. Al que lo pilla la medianoche en el camino…",
   canon:"Posadera de la Posada de la Vela, humana, 74 años. Dulce, con refranes; a todos les dice 'criatura'. Fue clériga aventurera de Aurel en su juventud. Escribe la Crónica del Vado año por año. Fenna le cuenta todos los rumores. Quiere encontrar a alguien digno de heredar lo que guarda. Cama por 8 cobres la noche.",
   secretos:[["Conserva un trozo de mapa de sus viajes con una costa al otro lado del mar del oeste, y conoce la vieja canción del 'norte que come'.",8]],
   regala:["vendas","racion"]},
  brokk:{nombre:"Brokk Yunquehondo",papel:"Herrero",nacido:352,
   a:{raza:"enano",piel:"clara",complexion:"robusto",altura:"media",rostro:"cuadrado",pelo:"corto",peloColor:"plata",ropa:"marron",armadura:"cuero",arma:"nada",escudo:"no",genero:"masculino",cara:"cuadrada",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"brokk"},
   saludo:"—Hmpf. El acero no miente, muchacho. Tú tampoco deberías.",
   canon:"Herrero enano, 60 años. Gruñón, todo lo explica con la forja ('el acero no miente'); generoso con quien trabaja duro. Llegó en 372 ER para trabajar la mina, fue compañero de aventuras de Hagen y sobrevivió al Derrumbe en otra galería. Quiere forjar su obra maestra antes de morir.",
   secretos:[["Guardó un trozo de piedra sed y forja con él de noche. Lo está consumiendo: cada noche de forja lo deja más débil.",7]],
   regala:[]},
  fenna:{nombre:"Fenna Trigal",papel:"Panadera",nacido:370,
   a:{raza:"mediano",piel:"media",complexion:"mediano",altura:"baja",rostro:"redondo",pelo:"rizado",peloColor:"castano",ropa:"ocre",armadura:"tela",arma:"nada",escudo:"no",genero:"masculino",cara:"redonda",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"fenna"},
   saludo:"—¡Toma, toma, pan recién hecho! ¿Viste a mi Pip en el rito? Ay, qué nervios…",
   canon:"Panadera mediana, 42 años, del Horno y Despensa Trigal. Cariñosa y chismosa; siempre ofrece algo de comer. Su esposo Nilo cultiva trigo en los Llanos; su hijo Pip recibió el Don hoy con el jugador. Quiere que a Pip le vaya bien y no se vaya lejos.",
   secretos:[["Nilo ya vio animales huecos (ojos grises, sin miedo) en sus campos. Lo esconden por miedo a que nadie compre su trigo.",5]],
   regala:["racion"]},
  corvin:{nombre:"Corvin Merlán",papel:"Comerciante",nacido:380,
   a:{raza:"humano",piel:"clara",complexion:"delgado",altura:"alta",rostro:"alargado",pelo:"corto",peloColor:"negro",ropa:"morado",armadura:"tela",arma:"nada",escudo:"no",capa:"negro",genero:"masculino",cara:"alargada",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"corvin"},
   saludo:"—Un placer. En el Almacén Merlán todo tiene precio justo… y todo se puede negociar.",
   canon:"Comerciante humano, 32 años, agente de la Casa Merlán en el Almacén Merlán. Cortés, de ciudad, todo lo convierte en números; encantador. Tercer hijo de una casa mercante de Aurelia al borde de la ruina; lo mandaron al Vado a demostrar que vale. Quiere reabrir la Mina Honda. No es cruel; se le puede hacer cambiar de rumbo. Media hermana: Mirelle.",
   secretos:[["Ya tiene mineros cavando de noche en la mina, entre ellos Jonás Brenn. Tiene la deuda de Tobías.",7]],
   regala:[]},
  ysolde:{nombre:"Madre Ysolde",corto:"Ysolde",papel:"Sacerdotisa de Aurel",nacido:359,
   a:{raza:"humano",piel:"morena",complexion:"mediano",altura:"media",rostro:"ovalado",pelo:"largo",peloColor:"negro",ropa:"blanco",armadura:"tela",arma:"nada",escudo:"no",genero:"masculino",cara:"ovalada",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"ysolde"},
   saludo:"—Que la Llama Quieta te guarde. Recuerda: cuando suene la campana, busca techo.",
   canon:"Madre Ysolde, sacerdotisa de Aurel, humana, 53 años. Serena y firme; escucha más de lo que habla. Lleva 20 años en el templo y curó a los heridos del Derrumbe. Crió a Varo. Quiere proteger al pueblo y entender de dónde viene la fiebre gris. Desconfía de Sareth la alquimista.",
   secretos:[["Lleva 3 años tratando a mineros y animales con una fiebre gris que deja ceniza en la piel, y ya escribió al rey. Duda de que sus rezos sirvan.",6]],
   regala:["pocion_menor","agua_bendita","vendas"]},
  urga:{nombre:"Urga Piedrapartida",papel:"Leñadora y cazadora",nacido:388,
   a:{raza:"orco",piel:"verde",complexion:"robusto",altura:"alta",rostro:"cuadrado",pelo:"coleta",peloColor:"negro",ropa:"marron",armadura:"cuero",arma:"arco",escudo:"no",genero:"masculino",cara:"cuadrada",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"urga"},
   saludo:"—Lobos al norte. Tres. No vayas solo… o ve. Tú sabrás.",
   canon:"Leñadora y cazadora orca, 24 años. Directa, pocas palabras, humor seco. Llegó del norte en 404 ER huyendo de su clan en las Estepas Grises. Entrena a Lía a escondidas. Quiere ganarse un lugar en el pueblo y en el gremio.",
   secretos:[["Es hija del jefe de su clan y huyó de un matrimonio arreglado. Su clan podría venir a buscarla.",7]],
   regala:["vendas"]},
  nilo:{nombre:"Nilo Trigal",papel:"Granjero, esposo de Fenna",nacido:368,
   a:{raza:"mediano",piel:"morena",complexion:"mediano",altura:"baja",rostro:"redondo",pelo:"corto",peloColor:"castano",ropa:"ocre",armadura:"tela",arma:"nada",escudo:"no",genero:"masculino",cara:"redonda",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"nilo"},
   saludo:"—Las ratas se comen medio granero… y no es lo único raro que ronda los campos. Pero eso no se lo digas a nadie.",
   canon:"Granjero mediano, 44 años, esposo de Fenna y padre de Pip. Trabajador, nervioso. Las ratas se comen su granero en los Llanos.",
   secretos:[["Ha visto animales de ojos grises, sin miedo, en sus campos. Lo esconde para no espantar a los compradores de trigo.",4]]},
  pip:{nombre:"Pip Trigal",papel:"Compañero del Rito",nacido:396,
   a:{raza:"mediano",piel:"media",complexion:"delgado",altura:"baja",rostro:"redondo",pelo:"rizado",peloColor:"rubio",ropa:"verde",armadura:"tela",arma:"nada",escudo:"no",genero:"masculino",cara:"redonda",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"pip"},
   saludo:"—¡Lo logramos! Bueno… yo todavía no sé muy bien qué me tocó. ¿Y a ti?",
   canon:"Pip Trigal, mediano, 16 años, hijo de Fenna y Nilo. Recibió su Don hoy junto al jugador. Entusiasta, un poco miedoso; quiere quedarse en el valle y no decepcionar a su madre.",
   secretos:[]},
  teo:{nombre:"Teo Duro",papel:"Compañero del Rito",nacido:396,
   a:{raza:"humano",piel:"media",complexion:"mediano",altura:"media",rostro:"cuadrado",pelo:"corto",peloColor:"castano",ropa:"gris",armadura:"tela",arma:"nada",escudo:"no",genero:"masculino",cara:"cuadrada",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"teo"},
   saludo:"—Mi tío Hagen nunca habla del Derrumbe. Algún día alguien me dirá la verdad.",
   canon:"Teo Duro, humano, 16 años, sobrino de Hagen; su padre Bruno perdió una pierna en el Derrumbe. Recibió el Don hoy con el jugador. Serio, terco; quiere saber qué pasó de verdad en el Derrumbe.",
   secretos:[]},
  mirelle:{nombre:"Mirelle Merlán",papel:"Compañera del Rito",nacido:396,
   a:{arte:"mirelle",raza:"semielfo",piel:"clara",complexion:"delgado",altura:"media",rostro:"ovalado",pelo:"largo",peloColor:"plata",ropa:"rojo",armadura:"tela",arma:"nada",escudo:"no",genero:"masculino",cara:"ovalada",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2},
   saludo:"—Este pueblo es diminuto. En cuanto pueda, me voy a la capital.",
   canon:"Mirelle Merlán, semielfa, 16 años, media hermana de Corvin; llegó con él de Aurelia. Recibió el Don hoy. Orgullosa, aburrida del pueblo; quiere hacerse un nombre en la capital.",
   secretos:[]},
  varo:{nombre:"Varo Ceniza",papel:"Compañero del Rito",nacido:396,
   a:{raza:"tiflin",piel:"roja",complexion:"delgado",altura:"media",rostro:"alargado",pelo:"corto",peloColor:"negro",ropa:"negro",armadura:"tela",arma:"nada",escudo:"no",genero:"masculino",cara:"alargada",ojos:{forma:"almendra",color:"marron"},cejas:"rectas",nariz:"recta",boca:"media",orejas:"normales",marcas:[],accesorios:[],canas:null,ajustes:{anchoCara:0,altoOjos:0},v:2,arte:"varo"},
   saludo:"—¿Tú también me miras raro? …No. Tú no. Gracias.",
   canon:"Varo Ceniza, tiflin, 16 años, huérfano criado en el templo por Madre Ysolde. Recibió el Don hoy. Callado y a la defensiva; quiere que el pueblo deje de temerle.",
   secretos:[]}
 },

 // Tiendas: quién atiende, nombre y qué vende. objetos = consumibles por id; piezas = tipos de equipo × niveles con esa rareza;
 // si = solo cuando esa historia del pueblo ya pasó. capital = dinero de la caja (si falta, el de una aldea: 10 oro).
 // tipo («herreria», «almacen») = recibe además lo que otros sistemas suman a ese tipo; accion = texto del botón (si falta, «Comerciar»).
 // Otros sistemas suman cosas encima (lingote y frasco de la forja, laúd del bardo, equipo de nivel 8-20 de las zonas).
 tiendas:{
  almacen:{tipo:"almacen",npc:"corvin",nombre:"Almacén Merlán",vende:[
   {objetos:["pocion_menor","pocion","tonico_mana_menor","tonico_mana","tonico_ene_menor","tonico_ene","antidoto","vendas","unguento","agua_bendita","racion","cana_pescar","lombrices","grillos","masa","larvas","cebo_serena","cana_fresno","cana_hierro"]},
   {piezas:["arco","baculo","amuleto","tela"],niveles:[1,3],rareza:"Común"},
   {piezas:["tela"],niveles:[5],rareza:"Común"}]},
  herreria:{tipo:"herreria",npc:"brokk",nombre:"Herrería Yunquehondo",vende:[
   {piezas:["espada","hacha","maza","lanza","daga","cuero","malla","redondo"],niveles:[1,3,5],rareza:"Común"},
   {piezas:["espada","hacha","maza","malla","cometa"],niveles:[3,5],rareza:"Poco común"},
   {piezas:["espada","hacha","maza","malla","cometa"],niveles:[7],rareza:"Poco común",si:"herreria_7"}]},
  horno:{accion:"Comprar provisiones",npc:"fenna",nombre:"Horno y Despensa Trigal",vende:[
   {objetos:["racion"]},
   {objetos:["empanada"],si:"empanadas"}]}},

 // Mesas de trabajo (forja, alquimia, cocina): de quién son y qué oficio suben.
 mesas:{
  forja:{nombre:"Forja de Yunquehondo",npc:"brokk",oficio:"herreria",oficioN:"Herrería",atr:["fue","des"],talento:"Manos de Forja",min:60,verbo:"Forjar",accion:"Usar la forja"},
  alquimia:{nombre:"Mesa de remedios del templo",npc:"ysolde",oficio:"alquimia",oficioN:"Alquimia",atr:["int","per"],talento:"Nariz de Alquimista",min:30,verbo:"Preparar",accion:"Preparar remedios (alquimia)"},
  cocina:{nombre:"Cocina del Sauce Torcido",npc:"tobias",oficio:"cocina",oficioN:"Cocina",atr:["per","agu"],talento:null,min:20,verbo:"Cocinar",accion:"Usar la cocina"}},

 // Zonas alrededor de la aldea, como salen en el mapa del valle (x, y en % del pergamino) y caminos entre ellas [a, b, horas].
 // El id de cada zona es el «zona» de sus mapas.
 zonas:[
  {id:"pueblo",nombre:"Vado de Sauces",nivel:"Seguro",x:50,y:58},
  {id:"llanos",nombre:"Llanos de Trigoalto",nivel:"1–3",x:50,y:30},
  {id:"ribera",nombre:"Ribera del Serena",nivel:"4–9",x:82,y:62},
  {id:"bosque",nombre:"Bosque Hondaverde",nivel:"8–13",x:18,y:66},
  {id:"faldas",nombre:"Faldas de los Dientes Grises",nivel:"12–16",x:40,y:8},
  {id:"mina",nombre:"Mina Honda",nivel:"16–20",x:62,y:12}],
 caminos:[["pueblo","llanos",0],["pueblo","ribera",1],["pueblo","bosque",2],["llanos","faldas",3],["faldas","mina",0]],

 // Trama de fondo del pueblo por días de juego [desde el día, lo que se nota] (Piedra sed, trama secundaria aprobada 14-12).
 trama:[
  [1,"Las bestias de los Llanos están más agresivas que otros años. Corvin Merlán pide apoyo para reabrir la Mina Honda y el pueblo está dividido."],
  [20,"Un minero, Jonás Brenn, no ha vuelto. En los Llanos hay quien jura haber visto animales de ojos grises que no huyen ni se cansan."],
  [45,"El Corazón Oscuro del bosque Hondaverde se marchita. La alquimista Sareth bajó al pueblo, inquieta."],
  [75,"Algo salió de la Mina Honda. Animales, cosechas y gente cercana a la mina enferman de fiebre gris."]],
 // Nivel del grupo al que cada historia de un vecino se abre aunque falten días, bajas o parte de la confianza (historiaLista, combate.js).
 // Repartidas por los niveles de la comarca (1-20), para vivirlas todas sin tener que irse. Las que no están aquí (códices de regalo) solo dependen de la confianza.
 ritmo:{nilo_ojos:1,fenna_empanadas:2,pip_miedo:2,hagen_prueba:3,varo_pueblo:3,mirelle_capital:4,tobias_deuda:4,brokk_pieza:5,teo_derrumbe:5,ysolde_fiebre:6,corvin_canaveral:6,
  urga_clan:7,lia_archivo:7,remedios_anillo:8,corvin_oferta:8,hagen_verdad:9,pip_remanso:9,mirelle_juncia:10,teo_verdad:10,urga_huargo:10,brokk_noche:11,ysolde_semilla:12,
  brokk_corazon:13,teo_lampara:15,hagen_catorce:17,corvin_jonas:17,veta_decidir:18,veta_corvin:18},

 // Lo que todo el pueblo sabe: cualquier NPC puede hablar de esto.
 rumores:"Rumores que todo el Vado conoce: Grukk el Tuerto, un jefe rapiñero grande y tuerto, se hizo fuerte en la Torre del Vigía en ruinas, al noreste de los Llanos de Trigoalto, con una banda de rapiñeros que asalta a viajeros junto a la charca del este; el gremio paga por acabar con él y es peligroso para novatos (mejor ir con nivel 4 o 5 y pociones). Las ratas se comen el granero de los Trigal. Lobos de pradera bajan de las colinas del noroeste. De noche salen zumbasangres que pican al ganado. A las 22:00 suena la Campana del Refugio; a medianoche llega el Tirón y todos buscan techo. Corvin Merlán quiere reabrir la Mina Honda y el pueblo está dividido."
};
if(typeof module!=="undefined")module.exports=globalThis.ALDEAS.vado_de_sauces;
