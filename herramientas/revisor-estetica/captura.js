// Revisor de estética: se añade al final de una copia de index.html y dibuja láminas numeradas con lo que el juego enseña.
// index_revisor.html#indice  -> deja en window.REV_INDICE los grupos y sus nombres; al acabar, window.REV_LISTO
// index_revisor.html#<grupo>.<pagina> -> dibuja esa lámina en la esquina superior izquierda
(async()=>{
// perfil aparte del navegador: sin partida guardada, «Nueva partida» no recarga la página a mitad de la foto
try{localStorage.clear()}catch(e){}
const ANCHO=1560,ALTO=1120,espera=ms=>new Promise(r=>setTimeout(r,ms));
const [grupo,pag]=(location.hash.slice(1)||"indice").split(".");
try{await window.ARTE_PRONTO;await window.ARTE_TARDE;await window.ARTE_FINO}catch(e){}
const claves=r=>Object.keys(ARTE).filter(k=>r.test(k)).sort();
// copias de dos ayudas de juego.js (allí son privadas)
const lienzo=px=>px.esc===2?lienzoDe(px.g):doble(lienzoDe(px.g));
const objArte=o=>{const tp=(window.tipoArte&&tipoArte(o))||o.tipo;const a=o.tipo==="casa"?casa(o.w,o.h,o.estilo):o.tipo==="arbol"?arbol(o.v||0):o.tipo==="pino"?pino():o.tipo==="sauce"?sauce():o.tipo==="flores_obj"?PROP.flores():o.tipo==="tablon_int"?PROP.tablon():o.tipo==="mostrador"?PROP.mostrador(o.w||3):PROP[tp]();return{img:lienzo(a.px),ox:a.ox,oy:a.oy}};
const prepararMapa=id=>_dbg.prepararMapa(id);
const prueba=f=>{try{const c=f();return c&&c.width?c:null}catch(e){return null}};
// Cada aldea tiene su propio arte: cada cosa se dibuja con el de la aldea del mapa donde está.
const enAldea=(al,f)=>{const antes=ALDEA.id;usarAldea(al);try{return f()}finally{usarAldea(antes)}};
const CASAS=new Map(),USADOS=new Map(),vistas=new Set();
for(const id in MAPAS){const al=aldeaDeMapa(id)||"vado_de_sauces";for(const o of MAPAS[id].objs||[])enAldea(al,()=>{
 if(o.tipo==="casa"){const img=prueba(()=>objArte(o).img);if(!img)return;const foto=img.toDataURL();if(!vistas.has(foto)){vistas.add(foto);CASAS.set(id+" "+o.w+"x"+o.h+" "+o.x+","+o.y,img)}}
 else{const t=o.tipo==="flores_obj"?"flores":o.tipo==="tablon_int"?"tablon":(window.tipoArte&&tipoArte(o))||o.tipo;if(!USADOS.has(t))USADOS.set(t,al)}})}
// lo que no está en ningún mapa y solo existe como dibujo por código ya no lo ve nadie: no se revisa
const OBJETOS=["arbol","pino","sauce",...Object.keys(PROP).filter(k=>!["casa","arbol","pino","sauce"].includes(k))].filter(k=>USADOS.has(k)||ARTE["obj_"+k]);
const npcs=()=>Object.keys(NPCS);
const CREADOR={"creador: raza":["raza"],"creador: raza, mujer":["raza","femenino"],"creador: cuerpo":["cuerpo"],"creador: pelo y barba":["pelo"],"creador: pelo, mujer":["pelo","femenino"],"creador: ropa":["ropa"],"creador: quién eres":["quien"]};
const G={
 objetos:{titulo:"Objetos del mapa",c:6,f:4,ids:()=>OBJETOS,ver:k=>prueba(()=>enAldea(USADOS.get(k)||"vado_de_sauces",()=>objArte({tipo:k}).img))},
 casas:{titulo:"Casas y edificios",c:4,f:3,ids:()=>[...CASAS.keys()],ver:k=>CASAS.get(k)},
 suelos:{titulo:"Suelos",c:6,f:4,ids:()=>Object.keys(SUELO),ver:k=>prueba(()=>{const c=document.createElement("canvas");c.width=c.height=192;const x=c.getContext("2d");for(let j=0;j<3;j++)for(let i=0;i<3;i++)x.drawImage(lienzo(SUELO[k](i,j,0)),i*64,j*64);return c})},
 criaturas:{titulo:"Criaturas",c:6,f:4,ids:()=>Object.keys(ESPECIES),ver:k=>prueba(()=>sprMon(k,0,false))},
 vecinos:{titulo:"Personajes en el mapa",c:6,f:4,ids:npcs,ver:k=>prueba(()=>spritePJ(NPCS[k].a,"abajo",0))},
 retratos:{titulo:"Retratos de conversación",c:6,f:4,ids:()=>claves(/^retrato_.*_neutral$/),ver:k=>ARTE[k]},
 iconos:{titulo:"Iconos",c:8,f:6,ids:()=>[...new Set([...(window.REV_ICONOS||[]),...claves(/^icono_/).map(k=>k.slice(6))])].sort(),ver:k=>prueba(()=>ICONO(k))},
 mapas:{titulo:"Mapas",c:2,f:2,ids:()=>Object.keys(MAPAS),ver:async k=>{try{prepararMapa(k);await espera(600);MAPAS[k].listo=0;const m=prepararMapa(k),c=document.createElement("canvas");c.width=m.fondos[0].width;c.height=m.fondos[0].height;const x=c.getContext("2d");x.drawImage(m.fondos[0],0,0);
   [...m.dibujables].sort((a,b)=>(a.o.orden??a.o.y)-(b.o.orden??b.o.y)).forEach(({o,a})=>x.drawImage(a.img,(o.x*T+a.ox)*2,(o.y*T+a.oy)*2));return c}catch(e){return null}}},
 pantallas:{titulo:"Pantallas y menús",c:1,f:1,ids:()=>["titulo","en el mapa","inventario","habilidades","combate","tienda",...Object.keys(CREADOR)],ver:null}
};
// ---------- el personaje del jugador ----------
// Solo dibujos propios (spriteExt y gestoPJ): lo que no tenga figura no se enseña; queda apuntado en window.REV_FALTAN.
const FALTAN=[];
const RAZ=Object.keys(RAZAS),PELOS=["corto","largo","melena","coleta","trenza","mono","rizado","flequillo","cresta","rapado"];
const PIEL_DE={humano:"media",elfo:"clara",semielfo:"clara",enano:"media",mediano:"morena",gnomo:"clara",orco:"verde",draconido:"roja",tiflin:"lila"};
const ROPAS=["azul","rojo","verde","morado","ocre","negro"],VISTAS=["abajo","der","arriba"],ANDAR=[0,1,2,3,4,5,6,7];
const CUERPOS=RAZ.flatMap(r=>["masculino","femenino"].map(g=>({r,g,id:r+" "+(g==="femenino"?"mujer":"hombre")})));
const pj=(c,i,extra)=>({raza:c.r,genero:c.g,piel:PIEL_DE[c.r]||"media",rostro:"ovalado",pelo:PELOS[i%9],barba:"no",peloColor:Object.keys(PELO)[i%6],ropa:ROPAS[i%6],pantalon:Object.keys(PANT)[i%7],arma:"nada",escudo:"no",...extra});
const fig=(o,d,paso=0,anim)=>spriteExt(o,d,paso,anim);
// varias figuras en fila, recortadas todas por la misma caja para que se vean grandes y a la misma altura
const tira=(id,L)=>{if(!L.length||L.some(c=>!c)){FALTAN.push(id);return null}
 let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const c of L){const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i]){const X=(i>>2)%c.width,Y=(i>>2)/c.width|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}}
 if(x1<0){FALTAN.push(id);return null}
 const w=x1-x0+1,h=y1-y0+1,o=document.createElement("canvas");o.width=L.length*(w+4)-4;o.height=h;const x=o.getContext("2d");L.forEach((c,i)=>x.drawImage(c,x0,y0,w,h,i*(w+4),0,w,h));return o};
const vistas3=(id,o)=>tira(id,VISTAS.map(d=>fig(o,d)));
// cada lista es [nombre, función que dibuja]
const grupoPJ=(titulo,c,f,nota,lista)=>{let m;const ver=()=>m||(m=new Map(lista()));return{titulo,c,f,nota,ids:()=>[...ver().keys()],ver:k=>prueba(()=>ver().get(k)())}};
const CON_PELO=CUERPOS.filter(c=>c.r!=="draconido");
const andando=anim=>()=>CUERPOS.flatMap((c,i)=>VISTAS.map((d,j)=>{const id=c.id+" · "+["frente","lado","espalda"][j],o=pj(c,i,{pelo:PELOS[(i+j*3)%9]});return[id,()=>tira(id,ANDAR.map(k=>fig(o,d,0,anim+k)))]}));
const NOTA_MOV="Cada casilla son 8 cuadros seguidos de la misma figura moviéndose. Señala pelo o cabeza que se descuadra, flota o salta entre cuadros, trozos que desaparecen, huecos o un cuadro que no se parece a los demás. La postura de piernas y brazos cambia a propósito.";
const NOTA_FIG="Son figuras del personaje que controla el jugador. Señala pelo o barba mal puestos o flotando, cabeza que no encaja con el cuerpo, huecos, colores que se meten donde no van o equipo mal colocado.";
// piezas con nombre propio que tienen dibujo puesto
const ranura=t=>t==="casco"?"cabeza":["tela","cuero","malla"].includes(t)?"cuerpo":["redondo","cometa"].includes(t)?"secundaria":t==="botas"?"pies":"arma";
const conPieza=(o,id)=>{const t=UNICAS[id].tipo,r=ranura(t),e={[r]:{tipo:t,unica:id}};return{...o,...(r==="arma"?{arma:t}:r==="secundaria"?{escudo:t}:r==="cuerpo"?{armadura:t}:{}),...aspectoPrendas(e)}};
const PIEZAS=()=>Object.keys(UNICAS).filter(k=>ranura(UNICAS[k].tipo)!=="pies"&&(ARTE["eq_"+k]||ARTE["eq_"+k+"_frente"]));
// copia de juego.js: la cabeza que asoma en la cama, con los ojos cerrados
const CUELLO={enano:40,mediano:43,gnomo:48,orco:26};
const cabeza=(img,raza)=>{const c=document.createElement("canvas"),w=c.width=img.width,al=c.height=img.height,g=c.getContext("2d");g.drawImage(img,0,0);const I=g.getImageData(0,0,w,al),d=I.data,
 cuello=Math.round((CUELLO[raza]||27)*al/80),en=(x,y)=>(y*w+x)*4,blanco=i=>d[i+3]&&d[i]>232&&d[i+1]>232&&d[i+2]>215,oscuro=i=>d[i+3]&&d[i]+d[i+1]+d[i+2]<260,ojos=[];
 for(let y=cuello-11;y<cuello-3;y++)for(let x=3;x<w-3;x++)if(blanco(en(x,y)))for(const s of[-1,1])for(let k=0;k<4;k++){const i=en(x+s*k,y);if(!blanco(i)&&!oscuro(i))break;ojos.push(i)}
 for(const i of ojos)d.set([122,66,44],i);g.putImageData(I,0,0);
 let y0=cuello,x0=w,x1=0;for(let y=0;y<cuello;y++)for(let x=0;x<w;x++)if(d[en(x,y)+3]>8){y0=Math.min(y0,y);x0=Math.min(x0,x);x1=Math.max(x1,x)}
 const h=cuello-y0,r=document.createElement("canvas");r.width=w;r.height=h;r.getContext("2d").drawImage(c,0,y0,w,h,0,0,w,h);return{img:r,h,cx:(x0+x1+1)/2}};
const enCama=(id,o)=>{const im=fig(o,"abajo");if(!im||!ARTE.act_dormir){FALTAN.push(id);return null}const c=cabeza(im,o.raza),s=document.createElement("canvas");s.width=320;s.height=180;const x=s.getContext("2d");x.imageSmoothingEnabled=false;
 x.drawImage(ARTE.act_dormir,0,0,320,180);x.save();x.translate(129-c.h/2,120);x.rotate(-Math.PI/2);x.drawImage(c.img,-c.cx,-c.h/2);x.restore();if(ARTE.act_manta_0)x.drawImage(ARTE.act_manta_0,118,96,96,48);
 const r=document.createElement("canvas");r.width=170;r.height=90;r.getContext("2d").drawImage(s,70,70,170,90,0,0,170,90);return r};
const ARMAS_DE=i=>[[["espada","hacha","maza","daga"][i%4],"redondo"],[["lanza","baculo"][i%2],"cometa"],["arco","no"]];
const GESTO_CON={tajo:g=>[g==="m"?"espada":"hacha","no"],mazazo:g=>[g==="m"?"maza":"baculo","no"],estocada:g=>[g==="m"?"daga":"lanza","no"],punetazo:()=>["nada","no"],patada:()=>["nada","no"],embate:g=>["espada",g==="m"?"redondo":"cometa"],disparo:()=>["arco","no"],conjuro:()=>["baculo","no"]};
const PJ={
 pj_quieto:grupoPJ("Jugador quieto (frente, lado, espalda)",3,3,NOTA_FIG,()=>CUERPOS.map((c,i)=>[c.id,()=>vistas3(c.id,pj(c,i))])),
 pj_peinados:grupoPJ("Jugador: peinados",3,5,NOTA_FIG,()=>CON_PELO.flatMap((c,i)=>PELOS.slice(0,9).map((p,j)=>{const id=c.id+" · "+p;return[id,()=>vistas3(id,pj(c,i,{pelo:p,peloColor:Object.keys(PELO)[(i+j)%6]}))]}))),
 pj_barbas:grupoPJ("Jugador: barbas",3,3,NOTA_FIG,()=>CON_PELO.filter(c=>c.g==="masculino").flatMap((c,i)=>["corta","larga"].map(b=>{const id=c.r+" · barba "+b;return[id,()=>vistas3(id,pj(c,i,{barba:b,pelo:"corto"}))]}))),
 pj_colores:grupoPJ("Jugador: pieles y colores",3,5,NOTA_FIG+" Cada casilla prueba un color en varias figuras.",()=>{const uno=(id,L)=>[id,()=>tira(id,L.map(([n,extra,d])=>fig(pj(CUERPOS[n],n,extra),d||"abajo")))];return[
  ...Object.keys(PIEL).map(v=>uno("piel "+v,[[0,{piel:v}],[1,{piel:v}],[6,{piel:v}],[12,{piel:v}],[17,{piel:v},"der"]])),
  ...Object.keys(PELO).map(v=>uno("pelo "+v,[[0,{peloColor:v,barba:"larga",pelo:"corto"}],[1,{peloColor:v,pelo:"melena"}],[3,{peloColor:v,pelo:"trenza"},"arriba"],[6,{peloColor:v,pelo:"coleta"},"der"]])),
  ...ROPAS.map(v=>uno("ropa "+v,[[0,{ropa:v}],[1,{ropa:v},"der"],[7,{ropa:v}],[12,{ropa:v},"arriba"]])),
  ...Object.keys(PANT).map(v=>uno("pantalón "+v,[[0,{pantalon:v}],[1,{pantalon:v},"der"],[7,{pantalon:v}],[12,{pantalon:v},"arriba"]]))]}),
 pj_caminar:grupoPJ("Jugador caminando",2,5,NOTA_MOV,andando("a")),
 pj_correr:grupoPJ("Jugador corriendo",2,5,NOTA_MOV,andando("c")),
 pj_dormir:grupoPJ("Jugador durmiendo",3,5,"Es la cabeza del personaje dormido en la cama, con los ojos cerrados. Señala cabeza cortada, mal puesta, flotando sobre la almohada o con los ojos raros.",()=>CUERPOS.map((c,i)=>[c.id,()=>enCama(c.id,pj(c,i))])),
 pj_gestos:grupoPJ("Jugador: gestos de combate",2,6,"Cada casilla son cuadros seguidos de un golpe de combate, de lado. Señala arma suelta de la mano o atravesando el cuerpo, pelo o cabeza descuadrados, huecos o un cuadro roto. La postura cambia a propósito.",()=>CUERPOS.flatMap((c,i)=>Object.keys(GESTO_CON).map(g=>{const id=c.id+" · "+g;return[id,()=>{const[arma,escudo]=GESTO_CON[g](c.g[0]),G=gestoPJ(pj(c,i,{arma,escudo}),g,"der");return tira(id,G?[1,2,3,4,5,6].filter(k=>k<G.n).map(k=>G.img(k)):[])}]}))),
 pj_armas:grupoPJ("Jugador con armas y escudos",3,5,NOTA_FIG+" Fíjate en que el arma esté en la mano y el escudo en su sitio.",()=>CUERPOS.flatMap((c,i)=>ARMAS_DE(i).map(([arma,escudo])=>{const id=c.id+" · "+arma+(escudo==="no"?"":" y escudo "+escudo);return[id,()=>vistas3(id,pj(c,i,{arma,escudo}))]}))),
 pj_piezas:grupoPJ("Jugador: piezas con nombre puestas",3,5,NOTA_FIG+" Cada casilla lleva una pieza de equipo distinta.",()=>PIEZAS().map((p,i)=>{const id=UNICAS[p].nombre||p;return[id,()=>vistas3(id,conPieza(pj(CUERPOS[(i*5)%18],i),p))]})),
 pj_tallas:grupoPJ("Jugador: armadura y casco en cada cuerpo",3,5,NOTA_FIG+" La armadura y el casco deben ajustarse a cada talla sin tapar la cara ni las manos.",()=>{const de=r=>PIEZAS().filter(p=>ranura(UNICAS[p].tipo)===r&&ARTE["eq_"+p+"_frente"]),A=de("cuerpo"),C=de("cabeza");return!A.length||!C.length?[]:CUERPOS.map((c,i)=>[c.id,()=>vistas3(c.id,conPieza(conPieza(pj(c,i),A[i%A.length]),C[i%C.length]))])})
};
Object.assign(G,PJ);
// lámina de estilo aprobado (tanda 1 y lo básico del mapa): va con cada pregunta para comparar
const REF=[["objetos","arbol"],["objetos","pozo"],["objetos","barril"],["casas",0],["vecinos","lia"],["vecinos","hagen"],["vecinos","remedios"],["retratos","retrato_hagen_34_neutral"],["criaturas","lobo"],["criaturas","jabali"],["suelos","pasto"],["objetos","mesa_alquimia"]];
if(grupo==="referencia"){
 const cv=document.createElement("canvas");cv.width=ANCHO;cv.height=ALTO;cv.style.cssText="position:fixed;left:0;top:0;z-index:2147483647";const x=cv.getContext("2d");x.fillStyle="#5b6150";x.fillRect(0,0,ANCHO,ALTO);
 for(let i=0;i<REF.length;i++){const[gr,k]=REF[i],img=await G[gr].ver(typeof k==="number"?G[gr].ids()[k]:k);if(!img)continue;const W=ANCHO/4,H=ALTO/3;let e=Math.min((W-16)/img.width,(H-16)/img.height);if(e>1)e=Math.floor(e);x.imageSmoothingEnabled=!!img.hd||e<1;x.drawImage(img.hd||img,(i%4)*W+(W-img.width*e)/2,(i/4|0)*H+(H-img.height*e)/2,img.width*e,img.height*e)}
 document.body.append(cv);return}
if(grupo==="indice"){
 const o={};for(const g in G)o[g]={titulo:G[g].titulo,c:G[g].c,f:G[g].f,nota:G[g].nota||"",ids:G[g].ids()};
 // cuántos píxeles de mundo ocupa en el juego cada píxel de la casilla, para enseñarlo a su tamaño real en el informe
 const MUNDO={objetos:()=>.5,criaturas:k=>Math.max((TAM[k]||3)/3,.7)/2};
 for(const g in MUNDO){o[g].juego=[];for(const k of G[g].ids()){const img=await G[g].ver(k);let e=0;if(img){e=Math.min((ANCHO/G[g].c-16)/img.width,(ALTO/G[g].f-40)/img.height);if(e>1)e=Math.floor(e)}o[g].juego.push(e?MUNDO[g](k)/e:0)}}
 o.criaturas.tam=Object.assign({},TAM);
 window.REV_INDICE=JSON.stringify(o);return}
const g=G[grupo],n=+pag||0;
if(grupo==="pantallas"){
 const q=s=>document.querySelector(s),que=g.ids()[n];if(que==="titulo"){const a=[...document.querySelectorAll("#titulo button")].find(b=>b.textContent.trim()==="Admin");if(a){let s=a;while(s){const t=s.nextElementSibling;s.remove();s=t}}return}
 if(CREADOR[que]){const[t,gen]=CREADOR[que];q("#ttNueva")?.click();await espera(1500);if(gen)q("#crear input[data-k=genero][value="+gen+"]")?.click();q("#crear [data-t="+t+"]")?.click();await espera(800);return}
 try{q("#ttNueva")?.click();await espera(300);empezarPartida(migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase:"mago",talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["vit","vit","vit"]})));
  for(let i=0;i<12;i++){await espera(300);q(".cine-saltar")?.click()}
  document.querySelectorAll(".cine").forEach(c=>c.remove());_dbg.cerrarModal();await espera(300);
  if(que==="inventario")q("#dock [data-p=inventario]").click();
  if(que==="habilidades")q("#dock [data-p=habilidades]").click();
  if(que==="combate")_dbg.iniciarCombate({tipo:"mon",esp:"lobo",id:"x",x:0,y:0,n:2});
  // la entrada al combate dura unos segundos antes de enseñar el menú
  if(que==="combate")await espera(7000);
  if(que==="tienda")_dbg.abrirTienda(Object.keys(TIENDAS)[0]);
 }catch(e){console.log("revisor",que,e.message)}
 return}
const items=g.ids().slice(n*g.c*g.f,(n+1)*g.c*g.f),cv=document.createElement("canvas");cv.width=ANCHO;cv.height=ALTO;
cv.style.cssText="position:fixed;left:0;top:0;z-index:2147483647;width:"+ANCHO+"px;height:"+ALTO+"px";
const x=cv.getContext("2d");let vacias=0;x.fillStyle="#5b6150";x.fillRect(0,0,ANCHO,ALTO);
const W=ANCHO/g.c,H=ALTO/g.f;
for(let i=0;i<items.length;i++){
 const cx=(i%g.c)*W,cy=(i/g.c|0)*H,img=await g.ver(items[i]);
 x.strokeStyle="#2b2a22";x.lineWidth=2;x.strokeRect(cx+1,cy+1,W-2,H-2);
 if(!img)console.log("revisor vacio",items[i]);if(img){let k=Math.min((W-16)/img.width,(H-40)/img.height);if(k>1)k=Math.floor(k);x.imageSmoothingEnabled=!!img.hd||k<1;x.drawImage(img.hd||img,Math.round(cx+(W-img.width*k)/2),Math.round(cy+30+(H-40-img.height*k)/2),img.width*k,img.height*k)}
 x.fillStyle="#fff";x.font="bold 18px sans-serif";x.fillText(String(n*g.c*g.f+i+1),cx+8,cy+22);
 x.font="13px sans-serif";x.fillStyle="#e8e2d0";x.fillText(String(items[i]).slice(0,Math.floor((W-70)/7)),cx+56,cy+21);
}
document.body.append(cv);window.REV_FALTAN=FALTAN;
})().then(()=>{window.REV_LISTO=1},e=>{window.REV_ERROR=String(e&&e.message||e)});
