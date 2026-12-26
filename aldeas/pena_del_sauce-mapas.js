// Criaturas y mapas de Peña del Sauce. PROPUESTO. Los mapas se pueden cambiar con el Editor de mapas (mismos ids).
// Dibujos que faltan: cada especie nueva usa mientras tanto el de otra («como»); al llegar sus PNG (arte/monstruos/<id>_…) se usan solos.
{const{cerco,salida,salpica,pngProp,pon,fijo,campo,leer,picar,pescar}=UTIL_MAPA;
// ---------- criaturas ----------
Object.assign(ESPECIES,{
 cabra_risco:{nombre:"Cabra de risco",nivel:3,rango:"normal",vista:2,como:"jabali"},
 murcielago_cantera:{nombre:"Murciélago de cantera",nivel:8,rango:"esbirro",vista:5,vuela:1,como:"chupasangre"},
 lagarto_pizarra:{nombre:"Lagarto de pizarra",nivel:10,rango:"normal",vista:3,como:"serpiente"},
 golem_escombros:{nombre:"Gólem de escombros",nivel:12,rango:"elite",vista:2,lenta:1,como:"gargola"},
 abuela_pizarra:{nombre:"La Abuela Pizarra",nivel:20,rango:"jefe",vista:0,jefe:1,como:"escarbador"}});
Object.assign(FICHA,{
 cabra_risco:{altos:["vel","fue"],bajos:["mag","vol"],ataca:"fue",base:"Contundente",debil:{Perforante:1.5,Viento:.5},animal:1,
  habs:[{nombre:"Embestida cuesta abajo",p:13,t:"Contundente",est:["Aturdido",20]},{nombre:"Coz",p:12,t:"Contundente"}],mat:[["lana_risco","Lana de risco","piel"],["cuerno_risco","Cuerno de risco","colmillo"],["cencerro_enano","Cencerro enano","amuleto"]],extra:["leche_risco","Odre de leche","pocion"]},
 murcielago_cantera:{altos:["vel","des"],bajos:["vit"],ataca:"des",base:"Perforante",debil:{Fuego:1.5,Luz:1.5,Sombra:.5},animal:1,
  habs:[{nombre:"Mordisco",p:10,t:"Perforante",est:["Sangrado",25]},{nombre:"Chillido",est:["Confusión",35]}],mat:[["ala_murcielago","Ala de murciélago","ala"],["guano_seco","Guano seco","harapo"],["oido_plata","Oído de plata","gema"]]},
 lagarto_pizarra:{altos:["dff","des"],bajos:["mag"],ataca:"fue",base:"Cortante",debil:{Hielo:1.5,Contundente:1.5,Cortante:.5,Fuego:.5},animal:1,
  habs:[{nombre:"Coletazo",p:15,t:"Contundente"},{nombre:"Lomo afilado",p:14,t:"Cortante",est:["Sangrado",30]}],mat:[["escama_pizarra","Escama de pizarra","cuero"],["una_lagarto","Uña de lagarto","colmillo"],["ojo_pizarra","Ojo de pizarra","gema"]]},
 golem_escombros:{altos:["fue","dff"],bajos:["vel","int"],ataca:"fue",base:"Contundente",debil:{Contundente:1.5,Agua:1.5,Perforante:.5,Cortante:.5,Veneno:0},inmuneEst:["Veneno","Sangrado","Miedo"],ajuste:[.85,.85],
  habs:[{nombre:"Derrumbe",p:18,t:"Roca",est:["Aturdido",20]},{nombre:"Rehacerse",apoyo:1,cura:12,d:"Cura Poder 12 a sí mismo"}],mat:[["escombro_vivo","Escombro vivo","harapo"],["grapa_hierro","Grapa de hierro","maza"],["nucleo_golem","Núcleo de gólem","gema"]]},
 abuela_pizarra:{altos:["fue","dff","vit"],bajos:["vel"],ataca:"fue",base:"Contundente",debil:{Hielo:1.5,Contundente:1.5,Cortante:.5,Perforante:.5,Fuego:.5},inmuneEst:["Aturdido","Miedo"],ajuste:[.46,.55],
  llama:{esp:"lagarto_pizarra",n:2,umbral:.5,txt:"golpea el suelo con la cola: ¡dos lagartos salen de las grietas!"},
  habs:[{nombre:"Encogerse de hombros",p:24,t:"Roca",d:"Toda la gruta se mueve"},{nombre:"Coletazo ciego",p:16,t:"Contundente",est:["Aturdido",25]},{nombre:"Quejido hondo",est:["Miedo",50]},{nombre:"Las crías de la peña",info:1,d:"A media Vida llama a 2 lagartos de pizarra"}],
  mat:[["placa_abuela","Placa de la Abuela","cuero"],["espina_raiz","Astilla de raíz","colmillo"],["corazon_pizarra","Corazón de pizarra","gema"]]}});
Object.assign(GRUPO,{cabra_risco:[1,2],murcielago_cantera:[2,3],lagarto_pizarra:[1,2],golem_escombros:[1,1],abuela_pizarra:[1,1]});
Object.assign(TAM,{cabra_risco:2.8,murcielago_cantera:2.2,lagarto_pizarra:3,golem_escombros:4,abuela_pizarra:5});

// ---------- objetos ----------
Object.assign(PROP,{piedra_firmada:pngProp("piedra_firmada",PROP.lapida),grua_rota:pngProp("grua_rota",PROP.carro),zuncho:pngProp("zuncho",PROP.monolito),losa_campana:pngProp("losa_campana",PROP.monolito),raiz_grieta:pngProp("raiz_grieta",PROP.arbol_muerto),testigo_yeso:pngProp("testigo_yeso",PROP.roca),compuerta:pngProp("compuerta",PROP.cajas)});

// ---------- la aldea: tres alturas unidas por escaleras ----------
// cornisa = franja de roca que no se pasa; esc = columnas con escalera
const cornisa=(m,y,esc,x0=0,x1=39)=>{for(let x=x0;x<=x1;x++)if(!esc.includes(x)){m.suelo[y][x]="pared_piedra";m.suelo[y+1][x]="pared_piedra"}else{m.suelo[y][x]="piedra_int";m.suelo[y+1][x]="piedra_int"}};
MAPAS.ps_plaza=(()=>{const m=mapaVacio(40,30,"roca");m.nombre="Peña del Sauce";m.zona="ps_plaza";m.como="pueblo";m.fondo="faldas";
 salpica(m,"grava",221,.18);rect(m,"pasto",2,13,36,8);for(let x=0;x<40;x++)if(ruido(x,3,223)<.3)m.suelo[17][x]="flores";
 rect(m,"adoquin",12,12,16,9);rect(m,"adoquin",3,8,34,1);rect(m,"adoquin",3,20,34,1);rect(m,"adoquin",3,27,34,1);rect(m,"adoquin",19,20,2,10);rect(m,"adoquin",0,20,4,1);
 cornisa(m,9,[8,9,30,31]);cornisa(m,21,[19,20]);
 // la grieta: baja por el barrio alto hasta el sauce
 for(const[x,y]of[[20,0],[20,1],[19,2],[19,3],[20,4],[20,5],[19,6],[19,7],[20,8],[20,12],[19,13]])m.suelo[y][x]="mina";
 // barrio alto: el gremio, el templo y las casas en peligro
 edificio(m,"ps_gremio",3,7,7,5,{techo:"azul",pared:"piedra",letrero:"espada",puerta:3,chimenea:5},"Casa del Gremio");
 edificio(m,"ps_templo",31,7,6,6,{techo:"gris",pared:"piedra",letrero:"sol",puerta:3,campana:1},"Templo de Aurel");
 for(const[x,t]of[[12,"rojo"],[24,"paja"]])edificio(m,null,x,7,5,4,{techo:t,pared:t==="rojo"?"yeso":"madera",puerta:2});
 // el medio: sauce, taberna y herrería
 edificio(m,"ps_taberna",3,19,6,4,{techo:"rojo",letrero:"jarra",puerta:3,chimenea:1},"La Cabra Coja");
 edificio(m,"ps_herreria",31,19,5,4,{techo:"rojo",pared:"piedra",letrero:"yunque",puerta:2,chimenea:3,letreroLado:"izq"},"Forja Zuncho");
 alcorque(m,19,17);obj(m,"sauce",19,17,{solido:[[19,17],[20,17]],texto:"El Sauce de la Grieta. Creció en una rendija y abrió la peña en dos. Siete aros de hierro lo abrazan: uno por generación."});
 pon(m,"zuncho",[[17,18],[22,18]],(x,y,i)=>({...fijo(x,y),texto:i?"El zuncho más nuevo. En el hierro hay una fecha, 402, y una marca: Z.":"El primer zuncho, comido de óxido. Lleva una frase: «Cuando crezca, dadle sitio»."}));
 pon(m,"piedra_firmada",[[13,14],[26,14]],(x,y)=>({...fijo(x,y),texto:"El muro del rito: cientos de piedras del valle, cada una con un nombre. La tuya está arriba. Aún se ve limpia."}));
 obj(m,"losa_campana",14,18,{...fijo(14,18),texto:"La Losa del Refugio cuelga de dos cadenas. Al lado, un mazo más alto que Pocho."});
 // barrio bajo
 edificio(m,"ps_posada",4,26,7,4,{techo:"verde",letrero:"cama",puerta:3,chimenea:5},"El Descansillo");
 edificio(m,"ps_tienda",30,26,6,4,{techo:"azul",pared:"madera",letrero:"saco",puerta:2},"Tresruedas e Hija");
 for(const[x,t]of[[13,"paja"],[23,"rojo"]])edificio(m,null,x,26,5,4,{techo:t,pared:"madera",puerta:2});
 pon(m,"farol",[[11,8],[29,8],[12,12],[27,12],[18,24],[21,24]]);obj(m,"pozo",25,18);obj(m,"banco",16,14);obj(m,"banco",23,14);
 pon(m,"barril",[[9,19],[29,26]]);pon(m,"cajas",[[36,26],[37,19]]);obj(m,"yunque",30,19);obj(m,"lena",10,26);obj(m,"heno",10,18);obj(m,"puesto_mercado",24,20);
 obj(m,"cartel",22,28,{texto:"Sur: Terrazas de la Peña. Baje de lado y suba despacio."});obj(m,"cartel",3,18,{texto:"Oeste: Pinar del Viento. Si se le vuela el sombrero, no vaya detrás."});
 cerco(m,(x,y,i)=>i%3?["pino",{}]:["roca",{}],[[19,29],[20,29],[0,20]]);
 pon(m,"pino",[[37,13],[36,16],[37,24],[2,13]],fijo);
 m.salidas.push(salida(19,29,2,1,"terrazas_1",[20,1],"abajo"),salida(0,20,1,1,"pinar_1",[38,15],"izq"));for(const s of m.salidas)delete s.parte;
 m.npcs.push({id:"kili",x:16,y:19,dir:"abajo"},{id:"vera",x:24,y:16,dir:"izq"},{id:"pocho",x:15,y:16,dir:"abajo"});
 m.inicio=[20,19];return m})();

// ---------- interiores ----------
const dentro=UTIL_MAPA.dentro("ps_plaza");
dentro("ps_gremio","gremio","Casa del Gremio","piedra_int","piedra",[["mostrador",1,3,{w:4}],["libreria",9,1],["tablon_int",6,1,{texto:"Tablón de misiones"}],["mesa",8,5],["armero",10,7],["cajas",0,6],["ventana_int",3,1],["alfombra",5,5,{w:2,h:3}]],[{id:"fermin",x:2,y:2,dir:"abajo"},{id:"dorna",x:9,y:4,dir:"izq"}]);
dentro("ps_taberna","taberna","La Cabra Coja","madera","piedra",[["mostrador",1,3,{w:4}],["chimenea",9,1],["mesa",3,6],["mesa",7,5],["taburete",2,6],["taburete",5,6],["taburete",6,5],["taburete",9,5],["estante",6,1],["barril",0,2],["barril",5,2]],[{id:"tome",x:2,y:2,dir:"abajo"}]);
dentro("ps_posada","posada","El Descansillo","madera","piedra",[["mostrador",1,3,{w:3}],["cama",8,3],["cama",10,3],["estante",5,1],["alfombra",5,4,{w:2,h:4}],["ventana_int",9,1],["mesa",1,6]],[{id:"runa",x:2,y:2,dir:"abajo"}]);
dentro("ps_herreria","herreria","Forja Zuncho","piedra_int","piedra",[["forja",8,2],["yunque",7,5],["armero",1,2],["barril",0,6],["cajas",3,6],["barril",11,7],["zuncho",4,3,{solido:[[4,3]],texto:"Medio zuncho, sin cerrar. Alguien lo ha golpeado, lo ha mirado y lo ha vuelto a golpear."}]],[{id:"borin",x:6,y:5,dir:"der"}]);
dentro("ps_templo","templo","Templo de Aurel","piedra_int","piedra",[["altar",5,2],["banco_igl",2,5],["banco_igl",8,5],["banco_igl",2,6],["banco_igl",8,6],["ventana_int",2,1],["ventana_int",9,1],["mesa_alquimia",9,3],["barril",1,3,{texto:"Agua para el sauce. Hay cuatro regaderas. El árbol necesita una."}],["alfombra",6,3,{w:1,h:5}]],[{id:"hilda",x:6,y:3,dir:"abajo"}]);
dentro("ps_tienda","almacen","Tresruedas e Hija","madera","yeso",[["mostrador",4,3,{w:4}],["estante",0,1],["estante",9,1],["maniqui",10,3],["cajas",1,6],["telar",9,5],["cajas",10,7]],[{id:"nela",x:5,y:2,dir:"abajo"}]);

// ---------- Terrazas de la Peña (niveles 1-4) ----------
{const m=campo("terrazas_1","Terrazas de la Peña · Los Bancales","terrazas","llanos_1","pueblo");
 salpica(m,"flores",225,.05);for(const[y,s]of[[4,"trigo"],[12,"arado"],[20,"trigo"]]){rect(m,s,3,y,13,3);rect(m,s==="trigo"?"arado":"trigo",25,y,12,3)}
 rect(m,"tierra",20,0,2,30);cornisa(m,8,[20,21,6,7]);cornisa(m,16,[20,21,33,34]);cornisa(m,24,[20,21,10,11]);
 pon(m,"espantapajaros",[[9,6],[30,14]]);pon(m,"heno",[[17,5],[23,13],[18,21]]);obj(m,"carro",23,22);obj(m,"pozo",18,13);pon(m,"piedra_firmada",[[23,5],[17,14]],fijo);
 pon(m,"roca",[[18,3],[36,11],[4,27],[24,27]]);pon(m,"arbusto",[[23,3],[17,11],[24,11],[17,19],[35,19],[14,27],[30,27]]);
 cerco(m,(x,y,i)=>i%3?["pino",{}]:["arbusto",{}],[[20,0],[21,0],[20,29],[21,29]]);
 obj(m,"cartel",22,2,{texto:"Norte: Peña del Sauce. Sur: el valle bajo. Cada piedra de este muro la subió alguien. No se siente encima."});
 m.salidas.push(salida(20,0,2,1,"ps_plaza",[19,28],"arriba"),salida(20,29,2,1,"terrazas_2",[20,1],"abajo"));
 m.spawns=[{especie:"rata",area:[3,3,18,7],n:3},{especie:"rata",area:[23,10,37,15],n:2},{especie:"cabra_risco",area:[3,10,18,15],n:1},{especie:"cabra_risco",area:[23,18,37,23],n:2},{especie:"chupasangre",area:[3,3,37,27],n:2,noche:1}];m.inicio=[20,1]}
{const m=campo("terrazas_2","Terrazas de la Peña · La Acequia","terrazas","llanos_2","pueblo");
 salpica(m,"flores",227,.04);rect(m,"tierra",20,0,2,16);rect(m,"tierra",20,15,20,2);rect(m,"tierra",8,15,12,1);rect(m,"arena",11,3,4,25);rect(m,"agua",12,3,2,24);rect(m,"puente",11,15,4,1);for(let y=21;y<28;y++)for(let x=6;x<15;x++)if(((x-10.7)/4.2)**2+((y-24)/2.8)**2<1)m.suelo[y][x]="agua";rect(m,"trigo",26,4,10,4);rect(m,"arado",26,20,10,5);
 cornisa(m,10,[20,21,35,36],16);m.inicio=[20,1];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[5.5,6.5,4.3,3.6]],alto:64}],escaleras:[{x:6,y:9,w:2,h:3,dir:"n"}]});
 pon(m,"juncos",[[10,20],[6,24],[15,25],[10,6]]);pon(m,"nenufares",[[8,24],[12,25]]);pon(m,"piedra_firmada",[[6,8],[23,13],[30,18]],fijo);pon(m,"roca",[[4,5],[17,20],[37,9],[25,26]]);pon(m,"arbusto",[[5,12],[17,7],[23,19],[36,27],[18,26]]);pon(m,"roble",[[4,17],[30,12],[17,4]],fijo);
 cerco(m,(x,y,i)=>i%4?["arbusto",{}]:["pino",{}],[[20,0],[21,0],[39,15],[39,16]]);
 obj(m,"compuerta",16,24,fijo(16,24)); obj(m,"cartel",23,3,{texto:"Norte: los bancales y la Peña. Este: Cantera Vieja. El agua es de todos: cierre la compuerta."});
 m.salidas.push(salida(20,0,2,1,"terrazas_1",[20,28],"arriba"),salida(39,15,1,2,"cantera_1",[1,15],"der"));
 m.spawns=[{especie:"cabra_risco",area:[23,18,37,27],n:2},{especie:"lobo",area:[23,2,37,9],n:3},{especie:"jabali",area:[3,3,10,13],n:1},{especie:"lobo",area:[2,2,37,27],n:2,noche:1}];m.inicio=[20,1]}

// ---------- Pinar del Viento (niveles 4-9) ----------
{const m=campo("pinar_1","Pinar del Viento · Los Troncos Torcidos","pinar","bosque_1","bosque","hojarasca");
 salpica(m,"pasto",229,.12);rect(m,"sendero_bosque",0,15,40,1);rect(m,"sendero_bosque",18,0,2,16);
 m.inicio=[38,15];montana(m,{base:"hojarasca",capas:[{o:[[20,15,60,60]],alto:0},{o:[[29.8,4.5,4.7,4.6]],alto:70}],escaleras:[{x:29,y:8,w:2,h:3,dir:"n"}],huecos:[{o:[[12.3,22.8,1.8,1.1]],alto:90}]});
 pon(m,"pino",[[4,4],[8,6],[12,3],[14,9],[5,11],[10,12],[24,4],[28,7],[35,4],[36,9],[25,11],[31,12],[5,20],[9,24],[14,20],[17,26],[23,19],[27,24],[32,19],[36,24]],fijo);
 pon(m,"tronco_caido",[[21,8],[12,18],[29,21]]);pon(m,"tocon",[[16,5],[22,23]]);pon(m,"setas",[[7,8],[34,14],[19,21]]);pon(m,"roca",[[35,6],[4,25]]);obj(m,"tienda_campana",7,18);obj(m,"fogata",9,20);
 cerco(m,()=>["pino",{}],[[39,15],[18,0],[19,0]]);
 obj(m,"cartel",36,14,{texto:"Este: Peña del Sauce. Norte: la Cornisa. Aquí los pinos crecen torcidos para no caerse. Imítelos."});
 m.salidas.push(salida(39,15,1,1,"ps_plaza",[1,20],"der"),salida(18,0,2,1,"pinar_2",[18,28],"arriba"));
 m.spawns=[{especie:"lobo",area:[2,17,18,27],n:3},{especie:"cabra_risco",area:[21,17,37,27],n:2},{especie:"arana",area:[2,2,16,13],n:1},{especie:"serpiente",area:[21,2,37,13],n:2}];m.inicio=[38,15]}
{const m=campo("pinar_2","Pinar del Viento · La Cornisa","pinar","bosque_2","bosque","hojarasca");
 salpica(m,"roca",231,.1);rect(m,"sendero_bosque",18,0,2,30);
 // dos cornisas en curva cruzan el pinar; cada una se sube por dos escaleras y se baja también saltando
 m.inicio=[18,28];montana(m,{base:"hojarasca",capas:[{o:[[20,15,60,60]],alto:0},{o:[[7,8,11,10.3],[19,8,9,10.2],[32,8,12,10.8]],alto:84},{o:[[6,0,10,8],[18,0,9,8.2],[31,0,12,8.6]],alto:84}],escaleras:[{x:18,y:17,w:2,h:3,dir:"n"},{x:31,y:18,w:3,h:3,dir:"ne"},{x:18,y:7,w:2,h:3,dir:"n"},{x:5,y:7,w:3,h:3,dir:"no"}],saltos:[[8,3,1],[27,3,2]]});
 pon(m,"pino",[[4,4],[11,5],[25,4],[33,5],[5,13],[12,15],[24,13],[30,14],[36,12],[6,23],[13,26],[25,23],[34,25]],fijo);pon(m,"tronco_caido",[[14,12],[27,26]]);pon(m,"roca",[[9,12],[34,15],[22,4],[8,27]]);obj(m,"testigo_yeso",22,14,fijo(22,14));pon(m,"monolito",[[28,5]],fijo);
 cerco(m,(x,y,i)=>i%3?["pino",{}]:["roca",{}],[[18,29],[19,29],[18,0],[19,0]]);
 obj(m,"cartel",20,27,{texto:"Sur: el pinar. Norte: Cantera Vieja. El viento de la Cornisa no empuja: opina."});
 m.salidas.push(salida(18,29,2,1,"pinar_1",[18,1],"abajo"),salida(18,0,2,1,"cantera_1",[20,28],"arriba"));
 m.spawns=[{especie:"murcielago_cantera",area:[3,11,16,17],n:2},{especie:"arana",area:[21,20,37,27],n:2},{especie:"espinoso",area:[3,20,16,27],n:1},{especie:"huargo",area:[21,2,37,7],n:1,noche:1},{especie:"serpiente",area:[21,11,37,17],n:1}];m.inicio=[18,28]}

// ---------- Cantera Vieja (niveles 8-13): se llega por la acequia o por la cornisa ----------
{const m=campo("cantera_1","Cantera Vieja · El Tajo","cantera","faldas_1","faldas","roca");
 salpica(m,"grava",233,.3);rect(m,"tierra",0,15,21,1);rect(m,"tierra",20,0,2,30);rect(m,"agua",28,14,7,5);
 m.inicio=[1,15];montana(m,{base:"roca",capas:[{o:[[20,15,60,60]],alto:0},{o:[[7,10,12,11],[20,10,9,11.2],[27,10,7,10.4],[35,10,13,11.4]],alto:84},{o:[[21,1,8,9],[33,1,10,8.8]],alto:84}],escaleras:[{x:20,y:20,w:2,h:3,dir:"n"},{x:5,y:20,w:3,h:3,dir:"ne"},{x:33,y:20,w:2,h:3,dir:"n"},{x:20,y:9,w:2,h:3,dir:"n"},{x:32,y:9,w:3,h:3,dir:"no"}],saltos:[[11,3,1],[25,3,2]]});
 obj(m,"grua_rota",12,18,fijo(12,18));pon(m,"cajas",[[9,12],[24,18]]);pon(m,"vagoneta",[[16,12],[31,24]]);pon(m,"piedra_firmada",[[8,6],[25,6]],fijo);pon(m,"roca",[[5,5],[12,4],[27,4],[36,6],[6,12],[25,12],[14,25],[35,26]]);pon(m,"roca_grande",[[4,18],[36,11],[24,25]]);obj(m,"tienda_campana",7,26);
 cerco(m,()=>["roca",{}],[[0,15],[20,29],[21,29],[20,0],[21,0]]);
 obj(m,"cartel",2,14,{texto:"Oeste: la acequia y las terrazas. Sur: el pinar. Norte: las galerías. Cerrada desde el 398. Entre bajo su cuenta."});
 m.salidas.push(salida(0,15,1,1,"terrazas_2",[38,15],"izq"),salida(20,29,2,1,"pinar_2",[18,1],"abajo"),salida(20,0,2,1,"cantera_2",[20,28],"arriba"));
 m.spawns=[{especie:"lagarto_pizarra",area:[23,12,37,20],n:2},{especie:"lagarto_pizarra",area:[3,3,13,8],n:1},{especie:"murcielago_cantera",area:[3,23,18,27],n:2},{especie:"arpia",area:[23,2,37,8],n:1},{especie:"golem_escombros",area:[3,11,18,20],n:1}];m.inicio=[1,15]}
{const m=campo("cantera_2","Cantera Vieja · Las Galerías","cantera","mina_1","mina","pared_mina");
 rect(m,"mina",18,20,4,10);rect(m,"mina",5,14,30,7);rect(m,"mina",5,4,8,11);rect(m,"mina",27,4,8,11);rect(m,"mina",16,2,8,8);rect(m,"mina",12,5,16,3);rect(m,"mina",18,0,4,3);
 pon(m,"antorcha",[[18,22],[21,22],[6,15],[33,15],[17,3],[22,3]]);pon(m,"testigo_yeso",[[8,8],[16,16]],fijo);pon(m,"raiz_grieta",[[31,7],[24,15]],(x,y)=>({...fijo(x,y),texto:"Una raíz gruesa como un barril atraviesa el techo y baja. El sauce está ahí arriba, a cien pasos."}));
 pon(m,"roca",[[10,12],[29,12],[13,18],[27,18]]);pon(m,"vagoneta",[[7,18]]);obj(m,"cofre",33,6);obj(m,"cajas",6,5);
 m.salidas.push(salida(18,29,4,1,"cantera_1",[20,1],"abajo"),salida(18,0,4,1,"gruta_1",[20,28],"arriba"));
 m.spawns=[{especie:"golem_escombros",area:[27,4,34,19],n:1},{especie:"golem_escombros",area:[5,14,16,20],n:1},{especie:"murcielago_cantera",area:[5,4,12,13],n:3},{especie:"gargola",area:[16,3,23,9],n:1}];m.inicio=[20,28]}

// ---------- Gruta marina (niveles 14-20) ----------
{const m=campo("gruta_1","Gruta marina · Donde baja la acequia","gruta","mina_2","mina","pared_mina");
 for(let y=2;y<28;y++)for(let x=2;x<38;x++)if((x-20)**2/300+(y-14)**2/140<1)m.suelo[y][x]="arena";rect(m,"mina",18,24,4,6);rect(m,"mina",18,0,4,6);
 rect(m,"agua",6,11,9,7);rect(m,"agua",26,8,8,5);rect(m,"agua",15,14,3,2);
 pon(m,"antorcha",[[18,26],[21,26]]);pon(m,"roca_rio",[[16,18],[25,15],[28,20]]);pon(m,"raiz_grieta",[[12,7],[27,21]],fijo);pon(m,"redes",[[14,20]]);obj(m,"bote",24,10);pon(m,"roca",[[23,6],[10,21],[31,16]]);
 m.salidas.push(salida(18,29,4,1,"cantera_2",[20,1],"abajo"),salida(18,0,4,1,"gruta_2",[20,28],"arriba"));
 m.spawns=[{especie:"cangrejo",area:[8,18,18,24],n:3},{especie:"ahogado",area:[22,14,33,22],n:2},{especie:"gargola",area:[9,5,17,10],n:1},{especie:"golem_escombros",area:[23,4,33,20],n:1}];m.inicio=[20,28]}
{const m=campo("gruta_2","Gruta marina · Bajo la Peña","gruta","mina_2","mina","pared_mina");
 rect(m,"mina",18,20,4,10);for(let y=0;y<30;y++)for(let x=0;x<40;x++)if((x-20)**2/210+(y-12)**2/80<1)m.suelo[y][x]="arena";rect(m,"agua",8,14,5,3);rect(m,"agua",27,14,5,3);
 pon(m,"raiz_grieta",[[13,8],[27,8],[20,5]],(x,y)=>({...fijo(x,y),texto:"La raíz llega hasta aquí y se clava entre las placas de algo que respiraba. Está mojada de agua salada y de otra cosa."}));pon(m,"antorcha",[[18,22],[21,22]]);pon(m,"roca_rio",[[10,11],[30,11]]);pon(m,"monolito",[[24,6]],fijo);
 m.salidas.push(salida(18,29,4,1,"gruta_1",[20,1],"abajo"));
 m.spawns=[{especie:"lagarto_pizarra",area:[9,8,15,13],n:2},{especie:"ahogado",area:[25,9,31,13],n:1},{especie:"abuela_pizarra",area:[20,9,20,9],n:1,jefe:1}];m.inicio=[20,28]}

// ---------- lo que se puede leer o recoger ----------
const FIRMA="Una piedra con una firma de familia. Aquí nadie pone su nombre en la puerta: lo pone en la roca.";
leer("terrazas_1",{piedra_firmada:FIRMA,espantapajaros:"Un espantapájaros con barba postiza. Las cabras le han comido media."});leer("terrazas_2",{piedra_firmada:FIRMA});leer("cantera_1",{piedra_firmada:"Una piedra a medio firmar. Quien la empezó no volvió al día siguiente."});
leer("pinar_2",{monolito:"Un mojón enano. «Hasta aquí llega la Peña. El viento empieza aquí.»"});leer("cantera_2",{testigo_yeso:"Un testigo de yeso cruza la grieta. Está partido por la mitad."});
leer("gruta_1",{raiz_grieta:"La raíz sale del techo y vuelve a meterse en la arena. Busca agua. La ha encontrado."});leer("gruta_2",{monolito:"Alguien talló aquí una figura baja y ancha, dormida, con la peña entera encima de la espalda."});
pescar(["terrazas_2"],"juncos","Agua quieta junto a la acequia.");pescar(["gruta_1"],"redes","Agua oscura y salada. Algo tira de las redes viejas.");picar(["pinar_2","cantera_1","cantera_2","gruta_1"]);
MAPAS.terrazas_1.objs.filter(o=>o.tipo==="arbusto"&&o.x>2&&o.x<37&&o.y>2&&o.y<28).forEach((o,i)=>{o.usar=i%5<3?"rec_moras":"rec_ruda";o.texto=i%5<3?"Zarzas con moras maduras entre las piedras del muro.":"Entre las piedras crece ruda silvestre."});
}
