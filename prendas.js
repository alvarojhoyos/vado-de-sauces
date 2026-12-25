// prendas.js — piezas con nombre propio y su dibujo sobre el personaje. Va después de externos.js y gestos.js.
// Una pieza única lleva it.unica = id. Sus dibujos son opcionales: el que falte se sustituye por el dibujo de siempre.
//   arte/iconos/icono_<id>.png        icono de 32×32
//   arte/equipo/eq_<id>.png           arma (vertical, punta arriba) o escudo (de frente)
//   arte/equipo/eq_<id>_<dir>.png     casco, o armadura de cuerpo (solo la prenda, sin brazos ni piernas): frente, lado (a la derecha) y espalda
// Nunca cambiar ni borrar un id ya publicado: rompería partidas guardadas.
const UNICAS={
 u_espada_alba:{tipo:"espada",nombre:"Filo del Alba"},
 u_escudo_sauce:{tipo:"redondo",nombre:"Muro del Sauce"},
 u_casco_vigia:{tipo:"casco",nombre:"Yelmo del Vigía"},
 u_malla_siete:{tipo:"malla",nombre:"Cota de las Siete Aldeas"}};
const arteDePieza=it=>it&&it.unica&&Object.hasOwn(UNICAS,it.unica)?it.unica:undefined;
// Lo que se añade al aspecto de un personaje para que se vean sus piezas con nombre.
function aspectoPrendas(e){const r={},p=(k,it)=>{const a=arteDePieza(it);if(a)r[k]=a};
 p("armaArte",e.arma);p("escudoArte",e.secundaria);p("cascoArte",e.cabeza);p("cuerpoArte",e.cuerpo);return r}
const clavePrendas=o=>[o.armaArte,o.escudoArte,o.cascoArte,o.cuerpoArte].map(x=>x||"").join("/");

// Caja de lo dibujado y centro de sus filas de abajo (donde va la empuñadura).
const _medidas=new Map();
function medidaPNG(im){let m=_medidas.get(im);if(m)return m;const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.drawImage(im,0,0);
 const d=x.getImageData(0,0,c.width,c.height).data,W=c.width;let x0=W,y0=c.height,x1=-1,y1=-1;
 for(let i=3;i<d.length;i+=4)if(d[i]){const X=(i>>2)%W,Y=(i>>2)/W|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
 let s=0,n=0;for(let Y=Math.max(y0,y1-2);Y<=y1;Y++)for(let X=x0;X<=x1;X++)if(d[(Y*W+X)*4+3]){s+=X;n++}
 m={x0,y0,x1,y1,w:x1-x0+1,h:y1-y0+1,pie:n?s/n:(x0+x1)/2};_medidas.set(im,m);return m}

// Altura de la mano sobre el borde de abajo del arma. El arco y el laúd se agarran por el centro.
const AGARRE={espada:4,daga:3,hacha:5,maza:5,lanza:11,baculo:15};
// Dibuja el arma propia con la mano en (mx,my). Devuelve false si no tiene dibujo.
function pintarArmaPNG(x,o,mx,my){const im=o.armaArte&&ARTE["eq_"+o.armaArte];if(!im)return false;const m=medidaPNG(im),g=AGARRE[o.arma];
 const ax=g===undefined?(m.x0+m.x1)/2:m.pie,ay=g===undefined?(m.y0+m.y1)/2:m.y1-g;
 x.drawImage(im,Math.round(mx-ax),Math.round(my-ay));return true}
const escudoPNG=o=>o.escudoArte&&ARTE["eq_"+o.escudoArte];
// Escudo propio centrado en (cx,cy).
function pintarEscudoPNG(x,o,cx,cy){const im=escudoPNG(o);if(!im)return false;const m=medidaPNG(im);x.drawImage(im,Math.round(cx-(m.x0+m.x1)/2),Math.round(cy-(m.y0+m.y1)/2));return true}

// La armadura se estira hasta la caja del torso de su talla: [ancho de frente y espalda, ancho de lado, bajo de la prenda desde la coronilla].
const TALLA={enano:"ancho",halfling:"bajo",gnomo:"bajo"},CAJA={medio:["mediano",28,19,48],ancho:["enano",33,24,42],bajo:["halfling",23,17,39]},HOMBRO=18,PIES=77;
// Coronilla, centro y ancho de la cabeza de un cuadro.
const _cabezas={};
function cabezaDe(n){if(_cabezas[n])return _cabezas[n];const im=ARTE[n],c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.drawImage(im,0,0);
 const d=x.getImageData(0,0,c.width,c.height).data,W=c.width;let t=-1,a=W,b=-1;for(let i=3;i<d.length;i+=4)if(d[i]){t=(i>>2)/W|0;break}
 for(let y=t;y<Math.min(c.height,t+12);y++)for(let X=0;X<W;X++)if(d[(y*W+X)*4+3]){a=Math.min(a,X);b=Math.max(b,X)}
 return _cabezas[n]={top:t,x:(a+b+1)/2,w:b-a+1}}
// Lienzo de 64×80 con la armadura y el casco propios puestos sobre el cuadro «n» (dirección d), o null si no hay ninguno.
const _prendas={};
function prendasDe(o,n,d){if(!o.cuerpoArte&&!o.cascoArte||!ARTE[n])return null;const k=clavePrendas(o)+o.raza+n+d;if(k in _prendas)return _prendas[k];
 const talla=TALLA[o.raza]||"medio",arm=o.cuerpoArte&&ARTE[`eq_${o.cuerpoArte}_${d}`],cas=o.cascoArte&&ARTE[`eq_${o.cascoArte}_${d}`];if(!arm&&!cas)return _prendas[k]=null;
 const c=document.createElement("canvas");c.width=64;c.height=80;const x=c.getContext("2d");x.imageSmoothingEnabled=false;const h=cabezaDe(n);
 if(arm){const[rep,af,al,bajo]=CAJA[talla],ref=`maniqui_m_${rep}_${d}_0`,r=ARTE[ref]?cabezaDe(ref):h,e=(PIES-h.top)/(PIES-r.top),w=(d==="lado"?al:af)*e,y=PIES-(PIES-r.top-HOMBRO)*e,m=medidaPNG(arm);
  x.drawImage(arm,m.x0,m.y0,m.w,m.h,Math.round(h.x-w/2),Math.round(y),Math.round(w),Math.round((bajo-HOMBRO)*e))}
 if(cas){const m=medidaPNG(cas),w=Math.min(h.w,22)+3,s=w/m.w;x.drawImage(cas,m.x0,m.y0,m.w,m.h,Math.round(h.x-w/2),h.top-2,w,Math.round(m.h*s))}
 return _prendas[k]=c}
// La figura con sus prendas encima; conserva las marcas que usan las cachés (_k, _m).
const _vestidas={};
function conPrendas(im,n,o,d){const p=prendasDe(o,n,d);if(!p)return im;const k=(im._k||n)+clavePrendas(o)+o.raza;if(_vestidas[k])return _vestidas[k];
 const c=document.createElement("canvas");c.width=64;c.height=80;const x=c.getContext("2d");x.drawImage(im,0,0);x.drawImage(p,0,0);c._k=k;c._m=im._m;return _vestidas[k]=c}
