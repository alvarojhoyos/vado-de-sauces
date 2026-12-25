// Comerciantes ambulantes: recorren algunos caminos entre aldeas, una zona por día. PROPUESTO (25-12-2026): nombres, textos, rutas, surtido y precios sin aprobar.
// Dónde está cada uno sale solo de la fecha del juego, así que no se guarda nada y en red todos lo ven en el mismo sitio. No se anuncian: se encuentran por el camino.
{
const AMBULANTES={
 baldomero:{
  ruta:["ribera_2","camino_1","camino_2","vega_1","camino_2","camino_1"], // del Vado a Aurelia y vuelta
  npc:{nombre:"Baldomero Cuerda",papel:"Buhonero del Camino Real",nacido:363,
   a:{complexion:"robusto",altura:"media",rostro:"redondo",armadura:"cuero",arma:"nada",escudo:"no",raza:"humano",genero:"masculino",piel:"morena",pelo:"corto",peloColor:"castano",barba:"corta",ropa:"marron"},
   saludo:"—Alto ahí, que no te conozco. Baldomero, buhonero. Si traes monedas, ya somos casi amigos.",
   otra:["—Otra vez tus botas por mi camino. Mira sin miedo, que mirar es gratis.","—Las losas del rey me rompen las ruedas y los salteadores, el sueño. ¿Qué te falta?"]},
  tienda:{nombre:"El fardo de Baldomero",vende:[
   {objetos:["pocion_menor","pocion","tonico_mana","tonico_ene","antidoto","vendas","unguento","racion","cana_pescar","lombrices"]},
   {piezas:["amuleto","anillo","daga"],niveles:[9,13],rareza:"Poco común"}]}},
 samira:{
  ruta:["terrazas_2","palmeral_1","salinas_2","caravanas_2","salinas_2","palmeral_1"], // de la Peña a las caravanas y vuelta
  npc:{nombre:"Samira",papel:"Aguadora de las caravanas",nacido:378,
   a:{complexion:"delgado",altura:"alta",rostro:"alargado",armadura:"tela",arma:"nada",escudo:"no",raza:"humano",genero:"femenino",piel:"oscura",pelo:"largo",peloColor:"negro",ropa:"azul"},
   saludo:"—Primero bebe, luego hablas. No me debes nada por el primer trago; por lo demás, sí.",
   otra:["—Sigues entero. En estos caminos eso ya es saber comprar.","—El agua pesa y la sombra se acaba. Elige rápido."]},
  tienda:{nombre:"Las alforjas de Samira",vende:[
   {objetos:["racion","empanada","pocion_menor","antidoto","unguento","agua_bendita","tonico_mana_menor","tonico_ene_menor","vendas"]},
   {piezas:["arco","daga","tela","cuero"],niveles:[5,7],rareza:"Poco común"}]}},
 brigida:{
  ruta:["trampas_1","trampas_2","llanos_3","llanos_2","llanos_3","trampas_2"], // del valle de Albanieve a los Llanos y vuelta
  npc:{nombre:"Brígida Trineo",papel:"Mercachifle del paso",nacido:351,
   a:{complexion:"mediano",altura:"baja",rostro:"cuadrado",armadura:"cuero",arma:"nada",escudo:"no",raza:"enano",genero:"femenino",piel:"clara",pelo:"mono",peloColor:"plata",ropa:"rojo"},
   saludo:"—¿Y tú quién eres? Da igual: el frío no pregunta y yo tampoco. Brígida. Vendo lo que hace falta antes de que haga falta.",
   otra:["—Vuelves con todos los dedos. Bien. ¿Compras o vendes?","—Camino despacio porque el trineo no tiene prisa. Tú tampoco la tengas al elegir."]},
  tienda:{nombre:"El trineo de Brígida",vende:[
   {objetos:["racion","vendas","pocion_menor","tonico_ene_menor","tonico_mana_menor","antidoto"]},
   {piezas:["daga","lanza","tela","cuero","redondo"],niveles:[3,5],rareza:"Común"}]}}};
const DESDE=6,HASTA=22; // fuera de estas horas buscan refugio y no están en el camino
for(const[id,A]of Object.entries(AMBULANTES)){
 NPCS[id]={...A.npc,ambulante:1,a:{...normalizar(A.npc.a),arte:id}};
 // Cobran un 20 % más que en una tienda de aldea: traen las cosas hasta el camino.
 TIENDAS[id]={tipo:"ambulante",npc:id,nombre:A.tienda.nombre,capital:2000,recargo:1.2,vende:pj=>surtido(A.tienda.vende,pj)}}
const zonaDe=(id,dia)=>{const r=AMBULANTES[id].ruta;return r[((dia%r.length)+r.length)%r.length]};
// Un hueco junto al camino: se sale andando desde la primera salida hacia el siguiente punto de la ruta y se toma la primera casilla, a 4 pasos o más, con las 8 de alrededor libres. Así no tapa el paso, tampoco en mapas del editor.
const huecos=new WeakMap();
function hueco(mapa){if(huecos.has(mapa))return huecos.get(mapa);
 const enSalida=(x,y)=>(mapa.salidas||[]).some(s=>x>=s.x&&x<s.x+(s.w||1)&&y>=s.y&&y<s.y+(s.h||1));
 const pisable=(x,y)=>x>=0&&y>=0&&x<mapa.w&&y<mapa.h&&!mapa.solido[y][x]&&!enSalida(x,y)&&!(mapa.puertas||[]).some(p=>p.x===x&&p.y===y);
 const claro=(x,y)=>[-1,0,1].every(i=>[-1,0,1].every(j=>pisable(x+i,y+j)))&&!(mapa.objs||[]).some(o=>Math.abs(o.x-x)<=1&&Math.abs(o.y-y)<=1&&(o.texto||o.usar));
 const s=(mapa.salidas||[])[0],de=s?[Math.min(mapa.w-2,Math.max(1,s.x)),Math.min(mapa.h-2,Math.max(1,s.y))]:[mapa.w>>1,mapa.h>>1];
 const vis=new Map([[de.join(),0]]),q=[de];let r=null;
 while(q.length&&!r){const[x,y]=q.shift(),d=vis.get(x+","+y);if(d>=4&&claro(x,y)){r=[x,y];break}
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,k=X+","+Y;if(X<0||Y<0||X>=mapa.w||Y>=mapa.h||vis.has(k)||mapa.solido[Y][X])continue;vis.set(k,d+1);q.push([X,Y])}}
 huecos.set(mapa,r);return r}
window.AMBULANTES=AMBULANTES;
window.zonaAmbulante=zonaDe;
// Quiénes están ahora en este mapa: [{id,x,y}]. f = fecha del juego ({diaAbs,h}).
window.ambulantesEn=(mid,mapa,f)=>f.h<DESDE||f.h>=HASTA?[]:Object.keys(AMBULANTES).filter(id=>zonaDe(id,f.diaAbs)===mid).map(id=>{const t=hueco(mapa);return t&&{id,x:t[0],y:t[1]}}).filter(Boolean);
}
