// Ficha del pueblo Redeluna, a orillas del Lago Alto del Serena, en el camino del Vado a Aurelia. Textos PROPUESTOS hasta que Alvaro los apruebe.
// No es aldea inicial: no lleva rito, bienvenida ni casas. Guía de los campos: docs/ficha-aldea.md. Mapas y criaturas: aurelia-mapas.js; encargos e historias: redeluna-historias.js.
(globalThis.ALDEAS=globalThis.ALDEAS||{}).redeluna={
 id:"redeluna",
 nombre:"Redeluna",
 tipo:"pueblo",
 region:"Lago Alto del Serena",
 habitantes:420,
 centro:"rl_plaza",
 mapas:{
  aldea:["rl_plaza"],
  edificios:["rl_gremio","rl_posada","rl_templo","rl_tienda","rl_herreria"],
  alrededores:["camino_1","camino_2","alto_1","alto_2","alto_3"]},
 sauce:{mapa:"rl_plaza",edad:"62 años en 412 ER"},
 companeroHistoria:"ginebra",
 gremio:{mapa:"rl_gremio",recepcion:"tadeo",maestro:"catalina",
  senas:"La Lonja, que también es la casa del gremio, está al norte de la plaza, junto al camino del lago.",
  alta:"—Listo. Ya estás en el libro. Los encargos… *bosteza* …en el tablón. Eliges uno, me lo pides, lo haces y me despiertas para cobrar.",
  consejo:"Y si vas a dormir, pregunta por Amparo. Tiene una lámpara encendida toda la noche. No es para ti, pero alumbra igual."},
 tablon:["rl_salteadores","rl_grajos","rl_plumas","rl_garzas","rl_nacar"],
 posada:{mapa:"rl_posada",npc:"amparo",nombre:"La Lámpara Seca",cuida:"Amparo te dejó sopa y una lámpara encendida.",despierta:[5,6]},
 comida:"amparo",
 sello:" de Ginebra",

 lugares:{
  rl_plaza:"Pueblo de unos 420 habitantes en la orilla del Lago Alto. Las redes se cuelgan de noche, a la luz de la luna, para que el agua no aprenda sus nudos. Todas las casas tienen menos de setenta años.",
  rl_gremio:"La Lonja: por la mañana se subasta pescado y por la tarde se apuntan aventureros. El olor no distingue.",
  rl_posada:"La Lámpara Seca: posada de techo bajo con una luz en la ventana que da al lago.",
  rl_templo:"Templo de Aurel: la Llama Quieta, treinta y una velas pequeñas y un campanario sin campana.",
  rl_tienda:"Cebos Nasa: sedal, conservas y cubos de lombrices con su nombre puesto.",
  rl_herreria:"Anzuelería de Ginebra: anclas, arpones y una pared entera de anzuelos ordenados por mala intención.",
  camino:"Camino Real: las losas del rey, de cuando el rey pagaba losas. Va del Serena a Aurelia y no siempre llega.",
  lago_alto:"Lago Alto del Serena: agua mansa y hondísima. De noche, abajo, se ven ventanas encendidas."},

 npcs:{
  catalina:{nombre:"Catalina Bruma",papel:"Alcaldesa y maestra del gremio",nacido:361,
   a:{complexion:"robusto",altura:"media",rostro:"cuadrado",armadura:"cuero",arma:"nada",escudo:"no",raza:"humano",genero:"femenino",piel:"morena",pelo:"corto",peloColor:"plata",ropa:"azul"},
   saludo:"—Has venido por tierra. Bien. Por agua se llega antes, pero no siempre arriba.",
   canon:"Alcaldesa de Redeluna y maestra de su gremio, humana, 51 años. Patrona de barca. Frases cortas, todo lo compara con remar. Cuando no dice la verdad, mira al agua. Nieta de Lope Bruma, el último alcalde del pueblo hundido. Quiere que Aurelia pague un muelle nuevo.",
   secretos:[["Su abuelo firmó el aviso de la inundación y no se lo contó a nadie. Ella encontró la copia hace diez años y la quemó.",7]]},
  tadeo:{nombre:"Tadeo Boyas",papel:"Recepción del gremio y subasta",nacido:384,
   a:{complexion:"mediano",altura:"baja",rostro:"redondo",armadura:"tela",arma:"nada",escudo:"no",raza:"mediano",genero:"masculino",piel:"clara",pelo:"flequillo",peloColor:"castano",ropa:"verde"},
   saludo:"—Buenos… ¿días? ¿Ya? Un momento. Vale. Buenos días. ¿Qué hora dices que es?",
   canon:"Recepcionista y subastador, mediano, 28 años. Trabaja de madrugada con el pescado y de día con el gremio, así que siempre está a punto de dormirse. Bosteza a media frase y despierta con la frase equivocada. No soporta el pescado.",
   secretos:[["Hace dos años se durmió y vendió la barca de Zacarías por tres cobres. La recompró con su sueldo. Zacarías aún no lo sabe.",4]]},
  amparo:{nombre:"Amparo Candil",papel:"Posadera",nacido:344,
   a:{complexion:"delgado",altura:"alta",rostro:"alargado",armadura:"tela",arma:"nada",escudo:"no",raza:"humano",genero:"femenino",piel:"clara",pelo:"mono",peloColor:"blanco",ropa:"gris"},
   saludo:"—Llegas tarde. Todos llegáis tarde. Anda, pasa, que se enfría.",
   canon:"Posadera de La Lámpara Seca, humana, 68 años. Regaña a todo el mundo por llegar tarde, porque tiene miedo de que no lleguen. Tenía seis años la noche en que se hundió el pueblo viejo. Mantiene una lámpara encendida hacia el lago.",
   secretos:[["La noche de la inundación soltó la mano de su hermano pequeño. Se llamaba Blas. La lámpara es para él.",5]],
   regala:["racion","vendas"]},
  zacarias:{nombre:"Zacarías Remo",papel:"Barquero",nacido:333,
   a:{complexion:"delgado",altura:"media",rostro:"alargado",armadura:"tela",arma:"nada",escudo:"no",raza:"humano",genero:"masculino",piel:"morena",pelo:"largo",peloColor:"blanco",barba:"larga",ropa:"marron"},
   saludo:"—Habla por este lado, que el otro oído se me quedó en el agua. ¿Cruzas o miras?",
   canon:"Barquero, humano, 79 años, sordo del oído izquierdo. Llama «ella» al lago y le pide permiso antes de echar la barca. No canta, no baila y no explica por qué. Cruza gratis a quien va a un entierro.",
   secretos:[["Tenía diecisiete años y era correo de Aurelia. Traía la carta que adelantaba la inundación. Se paró una noche en un baile.",8]]},
  oliva:{nombre:"Hermana Oliva",corto:"Oliva",papel:"Templo de Aurel",nacido:365,
   a:{complexion:"mediano",altura:"baja",rostro:"redondo",armadura:"tela",arma:"nada",escudo:"no",raza:"gnomo",genero:"femenino",piel:"clara",pelo:"rizado",peloColor:"pelirrojo",ropa:"blanco"},
   saludo:"—¡Pasa! ¿Entierro, bautizo o lluvia? Hoy tengo sitio para las tres cosas.",
   canon:"Sacerdotisa de Aurel, gnoma, 47 años. Alegre hasta en los funerales, y sobre todo en los funerales: dice que los muertos ya han tenido un mal día. Colecciona cencerros porque en Redeluna está prohibido tocar campanas.",
   secretos:[["Una noche tocó un cencerro muy bajito en la orilla. Desde abajo le contestaron.",5]],
   regala:["agua_bendita","pocion_menor"]},
  bartolo:{nombre:"Bartolo Nasa",papel:"Cebos y conservas",nacido:374,
   a:{complexion:"robusto",altura:"alta",rostro:"cuadrado",armadura:"tela",arma:"nada",escudo:"no",raza:"orco",genero:"masculino",piel:"verde",pelo:"rapado",peloColor:"negro",ropa:"ocre"},
   saludo:"—Hola. Baja la voz, por favor. Las lombrices acaban de dormirse.",
   canon:"Tendero, orco, 38 años, enorme y delicado. Pone nombre a cada lombriz y se despide de ella cuando la vende. Habla en voz baja. Quiere vender algo que no acabe en un anzuelo.",
   secretos:[["No sabe nadar. En Redeluna es peor que no saber leer. Se moja el pelo por las mañanas para disimular.",4]],
   regala:["racion"]},
  ginebra:{nombre:"Ginebra Malla",papel:"Herrera de anzuelos y anclas",nacido:380,
   a:{complexion:"mediano",altura:"alta",rostro:"ovalado",armadura:"cuero",arma:"nada",escudo:"no",raza:"semielfo",genero:"femenino",piel:"media",pelo:"trenza",peloColor:"negro",ropa:"rojo"},
   saludo:"—No te apoyes ahí. Ni ahí. Todo lo de esta casa pincha. Yo también, si hace falta.",
   canon:"Herrera, semielfa, 32 años. Clasifica a la gente por el anzuelo que haría falta para pescarla. Directa, burlona, leal. Quiere forjar un ancla que llegue al fondo del lago, porque ninguna ha llegado.",
   secretos:[["Un ancla sí llegó al fondo. Cuando la subió, alguien le había atado un lazo.",5]]},
  candela:{nombre:"Candela Bruma",papel:"Dibuja lo que hay abajo",nacido:400,
   a:{complexion:"delgado",altura:"baja",rostro:"redondo",armadura:"tela",arma:"nada",escudo:"no",raza:"humano",genero:"femenino",piel:"morena",pelo:"coleta",peloColor:"negro",ropa:"ocre"},
   saludo:"—¿Sabes qué? Hoy hay once ventanas. Ayer había diez.",
   canon:"Sobrina nieta de Catalina, humana, 12 años. Dibuja con carbón las ventanas que ve encendidas en el fondo del lago. Empieza las frases con «¿Sabes qué?» y casi siempre no lo sabías. Los mayores le dicen que son reflejos.",
   secretos:[["En una de las ventanas hay una señora que la saluda. Ella también la saluda.",3]]}
 },

 tiendas:{
  rl_tienda:{tipo:"almacen",npc:"bartolo",nombre:"Cebos Nasa",capital:2000,vende:[
   {objetos:["pocion_menor","pocion","tonico_mana","tonico_ene","antidoto","vendas","unguento","agua_bendita","racion","cana_pescar","lombrices","grillos","masa","larvas","cana_fresno"]},
   {piezas:["arco","baculo","amuleto","tela"],niveles:[9],rareza:"Poco común"}]},
  rl_herreria:{tipo:"herreria",npc:"ginebra",nombre:"Anzuelería de Ginebra",capital:2000,vende:[
   {piezas:["lanza","daga","hacha","cuero","malla","redondo"],niveles:[9],rareza:"Poco común"}]}},
 mesas:{
  forja:{nombre:"Fragua de las anclas",npc:"ginebra",oficio:"herreria",oficioN:"Herrería",atr:["fue","des"],talento:"Manos de Forja",min:60,verbo:"Forjar",accion:"Usar la forja"},
  alquimia:{nombre:"Rebotica de Oliva",npc:"oliva",oficio:"alquimia",oficioN:"Alquimia",atr:["int","per"],talento:"Nariz de Alquimista",min:30,verbo:"Preparar",accion:"Preparar remedios (alquimia)"},
  cocina:{nombre:"Fogón de La Lámpara Seca",npc:"amparo",oficio:"cocina",oficioN:"Cocina",atr:["per","agu"],talento:null,min:20,verbo:"Cocinar",accion:"Usar la cocina"}},
 rutinas:{candela:{mapa:"rl_plaza",puesto:[20,22],radio:4,casa:[26,28]}},
 companeros:{
  ginebra:{conf:3,crece:[12,40],si:"—Cojo el arpón. Tú coges lo que se escape.",no:"—Todavía no sé con qué anzuelo se te pesca.",adios:"—Me vuelvo. Si las brasas se apagan, me toca hablar con la gente.",clase:{c:"explorador",arma:"lanza",arm:"cuero"}},
  catalina:{conf:4,favor:1,nivel:28,si:"—Rema tú. Yo miro el agua.",no:"—A mi barca no sube quien no conozco.",favor:"—Haz algo por el pueblo y te hago sitio en la barca.",adios:"—Hasta aquí. Un pueblo sin alcaldesa se va a la deriva.",clase:{c:"guerrero",arma:"hacha",arm:"cuero"}}},
 escoltas:{
  oliva:{titulo:"Acompañar a Oliva a la orilla",destino:{mapa:"alto_1",x:20,y:6,r:2,lugar:"la orilla de las Redes"},horas:6,K:2,nivelMin:11,
   pide:"—Voy a la orilla a dar las buenas noches a los de abajo. Es un paseo. Con garzas. Las garzas son la parte que no es un paseo.",gracias:"—Treinta y una buenas noches, dadas. ¿Ves? No han contestado. Hoy eso es buena señal."}},

 zonas:[
  {id:"rl_plaza",nombre:"Redeluna",nivel:"Seguro",x:58,y:54},
  {id:"camino",nombre:"Camino Real",nivel:"9–13",x:20,y:64},
  {id:"lago_alto",nombre:"Lago Alto del Serena",nivel:"13–18",jefe:"campanera",x:42,y:22}],
 caminos:[["rl_plaza","camino",0],["rl_plaza","lago_alto",0]],
 trama:[
  [1,"En Redeluna se habla de las luces del lago. Se habla poco y mirando a otra parte."],
  [20,"Dos pescadores dicen haber oído una campana bajo el agua. En el pueblo no hay ninguna."],
  [45,"El nivel del lago ha subido un palmo. En Aurelia dicen que es la lluvia. No ha llovido."],
  [75,"Esta mañana había pisadas mojadas en la plaza. Venían del lago y se paraban delante de cada puerta."]],
 ritmo:{rl_tadeo_cucharas:9,rl_bartolo_mudanza:13,rl_ginebra_pasarela:13,rl_candela_plano:17,rl_candela_ventanas:10,rl_catalina_camino:10,rl_tadeo_barca:11,rl_bartolo_nadar:12,rl_ginebra_ancla:13,rl_oliva_campana:13,rl_amparo_lampara:14,rl_zacarias_baile:15,rl_catalina_firma:17,rl_zacarias_despues:18,rl_amparo_despues:18},
 rumores:"Lo que todo Redeluna sabe: el pueblo de antes está debajo del lago, en Redeluna no se tocan campanas, hay salteadores en el Camino Real y de noche se ven luces en el fondo.",
 pistas:[
  "En el Camino Real hay un mojón con el nombre de Redeluna tachado. Está dos leguas antes de llegar al pueblo.",
  "La Venta Quemada, en el Camino Real, tenía un salón de baile. Ardió hace años, pero el libro de huéspedes no.",
  "Al norte, pasada la orilla de las Redes, asoma un campanario. Dicen que la escalera sigue estando seca.",
  "No cuentes las ventanas del lago. Si te sale un número distinto que ayer, no se lo digas a nadie."]
};
if(typeof module!=="undefined")module.exports=globalThis.ALDEAS.redeluna;
