// Quién viene a buscarte (pedido por Alvaro, 25-12). Aquí solo se decide quién tiene algo que decirte; el paseo hasta ti está en index.html (visitaTick).
// Solo viene quien tiene motivo: una historia que te busca; alguien a quien le afectó lo que decidiste en un suceso (al día siguiente o después);
// o, si empieza un evento, quien te conoce y te aprecia, o quien sufre algo que causaste tú. Las frases son las de «dicen» de cada suceso.
// E.visitas guarda lo ya contado (personal de cada jugador) y ult, el minuto de la última visita.
const VISITA={confianza:1,pausa:60,desde:1,dias:4,horas:[6,22]}; // pausa en minutos de juego; desde y dias: cuándo vienen tras tu decisión
function visitasPendientes(E,S,aldea,mio){
 const H=E.hist||{},f=S.flags,V=E.visitas||{},conf=n=>((E.relaciones||{})[n]||{}).confianza||0,l=[];
 for(const p of H.pend||[]){const b=HISTORIAS.find(x=>x.id===p.id);if(b&&b.busca)l.push({k:"h:"+b.id,npc:b.npc,h:b.id})}
 for(const s of SUCESOS){const k="suc:"+s.id,r=(H.sucesos||{})[s.id];
  if(V[k]||!r||!r.que||!f["suc_"+s.id]||!mio("f:suc_"+s.id)||S.dia<r.dia+VISITA.desde||S.dia>r.dia+VISITA.dias)continue;
  const op=s.op.find(o=>o[0]===r.que),rel=(op&&op[1].rel)||[],peso=n=>{const x=rel.find(y=>y[0]===n);return x?Math.abs(x[1]):0};
  Object.keys(s.dicen||{}).filter(n=>peso(n)||conf(n)>=VISITA.confianza).sort((a,b)=>peso(b)-peso(a)).forEach(n=>{
   const x=s.dicen[n].find(([c])=>c&&c(S));if(x)l.push({k,npc:n,texto:x[1],gesto:x[2]})})} // solo frases sobre cómo acabó
 for(const s of EVENTOS){const k="ev:"+s.id;if(V[k]||aldeaDeMapa(s.mapa)!==aldea||!eventoVivo(s,f)||!eventoHora(s,S.h))continue;
  const causa=!!(s.cuando.si&&s.cuando.si(S));
  Object.keys(s.dicen||{}).forEach((n,i)=>{if(conf(n)<VISITA.confianza&&!(causa&&!i))return;const v=s.dicen[n],x=v[v.length-1];l.push({k,npc:n,texto:x[1],gesto:x[2],ev:s.id})})}
 return l}
