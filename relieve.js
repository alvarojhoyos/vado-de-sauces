// Desniveles del mapa: acantilados, cuestas y escalones que cambian por dónde se puede pasar.
// Son suelos como los demás, así que se guardan con el mapa y se pintan también desde el editor de mapas:
//   risco    pared del acantilado vista de frente (lo alto queda al norte). No se pasa.
//   risco_n, risco_o, risco_e   borde norte, oeste y este de una meseta. No se pasa.
//   cuesta   rampa que une lo bajo (sur) con lo alto (norte). Subirla cuesta más tiempo.
//   escalon  bancal bajo: no se sube, pero el jugador lo salta de norte a sur. Criaturas y vecinos dan la vuelta.
// Va antes de zonas.js, que lo usa al crear los mapas, y después de arte-png.js.
const RELIEVE=new Set(["risco","risco_n","risco_o","risco_e","cuesta","escalon","boca"]); // boca: se ve como risco pero se pasa; es el hueco detrás del arco de una mina o una cripta
const SUELO_SOLIDO=new Set(["agua","lava","pared","pared_piedra","pared_mina","risco","risco_n","risco_o","risco_e","escalon"]);

// Pone desniveles sobre un mapa a partir de un dibujo de texto. y0: fila donde empieza. Punto o espacio: se queda el suelo que hubiera.
const RELIEVE_LETRA={"#":"risco","^":"risco_n","<":"risco_o",">":"risco_e","=":"cuesta","v":"escalon"};
function relieve(m,y0,filas){filas.forEach((f,j)=>[...f].forEach((c,x)=>{const k=RELIEVE_LETRA[c];if(k&&m.suelo[y0+j]&&x<m.w)m.suelo[y0+j][x]=k}))}

// Cortado de dos filas (y es la de arriba), de lado a lado del mapa si no se dan x0 y x1.
// cuestas: columnas donde empieza cada una (2 de ancho). escalones: igual (3 de ancho).
function cortado(m,y,{cuestas=[],escalones=[],x0=0,x1=m.w-1}){const en=(l,x,n)=>l.some(a=>x>=a&&x<a+n);
 for(let x=x0;x<=x1;x++){if(en(escalones,x,3)){m.suelo[y+1][x]="escalon";continue}m.suelo[y][x]=m.suelo[y+1][x]=en(cuestas,x,2)?"cuesta":"risco"}}
// Meseta de w×h casillas contando sus bordes: una fila de borde arriba (si no empieza en la fila 0) y dos de pared abajo.
function meseta(m,x,y,w,h,o){const b=y+h-2;if(y>0)for(let i=x;i<x+w;i++)m.suelo[y][i]="risco_n";
 for(let j=y>0?y+1:0;j<b;j++){m.suelo[j][x]="risco_o";m.suelo[j][x+w-1]="risco_e"}cortado(m,b,{...o,x0:x,x1:x+w-1})}

// Casilla a la que lleva un paso del jugador, o null si no se puede. (x,y) es la casilla de delante; libre(x,y) dice si está libre.
// Rampa de lado (dir "ne" sube hacia la derecha, "no" hacia la izquierda): casillas en diagonal dentro de w×h desde {x,y}; k cuenta columnas desde abajo.
const enLateral=(e,x,y)=>{const k=e.dir==="ne"?x-e.x:e.x+e.w-1-x,fila=k=>e.y+e.h-1-Math.round(Math.min(k,e.w-1)*(e.h-1)/(e.w-1));return k>=0&&k<e.w&&(y===fila(k)||y===fila(k+1))};
// En ella, andar de lado sube o baja un peldaño en diagonal.
function pasoLateral(m,x,y,dir){const dx=dir==="der"?1:dir==="izq"?-1:0;if(!dx)return null;
 for(const e of(m.formas||{}).escaleras||[])if(e.dir==="ne"||e.dir==="no"){const ny=y+((e.dir==="ne")===(dx>0)?-1:1);if(enLateral(e,x-dx,y)&&enLateral(e,x,ny))return[x,ny]}return null}
function destinoPaso(m,x,y,dir,libre){const d=pasoLateral(m,x,y,dir);if(d&&libre(...d))return d;if(libre(x,y))return[x,y];
 return dir==="abajo"&&(m.suelo[y]||[])[x]==="escalon"&&libre(x,y+1)?[x,y+1]:null}
const esSalto=(m,x0,y0,x,y)=>x===x0&&y-y0===2&&(m.suelo[y0+1]||[])[x]==="escalon";
// Cuánto dura un paso respecto a uno en llano.
const ritmoPaso=(m,x0,y0,x,y)=>(m.suelo[y]||[])[x]==="escalera"?1.4:esSalto(m,x0,y0,x,y)?1.5:y<y0&&(m.suelo[y]||[])[x]==="cuesta"?1.7:1;
// Altura (en píxeles del mundo) de quien está a mitad de un salto.
const alturaSalto=(m,e)=>e.mov&&esSalto(m,e.mov.x0,e.mov.y0,e.x,e.y)?Math.round(Math.sin(Math.min(1,e.mov.t)*Math.PI)*12):0;

// ---------- dibujo (cuadros de 64x64; usa las texturas de suelo que ya hay) ----------
{const TONOS=new Map(),osc=(h,f)=>{const n=f*32+.5|0,k=h+n;let c=TONOS.get(k);if(!c)TONOS.set(k,c=oscurecer(h,n/32));return c}; // tonos ya calculados: el mapa se prepara antes
 const en=(m,x,y)=>{const k=(m.suelo[y]||[])[x];return k==="boca"?"risco":k};
 const cerca=(m,x,y)=>{for(let r=1;r<4;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const k=en(m,x+i,y+j);if(k&&!SUELO_SOLIDO.has(k)&&!RELIEVE.has(k))return k==="flores"?"pasto":k}return null};
 // Suelo normal más cercano en una dirección (o, si no hay, el de alrededor), para que el borde continúe el terreno de cada lado.
 const terreno=(m,x,y,dx,dy)=>{for(let i=1;i<8;i++){const k=en(m,x+dx*i,y+dy*i);if(!k)break;if(!RELIEVE.has(k)&&!SUELO_SOLIDO.has(k))return k==="flores"?"pasto":k}return cerca(m,x,y)};
 const pinta=(k,x,y)=>SUELO[k||"hierba_seca"](x,y,0);
 // Pared de roca viva: columnas de alto desigual con grietas entre ellas. Si algún día existe arte/suelos/suelo_risco.png (64x64), manda ese dibujo.
 // El color sale de m.risco: sin él, piedra gris; "ceniza", roca volcánica; "arena", arenisca.
 const TINTES={gris:["#3b342e","#57493f","#75665a","#94846f","#b5a68c","#cfc2a6"],ceniza:["#1d1a1c","#2f2a2d","#453e42","#5c5357","#756a6d","#8f8485"],arena:["#4a2818","#6e3e24","#8c5232","#aa6c40","#c48a56","#dbab78"]};
 // Se calculan 8×4 cuadros y se repiten: una zona con mucha pared se prepara igual de rápido.
 const HECHAS={};
 const roca=(m,x0,y0)=>{const tinte=TINTES[m.risco]?m.risco:"gris",c=arteDe(tinte==="gris"?"suelo_risco":"suelo_risco_"+tinte);if(c&&c.width===64&&c.height===64)return pxDePNG(c);const ROCA=TINTES[tinte];x0&=7;y0&=3;const k=tinte+x0+","+y0,h0=HECHAS[k];
  if(h0){const u=P64();u.g=h0.map(f=>f.slice());return u}const t=P64();
  cada(t,x0,y0,(X,Y)=>{const u=X+(suave(X,Y,9,41)-.5)*7,col=Math.floor(u/13),l=((u%13)+13)%13,v=Y+rz(col,5,42)*40,blo=Math.floor(v/27),h=((v%27)+27)%27;
   if(l<1.4)return ROCA[0];if(h<1.5)return ROCA[1];
   let k=l<4?4:l<9?3:2;k+=rz(col,blo,43)<.35?-.6:.2;if(h<4)k+=.8;if(h>23)k-=.7;if(suave(X,Y,3,44)>.72)k-=.8;return ROCA[Math.max(1,Math.min(5,Math.round(k)))]});HECHAS[k]=t.g.map(f=>f.slice());return t};
 window.rocaRelieve=roca;window.TINTES_ROCA=TINTES; // los usa formas.js
 const onda=(i,x,y,s)=>Math.round((suave(i,x*7+y*3+s,7,31)-.5)*8);
 // El terreno de al lado queda alto si por debajo tiene su propio desnivel.
 const baja=(m,x,y)=>{const k=en(m,x,y);return k!==undefined&&!RELIEVE.has(k)&&!["risco","escalon"].includes(en(m,x,y+1))};
 const BORDE=26,CANTO=12; // px de terreno bajo y de canto de roca en los bordes de una meseta
 // Recorta por los lados bajos: fuera el terreno bajo, luego el canto de piedra; dentro queda lo que ya estaba dibujado.
 function bordes(t,m,x,y,lados){if(!lados.length)return;const R=roca(m,x,y),B={};
  const D={n:[0,-1],o:[-1,0],e:[1,0]};
  for(const l of lados){const[dx,dy]=D[l],k=en(m,x+dx,y+dy);B[l]=k==="risco"?roca(m,x,y):pinta(terreno(m,x,y,dx,dy),x,y)}
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){let d=99,l;
   for(const q of lados){const v=q==="n"?j-onda(x*64+i,0,y,1):q==="o"?i-onda(y*64+j,x,0,2):63-i-onda(y*64+j,x,0,3);if(v<d){d=v;l=q}}
   if(d<BORDE)t.p(i,j,l==="e"&&d>BORDE-12?osc(B[l].g[j][i],.62):B[l].g[j][i]);
   else if(d<BORDE+CANTO)t.p(i,j,d<BORDE+2?"#3a352e":osc(R.g[j][i],l==="e"?.72:1.12));
   else if(d<BORDE+CANTO+2)t.p(i,j,osc(t.g[j][i],l==="e"?.8:1.2))}}
 const DIB={
  risco(m,x,y){const t=roca(m,x,y),alto=y>0&&en(m,x,y-1)!=="risco",pie=en(m,x,y+1)!=="risco";
   for(let j=0;j<64;j++)for(let i=0;i<64;i++)t.p(i,j,osc(t.g[j][i],pie?.9-.4*j/63:1));
   if(alto){const H=pinta(terreno(m,x,y,0,-1),x,y);for(let i=0;i<64;i++){const b=16+onda(x*64+i,0,y,5);for(let j=0;j<b;j++)t.p(i,j,j>b-3?osc(H.g[j][i],1.22):H.g[j][i]);for(let j=b;j<b+6;j++)t.p(i,j,osc(t.g[j][i],.5+.07*(j-b)))}}
   bordes(t,m,x,y,[...(baja(m,x-1,y)?["o"]:[]),...(baja(m,x+1,y)?["e"]:[])]);return t},
  risco_n(m,x,y){const t=pinta(terreno(m,x,y,0,1),x,y);bordes(t,m,x,y,["n",...(baja(m,x-1,y)?["o"]:[]),...(baja(m,x+1,y)?["e"]:[])]);return t},
  risco_o(m,x,y){const t=pinta(terreno(m,x,y,1,0),x,y);bordes(t,m,x,y,["o"]);return t},
  risco_e(m,x,y){const t=pinta(terreno(m,x,y,-1,0),x,y);bordes(t,m,x,y,["e"]);return t},
  cuesta(m,x,y){let q=x;while(en(m,q-1,y)==="cuesta")q--; // toda la cuesta lleva el suelo de su primera columna
   const t=pinta(terreno(m,q,y,0,-1),x,y),W=en(m,x-1,y)!=="cuesta",E=en(m,x+1,y)!=="cuesta";
   for(let j=0;j<64;j++)for(let i=0;i<64;i++){const s=(j+onda(x*64+i,0,y,6)/4+64)%16;let f=s<2?1.25:s>=13?.55:.98-.012*s;if(W&&i<8)f*=.6;if(E&&i>57)f*=.75;t.p(i,j,osc(t.g[j][i],f))}
   return t},
  escalon(m,x,y){const t=pinta(terreno(m,x,y,0,-1),x,y),L=pinta(terreno(m,x,y,0,1),x,y),R=roca(m,x,y);
   for(let i=0;i<64;i++){const b=20+onda(x*64+i,0,y,7);for(let j=b-3;j<64;j++)t.p(i,j,j<b?osc(t.g[j][i],1.22):j<b+26?osc(R.g[j][i],j<b+3?.55:.95-.02*(j-b)):osc(L.g[j][i],Math.min(1,.5+.04*(j-b-26))))}
   return t}};
 // Cuadro de un desnivel; null si ese suelo no lo es.
 // Con arte/suelos/suelo_<cuesta|escalon|escalera>.png (64×64) manda ese dibujo; suelo_risco.png lo usa roca(). La boca no: va en bloques bajo el arco de la mina y repetida se vería varias veces.
 const dibujoSuelo=k=>{const c=["cuesta","escalon","escalera"].includes(k)&&typeof arteDe==="function"&&arteDe("suelo_"+k);return c&&c.width===64&&c.height===64?pxDePNG(c):null};
 window.dibujoSuelo=dibujoSuelo;
 window.cuadroRelieve=(m,x,y)=>{const k=en(m,x,y);return RELIEVE.has(k)?dibujoSuelo((m.suelo[y]||[])[x])||DIB[k](m,x,y):null};
 // Sombra que deja la pared del acantilado en el suelo que tiene justo debajo.
 window.sombraRelieve=(t,m,x,y)=>{if(en(m,x,y-1)!=="risco")return;for(let j=0;j<14;j++)for(let i=0;i<64;i++)t.p(i,j,osc(t.g[j][i],.6+.028*j))};
 // Muestra suelta para la paleta del editor.
 const L={risco:[1,0],risco_n:[0,1],risco_o:[0,1],risco_e:[0,1],cuesta:[0,1],escalon:[0,1]};
 for(const k in L)SUELO[k]=(x,y)=>{const m={suelo:Array.from({length:3},()=>Array(3).fill("hierba_seca"))};m.suelo[1][1]=k;if(k==="risco")m.suelo[1]=[k,k,k];return DIB[k](m,1,1)};
}
