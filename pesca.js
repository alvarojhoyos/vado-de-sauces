// pesca.js — la pesca: caña, cebos, biblioteca de peces y ventana de pesca. Se carga después de misiones.js.
// El oficio (nivel y experiencia) sigue en misiones.js (window.oficioUtil). Los 12 peces del Serena están aprobados por Alvaro (22-12-2026); los de otras aguas (23-12-2026) son propuesta.
// Guardado: E.peces = {id:{n, max (kg), dia}}. Las partidas viejas cargan igual.
// Arte (PNG de Alvaro; si falta, dibujo por código): arte/peces/pez_<id>.png (96×48, mirando a la izquierda), arte/fondos/fondo_pesca.png (640×360), arte/iconos/icono_<id>.png (32×32).
// Nunca cambiar ni borrar un id ya publicado: rompería partidas guardadas.

// nivel: nivel de oficio para que pique. peso: lo común que es. F: fuerza. dist: metros de sedal. ast: astucia (cuesta más leerlo).
// pauta: cuánto descansa, tira, salta y busca el fondo. zonas/horas/cebo: donde es más fácil (fuera de ahí también sale, pero poco).
const NOCHE_PEZ=["noche"],CREP_PEZ=["amanecer","atardecer"];
const PECES={
 alburno:{nombre:"Alburno de orilla",nivel:1,peso:.7,xp:3,precio:2,vida:7,F:.6,dist:5,ast:0,pauta:[4,2,3,1],kg:[.05,.2],cebo:"migas",col:["#9fb4bc","#e6eef0","#6f8a96"],t:[.62,.3],d:"Pequeño y plateado. Va en grupo y muerde casi cualquier cosa."},
 trucha:{nombre:"Trucha del Serena",nivel:1,peso:.6,xp:4,precio:4,vida:14,F:.8,dist:6,ast:5,pauta:[3,2,3,1],zonas:["ribera_1"],kg:[.3,1.8],cebo:"lombrices",col:["#8a7a4a","#e8d8a0","#5c4a2a"],pintas:"#b84a3a",t:[.76,.36],d:"Le gusta el agua que corre bajo el Puente de Piedra. Salta mucho."},
 carpa:{nombre:"Carpa del Remanso",nivel:2,peso:.35,xp:7,precio:8,vida:24,F:.9,dist:7,ast:10,pauta:[3,3,1,2],zonas:["ribera_2","ribera_3"],kg:[1,6],cebo:"migas",col:["#a8783a","#e6c078","#7a5226"],t:[.8,.52],d:"Pesada y tranquila. Prefiere el agua quieta y las migas."},
 perca:{nombre:"Perca rayada",nivel:2,peso:.3,xp:7,precio:7,vida:22,F:.95,dist:7,ast:15,pauta:[3,3,2,1],zonas:["ribera_2"],kg:[.2,1.4],cebo:"lombrices",col:["#7a8a3e","#d8d08a","#4a5626"],rayas:"#3e4a22",t:[.68,.44],d:"Se esconde entre las cañas y sale a por lombrices."},
 tenca:{nombre:"Tenca del barro",nivel:3,peso:.25,xp:9,precio:11,vida:30,F:1,dist:7,ast:20,pauta:[3,1,1,4],zonas:["ribera_3"],horas:[...CREP_PEZ,...NOCHE_PEZ],kg:[.5,3],cebo:"lombrices",col:["#4e6a3a","#b8a850","#324826"],t:[.74,.46],d:"Verde y resbaladiza. En cuanto pica, busca el fondo."},
 barbo:{nombre:"Barbo dorado",nivel:4,peso:.2,xp:12,precio:18,vida:36,eneP:.1,F:1.15,dist:9,ast:30,pauta:[2,4,1,2],zonas:["ribera_1"],kg:[1,5],cebo:"lombrices",col:["#c8943a","#f0d890","#8a5e20"],t:[.84,.36],d:"Nadador de corriente: tira sin descanso río abajo."},
 lucio:{nombre:"Lucio del Cañaveral",nivel:5,peso:.16,xp:15,precio:24,vida:42,F:1.3,dist:9,ast:40,pauta:[2,4,3,1],zonas:["ribera_2"],horas:CREP_PEZ,kg:[2,9],cebo:"carne_cangrejo",col:["#5a7a4a","#d8d8a8","#3a5230"],pintas:"#c8c880",t:[.98,.3],d:"El cazador de las cañas. Ataca al amanecer y al caer la tarde."},
 anguila:{nombre:"Anguila plateada",nivel:6,peso:.14,xp:18,precio:32,vida:48,eneP:.2,F:1.25,dist:9,ast:55,pauta:[2,2,1,5],zonas:["ribera_2","ribera_3"],horas:NOCHE_PEZ,kg:[.4,2.5],cebo:"lombrices",col:["#5a6878","#c8d4dc","#3a4654"],largo:1,t:[1,.18],d:"Sale de noche y se enreda en las raíces."},
 siluro:{nombre:"Siluro bigotudo",nivel:7,peso:.1,xp:22,precio:40,vida:60,F:1.5,dist:10,ast:60,pauta:[2,4,1,4],zonas:["ribera_3"],horas:NOCHE_PEZ,kg:[6,35],cebo:"carne_cangrejo",col:["#4a4a52","#b0a898","#2e2e36"],bigotes:1,t:[1,.44],d:"Un gigante de boca ancha. Vive en lo hondo del Remanso."},
 trucha_luna:{nombre:"Trucha de luna",nivel:8,peso:.08,xp:26,precio:48,vida:66,F:1.4,dist:10,ast:75,pauta:[2,3,5,1],zonas:["ribera_1"],horas:NOCHE_PEZ,kg:[.8,3],cebo:"migas",col:["#8a9ad0","#f0f4ff","#5a68a0"],pintas:"#ffffff",t:[.8,.36],d:"Tan clara que parece brillar. Solo sube a comer de noche."},
 esturion:{nombre:"Esturión del Serena",nivel:9,peso:.06,xp:32,precio:62,vida:80,F:1.7,dist:12,ast:75,pauta:[2,5,2,3],zonas:["ribera_1"],kg:[12,60],cebo:"carne_cangrejo",col:["#6a6a62","#d0c8b0","#44443e"],placas:"#a8a490",bigotes:1,t:[1,.32],d:"Remonta el río con el lomo acorazado. Pocos lo han sacado."},
 abuelo_rio:{nombre:"Abuelo del río",nivel:10,peso:.025,xp:60,precio:130,vida:120,F:2,dist:14,ast:100,pauta:[2,4,2,4],zonas:["ribera_3"],horas:NOCHE_PEZ,kg:[40,90],cebo:"carne_cangrejo",col:["#5c5040","#c8b890","#3a3226"],bigotes:1,placas:"#8a7c5c",t:[1,.52],d:"Un siluro viejísimo, con anzuelos ajenos clavados en el labio."},
 // --- otras aguas (23-12-2026, PROPUESTOS): solo pican en las suyas ---
 gobio:{nombre:"Gobio de cañada",aguas:"carrizal",nivel:1,peso:.6,xp:3,precio:3,vida:9,F:.65,dist:5,ast:0,pauta:[4,2,1,3],kg:[.03,.12],cebo:"lombrices",col:["#8a8052","#e0d8b0","#5a5232"],pintas:"#4a4226",t:[.5,.28],d:"Vive pegado al fondo, donde abrevan los rebaños. Los niños de Prado Hondo aprenden con él."},
 sabalo:{nombre:"Sábalo de feria",aguas:"carrizal",nivel:4,peso:.24,xp:12,precio:17,vida:34,eneP:.1,F:1.15,dist:9,ast:30,pauta:[2,3,4,1],kg:[.8,3],cebo:"migas",col:["#7a94a8","#eef4f6","#4a6274"],t:[.8,.42],d:"Sube la cañada en primavera, a la vez que el ganado. Salta por gusto."},
 lamprea:{nombre:"Lamprea del carrizo",aguas:"carrizal",nivel:7,peso:.12,xp:22,precio:41,vida:58,F:1.45,dist:10,ast:60,pauta:[2,3,1,5],horas:NOCHE_PEZ,kg:[.5,2],cebo:"carne_cangrejo",col:["#4a4a3a","#a8a07a","#2c2c22"],largo:1,t:[1,.18],d:"No tiene mandíbula, tiene un problema contigo. En guiso, eso sí, es de lo mejor."},
 piscardo:{nombre:"Piscardo de acequia",aguas:"acequia",nivel:1,peso:.6,xp:3,precio:3,vida:9,F:.6,dist:5,ast:0,pauta:[4,2,3,1],kg:[.02,.1],cebo:"migas",col:["#6a8a5a","#e8c8a0","#3e5a36"],rayas:"#38502e",t:[.5,.26],d:"Cabe en la palma. Baja por la acequia de terraza en terraza."},
 trucha_pizarra:{nombre:"Trucha de pizarra",aguas:"acequia",nivel:5,peso:.18,xp:15,precio:25,vida:44,F:1.3,dist:9,ast:40,pauta:[2,3,5,1],horas:CREP_PEZ,kg:[.4,2.2],cebo:"lombrices",col:["#5a6270","#c8ccd4","#363c48"],pintas:"#1e222a",t:[.78,.34],d:"Gris como la piedra de la Peña. Si no salta, no la ves."},
 camaron_ciego:{nombre:"Camarón ciego",aguas:"gruta",nivel:1,peso:.6,xp:4,precio:3,vida:9,F:.6,dist:5,ast:5,pauta:[4,1,2,3],kg:[.01,.05],cebo:"migas",col:["#e0c8c0","#fff4f0","#b09890"],bigotes:1,t:[.44,.24],d:"Blanco y sin ojos. En la gruta no le hacen falta."},
 congrio:{nombre:"Congrio de gruta",aguas:"gruta",nivel:5,peso:.18,xp:16,precio:26,vida:44,F:1.35,dist:9,ast:45,pauta:[2,3,1,5],kg:[2,14],cebo:"carne_cangrejo",col:["#4a5058","#a8b0b4","#2a3036"],largo:1,t:[1,.18],d:"Duerme en las grietas y se atranca en ellas cuando pica."},
 rape_farol:{nombre:"Rape farolero",aguas:"gruta",nivel:9,peso:.07,xp:32,precio:60,vida:70,mana:15,F:1.65,dist:12,ast:80,pauta:[3,3,1,5],kg:[3,20],cebo:"carne_cangrejo",col:["#4e3e34","#c8a070","#30241c"],bigotes:1,pintas:"#ffe88a",t:[.8,.62],d:"Pesca con su propia luz. Es raro ser quien pesca al pescador."},
 pupo:{nombre:"Pupo de charca",aguas:"charca",nivel:1,peso:.6,xp:3,precio:3,vida:9,F:.6,dist:5,ast:0,pauta:[4,2,2,2],kg:[.01,.06],cebo:"migas",col:["#4a90a8","#d8f0e8","#2c6076"],rayas:"#2a5a70",t:[.44,.34],d:"Azul y terco. Aguanta un agua en la que nadie más querría vivir."},
 pulmonado:{nombre:"Dormilón del barro",aguas:"charca",nivel:5,peso:.18,xp:15,precio:25,vida:42,eneP:.15,F:1.25,dist:9,ast:40,pauta:[5,3,1,3],kg:[1,6],cebo:"lombrices",col:["#7a6446","#c8b088","#4e3e28"],largo:1,t:[1,.18],d:"Pasa la sequía dormido bajo la tierra. Despierta de mal humor."},
 boqueron:{nombre:"Boquerón",aguas:"playa",nivel:1,peso:.6,xp:3,precio:3,vida:9,F:.6,dist:5,ast:0,pauta:[4,3,2,1],kg:[.01,.05],cebo:"migas",col:["#4a78a0","#f0f6fa","#2e5272"],t:[.52,.22],d:"Donde hay uno hay mil, y todos miran a la vez."},
 dorada:{nombre:"Dorada de los Restos",aguas:"playa",nivel:4,peso:.24,xp:12,precio:18,vida:36,F:1.15,dist:9,ast:30,pauta:[2,4,2,2],kg:[.4,4],cebo:"carne_cangrejo",col:["#8a98a4","#f4f0dc","#5c6872"],pintas:"#e0b040",t:[.72,.54],d:"Lleva una ceja de oro. Ronda los barcos hundidos."},
 raya_arena:{nombre:"Raya de arena",aguas:"playa",nivel:7,peso:.12,xp:23,precio:42,vida:60,F:1.5,dist:10,ast:60,pauta:[2,2,1,6],kg:[2,18],cebo:"carne_cangrejo",col:["#c0a478","#f4e8cc","#8a7250"],pintas:"#7a6242",t:[.96,.26],d:"Se tapa con arena y se pega al suelo. Levantarla es media pelea."},
 chispilla:{nombre:"Chispilla de vapor",aguas:"termal",nivel:1,peso:.6,xp:3,precio:3,vida:9,F:.6,dist:5,ast:0,pauta:[5,2,2,1],kg:[.02,.08],cebo:"migas",col:["#e08a5a","#ffe0c0","#a85a34"],t:[.46,.3],d:"Color de brasa. Mordisquea los pies de quien se baña."},
 carpa_banos:{nombre:"Carpa de los baños",aguas:"termal",nivel:6,peso:.15,xp:18,precio:33,vida:44,eneP:.25,F:1.25,dist:9,ast:50,pauta:[4,3,1,2],kg:[2,11],cebo:"migas",col:["#c84a32","#fff0e0","#8a2c1c"],pintas:"#fff4e8",t:[.86,.54],d:"Lleva cuarenta años en remojo y no piensa salir ahora."},
 blenio:{nombre:"Blenio de roca",aguas:"vidrio",nivel:1,peso:.6,xp:3,precio:3,vida:9,F:.65,dist:5,ast:0,pauta:[3,2,3,2],kg:[.02,.1],cebo:"migas",col:["#6a5a4a","#d0b890","#403428"],rayas:"#38302a",t:[.52,.32],d:"Te mira desde su agujero con cara de vecino molesto."},
 escorpora:{nombre:"Escórpora de ceniza",aguas:"vidrio",nivel:5,peso:.18,xp:16,precio:26,vida:40,quita:["Veneno"],F:1.3,dist:9,ast:45,pauta:[3,2,1,5],kg:[.3,2],cebo:"lombrices",col:["#8a3e30","#e0a080","#54241c"],placas:"#6a2c22",t:[.7,.52],d:"Todo espinas. El caldo de su cabeza saca el veneno del cuerpo."},
 vela_vidrio:{nombre:"Pez vela de vidrio",aguas:"vidrio",nivel:9,peso:.06,xp:33,precio:63,vida:82,F:1.75,dist:13,ast:75,pauta:[1,5,5,1],kg:[15,70],cebo:"carne_cangrejo",col:["#2e4a78","#b8dcf0","#1a2c4c"],rayas:"#7ac0e8",t:[1,.34],d:"La vela deja pasar la luz como un cristal. El más rápido de la costa."},
 eperlano:{nombre:"Eperlano",aguas:"hielo",nivel:1,peso:.6,xp:3,precio:3,vida:9,F:.6,dist:5,ast:0,pauta:[4,2,3,1],kg:[.02,.09],cebo:"migas",col:["#a8c0cc","#f4fcff","#7890a0"],t:[.52,.24],d:"Huele a pepino. Nadie en Albanieve sabe por qué ni pregunta."},
 farra:{nombre:"Farra nevada",aguas:"hielo",nivel:4,peso:.24,xp:12,precio:18,vida:36,F:1.15,dist:9,ast:30,pauta:[3,3,2,2],kg:[.4,3],cebo:"lombrices",col:["#c0ccd4","#ffffff","#8a98a4"],t:[.78,.4],d:"Blanca sobre blanco. Se ahúma para todo el invierno."},
 lota:{nombre:"Lota de medianoche",aguas:"hielo",nivel:7,peso:.12,xp:22,precio:41,vida:60,F:1.45,dist:10,ast:60,pauta:[3,2,1,5],horas:NOCHE_PEZ,kg:[1,8],cebo:"carne_cangrejo",col:["#6a5c3c","#d0c090","#42381f"],pintas:"#322a16",bigotes:1,t:[.96,.34],d:"Solo despierta cuando el lago está a oscuras y hace un frío que duele."},
 abuela_hielo:{nombre:"Abuela del hielo",aguas:"hielo",nivel:10,peso:.025,xp:60,precio:130,vida:120,F:2,dist:14,ast:100,pauta:[2,4,3,3],horas:NOCHE_PEZ,kg:[30,75],cebo:"carne_cangrejo",col:["#8aa4b8","#f0faff","#546c80"],placas:"#d8ecf8",t:[1,.5],d:"Un lucio blanco más viejo que el pueblo. Hay quien le deja pan en el agujero."},
 // --- lugares especiales (lugares/<id>.js, 24-12-2026, PROPUESTOS) ---
 chubasquin:{nombre:"Chubasquín",aguas:"lluvia",nivel:1,peso:.5,xp:4,precio:4,vida:14,F:.95,dist:7,ast:20,pauta:[2,2,5,1],kg:[.1,.6],cebo:"migas",col:["#6a9ac0","#e4f2fa","#3e6480"],pintas:"#ffffff",t:[.56,.32],d:"Salta para mojarse. Vive en el agua. Nadie se lo ha explicado."},
 bagre_bajante:{nombre:"Bagre de bajante",aguas:"lluvia",nivel:6,peso:.2,xp:20,precio:28,vida:50,F:1.35,dist:10,ast:50,pauta:[2,3,1,5],kg:[2,12],cebo:"lombrices",col:["#4e5a62","#b8c4c8","#2e383e"],bigotes:1,t:[.92,.42],d:"Sube y baja por las tuberías de la torre. Sabe qué se cuece en cada piso."},
 pez_nube:{nombre:"Pez nube",aguas:"lluvia",nivel:9,peso:.08,xp:36,precio:55,vida:90,mana:25,F:1.5,dist:12,ast:80,pauta:[4,2,5,1],kg:[.1,.4],cebo:"migas",col:["#c8d4e4","#ffffff","#94a4ba"],t:[.66,.66],d:"Pesa menos fuera del agua que dentro. Si lo sueltas en la mano, sube."},
 ciego_temple:{nombre:"Ciego de temple",aguas:"temple",nivel:1,peso:.5,xp:4,precio:4,vida:14,F:1,dist:8,ast:30,pauta:[3,3,1,3],kg:[.2,1.2],cebo:"lombrices",col:["#d8c0b0","#fff0e6","#a88a7a"],t:[.6,.3],d:"Pálido y sin ojos. Le gusta el agua tibia y el ruido de martillo, que ya no hay."},
 barbo_hierro:{nombre:"Barbo de hierro",aguas:"temple",nivel:7,peso:.18,xp:26,precio:34,vida:70,eneP:.2,F:1.65,dist:11,ast:60,pauta:[2,5,1,3],kg:[3,15],cebo:"carne_cangrejo",col:["#5a5e68","#a8b0bc","#33363e"],placas:"#7c828e",bigotes:1,t:[.86,.4],d:"Siglo y medio bebiendo limaduras. Hay que quitarle el óxido antes que las espinas."},
 anguila_brasa:{nombre:"Anguila de brasa",aguas:"temple",nivel:10,peso:.05,xp:55,precio:80,vida:120,eneP:.3,F:1.9,dist:13,ast:90,pauta:[1,4,3,4],kg:[1,6],cebo:"carne_cangrejo",col:["#c84a1c","#ffd070","#6a200c"],largo:1,t:[1,.18],d:"Se templa sola: entra al rojo y sale enfadada. Se cocina de camino a casa."}};
// ---------- los 100 peces de la tanda 1 (25-12-2026): más especies en las aguas de hoy ----------
// Ficha corta: [id, nombre, nivel, cebo (m migas · l lombrices · c carne), maña, kg mín, kg máx, "color claro oscuro", largo y alto del dibujo, texto, extras].
// Lo demás (fuerza, sedal, precio, lo que cura) sale del nivel. a = atributo que sube al comerlo (desde nivel 4).
const ATR_TANDA={};
const TANDA1={
serena:[
 ["gobio_vado","Gobio del Vado",1,"l","tranquilo",.03,.15,"#8c8660 #e2dcb4 #5c5638",.5,.28,"Pequeño y pecoso. Es el primer pez de casi todos los niños del Vado.",{pintas:"#4a4628"}],
 ["bermejuela","Bermejuela",1,"m","cardumen",.02,.09,"#a8906a #f0d8c0 #745e40",.48,.3,"Aletas rojizas y muy curiosa. Nunca viene sola."],
 ["cacho","Cacho del puente",1,"m","tranquilo",.1,.9,"#7c8a78 #dce4d0 #50604e",.68,.38,"Cabezón y tragón. Espera bajo el puente a que caiga pan."],
 ["foxino","Foxino",1,"m","cardumen",.01,.04,"#8a9a5a #f0e0a0 #5a6834",.42,.24,"Diminuto, con una raya dorada. Indica que el agua está limpia.",{rayas:"#4a5428"}],
 ["locha","Locha de piedra",1,"l","tranquilo",.02,.1,"#a08860 #e8d4ac #6c583a",.6,.22,"Vive entre los cantos y mira con bigotes.",{bigotes:1,pintas:"#5a4830"}],
 ["escallo","Escallo",2,"l","tranquilo",.1,.7,"#8ea0a8 #eaf2f2 #5c6e76",.64,.34,"Plateado y nervioso, amigo de los remolinos."],
 ["boga","Boga del Serena",2,"m","cardumen",.2,1.2,"#748898 #e4eef4 #4a5c6a",.74,.34,"Sube en bandos río arriba cuando huele pan."],
 ["gardi","Gardí de cola roja",2,"m","tranquilo",.1,.8,"#9aa46a #f2e8b8 #b4503a",.6,.42,"La cola roja se ve antes que el pez."],
 ["bordallo","Bordallo",3,"m","ladron",.2,1.1,"#8c9468 #e0dca8 #5a6040",.66,.4,"Chupa el pan del anzuelo con una educación insultante.",{zonas:["ribera_1","ribera_2"]}],
 ["brema","Brema ancha",4,"l","fondeador",.5,3.5,"#a89a6c #ecdfb0 #736642",.72,.62,"Plana como una tabla de pan. Cuando se tumba, pesa el doble.",{a:"dff",zonas:["ribera_2","ribera_3"]}],
 ["rutilo","Rutilo de ojo rojo",4,"m","saltarin",.2,1.5,"#8898a0 #f0f4f4 #a84838",.66,.4,"Dicen que no duerme. El ojo ayuda al rumor.",{a:"per"}],
 ["timalo","Tímalo de estandarte",4,"l","saltarin",.3,2,"#6a7c90 #d4dce8 #444e6a",.78,.36,"Lleva la aleta alta como un pendón en día de feria.",{a:"des",zonas:["ribera_1"],pintas:"#2a3450"}],
 ["lisa_rio","Lisa remontada",5,"m","corredor",.5,3,"#8c9ca8 #eef2f4 #586874",.84,.32,"Vino del mar y no piensa volver.",{a:"vol",rayas:"#70828e"}],
 ["salvelino","Salvelino del molino",5,"l","tramposo",.3,2.5,"#4c6050 #e8884a #2e3c32",.78,.36,"Vientre de brasa y malas intenciones junto a la rueda.",{a:"fue",pintas:"#f0c080",zonas:["ribera_1"]}],
 ["carpa_espejo","Carpa espejo",6,"m","ladron",2,12,"#8a7040 #f0dca0 #5c4826",.8,.56,"Pocas escamas, grandes como monedas.",{a:"vit",placas:"#e8d490",zonas:["ribera_2","ribera_3"]}],
 ["salmon_serena","Salmón del Serena",6,"c","saltarin",2,14,"#7a8c9c #f0c0b0 #4c5c6c",.92,.36,"Remonta saltando las presas. No le gusta que lo interrumpan.",{a:"vol",pintas:"#38424c",zonas:["ribera_1"]}],
 ["lucioperca","Lucioperca turbia",7,"c","tramposo",1.5,9,"#687048 #d8d8b0 #424830",.92,.34,"Mitad lucio, mitad perca, entera desconfiada.",{a:"per",rayas:"#38402a",horas:["atardecer","noche"],zonas:["ribera_2","ribera_3"]}],
 ["reo_plata","Reo de plata",8,"l","corredor",1,7,"#90a4b8 #fafcff #5a6c80",.9,.34,"Una trucha que se fue al mar y volvió con ínfulas.",{a:"des",pintas:"#404c60",horas:["amanecer","noche"]}]],
carrizal:[
 ["pardilla","Pardilla",1,"m","cardumen",.01,.08,"#9a8c64 #e8dcb0 #6a5c3c",.48,.3,"Parda por fuera y por dentro. Abunda donde bebe el ganado."],
 ["colmilleja","Colmilleja",1,"l","tranquilo",.01,.05,"#b09c68 #f0e4bc #74603a",.56,.18,"Se entierra en el fango y deja fuera los ojos.",{largo:1}],
 ["carpin","Carpín de abrevadero",1,"m","tranquilo",.05,.6,"#a87c38 #ecc878 #70501e",.56,.48,"Aguanta barro, sequía y pisotones de vaca."],
 ["jarabugo","Jarabugo",2,"l","ladron",.01,.06,"#7c8c6c #e0e8c8 #525e42",.46,.24,"Tan pequeño que se come el cebo por partes."],
 ["espinoso","Espinoso",2,"l","tranquilo",.01,.03,"#5c7060 #e07858 #3a483e",.48,.26,"Construye nido y lo defiende con tres agujas.",{placas:"#304038"}],
 ["tenca_dorada","Tenca de cañada",3,"l","fondeador",.3,2,"#8c8030 #e8d868 #5c541c",.7,.46,"La pastora dice que trae suerte si la devuelves mirando al este."],
 ["perca_sol","Pez sol",4,"m","ladron",.05,.4,"#4c8c88 #f0b040 #2c5c5a",.52,.52,"Redondo, colorido y con muy mal carácter.",{a:"mag",pintas:"#e87830"}],
 ["black_bass","Bocagrande de charco",5,"c","saltarin",.5,3.5,"#5c7440 #dce0a8 #3a4c28",.78,.46,"Se traga cualquier cosa que quepa. Y alguna que no.",{a:"fue",rayas:"#32401e"}],
 ["locha_vieja","Locha barbuda",6,"l","fondeador",.3,1.8,"#80684c #d8c4a0 #54422e",.76,.22,"Anuncia tormenta revolviéndose en el lodo.",{a:"dff",bigotes:1,largo:1,horas:["atardecer","noche"]}],
 ["carpa_cornuda","Carpa de los carneros",7,"m","acorazado",2,11,"#74603c #d8bc80 #4a3c24",.84,.54,"Tiene dos bultos en la frente y embiste los anzuelos.",{a:"vit",placas:"#c0a468"}]],
acequia:[
 ["bagrejo","Bagrejo",1,"m","cardumen",.03,.2,"#8098a0 #e8f0f0 #52686e",.54,.28,"Baja en fila india por la acequia."],
 ["lamprehuela","Lamprehuela",1,"l","tranquilo",.01,.04,"#a8986c #ecdcb0 #70643e",.54,.16,"Un hilo con ojos. Le gusta la piedra mojada.",{largo:1}],
 ["cavilat","Cavilat",1,"l","tranquilo",.01,.07,"#6c6458 #c8bca8 #443e36",.48,.34,"Mucha cabeza para tan poco pez.",{pintas:"#2e2a24"}],
 ["barbito","Barbo culirrojo",1,"l","tranquilo",.1,.7,"#a88858 #ecd8ac #b4523a",.66,.32,"Barbo de montaña que nunca creció del todo.",{bigotes:1}],
 ["fraile","Frailecillo de acequia",2,"m","ladron",.02,.1,"#6a7a5c #d8dcb8 #44503a",.5,.3,"Asoma la capucha entre las piedras y roba pan.",{rayas:"#38442e"}],
 ["trucha_arroyo","Trucha de arroyo",3,"l","saltarin",.1,.8,"#8c7c44 #f0dc94 #5c5028",.68,.34,"Pequeña y rabiosa. Salta más de lo que mide.",{pintas:"#b4402c"}],
 ["anguilino","Anguila de piedra",4,"l","calambre",.2,1.2,"#585c54 #b8bcac #383c34",.9,.18,"Se mete entre las losas y hay que convencerla.",{a:"des",largo:1}],
 ["carpa_terraza","Carpa de terraza",4,"m","tranquilo",.5,3,"#b47c3c #f0c884 #7c5024",.74,.52,"Engorda con lo que cae de los huertos.",{a:"vit"}],
 ["salto_pena","Saltarrocas",5,"l","saltarin",.2,1.4,"#5c6c80 #d0d8e4 #3a4658",.7,.3,"Sube la acequia a brincos, contra toda lógica de agua.",{a:"vol",pintas:"#e0e8f4"}],
 ["trucha_nieve","Trucha del deshielo",6,"l","corredor",.6,3.5,"#8ca4b0 #f4fcff #586c7a",.82,.34,"Solo come cuando el agua baja helada de la Peña.",{a:"dff",pintas:"#385060",horas:["amanecer"]}],
 ["barbo_pizarra","Barbo de cantera",7,"c","fondeador",1.5,8,"#565a62 #b4b8c0 #36383e",.84,.38,"Ha roto más sedales que piedras un cantero.",{a:"fue",bigotes:1,placas:"#80848c"}]],
gruta:[
 ["gobio_gruta","Gobio pálido",1,"m","tranquilo",.02,.1,"#c8bcb0 #f4ece4 #94887c",.48,.26,"Nunca ha visto el sol y no lo echa de menos."],
 ["blenio_ciego","Blenio sin ojos",1,"m","tranquilo",.02,.09,"#b8a4a0 #ecdcd8 #86706c",.52,.3,"Reconoce las voces. Se esconde de las que gritan."],
 ["lubrigante","Quisquilla de cueva",1,"m","cardumen",.01,.03,"#d8a890 #fce4d4 #a07460",.4,.22,"Transparente como un suspiro. Se ve lo que ha comido.",{bigotes:1}],
 ["sargo_sombra","Sargo de sombra",1,"l","tranquilo",.1,.9,"#585c70 #b0b4c8 #383c4c",.6,.5,"Vive en la boca de la gruta, donde aún entra la marea.",{rayas:"#2c2e3c"}],
 ["cabracho_hondo","Cabrachillo",2,"l","ladron",.1,.6,"#a0503c #e8b090 #6c3224",.54,.44,"Pincha primero y pregunta nunca.",{placas:"#7c3828"}],
 ["brotola","Brótola de grieta",3,"c","fondeador",.3,2.5,"#6c5448 #c8ac9c #463630",.82,.34,"Barbilla en el mentón y ganas de no salir.",{bigotes:1}],
 ["salmonete_luz","Salmonete de fuego frío",4,"l","fantasma",.1,.8,"#c46c80 #ffd4dc #84405a",.62,.34,"Brilla rosado al moverse. Quieto, desaparece.",{a:"mag",bigotes:1,pintas:"#e8f4ff"}],
 ["morena_gruta","Morena de la cueva",5,"c","calambre",1,8,"#4c5c3c #c0c870 #303c26",.94,.2,"Abre la boca para respirar. Parece otra cosa.",{a:"fue",largo:1,pintas:"#d0d060"}],
 ["pez_piedra","Pez piedra",6,"c","acorazado",.5,3,"#5c5850 #a8a090 #3a3832",.66,.56,"Si lo pisas, lo recuerdas. Si lo pescas, también.",{a:"dff",placas:"#787060"}],
 ["mero_hondo","Mero de la bóveda",7,"c","fondeador",5,30,"#54483c #a8947c #342c24",.94,.54,"Cabe justo en su agujero y lleva años sin moverlo.",{a:"vit",pintas:"#8c7c64"}]],
charca:[
 ["gambusia","Gambusia",1,"m","cardumen",.01,.02,"#90a080 #e4f0d0 #607050",.4,.24,"Se come los mosquitos. El oasis le está agradecido."],
 ["fartet","Fartet rayado",1,"m","tranquilo",.01,.03,"#b8a868 #f4ecc0 #7c6c3c",.42,.32,"Rayas de pijama y vida sencilla.",{rayas:"#584c28"}],
 ["tilapia_palma","Mojarra del palmeral",1,"m","tranquilo",.1,1.2,"#788470 #d4dcc4 #4c5444",.64,.54,"Guarda a las crías en la boca. Muy responsable.",{rayas:"#48503e"}],
 ["cacho_sal","Cacho salobre",1,"l","tranquilo",.1,.6,"#a0a488 #eeeedc #6c705a",.6,.36,"El agua salada le parece sosa."],
 ["saltasal","Saltasal",2,"l","saltarin",.02,.15,"#c09870 #f8e0c0 #886448",.48,.3,"Sale a tomar el sol a la orilla y vuelve ofendido."],
 ["barbo_oasis","Barbo del datilar",3,"l","corredor",.4,2.5,"#c09440 #f4dc90 #846224",.78,.36,"Come dátiles caídos. Se le nota en el sabor.",{bigotes:1}],
 ["cromis","Joya del pozo",4,"m","ladron",.05,.4,"#b43c48 #6cd4e4 #74222c",.56,.44,"Rojo con motas turquesa. Los niños no creen que sea real.",{a:"mag",pintas:"#8ce4f0"}],
 ["siluro_arena","Bagre de arena",5,"c","fondeador",1,7,"#c0a878 #f0e0bc #887450",.88,.34,"Se arrastra por el fondo como quien cruza un desierto.",{a:"dff",bigotes:1}],
 ["anguila_duna","Anguila de duna",5,"l","calambre",.3,2,"#b08c50 #ecd498 #78602e",.94,.18,"Se mete en la arena húmeda hasta la luna siguiente.",{a:"des",largo:1,horas:["atardecer","noche"]}],
 ["coracino","Coracino del pozo hondo",6,"l","acorazado",1,6,"#4c5464 #9ca8bc #303644",.7,.54,"Negro azulado y con coraza. Nadie sabe lo hondo que es el pozo.",{a:"vit",placas:"#6c7890"}],
 ["pez_espejismo","Pez espejismo",8,"m","fantasma",.2,1.5,"#98c4d0 #fff4dc #c8a870",.7,.44,"Lo ves, tiras, no está. Luego sí.",{a:"per",horas:["tarde","atardecer"]}]],
playa:[
 ["sardina","Sardina",1,"m","cardumen",.02,.15,"#5c88a8 #f4f8fc #3a5c78",.6,.24,"Plata viva. A la brasa no hay quien le discuta."],
 ["gobio_mar","Chaparrudo",1,"l","tranquilo",.02,.1,"#8c7860 #d8c4a4 #5c4e3e",.48,.34,"Vive en los charcos de marea y se cree enorme.",{pintas:"#4c3e2e"}],
 ["aguja","Aguja de mar",1,"m","tranquilo",.05,.5,"#5c9c88 #e0f4e8 #3a6c5c",.96,.16,"Pico largo, cuerpo largo, paciencia corta.",{largo:1}],
 ["salema","Salema rayada",1,"m","cardumen",.1,.9,"#8ca4b4 #f0f4e8 #d0a838",.66,.4,"Rayas doradas. Pasa en bando mirando de reojo.",{rayas:"#d0a838"}],
 ["caballa","Caballa",3,"l","corredor",.2,1.2,"#38788c #e4f0f4 #1e4c5c",.76,.28,"No sabe nadar despacio.",{rayas:"#14303c"}],
 ["pulpera","Lubina de rompiente",4,"c","tramposo",.5,5,"#788894 #eef2f6 #4c5a64",.86,.36,"Caza entre la espuma y finge que no le interesas.",{a:"des"}],
 ["lenguado","Lenguado",5,"l","fondeador",.3,2.5,"#a48c64 #f4ead0 #705c3c",.84,.4,"Los dos ojos al mismo lado y ambos te juzgan.",{a:"dff",pintas:"#604c30"}],
 ["peje_ancla","Corvina de los Restos",7,"c","corredor",4,25,"#8c8478 #e8dcc8 #5c564c",.94,.4,"Ronca bajo los barcos hundidos.",{a:"vit",horas:["atardecer","noche"]}],
 ["pez_espada","Aguja imperial",9,"c","saltarin",20,90,"#34507c #d4e0f0 #1e2e4c",1,.3,"Salta tan alto que tapa el sol un momento.",{a:"fue",rayas:"#6c8cc0"}],
 ["marrajo_viejo","Marrajo de los Restos",10,"cebo_marrajo","corredor",60,160,"#566878 #dce4e8 #364450",1,.42,"Lleva un arpón oxidado en el lomo y la cuenta de quién se lo puso.",{a:"fue",zonas:["palmeral_2"]}]],
termal:[
 ["burbujo","Burbujo",1,"m","tranquilo",.01,.06,"#d89070 #ffe8d4 #a06048",.44,.44,"Redondo y tibio. Suelta burbujas al asustarse."],
 ["gupi_vapor","Colilla de vapor",1,"m","cardumen",.01,.02,"#e8a040 #fff0c0 #b06820",.42,.26,"Una cola enorme con un pez pegado."],
 ["molly_ceniza","Mollo de ceniza",1,"m","tranquilo",.01,.05,"#54504c #a8a098 #34302e",.48,.34,"Negro como el hollín de Hornalba."],
 ["locha_tibia","Locha de balneario",1,"l","tranquilo",.02,.12,"#c8a488 #f4dcc8 #8c705a",.62,.2,"Hace masajes en los tobillos sin que se los pidan.",{largo:1,bigotes:1}],
 ["lapillo","Lapillo",2,"l","ladron",.03,.2,"#9c4c3c #e89878 #683024",.5,.36,"Rojo oscuro, con motas como piedra volcánica.",{pintas:"#ffc070"}],
 ["barbo_sulfuro","Barbo de azufre",3,"l","fondeador",.3,2,"#c4b040 #f8ec9c #887824",.76,.34,"Huele fuerte. Guisado, sorprendentemente bien.",{bigotes:1}],
 ["tilapia_brasa","Mojarra escaldada",4,"m","tramposo",.3,2.2,"#d46c4c #ffd0b0 #944030",.66,.52,"Parece cocida de antemano. No lo está.",{a:"vit",rayas:"#8c3424"}],
 ["pez_tubo","Sifón de caldera",5,"l","calambre",.2,1.5,"#7c6c5c #d4c4ac #50443a",.94,.18,"Vive en las viejas cañerías de los baños.",{a:"dff",largo:1}],
 ["koi_termal","Carpa de la bañista",6,"m","saltarin",2,9,"#f0e8e0 #ffffff #d0502c",.82,.52,"Blanca con un sello rojo. Las ancianas la saludan.",{a:"dfm",pintas:"#d0502c"}],
 ["pez_brasero","Escamahumo",7,"c","acorazado",1.5,8,"#44383c #e06830 #2a2024",.8,.46,"Entre escama y escama le sale un vaho naranja.",{a:"fue",placas:"#f08838"}],
 ["rey_vapor","Señor de las nieblas",9,"larvas","fantasma",3,15,"#c0ccd8 #fcfcff #8494a8",.94,.46,"Solo asoma cuando el vapor no deja verse las manos.",{a:"mag",bigotes:1,horas:["noche","amanecer"]}]],
vidrio:[
 ["gobio_ceniza","Gobio de ceniza",1,"l","tranquilo",.02,.12,"#706a68 #c4bcb4 #484442",.48,.28,"Se confunde con la arena negra.",{pintas:"#302c2a"}],
 ["pejerrey","Pejerrey de cristal",1,"m","cardumen",.02,.1,"#9cc4c8 #f4ffff #6c949c",.6,.2,"Se le ve la espina. A él no le importa."],
 ["vaqueta","Vaquilla de roca",1,"l","tranquilo",.05,.3,"#a4644c #ecc4a4 #704030",.6,.4,"Curiosa. Muerde y se queda mirando.",{rayas:"#64382a"}],
 ["castanuela","Castañuela negra",1,"m","cardumen",.03,.2,"#383844 #707088 #20202a",.54,.46,"Sombras con cola que rondan los cortados."],
 ["salpa","Salpa de obsidiana",2,"m","ladron",.1,.8,"#2c3034 #788090 #141618",.68,.36,"Reluce como un filo recién roto.",{placas:"#a0acc0"}],
 ["jurel_cristal","Jurel de cristal",3,"l","corredor",.3,2,"#6ca4bc #f0fcff #44748c",.78,.3,"Atraviesa las olas como si no estuvieran."],
 ["pez_ballesta","Ballesta tiznada",4,"c","tramposo",.3,2,"#4c5868 #e8a850 #303844",.66,.56,"Levanta una espina como gatillo y se atranca.",{a:"per",placas:"#283040"}],
 ["dentudo","Dentón de ceniza",5,"c","saltarin",1,7,"#80707c #e4d0d8 #544852",.82,.42,"Sonríe con todos los dientes. No es simpatía.",{a:"fue"}],
 ["rascacio_lava","Cabracho de escoria",6,"c","acorazado",.5,3.5,"#8c2c24 #f08848 #581a14",.7,.52,"Rojo de horno y lleno de agujas.",{a:"dfm",placas:"#541810"}],
 ["manta_humo","Raya de humo",7,"c","fondeador",5,28,"#48444c #b0a8b4 #2c2a30",.98,.3,"Vuela por debajo del agua y levanta nubes negras.",{a:"dff",pintas:"#8c8494"}]],
hielo:[
 ["gobio_escarcha","Gobio de escarcha",1,"l","tranquilo",.01,.07,"#98acb8 #e8f4fc #687c88",.46,.26,"Duerme con un ojo abierto y el otro helado."],
 ["foxino_nieve","Foxino de nieve",1,"m","cardumen",.01,.04,"#b8ccd4 #ffffff #889ca8",.42,.24,"Se apelotona bajo el agujero buscando luz."],
 ["acerina","Acerina",1,"l","tranquilo",.03,.2,"#8c8c5c #dcdcb0 #5c5c3a",.56,.38,"Babosa, espinosa y muy puntual en la sopa.",{pintas:"#48482c"}],
 ["albur_polar","Albur de ventisca",2,"m","ladron",.05,.3,"#90a0b0 #f0f8ff #606c7c",.6,.26,"Come deprisa, que se enfría."],
 ["coregono","Corégono azul",3,"m","cardumen",.2,1.5,"#6c8cb4 #e8f4ff #486084",.74,.34,"Azul como el hielo viejo."],
 ["salvelino_artico","Salvelino rojo de hielo",4,"l","saltarin",.4,3,"#40586c #e45c38 #28384a",.8,.36,"El vientre rojo es lo único cálido del lago.",{a:"vit",pintas:"#f8c8a8"}],
 ["timalo_hielo","Tímalo escarchado",5,"l","saltarin",.3,2,"#7890ac #e0ecfc #50647c",.78,.36,"Su aleta alta se queda tiesa al salir del agua.",{a:"des",pintas:"#34486c"}],
 ["trucha_glaciar","Trucha glaciar",6,"c","corredor",2,12,"#b4ccd8 #ffffff #7c98a8",.9,.36,"Casi transparente. Se adivina por la sombra.",{a:"dff",pintas:"#688898"}],
 ["salmon_blanco","Salmón de invierno",8,"c","tramposo",5,25,"#c8d4dc #fff4f0 #c06c5c",.94,.36,"Sube cuando todo lo demás se ha rendido.",{a:"vit",horas:["noche","amanecer"]}]]};
{const C={m:"migas",l:"lombrices",c:"carne_cangrejo"},
 // por nivel 1 a 10: experiencia, precio, lo que cura, fuerza, metros, astucia y lo común que es
 XP=[3,5,9,12,16,19,23,28,33,58],PRE=[3,7,11,17,25,32,41,50,62,125],VID=[9,22,30,35,43,47,59,66,76,120],FZ=[.65,.85,1,1.15,1.3,1.3,1.45,1.5,1.65,1.95],DIS=[5,7,7,9,9,9,10,10,12,14],AST=[0,12,20,30,42,52,60,72,80,100],PES=[.6,.32,.25,.22,.17,.15,.11,.08,.06,.025],
 PAUTA={tranquilo:[4,2,2,2],saltarin:[3,2,4,1],fondeador:[3,1,1,4],corredor:[2,4,1,2],tramposo:[3,3,1,2],calambre:[2,2,1,5],acorazado:[2,3,1,4],cardumen:[4,2,2,1],ladron:[3,3,2,1],fantasma:[2,3,4,2]};
 for(const[agua,l]of Object.entries(TANDA1))for(const[id,nombre,nivel,cebo,m,a0,a1,col,tx,ty,d,x={}]of l){const i=nivel-1,{a,...y}=x;
  PECES[id]={nombre,...(agua==="serena"?{solo:1}:{aguas:agua}),nivel,peso:PES[i],xp:XP[i],precio:PRE[i],vida:VID[i],F:FZ[i],dist:DIS[i],ast:AST[i],pauta:PAUTA[m],kg:[a0,a1],cebo:C[cebo]||cebo,col:col.split(" "),t:[tx,ty],d,m,...y};
  if(a)ATR_TANDA[id]=a}}
// ---------- rareza, maña, cañas y cebos (sistema de los 500 peces, 25-12-2026) ----------
// Rareza de cada especie: la que diga su ficha (r) o la que sale de su nivel.
const RAREZAS_PEZ=["Común","Poco común","Raro","Épico","Legendario"],MULT_RAREZA=[2,2.8,4,6,10];
for(const p of Object.values(PECES))p.r=p.r??(p.nivel<=2?0:p.nivel<=5?1:p.nivel<=7?2:p.nivel<=9?3:4);
// Con qué tiempo pican (clima.js). Solo raros, épicos y legendarios; los comunes pican con cualquiera.
const CLIMA_PEZ_TXT={despejado:"cielo despejado",niebla:"niebla",lluvia:"lluvia",tormenta:"tormenta",nieve:"nieve",ventisca:"ventisca",ceniza:"ceniza"};
Object.entries({"lluvia tormenta":"anguila siluro esturion salmon_serena lucioperca locha_vieja","niebla lluvia":"lamprea reo_plata","niebla lluvia tormenta":"abuelo_rio","niebla":"peje_ancla rey_vapor","niebla tormenta":"marrajo_viejo",
 "nieve ventisca":"lota abuela_hielo salmon_blanco","despejado":"trucha_luna pez_espejismo pez_espada trucha_glaciar","ceniza":"manta_humo"})
 .forEach(([c,l])=>l.split(" ").forEach(id=>PECES[id].clima=c.split(" ")));
// Cómo pelea. Sin entrada, «tranquilo».
const MANAS={tranquilo:["Tranquilo","Pelea sin sorpresas."],saltarin:["Saltarín","Cuando se va de lado, salta fuera del agua y tarda el doble en parar."],fondeador:["Fondeador","Se atranca: cuando se hunde, tarda el doble en salir."],
 corredor:["Corredor","Carreras largas: si no le das sedal, se aleja mucho."],tramposo:["Tramposo","A veces finge quedarse quieto y tira. Se le nota el temblor."],calambre:["Calambre","Si tiras demasiado rato seguido, da un calambre."],
 acorazado:["Acorazado","Casi no se acerca hasta que está cansado."],cardumen:["Cardumen","A veces pican dos en el mismo lance."],ladron:["Ladrón de cebo","La picada dura muy poco."],fantasma:["Fantasma","De noche casi no se ve: míralo en el agua."]};
Object.entries({saltarin:"trucha sabalo chubasquin trucha_pizarra",fondeador:"tenca congrio lota bagre_bajante raya_arena",corredor:"barbo dorada vela_vidrio farra",tramposo:"lucio pulmonado carpa_banos",
 calambre:"anguila lamprea",acorazado:"siluro esturion escorpora barbo_hierro",cardumen:"perca boqueron eperlano",ladron:"carpa pez_nube",fantasma:"trucha_luna abuelo_rio abuela_hielo rape_farol"})
 .forEach(([m,l])=>l.split(" ").forEach(id=>PECES[id].m=m));
for(const p of Object.values(PECES))p.m=p.m||"tranquilo";
// Cañas: vale la mejor que lleves en la bolsa y sepas usar (nivel de pescador). F: cuánto de la fuerza del pez llega al sedal. merito: puntos para que piquen épicos y legendarios.
const CANAS={cana_pescar:{nombre:"Caña de pescar",nivel:1,F:1,merito:0},
 cana_fresno:{nombre:"Caña de fresno",nivel:4,precio:120,F:.93,merito:1,d:"Cede mejor: el sedal se tensa algo menos. Desde pescador 4"},
 cana_hierro:{nombre:"Caña con refuerzo de hierro",nivel:8,precio:450,F:.85,merito:2,d:"Aguanta peces fuertes. Desde pescador 8"},
 cana_hielo:{nombre:"Caña corta de hielo",nivel:7,precio:600,F:.8,merito:4,aguas:["hielo"],d:"Muy buena en el lago helado; fuera, como una de pescar. Se forja. Desde pescador 7"},
 cana_mar:{nombre:"Caña de costa",nivel:7,precio:600,F:.8,merito:4,aguas:["playa","vidrio","gruta"],d:"Muy buena en el mar y las grutas marinas; fuera, como una de pescar. Se forja. Desde pescador 7"},
 cana_maestra:{nombre:"Caña de maestro",nivel:14,precio:900,F:.8,merito:5,d:"La que usan los que ya no tienen nada que demostrar. Se forja. Desde pescador 14"}};
function mejorCana(tiene,nivel,agua){const l=Object.entries(CANAS).filter(([id,c])=>tiene(id)&&nivel>=c.nivel).map(([id,c])=>c.aguas&&!c.aguas.includes(agua)?{id,...CANAS.cana_pescar,nombre:c.nombre}:{id,...c});
 return l.sort((a,b)=>b.merito-a.merito||a.F-b.F)[0]||null}
// Lo que dejan los peces raros, épicos y legendarios al limpiarlos (1, 2 o 3): sirve para las cañas buenas y los cebos de legendario (forja.js).
const MATERIALES_PEZ={escama_coraza:{nombre:"Escama acorazada",tipo:"piel",valor:40,d:"De peces raros con coraza"},piel_resbalosa:{nombre:"Piel resbaladiza",tipo:"piel",valor:36,d:"De peces raros alargados"},
 espina_pez:{nombre:"Espina de pez grande",tipo:"colmillo",valor:30,d:"De peces raros con pintas o bigotes"},nacar_rio:{nombre:"Nácar",tipo:"gema",valor:45,d:"De los demás peces raros"}};
function materialPez(id){const p=PECES[id];return p.r<2?null:[p.placas?"escama_coraza":p.largo?"piel_resbalosa":p.bigotes||p.pintas?"espina_pez":"nacar_rio",p.r-1]}
// Peso y efectos al comer. Cada pez pescado es un objeto aparte con su kg: los grandes curan más (×0,8 a ×1,5) y valen más (×0,6 a ×2).
// Desde nivel 4, comido fuera de combate, sube un atributo un rato (uno a la vez). Los de nivel 9 y 10 dan además +1 para siempre, una vez por especie y personaje (7 en todo el juego).
const PEZ_RATO={barbo:"fue",lucio:"des",anguila:"des",siluro:"fue",trucha_luna:"mag",esturion:"dff",abuelo_rio:"dfm",sabalo:"des",lamprea:"vol",trucha_pizarra:"dff",congrio:"dff",rape_farol:"per",pulmonado:"vol",dorada:"per",raya_arena:"dff",carpa_banos:"dfm",escorpora:"dfm",vela_vidrio:"des",farra:"dff",lota:"vol",abuela_hielo:"dfm",bagre_bajante:"per",pez_nube:"mag",barbo_hierro:"dff",anguila_brasa:"fue",...ATR_TANDA};
const PEZ_SIEMPRE={esturion:"vit",abuelo_rio:"vol",rape_farol:"per",pez_nube:"mag",vela_vidrio:"des",abuela_hielo:"dff",anguila_brasa:"fue",marrajo_viejo:"dfm"};
const ratoPez=id=>({k:PECES[id].nivel>=7?3:2,h:PECES[id].nivel>=9?8:6});
const tallaPez=(id,kg)=>{const[a,b]=PECES[id].kg;return Math.max(0,Math.min(1,(kg-a)/(b-a)))};
// Precio de venta: la especie (precio), su rareza y el peso de esa pieza. La tienda paga la mitad del valor.
const valorPez=(id,kg)=>Math.max(1,Math.round(PECES[id].precio*MULT_RAREZA[PECES[id].r]*(.6+1.4*tallaPez(id,kg))));
// Vender muchos de la misma especie el mismo día paga cada vez menos: −10 % por cada uno ya vendido, hasta la mitad.
const mermaPez=(pj,it)=>PECES[it.id]?Math.max(.5,1-.1*((pj.ventaPez&&pj.ventaPez.n[it.id])||0)):1;
const ventaPezDia=(pj,dia)=>{if(!pj.ventaPez||pj.ventaPez.dia!==dia)pj.ventaPez={dia,n:{}}};
const apuntarVentaPez=(pj,id,k)=>{if(PECES[id]&&pj.ventaPez)pj.ventaPez.n[id]=(pj.ventaPez.n[id]||0)+k};
const pezNoSeVende=it=>!!PECES[it.id]&&PECES[it.id].r===4;
// Lo que da un pez de ese peso (sin kg: los guardados antes de pesar cada uno, que dan lo de siempre).
function datosPez(id,kg){const p=PECES[id],f=kg===undefined?1:.8+.7*tallaPez(id,kg),vida=Math.round(p.vida*f),eneP=p.eneP&&Math.round(p.eneP*f*100)/100,mana=p.mana&&Math.round(p.mana*f),r=PEZ_RATO[id]&&ratoPez(id),nom=k=>typeof ATR_NOMBRE!=="undefined"?ATR_NOMBRE[k]:k;
 return{vida,...(eneP?{eneP}:{}),...(mana?{mana}:{}),...(p.quita?{quita:p.quita}:{}),d:`Cura ${vida} de Vida${eneP?` y +${Math.round(eneP*100)} % de Energía`:""}${mana?` y +${mana} de Maná`:""}${p.quita?` y quita ${p.quita.join(" y ")}`:""}${r?`. Comido con calma (fuera de combate): +${r.k} de ${nom(PEZ_RATO[id])} durante ${r.h} h`:""}${PEZ_SIEMPRE[id]?` y +1 de ${nom(PEZ_SIEMPRE[id])} para siempre, solo la primera vez`:""}`}}
const pezObj=it=>PECES[it.id]?{...OBJ[it.id],...datosPez(it.id,it.kg)}:OBJ[it.id];
// Lo que se gana al comerlo fuera de combate, además de curar. Devuelve el texto del aviso.
function comerPez(pj,id,min){const t=[];if(PEZ_SIEMPRE[id]&&!(pj.festines||{})[id]){const k=PEZ_SIEMPRE[id];(pj.festines=pj.festines||{})[id]=1;pj.atr[k]++;t.push(`+1 de ${ATR_NOMBRE[k]} para siempre`)}
 if(PEZ_RATO[id]){const r=ratoPez(id);pj.guiso={atr:PEZ_RATO[id],k:r.k,hasta:min+r.h*60};t.push(`+${r.k} de ${ATR_NOMBRE[PEZ_RATO[id]]} durante ${r.h} h`)}
 return t.length?` ${t.join(" y ")}.`:""}
// En combate no se ofrece el que aún guarda su +1: se desperdiciaría.
const pezReservado=(pj,id)=>!!(PEZ_SIEMPRE[id]&&!(pj.festines||{})[id]);
// Qué agua es cada mapa. Los que no están aquí son «serena». En las dulces pican también, menos, los peces comunes del Serena.
const AGUAS={carrizo_1:"carrizal",carrizo_2:"carrizal",terrazas_2:"acequia",gruta_1:"gruta",palmeral_1:"charca",palmeral_2:"playa",banos_1:"termal",vidrio_1:"vidrio",lago_1:"hielo",tv_1:"lluvia",ol_2:"temple"};
const AGUA_NOMBRE={serena:"Aguas del Serena",carrizal:"Cañada del Carrizo",acequia:"Acequia de la Peña",gruta:"Gruta marina",charca:"Charcas del Palmeral",playa:"Playa de los Restos",termal:"Baños Viejos",vidrio:"Costa de Vidrio",hielo:"Lago helado",lluvia:"Jardín de la lluvia",temple:"Alberca del temple"};
const AGUA_OCULTA={lluvia:"tv_1",temple:"ol_2"}; // de lugares especiales: no salen en el libro hasta haber estado allí
const AGUA_DULCE=["carrizal","acequia","hielo"];
// Los del Serena que llevan su nombre o un sitio suyo no salen fuera de él.
["trucha","carpa","lucio","esturion","abuelo_rio"].forEach(id=>PECES[id].solo=1);
const pescaAqui=(p,mapa)=>{const w=AGUAS[mapa]||"serena";return p.aguas?p.aguas===w:w==="serena"||AGUA_DULCE.includes(w)&&!p.solo};
// Cebos. migas = siempre a mano. Los demás se gastan de la bolsa, uno por lance.
// Cada pez tiene su cebo (p.cebo): con él pica el doble. Los de región valen para los peces de sus aguas; el resto, para un tipo de pez.
const CEBOS={migas:["Migas de pan","Gratis. Cualquier pez puede morder, y a algunos les encantan."],lombrices:["Lombrices","Atraen a truchas, percas, tencas, barbos y anguilas."],carne_cangrejo:["Carne de cangrejo","Para los grandes cazadores del río."],
 grillos:["Grillos","Para los saltarines y los corredores."],masa:["Masa de pan y queso","Para los que gustan de las migas, y salen piezas más grandes."],larvas:["Larvas de junco","Atraen a los peces menos corrientes."],
 cebo_serena:["Mosca del Serena","Cebo del Vado: para las aguas del Serena."],cebo_carrizo:["Gusano de abrevadero","Cebo de Prado Hondo: para la Cañada del Carrizo."],cebo_pena:["Queso de cueva","Cebo de la Peña: para la acequia y las grutas."],
 cebo_abuelo:["Corazón del Remanso","Solo el Abuelo del río le hace caso. Se cocina."],cebo_abuela:["Ofrenda de pan negro","La Abuela del hielo la reconoce. Se cocina."],cebo_brasa:["Yema de fragua","Lo único que despierta a la Anguila de brasa. Se cocina."],cebo_marrajo:["Señuelo del arponero","El que usaba quien clavó aquel arpón. Se cocina."],
 cebo_oasis:["Dátil fermentado","Cebo del Oasis: para las charcas y la playa."],cebo_hornalba:["Pasta de ceniza","Cebo de Hornalba: para los baños y la costa de vidrio."],cebo_hielo:["Tripa ahumada","Cebo de Albanieve: para el hielo."]};
const CEBO_AGUAS={cebo_serena:["serena"],cebo_carrizo:["carrizal"],cebo_pena:["acequia","gruta"],cebo_oasis:["charca","playa"],cebo_hornalba:["termal","vidrio"],cebo_hielo:["hielo"]};
const PRECIO_CEBO={lombrices:2,grillos:4,masa:3,larvas:8,cebo_serena:6,cebo_carrizo:6,cebo_pena:6,cebo_oasis:6,cebo_hornalba:6,cebo_hielo:6,cebo_abuelo:40,cebo_abuela:40,cebo_brasa:40,cebo_marrajo:40};
// Cada legendario solo muerde su cebo especial, que no se vende: se cocina con lo que dejan los peces raros.
for(const[id,c]of[["abuelo_rio","cebo_abuelo"],["abuela_hielo","cebo_abuela"],["anguila_brasa","cebo_brasa"],["marrajo_viejo","cebo_marrajo"]])PECES[id].cebo=c;
// Cuánto multiplica el cebo las ganas de picar de un pez.
function gustaCebo(p,cebo){const w=p.aguas||"serena",reg=CEBO_AGUAS[cebo];
 if(reg)return reg.includes(w)?2:.3;
 if(cebo==="grillos")return p.m==="saltarin"||p.m==="corredor"?2.5:.6;
 if(cebo==="masa")return p.cebo==="migas"?2:.6;
 if(cebo==="larvas")return p.r===1||p.r===2?1.8:.6;
 return p.cebo===cebo?2:cebo==="migas"?.7:.5}
const PESCA_LANCES=3,PESCA_MIN=30,PESCA_AGUANTE=32,PESCA_RAPIDO=.9,MAESTRIA_XP=[1,1.25,1.5]; // lances por sitio y día · minutos de juego por lance · segundos de pelea hasta que cede el anzuelo

// ---------- motor (sin pantalla: se prueba con node) ----------
const PescaMotor=(()=>{
 const INT=["descansa","tira","lado","fondo"],BUENA={descansa:"tirar",tira:"soltar",fondo:"bajar",lado:"ladear"},tope=(v,a,b)=>Math.max(a,Math.min(b,v));
 // Qué pica: nivel de oficio, sitio, hora y cebo. o:{nivel,mapa,fase,cebo}
 // o:{nivel,mapa,fase,cebo, clima (clima.js), cana (mejorCana), suerte (puntos de bonoSuerte), tiene (libro de peces)}
 const sitio=(p,o)=>p.nivel<=o.nivel&&pescaAqui(p,o.mapa),aDeshora=(p,o)=>p.horas&&!p.horas.includes(o.fase);
 const malTiempo=(p,o)=>p.clima&&o.clima&&!p.clima.includes(o.clima); // bajo tierra no hay clima: no estorba
 const pesoPez=(p,o)=>!sitio(p,o)?0:p.peso*(!p.zonas||p.zonas.includes(o.mapa)?1:.2)*(aDeshora(p,o)?.15:1)*(malTiempo(p,o)?.35:1)*gustaCebo(p,o.cebo)*(p.nivel===1?Math.max(.15,1-.09*(o.nivel-1)):1+.1*(o.nivel-p.nivel))*(p.r===2?1+(o.suerte||0)/10:1);
 const suCebo=(p,o)=>p.cebo===o.cebo||!!(CEBO_AGUAS[o.cebo]&&CEBO_AGUAS[o.cebo].includes(p.aguas||"serena")),cana=o=>(o.cana&&o.cana.merito)||0;
 // Probabilidad (en %) de que pique ese legendario o ese épico en este lance. Sin las condiciones, 0: la suerte no las sustituye.
 function probRaro(id,o){const p=PECES[id];if(!sitio(p,o))return 0;
  if(p.r===4){if(o.tiene&&o.tiene[id]||p.cebo!==o.cebo||aDeshora(p,o)||malTiempo(p,o)||p.zonas&&!p.zonas.includes(o.mapa))return 0;
   return Math.min(20,3+.6*(o.nivel-p.nivel)+cana(o)+4)+(o.suerte||0)}
  const m=(4+(o.nivel-p.nivel)+cana(o)+(suCebo(p,o)?6:0)+(o.cebo==="larvas"?4:0))*(aDeshora(p,o)?.25:1)*(malTiempo(p,o)?.4:1)*(p.zonas&&!p.zonas.includes(o.mapa)?.3:1);
  return Math.min(40,m)+(o.suerte||0)*(m>0)}
 function elegirPez(o,rnd=Math.random){const ids=Object.keys(PECES);
  for(const id of ids)if(PECES[id].r===4&&rnd()*100<probRaro(id,o))return id;
  const sortea=l=>{let r=rnd()*l.reduce((s,x)=>s+x[1],0);for(const[id,w]of l){r-=w;if(w&&r<=0)return id}return(l.find(x=>x[1])||[])[0]};
  const ep=ids.filter(id=>PECES[id].r===3).map(id=>[id,probRaro(id,o)]).filter(x=>x[1]),pe=Math.max(0,...ep.map(x=>x[1]));
  if(rnd()*100<pe)return sortea(ep);
  return sortea(ids.filter(id=>PECES[id].r<3).map(id=>[id,pesoPez(PECES[id],o)]))}
 // j: {nivel (oficio), fue, des, per, noche, cana}. limpia: clavó el anzuelo enseguida.
 function crear(id,j,limpia,rnd=Math.random){const p=PECES[id],C={id,j,dist:p.dist+rnd()*2,tension:limpia?20:38,fuerza:100,t:0,fin:null,aguante:Math.max(PESCA_AGUANTE,22+2.2*p.dist),hace:null,resta:0,lleva:0,seguido:0,flojo:0,chispa:0,antes:null,juzgado:0,gestos:0,rapidos:0,premio:0,susto:0,grande:rnd()<Math.min(.4,j.nivel*.04+(j.masa?.15:0))};
  C.dist0=C.dist;C.kg=Math.round((p.kg[0]+(p.kg[1]-p.kg[0])*(C.grande?.75+.25*rnd():.75*Math.pow(rnd(),1.4)))*100)/100;prepara(C,rnd);return C}
 // El pez decide qué hace y durante cuánto. Perspicacia y oficio (lectura) alargan cada gesto y evitan que empiece borroso (niebla).
 function prepara(C,rnd){const p=PECES[C.id],antes=C.hace,lectura=tope(66+C.j.per*.6+C.j.nivel*3-p.ast,25,95);C.lleva=0;C.niebla=0;C.finta=0;C.ojo=0;C.juzgado=0;C.tarda=0; // tarda: rato en que el gesto aún no se distingue
  if(C.fuerza<=0){C.hace="descansa";C.cola=null;C.resta=9;return}
  const w=p.pauta.map((x,i)=>INT[i]===antes?0:i?x:x+(100-C.fuerza)/20);let r=rnd()*w.reduce((a,b)=>a+b,0),i=0;while(i<3&&(r-=w[i])>=0)i++;
  C.hace=INT[i];C.resta=(1.1+rnd()*.9)*(.75+lectura/200)*(1-.04*p.r); // los raros cambian antes y castigan más
  if(p.m==="saltarin"&&C.hace==="lado"||p.m==="fondeador"&&C.hace==="fondo")C.resta*=1.8; // insiste el doble
  if(p.m==="tramposo"&&C.hace==="tira"&&rnd()<.5){C.finta=.7;C.resta+=.7;C.tarda=.7;C.ojo=rnd()*100<lectura?1:0}
  else if(rnd()*100>=lectura){C.niebla=.45;C.resta+=.45;C.tarda=.45}}
 // Avanza la pelea dt segundos con el botón que el jugador tiene puesto (acc: tirar, soltar, bajar, ladear o null).
 function paso(C,acc,dt,rnd=Math.random){if(C.fin)return null;const p=PECES[C.id],F=p.F*((C.j.cana&&C.j.cana.F)||1)*(.6+.4*C.fuerza/100)/(1+(C.j.nivel-1)*.04+C.j.des*.004),h=C.hace,bien=BUENA[h]===acc,tira=3+C.j.fue*.03;let dd=0,dn=0,df=0;
  if(!acc){dd=h==="tira"?.8:0;dn=h==="descansa"?-6:14*F}
  else if(acc==="tirar"){if(bien){dd=-tira;dn=8*F;df=-6}else{dd=-tira/4;dn=38*F;df=-8}}
  else if(acc==="soltar"){dd=bien?.8:1.5;dn=-22;df=bien?-24:-2}
  else if(acc==="bajar"){if(bien){dd=-1.6;dn=4*F;df=-18}else{dd=.4;dn=h==="descansa"?-6:22*F;df=-4}}
  else{if(bien){dd=-1.6;dn=4*F;df=-18}else{dd=.5;dn=h==="descansa"?4*F:26*F;df=-6}}
  if(p.m==="corredor"&&h==="tira"){if(bien)df-=8;else dd+=.8}
  if(p.m==="acorazado"&&dd<0&&C.fuerza>50)dd*=.4;
  if(!bien&&dn>0)dn*=C.lleva-C.tarda<.65-.06*p.r?.3:1+.18*p.r; // acaba de cambiar: hay un instante para reaccionar
  // Si pasa el momento sin el botón que toca, el pez lo aprovecha: se lleva sedal, se repone o tensa más.
  if(!bien&&C.lleva-C.tarda>1.3){if(h==="descansa")df+=10;else{dd+=.6;df+=5;dn+=8*F}}
  // La rapidez cuenta: se juzga solo la primera pulsación tras cada gesto (aporrear botones no vale).
  C.premio=Math.max(0,C.premio-dt);C.susto=Math.max(0,C.susto-dt);
  if(!C.juzgado&&acc!==C.antes&&acc){C.juzgado=1;C.gestos++;if(!bien)C.susto=.4;else if(C.lleva-C.tarda<=PESCA_RAPIDO){C.rapidos++;C.premio=.6;C.fuerza=Math.max(0,C.fuerza-7);C.tension=Math.max(8,C.tension-6)}else if(C.lleva-C.tarda<=PESCA_RAPIDO*1.6){C.premio=.25;C.fuerza=Math.max(0,C.fuerza-3)}}
  C.antes=acc;
  const s=dt/1.4,antes=C.tension;
  C.dist=Math.max(0,C.dist+dd*s);C.tension+=dn*s;C.fuerza=tope(C.fuerza+df*s,0,100);
  C.seguido=acc==="tirar"?C.seguido+dt:0;C.chispa=Math.max(0,C.chispa-dt);
  if(p.m==="calambre"&&C.seguido>2){C.tension+=25;C.seguido=0;C.chispa=.6}
  if(bien)C.tension=Math.max(Math.min(8,antes),C.tension);
  C.t+=dt;C.lleva+=dt;C.resta-=dt;C.niebla=Math.max(0,C.niebla-dt);C.finta=Math.max(0,C.finta-dt);
  C.tension=tope(C.tension,0,100);
  C.flojo=C.tension<=0?C.flojo+dt:0;
  if(C.tension>=100)C.fin="roto";else if(C.dist<=0)C.fin="pescado";
  else if(C.flojo>1){C.flojo=0;if(rnd()<.35)C.fin="suelto"} // sedal flojo: puede escupir el anzuelo
  if(!C.fin&&C.t>=C.aguante)C.fin="cansado";
  if(!C.fin&&C.resta<=0)prepara(C,rnd);return C.fin}
 // 0, 1 o 2: cuántas de las respuestas fueron rápidas.
 const maestria=C=>{const k=C.gestos?C.rapidos/C.gestos:0;return C.gestos<2?0:k>=.75?2:k>=.45?1:0};
 return{INT,BUENA,pesoPez,probRaro,elegirPez,crear,paso,maestria}})();

// ---------- objetos ----------
if(typeof OBJ!=="undefined"){
 Object.assign(OBJ,{cana_pescar:{nombre:"Caña de pescar",icono:"cana_pescar",precio:20,util:1,d:"Sirve para pescar donde el agua brilla en azul. No se gasta"},
  lombrices:{nombre:"Lombrices",icono:"lombrices",precio:2,util:1,d:"Cebo de pesca. Se gasta una por lance"}});
 for(const[id,c]of Object.entries(CANAS))if(id!=="cana_pescar")OBJ[id]={nombre:c.nombre,icono:"cana_pescar",precio:c.precio,util:1,d:c.d};
 for(const id in PRECIO_CEBO)if(id!=="lombrices")OBJ[id]={nombre:CEBOS[id][0],icono:"lombrices",precio:PRECIO_CEBO[id],util:1,d:CEBOS[id][1]+" Se gasta uno por lance"};
 for(const id in PECES){const p=PECES[id];OBJ[id]={nombre:p.nombre,icono:"pescado",precio:p.precio,...datosPez(id)}}}

// ---------- dibujo por código (hasta que estén los PNG) ----------
const _pez={};
function dibujoPez(id){const png=ARTE["pez_"+id];if(png)return png;if(_pez[id])return _pez[id];
 const p=PECES[id],[c,claro,osc]=p.col,t=new Px(48,24),rx=Math.round(p.t[0]*18),ry=Math.max(2,Math.round(p.t[1]*17)),cx=5+rx,cy=12,fin=cx+rx;
 if(p.largo){for(let x=3;x<45;x++){const y=cy+Math.round(Math.sin(x/6)*3),g=x>38?1:2;t.r(x,y-g,1,g*2,c);t.p(x,y-g,osc);t.p(x,y+g-1,claro)}t.p(5,cy+1,"#f0e060")}
 else{for(let i=0;i<7;i++)t.r(fin-2+i,cy-1-i,1,3+i*2,i>4?osc:c);t.r(fin+3,cy,2,1,null); // cola
  for(let i=0;i<8;i++)t.r(cx-3+i,cy-ry-3+Math.floor(i/2),1,4,osc); // aletas
  for(let i=0;i<4;i++)t.r(cx+2+i,cy+ry-1,1,3-Math.floor(i/2),osc);
  t.el(cx,cy,rx,ry,c,(x,y)=>y>ry*.35?claro:y<-ry*.55?osc:c);
  if(p.rayas)for(let x=cx-rx+7;x<fin-2;x+=4)t.r(x,cy-ry+2,1,ry+1,p.rayas);
  if(p.pintas)for(let i=0;i<9;i++)t.p(cx-rx+7+Math.floor(ruido(i,3,1)*(rx*2-11)),cy-ry+2+Math.floor(ruido(i,7,2)*ry),p.pintas);
  if(p.placas)for(let x=cx-rx+7;x<fin-1;x+=4)t.r(x,cy-Math.round(ry*.4),2,2,p.placas);
  t.r(cx-Math.round(rx*.45),cy-1,1,Math.max(2,ry-1),osc);t.p(cx-rx+3,cy-1,"#101010");t.p(cx-rx+2,cy-2,"#ffffff");
  if(p.bigotes){t.r(cx-rx-3,cy+2,4,1,osc);t.r(cx-rx-1,cy+4,3,1,osc)}}
 t.borde();return _pez[id]=doble(lienzoDe(t.g))}
// Fondo: fondo_pesca si existe; si no, la otra orilla sale del fondo de la Ribera y el agua se pinta aquí.
function fondoPesca(noche){const{W_ESC,H_ESC}=JP;const c=document.createElement("canvas");c.width=W_ESC;c.height=H_ESC;const x=c.getContext("2d"),R=ARTE.fondo_ribera;x.imageSmoothingEnabled=false;
 if(ARTE.fondo_pesca)x.drawImage(ARTE.fondo_pesca,0,0,W_ESC,H_ESC);
 else{x.fillStyle="#8cc4f0";x.fillRect(0,0,W_ESC,H_ESC);if(R)x.drawImage(R,0,0,640,125,0,0,640,125);else{x.fillStyle="#4f8a3c";x.fillRect(0,100,W_ESC,25)}
  for(let y=124;y<H_ESC;y+=2){const p=(y-124)/(H_ESC-124);x.fillStyle=`rgb(${Math.round(66-34*p)},${Math.round(134-64*p)},${Math.round(196-70*p)})`;x.fillRect(0,y,W_ESC,2)}
  for(let i=0;i<150;i++){const y=128+Math.floor(ruido(i,1,4)*230/2)*2,w=6+Math.floor(ruido(i,2,4)*(y-110)/8)*2;x.fillStyle=i%3?"#5fa2d8":"#a8d4f0";x.globalAlpha=.35;x.fillRect(Math.floor(ruido(i,3,4)*320)*2,y,w,2)}x.globalAlpha=1;
  for(let y=196;y<H_ESC;y+=2){const w=Math.round((168+Math.sin(y/9)*5+(y-196)*.32)/2)*2;if(R)x.drawImage(R,120,y-6>353?353:y-6,w,2,0,y,w,2);else{x.fillStyle="#9a7448";x.fillRect(0,y,w,2)}x.fillStyle="#5c4428";x.fillRect(w,y,4,2);x.fillStyle="#cfe8f4";x.globalAlpha=.5;x.fillRect(w+4,y,2,2);x.globalAlpha=1}
  x.fillStyle="#6a9a3a";for(let i=0;i<84;i++)x.fillRect(i*2,194-Math.floor(ruido(i,5,2)*4)*2,2,8);
  const J=ARTE.obj_juncos;if(J)[[-8,150],[24,142],[600,214],[566,232]].forEach(([a,b])=>x.drawImage(J,a,b))}
 if(noche){x.fillStyle="rgba(8,14,50,.5)";x.fillRect(0,0,W_ESC,H_ESC)}return c}

// Cada pez lleva su propio icono en la bolsa: icono_<id>.png si existe; si no, su dibujo reducido a 32×32.
if(typeof window!=="undefined"&&window.ARTE_TARDE)window.ARTE_TARDE.then(()=>{for(const id in PECES){if(ARTE["icono_"+id])continue;
 const I=dibujoPez(id),a=document.createElement("canvas");a.width=I.width;a.height=I.height;const g=a.getContext("2d");g.drawImage(I,0,0);
 const d=g.getImageData(0,0,a.width,a.height).data;let x0=a.width,y0=a.height,x1=0,y1=0; // recorte al pez
 for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++)if(d[(y*a.width+x)*4+3]>8){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1)}
 if(x1<=x0)continue;const w=x1-x0,h=y1-y0,k=32/Math.max(w,h),c=document.createElement("canvas");c.width=c.height=32;
 c.getContext("2d").drawImage(a,x0,y0,w,h,Math.round((32-w*k)/2),Math.round((32-h*k)/2),Math.round(w*k),Math.round(h*k));ARTE["icono_"+id]=c}});

// ---------- la ventana ----------
const ACC_PESCA={tirar:["Tirar","Cuando el pez se queda quieto.","←"],
 soltar:["Soltar","Cuando tira y se aleja.","→"],
 bajar:["Bajar","Cuando se hunde.","↓"],
 ladear:["Ladear","Cuando se mueve de lado a lado.","↑"]};
const TECLA_PESCA={ArrowLeft:"tirar",ArrowRight:"soltar",ArrowDown:"bajar",ArrowUp:"ladear",KeyA:"tirar",KeyD:"soltar",KeyS:"bajar",KeyW:"ladear",Digit1:"tirar",Digit2:"soltar",Digit3:"bajar",Digit4:"ladear"};
const HILO_CANA={cana_pescar:"#a8743c",cana_fresno:"#c9b07a",cana_hierro:"#8a8f98",cana_hielo:"#8fc4d8",cana_mar:"#4f8a7a",cana_maestra:"#d8b04a"};
// Icono de un cebo o una caña: el dibujo si ya está (arte/iconos/icono_<id>.png); si no, el signo de siempre.
const icoPesca=(id,sino)=>{const I=ARTE["icono_"+id];return I&&I.toDataURL?`<img src="${I.toDataURL()}" alt="">`:sino};
const FIN_PESCA={roto:"¡El sedal se rompe! Había demasiada tensión.",suelto:"El sedal quedó flojo y el pez escupió el anzuelo.",cansado:"El anzuelo acaba cediendo y el pez se va."};
let PESCA=null,JP=null; // la ventana abierta, o null · lo que presta el juego (lo pone index.html)
const kgTxt=k=>k<1?Math.round(k*1000)+" g":k.toFixed(k<10?1:0).replace(".",",")+" kg";

// ¿Se puede pescar aquí hoy? Decide el brillo del mapa. Los juncos de la perla también cuentan: brillan por ella y después por la pesca.
function sitioPesca(E,o){if(o.usar!=="pescar"&&o.usar!=="perla")return false;const u=(E.oficioUsos||{})[E.mapa+":"+o.x+","+o.y];return!u||u.n<PESCA_LANCES||u.dia!==fecha(E.min).diaAbs}
function abrirPesca(o,c){const{W_ESC,H_ESC,esc,esNoche,barraMini,MJ,mjActivo,mjViva,registrar,pasar,guardar,actualizarHUD}=JP,E=c.E,U=oficioUtil,tiene=id=>(E.pj.inventario.find(i=>i.id===id)||{n:0}).n||0;
 if(PESCA)return;
 if(!E.pj.inventario.some(i=>i.id==="cana_pescar"))return c.aviso(`Aquí se puede pescar, pero necesitas una caña de pescar. ${(t=>`${nombreCorto(t.npc)} las vende en ${ALDEA.id===ALDEA_BASE?"el "+t.nombre:t.nombre}`)(Object.values(ALDEA.tiendas).find(t=>t.tipo==="almacen"))} por ${dinero(OBJ.cana_pescar.precio)}.`,1);
 if(!U.usos(E,c,PESCA_LANCES))return c.aviso(o.texto+" Hoy ya has pescado aquí lo bastante. Los peces vuelven mañana.",1);
 JP.bloquear({});document.getElementById("aviso").hidden=true;MJ.act="pesca";MJ.actT=Infinity;
 const d=document.createElement("div"),nivel=()=>U.nivelOficio(U.oficio(E,"pesca").xp,"pesca"),laCana=()=>mejorCana(tiene,nivel(),AGUAS[E.mapa]||"serena");d.id="escena";d.className="pesca listo";
 d.innerHTML=`<div class="esc-caja"><canvas width="${W_ESC*2}" height="${H_ESC*2}"></canvas><button class="sec pz-salir" id="pzSalir">Dejar de pescar <kbd>Esc</kbd></button>
  <div class="esc-pie"><div class="esc-yo" id="pzYo"></div><div class="esc-info" id="pzInfo" aria-live="polite"></div><div class="esc-menu" id="pzMenu"></div></div></div>`;
 document.body.append(d);
 const V=PESCA={fase:"cebo",cebo:"migas",vivo:true,x:0,fx:[]},cv2=d.querySelector("canvas"),x=cv2.getContext("2d"),q=id=>d.querySelector("#"+id);x.imageSmoothingEnabled=false;
 const img=spritePJ(aspectoPJ(E.pj),"der",0);let noche=esNoche(),fondo=fondoPesca(noche),antes=performance.now(),reloj2=0,tSinc=0;
 const quedan=()=>{const u=U.usos(E,c,PESCA_LANCES);return u?PESCA_LANCES-u.n:0};
 const di=h=>{q("pzInfo").innerHTML=h;q("pzInfo").scrollTop=0};
 const boton=(k,t,ic,n,cls="")=>`<button data-k="${k}" class="${cls}"><i>${ic}</i>${t}<kbd>${n}</kbd></button>`;
 const menu=(h,fn)=>{q("pzMenu").innerHTML=h;q("pzMenu").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{if(V.vivo&&!JP.pausa())fn(b.dataset.k)})};
 const pintarBarras=()=>{const C=V.C;q("pzYo").innerHTML=C&&V.fase!=="cebo"?
   `<label>Tensión</label>${barraMini(Math.round(C.tension),100,C.tension>=70?"alta":C.tension<=10?"floja":"ten")}<label>Pez</label>${barraMini(Math.round(C.fuerza),100,"e")}<label>Sedal</label>${barraMini(Math.round(C.dist*10)/10,Math.round(Math.max(C.dist0,C.dist)*10)/10,"m")}<label>Anzuelo</label>${barraMini(Math.ceil(C.aguante-C.t),Math.ceil(C.aguante),"ten")}`
   :`<b>Oficio</b><span>Pescador</span><label>Nivel</label><span>${U.estado(E,"pesca")}</span><label>Lances</label><span>${quedan()} hoy en este sitio</span><label>Caña</label><span>${icoPesca((laCana()||CANAS.cana_pescar).id,"")} ${esc((laCana()||CANAS.cana_pescar).nombre)}</span>`};
 // Reloj: cada lance son 30 min de juego repartidos mientras pescas. A solas, el resto pasa al acabar. En grupo no hay minutos fijos: corre lo que tardas, también al elegir cebo, y se sigue al reloj común.
 const correReloj=dt=>{if(mjActivo())reloj2+=dt*JP.ritmo;else if((V.presup||0)>0){const a=Math.min(dt*.75,V.presup);V.presup-=a;reloj2+=a}tSinc+=dt;if(tSinc<.4)return;tSinc=0;
  let m=E.min+reloj2;if(mjActivo())for(const z of E.multi.miembros)if(z.jid!==E.multi.jid&&mjViva(z.jid))m=Math.max(m,MJ.rem[z.jid].min);
  const g=m-E.min;if(g>=2){reloj2=0;pasar(Math.min(g,Math.max(15,g/4)));if(esNoche()!==noche){noche=!noche;fondo=fondoPesca(noche)}}};
 const cierraLance=()=>{const r=reloj2+(mjActivo()?0:V.presup||0);reloj2=0;V.presup=0;if(r>0)pasar(r)};
 // Un solo dibujo animado: cada columna sube y baja como un cuerpo que nada, más cuanto más cerca de la cola.
 const nada=(I,w,h,fase,amp,arco=0,g=x)=>{const n=24,sw=I.width/n,dw=w/n;for(let i=0;i<n;i++){const u=i/(n-1),dy=Math.sin(fase-u*4.2)*amp*u*u+arco*Math.sin(u*Math.PI);g.drawImage(I,i*sw,0,sw,I.height,-w/2+i*dw,-h/2+dy,dw+.6,h)}};
 // Ayuda: una pantalla fija (ayuda.js) con lo que se ve y lo que se puede hacer. Sale sola la primera vez (pj.tutos.pesca)
 // y se vuelve a abrir con «H»; mientras está, la pesca no avanza.
 const vista=h=>(g,w,al)=>{const I=dibujoPez("carpa"),cx=w/2,cy=al/2,espuma=(px,py,an)=>{g.fillRect(px,py,an,3)};
  g.fillStyle="#2f6a9c";g.fillRect(0,0,w,al);g.fillStyle="#d8f0ff";g.globalAlpha=.35;espuma(14,18,26);espuma(150,98,34);espuma(60,108,18);g.globalAlpha=1;
  g.save();g.translate(cx,cy);
  if(h==="descansa")nada(I,100,50,0,3,0,g);
  if(h==="tira"){g.translate(22,0);g.scale(-1,1);nada(I,104,50,1.6,12,0,g)}
  if(h==="fondo"){g.translate(0,12);g.rotate(1.05);g.scale(-1,1);nada(I,92,46,1.6,9,0,g)}
  if(h==="lado"){g.rotate(-.3);nada(I,100,50,1.6,8,12,g)}
  g.restore();g.fillStyle="#e8f8ff";
  if(h==="tira")for(let k=0;k<5;k++){g.globalAlpha=1-k*.15;espuma(36-k*6,cy-20+k*10,24)}
  if(h==="fondo")for(let k=0;k<6;k++){g.globalAlpha=1-k*.13;g.fillRect(cx+14+(k%2)*10,cy-12-k*7,4,4)}
  if(h==="lado")for(const d of[-1,1]){g.globalAlpha=.9;for(let k=0;k<3;k++){g.fillRect(cx-4+k*3,cy+d*(34+k*7),8,3)}g.beginPath();g.moveTo(cx+4,cy+d*58);g.lineTo(cx-6,cy+d*48);g.lineTo(cx+14,cy+d*48);g.fill()}
  g.globalAlpha=1};
 const abrirAyuda=()=>{if(V.ayuda||JP.pausa())return;const visto=E.pj.tutos&&E.pj.tutos.pesca;
  V.ayuda=pantallaAyuda(d.querySelector(".esc-caja"),{titulo:"Cómo se pesca",
   intro:"Elige cebo y lanza. Cuando el corcho se hunda, pulsa <b>¡Tirar!</b> Después mira al pez y deja puesto el botón que toca; no hace falta mantenerlo apretado.",
   tarjetas:[["descansa","Tirar","←","<b>Se queda quieto.</b> Tráelo hacia ti."],["tira","Soltar","→","<b>Tira y se aleja.</b> Dale sedal."],["fondo","Bajar","↓","<b>Se hunde.</b> Baja la caña."],["lado","Ladear","↑","<b>Se va de lado.</b> Apártalo ladeando la caña."]].map(([h,nombre,tecla,texto])=>({nombre,tecla,texto,dibuja:vista(h)})),
   nota:"Si respondes pronto, el pez se cansa más y aprendes más. Si tardas, se repone y se lleva sedal. <b>Tensión</b>: si se llena, el sedal se rompe; si se vacía, puede soltarse. <b>Sedal</b>: ganas cuando llega a cero. <b>Anzuelo</b>: si se acaba, el pez se va. Teclas: flechas, W A S D o 1-4. Mando: cruceta o botones en la misma dirección.",
   boton:visto?"Volver a la pesca":"¡A pescar!"},
  ()=>{V.ayuda=null;if(!visto){(E.pj.tutos=E.pj.tutos||{}).pesca=1;guardar()}})};
 d.querySelector(".esc-caja").append(botonAyuda(abrirAyuda));
 const faseCebo=()=>{V.fase="cebo";V.C=null;pintarBarras();if(quedan()<=0)return cerrar();
  di(`<h4>Elige el cebo</h4><p>${esc(CEBOS[V.cebo][1])}</p>`);
  if(V.cebo!=="migas"&&!tiene(V.cebo))V.cebo="migas";
  menu(Object.entries(CEBOS).filter(([k])=>k==="migas"||tiene(k)).map(([k,[t]],i)=>`<button data-k="${k}"><i>${icoPesca(k,k==="migas"?"●":k.startsWith("cebo_")?"◆":"∿")}</i>${t}${k==="migas"?"":` ×${tiene(k)}`}${i<9?`<kbd>${i+1}</kbd>`:""}</button>`).join(""),k=>{V.cebo=k;lanzar()});
  q("pzMenu").querySelectorAll("[data-k]").forEach(b=>b.onmouseenter=b.onfocus=()=>di(`<h4>${esc(CEBOS[b.dataset.k][0])}</h4><p>${esc(CEBOS[b.dataset.k][1])}</p>`))};
 const lanzar=()=>{const u=U.usos(E,c,PESCA_LANCES);if(!u)return cerrar();
  if(V.cebo!=="migas"){const it=E.pj.inventario.find(i=>i.id===V.cebo);if(!it)return faseCebo();if(--it.n<=0)E.pj.inventario.splice(E.pj.inventario.indexOf(it),1)}
  u.n++;V.presup=PESCA_MIN;guardar();V.fase_dia=fase(fecha(E.min).h);V.cana=laCana()||CANAS.cana_pescar;V.pez=PescaMotor.elegirPez({nivel:nivel(),mapa:E.mapa,fase:V.fase_dia,cebo:V.cebo,clima:typeof climaAqui==="function"?climaAqui(E):null,cana:V.cana,suerte:typeof bonoSuerte==="function"?bonoSuerte(E.pj):0,tiene:E.peces||{}});V.pronto=0;V.fase="lanza";V.t=0;V.espera=2+Math.random()*4;V.amago=Math.random()<.5?1+Math.random()*(V.espera-1.5):-1;
  pintarBarras();di("<h4>Esperas…</h4>");
  menu(`<button data-k="tirar" class="pz-tirar"><i>←</i>¡Tirar!<kbd>Espacio</kbd></button>`,tirar)};
 const tirar=()=>{if(V.ayuda)return;if(V.fase==="pica"){V.C=PescaMotor.crear(V.pez,{nivel:nivel(),fue:atrFinal(E.pj,"fue"),des:atrFinal(E.pj,"des"),per:atrFinal(E.pj,"per"),noche:V.fase_dia==="noche",cana:V.cana,masa:V.cebo==="masa"},V.t<.8);V.C.fuerza*=1-((talentoSauce(E.pj)||{}).pesca||0);V.fase="duelo";V.fx.push({t:"agua",x:xPez(),v:1});faseDuelo()}
  else if(V.fase==="espera"){if(V.pronto++)return acabar("Tiras otra vez antes de tiempo y el pez se asusta.");V.t=0;V.espera=2+Math.random()*3;V.amago=-1;di("<h4>Demasiado pronto</h4><p>El corcho solo temblaba. El pez sigue cerca: espera a que se hunda. Si vuelves a adelantarte, se irá.</p>")}};
 // La pelea va en vivo: sin turnos ni frases. Se mira lo que hace el pez y se deja puesto el botón que toca.
 const faseDuelo=()=>{const C=V.C;V.acc=null;V.tAcc=0;d.classList.add("duelo");pintarBarras();
  di("");
  menu(Object.entries(ACC_PESCA).map(([k,[t,,ic]])=>`<button data-k="${k}" class="pz-acc" aria-pressed="false"><i>${ic}</i>${t}<kbd>${ic}</kbd></button>`).join(""),jugar)};
 const jugar=k=>{if(V.fase!=="duelo"||V.ayuda)return;V.acc=k;q("pzMenu").querySelectorAll("[data-k]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k))};
 const avanza=dt=>{const C=V.C,fin=PescaMotor.paso(C,V.acc,dt);V.tBar=(V.tBar||0)+dt;
  if(!fin){if(V.tBar>.12){V.tBar=0;pintarBarras()}return}
  d.classList.remove("duelo");if(fin==="pescado")pescado();else acabar(FIN_PESCA[fin])};
 const pescado=()=>{const C=V.C,p=PECES[C.id],n=C.grande?2:1,L=E.peces=E.peces||{},r=L[C.id],nuevo=!r,rec=r&&C.kg>r.max;
  L[C.id]={n:(r?r.n:0)+1,max:Math.max(C.kg,r?r.max:0),dia:r?r.dia:fecha(E.min).diaAbs};
  const cabe=aBolsa(E.pj,{...consumible(C.id),nombre:`${p.nombre} (${kgTxt(C.kg)})`,kg:C.kg,valor:valorPez(C.id,C.kg)}),m=PescaMotor.maestria(C),sube=U.subir(E,"pesca",Math.round(p.xp*n*MAESTRIA_XP[m]),"pescador");V.muestra=C.id;
  let otro="";if(p.m==="cardumen"&&Math.random()<.35){const kg=Math.round((p.kg[0]+(p.kg[1]-p.kg[0])*.4*Math.random())*100)/100;if(aBolsa(E.pj,{...consumible(C.id),nombre:`${p.nombre} (${kgTxt(kg)})`,kg,valor:valorPez(C.id,kg)})){L[C.id].n++;otro=`Venía otro detrás, de ${kgTxt(kg)}.`}}
  const mp=materialPez(C.id);if(cabe&&mp&&aBolsa(E.pj,itemBib(mp[0],mp[1])))otro+=` Al limpiarlo apartas ${mp[1]} de ${MATERIALES_PEZ[mp[0]].nombre.toLowerCase()}.`;
  const premio=[premioAgua(E,p.aguas||"serena"),typeof retoCaptura==="function"?retoCaptura(E,C.id,C.kg):""].filter(Boolean).join(" ");JP.enviar("rz",{id:C.id,kg:C.kg,quien:E.pj.nombre});
  const l=[`Pescas ${p.nombre} de ${kgTxt(C.kg)}.`,m?`${"★".repeat(m+1)} ${m===2?"Pelea impecable":"Buena mano"}: ${m===2?"+50":"+25"} % de experiencia.`:"",cabe?(C.grande?"Es una pieza enorme: cura y vale más.":""):"Tu bolsa está llena: lo devuelves al río.",otro,nuevo?`Nuevo en tu libro de peces: ${RAREZAS_PEZ[p.r].toLowerCase()}.`:rec?"¡Es tu mejor marca!":"",premio,sube].filter(Boolean);
  acabar(l.join(" "),1)};
 const acabar=(t,bien)=>{V.fase="fin";V.C=null;registrar(t);cierraLance();guardar();actualizarHUD();pintarBarras();const n=quedan();
  di(`<h4>${bien?"¡Lo tienes!":"Se escapó"}</h4><p>${esc(t)}</p>${n?"":'<p class="nota">Aquí ya no pica nada más hoy. Mañana volverán.</p>'}`);
  menu((n?boton("otra","Lanzar otra vez","↻",1):"")+boton("salir","Dejar de pescar","➜",n?2:1,"sec"),k=>{V.muestra=null;k==="otra"?faseCebo():cerrar()})};
 // ya = entra en un combate: la ventana se quita en el acto y no toca nada más.
 const cerrar=ya=>{if(!V.vivo)return;V.vivo=false;const aMedias=!["cebo","fin"].includes(V.fase);PESCA=null;removeEventListener("keydown",tecla,true);MJ.act="";MJ.actT=0;JP.bloquear(null);
  if(ya)d.remove();else{d.classList.add("sale");setTimeout(()=>d.remove(),350)}
  cierraLance();if(aMedias)registrar("Dejas el lance a medias y el pez se va.");guardar();actualizarHUD()};
 V.cerrar=cerrar;q("pzSalir").onclick=()=>{if(!JP.pausa())cerrar()};
 const tecla=e=>{if(JP.pausa()||e.ctrlKey||e.altKey||e.metaKey||e.target.closest&&e.target.closest("input,textarea,#cbBar"))return;
  if(e.code==="Escape"&&!V.ayuda){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)cerrar();return}
  const n=+e.key,esp=e.code==="Space"||e.code==="Enter"||e.code==="KeyE",l=q("pzMenu").querySelectorAll("[data-k]");
  if(V.fase==="duelo"){const k=TECLA_PESCA[e.code];if(k){e.preventDefault();e.stopImmediatePropagation();jugar(k)}return}
  if(V.ayuda){if(["Escape","Enter","Space","KeyH"].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)V.ayuda.cerrar()}else if(+e.key){e.preventDefault();e.stopImmediatePropagation()}return}
  if(e.code==="KeyH"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)abrirAyuda();return}
  if(["lanza","espera","pica"].includes(V.fase)){if(esp||n===1||TECLA_PESCA[e.code]==="tirar"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)tirar()}return}
  if(n>=1&&l[n-1]){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!l[n-1].disabled)l[n-1].click()}};
 addEventListener("keydown",tecla,true);
 const xPez=()=>V.C?Math.min(560,235+V.C.dist*24):400;
 const cuadro=now=>{if(!V.vivo&&!d.isConnected)return;requestAnimationFrame(cuadro);const dt=Math.min(.1,(now-antes)/1000);antes=now;
  if(V.vivo&&!JP.pausa()&&!V.ayuda){correReloj(dt);V.t=(V.t||0)+dt;
   if(V.fase==="lanza"&&V.t>.7){V.fase="espera";V.t=0;V.fx.push({t:"agua",x:400,v:.6})}
   else if(V.fase==="espera"&&V.t>=V.espera){V.fase="pica";V.t=0;V.fx.push({t:"agua",x:400,v:1});di("")}
   else if(V.fase==="pica"&&V.t>(PECES[V.pez].m==="ladron"?.95:1.8))acabar("Tardas en tirar: el pez se lleva el cebo.");
   else if(V.fase==="duelo")avanza(dt)}
  if(!V.ayuda||!V.pintado){pinta(now/1000,dt);V.pintado=1}};
 const gotas=(px,py,n,abre,t,col="#e8f8ff")=>{x.fillStyle=col;for(let i=0;i<n;i++){const k=(t*1.7+i/n)%1;x.globalAlpha=1-k;x.fillRect(px+(ruido(i,3,7)-.5)*abre,py-k*34,3,3)}x.globalAlpha=1};
 // Efectos del agua dibujados (tira de 4 cuadros, pesca_fx_<nombre>.png); sin el dibujo se usa el de código.
 const efecto=(n,px,py,t,w=72,giro=1)=>{const I=ARTE["pesca_fx_"+n];if(!I)return;const f=Math.floor(t*10)%4,sw=I.width/4;x.save();x.translate(px,py);x.scale(giro,1);x.drawImage(I,f*sw,0,sw,I.height,-w/2,-w/2,w,w);x.restore()};
 // El pez: lo que hace se ve en el cuerpo, en el agua y en el sedal. Devuelve dónde tiene la boca.
 const pintaPez=(t,dt)=>{const C=V.C,pz=PECES[C.id],I=dibujoPez(C.id),borroso=C.niebla>0,h=borroso?"duda":C.finta>0?"descansa":C.hace,salta=h==="lado"&&pz.m==="saltarin",base=xPez();
  let ax=base,ay=196,al=.9,rot=0,giro=1,ola=3,amp=4,arco=0,ancho=120; // giro 1: mira hacia ti; -1: se aleja. ola, amp: ritmo y fuerza de la cola
  if(h==="descansa"){ay+=Math.sin(t*2)*4;if(C.finta>0)ax+=Math.sin(t*55)*(C.ojo?3.5:1.6)}
  else if(h==="tira"){giro=-1;const tir=Math.pow(Math.abs(Math.sin(t*5)),.4);ax+=14+tir*30+Math.sin(t*34)*4;ay+=Math.sin(t*17)*5;ola=26;amp=15;ancho=132}
  else if(h==="fondo"){giro=-1;ay=236+Math.sin(t*7)*8;rot=1.05+Math.sin(t*9)*.12;al=.65;ancho=106;ola=16;amp=11}
  else if(h==="lado"){const o=Math.sin(t*4.6);ay=salta?188-Math.abs(o)*72:196+o*42;giro=Math.cos(t*4.6)>0?1:-1;rot=(salta?.7:.35)*Math.cos(t*4.6)*giro;ola=14;amp=9;arco=12*Math.sin(t*4.6)}
  else{al=.3;amp=2}
  if(C.fuerza<25){amp*=.6;ola*=.6;if(h==="descansa")rot=.22+Math.sin(t*1.5)*.08} // agotado: se ladea
  const k=Math.min(1,dt*9);V.py=V.py?V.py+(ay-V.py)*k:ay;V.px=V.px?V.px+(ax-V.px)*k:ax;ax=V.px;ay=h==="lado"?ay:V.py;
  if(pz.m==="fantasma"&&C.j.noche)al*=.18;
  // el agua delata el gesto, aunque el pez apenas se vea
  if(h==="tira"){x.fillStyle="#e8f8ff";for(let i=0;i<6;i++){const k=(t*3+i/6)%1;x.globalAlpha=.8*(1-k);x.fillRect(ax-50-k*70,ay-22+(i%3)*18,22,3)}x.globalAlpha=1;gotas(ax-40,178,10,60,t)}
  if(h==="fondo"){x.fillStyle="rgba(6,20,36,.35)";x.beginPath();x.ellipse(ax,ay+6,70,26,0,0,7);x.fill();gotas(ax+10,ay-18,12,46,t*.8)}
  if(h==="lado"){x.fillStyle="#e8f8ff";for(let i=1;i<6;i++){const s=t-i*.07,y=salta?188-Math.abs(Math.sin(s*4.6))*72:196+Math.sin(s*4.6)*42;x.globalAlpha=.5-i*.08;x.fillRect(ax-20,y-3,40,4)}x.globalAlpha=1;if(salta?ay>156:ay<172)gotas(ax,174,12,70,t*1.4)}
  if(h==="descansa"&&C.finta<=0)gotas(ax-52,ay-6,2,6,t*.3);
  x.save();x.globalAlpha=al;x.translate(ax,ay);x.rotate(rot);x.scale(giro,1);nada(I,ancho,ancho/2,t*ola,amp,arco);x.restore();
  if(h==="tira")efecto("estela",ax-74,ay,t,84);if(h==="fondo")efecto("burbujas",ax+6,ay-46,t*.6,64);if(h==="lado"&&(salta?ay>150:ay<176))efecto("salto",ax,172,t,84,giro);
  // respuesta: destello dorado al responder rápido, golpe rojo al equivocarse
  if(C.premio>0){const r=(.6-C.premio)*110+24;x.strokeStyle="#ffd860";x.globalAlpha=Math.min(1,C.premio*2.5);x.lineWidth=3;x.beginPath();x.arc(ax,ay,r,0,7);x.stroke();for(let i=0;i<8;i++){const a=i*.785;x.fillStyle="#fff2b0";x.fillRect(ax+Math.cos(a)*(r+12)-2,ay+Math.sin(a)*(r+12)-2,5,5)}x.globalAlpha=1}
  if(C.susto>0){x.strokeStyle="#ff5a48";x.lineWidth=4;x.globalAlpha=C.susto*2.5;x.beginPath();x.moveTo(ax-12,ay-52);x.lineTo(ax+12,ay-30);x.moveTo(ax+12,ay-52);x.lineTo(ax-12,ay-30);x.stroke();x.globalAlpha=1}
  if(C.chispa>0){x.strokeStyle="#ffe860";x.lineWidth=2;for(let i=0;i<5;i++){const a=i*1.26+t*9;x.beginPath();x.moveTo(ax+Math.cos(a)*30,ay+Math.sin(a)*18);x.lineTo(ax+Math.cos(a+.3)*52,ay+Math.sin(a+.3)*30);x.lineTo(ax+Math.cos(a)*64,ay+Math.sin(a)*40);x.stroke()}}
  if(V.acc){const bien=PescaMotor.BUENA[C.hace]===V.acc;if(bien)gotas(ax,ay-24,7,80,t*.9,"#a8f070")}
  return[ax-(giro>0?52:-52)*Math.cos(rot),ay-(giro>0?0:-52*Math.sin(rot))]};
 const pinta=(t,dt)=>{x.setTransform(2,0,0,2,0,0);x.drawImage(fondo,0,0);const C=V.C;
  x.globalAlpha=.3;x.fillStyle="#d8f0ff";for(let i=0;i<26;i++){const y=132+i*8;x.fillRect((ruido(i,1,9)*640+t*(8+i))%680-40+(y>196?120:0),y,10+i,2)}x.globalAlpha=1;
  const ten=C?C.tension/100:0,px=112,pie=262,s=1.5,acc=C?V.acc:null,cana=V.cana&&V.cana.id||(laCana()||{}).id||"cana_pescar";
  // la caña enseña el botón puesto: arriba y atrás al tirar, suelta al soltar, casi en el agua al bajar, tumbada al ladear
  const [ox,oy]={tirar:[-34,-26],soltar:[26,8],bajar:[10,64],ladear:[-6,40]}[acc]||[0,0];V.ox=(V.ox||0)+(ox-(V.ox||0))*Math.min(1,dt*12);V.oy=(V.oy||0)+(oy-(V.oy||0))*Math.min(1,dt*12);
  const tiembla=C&&ten>.7?Math.sin(t*60)*2:0,mano=[px+26,pie-52];
  x.fillStyle="rgba(0,0,0,.3)";x.beginPath();x.ellipse(px,pie-3,26,6,0,0,7);x.fill();
  x.drawImage(img,px-img.width*s/2+tiembla/2,pie-img.height*s,img.width*s,img.height*s);
  const lat=V.fase==="lanza"?Math.sin(Math.min(1,V.t/.7)*Math.PI)*-40:0,pu=[mano[0]+72+lat+ten*14+V.ox,mano[1]-74+ten*46+(V.fase==="pica"?6:0)+V.oy+tiembla];
  const L=(p,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(...p[0]);x.quadraticCurveTo(...p[1],...p[2]);x.stroke()};
  const curva=[[mano[0]-10,mano[1]+10],[mano[0]+40+lat/2+V.ox/2,mano[1]-52+V.oy*.3-(acc==="ladear"?30:0)],pu];L(curva,"#2a1a0c",5);L(curva,HILO_CANA[cana]||HILO_CANA.cana_pescar,3);
  const mango=ARTE["pesca_"+cana];if(mango)x.drawImage(mango,mano[0]-24,mano[1]-16,48,48); // dibujo del mango y carrete, si ya está
  const cebo=ARTE["icono_"+V.cebo];
  if(V.fase==="cebo"||V.fase==="fin"){L([pu,[pu[0]+2,pu[1]+20],[pu[0],pu[1]+34]],"#f0f4f8",1);if(cebo)x.drawImage(cebo,pu[0]-9,pu[1]+30,18,18)}
  else{let fx=400,fy=208;
   if(!C){const p=V.fase==="lanza"?Math.min(1,V.t/.7):1;fx=pu[0]+(400-pu[0])*p;fy=pu[1]+(208-pu[1])*p-Math.sin(p*Math.PI)*50;V.px=V.py=0;
    if(V.fase==="espera")fy+=Math.sin(t*2.4)*1.5+(V.amago>0&&V.t>V.amago&&V.t<V.amago+.45?Math.sin(t*50)*2.5:0);if(V.fase==="pica")fy+=9;
    if(cebo&&V.fase==="espera"){x.globalAlpha=.7;x.drawImage(cebo,fx-8,228,16,16);x.globalAlpha=1;x.fillStyle="#d8f0ff";x.fillRect(fx,212,1,17)}
    if(V.fase==="espera"&&V.espera-V.t<1.6){x.globalAlpha=.25;x.drawImage(dibujoPez(V.pez),fx-20+(V.espera-V.t)*40,232,80,40);x.globalAlpha=1}}
   else[fx,fy]=pintaPez(t,dt);
   const fl=C?(acc==="soltar"?46:(1-ten)*30):26;L([pu,[(pu[0]+fx)/2,(pu[1]+fy)/2+fl],[fx,fy]],ten>.7?"#ff7a5a":"#f0f4f8",ten>.7?1.6:1);
   if(!C){const boya=ARTE.pesca_corcho;if(boya)x.drawImage(boya,fx-8,fy-10,16,16);else{x.fillStyle="#1a1410";x.fillRect(fx-5,fy-9,10,14);x.fillStyle="#e04a3a";x.fillRect(fx-4,fy-8,8,6);x.fillStyle="#f4f0e4";x.fillRect(fx-4,fy-2,8,6)}
    if(V.fase!=="lanza"){x.fillStyle="#3f82bc";x.fillRect(fx-7,V.fase==="pica"?208:fy+3,14,V.fase==="pica"?14:4);x.fillStyle="#d8f0ff";x.fillRect(fx-9,212,18,1)}
    if(V.fase==="pica"){x.font="700 34px 'Cinzel',monospace";x.textAlign="center";x.fillStyle="#1a1410";x.fillText("!",fx+2,184);x.fillStyle="#ffd060";x.fillText("!",fx,182);x.textAlign="start"}}}
  if(ten>.7){x.strokeStyle="#e0402c";x.lineWidth=10;x.globalAlpha=(ten-.7)*2.4*(.6+.4*Math.sin(t*14));x.strokeRect(5,5,630,350);x.globalAlpha=1}
  V.fx=V.fx.filter(f=>(f.v-=dt*1.3)>0);V.fx.forEach(f=>{x.fillStyle="#e8f8ff";x.globalAlpha=Math.min(1,f.v);const k=1-f.v;for(let i=0;i<12;i++){const a=i/11*Math.PI;x.fillRect(f.x+Math.cos(a)*k*46,212-Math.sin(a)*(k*50-k*k*34),3,3)}x.globalAlpha=1});
  if(V.muestra){const I=dibujoPez(V.muestra);x.fillStyle="rgba(20,14,6,.55)";x.beginPath();x.ellipse(370,130,130,72,0,0,7);x.fill();x.drawImage(I,274,82+Math.sin(t*3)*3,192,96)}};
 faseCebo();if(!(E.pj.tutos&&E.pj.tutos.pesca))abrirAyuda();requestAnimationFrame(cuadro)}
if(typeof window!=="undefined"&&typeof OBJ!=="undefined"){const ue=window.usarExtra;window.usarExtra=(o,c)=>o.usar==="pescar"?abrirPesca(o,c):ue?ue(o,c):undefined}

// ---------- libro de peces: segunda parte del Bestiario ----------
const pezDonde=p=>p.aguas?AGUA_NOMBRE[p.aguas]:p.zonas?p.zonas.map(z=>MAPAS[z].nombre.split(" · ")[1]).join(" y "):"toda la Ribera",pezCuando=p=>(p.horas?p.horas.join(", "):"a cualquier hora")+(p.clima?`, con ${p.clima.map(c=>CLIMA_PEZ_TXT[c]).join(" o ")}`:"");
// Al completar un agua, una sola vez: el gremio paga la suma de lo que valen sus especies.
function premioAgua(E,w){const l=Object.keys(PECES).filter(k=>(PECES[k].aguas||"serena")===w),ya=E.pesPremio||(E.pesPremio={});
 if(ya[w]||!l.every(k=>(E.peces||{})[k]))return"";const c=l.reduce((s,k)=>s+PECES[k].precio,0);ya[w]=1;E.pj.cobre+=c;return`¡Libro completo de ${AGUA_NOMBRE[w]}! Premio: ${dinero(c)}.`}
const pistaPez=p=>`${RAREZAS_PEZ[p.r]}${p.r>=2?` · pica ${pezCuando(p)} · prefiere ${CEBOS[p.cebo][0].toLowerCase()}`:""}`;
let FILTRO_PEZ={agua:"",rareza:"",ver:""};
function libroPeces(el){const{esc}=JP,E=JP.E();
 const L=E.peces||{},oculta=w=>AGUA_OCULTA[w]&&!(E.visto||{})[AGUA_OCULTA[w]],ids=Object.keys(PECES).filter(k=>!oculta(PECES[k].aguas)),U=oficioUtil,niv=U.nivelOficio(U.oficio(E,"pesca").xp,"pesca");
 const F=FILTRO_PEZ,aguas=Object.keys(AGUA_NOMBRE).filter(w=>!oculta(w)),pasa=k=>(F.rareza===""||PECES[k].r===+F.rareza)&&(!F.ver||(F.ver==="si")===!!L[k]);
 const sel=(k,t,ops)=>`<label style="display:inline-flex;gap:6px;align-items:center;margin-right:14px">${t} <select style="width:auto" data-f="${k}"><option value="">Todo</option>${ops.map(([v,n])=>`<option value="${v}"${String(F[k])===String(v)?" selected":""}>${esc(n)}</option>`).join("")}</select></label>`;
 const ficha=k=>{const p=PECES[k],r=L[k];return`<article class="${r?"":"oculto"}"><canvas width="96" height="48" data-pez="${k}"></canvas><div><b>${r?esc(p.nombre):"Sin descubrir"}</b>${r?`<p>${esc(p.d)}</p><p class="nota">${RAREZAS_PEZ[p.r]} · ${MANAS[p.m][0]} · pica ${pezCuando(p)}</p><p class="nota">Pescados: ${r.n} · Mejor marca: ${kgTxt(r.max)}</p>${(g=>g&&g.quien!==E.pj.nombre?`<p class="nota">Récord del grupo: ${kgTxt(g.kg)} (${esc(g.quien)})</p>`:"")((E.recGrupo||{})[k])}`:`<p class="nota">${esc(pistaPez(p))}</p><p class="nota">${p.nivel>niv?`Pide pescador ${p.nivel}.`:""}</p>`}</div></article>`};
 el.innerHTML=`<div class="pz-libro"><h2>Libro de peces</h2><p>${ids.filter(k=>L[k]).length} de ${ids.length} especies · Oficio de pescador: ${U.estado(E,"pesca")}</p>${typeof retosHTML==="function"?retosHTML(E,esc):""}<p class="pz-filtros">${sel("agua","Agua",aguas.map(w=>[w,AGUA_NOMBRE[w]]))} ${sel("rareza","Rareza",RAREZAS_PEZ.map((n,i)=>[i,n]))} ${sel("ver","Ver",[["si","Pescados"],["no","Sin descubrir"]])}</p>${aguas.filter(w=>!F.agua||w===F.agua).map(w=>{const t=ids.filter(k=>(PECES[k].aguas||"serena")===w),l=t.filter(pasa);return l.length?`<h3 class="eq-t">${AGUA_NOMBRE[w]} · ${t.filter(k=>L[k]).length} de ${t.length}</h3><div class="pz-lista">${l.map(ficha).join("")}</div>`:""}).join("")}</div>`;
 const en=el.querySelector("#pzEntrega");if(en)en.onclick=()=>{const p=entregaEncargo(E);if(p){JP.registrar(`Entregas el encargo y cobras ${dinero(p)}.`);JP.guardar();JP.actualizarHUD()}libroPeces(el)};
 el.querySelectorAll("[data-f]").forEach(s=>s.onchange=()=>{F[s.dataset.f]=s.value;libroPeces(el)});
 el.querySelectorAll("[data-pez]").forEach(c=>{const x=c.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(dibujoPez(c.dataset.pez),0,0,96,48);if(!L[c.dataset.pez]){x.globalCompositeOperation="source-in";x.fillStyle="#6a5236";x.fillRect(0,0,96,48)}});
}
// Los puntos de pesca van en el agua (o en el hielo del lago): se pasan a la casilla de agua más cercana que tenga orilla donde ponerse.
// Se hace al cargar y tras los mapas del editor, así vale para cualquier punto, esté donde esté.
if(typeof window!=="undefined"&&typeof MAPAS!=="undefined"){
 const MOJADO=new Set(["agua","hielo"]),SECO=t=>!MOJADO.has(t)&&!SUELO_SOLIDO.has(t);
 const alAgua=()=>Object.values(MAPAS).forEach(m=>{let movio=0;m.objs.filter(o=>(o.usar==="pescar"||o.usar==="perla")&&!MOJADO.has(m.suelo[o.y][o.x])).forEach(o=>{let mejor,md=1e9;
  for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){if(m.suelo[y][x]!=="agua")continue;const d=Math.hypot(x-o.x,y-o.y);
   if(d<md&&[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>SECO(m.suelo[y+j][x+i])&&!m.objs.some(q=>q.x===x+i&&q.y===y+j))&&!m.objs.some(q=>q.x===x&&q.y===y)){md=d;mejor=[x,y]}}
  if(mejor){[o.x,o.y]=mejor;delete o.solido;movio=1}});if(movio)m.listo=0});
 window.puntosAlAgua=alAgua; // lo llama continente.js, cuando ya están todos los mapas
 alAgua();const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();alAgua()}}
if(typeof module!=="undefined")module.exports={MATERIALES_PEZ,materialPez,RAREZAS_PEZ,MANAS,CANAS,mejorCana,mermaPez,PEZ_RATO,PEZ_SIEMPRE,datosPez,valorPez,PECES,AGUAS,CEBOS,PescaMotor,PESCA_LANCES,PESCA_MIN,PESCA_AGUANTE,PESCA_RAPIDO,MAESTRIA_XP};
