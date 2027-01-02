// Sprites externos (PNG de Alvaro). Si un nombre de ARTE_LISTA carga, se usa (pasado a lienzo); si no, sigue el dibujo por código.
const ARTE={};
// Dibujo propio de una aldea: el mismo nombre acabado en _<id de la aldea> (suelo_pasto_0_hornalba, casa_gremio_hornalba, obj_pino_albanieve…). Si no existe, el común.
const arteDe=k=>ARTE[k+"_"+ALDEA.id]||ARTE[k];
// Mapas con el terreno pintado entero (arte/mapas/<id>.jpg, a 64 px por casilla). Sin archivo, el mapa se dibuja por código.
const PINTURAS={},MAPAS_PINTADOS=["banos_1","banos_2","barranco_1","barranco_2","bosque_1","bosque_3","cantera_1","caravanas_1","caravanas_2","carrizo_1","dehesa_1","dehesa_2","dunas_1","dunas_2","escarcha_1","escarcha_2","faldas_1","faldas_2","laderas_1","laderas_2","laderas_3","lago_1","lago_2","llanos_1","llanos_2","llanos_3","marena_1","marena_2","palmeral_1","palmeral_2","pinar_1","pinar_2","salinas_1","salinas_2","terrazas_1","terrazas_2","trampas_1","trampas_2","tumulos_1","tumulos_2","vidrio_1","vidrio_2","ps_plaza"];
// El JPG (1-2 MB) se baja al acercarse a su mapa (traerPintura) y solo se descomprime (20 MB) al ir a entrar (pedirPintura). pintarMapa lo vuelca en el suelo y suelta PINTURAS[id].
const _jpg=new Map(),PEDIDAS=new Map(),SIN_PINTURA=new Set(); // SIN_PINTURA: no llegó; su mapa se dibuja por código
const _bajaPintura=id=>{let p=_jpg.get(id);if(!p){const u="arte/mapas/"+id+".jpg";
 p=fetch(u).then(r=>r.ok?r.blob():Promise.reject()).catch(()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}));p.catch(()=>_jpg.delete(id));_jpg.set(id,p)}return p};
window.conPintura=id=>MAPAS_PINTADOS.includes(id)&&!SIN_PINTURA.has(id);
window.traerPintura=id=>{SIN_PINTURA.delete(id);if(conPintura(id))_bajaPintura(id)};
// Devuelve una promesa que se cumple cuando está lista (o falla), o nada si no hay que esperar.
window.pedirPintura=(id,lista)=>{const M=MAPAS[id]||{};if(!conPintura(id)||PINTURAS[id]||M.pintado&&M.fondos)return null;let p=PEDIDAS.get(id);
 if(!p){p=_bajaPintura(id).then(b=>createImageBitmap(b)).then(b=>{PINTURAS[id]=b;SIN_PINTURA.delete(id)},()=>{SIN_PINTURA.add(id)}).then(()=>{PEDIDAS.delete(id);M.listo=0});PEDIDAS.set(id,p)}
 return lista?p.then(lista):p};
// Los PNG llegan juntos en pocas hojas (arte/hojas/, hechas con herramientas/hacer_atlas.py); cada dibujo se recorta a su lienzo.
// Un PNG de la lista que no esté en ninguna hoja (arte nuevo sin rehacer las hojas) se carga suelto, como antes.
const _img=(src,hecho,falla)=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(hecho(i));i.onerror=()=>ok(falla&&falla());i.src="arte/"+src});
const _recorte=(i,x,y,w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(i,x,y,w,h,0,0,w,h);return c};
const _nombre=r=>r.split("/").pop().replace(/\.png$/,"");
const _fijo=(n,c)=>Object.defineProperty(ARTE,n,{value:c,writable:true,enumerable:true,configurable:true});
// Memoria: ARTE[nombre] no se recorta al llegar la hoja, sino la primera vez que alguien lo lee (con los demás cuadros de su animación, para no ir a tirones).
// Para saber si un dibujo existe sin recortarlo: «nombre in ARTE».
const _familia=r=>r.replace(/_?[a-z]?\d+\.png$/,"");
function _familias(h){if(!h.fam){h.fam=new Map();for(const r in h.p){const k=_familia(r);h.fam.has(k)?h.fam.get(k).push(r):h.fam.set(k,[r])}}return h.fam}
function _perezoso(r,h){const n=_nombre(r);Object.defineProperty(ARTE,n,{configurable:true,enumerable:true,set:c=>{_fijo(n,c)},
 get(){for(const q of _familias(h).get(_familia(r))){const m=_nombre(q),d=Object.getOwnPropertyDescriptor(ARTE,m);if(d&&d.get&&d.get.h===h)_pon(m,_recorte(h.img,...h.p[q]))}return ARTE[n]}});
 Object.getOwnPropertyDescriptor(ARTE,n).get.h=h}
// Dibujo fino (<nombre>_hd.png): el mismo dibujo con el doble de píxeles. Las medidas del juego siguen saliendo del normal; solo cambia lo que se pinta.
// Si en ese lienzo el dibujo no sale más grande que el normal (pantallas pequeñas), el fino no aporta nada y se pinta el normal.
const cabeFino=(x,im,w)=>{const m=x.getTransform();return Math.hypot(m.a,m.b)*w>im.width*1.05&&!!im.hd};
function pintaFino(x,im,...m){if(!cabeFino(x,im,m[2]??im.width))return x.drawImage(im,...m);const s=x.imageSmoothingEnabled;x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.drawImage(im.hd,...m);x.imageSmoothingEnabled=s}
// Los finos no están en ARTE: se piden al ir a pintarlos (im.hd); mientras llega su hoja, im.hd no da nada y se ve el normal.
// En memoria quedan los últimos usados, hasta TOPE_FINO píxeles (4 bytes cada uno); nunca se suelta uno usado hace menos de 10 s, que puede seguir en pantalla.
const _finos=new Map(),_vivos=new Map(),TOPE_FINO=16e6;let _pxFino=0;
function _fino(n){const ya=_vivos.get(n),t=performance.now();if(ya){ya.t=t;return ya.c}
 const f=_finos.get(n);if(!f)return;if(!f.h.img){_traeFina(f.h);return}
 const c=_recorte(f.h.img,...(f.h.p?f.h.p[f.r]:[0,0,f.h.img.width,f.h.img.height]));_vivos.set(n,{c,t});_pxFino+=c.width*c.height;
 if(_pxFino>TOPE_FINO)for(const[k,v]of[..._vivos].sort((a,b)=>a[1].t-b[1].t)){if(_pxFino<=TOPE_FINO*.75||t-v.t<1e4)break;_vivos.delete(k);_pxFino-=v.c.width*v.c.height}
 return c}
const _traeFina=h=>h.pide=h.pide||_img(h.f,async i=>{try{await i.decode()}catch(e){}h.img=i},()=>{for(const[n,f]of[..._finos])if(f.h===h)h.p?_suelto(f.r):_finos.delete(n)}); // si la hoja no llega, sus PNG sueltos; ya descomprimida: el primer recorte no frena el juego
// Para quien pinta una sola vez (no en cada cuadro): espera al fino de ese dibujo.
const esperaFino=n=>{const f=_finos.get(n);return f?_traeFina(f.h):Promise.resolve()};
// Un lienzo sacado de otro (girado, copiado) usa el fino del original, aunque llegue después.
const finoDe=(c,hd)=>Object.defineProperty(c,"hd",{get:hd});
const _pon=(n,c)=>{if(_finos.has(n)){finoDe(c,()=>_fino(n));c.esperaFino=()=>esperaFino(n)}_fijo(n,c)};
// Un PNG suelto (arte nuevo que aún no está en ninguna hoja): el normal se carga ya y el fino, cuando se vaya a ver.
const _suelto=r=>r.endsWith("_hd.png")?_finos.set(_nombre(r).slice(0,-3),{r,h:{f:r,p:null}}):_img(r,i=>{_pon(_nombre(r),_recorte(i,0,0,i.width,i.height))});
// Un fino anterior a su dibujo normal es de un dibujo que ya se cambió: no se usa.
const _pasado=(r,h)=>{const n=_ultima.get(r.replace("_hd.png",".png"));return!!n&&_hojas.indexOf(n)>_hojas.indexOf(h)};
// Si una hoja no llega, se piden sus PNG sueltos.
function _hoja(h){return _img(h.f,i=>{h.img=i;for(const r in h.p)if(_ultima.get(r)===h&&!r.endsWith("_hd.png"))_perezoso(r,h)},()=>Promise.all(Object.keys(h.p).map(_suelto)))}
// Cuerpos del creador: hojas en rejilla fija, sin líneas en atlas.js ni en lista.js. Un cuerpo nuevo va al final de un grupo nuevo; hacer_atlas.py lee esta lista y monta pj_<grupo>.png y gestos_pj_<grupo>.png.
const CUERPOS_PJ=["m_mediano m_enano m_halfling m_gnomo m_orco m_tiflin m_draconido m_elfo m_semielfo","f_mediano f_enano f_elfo f_semielfo","f_halfling f_gnomo f_orco f_tiflin f_draconido"];
const _rejilla=(l,n,w,h)=>Object.fromEntries(l.map((r,i)=>[r,[i%n*w,(i/n|0)*h,w,h]]));
if(typeof ARTE_HOJAS!=="undefined")CUERPOS_PJ.forEach((g,i)=>{const pj=[],ge=[],D=["frente","lado","espalda"],N=[0,1,2,3,4,5,6,7];
 for(const c of g.split(" ")){for(const d of D)for(const f of["0","1",...N.map(n=>"a"+n),...N.map(n=>"c"+n)])pj.push(`personajes/maniqui_${c}_${d}_${f}.png`);
  if(!c.endsWith("draconido"))for(const k of["pelo_corto","pelo_largo","pelo_melena","pelo_coleta","pelo_trenza","pelo_mono","pelo_rizado","pelo_flequillo","pelo_cresta",...(c[0]==="m"?["barba_corta","barba_larga"]:[])])for(const d of D)pj.push(`personajes/capa_${k}_${c}_${d}.png`);
  for(const m of["tajo","mazazo","estocada","punetazo","patada","embate","disparo","conjuro"])for(const n of N)ge.push(`gestos/gesto_${c}_${m}_${n}.png`)}
 ARTE_HOJAS.push({f:`hojas/pj_${i+1}.webp`,tarde:false,p:_rejilla(pj,32,64,80)},{f:`hojas/gestos_pj_${i+1}.webp`,tarde:true,p:_rejilla(ge,16,128,96)});ARTE_LISTA.push(...pj,...ge)});
const _hojas=typeof ARTE_HOJAS!=="undefined"?ARTE_HOJAS:[],_ultima=new Map(_hojas.flatMap(h=>Object.keys(h.p).map(r=>[r,h]))),_enHoja=new Set(_ultima.keys()); // un dibujo repetido: vale el de la última hoja
for(const[r,h]of _ultima)if(r.endsWith("_hd.png")&&!_pasado(r,h))_finos.set(_nombre(r).slice(0,-3),{r,h});
const _sueltos=(typeof ARTE_LISTA!=="undefined"?ARTE_LISTA:[]).filter(r=>!_enHoja.has(r)).map(_suelto);
// ARTE_PRONTO: lo que se ve en el mapa (máx. 20 s). Retratos, monstruos y fondos de combate (hojas "tarde") bajan luego, mientras se juega.
window.ARTE_PRONTO=Promise.race([Promise.all([..._hojas.filter(h=>!h.tarde).map(_hoja),..._sueltos]),new Promise(ok=>setTimeout(ok,20000))]);
// Las hojas con criaturas se ven en el mapa: juego.js las espera al entrar en un lugar donde haya (ARTE_BICHOS).
const _fina=h=>h.f.startsWith("hojas/fino_"),_conBichos=h=>!_fina(h)&&Object.keys(h.p).some(r=>r.startsWith("monstruos/"));
window.ARTE_BICHOS=window.ARTE_PRONTO.then(()=>Promise.all(_hojas.filter(h=>h.tarde&&_conBichos(h)).map(_hoja))).then(()=>{window.BICHOS_LISTOS=true});
window.ARTE_TARDE=window.ARTE_PRONTO.then(()=>Promise.all([window.ARTE_BICHOS,..._hojas.filter(h=>h.tarde&&!_conBichos(h)&&!_fina(h)).map(_hoja)]));
// El juego no espera a los dibujos finos (ver _fino). Quien los necesite todos de golpe (el revisor de estética) lee ARTE_FINO, y solo entonces se descargan.
Object.defineProperty(window,"ARTE_FINO",{get:()=>window.ARTE_TARDE.then(()=>Promise.all([..._finos.keys()].map(esperaFino)))});
const _espejos={};
const _girado=im=>{const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.translate(c.width,0);x.scale(-1,1);x.drawImage(im,0,0);return c};
const espejo=(n,im)=>_espejos[n]||(_espejos[n]=finoDe(_girado(im),()=>{const h=im.hd;return h&&(h.espejo=h.espejo||_girado(h))})); // el girado del fino vive lo que viva el fino
// NPC con sprite propio: <id>_<frente|lado|espalda>_<0|1>. La izquierda es el lado espejado.
const DIR_EXT={abajo:"frente",arriba:"espalda",der:"lado",izq:"lado"};
function spriteExt(o,dir,paso,anim){if(!o)return null;if(!o.arte)return capasPJ(o,dir,paso,anim);const n=`${o.arte}_${DIR_EXT[dir]||"frente"}_${paso===1?1:0}`,im=ARTE[n];return im?(dir==="izq"?espejo(n,im):im):null}
// Retrato de charla 96×96: retrato_<id>_34_<expresion>, y si falta esa expresión, la neutral.
const EXPR={sonrie:"sonrie",rie:"sonrie",enfadado:"enfadado",sorprendido:"sorprendido",triste:"triste"};
function retratoExt(id,gesto){return ARTE[`retrato_${id}_34_${EXPR[gesto]||"neutral"}`]||ARTE[`retrato_${id}_34_neutral`]||null}
// Colores de código de la Tanda 2 v2 (piel, túnica, pantalón, pelo), de claro a oscuro → mismos tonos que los grises
const COD_GRUPO={};[["f2c9a0","d9a477","b37a52","8a5a3a"],["d05050","b03838","882828","601c1c"],["6080d0","4860b0","344888","243260"],["f0d060","d0a838","a88020","785810"]].forEach((r,g)=>r.forEach((h,i)=>{COD_GRUPO[parseInt(h,16)]=g}));
const COD_BASE=[[0xd9,0xa4,0x77],[0xb0,0x38,0x38],[0x48,0x60,0xb0],[0xd0,0xa8,0x38]];
const _tinte={},_capas={};
// Figuras con colores de marcador (tanda 2, v4): piel natural, pelo verde, túnica azul, pantalón magenta, cuero gris.
// Se clasifica cada píxel por matiz; el contorno (muy oscuro) y los blancos se quedan como están.
const COD_FIJO=new Set([0x1a1410,0xfffef8,0x6b4226,0x8a4a3a,0x5e3e24,0x3b2716,0x6b4a2a,0x4a3220]);
const MATIZ_BASE=[[0xd9,0xa4,0x77],[0x40,0x70,0xd0],[0xb0,0x40,0xa8],[0x40,0xb0,0x40],[0x80,0x80,0x80]],CUERO_PJ=[0x6b,0x4a,0x2a];
function grupoMatiz(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/510;if(l<.06||l>.92)return;const d=mx-mn;if(d/mx<.15||d<8||(d<30&&d/mx<.35))return 4;
 let h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;return h<65||h>=335?0:h<175||(h<205&&l<.3)?3:h<268?1:2}
// Las figuras compuestas (teñido, capas, prendas, equipo) tienen su versión al doble: «compone» la arma cuando se va a pintar, o no da nada si aún falta algo.
const conFino=(c,compone)=>finoDe(c,()=>c._h||(c._h=compone()));
const lienzoFino=(w,h)=>{const c=document.createElement("canvas");c.width=w*2;c.height=h*2;const x=c.getContext("2d");x.imageSmoothingEnabled=false;return[c,x]};
function tenirVarios(n,cols){const k=n+cols.join("");if(_tinte[k])return _tinte[k];const src=ARTE[n],c=pintaColores(src,cols);c._k=k;conFino(c,()=>{const h=src.hd;return h&&pintaColores(h,cols)});return _tinte[k]=c}
// Los ojos de las figuras al doble no se tiñen: lo que queda a los lados de un blanco rodeado de piel, en la cabeza.
function ojosPJ(d,w){const n=d.length/4,s=new Set(),grupo=p=>d[p*4+3]?grupoMatiz(d[p*4],d[p*4+1],d[p*4+2]):undefined;let a=n,b=0;for(let p=0;p<n;p++)if(d[p*4+3]){a=Math.min(a,p);b=p}
 const tope=a+w*Math.round((b-a)/w*.35);
 for(let p=a;p<tope;p++){const i=p*4;if(!d[i+3]||Math.min(d[i],d[i+1],d[i+2])<140||Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])>60)continue;
  if(![-2,-1,1,2].some(k=>grupo(p+k)===0)||![2,3,4,5].some(k=>grupo(p+k*w)===0)||![3,4,5,6,7].some(k=>grupo(p-k*w)===0))continue;
  for(let y=-1;y<2;y++)for(let x=-3;x<4;x++)s.add(p+y*w+x)}
 return s}
function pintaColores(src,cols){const c=document.createElement("canvas");c.width=src.width;c.height=src.height;const x=c.getContext("2d");x.drawImage(src,0,0);
 // Cada tono se pinta con el color elegido por el brillo relativo a su tono base del dibujo (el 2.º de su grupo): conserva el sombreado del artista.
 const im=x.getImageData(0,0,c.width,c.height),d=im.data,C=cols.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
 const ojos=c.width>=128?ojosPJ(d,c.width):new Set();
 for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const v=(d[i]<<16)|(d[i+1]<<8)|d[i+2];if(COD_FIJO.has(v))continue;const g=COD_GRUPO[v]??grupoMatiz(d[i],d[i+1],d[i+2]);if(g===undefined||g&&ojos.has(i/4))continue;const b=g<4?(COD_GRUPO[v]!==undefined?COD_BASE[g]:MATIZ_BASE[g]):MATIZ_BASE[4],k=(d[i]*3+d[i+1]*6+d[i+2])/(b[0]*3+b[1]*6+b[2]);
  const t=g<4?C[g]:CUERO_PJ;for(let j=0;j<3;j++)d[i+j]=Math.min(255,Math.round(t[j]*k))}
 x.putImageData(im,0,0);return c}
// Arma y escudo dibujados por código sobre una figura externa, junto a las manos de la figura quieta (64x80, pies en y=76).
const nadaEq=v=>!v||v==="nada"||v==="no",_equipo={};
const MANO_BAJA={enano:7,mediano:8,gnomo:10}; // las razas bajas tienen las manos más abajo
// Manos de la figura: manchas de piel por debajo de la cabeza y por encima de los pies, buscadas en el dibujo original (sin teñir) de ese cuadro,
// para que el arma se mueva con la mano en cada paso. Cada una: {x,y} centro del puño, n tamaño y px los píxeles que se repintan sobre el arma.
const CUELLO_PJ={enano:40,mediano:43,gnomo:48,orco:26}; // fila del cuello en la figura quieta (en las demás razas, 27)
const LARGA={lanza:46,baculo:43};
const ECHADA=28; // grados que de lado se echan hacia atrás, para que la punta asome por detrás de la cabeza // en las armas largas la mano corre por el asta, para que la punta no se salga del dibujo
const _manos={};function manosPJ(n){if(_manos[n])return _manos[n];const im=ARTE[n],c=document.createElement("canvas");c.width=64;c.height=80;const g=c.getContext("2d");g.drawImage(im,0,0);
 const d=g.getImageData(0,0,64,80).data,piel=new Uint8Array(5120),visto=new Uint8Array(5120),res=[],cola=/(tiflin|draconido).*_lado_/.test(n); // de lado, lo de piel muy atrás es la cola: fuera, o la mano se confunde con ella
 for(let i=0;i<5120;i++){const o=i*4;if(!d[o+3])continue;const v=(d[o]<<16)|(d[o+1]<<8)|d[o+2];if(!COD_FIJO.has(v)&&(COD_GRUPO[v]??grupoMatiz(d[o],d[o+1],d[o+2]))===0&&!(cola&&i%64<24))piel[i]=1}
 for(let i=0;i<5120;i++){if(!piel[i]||visto[i])continue;const q=[i];visto[i]=1;for(let k=0;k<q.length;k++){const x=q[k]%64,y=q[k]/64|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const X=x+a,Y=y+b,j=Y*64+X;if(X>=0&&Y>=0&&X<64&&Y<80&&piel[j]&&!visto[j]){visto[j]=1;q.push(j)}}}
  const arriba=q[0]/64|0;if(q.length<6||arriba<32||arriba>=(n.includes("halfling")?61:65))continue; // cabeza y cuello, o pies descalzos
  const abajo=Math.max(...q.map(j=>j/64|0)),px=q.filter(j=>(j/64|0)>abajo-7); // el puño es lo de abajo; lo de arriba, antebrazo
  res.push({n:q.length,px,x:Math.round(px.reduce((s,j)=>s+j%64,0)/px.length),y:Math.round(px.reduce((s,j)=>s+(j/64|0),0)/px.length)})}
 return _manos[n]=res}
// Copia un trozo de una figura (en medidas de 64×80) en su mismo sitio, venga de la normal o de la del doble.
function trozo(x,de,X,Y,w,h){const k=de.width/64;x.drawImage(de,X*k,Y*k,w*k,h*k,X,Y,w,h)}
// Puño cerrado por delante del mango: el arma va detrás y se repinta encima la mano entera (de la figura sin equipo).
function empunar(x,base,px,de=base){const puno=new Set(px),borde=new Set();for(const j of px)for(const p of[-1,1,-64,64])if(!puno.has(j+p))borde.add(j+p);
 // del borde solo se repinta el contorno oscuro de la mano: la manga y la pierna de al lado no cortan el arma
 const d=base.getContext("2d").getImageData(0,0,base.width,base.height).data,oscuro=j=>{const i=((j>>6)*base.width+j%64)*4;return d[i]+d[i+1]+d[i+2]<150};
 for(const j of[...[...borde].filter(oscuro),...puno])trozo(x,de,j%64,j>>6,1,1);}
// Mano cerrada sobre el mango (de frente, de espaldas y en las armas largas): puño sencillo, sin dedos marcados, que tapa el mango, con el pulgar por el lado del cuerpo.
// Toma la piel del puño de la figura, así vale para cualquier raza y color.
function manoCerrada(x,base,px,dentro){const d=base.getContext("2d").getImageData(0,0,base.width,base.height).data,veces={};
 let x0=64,x1=0,y0=80,y1=0;for(const j of px){const X=j%64,Y=j>>6,i=(Y*base.width+X)*4;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);
  if(d[i]+d[i+1]+d[i+2]>=150){const c=d[i]+","+d[i+1]+","+d[i+2];veces[c]=(veces[c]||0)+1}}
 if(x1-x0>6){x0=Math.round((x0+x1)/2)-3;x1=x0+6}if(y1-y0>7){y0=y1-7} // nunca más grande que un puño
 const tonos=Object.keys(veces).sort((a,b)=>veces[b]-veces[a]).map(c=>c.split(",").map(Number));if(!tonos.length)return;
 const medio=tonos[0],claro=tonos.slice(0,4).sort((a,b)=>b[0]+b[1]+b[2]-a[0]-a[1]-a[2])[0],pinta=(c,X,Y,w=1,h=1)=>{x.fillStyle=`rgb(${c.map(Math.round)})`;x.fillRect(X,Y,w,h)},
  sombra=medio.map(v=>v*.62),raya=[26,20,16],w=x1-x0+1,h=y1-y0+1,pulgar=dentro<0?x0-1:x1+1;
 // contorno y relleno con las esquinas redondeadas
 pinta(raya,x0+1,y0-1,w-2,h+2);pinta(raya,x0-1,y0+1,w+2,h-2);pinta(raya,x0,y0,w,h);
 pinta(medio,x0+1,y0,w-2,h);pinta(medio,x0,y0+1,w,h-2);pinta(claro,x0+1,y0+1,w-2,2);pinta(sombra,x0+1,y1,w-2);
 // el pulgar, montado sobre el mango por el lado del cuerpo
 const t=dentro<0?x0+2:x1-2;pinta(sombra,t,y0+1,1,h-3);pinta(raya,pulgar,y0+1,1,2)}
// De frente y de espaldas, las armas de filo cuelgan del puño con la punta hacia abajo y hacia fuera: el mango queda dentro de la mano y no cruza la muñeca.
const CAIDA={espada:28,daga:35,hacha:30,maza:30};
// Lo que un arma girada sobresale del agarre hacia un lado y hacia arriba (al colgar, hacia abajo).
const _alcance=new Map();function alcance(s){let r=_alcance.get(s);if(r)return r;const d=s.getContext("2d").getImageData(0,0,CUARTO,CUARTO).data,m=CUARTO/2;let lado=1,alto=1;
 for(let i=3;i<d.length;i+=4)if(d[i]){lado=Math.max(lado,(i>>2)%CUARTO+1-m);alto=Math.max(alto,m-((i>>2)/CUARTO|0))}_alcance.set(s,r={lado,alto});return r}
// El arma sale del puño inclinada hacia fuera (de lado, casi tumbada hacia delante, por el lado del pulgar), con el pomo asomando por el otro. Grados; las de asta van derechas.
const INCLINA={espada:45,daga:50,hacha:35,maza:35},DE_LADO={espada:58,daga:68,hacha:42,maza:42},CUARTO=96,ARCO={frente:22,lado:55};
// Scale2x: agranda sin inventar colores, para que el giro no rompa el pixel art.
function escala2x(d,w,h){const r=new Uint32Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,p=d[i],a=y?d[i-w]:p,b=x<w-1?d[i+1]:p,c=x?d[i-1]:p,e=y<h-1?d[i+w]:p,o=(y*2)*w*2+x*2;
  r[o]=c===a&&c!==e&&a!==b?a:p;r[o+1]=a===b&&a!==c&&b!==e?b:p;r[o+w*2]=e===c&&e!==b&&c!==a?c:p;r[o+w*2+1]=b===e&&b!==a&&e!==c?e:p}return r}
const _inclinadas={};
// Lienzo de CUARTO×CUARTO con el arma girada «ang» grados alrededor del punto de agarre, que queda en el centro.
function armaInclinada(o,a,png,ang){const k=a+(png?o.armaArte||"com":"")+ang;if(_inclinadas[k])return _inclinadas[k];
 const s=document.createElement("canvas");s.width=s.height=CUARTO;const g=s.getContext("2d"),m=CUARTO/2;
 if(png)pintarArmaPNG(g,o,m+.5,m);else{const t=new Lienzo(CUARTO,CUARTO);arma64(t,a,m-1,m,9);g.drawImage(lienzoDe(t.contorno().g),0,0)}
 let d=new Uint32Array(g.getImageData(0,0,CUARTO,CUARTO).data.buffer),w=CUARTO;for(let i=0;i<3;i++){d=escala2x(d,w,w);w*=2}
 const out=g.createImageData(CUARTO,CUARTO),O=new Uint32Array(out.data.buffer),co=Math.cos(ang*Math.PI/180),se=Math.sin(ang*Math.PI/180);
 for(let y=0;y<CUARTO;y++)for(let x=0;x<CUARTO;x++){const u=x+.5-m-.5,v=y+.5-m-.5,X=Math.floor((m+.5+u*co+v*se)*8),Y=Math.floor((m+.5-u*se+v*co)*8);if(X>=0&&Y>=0&&X<w&&Y<w)O[y*CUARTO+x]=d[Y*w+X]}
 g.putImageData(out,0,0);return _inclinadas[k]=s}
function equipoSobrePJ(k,im,o,d,base=im){const key=k+im._k+o.arma+o.escudo+clavePrendas(o);if(_equipo[key])return _equipo[key];
 const tb=new Lienzo(64,80),tf=new Lienzo(64,80),a=nadaEq(o.arma)?"":o.arma,e=nadaEq(o.escudo)?"no":o.escudo,b=MANO_BAJA[o.raza]||0;
 // qué mano lleva qué: el arma va siempre en la misma (de frente, a la derecha de la pantalla; de espaldas, a la izquierda; de lado, la del brazo cercano)
 const M=manosPJ(im._m||k),izda=M.filter(m=>m.x<31).sort((p,q)=>p.x-q.x)[0],dcha=M.filter(m=>m.x>32).sort((p,q)=>q.x-p.x)[0],cerca=M.filter(m=>m.y>(CUELLO_PJ[o.raza]||27)+3&&(o.raza!=="mediano"||m.x>18)).sort((p,q)=>q.n-p.n)[0]; // de lado, la cara (más baja en el gnomo) no es una mano
 const refl=m=>m&&{x:63-m.x,y:m.y}; // mano tapada en ese cuadro: a la misma altura que la otra
 const mA=d==="frente"?dcha||refl(izda):d==="lado"?cerca:izda||refl(dcha),mE=d==="frente"?izda:d==="espalda"?dcha:null;
 const conPNG=a&&armaPNG(o),lado=d==="lado",escPNG=e!=="no"&&escudoPNG(o,lado),atras=d==="espalda";let mano=null,esc=null; // con dibujo propio se pinta aparte
 // con la mano a la vista, el punto de agarre es el centro del puño; sin ella, su sitio de siempre
 const ys=mA&&mA.px&&mA.px.map(j=>j>>6),cy=ys&&Math.round((Math.min(...ys)+Math.max(...ys))/2);
 const empuna=(x,y)=>{if(a)mano=[mA?mA.x:x+1,mA?Math.max(cy??mA.y,LARGA[a]||0):y+1]};
 // de espaldas va detrás del cuerpo: solo asoma por el costado, y lo que asoma es el reverso
 const embraza=(x,y)=>{if(escPNG)esc=[x,y+2];else escudo64(atras?tb:tf,e,x,y,atras?2:20,false,atras)};
 if(d==="frente"){embraza(mE?mE.x+1:14,mE?mE.y-6:44+b);empuna(47,52+b)}
 else if(lado){if(escPNG)esc=[19,(e==="cometa"?46:44)+b];else escudo64(tb,e,22,42+b,1,true);empuna(28,54+b)}
 else{empuna(14,55+b);embraza(mE?mE.x:49,mE?mE.y-6:46+b)}
 // El arco se lleva por el centro, con la cuerda hacia el cuerpo: de lado tumbado, con la pala de arriba hacia delante; de espaldas, reflejado.
 const arco=a==="arco",reflejo=arco&&atras,ang=arco?ARCO[d==="lado"?"lado":"frente"]:d==="lado"&&LARGA[a]?-ECHADA:d==="lado"?DE_LADO[a]||0:atras?-(INCLINA[a]||0):INCLINA[a]||0;
 // En las razas bajas se abre más y, si aun así no cabe hasta el suelo o hasta el borde, se dibuja algo más corta.
 const cuelga=!lado&&CAIDA[a]&&CAIDA[a]+(b?12:0),al=cuelga&&mano&&alcance(armaInclinada(o,a,conPNG,cuelga)),corta=al?Math.min(1,(80-mano[1])/al.alto,(atras?mano[0]:64-mano[0])/al.lado):1,cerrada=a&&mA&&mA.px&&(!lado||LARGA[a]); // de lado, las de una mano y el arco siguen como estaban
 const pinta=(x,im,base)=>{
 const arma=()=>{if(!mano)return;x.save();x.translate(mano[0],mano[1]);if(cuelga)x.scale(atras?-corta:corta,-corta);else if(reflejo)x.scale(-1,1);x.drawImage(armaInclinada(o,a,conPNG,cuelga||ang),-CUARTO/2,-CUARTO/2);x.restore()};
 x.drawImage(lienzoDe(tb.contorno().g),0,0);if(esc&&(atras||lado))pintarEscudoPNG(x,o,...esc,atras,lado);x.drawImage(im,0,0,64,80);x.drawImage(lienzoDe(tf.contorno().g),0,0);
 if(esc&&!atras&&!lado)pintarEscudoPNG(x,o,...esc);arma(); // también de espaldas: la guarda y el pomo se ven junto al puño
 if(cerrada){if(cuelga){const X=mA.px.map(j=>j%64),Y=mA.px.map(j=>j>>6),x0=Math.min(...X)-1,an=Math.max(...X)+2-x0,y0=Math.min(...Y);
  trozo(x,im,x0,y0-9,an,9)} // la muñeca y el antebrazo, siempre por encima del arma que cuelga
  manoCerrada(x,M0,mA.px,lado?-1:mA.x>31?-1:1)}
 else if(a&&mA&&mA.px)empunar(x,M0,mA.px,base);
 // De lado, el arma pasa por detrás de la cabeza, para no tapar la cara (las largas van echadas al hombro). El cuello sube y baja con cada cuadro.
 if(a&&d==="lado"){const n=M0._m||k,q=n.replace(/_(?:[ac]\d|1)$/,"_0"),cuello=(CUELLO_PJ[o.raza]||27)+(q in ARTE?coronilla(n)[1]-coronilla(q)[1]:0);
  trozo(x,im,0,0,64,cuello)}
 };
 const M0=base,c=document.createElement("canvas");c.width=64;c.height=80;const x=c.getContext("2d");x.imageSmoothingEnabled=false;pinta(x,im,base);
 conFino(c,()=>{const h=im.hd,hb=base.hd;if(!h||!hb)return;const[f,y]=lienzoFino(64,80);y.scale(2,2);pinta(y,h,hb);return f});
 c._k=key;return _equipo[key]=c}
// anim: "a0".."a7" (caminar) o "c0".."c7" (correr); si falta ese cuadro se usa el quieto/paso de siempre.
// Maniquí + capas (19-12): cuerpo calvo de PixelLab con sus animaciones, maniqui_<g>_<cuerpo>_<dir>_<cuadro>, y encima capas de cabeza
// hechas sobre su cuadro quieto: capa_<rostro|pelo|barba>_<id>_<g>_<cuerpo>_<dir>.
// Cada cuadro mueve las capas lo que se movió la coronilla respecto al quieto. Sin maniquí o sin la capa de pelo pedida, sigue lo de siempre.
const _cor={};function coronilla(n){if(_cor[n])return _cor[n];const im=ARTE[n],c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.drawImage(im,0,0);
 const d=x.getImageData(0,0,c.width,c.height).data,W=c.width;let t=-1,a=W,b=-1;for(let i=3;i<d.length;i+=4)if(d[i]){t=(i>>2)/W|0;break}
 for(let y=t;y<t+6;y++)for(let X=0;X<W;X++)if(d[(y*W+X)*4+3]){a=Math.min(a,X);b=Math.max(b,X)}return _cor[n]=[(a+b)/2,t]}
// Las capas de cabeza que pide un personaje, o null si falta la de su peinado o su barba. Las razas sin pelo (dracónido) no piden ninguna.
function capasManiqui(o,d,g,c){const capa=(t,id)=>`capa_${t}_${id}_${g}_${c}_${d}`,hay=n=>ARTE[n]&&n,calvo=(RAZAS_ASPECTO[o.raza]||{}).sinPelo,pelo=!calvo&&o.pelo!=="rapado",barba=!calvo&&o.barba&&o.barba!=="no";
 if(pelo&&!hay(capa("pelo",o.pelo))||barba&&!hay(capa("barba",o.barba)))return null;
 return{encima:[capa("rostro",o.rostro),pelo&&capa("pelo",o.pelo),barba&&capa("barba",o.barba)].filter(n=>n&&ARTE[n])}}
function maniquiPJ(o,d,f,anim,g,c,cols){const base=`maniqui_${g}_${c}_${d}`,q=`${base}_0`;let m=`${base}_${f}`;if(anim&&ARTE[`${base}_${anim}`])m=`${base}_${anim}`;if(!ARTE[q]||!ARTE[m])return null;
 const K=capasManiqui(o,d,g,c);if(!K)return null;const L=[m,...K.encima];
 const k=L.join("|")+cols.join("");if(_capas[k])return _capas[k];const[qx,qy]=coronilla(q),[mx,my]=coronilla(m),dx=Math.round(mx-qx),dy=my-qy;
 const sitio=n=>n===m?[0,0]:[dx,Math.max(dy,-Math.max(0,coronilla(n)[1]))];
 const cv=document.createElement("canvas");cv.width=64;cv.height=80;const x=cv.getContext("2d");for(const n of L)x.drawImage(tenirVarios(n,cols),...sitio(n));
 conFino(cv,()=>{if(!tenirVarios(m,cols).hd)return;const[h,y]=lienzoFino(64,80);for(const n of L){const t=tenirVarios(n,cols),[X,Y]=sitio(n);y.drawImage(t.hd||t,X*2,Y*2,128,160)}return h});cv._k=k;cv._m=m;return _capas[k]=cv}
// Maniquí que le toca (género y cuerpo) y sus colores: piel, túnica, pantalón y pelo.
const datosPJ=o=>({g:o.genero==="femenino"?"f":"m",c:o.raza==="humano"?"mediano":o.raza==="mediano"?"halfling":o.raza,cols:[PIEL[o.piel]||PIEL.media,ROPA[o.ropa]||ROPA.rojo,PANT[o.pantalon]||PANT.marron,PELO[o.peloColor]||PELO.castano]});
function capasPJ(o,dir,paso,anim){const armado=!nadaEq(o.arma)||!nadaEq(o.escudo);
// Un solo cuerpo (Alvaro, 18-12): la complexión ya no cambia la figura. El hueco del nombre es "mediano" en humanos y la raza en las demás
// (pj_m_elfo_…, pj_f_enano_…; la raza "mediano" usa "halfling" para no chocar con los humanos). Se dibuja el maniquí con sus capas; sin él, por código (sprite.js).
 const{g,c,cols}=datosPJ(o),d=DIR_EXT[dir]||"frente",f=paso===1?1:0;
 // Figura entera: pj_<g>_<complexion>_<rostro>_<pelo>_<dir>_<cuadro>, con piel, túnica, pantalón y pelo en colores de código.
 // La figura entera con sus animaciones (el hombre ovalado de pelo corto de Alvaro) va antes que el maniquí.
 const entera=!(o.barba&&o.barba!=="no")&&ARTE[`pj_${g}_${c}_${o.rostro}_${o.pelo}_${d}_a0`],mq=entera?null:maniquiPJ(o,d,f,anim,g,c,cols);
 if(mq){const vq=conPrendas(mq,mq._m,o,d),im=armado?equipoSobrePJ(mq._k,vq,o,d,mq):vq;return dir==="izq"?espejo(im._k,im):im}
 if(o.barba&&o.barba!=="no")return null;
 let pj=`pj_${g}_${c}_${o.rostro}_${o.pelo}_${d}_${f}`;const pa=anim&&`pj_${g}_${c}_${o.rostro}_${o.pelo}_${d}_${anim}`;if(pa&&ARTE[pa])pj=pa;
 if(ARTE[pj]){const base=tenirVarios(pj,cols);let im=conPrendas(base,pj,o,d);if(armado)im=equipoSobrePJ(pj,im,o,d,base);return dir==="izq"?espejo(pj+im._k,im):im}
 return null}
