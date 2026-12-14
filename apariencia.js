// Apariencia v2 (fase 1): solo formato y conversión. Nada de esto cambia el dibujo todavía.
// normalizar(a) completa lo que falte y convierte partidas viejas. Solo AGREGA campos: nunca borra ni cambia los que ya hay.
// Pelo, color de pelo y barba se quedan como hoy (pelo, peloColor, barba): el sprite los lee así. Se agrupan en la fase 2.
const CARAS_V2=["ovalada","redonda","cuadrada","alargada","corazon","diamante","triangular","rectangular"];
const DE_ROSTRO={ovalado:"ovalada",redondo:"redonda",cuadrado:"cuadrada",alargado:"alargada"};
// Silueta del mapa (4 formas que dibuja sprite.js) para cada una de las 8 caras.
const SILUETA={ovalada:"ovalado",redonda:"redondo",cuadrada:"cuadrado",alargada:"alargado",corazon:"ovalado",diamante:"ovalado",triangular:"redondo",rectangular:"cuadrado"};
function normalizar(a){
 if(!a||typeof a!=="object")a={};
 const def=(k,v)=>{if(a[k]===undefined||a[k]===null&&v!==null)a[k]=v};
 def("raza","humano");def("genero","masculino");def("piel","media");
 def("cara",DE_ROSTRO[a.rostro]||"ovalada");
 if(!CARAS_V2.includes(a.cara))a.cara="ovalada"; // atajo: un nombre desconocido vuelve a ovalada; no pasa con datos del juego
 def("rostro",SILUETA[a.cara]); // apariencia nueva sin rostro: el mapa sigue sabiendo qué dibujar
 if(!a.ojos||typeof a.ojos!=="object")a.ojos={};
 if(!a.ojos.forma)a.ojos.forma="almendra";if(!a.ojos.color)a.ojos.color="marron";
 def("cejas","rectas");def("nariz","recta");def("boca","media");def("orejas","normales");
 if(!Array.isArray(a.marcas))a.marcas=[];if(!Array.isArray(a.accesorios))a.accesorios=[];
 def("canas",null);
 if(!a.ajustes||typeof a.ajustes!=="object")a.ajustes={};
 for(const k of["anchoCara","altoOjos"])a.ajustes[k]=Math.max(-1,Math.min(1,+a.ajustes[k]||0));
 a.v=2;return a}
// NPCs del mundo: mismo formato desde el arranque.
for(const id in NPCS){NPCS[id].a=normalizar(NPCS[id].a);NPCS[id].a.arte=id} // arte: nombre de sus PNG externos, si los hay
