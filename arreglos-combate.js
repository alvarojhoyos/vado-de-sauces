// Arreglos de combate de V (T73, T77, T78) sobre combate.js, sacados del index.html del prototipo tal cual.
// T73 (V): si el jugador (o el último enemigo) cae por veneno/quemadura/sangrado al EMPEZAR su turno, el combate no se cerraba (ronda() hacía «continue» sin llamar a fin()).
// Hasta que combate.js lleve el arreglo de una línea (donde dice `finTurno(C,c,log);continue}` en ronda() debe decir `finTurno(C,c,log);fin(C);continue}`), esto lo cubre. Se puede borrar entonces.
{const _inicioTurno=inicioTurno;inicioTurno=function(C,c,log){const r=_inicioTurno(C,c,log);if(!r)fin(C);return r}}

// T77 (V) · el aviso de Grukk no caduca en el tablón mientras nadie lo tome. (T78, mejoras por rango, pasó a habRango en combate.js.)
{const _dia=diaTablon;diaTablon=function(M,dia,listo){if(M&&M.tablon&&M.activas)for(const p of M.tablon)if(p.id==="grukk"&&M.activas[p.id]===undefined)p.hasta=Math.max(p.hasta,1e9);return _dia.apply(this,arguments)}}
