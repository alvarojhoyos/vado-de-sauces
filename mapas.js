// Mapas: pueblo, Llanos e interiores. Coordenadas en cuadros. Un objeto se ancla en su cuadro base (abajo a la izquierda).
function mapaVacio(w,h,suelo="pasto"){return{w,h,suelo:Array.from({length:h},()=>Array(w).fill(suelo)),objs:[],salidas:[],npcs:[],puertas:[],spawns:[]}}
function rect(m,k,x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(m.suelo[j]&&i>=0&&i<m.w)m.suelo[j][i]=k}
function obj(m,tipo,x,y,extra={}){m.objs.push({tipo,x,y,...extra})}
function edificio(m,id,x,y,w,h,estilo,nombre){obj(m,"casa",x,y,{w,h,estilo});if(id){const px=x+(estilo.puerta??Math.floor(w/2));m.puertas.push({x:px,y,destino:id,nombre})}}

const MAPAS={};
// Los sauces no crecen en el empedrado: a cada uno que cae en una plaza se le deja tierra con hierba al pie.
function alcorque(m,x,y){rect(m,"pasto",x-1,y-2,4,4);rect(m,"pasto",x-2,y-1,6,2)}

MAPAS.pueblo=(()=>{const m=mapaVacio(40,30);m.nombre="Vado de Sauces";m.zona="pueblo";
 for(let y=0;y<30;y++)for(let x=0;x<40;x++)if(ruido(x,y,21)<.05)m.suelo[y][x]="flores";
 rect(m,"agua",34,0,3,30);rect(m,"arena",33,0,1,30);rect(m,"arena",37,0,1,30);
 rect(m,"tierra",19,0,2,11);rect(m,"tierra",3,15,31,1);rect(m,"puente",33,15,5,1);rect(m,"tierra",38,15,2,1);
 rect(m,"adoquin",14,11,13,9);rect(m,"tierra",19,20,2,10);rect(m,"tierra",4,21,30,1);rect(m,"tierra",4,27,30,1);
 rect(m,"tierra",9,11,1,4);rect(m,"tierra",30,11,1,4);rect(m,"tierra",15,9,1,2);rect(m,"tierra",24,9,1,2);rect(m,"tierra",0,15,3,1);
 rect(m,"trigo",22,22,9,4);
 edificio(m,"gremio",6,10,7,5,{techo:"azul",pared:"piedra",letrero:"espada",puerta:3,chimenea:5},"Casa del Gremio");
 edificio(m,"templo",27,10,6,6,{techo:"gris",pared:"piedra",letrero:"sol",puerta:3,campana:1},"Templo de Aurel");
 edificio(m,"taberna",6,20,6,4,{techo:"rojo",letrero:"jarra",puerta:3,chimenea:1},"El Sauce Torcido");
 edificio(m,"herreria",28,20,5,4,{techo:"rojo",pared:"piedra",letrero:"yunque",puerta:2,chimenea:3,letreroLado:"izq"},"Herrería Yunquehondo");
 edificio(m,"posada",6,26,7,4,{techo:"verde",letrero:"cama",puerta:3,chimenea:5},"Posada de la Vela");
 edificio(m,"almacen",21,26,6,4,{techo:"azul",pared:"madera",letrero:"saco",puerta:2},"Almacén Merlán");
 edificio(m,"horno",28,26,5,4,{techo:"paja",letrero:"pan",puerta:2,chimenea:0,letreroLado:"izq"},"Horno y Despensa Trigal");
 edificio(m,null,13,8,5,4,{techo:"rojo",puerta:2});edificio(m,null,22,8,5,4,{techo:"paja",pared:"madera",puerta:2});
 alcorque(m,19,16);obj(m,"sauce",19,16,{solido:[[19,16],[20,16]]});
 [[14,11],[26,11],[14,19],[26,19],[18,9],[21,9]].forEach(([x,y])=>obj(m,"farol",x,y));
 obj(m,"pozo",24,13);
 obj(m,"banco",16,13);obj(m,"banco",16,18);obj(m,"banco",23,18);
 [[12,19],[13,19],[13,25]].forEach(([x,y])=>obj(m,"barril",x,y));obj(m,"cajas",26,24);obj(m,"cajas",27,19);obj(m,"yunque",33,19);obj(m,"heno",33,24);obj(m,"carro",21,28);
 obj(m,"cartel",21,2,{texto:"Norte: Llanos de Trigoalto (1 hora). Más allá, las Faldas de los Dientes Grises."});
 obj(m,"cartel",32,14,{texto:"Este: Puente de Piedra y la Ribera del Serena (1 hora)."});
 for(let y=0;y<30;y++){if(y!==15){obj(m,y%3?"arbol":"pino",0,y,{v:y%2});if(y%2)obj(m,"pino",1,y)}}
 for(let x=2;x<33;x++){if(x<18||x>21)obj(m,x%3?"arbol":"pino",x,0,{v:x%3});}
 for(let x=2;x<33;x++)if(x<19||x>20)obj(m,"valla_h",x,29);
 [[4,4],[11,3],[27,3],[31,6],[4,8],[3,18],[25,16],[12,16],[3,24],[16,28],[30,23]].forEach(([x,y],i)=>obj(m,i%4?"arbol":"arbusto",x,y,{v:i%3}));
 [[38,3],[39,8],[38,22],[39,27]].forEach(([x,y])=>obj(m,"pino",x,y));
 obj(m,"flores_obj",15,12);obj(m,"flores_obj",25,12);
 m.salidas.push({x:19,y:0,w:2,h:1,destino:"llanos",horas:0,llegada:[23,34]});
 m.salidas.push({x:39,y:15,w:1,h:1,cerrada:"La Ribera del Serena llega después de la primera prueba."});
 m.salidas.push({x:0,y:15,w:1,h:1,cerrada:"El bosque Hondaverde llega después de la primera prueba."});
 m.npcs.push({id:"pip",x:18,y:17,dir:"abajo"},{id:"teo",x:28,y:14,dir:"izq"});
 m.inicio=[20,18];
 return m})();

MAPAS.llanos=(()=>{const m=mapaVacio(48,36);m.nombre="Llanos de Trigoalto";m.zona="llanos";
 for(let y=0;y<36;y++)for(let x=0;x<48;x++){const r=ruido(x,y,31);if(r<.04)m.suelo[y][x]="flores";if(y<13&&x<20&&ruido(x>>2,y>>2,5)<.6)m.suelo[y][x]="colina"}
 rect(m,"tierra",23,10,2,26);rect(m,"tierra",23,1,2,9);rect(m,"tierra",25,10,13,1);rect(m,"tierra",37,6,1,4);rect(m,"tierra",8,22,15,1);
 rect(m,"trigo",4,24,12,8);rect(m,"trigo",28,20,12,9);rect(m,"arado",28,30,12,3);
 rect(m,"arena",29,13,7,5);rect(m,"agua",30,14,5,3);
 edificio(m,null,5,21,5,4,{techo:"paja",puerta:2,chimenea:1});edificio(m,null,12,21,5,4,{techo:"rojo",pared:"madera",puerta:2});
 m.puertas.push({x:38,y:9,destino:"torre",nombre:"Torre del Vigía"});
 obj(m,"ruina",38,9,{orden:6.9,solido:[[35,8],[36,8],[37,8],[39,8],[40,8],[41,8],[35,7],[41,7],[35,6],[41,6],[36,5],[37,5],[38,5],[39,5],[40,5]]});
 obj(m,"espantapajaros",9,28);obj(m,"espantapajaros",34,24);obj(m,"heno",17,23);obj(m,"heno",18,25);obj(m,"heno",27,31);obj(m,"carro",19,21);
 for(let x=4;x<16;x++)obj(m,"valla_h",x,32);for(let x=28;x<40;x++)obj(m,"valla_h",x,19);
 [[6,5],[11,8],[15,3],[3,11],[17,10],[33,4],[44,12],[29,9]].forEach(([x,y])=>obj(m,"roca",x,y));
 for(let i=0;i<16;i++)obj(m,"arbusto",40+(i%4)*2-(i>>2)%2,16+(i>>2)*4+(i%2));
 for(let y=0;y<36;y++){obj(m,y%3?"pino":"arbol",0,y,{v:y%3});obj(m,"pino",47,y)}
 for(let x=1;x<47;x++)if(x<23||x>24)obj(m,x%4?"pino":"roca",x,0);
 for(let x=1;x<47;x++)if(x<23||x>24)obj(m,"arbol",x,35,{v:x%3});
 [[20,15],[28,12],[6,16],[44,30],[3,30],[19,30]].forEach(([x,y],i)=>obj(m,"arbol",x,y,{v:i%3}));
 obj(m,"cartel",22,33,{texto:"Sur: Vado de Sauces (1 hora). Norte: Torre del Vigía y las Faldas (3 horas)."});
 m.salidas.push({x:23,y:35,w:2,h:1,destino:"pueblo",horas:0,llegada:[19,1]});
 m.salidas.push({x:23,y:0,w:2,h:1,cerrada:"Las Faldas de los Dientes Grises llegan después de la primera prueba."});
 m.npcs.push({id:"nilo",x:8,y:23,dir:"abajo"},{id:"urga",x:4,y:9,dir:"der"});
 // Cada grupo vive en un área (su hábitat); cada ejemplar elige un sitio libre al azar dentro de ella.
 m.spawns=[
  {especie:"rata",area:[3,20,18,33],n:3},{especie:"rata",area:[26,18,41,33],n:3},
  {especie:"jabali",area:[36,12,46,33],n:3},{especie:"jabali",area:[8,12,22,19],n:1},
  {especie:"lobo",area:[2,2,21,13],n:3},{especie:"lobo",area:[2,2,46,20],n:2,noche:1},
  {especie:"trasgo",area:[25,4,36,18],n:3},
  {especie:"chupasangre",area:[3,3,45,33],n:6,noche:1}];
 m.inicio=[23,34];
 return m})();

// Interiores: se escriben sobre una plantilla de 12x9 (filas 0-1 pared, puerta abajo al centro) y achicar() los deja en 10x8,
// para que no se vean vacíos. Las casillas que se escriban fuera de aquí (eventos, despierta, horarios) son ya las de 10x8.
// También convierte los interiores de 12x9 guardados antes con el Editor de mapas.
const ACHICA_X=[0,1,2,3,4,4,5,6,7,8,9,9],ACHICA_Y=[0,1,2,3,3,4,5,6,7];
function achicar(m){if(!m.interior||m.w!==12||m.h!==9)return m;const X=x=>ACHICA_X[x]??x,Y=y=>ACHICA_Y[y]??y,mover=o=>{o.x=X(o.x);o.y=Y(o.y)};
 // La alfombra de la entrada queda estrecha y en el eje de la puerta, para que nada la pise; el mostrador, de 3 como mucho.
 for(const o of m.objs){if(o.tipo==="alfombra"){const w=o.w||1,h=o.h||1;o.w=X(o.x+w-1)-X(o.x)+1;o.h=Y(o.y+h-1)-Y(o.y)+1;if(o.x<=6&&o.x+w>6){o.x=6;o.w=1}}if(o.tipo==="mostrador")o.w=Math.min(o.w||3,3);if(o.solido)o.solido=o.solido.map(([x,y])=>[X(x),Y(y)]);mover(o)}
 [...m.npcs||[],...m.salidas||[],...m.puertas||[]].forEach(mover);(m.spawns||[]).forEach(s=>{const[a,b,c,d]=s.area;s.area=[X(a),Y(b),X(c),Y(d)]});
 if(m.inicio)m.inicio=[X(m.inicio[0]),Y(m.inicio[1])];m.suelo=m.suelo.filter((_,y)=>y!==4).map(r=>r.filter((_,x)=>x!==4&&x!==10));m.w=10;m.h=8;return m}
function interior(id,nombre,suelo,pared,cosas,npcs){const m=mapaVacio(12,9,suelo);m.nombre=nombre;m.interior=1;m.pared=pared;
 for(let x=0;x<12;x++){m.suelo[0][x]="pared";m.suelo[1][x]="pared"}m.suelo[8][6]="felpudo";
 cosas.forEach(c=>obj(m,c[0],c[1],c[2],c[3]||{}));m.npcs=npcs;m.salidas.push({x:6,y:8,w:1,h:1,afuera:id});m.inicio=[6,7];return id==="torre"?m:achicar(m)} // la Torre es de combate: Grukk necesita el hueco
MAPAS.gremio=interior("gremio","Casa del Gremio","madera","piedra",[["mostrador",1,3,{w:4}],["estante",9,1],["tablon_int",6,1,{texto:"Tablón de misiones"}],["mesa",8,5],["barril",11,6],["ventana_int",3,1],["libreria",1,1],["alfombra",5,5,{w:2,h:3}]],[{id:"lia",x:2,y:2,dir:"abajo"},{id:"hagen",x:9,y:4,dir:"izq"}]);
MAPAS.taberna=interior("taberna","El Sauce Torcido","madera","yeso",[["mostrador",1,3,{w:4}],["chimenea",9,1],["mesa",7,5],["mesa",3,6],["taburete",6,5],["taburete",9,5],["taburete",2,6],["taburete",5,6],["barril",0,2],["barril",5,2],["ventana_int",7,1]],[{id:"tobias",x:2,y:2,dir:"abajo"}]);
MAPAS.posada=interior("posada","Posada de la Vela","madera","yeso",[["mostrador",1,3,{w:3}],["cama",8,3],["cama",10,3],["estante",5,1],["alfombra",5,4,{w:2,h:4}],["ventana_int",9,1],["barril",0,6]],[{id:"remedios",x:2,y:2,dir:"abajo"}]);
MAPAS.herreria=interior("herreria","Herrería Yunquehondo","piedra_int","piedra",[["forja",8,2],["yunque",7,5],["estante",1,1],["barril",0,6],["cajas",3,6],["barril",11,7],["armero",3,3]],[{id:"brokk",x:6,y:5,dir:"der"}]);
MAPAS.templo=interior("templo","Templo de Aurel","piedra_int","piedra",[["altar",5,2],["banco_igl",2,5],["banco_igl",8,5],["banco_igl",2,6],["banco_igl",8,6],["ventana_int",3,1],["ventana_int",9,1],["alfombra",6,3,{w:1,h:5}],["mesa_alquimia",1,2],["caldero",0,6]],[{id:"ysolde",x:6,y:3,dir:"abajo"},{id:"varo",x:10,y:3,dir:"izq"}]);
MAPAS.horno=interior("horno","Horno y Despensa Trigal","madera","yeso",[["horno_pan",0,2],["mostrador",5,3,{w:4}],["sacos",10,2],["sacos",10,6],["cajas",3,6],["ventana_int",6,1]],[{id:"fenna",x:6,y:2,dir:"abajo"}]);
MAPAS.almacen=interior("almacen","Almacén Merlán","madera","yeso",[["mostrador",4,3,{w:4}],["estante",0,1],["estante",9,1],["cajas",1,6],["cajas",10,6],["sacos",2,4],["barril",11,4],["maniqui",7,2],["telar",7,6]],[{id:"corvin",x:5,y:2,dir:"abajo"},{id:"mirelle",x:9,y:5,dir:"izq"}]);
// Torre del Vigía: se entra por la puerta de la ruina de los Llanos; Grukk espera dentro, al fondo.
MAPAS.torre=interior("torre","Torre del Vigía","piedra_int","piedra",[["ventana_int",3,1],["ventana_int",9,1],["alfombra",5,3,{w:2,h:5}],["barril",0,2],["barril",11,2],["cajas",1,6],["cajas",10,6],["heno",0,4],["heno",11,4],["cofre",1,3]],[]);
MAPAS.torre.fuera="llanos";MAPAS.torre.fondo="torre"; /* T89: fondo de combate propio (fondo_torre.png); mientras no esté el PNG se ve el de respaldo */MAPAS.torre.salidas[0].afuera="torre";
MAPAS.torre.spawns=[{especie:"grukk",area:[6,2,6,2],n:1,jefe:1}];
if(typeof module!=="undefined")module.exports={MAPAS};
