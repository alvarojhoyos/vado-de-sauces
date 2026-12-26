// Criaturas y mapas de Mesa Quebrada. PROPUESTO. Los mapas se pueden cambiar con el Editor de mapas (mismos ids).
// Dibujos que faltan: cada especie nueva usa mientras tanto el de otra («como»); al llegar sus PNG (arte/monstruos/<id>_…) se usan solos.
{const{cerco,salida,salpica,pngProp,pon,fijo,campo,leer,picar}=UTIL_MAPA;
// ---------- criaturas ----------
Object.assign(ESPECIES,{
 escarabajo_cuerno:{nombre:"Escarabajo de cuerno",nivel:3,rango:"normal",vista:2,como:"cangrejo"},
 salteador:{nombre:"Salteador de dunas",nivel:7,rango:"normal",vista:4,como:"contrabandista"},
 farolero:{nombre:"Farolero de la arena",nivel:11,rango:"esbirro",vista:3,como:"catorce"},
 momia:{nombre:"Momia de caravanero",nivel:14,rango:"elite",vista:2,lenta:1,como:"ahogado"},
 guia_enterrado:{nombre:"El Guía Enterrado",nivel:20,rango:"jefe",vista:0,jefe:1,como:"gnoll"}});
Object.assign(FICHA,{
 escarabajo_cuerno:{altos:["dff","fue"],bajos:["mag","vel"],ataca:"fue",base:"Perforante",debil:{Contundente:1.5,Hielo:1.5,Cortante:.5,Fuego:.5},animal:1,
  habs:[{nombre:"Cornada",p:13,t:"Perforante"},{nombre:"Volcar",p:10,t:"Contundente",est:["Aturdido",15]}],mat:[["cuerno_escarabajo","Cuerno de escarabajo","colmillo"],["elitro","Élitro brillante","cuero"],["bola_escarabajo","Bola de escarabajo","harapo"]]},
 salteador:{altos:["des","fue"],ataca:"des",base:"Cortante",debil:{},humano:1,ajuste:[.95,.9],
  habs:[{nombre:"Tajo a caballo",p:14,t:"Cortante",est:["Sangrado",20]},{nombre:"Lazo",p:8,t:"Contundente",est:["Enredado",40]}],mat:[["panuelo_salteador","Pañuelo de salteador","harapo"],["espuela_dunas","Espuela de las dunas","amuleto"],["filo_herrumbre","Filo con marca Herrumbre","maza"]]},
 farolero:{altos:["vol","vel"],bajos:["fue"],ataca:"mag",base:"Fuego",debil:{Luz:1.5,Agua:1.5,Necrótico:0,Fuego:.5},inmuneEst:["Veneno","Sangrado"],
  habs:[{nombre:"Farol a los ojos",p:9,t:"Luz",est:["Ceguera",30]},{nombre:"«Por aquí»",est:["Confusión",30]}],mat:[["mecha_eterna","Mecha que no se gasta","harapo"],["cristal_farol","Cristal de farol","gema"],["ceniza_tibia","Ceniza tibia","pocion"]]},
 momia:{altos:["vit","fue"],bajos:["vel","int"],ataca:"fue",base:"Contundente",debil:{Fuego:1.5,Luz:1.5,Necrótico:0,Veneno:0,Perforante:.5},inmuneEst:["Veneno","Sangrado","Miedo"],ajuste:[.85,.9],
  habs:[{nombre:"Abrazo de vendas",p:16,t:"Contundente",est:["Ralentizado",35]},{nombre:"Polvo antiguo",p:12,t:"Necrótico",est:["Debilitado",20]}],mat:[["venda_antigua","Venda antigua","seda"],["brujula_rota","Brújula rota","amuleto"],["sello_caravana","Sello de caravana","gema"]]},
 guia_enterrado:{altos:["vol","vit","fue"],bajos:["vel"],ataca:"fue",base:"Contundente",debil:{Fuego:1.5,Luz:1.5,Necrótico:0,Veneno:0,Perforante:.5},inmuneEst:["Veneno","Miedo","Sangrado"],ajuste:[.5,.55],
  llama:{esp:"farolero",n:3,umbral:.5,txt:"levanta el bastón: ¡tres faroles se encienden en la oscuridad!"},
  habs:[{nombre:"Bastón de guía",p:20,t:"Contundente",est:["Aturdido",20]},{nombre:"Tormenta de arena",p:15,t:"Viento",est:["Ceguera",35]},{nombre:"«Nadie se pierde»",est:["Ralentizado",60]},{nombre:"La fila",info:1,d:"A media Vida llama a 3 faroleros"}],
  mat:[["baston_guia","Contera del bastón del Guía","colmillo"],["mapa_piel","Mapa en piel","cuero"],["promesa_guia","Promesa del Guía","gema"]]}});
Object.assign(GRUPO,{escarabajo_cuerno:[1,2],salteador:[1,2],farolero:[2,3],momia:[1,1],guia_enterrado:[1,1]});
Object.assign(TAM,{escarabajo_cuerno:2.4,salteador:3.2,farolero:3,momia:3.2,guia_enterrado:4.5});

// ---------- objetos ----------
Object.assign(PROP,{puente_cortado:pngProp("puente_cortado",PROP.tronco_caido),ruta_pintada:pngProp("ruta_pintada",PROP.lapida),poste_ruta:pngProp("poste_ruta",PROP.cartel),saca_cartas:pngProp("saca_cartas",PROP.sacos),carreta_rota:pngProp("carreta_rota",PROP.carro),campana_canon:pngProp("campana_canon",PROP.monolito),mesa_puesta:pngProp("mesa_puesta",PROP.mesa),estatua_guia:pngProp("estatua_guia",PROP.monolito)});

// ---------- la aldea: dos paredes, un fondo y dos puentes ----------
const pared=(m,x,y,w,h)=>rect(m,"pared_piedra",x,y,w,h);
MAPAS.mq_plaza=(()=>{const m=mapaVacio(40,30,"arena");m.nombre="Mesa Quebrada";m.zona="mq_plaza";m.como="pueblo";m.fondo="faldas";
 salpica(m,"grava",411,.05);rect(m,"tierra",15,0,10,30);pared(m,13,0,2,30);pared(m,25,0,2,30);
 rect(m,"pasto",16,11,6,8);rect(m,"flores",16,18,6,1);rect(m,"agua",22,0,2,30);
 for(const y of[9,22])rect(m,"puente",13,y,14,2); // los puentes
 rect(m,"adoquin",1,9,12,2);rect(m,"adoquin",27,9,13,2);rect(m,"adoquin",1,22,12,2);rect(m,"adoquin",27,22,11,2);rect(m,"adoquin",11,9,1,15);rect(m,"adoquin",27,9,1,15);rect(m,"adoquin",3,16,9,1);rect(m,"adoquin",27,16,9,1);rect(m,"adoquin",7,23,1,6);rect(m,"adoquin",2,28,11,1);
 edificio(m,"mq_gremio",3,8,7,5,{techo:"rojo",pared:"piedra",letrero:"espada",puerta:3},"Casa del Gremio");
 edificio(m,"mq_herreria",3,15,5,4,{techo:"rojo",pared:"piedra",letrero:"yunque",puerta:2,chimenea:3},"Forja Herrumbre");
 edificio(m,"mq_posada",2,21,7,4,{techo:"paja",pared:"piedra",letrero:"cama",puerta:4,chimenea:5},"El Plato de Más");
 edificio(m,"mq_templo",30,8,6,6,{techo:"gris",pared:"piedra",letrero:"sol",puerta:3,campana:1},"Templo de Aurel");
 edificio(m,"mq_tienda",30,15,6,4,{techo:"paja",pared:"yeso",letrero:"saco",puerta:2},"Dátil y Asociados");
 for(const[x,y,t]of[[2,27,"paja"],[8,27,"rojo"],[28,21,"paja"],[34,21,"rojo"]])edificio(m,null,x,y,5,4,{techo:t,pared:"yeso",puerta:2});
 obj(m,"sauce",18,16,{solido:[[18,16],[19,16]],texto:"El Sauce de la Sombra. Crece recto y altísimo buscando una hora de sol al día. En la corteza hay marcas de altura: gente midiéndose antes de irse."});
 obj(m,"campana_canon",16,8,{...fijo(16,8),texto:"La campana del barranco. Se toca una vez y el cañón la repite siete. Si alguna vez la repite ocho, es que contesta alguien."});
 pon(m,"poste_ruta",[[20,20]],(x,y)=>({...fijo(x,y),texto:"Un poste con flechas a treinta y dos sitios. La más gastada dice «Casa» y apunta hacia abajo."}));
 obj(m,"mesa_puesta",16,20,{solido:[[16,20],[17,20]],texto:"Una mesa al pie del sauce con un plato de más. La sopa está caliente. Alguien la cambia cada noche."});
 pon(m,"farol",[[12,8],[28,8],[12,21],[28,24],[17,12],[21,25]]);pon(m,"cajas",[[10,14],[37,15],[36,24]]);pon(m,"barril",[[1,15],[29,14]]);obj(m,"yunque",9,15);obj(m,"carro",32,25);pon(m,"sacos",[[37,16]]);obj(m,"pozo",15,14);obj(m,"puesto_mercado",35,27);pon(m,"heno",[[30,27]]);pon(m,"roca",[[1,12],[38,13],[24,4],[15,27]]);
 obj(m,"cartel",20,3,{texto:"Norte: Barranco de la Sombra. El eco no es de fiar: a veces opina."});obj(m,"cartel",37,8,{texto:"Este: Camino de las Caravanas. Avise a Leonor antes de salir. Y al volver, por lo que más quiera, avise también."});
 cerco(m,(x,y,i)=>x>12&&x<27?["roca",{}]:i%4?["roca",{}]:["roca_grande",{}],[...Array.from({length:7},(_,i)=>[15+i,0]),[39,9],[39,10],[22,0],[23,0],[22,29],[23,29],[13,0],[14,0],[25,0],[26,0]]);
 m.salidas.push(salida(15,0,7,1,"barranco_1",[19,28],"arriba"),salida(39,9,1,2,"caravanas_1",[1,15],"der"));for(const s of m.salidas)delete s.parte;
 m.npcs.push({id:"yago",x:16,y:25,dir:"abajo"},{id:"zarina",x:20,y:13,dir:"abajo"},{id:"lucio",x:11,y:18,dir:"izq"},{id:"neva",x:17,y:18,dir:"abajo"});
 m.inicio=[19,18];return m})();

// ---------- interiores ----------
const dentro=UTIL_MAPA.dentro("mq_plaza");
dentro("mq_gremio","gremio","Casa del Gremio","piedra_int","piedra",[["mostrador",1,3,{w:4}],["libreria",9,1,{texto:"El libro de rutas: cuarenta años de salidas y llegadas. Entre dos páginas asoma un borde rasgado."}],["tablon_int",6,1,{texto:"Tablón de misiones"}],["mesa",8,5],["armero",10,7],["cajas",0,6],["ventana_int",3,1],["alfombra",5,5,{w:2,h:3}]],[{id:"leonor",x:2,y:2,dir:"abajo"},{id:"kaldrax",x:9,y:4,dir:"izq"}]);
dentro("mq_posada","posada","El Plato de Más","madera","piedra",[["mostrador",1,3,{w:3}],["chimenea",4,1],["cama",8,3],["cama",10,3],["estante",6,1],["alfombra",5,5,{w:2,h:3}],["mesa",2,6,{texto:"Un cubierto puesto delante de una silla vacía. La servilleta está doblada en forma de barco."}],["taburete",1,7],["taburete",4,7],["caldero",0,2]],[{id:"bruna",x:2,y:2,dir:"abajo"}]);
dentro("mq_herreria","herreria","Forja Herrumbre","piedra_int","piedra",[["forja",8,2],["yunque",7,5],["armero",1,2],["barril",0,6],["cajas",3,6],["barril",11,7],["estante",4,1,{texto:"Números escritos con tiza: 2000, 1850, 1700… El último es 340. Debajo pone «Rusk»."}]],[{id:"sorak",x:6,y:5,dir:"der"}]);
dentro("mq_templo","templo","Templo de Aurel","piedra_int","piedra",[["altar",5,2],["banco_igl",2,5],["banco_igl",8,5],["banco_igl",2,6],["banco_igl",8,6],["mesa_alquimia",9,3],["estante",1,1,{texto:"La repisa de los zapatos. Uno por persona que no ha vuelto. Están limpios. Alguien los limpia."}],["alfombra",6,3,{w:1,h:5}]],[{id:"alba",x:6,y:3,dir:"abajo"}]);
dentro("mq_tienda","almacen","Dátil y Asociados","madera","yeso",[["mostrador",4,3,{w:4}],["estante",0,1],["estante",9,1],["maniqui",10,3],["cajas",1,6],["telar",9,5],["sacos",10,7]],[{id:"fausto",x:5,y:2,dir:"abajo"}]);

// ---------- Barranco de la Sombra (niveles 1-4) ----------
const borde=(x,y,i)=>i%4?["roca",{}]:["roca_grande",{}];
// Lo alto de las paredes del cañón es arena: el verde y la grava quedan solo abajo.
const cumbre=(m,ovalos)=>{for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(ovalos.some(([cx,cy,rx,ry])=>((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<1))m.suelo[y][x]="arena"};
{const m=campo("barranco_1","Barranco de la Sombra · El Fresco","barranco","llanos_1","faldas","pasto");m.risco="arena";
 salpica(m,"grava",413,.05,"pasto");rect(m,"agua",25,0,2,30);rect(m,"puente",25,14,2,2);rect(m,"tierra",19,0,2,30);rect(m,"tierra",19,14,13,2);
 cumbre(m,[[0,4,8.5,7],[1,14,5.5,8],[0,25,7.5,7],[40,3,8,7],[40,15,5.5,8],[40,27,7.5,7]]);
 m.inicio=[19,28];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[0,4,8.5,7],[1,14,5.5,8],[0,25,7.5,7],[40,3,8,7],[40,15,5.5,8],[40,27,7.5,7],[12,21.5,4.5,3]],alto:96}],escaleras:[{x:10,y:23,w:2,h:3,dir:"n"}]});
 pon(m,"arbusto",[[8,8],[12,4],[15,11],[10,14],[13,22],[28,6],[29,20],[23,26],[16,26],[11,27]]);pon(m,"roca",[[16,6],[9,16],[23,9],[28,27],[14,18]]);pon(m,"setas",[[7,12],[12,22],[32,18]]);obj(m,"puente_cortado",30,18,{solido:[[30,18],[31,18]]});pon(m,"tronco_caido",[[10,10]]);
 cerco(m,borde,[[19,29],[20,29],[19,0],[20,0],[25,0],[26,0],[25,29],[26,29],...Array.from({length:30},(_,y)=>[0,y]),...Array.from({length:30},(_,y)=>[39,y]),...[1,2,3,4,5,34,35,36,37,38].flatMap(x=>[[x,0],[x,29]])]);
 obj(m,"cartel",22,27,{texto:"Sur: Mesa Quebrada. Norte: el barranco se estrecha. Hable bajo: lo que diga volverá."});
 m.salidas.push(salida(19,29,2,1,"mq_plaza",[19,1],"abajo"),salida(19,0,2,1,"barranco_2",[19,28],"arriba"));
 m.spawns=[{especie:"rata",area:[7,8,18,16],n:3},{especie:"rata",area:[10,19,18,27],n:2},{especie:"escarabajo_cuerno",area:[10,2,18,12],n:2},{especie:"chupasangre",area:[7,8,33,27],n:2,noche:1}];m.inicio=[19,28]}
{const m=campo("barranco_2","Barranco de la Sombra · Las Paredes Pintadas","barranco","llanos_2","faldas","grava");m.risco="arena";
 salpica(m,"pasto",415,.04,"grava");rect(m,"tierra",19,14,2,16);rect(m,"tierra",19,14,21,2);
 cumbre(m,[[6,0,10,5],[20,0,9,4.4],[29,1,7,7],[40,3,5,6],[0,12,5.5,9],[1,25,8.5,9],[40,27,7.5,9]]);
 m.inicio=[19,28];montana(m,{base:"grava",capas:[{o:[[20,15,60,60]],alto:0},{o:[[6,0,10,5],[20,0,9,4.4],[29,1,7,7],[40,3,5,6],[0,12,5.5,9],[1,25,8.5,9],[40,27,7.5,9],[14,10,2.6,2.2],[29,21,5.5,3.2]],alto:96}],escaleras:[{x:28,y:23,w:2,h:3,dir:"n"}],saltos:[[24,3]]});
 obj(m,"ruta_pintada",10,6,fijo(10,6));pon(m,"arbusto",[[7,8],[17,6],[23,11],[12,16],[30,21],[24,24]]);pon(m,"roca",[[8,14],[22,6],[34,10],[28,26],[15,22]]);pon(m,"roca_grande",[[14,26],[36,12]]);pon(m,"arbol_muerto",[[29,12]],fijo);obj(m,"fogata",11,20);
 cerco(m,borde,[[19,29],[20,29],[39,14],[39,15],...Array.from({length:40},(_,x)=>[x,0]),...Array.from({length:30},(_,y)=>[0,y]),...[1,2,3,4,5,6,7,8].map(x=>[x,29]),...Array.from({length:12},(_,y)=>[39,y+18]),...[33,34,35,36,37,38].map(x=>[x,29]),[39,1],[39,2],[39,3]]);
 obj(m,"cartel",21,27,{texto:"Sur: el barranco y el pueblo. Este: Mar de Arena. Si oye pasos detrás y son iguales a los suyos, son los suyos."});
 m.salidas.push(salida(19,29,2,1,"barranco_1",[19,1],"abajo"),salida(39,14,1,2,"marena_1",[1,15],"der"));
 m.spawns=[{especie:"escarabajo_cuerno",area:[6,5,18,16],n:2},{especie:"serpiente",area:[21,17,32,27],n:2},{especie:"escarabajo_cuerno",area:[22,9,37,13],n:1},{especie:"lobo",area:[9,17,18,27],n:2,noche:1}];m.inicio=[19,28]}

// ---------- Camino de las Caravanas (niveles 4-9) ----------
{const m=campo("caravanas_1","Camino de las Caravanas · El Pozo Tercero","caravanas","faldas_1","faldas","arena");m.risco="arena";
 salpica(m,"hierba_seca",417,.02);rect(m,"tierra",0,14,40,3);rect(m,"adoquin",18,11,6,3);obj(m,"pozo",20,12);
 m.inicio=[1,15];montana(m,{base:"arena",capas:[{o:[[20,15,60,60]],alto:0},{o:[[15,3,4.5,3],[36,3,5,3.8],[9,24,5,2.8],[0,0,6,4],[40,30,7,4.5]],alto:84}],escaleras:[{x:14,y:5,w:2,h:3,dir:"n"},{x:33,y:5,w:3,h:3,dir:"no"},{x:8,y:25,w:2,h:3,dir:"n"}],saltos:[[11,3]]});
 pon(m,"poste_ruta",[[8,13],[31,13]],(x,y)=>({...fijo(x,y),texto:"Un poste de ruta. Quien pasa le deja una piedra encima. Hay un montoncito muy alto."}));pon(m,"arbol_muerto",[[5,7],[34,22],[12,23]],fijo);pon(m,"roca",[[10,8],[27,6],[36,9],[3,19],[25,25]]);pon(m,"roca_grande",[[30,3],[17,27]]);obj(m,"tienda_campana",28,21);obj(m,"fogata",30,22);obj(m,"cajas",26,20);pon(m,"barril",[[23,10]]);
 cerco(m,borde,[[0,14],[0,15],[0,16],[39,14],[39,15],[39,16]]);
 obj(m,"cartel",3,13,{texto:"Oeste: Mesa Quebrada. Este: el camino sigue. Llene el odre aquí. El siguiente pozo miente."});
 m.salidas.push(salida(0,14,1,3,"mq_plaza",[38,9],"izq"),salida(39,14,1,3,"caravanas_2",[1,15],"der"));
 m.spawns=[{especie:"serpiente",area:[2,18,16,27],n:2},{especie:"escarabajo_cuerno",area:[2,2,16,11],n:2},{especie:"salteador",area:[24,18,37,27],n:2},{especie:"buitre",area:[24,2,37,10],n:1}];m.inicio=[1,15]}
{const m=campo("caravanas_2","Camino de las Caravanas · La Bifurcación","caravanas","faldas_2","faldas","arena");m.risco="arena";
 salpica(m,"grava",419,.04);rect(m,"tierra",0,14,22,3);rect(m,"tierra",19,0,3,17);rect(m,"hierba_seca",22,15,16,1);
 m.inicio=[1,15];montana(m,{base:"arena",capas:[{o:[[20,15,60,60]],alto:0},{o:[[7,2,6,4],[7,24,5,2.6],[33,24,5,2.6],[40,0,7,4.5]],alto:84}],escaleras:[{x:5,y:5,w:3,h:3,dir:"no"},{x:9,y:25,w:2,h:3,dir:"n"},{x:32,y:25,w:3,h:3,dir:"no"}],saltos:[[3,3]]});
 obj(m,"saca_cartas",30,8,fijo(30,8));obj(m,"poste_ruta",23,13,{...fijo(23,13),texto:"Dos flechas. «Ruta larga: nueve días». «Ruta corta: seis». Alguien ha rascado la segunda con un cuchillo hasta casi borrarla."});pon(m,"arbol_muerto",[[8,3],[34,19],[28,26]],fijo);pon(m,"roca",[[4,9],[13,22],[34,9],[25,21],[15,7]]);pon(m,"roca_grande",[[33,12],[6,25]]);obj(m,"carreta_rota",10,20,{solido:[[10,20],[11,20]],texto:"Una carreta vieja, sin ruedas. Sirve de banco. En la tabla hay cientos de iniciales."});
 cerco(m,borde,[[0,14],[0,15],[0,16],[19,0],[20,0],[21,0]]);
 obj(m,"cartel",17,2,{texto:"Norte: Mar de Arena. Oeste: Mesa Quebrada. No hay más carteles a partir de aquí. No aguantan."});
 m.salidas.push(salida(0,14,1,3,"caravanas_1",[38,15],"izq"),salida(19,0,3,1,"marena_1",[20,28],"arriba"));
 m.spawns=[{especie:"salteador",area:[23,3,37,12],n:2},{especie:"salteador",area:[23,17,37,27],n:2},{especie:"buitre",area:[2,2,17,12],n:2},{especie:"serpiente",area:[2,18,18,27],n:1},{especie:"huargo",area:[2,2,37,12],n:1,noche:1}];m.inicio=[1,15]}

// ---------- Mar de Arena (niveles 8-14): se llega por el barranco o por el camino ----------
{const m=campo("marena_1","Mar de Arena · Las Dunas que Andan","marena","faldas_1","faldas","arena");m.risco="arena";
 salpica(m,"hierba_seca",421,.015);for(const[x,y,w]of[[4,6,10],[25,5,10],[6,22,9],[27,23,9]])rect(m,"tierra",x,y,w,1);
 m.inicio=[1,15];montana(m,{base:"arena",capas:[{o:[[20,15,60,60]],alto:0},{o:[[9,4,6,3],[31,5,6,3.2],[8,24,5.5,2.6],[31,24,6,2.4]],alto:56}],escaleras:[{x:9,y:6,w:2,h:3,dir:"n"},{x:30,y:7,w:3,h:3,dir:"ne"},{x:8,y:25,w:3,h:3,dir:"no"},{x:30,y:25,w:2,h:3,dir:"n"}],saltos:[[5,3],[34,3],[4,3],[33,3]],huecos:[{o:[[13,17,2,1.2]],alto:90}]});
 obj(m,"carreta_rota",29,18,{solido:[[29,18],[30,18]]});pon(m,"roca",[[9,10],[33,9],[12,18],[23,25],[36,26]]);pon(m,"roca_grande",[[5,27],[34,3]]);pon(m,"arbol_muerto",[[15,5],[7,18]],fijo);pon(m,"lapida",[[25,12]],(x,y)=>({...fijo(x,y),texto:"Un montón de piedras con un farol encima. El farol está encendido. La arena de alrededor no tiene huellas."}));
 cerco(m,borde,[[0,14],[0,15],[19,29],[20,29],[21,29],[19,0],[20,0],[21,0]]);
 m.salidas.push(salida(0,14,1,2,"barranco_2",[38,15],"izq"),salida(19,29,3,1,"caravanas_2",[20,1],"abajo"),salida(19,0,3,1,"marena_2",[20,28],"arriba"));
 m.spawns=[{especie:"buitre",area:[2,2,17,12],n:2},{especie:"gusano_sal",area:[23,3,37,14],n:1},{especie:"salteador",area:[22,17,37,27],n:2},{especie:"escarabajo_cuerno",area:[2,17,17,27],n:2},{especie:"farolero",area:[2,2,37,27],n:2,noche:1}];m.inicio=[1,15]}
{const m=campo("marena_2","Mar de Arena · La Fila de Faroles","marena","faldas_2","faldas","arena");m.risco="arena";
 rect(m,"piedra_int",18,0,4,10);salpica(m,"grava",423,.03,"arena");
 m.inicio=[20,28];montana(m,{base:"arena",capas:[{o:[[20,15,60,60]],alto:0},{o:[[6,4,6,3.4],[34,4,6,3.4],[32,24,5,2.6],[0,30,6.5,4.5]],alto:56}],escaleras:[{x:7,y:6,w:2,h:3,dir:"n"},{x:32,y:6,w:3,h:3,dir:"no"},{x:31,y:25,w:2,h:3,dir:"n"}],saltos:[[3,3],[36,3]]});
 for(let y=11;y<28;y+=4)pon(m,"farol",[[17,y],[23,y]]);pon(m,"roca",[[6,4],[33,9],[10,22],[35,24],[28,15]]);pon(m,"roca_grande",[[4,14],[36,17]]);pon(m,"lapida",[[8,11],[30,20],[12,26]],(x,y)=>({...fijo(x,y),texto:"Una piedra con una fecha de hace trescientos años y la palabra «Llegó». Mentira: aquí no se llega a ninguna parte."}));pon(m,"antorcha",[[17,2],[22,2]]);obj(m,"tienda_campana",31,11);
 cerco(m,borde,[[19,29],[20,29],[21,29],[18,0],[19,0],[20,0],[21,0]]);
 m.salidas.push(salida(19,29,3,1,"marena_1",[20,1],"abajo"),salida(18,0,4,1,"tumbas_1",[20,28],"arriba"));
 m.spawns=[{especie:"farolero",area:[24,10,37,20],n:2},{especie:"farolero",area:[2,16,15,27],n:2},{especie:"gnoll",area:[2,3,15,12],n:2},{especie:"gusano_sal",area:[24,20,37,27],n:1},{especie:"momia",area:[23,2,37,9],n:1}];m.inicio=[20,28]}

// ---------- Tumbas de la arena (niveles 14-20) ----------
{const m=campo("tumbas_1","Tumbas de la arena · La Caravana Entera","tumbas","mina_1","mina","pared_piedra");
 rect(m,"piedra_int",18,22,4,8);rect(m,"arena",6,14,28,9);rect(m,"piedra_int",6,5,9,10);rect(m,"piedra_int",25,5,9,10);rect(m,"piedra_int",18,0,4,15);rect(m,"piedra_int",14,8,12,2);
 pon(m,"antorcha",[[17,21],[22,21],[17,3],[22,3]]);for(const x of[9,14,25,30])obj(m,"carreta_rota",x,18,{solido:[[x,18],[x+1,18]],texto:"Una carreta de hace siglos, con la lona entera y los sacos llenos. Todo está ordenado para salir mañana."});
 obj(m,"mesa_puesta",28,8,{solido:[[28,8],[29,8]]});pon(m,"lapida",[[8,7],[12,7],[8,11],[12,11]],(x,y)=>({...fijo(x,y),texto:"Un nicho con nombre, oficio y ciudad de destino. Debajo, siempre lo mismo: «En camino»."}));obj(m,"cofre",32,12);pon(m,"roca",[[16,20],[33,16]]);
 m.salidas.push(salida(18,29,4,1,"marena_2",[20,1],"abajo"),salida(18,0,4,1,"tumbas_2",[20,28],"arriba"));
 m.spawns=[{especie:"momia",area:[7,6,13,13],n:1},{especie:"momia",area:[8,15,32,17],n:1},{especie:"farolero",area:[7,19,32,22],n:3},{especie:"gargola",area:[18,3,21,12],n:1}];m.inicio=[20,28]}
{const m=campo("tumbas_2","Tumbas de la arena · El Primero de la Fila","tumbas","mina_2","mina","pared_piedra");
 rect(m,"piedra_int",18,20,4,10);rect(m,"arena",8,3,24,18);rect(m,"piedra_int",18,5,4,16);for(const[x,y]of[[12,7],[27,7],[12,15],[27,15]])rect(m,"pared_piedra",x,y,1,2);
 pon(m,"antorcha",[[17,22],[22,22],[15,4],[24,4]]);pon(m,"farol",[[17,9],[22,9],[17,13],[22,13]]);obj(m,"estatua_guia",24,6,fijo(24,6));obj(m,"saca_cartas",10,18,{...fijo(10,18),texto:"Cartas sin entregar de trescientos años. Están atadas por ciudades. Las más nuevas son de este verano."});
 m.salidas.push(salida(18,29,4,1,"tumbas_1",[20,1],"abajo"));
 m.spawns=[{especie:"momia",area:[9,9,16,13],n:1},{especie:"farolero",area:[23,9,31,19],n:3},{especie:"guia_enterrado",area:[20,6,20,6],n:1,jefe:1}];m.inicio=[20,28]}

// ---------- lo que se puede leer o recoger ----------
leer("caravanas_1",{tienda_campana:"Un campamento de salteadores. Comen de pie: hay siete cucharas y ninguna silla."});leer("marena_2",{tienda_campana:"Una tienda con la entrada mirando al norte. Dentro, una nota: «He visto los faroles. Voy a preguntarles»."});
picar(["barranco_2","caravanas_2","marena_1","tumbas_1"]);
MAPAS.barranco_1.objs.filter(o=>o.tipo==="arbusto").forEach((o,i)=>{o.usar=i%5<3?"rec_ruda":"rec_moras";o.texto=i%5<3?"Ruda silvestre, contenta de estar a la sombra.":"Moras del barranco. El eco también se las come."});
}
