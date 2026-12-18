// ---------- Arreglos del mapa (18-12-2026, prueba de Alvaro) ----------
// Rieles en vertical: el mismo suelo de vías girado 90°.
{let rv=null;SUELO.vias_v=(x0,y0)=>{const c=ARTE.suelo_vias;if(!(c&&c.width===64&&c.height===64))return SUELO.vias(x0,y0);
 if(!rv){rv=document.createElement("canvas");rv.width=rv.height=64;const g=rv.getContext("2d");g.translate(64,0);g.rotate(Math.PI/2);g.drawImage(c,0,0)}return pxDePNG(rv)}}
// Torre del Vigía con el dibujo de Alvaro (arte/objetos/ruina.png, mismo tamaño que el dibujo por código).
{const r0=PROP.ruina;PROP.ruina=()=>{const c=ARTE.ruina;return c&&c.width===320&&c.height===300?{px:pxDePNG(c),ox:-64,oy:-118}:r0()}}
// Por dónde se puede caminar: las casas bloquean las casillas que su dibujo cubre al menos a medias; los demás objetos, las casillas de su fila de apoyo
// que cubren al menos un 40 %. Árboles y objetos con huella fija siguen como estaban. Si no sale ninguna casilla, vale la de siempre.
const SIN_PISAR=new Set(["setas","juncos","nenufares"]); // plantas bajas: se pasa por encima
const SIN_HUELLA=new Set(["arbol","pino","sauce","roble","arbol_muerto","flores_obj","ventana_int","tablon_int","alfombra","nenufares","antorcha","farol","cartel","setas","juncos","flores"]);
function huellaObj(o,objArte){if(SIN_PISAR.has(o.tipo))return[];if(SIN_HUELLA.has(o.tipo))return null;let a;try{a=objArte(o)}catch(e){return null}const img=a&&a.img;if(!img||!img.getContext)return null;
 const T=32,W=img.width,H=img.height,d=img.getContext("2d").getImageData(0,0,W,H).data,x0=o.x*T+a.ox,y0=o.y*T+a.oy,casa=o.tipo==="casa",out=[];
 const cubre=(tx,ty)=>{let n=0,t=0;for(let py=ty*T;py<ty*T+T;py+=2)for(let px=tx*T;px<tx*T+T;px+=2){const cx=(px-x0)*2,cy=(py-y0)*2;t++;if(cx>=0&&cy>=0&&cx<W&&cy<H&&d[(cy*W+cx)*4+3]>127)n++}return n/t};
 const tx0=Math.floor(x0/T),tx1=Math.floor((x0+W/2-1)/T),ty0=casa?Math.floor(y0/T):o.y;
 for(let ty=ty0;ty<=o.y;ty++)for(let tx=tx0;tx<=tx1;tx++)if(cubre(tx,ty)>=(casa?.5:.4))out.push([tx,ty]);
 return out.length?out:null}
