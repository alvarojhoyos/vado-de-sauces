// Conversaciones que cambian con la partida (sin IA): lo que cada vecino puede hablar contigo, lo que recuerda de lo ya hablado y cómo reacciona a los sucesos.
// Aquí solo hay textos y condiciones; los usan charlaMenu, temasMenu y saludoNPC (index.html). Trama secundaria: textos PROPUESTOS hasta que Alvaro los apruebe.
// S es el estado de la partida (histEstado) con estas ayudas: S.vencido(jefe) = lo venciste tú; S.mat(especie) = cuántos has derrotado; S.fue(mapa) = has estado allí;
// S.hecha(historia) = ya pasó en el pueblo; S.mia(historia) = la viviste tú; S.flags[x] = marca del mundo; S.mio(x) = esa marca la dejaste tú (en red puede haberla dejado un compañero); S.rel(npc) = confianza.
// Reglas: no cambiar ni borrar un id publicado (la partida recuerda lo hablado por id). Nada de la historia principal aquí.

// ---------- 1) temas que se abren al descubrir cosas ----------
// npc: [{id, tema (botón), cita (cómo lo nombra al recordarlo: «me preguntaste por…»), pregunta, si, v:[[condición o 0, frase, gesto, frase si ya se lo preguntaste]]}]
// Vale la primera variante de v que se cumpla. Si la partida cambia de variante, el tema vuelve a salir como nuevo.
const vetaFin=S=>S.flags.veta_sellada||S.flags.veta_explotada||S.flags.veta_destruida;
const vioMina=S=>S.fue("mina_1")||S.mat("catorce")>0,vioRemanso=S=>S.mat("ahogado")>0||S.fue("ribera_3"),vioBosque=S=>S.mat("driade")>0||S.fue("bosque_2");
const vioSellos=S=>!!S.flags.cajas_sello||S.mat("contrabandista")>1,pistaJonas=S=>!!(S.flags.mineros_noche||S.flags.jonas_pista);
const TEMAS_VIVOS={
 lia:[
  {id:"v_lia_jonas",tema:"Jonás Brenn",cita:"Jonás Brenn",pregunta:"¿Te suena el nombre de Jonás Brenn?",si:pistaJonas,v:[
   [S=>S.flags.corvin_paga||S.flags.corvin_para,"Hice una ficha nueva con su nombre, en la carpeta de los que faltan por volver. No en la otra. Me niego a ponerlo en la otra.","serio","Su ficha sigue donde te dije: con los que faltan por volver."],
   [S=>S.flags.jonas_pista,"¿Una nota suya, en la mina? «Subo por la galería este»… Eso no lo escribe alguien que se rinde. Lo apunto tal cual, con la fecha.","sorprendido","La nota decía «galería este». No se me olvida nada, ya lo sabes. Ojalá aparezca."],
   [0,"Brenn… Vino a preguntar por trabajo en Brote. No había nada para él y se fue muy tranquilo, demasiado. Ahora entiendo que ya tenía otro.","pensativo","Solo lo vi aquella vez, en Brote. Si encuentras algo más, tráemelo y lo apunto."]]},
  {id:"v_lia_urga",tema:"Sus entrenamientos con Urga",cita:"mis entrenamientos",pregunta:"¿Qué tal van los entrenamientos con Urga?",si:S=>S.mia("urga_clan")||S.rel("lia")>=6,v:[
   [S=>S.nivel>=12,"Ayer la hice retroceder. Un paso. Ella dice que pisó una piña. Yo miré el suelo: no había ninguna piña.","rie","Sigo contando pasos. Llevo uno. Uno muy bueno."],
   [0,"¡Chist! Mi padre tiene oídos hasta en la bodega. Van bien. Me duelen músculos que no sabía que existían.","nervioso","Van. Despacio. Y baja la voz, que esto sigue siendo un secreto."]]},
  {id:"v_lia_mina",tema:"El registro de la Mina Honda",cita:"la Mina Honda",pregunta:"¿Qué dice el registro sobre la Mina Honda?",si:vioMina,v:[
   [vetaFin,"Hoy cerré el expediente de la mina. Veinte años abierto. Me temblaba un poco la mano al poner el punto final.","triste","Cerrado y archivado, con tu firma. Quien venga detrás sabrá lo que pasó."],
   [0,"Oficialmente, que está cerrada. Y que nadie baja. Así que yo no te he oído decir que has bajado, ¿de acuerdo?","serio","Sigue diciendo que está cerrada. Y yo sigo sin saber que bajas."]]}],
 tobias:[
  {id:"v_tobias_deuda",tema:"La deuda con los Merlán",cita:"mi deuda",pregunta:"¿Cómo va lo de la deuda?",si:S=>S.mia("tobias_deuda"),v:[
   [S=>S.flags.veta_explotada,"Corvin me ha dado un año más. Está de buen humor desde que suenan los picos. No sé si alegrarme, la verdad.","pensativo","Un año más, dijo. Lo tengo por escrito, que uno es gracioso pero no tonto."],
   [S=>S.mio("tobias_prestamo"),"Con tu préstamo pagué el primer plazo. Corvin contó las monedas dos veces, por si alguna era un chiste.","sonrie","Voy tirando. Y no me olvido de lo que te debo, aunque me haga el distraído."],
   [S=>S.flags.tobias_deuda_ok,"La noche del guiso no cupo ni un alma más. Pagué un plazo entero y aún me sobró para jabón. ¡Jabón!","rie","Desde la noche del guiso respiro. Poquito, pero respiro."],
   [0,"Ahí sigue, sentada en mi mesa, bebiéndose mi cerveza. Ya le he puesto nombre: la llamo Trescientas.","triste","Trescientas sigue aquí. Y no invita nunca."]]},
  {id:"v_tobias_rio",tema:"Los contrabandistas del río",cita:"los contrabandistas",pregunta:"¿Sabes algo de los contrabandistas del Cañaveral?",si:vioSellos,v:[
   [0,"Una vez me ofrecieron pimienta a mitad de precio. Dije que no. Bueno, dije que no la segunda vez. El guiso de aquel mes fue legendario.","nervioso","Lo de la pimienta fue solo una vez. Y si preguntan, ninguna."]]},
  {id:"v_tobias_hagen",tema:"Su amistad con Hagen",cita:"Hagen",pregunta:"Hagen y tú os conocéis desde siempre, ¿no?",si:S=>S.rel("tobias")>=2,v:[
   [S=>S.hecha("hagen_verdad"),"Anoche vino Hagen, se sentó y habló. Hagen, hablando. No me preguntes qué dijo. Le serví tres jarras y no le cobré ninguna.","serio","Desde que habló, duerme mejor. Eso me basta."],
   [0,"De críos robábamos peras juntos. Él vigilaba y yo me caía del árbol. Después de la mina dejó de reírse de mis chistes. Eso sí que es grave.","triste","Sigo probando chistes con él. Algún día caerá uno."]]}],
 remedios:[
  {id:"v_remedios_remanso",tema:"El Remanso del río",cita:"el Remanso",pregunta:"Vengo del Remanso. ¿Qué pasa allí?",si:vioRemanso,v:[
   [S=>S.flags.remedios_anillo_ok,"Desde que tengo el anillo, ya no miro el río con rabia. Mi Anselmo está aquí, en la ventana, con su vela.","sonrie","El anillo brilla y la vela arde, criatura. No pido más."],
   [S=>S.vencido("juncia"),"Juncia fue moza en este pueblo antes de ser bruja, criatura. Nadie nace entre los juncos. Lo escribí en la Crónica, para que no se la recuerde solo por lo malo.","triste","Está escrito como te lo dije: moza primero, bruja después."],
   [0,"El agua mansa es la peor, criatura. Allí se ahogó gente que sabía nadar muy bien.","serio","Ya te lo dije: del agua mansa líbreme Aurel."]]},
  {id:"v_remedios_cripta",tema:"La cripta bajo la Torre",cita:"la cripta",pregunta:"¿Qué sabes de lo que hay bajo la Torre del Vigía?",si:S=>S.fue("cripta_1"),v:[
   [S=>S.fue("cripta_3"),"¿Llegaste hasta la última cámara? Siéntate y cuéntamelo despacio, que esto va a la Crónica con buena letra.","sorprendido","Ya está en la Crónica, con tu nombre y sin adornos. Bueno, con uno."],
   [0,"De joven bajé dos peldaños y volví a subir tres. A veces la prudencia es saber contar escalones, criatura.","rie","Dos peldaños, criatura. Ni uno más bajé yo."]]},
  {id:"v_remedios_derrumbe",tema:"El año del Derrumbe",cita:"el Derrumbe",pregunta:"¿Qué escribiste el año del Derrumbe?",si:S=>S.mia("teo_derrumbe")||S.mia("lia_archivo")||vioMina(S),v:[
   [S=>S.hecha("hagen_verdad"),"Aquella página tenía un hueco. Hagen vino a dictarme lo que faltaba. Le costó una tarde y media vida.","triste","La página está completa. El que quiera leerla, que venga con respeto."],
   [0,"Catorce nombres y una línea en blanco. La dejé para cuando alguien quisiera contarme la verdad. Sigue en blanco, criatura.","serio","La línea sigue en blanco. Yo tengo paciencia, y tinta."]]}],
 brokk:[
  {id:"v_brokk_obra",tema:"Su obra maestra",cita:"mi obra",pregunta:"¿Cómo va tu obra maestra?",si:S=>S.mia("brokk_pieza"),v:[
   [S=>S.flags.brokk_piedra,"Sin esa piedra voy más lento. Pero la mano ya no me tiembla. Será una obra honrada, o no será.","asiente","Lento. Honrado. Ya te avisaré, no me metas prisa."],
   [S=>S.mio("brokk_descanso"),"Hmpf. Ahora la trabajo de día. Me quejo más, pero duermo. No se lo digas a Fenna, que querrá una medalla.","serio","De día, como me pediste. Y sí, duermo. Deja de mirarme las ojeras."],
   [S=>S.mio("brokk_pieza_ok"),"Tus colmillos dieron buen temple. Aún le falta alma. El alma no se compra por arrobas.","pensativo","Le sigue faltando alma. Estoy en ello."],
   [0,"Parada. Le faltan colmillos y a mí me falta paciencia.","serio","Igual que la última vez: parada."]]},
  {id:"v_brokk_derrumbe",tema:"El Derrumbe",cita:"el Derrumbe",pregunta:"Estabas en la mina el día del Derrumbe, ¿verdad?",si:S=>S.rel("brokk")>=1&&(S.mia("teo_derrumbe")||S.mia("lia_archivo")||vioMina(S)),v:[
   [S=>S.mat("catorce")>0,"¿Las has visto? Entonces no estoy loco. Yo también las oí, picando de noche. Hmpf. Si vuelves a cruzarte con ellas, sé breve. Se lo merecen.","triste","Breve y limpio. Es lo único que les debemos."],
   [0,"Otra galería. Otro turno. Suerte de enano. Pregúntame por el acero y nos llevaremos mejor.","serio","Ya te contesté. El acero, si quieres. De eso, no."]]},
  {id:"v_brokk_cristal",tema:"Los cristales grises",cita:"los cristales",pregunta:"He visto cristales grises que laten. ¿Qué son?",si:vioMina,v:[
   [S=>S.flags.veta_destruida,"Rotos, dices. Hmpf. Una parte de mí quería guardar un trozo. Por eso mismo hiciste bien.","asiente","Bien rotos están. No me hagas repetirlo, que me cuesta."],
   [S=>S.flags.veta_explotada,"Corvin me trajo un saco entero. Está en el patio, tapado. De noche lo oigo. No pienso abrirlo. …Creo.","nervioso","Sigue tapado. Y yo sigo oyéndolo."],
   [0,"Piedra sed. Bebe calor, bebe fuerza y no da las gracias. Si te late en la mano, suéltala.","serio","Suéltala. Es todo el consejo que tengo."]]}],
 fenna:[
  {id:"v_fenna_ojos",tema:"Los animales de ojos grises",cita:"los ojos grises",pregunta:"¿Habéis vuelto a ver animales de ojos grises?",si:S=>S.mia("nilo_ojos"),v:[
   [S=>S.flags.veta_sellada||S.flags.veta_destruida,"Ni uno desde lo de la mina. Nilo ha vuelto a silbar cuando ara. Silba fatal, y me parece música.","rie","Ninguno. Y el silbido sigue igual de malo, gracias a Aurel."],
   [S=>S.flags.nilo_ojos_ok,"Menos. Pero cuento las gallinas dos veces y les miro los ojos una por una. Ellas también me miran raro a mí, cielo.","nervioso","Sigo contando gallinas. De momento, todas con los ojos como deben."],
   [0,"Nilo me lo contó a medias, y las medias me las sé enteras. Ten cuidado en el lindero, cielo.","triste","Como te dije: cuidado en el lindero, y llévate pan."]]},
  {id:"v_fenna_pip",tema:"Pip",cita:"mi Pip",pregunta:"¿Qué piensas de que Pip quiera salir?",si:S=>S.mia("pip_miedo"),v:[
   [S=>S.hecha("pip_remanso")||S.flags.pip_junto,"Le he cosido un bolsillo secreto en la chaqueta, para el pan. Si se va a ir de todos modos, que se vaya con merienda.","triste","El bolsillo sigue cosido y el pan, reciente. No me hagas hablar más, que lloro."],
   [0,"Que tiene dieciséis años y las rodillas peladas. Y que yo a su edad ya mandaba en este horno. Así que no sé qué pensar, cielo.","pensativo","Sigo sin saber qué pensar. Amaso, que es lo mío."]]},
  {id:"v_fenna_setas",tema:"Las setas de Hondaverde",cita:"las setas",pregunta:"¿Qué se puede hacer con las setas del Bosque?",si:S=>S.fue("bosque_1"),v:[
   [0,"¡Ay, has ido al Bosque! Con mantequilla, ajo y pan del día. Las de sombrero pardo. Las otras, ni con mantequilla.","sonrie","Mantequilla, ajo, pan del día. Y solo las pardas, cielo."]]}],
 corvin:[
  {id:"v_corvin_sellos",tema:"Los sellos del Cañaveral",cita:"esos sellos",pregunta:"Volvamos a hablar de los sellos del Cañaveral.",si:S=>S.mia("corvin_canaveral"),v:[
   [S=>S.mio("corvin_hagen"),"¿Otra vez? Hagen ya ha venido a mirarme las cajas. No encontró nada. Soy desordenado con la conciencia, no con el almacén.","serio","Hagen miró, no halló y se fue. Fin de la historia, por ahora."],
   [0,"He escrito a Aurelia para que mis parientes usen otro lacre. No es una confesión. Es una corrección de estilo.","sonrie","La carta salió. Las corrientes del río y las del correo son lentas."]]},
  {id:"v_corvin_mina",tema:"La reapertura de la mina",cita:"la mina",pregunta:"¿Sigues queriendo reabrir la Mina Honda?",si:S=>S.mia("corvin_oferta")||vioMina(S),v:[
   [S=>S.flags.veta_explotada,"Reabierta. Pago jornales, vendo piedra y no duermo. Nadie me avisó de que ganar se pareciera tanto a perder.","pensativo","Los números, perfectos. Lo demás, pregúntamelo otro día."],
   [vetaFin,"Quería. Ahora tengo picos sin mina y una carta de mi padre sin abrir. Supongo que son dos formas de lo mismo.","triste","La carta sigue sin abrir. Soy valiente solo con los clientes."],
   [S=>S.fue("mina_2"),"Has visto la Veta con tus ojos. Entonces sabes lo que vale. Y supongo que también lo que cuesta.","serio","Vale mucho y cuesta mucho. Ya te lo dije: aún hago la resta."],
   [0,"Quiero que el valle coma. La mina es la forma más corta. No he dicho la más bonita.","neutral","Mi respuesta es la misma. Mis cuentas, también."]]},
  {id:"v_corvin_mirelle",tema:"Su hermana Mirelle",cita:"mi hermana",pregunta:"¿Qué tal te llevas con Mirelle?",si:S=>S.rel("corvin")>=1&&S.rel("mirelle")>=1,v:[
   [S=>S.mio("mirelle_carta"),"Me enseñó tu carta de recomendación. Tres veces. La tercera fingió que se le había caído.","rie","La carta sigue «cayéndosele» en la cena. Le hizo mucho bien."],
   [0,"Mi hermana dice que este pueblo la ahoga. Yo le digo que aquí, al menos, nadie nos cobra las deudas a gritos. Media hermana, pero disgustos enteros.","sonrie","Seguimos igual: ella suspira, yo sumo."]]}],
 ysolde:[
  {id:"v_ysolde_fiebre",tema:"La fiebre gris",cita:"la fiebre gris",pregunta:"¿Has aprendido algo más de la fiebre gris?",si:S=>S.mia("ysolde_fiebre"),v:[
   [S=>S.flags.veta_sellada||S.flags.veta_destruida,"Desde que la Veta calló, nadie nuevo ha caído enfermo. Los de antes mejoran despacio. He vuelto a dormir una noche entera, criatura.","sonrie","Mejoran. Despacio, pero mejoran."],
   [S=>S.flags.veta_explotada,"Han llegado cuatro más esta semana. Todos trabajan para Corvin. No te lo digo para herirte. Te lo digo porque hay que decirlo.","triste","Siguen llegando. Y yo sigo encendiendo velas."],
   [S=>S.mio("ysolde_fiebre_ok"),"En la sangre de tus lobos hay polvo gris, finísimo. El mismo que veo en la piel de los enfermos. Viene de la tierra, no de Aurel. Saberlo ya es media cura.","pensativo","El polvo gris, criatura. Todo apunta bajo tierra."],
   [0,"Sin muestras solo tengo oraciones y paños fríos. No es poco, pero no basta.","serio","Sigo esperando esas muestras. Cuando puedas."]]},
  {id:"v_ysolde_ahogados",tema:"Los ahogados del río",cita:"los ahogados",pregunta:"¿Por qué no descansan los ahogados?",si:S=>S.mat("ahogado")>0,v:[
   [0,"Porque nadie se despidió de ellos. Cuando te enfrentes a uno, dile adiós, aunque sea entre dientes. Yo rezo desde aquí por si se te olvida.","triste","Un adiós, criatura. Aunque sea bajito."]]},
  {id:"v_ysolde_semilla",tema:"La semilla del jardín",cita:"la semilla",pregunta:"¿Ha brotado la semilla de dríade?",si:S=>S.flags.ysolde_semilla_ok,v:[
   [S=>S.flags.veta_sellada||S.flags.veta_destruida,"Ayer abrió una flor. Verde por dentro, no gris. Varo fue a despertarme para que la viera.","sonrie","La flor sigue abierta. Pasa por el jardín, que también es tuya."],
   [0,"Tiene dos hojas y se inclina hacia la Llama. Varo le lee por las tardes. Dice que las plantas prefieren la poesía.","sonrie","Dos hojas y media. Varo insiste en contar la media."]]}],
 urga:[
  {id:"v_urga_clan",tema:"Su clan",cita:"mi clan",pregunta:"¿Has sabido algo de tu clan?",si:S=>S.mia("urga_clan"),v:[
   [S=>S.flags.urga_trofeo,"Volvió el arriero. Mi padre se quedó el colmillo. No dijo nada. En mi clan, eso es casi un abrazo.","sonrie","Nada nuevo. El silencio sigue siendo bueno."],
   [S=>S.mio("urga_deuda"),"No. Miro el camino del norte cada mañana. Ahora lo miro con menos prisa.","asiente","Camino vacío. Bien."],
   [0,"No. Mejor así.","serio","No. Ya te avisaré."]]},
  {id:"v_urga_bosque",tema:"El bosque enfermo",cita:"el bosque",pregunta:"¿Qué le pasa al Bosque Hondaverde?",si:vioBosque,v:[
   [S=>S.vencido("corteza"),"Sin el Viejo Corteza hay silencio en el Corazón. Hoy oí un pájaro. Uno. Es un principio.","sonrie","Dos pájaros ya. Los cuento."],
   [0,"Se seca desde dentro. El tocón que corté ayer era gris en el centro. Un árbol no hace eso solo.","serio","Sigue gris por dentro. No me gusta."]]},
  {id:"v_urga_lia",tema:"Cómo entrena a Lía",cita:"Lía",pregunta:"¿Qué tal aprende Lía?",si:S=>S.mia("urga_clan"),v:[
   [0,"Cae bien. Lo difícil es enseñar a caer. A golpear aprende cualquiera.","asiente","Cae cada vez mejor. Y se levanta más rápido."]]}],
 nilo:[
  {id:"v_nilo_ojos",tema:"Los animales de ojos grises",cita:"los ojos grises",pregunta:"¿Has vuelto a ver esos ojos grises?",si:S=>S.mia("nilo_ojos"),v:[
   [S=>S.flags.veta_sellada||S.flags.veta_destruida,"No. El otro día un conejo salió corriendo al verme. ¡Corriendo! Casi le doy las gracias.","rie","Los conejos corren. Todo va bien."],
   [S=>S.flags.nilo_ojos_ok,"En el lindero, no. Más al norte, hacia las Faldas, sí. Uno se me quedó mirando hasta que me fui yo.","nervioso","Al norte. Yo ya no paso del lindero."],
   [S=>S.mio("nilo_aviso"),"Se lo dije a Hagen, como me aconsejaste. No se rio. Eso me asustó más que si se hubiera reído.","pensativo","Hagen lo tiene apuntado. Yo tengo cerrojo nuevo."],
   [0,"Sí. Y ya no se lo cuento a nadie, para lo que sirve.","triste","Lo mismo que la otra vez."]]},
  {id:"v_nilo_grukk",tema:"El camino de la Torre",cita:"la Torre",pregunta:"¿Cómo está el camino de la Torre?",si:S=>S.fue("llanos_3")||S.vencido("grukk"),v:[
   [S=>S.vencido("grukk"),"¡Ayer pasé con el carro por delante de la Torre! Despacio, para presumir. Hacía años que no llevaba el trigo por ahí.","sonrie","Carro lleno, camino libre. No me acostumbro."],
   [0,"Doy la vuelta larga por no ver a Grukk. Dos horas más. Las mulas ya se saben el rodeo.","serio","Sigo dando el rodeo. Las mulas no se quejan."]]},
  {id:"v_nilo_hijo",tema:"Lo que espera de Pip",cita:"mi hijo",pregunta:"¿Te gustaría que Pip siguiera con el campo?",si:S=>S.rel("nilo")>=1||S.mia("pip_miedo"),v:[
   [0,"El trigo no se planta tirando de él. Con los hijos, igual. Pero no le digas a Fenna que lo he dicho yo.","pensativo","Ya te lo dije: no se tira del trigo."]]}],
 pip:[
  {id:"v_pip_grukk",tema:"Grukk el Tuerto",cita:"Grukk",pregunta:"¿Has oído hablar de Grukk?",si:S=>S.fue("llanos_3")||S.vencido("grukk"),v:[
   [S=>S.vencido("grukk"),"¡Cuéntame otra vez lo del hacha! Yo lo cuento en la plaza, pero en mi versión hay un trueno. ¿Hubo trueno? Di que sí.","rie","¡En mi versión ya hay dos truenos y un lobo!"],
   [0,"Dicen que tiene un ojo de vidrio y que ve más con ese que con el bueno. ¿Tú lo has visto? ¿De cerca? ¿Cuánto de cerca?","sorprendido","Sigo soñando con el ojo de vidrio. ¡Gira solo!"]]},
  {id:"v_pip_valor",tema:"Su miedo a pelear",cita:"lo del miedo",pregunta:"¿Cómo llevas lo del miedo?",si:S=>S.mia("pip_miedo"),v:[
   [S=>S.mio("pip_entrena"),"Desde que practicamos en la plaza, solo me tiemblan las manos antes. Durante, ya no. Teo dice que eso es lo importante.","sonrie","Antes sí, durante no. Lo repito cada noche."],
   [S=>S.mio("pip_atras"),"Bien. Me quedo en el horno. Es lo seguro, ¿no? Eso dijiste.","triste","Sigo en el horno. Es muy seguro. Muy, muy seguro."],
   [0,"Hago como tú: tengo miedo y voy igual. De momento, hasta el puente. Mañana, un poco más.","asiente","¡Ya llego a la mitad del puente!"]]},
  {id:"v_pip_arbol",tema:"El árbol que anda",cita:"el árbol que anda",pregunta:"¿Aún quieres ver el árbol que anda?",si:S=>S.fue("bosque_3")||S.vencido("corteza"),v:[
   [S=>S.vencido("corteza"),"¡Ya no anda! Bueno, gracias a ti. Me da un poco de pena, ¿a ti no? Solo un poquito. Era un árbol que andaba.","pensativo","He plantado una bellota detrás del horno. Por si acaso."],
   [0,"¡Lo has visto! ¿Camina con las raíces? ¿Hace ruido? ¡No me lo cuentes! Sí, cuéntamelo.","rie","Raíces como piernas. No se me va de la cabeza."]]}],
 teo:[
  {id:"v_teo_derrumbe",tema:"La verdad del Derrumbe",cita:"el Derrumbe",pregunta:"¿Cómo llevas lo del Derrumbe?",si:S=>S.mia("teo_derrumbe"),v:[
   [S=>S.flags.teo_sabe,"Le grité a mi tío. Luego me quedé a cenar. No sé si lo he perdonado, pero ahora sé a quién tengo delante.","pensativo","Cenamos los jueves. Casi no hablamos. Es mejor que antes."],
   [S=>S.mio("teo_espera"),"Espero, como te prometí. Ayer mi tío empezó una frase y no la terminó. Algo es algo.","serio","Sigo esperando esa frase entera."],
   [S=>S.mio("teo_promesa"),"Me prometiste averiguarlo. No te meto prisa. Bueno, un poco sí.","serio","¿Nada nuevo? Vale. Sigo contando contigo."],
   [0,"Igual. Nadie dice nada y todos bajan la vista. Eso también es una respuesta.","enfadado","Igual que ayer. Y que hace diez años."]]},
  {id:"v_teo_padre",tema:"Su padre, Bruno",cita:"mi padre",pregunta:"¿Cómo está tu padre?",si:S=>S.rel("teo")>=1&&S.nivel>=5,v:[
   [S=>S.flags.teo_lampara,"Encendió la lámpara. Nadie pensó que funcionara. Se quedó mirándola y, por una vez, me contó un chiste de la mina. Era malísimo.","sonrie","La enciende al anochecer. Ya me sé tres chistes malos."],
   [0,"Talla cucharas. Tiene la casa llena. Dice que una pierna menos son dos manos más. No sé si es broma.","pensativo","Más cucharas. ¿Quieres una? En serio, llévate una."]]},
  {id:"v_teo_sombras",tema:"Las sombras de la mina",cita:"las sombras",pregunta:"¿Sabes lo de las sombras de la mina?",si:S=>S.mat("catorce")>0,v:[
   [vetaFin,"Ahora la mina está distinta, ¿no? Cuando mi padre esté listo, iremos los dos hasta la entrada. Solo hasta la entrada.","asiente","Hasta la entrada. Cuando él quiera."],
   [0,"Entonces son ellos. Catorce. Una podría ser mi tía Ilse. No me digas si la has visto. O sí. No sé.","triste","Todavía no sé si quiero que me lo digas."]]}],
 mirelle:[
  {id:"v_mirelle_carta",tema:"Sus planes en Aurelia",cita:"mis planes",pregunta:"¿Sigues pensando en irte a Aurelia?",si:S=>S.mia("mirelle_capital"),v:[
   [vetaFin,"Todos hablan de lo que pasó en la mina, y yo estaba aquí. ¡Aquí! Quizá la gran historia no estaba en la capital. No le digas a Corvin que he dicho eso.","pensativo","Sigo pensándolo. Con una maleta hecha y otra deshecha."],
   [S=>S.mio("mirelle_carta"),"Tu carta va en la maleta, encima del vestido bueno. La maleta aún no va a ningún sitio. Detalles.","sonrie","Maleta hecha, carta dentro. Falta un carruaje digno."],
   [S=>S.mio("mirelle_valle"),"Me dijiste que aquí también se puede hacer un nombre. Llevo una semana saludando a la gente. Es agotador.","nervioso","Ya me saludan de vuelta tres personas. Tres."],
   [0,"Por supuesto. En cuanto alguien importante me escriba esa carta. Alguien con gusto.","serio","Mis planes no han cambiado. Mi paciencia, sí."]]},
  {id:"v_mirelle_juncia",tema:"La bruja del Remanso",cita:"la bruja",pregunta:"¿Qué se dice de Madre Juncia?",si:S=>S.fue("ribera_3")||S.vencido("juncia"),v:[
   [S=>S.mio("mirelle_concha"),"Llevo la concha a todas partes. Cuando preguntan, bajo la voz y digo tu nombre. El efecto es magnífico.","rie","La concha sigue causando sensación. De nada."],
   [S=>S.vencido("juncia"),"Una bruja derrotada entre juncos, y tú sin escribir ni un poema. Qué desperdicio.","sorprendido","Sigo esperando ese poema."],
   [0,"¿Has estado allí? ¿Y qué llevaba puesto? Es una pregunta seria: una bruja vestida de junco marca tendencia.","sonrie","Vestida de junco. Sigo dándole vueltas."]]},
  {id:"v_mirelle_vado",tema:"Lo que le gusta del Vado",cita:"este pueblo",pregunta:"Algo te gustará del Vado, ¿no?",si:S=>S.rel("mirelle")>=2,v:[
   [0,"El sauce, al atardecer. Y los bollos de Fenna. Y ya. Si lo repites, lo negaré con mucha elegancia.","sonrie","El sauce y los bollos. La lista no ha crecido. Casi."]]}],
 varo:[
  {id:"v_varo_plaza",tema:"Cómo lo trata el pueblo",cita:"la gente del pueblo",pregunta:"¿Te miran distinto en el pueblo?",si:S=>S.mia("varo_pueblo"),v:[
   [S=>S.mio("varo_plaza"),"Ayer un niño me preguntó si los cuernos pesan. Le dije que solo los lunes. Se rio. Su madre también, un poco.","sonrie","Hoy me saludó el del puesto de la plaza. Por mi nombre."],
   [S=>S.mio("varo_dolido"),"Tú sabrás. Dijiste que tenían razones.","serio","Ya te contesté. No me hagas repetirlo."],
   [0,"Algunos. Fenna me guarda pan sin que se lo pida. Los demás aún miran el suelo.","pensativo","Más o menos igual. Pero el pan sigue llegando."]]},
  {id:"v_varo_driades",tema:"Las dríades marchitas",cita:"las dríades",pregunta:"¿Qué dicen tus libros de las dríades?",si:vioBosque,v:[
   [S=>S.flags.ysolde_semilla_ok,"Los libros dicen que tardan cien años en hablar. La del jardín ya se mueve cuando le leo. Creo que los libros no han conocido a ninguna.","sonrie","Hoy le he leído el capítulo de los ríos. Le gustan los ríos."],
   [0,"Que una dríade es la memoria de su árbol. Si se marchita, el árbol olvida cómo crecer. Me pareció lo más triste de toda la biblioteca.","triste","La memoria de su árbol. No he encontrado nada más."]]},
  {id:"v_varo_sed",tema:"La piedra que bebe",cita:"la piedra que bebe",pregunta:"He visto la piedra sed. ¿Qué más pone en tus libros?",si:vioMina,v:[
   [vetaFin,"He escrito en el margen lo que hicisteis con ella. Es la primera vez que escribo en un libro del templo. Madre Ysolde me ha dado permiso. Creo.","asiente","Mi nota sigue en el margen. Con buena letra."],
   [0,"Una sola línea: «no la despiertes con las manos calientes». Alguien la subrayó dos veces y arrancó la página siguiente.","nervioso","Sigo buscando esa página arrancada. Nada."]]}],
 hagen:[
  {id:"v_hagen_ojos",tema:"Los animales de ojos grises",cita:"los ojos grises",pregunta:"¿Qué hace el gremio con los animales de ojos grises?",si:S=>S.mia("nilo_ojos"),v:[
   [vetaFin,"Informe de esta semana: ninguno. Primera hoja en blanco en tres años. La he guardado.","asiente","Sigue en blanco. Que dure."],
   [S=>vioMina(S),"Aparecen donde la tierra comunica con la mina. Lo sospechaba. Ahora lo sé. No bajes sin compañía.","serio","Lo dicho. La mina. Y no sin compañía."],
   [0,"Los apunto en un mapa. Los puntos suben hacia el norte. No me gusta el norte.","pensativo","Más puntos. Mismo norte."]]},
  {id:"v_hagen_sellos",tema:"El contrabando del Cañaveral",cita:"el contrabando",pregunta:"¿Qué harás con los contrabandistas?",si:vioSellos,v:[
   [S=>S.flags.corvin_hagen,"Registré el almacén de Corvin. Limpio. Demasiado limpio. Nadie barre así por gusto.","serio","Limpio. Pero sigo mirando."],
   [0,"Con pruebas, detenerlos. Sin pruebas, mirarlos mal. Hoy toca mirarlos mal.","serio","Tráeme pruebas y dejo de mirar."]]},
  {id:"v_hagen_ilse",tema:"Su hermana Ilse",cita:"Ilse",pregunta:"¿Cómo era Ilse?",si:S=>S.mia("hagen_verdad")||S.mia("hagen_catorce"),v:[
   [S=>S.mio("hagen_consuelo"),"Mandona. Cantaba mal. Nunca dejó a nadie atrás. Me dijiste que lo de abajo no es ella. Lo repito por las noches. Funciona a veces.","triste","Mandona, y cantaba mal. Gracias por preguntar por ella, no por la mina."],
   [0,"Mandona. Cantaba mal. Nunca dejó a nadie atrás. …Eso es todo.","triste","Ya te lo dije. Cantaba mal. La echo de menos."]]},
  {id:"v_hagen_jonas",tema:"Los mineros de noche",cita:"los mineros",pregunta:"Alguien trabaja de noche en la mina. ¿Lo sabías?",si:pistaJonas,v:[
   [S=>S.flags.corvin_para,"Se acabaron las luces en las Faldas. Has hecho en una tarde lo que yo no pude en un año.","asiente","Sin luces. Buen trabajo."],
   [0,"Vi luces. Pregunté. Todos miraron su jarra. Si vuelves a encontrar algo de Brenn, me lo traes a mí. A nadie más.","enfadado","A mí. A nadie más. ¿Queda claro?"]]}]};

// ---------- 2) opciones de cada vecino ----------
// sin: lo que con esa persona no tiene sentido (rumores, halago). rumor, ti, consejo, ayuda, halago: cómo se lo preguntas a él. tras: qué dice de su secreto cuando ya te lo contó.
// propia: [botón, función(P) → [frase, gesto]]: algo que solo se puede hacer con esa persona. P = {E, S, pj, dia, mes, h, rota(n) = turno 0…n-1 que avanza cada vez que preguntas}.
const lugarDe=esp=>{const id=Object.keys(MAPAS).find(k=>!/^cripta/.test(k)&&(MAPAS[k].spawns||[]).some(s=>s.especie===esp));return id?((ALDEA.zonas.find(z=>z.id===(MAPAS[id].zona||(/^llanos/.test(id)?"llanos":"")))||{}).nombre||MAPAS[id].nombre):""};
const minus=t=>t.charAt(0).toLowerCase()+t.slice(1);
const OPCIONES_NPC={
 lia:{rumor:"¿Algún chisme fresco?",ayuda:"¿Tienes algo para mí fuera del tablón?",tras:"Papá casi me pilla ayer. Le dije que los moratones eran de cargar libros. ¡De cargar libros!",
  propia:["¿Qué pone en mi ficha del gremio?",P=>{const n=((P.E.misiones||{}).hechas||[]).length,j=(P.E.vencidos||[]).filter(e=>P.S.vencido(e)).map(e=>ESPECIES[e].nombre);if(!P.E.gremio)return["Nada, porque no tienes. ¡Eso se arregla en un momento, si te inscribes!","rie"];
   return[`A ver… nivel ${P.pj.nivel}, ${n?n===1?"un encargo cumplido":n+" encargos cumplidos":"ningún encargo cumplido todavía"}.${j.length?` Y en rojo: ${j.join(", ")}. El rojo es bueno. Lo uso muy poco.`:" Queda mucho sitio en blanco. Me gusta el sitio en blanco."}`,j.length?"sonrie":"neutral"]}]},
 tobias:{rumor:"¿Qué cuentan en las mesas?",ayuda:"¿Te falta algo en la cocina?",tras:"A veces le escribo a Clara. No mando las cartas. Pero escribirlas ayuda, que lo sepas.",
  propia:["Cuéntame un chiste",P=>[["¿Qué le dijo una jarra a otra? «Te veo vacía». ¡Ja! …La gente pagaba por esto.","Un enano, un orco y un gnomo entran en mi taberna. Y pagan. ¡Ese es el chiste, que pagan!","¿Por qué los esqueletos no beben? Porque se les sale todo. ¡Ja, ja! Ese es de mi padre.","Un aventurero pide sopa. «Tiene una mosca», dice. «No es una mosca, es una zumbasangre, y usted ya es parte del plato».","Me he quedado sin chistes buenos. Me quedan los de siempre. ¿Empiezo por el de la jarra?"][P.rota(5)],"rie"]]},
 remedios:{rumor:"¿Qué se cuenta en la posada?",ti:"¿Cómo llegó usted a la posada?",ayuda:"¿Le hace falta algo, doña Remedios?",halago:"Da gusto venir a esta casa",tras:"Lo que te confié sigue bien guardado, criatura. Hay cosas que esperan mejor que las personas.",
  propia:["¿Qué ha escrito en la Crónica?",P=>{const l=(P.E.eventos||[]).filter(e=>!/^En el pueblo: /.test(e.texto)).slice(-4);if(!l.length)return["De ti, todavía nada, criatura. La página está limpia y la pluma, afilada.","sonrie"];const e=l[l.length-1-P.rota(l.length)];return[`Escucha: «${e.fecha}. ${e.texto}» Así queda, sin quitar ni poner.`,"asiente"]}]},
 brokk:{sin:["rumores","halago"],ti:"¿Por qué te quedaste en el Vado?",ayuda:"¿Necesitas algo para la forja?",tras:"Hmpf. Sigo forjando de noche. Ya sabes por qué. No me hagas repetirlo.",
  propia:["Échale un ojo a mi arma",P=>{const a=(P.pj.equipo||{}).arma;if(!a||a.tipo==="no")return["¿Los puños? Hmpf. No se oxidan. No se pierden. No me dan de comer, pero los respeto.","asiente"];
   const d=P.pj.nivel-(a.nivel||1),n=minus(a.nombre);if(a.de)return[`¿${a.nombre}? Eso no es tuyo. Devuélvelo entero.`,"serio"];
   return d>=6?[`¿Todavía vas con ${n}? Eso ya no es un arma, es un recuerdo. Busca algo de tu nivel antes de que te falle.`,"enfadado"]:RAR_EQ_BUENA.includes(a.rareza)?[`${a.nombre}. Hmpf. Buen trabajo. No es mío, pero es bueno. No se lo digas a nadie.`,"sorprendido"]:d>=3?[`${a.nombre}. Aguanta. Pero la hoja se queda corta para ti. Piensa en cambiarla pronto.`,"pensativo"]:[`${a.nombre}. Correcta. Límpiala después de cada pelea y no me la traigas con sangre seca.`,"asiente"]}]},
 fenna:{rumor:"¿De qué se habla en la cola del pan?",ayuda:"¿Te traigo algo para el horno?",halago:"¡Qué bien huele siempre aquí!",tras:"Lo del campo sigue entre nosotros, ¿verdad, cielo? Bien. Toma, un bollito por el silencio.",
  propia:["¿Qué hay hoy en el horno?",P=>P.h<5||P.h>=21?["A estas horas, masa madre y sueño. Vuelve cuando cante el gallo, cielo.","pensativo"]:P.h<11?["Hogazas recién hechas. Pon la mano encima, sin tocar. ¿Lo notas? Eso es la mañana.","sonrie"]:histMundo("empanadas")?["Empanadas de jabalí, y no pienso pedir perdón por el olor. Media calle ha venido siguiéndolo.","rie"]:["Pan de la mañana y unos bollos que Pip dice que no ha tocado. Hay cinco. Hice ocho.","rie"]]},
 corvin:{rumor:"¿Qué noticias traen los arrieros?",ti:"¿Cómo acabaste en el Vado?",ayuda:"¿Algún negocio para mí?",tras:"No le has contado a nadie lo de la casa Merlán. Lo sé porque aún me fían. Gracias.",
  propia:["¿Cómo va el negocio?",P=>{const b=TIENDAS.almacen.capital||CAPITAL.aldea,c=((P.E.cajas||{}).almacen||{c:b}).c;return c<b*.4?["Mal, por tu culpa: me has vendido medio valle y la caja tiembla. Dame unos días antes de traer más.","nervioso"]:c>b*1.3?["De maravilla. La mitad de esta caja es tuya. Bueno, era tuya. Esa es la gracia.","rie"]:["Estable. Que en mi oficio es otra forma de decir aburrido.","neutral"]}]},
 ysolde:{sin:["rumores"],ti:"¿Llevas mucho tiempo en el templo?",ayuda:"¿Puedo ayudar en algo, Madre?",halago:"Gracias por lo que haces aquí",tras:"El rey sigue sin contestar. He dejado de esperar la carta y he empezado a esperar a la gente. Va mejor.",
  propia:["¿Cómo están los enfermos?",P=>{const F=P.S.flags;return F.veta_sellada||F.veta_destruida?["Hoy se ha levantado uno que llevaba meses en cama. Ha pedido sopa. Es la mejor oración que he oído este año.","sonrie"]:F.veta_explotada?["Faltan camas. He puesto mantas entre los bancos. Si ves a Corvin, dile que venga a contarlas.","triste"]:P.S.mio("ysolde_fiebre_ok")?["Los paños con tu remedio alivian la ceniza. No curan. Alivian. Hoy me conformo.","pensativo"]:P.dia>=45?["Más que el mes pasado. Vienen de noche, para que nadie los vea. El miedo también es una fiebre.","triste"]:["Unos pocos, y con buen ánimo. Pregunta por ellos otro día: les gusta saber que alguien pregunta.","neutral"]}]},
 urga:{sin:["rumores","halago"],ti:"¿Cómo llegaste aquí?",ayuda:"¿Hay algo que cazar?",tras:"No has contado nada de mi clan. Lo habría notado. Bien.",
  propia:["¿Qué rastros has visto?",P=>{const l=Object.keys(ESPECIES).filter(e=>!ESPECIES[e].jefe&&lugarDe(e)&&Math.abs(ESPECIES[e].nivel-P.pj.nivel)<=2).sort((a,b)=>P.S.mat(a)-P.S.mat(b)||a.localeCompare(b)).slice(0,3);if(!l.length)return["Nada que te dé trabajo. Aquí ya eres tú el rastro que evitan.","sonrie"];
   const e=l[P.rota(l.length)];return[`${lugarDe(e)}. ${ESPECIES[e].nombre}. ${P.S.mat(e)?"Ya sabes cómo se mueve.":"Con eso no has peleado aún. Mira primero, golpea después."}`,"serio"]}]},
 nilo:{rumor:"¿Qué se oye por los caminos?",ti:"¿Siempre has sido granjero?",ayuda:"¿Te echo una mano con el campo?",tras:"Lo de los ojos grises… me alegro de habértelo contado. Pesa menos entre dos.",
  propia:["¿Cómo va el trigo?",P=>[["Recién sembrado. Ahora toca esperar y espantar pájaros.","sonrie"],["Ya asoma. Verde, finito. Como Pip a su edad.","sonrie"],["Crece bien. Si no graniza, si no hay jabalíes, si no hay ratas… crece bien.","pensativo"],["Alto como yo. Tampoco es mucho, pero ya es algo.","rie"],["Es la siega. No siento la espalda. Buena señal: significa que hay trigo.","asiente"],["Trillando. Tengo paja hasta en las orejas.","rie"],["Guardado. Ahora el que madruga no soy yo, son las ratas.","serio"],["El campo descansa. Yo arreglo cercas, que es descansar de pie.","neutral"],["Con esta bruma no veo ni el lindero. Mejor. O peor, no sé.","nervioso"],["Escarcha en los surcos. El trigo de invierno aguanta. Nosotros también.","asiente"],["Todo helado. Me siento junto al horno de Fenna y hago planes.","sonrie"],["Se deshiela. Huele a barro. Es el mejor olor del año.","sonrie"]][P.mes]]},
 pip:{rumor:"¿Te has enterado de algo?",ti:"¿Qué quieres hacer con tu Don?",ayuda:"¿Te traigo algo para la colección?",halago:"¡Esa honda da miedo!",tras:"¡Lo del sueño no se lo cuentes a mamá! Aunque creo que ya lo sabe. Mamá lo sabe todo.",
  propia:["Te cuento mi última pelea",P=>{const r=[...(P.E.registro||[])].reverse().map(x=>/^Vences a (?:(\d+) × )?([^:]+?) en |^Vences a (?:(\d+) × )?([^:]+):/.exec(x.t)).find(Boolean);if(!r)return["¿Todavía no has peleado con nada? ¡Yo tampoco! Somos un equipo.","rie"];const n=+(r[1]||r[3]||1),q=r[2]||r[4];
   return[n>1?`¿${n} a la vez? ¿${n}? ¡Y encima ${q}! Yo habría corrido. Con estilo, pero habría corrido.`:`¿Con ${q}? ¿Y te miró a los ojos? ¿Tenía ojos? ¡Cuéntamelo otra vez desde el principio!`,"sorprendido"]}]},
 teo:{sin:["rumores"],ti:"¿Qué te pasa con la mina?",ayuda:"¿Puedo ayudarte en algo?",halago:"Se te ve más firme con la espada",tras:"Lo de los gritos de mi padre… no se lo había dicho a nadie. Sigue sin saberlo nadie más, ¿no?",
  propia:["Practicar un rato con la espada de madera",P=>P.pj.nivel>=15?["Me has desarmado en un parpadeo. Otra vez. No, en serio: otra vez, más despacio, que quiero ver cómo lo haces.","serio"]:[["Pies separados. Codo bajo. Mi tío lo dice sin levantar la vista del libro. Tú, al menos, miras.","serio"],["¡Ay! Vale, ese lo he visto venir. Lo he visto, pero no me he movido.","sorprendido"],["Hoy he aguantado más que ayer. Lo he contado.","sonrie"]][P.rota(3)]]},
 mirelle:{rumor:"¿Algo digno de contarse?",ti:"¿Cómo es Aurelia?",ayuda:"¿Se te ha antojado algo?",halago:"Hoy estás deslumbrante",tras:"Corvin aún cree que no sé lo de la ruina. Qué tierno. No lo despiertes.",
  propia:["¿Qué tal me ves?",P=>{const q=Object.values(P.pj.equipo||{}).filter(Boolean),b=q.filter(i=>RAR_EQ_BUENA.includes(i.rareza)).length,c=q.find(i=>i.ranura==="cuerpo");return b>=3?["…Vaya. Podrías entrar así en un salón de Aurelia. No digo que te invitaran, pero podrías entrar.","sorprendido"]:b?["Hay una pieza buena ahí debajo de todo lo demás. Sigue por ese camino.","sonrie"]:c?[`¿${c.nombre}, otra vez? Es práctico, supongo. Los sacos de harina también son prácticos.`,"serio"]:["Te falta media ropa. Es una declaración, desde luego.","sorprendido"]}]},
 varo:{sin:["rumores"],ti:"¿Cómo es vivir en el templo?",ayuda:"¿Te consigo algo para tus estudios?",halago:"Me gusta hablar contigo",tras:"Le pregunté a Madre Ysolde por aquella noche. Me cogió la mano y no dijo nada. Pero no la soltó.",
  propia:["¿Qué estás leyendo?",P=>[["Un tratado sobre campanas. Trescientas páginas. La nuestra sale en una nota al pie. Es una nota preciosa.","sonrie"],["Viajes de un cartógrafo que se perdía mucho. Lo admiro: perderse y seguir dibujando.","pensativo"],["Poemas. No me mires así. Son para el jardín.","nervioso"],["Un libro de monstruos. El capítulo de los tiflin lo escribió alguien que no conoció a ninguno. Lo corrijo a lápiz.","serio"],["El mismo de ayer. A veces un libro necesita dos días. Las personas, más.","neutral"]][P.rota(5)]]},
 hagen:{sin:["rumores","halago"],ti:"¿Quién eras antes del gremio?",consejo:"Dame un informe de zona",ayuda:"¿Algún trabajo fuera del tablón?",tras:"Lo de Ilse. …Se agradece que no preguntes más de la cuenta.",
  propia:["¿A qué me enfrento después?",P=>{const V=P.S.vencido,N=P.pj.nivel,l=[["grukk","Grukk. Torre del Vigía. Pega fuerte y no piensa. Pociones y paciencia"],["juncia","Madre Juncia. El Remanso. Veneno y engaños. Antídotos, y fuego o luz"],["corteza","El Viejo Corteza. Corazón del bosque. Lento. Arde bien"],["engendro","Lo que hay en la Veta. No sé qué es. Lleva a todos los que se fíen de ti"]].find(([e])=>!V(e));
   if(!l)return["Nada en este valle te queda grande. Eso me preocupa y me alegra. Más lo segundo.","asiente"];const f=ESPECIES[l[0]].nivel-N;return[`${l[1]}. ${f>3?"Pero hoy no. Te falta mucho camino. Que nadie te empuje.":f>0?"Casi. Un poco más de oficio y hablamos.":"Puedes con ello. Ve, y vuelve."}`,"serio"]}]}};
const RAR_EQ_BUENA=["Raro","Épico","Legendario"];

// ---------- 3) lo que recuerdan ----------
// Vecinos con buena memoria: al verte otro día, retoman lo último que hablasteis ({t} = la cita del tema) o notan que llevas días sin pasar.
const MEMORIA={
 lia:{tema:"—¡Hola! La última vez me preguntaste por {t}. Palabra por palabra, que ya me conoces. ¿Seguimos?",falta:"—¡{n} días sin verte! Exactos. No es que los cuente. Bueno, sí, no puedo evitarlo."},
 remedios:{tema:"—Pasa, criatura. He estado pensando en lo que hablamos de {t}.",falta:"—¡Criatura! {n} días sin saber de ti. Dejé la vela encendida, por si acaso."},
 ysolde:{tema:"—Que la Llama te guarde. Recé por lo que me contaste de {t}.",falta:"—{n} días sin verte por aquí. Me alegra que estés bien, criatura."},
 brokk:{falta:"—Hmpf. {n} días. Pensé que te había comido algo."},
 hagen:{tema:"—Tú. Le he dado vueltas a lo de {t}. Habla.",falta:"—{n} días sin informe. La próxima vez, avisa."},
 pip:{falta:"—¡Por fin! ¡{n} días! ¡Tengo que contarte un montón de cosas! …Ya no me acuerdo de ninguna."},
 teo:{tema:"—Hola. No he dejado de pensar en lo que hablamos de {t}.",falta:"—{n} días fuera. ¿Has ido lejos? Quiero detalles."},
 varo:{tema:"—Hola. Busqué en los libros algo sobre {t}. Luego te cuento, si preguntas.",falta:"—Llevabas {n} días sin venir. Lo noté. Bueno, eso."},
 fenna:{falta:"—¡Cielo! ¡{n} días! ¿Has comido? No has comido. Siéntate."},
 mirelle:{falta:"—Ah, sigues por aquí. {n} días sin una visita. No es que me importe."}};

// Al repetir un tema fijo de la biblioteca (BIB.charlas) que ya te contaron.
const YA_DICHO={lia:"Ya te lo conté, ¡pero me encanta contarlo! ",tobias:"Esta ya te la sabes, pero ahí va. ",brokk:"Hmpf. Segunda vez. Escucha bien. ",ysolde:"Ya hablamos de esto, criatura. No pasa nada. "};

// ---------- 4) sucesos: cada vecino los comenta una vez, la primera vez que habla contigo después ----------
// [clave, condición, {npc: [frase, gesto]}]. Las que dicen «tú» exigen que lo hicieras tú.
const NOVEDADES=[
 ["n_grukk",S=>S.vencido("grukk"),{hagen:["—Grukk ha caído. Me lo dijeron tres personas antes que tú. Buen trabajo. No te relajes.","asiente"],lia:["—¡Grukk! ¡Has vencido a Grukk! Lo he apuntado en rojo. ¡En rojo!","rie"],tobias:["—¡Brindemos! Por quien le quitó la Torre a Grukk. Esta historia no hace falta ni que la exagere. Bueno, un poco.","rie"],corvin:["—El camino de la Torre, abierto. Mis carros te lo agradecen. Yo también, con palabras, que son gratis.","sonrie"],nilo:["—¿Es verdad? ¿Grukk ya no está? Mañana mismo saco el carro.","sorprendido"]}],
 ["n_cripta",S=>S.fue("cripta_3"),{lia:["—Espera. ¿Hay una cripta bajo la Torre? ¿Y no salía en ningún mapa del archivo? Necesito sentarme. Y papel.","sorprendido"],varo:["—Dicen que has bajado bajo la Torre. ¿Había inscripciones? Di que sí.","sorprendido"]}],
 ["n_juncia",S=>S.vencido("juncia"),{ysolde:["—El Remanso está en paz. Gracias, criatura. Hoy he encendido una vela también por ella.","triste"],remedios:["—Así que Madre Juncia ya descansa. Ven, criatura, que te vea entera esa cara de cansancio.","triste"],tobias:["—¡La bruja del Remanso! Tengo la taberna llena de gente que dice que te ayudó. ¿Te ayudó alguien?","rie"],hagen:["—Juncia. Bien hecho. Diez años diciendo a la gente que no fuera allí. Ya puedo callarme.","asiente"]}],
 ["n_nivel10",S=>S.nivel>=10,{hagen:["—Ya no andas como alguien que empieza. Se nota en los pies. Sigue así.","asiente"],brokk:["—Hmpf. Has cambiado. Antes pedías permiso para entrar.","serio"],mirelle:["—La gente dice tu nombre en la plaza. Antes que el mío. Estoy intentando que no me moleste.","serio"],fenna:["—¡Mírate, cielo! El día del rito no levantabas ni una hogaza, y ahora mírate.","sonrie"]}],
 ["n_corteza",S=>S.vencido("corteza"),{urga:["—El Viejo Corteza no se mueve. Fui a mirar. Bien hecho. Limpio.","asiente"],varo:["—El roble del Corazón… leí que tenía seiscientos años. Sé que tenías que hacerlo. Aun así, le he dedicado una página.","triste"],hagen:["—El roble ha caído. Queda la mina. Siempre queda la mina.","serio"],ysolde:["—El bosque ha respirado esta noche. Lo sentí en la Llama.","sonrie"]}],
 ["n_engendro",S=>S.vencido("engendro"),{brokk:["—Anoche no oí a los Catorce. La primera vez en veinte años. No sé qué hiciste ahí abajo. …Gracias.","triste"],lia:["—La campana del templo ha callado y Hagen ha sonreído. ¡Hagen! ¿Qué has hecho?","sorprendido"],teo:["—Bajaste a la Veta y has vuelto. Mi padre quiere estrecharte la mano. Él no pide eso nunca.","asiente"]}],
 ["n_sellada",S=>S.flags.veta_sellada,{corvin:["—Piedra, cera y un sello. Muy pulcro. Mi padre no va a apreciar la artesanía.","triste"],brokk:["—Sellada. Hmpf. Una puerta cerrada es una puerta. Pero dormiré mejor.","asiente"],teo:["—Mi tío puso el sello con sus manos, ¿verdad? Entonces ya ha terminado de verdad.","asiente"],ysolde:["—Duerme, pero no ha muerto. Habrá que enseñar a los hijos de los hijos a no llamar a esa puerta.","pensativo"]}],
 ["n_explotada",S=>S.flags.veta_explotada,{hagen:["—Oigo los picos desde aquí. No tengo nada que decirte. Hoy no.","enfadado"],ysolde:["—He preparado más camas. Ojalá me equivoque.","triste"],tobias:["—Taberna llena de mineros. Pagan bien y no cantan. Antes cantaban.","pensativo"],fenna:["—Hay más pan que hacer y más caras cansadas en la cola. No sé si darte las gracias, cielo.","pensativo"]}],
 ["n_destruida",S=>S.flags.veta_destruida,{hagen:["—Rota. Yo solo quería cerrarla. Tú la terminaste. Ilse habría hecho lo mismo.","triste"],corvin:["—Destruida. Hay clientes caros, y luego estás tú.","enfadado"],brokk:["—El trozo que yo guardaba se partió solo, en su caja. Entonces supe lo que habías hecho.","sorprendido"],teo:["—Dicen que la mina se quedó en silencio. Mi padre lloró. De los buenos.","triste"]}],
 ["n_nivel20",S=>S.nivel>=20,{hagen:["—Novato te llamaba. Retirado queda. No lo repetiré.","asiente"],urga:["—Los lobos se apartan cuando pasas. Lo he visto. Aprende a que no se te suba a la cabeza.","serio"],pip:["—¡Eres una leyenda! Bueno, una leyenda de aquí. ¡Pero de aquí cuenta!","rie"],remedios:["—Este valle ya se te queda pequeño, criatura. Vete cuando quieras, pero vuelve a contármelo.","triste"]}]];

addEventListener("load",()=>console.assert(Object.values(ALDEAS).filter(A=>A.lista).every(A=>Object.keys(A.npcs).every(id=>TEMAS_VIVOS[id]))&&Object.keys(OPCIONES_NPC).every(id=>NPCS[id]),"conversaciones: falta algún vecino")); // al cargar la página: las historias de las otras aldeas añaden temas después
console.assert(new Set(Object.values(TEMAS_VIVOS).flat().map(t=>t.id)).size===Object.values(TEMAS_VIVOS).flat().length,"conversaciones: id de tema repetido");
console.assert(Object.values(TEMAS_VIVOS).flat().every(t=>t.cita&&t.pregunta&&!t.v[t.v.length-1][0]===(t.v[t.v.length-1][0]===0)&&t.v.every(v=>v[1]&&v[3]&&BIB_GESTOS.includes(v[2]))),"conversaciones: tema incompleto");
