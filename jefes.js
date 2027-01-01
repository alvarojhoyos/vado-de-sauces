// Jefes de zona (25-12-2026): uno en cada región que no tenía jefe a medio camino. PROPUESTOS: nombres y valores sin aprobar; ninguno toca la historia principal.
// Como todos los jefes, caen una sola vez y en red caen para todos. No se huye de ellos, así que cada uno espera quieto, apartado de los caminos entre salidas.
// Para ajustar la dificultad basta con «ajuste» [vida, daño] de cada ficha; el daño se calcula con las fórmulas de siempre.
// Mientras no tengan PNG propio (arte/monstruos/<id>_…) se ven con el de la especie de «como».
{
// ---------- dónde está cada uno: [mapa, x, y] ----------
const SITIOS_JEFE={
 tajamontes:["faldas_2",29,14],
 dosmarcas:["carrizo_2",27,17],
 hilandera_cornisa:["cantera_1",6,3],
 tenazas_pecio:["palmeral_2",20,15],
 pico_pelado:["marena_1",34,5],
 madre_escoria:["vidrio_2",11,15],
 cojo_blanco:["lago_1",27,25],
 capitan_peaje:["camino_2",5,26],
 sierpe_esclusa:["vega_2",28,15],
 // El primer jefe de cada aldea, de nivel 4: hace lo que Grukk en el Vado. Están en la segunda parte de la primera zona, lejos de las salidas.
 toro_viejo:["dehesa_2",4,15],
 cuerno_partido:["terrazas_2",4,14],
 aguijon_negro:["salinas_2",4,14],
 gran_cornudo:["barranco_2",13,6],
 chispa_negra:["laderas_2",36,8],
 asta_vieja:["trampas_2",3,16]};

Object.assign(ESPECIES,{
 tajamontes:{nombre:"Tajamontes",nivel:16,rango:"jefe",vista:0,jefe:1,como:"ogro"},
 dosmarcas:{nombre:"Dosmarcas el Cuatrero",nivel:8,rango:"jefe",vista:0,jefe:1,como:"cuatrero"},
 hilandera_cornisa:{nombre:"La Hilandera de la Cornisa",nivel:11,rango:"jefe",vista:0,jefe:1,como:"arana"},
 tenazas_pecio:{nombre:"Tenazas, el del Pecio",nivel:8,rango:"jefe",vista:0,jefe:1,como:"cangrejo"},
 pico_pelado:{nombre:"Pico Pelado",nivel:11,rango:"jefe",vista:0,jefe:1,vuela:1,como:"buitre"},
 madre_escoria:{nombre:"La Madre Escoria",nivel:13,rango:"jefe",vista:0,jefe:1,como:"babosa_lava"},
 cojo_blanco:{nombre:"El Cojo Blanco",nivel:11,rango:"jefe",vista:0,jefe:1,como:"huargo"},
 capitan_peaje:{nombre:"El Capitán Portazgo",nivel:13,rango:"jefe",vista:0,jefe:1,como:"salteador_real"},
 sierpe_esclusa:{nombre:"La Sierpe de la Esclusa",nivel:19,rango:"jefe",vista:0,jefe:1,como:"serpiente"}});

Object.assign(FICHA,{
 tajamontes:{altos:["fue","vit"],bajos:["int","des"],ataca:"fue",base:"Contundente",debil:{Perforante:1.5,Psíquico:1.5,Contundente:.5},humano:1,ajuste:[.62,.66],
  habs:[{nombre:"Tronco de pino",p:25,t:"Contundente",acierto:-15},{nombre:"Peñasco",p:18,t:"Roca",est:["Aturdido",25]},{nombre:"Bramido del paso",est:["Miedo",50]}],
  mat:[["correa_tajamontes","Correa de piel cosida","piel"],["colmillo_tajamontes","Colmillo partido","colmillo"],["hebilla_minero","Hebilla de capataz","amuleto"]]},
 dosmarcas:{altos:["des","vel"],ataca:"des",base:"Cortante",debil:{},humano:1,ajuste:[.7,.7],
  llama:{esp:"cuatrero",n:2,umbral:.5,txt:"silba con dos dedos: ¡dos de los suyos salen del carrizal!"},
  habs:[{nombre:"Lazo doble",est:["Enredado",60]},{nombre:"Hierro al rojo",p:15,t:"Fuego"},{nombre:"Tajo al paso",p:18,t:"Cortante"},{nombre:"Su cuadrilla",info:1,d:"A media Vida llama a 2 cuatreros"}],
  mat:[["sombrero_dosmarcas","Sombrero de ala quemada","tela"],["hierro_dosmarcas","Hierro de dos marcas","maza"],["espuela_plata","Espuela de plata","amuleto"]]},
 hilandera_cornisa:{altos:["des","vel","vol"],ataca:"des",base:"Perforante",debil:{Fuego:1.5,Contundente:1.5},animal:1,ajuste:[.85,.8],
  habs:[{nombre:"Telaraña",est:["Enredado",60]},{nombre:"Mordisco",p:15,t:"Perforante",est:["Veneno",40]},{nombre:"Caída desde arriba",p:20,t:"Contundente"}],
  mat:[["seda_cornisa","Seda de la cornisa","tela"],["quelicero","Quelícero curvo","colmillo"],["ovillo_brillante","Ovillo con algo dentro","gema"]]},
 tenazas_pecio:{altos:["dff","vit"],bajos:["vel"],ataca:"fue",base:"Cortante",debil:{Contundente:1.5,Rayo:1.5,Cortante:.75,Perforante:.75,Agua:.5},animal:1,ajuste:[.95,1],
  habs:[{nombre:"Tenaza mayor",p:20,t:"Cortante",est:["Sangrado",30]},{nombre:"Golpe de quilla",p:15,t:"Contundente",est:["Aturdido",25]},{nombre:"Bajo el casco",apoyo:1,protege:1,d:"Se mete bajo su concha de tablas: Protección a sí mismo"}],
  mat:[["tabla_pecio","Tabla encostrada","caparazon"],["pinza_mayor","Pinza mayor","colmillo"],["doblon_hundido","Doblón hundido","gema"]]},
 pico_pelado:{altos:["vel","vit","fue"],bajos:["mag"],ataca:"des",base:"Perforante",debil:{Rayo:1.5,Perforante:1.5,Necrótico:.5},animal:1,ajuste:[.85,.8],
  llama:{esp:"buitre",n:1,umbral:.5,txt:"grazna hacia el cielo: ¡baja otro buitre!"},
  habs:[{nombre:"Picotazo",p:18,t:"Perforante",est:["Sangrado",35]},{nombre:"Batir de alas",p:12,t:"Viento",est:["Ceguera",35]},{nombre:"La bandada",info:1,d:"A media Vida llama a 1 buitre"}],
  mat:[["pluma_pelado","Pluma larga y gris","ala"],["pico_ganchudo","Pico ganchudo","colmillo"],["anillo_buche","Anillo del buche","amuleto"]]},
 madre_escoria:{altos:["vit","mag"],bajos:["vel","des"],ataca:"mag",base:"Fuego",debil:{Hielo:2,Agua:1.5,Fuego:0},ajuste:[.68,.68],
  habs:[{nombre:"Salpicadura de escoria",p:15,t:"Fuego",est:["Debilitado",30]},{nombre:"Aplastar",p:22,t:"Contundente"},{nombre:"Volver a fundirse",apoyo:1,unaVez:1,cura:20,d:"Una vez por combate: cura Poder 20"}],
  mat:[["costra_escoria","Costra de escoria","harapo"],["vidrio_negro","Lágrima de vidrio negro","gema"],["corazon_tibio","Núcleo tibio","gema"]]},
 cojo_blanco:{altos:["fue","vel"],ataca:"fue",base:"Perforante",debil:{Fuego:1.5,Hielo:.5},animal:1,ajuste:[.8,.78],
  llama:{esp:"lobo",n:2,umbral:.5,txt:"aúlla sin mover la pata herida: ¡acuden 2 lobos!"},
  habs:[{nombre:"Mordisco desgarrador",p:18,t:"Perforante",est:["Sangrado",30]},{nombre:"Embestida de nieve",p:15,t:"Hielo",est:["Aturdido",25]},{nombre:"Aullido",info:1,d:"A media Vida llama a 2 lobos"}],
  mat:[["piel_cojo","Piel blanca con cicatrices","piel"],["colmillo_cojo","Colmillo amarillento","colmillo"],["cepo_roto","Cepo roto","amuleto"]]},
 capitan_peaje:{altos:["fue","des","car"],ataca:"des",base:"Cortante",debil:{},humano:1,ajuste:[.6,.55],
  llama:{esp:"salteador_real",n:1,umbral:.5,txt:"grita «¡a mí el portazgo!»: ¡llega uno de sus hombres!"},
  habs:[{nombre:"Sablazo",p:20,t:"Cortante",est:["Sangrado",30]},{nombre:"Culatazo",p:14,t:"Contundente",est:["Aturdido",25]},{nombre:"Pagar o sangrar",info:1,d:"A media Vida llama a 1 salteador"}],
  mat:[["banda_capitan","Banda descolorida","tela"],["sable_mellado","Hoja de sable mellada","lanza"],["sello_portazgo","Sello de portazgo falso","amuleto"]]},
 sierpe_esclusa:{altos:["fue","vit","vel"],ataca:"fue",base:"Agua",debil:{Rayo:1.5,Cortante:1.5,Agua:.5},animal:1,ajuste:[.6,.6],
  habs:[{nombre:"Constricción",p:15,t:"Contundente",est:["Enredado",50]},{nombre:"Dentellada",p:20,t:"Perforante",est:["Veneno",30]},{nombre:"Golpe de compuerta",p:25,t:"Agua",acierto:-15}],
  mat:[["escama_esclusa","Escama verdosa","cuero"],["colmillo_sierpe","Colmillo de sierpe","colmillo"],["llave_esclusa","Llave de la vieja esclusa","amuleto"]]}});

// ---------- primer jefe de cada aldea (nivel 4) ----------
// Los números son los de Grukk (fuerza y Vitalidad altas, Destreza baja, golpes de Poder 20 y 10) para que cuesten lo mismo que él.
const PRIMEROS={ // id: [aldea, nombre, especie de la que toma el dibujo, cuántas llama a media Vida, tipo de daño, debilidad, golpe fuerte, golpe flojo, materiales]
 toro_viejo:["prado_hondo","El Toro Viejo","uro",1,"Contundente","Perforante","Embestida","Coz",[["cuerno_toro_viejo","Cuerno astillado","colmillo"],["cuero_toro_viejo","Cuero marcado","cuero_uro"],["esquila_toro","Esquila del toro viejo","amuleto"]]],
 cuerno_partido:["pena_del_sauce","Cuernopartido","cabra_risco",1,"Contundente","Perforante","Topetazo","Patada de piedras",[["cuerno_partido_m","Cuerno partido","colmillo"],["lana_vieja","Vellón gris","harapo"],["campanilla_risco","Campanilla abollada","amuleto"]]],
 aguijon_negro:["oasis_salobre","La Aguijón Negro","escorpion_blanco",1,"Perforante","Contundente","Aguijonazo","Pinzazo",[["aguijon_negro_m","Aguijón negro","colmillo"],["placa_negra","Placa oscura","caparazon"],["perla_sal","Perla de sal","gema"]]],
 gran_cornudo:["mesa_quebrada","El Gran Cornudo","escarabajo_cuerno",1,"Contundente","Fuego","Cornada","Golpe de caparazón",[["cuerno_grande","Cuerno curvado","colmillo"],["caparazon_grande","Caparazón grueso","caparazon"],["piedra_pulida","Piedra pulida","gema"]]],
 chispa_negra:["hornalba","Chispanegra","diablillo_brasa",2,"Fuego","Hielo","Zarpazo ardiente","Puñado de ceniza",[["cuerno_ahumado","Cuerno ahumado","colmillo"],["pellejo_tiznado","Pellejo tiznado","piel"],["ascua_fria","Ascua que no quema","gema"]]],
 asta_vieja:["albanieve","Astavieja, la liebre","liebre_cornuda",2,"Perforante","Fuego","Embestida de astas","Patada de nieve",[["asta_vieja_m","Asta retorcida","colmillo"],["piel_liebre_vieja","Piel de liebre vieja","piel"],["cascabel_cazador","Cascabel de cazador","amuleto"]]]};
for(const[e,[,nombre,como,n,base,debil,h1,h2,mat]]of Object.entries(PRIMEROS)){
 ESPECIES[e]={nombre,nivel:4,rango:"jefe",vista:0,jefe:1,como};
 FICHA[e]={altos:["fue","vit"],bajos:["des"],ataca:"fue",base,debil:{[debil]:1.5},animal:1,ajuste:[.95,.94],llama:{esp:como,n,umbral:.5,txt:"pide ayuda: ¡acuden los suyos!"},
  habs:[{nombre:h1,p:20,t:base},{nombre:h2,p:10,t:"Contundente",est:["Aturdido",20]},{nombre:"Los suyos",info:1,d:"A media Vida llama ayuda"}],mat};
 TAM[e]=3.8;FX_CRIATURA[e]="com_golpe"}

// ---------- encargos del tablón ----------
// Uno contra cada primer jefe (no caduca, como el de Grukk) y algunos donde una aldea daba mucha menos experiencia que el Vado: [id, título, nivel, K, plazo, criatura o material, cuántos, quién lo pide, texto]
const PREFIJO={prado_hondo:"ph",pena_del_sauce:"ps",oasis_salobre:"os",mesa_quebrada:"mq",hornalba:"ho",albanieve:"al"},PELIGRO=" Peligro: es un jefe y no se puede huir de él.";
const DE_JEFE=[
 ["ph_jefe_toro","El toro del prado","toro_viejo","beltran","Un uro enorme y viejo se ha quedado con el oeste de la Dehesa Larga, pasado el primer prado, y embiste a quien se acerca."],
 ["ps_jefe_cuerno","El dueño de las terrazas","cuerno_partido","fermin","Un macho de risco con un cuerno partido no deja sembrar el oeste de las segundas terrazas."],
 ["os_jefe_aguijon","El aguijón de las salinas","aguijon_negro","iven","Un escorpión negro, grande como un carro, vive al oeste de las salinas, pasada la primera parte. Nadie quiere recoger la sal allí."],
 ["mq_jefe_cornudo","El escarabajo del barranco","gran_cornudo","leonor","Un escarabajo enorme ha cortado la senda del noroeste del barranco, en su segunda parte. Las mulas no quieren pasar."],
 ["ho_jefe_chispa","La banda de Chispanegra","chispa_negra","cosme","Un diablillo más grande que los demás manda en el noreste de las laderas, pasada la primera parte, y quema lo que encuentra."],
 ["al_jefe_asta","La liebre que no huye","asta_vieja","eirlys","Hay una liebre vieja, grande como un ternero, al oeste del Valle de las Trampas, pasada la primera parte. Rompe las trampas y ataca a quien las revisa."]];
window.AVISOS_FIJOS=DE_JEFE.map(f=>f[0]);
avisosTablon(DE_JEFE.map(([id,titulo,esp,pide,desc])=>[id,titulo,4,5,10,esp,1,pide,desc+PELIGRO]));
for(const[id,,esp]of DE_JEFE)ALDEAS[PRIMEROS[esp][0]].tablon.push(id);
avisosTablon([
 ["al_t_lobos4","Lobos junto a los cepos",4,2,8,"lobo",6,"joren","Los lobos se llevan lo que cae en mis cepos antes de que yo llegue. Abate 6."],
 ["al_t_cuellos","Cuellos de piel",5,2,9,"cola_zorro",3,"grom","Con cola de zorro de nieve se hacen buenos cuellos de abrigo. Grom necesita 3."],
 ["al_t_zorros6","Demasiados zorros",6,2,8,"zorro_nieve",5,"sigrid","Hay más zorros de nieve que otros inviernos y se comen la caza pequeña. Abate 5."],
 ["ps_t_cabras4","Cabras en el huerto",4,2,8,"cabra_risco",5,"dorna","Las cabras de risco bajan a las terrazas y se comen lo sembrado. Abate 5."],
 ["ps_t_sierpes","Serpientes en el pinar",5,2,8,"serpiente",4,"fermin","En el pinar han mordido a dos recogedores de piñas. Abate 4 serpientes."],
 ["ps_t_muda","Piel de serpiente",6,2,9,"muda",3,"nela","Para una de mis pruebas necesito 3 mudas de serpiente. Están en el pinar."],
 ["os_t_buitres8","Buitres sobre las dunas",8,2,8,"buitre",4,"zaida","Los buitres atacan a quien camina solo por las dunas. Abate 4."],
 ["os_t_emplumar","Plumas para las flechas",9,2,9,"pluma_buitre",3,"tecla","Para emplumar flechas quiero 3 plumas de buitre carroñero."],
 ["os_t_buitres10","La bandada de las dunas",10,2,8,"buitre",6,"iven","La bandada ha crecido y ya sigue a las caravanas. Abate 6 buitres."]]);

Object.assign(TAM,{tajamontes:5,dosmarcas:3.6,hilandera_cornisa:4.4,tenazas_pecio:4.2,pico_pelado:4.4,madre_escoria:4.4,cojo_blanco:4.6,capitan_peaje:3.8,sierpe_esclusa:4.8});
for(const e in SITIOS_JEFE)GRUPO[e]=[1,1];

// Se añaden al final de las criaturas de cada mapa (las partidas guardadas recuerdan las demás por su posición) y también sobre los mapas del editor.
// ---------- jefes altos de cada aldea (niveles 9 a 16) ----------
// Para que cada aldea tenga la misma escalera que el Vado (4, 9, 13, 16 y 20). «ajuste» [vida, daño] por nivel, medido contra Juncia, Corteza y Tajamontes.
const AJUSTE_ALTO={9:[.68,.68],13:[.72,.72],16:[.62,.66]};
const ALTOS={ // id: [aldea, quién pide, nivel, mapa, x, y, especie del dibujo, nombre, tipo de daño, debilidad, golpe fuerte, golpe con estado, estado, probabilidad, materiales, título del encargo, texto del encargo]
 huargo_colinas:["prado_hondo","aldara",13,"tumulos_2",3,15,"huargo","El Huargo de las Colinas","Perforante","Fuego","Dentellada","Aullido de caza","Miedo",40,[["colmillo_colinas","Colmillo largo","colmillo"],["piel_colinas","Piel parda","piel"],["collar_viejo","Collar de pastor","amuleto"]],"El lobo de las colinas","Un huargo enorme vive al oeste del Alto de los Primeros, en los túmulos, y mata al ganado que sube."],
 guardian_arreos:["prado_hondo","beltran",16,"catacumba_1",33,15,"gargola","El Guardián de los Arreos","Contundente","Contundente","Mazazo de piedra","Grito de piedra","Aturdido",25,[["lasca_guardian","Lasca de guardián","harapo"],["hebilla_arreo","Hebilla de arreo","amuleto"],["ojo_piedra","Ojo de piedra","gema"]],"La estatua que camina","En la Galería de los Arreos, en las catacumbas, hay una gárgola grande que no deja tocar las monturas."],
 derrumbe_cantera:["pena_del_sauce","dorna",13,"cantera_2",33,13,"golem_escombros","El Derrumbe","Roca","Agua","Puño de escombros","Lluvia de piedras","Aturdido",25,[["cincel_perdido","Cincel perdido","daga"],["veta_clara","Trozo de veta clara","gema"],["polvo_derrumbe","Polvo prensado","harapo"]],"Las piedras de la galería","En las galerías de la cantera se ha levantado un montón de escombros del tamaño de una casa. Nadie puede picar."],
 losa_vieja:["pena_del_sauce","fermin",16,"gruta_1",36,15,"cangrejo_losa","La Losa Vieja","Cortante","Rayo","Pinza de losa","Golpe de losa","Aturdido",25,[["losa_vieja_m","Losa con percebes","caparazon"],["pinza_losa","Pinza de losa","colmillo"],["perla_gruta","Perla de gruta","gema"]],"La losa de la acequia","Donde baja la acequia, en la gruta, un cangrejo de losa enorme tapa el paso del agua."],
 gusano_ciudad:["oasis_salobre","zaida",13,"dunas_2",34,26,"gusano_sal","El Gusano de la Ciudad","Perforante","Agua","Mordisco de sal","Sacudir la arena","Ceguera",35,[["diente_gusano_viejo","Diente de gusano viejo","colmillo"],["anillo_sal","Anillo con costra de sal","amuleto"],["piel_gusano_vieja","Piel dura de gusano","piel"]],"Lo que cava en la ciudad","En la ciudad enterrada de las dunas hay un gusano de sal que derrumba las casas que quedan."],
 sanguijuela_madre:["oasis_salobre","iven",16,"cisternas_1",34,16,"sanguijuela_aljibe","La Sanguijuela Madre","Ácido","Fuego","Ventosa enorme","Chorro de salmuera","Debilitado",30,[["ventosa_madre","Ventosa grande","colmillo"],["cuero_madre","Cuero resbaladizo","piel"],["moneda_aljibe","Moneda del aljibe","gema"]],"La madre del aljibe","Entre las columnas de las cisternas vive una sanguijuela gigante. Mientras siga allí, no se puede sacar agua."],
 capataz_vendado:["mesa_quebrada","kaldrax",13,"marena_2",34,14,"momia","El Capataz Vendado","Contundente","Fuego","Golpe de bastón","Polvo de vendas","Ceguera",35,[["venda_capataz","Venda de capataz","harapo"],["silbato_hueso","Silbato de hueso","amuleto"],["moneda_ruta","Moneda de la ruta","gema"]],"El muerto que da órdenes","En la fila de faroles del Mar de Arena hay una momia que manda a las otras. Las caravanas no pueden pasar."],
 chacal_mayor:["mesa_quebrada","leonor",16,"tumbas_1",27,15,"chacal_tumba","El Chacal Mayor","Perforante","Fuego","Mordisco de carroña","Risa hueca","Miedo",40,[["colmillo_mayor","Colmillo de chacal mayor","colmillo"],["pelaje_mayor","Pelaje ceniciento","piel"],["sello_chacal","Sello roído","amuleto"]],"El jefe de los chacales","En las tumbas, junto a la caravana entera, hay un chacal tan alto como una mula que manda a la manada."],
 gran_cieno:["hornalba","marga",9,"banos_2",30,3,"cieno","El Gran Cieno","Ácido","Fuego","Ola de cieno","Salpicón","Ralentizado",35,[["baba_espesa","Baba espesa","harapo"],["tapon_bronce","Tapón de bronce","amuleto"],["piedra_bano","Piedra de baño","gema"]],"El canal atascado","En el canal nuevo de los baños hay un cieno enorme. El agua caliente no llega al pueblo."],
 escarbador_rojo:["hornalba","ignara",16,"tubos_1",33,15,"escarbador","El Escarbador Rojo","Perforante","Hielo","Garra al rojo","Temblor","Aturdido",25,[["garra_roja","Garra roja","colmillo"],["placa_roja","Placa de caparazón rojo","caparazon"],["obsidiana_viva","Obsidiana tibia","gema"]],"Lo que abre los tubos","En la garganta de los tubos de lava hay un escarbador rojo que rompe las paredes. Ignara teme que abra paso a la lava."],
 oso_orilla:["albanieve","sigrid",13,"lago_2",35,26,"oso_hielo","El Oso de la Orilla","Cortante","Fuego","Zarpazo","Rugido helado","Miedo",40,[["garra_orilla","Garra de oso viejo","colmillo"],["piel_orilla","Piel de oso de la orilla","piel"],["arpon_roto","Punta de arpón rota","lanza"]],"El oso al otro lado del lago","En la orilla de enfrente del Lago Helado hay un oso de hielo mucho más grande que los demás. Nadie puede pescar allí."],
 armino_mayor:["albanieve","eirlys",16,"galerias_1",33,16,"armino_hondo","El Gran Armiño","Perforante","Fuego","Mordisco a la nuca","Cola de escarcha","Ralentizado",35,[["colmillo_armino_mayor","Colmillo de gran armiño","colmillo"],["piel_armino_mayor","Piel blanquísima","piel"],["broche_cazador","Broche de cazador","amuleto"]],"Algo blanco en las galerías","En las Galerías de Hielo caza un armiño del tamaño de un caballo. Los que entran no lo ven venir."]};
for(const[e,[,,nivel,mapa,x,y,como,nombre,base,debil,h1,h2,est,p,mat]]of Object.entries(ALTOS)){
 SITIOS_JEFE[e]=[mapa,x,y];
 ESPECIES[e]={nombre,nivel,rango:"jefe",vista:0,jefe:1,como};
 FICHA[e]={altos:["fue","vit"],bajos:["int"],ataca:"fue",base,debil:{[debil]:1.5},animal:1,ajuste:AJUSTE_ALTO[nivel],habs:[{nombre:h1,p:22,t:base},{nombre:h2,p:14,t:base,est:[est,p]}],mat};
 TAM[e]=4.6;FX_CRIATURA[e]="com_golpe";GRUPO[e]=[1,1]}
avisosTablon(Object.entries(ALTOS).map(([e,a])=>[PREFIJO[a[0]]+"_jefe_"+e,a[15],a[2],4,10,e,1,a[1],a[16]+PELIGRO]));
const ponerJefes=()=>{for(const[e,[id,x,y]]of Object.entries(SITIOS_JEFE)){const M=MAPAS[id],l=M.spawns=M.spawns||[];if(!l.some(s=>s.especie===e))l.push({especie:e,area:[x-1,y-1,x+1,y+1],n:1,jefe:1})}};
ponerJefes();{const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();ponerJefes()}}
window.SITIOS_JEFE=SITIOS_JEFE;
}
