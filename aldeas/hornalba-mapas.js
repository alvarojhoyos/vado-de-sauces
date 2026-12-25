// Criaturas y mapas de Hornalba. PROPUESTO. Los mapas se pueden cambiar con el Editor de mapas (mismos ids).
// Dibujos que faltan: cada especie nueva usa mientras tanto el de otra («como»); al llegar sus PNG (arte/monstruos/<id>_…) se usan solos.
{const{cerco,salida,salpica,pngProp,pon,fijo,campo,leer,picar,pescar}=UTIL_MAPA;
// ---------- criaturas ----------
Object.assign(ESPECIES,{
 diablillo_brasa:{nombre:"Diablillo de brasa",nivel:2,rango:"esbirro",vista:3,como:"trasgo"},
 salamandra:{nombre:"Salamandra",nivel:5,rango:"normal",vista:2,como:"sapo"},
 murcielago_ceniza:{nombre:"Murciélago de ceniza",nivel:8,rango:"esbirro",vista:3,como:"chupasangre"},
 babosa_lava:{nombre:"Babosa de lava",nivel:11,rango:"normal",vista:1,lenta:1,como:"cieno"},
 el_fuelle:{nombre:"El Fuelle",nivel:20,rango:"jefe",vista:0,jefe:1,como:"sapo"}});
Object.assign(FICHA,{
 diablillo_brasa:{altos:["vel","mag"],bajos:["dff"],ataca:"mag",base:"Fuego",debil:{Agua:1.5,Hielo:1.5,Fuego:.5},
  habs:[{nombre:"Chispazo",p:9,t:"Fuego",est:["Quemadura",20]},{nombre:"Burla",est:["Confusión",25]}],mat:[["cuerno_brasa","Cuernecillo tibio","colmillo"],["rescoldo","Rescoldo vivo","gema"],["cola_diablillo","Cola de diablillo","harapo"]]},
 salamandra:{altos:["vel","mag"],ataca:"mag",base:"Fuego",debil:{Agua:1.5,Hielo:1.5,Fuego:0},animal:1,
  habs:[{nombre:"Lengua de fuego",p:12,t:"Fuego",est:["Quemadura",25]},{nombre:"Coletazo",p:12,t:"Contundente"}],mat:[["piel_salamandra","Piel de salamandra","cuero"],["cola_salamandra","Cola que vuelve a crecer","carne"],["saliva_ignea","Saliva ígnea","pocion"]]},
 murcielago_ceniza:{altos:["vel","des"],bajos:["vit"],ataca:"des",base:"Cortante",debil:{Viento:1.5,Hielo:1.5,Fuego:.5},animal:1,
  habs:[{nombre:"Nube de ceniza",p:8,t:"Viento",est:["Ceguera",30]}],mat:[["ala_ceniza","Ala cenicienta","ala"],["ceniza_fina","Ceniza finísima","harapo"],["colmillo_gris","Colmillo gris","colmillo"]]},
 babosa_lava:{altos:["vit","mag"],bajos:["vel","des"],ataca:"mag",base:"Fuego",debil:{Agua:1.5,Hielo:1.5,Fuego:0,Contundente:.5},inmuneEst:["Quemadura"],
  habs:[{nombre:"Baba ardiente",p:14,t:"Fuego",est:["Quemadura",35]},{nombre:"Rastro pegajoso",p:8,t:"Ácido",est:["Ralentizado",30]}],mat:[["baba_lava","Baba de lava","pocion"],["costra_negra","Costra de vidrio","gema"],["pie_babosa","Pie de babosa asado","carne"]]},
 el_fuelle:{altos:["vit","mag","dff"],bajos:["vel"],ataca:"mag",base:"Fuego",debil:{Agua:1.5,Rayo:1.5,Fuego:0,Hielo:.5},inmuneEst:["Quemadura","Miedo"],ajuste:[.46,.5],
  llama:{esp:"diablillo_brasa",n:3,umbral:.5,txt:"tose. ¡De la tos saltan tres diablillos de brasa!"},
  habs:[{nombre:"Bocanada",p:18,t:"Fuego",todos:1,est:["Quemadura",30]},{nombre:"Aplastar de sueño",p:20,t:"Contundente",est:["Aturdido",20]},{nombre:"Tiritona",p:12,t:"Contundente",est:["Ralentizado",35]},{nombre:"Tos vieja",info:1,d:"A media Vida, de su tos nacen 3 diablillos"}],
  mat:[["escama_fuelle","Escama del Fuelle","cuero"],["lagrima_magma","Lágrima de magma","gema"],["aliento_fuelle","Aliento embotellado","pocion"]]}});
Object.assign(GRUPO,{diablillo_brasa:[2,3],salamandra:[1,2],murcielago_ceniza:[2,3],babosa_lava:[1,2],el_fuelle:[1,1]});
Object.assign(TAM,{diablillo_brasa:2.2,salamandra:2.8,murcielago_ceniza:2.2,babosa_lava:2.8,el_fuelle:5});

// ---------- objetos ----------
Object.assign(PROP,{campana_vidrio:pngProp("campana_vidrio",PROP.monolito),tumba_poeta:pngProp("tumba_poeta",PROP.lapida),caja_cuentas:pngProp("caja_cuentas",PROP.cajas),compuerta_nueva:pngProp("compuerta_nueva",PROP.cajas),tubo_bronce:pngProp("tubo_bronce",PROP.barril),bote_volcado:pngProp("bote_volcado",PROP.carro),mural_primero:pngProp("mural_primero",PROP.lapida),muda_gigante:pngProp("muda_gigante",PROP.heno),huevo_piedra:pngProp("huevo_piedra",PROP.roca),columna_vapor:pngProp("columna_vapor",PROP.pozo),columna_bano:pngProp("columna_bano",PROP.monolito),banco_piedra:pngProp("banco_piedra",PROP.banco)});

// ---------- la aldea ----------
MAPAS.ho_plaza=(()=>{const m=mapaVacio(40,30,"ceniza");m.nombre="Hornalba";m.zona="ho_plaza";m.como="pueblo";m.fondo="faldas";
 salpica(m,"grava",431,.05);rect(m,"arena",0,26,40,1);rect(m,"agua",0,27,40,3);
 rect(m,"adoquin",0,12,40,2);rect(m,"adoquin",2,23,36,1);rect(m,"adoquin",12,14,1,9);rect(m,"adoquin",27,14,1,9);rect(m,"adoquin",6,21,1,2);rect(m,"adoquin",32,20,1,3);rect(m,"adoquin",19,10,1,2);rect(m,"adoquin",19,24,2,2);
 rect(m,"pasto",15,15,10,7);rect(m,"flores",16,21,8,1);rect(m,"agua",9,16,2,3);
 for(const[x,y,t]of[[2,4,"rojo"],[9,4,"gris"],[25,4,"gris"],[32,4,"rojo"]])edificio(m,null,x,y,5,4,{techo:t,pared:"piedra",puerta:2});
 edificio(m,"ho_gremio",16,9,7,5,{techo:"rojo",pared:"piedra",letrero:"espada",puerta:3},"Casa del Gremio");
 edificio(m,"ho_herreria",3,10,6,4,{techo:"gris",pared:"piedra",letrero:"yunque",puerta:2,chimenea:4},"Forja Vidrionegro");
 edificio(m,"ho_templo",30,10,6,4,{techo:"gris",pared:"piedra",letrero:"sol",puerta:3,campana:1},"Templo de Aurel");
 edificio(m,"ho_posada",2,20,7,4,{techo:"rojo",pared:"piedra",letrero:"cama",puerta:4,chimenea:5},"Los Baños de Vapor");
 edificio(m,"ho_tienda",30,19,6,4,{techo:"rojo",pared:"piedra",letrero:"saco",puerta:2},"Cenizas Elvira");
 obj(m,"sauce",19,18,{solido:[[19,18],[20,18]],texto:"El Sauce de Ceniza. Corteza negra, hojas rojas. Solo echa brotes después de una lluvia de ceniza: es el único del pueblo que se alegra cuando empieza."});
 obj(m,"campana_vidrio",24,11,{...fijo(24,11),texto:"La campana de vidrio negro. Suena corta y aguda, como quien se quema un dedo. Se toca cada mañana para salir a barrer."});
 obj(m,"cartel",14,15,{texto:"Reparto del calor. Alba: baños. Mañana: forjas. Tarde: baños. Noche: nadie. Debajo, tres letras distintas han escrito: «No es justo»."});
 pon(m,"columna_vapor",[[11,15]],(x,y)=>({...fijo(x,y),texto:"Una boca de calor. El vapor sale flojo. Hay un gato encima, muy decepcionado."}));
 pon(m,"farol",[[11,11],[28,11],[13,22],[26,22],[18,25]]);pon(m,"sacos",[[36,21],[37,16]],()=>({texto:"Ceniza de Hornalba, barrida esta mañana. La de ayer ya está vendida."}));pon(m,"barril",[[10,10],[29,18]]);obj(m,"yunque",2,11);obj(m,"carro",34,24);obj(m,"lena",10,8);obj(m,"barca",24,26);obj(m,"redes",14,26);pon(m,"banco",[[16,24]]);obj(m,"puesto_mercado",29,24);
 obj(m,"cartel",2,14,{texto:"Oeste: Laderas de Ceniza. Quien baje, que se sacuda antes de entrar."});obj(m,"cartel",37,14,{texto:"Este: Baños Viejos. El concejo no responde de lo que se vea entre el vapor."});
 cerco(m,(x,y,i)=>i%4?["roca",{}]:["roca_grande",{}],[[0,12],[0,13],[39,12],[39,13],...[26,27,28,29].flatMap(y=>[[0,y],[39,y]]),...Array.from({length:40},(_,x)=>[x,29])]);
 m.salidas.push(salida(0,12,1,2,"laderas_1",[38,15],"izq"),salida(39,12,1,2,"banos_1",[1,15],"der"));
 m.npcs.push({id:"pascual",x:12,y:17,dir:"abajo"},{id:"brasa",x:23,y:21,dir:"abajo"},{id:"tino",x:8,y:24,dir:"der"},{id:"greta",x:17,y:25,dir:"abajo"});
 m.inicio=[19,20];return m})();

// ---------- interiores ----------
const dentro=UTIL_MAPA.dentro("ho_plaza");
dentro("ho_gremio","gremio","Casa del Gremio","piedra_int","piedra",[["mostrador",1,3,{w:4}],["libreria",9,1,{texto:"Mapas de los canales. En todos los márgenes hay versos a lápiz. Alguien ha rimado «compuerta» con «incierta»."}],["tablon_int",6,1,{texto:"Tablón de misiones"}],["mesa",8,5,{texto:"La mesa del reparto. Hay una balanza con dos piedras: en una pone «forjas» y en la otra «baños». No está equilibrada."}],["armero",10,7],["cajas",0,6],["ventana_int",3,1],["alfombra",5,5,{w:2,h:3}]],[{id:"cosme",x:2,y:2,dir:"abajo"},{id:"ignara",x:9,y:4,dir:"izq"}]);
dentro("ho_posada","posada","Los Baños de Vapor","piedra_int","piedra",[["mostrador",1,3,{w:3}],["chimenea",4,1],["cama",8,3],["cama",10,3],["estante",6,1,{texto:"Toallas dobladas con nombre bordado. Veintidós. Una dice «Sira»."}],["alfombra",5,5,{w:2,h:3}],["mesa",2,6],["taburete",1,7],["taburete",4,7],["caldero",0,2]],[{id:"marga",x:2,y:2,dir:"abajo"}]);
dentro("ho_herreria","herreria","Forja Vidrionegro","piedra_int","piedra",[["forja",8,2],["yunque",7,5],["armero",1,2,{texto:"Filos de vidrio negro. Cortan el aire. En serio: se oye."}],["barril",0,6],["cajas",3,6],["barril",11,7],["estante",4,1]],[{id:"durgan",x:6,y:5,dir:"der"}]);
dentro("ho_templo","templo","Templo de Aurel","piedra_int","piedra",[["altar",5,2],["banco_igl",2,5],["banco_igl",8,5],["banco_igl",2,6],["banco_igl",8,6],["mesa_alquimia",9,3],["estante",1,1,{texto:"Tres cartas con el sello del templo de Aurelia, muy bien dobladas. Las tres empiezan por «Lamentamos»."}],["alfombra",6,3,{w:1,h:5}]],[{id:"tizon",x:6,y:3,dir:"abajo"}]);
dentro("ho_tienda","almacen","Cenizas Elvira","madera","piedra",[["mostrador",4,3,{w:4}],["estante",0,1],["estante",9,1],["maniqui",10,3],["sacos",1,6],["sacos",2,7],["telar",9,5],["sacos",10,7]],[{id:"elvira",x:5,y:2,dir:"abajo"}]);

const borde=(x,y,i)=>i%4?["roca",{}]:["roca_grande",{}];
const ovalo=(m,cx,cy,rx,ry,k,solo)=>{for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const g=Math.atan2(y-cy,x-cx);if(((x-cx)/rx)**2+((y-cy)/ry)**2+Math.sin(g*3+cx)*.1<1&&(!solo||solo.includes(m.suelo[y][x])))m.suelo[y][x]=k}};
// ---------- Laderas de Ceniza (niveles 1-4) ----------
{const m=campo("laderas_1","Laderas de Ceniza · El Barrido","laderas","llanos_1","faldas","ceniza");
 salpica(m,"grava",433,.04);rect(m,"tierra",19,14,21,2);rect(m,"tierra",19,0,2,16);for(let y=0;y<12;y++)rect(m,"lava",6+Math.round(Math.sin(y/1.9)),y,2,1);rect(m,"lava",6,12,6,2);for(let y=14;y<30;y++)rect(m,"lava",10+(y>17&&y<24?0:Math.round(Math.sin((y-14)/2.1))),y,2,1);rect(m,"puente",10,20,2,2);m.risco="ceniza";
 m.inicio=[38,15];montana(m,{base:"ceniza",capas:[{o:[[20,15,60,60]],alto:0},{o:[[31,6,9,6.5],[0,30,6,3.5],[40,30,5,3.5],[0,0,4,4]],alto:84}],escaleras:[{x:24,y:10,w:2,h:3,dir:"n"},{x:29,y:11,w:6,h:3,dir:"no"}],huecos:[{o:[[2.6,11,1.7,1.4]],alto:64,fondo:"lava"}]});
 pon(m,"sacos",[[25,18],[27,19]]);pon(m,"arbol_muerto",[[15,6],[30,7],[34,22]],fijo);pon(m,"roca",[[13,10],[24,5],[28,25],[16,24],[36,10]]);pon(m,"arbusto",[[23,20],[31,18],[35,26],[26,9],[33,4],[17,20]]);obj(m,"carro",29,8);
 cerco(m,borde,[[39,14],[39,15],[19,0],[20,0],[6,0],[7,0],[10,29],[11,29]]);
 obj(m,"cartel",36,17,{texto:"Este: Hornalba. Norte: más ladera. Oeste: lava. No hay nada interesante en la lava. Siempre hay alguien que pregunta."});
 m.salidas.push(salida(39,14,1,2,"ho_plaza",[1,12],"der"),salida(19,0,2,1,"laderas_2",[19,28],"arriba"));
 m.spawns=[{especie:"rata",area:[14,16,24,27],n:3},{especie:"diablillo_brasa",area:[22,2,37,12],n:2},{especie:"diablillo_brasa",area:[12,2,18,12],n:1},{especie:"rata",area:[25,18,37,27],n:2},{especie:"murcielago_ceniza",area:[22,18,37,27],n:1,noche:1}];m.inicio=[38,15]}
{const m=campo("laderas_2","Laderas de Ceniza · La Boca Tapada","laderas","llanos_2","faldas","ceniza");
 salpica(m,"roca",435,.05);rect(m,"tierra",19,14,2,16);rect(m,"tierra",0,14,21,2);ovalo(m,20,5.4,2.4,1.7,"lava");m.risco="ceniza"; // arriba, la escalera sube a la corona
 m.inicio=[19,28];montana(m,{base:"ceniza",capas:[{o:[[20,15,60,60]],alto:0},{o:[[20,0,11,4],[34,7,6,3.6],[0,0,7,5],[13,16.8,4,2],[28,16.8,4,2],[0,30,5,3.5],[40,30,4,3]],alto:84}],escaleras:[{x:13,y:2,w:2,h:3,dir:"n"},{x:32,y:9,w:3,h:3,dir:"no"},{x:11,y:17,w:2,h:3,dir:"n"},{x:29,y:17,w:2,h:3,dir:"n"}]});
 obj(m,"tumba_poeta",31,20,fijo(31,20));obj(m,"huevo_piedra",26,9,{...fijo(26,9),texto:"Una piedra redonda y lisa. Está fría. A su alrededor, la ceniza forma un nido."});pon(m,"arbol_muerto",[[8,8],[34,13],[12,24]],fijo);pon(m,"roca",[[14,9],[30,6],[24,24],[6,20],[36,26]]);pon(m,"roca_grande",[[33,16],[7,26]]);pon(m,"arbusto",[[28,24],[15,20],[36,21]]);obj(m,"fogata",9,11);
 cerco(m,borde,[[0,14],[0,15],[19,29],[20,29],...Array.from({length:20},(_,i)=>[10+i,0])]);
 obj(m,"cartel",22,26,{texto:"Sur: Hornalba. Oeste: Costa de Vidrio. Arriba no hay nada. Arriba es el volcán."});
 m.salidas.push(salida(19,29,2,1,"laderas_1",[19,1],"abajo"),salida(0,14,1,2,"vidrio_1",[38,15],"izq"),salida(13,0,2,1,"laderas_3",[21,42],"arriba"));
 m.spawns=[{especie:"diablillo_brasa",area:[22,8,37,18],n:2},{especie:"diablillo_brasa",area:[4,17,17,27],n:2},{especie:"cabra_risco",area:[23,18,37,27],n:2},{especie:"salamandra",area:[4,6,16,12],n:1}];m.inicio=[19,28]}
// La corona del volcán: montaña redonda de tres terrazas con el cráter arriba (formas.js) y un mirador (miradores.js). PROPUESTO.
{const m=UTIL_MAPA.zonaN(mapaVacio(44,44,"ceniza"),"laderas","faldas");MAPAS.laderas_3=m;m.nombre="Laderas de Ceniza · La Corona";m.como="llanos_2";m.risco="ceniza";m.clima="ascuas";m.inicio=[21,42];
 montana(m,{lejos:"costa",manchas:[{suelo:"grava",semilla:437,de:.7},{suelo:"roca",semilla:443,de:.71}],
  capas:[{o:[[22,21,19.5,16.5],[21.5,40,4.2,6],[6,30,5,4]],alto:190},{o:[[22,18.5,14.5,12]],alto:84},{o:[[22,15.5,9.8,7.8]],alto:84}],
  huecos:[{o:[[22,14,5.6,3.6]],alto:92,fondo:"lava"},{o:[[33,31,1.7,1.1]],alto:46,fondo:"lava"}],
  escaleras:[{x:14,y:28,w:2,h:3,dir:"n"},{x:20,y:22,w:2,h:3,dir:"n"}]});
 obj(m,"banco",22,20,{...fijo(22,20),usar:"mirador:corona",texto:"Un banco de piedra, mirando hacia fuera. Alguien lo subió hasta aquí."});
 obj(m,"cartel",18,37,{texto:"La Corona. Se ruega no tirar nada dentro. Debajo, con otra letra: «Ya lo hemos tirado»."});
 pon(m,"roca",[[5,24],[28,33],[36,27],[12,33],[17,28],[15,13]]);pon(m,"roca_grande",[[37,20],[14,23]]);pon(m,"arbol_muerto",[[7,29],[27,27]],fijo);
 m.salidas.push(salida(20,43,3,1,"laderas_2",[13,4],"abajo"));
 m.spawns=[{especie:"diablillo_brasa",area:[24,31,36,36],n:2},{especie:"cabra_risco",area:[4,18,12,30],n:1},{especie:"salamandra",area:[17,26,28,30],n:2}]}

// ---------- Baños Viejos (niveles 4-9) ----------
{const m=campo("banos_1","Baños Viejos · Las Pozas","banos","ribera_1","ribera","pasto");m.risco="ceniza";
 salpica(m,"grava",437,.05,"pasto");rect(m,"adoquin",0,14,40,2);for(const[x,y,w,h]of[[6,5,6,5],[17,4,7,6],[29,5,6,5],[8,19,7,5],[25,19,6,6]]){rect(m,"piedra_int",x-1,y-1,w+2,h+2);rect(m,"agua",x,y,w,h)}
 m.inicio=[1,15];montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[0,0,4.5,3.5],[40,0,4.5,3.5],[0,30,6,4],[40,30,4,3.5],[20,30,5,3.5]],alto:84}]});
 obj(m,"caja_cuentas",20,25,fijo(20,25));pon(m,"columna_bano",[[3,8],[36,8],[17,20]]);pon(m,"arbusto",[[14,11],[26,11],[4,18],[22,18],[34,20],[35,26],[5,26]]);pon(m,"roca",[[15,26],[34,17],[26,3]]);pon(m,"juncos",[[16,8],[24,8]]);
 cerco(m,borde,[[0,14],[0,15],[39,14],[39,15]]);
 obj(m,"cartel",3,16,{texto:"Oeste: Hornalba. Este: más baños. Se ruega entrar sin armas. Se comprende que no."});
 m.salidas.push(salida(0,14,1,2,"ho_plaza",[38,12],"izq"),salida(39,14,1,2,"banos_2",[1,15],"der"));
 m.spawns=[{especie:"salamandra",area:[2,17,18,27],n:2},{especie:"salamandra",area:[24,2,37,12],n:1},{especie:"sapo",area:[2,2,16,12],n:2},{especie:"cieno",area:[20,17,37,27],n:1}];m.inicio=[1,15]}
{const m=campo("banos_2","Baños Viejos · El Canal Nuevo","banos","ribera_2","ribera","grava");m.risco="ceniza";
 salpica(m,"pasto",439,.05,"grava");rect(m,"adoquin",0,14,21,2);rect(m,"adoquin",19,14,2,16);rect(m,"agua",24,0,2,12);rect(m,"agua",24,10,14,2);for(const[x,y]of[[6,5],[7,20]]){rect(m,"piedra_int",x-1,y-1,8,6);rect(m,"agua",x,y,6,4)}
 m.inicio=[1,15];montana(m,{base:"grava",capas:[{o:[[20,15,60,60]],alto:0},{o:[[0,0,4.5,3.5],[15,1,5,3],[40,0,5,4],[0,30,4,3.5],[40,30,6,3.5],[31,30,4.5,3]],alto:84}],escaleras:[{x:14,y:2,w:2,h:3,dir:"n"}]});
 obj(m,"compuerta_nueva",28,8,fijo(28,8));pon(m,"columna_bano",[[16,6],[30,20],[34,25]]);pon(m,"roca",[[12,11],[28,16],[35,5],[24,25],[15,25]]);pon(m,"roca_grande",[[34,16]]);pon(m,"arbusto",[[17,10],[27,22],[4,26],[36,21]]);pon(m,"cajas",[[31,6]]);obj(m,"fogata",32,4);
 cerco(m,borde,[[0,14],[0,15],[19,29],[20,29],[24,0],[25,0]]);
 obj(m,"cartel",22,27,{texto:"Oeste: Las Pozas. Sur: Costa de Vidrio. El agua fría que viene del mar no es normal. Firmado: P. Brocal."});
 m.salidas.push(salida(0,14,1,2,"banos_1",[38,15],"izq"),salida(19,29,2,1,"vidrio_1",[19,1],"abajo"));
 m.spawns=[{especie:"cieno",area:[2,17,16,27],n:2},{especie:"salamandra",area:[27,13,37,27],n:2},{especie:"murcielago_ceniza",area:[27,2,37,9],n:2},{especie:"serpiente",area:[2,2,16,12],n:1}];m.inicio=[1,15]}

// ---------- Costa de Vidrio (niveles 8-13): se llega por las laderas o por los baños ----------
{const m=campo("vidrio_1","Costa de Vidrio · Donde se Arrepintió","vidrio","ribera_1","ribera","roca");m.risco="ceniza";
 salpica(m,"grava",441,.06);rect(m,"tierra",0,14,40,2);rect(m,"tierra",19,0,2,15);for(let x=0;x<40;x++){const w=25+(x>6&&x<38&&!(x>24)?0:Math.max(0,Math.round(Math.sin(x/2.3)*1.4)));rect(m,"arena",x,w-3,1,3);rect(m,"agua",x,w,1,30-w)}
 m.inicio=[38,15];montana(m,{base:"roca",capas:[{o:[[20,15,60,60]],alto:0},{o:[[10,2,8,4.6],[31,4.5,5,3],[0,0,3.5,4],[40,0,3.5,4]],alto:128}],escaleras:[{x:28,y:6,w:3,h:4,dir:"n",muro:1}],caminos:[{c:[[4,3],[4,4],[5,4],[5,5],[6,5],[6,6],[7,6],[7,7],[8,7],[8,8],[10,8],[10,9],[13,9]],linea:[[4.5,3.4],[4.45,4.9],[5.2,6],[6.3,6.9],[7.7,7.9],[9.1,8.75],[10.6,9.4],[13.2,9.6]],alto:140,ancho:36}]});
 // arte/mapas/vidrio_1.jpg: acantilado, rampa y escalera de la izquierda están pintados, y esto calca sus sitios.
 calcaPintura(m,[[3,6],[2,7],[2,7],[2,8],[2,9],[2,10],[4,10],[5,10],[5,10],[5,11],[5,11],[5,11],[5,10],[5,10],[4,11],[4,11],[4,10],[2,10],[0,5],
   [0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[4,8],[2,8],[5,10,2],[5,10,2],[5,10,2],[5,10,1],[6,10,1],[6,10,1],[6,9,1],[5,9,2],[4,8,2,3],[-1,7],[-1,5],[-1,6],[-1,7]],
  [[4,3],[4,4],[4,5],[5,5],[5,6],[6,6],[6,7],[7,7],[7,8],[8,8],[9,8],[9,9],[10,9],[11,9],[11,10],[12,10],...[3,4,5,6,7,8,9,10].flatMap(y=>[[14,y],[15,y]]),...[6,7,8,9].flatMap(y=>[[28,y],[29,y],[30,y]])],
  [[4.4,3.1],[4.45,4.1],[4.7,5.15],[5.45,6.25],[6.25,7.05],[7.05,7.8],[7.95,8.45],[9.05,9],[10.15,9.4],[11.25,9.85],[11.9,10.6]]);
 obj(m,"bote_volcado",30,23,{solido:[[30,23],[31,23]]});pon(m,"roca",[[8,4],[14,18],[24,12],[34,18],[5,20]]);pon(m,"roca_grande",[[11,12],[31,5],[24,19]]);pon(m,"juncos",[[8,24],[14,24],[22,24]]);pon(m,"cajas",[[35,23]]);pon(m,"arbol_muerto",[[35,10]],fijo);
 cerco(m,borde,[[0,14],[0,15],[39,14],[39,15],[19,0],[20,0],...[22,23,24,25,26,27,28,29].flatMap(y=>[[0,y],[39,y]]),...Array.from({length:40},(_,x)=>[x,29])]);
 obj(m,"cartel",22,12,{texto:"Este: laderas. Norte: baños. Oeste: más vidrio. No corra. No porque sea peligroso: porque sale muy caro en botas."});
 m.salidas.push(salida(39,14,1,2,"laderas_2",[1,15],"der"),salida(19,0,2,1,"banos_2",[19,28],"arriba"),salida(0,14,1,2,"vidrio_2",[38,15],"izq"));
 m.spawns=[{especie:"cangrejo",area:[3,20,18,24],n:3},{especie:"murcielago_ceniza",area:[3,2,17,12],n:3},{especie:"lagarto_pizarra",area:[22,2,37,12],n:1},{especie:"babosa_lava",area:[22,17,37,21],n:1}];m.inicio=[38,15]}
{const m=campo("vidrio_2","Costa de Vidrio · Las Bocas","vidrio","ribera_2","ribera","roca");m.risco="ceniza";
 salpica(m,"ceniza",443,.05,"roca");rect(m,"tierra",19,14,21,2);rect(m,"tierra",18,0,4,16);for(let x=0;x<40;x++){const w=24+Math.max(0,Math.round(Math.sin(x/3.3)*1.6));rect(m,"arena",x,w-2,1,2);rect(m,"agua",x,w,1,30-w)}for(let y=4;y<24;y++)rect(m,"lava",4+Math.round(Math.sin(y/2.4)),y,2,1);ovalo(m,32,5,2.8,1.8,"lava");
 m.inicio=[38,15];montana(m,{base:"roca",capas:[{o:[[20,15,60,60]],alto:0},{o:[[12,2.5,5,3],[40,0,6,4],[0,0,3.5,3]],alto:84}],escaleras:[{x:11,y:4,w:2,h:3,dir:"n"}]});
 obj(m,"tubo_bronce",12,10,fijo(12,10));pon(m,"columna_vapor",[[10,17],[26,19],[27,9]],(x,y)=>({...fijo(x,y),texto:"Una boca de vapor. Sopla, para, sopla. Cada vez tarda más en volver a soplar."}));pon(m,"roca",[[9,6],[15,19],[25,4],[36,10],[33,19]]);pon(m,"roca_grande",[[14,4],[36,17]]);pon(m,"antorcha",[[17,2],[22,2]]);
 cerco(m,borde,[[39,14],[39,15],[18,0],[19,0],[20,0],[21,0],...[22,23,24,25,26,27,28,29].flatMap(y=>[[0,y],[39,y]]),...Array.from({length:40},(_,x)=>[x,29])]);
 obj(m,"cartel",23,17,{texto:"Este: Hornalba, por la costa. Norte: Tubos de Lava. Golpee tres veces antes de entrar. Nadie recuerda por qué, pero golpee."});
 m.salidas.push(salida(39,14,1,2,"vidrio_1",[1,15],"der"),salida(18,0,4,1,"tubos_1",[20,28],"arriba"));
 m.spawns=[{especie:"babosa_lava",area:[7,2,16,12],n:2},{especie:"babosa_lava",area:[23,8,37,13],n:1},{especie:"murcielago_ceniza",area:[7,16,18,21],n:3},{especie:"escarbador",area:[24,17,37,21],n:1}];m.inicio=[38,15]}

// ---------- Tubos de Lava (niveles 14-20) ----------
{const m=campo("tubos_1","Tubos de Lava · La Garganta","tubos","mina_1","mina","pared_mina");
 rect(m,"mina",18,20,4,10);rect(m,"mina",5,10,30,11);rect(m,"ceniza",8,12,24,7);rect(m,"mina",7,3,8,8);rect(m,"mina",25,3,8,8);rect(m,"mina",18,0,4,11);rect(m,"lava",12,14,5,2);rect(m,"lava",23,14,5,2);
 obj(m,"muda_gigante",29,5,{solido:[[29,5]]});pon(m,"antorcha",[[17,22],[22,22],[17,2],[22,2],[6,11],[33,11]]);pon(m,"tubo_bronce",[[10,5]],(x,y)=>({...fijo(x,y),texto:"Un caño de bronce que sube hasta el pueblo. Si pegas la oreja, se oye a alguien pelando zanahorias."}));pon(m,"roca",[[13,8],[27,18],[9,19]]);obj(m,"cofre",32,9);pon(m,"columna_vapor",[[6,17]],(x,y)=>({...fijo(x,y),texto:"El aire entra, no sale. Algo, más adentro, acaba de suspirar."}));
 m.salidas.push(salida(18,29,4,1,"vidrio_2",[20,1],"abajo"),salida(18,0,4,1,"tubos_2",[20,28],"arriba"));
 m.spawns=[{especie:"babosa_lava",area:[6,11,14,19],n:2},{especie:"gargola",area:[25,4,32,10],n:1},{especie:"escarbador",area:[24,16,33,19],n:1},{especie:"murcielago_ceniza",area:[7,4,14,10],n:3}];m.inicio=[20,28]}
{const m=campo("tubos_2","Tubos de Lava · La Cama del Fuelle","tubos","mina_2","mina","pared_mina");
 rect(m,"mina",18,20,4,10);rect(m,"ceniza",7,3,26,18);rect(m,"lava",9,5,3,10);rect(m,"lava",28,5,3,10);rect(m,"agua",7,17,6,3);
 obj(m,"mural_primero",25,5,fijo(25,5));pon(m,"antorcha",[[17,22],[22,22],[15,4],[24,3]]);pon(m,"roca",[[15,16],[26,17]]);obj(m,"compuerta_nueva",14,18,{...fijo(14,18),texto:"Aquí llega el agua del mar por un canal que no sale en ningún plano. Está helada. El suelo de alrededor tirita."});
 m.salidas.push(salida(18,29,4,1,"tubos_1",[20,1],"abajo"));
 m.spawns=[{especie:"babosa_lava",area:[13,13,18,18],n:1},{especie:"diablillo_brasa",area:[22,12,27,19],n:3},{especie:"el_fuelle",area:[20,6,20,6],n:1,jefe:1}];m.inicio=[20,28]}

// ---------- lo que se puede leer o recoger ----------
leer("banos_1",{columna_bano:"Una columna de los primeros baños. Alguien grabó: «Aquí se le quitó el frío a Inés Brocal»."});leer("banos_2",{banco_piedra:"Un banco de piedra gastado por trescientos años de espaldas cansadas."});
pescar(["banos_1"],"juncos","Peces de agua tibia. Tienen cara de estar de vacaciones.");pescar(["vidrio_1"],"juncos","El mar golpea el vidrio. Algo se mueve entre los juncos.");
picar(["laderas_2","banos_2","vidrio_1","vidrio_2","tubos_1"]);
for(const id of["laderas_1","banos_1"])MAPAS[id].objs.filter(o=>o.tipo==="arbusto").forEach((o,i)=>{o.usar=i%5<3?"rec_ruda":"rec_moras";o.texto=i%5<3?"Ruda silvestre. Crece donde la ceniza se ha enfriado del todo.":"Moras negras. O grises. Hay que soplarlas."});
}
