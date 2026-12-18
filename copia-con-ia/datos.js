// Canon que usa el código (resumen de la biblia y del motor). La IA no lo reescribe.
const ATR=["fue","des","mag","sue","vel","dff","dfm","vit","agu","vol","int","car","per"];
const ATR_NOMBRE={fue:"Fuerza",des:"Destreza",mag:"Magia",sue:"Suerte",vel:"Velocidad",dff:"Defensa física",dfm:"Defensa mágica",vit:"Vitalidad",agu:"Aguante",vol:"Voluntad",int:"Inteligencia",car:"Carisma",per:"Perspicacia"};
const RAZAS={
 humano:{nombre:"Humano",bono:Object.fromEntries(ATR.map(a=>[a,1])),rasgo:"Versátil: aprende una habilidad extra al empezar"},
 elfo:{nombre:"Elfo",bono:{des:2,per:1},rasgo:"Sentidos élficos: ve en la penumbra y nota lo oculto"},
 enano:{nombre:"Enano",bono:{dff:2,fue:1},rasgo:"Sangre de piedra: resiste veneno; bono en Herrería"},
 mediano:{nombre:"Mediano",bono:{sue:2,des:1},rasgo:"Afortunado: una vez por combate repite un fallo"},
 gnomo:{nombre:"Gnomo",bono:{int:2,mag:1},rasgo:"Ingenio: bono en Alquimia y al crear objetos"},
 semielfo:{nombre:"Semielfo",bono:{car:2,vol:1,per:1},rasgo:"Entre dos mundos: bono al trato con NPCs"},
 orco:{nombre:"Orco",bono:{fue:2,vit:1},rasgo:"Furia tenaz: una vez por combate queda en 1 de Vida en vez de caer"},
 draconido:{nombre:"Dracónido",bono:{fue:2,car:1},rasgo:"Aliento: habilidad de aliento de un elemento"},
 tiflin:{nombre:"Tiflin",bono:{car:2,vol:1},rasgo:"Herencia ígnea: resiste fuego; ve en la oscuridad"}};
const CLASES={
 barbaro:{nombre:"Bárbaro",don:"Don de la Furia",clave:["fue","vit","agu"],ataca:"fue"},
 bardo:{nombre:"Bardo",don:"Don de la Voz",clave:["car","mag","vel"],ataca:"mag"},
 brujo:{nombre:"Brujo",don:"Don del Pacto",clave:["mag","car","vol"],ataca:"mag"},
 clerigo:{nombre:"Clérigo",don:"Don de la Fe",clave:["mag","vol","dfm"],ataca:"mag"},
 druida:{nombre:"Druida",don:"Don de la Raíz",clave:["mag","vol","vit"],ataca:"mag"},
 explorador:{nombre:"Explorador",don:"Don del Rastro",clave:["des","per","vel"],ataca:"des"},
 guerrero:{nombre:"Guerrero",don:"Don del Acero",clave:["fue","dff","agu"],ataca:"fue"},
 hechicero:{nombre:"Hechicero",don:"Don de la Sangre",clave:["mag","vel","sue"],ataca:"mag"},
 mago:{nombre:"Mago",don:"Don del Saber",clave:["mag","int","dfm"],ataca:"mag"},
 monje:{nombre:"Monje",don:"Don del Aliento",clave:["vel","des","agu"],ataca:"des"},
 paladin:{nombre:"Paladín",don:"Don del Juramento",clave:["fue","dff","mag"],ataca:"fue"},
 picaro:{nombre:"Pícaro",don:"Don del Filo Oculto",clave:["des","sue","vel"],ataca:"des"},
 custodio:{nombre:"Custodio",don:"Don del Muro",clave:["dff","dfm","vit"],ataca:"fue"}};
const TALENTOS=["Sueño Ligero","Piel de Roble","Suerte del Sauce","Manos de Sanador","Don Prestado","Puño de Yunque","Muro Andante","Brazo de Leñador","Pulso de Cazador","Mano Zurda","Guardia del Vado","Pies de Junco","Voz de Pregonero","Labia de Feria","Lector de Piedras","Ojo de Pastor","Paso de Gato","Cortadones","Rastreador de Ruinas","Lomo Duro","Buen Descanso","Manos de Forja","Nariz de Alquimista","Ojo de Mercader","Amigo de Bestias"];
const RASGOS=["valiente","cauto","impulsivo","paciente","curioso","compasivo","orgulloso","astuto","leal","agresivo","inteligente","alegre"];
const ARMA_NOMBRE={espada:"Espada corta",hacha:"Hacha de mano",maza:"Maza",lanza:"Lanza",arco:"Arco corto",baculo:"Báculo de fresno",daga:"Daga",no:"Vendas de puño"};
const ARMADURA_NOMBRE={tela:"Túnica",cuero:"Jubón de cuero",malla:"Cota de malla"};
// NPCs: aspecto (capas del sprite) y saludo provisional hasta que hable la IA.
const NPCS={
 hagen:{nombre:"Hagen Duro",papel:"Maestro del gremio",nacido:361,a:{raza:"humano",piel:"clara",complexion:"robusto",altura:"alta",rostro:"cuadrado",pelo:"rapado",peloColor:"negro",ropa:"verde",armadura:"cuero",arma:"nada",escudo:"no",capa:"verde"},saludo:"—Novato. Los Llanos no son un paseo. Vuelve cuando sepas lo que haces."},
 lia:{nombre:"Lía Merino",papel:"Recepcionista del gremio",nacido:391,a:{raza:"humano",piel:"media",complexion:"delgado",altura:"media",rostro:"ovalado",pelo:"coleta",peloColor:"castano",ropa:"azul",armadura:"tela",arma:"nada",escudo:"no"},saludo:"—¡Bienvenido al gremio! ¿Ya viste el tablón? Hay ratas en el granero de los Trigal, y dicen que Grukk anda otra vez por la Torre."},
 tobias:{nombre:"Tobías Merino",papel:"Tabernero",nacido:366,a:{raza:"humano",piel:"clara",complexion:"robusto",altura:"media",rostro:"redondo",pelo:"corto",peloColor:"castano",ropa:"blanco",armadura:"tela",arma:"nada",escudo:"no"},saludo:"—¡Pasa, pasa! ¿Sabes la del rapiñero que quiso cobrar peaje en el puente? Ja, ja… bueno, ¿qué te sirvo?"},
 remedios:{nombre:"Doña Remedios Alba",papel:"Posadera",nacido:338,a:{raza:"humano",piel:"clara",complexion:"mediano",altura:"baja",rostro:"redondo",pelo:"largo",peloColor:"blanco",ropa:"morado",armadura:"tela",arma:"nada",escudo:"no"},saludo:"—Ay, criatura, ya tienes tu Don. Aquí siempre habrá una cama para ti. Al que lo pilla la medianoche en el camino…"},
 brokk:{nombre:"Brokk Yunquehondo",papel:"Herrero",nacido:352,a:{raza:"enano",piel:"clara",complexion:"robusto",altura:"media",rostro:"cuadrado",pelo:"corto",peloColor:"plata",ropa:"marron",armadura:"cuero",arma:"nada",escudo:"no"},saludo:"—Hmpf. El acero no miente, muchacho. Tú tampoco deberías."},
 fenna:{nombre:"Fenna Trigal",papel:"Panadera",nacido:370,a:{raza:"mediano",piel:"media",complexion:"mediano",altura:"baja",rostro:"redondo",pelo:"rizado",peloColor:"castano",ropa:"ocre",armadura:"tela",arma:"nada",escudo:"no"},saludo:"—¡Toma, toma, pan recién hecho! ¿Viste a mi Pip en el rito? Ay, qué nervios…"},
 corvin:{nombre:"Corvin Merlán",papel:"Comerciante",nacido:380,a:{raza:"humano",piel:"clara",complexion:"delgado",altura:"alta",rostro:"alargado",pelo:"corto",peloColor:"negro",ropa:"morado",armadura:"tela",arma:"nada",escudo:"no",capa:"negro"},saludo:"—Un placer. En el Almacén Merlán todo tiene precio justo… y todo se puede negociar."},
 ysolde:{nombre:"Madre Ysolde",papel:"Sacerdotisa de Aurel",nacido:359,a:{raza:"humano",piel:"morena",complexion:"mediano",altura:"media",rostro:"ovalado",pelo:"largo",peloColor:"negro",ropa:"blanco",armadura:"tela",arma:"nada",escudo:"no"},saludo:"—Que la Llama Quieta te guarde. Recuerda: cuando suene la campana, busca techo."},
 urga:{nombre:"Urga Piedrapartida",papel:"Leñadora y cazadora",nacido:388,a:{raza:"orco",piel:"verde",complexion:"robusto",altura:"alta",rostro:"cuadrado",pelo:"coleta",peloColor:"negro",ropa:"marron",armadura:"cuero",arma:"arco",escudo:"no"},saludo:"—Lobos al norte. Tres. No vayas solo… o ve. Tú sabrás."},
 nilo:{nombre:"Nilo Trigal",papel:"Granjero, esposo de Fenna",nacido:368,a:{raza:"mediano",piel:"morena",complexion:"mediano",altura:"baja",rostro:"redondo",pelo:"corto",peloColor:"castano",ropa:"ocre",armadura:"tela",arma:"nada",escudo:"no"},saludo:"—Las ratas se comen medio granero… y no es lo único raro que ronda los campos. Pero eso no se lo digas a nadie."},
 pip:{nombre:"Pip Trigal",papel:"Compañero del Rito",nacido:396,a:{raza:"mediano",piel:"media",complexion:"delgado",altura:"baja",rostro:"redondo",pelo:"rizado",peloColor:"rubio",ropa:"verde",armadura:"tela",arma:"nada",escudo:"no"},saludo:"—¡Lo logramos! Bueno… yo todavía no sé muy bien qué me tocó. ¿Y a ti?"},
 teo:{nombre:"Teo Duro",papel:"Compañero del Rito",nacido:396,a:{raza:"humano",piel:"media",complexion:"mediano",altura:"media",rostro:"cuadrado",pelo:"corto",peloColor:"castano",ropa:"gris",armadura:"tela",arma:"nada",escudo:"no"},saludo:"—Mi tío Hagen nunca habla del Derrumbe. Algún día alguien me dirá la verdad."},
 mirelle:{nombre:"Mirelle Merlán",papel:"Compañera del Rito",nacido:396,a:{arte:"mirelle",raza:"semielfo",piel:"clara",complexion:"delgado",altura:"media",rostro:"ovalado",pelo:"largo",peloColor:"plata",ropa:"rojo",armadura:"tela",arma:"nada",escudo:"no"},saludo:"—Este pueblo es diminuto. En cuanto pueda, me voy a la capital."},
 varo:{nombre:"Varo Ceniza",papel:"Compañero del Rito",nacido:396,a:{raza:"tiflin",piel:"roja",complexion:"delgado",altura:"media",rostro:"alargado",pelo:"corto",peloColor:"negro",ropa:"negro",armadura:"tela",arma:"nada",escudo:"no"},saludo:"—¿Tú también me miras raro? …No. Tú no. Gracias."}};
// Monstruos de los Llanos (fichas completas en la Parte 2c; aquí lo que usa el mapa).
const ESPECIES={
 rata:{nombre:"Rata de granero",nivel:1,rango:"esbirro",vista:3,lenta:1},
 chupasangre:{nombre:"Zumbasangre del cañaveral",nivel:1,rango:"esbirro",vista:5,vuela:1},
 jabali:{nombre:"Jabalí cornudo",nivel:2,rango:"normal",vista:2},
 lobo:{nombre:"Lobo de pradera",nivel:2,rango:"esbirro",vista:4},
 trasgo:{nombre:"Rapiñero de charca",nivel:2,rango:"esbirro",vista:4},
 grukk:{nombre:"Grukk el Tuerto",nivel:4,rango:"jefe",vista:0,jefe:1}};
const ZONAS_VALLE=[
 {id:"pueblo",nombre:"Vado de Sauces",nivel:"Seguro",x:50,y:58},
 {id:"llanos",nombre:"Llanos de Trigoalto",nivel:"1–3",x:50,y:30},
 {id:"ribera",nombre:"Ribera del Serena",nivel:"2–4",x:82,y:62,cerrada:1},
 {id:"bosque",nombre:"Bosque Hondaverde",nivel:"3–6",x:18,y:66,cerrada:1},
 {id:"faldas",nombre:"Faldas de los Dientes Grises",nivel:"5–8",x:40,y:8,cerrada:1}];
const CAMINOS=[["pueblo","llanos",0],["pueblo","ribera",1],["pueblo","bosque",2],["ribera","bosque",2],["llanos","faldas",3],["bosque","faldas",3]];
if(typeof module!=="undefined")module.exports={ATR,ATR_NOMBRE,RAZAS,CLASES,TALENTOS,RASGOS,NPCS,ESPECIES,ARMA_NOMBRE,ARMADURA_NOMBRE};
// Efectos de los talentos (Parte 2b del motor). En la parte 1 solo se muestran.
const TALENTO_DESC={"Sueño Ligero":"Nunca te sorprenden. En el primer turno de cada combate actúas antes que nadie.","Piel de Roble":"+10 % de Vida máxima.","Suerte del Sauce":"La suerte del sauce te sigue: a veces, lo que iba a salir mal termina saliendo bien.","Manos de Sanador":"Aprendes Calor de la Llama. Fuera de combate, con vendas, curas un 30 % de Vida en 1 hora.","Don Prestado":"Aprendes 2 hechizos comunes de cualquier clase, sin requisito de atributo.","Puño de Yunque":"Puñetazo: Poder 10 contundente, sin arma, con 30 % de dejar Aturdido.","Muro Andante":"Empujón: Poder 10 con 30 % de Aturdido. Con escudo recibes −20 % de daño mágico.","Brazo de Leñador":"Golpe pesado: Poder 25 con −25 % de precisión. Requiere arma de dos manos.","Pulso de Cazador":"+15 % de precisión y +10 % de daño con arcos y ballestas.","Mano Zurda":"Puedes llevar un arma en cada mano: tu ataque básico da un segundo golpe de Poder 5.","Guardia del Vado":"Una vez por turno, golpe gratis de Poder 10 al enemigo que intente huir o ataque a un aliado.","Pies de Junco":"+2 de Destreza. Siempre huyes al primer intento, salvo de jefes.","Voz de Pregonero":"Discurso: Escudo de Poder 10 a todos los aliados, usando Carisma en lugar de Magia.","Labia de Feria":"+3 de Carisma, −10 % al comprar y más confianza con la gente.","Lector de Piedras":"Lees lenguas antiguas e inscripciones; descubres pistas que otros no ven.","Ojo de Pastor":"+5 de Perspicacia. Notas trampas, objetos ocultos y mentiras más a menudo.","Paso de Gato":"Esconderse: 2 turnos o hasta que ataques, −50 % de acierto contra ti y tu siguiente ataque es crítico seguro.","Cortadones":"Una vez por turno, 30 % de interrumpir un hechizo enemigo. +20 % de daño contra lanzadores de hechizos.","Rastreador de Ruinas":"Recibes la mitad de daño de trampas y encuentras pasadizos secretos más a menudo.","Lomo Duro":"+3 a un atributo que eliges, y tu Voluntad cuenta un 25 % más para resistir estados.","Buen Descanso":"Recuperas el doble de Maná y Energía al comer y descansar.","Manos de Forja":"Puedes forjar como herrero desde el inicio. +10 de Herrería.","Nariz de Alquimista":"Identificas materiales y hierbas y puedes preparar pociones. +10 de Alquimia.","Ojo de Mercader":"Compras un 10 % más barato y vendes un 10 % más caro.","Amigo de Bestias":"Calmar: un animal deja de pelear (60 %, con Carisma). Puedes ganarte una mascota que pega Poder 6 cada turno."};
