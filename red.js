// red.js — capa de red y sala del multijugador local (fase 1). Sin DOM: se prueba con node.
// Mensajes JSON entre jugadores. En el prototipo web el transporte es BroadcastChannel (pestañas del mismo navegador);
// en la versión descargable es transporteWS (WebSocket contra el PC anfitrión).
(function(G){
const LATIDO=1000,CAIDA=4000,ESPERA_SALA=4000,MAX_NOMBRE=24;
const txt=(v,n)=>typeof v==="string"?v.slice(0,n):"";
// --- transportes: {enviar(msg), alRecibir(fn), cerrar()} ---
function transporteLocal(codigo){const ch=new BroadcastChannel("vado_red_"+codigo);return{enviar:m=>ch.postMessage(m),alRecibir:f=>{ch.onmessage=e=>f(e.data)},cerrar:()=>ch.close()}}
// WebSocket contra el relé del anfitrión (escritorio/src-tauri/src/rele.rs). Si se corta, vuelve a conectar solo.
// Sin conexión se guardan los mensajes que importan; la presencia (que se repite sola) se descarta.
const REPITE=["hola","latido","estado"],EFIMERO=["pos","pa","mo"];
function transporteWS(url,codigo,version){let ws=null,fn=null,fin=false,reint=0;const cola=[];
 const o={abierto:false,enviar(m){const s=JSON.stringify(m);if(ws&&ws.readyState===1)ws.send(s);else if(!REPITE.includes(m.t)&&!EFIMERO.includes(m.k)&&cola.length<200)cola.push(s)},alRecibir(f){fn=f},cerrar(){fin=true;clearTimeout(reint);if(ws)ws.close()}};
 const conectar=()=>{ws=new WebSocket(url);
  ws.onopen=()=>{o.abierto=true;ws.send(JSON.stringify({t:"union",codigo,v:version}));cola.splice(0).forEach(s=>ws.send(s))};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(fn)fn(m)};
  ws.onclose=()=>{o.abierto=false;if(!fin)reint=setTimeout(conectar,1000)}};
 conectar();return o}
// «192.168.1.20» o «192.168.1.20:47625» -> dirección del relé; null si no lo parece.
const PUERTO=47624;
function urlAnfitrion(t){const m=/^(?:wss?:\/\/)?([a-z0-9][a-z0-9.-]*)(?::(\d{1,5}))?\/?$/i.exec(txt(t,80).trim());if(!m||+m[2]>65535)return null;return`ws://${m[1]}:${m[2]||PUERTO}`}
// Bus en memoria para pruebas: cada llamada a crear() es un jugador; lo que envía uno lo reciben los demás (síncrono).
function busMemoria(){const subs=new Set();return{crear(){const o={fn:null,enviar(m){const c=JSON.stringify(m);[...subs].forEach(s=>{if(s!==o&&s.fn)s.fn(JSON.parse(c))})},alRecibir(f){o.fn=f},cerrar(){subs.delete(o)}};subs.add(o);return o}}}
function codigoSala(){const L="ABCDEFGHJKLMNPQRSTUVWXYZ";let c="";for(let i=0;i<4;i++)c+=L[Math.random()*L.length|0];return c}
// Todos llevan la misma versión. Al que no la tiene lo para el relé del anfitrión; aquí, el cliente nuevo que llega a un anfitrión antiguo.
function motivoVersion(mia,suya){const n=v=>txt(v,20).split(".").map(Number),a=n(mia),b=n(suya),i=a.findIndex((x,k)=>x!==b[k]);
 return suya&&i>=0&&a[i]<b[i]?`Tu juego es la versión ${mia} y el del anfitrión, la ${txt(suya,20)}. Vuelve al menú y pulsa «Actualizar».`:`El anfitrión tiene una versión anterior del juego${suya?`, la ${txt(suya,20)}`:""}, y tú la ${mia}. Pídele que pulse «Actualizar» en su menú y que vuelva a abrir la sala.`}
// --- sala ---
// o: {transporte, rol:"dueno"|"cliente", codigo, jid, nombre, n (jugadores del mundo, solo dueño en sala nueva), miembros ([{jid,nombre,clase}] al reanudar un mundo),
//     version (si se da, solo se juega con quien lleve la misma), unica (no repetir clase, solo dueño), ahora, cada, alClaseTomada, alEstado, alInicio, alPausa, alRechazo, alDuenoCaido, alSinSala}
function crearSala(o){
 const ahora=o.ahora||Date.now,cada=o.cada||((f,ms)=>{const i=setInterval(f,ms);return()=>clearInterval(i)}),T=o.transporte,yo=o.jid,dueno=o.rol==="dueno",nop=()=>{};
 const cb={estado:o.alEstado||nop,inicio:o.alInicio||nop,pausa:o.alPausa||nop,rechazo:o.alRechazo||nop,duenoCaido:o.alDuenoCaido||nop,juego:o.alJuego||nop,sinSala:o.alSinSala||nop,claseTomada:o.alClaseTomada||nop};
 const J={};let unica=!!o.unica,fase=o.miembros?"jugando":"lobby",n=o.n||(o.miembros?o.miembros.length:2),miembros=o.miembros||null,duenoJid=dueno?yo:null;
 let ultE=null,ultimoPausa="[]",ultimoEstado=null,tuvoEstado=false,tLlegada=ahora(),cerrada=false,duenoMarcado=false,sinSalaMarcado=false,rechazado=false,inicioEnviado=false;
 const yoInfo={jid:yo,nombre:txt(o.nombre,MAX_NOMBRE),clase:"",listo:false};
 const envia=m=>{if(!cerrada)T.enviar(m)};
 if(dueno){J[yo]={...yoInfo,visto:ahora()};if(miembros)miembros.forEach(m=>{if(m.jid!==yo)J[m.jid]={jid:m.jid,nombre:txt(m.nombre,MAX_NOMBRE),clase:m.clase||"",listo:true,visto:0}});else if(!o.n)n=2}
 const viva=p=>p.jid===yo||ahora()-p.visto<CAIDA;
 const faltan=()=>fase!=="jugando"?[]:Object.values(J).filter(p=>!viva(p)).map(p=>p.nombre);
 const snap=()=>({codigo:o.codigo,de:yo,n,fase,jugadores:Object.values(J).map(p=>({jid:p.jid,nombre:p.nombre,clase:p.clase,listo:p.listo,conectado:viva(p)})),pausa:faltan(),dueno:duenoJid,unica,aldea:o.aldea||"",v:o.version});
 // «No repetir clase»: si dos hacen el rito a la vez, gana el primero que llega al anfitrión y el otro lo repite.
 const tomada=(jid,clase)=>unica&&fase==="lobby"&&!!clase&&Object.values(J).some(p=>p.jid!==jid&&p.listo&&p.clase===clase);
 const puede=()=>dueno&&fase==="lobby"&&Object.keys(J).length===n&&Object.values(J).every(p=>viva(p)&&p.listo);
 const avisaPausa=pa=>{const s=JSON.stringify(pa);if(s!==ultimoPausa){ultimoPausa=s;cb.pausa(pa)}};
 const difunde=()=>{if(!dueno)return;const s=snap();envia({t:"estado",...s,puedeIniciar:puede()});cb.estado({...s,puedeIniciar:puede()});avisaPausa(s.pausa)};
 function alMensaje(m){if(cerrada||!m||typeof m.t!=="string")return;
  if(m.t==="juego"){if(m.de!==yo&&typeof m.k==="string"&&typeof m.de==="string")cb.juego(m);return}
  if(dueno){
   if(m.t==="hola"&&typeof m.jid==="string"&&m.jid!==yo){const jid=txt(m.jid,40);let p=J[jid];
    if(fase==="lobby"){if(!p){if(Object.keys(J).length>=n){envia({t:"rechazo",a:jid,motivo:"La sala está llena."});return}p=J[jid]={jid,nombre:"",clase:"",listo:false,visto:0}}}
    else if(!p){envia({t:"rechazo",a:jid,motivo:"Este mundo ya empezó con otros jugadores y no admite nuevos."});return}
    p.nombre=txt(m.nombre,MAX_NOMBRE)||p.nombre;if(fase==="lobby"){if(m.listo&&tomada(jid,txt(m.clase,40))){p.clase="";p.listo=false;envia({t:"clase",a:jid})}else{p.clase=txt(m.clase,40);p.listo=!!m.listo}}p.visto=ahora();difunde()}
   else if(m.t==="latido"&&J[m.jid]){const antes=viva(J[m.jid]);J[m.jid].visto=ahora();if(!antes)difunde()}
   else if(m.t==="adios"&&J[m.jid]&&m.jid!==yo){if(fase==="lobby")delete J[m.jid];else J[m.jid].visto=0;difunde()}
  }else{if(rechazado)return;
   if(m.t==="estado"&&typeof m.de==="string"){if(o.version&&m.v!==o.version){rechazado=true;cb.rechazo(motivoVersion(o.version,m.v));return}
    if(duenoJid&&m.de!==duenoJid)return;duenoJid=m.de;ultimoEstado=ahora();tuvoEstado=true;duenoMarcado=false;n=m.n;
    if(fase==="lobby"&&m.fase==="jugando"&&Array.isArray(m.jugadores)&&m.jugadores.some(j=>j&&j.jid===yo)){fase="jugando";miembros=m.jugadores.map(j=>({jid:j.jid,nombre:j.nombre,clase:j.clase}));cb.inicio({codigo:m.codigo,n:m.n,dueno:m.de,miembros,aldea:txt(m.aldea,40)})} // se perdió el mensaje de inicio
    fase=m.fase;
    const e={codigo:m.codigo,de:m.de,n:m.n,fase:m.fase,jugadores:Array.isArray(m.jugadores)?m.jugadores:[],pausa:Array.isArray(m.pausa)?m.pausa:[],puedeIniciar:false,dueno:m.dueno,unica:!!m.unica};ultE=e;cb.estado(e);avisaPausa(e.pausa)}
   else if(m.t==="clase"&&m.a===yo){if(yoInfo.listo){yoInfo.clase="";yoInfo.listo=false;cb.claseTomada()}}
   else if(m.t==="rechazo"&&m.a===yo){rechazado=true;cb.rechazo(o.version&&m.v&&m.v!==o.version?motivoVersion(o.version,m.v):txt(m.motivo,120))}
   else if(m.t==="inicio"&&Array.isArray(m.miembros)){if(!m.miembros.some(x=>x&&x.jid===yo))return;fase="jugando";miembros=m.miembros;cb.inicio({codigo:m.codigo,n:m.n,dueno:m.de,miembros:m.miembros,aldea:txt(m.aldea,40)})}
  }}
 T.alRecibir(alMensaje);
 const hola=()=>envia({t:"hola",jid:yo,nombre:yoInfo.nombre,clase:yoInfo.clase,listo:yoInfo.listo});
 const parar=cada(()=>{if(cerrada)return;
  if(dueno)difunde();
  else{if(!tuvoEstado&&!rechazado)hola();else if(tuvoEstado){const y=ultE.jugadores.find(j=>j.jid===yo);if(fase==="lobby"&&(!y||!!y.listo!==yoInfo.listo))hola();else envia({t:"latido",jid:yo})}
   if(tuvoEstado&&!duenoMarcado&&ahora()-ultimoEstado>CAIDA){duenoMarcado=true;cb.duenoCaido()}
   if(!tuvoEstado&&!rechazado&&!sinSalaMarcado&&ahora()-tLlegada>ESPERA_SALA){sinSalaMarcado=true;cb.sinSala()}}},LATIDO);
 if(!dueno)hola();else difunde();
 return{
  anunciar(d){Object.assign(yoInfo,{clase:txt(d.clase,40),listo:!!d.listo},d.nombre?{nombre:txt(d.nombre,MAX_NOMBRE)}:{});if(dueno){if(yoInfo.listo&&tomada(yo,yoInfo.clase)){yoInfo.clase="";yoInfo.listo=false;cb.claseTomada()}Object.assign(J[yo],yoInfo,{visto:ahora()});difunde()}else hola()},
  iniciar(){if(!puede())return false;fase="jugando";miembros=Object.values(J).map(p=>({jid:p.jid,nombre:p.nombre,clase:p.clase}));
   const aldea=o.aldea||"";envia({t:"inicio",de:yo,codigo:o.codigo,n,miembros,aldea});cb.inicio({codigo:o.codigo,n,dueno:yo,miembros,aldea});difunde();return true},
  estado:()=>dueno?{...snap(),puedeIniciar:puede()}:ultE,
  enviar(k,datos){if(cerrada||typeof k!=="string")return;envia({...(datos&&typeof datos==="object"?datos:{}),t:"juego",k,de:yo})},
  cerrar(){if(cerrada)return;envia({t:"adios",jid:yo});cerrada=true;parar();T.cerrar()},
  get fase(){return fase},get miembros(){return miembros}}}
G.Red={crearSala,transporteLocal,transporteWS,urlAnfitrion,PUERTO,busMemoria,codigoSala,LATIDO,CAIDA};
})(typeof window!=="undefined"?window:globalThis);
