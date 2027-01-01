// Torre de la Calma: la torre de la sierra central (W2 del mapa total). Textos APROBADOS por Alvaro (24-12-2026); los valores de combate y botín, PROPUESTOS.
// Una maga guardó en frascos todos los vientos de la sierra. Cada piso tiene su propio tiempo. No toca la historia principal.
// Dibujos que faltan: cada especie usa mientras tanto el de otra («como»); objetos nuevos: veleta, frasco_viento, cama_nieve. Fondo de combate: arte/fondos/fondo_torre_calma.png.
{const{salida,salpica,pngProp,pon,fijo,campo,pescar}=UTIL_MAPA;
Object.assign(ESPECIES,{
 rana_tejado:{nombre:"Rana de canalón",nivel:21,rango:"esbirro",vista:3,como:"sapo"},
 charquero:{nombre:"Charco con prisa",nivel:22,rango:"normal",vista:3,como:"cieno"},
 polilla_helada:{nombre:"Polilla de escarcha",nivel:23,rango:"esbirro",vista:5,vuela:1,como:"arpia"},
 escarchado:{nombre:"Aprendiz escarchado",nivel:24,rango:"normal",vista:3,lenta:1,como:"ahogado"},
 chispa_suelta:{nombre:"Chispa suelta",nivel:24,rango:"esbirro",vista:5,vuela:1,como:"catorce"},
 veleta_viva:{nombre:"Veleta de guardia",nivel:25,rango:"elite",vista:4,como:"gargola"},
 cierzo:{nombre:"El Cierzo",nivel:27,rango:"jefe",vista:0,jefe:1,como:"arpia"}});
Object.assign(FICHA,{
 rana_tejado:{altos:["vel","sue"],bajos:["dff"],ataca:"des",base:"Agua",debil:{Rayo:1.5,Perforante:1.5,Agua:.5},animal:1,
  habs:[{nombre:"Lengua de lluvia",p:10,t:"Agua",est:["Ralentizado",30]}],mat:[["piel_canalon","Piel de rana de canalón","piel"],["gota_entera","Gota que no se rompe","gema"],["ojo_rana","Ojo de rana vieja","amuleto"]]},
 charquero:{altos:["vit","dfm"],bajos:["int"],ataca:"mag",base:"Agua",debil:{Hielo:1.5,Rayo:1.5,Agua:0,Perforante:.5},inmuneEst:["Sangrado"],ajuste:[.85,.9],
  habs:[{nombre:"Salpicadura",p:12,t:"Agua"},{nombre:"Rehacerse",apoyo:1,unaVez:1,cura:12,d:"Vuelve a juntar su agua: recupera Vida"}],mat:[["agua_llovida","Agua llovida bajo techo","pocion"],["barro_alegre","Barro alegre","harapo"],["corazon_charco","Corazón de charco","gema"]]},
 polilla_helada:{altos:["vel","mag"],bajos:["vit"],ataca:"mag",base:"Hielo",debil:{Fuego:2,Contundente:1.5,Hielo:0},animal:1,
  habs:[{nombre:"Polvo de escarcha",p:10,t:"Hielo",est:["Ralentizado",35]}],mat:[["ala_escarcha","Ala de escarcha","ala"],["polvo_frio","Polvo frío","harapo"],["antena_plata","Antena de plata","amuleto"]]},
 escarchado:{altos:["vol","vit"],bajos:["vel"],ataca:"mag",base:"Hielo",debil:{Fuego:1.5,Luz:1.5,Hielo:.5,Necrótico:.5},inmuneEst:["Miedo","Sueño","Veneno"],
  habs:[{nombre:"Pregunta de examen",p:12,t:"Psíquico",est:["Confusión",30]},{nombre:"Dedos azules",p:16,t:"Hielo"}],mat:[["bufanda_tiesa","Bufanda tiesa","tela"],["apuntes_helados","Apuntes helados","pergamino"],["anillo_aprendiz","Anillo de aprendiz","amuleto"]]},
 chispa_suelta:{altos:["vel","mag"],bajos:["vit","dff"],ataca:"mag",base:"Rayo",debil:{Roca:2,Naturaleza:1.5,Rayo:0,Agua:.5},inmuneEst:["Veneno","Sangrado"],
  habs:[{nombre:"Calambre",p:12,t:"Rayo",est:["Aturdido",20]}],mat:[["hollin_azul","Hollín azul","harapo"],["hilo_cobre","Hilo de cobre tibio","lingote"],["chispa_quieta","Chispa quieta","gema"]]},
 veleta_viva:{altos:["dff","fue"],bajos:["mag"],ataca:"fue",base:"Cortante",debil:{Rayo:1.5,Contundente:1.5,Cortante:.5,Perforante:.5,Viento:0},inmuneEst:["Veneno","Sangrado","Sueño"],ajuste:[.85,.85],
  habs:[{nombre:"Media vuelta",p:18,t:"Cortante"},{nombre:"Señalar al norte",est:["Marcado",70]},{nombre:"Cerrar filas",apoyo:1,protege:1,d:"Pliega las alas de hierro: Protección a sí misma"}],mat:[["pluma_hierro","Pluma de hierro","colmillo"],["eje_veleta","Eje de veleta","lingote"],["gallo_dorado","Gallo dorado","gema"]]},
 cierzo:{altos:["vel","mag","vol"],ataca:"mag",base:"Viento",debil:{Roca:1.5,Hielo:1.5,Viento:0,Perforante:.5},inmuneEst:["Enredado","Veneno","Sangrado","Miedo"],ajuste:[.6,.53],
  llama:{esp:"chispa_suelta",n:2,umbral:.5,txt:"revienta dos frascos: ¡salen dos chispas!"},
  habs:[{nombre:"Cuarenta años de golpe",p:22,t:"Viento",acierto:-10},{nombre:"Portazo",p:15,t:"Contundente",est:["Aturdido",25]},{nombre:"Silbido por la cerradura",est:["Miedo",50]},{nombre:"Los que quedan en el estante",info:1,d:"A media Vida libera a 2 chispas"}],
  mat:[["silbido_frasco","Silbido en un frasco","pocion"],["cinta_brisela","Cinta de Brisela","tela"],["ojo_viento","Ojo del viento","gema"]]}});
Object.assign(GRUPO,{rana_tejado:[2,3],charquero:[1,2],polilla_helada:[2,3],escarchado:[1,2],chispa_suelta:[2,3],veleta_viva:[1,1],cierzo:[1,1]});
Object.assign(FX_CRIATURA,{rana_tejado:"com_latigazo",charquero:"com_agua",polilla_helada:"com_hielo",escarchado:"com_espectro",chispa_suelta:"com_fuego",veleta_viva:"com_corte",cierzo:"com_viento"});
Object.assign(TAM,{rana_tejado:2,charquero:2.6,polilla_helada:2.4,escarchado:3,chispa_suelta:2,veleta_viva:3.6,cierzo:4.6});
HAB.soplo_guardado={c:"saber",nombre:"Soplo guardado",r:"P",g:"ene",p:11,t:"Viento",todos:1};

// ---------- objetos ----------
const veleta=()=>{const t=new Px(32,48);t.r(15,14,3,32,"#5c6470");t.r(10,45,13,3,"#3e454f");t.r(5,12,22,2,"#8a94a2");t.r(3,10,3,6,"#c89a3a");t.r(26,11,3,4,"#c89a3a");t.el(16,6,5,4,"#d8b050");t.r(19,1,3,4,"#d8b050");t.r(20,0,2,2,"#b8452f");t.r(9,3,3,5,"#b8862e");t.p(20,5,"#1a1410");t.borde();return{px:t,ox:0,oy:-16}};
const frasco=()=>{const t=new Px(32,32);for(const[x,c]of[[4,"#9ad0e8"],[13,"#e8f4fa"],[22,"#b8c4f0"]]){t.r(x,14,7,15,c);t.r(x+1,16,2,9,"#ffffff");t.r(x+2,11,3,3,"#8a6238")}t.r(1,29,30,3,"#6a4a2a");t.borde();return{px:t,ox:0,oy:0}};
Object.assign(PROP,{veleta:pngProp("veleta",veleta),frasco_viento:pngProp("frasco_viento",frasco),cama_nieve:pngProp("cama_nieve",PROP.cama)});

// La torre de la entrada: arte/objetos/torre_calma.png (como ruina.png, 320×300). Mientras no esté, sale la del Vigía.
PROP.torre_calma=()=>{const c=ARTE.torre_calma;return c?{px:pxDePNG(c),ox:Math.round(16-c.width/4),oy:Math.round(32-c.height/2)}:PROP.ruina()};
{const ta=window.tipoArte;window.tipoArte=o=>o.dibujo&&ARTE[o.dibujo]?o.dibujo:ta?ta(o):o.tipo}
// ---------- mapas ----------
const redondo=(m,suelo,rx,ry,cy=14)=>{for(let y=0;y<30;y++)for(let x=0;x<40;x++)if(((x-19.5)/rx)**2+((y-cy)/ry)**2<1)m.suelo[y][x]=suelo};
const charca=(m,k,cx,cy,rx,ry)=>{for(let y=0;y<30;y++)for(let x=0;x<40;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<1)m.suelo[y][x]=k};
{const m=campo("tv_0","Torre de la Calma · Al pie de la torre","torre_calma","faldas_1","faldas","hierba_seca");
 salpica(m,"grava",701,.1);salpica(m,"flores",703,.05);rect(m,"tierra",20,11,1,10);rect(m,"tierra",20,20,20,1);
 obj(m,"ruina",20,10,{dibujo:"torre_calma",orden:7.9,solido:[[17,9],[18,9],[19,9],[21,9],[22,9],[23,9],[17,8],[23,8],[17,7],[23,7],[18,6],[19,6],[20,6],[21,6],[22,6]]});
 obj(m,"molino",7,16,{solido:[[7,16],[8,16],[9,16]]});pon(m,"espantapajaros",[[30,9]]);pon(m,"lapida",[[27,14],[29,14]],fijo);pon(m,"pino",[[5,6],[11,4],[32,5],[35,12],[28,25],[8,24],[14,25],[35,25]],fijo);pon(m,"roca",[[13,12],[26,8],[33,22],[5,21]]);
 UTIL_MAPA.cerco(m,(x,y,i)=>i%3?["pino",{}]:["roca",{}],[[39,20]]);
 obj(m,"cartel",23,12,{texto:"Una placa de latón junto a la puerta: «Brisela Cierzo. Meteoróloga. No se admiten corrientes.»"});
 m.salidas.push(Object.assign(salida(39,20,1,1,"bosque_1",[1,15],"der"),{min:240}),salida(20,10,1,1,"tv_1",[19,27],"arriba"));m.inicio=[38,20]}
{const m=campo("tv_1","Torre de la Calma · El jardín de la lluvia","torre_calma","ribera_1","ribera","pared_piedra");
 redondo(m,"pasto",16,11);salpica(m,"flores",705,.08,"pasto");salpica(m,"barro",707,.12,"pasto");rect(m,"adoquin",18,3,4,27);charca(m,"agua",10,12,4.5,3.5);charca(m,"agua",29,18,4,3);rect(m,"piedra_int",18,0,4,4);
 pon(m,"antorcha",[[18,27],[21,27],[18,2],[21,2]]);pon(m,"juncos",[[15,13],[24,18],[27,14]]);pon(m,"nenufares",[[9,12],[30,18]]);pon(m,"setas",[[13,19],[25,8]]);pon(m,"arbusto",[[7,18],[33,12]]);pon(m,"banco",[[23,11]]);
 obj(m,"fuente",14,7,fijo(14,7));obj(m,"compuerta",32,10,fijo(32,10));obj(m,"cofre",8,8);obj(m,"estante",24,22);
 m.salidas.push(salida(18,29,4,1,"tv_0",[20,11],"abajo"),salida(18,0,4,1,"tv_2",[19,27],"arriba"));
 m.spawns=[{especie:"rana_tejado",area:[7,16,16,22],n:2},{especie:"charquero",area:[23,8,32,14],n:2},{especie:"rana_tejado",area:[23,20,31,23],n:1},{especie:"charquero",area:[8,5,16,9],n:1}];m.inicio=[19,27]}
{const m=campo("tv_2","Torre de la Calma · El desván del invierno","torre_calma","faldas_1","faldas","pared_piedra");
 redondo(m,"nieve",16,11);charca(m,"hielo",20,14,7,4);rect(m,"nieve",18,24,4,6);rect(m,"piedra_int",18,0,4,4);rect(m,"pared_piedra",11,8,1,10);rect(m,"pared_piedra",28,10,1,10); // biombos de piedra: se rodean por arriba y por abajo
 pon(m,"antorcha",[[18,27],[21,27],[18,2],[21,2]]);pon(m,"cama_nieve",[[6,11],[6,15]]);pon(m,"mesa",[[31,11]]);pon(m,"estante",[[31,17]]);pon(m,"frasco_viento",[[15,6],[24,6]],fijo);obj(m,"cofre",8,18);obj(m,"libreria",24,22);
 m.salidas.push(salida(18,29,4,1,"tv_1",[19,2],"abajo"),salida(18,0,4,1,"tv_3",[19,27],"arriba"));
 m.spawns=[{especie:"escarchado",area:[5,9,10,17],n:1},{especie:"escarchado",area:[30,10,34,18],n:1},{especie:"polilla_helada",area:[13,8,26,20],n:3},{especie:"escarchado",area:[13,19,26,23],n:1}];m.inicio=[19,27]}
{const m=campo("tv_3","Torre de la Calma · La sala del trueno","torre_calma","mina_1","mina","pared_piedra");
 redondo(m,"piedra_int",16,11);rect(m,"adoquin",18,24,4,6);rect(m,"adoquin",18,0,4,4);charca(m,"adoquin",19.5,14,5,3.5);
 pon(m,"veleta",[[8,14],[31,14],[20,5]],fijo);pon(m,"frasco_viento",[[12,8],[27,8],[12,20],[27,20]],fijo);pon(m,"antorcha",[[18,27],[21,27]]);obj(m,"mesa_alquimia",14,22);
 m.salidas.push(salida(18,29,4,1,"tv_2",[19,2],"abajo"),salida(18,0,4,1,"tv_4",[19,27],"arriba"));
 m.spawns=[{especie:"veleta_viva",area:[16,11,23,17],n:1},{especie:"chispa_suelta",area:[6,10,13,18],n:2},{especie:"chispa_suelta",area:[26,10,33,18],n:2}];m.inicio=[19,27]}
{const m=campo("tv_4","Torre de la Calma · La azotea","torre_calma","faldas_1","faldas","pared_piedra");
 redondo(m,"adoquin",14,9,13);charca(m,"piedra_int",19.5,13,7,4.5);rect(m,"adoquin",18,21,4,9);
 pon(m,"frasco_viento",[[10,9],[29,9],[10,17],[29,17]],fijo);pon(m,"antorcha",[[18,26],[21,26]]);obj(m,"cofre",15,7);obj(m,"pedestal",20,6,fijo(20,6));obj(m,"mesa",25,7);
 m.salidas.push(salida(18,29,4,1,"tv_3",[19,2],"abajo"));m.spawns=[{especie:"cierzo",area:[20,12,20,12],n:1,jefe:1}];m.inicio=[19,27]}
pescar(["tv_1"],"juncos","Un estanque dentro de una torre, con lluvia propia. Algo se mueve abajo.");

MUNDO.viento_sierra="Vuelve a soplar el viento en la sierra. Los molinos viejos han empezado a girar, y nadie se acordaba de cómo se paraban.";
const venc=S=>UTIL_HIST.venc(S,"cierzo");
lugar({id:"torre_calma",nombre:"Torre de la Calma",tipo:"torre",de:"vado_de_sauces",sitio:[545,715],valle:[13,42],junto:"bosque",jefe:"cierzo",prueba:25,
 mapas:["tv_0","tv_1","tv_2","tv_3","tv_4"],
 descripcion:{torre_calma:"Una torre en la sierra, al oeste del Hondaverde. Alrededor no se mueve ni una hoja. Dentro, cada piso tiene su propio tiempo."},
 antes:["Al oeste del bosque, en la sierra, hay un sitio donde no sopla el viento. Los pájaros dan la vuelta. Yo, de los pájaros, me fío.",
  "Un afilador pasó por la sierra y dice que las cometas allí se caen. Lo dijo muy serio, y ese hombre no se pone serio ni en los entierros."],
 durante:["¿Has estado en la torre de la sierra? Mi abuela lavaba para la señora Brisela. Decía que tendía la ropa dentro, por pisos."],
 despues:["Dicen que alguien subió hasta arriba de la torre de la sierra y bajó andando. Por la escalera, digo."],
 entrada:{mapa:"bosque_1",lado:"izq",en:15,ancho:1,cartel:[2,13],suelo:[["sendero_bosque",0,15,21,1]],a:"tv_0",llegada:[38,20],min:240,
  texto:"Oeste: la sierra, casi una jornada. Debajo, con otra letra: «Volved cuando un ogro os dé risa». Y debajo, con otra: «A mí me daba risa»."},
 ambiente:{tv_1:{clima:"lluvia",penumbra:.22,tinte:"20,34,60"},tv_2:{clima:"nieve",penumbra:.16,tinte:"50,70,110"},tv_3:{clima:"trueno",penumbra:.42,tinte:"18,14,44"},tv_4:{clima:"viento"}},
 puertas:[{mapa:"tv_1",a:"tv_2",pide:["desague"],cerrada:"La trampilla del techo está hinchada de agua y no cede. El jardín no desagua: algo está cerrado."},
  {mapa:"tv_3",a:"tv_4",pide:["veletas"],cerrada:"La puerta de la azotea no tiene cerradura. Tiene tres rayas grabadas: una gota, un copo y un relámpago."}],
 usos:{
  desague:{mapa:"tv_1",tipo:"compuerta",x:32,y:10,clase:"llave",texto:"Una compuerta con la rueda oxidada.",cuenta:["Haces girar la rueda. En algún sitio, el agua se acuerda de irse.","La trampilla del techo suelta un crujido y se seca."],ya:"La compuerta ya está abierta. El agua baja contenta."},
  lluvia:{mapa:"tv_3",tipo:"veleta",x:8,y:14,clase:"paso",sec:"veletas",texto:"Una veleta con una gota grabada."},
  escarcha:{mapa:"tv_3",tipo:"veleta",x:31,y:14,clase:"paso",sec:"veletas",texto:"Una veleta con un copo grabado."},
  trueno:{mapa:"tv_3",tipo:"veleta",x:20,y:5,clase:"paso",sec:"veletas",texto:"Una veleta con un relámpago grabado."},
  cofre_jardin:{mapa:"tv_1",tipo:"cofre",x:8,y:8,clase:"cofre",texto:"Un cofre con charco dentro.",cuenta:["Lo vacías de agua. Debajo había algo más."],cobre:900,da:[["pocion_mayor",2],["lombrices",5]]},
  cofre_desvan:{mapa:"tv_2",tipo:"cofre",x:8,y:18,clase:"cofre",texto:"Un cofre cubierto de nieve.",cuenta:["Dentro hay una merienda de hace cuarenta años, perfectamente conservada. No te atreves. Lo demás sí te lo llevas."],cobre:1100,da:[["tonico_mana_mayor",1],["tonico_ene_mayor",1]]},
  cofre_azotea:{mapa:"tv_4",tipo:"cofre",x:15,y:7,clase:"cofre",pide:[{jefe:"cierzo"}],falta:"El viento te arranca la tapa de las manos cada vez que la levantas. Primero habrá que hablar con él.",texto:"El cofre de la señora Brisela.",
   cuenta:["Un cofre ordenado por estaciones. En primavera hay un colgante que zumba."],cobre:2500,da:[["pocion_mayor",3]],pieza:{tipo:"amuleto",nivel:27,rareza:"Raro",atr:"vel",nombre:"del Cierzo"}},
  s_molino:{mapa:"tv_0",tipo:"molino",x:7,y:16,clase:"saber",titulo:"El molino parado",texto:"Un molino que no gira.",cuenta:["Las aspas están nuevas. En la puerta, el molinero contó los días sin viento con rayas. A la raya dos mil dejó el lápiz clavado en la madera."]},
  s_fuente:{mapa:"tv_1",tipo:"fuente",x:14,y:7,clase:"saber",titulo:"La lluvia de dentro",texto:"Una fuente que llueve hacia arriba.",cuenta:["Grabado en el borde: «Día 1. La granizada del 371 mató la cosecha y a dos personas. No volverá a pasar. He guardado la nube en el piso primero, que tiene desagüe»."]},
  s_libreria:{mapa:"tv_2",tipo:"libreria",x:24,y:22,clase:"saber",titulo:"El orden de los frascos",texto:"Una librería con hielo en los lomos.",cuenta:["Un cuaderno de clase: «Para abrir arriba: primero la que moja, luego la que muerde, y la que grita, al final. Quien empiece por la que grita, que se ponga guantes de goma»."]},
  s_mesa:{mapa:"tv_3",tipo:"mesa_alquimia",x:14,y:22,clase:"saber",titulo:"La carta de los aprendices",texto:"Una mesa con frascos rotos.",cuenta:["«Maestra: el pueblo pide que devuelva el viento. Sin él no muelen, no aventan y se les pudre el heno. Nosotros subimos a decírselo mañana». La carta no está abierta."]},
  s_diario:{mapa:"tv_4",tipo:"mesa",x:25,y:7,clase:"saber",titulo:"La última página",texto:"Un diario sujeto con una piedra.",cuenta:["«Los he guardado todos para que nadie se muriera. Ahora se marchan del valle porque no hay viento. He mirado mucho rato el frasco grande. No sé cuál de las dos cosas he hecho yo». Después, la letra ya no es de ella: es una raya larga, como de algo que sale deprisa."]}},
 secuencias:{veletas:{orden:["lluvia","escarcha","trueno"],bien:["La veleta de la gota gira sola y se queda mirando al este. Huele a tierra mojada.","La del copo da media vuelta. Se te hielan las cejas, pero algo encaja en la pared."],
  fin:["La veleta del relámpago gira tres veces y se clava. Suena como si el techo carraspeara.","La puerta de la azotea se abre despacio."],mal:"No era esa. Un latigazo de aire con chispas te sienta en el suelo, y las tres veletas vuelven a su sitio.",dano:.12,ya:"Las tres veletas miran a la puerta abierta."}},
 leccion:{id:"soplo_guardado",cuenta:["Con las cinco páginas de Brisela en la cabeza, entiendes cómo cabía un viento en un frasco. Uno pequeño también cabe en el pecho."]},
 sucesos:[{id:"frascos_brisela",mapa:"tv_4",tipo:"pedestal",x:20,y:6,nivel:22,tema:"Los frascos de Brisela",cita:"los vientos guardados",pregunta:"En la torre de la sierra quedaban frascos con viento dentro. ¿Qué habrías hecho tú?",antes:"Un pedestal con los últimos frascos. Tiemblan todos a la vez. No es buen momento para tocarlos.",si:venc,
  cuenta:["Quedan once frascos con etiqueta: brisas, un mistral, un aire de marzo. El Cierzo era el que no cabía.","Si los abres, volverá el viento a la sierra, con sus cosechas y sus tejados rotos. Si no, seguirá la calma."],
  op:[["Abrirlos todos",{flag:"vientos_libres",mundo:"viento_sierra"},"Salen de uno en uno, sin prisa, como gente que lleva mucho sentada. El último te despeina a propósito."],
   ["Abrir solo las brisas",{flag:"vientos_mansos"},"Sueltas cuatro brisas y dejas el resto en el estante. Abajo, el molino da media vuelta. Es un principio."],
   ["Dejarlos cerrados",{flag:"vientos_guardados"},"Compruebas los corchos, uno por uno. Allá abajo no se mueve nada. Tampoco se cae nada."]],
  ya:[["vientos_libres","El pedestal vacío. Corre un aire estupendo."],["vientos_mansos","Siete frascos, bien cerrados. Los cuatro huecos huelen a campo."],[0,"Once frascos en fila. Tiemblan un poco cuando te acercas."]],
  despues:[["vientos_libres",4,"Ha pasado un vendedor de cometas. Dice que en la sierra ha vendido más en una mañana que en toda su vida, y que un tejado le pasó por encima."],
   ["vientos_mansos",4,"Cuentan que en la sierra ha vuelto a moler un molino, muy despacio. El molinero va por la raya uno."],
   ["vientos_guardados",4,"Otra familia ha bajado de la sierra con los muebles en un carro. Dicen que allí se está muy tranquilo. Demasiado."]],
  dicen:{remedios:[[S=>S.flags.vientos_libres,"De niña tendía la ropa con ese viento. Se llevó una sábana de mi madre y nunca la devolvió. Me alegra que vuelva.","sonrie","Hoy he tendido al oeste. Por si trae la sábana."],[S=>S.flags.vientos_guardados,"Esa pobre mujer quiso que no se muriera nadie. Yo no sabría decirte si hiciste bien. Te sirvo caldo y lo pensamos.","pensativo","Sigo sin saberlo, criatura. El caldo sí está bien."],[0,"Unas brisas. Ni todo ni nada. Eso es lo que hace la gente sensata, y casi nunca le hacen una canción.","asiente","Unas brisas. Me sigue pareciendo sensato."]]}}]});
}
