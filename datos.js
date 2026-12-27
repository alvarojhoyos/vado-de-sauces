// Canon que usa el código (resumen de la biblia y del motor). La IA no lo reescribe.
const ATR=["fue","des","mag","sue","vel","dff","dfm","vit","agu","vol","int","car","per"];
const ATR_NOMBRE={fue:"Fuerza",des:"Destreza",mag:"Magia",sue:"Suerte",vel:"Velocidad",dff:"Defensa física",dfm:"Defensa mágica",vit:"Vitalidad",agu:"Aguante",vol:"Voluntad",int:"Inteligencia",car:"Carisma",per:"Perspicacia"};
// Lo que hace cada rasgo en el juego: vista = fracción de la oscuridad que se ve y radio = luz propia; oculto = puntos al buscar lo escondido; forja = puntos a la prueba de cada mesa; trato = multiplica el aprecio que ganas.
const RAZAS={
 humano:{nombre:"Humano",bono:Object.fromEntries(ATR.map(a=>[a,1])),rasgo:"Versátil: aprende una habilidad extra al empezar"},
 elfo:{nombre:"Elfo",bono:{des:2,per:1},rasgo:"Sentidos élficos: ve en la penumbra y nota lo oculto",vista:.55,radio:70,oculto:25},
 enano:{nombre:"Enano",bono:{dff:2,fue:1},rasgo:"Sangre de piedra: resiste veneno; bono en Herrería (+10)",forja:{herreria:10}},
 mediano:{nombre:"Mediano",bono:{sue:2,des:1},rasgo:"Afortunado: una vez por combate repite un fallo"},
 gnomo:{nombre:"Gnomo",bono:{int:2,mag:1},rasgo:"Ingenio: bono en Alquimia (+10) y al crear objetos (+5)",forja:{alquimia:10,herreria:5,cocina:5}},
 semielfo:{nombre:"Semielfo",bono:{car:2,vol:1,per:1},rasgo:"Entre dos mundos: bono al trato con NPCs (+20 % de aprecio)",trato:1.2},
 orco:{nombre:"Orco",bono:{fue:2,vit:1},rasgo:"Furia tenaz: una vez por combate queda en 1 de Vida en vez de caer"},
 draconido:{nombre:"Dracónido",bono:{fue:2,car:1},rasgo:"Aliento: habilidad de aliento de un elemento"},
 tiflin:{nombre:"Tiflin",bono:{car:2,vol:1},rasgo:"Herencia ígnea: resiste fuego; ve en la oscuridad",vista:.35,radio:100}};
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
// Color de cada clase: el del Don en el rito y el de sus hojas en el árbol de habilidades.
const COLOR_DON={barbaro:"#e0503a",bardo:"#e070c0",brujo:"#9a5ae0",clerigo:"#f6d860",druida:"#6ad060",explorador:"#a0d070",guerrero:"#e0a040",hechicero:"#f08040",mago:"#5aa0f0",monje:"#70e0d0",paladin:"#fff0a0",picaro:"#a0a0c0",custodio:"#c0d8f0"};
const ROL={barbaro:"daño cuerpo a cuerpo, furia",bardo:"apoyo y control con la voz y la música",brujo:"magia oscura por un pacto",clerigo:"curación y fe en Aurel",druida:"magia de la naturaleza",explorador:"distancia y rastreo, arco",guerrero:"daño y aguante con armas",hechicero:"magia explosiva que nace de la sangre",mago:"magia versátil por el estudio",monje:"golpes rápidos sin armas, disciplina",paladin:"tanque sagrado, juramento",picaro:"sigilo y golpes críticos",custodio:"tanque que protege a los demás"};
const descClase=c=>`${CLASES[c].nombre}: ${ROL[c]}. Atributos clave: ${CLASES[c].clave.map(k=>ATR_NOMBRE[k]).join(", ")}.`;
const TALENTOS=["Sueño Ligero","Piel de Roble","Suerte del Sauce","Manos de Sanador","Don Prestado","Puño de Yunque","Muro Andante","Brazo de Leñador","Pulso de Cazador","Mano Zurda","Guardia del Vado","Pies de Junco","Voz de Pregonero","Labia de Feria","Lector de Piedras","Ojo de Pastor","Paso de Gato","Cortadones","Rastreador de Ruinas","Lomo Duro","Buen Descanso","Manos de Forja","Nariz de Alquimista","Ojo de Mercader","Amigo de Bestias"];
const RASGOS=["valiente","cauto","impulsivo","paciente","curioso","compasivo","orgulloso","astuto","leal","agresivo","inteligente","alegre"];
const ARMA_NOMBRE={espada:"Espada corta",hacha:"Hacha de mano",maza:"Maza",lanza:"Lanza",arco:"Arco corto",baculo:"Báculo de fresno",daga:"Daga",no:"Vendas de puño"};
const ARMADURA_NOMBRE={tela:"Túnica",cuero:"Jubón de cuero",malla:"Cota de malla"};
// NPCs: aspecto (capas del sprite) y saludo provisional hasta que hable la IA.
// Aldeas (fichas en aldeas/<id>.js, T40). Todas las fichas cargadas forman un solo mundo: su gente y sus tiendas existen a la vez, así que ningún id se repite.
// ALDEA es la ficha del lugar donde está el jugador (la cambia entrarMapa); la aldea natal queda guardada en E.aldea. Las partidas sin aldea son de ALDEA_BASE.
const ALDEA_BASE="vado_de_sauces";
let ALDEA=ALDEAS[ALDEA_BASE];
const usarAldea=id=>ALDEA=ALDEAS[id]||ALDEAS[ALDEA_BASE];
const mapasDeAldea=A=>Object.values(A.mapas).flat(),aldeaDeMapa=m=>(Object.values(ALDEAS).find(A=>mapasDeAldea(A).includes(m))||{}).id;
const aldeaDeNpc=n=>(Object.values(ALDEAS).find(A=>A.npcs[n])||{}).id||ALDEA_BASE;
const juntarAldeas=k=>Object.assign({},...Object.values(ALDEAS).map(A=>A[k]||{}));
// Aldeas donde puede empezar una partida. Una ficha nueva no entra en el sorteo hasta llevar lista:1.
const aldeasDeInicio=()=>Object.values(ALDEAS).filter(A=>A.tipo==="aldea_inicial"&&A.lista).map(A=>A.id);
{const v={};for(const A of Object.values(ALDEAS))for(const k of["npcs","tiendas","ritmo","lugares"])for(const id in A[k]||{}){console.assert(!v[k+id],`aldeas: ${k} «${id}» está en dos fichas`);v[k+id]=1}
 for(const A of Object.values(ALDEAS))for(const m of[...mapasDeAldea(A),...A.zonas.map(z=>"zona "+z.id)]){console.assert(!v["m"+m],`aldeas: «${m}» está en dos fichas`);v["m"+m]=1}}
const NPCS=Object.fromEntries(Object.entries(juntarAldeas("npcs")).map(([id,{canon,secretos,regala,...n}])=>[id,n]));
// Monstruos de los Llanos (fichas completas en la Parte 2c; aquí lo que usa el mapa).
const ESPECIES={
 rata:{nombre:"Rata de granero",nivel:1,rango:"esbirro",vista:3,lenta:1},
 chupasangre:{nombre:"Zumbasangre del cañaveral",nivel:1,rango:"esbirro",vista:5,vuela:1},
 jabali:{nombre:"Jabalí cornudo",nivel:2,rango:"normal",vista:2},
 lobo:{nombre:"Lobo de pradera",nivel:2,rango:"esbirro",vista:4},
 trasgo:{nombre:"Rapiñero de charca",nivel:2,rango:"esbirro",vista:4},
 grukk:{nombre:"Grukk el Tuerto",nivel:4,rango:"jefe",vista:0,jefe:1}};
if(typeof module!=="undefined")module.exports={ATR,ATR_NOMBRE,RAZAS,CLASES,TALENTOS,RASGOS,NPCS,ESPECIES,ARMA_NOMBRE,ARMADURA_NOMBRE};
// Efectos de los talentos (Parte 2b del motor). En la parte 1 solo se muestran.
// Atributos que da el talento al nacer (también se reponen al cargar partidas que no los recibieron: ver reponerTalento).
const TALENTO_ATR={"Pies de Junco":["des",2],"Labia de Feria":["car",3],"Ojo de Pastor":["per",5]};
const TALENTO_DESC={"Sueño Ligero":"Nunca te sorprenden. Empiezas cada combate con la barra de turnos llena: actúas antes que nadie.","Piel de Roble":"+10 % de Vida máxima.","Suerte del Sauce":"La suerte del sauce te sigue: a veces, lo que iba a salir mal termina saliendo bien.","Manos de Sanador":"Aprendes Calor de la Llama. Fuera de combate y sin monstruos cerca, usa una venda desde el inventario: recuperas un 30 % de Vida en 1 hora.","Don Prestado":"Aprendes 2 hechizos comunes de cualquier clase, sin requisito de atributo.","Puño de Yunque":"Puñetazo: Poder 10 contundente, sin arma, con 30 % de dejar Aturdido.","Muro Andante":"Empujón: Poder 10 con 30 % de Aturdido. Con escudo (o si eres monje) recibes −20 % de daño mágico.","Brazo de Leñador":"Golpe pesado: Poder 25 con −25 % de precisión. Requiere arma de dos manos.","Pulso de Cazador":"+15 % de precisión y +10 % de daño cuando llevas un arco.","Mano Zurda":"Puedes llevar un arma de una mano en cada mano (o pelear con los dos puños si eres monje): tu ataque básico da un segundo golpe de Poder 5.","Guardia del Vado":"Automático: una vez por turno, si un enemigo ataca a un aliado o intenta huir, le das un golpe gratis de Poder 10. No actúa si estás aturdido o dormido.","Pies de Junco":"+2 de Destreza. Siempre huyes al primer intento, salvo de jefes.","Voz de Pregonero":"Discurso: Escudo de Poder 10 a todos los aliados, usando Carisma en lugar de Magia.","Labia de Feria":"+3 de Carisma, −10 % al comprar y ganas un 25 % más de confianza con la gente.","Lector de Piedras":"Lees lenguas antiguas e inscripciones, como las de la Cripta: te dan pistas de lugares escondidos que otros no ven.","Ojo de Pastor":"+5 de Perspicacia. Encuentras objetos ocultos más a menudo y ves la mitad de las trampas antes de que salten.","Paso de Gato":"Esconderse: 2 turnos o hasta que ataques, −50 % de acierto contra ti y tu siguiente ataque es crítico seguro.","Cortadones":"Automático: una vez por turno, 30 % de interrumpir un hechizo enemigo. +20 % de daño contra lanzadores de hechizos.","Rastreador de Ruinas":"En ruinas, recibes la mitad de daño de las trampas y encuentras pasadizos secretos mucho más a menudo.","Lomo Duro":"+3 a un atributo que eliges, y tu Voluntad cuenta un 25 % más para resistir estados.","Buen Descanso":"Recuperas el doble de Maná y Energía al comer y en el descanso corto.","Manos de Forja":"Puedes forjar como herrero desde el inicio. +10 de Herrería.","Nariz de Alquimista":"Identificas materiales y hierbas y puedes preparar pociones. +10 de Alquimia.","Ojo de Mercader":"Compras un 10 % más barato y vendes un 10 % más caro.","Amigo de Bestias":"Calmar: un animal deja de pelear (60 %, con Carisma). Puedes ganarte una mascota que pega Poder 6 cada turno."};
// Talentos exclusivos de cada sauce (sauce.talentos de la ficha): entran en las mismas listas que los comunes, pero solo salen en el rito de su aldea.
const TALENTO_SAUCE={};
for(const A of Object.values(ALDEAS))for(const t of A.sauce&&A.sauce.talentos||[])if(!TALENTO_SAUCE[t.nombre]){TALENTO_SAUCE[t.nombre]={...t,aldea:A.id};TALENTO_DESC[t.nombre]=t.desc;if(t.atr)TALENTO_ATR[t.nombre]=t.atr}
// El rito da un solo talento: una de cada tres veces, un exclusivo del sauce; las otras dos, uno de los comunes.
const SUERTE_EXCLUSIVO=1/3;
function talentoAlAzar(A,rnd=Math.random){const x=A.sauce&&A.sauce.talentos||[],l=x.length&&rnd()<SUERTE_EXCLUSIVO?x.map(t=>t.nombre):TALENTOS;return l[Math.floor(rnd()*l.length)]}
