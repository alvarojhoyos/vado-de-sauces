// Prueba de la segunda parte de las historias principales (profundo.js): datos y una partida que juega cada historia por todas sus ramas. Uso: node herramientas/prueba_profundo.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/saludos: falta/.test(m.text())&&errs.push(m.text()));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida);
const datos=await p.evaluate(()=>{const mal=[],pal=t=>String(t||"").split(/\s+/).filter(Boolean).length,H=id=>HISTORIAS.find(h=>h.id===id);
 const marcas=new Set(HISTORIAS.flatMap(h=>Object.values(h.esc).flatMap(n=>(n.op||[]).map(o=>o[1]&&o[1].flag))).filter(Boolean));let cruces=0,ecos=0;
 for(const aldea in DIAS_PRINCIPAL)for(const id in DIAS_PRINCIPAL[aldea])if(!PROFUNDO[id])mal.push(id+": historia principal sin segunda parte");
 for(const id in PROFUNDO){const b=H(id),D=PROFUNDO[id];if(!b){mal.push(id+": no existe");continue}
  const vistos=new Set(),cola=["inicio"];while(cola.length){const n=cola.pop();if(vistos.has(n))continue;vistos.add(n);const N=b.esc[n];if(!N){mal.push(id+"→"+n+" no existe");continue}
   if(!N.fin&&!(N.op||[]).length)mal.push(id+":"+n+" no lleva a nada");if(N.fin&&!n.startsWith("pf_"))mal.push(id+":"+n+" acaba en la primera respuesta");
   if(n.startsWith("pf_")&&pal(N.dice)>45)mal.push(`${id}:${n} ${pal(N.dice)} palabras`);(N.op||[]).forEach(o=>{cola.push(o[2]);if(pal(o[0])>14)mal.push(id+": respuesta larga «"+o[0]+"»")})}
  for(const n in b.esc)if(!vistos.has(n))mal.push(id+":"+n+" no se alcanza");
  if((b.esc.inicio.op||[]).some(o=>/^Ahora no puedo/.test(o[0])))mal.push(id+": sigue «Ahora no puedo»");
  D.op.forEach(([t,,s,x={}])=>{if((x.con&&1||0)!==(t.startsWith("✦")?1:0))mal.push(id+": ✦ sin condición, o al revés");if(!s.startsWith("—"))mal.push(id+": saludo sin raya");(x.con||[]).forEach(f=>{cruces++;if(!marcas.has(f))mal.push(id+": nadie pone la marca "+f)})});
  if(D.op.filter(o=>!(o[3]||{}).con).length<2)mal.push(id+": menos de dos cierres");
  (D.eco||[]).forEach(([f])=>{ecos++;if(!marcas.has(f))mal.push(id+": nadie pone la marca "+f)})}
 return{mal,n:Object.keys(PROFUNDO).length,cruces,ecos}});
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));
 // va a donde está el vecino, de día, y le habla
 window.con=id=>{const D=_dbg,E=D.E;D.cerrarModal();usarAldea(aldeaDeNpc(id));E.aldea=aldeaDeNpc(id);E.guia=null;E.escolta=null;E.multi=undefined;E.gremio=1;E.hist=undefined;D.H.pend=[];
  const m=Object.keys(MAPAS).find(k=>(MAPAS[k].npcs||[]).some(n=>n.id===id)),q=m&&MAPAS[m].npcs.find(n=>n.id===id);if(!q)return false;for(const h of[10,13,8,18,20]){E.min=1440*3+h*60-HORA_INICIO;D.entrarMapa(m,q.x,q.y+1);D.hablarCon(id);if(D.charla&&D.charla.id===id)return true}return false}});
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(120);
const juego={mal:[],partidas:0};
for(const id of await p.evaluate(()=>Object.keys(PROFUNDO))){const r=await p.evaluate(id=>{const D=_dbg,E=D.E,mal=[],b=HISTORIAS.find(h=>h.id===id),P=PROFUNDO[id],otras=P.op.flatMap(o=>(o[3]||{}).con||[]);let partidas=0;
  if(!con(b.npc))return{mal:[id+": no se pudo hablar con "+b.npc],partidas};
  // cruz: con y sin lo vivido en otros lugares; i, j: qué respuesta se pulsa al principio y después
  for(const cruz of[0,1])for(let i=0;i<b.esc.inicio.op.length;i++)for(let j=0;j<3;j++){
   const H=D.H;Object.assign(H,{flags:cruz?Object.fromEntries(otras.map(f=>[f,1])):{},hechas:{},pend:[{id}],verde:{},mundo:{}});E.encargos=[];E.relaciones={};E.pj.cobre=5000;
   if(!D.abrirHist(id)){mal.push(id+": no se abre");continue}
   const suyas=new Set(Object.values(b.esc).flatMap(n=>(n.op||[]).map(o=>o[0])));let g=0,cruzada=0;
   while(g++<14){const l=[...document.querySelectorAll("#opc button")].filter(q=>suyas.has(q.textContent)||q.textContent==="Más respuestas…");if(!l.length)break;
    if(l.length>3||l.some(q=>q.textContent==="Más respuestas…"))mal.push(id+": más de tres respuestas");if(l.some(q=>q.textContent.startsWith("✦")))cruzada=1;
    if(/undefined|NaN|\[object/.test(document.querySelector("#hist").textContent))mal.push(id+": texto roto");l[Math.min(g===1?i:j,l.length-1)].click()}
   partidas++;const hecho=Object.keys(H.flags).some(f=>f.startsWith("pf_"+id+"_"))||E.encargos.length;if(!hecho)mal.push(`${id} [${i},${j}]: acaba sin segunda elección`);if(cruz&&otras.length&&!cruzada)mal.push(id+": no sale la respuesta ✦")}
  D.cerrarModal();return{mal,partidas}},id);juego.mal.push(...r.mal);juego.partidas+=r.partidas}
const mal=[...datos.mal,...new Set(juego.mal),...errs.map(e=>"error: "+e)];
console.log(mal.length?"FALLA\n"+mal.slice(0,40).join("\n"):"OK",`· ${datos.n} historias, ${datos.cruces} marcas de otros lugares, ${datos.ecos} ecos, ${juego.partidas} conversaciones jugadas`);
await b.close();srv.close();process.exit(mal.length?1:0)})();
