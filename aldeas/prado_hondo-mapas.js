// Criaturas y mapas de Prado Hondo. PROPUESTO. Los mapas se pueden cambiar con el Editor de mapas (mismos ids).
// Dibujos que faltan: cada especie nueva usa mientras tanto el de otra («como»); al llegar sus PNG (arte/monstruos/<id>_…) se usan solos.
{const{cerco,arboles,salida,zonaN,arboleda,salpica,pngProp}=UTIL_MAPA;
// ---------- criaturas ----------
Object.assign(ESPECIES,{
 uro:{nombre:"Uro bravo",nivel:3,rango:"normal",vista:2,como:"jabali"},
 cuatrero:{nombre:"Cuatrero",nivel:6,rango:"normal",vista:4,como:"contrabandista"},
 buitre:{nombre:"Buitre carroñero",nivel:8,rango:"normal",vista:5,vuela:1,como:"arpia"},
 esqueleto_jinete:{nombre:"Esqueleto de jinete",nivel:12,rango:"esbirro",vista:3,como:"catorce"},
 jinete:{nombre:"El Jinete sin Riendas",nivel:18,rango:"jefe",vista:0,jefe:1,como:"ahogado"}});
Object.assign(FICHA,{
 uro:{altos:["fue","vit"],bajos:["des","int"],ataca:"fue",base:"Contundente",debil:{Perforante:1.5,Contundente:.5},animal:1,
  habs:[{nombre:"Topetazo",p:12,t:"Contundente",est:["Aturdido",25]},{nombre:"Cornada",p:15,t:"Perforante"}],mat:[["cuero_uro","Cuero de uro","cuero"],["cuerno_uro","Cuerno de uro","colmillo"],["cencerro_viejo","Cencerro viejo","amuleto"]],extra:["carne_uro","Carne de uro","carne"]},
 cuatrero:{altos:["des","vel"],ajuste:[.9,.9],ataca:"des",base:"Cortante",debil:{},humano:1,
  habs:[{nombre:"Lazo",est:["Enredado",50]},{nombre:"Tajo al paso",p:15,t:"Cortante"}],mat:[["lazo_crin","Lazo de crin","harapo"],["hierro_marcar","Hierro de marcar","maza"],["hebilla_plata","Hebilla de plata","amuleto"]]},
 buitre:{altos:["vel","vit"],bajos:["mag"],ataca:"des",base:"Perforante",debil:{Rayo:1.5,Perforante:1.5,Necrótico:.5},animal:1,
  habs:[{nombre:"Picotazo",p:12,t:"Perforante",est:["Sangrado",30]},{nombre:"Batir de alas",p:8,t:"Viento",est:["Ceguera",30]}],mat:[["pluma_buitre","Pluma de buitre","ala"],["garra_buitre","Garra de buitre","colmillo"],["piedra_buche","Piedra de buche","gema"]]},
 esqueleto_jinete:{altos:["des","vol"],bajos:["mag"],ataca:"fue",base:"Perforante",debil:{Luz:1.5,Contundente:1.5,Perforante:.5,Necrótico:0},inmuneEst:["Veneno","Sangrado","Sueño"],
  habs:[{nombre:"Lanzada",p:15,t:"Perforante"},{nombre:"Galope vacío",p:10,t:"Necrótico",est:["Miedo",30]}],mat:[["hueso_jinete","Hueso de jinete","harapo"],["estribo_viejo","Estribo viejo","amuleto"],["bocado_bronce","Bocado de bronce","gema"]]},
 jinete:{altos:["fue","vel","vol"],ataca:"fue",base:"Perforante",debil:{Luz:1.5,Contundente:1.5,Perforante:.5,Necrótico:0,Sombra:.5},inmuneEst:["Veneno","Sangrado","Sueño"],ajuste:[.65,.6],
  llama:{esp:"esqueleto_jinete",n:2,umbral:.5,txt:"golpea la piedra con el casco: ¡dos jinetes se levantan de sus nichos!"},
  habs:[{nombre:"Carga sin riendas",p:25,t:"Perforante"},{nombre:"Coz de sombra",p:15,t:"Necrótico",est:["Aturdido",25]},{nombre:"Relincho hueco",est:["Miedo",60]},{nombre:"Los que cabalgaban con él",info:1,d:"A media Vida llama a 2 esqueletos de jinete"}],
  mat:[["crin_negra","Crin negra","piel"],["espuela_rota","Espuela rota","colmillo"],["brida_vacia","Brida vacía","amuleto"]]}});
Object.assign(GRUPO,{uro:[1,1],cuatrero:[2,3],buitre:[1,2],esqueleto_jinete:[2,3],jinete:[1,1]});
Object.assign(TAM,{uro:3.6,cuatrero:3,buitre:2.8,esqueleto_jinete:3.2,jinete:4.6});

// ---------- objetos ----------
// Yegua por código (dibujo de respaldo): arte/objetos/obj_yegua_<v>.png la sustituye. v: 0 castaña, 1 torda, 2 blanca.
const yegua=v=>{const c=["#8a5230","#7c7d84","#e9e4d8"][v]||"#8a5230",P=rampa(c),K=rampa(["#3a2418","#3c3d44","#cfc8b8"][v]||"#3a2418"),t=new Lienzo(110,96);
 const e=1.35,ca=(a,b,c,d,r,q)=>caps(a*e,b*e,c*e,d*e,r*e,q*e);
 for(const[x,z]of[[22,1],[50,1],[28,2],[56,2]])t.forma(ca(x,44,x,66,3.4,2.4),z===1?K:P,z);
 t.forma(ca(12,34,8,54,3,1.6),K,1);t.forma(elip(38*e,36*e,24*e,12*e),P,3);t.forma(ca(56,32,65,16,8,5),P,4);t.forma(ca(65,14,75,22,5,3.4),P,5);
 t.forma(ca(54,26,62,9,3,2.4),K,6);t.forma(ca(63,9,64,5,2,1),P,6);for(const[x,y]of[[90,19],[91,19],[90,20],[91,20]])t.pon(x,y,K,0,9);return{px:t.contorno(),ox:-11,oy:-18}};
Object.assign(PROP,{yegua:()=>yegua(0),yegua_torda:()=>yegua(1),yegua_blanca:()=>yegua(2),tumulo:pngProp("tumulo",PROP.monolito),muro_nichos:pngProp("muro_nichos",PROP.lapida),entrada_catacumba:pngProp("entrada_catacumba",PROP.entrada_mina,{dx:16,dy:2})});
for(const k of["yegua","yegua_torda","yegua_blanca"])PROP[k]=pngProp(k,PROP[k]);
const pon=(m,tipo,l,f)=>l.forEach(([x,y],i)=>obj(m,tipo,x,y,f?f(x,y,i):{})),fijo=(x,y)=>({solido:[[x,y]]});

// ---------- la aldea: un corral donde otros pueblos ponen la plaza ----------
MAPAS.ph_plaza=(()=>{const m=mapaVacio(40,30);m.nombre="Prado Hondo";m.zona="ph_plaza";m.como="pueblo";m.fondo="pueblo";
 for(let y=0;y<30;y++)for(let x=0;x<40;x++)if(ruido(x,y,121)<.05)m.suelo[y][x]="flores";
 rect(m,"adoquin",13,17,14,6);rect(m,"tierra",19,0,2,6);rect(m,"tierra",3,5,34,2);rect(m,"tierra",11,6,2,23);rect(m,"tierra",27,6,2,23);
 rect(m,"tierra",0,13,12,1);rect(m,"tierra",28,13,12,1);rect(m,"tierra",3,21,9,1);rect(m,"tierra",28,21,9,1);rect(m,"tierra",3,28,34,1);rect(m,"tierra",19,23,2,7);
 rect(m,"arado",15,9,10,6);
 edificio(m,"ph_gremio",4,12,7,5,{techo:"azul",pared:"piedra",letrero:"espada",puerta:3,chimenea:5},"Casa del Gremio");
 edificio(m,"ph_templo",30,12,6,6,{techo:"gris",pared:"piedra",letrero:"sol",puerta:3,campana:1},"Templo de Aurel");
 edificio(m,"ph_taberna",4,20,6,4,{techo:"rojo",letrero:"jarra",puerta:3,chimenea:1},"La Espuela");
 edificio(m,"ph_herreria",30,20,5,4,{techo:"rojo",pared:"piedra",letrero:"yunque",puerta:2,chimenea:3,letreroLado:"izq"},"Herrería Clavijo");
 edificio(m,"ph_posada",3,27,7,4,{techo:"verde",letrero:"cama",puerta:3,chimenea:5},"El Relevo");
 edificio(m,"ph_tienda",30,27,6,4,{techo:"azul",pared:"madera",letrero:"saco",puerta:2},"Casa Trébol");
 for(const[x,y,t]of[[7,4,"paja"],[29,4,"paja"],[14,27,"paja"],[22,27,"rojo"]])edificio(m,null,x,y,5,4,{techo:t,pared:"madera",puerta:2});
 // corral: valla alrededor y hueco al sur
 for(let x=14;x<26;x++){obj(m,"valla_h",x,8);if(x<19||x>20)obj(m,"valla_h",x,15)}for(let y=9;y<15;y++){obj(m,"valla_v",14,y);obj(m,"valla_v",25,y)}
 obj(m,"yegua",17,11,fijo(17,11));obj(m,"yegua_torda",21,10,fijo(21,10));obj(m,"yegua",22,13,fijo(22,13));obj(m,"heno",16,14);obj(m,"heno",24,10);
 alcorque(m,18,20);obj(m,"sauce",19,20,{solido:[[19,20],[20,20]],texto:"El Sauce del Viento. Todas sus ramas miran al sureste, y de cada una cuelgan cintas: una por cada niño nacido en Prado Hondo."});
 pon(m,"farol",[[13,17],[26,17],[13,22],[26,22]]);obj(m,"pozo",15,19);obj(m,"banco",23,22);obj(m,"banco",16,22);
 obj(m,"carro",36,16);obj(m,"yunque",35,20);pon(m,"barril",[[10,20],[2,27]]);obj(m,"cajas",36,27);obj(m,"heno",36,21);obj(m,"puesto_mercado",22,18);
 obj(m,"cartel",18,3,{texto:"Norte: Dehesa de las Yeguas. Más allá, las Colinas de los Túmulos."});obj(m,"cartel",37,12,{texto:"Este: Cañada del Carrizo. También se llega a las colinas siguiendo el arroyo."});
 obj(m,"cartel",18,25,{texto:"Prado Hondo da la bienvenida a la feria de otoño. Ate bien su montura. Ate bien su bolsa."});
 cerco(m,(x,y,i)=>i%4?["arbusto",{}]:["arbol",{v:i%3}],[[19,0],[20,0],[39,13],[0,13],[19,29],[20,29]]);
 pon(m,"arbol",[[3,8],[37,8],[25,3],[15,3],[2,17],[37,23]],(x,y,i)=>({v:i%3}));
 m.salidas.push(salida(19,0,2,1,"dehesa_1",[20,28],"arriba"),salida(39,13,1,1,"carrizo_1",[1,15],"der"));for(const s of m.salidas)delete s.parte;
 m.salidas.push({x:0,y:13,w:1,h:1,cerrada:"El camino del oeste sale de las praderas. De momento nadie lo recorre hasta que pase la feria."},{x:19,y:29,w:2,h:1,cerrada:"El camino del sur baja hacia tierras de otros. De momento nadie lo recorre hasta que pase la feria."});
 m.npcs.push({id:"milo",x:17,y:21,dir:"abajo"},{id:"jara",x:23,y:17,dir:"izq"},{id:"osric",x:29,y:14,dir:"izq"});
 m.inicio=[20,22];return m})();

// ---------- interiores ----------
const dentro=(id,como,nombre,suelo,pared,cosas,npcs)=>{const m=interior(id,nombre,suelo,pared,cosas,npcs);m.fuera="ph_plaza";m.como=como;MAPAS[id]=m};
dentro("ph_gremio","gremio","Casa del Gremio","madera","piedra",[["mostrador",1,3,{w:4}],["libreria",9,1],["tablon_int",6,1,{texto:"Tablón de misiones"}],["mesa",8,5],["armero",10,7],["ventana_int",3,1],["alfombra",5,5,{w:2,h:3}]],[{id:"beltran",x:2,y:2,dir:"abajo"},{id:"aldara",x:9,y:4,dir:"izq"}]);
dentro("ph_taberna","taberna","La Espuela","madera","yeso",[["mostrador",1,3,{w:4}],["chimenea",9,1],["mesa",3,6],["mesa",7,5],["taburete",2,6],["taburete",5,6],["taburete",6,5],["taburete",9,5],["sacos",0,2],["barril",5,2],["ventana_int",7,1]],[{id:"tilda",x:2,y:2,dir:"abajo"}]);
dentro("ph_posada","posada","El Relevo","madera","yeso",[["mostrador",1,3,{w:3}],["cama",8,3],["cama",10,3],["telar",5,2],["alfombra",5,4,{w:2,h:4}],["ventana_int",9,1],["heno",0,6]],[{id:"rosalba",x:2,y:2,dir:"abajo"}]);
dentro("ph_herreria","herreria","Herrería Clavijo","piedra_int","piedra",[["forja",8,2],["yunque",7,5],["armero",1,2],["heno",0,6],["cajas",3,6],["barril",11,7]],[{id:"gaspar",x:6,y:5,dir:"der"}]);
dentro("ph_templo","templo","Templo de Aurel","piedra_int","piedra",[["altar",5,2],["banco_igl",2,5],["banco_igl",8,5],["banco_igl",2,6],["banco_igl",8,6],["ventana_int",2,1],["ventana_int",9,1],["mesa_alquimia",9,3],["alfombra",6,3,{w:1,h:5}],["cartel",1,3,{texto:"En el muro, los nombres de todos los jinetes enterrados en las colinas, cada uno junto al de su caballo. Uno de los más viejos está rascado: solo se lee el del caballo."}]],[{id:"lino",x:6,y:3,dir:"abajo"}]);
dentro("ph_tienda","almacen","Casa Trébol","madera","yeso",[["mostrador",4,3,{w:4}],["estante",0,1],["estante",9,1],["maniqui",10,3],["cajas",1,6],["cajas",10,6],["sacos",2,4]],[{id:"quico",x:5,y:2,dir:"abajo"}]);

// ---------- Dehesa de las Yeguas (niveles 1-4) ----------
const campo=(id,nombre,zona,como,fondo,suelo="pasto")=>{const m=zonaN(mapaVacio(40,30,suelo),zona,fondo);m.nombre=nombre;m.como=como;return MAPAS[id]=m};
{const m=campo("dehesa_1","Dehesa de las Yeguas · La Majada","dehesa","llanos_1","pueblo");
 salpica(m,"flores",131,.06);rect(m,"tierra",20,0,2,30);rect(m,"tierra",9,15,11,1);rect(m,"agua",28,18,6,4);rect(m,"arena",27,22,8,1);m.inicio=[20,28];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[34,3.2,5,3.8]],alto:60}],escaleras:[{x:33,y:6,w:2,h:3,dir:"n"}]});
 edificio(m,null,6,13,5,4,{techo:"paja",pared:"madera",puerta:2});
 for(let x=4;x<18;x++)if(x!==13)obj(m,"valla_h",x,24);pon(m,"yegua",[[25,8],[31,11]],fijo);obj(m,"yegua_torda",28,6,fijo(28,6));
 pon(m,"heno",[[12,13],[14,14],[5,20]]);obj(m,"carro",15,18);obj(m,"fogata",9,18);
 pon(m,"roble",[[5,5],[12,8],[34,4],[35,15],[25,25],[33,26]],fijo);pon(m,"roca",[[16,4],[36,9],[8,27]]);pon(m,"arbusto",[[24,13],[17,10],[30,24]]);
 obj(m,"espantapajaros",13,21);
 cerco(m,arboles,[[20,29],[21,29],[20,0],[21,0]]);
 obj(m,"cartel",22,27,{texto:"Sur: Prado Hondo. Norte: las Encinas Solas. Cierre la cancela. Sí, usted."});
 m.salidas.push(salida(20,29,2,1,"ph_plaza",[19,1],"abajo"),salida(20,0,2,1,"dehesa_2",[20,28],"arriba"));
 m.spawns=[{especie:"rata",area:[3,16,18,23],n:3},{especie:"rata",area:[23,2,37,12],n:2},{especie:"jabali",area:[23,13,37,27],n:2},{especie:"chupasangre",area:[3,3,37,27],n:2,noche:1}];m.inicio=[20,28]}
{const m=campo("dehesa_2","Dehesa de las Yeguas · Encinas Solas","dehesa","llanos_2","pueblo");
 salpica(m,"flores",133,.04);for(let y=0;y<13;y++)for(let x=22;x<40;x++)if((((x-28)/5.5)**2+((y-3)/9)**2<.9||((x-35)/8)**2+((y-3)/9.4)**2<.95)&&ruido(x>>2,y>>2,135)<.6)m.suelo[y][x]="colina";
 rect(m,"tierra",20,0,2,30);rect(m,"tierra",8,9,12,1);rect(m,"tierra",22,20,8,1);
 m.inicio=[20,28];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[28,3,5.5,9],[35,3,8,9.4]],alto:84}],escaleras:[{x:27,y:11,w:2,h:3,dir:"n"},{x:35,y:11,w:3,h:3,dir:"ne"}],saltos:[[30,3]]});
 pon(m,"roble",[[5,5],[8,14],[12,4],[4,20],[14,22],[27,8],[33,14],[35,24],[26,25],[31,5]],fijo);pon(m,"roca",[[16,13],[24,4],[36,9],[10,26]]);pon(m,"tocon",[[13,17],[29,16]]);
 obj(m,"yegua_blanca",6,10,{...fijo(6,10),texto:"La yegua blanca levanta la cabeza. No huye. Tampoco se acerca. Te mira como quien espera una respuesta."});obj(m,"valla_h",9,11);obj(m,"valla_h",10,11);obj(m,"valla_h",11,11);
 obj(m,"carro",30,20);
 cerco(m,arboles,[[20,29],[21,29],[20,0],[21,0]]);
 obj(m,"cartel",22,27,{texto:"Sur: la Majada. Norte: Colinas de los Túmulos. Se ruega no levantar la voz ni las piedras."});
 m.salidas.push(salida(20,29,2,1,"dehesa_1",[20,1],"abajo"),salida(20,0,2,1,"tumulos_1",[20,28],"arriba"));
 m.spawns=[{especie:"uro",area:[23,2,37,13],n:2},{especie:"uro",area:[23,21,37,27],n:1},{especie:"lobo",area:[2,2,18,8],n:3},{especie:"jabali",area:[2,15,18,27],n:2},{especie:"lobo",area:[2,2,37,27],n:2,noche:1}];m.inicio=[20,28]}

// ---------- Cañada del Carrizo (niveles 4-8) ----------
{const m=campo("carrizo_1","Cañada del Carrizo · El Vado de los Rebaños","carrizo","ribera_1","ribera");
 for(let y=0;y<30;y++)for(let x=0;x<40;x++)if(ruido(x>>1,y>>1,137)<.1)m.suelo[y][x]="barro";for(let y=0;y<30;y++){const x=15+Math.round(Math.sin(y/4)*2);rect(m,"arena",x-1,y,7,1);rect(m,"agua",x,y,5,1)}
 rect(m,"tierra",0,15,12,1);rect(m,"puente",12,15,10,1);rect(m,"tierra",22,15,18,1);m.inicio=[1,15];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[31,3.5,5.5,3.4]],alto:60}],escaleras:[{x:33,y:5,w:2,h:3,dir:"n"}]});
 pon(m,"juncos",[[10,4],[11,8],[10,21],[11,25],[23,5],[24,10],[22,20],[24,24],[21,27]]);pon(m,"nenufares",[[16,7],[17,22]]);
 pon(m,"arbol",[[5,5],[30,4],[34,10],[29,24],[35,21],[4,24]],(x,y,i)=>({v:i%3,solido:[[x,y]]}));pon(m,"roca",[[7,11],[27,9],[32,18]]);obj(m,"redes",25,13);obj(m,"cepo",28,19);
 cerco(m,(x,y,i)=>i%3?["arbusto",{}]:["pino",{}],[[0,15],[39,15]]);
 obj(m,"cartel",2,14,{texto:"Oeste: Prado Hondo. Este: el Carrizal Hondo. Si ve jinetes sin marca en la silla, dé la vuelta."});
 m.salidas.push(salida(0,15,1,1,"ph_plaza",[38,13],"izq"),salida(39,15,1,1,"carrizo_2",[1,15],"der"));
 m.spawns=[{especie:"serpiente",area:[2,2,11,13],n:2},{especie:"serpiente",area:[23,17,37,27],n:2},{especie:"sapo",area:[2,17,11,27],n:2},{especie:"cuatrero",area:[26,2,37,12],n:1}];m.inicio=[1,15]}
{const m=campo("carrizo_2","Cañada del Carrizo · Carrizal Hondo","carrizo","ribera_2","ribera");
 for(let y=0;y<30;y++)for(let x=0;x<40;x++)if(ruido(x>>2,y>>1,139)<.35)m.suelo[y][x]="barro";rect(m,"agua",5,20,8,6);rect(m,"tierra",0,15,21,1);rect(m,"tierra",20,0,2,16);rect(m,"tierra",22,12,8,1);rect(m,"tierra",28,6,9,10);
 pon(m,"juncos",[[4,4],[7,6],[10,4],[13,8],[4,10],[9,11],[14,19],[17,22],[13,26],[4,18],[24,20],[27,24],[33,21]]);pon(m,"nenufares",[[7,22],[10,24]]);
 pon(m,"arbol_muerto",[[16,5],[25,4],[36,25],[17,26]],fijo);
 // campamento de los cuatreros
 obj(m,"tienda_campana",29,8);obj(m,"tienda_campana",34,8);obj(m,"fogata",32,11);pon(m,"cajas",[[36,12]]);pon(m,"barril",[[28,14],[36,15]]);for(let x=29;x<36;x++)if(x<31||x>32)obj(m,"valla_h",x,17);obj(m,"yegua",30,15,fijo(30,15));obj(m,"yegua_torda",34,14,fijo(34,14));
 cerco(m,(x,y,i)=>i%3?["pino",{}]:["arbusto",{}],[[0,15],[20,0],[21,0]]);
 obj(m,"cartel",18,13,{texto:"Alguien ha tachado el nombre del camino. Debajo se lee: «Norte: las colinas. Vete a otra parte.»"});
 m.salidas.push(salida(0,15,1,1,"carrizo_1",[38,15],"izq"),salida(20,0,2,1,"tumulos_1",[36,27],"arriba"));
 m.spawns=[{especie:"cuatrero",area:[28,6,36,16],n:3},{especie:"cuatrero",area:[23,18,37,27],n:1},{especie:"serpiente",area:[2,2,18,13],n:2},{especie:"buitre",area:[2,17,20,27],n:1}];m.inicio=[1,15]}

// ---------- Colinas de los Túmulos (niveles 8-13): se llega por el norte de la dehesa o por la cañada ----------
{const m=campo("tumulos_1","Colinas de los Túmulos · Los Nombres","tumulos","faldas_1","faldas");
 for(let y=0;y<30;y++)for(let x=0;x<40;x++)if(ruido(x>>2,y>>2,141)<.35)m.suelo[y][x]="colina";else if(ruido(x>>2,y>>1,143)<.4)m.suelo[y][x]="hierba_seca";
 rect(m,"tierra",20,0,2,30);rect(m,"tierra",22,22,15,1);rect(m,"tierra",36,22,2,8);rect(m,"tierra",8,12,12,1);rect(m,"tierra",22,8,9,1);
 m.inicio=[20,28];montana(m,{base:"colina",capas:[{o:[[20,15,60,60]],alto:0},{o:[[35,4,4.6,3.3],[9,3.4,5.8,3.4],[6.3,21.8,4.4,2.3]],alto:70}],escaleras:[{x:34,y:6,w:2,h:3,dir:"n"},{x:10,y:6,w:2,h:3,dir:"n"},{x:6,y:23,w:2,h:3,dir:"n"}]});
 pon(m,"tumulo",[[8,10],[13,9],[5,18],[12,19],[28,6],[33,10],[30,17]],fijo);pon(m,"lapida",[[9,13],[14,13],[6,21],[13,22],[29,9],[34,13],[31,20]],fijo);
 pon(m,"arbol_muerto",[[17,5],[25,14],[4,26],[27,26]],fijo);pon(m,"roca",[[16,16],[24,4],[35,4],[10,26]]);
 cerco(m,(x,y,i)=>i%3?["roca",{}]:["pino",{}],[[20,29],[21,29],[36,29],[37,29],[20,0],[21,0]]);
 obj(m,"cartel",22,27,{texto:"Sur: la dehesa. Sureste: la cañada. Norte: el Alto de los Primeros. Quien pase, que diga un nombre."});
 m.salidas.push(salida(20,29,2,1,"dehesa_2",[20,1],"abajo"),salida(36,29,2,1,"carrizo_2",[20,1],"abajo"),salida(20,0,2,1,"tumulos_2",[20,28],"arriba"));
 m.spawns=[{especie:"buitre",area:[3,3,18,16],n:2},{especie:"buitre",area:[24,3,37,20],n:1},{especie:"espinoso",area:[3,15,18,27],n:2},{especie:"huargo",area:[23,10,37,20],n:1},{especie:"esqueleto_jinete",area:[3,3,37,20],n:2,noche:1}];m.inicio=[20,28]}
{const m=campo("tumulos_2","Colinas de los Túmulos · Alto de los Primeros","tumulos","faldas_2","faldas","hierba_seca");
 salpica(m,"grava",145,.15);for(let y=3;y<30;y++)for(let x=0;x<40;x++)if(ruido(x>>2,y>>2,147)<.3)m.suelo[y][x]="colina";rect(m,"risco",0,0,40,3);rect(m,"tierra",20,0,2,30);rect(m,"tierra",9,14,11,1);rect(m,"tierra",22,18,9,1);
 m.inicio=[20,28];montana(m,{base:"hierba_seca",capas:[{o:[[20,15,60,60]],alto:0},{o:[[9,14,13,11.3],[21,14,9,11.4],[33,14,12,11.5]],alto:84},{o:[[7,0,10,5.4],[20.5,0,8,5.5],[34,0,11,5.6]],alto:84}],escaleras:[{x:20,y:24,w:2,h:3,dir:"n"},{x:8,y:24,w:3,h:3,dir:"ne"},{x:32,y:24,w:3,h:3,dir:"no"},{x:20,y:4,w:2,h:3,dir:"n"},{x:32,y:4,w:2,h:3,dir:"n"}],saltos:[[28,3,1],[10,3,2]]});
 pon(m,"tumulo",[[9,12],[6,20],[14,23],[31,16],[28,8],[34,23]],fijo);pon(m,"lapida",[[10,15],[7,23],[32,19],[29,11]],fijo);pon(m,"monolito",[[17,7],[24,7]],fijo);pon(m,"arbol_muerto",[[4,8],[36,12],[26,22]],fijo);
 cerco(m,(x,y,i)=>i%2?["roca",{}]:["arbol_muerto",fijo(x,y)],[[20,29],[21,29]].concat(Array.from({length:40},(_,x)=>[x,0])));
 obj(m,"entrada_catacumba",20,2,{solido:[[19,2],[22,2]],orden:1.5,texto:"Una boca de piedra tallada con cascos. El aire que sale huele a cuero viejo."});pon(m,"antorcha",[[19,3],[22,3]]);
 obj(m,"farol",12,16);
 obj(m,"cartel",23,4,{texto:"Catacumbas de la llanura. Aquí descansan los que enseñaron a montar a tus abuelos. Entra a pie."});
 m.salidas.push(salida(20,29,2,1,"tumulos_1",[20,1],"abajo"),{...salida(20,1,2,1,"catacumba_1",[20,28],"arriba"),arco:1});m.suelo[0][20]=m.suelo[0][21]="risco";rect(m,"boca",20,1,2,2);
 m.spawns=[{especie:"esqueleto_jinete",area:[3,5,18,16],n:2},{especie:"esqueleto_jinete",area:[24,5,37,16],n:1},{especie:"buitre",area:[3,17,18,27],n:1},{especie:"huargo",area:[23,18,37,27],n:1},{especie:"espinoso",area:[3,17,18,27],n:1}];m.inicio=[20,28]}

// ---------- Catacumbas de la llanura (niveles 12-18) ----------
{const m=campo("catacumba_1","Catacumbas de la llanura · Galería de los Arreos","catacumbas","mina_1","mina","pared_mina");
 rect(m,"piedra_int",18,22,4,8);rect(m,"piedra_int",5,18,30,5);rect(m,"piedra_int",5,6,5,13);rect(m,"piedra_int",30,6,5,13);rect(m,"piedra_int",5,5,30,4);rect(m,"piedra_int",18,0,4,6);rect(m,"piedra_int",14,11,12,5);rect(m,"piedra_int",19,8,2,4);rect(m,"piedra_int",19,15,2,4);
 pon(m,"antorcha",[[18,24],[21,24],[6,18],[33,18],[6,6],[33,6],[18,1],[21,1]]);pon(m,"muro_nichos",[[8,10],[8,14],[31,10],[31,14],[12,6],[27,6]],fijo);pon(m,"monolito",[[15,12],[24,12]],fijo);obj(m,"cofre",25,14);pon(m,"roca",[[12,20],[28,20]]);
 m.salidas.push(salida(18,29,4,1,"tumulos_2",[20,3],"abajo"),salida(18,0,4,1,"catacumba_2",[20,28],"arriba"));
 m.spawns=[{especie:"esqueleto_jinete",area:[5,6,9,21],n:2},{especie:"esqueleto_jinete",area:[30,6,34,21],n:2},{especie:"gargola",area:[14,11,25,15],n:1},{especie:"escarbador",area:[10,5,28,8],n:1}];m.inicio=[20,28]}
{const m=campo("catacumba_2","Catacumbas de la llanura · El que no llevaba riendas","catacumbas","mina_2","mina","pared_mina");
 rect(m,"piedra_int",18,20,4,10);for(let y=0;y<30;y++)for(let x=0;x<40;x++)if((x-20)**2/196+(y-11)**2/64<1)m.suelo[y][x]="piedra_int";rect(m,"alfombra",20,12,1,9);
 pon(m,"antorcha",[[18,21],[21,21],[12,7],[28,7],[11,14],[29,14]]);pon(m,"muro_nichos",[[10,10],[30,10],[15,5],[25,5],[14,17],[26,17]],fijo);obj(m,"tumulo",20,5,fijo(20,5));
 m.salidas.push(salida(18,29,4,1,"catacumba_1",[20,1],"abajo"));
 m.spawns=[{especie:"esqueleto_jinete",area:[8,7,15,15],n:2},{especie:"escarbador",area:[25,7,32,15],n:1},{especie:"jinete",area:[20,8,20,8],n:1,jefe:1}];m.inicio=[20,28]}

// ---------- lo que se puede leer o recoger ----------
const leer=(mapa,t)=>MAPAS[mapa].objs.forEach(o=>{if(t[o.tipo]&&!o.texto)Object.assign(o,typeof t[o.tipo]==="string"?{texto:t[o.tipo]}:t[o.tipo])});
const NICHO="Un nicho con el nombre de un jinete y, debajo, en letras más grandes, el de su caballo.";
const YEGUA="Una yegua del pueblo, con la marca de su casa. Te huele la manga y vuelve a lo suyo.";
leer("ph_plaza",{yegua:YEGUA,yegua_torda:YEGUA});leer("dehesa_1",{yegua:YEGUA,yegua_torda:YEGUA});leer("carrizo_2",{yegua:"Una yegua atada, con la marca quemada por encima para que no se lea.",yegua_torda:"Una yegua atada. Al verte, tira de la cuerda hacia el pueblo."});
leer("carrizo_1",{redes:"Redes tendidas entre los carrizos. Son de los pastores: hoy han cogido una bota."});
leer("tumulos_1",{tumulo:"Un túmulo de jinete, cubierto de hierba."});leer("tumulos_2",{tumulo:"Un túmulo antiguo. Las piedras no llevan nombre: son de antes de que aquí se escribiera."});
// oficios: pescar en los juncos de la cañada, picar vetas en colinas y catacumbas, y coger moras y ruda en la Majada (como en Vado)
rect(MAPAS.carrizo_2,"agua",4,2,7,3);
for(const id of["carrizo_1","carrizo_2"])MAPAS[id].objs.filter(o=>o.tipo==="juncos").slice(0,3).forEach(o=>{o.usar="pescar";o.texto="Agua tranquila entre los carrizos."});
for(const id of["tumulos_1","tumulos_2","catacumba_1"]){const M=MAPAS[id];M.objs.filter(o=>o.tipo==="roca"&&o.x>2&&o.x<M.w-3&&o.y>2&&o.y<M.h-3).forEach(o=>{o.usar="minar";o.texto="Una veta asoma en la roca."})}
MAPAS.dehesa_1.objs.filter(o=>o.tipo==="arbusto").forEach((o,i)=>{o.usar=i%5<3?"rec_moras":"rec_ruda";o.texto=i%5<3?"Zarzas con moras maduras.":"Entre las zarzas crece ruda silvestre."});
leer("catacumba_1",{muro_nichos:NICHO});leer("catacumba_2",{muro_nichos:NICHO,tumulo:"Una silla de montar tallada en piedra. No hay riendas talladas. No es un olvido: alguien las borró a golpes."});
}
