// Sprites externos (PNG de Alvaro). Si un nombre de ARTE_LISTA carga, se usa (pasado a lienzo); si no, sigue el dibujo por código.
const ARTE={};
for(const r of(typeof ARTE_LISTA!=="undefined"?ARTE_LISTA:[])){const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=i.width;c.height=i.height;c.getContext("2d").drawImage(i,0,0);ARTE[r.split("/").pop().replace(/\.png$/,"")]=c};i.src="arte/"+r}
const _espejos={};
function espejo(n,im){return _espejos[n]||(_espejos[n]=(()=>{const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const x=c.getContext("2d");x.translate(c.width,0);x.scale(-1,1);x.drawImage(im,0,0);return c})())}
// NPC con sprite propio: <id>_<frente|lado|espalda>_<0|1>. La izquierda es el lado espejado.
const DIR_EXT={abajo:"frente",arriba:"espalda",der:"lado",izq:"lado"};
function spriteExt(o,dir,paso){if(!o||!o.arte)return null;const n=`${o.arte}_${DIR_EXT[dir]||"frente"}_${paso===1?1:0}`,im=ARTE[n];return im?(dir==="izq"?espejo(n,im):im):null}
// Retrato de charla 96×96: retrato_<id>_34_<expresion>, y si falta esa expresión, la neutral.
const EXPR={sonrie:"sonrie",rie:"sonrie",enfadado:"enfadado",sorprendido:"sorprendido",triste:"triste"};
function retratoExt(id,gesto){return ARTE[`retrato_${id}_34_${EXPR[gesto]||"neutral"}`]||ARTE[`retrato_${id}_34_neutral`]||null}
