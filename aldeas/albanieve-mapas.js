// Criaturas y mapas de Albanieve. PROPUESTO. Los mapas se pueden cambiar con el Editor de mapas (mismos ids).
// Dibujos que faltan: cada especie nueva usa mientras tanto el de otra («como»); al llegar sus PNG (arte/monstruos/<id>_…) se usan solos.
{const{cerco,salida,salpica,pngProp,pon,fijo,campo,leer,picar,pescar}=UTIL_MAPA;
// ---------- criaturas ----------
Object.assign(ESPECIES,{
 liebre_cornuda:{nombre:"Liebre cornuda",nivel:2,rango:"esbirro",vista:3,como:"rata"},
 zorro_nieve:{nombre:"Zorro de nieve",nivel:5,rango:"normal",vista:4,como:"lobo"},
 espectro_ventisca:{nombre:"Espectro de ventisca",nivel:11,rango:"esbirro",vista:3,como:"catorce"},
 oso_hielo:{nombre:"Oso de hielo",nivel:14,rango:"elite",vista:2,como:"osobuho"},
 madre_blanca:{nombre:"La Madre Blanca",nivel:20,rango:"jefe",vista:0,jefe:1,como:"huargo"}});
Object.assign(FICHA,{
 liebre_cornuda:{altos:["vel","des"],bajos:["vit"],ataca:"fue",base:"Perforante",debil:{Fuego:1.5,Hielo:.5},animal:1,
  habs:[{nombre:"Embestida corta",p:9,t:"Perforante"},{nombre:"Patada al aire",p:7,t:"Contundente",est:["Aturdido",12]}],mat:[["cuernecillo","Cuernecillo de liebre","colmillo"],["piel_liebre","Piel de liebre blanca","piel"],["carne_liebre","Carne de liebre cornuda","carne"]]},
 zorro_nieve:{altos:["vel","des"],ataca:"des",base:"Cortante",debil:{Fuego:1.5,Hielo:.5},animal:1,
  habs:[{nombre:"Mordisco y salto",p:12,t:"Cortante",est:["Sangrado",20]},{nombre:"Nieve a los ojos",p:7,t:"Hielo",est:["Ceguera",30]}],mat:[["cola_zorro","Cola de zorro de nieve","piel"],["colmillo_zorro","Colmillo de zorro","colmillo"],["pelo_invierno","Pelo de invierno","seda"]]},
 espectro_ventisca:{altos:["vol","vel"],bajos:["fue"],ataca:"mag",base:"Hielo",debil:{Fuego:1.5,Luz:1.5,Hielo:0,Contundente:.5},inmuneEst:["Veneno","Sangrado"],
  habs:[{nombre:"Llamar a la puerta",p:9,t:"Hielo",est:["Miedo",25]},{nombre:"Ráfaga",p:9,t:"Viento",est:["Ralentizado",30]}],mat:[["copo_eterno","Copo que no se derrite","gema"],["jiron_ventisca","Jirón de ventisca","seda"],["aliento_frio","Aliento frío","pocion"]]},
 oso_hielo:{altos:["vit","fue"],bajos:["vel"],ataca:"fue",base:"Cortante",debil:{Fuego:1.5,Rayo:1.5,Hielo:0},animal:1,ajuste:[.85,.85],
  habs:[{nombre:"Zarpazo de escarcha",p:16,t:"Cortante",est:["Ralentizado",30]},{nombre:"Abrazo",p:15,t:"Contundente",est:["Enredado",25]}],mat:[["piel_oso_hielo","Piel de oso de hielo","cuero"],["garra_oso","Garra de oso","colmillo"],["grasa_oso","Grasa de oso","pocion"]]},
 madre_blanca:{altos:["fue","vel","vit"],bajos:["mag"],ataca:"fue",base:"Perforante",debil:{Fuego:1.5,Hielo:0,Viento:.5},inmuneEst:["Miedo","Ralentizado"],animal:1,ajuste:[.55,.62],
  llama:{esp:"zorro_nieve",n:2,umbral:.5,txt:"aúlla. No es una amenaza: es una llamada. ¡Dos zorros de nieve acuden a cuidarla!"},
  habs:[{nombre:"Dentellada blanca",p:20,t:"Perforante",est:["Sangrado",30]},{nombre:"Aullido de invierno",p:13,t:"Hielo",todos:1,est:["Debilitado",30]},{nombre:"Echarse encima",p:16,t:"Contundente",est:["Enredado",25]},{nombre:"La camada",info:1,d:"A media Vida acuden 2 zorros de nieve"}],
  mat:[["pelo_blanco","Mechón de la Madre Blanca","piel"],["colmillo_blanco","Colmillo de la Madre Blanca","colmillo"],["leche_escarcha","Escarcha tibia","pocion"]]}});
Object.assign(GRUPO,{liebre_cornuda:[2,3],zorro_nieve:[1,2],espectro_ventisca:[2,3],oso_hielo:[1,1],madre_blanca:[1,1]});
Object.assign(TAM,{liebre_cornuda:1.9,zorro_nieve:2.6,espectro_ventisca:3,oso_hielo:4,madre_blanca:4.8});

// ---------- objetos ----------
Object.assign(PROP,{cepo_hierro:pngProp("cepo_hierro",PROP.cajas),huellas_reno:pngProp("huellas_reno",PROP.roca),arbol_marcado:pngProp("arbol_marcado",PROP.arbol_muerto),guante_hielo:pngProp("guante_hielo",PROP.monolito),trineo_roto:pngProp("trineo_roto",PROP.carro),cuna_hielo:pngProp("cuna_hielo",PROP.cajas),pared_garras:pngProp("pared_garras",PROP.lapida),reno_nieve:pngProp("reno_nieve",PROP.espantapajaros||PROP.monolito),agujero_pesca:pngProp("agujero_pesca",PROP.roca),puerta_hielo:pngProp("puerta_hielo",PROP.monolito)});

// ---------- la aldea ----------
MAPAS.al_plaza=(()=>{const m=mapaVacio(40,30,"nieve");m.nombre="Albanieve";m.zona="al_plaza";m.como="pueblo";m.fondo="faldas";
 salpica(m,"hielo",451,.015);
 rect(m,"tierra",2,12,38,2);rect(m,"tierra",3,23,35,1);rect(m,"tierra",12,14,1,9);rect(m,"tierra",27,14,1,9);rect(m,"tierra",6,21,1,2);rect(m,"tierra",32,20,1,3);rect(m,"tierra",19,10,1,2);rect(m,"tierra",19,24,2,6);
 rect(m,"hierba_seca",17,16,6,5);rect(m,"hielo",24,25,10,3);
 for(const[x,y,t]of[[2,4,"paja"],[9,4,"paja"],[25,4,"paja"],[32,4,"paja"]])edificio(m,null,x,y,5,4,{techo:t,pared:"madera",puerta:2});
 edificio(m,"al_sala",15,9,9,5,{techo:"paja",pared:"madera",letrero:"cama",puerta:4,chimenea:7},"Sala Común");
 edificio(m,"al_herreria",3,10,6,4,{techo:"paja",pared:"madera",letrero:"yunque",puerta:2,chimenea:4},"Forja Pielgruesa");
 edificio(m,"al_templo",30,10,6,4,{techo:"gris",pared:"piedra",letrero:"sol",puerta:3},"Templo de Aurel");
 edificio(m,"al_gremio",2,20,7,4,{techo:"paja",pared:"madera",letrero:"espada",puerta:4},"Casa del Gremio");
 edificio(m,"al_tienda",30,19,6,4,{techo:"paja",pared:"madera",letrero:"saco",puerta:2},"Pieles Joren");
 obj(m,"sauce",19,18,{solido:[[19,18],[20,18]],texto:"El Sauce Escarchado. Lleva hielo todo el año y no pierde ni una hoja. Cuando sopla el viento, tintinea como una mesa llena de vasos."});
 obj(m,"cartel",22,14,{texto:"Normas de Albanieve. Una: ninguna puerta se cierra. Dos: quien llega, come. No hay tres."});
 pon(m,"farol",[[14,11],[24,11],[13,22],[26,22],[21,25]]);pon(m,"lena",[[10,9],[14,8]],()=>({texto:"Leña para todos. Alguien se lleva cada noche un poco más de la cuenta. Deja a cambio pan negro."}));pon(m,"barril",[[24,8],[37,18]]);obj(m,"yunque",10,11);pon(m,"cajas",[[37,16]]);obj(m,"carro",8,25);pon(m,"banco",[[15,19],[24,19]]);obj(m,"pozo",10,16);
 for(const[x,y]of[[2,15],[36,14],[5,27],[14,27],[36,26],[7,16]])obj(m,"pino",x,y);
 obj(m,"cartel",22,27,{texto:"Sur: Valle de las Trampas. Pise solo donde haya pisado alguien. Que ande todavía."});obj(m,"cartel",37,11,{texto:"Este: Bosque Escarchado. Si ve humo, no diga nada delante de los cazadores."});
 cerco(m,(x,y,i)=>i%3?["pino",{}]:["roca_grande",{}],[[39,12],[39,13],[19,29],[20,29]]);
 m.salidas.push(salida(39,12,1,2,"escarcha_1",[1,15],"der"),salida(19,29,2,1,"trampas_1",[19,1],"abajo"));
 m.npcs.push({id:"lua",x:28,y:25,dir:"abajo"},{id:"bersi",x:23,y:20,dir:"abajo"},{id:"uzka",x:17,y:21,dir:"abajo"},{id:"silan",x:13,y:17,dir:"der"});
 m.inicio=[19,20];return m})();

// ---------- interiores ----------
const dentro=UTIL_MAPA.dentro("al_plaza");
dentro("al_gremio","gremio","Casa del Gremio","madera","madera",[["mostrador",1,3,{w:4}],["libreria",9,1,{texto:"Mapas del valle, uno por estación. En el de este invierno hay una zona sin dibujar. Eirlys no deja nunca nada sin dibujar."}],["tablon_int",6,1,{texto:"Tablón de misiones"}],["mesa",8,5,{texto:"Una carta a medio escribir: «Querido Arne: aquí todo bien. Bersi ya te gasta el abrigo. ¿Allí comes?». Arriba pone «carta 24». Lúa pasa a recogerlas cada mes para llevarlas al otro lado del lago."}],["armero",10,7],["cajas",0,6],["ventana_int",3,1],["alfombra",5,5,{w:2,h:3}]],[{id:"eirlys",x:2,y:2,dir:"abajo"},{id:"sigrid",x:9,y:4,dir:"izq"}]);
dentro("al_sala","posada","Sala Común","madera","madera",[["mostrador",1,3,{w:3}],["chimenea",4,1],["cama",8,3],["cama",10,3],["telar",6,2,{texto:"El tapiz del pueblo. Están todas las familias, con sus perros y todo. En medio hay un hueco. Los hilos de alrededor están muy gastados, de tocarlos."}],["alfombra",5,5,{w:2,h:3}],["mesa",2,6],["taburete",1,7],["taburete",4,7],["caldero",0,2]],[{id:"yrsa",x:2,y:2,dir:"abajo"}]);
dentro("al_herreria","herreria","Forja Pielgruesa","piedra_int","piedra",[["forja",8,2],["yunque",7,5],["armero",1,2],["barril",0,6],["telar",3,6,{texto:"Un bastidor de costura al lado del yunque. Hay un abrigo pequeñísimo, de niño. No hay ningún niño de esa talla en el pueblo."}],["barril",11,7],["estante",4,1]],[{id:"grom",x:6,y:5,dir:"der"}]);
dentro("al_templo","templo","Templo de Aurel","piedra_int","piedra",[["altar",5,2],["banco_igl",2,5],["banco_igl",8,5],["banco_igl",2,6],["banco_igl",8,6],["mesa_alquimia",9,3],["estante",1,1,{texto:"Un frasco con arena del sur. En la etiqueta pone: «Para cuando esto se ponga demasiado blanco»."}],["alfombra",6,3,{w:1,h:5}]],[{id:"nieves",x:6,y:3,dir:"abajo"}]);
dentro("al_tienda","almacen","Pieles Joren","madera","madera",[["mostrador",4,3,{w:4}],["estante",0,1],["estante",9,1],["maniqui",10,3],["cajas",1,6,{texto:"Un baúl de viaje, hecho y rehecho. Encima hay polvo de nueve primaveras."}],["telar",9,5],["sacos",10,7]],[{id:"joren",x:5,y:2,dir:"abajo"}]);

const borde=(x,y,i)=>i%4?["pino",{}]:["roca_grande",{}],bordeR=(x,y,i)=>i%4?["roca",{}]:["roca_grande",{}];
const ovalo=(m,cx,cy,rx,ry,k,solo)=>{for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const g=Math.atan2(y-cy,x-cx);if(((x-cx)/rx)**2+((y-cy)/ry)**2+Math.sin(g*3+cx)*.1<1&&(!solo||solo.includes(m.suelo[y][x])))m.suelo[y][x]=k}};
// ---------- Valle de las Trampas (niveles 1-4) ----------
{const m=campo("trampas_1","Valle de las Trampas · El Hierro Escondido","trampas","llanos_1","faldas","nieve");
 salpica(m,"hielo",453,.015);rect(m,"tierra",19,0,2,30);ovalo(m,31,20,3.8,2.6,"hielo");
 m.inicio=[19,1];montana(m,{base:"nieve",capas:[{o:[[20,15,60,60]],alto:0},{o:[[0,0,7,4.5],[40,0,7,4.5],[0,30,6,4],[40,30,5,3.5],[4,10,4,2.4]],alto:84}],escaleras:[{x:2,y:11,w:3,h:3,dir:"ne"}]});
 obj(m,"cepo_hierro",9,12,fijo(9,12));pon(m,"pino",[[6,5],[12,8],[30,6],[34,12],[7,20],[14,24],[26,26],[35,26],[25,10],[4,15]]);pon(m,"roca",[[15,5],[24,16],[10,26],[32,15]]);pon(m,"arbusto",[[13,14],[24,5],[29,10],[8,24],[15,19],[25,22]]);obj(m,"tienda_campana",33,8);
 cerco(m,borde,[[19,0],[20,0],[19,29],[20,29]]);
 obj(m,"cartel",22,2,{texto:"Norte: Albanieve. Sur: más valle. «Cuidado con los cepos.» Alguien ha tachado «cuidado con» y ha escrito «basta de»."});
 m.salidas.push(salida(19,0,2,1,"al_plaza",[19,28],"arriba"),salida(19,29,2,1,"trampas_2",[19,1],"abajo"));
 m.spawns=[{especie:"liebre_cornuda",area:[3,3,17,13],n:2},{especie:"liebre_cornuda",area:[22,12,37,27],n:2},{especie:"rata",area:[3,16,17,27],n:3},{especie:"lobo",area:[22,3,37,27],n:2,noche:1}];m.inicio=[19,1]}
{const m=campo("trampas_2","Valle de las Trampas · El Paso de los Renos","trampas","llanos_2","faldas","nieve");
 salpica(m,"hielo",455,.015);rect(m,"tierra",19,0,2,16);rect(m,"tierra",19,14,21,2);ovalo(m,8.5,18.5,4.4,3,"hielo");
 m.inicio=[19,1];montana(m,{base:"nieve",capas:[{o:[[20,15,60,60]],alto:0},{o:[[0,0,8,4.5],[30,2,5,3],[40,30,6,4],[0,30,6,3.5],[40,0,4,3]],alto:84}],escaleras:[{x:28,y:4,w:3,h:3,dir:"no"}]});
 obj(m,"huellas_reno",12,9,fijo(12,9));obj(m,"cepo_hierro",27,20,{...fijo(27,20),texto:"Un cepo saltado. Dentro solo hay nieve. Alguien lo ha hecho saltar con un palo, y se ha llevado el palo de recuerdo."});pon(m,"pino",[[6,6],[15,20],[26,6],[33,9],[8,25],[24,24],[35,22],[30,27],[14,4]]);pon(m,"roca",[[23,9],[10,24],[32,18],[36,5],[16,12]]);pon(m,"arbusto",[[29,11],[22,19],[12,26],[34,26],[8,10]]);
 cerco(m,borde,[[19,0],[20,0],[39,14],[39,15]]);
 obj(m,"cartel",22,2,{texto:"Norte: Albanieve. Este: Lago Helado. Por aquí pasaban los renos. Pasaban tantos que el cartel era más alto."});
 m.salidas.push(salida(19,0,2,1,"trampas_1",[19,28],"arriba"),salida(39,14,1,2,"lago_1",[1,15],"der"));
 m.spawns=[{especie:"liebre_cornuda",area:[3,3,17,14],n:2},{especie:"lobo",area:[22,17,37,27],n:2},{especie:"zorro_nieve",area:[3,16,17,27],n:1},{especie:"lobo",area:[22,3,37,12],n:2}];m.inicio=[19,1]}

// ---------- Bosque Escarchado (niveles 4-9) ----------
const pinar=(m,l)=>pon(m,"pino",l);
{const m=campo("escarcha_1","Bosque Escarchado · El Humo","escarcha","bosque_1","bosque","nieve");
 salpica(m,"hielo",457,.015);rect(m,"tierra",0,14,40,2);
 m.inicio=[1,15];montana(m,{base:"nieve",capas:[{o:[[20,15,60,60]],alto:0},{o:[[20,0,6,3],[0,0,4,3],[40,0,4,3],[0,30,6,3.5],[40,30,4,3],[21,30,4.5,3]],alto:84}],escaleras:[{x:19,y:2,w:2,h:3,dir:"n"}]});
 obj(m,"fogata",28,6,{});pinar(m,[[5,4],[9,8],[14,3],[17,9],[22,5],[34,4],[36,10],[25,11],[4,19],[8,24],[13,20],[17,26],[23,19],[27,24],[32,20],[36,26],[11,11],[31,12]]);pon(m,"roca",[[12,17],[20,22],[33,17],[7,12]]);pon(m,"arbusto",[[10,5],[19,18],[29,27],[24,8],[15,23],[35,21]]);pon(m,"tronco_caido",[[21,10]]);
 cerco(m,borde,[[0,14],[0,15],[39,14],[39,15]]);
 obj(m,"cartel",3,16,{texto:"Oeste: Albanieve. Este: más bosque. El tintineo es el hielo. Los pasos son otra cosa."});
 m.salidas.push(salida(0,14,1,2,"al_plaza",[38,12],"izq"),salida(39,14,1,2,"escarcha_2",[1,15],"der"));
 m.spawns=[{especie:"zorro_nieve",area:[2,17,18,27],n:2},{especie:"zorro_nieve",area:[20,2,37,12],n:1},{especie:"lobo",area:[2,2,17,12],n:3},{especie:"zorro_nieve",area:[21,17,37,27],n:1},{especie:"huargo",area:[21,17,37,27],n:1,noche:1}];m.inicio=[1,15]}
{const m=campo("escarcha_2","Bosque Escarchado · Los Lazos Azules","escarcha","bosque_2","bosque","nieve");
 salpica(m,"hielo",459,.015);rect(m,"tierra",0,14,21,2);rect(m,"tierra",19,14,2,16);ovalo(m,30,7.6,5,3,"hielo");
 m.inicio=[1,15];montana(m,{base:"nieve",capas:[{o:[[20,15,60,60]],alto:0},{o:[[0,0,5,3.5],[18,0,5,2.6],[31,0,6,3.5],[40,30,6,4],[0,30,6,4]],alto:84}],escaleras:[{x:29,y:2,w:2,h:3,dir:"n"}]});
 obj(m,"arbol_marcado",31,19,fijo(31,19));pinar(m,[[5,5],[11,3],[15,9],[22,3],[24,12],[36,4],[7,20],[12,25],[15,19],[25,18],[28,25],[35,16],[36,24],[23,26],[4,10]]);pon(m,"roca",[[9,8],[25,22],[33,13],[5,26]]);pon(m,"arbusto",[[8,12],[13,21],[28,13],[33,27],[17,5]]);pon(m,"tronco_caido",[[17,11],[10,18]]);
 cerco(m,borde,[[0,14],[0,15],[19,29],[20,29]]);
 obj(m,"cartel",22,27,{texto:"Oeste: Albanieve. Sur: Lago Helado. Alguien ha atado una cinta azul al poste. Parece un adorno. No parece solo un adorno."});
 m.salidas.push(salida(0,14,1,2,"escarcha_1",[38,15],"izq"),salida(19,29,2,1,"lago_1",[19,1],"abajo"));
 m.spawns=[{especie:"zorro_nieve",area:[2,17,17,27],n:2},{especie:"lobo",area:[22,17,37,27],n:2},{especie:"osobuho",area:[22,2,37,12],n:1},{especie:"zorro_nieve",area:[2,2,17,12],n:2}];m.inicio=[1,15]}

// ---------- Lago Helado (niveles 8-13): se llega por el valle o por el bosque ----------
{const m=campo("lago_1","Lago Helado · Donde Canta el Hielo","lago","ribera_1","ribera","nieve");
 salpica(m,"hielo",461,.05,"nieve");ovalo(m,20.5,21.6,15.5,5.6,"hielo");ovalo(m,17.5,21,2.4,1.7,"agua");rect(m,"tierra",0,14,40,2);rect(m,"tierra",19,0,2,15);
 m.inicio=[1,15];montana(m,{base:"nieve",capas:[{o:[[20,15,60,60]],alto:0},{o:[[8,1,5,3],[40,0,6,3.5],[0,30,5,3.5],[40,30,6,3.5],[27,0,4,2.5]],alto:84}],escaleras:[{x:7,y:3,w:2,h:3,dir:"n"}]});
 obj(m,"guante_hielo",24,23,fijo(24,23));pon(m,"agujero_pesca",[[9,20],[31,19],[12,24]]);pon(m,"pino",[[5,5],[12,9],[27,4],[34,8],[3,20],[37,24]]);pon(m,"roca",[[8,11],[24,10],[32,12]]);pon(m,"roca_grande",[[15,5],[36,4]]);obj(m,"tienda_campana",29,10);
 cerco(m,bordeR,[[0,14],[0,15],[39,14],[39,15],[19,0],[20,0]]);
 obj(m,"cartel",22,12,{texto:"Oeste: valle. Norte: bosque. Este: el lago grande. «El hielo aguanta.» Firmado: Lúa. Ha repasado la firma muchas veces."});
 m.salidas.push(salida(0,14,1,2,"trampas_2",[38,15],"izq"),salida(19,0,2,1,"escarcha_2",[19,28],"arriba"),salida(39,14,1,2,"lago_2",[1,15],"der"));
 m.spawns=[{especie:"zorro_nieve",area:[3,2,17,12],n:2},{especie:"espectro_ventisca",area:[22,17,35,26],n:2},{especie:"huargo",area:[23,2,37,8],n:1},{especie:"espectro_ventisca",area:[3,17,37,27],n:3,noche:1}];m.inicio=[1,15]}
{const m=campo("lago_2","Lago Helado · La Orilla de Enfrente","lago","ribera_2","ribera","hielo");
 rect(m,"nieve",0,13,40,4);rect(m,"nieve",17,0,6,14);salpica(m,"nieve",463,.05,"hielo");rect(m,"tierra",0,14,21,2);rect(m,"tierra",18,0,4,16);ovalo(m,8,5.5,3,2.2,"agua");ovalo(m,30.5,21.5,3.6,2.3,"agua");
 m.inicio=[1,15];montana(m,{base:"nieve",capas:[{o:[[20,15,60,60]],alto:0},{o:[[0,0,4,3.5],[40,0,7,4],[29,1,5,3],[0,30,6,4],[40,30,4.5,3.5]],alto:84}],escaleras:[{x:27,y:3,w:3,h:3,dir:"no"}]});
 obj(m,"trineo_roto",12,22,{solido:[[12,22],[13,22]]});pon(m,"roca",[[5,11],[25,18],[34,11],[8,25]]);pon(m,"roca_grande",[[14,4],[35,17],[26,5]]);pon(m,"pino",[[24,12],[31,13]]);pon(m,"antorcha",[[17,2],[22,2]]);
 cerco(m,bordeR,[[0,14],[0,15],[18,0],[19,0],[20,0],[21,0]]);
 obj(m,"cartel",23,16,{texto:"Oeste: Albanieve, por el lago. Norte: Galerías de Hielo. Aquí alguien ha dejado comida. No es para usted. Es para ella."});
 m.salidas.push(salida(0,14,1,2,"lago_1",[38,15],"izq"),salida(18,0,4,1,"galerias_1",[20,28],"arriba"));
 m.spawns=[{especie:"espectro_ventisca",area:[3,17,17,27],n:3},{especie:"huargo",area:[24,15,37,19],n:1},{especie:"espectro_ventisca",area:[24,2,37,12],n:2},{especie:"oso_hielo",area:[20,20,27,27],n:1}];m.inicio=[1,15]}

// ---------- Galerías de Hielo (niveles 14-20) ----------
{const m=campo("galerias_1","Galerías de Hielo · Los que Llamaron","galerias","mina_1","mina","pared_piedra");
 rect(m,"hielo",18,20,4,10);rect(m,"hielo",5,11,30,10);rect(m,"nieve",9,13,22,6);rect(m,"hielo",6,4,9,8);rect(m,"hielo",25,4,9,8);rect(m,"hielo",18,0,4,12);rect(m,"agua",13,15,4,2);
 obj(m,"cuna_hielo",29,6,fijo(29,6));pon(m,"antorcha",[[17,22],[22,22],[17,2],[22,2]]);pon(m,"lapida",[[8,6],[12,6]],(x,y)=>({...fijo(x,y),texto:"Dos montones de piedras, muy juntos. No los hizo una persona: las piedras tienen marcas de dientes. Están puestas con cuidado."}));pon(m,"roca",[[7,17],[32,14],[24,19]]);obj(m,"cofre",33,9);
 m.salidas.push(salida(18,29,4,1,"lago_2",[20,1],"abajo"),salida(18,0,4,1,"galerias_2",[20,28],"arriba"));
 m.spawns=[{especie:"oso_hielo",area:[6,12,13,19],n:1},{especie:"espectro_ventisca",area:[22,13,33,19],n:3},{especie:"espectro_ventisca",area:[7,7,14,10],n:2},{especie:"huargo",area:[18,4,21,10],n:1}];m.inicio=[20,28]}
{const m=campo("galerias_2","Galerías de Hielo · La Camada","galerias","mina_2","mina","pared_piedra");
 rect(m,"hielo",18,20,4,10);rect(m,"nieve",8,3,24,18);rect(m,"hielo",10,5,5,5);rect(m,"hielo",26,13,5,5);
 obj(m,"pared_garras",25,5,fijo(25,5));pon(m,"antorcha",[[17,22],[22,22]]);pon(m,"heno",[[15,5]],(x,y)=>({...fijo(x,y),texto:"Un nido de pelo blanco y agujas de pino. Caben cuatro cachorros. No hay ninguno. Hay un calcetín de lana, muy viejo, de bebé."}));pon(m,"roca",[[12,17],[28,8],[30,17]]);
 m.salidas.push(salida(18,29,4,1,"galerias_1",[20,1],"abajo"));
 m.spawns=[{especie:"oso_hielo",area:[9,11,15,18],n:1},{especie:"zorro_nieve",area:[24,10,30,19],n:2},{especie:"madre_blanca",area:[20,6,20,6],n:1,jefe:1}];m.inicio=[20,28]}

// ---------- lo que se puede leer o recoger ----------
leer("trampas_1",{tienda_campana:"La tienda de un trampero. Hay un catre, una lámpara y una lista: «Botas. Mapa. Billete de barco». Todo está sin tachar."});leer("lago_1",{tienda_campana:"La tienda de Lúa. Hay dos sacos de dormir. Uno lleva dos inviernos sin deshacer."});
pescar(["lago_1"],"agujero_pesca","Un agujero en el hielo. Abajo, algo pasa y mira.");
picar(["trampas_2","escarcha_2","lago_1","lago_2","galerias_1"]);
for(const id of["trampas_1","escarcha_1"])MAPAS[id].objs.filter(o=>o.tipo==="arbusto").forEach((o,i)=>{o.usar=i%5<3?"rec_ruda":"rec_moras";o.texto=i%5<3?"Ruda silvestre bajo la nieve. Sigue verde por pura cabezonería.":"Moras heladas. Suenan al caer en la bolsa."});
}
