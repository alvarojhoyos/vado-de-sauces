// prendas.js — piezas con nombre propio y su dibujo sobre el personaje. Va después de externos.js y gestos.js.
// Una pieza única lleva it.unica = id. Sus dibujos son opcionales: el que falte se sustituye por el dibujo de siempre.
//   arte/iconos/icono_<id>.png        icono de 32×32
//   arte/equipo/eq_<id>.png           arma (vertical, punta arriba) o escudo (de frente)
//   arte/equipo/eq_<id>_<dir>.png     casco, o armadura de cuerpo (solo la prenda, sin brazos ni piernas): frente, lado (a la derecha) y espalda
// Nunca cambiar ni borrar un id ya publicado: rompería partidas guardadas.
const UNICAS={
 // Las 23 candidatas del sorteo de tiendas (nivel 50). Cuatro características; la última es la pasiva que solo tiene esa pieza.
 // Valores propuestos, sin aprobar.
 u_espada_alba:{tipo:"espada",nombre:"Filo del Alba",venta:"arma",r:[{dan:8},{crit:5},{elem:{Luz:16}},{n:"Primer rayo",vamp:8}]},
 u_hacha_invierno:{tipo:"hacha",nombre:"Invierno de Yrsa",venta:"arma",r:[{dan:8},{perfora:10},{elem:{Hielo:16}},{n:"Escarcha que no suelta",est:{Ralentizado:30}}]},
 u_maza_campana:{tipo:"maza",nombre:"Badajo Mayor",venta:"arma",r:[{dan:10},{mod:{dff:.06}},{elem:{Rayo:16}},{n:"Toque de difuntos",est:{Aturdido:15}}]},
 u_lanza_caravana:{tipo:"lanza",nombre:"Aguja de las Caravanas",venta:"arma",r:[{acierto:8},{perfora:15},{elem:{Fuego:16}},{n:"Sol en la punta",est:{Quemadura:25}}]},
 u_daga_susurro:{tipo:"daga",nombre:"Susurro",venta:"arma",r:[{crit:10},{mod:{vel:.08}},{est:{Sangrado:25}},{n:"Sin ruido",esquiva:8}]},
 u_arco_cierzo:{tipo:"arco",nombre:"Cuerda del Cierzo",venta:"arma",r:[{acierto:8},{crit:8},{elem:{Hielo:16}},{n:"Viento a favor",mod:{vel:.12}}]},
 u_baculo_fuelle:{tipo:"baculo",nombre:"Brasa del Fuelle",venta:"arma",r:[{dan:8},{mod:{mag:.1}},{elem:{Fuego:16}},{n:"Calor devuelto",vamp:10}]},
 u_laud_romance:{tipo:"laud",nombre:"El Último Romance",venta:"arma",r:[{dan:6},{mod:{car:.12}},{elem:{Luz:16}},{n:"Nana de taberna",est:{Sueño:15}}]},
 u_tela_estrellas:{tipo:"tela",nombre:"Manto de Vigilia",venta:"cuerpo",r:[{mod:{mag:.1}},{mod:{dfm:.12}},{res:{Rayo:-.2}},{n:"Noche en vela",res:{Luz:-.25}}]},
 u_cuero_furtivo:{tipo:"cuero",nombre:"Piel del Cazador",venta:"cuerpo",r:[{mod:{des:.1}},{mod:{vel:.08}},{res:{Hielo:-.2}},{n:"Entre la maleza",esquiva:8}]},
 u_malla_siete:{tipo:"malla",nombre:"Cota de las Siete Aldeas",venta:"cuerpo",r:[{def:.12},{mod:{fue:.08}},{res:{Fuego:-.2}},{n:"Siete sauces",mod:{dfm:.12}}]},
 u_casco_vigia:{tipo:"casco",nombre:"Yelmo del Vigía",venta:"cabeza",r:[{def:.15},{mod:{per:.12}},{res:{Rayo:-.15}},{n:"Ojo abierto",esquiva:5}]},
 u_casco_astas:{tipo:"casco",nombre:"Corona de Astas",venta:"cabeza",r:[{def:.12},{mod:{fue:.08}},{res:{Hielo:-.2}},{n:"Señor de la manada",mod:{car:.12}}]},
 u_casco_farol:{tipo:"casco",nombre:"Capucha del Farol",venta:"cabeza",r:[{mod:{mag:.08}},{mod:{sue:.1}},{res:{Luz:-.15}},{n:"Luz propia",mod:{dfm:.12}}]},
 u_sombrero_mareas:{tipo:"casco",nombre:"Sombrero de las Mareas",venta:"cabeza",r:[{mod:{mag:.1}},{mod:{dfm:.08}},{res:{Hielo:-.2}},{n:"Marea alta",elem:{Hielo:10}}]},
 u_cinta_aliento:{tipo:"casco",nombre:"Cinta del Primer Aliento",venta:"cabeza",r:[{mod:{fue:.08}},{mod:{vel:.08}},{res:{Contundente:-.15}},{n:"Respira hondo",mod:{agu:.12}}]},
 u_gorro_pluma:{tipo:"casco",nombre:"Gorro de la Pluma Azul",venta:"cabeza",r:[{mod:{car:.12}},{mod:{sue:.1}},{res:{Luz:-.15}},{n:"Aplauso seguro",mod:{des:.08}}]},
 u_escudo_sauce:{tipo:"redondo",nombre:"Muro del Sauce",venta:"secundaria",r:[{def:.15},{mod:{dfm:.08}},{res:{Fuego:-.2}},{n:"Corteza viva",mod:{vit:.1}}]},
 u_escudo_porton:{tipo:"cometa",nombre:"Portón de Aurelia",venta:"secundaria",r:[{def:.2},{mod:{fue:.06}},{res:{Perforante:-.15}},{n:"Nadie pasa",res:{Contundente:-.15}}]},
 u_escudo_espejo:{tipo:"redondo",nombre:"Espejo del Oasis",venta:"secundaria",r:[{def:.1},{mod:{vel:.06}},{res:{Luz:-.25}},{n:"Destello",esquiva:7}]},
 u_botas_guia:{tipo:"botas",nombre:"Pasos del Guía",venta:"pies",r:[{def:.1},{mod:{vel:.1}},{mod:{des:.06}},{n:"Camino sabido",esquiva:6}]},
 u_botas_duna:{tipo:"botas",nombre:"Botas de Duna",venta:"pies",r:[{mod:{vel:.08}},{res:{Fuego:-.2}},{mod:{agu:.1}},{n:"Arena firme",res:{Rayo:-.2}}]},
 u_botas_hierro:{tipo:"botas",nombre:"Herradas del Capataz",venta:"pies",r:[{def:.2},{mod:{fue:.08}},{mod:{vit:.08}},{n:"No me muevo",res:{Contundente:-.15}}]}};
// En cada partida salen a la venta cinco: una por grupo, sorteadas con la semilla de la partida (en red, la del grupo).
const GRUPOS_VENTA=["arma","cuerpo","cabeza","secundaria","pies"],NIVEL_VENTA=50;
function sorteoLegendarias(semilla){return GRUPOS_VENTA.map(g=>{const l=Object.keys(UNICAS).filter(k=>UNICAS[k].venta===g);let h=2166136261;
  for(const c of String(semilla)+g)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822507);return l[((h^h>>>13)>>>0)%l.length]})}
const arteDePieza=it=>!it?undefined:it.unica?(Object.hasOwn(UNICAS,it.unica)?it.unica:undefined):it.familia?`fam_${it.familia}_${it.tipo}`:undefined;
// Lo que se añade al aspecto de un personaje para que se vean sus piezas con nombre.
function aspectoPrendas(e,oculta){const r={},p=(k,it)=>{const a=arteDePieza(it);if(a)r[k]=a};
 p("armaArte",e.arma);p("escudoArte",e.secundaria);if(!oculta)p("cascoArte",e.cabeza);p("cuerpoArte",e.cuerpo);return r}
const clavePrendas=o=>[o.armaArte,o.escudoArte,o.cascoArte,o.cuerpoArte].map(x=>x||"").join("/");

// Caja de lo dibujado y centro de sus filas de abajo (donde va la empuñadura).
const _medidas=new Map();
function medidaPNG(im){let m=_medidas.get(im);if(m)return m;const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.drawImage(im,0,0);
 const d=x.getImageData(0,0,c.width,c.height).data,W=c.width;let x0=W,y0=c.height,x1=-1,y1=-1;
 for(let i=3;i<d.length;i+=4)if(d[i]){const X=(i>>2)%W,Y=(i>>2)/W|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
 let s=0,n=0;for(let Y=Math.max(y0,y1-2);Y<=y1;Y++)for(let X=x0;X<=x1;X++)if(d[(Y*W+X)*4+3]){s+=X;n++}
 m={x0,y0,x1,y1,w:x1-x0+1,h:y1-y0+1,pie:n?s/n:(x0+x1)/2};_medidas.set(im,m);return m}

// Punto del dibujo que va en el centro del puño: filas sobre el borde de abajo, en mitad del mango. El laúd se lleva por el mástil;
// el arco, por la madera de su mitad (no por el centro del dibujo, que cae entre la madera y la cuerda).
const AGARRE={espada:6,daga:4,hacha:6,maza:6,lanza:11,baculo:15,laud:20};
// Las piezas corrientes usan el dibujo de su tipo (eq_com_<tipo>); las que tienen nombre o familia, el suyo.
const armaPNG=(o,tenso)=>o.armaArte&&ARTE["eq_"+o.armaArte]||tenso&&ARTE["eq_com_"+o.arma+"_tenso"]||ARTE["eq_com_"+o.arma];
const _agarres=new Map();
function agarrePNG(im,arma){const k=_agarres.get(im);if(k)return k;const m=medidaPNG(im),c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);
 const d=x.getImageData(0,0,c.width,c.height).data,fila=Y=>{const xs=[];for(let X=m.x0;X<=m.x1;X++)if(d[(Y*c.width+X)*4+3])xs.push(X);return xs};
 const g=AGARRE[arma],y=g===undefined?Math.round((m.y0+m.y1)/2):m.y1-g,f=fila(y),arco=arma==="arco";
 const ax=!f.length?(m.x0+m.x1)/2:arco?f[f.length-1]-1:(f[0]+f[f.length-1])/2;
 // punta de arriba de la cuerda respecto al agarre: de ahí sale al tensarla
 const p=fila(m.y0+1),r={ax,ay:y,punta:p.length?[p[0]-ax,m.y0+1-y]:[-5,-14]};_agarres.set(im,r);return r}
// Dibuja el arma propia con la mano en (mx,my). Devuelve false si no tiene dibujo.
function pintarArmaPNG(x,o,mx,my,tenso){const im=armaPNG(o,tenso);if(!im)return false;const a=agarrePNG(im,o.arma);
 x.drawImage(im,Math.round(mx-a.ax),Math.round(my-a.ay));return a}
// De lado, cada tipo de escudo tiene su dibujo aparte (eq_com_<tipo>_lado), también para los que tienen nombre.
const escudoPNG=(o,lado)=>lado?ARTE["eq_com_"+o.escudo+"_lado"]:o.escudoArte&&ARTE["eq_"+o.escudoArte]||ARTE["eq_com_"+o.escudo];
// Reverso de un escudo propio, sacado de su silueta: conserva el canto del dibujo y por dentro lleva tablas y dos correas. No pide dibujo aparte.
const _reversos=new Map();
function reversoPNG(im){let c=_reversos.get(im);if(c)return c;c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.drawImage(im,0,0);
 const m=medidaPNG(im),d=x.getImageData(0,0,c.width,c.height).data,W=c.width,hay=(X,Y)=>X>=0&&Y>=0&&X<W&&Y<c.height&&d[(Y*W+X)*4+3]>0;
 const dentro=(X,Y)=>[[-2,0],[2,0],[0,-2],[0,2],[-1,-1],[1,1],[-1,1],[1,-1]].every(([a,b])=>hay(X+a,Y+b));
 for(let Y=m.y0;Y<=m.y1;Y++)for(let X=m.x0;X<=m.x1;X++)if(dentro(X,Y)){const f=(Y-m.y0)/m.h,correa=Math.abs(f-.36)<.07||Math.abs(f-.66)<.07;
  x.fillStyle=correa?"#3b2716":(X-m.x0)%4===0?"#4a2f1c":"#6e4a2b";x.fillRect(X,Y,1,1)}
 _reversos.set(im,c);return c}
// Escudo propio centrado en (cx,cy).
function pintarEscudoPNG(x,o,cx,cy,reves,lado){let im=escudoPNG(o,lado);if(!im)return false;const m=medidaPNG(im);if(reves)im=reversoPNG(im);x.drawImage(im,Math.round(cx-(m.x0+m.x1)/2),Math.round(cy-(m.y0+m.y1)/2));return true}

// La armadura se estira hasta la caja del torso de su talla: [ancho de frente y espalda, ancho de lado, bajo de la prenda desde la coronilla].
const FRENTE=8; // filas desde la coronilla que un casco puede tapar por delante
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
 if(cas){const m=medidaPNG(cas),w=Math.min(h.w,22)+3,s=w/m.w;
  // La cara queda siempre descubierta (regla de Alvaro): de frente y de lado se recorta lo que caiga bajo la frente.
  const q=document.createElement("canvas");q.width=64;q.height=80;const y=q.getContext("2d");y.imageSmoothingEnabled=false;y.drawImage(cas,m.x0,m.y0,m.w,m.h,Math.round(h.x-w/2),h.top-2,w,Math.round(m.h*s));
  const media=Math.round(h.w/2)-3,frente=h.top+FRENTE;if(d==="frente")y.clearRect(Math.round(h.x)-media,frente,media*2,20);else if(d==="lado")y.clearRect(Math.round(h.x)-1,frente,media+6,20);x.drawImage(q,0,0)}
 return _prendas[k]=c}
// La figura con sus prendas encima; conserva las marcas que usan las cachés (_k, _m).
const _vestidas={};
function conPrendas(im,n,o,d){const p=prendasDe(o,n,d);if(!p)return im;const k=(im._k||n)+clavePrendas(o)+o.raza;if(_vestidas[k])return _vestidas[k];
 const c=document.createElement("canvas");c.width=64;c.height=80;const x=c.getContext("2d");x.drawImage(im,0,0);x.drawImage(p,0,0);for(const h of manosPJ(n))for(const j of h.px)x.drawImage(im,j%64,j>>6,1,1,j%64,j>>6,1,1); // la armadura no tapa las manos
 conFino(c,()=>{const h=im.hd;if(!h)return;const[f,y]=lienzoFino(64,80);y.drawImage(h,0,0,128,160);y.drawImage(p,0,0,128,160);y.scale(2,2);for(const m of manosPJ(n))for(const j of m.px)trozo(y,h,j%64,j>>6,1,1);return f});
 c._k=k;c._m=im._m;return _vestidas[k]=c}
