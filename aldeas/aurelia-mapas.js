// Criaturas y mapas del tramo del Vado a Aurelia: Camino Real, Redeluna, Lago Alto, Vega y la capital. PROPUESTO. Los mapas se pueden cambiar con el Editor de mapas (mismos ids).
// Dibujos que faltan: cada especie nueva usa mientras tanto el de otra («como»); al llegar sus PNG (arte/monstruos/<id>_…) se usan solos.
{const{cerco,arboles,salida,salpica,arboleda,pngProp,pon,fijo,campo,leer,picar,pescar}=UTIL_MAPA;
const etapa=(min,s)=>Object.assign(s,{min}); // lo que cuesta el viaje, en minutos de juego: las etapas del camino son largas
// ---------- criaturas ----------
Object.assign(ESPECIES,{
 grajo:{nombre:"Grajo ladrón",nivel:9,rango:"esbirro",vista:5,vuela:1,como:"arpia"},
 salteador_real:{nombre:"Salteador del Camino Real",nivel:11,rango:"normal",vista:4,como:"contrabandista"},
 garza:{nombre:"Garza lancera",nivel:13,rango:"normal",vista:4,como:"arpia"},
 nacar:{nombre:"Caracol de nácar",nivel:14,rango:"normal",vista:1,lenta:1,como:"cangrejo"},
 vecino_fondo:{nombre:"Vecino del fondo",nivel:16,rango:"esbirro",vista:3,lenta:1,como:"ahogado"},
 campanera:{nombre:"La Campanera",nivel:18,rango:"jefe",vista:0,jefe:1,como:"juncia"},
 mastin:{nombre:"Mastín sin dueño",nivel:15,rango:"esbirro",vista:5,como:"lobo"},
 espantajo:{nombre:"Espantajo andante",nivel:16,rango:"normal",vista:2,lenta:1,como:"espinoso"},
 desertor:{nombre:"Desertor de la Vega",nivel:18,rango:"normal",vista:4,como:"contrabandista"}});
Object.assign(FX_CRIATURA,{grajo:"com_picotazo",salteador_real:"com_corte",garza:"com_picotazo",nacar:"com_agua",vecino_fondo:"com_garras",campanera:"com_golpe",mastin:"com_mordisco_fiero",espantajo:"com_garras",desertor:"com_corte"});
Object.assign(FICHA,{
 grajo:{altos:["vel","sue"],bajos:["vit"],ataca:"des",base:"Perforante",debil:{Perforante:1.5,Rayo:1.5,Viento:.5},animal:1,
  habs:[{nombre:"Picotazo a los ojos",p:9,t:"Perforante",est:["Ceguera",30]}],mat:[["pluma_grajo","Pluma de grajo","ala"],["boton_brillante","Botón brillante","amuleto"],["pico_grajo","Pico de grajo","colmillo"]]},
 salteador_real:{altos:["des","fue"],ataca:"des",base:"Cortante",debil:{},humano:1,
  habs:[{nombre:"La bolsa",p:12,t:"Cortante"},{nombre:"O la vida",p:10,t:"Perforante",est:["Sangrado",30]}],mat:[["antifaz","Antifaz de tela","harapo"],["ganzua","Ganzúa doblada","daga"],["moneda_limada","Moneda limada","amuleto"]]},
 garza:{altos:["des","vel"],bajos:["dff"],ataca:"des",base:"Perforante",debil:{Rayo:1.5,Cortante:1.5,Agua:.5},animal:1,
  habs:[{nombre:"Lanzazo de pico",p:16,t:"Perforante",est:["Sangrado",25]},{nombre:"Paciencia",p:10,t:"Agua",est:["Ralentizado",30]}],mat:[["pluma_garza","Pluma larga de garza","ala"],["pico_lanza","Pico de garza","lanza"],["pez_entero","Pez tragado entero","carne"]]},
 nacar:{altos:["dff","dfm","vit"],bajos:["vel","des"],ataca:"mag",base:"Agua",debil:{Contundente:1.5,Hielo:1.5,Cortante:.5,Agua:0},animal:1,
  habs:[{nombre:"Brillo de nácar",p:10,t:"Luz",est:["Ceguera",30]},{nombre:"Caparazón de nácar",apoyo:1,protege:1,d:"Se mete en su concha: Protección a sí mismo"}],mat:[["nacar_vivo","Nácar vivo","gema"],["babilla","Babilla plateada","pocion"],["concha_entera","Concha entera","amuleto"]]},
 vecino_fondo:{altos:["vol","vit"],bajos:["vel"],ataca:"fue",base:"Agua",debil:{Luz:1.5,Fuego:1.5,Agua:.5,Necrótico:.5},inmuneEst:["Miedo","Sueño","Veneno"],
  habs:[{nombre:"Mano fría",p:12,t:"Agua",est:["Ralentizado",30]},{nombre:"¿Ya es de día?",est:["Confusión",35]}],mat:[["ropa_mojada","Ropa que nunca se seca","tela"],["llave_oxidada","Llave de una casa hundida","amuleto"],["vela_hundida","Vela que ardió bajo el agua","antorcha"]]},
 campanera:{altos:["vol","mag","vit"],ataca:"mag",base:"Agua",debil:{Luz:1.5,Rayo:1.5,Agua:0,Psíquico:.5},inmuneEst:["Miedo","Sueño","Veneno"],ajuste:[.55,.55],
  llama:{esp:"vecino_fondo",n:2,umbral:.5,txt:"toca a rebato: ¡dos vecinos del fondo salen de sus casas!"},
  habs:[{nombre:"Campanada",p:16,t:"Rayo",est:["Aturdido",25]},{nombre:"Subid, subid",p:18,t:"Agua"},{nombre:"El agua en la escalera",p:10,t:"Agua",est:["Ralentizado",40]},{nombre:"A rebato",info:1,d:"A media Vida llama a 2 vecinos del fondo"}],
  mat:[["badajo","Trozo de badajo","maza"],["cuerda_campana","Cuerda gastada por unas manos","harapo"],["eco_guardado","Eco guardado en una concha","gema"]]},
 mastin:{altos:["fue","vel"],ataca:"fue",base:"Perforante",debil:{Fuego:1.5},animal:1,
  habs:[{nombre:"No soltar",p:12,t:"Perforante",est:["Enredado",30]}],mat:[["collar_mastin","Collar con el nombre borrado","amuleto"],["pelo_mastin","Pelo de mastín","piel"],["colmillo_mastin","Colmillo de mastín","colmillo"]]},
 espantajo:{altos:["vit","vol"],bajos:["vel","int"],ataca:"fue",base:"Contundente",debil:{Fuego:2,Cortante:1.5,Perforante:.5,Contundente:.5},inmuneEst:["Veneno","Sangrado"],
  habs:[{nombre:"Abrazo de paja",p:12,t:"Contundente",est:["Enredado",30]},{nombre:"Cara cosida",est:["Miedo",50]}],mat:[["paja_negra","Paja negra","hierba"],["boton_ojo","Botón que fue un ojo","amuleto"],["trapo_cosido","Trapo muy cosido","harapo"]]},
 desertor:{altos:["fue","dff"],ataca:"fue",base:"Perforante",debil:{},humano:1,
  habs:[{nombre:"Lanza de reglamento",p:15,t:"Perforante"},{nombre:"Cerrar filas",apoyo:1,protege:1,d:"Levanta el escudo: Protección a sí mismo"}],mat:[["insignia_rota","Insignia arrancada","amuleto"],["lanza_partida","Asta de lanza partida","lanza"],["carta_sin_mandar","Carta sin mandar","pergamino"]]}});
Object.assign(GRUPO,{grajo:[2,3],salteador_real:[1,3],garza:[1,2],nacar:[1,2],vecino_fondo:[2,3],campanera:[1,1],mastin:[2,3],espantajo:[1,2],desertor:[1,2]});
Object.assign(TAM,{grajo:2,salteador_real:3,garza:3,nacar:2.2,vecino_fondo:3,campanera:4,mastin:2.6,espantajo:3,desertor:3});

// ---------- objetos ----------
Object.assign(PROP,{mojon:pngProp("mojon",PROP.lapida),campanario:pngProp("campanario",PROP.entrada_mina,{dy:2}),red_colgada:pngProp("red_colgada",PROP.redes),fuente:pngProp("fuente",PROP.pozo),pedestal:pngProp("pedestal",PROP.monolito),cuerda_nueva:pngProp("cuerda_nueva",PROP.barril),saca_correo:pngProp("saca_correo",PROP.sacos)});

// ---------- Camino Real (niveles 9-13): del Cañaveral del Serena a Redeluna ----------
{const m=campo("camino_1","Camino Real · Las Losas del Rey","camino","llanos_2","pueblo");
 salpica(m,"flores",501,.04);salpica(m,"hierba_seca",503,.05);
 rect(m,"adoquin",0,15,23,2);rect(m,"adoquin",21,8,2,9);rect(m,"adoquin",21,8,19,2);for(const[x,y]of[[6,15],[7,16],[14,15],[21,12],[28,9],[33,8],[34,8]])m.suelo[y][x]="tierra";
 rect(m,"trigo",4,20,11,6);rect(m,"agua",28,20,7,5);rect(m,"arena",27,25,9,1);
 m.inicio=[1,15];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[8,1,10,5.6],[34,0,8,4],[38,15,4.5,3.4],[0,30,5,4],[19,31,5,3.5],[40,30,4,3.5]],alto:96}],escaleras:[{x:8,y:5,w:3,h:3,dir:"n"},{x:31,y:3,w:2,h:3,dir:"n"},{x:35,y:17,w:2,h:3,dir:"n"}]});
 obj(m,"mojon",19,13,fijo(19,13));obj(m,"mojon",35,11,fijo(35,11));obj(m,"espantapajaros",9,22);obj(m,"carro",15,12);pon(m,"tocon",[[8,11],[25,14]]);
 pon(m,"roble",[[5,5],[12,8],[28,14],[34,15],[17,25],[25,4]],fijo);pon(m,"roca",[[9,4],[18,5],[29,5],[24,22],[36,23]]);pon(m,"arbusto",[[3,12],[14,4],[26,26],[37,13]]);pon(m,"juncos",[[27,21],[36,22]]);
 cerco(m,arboles,[[0,15],[0,16],[39,8],[39,9]]);
 obj(m,"cartel",37,6,{texto:"Este: Redeluna, media jornada. Aurelia, una entera. «El rey repara este camino.» Debajo, con carbón: «¿Cuál?»"});
 m.salidas.push(etapa(120,salida(39,8,1,2,"camino_2",[1,8],"der")));
 m.spawns=[{especie:"grajo",area:[2,17,20,27],n:2},{especie:"grajo",area:[23,2,37,6],n:1},{especie:"salteador_real",area:[24,11,37,18],n:2},{especie:"serpiente",area:[24,19,37,27],n:1},{especie:"huargo",area:[2,2,19,12],n:1,noche:1}];m.inicio=[1,15]}
{const m=campo("camino_2","Camino Real · La Venta Quemada","camino","llanos_3","pueblo");
 salpica(m,"flores",505,.03);salpica(m,"hierba_seca",507,.05);
 rect(m,"adoquin",0,8,19,2);rect(m,"adoquin",17,8,2,14);rect(m,"adoquin",17,20,23,2);for(const[x,y]of[[5,8],[11,9],[17,14],[24,21],[30,20]])m.suelo[y][x]="tierra";
 // la venta: suelo quemado, paredes caídas y el salón de baile sin techo
 rect(m,"ceniza",22,8,13,9);rect(m,"madera",25,10,7,4);pon(m,"roca_grande",[[22,8],[33,8],[22,15]],(x,y)=>({solido:[[x,y],[x+1,y]]}));pon(m,"arbol_muerto",[[34,13],[23,11]],fijo);obj(m,"mesa",26,11);obj(m,"cofre",31,11);obj(m,"chimenea",28,8,fijo(28,8));
 m.inicio=[1,8];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[8,1,10,5.6],[31,0,11,4.6],[0,17,5,4.2],[0,30,7,3.6],[20,31,6,4],[40,28,3.5,6]],alto:96}],escaleras:[{x:8,y:5,w:3,h:3,dir:"n"},{x:32,y:3,w:3,h:3,dir:"n"},{x:2,y:20,w:2,h:3,dir:"n"}]});
 obj(m,"tienda_campana",7,18);obj(m,"fogata",10,20);pon(m,"cajas",[[5,20],[12,17]]);
 pon(m,"pino",[[4,4],[12,5],[8,25],[30,26],[36,25],[36,2]],fijo);pon(m,"roca",[[14,13],[27,25],[2,17],[20,26]]);pon(m,"arbusto",[[9,13],[21,4],[29,2],[15,26],[33,24]]);
 cerco(m,arboles,[[0,8],[0,9],[39,20],[39,21]]);
 obj(m,"cartel",20,18,{texto:"VENTA DEL BAILE. Camas, establo y música los sábados. El fuego se ha comido el resto del cartel."});
 obj(m,"cartel",36,18,{texto:"Este: Redeluna. Después de la curva verá el lago. No se pare a mirarlo si va con prisa."});
 m.salidas.push(etapa(120,salida(0,8,1,2,"camino_1",[38,8],"izq")),etapa(120,salida(39,20,1,2,"rl_plaza",[1,20],"der")));
 m.spawns=[{especie:"salteador_real",area:[3,12,14,24],n:3},{especie:"salteador_real",area:[23,9,33,16],n:1},{especie:"grajo",area:[20,2,37,6],n:3},{especie:"garza",area:[24,23,37,27],n:1},{especie:"huargo",area:[2,12,37,27],n:1,noche:1}];m.inicio=[1,8]}

// ---------- Redeluna ----------
MAPAS.rl_plaza=(()=>{const m=mapaVacio(40,30);m.nombre="Redeluna";m.zona="rl_plaza";m.como="ribera_1";m.fondo="ribera";
 salpica(m,"flores",511,.04);rect(m,"arena",0,0,18,12);rect(m,"agua",0,0,16,10);rect(m,"puente",8,5,2,6);rect(m,"puente",6,4,6,2);
 rect(m,"tierra",0,20,40,2);rect(m,"tierra",22,0,2,20);rect(m,"tierra",8,11,2,9);rect(m,"tierra",24,10,9,1);rect(m,"tierra",36,18,1,2);rect(m,"tierra",22,22,2,6);rect(m,"tierra",5,27,29,1);
 rect(m,"adoquin",16,14,14,8);
 edificio(m,"rl_gremio",26,9,7,5,{techo:"azul",pared:"piedra",letrero:"espada",puerta:3,chimenea:5},"La Lonja");
 edificio(m,"rl_templo",33,17,6,6,{techo:"gris",pared:"piedra",letrero:"sol",puerta:3},"Templo de Aurel");
 edificio(m,"rl_posada",1,18,7,4,{techo:"verde",letrero:"cama",puerta:3,chimenea:5},"La Lámpara Seca");
 edificio(m,"rl_tienda",3,26,6,4,{techo:"azul",pared:"madera",letrero:"saco",puerta:2},"Cebos Nasa");
 edificio(m,"rl_herreria",12,26,5,4,{techo:"rojo",pared:"piedra",letrero:"yunque",puerta:2,chimenea:3,letreroLado:"izq"},"Anzuelería de Ginebra");
 edificio(m,null,25,26,5,4,{techo:"paja",puerta:2});edificio(m,null,32,26,5,4,{techo:"rojo",pared:"madera",puerta:2});
 alcorque(m,18,17);obj(m,"sauce",18,17,{solido:[[18,17],[19,17]],texto:"El sauce de Redeluna. Lo plantaron el primer día del pueblo nuevo, con un esqueje mojado que alguien traía en el puño."});
 pon(m,"farol",[[16,13],[29,13],[25,19],[16,22]]);obj(m,"pozo",27,17,{texto:"Un pozo, a treinta pasos de un lago. «Es que del lago no bebemos», te explican. Nadie explica más."});pon(m,"banco",[[20,19],[27,14]]);
 pon(m,"red_colgada",[[19,3],[19,7],[25,3]],()=>({texto:"Una red colgada a la luna. Los nudos son distintos cada noche: así el agua no los aprende."}));
 obj(m,"barca",4,11);obj(m,"bote",12,11);obj(m,"puesto_mercado",24,16);pon(m,"barril",[[10,18],[35,10]]);obj(m,"cajas",24,8);obj(m,"yunque",18,26);
 obj(m,"cartel",2,22,{texto:"Oeste: Camino Real. Vado de Sauces, un día largo. Si sale tarde, no salga."});obj(m,"cartel",20,1,{texto:"Norte: Lago Alto. Prohibido bañarse de noche. Prohibido contar las luces."});
 obj(m,"cartel",30,18,{texto:"ORDENANZA ÚNICA DE REDELUNA: No se tocan campanas. Ni cencerros. Ni se golpean cazuelas con mala idea."});
 cerco(m,(x,y,i)=>i%3?["pino",{}]:["arbusto",{}],[[0,20],[0,21],[22,0],[23,0],...Array.from({length:19},(_,x)=>[x,0]),...Array.from({length:12},(_,y)=>[0,y])]);
 m.salidas.push(etapa(120,salida(0,20,1,2,"camino_2",[38,20],"izq")),salida(22,0,2,1,"alto_1",[22,28],"arriba"));
 m.npcs.push({id:"zacarias",x:9,y:12,dir:"arriba"},{id:"candela",x:20,y:22,dir:"abajo"});
 m.inicio=[21,20];return m})();
{const d=UTIL_MAPA.dentro("rl_plaza");
d("rl_gremio","gremio","La Lonja","madera","piedra",[["mostrador",1,3,{w:4}],["tablon_int",6,1,{texto:"Tablón de misiones"}],["ventana_int",3,1],["mesa",8,5,{texto:"La mesa de la subasta. Alguien ha dormido aquí: se ve la forma de la mejilla en la harina."}],["cajas",0,6],["barril",11,7],["libreria",9,1],["alfombra",5,5,{w:2,h:3}]],[{id:"tadeo",x:2,y:2,dir:"abajo"},{id:"catalina",x:9,y:4,dir:"izq"}]);
d("rl_posada","posada","La Lámpara Seca","madera","yeso",[["mostrador",1,3,{w:3}],["chimenea",4,1],["cama",8,3],["cama",10,3],["farol",11,6,{texto:"La lámpara de la ventana. Tiene aceite para tres noches y la limpian cada mañana. Da al lago."}],["mesa",2,6],["taburete",1,7],["taburete",4,7],["alfombra",5,4,{w:2,h:4}],["ventana_int",9,1]],[{id:"amparo",x:2,y:2,dir:"abajo"}]);
d("rl_templo","templo","Templo de Aurel","piedra_int","piedra",[["altar",5,2],["banco_igl",2,5],["banco_igl",8,5],["banco_igl",2,6],["banco_igl",8,6],["ventana_int",2,1],["mesa_alquimia",9,2],["estante",0,1,{texto:"Cuarenta cencerros con el badajo envuelto en lana. El más pequeño lleva una etiqueta: «De un gato muy importante»."}],["cartel",1,3,{texto:"Treinta y un nombres. El último es «Jimena Sotorrío, campanera». Debajo no pone cuándo murió. Pone cuándo dejó de tocar."}],["alfombra",6,3,{w:1,h:5}]],[{id:"oliva",x:6,y:3,dir:"abajo"}]);
d("rl_tienda","almacen","Cebos Nasa","madera","yeso",[["mostrador",4,3,{w:4}],["estante",0,1],["estante",9,1],["barril",10,6,{texto:"Cubo de lombrices. Hay una lista: Petra, Hugo, Ramona, Ramona la joven…"}],["redes",1,6],["cajas",2,4]],[{id:"bartolo",x:5,y:2,dir:"abajo"}]);
d("rl_herreria","herreria","Anzuelería de Ginebra","piedra_int","piedra",[["forja",8,2],["yunque",7,5],["armero",1,2,{texto:"Anzuelos ordenados de menor a mayor. Bajo el último pone: «Alcaldesas»."}],["barril",0,6],["cajas",3,6],["barril",11,7]],[{id:"ginebra",x:6,y:5,dir:"der"}])}

// ---------- Lago Alto del Serena (niveles 13-18) ----------
{const m=campo("alto_1","Lago Alto · Orilla de las Redes","lago_alto","ribera_1","ribera");
 salpica(m,"barro",521,.05);rect(m,"arena",0,0,16,30);rect(m,"agua",0,0,14,30);rect(m,"tierra",22,0,2,30);rect(m,"tierra",16,12,6,1);rect(m,"puente",9,12,7,1);
 m.inicio=[22,28];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[36,4,9,6.8],[35,21,7,4.4],[40,31,5,3.5]],alto:96}],escaleras:[{x:33,y:10,w:3,h:3,dir:"n"},{x:32,y:24,w:2,h:3,dir:"n"}]});
 pon(m,"juncos",[[15,4],[15,8],[15,17],[15,22],[15,26]]);pon(m,"nenufares",[[11,6],[8,19],[12,24]]);obj(m,"bote",17,10);pon(m,"red_colgada",[[18,16],[18,20]],()=>({texto:"Una red puesta a secar. Tiene nudos que no ha hecho nadie del pueblo."}));
 pon(m,"roble",[[29,3],[34,9],[30,16],[35,22],[27,25]],fijo);pon(m,"roca",[[25,11],[36,14],[31,27],[27,20]]);pon(m,"arbusto",[[33,4],[26,17],[29,17]]);
 cerco(m,(x,y,i)=>i%3?["pino",{}]:["arbusto",{}],[[22,0],[23,0],[22,29],[23,29],...Array.from({length:15},(_,x)=>[[x,0],[x,29]]).flat(),...Array.from({length:30},(_,y)=>[0,y])]);
 obj(m,"cartel",25,27,{texto:"Sur: Redeluna. Norte: el Campanario. Si le saludan desde el agua, salude y siga."});
 m.salidas.push(salida(22,29,2,1,"rl_plaza",[22,1],"abajo"),salida(22,0,2,1,"alto_2",[22,28],"arriba"));
 m.spawns=[{especie:"garza",area:[16,2,21,11],n:2},{especie:"garza",area:[25,18,37,27],n:2},{especie:"nacar",area:[16,13,21,27],n:2},{especie:"grajo",area:[25,2,37,14],n:2},{especie:"vecino_fondo",area:[16,2,37,27],n:2,noche:1}];m.inicio=[22,28]}
{const m=campo("alto_2","Lago Alto · El Campanario","lago_alto","ribera_3","ribera");
 salpica(m,"barro",523,.06);rect(m,"arena",2,0,30,20);rect(m,"agua",3,0,28,18);rect(m,"puente",16,3,2,16);rect(m,"piedra_int",14,1,6,3);rect(m,"piedra_int",16,0,2,1);
 rect(m,"tierra",22,20,2,10);rect(m,"tierra",16,19,8,1);rect(m,"tierra",24,22,16,1);
 m.inicio=[22,28];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[40,4,8,11],[0,23,6,3.8],[0,0,2.6,9],[40,30,6,3.5],[12,31,6,3]],alto:96}],escaleras:[{x:36,y:13,w:2,h:3,dir:"n"},{x:2,y:25,w:2,h:3,dir:"n"}]});
 obj(m,"campanario",16,2,{solido:[[15,2],[18,2]],orden:1.5,texto:"Lo que queda fuera del agua del campanario viejo. La puerta está abierta. Los escalones bajan, y están secos."});pon(m,"antorcha",[[14,3],[14,1]]);obj(m,"cuerda_nueva",19,2);
 pon(m,"nenufares",[[8,6],[24,9],[27,14],[10,14]]);pon(m,"juncos",[[4,19],[12,19],[28,19],[31,6]]);pon(m,"arbol_muerto",[[34,5],[34,18],[6,25],[14,26]],fijo);pon(m,"roca",[[34,10],[10,23],[28,26],[36,26]]);
 cerco(m,(x,y,i)=>i%3?["pino",{}]:["roca",{}],[[22,29],[23,29],[16,0],[17,0],...Array.from({length:30},(_,i)=>[2+i,0])]);
 obj(m,"cartel",25,24,{texto:"Sur: Redeluna. Este: la Esclusa Real. Norte: nada. Norte es donde estaba el pueblo."});
 m.salidas.push(salida(22,29,2,1,"alto_1",[22,1],"abajo"),salida(16,0,2,1,"alto_3",[19,28],"arriba"));
 m.spawns=[{especie:"nacar",area:[3,20,14,27],n:2},{especie:"garza",area:[25,23,37,27],n:2},{especie:"vecino_fondo",area:[32,3,37,18],n:2},{especie:"vecino_fondo",area:[3,20,20,27],n:2,noche:1}];m.inicio=[22,28]}
{const m=campo("alto_3","Lago Alto · Redeluna la Vieja","lago_alto","ribera_3","ribera","agua");
 // calles secas en el fondo: el agua hace de pared
 rect(m,"adoquin",18,22,4,8);rect(m,"adoquin",5,17,30,5);rect(m,"adoquin",5,7,5,14);rect(m,"adoquin",30,7,5,14);rect(m,"adoquin",12,3,16,11);rect(m,"adoquin",18,13,4,5);rect(m,"barro",13,4,14,2);salpica(m,"arena",527,.07,"adoquin");
 edificio(m,null,5,9,5,4,{techo:"rojo",puerta:2});edificio(m,null,30,9,5,4,{techo:"paja",puerta:2});edificio(m,null,11,18,5,4,{techo:"rojo",pared:"madera",puerta:2});edificio(m,null,24,18,5,4,{techo:"paja",pared:"madera",puerta:2});
 pon(m,"farol",[[13,12],[26,12],[18,24],[21,24],[9,20],[30,20]],()=>({texto:"Un farol encendido bajo el agua. La llama se inclina hacia ti cuando pasas."}));
 pon(m,"cajas",[[33,14]]);obj(m,"cofre",32,12,fijo(32,12));obj(m,"pozo",15,8,{texto:"El pozo del pueblo viejo. Está lleno de aire."});obj(m,"banco",24,8);pon(m,"barril",[[6,13]]);
 m.salidas.push(salida(18,29,4,1,"alto_2",[16,4],"abajo"));
 m.spawns=[{especie:"vecino_fondo",area:[5,11,9,21],n:2},{especie:"vecino_fondo",area:[30,11,34,21],n:2},{especie:"nacar",area:[12,19,28,21],n:1},{especie:"campanera",area:[20,7,20,7],n:1,jefe:1}];m.inicio=[19,28]}

// ---------- Vega de Aurelia (niveles 15-19) ----------
{const m=campo("vega_1","Vega de Aurelia · Las Huertas","vega","llanos_1","pueblo");
 salpica(m,"flores",531,.05);rect(m,"agua",6,0,3,30);rect(m,"tierra",0,20,31,2);rect(m,"puente",6,20,3,2);rect(m,"tierra",29,0,2,22);rect(m,"tierra",3,0,2,20);
 rect(m,"trigo",11,3,7,6);rect(m,"trigo",11,11,7,6);rect(m,"arado",20,3,7,6);rect(m,"trigo",20,11,7,6);rect(m,"arado",12,24,14,3);
 m.inicio=[1,20];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[15.5,1.5,4,7.8],[18.5,2,5,7.6],[23,1.5,4.5,7.8],[38,0,6.6,3.2],[0,30,5,4],[40,30,4,3.5]],alto:96}],escaleras:[{x:18,y:8,w:2,h:3,dir:"n"},{x:34,y:2,w:2,h:3,dir:"n"}]});
 edificio(m,null,33,9,5,4,{techo:"paja",pared:"madera",puerta:2});edificio(m,null,33,17,5,4,{techo:"rojo",puerta:2,chimenea:1});
 pon(m,"espantapajaros",[[14,6],[23,14]]);pon(m,"heno",[[32,20],[35,21]]);obj(m,"carro",27,24);pon(m,"roble",[[36,25],[10,26],[37,1]],fijo);pon(m,"arbusto",[[19,18],[28,9],[34,24]]);pon(m,"roca",[[10,18],[31,26]]);pon(m,"juncos",[[5,24],[9,25],[9,10]]);
 cerco(m,arboles,[[0,20],[0,21],[29,0],[30,0],[3,0],[4,0],[6,0],[7,0],[8,0],[6,29],[7,29],[8,29]]);
 obj(m,"cartel",28,18,{texto:"Norte: Aurelia, puerta sur. Tenga preparado el motivo de su visita. Si no tiene motivo, invente uno en la cola."});obj(m,"cartel",5,18,{texto:"Norte: la Esclusa Real. Oeste: Redeluna."});
 m.salidas.push(etapa(60,salida(29,0,2,1,"au_puerta",[19,28],"arriba")),salida(3,0,2,1,"vega_2",[19,28],"arriba"));
 m.spawns=[{especie:"espantajo",area:[11,3,18,17],n:2},{especie:"espantajo",area:[20,3,27,17],n:2},{especie:"mastin",area:[10,22,26,27],n:2},{especie:"mastin",area:[31,20,37,27],n:2},{especie:"desertor",area:[10,2,28,18],n:1,noche:1}];m.inicio=[1,20]}
{const m=campo("vega_2","Vega de Aurelia · La Esclusa Real","vega","faldas_1","faldas");
 salpica(m,"grava",533,.05);rect(m,"agua",0,0,40,7);rect(m,"pared_piedra",0,7,40,2);rect(m,"agua",24,7,3,23);rect(m,"tierra",19,9,2,21);rect(m,"tierra",0,15,24,2);rect(m,"puente",24,15,3,2);rect(m,"tierra",27,15,6,2);
 m.inicio=[19,28];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[2,10.5,7,3],[10,10.5,6,3],[36,22,6,4.6],[0,30,4,3.5],[40,30,4,3]],alto:96}],escaleras:[{x:7,y:12,w:3,h:3,dir:"n"},{x:34,y:25,w:2,h:3,dir:"n"}]});
 obj(m,"compuerta",25,8,{...fijo(25,8),orden:9});obj(m,"compuerta",22,10,{...fijo(22,10)});
 edificio(m,null,30,13,5,4,{techo:"rojo",puerta:2});obj(m,"heno",29,18);pon(m,"sacos",[[32,19],[34,18]]);
 obj(m,"tienda_campana",7,24);obj(m,"tienda_campana",12,24);obj(m,"fogata",10,22);obj(m,"cajas",14,21);
 pon(m,"pino",[[4,12],[15,17],[36,24],[29,26],[4,27]],fijo);pon(m,"roca",[[9,11],[29,22],[16,26],[35,20]]);
 cerco(m,(x,y,i)=>i%3?["pino",{}]:["roca",{}],[[19,29],[20,29],[0,15],[0,16],[24,29],[25,29],[26,29],...Array.from({length:40},(_,x)=>[x,0]),...Array.from({length:9},(_,y)=>[[0,y],[39,y]]).flat()]);
 obj(m,"cartel",17,27,{texto:"ESCLUSA REAL. Obra de Su Majestad para el bien de Aurelia. Prohibido tocar, medir y preguntar."});
 m.salidas.push(salida(19,29,2,1,"vega_1",[3,1],"abajo"));
 m.spawns=[{especie:"desertor",area:[3,18,17,27],n:3},{especie:"desertor",area:[28,18,37,27],n:1},{especie:"mastin",area:[3,10,17,14],n:2},{especie:"garza",area:[28,17,37,27],n:1}];m.inicio=[19,28]}

// ---------- Aurelia: tres barrios ----------
const ciudad=(id,nombre)=>{const m=mapaVacio(40,30,"adoquin");m.nombre="Aurelia · "+nombre;m.zona="au_puerta";m.como="pueblo";m.fondo="pueblo";return MAPAS[id]=m};
const muralla=(m,huecos)=>{const h=new Set(huecos.map(String)),n=(x,y)=>{if(!h.has(x+","+y))m.suelo[y][x]="pared_piedra"};for(let x=0;x<m.w;x++){n(x,0);n(x,m.h-1)}for(let y=0;y<m.h;y++){n(0,y);n(m.w-1,y)}};
{const m=ciudad("au_puerta","Barrio de la Puerta");rect(m,"pasto",1,26,38,3);rect(m,"tierra",18,26,4,4);muralla(m,[[18,29],[19,29],[20,29],[21,29],[18,0],[19,0],[20,0],[21,0],[39,12],[39,13]]);
 rect(m,"pared_piedra",0,24,40,2);rect(m,"adoquin",18,24,4,2);rect(m,"grava",18,0,4,24);rect(m,"grava",22,12,17,2);
 m.inicio=[19,28];montana(m,{base:"adoquin",capas:[{o:[[20,15,60,60]],alto:0},{o:[[2,3,7,8],[9,3,6,8],[34,0,9,4]],alto:84}],escaleras:[{x:6,y:10,w:3,h:3,dir:"n"},{x:35,y:3,w:3,h:3,dir:"n"}]});
 edificio(m,"au_posada",3,20,7,4,{techo:"verde",letrero:"cama",puerta:3,chimenea:5},"Las Cuatro Camas");
 edificio(m,"au_gremio",27,9,7,5,{techo:"azul",pared:"piedra",letrero:"espada",puerta:3,chimenea:5},"Casa del Gremio");
 edificio(m,"au_tienda",28,20,6,4,{techo:"azul",pared:"madera",letrero:"saco",puerta:2},"Bazar de Simón");
 for(const[x,y,t]of[[2,6,"rojo"],[8,6,"rojo"],[2,15,"rojo"],[11,20,"rojo"]])edificio(m,null,x,y,5,4,{techo:t,pared:x%4?"yeso":"madera",puerta:2});edificio(m,null,34,20,5,4,{techo:"rojo",puerta:2});
 obj(m,"fuente",14,13,{texto:"La fuente de la Puerta. Tres caños. De uno no sale agua desde hace un mes, y del otro sale demasiada."});
 pon(m,"puesto_mercado",[[8,18],[14,17],[24,17]]);pon(m,"farol",[[17,3],[22,3],[17,10],[22,10],[17,22],[22,22]]);pon(m,"banco",[[11,14],[16,8]]);pon(m,"cajas",[[25,21],[9,9]]);pon(m,"barril",[[26,20],[12,8],[33,5]]);obj(m,"carro",24,27);obj(m,"heno",28,27);
 obj(m,"cartel",23,28,{texto:"AURELIA. Declare armas, mercancías y opiniones."});obj(m,"cartel",16,2,{texto:"Norte: Plaza del Sauce Grande. Se ruega no correr, no gritar y no ser de los Muelles."});obj(m,"cartel",36,11,{texto:"Este: Barrio de los Muelles. Aquí se trabaja."});
 m.salidas.push(etapa(60,salida(18,29,4,1,"vega_1",[29,1],"abajo")),salida(18,0,4,1,"au_plaza",[19,28],"arriba"),salida(39,12,1,2,"au_muelles",[1,12],"der"));
 m.npcs.push({id:"gil",x:17,y:27,dir:"der"});m.inicio=[19,28]}
{const m=ciudad("au_plaza","Plaza del Sauce Grande");muralla(m,[[18,29],[19,29],[20,29],[21,29]]);rect(m,"grava",18,22,4,8);rect(m,"pasto",14,10,12,11);rect(m,"flores",15,11,10,1);rect(m,"flores",15,19,10,1);
 m.inicio=[19,28];montana(m,{base:"adoquin",capas:[{o:[[20,15,60,60]],alto:0},{o:[[5,0,12,4.4],[35,5,8,9]],alto:84}],escaleras:[{x:12,y:2,w:3,h:3,dir:"n"},{x:33,y:13,w:3,h:3,dir:"n"}]});
 edificio(m,"au_templo",17,7,6,6,{techo:"gris",pared:"piedra",letrero:"sol",puerta:3,campana:1},"Templo Mayor de Aurel");
 edificio(m,"au_merlan",3,9,8,6,{techo:"azul",pared:"piedra",puerta:4,chimenea:6},"Casa Merlán");
 for(const[x,y]of[[28,8],[34,8],[3,18],[30,18],[4,26],[32,26]])edificio(m,null,x,y,5,4,{techo:"rojo",puerta:2});
 obj(m,"sauce",19,15,{solido:[[19,15],[20,15]],texto:"El Sauce Grande. Setecientos años. Las ramas tocan el suelo por todos los lados y dentro cabe una boda pequeña. Hay cola para sentarse a su sombra."});
 obj(m,"pedestal",13,23,{...fijo(13,23)});obj(m,"fuente",26,23,{texto:"La fuente de las Aguas: un río de piedra que baja hasta un pueblo diminuto. Al pueblo le han puesto encima un tiesto."});
 pon(m,"farol",[[13,9],[26,9],[13,21],[26,21],[17,27],[22,27]]);pon(m,"banco",[[16,22],[23,22],[12,13],[27,13]]);obj(m,"puesto_mercado",10,12);
 obj(m,"cartel",16,26,{texto:"Plaza del Sauce Grande. Prohibido trepar, tallar nombres y pedirle dinero al árbol."});
 m.salidas.push(salida(18,29,4,1,"au_puerta",[19,1],"abajo"));m.inicio=[19,28]}
{const m=ciudad("au_muelles","Barrio de los Muelles");muralla(m,[[0,12],[0,13],...Array.from({length:29},(_,i)=>[39,i]),...Array.from({length:9},(_,i)=>[30+i,0])]);rect(m,"agua",31,0,9,29);rect(m,"arena",30,1,1,28);rect(m,"puente",30,8,5,2);rect(m,"puente",30,19,6,2);rect(m,"tierra",1,12,29,2);rect(m,"tierra",20,14,2,14);
 m.inicio=[1,12];montana(m,{base:"adoquin",capas:[{o:[[20,15,60,60]],alto:0},{o:[[3,0,7,5.5],[12.5,0,10.5,5],[21,0,5,5]],alto:84}],escaleras:[{x:12,y:4,w:2,h:3,dir:"n"}]});
 edificio(m,"au_aguas",4,9,7,5,{techo:"azul",pared:"piedra",puerta:3,chimenea:5},"Casa de las Aguas");
 edificio(m,"au_cuchara",15,9,6,4,{techo:"rojo",letrero:"jarra",puerta:3,chimenea:1},"La Cuchara de Clara");
 edificio(m,"au_herreria",12,21,5,4,{techo:"rojo",pared:"piedra",letrero:"yunque",puerta:2,chimenea:3,letreroLado:"izq"},"Sietemartillos");
 for(const[x,y,t]of[[23,8,"paja"],[2,20,"rojo"],[23,20,"paja"],[2,27,"paja"],[12,27,"rojo"]])edificio(m,null,x,y,5,4,{techo:t,pared:"madera",puerta:2});
 obj(m,"barca",33,10,{texto:"Una barcaza de harina. En la línea de flotación alguien va marcando rayas. La última está muy arriba."});obj(m,"bote",33,23);obj(m,"molino",26,26,fijo(26,26));pon(m,"saca_correo",[[28,17],[8,24]]);pon(m,"cajas",[[27,11],[28,22],[18,24]]);pon(m,"barril",[[22,10],[10,11],[18,20],[15,6],[10,6]]);pon(m,"redes",[[28,6]]);
 pon(m,"farol",[[3,11],[13,11],[28,14],[19,16],[22,24]]);pon(m,"banco",[[8,15]]);obj(m,"cartel",2,14,{texto:"Oeste: Barrio de la Puerta. Límpiese los pies antes de salir de aquí. Lo dicen ellos, no nosotros."});
 m.salidas.push(salida(0,12,1,2,"au_puerta",[38,12],"izq"));m.npcs.push({id:"pulga",x:20,y:17,dir:"abajo"});m.inicio=[1,12]}
{const p=UTIL_MAPA.dentro("au_puerta"),z=UTIL_MAPA.dentro("au_plaza"),q=UTIL_MAPA.dentro("au_muelles");
p("au_gremio","gremio","Casa del Gremio","madera","piedra",[["mostrador",1,3,{w:4}],["tablon_int",6,1,{texto:"Tablón de misiones"}],["ventana_int",3,1],["libreria",9,1],["mesa",8,5,{texto:"La mesa de la maestra. Bajo una montaña de impresos asoma la punta de una lanza."}],["armero",10,7],["banco",1,6],["banco",3,6],["alfombra",5,5,{w:2,h:3}]],[{id:"fabian",x:2,y:2,dir:"abajo"},{id:"ofelia",x:9,y:4,dir:"izq"}]);
p("au_posada","posada","Las Cuatro Camas","madera","yeso",[["mostrador",1,3,{w:3}],["cama",8,3],["cama",10,3],["cama",8,6],["cama",10,6],["estante",5,1,{texto:"Cuarenta y dos normas. La once: «No se admiten cabras. Tampoco si pagan»."}],["alfombra",5,4,{w:2,h:4}],["ventana_int",9,1]],[{id:"ursula",x:2,y:2,dir:"abajo"}]);
p("au_tienda","almacen","Bazar de Simón","madera","yeso",[["mostrador",4,3,{w:4}],["estante",0,1,{texto:"Ceniza «de Hornalba», sal «del Oasis», viento «de Prado Hondo» en frasco. El frasco está abierto."}],["estante",9,1],["maniqui",10,3],["cajas",1,6],["cajas",10,6],["sacos",2,4]],[{id:"simon",x:5,y:2,dir:"abajo"}]);
z("au_templo","templo","Templo Mayor de Aurel","piedra_int","piedra",[["altar",5,2],["banco_igl",2,5],["banco_igl",8,5],["banco_igl",2,6],["banco_igl",8,6],["ventana_int",2,1],["mesa_alquimia",9,2],["libreria",0,1,{texto:"Cajas de cartas. En una pone «Contestadas». En las otras once no pone nada."}],["alfombra",6,3,{w:1,h:5}]],[{id:"perpetua",x:6,y:3,dir:"abajo"}]);
z("au_merlan","posada","Casa Merlán","madera","yeso",[["chimenea",5,1],["ventana_int",2,1],["ventana_int",9,1],["mesa",7,4],["taburete",6,4],["alfombra",5,5,{w:2,h:3}],["cajas",1,6,{texto:"Una vajilla para cuarenta, embalada. En la etiqueta pone «vendida» con muy buena letra."}],["estante",9,1,{texto:"Marcas claras en la pared: aquí hubo siete cuadros. Uno era de un niño pelirrojo con una espada de madera."}]],[{id:"leocadia",x:5,y:4,dir:"abajo"}]);
q("au_cuchara","taberna","La Cuchara de Clara","madera","yeso",[["mostrador",1,3,{w:4}],["chimenea",9,1],["mesa",3,6],["mesa",7,5],["taburete",2,6],["taburete",5,6],["taburete",6,5],["taburete",9,5],["barril",5,2],["ventana_int",7,1]],[{id:"clara",x:2,y:2,dir:"abajo"}]);
q("au_aguas","gremio","Casa de las Aguas","piedra_int","piedra",[["mesa",4,4,{texto:"La maqueta del lago. El agua es de vidrio azul. En el fondo, alguien ha pegado casitas de papel."}],["libreria",0,1],["libreria",9,1],["estante",5,1,{texto:"Reglas ordenadas por tamaño. La más larga sale por la ventana."}],["ventana_int",3,1],["alfombra",7,5,{w:2,h:2}],["heno",10,7,{texto:"Una manta y un trozo de pan envuelto con mucho cuidado. Aquí duerme alguien pequeño."}]],[{id:"hortensia",x:8,y:4,dir:"izq"}]);
q("au_herreria","herreria","Sietemartillos","piedra_int","piedra",[["forja",8,2],["yunque",7,5],["yunque",3,5],["yunque",1,7],["yunque",10,7],["armero",1,2],["barril",0,4],["cajas",11,4]],[{id:"berta",x:6,y:5,dir:"der"}])}

// ---------- lo que se puede leer o recoger ----------
pescar(["camino_1","alto_1","alto_2","vega_1"],"juncos","Agua quieta entre los juncos.");
picar(["alto_2","vega_2"]);
for(const id of["camino_1","camino_2","vega_1"])MAPAS[id].objs.filter(o=>o.tipo==="arbusto"&&!o.texto&&o.x>0&&o.y>0&&o.x<39&&o.y<29).forEach((o,i)=>{o.usar=i%5<3?"rec_moras":"rec_ruda";o.texto=i%5<3?"Zarzas con moras maduras.":"Entre las zarzas crece ruda silvestre."});
leer("camino_1",{carro:"Un carro sin ruedas. Las ruedas valen más que el carro. Los salteadores saben de carros."});
}
