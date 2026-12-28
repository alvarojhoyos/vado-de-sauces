// Arreglos de combate de V (T73, T77, T78) sobre combate.js, sacados del index.html del prototipo tal cual.
// T77 (V) · el aviso de Grukk no caduca en el tablón mientras nadie lo tome. (T78, mejoras por rango, pasó a habRango en combate.js.)
{const _dia=diaTablon;diaTablon=function(M,dia,listo){if(M&&M.tablon&&M.activas)for(const p of M.tablon)if((p.id==="grukk"||(window.AVISOS_FIJOS||[]).includes(p.id))&&M.activas[p.id]===undefined)p.hasta=Math.max(p.hasta,1e9);return _dia.apply(this,arguments)}}
