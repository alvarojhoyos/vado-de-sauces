// El mundo sigue después del día 75. Se carga después de continente.js y completa la ficha de cada aldea con tres cosas, todas con datos:
// trama: si nadie resuelve la historia del pueblo, sigue empeorando. [[día, texto, efecto]], a continuación de la de su ficha.
// tras: {marca del final elegido: [[días desde que se decidió, texto, efecto]]}. Sustituye a la trama en cuanto se decide.
// temporadas: [[día del año (1-360), cuántos días dura, título, texto, efecto]]. Vuelven cada año, a partir del día 76 de partida, con cualquier final.
// Efecto (opcional): {cria:[mapa, especie, n, area]} criaturas de más en una zona; {precio:[tienda, factor]} lo que cuesta comprar allí. Dura hasta el paso siguiente que traiga otro efecto ({} lo quita) o hasta que acaba la temporada.
// Todo sale de la fecha y de lo decidido, así que en red es igual para todos y no hay que mandarlo. En la partida solo se guarda E.cronica: lo último contado de cada aldea y, si no consta, el día en que se decidió.
// Textos PROPUESTOS hasta que Alvaro los apruebe. No tocan el Tirón ni la historia principal.
const CRONICA_DESDE=75;
const CRONICA={
vado_de_sauces:{decide:"",
 trama:[
  [110,"La fiebre gris ha llegado a los Llanos. Los lobos con ceniza en el lomo bajan de día y no se apartan de los carros.",{cria:["llanos_2","lobo",2,[2,2,37,27]]}],
  [150,"Los arrieros de Aurelia dejan la mercancía en el Puente de Piedra y no entran en el Vado. En el almacén todo cuesta más.",{precio:["almacen",1.1]}],
  [200,"El Vado se ha acostumbrado. Se hierve el agua, se cierra la puerta que da a la mina y no se pregunta quién falta en la taberna. Eso es lo que más miedo da."]],
 tras:{
  veta_sellada:[
   [10,"Los enfermos de fiebre gris del Vado beben caldo sentados. Madre Ysolde ha guardado la mitad de las velas."],
   [40,"Los arrieros vuelven a dormir en el Vado. Preguntan por la mina, les señalan el sello y piden otra ronda.",{precio:["almacen",.95]}],
   [120,"Alguien deja flores junto al sello de la Veta. Cada semana son distintas. Hagen dice que no sabe quién es, y se limpia la tierra de las manos."]],
  veta_explotada:[
   [10,"Los carros de la casa Merlán salen del Vado de noche y vuelven vacíos. Corvin ha contratado a doce hombres. Se han presentado veinte."],
   [40,"Hay monedas nuevas en el Vado y camas llenas en el templo. En la herrería sobra encargo y falta gente que duerma bien.",{precio:["almacen",.9]}],
   [120,"En las Faldas, las bestias ya no se apartan del camino de la mina. Los mineros van en grupos de seis. Vuelven en grupos de seis, y lo dicen al llegar, muy alto.",{precio:["almacen",.9],cria:["faldas_1","gnoll",2,[2,15,14,27]]}]],
  veta_destruida:[
   [10,"Por primera vez en años, los perros del Vado duermen de cara a la mina."],
   [40,"Ha crecido hierba en la boca de la Mina Honda. Nilo ha ido a verla dos veces. Dice que es hierba normal, y lo dice emocionado.",{precio:["horno",.9]}],
   [120,"Los catorce nombres de la plaza tienen siempre agua limpia al pie. Los niños del Vado los aprenden antes que las cuentas."]]},
 temporadas:[
  [82,12,"La riada del Serena","El Serena baja crecido y ha sacado a los cangrejos de sus piedras. En el Puente de Piedra se cruza mirando al suelo.",{cria:["ribera_1","cangrejo",2,[19,1,25,28]]}],
  [130,14,"La siega","Es la siega. El Vado entero está en el trigo y Fenna hornea de noche para los segadores. Del grano nuevo sale pan más barato.",{precio:["horno",.85]}],
  [185,12,"La vendimia de Tobías","Tobías Merino ha comprado uva para hacer su propio vino. Todo el pueblo lo pisa, todo el pueblo lo prueba y todo el pueblo le dice que está muy bien. Los jabalíes han olido el mosto.",{cria:["llanos_1","jabali",2,[27,15,38,28]]}],
  [235,12,"Los caminos de barro","La hojarasca ha tapado los baches y los carros llegan tarde. Corvin sube los precios «por solidaridad con los carros».",{precio:["almacen",1.1]}],
  [290,14,"Las noches largas","Ha helado el estanque de los Llanos. Los lobos bajan del cerro en grupos y Nilo duerme en el establo, con las ovejas, que roncan menos que él.",{cria:["llanos_2","lobo",2,[2,2,18,12]]}],
  [340,12,"El deshielo","Se deshiela el valle y Brokk vacía la herrería antes de la temporada. «Lo que no se vende, se oxida. Hmpf. Y yo también».",{precio:["herreria",.9]}]]},

prado_hondo:{decide:"ph_decidir",
 trama:[
  [110,"En las colinas hay más túmulos abiertos que cerrados. Los jinetes de hueso ya no esperan a la noche.",{cria:["tumulos_1","esqueleto_jinete",2,[3,3,37,20]]}],
  [150,"Tres compradores de caballos han dado la vuelta en el arroyo. Dicen que las yeguas de Prado Hondo miran raro. En la tienda se nota.",{precio:["ph_tienda",1.1]}],
  [200,"Prado Hondo ha movido los corrales al otro lado del pueblo. Nadie ha dicho por qué. Han movido hasta las puertas, para no tener que mirar las colinas al salir."]],
 tras:{
  ph_final_devolver:[
   [10,"Las yeguas de Prado Hondo vuelven a pastar cerca de las colinas. La primera fue una potra que no sabía que daba miedo."],
   [40,"Este año se venden menos caballos y se miran más a los ojos los que los venden. Dos tratantes han vuelto solo por eso.",{precio:["ph_tienda",.95]}],
   [120,"Han vuelto a atarse cintas en el sauce de Prado Hondo. El viento las mueve todas hacia el mismo lado."]],
  ph_final_callar:[
   [10,"La dehesa de Prado Hondo está pagada. Se brindó en la plaza. Hubo quien brindó mirando al suelo."],
   [40,"Hay dinero en Prado Hondo y silla nueva en cada caballo. De noche se oyen cascos, y todo el mundo duerme de lado, con un oído tapado.",{precio:["ph_herreria",.9]}],
   [120,"Los jinetes de las colinas bajan ahora hasta los primeros mojones. Se paran ahí, sin riendas, y esperan. Alguien les debe algo y ellos no tienen prisa.",{precio:["ph_herreria",.9],cria:["tumulos_1","esqueleto_jinete",2,[3,3,37,20]]}]],
  ph_final_pactar:[
   [10,"Quico Trébol sube cada mañana a las colinas con una pala. Al principio lo miraban. Ahora le llevan agua."],
   [40,"Los forasteros pagan por ver el túmulo abierto y salen hablando bajito. Alguno compra algo. Alguno vuelve con su padre.",{precio:["ph_tienda",.95]}],
   [120,"El último túmulo roto está cerrado. Quico sigue subiendo con la pala. Dice que es por si acaso, y que desde allí arriba se ve su casa."]]},
 temporadas:[
  [84,12,"La trashumancia","Los rebaños cruzan la Cañada del Carrizo y los cuatreros los cuentan mejor que los pastores.",{cria:["carrizo_1","cuatrero",1,[26,2,37,12]]}],
  [132,12,"La esquila","Hay lana hasta en la sopa de La Espuela. Tilda ha bajado los precios para que nadie se queje de la lana.",{precio:["ph_cocina",.85]}],
  [186,16,"La feria de otoño","¡La feria de otoño! Prado Hondo huele a cuero y a almendra tostada. Quico tiene el mismo caballo en tres corrales y precios que da gusto oír.",{precio:["ph_tienda",.85]}],
  [238,12,"La berrea de los uros","Los uros braman en las Encinas Solas y se pelean por turnos. Quien pase por la dehesa, que no vaya de rojo. Ni de marrón.",{cria:["dehesa_2","uro",1,[23,2,37,13]]}],
  [292,14,"El hambre de la dehesa","La hierba está helada y los lobos se acercan a los corrales. Las yeguas duermen en círculo, con los potros en medio.",{cria:["dehesa_2","lobo",2,[2,2,37,27]]}],
  [342,12,"Los potros nuevos","Nacen los primeros potros. Gaspar hierra gratis a los que han nacido de pie y cobra poco a los demás.",{precio:["ph_herreria",.9]}]]},

pena_del_sauce:{decide:"ps_decidir",
 trama:[
  [110,"La peña ha soltado piedra tres noches seguidas. En la Cantera Vieja, los escombros se han puesto de pie.",{cria:["cantera_1","golem_escombros",1,[3,11,18,20]]}],
  [150,"Los porteadores cobran doble por subir a la calle alta y suben sin parar a descansar. Nela ha tenido que tocar los precios.",{precio:["ps_tienda",1.1]}],
  [200,"En el barrio alto ya no cuelgan nada de las paredes. Los clavos se caen solos. La gente se despide por las noches con un poco más de cuidado que antes."]],
 tras:{
  ps_final_cortar:[
   [10,"En el barrio alto de Peña del Sauce se ha dormido una noche entera. Al pie del sauce amanecieron hojas en pleno verdor."],
   [40,"De la gran raíz han salido vigas para media calle. Son buenas. Nadie dice de qué árbol son, y todo el mundo las toca al pasar.",{precio:["ps_herreria",.9]}],
   [120,"El sauce de la Peña ha echado un brote en la mitad seca. Es así de pequeño. Le han puesto una valla, un cubo y a tres viudos vigilándolo."]],
  ps_final_mudar:[
   [10,"Las ocho familias de Peña del Sauce duermen en casa de las otras. Han descubierto que todos roncan parecido."],
   [40,"Ya hay cinco casas levantadas abajo, cada una con su firma. En el barrio alto solo viven las cabras, y están encantadas.",{precio:["ps_cocina",.9],cria:["terrazas_1","cabra_risco",2,[23,18,37,23]]}],
   [120,"Una noche se cayó la calle alta entera. No había nadie. Por la mañana subieron a verla en silencio, y al bajar se abrazaron en la escalera."]],
  ps_final_coser:[
   [10,"Las grapas de la Peña suenan cuando cambia el tiempo. Dos seguidas, lluvia. Tres, viento. Doce, que ha estornudado Tomé."],
   [40,"Vienen canteros de lejos a ver la montaña cosida. Miden, apuntan, dicen que es imposible y se quedan a comer.",{precio:["ps_herreria",.9]}],
   [120,"En una grieta cerrada ha anidado un pájaro. Los herreros dan un rodeo para no despertarlo. Son herreros: el rodeo también hace ruido."]]},
 temporadas:[
  [86,12,"Las cabras del monte","Las cabras de risco han criado y enseñan a los pequeños a embestir. Practican en los bancales. Practican con quien pase.",{cria:["terrazas_1","cabra_risco",2,[23,18,37,23]]}],
  [134,12,"El queso de verano","Los quesos de verano de La Cabra Coja han salido todos a la vez. Tomé los vende deprisa, antes de que los huela el vecino.",{precio:["ps_cocina",.85]}],
  [188,12,"El viento del Pinar","El viento ha cambiado y en la Cornisa las telas de araña crujen como velas. Hay más de una tejedora esperando a que alguien se apoye.",{cria:["pinar_2","arana",2,[21,20,37,27]]}],
  [236,12,"El repique de los zuncheros","Los herreros de la Peña prueban el metal nuevo golpeándolo todos a la vez. Dura doce días. Forja Zuncho pide perdón con descuentos.",{precio:["ps_herreria",.9]}],
  [294,14,"Las piedras heladas","El hielo entra en las grietas de la cantera y las abre un dedo más. Algunas piedras salen andando.",{cria:["cantera_1","golem_escombros",1,[3,11,18,20]]}],
  [344,12,"La poda del sauce","Se poda el sauce de la Peña y de las ramas salen cestos. Nela les ha puesto ruedas. Se venden regular, así que los rebaja.",{precio:["ps_tienda",.9]}]]},

oasis_salobre:{decide:"os_decidir",
 trama:[
  [110,"Los gnolls de las Dunas del Espejo se han acercado un día de camino. No atacan el pueblo. Lo miran beber.",{cria:["dunas_1","gnoll",2,[23,3,37,12]]}],
  [150,"Un vaso de agua dulce vale en Oasis Salobre lo que valía una cena. Lo demás ha subido para hacerle compañía.",{precio:["os_cocina",1.1]}],
  [200,"En el Oasis ya no se llora en los entierros. No por falta de pena. Zaida ha pedido que nadie malgaste nada, y nadie sabe si lo dijo en serio."]],
 tras:{
  os_final_cerrar:[
   [10,"El agua del Oasis ha dejado de saber a mar. Los niños se quejan: dicen que ahora no sabe a nada. Los viejos se ríen hasta llorar."],
   [40,"Los que cavaban pozas remiendan redes y plantan palmeras. Hay menos sal en la tienda y se paga más.",{precio:["os_tienda",1.05]}],
   [120,"La costra del sauce del Oasis se ha caído entera, como una cáscara. Debajo la corteza es verde. Han tenido que poner turnos para mirarla."]],
  os_final_abrir:[
   [10,"En la plaza del Oasis se ha visto a un hombre lavarse la cara dos veces seguidas. Nadie le ha dicho nada. Luego se la han lavado todos."],
   [40,"Con agua de sobra han vuelto las caravanas. Paran, beben, compran y preguntan dónde estaba este pueblo.",{precio:["os_cocina",.9]}],
   [120,"El canal nuevo ha criado ranas. En el Oasis nadie había oído ranas. La primera noche, medio pueblo salió con lanzas."]],
  os_final_pacto:[
   [10,"Los gnolls han traído el doble de odres que la primera vez. Uno pequeño traía el suyo, del tamaño de un puño."],
   [40,"En la tienda del Oasis hay ahora pieles, hueso labrado y una silla para clientes muy altos.",{precio:["os_tienda",.9]}],
   [120,"Una niña del Oasis ha aprendido a gruñir «por favor». Los gnolls le han enseñado a decirlo como los mayores. Se oye en tres dunas a la redonda."]]},
 temporadas:[
  [80,12,"La marea de medusas","La marea ha llenado de medusas las Pozas Nuevas. Son bonitas. Eso es lo malo.",{cria:["salinas_2","medusa_varada",2,[3,10,17,13]]}],
  [128,14,"La sal de verano","Con este sol, la sal cuaja en un día. Rashid llena la tienda y vende a voces, más barato y más alto que nunca.",{precio:["os_tienda",.85]}],
  [184,12,"La cosecha de dátiles","Se bajan los dátiles del palmeral. Pipa los mete en todo: el pan, el guiso, los bolsillos de la gente.",{precio:["os_cocina",.85]}],
  [234,12,"Las arenas revueltas","El viento ha movido las Dunas del Espejo y lo que dormía debajo se ha despertado en otro sitio. De mal humor.",{cria:["dunas_1","gusano_sal",1,[23,3,37,12]]}],
  [288,12,"Los barcos parados","El mar está bravo y no llega madera a la playa. Tecla forja con lo que tiene y cobra lo que cuesta.",{precio:["os_herreria",1.1]}],
  [338,14,"El celo de los escorpiones","Los escorpiones blancos bailan en las Pozas Viejas. Es un baile precioso, de lejos y con botas.",{cria:["salinas_1","escorpion_blanco",2,[3,17,16,27]]}]]},

mesa_quebrada:{decide:"mq_decidir",
 trama:[
  [110,"La fila de faroles del Mar de Arena es más larga que el mes pasado. De noche se acerca a los postes del camino.",{cria:["marena_1","farolero",2,[2,2,37,27]]}],
  [150,"Las caravanas rodean Mesa Quebrada por el sur. Lo que llega a la tienda llega a lomos de quien no tuvo elección, y a ese precio.",{precio:["mq_tienda",1.1]}],
  [200,"El eco del cañón ha empezado a devolver las llamadas con una voz de más. En Mesa Quebrada ya nadie se llama a gritos. Se buscan andando."]],
 tras:{
  mq_final_verdad:[
   [10,"Yago Vereda ha guiado a su primer grupo por la ruta larga. Llegaron todos. Los contó al salir, los contó al llegar y los volvió a contar en la cena."],
   [40,"Las casas de mercaderes que dejaron de venir a Mesa Quebrada vuelven de una en una. Preguntan por el pueblo donde se dice la verdad. Regatean igual.",{precio:["mq_tienda",.95]}],
   [120,"En el libro de rutas de Mesa Quebrada hay una columna nueva: «Quién se equivocó y qué aprendimos». Es la más leída."]],
  mq_final_secreto:[
   [10,"En Mesa Quebrada le han puesto el nombre de Yago a un pozo. Yago no bebe de él."],
   [40,"La historia del rescate viaja mejor que las mercancías, y trae clientes. Cada vez que la cuentan, Yago es un poco más alto.",{precio:["mq_tienda",.9]}],
   [120,"Alguien ha escrito en la pared del cañón, muy pequeño: «No fue así». No han buscado quién. La letra la conoce todo el pueblo."]],
  mq_final_tarde:[
   [10,"Desde que se leyeron las cartas, en Mesa Quebrada nadie sale de viaje sin escribir una. Leonor guarda las de los que vuelven. Se las devuelve sin abrir."],
   [40,"Se han plantado trece postes nuevos en el camino, con su nombre cada uno. Los arrieros los saludan. Ya no se pierde nadie en ese tramo.",{precio:["mq_cocina",.9]}],
   [120,"El eco del cañón ha dejado de repetir las cartas. La primera noche de silencio, Mesa Quebrada durmió fatal. La segunda, mejor."]]},
 temporadas:[
  [82,12,"La salida de los escarabajos","Han salido los escarabajos cornudos del Barranco de la Sombra. Buscan pareja y embisten todo lo que brille.",{cria:["barranco_1","escarabajo_cuerno",2,[10,2,18,12]]}],
  [130,14,"El sol de cobre","Hace tanto calor que Sorak solo enciende la forja de madrugada. El que madruga compra mejor.",{precio:["mq_herreria",.9]}],
  [186,14,"La reunión de caravanas","Es la época de los tratos. En Mesa Quebrada hay más camellos que camas, y Fausto se ha propuesto venderles algo a los dos.",{precio:["mq_tienda",.85]}],
  [236,12,"El oficio de salteador","Las caravanas vuelven cargadas y los salteadores lo saben. En el Pozo Tercero hay más manos de las que hacen falta para sacar agua.",{cria:["caravanas_1","salteador",2,[24,18,37,27]]}],
  [292,12,"El plato de más","Las noches del desierto muerden. Bruna cocina para el doble de gente de la que hay, por si viene. Y siempre viene.",{precio:["mq_cocina",.85]}],
  [342,12,"El viento de los faroles","El viento apaga los faroles del pueblo y enciende otros en las dunas. No cuentes cuántos son. Te cuentan a ti.",{cria:["marena_1","farolero",1,[2,2,37,27]]}]]},

hornalba:{decide:"ho_decidir",
 trama:[
  [110,"Los diablillos de brasa bajan de las laderas buscando calor. En el pueblo no lo encuentran. Se enfadan.",{cria:["laderas_2","diablillo_brasa",3,[22,8,37,18]]}],
  [150,"Durgan ha apagado la segunda forja y quema muebles en la primera. Las piezas salen caras y con olor a armario.",{precio:["ho_herreria",1.1]}],
  [200,"En Hornalba se duerme de siete en siete, por el calor. Al principio daba vergüenza. Ahora hay quien se cambia de casa por no quedarse sin sitio."]],
 tras:{
  ho_final_forjas:[
   [10,"Las chimeneas de Hornalba no paran. La ceniza cae otra vez sobre la ropa tendida, y la ropa se vuelve a tender dentro."],
   [40,"Durgan ha tomado cuatro aprendices y vende más barato que en Aurelia. En los baños han puesto una estufa pequeña. Se turnan para sentarse cerca.",{precio:["ho_herreria",.9]}],
   [120,"Los herreros de Hornalba han subido un caño a los baños, a escondidas y de noche, con su propio calor. Marga lo sabe. Les ha dejado toallas."]],
  ho_final_banos:[
   [10,"En los baños de Hornalba se canta. Mal, porque llevaban meses sin aire para practicar."],
   [40,"Vienen enfermos de lejos a respirar en Hornalba. Traen lo que pueden: pan, lana, una cabra. La cocina no da abasto y nadie pasa hambre.",{precio:["ho_cocina",.9]}],
   [120,"Una de las familias de herreros que se fueron ha vuelto a Hornalba. Traían carbón propio y a la abuela, que tosía. Ya no tose."]],
  ho_final_todos:[
   [10,"Los gatos de Hornalba han vuelto al suelo. Es la señal. En Hornalba no hace falta otra."],
   [40,"Cada mañana suenan tres golpes y el pueblo calla para oír el suspiro. Los forasteros preguntan qué es. Les dicen que un vecino.",{precio:["ho_herreria",.95]}],
   [120,"Un día los tres golpes sonaron tarde. El Fuelle suspiró igual. Se ve que ya se había despertado y estaba esperando, por educación."]]},
 temporadas:[
  [84,12,"La lluvia de ceniza","El volcán ha estornudado. Hay ceniza en la sopa, en las camas y en los versos de Cosme. Los murciélagos cazan de día.",{cria:["laderas_1","murcielago_ceniza",2,[22,18,37,27]]}],
  [132,12,"El abono de Elvira","Ceniza fresca, campos contentos. Elvira la vende por sacos y el resto de la tienda va casi de regalo.",{precio:["ho_tienda",.85]}],
  [188,12,"La muda de las salamandras","Las salamandras mudan la piel en los Baños Viejos y no quieren público.",{cria:["banos_1","salamandra",2,[2,17,18,27]]}],
  [238,12,"La semana del cuchillo","Durgan talla obsidiana y tira todo lo que no sale perfecto. Lo que él tira, cualquiera lo querría. Lo vende a ese precio.",{precio:["ho_herreria",.9]}],
  [292,14,"Los vapores de invierno","Con el frío, Hornalba echa vapor por todas las rendijas. Marga hace guiso para calentar a medio pueblo. No hay que preguntar con qué agua.",{precio:["ho_cocina",.85]}],
  [342,12,"El despertar de las babosas","Con las primeras noches templadas, las babosas de lava salen a la Costa de Vidrio. Son lentas. Tú, sobre vidrio roto, también.",{cria:["vidrio_1","babosa_lava",1,[22,17,37,21]]}]]},

albanieve:{decide:"al_decidir",
 trama:[
  [110,"Sin renos, los lobos comen lo que hay. En el Valle de las Trampas ya no hay liebres, y los lobos miran hacia el pueblo.",{cria:["trampas_2","lobo",2,[22,3,37,27]]}],
  [150,"Joren vende las últimas pieles. No sabe cuándo habrá más, y el precio tampoco.",{precio:["al_tienda",1.1]}],
  [200,"En la Sala Común se cuentan historias de comida. Hay una muy buena, de un cordero. Los niños la piden todas las noches y nadie tiene valor para contarla entera."]],
 tras:{
  al_final_cierra:[
   [10,"Albanieve ha comido carne diez días seguidos. En la Sala Común sobra sitio y nadie se sienta en el de Grom hasta que llega él."],
   [40,"La despensa está llena y las pieles, a buen precio. De noche hay quien se levanta a comprobar el cerrojo. Y hay quien se levanta a quitarlo.",{precio:["al_tienda",.9]}],
   [120,"Las hogueras del bosque se apagaron una a una. La última la vio Eirlys desde su ventana. Ha dibujado el humo en el mapa, para que conste."]],
  al_final_comparte:[
   [10,"En la Sala Común ya no caben. Se come por turnos, y el segundo turno ha aprendido a cantar para que el primero se dé prisa."],
   [40,"El clan del Humo Largo curte las pieles mejor que nadie. Joren ha tenido que admitirlo. En voz baja, en orco y mal pronunciado.",{precio:["al_tienda",.95]}],
   [120,"Un crío del clan y una cría de Albanieve han hecho un muñeco de nieve con colmillos y bufanda. Los dos pueblos dicen que se parece a ellos."]],
  al_final_manada:[
   [10,"Desde el paso se ve la huella de la manada: cuatrocientos doce renos y, a un lado, unas botas que intentan ir al mismo ritmo."],
   [40,"Los que siguen a los renos mandan leche, queso y astas caídas con los trineos. La Abuela Yrsa ha tenido que inventar recetas.",{precio:["al_cocina",.9]}],
   [120,"Un reno se ha parado delante del gremio de Albanieve y ha esperado. Sigrid salió, lo miró y le abrió la puerta. Dice que fue sin pensar."]]},
 temporadas:[
  [86,12,"El sol que no se va","En Albanieve casi no anochece. Las liebres no saben cuándo dormir y muerden de puro cansancio.",{cria:["trampas_1","liebre_cornuda",3,[22,12,37,27]]}],
  [134,12,"El mercado de verano","Es la única época en que se llega a Albanieve sin perder un dedo. Hay forasteros, y Joren finge que no los esperaba.",{precio:["al_tienda",.85]}],
  [186,12,"La primera nevada","Ha caído la primera nieve de verdad. Los zorros ya son blancos y los descuidados, también.",{cria:["escarcha_1","zorro_nieve",2,[2,17,18,27]]}],
  [236,12,"La olla grande","La Abuela Yrsa ha sacado la olla grande, la que tiene nombre. Dice que el invierno se come o te come.",{precio:["al_cocina",.85]}],
  [290,16,"La ventisca larga","La ventisca lleva días sin respirar. En el Lago Helado hay figuras que no son nieve, aunque se le parecen mucho.",{cria:["lago_1","espectro_ventisca",2,[22,17,35,26]]}],
  [344,12,"El hielo se queja","Se abre el hielo del lago. Suena como un pueblo entero arrastrando muebles. Grom vende lo forjado en invierno para hacer sitio al sol.",{precio:["al_herreria",.9]}]]}};

for(const id in CRONICA){const A=ALDEAS[id],C=CRONICA[id];if(A&&!A.temporadas){A.trama.push(...C.trama);Object.assign(A,{tras:C.tras,temporadas:C.temporadas,decide:C.decide})}}

// Temporada de esa aldea en ese día de partida, si hay alguna.
function temporadaDe(aldea,dia){if(dia<=CRONICA_DESDE)return;const d=(dia-1)%360+1,t=(ALDEAS[aldea].temporadas||[]).find(t=>d>=t[0]&&d<t[0]+t[1]);
 return t&&{clave:"t"+t[0],titulo:t[2],texto:t[3],ef:t[4]||{},quedan:t[0]+t[1]-d}}
// En qué punto está la historia de fondo de esa aldea: la trama por días o, si ya se decidió, lo que vino después. texto vacío = recién decidido.
function estadoPueblo(aldea,E,dia){const A=ALDEAS[aldea],H=(E&&E.hist)||{},f=H.flags||{},fin=Object.keys(A.tras||{}).find(k=>f[k]);let l=A.trama,d=dia;
 if(fin){l=A.tras[fin];const h=(H.hechas||{})[A.decide],c=(E.cronica||{})[aldea]||{};d=dia-(h?h.dia:c.dia||dia)}
 const v=l.filter(p=>d>=p[0]);return{fin,clave:(fin||"")+":"+v.length,texto:v.length?v[v.length-1][1]:"",ef:v.reduce((e,p)=>p[2]||e,{})}}
// Los efectos que tiene ahora una aldea.
const efectosPueblo=(aldea,E,dia)=>[estadoPueblo(aldea,E,dia).ef,(temporadaDe(aldea,dia)||{ef:{}}).ef];
// Lo que se cuenta hoy en una aldea (para los rumores y el diario).
const textosPueblo=(aldea,E,dia)=>[estadoPueblo(aldea,E,dia).texto,(temporadaDe(aldea,dia)||{}).texto].filter(Boolean);
// Apunta lo que ha cambiado donde está el jugador y devuelve los textos nuevos. El primer día que se mira una aldea antes del 76 no se cuenta nada.
function cronicaNueva(E,aldea,dia){const T=E.cronica=E.cronica||{};
 for(const id in ALDEAS){const f=(E.hist||{}).flags||{};if(Object.keys(ALDEAS[id].tras||{}).some(k=>f[k])){const c=T[id]=T[id]||{};c.dia=c.dia||dia}} // el día de la decisión, por si ninguna historia lo guarda
 const c=T[aldea]=T[aldea]||{},p=estadoPueblo(aldea,E,dia),t=temporadaDe(aldea,dia),año=Math.floor((dia-1)/360),ct=t?año+t.clave:"",out=[];
 if(c.p!==p.clave){if(p.texto&&(c.p!==undefined||dia>CRONICA_DESDE))out.push(p.texto);c.p=p.clave}
 if(ct&&c.t!==ct){c.t=ct;out.push(t.texto)}
 return out}
// Precio de compra de una tienda: lo del pueblo y lo de la temporada se multiplican.
const factorCronica=(tienda,E,dia)=>{for(const id in ALDEAS)if((ALDEAS[id].tiendas||{})[tienda])return efectosPueblo(id,E,dia).reduce((n,e)=>e.precio&&e.precio[0]===tienda?n*e.precio[1]:n,1);return 1};
// El efecto dicho en claro, para el diario.
const textoEfecto=e=>[e.cria&&`Hay más criaturas de lo normal en ${MAPAS[e.cria[0]].nombre}: ${ESPECIES[e.cria[1]].nombre.toLowerCase()}.`,
 e.precio&&`${TIENDAS[e.precio[0]].nombre}: comprar cuesta un ${Math.round(Math.abs(1-e.precio[1])*100)} % ${e.precio[1]<1?"menos":"más"}.`].filter(Boolean).join(" ");
// Criaturas de más: una fila por cada efecto distinto, siempre al final de la lista del mapa. window.cronicaActiva (index.html) mira la partida abierta.
const ponerCronica=()=>{for(const id in ALDEAS){const A=ALDEAS[id],l=[...A.trama.map(p=>p[2]),...Object.values(A.tras||{}).flat().map(p=>p[2]),...(A.temporadas||[]).map(t=>t[4])].filter(e=>e&&e.cria);
  l.forEach((e,i)=>{const[m,especie,n,area]=e.cria,S=MAPAS[m].spawns,cr=id+":"+i;if(!S.some(q=>q.cr===cr))S.push({especie,n,area,cr,cuando:()=>window.cronicaActiva(id,e)})})}};
ponerCronica();{const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();ponerCronica()}} // también sobre los mapas del editor
