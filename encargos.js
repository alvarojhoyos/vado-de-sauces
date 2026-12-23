// Encargos ganados: los da la gente del pueblo por lo que haces (criaturas abatidas, sitios pisados, cosas que llevas, favores cumplidos, peces, trabajos del gremio), no por preguntar.
// Cada aldea los escribe en aldeas/<id>-encargos.js con ganados([...]) y aquí se convierten en pasos normales de HISTORIAS (combate.js), marcados con gana:1. No cambiar ids publicados.
// Un encargo: {id, npc, nv, si:S=>…, tema, dice, accion, gesto, busca:"aviso" (el vecino va a por ti; sin él, espera a que le hables), enc:caza(…)|trae(…), op:[[botón, respuesta, efecto, gesto]], ok:{…al cumplirlo}, pista}
//   si: lo que hay que haber hecho. S es el de histEstado (index.html): S.mat(criatura) abatidas, S.tiene(objeto), S.fue(mapa), S.hechas (trabajos del gremio), S.flags (id_ok al cumplir otro encargo, hallo_…, suc_…), S.favores (encargos de la gente cumplidos), S.peces (peces sacados), S.pez(id), S.h (hora), S.noche (combates de noche).
//   op: la primera opción acepta el encargo; las demás llevan su propio efecto, si lo tienen. nv: nivel aproximado, para dar la pista a tiempo. pista: lo que dice ese vecino si le preguntas antes de haberlo abierto.
window.ganados=filas=>filas.forEach(({id,npc,nv,si,tema,dice,accion,gesto,busca,enc,op,ok,pista})=>HISTORIAS.push({id,npc,arco:"encargos",gana:1,usaEnc:1,nv,pista,tema,c:si,...(busca?{busca:1,aviso:busca}:{}),...(ok?{alCumplir:ok}:{}),
 esc:{inicio:{dice,accion,gesto,op:op.map(([t,,ef,],i)=>[t,i?ef||{}:{rel:[[npc,1,`Aceptó su encargo «${enc.titulo}»`]],...ef,enc},"r"+i])},...Object.fromEntries(op.map(([,r,,g],i)=>["r"+i,{dice:r,gesto:g||(i?"neutral":"asiente"),fin:1}]))}}));
// Lo que le falta por pedirte a un vecino y ya está a tu alcance: la pista más cercana a tu nivel, o nada.
window.pistaEncargo=(npc,H,S)=>(HISTORIAS.filter(b=>b.gana&&b.npc===npc&&b.pista&&b.nv<=S.nivel+2&&!H.hechas[b.id]&&!H.pend.some(p=>p.id===b.id)&&!historiaLista(b,S)).sort((a,b)=>b.nv-a.nv)[0]||{}).pista;
// Condiciones cortas para «si»: qué hay que haber hecho.
window.TRAS={mato:(esp,n=1)=>S=>S.mat(esp)>=n,lleva:(id,n=1)=>S=>S.tiene(id)>=n,gremio:id=>S=>S.hechas.includes(id),cumplio:id=>S=>!!S.flags[id+"_ok"],fue:mapa=>S=>S.fue(mapa),favores:n=>S=>S.favores>=n,peces:n=>S=>S.peces>=n};
// Avisos del tablón en una línea: [id, título, nivel, K, plazo, criatura u objeto, cantidad, quién lo pide, texto].
window.avisosTablon=filas=>filas.forEach(([id,titulo,nivel,K,plazo,que,n,pide,desc])=>MISIONES.push({id,titulo,nivel,K,plazo,[ESPECIES[que]?"esp":"entrega"]:que,n,pide,desc}));
