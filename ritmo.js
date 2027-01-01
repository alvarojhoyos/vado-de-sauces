// Ritmo de lo que pasa (Alvaro, 26-12: «que los eventos no ocurran todos al tiempo»). Dos reglas para todos los sistemas:
// 1. Sucesos de zona (explorar.js): pocos abiertos a la vez en cada aldea. Los demás esperan turno: no salen en el mapa ni en los rumores.
// 2. Novedades que te buscan (una historia nueva, una visita, un desenlace): entre una y la siguiente pasa un rato.
// H.turno = {aldea:{ids:[sucesos con turno], min: cuándo se abrió o resolvió el último}} y H.ultNov = minuto de la última novedad.
// Tiempos en minutos de juego. PAUSAS.libre=1 quita los turnos (para las pruebas que recorren todos los sucesos). Se carga después de explorar.js.
const PAUSAS={abiertos:2,pausa:1440,novedad:360};
const turnoDe=(S,s)=>!!s.cuando||!!PAUSAS.libre||(typeof DIA_SUCESO==="object"&&!!DIA_SUCESO[s.id])||!S.turno||Object.values(S.turno).some(t=>t.ids.includes(s.id));
// Cierra los turnos ya resueltos y, si hay sitio y pasó la pausa, abre uno más: primero lo que continúa algo tuyo y lo de menor nivel.
function turnosAvanza(H,S,aldea){
 const T=(H.turno=H.turno||{})[aldea]||(H.turno[aldea]={ids:[],min:-PAUSAS.pausa}),n=T.ids.length,libre={...S,turno:null};
 T.ids=T.ids.filter(id=>{const s=sucesoPor("suc_"+id);return s&&!S.flags["suc_"+id]&&!(s.hasta||[]).some(k=>S.flags[k])});
 if(T.ids.length<n)T.min=S.min;
 const toca=s=>sucesoToca(s,libre);
 if(S.min-T.min<PAUSAS.pausa&&n)return;
 if(T.ids.filter(id=>toca(sucesoPor("suc_"+id))).length>=PAUSAS.abiertos)return;
 const s=SUCESOS.filter(s=>!s.cuando&&aldeaDeMapa(s.mapa)===aldea&&!T.ids.includes(s.id)&&toca(s))
  .sort((a,b)=>!!b.req-!!a.req||a.nivel-b.nivel||azarDe(a.id)-azarDe(b.id))[0];
 if(s){T.ids.push(s.id);T.min=S.min}}
const novedadLibre=(H,min)=>min-(H.ultNov??-PAUSAS.novedad)>=PAUSAS.novedad;
const novedadAnota=(H,min)=>{H.ultNov=min};
