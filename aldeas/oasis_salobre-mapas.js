// Criaturas y mapas de Oasis Salobre. PROPUESTO. Los mapas se pueden cambiar con el Editor de mapas (mismos ids).
// Dibujos que faltan: cada especie nueva usa mientras tanto el de otra («como»); al llegar sus PNG (arte/monstruos/<id>_…) se usan solos.
{const{cerco,salida,salpica,pngProp,pon,fijo,campo,leer,picar,pescar}=UTIL_MAPA;
// ---------- criaturas ----------
Object.assign(ESPECIES,{
 escorpion_blanco:{nombre:"Escorpión blanco",nivel:3,rango:"normal",vista:2,como:"arana"},
 medusa_varada:{nombre:"Medusa varada",nivel:4,rango:"esbirro",vista:1,lenta:1,como:"cieno"},
 raquero:{nombre:"Raquero de playa",nivel:6,rango:"normal",vista:4,como:"contrabandista"},
 gusano_sal:{nombre:"Gusano de sal",nivel:12,rango:"elite",vista:2,como:"serpiente"},
 reina_salmuera:{nombre:"La Reina Salmuera",nivel:20,rango:"jefe",vista:0,jefe:1,como:"juncia"}});
Object.assign(FICHA,{
 escorpion_blanco:{altos:["des","dff"],bajos:["mag","vol"],ataca:"des",base:"Perforante",debil:{Contundente:1.5,Hielo:1.5,Veneno:0,Fuego:.5},animal:1,
  habs:[{nombre:"Aguijón",p:10,t:"Perforante",est:["Veneno",35]},{nombre:"Pinza",p:12,t:"Cortante"}],mat:[["aguijon_blanco","Aguijón blanco","colmillo"],["caparazon_blanco","Caparazón blanco","cuero"],["glandula_escorpion","Glándula de escorpión","pocion"]]},
 medusa_varada:{altos:["vit"],bajos:["vel","fue"],ataca:"mag",base:"Agua",debil:{Rayo:1.5,Cortante:1.5,Contundente:.5,Agua:.5},animal:1,
  habs:[{nombre:"Roce urticante",p:9,t:"Ácido",est:["Ralentizado",15]},{nombre:"Encogerse",apoyo:1,cura:6,d:"Cura Poder 6 a sí misma"}],mat:[["gelatina_medusa","Gelatina de medusa","pocion"],["hilo_urticante","Hilo urticante","seda"],["perla_turbia","Perla turbia","gema"]]},
 raquero:{altos:["des","vel"],ataca:"des",base:"Cortante",debil:{},humano:1,ajuste:[.95,.9],
  habs:[{nombre:"Garfio",p:13,t:"Perforante",est:["Sangrado",25]},{nombre:"Arena a los ojos",est:["Ceguera",45]}],mat:[["gancho_raquero","Gancho de raquero","maza"],["lona_vela","Lona de vela","harapo"],["boton_marinero","Botón de marinero","amuleto"]]},
 gusano_sal:{altos:["fue","vit"],bajos:["int","vel"],ataca:"fue",base:"Contundente",debil:{Agua:1.5,Hielo:1.5,Fuego:.5,Perforante:.5},inmuneEst:["Ceguera"],animal:1,ajuste:[.8,.9],
  habs:[{nombre:"Salir de la arena",p:18,t:"Contundente",est:["Aturdido",20]},{nombre:"Tragar",p:15,t:"Ácido"}],mat:[["cristal_sal","Cristal de sal pura","gema"],["diente_gusano","Diente de gusano","colmillo"],["piel_anillada","Piel anillada","cuero"]]},
 reina_salmuera:{altos:["mag","vol","vit"],bajos:["vel"],ataca:"mag",base:"Agua",debil:{Rayo:1.5,Luz:1.5,Agua:0,Fuego:.5,Veneno:0},inmuneEst:["Veneno","Miedo"],ajuste:[.5,.55],
  llama:{esp:"ahogado",n:2,umbral:.5,txt:"alza la copa: ¡dos ahogados salen del agua para servirla!"},
  habs:[{nombre:"Marea de salmuera",p:22,t:"Agua",d:"El agua sube con sed"},{nombre:"Sed",p:14,t:"Necrótico",est:["Debilitado",35]},{nombre:"«De rodillas»",est:["Miedo",45]},{nombre:"Los que le sirven",info:1,d:"A media Vida llama a 2 ahogados"}],
  mat:[["corona_salina","Punta de corona salina","gema"],["velo_salmuera","Velo de salmuera","seda"],["copa_rota","Copa rota de la Reina","amuleto"]]}});
Object.assign(GRUPO,{escorpion_blanco:[1,2],medusa_varada:[2,3],raquero:[1,2],gusano_sal:[1,1],reina_salmuera:[1,1]});
Object.assign(TAM,{escorpion_blanco:2.4,medusa_varada:2.2,raquero:3,gusano_sal:4,reina_salmuera:4.5});

// ---------- objetos ----------
Object.assign(PROP,{palmera:pngProp("palmera",()=>arbol(1)),campana_barco:pngProp("campana_barco",PROP.monolito),monton_sal:pngProp("monton_sal",PROP.roca),pecio:pngProp("pecio",PROP.barca),vara_pozo:pngProp("vara_pozo",PROP.cartel),cuencos_gnoll:pngProp("cuencos_gnoll",PROP.monolito),palanca_antigua:pngProp("palanca_antigua",PROP.lapida),mesa_tres_vasos:pngProp("mesa_tres_vasos",PROP.mesa)});

// ---------- la aldea ----------
MAPAS.os_plaza=(()=>{const m=mapaVacio(40,30,"arena");m.nombre="Oasis Salobre";m.zona="os_plaza";m.como="pueblo";m.fondo="pueblo";
 salpica(m,"hierba_seca",311,.02);
 rect(m,"agua",0,0,4,18);rect(m,"agua",0,24,4,6);
 rect(m,"adoquin",13,10,14,10);rect(m,"adoquin",6,9,29,1);rect(m,"adoquin",0,19,35,3);rect(m,"adoquin",6,27,29,1);rect(m,"adoquin",19,0,2,10);rect(m,"adoquin",19,20,2,8);
 rect(m,"pasto",15,11,10,6);rect(m,"flores",16,16,8,1);rect(m,"agua",15,12,2,3);rect(m,"agua",23,12,2,3); // el manantial
 edificio(m,"os_gremio",6,8,7,5,{techo:"azul",pared:"yeso",letrero:"espada",puerta:3},"Casa del Gremio");
 edificio(m,"os_templo",28,8,6,6,{techo:"gris",pared:"yeso",letrero:"sol",puerta:3,campana:1},"Templo de Aurel");
 edificio(m,"os_tienda",7,18,6,4,{techo:"paja",pared:"yeso",letrero:"saco",puerta:2},"Sal y Compañía");
 edificio(m,"os_herreria",29,18,5,4,{techo:"rojo",pared:"yeso",letrero:"yunque",puerta:2,chimenea:3,letreroLado:"izq"},"Forja Arpón");
 edificio(m,"os_posada",7,26,7,4,{techo:"rojo",pared:"yeso",letrero:"cama",puerta:3,chimenea:5},"El Candil");
 for(const[x,y,t]of[[14,8,"paja"],[22,8,"rojo"],[22,26,"paja"],[29,26,"rojo"]])edificio(m,null,x,y,5,4,{techo:t,pared:"yeso",puerta:2});
 obj(m,"sauce",19,15,{solido:[[19,15],[20,15]],texto:"El Sauce Salobre. Tiene la corteza blanca de sal y las hojas mojadas. Debajo nace la única agua dulce en tres días de camino."});
 obj(m,"campana_barco",24,18,{...fijo(24,18),texto:"La campana del pueblo, de bronce verde. Dicen que es de un barco que encalló hace un siglo. Donde iba el nombre, alguien ha pasado una lima."});
 obj(m,"cartel",15,18,{texto:"Turnos de agua. Alba: lado del mar. Mañana: talleres. Tarde: lado del desierto. Noche: nadie. Quien tenga sed, que lo diga."});
 pon(m,"pozo",[[27,12],[12,12]],()=>({texto:"Un aljibe con tapa. El cubo sube a medias. Al fondo, el agua sabe un poco a playa."}));
 pon(m,"monton_sal",[[13,17],[6,17]],(x,y)=>({...fijo(x,y),texto:"Un montón de sal con una pala clavada. Brilla tanto que hay que guiñar un ojo."}));
 pon(m,"palmera",[[5,12],[36,12],[36,21],[16,24],[36,5],[5,5]],fijo);pon(m,"farol",[[14,10],[26,10],[18,23],[21,23]]);
 pon(m,"puesto_mercado",[[15,22],[26,23]]);obj(m,"barca",5,23);pon(m,"redes",[[7,22],[5,25]]);pon(m,"barril",[[13,26],[34,18]]);pon(m,"cajas",[[14,18],[35,8]]);obj(m,"yunque",28,19);pon(m,"banco",[[17,18],[22,18]]);
 obj(m,"cartel",2,18,{texto:"Oeste: Salinas Blancas. No chupe el suelo. Sí, sabe a lo que parece."});obj(m,"cartel",22,2,{texto:"Norte: el palmeral y la playa. Lo que traiga el mar es de quien lo encuentre. Lo que traiga el raquero, no."});
 cerco(m,(x,y,i)=>i%3?["roca",{}]:["palmera",{}],[[19,0],[20,0],[0,19],[0,20],[0,21],...Array.from({length:30},(_,y)=>[0,y]),[1,0],[2,0],[3,0],[1,29],[2,29],[3,29]]);
 m.salidas.push(salida(0,19,1,3,"salinas_1",[38,15],"izq"),salida(19,0,2,1,"palmeral_1",[20,28],"arriba"));for(const s of m.salidas)delete s.parte;
 m.npcs.push({id:"omar",x:6,y:22,dir:"abajo"},{id:"nadir",x:15,y:19,dir:"abajo"},{id:"coral",x:25,y:16,dir:"izq"},{id:"tuerca",x:17,y:22,dir:"abajo"});
 m.inicio=[20,18];return m})();

// ---------- interiores ----------
const dentro=UTIL_MAPA.dentro("os_plaza");
dentro("os_gremio","gremio","Casa del Gremio","adoquin","yeso",[["mostrador",1,3,{w:4}],["estante",9,1,{texto:"El estante de los vasos: uno por vecino, cada uno con su marca. Hay huecos."}],["tablon_int",6,1,{texto:"Tablón de misiones"}],["mesa",8,5],["barril",0,6,{texto:"Agua para quien entre. Es lo primero que se ofrece y lo último que se niega."}],["ventana_int",3,1],["alfombra",5,5,{w:2,h:3}]],[{id:"iven",x:2,y:2,dir:"abajo"},{id:"zaida",x:9,y:4,dir:"izq"}]);
dentro("os_posada","posada","El Candil","adoquin","yeso",[["mostrador",1,3,{w:3}],["chimenea",4,1],["cama",8,3],["cama",10,3],["estante",6,1],["alfombra",5,5,{w:2,h:3}],["ventana_int",9,1],["mesa",2,6],["taburete",1,7],["taburete",4,7],["caldero",0,2]],[{id:"pipa",x:2,y:2,dir:"abajo"}]);
dentro("os_herreria","herreria","Forja Arpón","adoquin","yeso",[["forja",8,2],["yunque",7,5],["armero",1,2],["lena",0,6,{texto:"Madera para el horno. Tiene clavos de barco y restos de pintura azul."}],["cajas",3,6],["barril",11,7],["armero",4,2,{texto:"Un arpón envuelto en tela, aparte de los demás. Le falta la punta."}]],[{id:"tecla",x:6,y:5,dir:"der"}]);
dentro("os_templo","templo","Templo de Aurel","adoquin","yeso",[["altar",5,2],["banco_igl",2,5],["banco_igl",8,5],["banco_igl",2,6],["banco_igl",8,6],["ventana_int",2,1],["ventana_int",9,1],["mesa_alquimia",9,3],["barril",1,3,{texto:"El barril del rito. La tapa tiene cerrojo. Los barriles de los templos no suelen tener cerrojo."}],["alfombra",6,3,{w:1,h:5}]],[{id:"simun",x:6,y:3,dir:"abajo"}]);
dentro("os_tienda","almacen","Sal y Compañía","madera","yeso",[["mostrador",4,3,{w:4}],["estante",0,1],["estante",9,1],["maniqui",10,3],["cajas",1,6],["sacos",9,5],["sacos",10,7]],[{id:"rashid",x:5,y:2,dir:"abajo"}]);

// ---------- Salinas Blancas (niveles 1-4) ----------
const pozas=(m,l,w,h)=>l.forEach(([x,y])=>{rect(m,"grava",x-1,y-1,w+2,h+2);rect(m,"agua",x,y,w,h)});
const seco=(x,y,i)=>i%4?["roca",{}]:["monton_sal",{}];
{const m=campo("salinas_1","Salinas Blancas · Las Pozas Viejas","salinas","llanos_1","ribera","arena");m.risco="arena";
 pozas(m,[[4,4],[12,4],[24,4],[32,4],[4,10],[12,10],[24,10],[32,10],[24,20],[32,20]],5,3);rect(m,"tierra",18,15,22,1);rect(m,"tierra",18,2,2,28);
 m.inicio=[38,15];montana(m,{base:"arena",capas:[{o:[[20,15,60,60]],alto:0},{o:[[8,24,6,2.8],[0,0,4,3],[40,0,4,3],[40,30,6,4]],alto:72}],escaleras:[{x:8,y:25,w:2,h:3,dir:"n"}],saltos:[[4,3]],huecos:[{o:[[34,25.5,2.4,1.2]],alto:64,fondo:"agua"}]});
 pon(m,"monton_sal",[[22,8],[10,8],[30,14],[22,18],[37,17]],fijo);pon(m,"roca",[[5,18],[12,23],[6,24],[29,26]]);pon(m,"cajas",[[21,13],[16,17]]);obj(m,"carro",22,25);obj(m,"tienda_campana",9,19);
 cerco(m,seco,[[39,15],[18,29],[19,29]]);
 obj(m,"cartel",36,14,{texto:"Este: Oasis Salobre. Sur: las pozas nuevas. Por favor, no se bañe en el jornal ajeno."});
 m.salidas.push(salida(39,15,1,1,"os_plaza",[1,20],"der"),salida(18,29,2,1,"salinas_2",[18,1],"abajo"));
 m.spawns=[{especie:"rata",area:[21,14,37,18],n:3},{especie:"rata",area:[3,14,16,18],n:2},{especie:"escorpion_blanco",area:[3,17,16,27],n:2},{especie:"escorpion_blanco",area:[21,23,37,27],n:1},{especie:"chupasangre",area:[3,14,37,27],n:2,noche:1}];m.inicio=[38,15]}
{const m=campo("salinas_2","Salinas Blancas · Las Pozas Nuevas","salinas","llanos_2","ribera","arena");m.risco="arena";
 rect(m,"agua",0,0,3,30);pozas(m,[[6,5],[6,14],[6,22]],9,5);pozas(m,[[25,5],[25,20]],10,6);rect(m,"tierra",18,0,2,16);rect(m,"tierra",18,15,22,1);
 rect(m,"agua",3,16,3,1);rect(m,"grava",20,24,4,1); // el canal que entra del mar
 for(let y=0;y<30;y++)if(y<14||y>18)rect(m,"agua",3,y,Math.round(Math.max(0,Math.sin(y/3.4)*1.6+Math.sin(y/1.7)*.6)),1);
 m.inicio=[18,1];montana(m,{base:"arena",capas:[{o:[[20,15,60,60]],alto:0},{o:[[40,0,5,3],[40,30,6,3.5],[16,30,3,3]],alto:72}]});
 pon(m,"monton_sal",[[21,4],[22,18],[17,20]],fijo);pon(m,"roca",[[21,10],[37,17],[33,27],[16,12]]);obj(m,"compuerta",21,23,fijo(21,23));pon(m,"cajas",[[22,12]]);pon(m,"redes",[[4,10],[4,26]]);
 cerco(m,seco,[[18,0],[19,0],[39,15],...Array.from({length:30},(_,y)=>[0,y])]);
 obj(m,"cartel",20,2,{texto:"Norte: las pozas viejas. Este: Dunas del Espejo. Obra de Blancasal e Hijo. (Han tachado «e Hijo».)"});
 m.salidas.push(salida(18,0,2,1,"salinas_1",[18,28],"arriba"),salida(39,15,1,1,"dunas_1",[1,15],"der"));
 m.spawns=[{especie:"escorpion_blanco",area:[21,13,37,18],n:2},{especie:"medusa_varada",area:[3,10,17,13],n:2},{especie:"medusa_varada",area:[4,20,17,21],n:2},{especie:"cangrejo",area:[16,17,24,27],n:2}];m.inicio=[18,1]}

// ---------- Palmeral y playa (niveles 3-8) ----------
const verde=(x,y,i)=>i%3?["palmera",{}]:["arbusto",{}];
{const m=campo("palmeral_1","Palmeral · La Sombra Larga","palmeral","bosque_1","ribera","pasto");m.risco="arena";
 salpica(m,"arena",313,.06);rect(m,"sendero_bosque",20,0,2,30);rect(m,"sendero_bosque",0,15,40,1);rect(m,"agua",27,19,6,4);rect(m,"flores",26,23,8,1);
 m.inicio=[20,28];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[32,24.3,3.4,1.8],[0,0,4,3],[40,0,4,3],[40,30,4,3],[0,30,4,3]],alto:72}],escaleras:[{x:31,y:24,w:2,h:3,dir:"n"}]});
 pon(m,"palmera",[[4,4],[8,7],[12,3],[15,9],[5,11],[10,12],[25,4],[29,7],[33,3],[36,9],[25,11],[31,12],[5,20],[9,24],[14,20],[16,26],[24,18],[24,26],[34,19],[36,25]],fijo);
 pon(m,"arbusto",[[7,18],[13,24],[27,9],[34,13],[16,5],[9,9],[27,25]]);pon(m,"juncos",[[27,18],[33,22]]);pon(m,"nenufares",[[29,20],[31,21]]);pon(m,"roca",[[12,17],[35,6]]);obj(m,"fogata",11,20);obj(m,"tienda_campana",9,20);
 cerco(m,verde,[[20,29],[21,29],[0,15],[39,15]]);
 obj(m,"cartel",22,27,{texto:"Sur: Oasis Salobre. Oeste: la playa. Este: las dunas. Los dátiles bajos son de todos. Los altos, de quien sepa bajar."});
 m.salidas.push(salida(20,29,2,1,"os_plaza",[19,1],"abajo"),salida(0,15,1,1,"palmeral_2",[38,15],"izq"),salida(39,15,1,1,"dunas_1",[1,7],"der"));
 m.spawns=[{especie:"serpiente",area:[3,17,18,27],n:2},{especie:"jabali",area:[23,2,37,13],n:2},{especie:"escorpion_blanco",area:[3,2,18,13],n:2},{especie:"chupasangre",area:[23,17,37,27],n:2,noche:1}];m.inicio=[20,28]}
{const m=campo("palmeral_2","Playa de los Restos","palmeral","ribera_1","ribera","arena");m.risco="arena";
 rect(m,"agua",0,0,9,30);for(let y=0;y<30;y++)if(ruido(9,y,315)<.5)m.suelo[y][9]="agua";salpica(m,"grava",317,.05,"arena");rect(m,"pasto",31,0,9,30);rect(m,"tierra",12,15,28,1);
 for(let y=0;y<30;y++){const w=9+Math.round(Math.sin(y/4.2)*1.7);for(let x=7;x<11;x++)m.suelo[y][x]=x<w?"agua":"arena"}
 m.inicio=[38,15];montana(m,{base:"arena",capas:[{o:[[20,15,60,60]],alto:0},{o:[[29,3,4.5,2.6],[40,0,5,3],[40,30,5,3.5]],alto:84}],escaleras:[{x:27,y:4,w:3,h:3,dir:"no"}]});
 pon(m,"pecio",[[14,7]],fijo);pon(m,"redes",[[13,14],[12,21]]);pon(m,"cajas",[[18,9],[16,24],[25,6]]);pon(m,"barril",[[20,20],[17,5]]);pon(m,"palmera",[[33,5],[36,10],[34,20],[37,25],[29,12],[28,24]],fijo);pon(m,"roca_rio",[[11,18],[12,3],[11,26]]);obj(m,"tienda_campana",24,20);obj(m,"fogata",26,21);
 cerco(m,verde,[[39,15],...Array.from({length:30},(_,y)=>[0,y]),...Array.from({length:12},(_,x)=>[x,0]),...Array.from({length:12},(_,x)=>[x,29])]);
 obj(m,"cartel",36,14,{texto:"Este: el palmeral. Se ruega a los raqueros que esperen a que el barco se hunda del todo."});
 m.salidas.push(salida(39,15,1,1,"palmeral_1",[1,15],"der"));
 m.spawns=[{especie:"medusa_varada",area:[11,16,18,27],n:3},{especie:"raquero",area:[20,17,30,27],n:2},{especie:"raquero",area:[15,3,30,12],n:2},{especie:"cangrejo",area:[11,4,20,13],n:2},{especie:"ahogado",area:[11,3,30,27],n:1,noche:1}];m.inicio=[38,15]}

// ---------- Dunas del Espejo (niveles 8-13): se llega por las salinas o por el palmeral ----------
const duna=(x,y,i)=>i%5?["roca",{}]:["roca_grande",{}];
{const m=campo("dunas_1","Dunas del Espejo · El Agua que no está","dunas","faldas_1","faldas","arena");m.risco="arena";
 salpica(m,"hierba_seca",319,.02);for(const[x,y,w]of[[5,7,9],[25,9,10],[6,21,8],[26,22,9]])rect(m,"tierra",x,y,w,2);rect(m,"grava",13,14,14,3);
 m.inicio=[1,15];montana(m,{base:"arena",capas:[{o:[[20,15,60,60]],alto:0},{o:[[10,4,5,2.6],[27,3,6,2.8],[8,23.5,5,2.4],[40,0,5,3.5],[40,30,6,3.5]],alto:56}],escaleras:[{x:11,y:5,w:3,h:3,dir:"ne"},{x:27,y:4,w:2,h:3,dir:"n"},{x:7,y:24,w:2,h:3,dir:"n"}],saltos:[[7,3],[23,3],[5,3]],huecos:[{o:[[35,24,2,1.2]],alto:90}]});
 pon(m,"arbol_muerto",[[8,4],[33,6],[10,23],[36,19]],fijo);pon(m,"roca",[[4,12],[17,6],[23,24],[30,13],[14,19]]);pon(m,"roca_grande",[[35,12],[4,26]]);pon(m,"lapida",[[23,13]],(x,y)=>({...fijo(x,y),texto:"Una piedra sin nombre. Encima hay un vaso boca abajo: aquí se deja así cuando alguien ya no va a tener sed."}));obj(m,"bote",31,25,fijo(31,25));
 cerco(m,duna,[[0,7],[0,15],[20,0],[39,15]]);
 obj(m,"cartel",2,14,{texto:"Oeste: las salinas. Norte: el palmeral. Este: más arena. Si el horizonte brilla, no corra hacia él."});
 m.salidas.push(salida(0,15,1,1,"salinas_2",[38,15],"izq"),salida(0,7,1,1,"palmeral_1",[38,15],"izq"),salida(39,15,1,1,"dunas_2",[1,15],"der"));
 m.spawns=[{especie:"buitre",area:[3,2,16,12],n:2},{especie:"serpiente",area:[3,17,16,27],n:2},{especie:"escorpion_blanco",area:[22,17,37,27],n:2},{especie:"gusano_sal",area:[23,3,37,12],n:1},{especie:"buitre",area:[24,17,37,27],n:1}];m.inicio=[1,15]}
{const m=campo("dunas_2","Dunas del Espejo · La Ciudad Enterrada","dunas","faldas_2","faldas","arena");m.risco="arena";
 salpica(m,"grava",321,.03);for(const[x,y,w,h]of[[6,5,8,4],[26,5,8,4],[6,20,8,5],[27,20,7,5]]){rect(m,"piedra_int",x,y,w,h);for(let i=0;i<w;i++)if(ruido(x+i,y,323)<.6)m.suelo[y][x+i]="pared_piedra"}rect(m,"piedra_int",18,0,4,14);
 m.inicio=[1,15];montana(m,{base:"arena",capas:[{o:[[20,15,60,60]],alto:0},{o:[[0,0,7,4],[40,0,7,4],[0,30,6,3.5],[40,30,6,3.5]],alto:84}],huecos:[{o:[[9,16.5,2.4,1.3]],alto:90},{o:[[34,12,2.2,1.3]],alto:90}]});
 pon(m,"arbol_muerto",[[16,8],[36,14],[4,17]],fijo);pon(m,"roca",[[24,12],[15,18],[36,26],[11,14]]);pon(m,"antorcha",[[17,2],[22,2]]);obj(m,"cuencos_gnoll",20,21,fijo(20,21));obj(m,"tienda_campana",24,23);obj(m,"tienda_campana",16,24);obj(m,"fogata",20,25);
 cerco(m,duna,[[0,15],[18,0],[19,0],[20,0],[21,0]]);
 obj(m,"cartel",3,14,{texto:"Oeste: el camino de vuelta. Norte: una escalera que baja. La letra es vieja y añade: «Aquí se pide de rodillas»."});
 m.salidas.push(salida(0,15,1,1,"dunas_1",[38,15],"izq"),salida(18,0,4,1,"cisternas_1",[20,28],"arriba"));
 m.spawns=[{especie:"gnoll",area:[24,9,37,18],n:3},{especie:"gnoll",area:[3,9,15,13],n:2},{especie:"gusano_sal",area:[5,17,17,27],n:1},{especie:"gusano_sal",area:[24,16,37,27],n:1},{especie:"buitre",area:[3,3,16,12],n:1}];m.inicio=[1,15]}

// ---------- Cisternas Hundidas (niveles 14-20) ----------
{const m=campo("cisternas_1","Cisternas Hundidas · Las Mil Columnas","cisternas","mina_1","mina","pared_piedra");
 rect(m,"piedra_int",18,24,4,6);rect(m,"piedra_int",4,4,32,21);rect(m,"piedra_int",18,0,4,5);rect(m,"agua",7,8,8,4);rect(m,"agua",25,8,8,4);rect(m,"agua",7,17,8,4);rect(m,"agua",25,17,8,4);
 for(const x of[5,16,23,34])for(const y of[6,14,23])m.suelo[y][x]="pared_piedra";
 pon(m,"antorcha",[[17,24],[22,24],[17,4],[22,4]]);obj(m,"palanca_antigua",33,14,fijo(33,14));pon(m,"roca",[[10,14],[28,22],[12,23]]);obj(m,"cofre",6,14);pon(m,"barril",[[35,5],[4,24]]);
 m.salidas.push(salida(18,29,4,1,"dunas_2",[20,1],"abajo"),salida(18,0,4,1,"cisternas_2",[20,28],"arriba"));
 m.spawns=[{especie:"ahogado",area:[5,12,15,16],n:3},{especie:"ahogado",area:[24,12,34,16],n:2},{especie:"gargola",area:[16,8,23,20],n:1},{especie:"gusano_sal",area:[5,21,34,24],n:1}];m.inicio=[20,28]}
{const m=campo("cisternas_2","Cisternas Hundidas · La Sala de la Sed","cisternas","mina_2","mina","pared_piedra");
 rect(m,"piedra_int",18,20,4,10);rect(m,"piedra_int",7,3,26,18);rect(m,"agua",7,3,5,18);rect(m,"agua",28,3,5,18);rect(m,"adoquin",18,6,4,15);
 pon(m,"antorcha",[[14,4],[25,4],[17,22],[22,22]]);obj(m,"mesa_tres_vasos",24,8,{solido:[[24,8],[25,8]]});for(const[x,y]of[[14,8],[14,14],[25,14]])m.suelo[y][x]="pared_piedra";
 m.salidas.push(salida(18,29,4,1,"cisternas_1",[20,1],"abajo"));
 m.spawns=[{especie:"ahogado",area:[13,15,17,19],n:2},{especie:"gargola",area:[22,15,27,19],n:1},{especie:"reina_salmuera",area:[20,8,20,8],n:1,jefe:1}];m.inicio=[20,28]}

// ---------- lo que se puede leer o recoger ----------
const MONTON="Un montón de sal con las marcas de la pala. Un jornal entero cabe en tres cubos.";
leer("salinas_1",{monton_sal:MONTON,tienda_campana:"La tienda de los salineros. Dentro hay seis esterillas y un solo cántaro, lleno, tapado con un paño."});leer("salinas_2",{monton_sal:MONTON});
leer("palmeral_2",{tienda_campana:"Un campamento de raqueros. Han clasificado los zapatos por tamaño. Ninguno tiene pareja."});leer("dunas_2",{tienda_campana:"Una tienda gnoll de pieles cosidas. A la entrada, un cuenco con agua limpia. No hay nadie vigilándolo."});
pescar(["palmeral_2"],"redes","El agua se mueve junto a las redes.");pescar(["palmeral_1"],"juncos","Una charca quieta bajo las palmeras.");picar(["salinas_1","dunas_1","dunas_2","cisternas_1"]);
MAPAS.palmeral_1.objs.filter(o=>o.tipo==="arbusto"&&o.x>2&&o.x<37&&o.y>2&&o.y<28).forEach((o,i)=>{o.usar=i%5<3?"rec_ruda":"rec_moras";o.texto=i%5<3?"Ruda silvestre a la sombra de las palmeras.":"Un zarzal con moras pequeñas y muy dulces."});
}
