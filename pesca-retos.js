// pesca-retos.js — concurso semanal, encargo de un vecino, récords del grupo y trofeos de casa. Se carga después de pesca.js.
// Guardado (todo opcional, las partidas viejas cargan igual): E.concurso={sem,mejor,id,kg} · E.pezEncargo={sem,id,kg,hecho} · E.recGrupo={id:{kg,quien}} · E.trofeos=[objetos pez].
const TROFEOS_MAX=6,RIVALES=["Petra del vado","el viejo Matías","la viuda Sarmiento","Juanón el barquero","Nicasia","los gemelos Olmo"];
const semanaPesca=E=>Math.floor(fecha(E.min).diaAbs/7);
const azarSem=(sem,k)=>{const x=Math.sin(sem*91.7+k*13.3)*43758.5453;return x-Math.floor(x)};
// Concurso: gana la pieza más grande PARA SU ESPECIE (0 a 100), así vale cualquier agua. Tres rivales, los mismos toda la semana.
const rivalesPesca=sem=>[0,1,2].map(k=>({quien:RIVALES[(sem*3+k)%RIVALES.length],pts:Math.round(62+azarSem(sem,k)*36)})).sort((a,b)=>b.pts-a.pts);
const premioConcurso=(puesto,nivel)=>Math.round((60+10*nivel)/[1,2,4][puesto]);
// Cierra la semana anterior (paga si quedaste entre los tres primeros) y abre la nueva. Devuelve el texto del aviso.
function cierraConcurso(E){const sem=semanaPesca(E),c=E.concurso;if(c&&c.sem===sem)return"";E.concurso={sem,mejor:0};
 if(!c||!c.mejor||c.sem>sem)return"";const puesto=rivalesPesca(c.sem).filter(r=>r.pts>=c.mejor).length;if(puesto>2)return`Concurso de pesca: tu ${PECES[c.id].nombre} no llegó al podio.`;
 const p=premioConcurso(puesto,E.pj.nivel);E.pj.cobre+=p;return`Concurso de pesca: quedaste ${["primero","segundo","tercero"][puesto]} con tu ${PECES[c.id].nombre}. Premio: ${dinero(p)}.`}
// Encargo: alguien quiere una especie que ya has pescado, de cierto peso. Paga cuatro veces lo que daría la tienda.
function encargoPez(E){const sem=semanaPesca(E);if(E.pezEncargo&&E.pezEncargo.sem===sem)return E.pezEncargo;
 const l=Object.keys(E.peces||{}).filter(k=>PECES[k]&&PECES[k].r<3).sort();if(!l.length)return null;
 const id=l[Math.floor(azarSem(sem,7)*l.length)],[a,b]=PECES[id].kg;return E.pezEncargo={sem,id,kg:Math.round((a+(b-a)*(.25+.35*azarSem(sem,9)))*100)/100}}
const pagaEncargo=(id,kg)=>2*valorPez(id,kg);
function entregaEncargo(E){const q=encargoPez(E);if(!q||q.hecho)return null;const v=E.pj.inventario,l=v.filter(i=>i.id===q.id&&i.kg>=q.kg).sort((a,b)=>a.kg-b.kg),it=l[0];if(!it)return null;
 const p=pagaEncargo(it.id,it.kg);if((it.n||1)>1)it.n--;else v.splice(v.indexOf(it),1);q.hecho=1;E.pj.cobre+=p;return p}
function recordGrupo(E,id,kg,quien){if(!PECES[id]||!(kg>0)||kg>PECES[id].kg[1])return false;const R=E.recGrupo||(E.recGrupo={});if(R[id]&&R[id].kg>=kg)return false;R[id]={kg,quien:String(quien).slice(0,24)};return true}
// Tras cada captura: concurso y récord. Devuelve el texto que se añade al aviso.
function retoCaptura(E,id,kg){const t=[cierraConcurso(E)],c=E.concurso,pts=Math.round(tallaPez(id,kg)*100);
 if(pts>c.mejor){const antes=rivalesPesca(c.sem).filter(r=>r.pts>=c.mejor).length,puesto=rivalesPesca(c.sem).filter(r=>r.pts>=pts).length;c.mejor=pts;c.id=id;c.kg=kg;if(puesto<3&&(puesto<antes||antes>2))t.push(`Con esta pieza vas ${["primero","segundo","tercero"][puesto]} en el concurso.`)}
 recordGrupo(E,id,kg,E.pj.nombre);return t.filter(Boolean).join(" ")}
// Lo que se ve arriba del libro de peces.
function retosHTML(E,esc){const aviso=cierraConcurso(E),c=E.concurso,riv=rivalesPesca(c.sem),q=encargoPez(E),
  tabla=[...riv,{quien:"Tú",pts:c.mejor,yo:1}].sort((a,b)=>b.pts-a.pts||(a.yo?1:-1)).map((r,i)=>`<li>${i+1}. ${esc(r.quien)}: ${r.pts} puntos</li>`).join(""),
  hay=q&&!q.hecho&&E.pj.inventario.some(i=>i.id===q.id&&i.kg>=q.kg);
 return`<h3 class="eq-t">Concurso de la semana</h3>${aviso?`<p class="efi">${esc(aviso)}</p>`:""}<p class="nota">Gana la pieza más grande para su especie (hasta 100 puntos). Quedan ${7-fecha(E.min).diaAbs%7} días. Primer premio: ${dinero(premioConcurso(0,E.pj.nivel))}.</p><ul class="nota" style="list-style:none;padding:0">${tabla}</ul>
 <h3 class="eq-t">Encargo de un vecino</h3>${!q?'<p class="nota">Pesca algo primero y ya habrá quien te pida más.</p>':q.hecho?'<p class="nota">Entregado. La semana que viene habrá otro.</p>':`<p class="nota">Quiere ${esc(PECES[q.id].nombre)} de ${kgTxt(q.kg)} o más. Paga desde ${dinero(pagaEncargo(q.id,q.kg))}.</p>${hay?'<div class="botones"><button id="pzEntrega">Entregar</button></div>':""}`}`}
// ---------- trofeos en la casa ----------
function abrirTrofeos(){const{E:estado,esc,abrirModal,cerrarModal,guardar,actualizarPanel}=JP,E=estado(),pj=E.pj,T=E.trofeos=E.trofeos||[];
 const fila=(it,i,k,t)=>`<div class="art"><canvas width="96" height="48" data-pez="${it.id}"></canvas><div><b>${esc(it.nombre)}</b></div><button data-${k}="${i}">${t}</button></div>`,bolsa=pj.inventario.map((it,i)=>[it,i]).filter(([it])=>PECES[it.id]&&it.kg!==undefined);
 abrirModal(`<h2>Tus trofeos</h2><p class="papel">Colgados ${T.length} de ${TROFEOS_MAX}</p><div class="tienda"><div><h3>En la bolsa</h3><div class="lista-t">${bolsa.map(([it,i])=>fila(it,i,"c","Colgar")).join("")||'<p class="nota">No llevas peces encima.</p>'}</div></div><div><h3>En la pared</h3><div class="lista-t">${T.map((it,i)=>fila(it,i,"d","Descolgar")).join("")||'<p class="nota">La pared está vacía. Cuelga aquí tus mejores piezas.</p>'}</div></div></div><div class="botones"><button id="ok" class="sec">Cerrar</button></div>`,1);
 const M=document.getElementById("modal");M.classList.add("ancho");M.querySelectorAll("canvas[data-pez]").forEach(c=>{const x=c.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(dibujoPez(c.dataset.pez),0,0,96,48)});
 const hecho=()=>{guardar();actualizarPanel();abrirTrofeos()};
 M.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const it=pj.inventario[+b.dataset.c];if(T.length>=TROFEOS_MAX)return JP.aviso("No cabe ni un clavo más.");if((it.n||1)>1){it.n--;T.push({...it,n:1})}else T.push(...pj.inventario.splice(+b.dataset.c,1));hecho()});
 M.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{if(!aBolsa(pj,{...T[+b.dataset.d]}))return JP.aviso("La bolsa está llena.");T.splice(+b.dataset.d,1);hecho()});
 document.getElementById("ok").onclick=cerrarModal}
if(typeof module!=="undefined")module.exports={TROFEOS_MAX,semanaPesca,rivalesPesca,premioConcurso,cierraConcurso,encargoPez,entregaEncargo,pagaEncargo,recordGrupo,retoCaptura};
