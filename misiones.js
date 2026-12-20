// Misiones e interacciones de las zonas de la fase 2 (Ribera, Bosque, Faldas, Mina Honda). Todo en el motor, sin IA.
// 1) Avisos nuevos del tablón del gremio (salen cuando tu nivel se acerca al del aviso).
// 2) Historias de los NPC ligadas a las zonas nuevas, con decisiones y encargos.
// 3) La piedra sed: tras vencer al Engendro, decides en La Veta (sellar, explotar o destruir). Trama secundaria aprobada el 14-12-2026.
// 4) Cosas que se pueden mirar, recoger o tocar en los mapas nuevos (lo resuelve el bucle del juego con usarZona).
{
// ---------- 1) tablón: XP = K × 3N, oro = K × 2V(N), igual que los demás avisos ----------
MISIONES.push(
 // Encargos de entrega sin combate (T30): llegan al tablón con el tiempo, como los demás.
 {id:"e_guiso",titulo:"Guiso de jabalí",nivel:2,K:1,plazo:6,entrega:"carne_jabali",n:3,pide:"tobias",desc:"Tobías quiere preparar un guiso de jabalí para el sábado. Trae 3 piezas de carne al gremio."},
 {id:"e_mangos",titulo:"Colmillos para mangos",nivel:2,K:2,plazo:8,entrega:"colmillo_cornudo",n:2,pide:"brokk",desc:"Brokk necesita 2 colmillos de jabalí cornudo para unos mangos de herramienta. Trae 2 al gremio."},
 {id:"e_trofeos",titulo:"Para la colección de Pip",nivel:1,K:1,plazo:9,entrega:"cola_rata",n:3,pide:"pip",desc:"Pip colecciona trofeos y quiere 3 colas de rata. No preguntes para qué."},
 // T30 + T80: encargos de entrega sin pelear. Se cumplen recogiendo cosas del mapa (zarzas de los Llanos), no con botín de monstruos.
 {id:"e_moras",titulo:"Moras para la tarta",nivel:1,K:1,plazo:6,entrega:"moras",n:4,pide:"fenna",desc:"Fenna quiere hornear una tarta de moras y no tiene tiempo de ir a por ellas. Cógelas de las zarzas de los Llanos de Trigoalto (una vez al día cada zarza). Trae 4."},
 {id:"e_ruda",titulo:"Ruda para Madre Ysolde",nivel:2,K:1,plazo:8,entrega:"ruda_silvestre",n:3,pide:"ysolde",desc:"A Madre Ysolde se le acabó la ruda para sus cataplasmas. Crece silvestre entre las zarzas de los Llanos. Trae 3."},
 {id:"z_sapos",titulo:"Sapos en el Puente de Piedra",nivel:4,K:1,plazo:6,esp:"sapo",n:4,pide:"corvin",zona:"ribera",desc:"Los sapos gigantes del Puente de Piedra (Ribera del Serena, al este del pueblo) asustan a las mulas de los carros. Corvin pide abatir 4."},
 {id:"z_cangrejo",titulo:"Cangrejo para el guiso",nivel:5,K:1,plazo:7,entrega:"carne_cangrejo",n:3,pide:"tobias",zona:"ribera",desc:"Tobías quiere un guiso de río para llenar el Sauce Torcido. Trae 3 piezas de carne de cangrejo de la Ribera."},
 {id:"z_contra",titulo:"El campamento del Cañaveral",nivel:6,K:2,plazo:8,esp:"contrabandista",n:4,pide:"hagen",zona:"ribera",desc:"Contrabandistas acampan en el Cañaveral, al noreste de la Ribera. Hagen quiere que el camino vuelva a ser seguro: abate 4."},
 {id:"z_ahogados",titulo:"Los que no descansan",nivel:7,K:2,plazo:8,esp:"ahogado",n:3,pide:"ysolde",zona:"ribera",desc:"En el Remanso hay ahogados que salen del agua. Madre Ysolde pide que les des descanso: 3."},
 {id:"z_juncia",titulo:"La bruja del Remanso",nivel:9,K:4,plazo:12,esp:"juncia",n:1,pide:"lia",zona:"ribera",desc:"Madre Juncia vive entre los juncos del Remanso, al norte del Cañaveral. Peligro: es un jefe y no se puede huir de ella."},
 {id:"z_seda",titulo:"Seda para las mantas",nivel:8,K:1,plazo:8,entrega:"seda",n:4,pide:"remedios",zona:"bosque",desc:"Doña Remedios quiere hilo fuerte para las mantas del invierno. Trae 4 de seda de araña del Bosque Hondaverde (al oeste del pueblo)."},
 {id:"z_huargo",titulo:"El huargo de la Linde",nivel:10,K:3,plazo:9,esp:"huargo",n:1,pide:"nilo",zona:"bosque",desc:"Un huargo baja de noche de la Linde del bosque y se lleva ovejas. Nilo pide acabar con él. Ojo: al quedar herido aúlla y llama a la manada."},
 {id:"z_savia",titulo:"Savia ambarina",nivel:11,K:2,plazo:9,entrega:"savia",n:2,pide:"ysolde",zona:"bosque",desc:"Madre Ysolde quiere savia de dríade para sus remedios. Las dríades marchitas viven en la Espesura y el Corazón del bosque. Trae 2."},
 {id:"z_plumon",titulo:"Plumón para Aurelia",nivel:10,K:2,plazo:10,entrega:"plumon",n:3,pide:"mirelle",zona:"bosque",desc:"Mirelle quiere un abrigo digno de la capital. Trae 3 de plumón de osobúho de la Espesura."},
 {id:"z_corteza",titulo:"El Viejo Corteza",nivel:13,K:4,plazo:14,esp:"corteza",n:1,pide:"urga",zona:"bosque",desc:"En el Corazón del bosque, un roble viejo se mueve y bebe de la tierra. Urga dice que no es un árbol. Peligro: es un jefe y no se puede huir de él."},
 {id:"z_arpias",titulo:"Arpías en el Sendero",nivel:12,K:2,plazo:9,esp:"arpia",n:3,pide:"corvin",zona:"faldas",desc:"Las arpías de las Faldas (al norte de los Llanos) duermen a los arrieros con su canto. Corvin pide abatir 3."},
 {id:"z_gnolls",titulo:"Partida de gnolls",nivel:13,K:2,plazo:9,esp:"gnoll",n:6,pide:"hagen",zona:"faldas",desc:"Una partida de gnolls ronda las Faldas de los Dientes Grises. Hagen quiere 6 menos antes de que bajen a los Llanos."},
 {id:"z_polvo",titulo:"Polvo de gárgola",nivel:14,K:2,plazo:10,entrega:"polvo_piedra",n:4,pide:"brokk",zona:"faldas",desc:"Brokk dice que el polvo de gárgola templa el acero mejor que la arena. Trae 4 del Pedregal de la Mina."},
 {id:"z_ogro",titulo:"El ogro del Pedregal",nivel:15,K:3,plazo:10,esp:"ogro",n:1,pide:"teo",zona:"faldas",desc:"Un ogro cierra el paso a la Mina Honda en el Pedregal. Teo quiere ver la mina con sus ojos y pide que alguien lo quite de en medio."},
 {id:"z_escarbador",titulo:"Escarbadores en las Galerías",nivel:17,K:3,plazo:10,esp:"escarbador",n:2,pide:"corvin",zona:"mina",desc:"Algo cava bajo las Galerías de la Mina Honda y ataca desde abajo. Corvin paga por 2 escarbadores muertos."},
 {id:"z_catorce",titulo:"Los Catorce",nivel:17,K:3,plazo:12,esp:"catorce",n:8,pide:"hagen",zona:"mina",desc:"Sombras de mineros vagan por la Mina Honda. Hagen pide darles descanso: 8. No dice por qué le importa tanto."},
 {id:"z_engendro",titulo:"Lo que duerme en la Veta",nivel:20,K:5,plazo:16,esp:"engendro",n:1,pide:"hagen",zona:"mina",desc:"En lo más hondo de la Mina Honda, La Veta, algo de piedra sed respira. Es el enemigo más duro del valle: ve con nivel 20 y bien preparado. No se puede huir."});
// Un aviso sale cuando tu nivel está entre 8 por encima y 2 por debajo del suyo; el de un jefe ya vencido no vuelve a salir.
tablonApto=m=>{const p=window.pjTablon&&window.pjTablon();if(!p)return true;
 if(ESPECIES[m.esp]&&ESPECIES[m.esp].jefe&&(p.vencidos||[]).includes(m.esp))return false;return m.nivel<=p.nivel+2&&m.nivel>=p.nivel-8};

// ---------- objetos nuevos ----------
Object.assign(OBJ,{seta_bosque:{nombre:"Seta de Hondaverde",icono:"racion",precio:3,vida:12,d:"Cura 12 de Vida"},
 moras:{nombre:"Moras de los Llanos",icono:"racion",precio:2,vida:8,d:"Cura 8 de Vida"},
 ruda_silvestre:{nombre:"Ruda silvestre",icono:"antidoto",precio:4,quita:["Veneno"],d:"Quita Veneno"}}); // T80: cosas que se recogen en el mapa

// ---------- lo que cambia en el pueblo ----------
Object.assign(MUNDO,{
 remedios_anillo:"Doña Remedios lleva al cuello el anillo que le trajiste del Remanso.",
 jardin_templo:"En el jardín del templo brota una semilla de dríade.",
 veta_sellada:"La Veta de la Mina Honda está sellada con piedra y la bendición de Aurel.",
 veta_explotada:"La Casa Merlán saca piedra sed de la Mina Honda. El pueblo tiene trabajo… y miedo.",
 veta_destruida:"El corazón de la Veta está roto. La piedra sed de la Mina Honda ya no late."});
MUNDO_SALUDO.push(
 ["remedios_anillo","remedios","—Criatura, pasa. Mira: todavía brilla. Lo limpio cada mañana."],
 ["veta_sellada","hagen","—Sellada. Ilse descansaría tranquila. Gracias."],
 ["veta_explotada","corvin","—¡Mi socio! La casa Merlán vuelve a respirar gracias a ti."],
 ["veta_destruida","ysolde","—Desde que rompiste la Veta, la ceniza no ha vuelto a ninguna piel."],
 ["urga_trofeo","urga","—Mi padre ya sabe que estoy viva. Y que aquí no estoy sola."],
 ["teo_lampara","teo","—Mi padre dejó la lámpara en la mesa. La mira todas las noches."]);

// ---------- 2) historias ligadas a las zonas nuevas ----------
// S.vencido(esp) y S.tiene(id) los añade el juego. Efectos nuevos: quitar[obj,n] (lo entrega si lo tienes) y xp.
const venc=(S,e)=>!!(S.vencido&&S.vencido(e)),tiene=(S,id,n=1)=>!!(S.tiene&&S.tiene(id)>=n);
HISTORIAS.push(
 {id:"corvin_canaveral",npc:"corvin",arco:"ribera",tema:"Corvin quiere saber del Cañaveral",
  c:S=>S.mat("contrabandista")>=2&&S.rel("corvin")>=0,
  esc:{inicio:{dice:"Me cuentan que has tenido un encuentro con la gente del Cañaveral. Cosas que pasan. Esos sellos que llevan… no son de la casa Merlán, por si alguien pregunta. Aunque se parezcan bastante.",accion:"Corvin ordena una balanza que ya estaba ordenada.",gesto:"sonrie",
    op:[["Esos sellos son tuyos, Corvin",{rel:[["corvin",-1,"Le dijo a la cara que los contrabandistas llevan su sello"]],flag:"corvin_sellos"},"sellos"],
     ["Encontré tu sello en sus cajas",{rel:[["corvin",-1,"Le enseñó el sello Merlán de las cajas del Cañaveral"]],flag:"corvin_sellos"},"sellos",S=>!!S.flags.cajas_sello],
     ["No es asunto mío",{rel:[["corvin",1,"No preguntó por los sellos del Cañaveral"]],oro:25},"silencio"],
     ["Se lo contaré a Hagen",{rel:[["corvin",-2,"Amenazó con contarle a Hagen lo del Cañaveral"],["hagen",1,"Le avisó de los sellos del Cañaveral"]],flag:"corvin_hagen"},"hagen"]]},
   sellos:{dice:"Digamos que la casa Merlán tiene parientes pobres. Yo no los mando. Pero tampoco los echo. Ahí lo tienes, sin adornos.",gesto:"serio",fin:1},
   silencio:{dice:"Me gusta la gente práctica. Toma, por las molestias del camino. No es un soborno: es un… gasto de viaje.",accion:"Deja unas monedas en el mostrador.",gesto:"sonrie",fin:1},
   hagen:{dice:"Hagen ya me odia gratis. Haz lo que creas justo. Yo haré números.",gesto:"enfadado",fin:1}}},
 {id:"remedios_anillo",npc:"remedios",arco:"ribera",usaEnc:1,tema:"Doña Remedios quiere preguntarte por el río",
  c:S=>S.mat("ahogado")>=2&&S.rel("remedios")>=1,
  esc:{inicio:{dice:"Dicen que en el Remanso salen del agua los que se llevó el Serena. Mi Anselmo se ahogó allí hace cuarenta inviernos, criatura. Llevaba un anillo de hierro con una vela grabada. Si lo vieras… no te pido que lo busques. Pero si lo vieras.",accion:"Doña Remedios deja la aguja quieta en el regazo.",gesto:"triste",
    op:[["Lo buscaré en el Remanso",{rel:[["remedios",2,"Prometió buscar el anillo de Anselmo en el Remanso"]],enc:{meta:"entregar",material:"anillo_herrumbre",cantidad:1,K:2,titulo:"El anillo de Anselmo",objetivo:"Doña Remedios cree que un ahogado del Remanso lleva el anillo de su esposo. Trae un anillo herrumbroso."}},"si"],
     ["Mejor deje descansar al río",{rel:[["remedios",0,"Le aconsejó dejar el pasado en el río"]]},"no"]]},
   si:{dice:"Ay, criatura. Que Aurel te guíe los pies y te tape la nariz, que esos pobres huelen a lodo.",gesto:"sonrie",fin:1},
   no:{dice:"Tienes razón. El río da y el río quita. Pero la vela sigue en la ventana, por si acaso.",gesto:"neutral",fin:1}},
  alCumplir:{rel:[["remedios",2,"Le trajo un anillo del Remanso; ella dice que es el de Anselmo"]],mundo:"remedios_anillo",dar:["pocion",2],evento:"Doña Remedios recuperó el anillo de su esposo Anselmo."}},
 {id:"pip_remanso",npc:"pip",arco:"ribera",busca:1,tema:"Pip ha oído lo de la bruja",aviso:"Pip te busca corriendo: ha oído lo de Madre Juncia.",
  c:S=>venc(S,"juncia")&&S.rel("pip")>=0,
  esc:{inicio:{dice:"¡Dicen que venciste a la bruja del Remanso! Mamá dice que no me acerque al río. Pero si tú fuiste… ¿me enseñas? Aunque sea a lanzar mejor la honda.",accion:"Pip da saltitos de puntillas.",gesto:"rie",
    op:[["Practiquemos en la plaza",{rel:[["pip",2,"Le enseñó a lanzar con la honda en la plaza"],["fenna",1,"Entrenó a Pip sin sacarlo del pueblo"]],flag:"pip_entrena"},"plaza"],
     ["Tu madre tiene razón",{rel:[["pip",-1,"Le dijo que hiciera caso a su madre"],["fenna",1,"Le dijo a Pip que no fuera al río"]]},"madre"]]},
   plaza:{dice:"¡Le di al cubo tres veces seguidas! Bueno, dos. Dos y media. ¡Gracias!",gesto:"rie",fin:1},
   madre:{dice:"Ya… siempre la tiene. Qué rabia.",gesto:"triste",fin:1}}},
 {id:"urga_huargo",npc:"urga",arco:"bosque",usaEnc:1,tema:"Urga pregunta por el huargo",
  c:S=>S.mat("huargo")>=1&&S.rel("urga")>=2,
  esc:{inicio:{dice:"Mataste un huargo. En mi tierra eso se cuenta. Los huargos bajan del norte cuando el invierno aprieta. Si me traes un colmillo, lo mando con un arriero a mi padre. Que sepa que estoy viva. Y que no me escondo.",accion:"Urga pasa el pulgar por el filo del hacha.",gesto:"serio",
    op:[["Te traeré el colmillo",{rel:[["urga",2,"Aceptó traerle un colmillo de huargo para su padre"]],enc:{meta:"entregar",material:"colmillo_huargo",cantidad:1,K:2,titulo:"Un colmillo para el norte",objetivo:"Urga quiere mandar un colmillo de huargo a su padre, en las Estepas Grises. Tráeselo."}},"si"],
     ["¿No es peligroso que sepan dónde estás?",{rel:[["urga",1,"Se preocupó por que su clan supiera dónde está"]],flag:"urga_duda"},"duda"]]},
   si:{dice:"Bien. Un colmillo dice más que una carta. Mi padre no sabe leer, de todos modos.",gesto:"sonrie",fin:1},
   duda:{dice:"Sí. Pero estoy cansada de mirar hacia atrás. Piénsalo, y si quieres, tráemelo.",gesto:"pensativo",fin:1}},
  alCumplir:{rel:[["urga",2,"Le trajo el colmillo de huargo para su padre"]],flag:"urga_trofeo",evento:"Urga mandó un colmillo de huargo a su clan del norte."}},
 {id:"ysolde_semilla",npc:"ysolde",arco:"bosque",usaEnc:1,tema:"Madre Ysolde pregunta por las dríades",
  c:S=>S.mat("driade")>=2&&S.rel("ysolde")>=1,
  esc:{inicio:{dice:"Las dríades del Hondaverde se marchitan. No son malas: son el bosque, enfermo. Si me traes una de sus semillas, la plantaré junto a la Llama Quieta. Quiero saber si la tierra del templo la cura… o si la enferma.",accion:"Ysolde mira por la ventana hacia el oeste.",gesto:"serio",
    op:[["Le traeré una semilla",{rel:[["ysolde",2,"Aceptó traerle una semilla de dríade"]],enc:{meta:"entregar",material:"semilla_driade",cantidad:1,K:2,titulo:"Una semilla para el templo",objetivo:"Madre Ysolde quiere plantar una semilla de dríade junto a la Llama Quieta. Tráesela."}},"si"],
     ["Las mato porque me atacan, Madre",{rel:[["ysolde",0,"Le dijo que las dríades le atacan"]]},"no"]]},
   si:{dice:"La Llama Quieta no juzga, criatura. Solo alumbra. Veremos qué nos enseña.",gesto:"asiente",fin:1},
   no:{dice:"Lo sé. A veces hay que defenderse de lo que sufre. Que no se te endurezca el corazón.",gesto:"triste",fin:1}},
  alCumplir:{rel:[["ysolde",2,"Le trajo una semilla de dríade para el jardín del templo"],["varo",1,"Plantó con Ysolde la semilla de dríade"]],mundo:"jardin_templo",evento:"Madre Ysolde plantó una semilla de dríade en el jardín del templo."}},
 {id:"brokk_corazon",npc:"brokk",arco:"bosque",busca:1,tema:"Brokk ha oído lo del Viejo Corteza",aviso:"Brokk manda recado: quiere ver lo que sacaste del Viejo Corteza.",
  c:S=>venc(S,"corteza")&&S.rel("brokk")>=1,
  esc:{inicio:{dice:"Hmpf. Así que el roble que andaba era verdad. Si guardaste su corazón, dámelo. Haré mangos que no se rompen nunca. Te pago bien. O quédatelo, y que te dé suerte.",accion:"Brokk extiende la mano, manchada de hollín.",gesto:"serio",
    op:[["Tómalo (Corazón de roble, 120 cobres)",{rel:[["brokk",3,"Le vendió el corazón del Viejo Corteza"]],quitar:["corazon_roble",1],oro:120},"vende",S=>tiene(S,"corazon_roble")],
     ["Regálaselo",{rel:[["brokk",5,"Le regaló el corazón del Viejo Corteza"]],quitar:["corazon_roble",1]},"regalo",S=>tiene(S,"corazon_roble")],
     ["Ya no lo tengo",{},"no",S=>!tiene(S,"corazon_roble")],
     ["Me lo quedo",{rel:[["brokk",0,"Se quedó el corazón del Viejo Corteza"]]},"no",S=>tiene(S,"corazon_roble")]]},
   vende:{dice:"Trato justo. El acero no miente, y la madera buena tampoco.",gesto:"asiente",fin:1},
   regalo:{dice:"…Hmpf. Nadie me regala nada desde hace veinte años. No me mires así. Gracias.",gesto:"sonrie",fin:1},
   no:{dice:"Hmpf. Cosas que pasan. El bosque tiene más robles.",gesto:"neutral",fin:1}}},
 {id:"mirelle_juncia",npc:"mirelle",arco:"ribera",tema:"Mirelle quiere algo para presumir",
  c:S=>venc(S,"juncia")&&S.rel("mirelle")>=1,
  esc:{inicio:{dice:"Una concha blanca de la bruja del Remanso… En Aurelia pagarían por algo así solo por la historia. Yo la llevaría al cuello, y diría tu nombre al contarla. ¿Me la das?",accion:"Mirelle juega con un mechón, sin mirarte del todo.",gesto:"sonrie",
    op:[["Toma, es tuya",{rel:[["mirelle",3,"Le regaló la concha blanca de Madre Juncia"]],quitar:["concha_blanca",1],flag:"mirelle_concha"},"si",S=>tiene(S,"concha_blanca")],
     ["Primero hazte tu propio nombre",{rel:[["mirelle",-1,"Le dijo que se ganara su propio nombre"]]},"no"],
     ["Ya no la tengo",{},"sin",S=>!tiene(S,"concha_blanca")]]},
   si:{dice:"…Es más bonita de lo que pensaba. Diré tu nombre bien alto. Bueno, después del mío.",gesto:"rie",fin:1},
   no:{dice:"Qué poco romántico. Ya verás cuando tenga mi propia historia.",gesto:"enfadado",fin:1},
   sin:{dice:"Una pena. Habría quedado divina.",gesto:"neutral",fin:1}}},
 {id:"teo_lampara",npc:"teo",arco:"derrumbe",usaEnc:1,tema:"Teo quiere algo de la mina",
  c:S=>S.nivel>=15&&S.rel("teo")>=2&&(S.flags.teo_promesa||S.flags.teo_pregunta||S.flags.teo_sabe||S.flags.teo_espera),
  esc:{inicio:{dice:"Has bajado a las Faldas. Mi padre trabajaba en las Galerías cuando se hundieron. Dice que dejó allí su lámpara. Es una tontería… pero si la encuentras, o una parecida, tráela. Él no puede volver a bajar.",accion:"Teo habla bajito, mirando el suelo.",gesto:"serio",
    op:[["Te traeré una lámpara de la mina",{rel:[["teo",2,"Prometió traerle una lámpara de las Galerías para su padre"]],enc:{meta:"entregar",material:"lampara_apagada",cantidad:1,K:3,titulo:"La lámpara de Bruno",objetivo:"Teo quiere una lámpara de las Galerías de la Mina Honda para su padre Bruno. Las sombras de mineros las llevan."}},"si"],
     ["La mina no es sitio para recuerdos",{rel:[["teo",-1,"Le dijo que la mina no es sitio para recuerdos"]]},"no"]]},
   si:{dice:"Gracias. No le digas nada a mi tío. Todavía no.",gesto:"asiente",fin:1},
   no:{dice:"Para ti no. Para él, quizá sí.",gesto:"enfadado",fin:1}},
  alCumplir:{rel:[["teo",3,"Le trajo una lámpara de la mina para su padre"],["hagen",1,"Le llevó a Bruno una lámpara de las Galerías"]],flag:"teo_lampara",evento:"Teo le llevó a su padre una lámpara de las Galerías de la Mina Honda."}},
 {id:"hagen_catorce",npc:"hagen",arco:"mina",tema:"Hagen pregunta por las sombras",
  c:S=>S.mat("catorce")>=4&&S.rel("hagen")>=2,
  esc:{inicio:{dice:"Has visto las sombras de la mina. Fueron catorce los que no salieron en el 392. Catorce nombres en la pared del gremio. Si las ves otra vez… ¿alguna llevaba un pañuelo rojo al cuello?",accion:"Hagen aprieta el bastón hasta que le blanquean los nudillos.",gesto:"serio",
    op:[["Sí. Creo que sí",{rel:[["hagen",1,"Le dijo que vio una sombra con pañuelo rojo"]],flag:"hagen_panuelo"},"si"],
     ["No lo sé, Hagen",{rel:[["hagen",1,"Le respondió con honestidad sobre las sombras"]]},"nose"],
     ["Las sombras no son la gente que fue",{rel:[["hagen",2,"Le dijo que las sombras no son quienes murieron"]],flag:"hagen_consuelo"},"consuelo"]]},
   si:{dice:"Ilse llevaba uno. Siempre. …Bien. Ya está. Vuelve a lo tuyo.",gesto:"triste",fin:1},
   nose:{dice:"Mejor. Hay cosas que no conviene saber dos veces.",gesto:"serio",fin:1},
   consuelo:{dice:"…Puede ser. Lo que se quedó allá abajo es la mina, no ellos. Quiero creerlo.",gesto:"pensativo",fin:1}}},
 {id:"corvin_jonas",npc:"corvin",arco:"mina",tema:"Tienes algo que preguntarle a Corvin",
  c:S=>!!S.flags.jonas_pista&&S.rel("corvin")>=-4,
  esc:{inicio:{dice:"Esa cara la conozco: es la de alguien que trae una pregunta incómoda. Adelante.",accion:"Corvin deja la pluma.",gesto:"serio",
    op:[["Jonás Brenn trabajaba para ti en la mina",{rel:[["corvin",-1,"Le habló de la nota de Jonás Brenn"]]},"jonas"],
     ["Nada. Solo pasaba",{},"nada"]]},
   jonas:{dice:"…Sí. Le pagaba el triple por bajar de noche. Cuando no volvió, me dije que se habría ido con el dinero. Es más fácil sumar que pensar. ¿Qué quieres que haga?",gesto:"triste",
    op:[["Que dejes de mandar gente abajo",{rel:[["corvin",1,"Le pidió que no mandara más mineros a la mina"],["hagen",1,"Paró a los mineros de Corvin"]],flag:"corvin_para"},"para"],
     ["Que pagues a su familia",{rel:[["corvin",0,"Le pidió que pagara a la familia de Jonás"],["remedios",1,"Logró que Corvin pagara a la familia de Jonás"]],flag:"corvin_paga"},"paga"],
     ["Que me pagues a mí por callar",{rel:[["corvin",1,"Le cobró por callar lo de Jonás"],["hagen",-2,"Calló lo de Jonás por dinero"]],oro:80,flag:"corvin_calla"},"calla"]]},
   para:{dice:"Hecho. Por ahora. Si la Veta se resuelve, volveremos a hablar de negocios.",gesto:"asiente",fin:1},
   paga:{dice:"Su madre vive en los Llanos. Le mandaré el jornal de un año. No arregla nada, pero suma algo.",gesto:"pensativo",fin:1},
   calla:{dice:"Ochenta cobres. Pensé que valías más. O menos. Aquí tienes.",gesto:"sonrie",fin:1},
   nada:{dice:"Como quieras. Mi puerta está abierta. Mi caja, menos.",gesto:"sonrie",fin:1}}},
 // La piedra sed: tras vencer al Engendro, Hagen te pide decidir qué hacer con la Veta.
 {id:"veta_decidir",npc:"hagen",arco:"mina",busca:1,tema:"Hagen tiene que hablarte de la Veta",aviso:"Hagen te manda llamar al gremio: es sobre la Mina Honda.",
  c:S=>venc(S,"engendro"),
  esc:{inicio:{dice:"El Engendro ha caído. Lo sé porque la campana del templo dejó de vibrar sola. Pero la Veta sigue ahí, latiendo. Corvin quiere sacarla y venderla. Ysolde quiere romperla. Yo quiero sellarla para siempre. Tú bajaste. Decide tú en La Veta: te seguiré.",accion:"Hagen deja sobre el mostrador un sello de cera del gremio.",gesto:"serio",
    op:[["Lo pensaré allá abajo",{rel:[["hagen",1,"Aceptó decidir qué hacer con la Veta"]],flag:"veta_pendiente"},"fin"],
     ["¿Por qué no decides tú?",{rel:[["hagen",0,"Le preguntó por qué no decidía él"]],flag:"veta_pendiente"},"porque"]]},
   fin:{dice:"Toca uno de los cristales grandes de La Veta cuando estés listo. Lo que elijas, el pueblo lo vivirá.",gesto:"asiente",fin:1},
   porque:{dice:"Porque yo ya decidí una vez en esa mina. Y salió mal. Toca un cristal grande de La Veta cuando estés listo.",gesto:"triste",fin:1}}},
 {id:"veta_corvin",npc:"corvin",arco:"mina",tema:"Corvin quiere hablar de la Veta",
  c:S=>!!(S.flags.veta_sellada||S.flags.veta_destruida||S.flags.veta_explotada),
  esc:{inicio:{dice:"Me he enterado de lo que hiciste en La Veta. Supongo que esperas que diga algo.",accion:"Corvin cierra el libro de cuentas despacio.",gesto:"serio",
    op:[["Hice lo que creí justo",{rel:[["corvin",0,"Defendió lo que hizo en La Veta"]]},"justo"],
     ["Y tú, ¿qué harás ahora?",{rel:[["corvin",1,"Le preguntó qué haría ahora"]]},"ahora"]]},
   justo:{dice:"Todos creemos eso. Yo también, cuando hago números. Que te vaya bien.",gesto:"neutral",fin:1},
   ahora:{dice:"Lo que hago siempre: buscar otra salida. La casa Merlán no se hunde por una mina. Bueno… casi.",gesto:"pensativo",fin:1}}});

// ---------- 4) lo que se puede tocar en los mapas nuevos ----------
// u: tipo de uso que resuelve el juego (usarZona). Sin u, solo se lee el texto.
const TOCAR={
 ribera_1:{barca:{texto:"Una barca varada con el casco remendado. Alguien la usa para cruzar el Serena de noche."},redes:{texto:"Redes de pesca tendidas a secar.",u:"redes"}},
 ribera_2:{cajas:{texto:"Cajas sin marca, clavadas a toda prisa. Huelen a pimienta y a pólvora.",u:"cajas_contra"},barril:{texto:"Un barril con el sello medio raspado de una casa mercante."},barca:{texto:"La barca de los contrabandistas, con un farol tapado con tela."},redes:{texto:"Redes de pesca tendidas a secar.",u:"redes"}},
 ribera_3:{juncos:{texto:"Juncos espesos junto al agua negra. Entre los tallos, algo brilla.",u:"perla"}},
 bosque_1:{setas:{texto:"Setas de Hondaverde.",u:"setas"},tronco_caido:{texto:"Un tronco caído y hueco.",u:"tronco"},tocon:{texto:"Un tocón cortado a hacha. Urga deja marcas así."}},
 bosque_2:{setas:{texto:"Setas de Hondaverde.",u:"setas"},tronco_caido:{texto:"Un tronco caído, cubierto de musgo."},tocon:{texto:"Un tocón viejo, con la madera gris por dentro."}},
 bosque_3:{setas:{texto:"Setas de Hondaverde.",u:"setas"},roble:{texto:"El roble más viejo del Corazón del bosque. Sus raíces se hunden hacia el este, hacia las montañas."}},
 faldas_2:{vagoneta:{texto:"Una vagoneta con ruedas nuevas sobre vías viejas. Alguien ha sacado piedra hace poco.",u:"vagoneta_faldas"},entrada_mina:{texto:"La boca de la Mina Honda. Huele a hierro y a algo dulce, como fruta pasada."}},
 mina_1:{cristal_sed:{texto:"Un cristal gris que late despacio. Al acercar la mano notas sed.",u:"cristal"},vagoneta:{texto:"Una vagoneta volcada.",u:"vagoneta_mina"}},
 mina_2:{cristal_sed:{texto:"Un cristal grande de piedra sed. Late al ritmo de tu corazón.",u:"veta"}}};
const decorarTocar=()=>{for(const k in TOCAR)(MAPAS[k]&&MAPAS[k].objs||[]).forEach(o=>{const t=TOCAR[k][o.tipo];if(t&&!o.texto){o.texto=t.texto;if(t.u)o.usar=t.u}})};decorarTocar();

// ---------- T80: cosas para recoger en el mapa y tesoros escondidos (Llanos de Trigoalto) ----------
// Recogibles: algunas zarzas de cada Llanos dan moras o ruda silvestre, una vez al día cada una (vuelven a crecer). Sirven para comer, curarse y para los encargos de entrega sin pelear.
// Hallazgos: algunas rocas esconden algo, una sola vez. Sin pista visible: solo se revelan tras el rumor de un aldeano.
{const RECOGER={moras:{id:"moras",n:2,vacio:"Ya cogiste las moras maduras; mañana habrá más."},ruda:{id:"ruda_silvestre",n:1,vacio:"Ya cortaste la ruda de aquí; volverá a brotar."}};
 const HALLAZGOS={
  "llanos_1:3,9":{txt:"Bajo la piedra, envuelto en un trapo, alguien escondió unas monedas y vendas.",cobre:30,items:[["vendas",2]]},
  "llanos_2:4,26":{txt:"Detrás de la roca hay un hatillo de cuero seco: un trabajador lo dejó aquí y no volvió a por él.",cobre:45,items:[["pocion_menor",1]]},
  "llanos_2:33,4":{txt:"La tierra bajo la roca está removida. Dentro de un frasco hay un caldo todavía tibio.",cobre:20,items:[["tonico_ene_menor",1]]},
  "llanos_3:30,25":{txt:"Entre la roca y el suelo asoma una bolsita: alguien guardó aquí su paga y un antídoto, por si acaso.",cobre:60,items:[["antidoto",1]]}};
 const ZARZAS=[["moras","Zarzas con moras maduras."],["moras","Zarzas con moras maduras."],["moras","Zarzas con moras maduras."],["ruda","Entre las zarzas crece ruda silvestre."],["ruda","Entre las zarzas crece ruda silvestre."]];
 const decorarLlanos=()=>["llanos_1","llanos_2","llanos_3"].forEach(id=>{const M=MAPAS[id];if(!M)return;
  M.objs.filter(o=>o.tipo==="arbusto"&&!o.texto).slice(0,ZARZAS.length).forEach((o,i)=>{o.texto=ZARZAS[i][1];o.usar="rec_"+ZARZAS[i][0]});
  M.objs.filter(o=>o.tipo==="roca").forEach(o=>{const h=HALLAZGOS[id+":"+o.x+","+o.y];if(h&&!o.texto){o.texto="Una roca cubierta de liquen.";o.usar="hallazgo"}})});
 decorarLlanos();
 // Se repite sobre los mapas guardados desde el editor (T92), que llegan sin estos textos y usos.
 window.decorarMapas=()=>{decorarTocar();decorarLlanos()};
 // Lo llama usarZona (juego.js) cuando el uso no es uno de los fijos. c: utilidades del juego (E, diario, unico, darZona, contarZona, aviso, pasar, TIEMPO, k).
 window.usarExtra=(o,c)=>{const r=RECOGER[(o.usar||"").replace("rec_","")];
  if(r&&/^rec_/.test(o.usar)){if(!c.diario())return c.aviso(o.texto+" "+r.vacio,1);c.pasar(c.TIEMPO.charla);return c.contarZona([`${o.texto} Recoges lo que hay.`,c.darZona(consumible(r.id,r.n))])}
  if(o.usar==="hallazgo"){const h=HALLAZGOS[c.k];if(!h||!(c.E.hist&&c.E.hist.flags&&c.E.hist.flags.pista_rocas))return c.aviso("Una roca cubierta de liquen.",1);if(!c.unico())return c.aviso("Ya miraste debajo de esta piedra.",1);
   c.E.pj.cobre+=h.cobre;return c.contarZona([h.txt,`Recibes ${dinero(h.cobre)}.`,...h.items.map(([id,n])=>c.darZona(consumible(id,n)))])}}}
}
