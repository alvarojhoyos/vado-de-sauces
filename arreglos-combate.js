// Arreglos de combate de V (T73, T77, T78) sobre combate.js, sacados del index.html del prototipo tal cual.
// T73 (V): si el jugador (o el último enemigo) cae por veneno/quemadura/sangrado al EMPEZAR su turno, el combate no se cerraba (ronda() hacía «continue» sin llamar a fin()).
// Hasta que combate.js lleve el arreglo de una línea (donde dice `finTurno(C,c,log);continue}` en ronda() debe decir `finTurno(C,c,log);fin(C);continue}`), esto lo cubre. Se puede borrar entonces.
{const _inicioTurno=inicioTurno;inicioTurno=function(C,c,log){const r=_inicioTurno(C,c,log);if(!r)fin(C);return r}}

// T77/T78 (V). Sobre combate.js sin editarlo (hasta que alguien con permiso lo integre allí):
// T78 · al subir de rango las habilidades de ESTADO mejoran (probabilidad +10 % por rango, y duración: +1 turno en rango III; si ya es ≥90 %, +1 turno por rango) y los POTENCIADORES también (+5 % de evasión / −5 % de daño recibido por rango, Ánimo/Protección ×1,1 por rango, +1 turno en rango III).
// T77 · el aviso de Grukk no caduca en el tablón mientras nadie lo tome.
const RH={
 prob:(h,rg)=>Math.min(100,h.est[1]+10*(rg-1)),
 turnos:(h,rg)=>(DUR[h.est[0]]||2)+(h.est[1]>=90?rg-1:(rg>=3?1:0)),
 mej:(h,rg)=>{const m={...h.mej},k=rg-1;if(m.evade)m.evade=Math.min(80,m.evade+5*k);if(m.recibe)m.recibe=Math.max(-60,m.recibe-5*k);m.t=m.t+(rg>=3?1:0);return m},
 apoyo:rg=>1+.1*(rg-1)};
{const _acc=accionPJ,_pe=ponerEstado,_dia=diaTablon;let uso=null;
 accionPJ=function(C,acc,log,rnd){const h=acc&&acc.tipo==="hab"?HAB[acc.id]:null,rg=h?(C.rangos[acc.id]||1):1,P=C.pj,antes=P.mods.slice();uso=h?{h,rg}:null;
  try{const r=_acc.apply(this,arguments);
   if(h&&rg>1){const nuevo=id=>P.mods.find(x=>x.id===id&&!antes.includes(x));
    if(h.mej){const m=nuevo(h.mej.id);if(m)Object.assign(m,RH.mej(h,rg))}
    if(h.anima){const m=nuevo("Ánimo");if(m){m.hace*=RH.apoyo(rg);m.t+=rg>=3?1:0}}
    if(h.protege){const m=nuevo("Protección");if(m){m.def*=RH.apoyo(rg);m.t+=rg>=3?1:0}}}
   return r}finally{uso=null}};
 ponerEstado=function(C,at,def,est,base,atr,log,rnd){const ok=_pe.apply(this,arguments);if(ok&&at.pj&&uso&&uso.h.est&&uso.h.est[0]===est&&def.estados[est])def.estados[est].t=RH.turnos(uso.h,uso.rg);return ok};
 diaTablon=function(M,dia,listo){if(M&&M.tablon&&M.activas)for(const p of M.tablon)if(p.id==="grukk"&&M.activas[p.id]===undefined)p.hasta=Math.max(p.hasta,1e9);return _dia.apply(this,arguments)}}
