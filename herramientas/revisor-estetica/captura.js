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
 pantallas:{titulo:"Pantallas y menús",c:1,f:1,ids:()=>["titulo","en el mapa","inventario","habilidades","combate","tienda"],ver:null}
};
// lámina de estilo aprobado (tanda 1 y lo básico del mapa): va con cada pregunta para comparar
const REF=[["objetos","arbol"],["objetos","pozo"],["objetos","barril"],["casas",0],["vecinos","lia"],["vecinos","hagen"],["vecinos","remedios"],["retratos","retrato_hagen_34_neutral"],["criaturas","lobo"],["criaturas","jabali"],["suelos","pasto"],["objetos","mesa_alquimia"]];
if(grupo==="referencia"){
 const cv=document.createElement("canvas");cv.width=ANCHO;cv.height=ALTO;cv.style.cssText="position:fixed;left:0;top:0;z-index:2147483647";const x=cv.getContext("2d");x.fillStyle="#5b6150";x.fillRect(0,0,ANCHO,ALTO);
 for(let i=0;i<REF.length;i++){const[gr,k]=REF[i],img=await G[gr].ver(typeof k==="number"?G[gr].ids()[k]:k);if(!img)continue;const W=ANCHO/4,H=ALTO/3;let e=Math.min((W-16)/img.width,(H-16)/img.height);if(e>1)e=Math.floor(e);x.imageSmoothingEnabled=!!img.hd||e<1;x.drawImage(img.hd||img,(i%4)*W+(W-img.width*e)/2,(i/4|0)*H+(H-img.height*e)/2,img.width*e,img.height*e)}
 document.body.append(cv);return}
if(grupo==="indice"){
 const o={};for(const g in G)o[g]={titulo:G[g].titulo,c:G[g].c,f:G[g].f,ids:G[g].ids()};
 // cuántos píxeles de mundo ocupa en el juego cada píxel de la casilla, para enseñarlo a su tamaño real en el informe
 const MUNDO={objetos:()=>.5,criaturas:k=>Math.max((TAM[k]||3)/3,.7)/2};
 for(const g in MUNDO){o[g].juego=[];for(const k of G[g].ids()){const img=await G[g].ver(k);let e=0;if(img){e=Math.min((ANCHO/G[g].c-16)/img.width,(ALTO/G[g].f-40)/img.height);if(e>1)e=Math.floor(e)}o[g].juego.push(e?MUNDO[g](k)/e:0)}}
 o.criaturas.tam=Object.assign({},TAM);
 window.REV_INDICE=JSON.stringify(o);return}
const g=G[grupo],n=+pag||0;
if(grupo==="pantallas"){
 const q=s=>document.querySelector(s),que=g.ids()[n];if(que==="titulo"){const a=[...document.querySelectorAll("#titulo button")].find(b=>b.textContent.trim()==="Admin");if(a){let s=a;while(s){const t=s.nextElementSibling;s.remove();s=t}}return}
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
document.body.append(cv);
})().then(()=>{window.REV_LISTO=1},e=>{window.REV_ERROR=String(e&&e.message||e)});
