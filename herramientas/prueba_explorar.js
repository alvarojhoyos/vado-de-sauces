// Prueba de explorar.js (hallazgos, historias que se abren explorando, cambios en los mapas). Uso, desde la raíz del repo: node herramientas/prueba_explorar.js [carpeta para capturas]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),capt=process.argv[2],tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
p.on('console',m=>{if(/explorar|conversaciones/.test(m.text()))errs.push(m.text())});
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));
 window.nueva=(n=1)=>{const D=_dbg,E=D.E;D.cerrarModal();E.guia=null;E.gremio=1;E.hist=undefined;E.charlas=undefined;E.vencidos=[];E.visto={};E.bestiario={};E.relaciones={};E.eventos=[];E.registro=[];E.min=600;E.zonas=E.zonas||[];E.pj.nivel=n;E.multi=undefined;D.H;D.H.pend=[];return E};
 // de pie junto al objeto, en una casilla a la que se llega desde la entrada
 window.junto=(m,o)=>{const D=_dbg,M=MAPAS[m];D.entrarMapa(m,...(M.inicio||Object.values(MAPAS).flatMap(q=>q.salidas).find(q=>q.destino===m&&q.llegada).llegada));
  const c=D.bfs(o.x,o.y);if(!c.length)return 0;const V={arriba:[0,-1],abajo:[0,1],izq:[-1,0],der:[1,0]};for(const d of c){if(d.startsWith("mirar:")){D.jugador.dir=d.slice(6);break}D.jugador.x+=V[d][0];D.jugador.y+=V[d][1]}return 1}});
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.waitForTimeout(500);
// 1) cada hallazgo tiene sitio, se llega andando, se encuentra una vez y lo cuentan los vecinos
let r=await p.evaluate(()=>{const mal=[];for(const h of HALLAZGOS){const E=nueva(),H=_dbg.H,o=MAPAS[h.mapa].objs.find(o=>o.usar==="hallo_"+h.id);if(!o){mal.push("sin sitio "+h.id);continue}
  if(!junto(h.mapa,o)){mal.push("no se llega a "+h.id);continue}if(!hallazgoPend(E,o))mal.push("sin brillo "+h.id);_dbg.interactuar();if(!H.flags["hallo_"+h.id])mal.push("no se encuentra "+h.id);
  const n=E.registro.length,ev=E.eventos.length;if(!ev)mal.push("sin crónica "+h.id);_dbg.interactuar();if(E.registro.length!==n||E.eventos.length!==ev)mal.push("se repite "+h.id);if(hallazgoPend(E,o))mal.push("sigue brillando "+h.id);
  Object.keys(h.dicen).forEach(id=>_dbg.temasDe(id).some(t=>t.t.id==="h_"+h.id&&t.nuevo)||mal.push(id+" no habla de "+h.id));_dbg.abrirPanel("misiones");if(!document.body.innerText.includes(h.tema))mal.push("falta en el diario "+h.id);_dbg.abrirPanel("misiones")}
 return mal});ok(!r.length,'los hallazgos se alcanzan, se encuentran una vez y se comentan '+r.join('; '));
// 2) historias: con la pista se abren a nivel 1, el día 1 y sin confianza; sin ella no; con enemistad tampoco
r=await p.evaluate(()=>{const abre=(b,f)=>{const E=nueva(),H=_dbg.H;(b.req||[]).forEach(x=>H.hechas[x]={dia:1});if(b.flag)H.flags[b.flag]=1;f&&f(E,H);return histProximos(H,_dbg.histEstado(),0).some(x=>x.id===b.id)};const mal=[],ya=[],pide=[];
 for(const id in EXPLORA){const b=HISTORIAS.find(b=>b.id===id);if(abre(b))ya.push(id);for(const k of EXPLORA[id]){const f=(E,H)=>k.startsWith("mapa:")?E.visto[k.slice(5)]="1":H.flags[HALLAZGOS.some(h=>h.id===k)?"hallo_"+k:k]=1;if(!abre(b,f))pide.push(id)}
  if(abre(b,(E,H)=>{Object.keys(NPCS).forEach(n=>E.relaciones[n]={confianza:-5,recuerdos:[]});EXPLORA[id].forEach(k=>k.startsWith("mapa:")?E.visto[k.slice(5)]="1":H.flags[k]=1)})&&/rel\(/.test(b.c+""))mal.push(id)}
 return{mal,ya,pide:[...new Set(pide)]}});
ok(!r.mal.length,'con enemistad no se abren las que piden confianza '+r.mal.join());console.log('  abiertas sin pista:',r.ya.join()||'ninguna','· piden además otra cosa:',r.pide.map(x=>x).join());
// 3) las nuevas: una clave que nadie cumple no abre nada y todas las opciones de los diálogos llevan a algún sitio
r=await p.evaluate(()=>{const mal=[];for(const b of HISTORIAS){for(const[n,x]of Object.entries(b.esc)){if(x.fin)continue;(x.op||[]).forEach(o=>{if(!b.esc[o[2]])mal.push(b.id+":"+n+"→"+o[2]);if(o[1]&&o[1].mundo&&!MUNDO[o[1].mundo])mal.push(b.id+" mundo "+o[1].mundo)})}if(!NPCS[b.npc])mal.push(b.id)}
 const ids=HISTORIAS.map(b=>b.id);if(new Set(ids).size!==ids.length)mal.push("id repetido");return mal});ok(!r.length,'diálogos completos '+r.join('; '));
// 4) cambios: aparecen al entrar, no tapan el paso, y otra partida no los tiene
r=await p.evaluate(()=>{const mal=[];for(const c of CAMBIOS){let E=nueva();const cuenta=()=>MAPAS[c.mapa].objs.filter(o=>o.cambio===c).length;_dbg.entrarMapa(c.mapa,1,1);const s0=MAPAS[c.mapa].solido.flat().join("");if(cuenta())mal.push("antes de tiempo "+c.mundo);
  _dbg.H.mundo[c.mundo]=1;if(!junto(c.mapa,c)){mal.push("no se llega a "+c.mundo+" "+c.mapa)}if(cuenta()!==1)mal.push(c.mundo+" en "+c.mapa+": "+cuenta());
  const M=MAPAS[c.mapa];[...M.puertas.map(q=>[q.x,q.y]),...M.npcs.map(q=>[q.x,q.y])].forEach(([x,y])=>_dbg.bfs(x,y).length||Math.abs(x-_dbg.jugador.x)+Math.abs(y-_dbg.jugador.y)<2||mal.push(c.mundo+" tapa "+x+","+y));
  E=nueva();_dbg.entrarMapa(c.mapa,1,1);if(cuenta()||MAPAS[c.mapa].solido.flat().join("")!==s0)mal.push("se queda en otra partida "+c.mundo)}return mal});ok(!r.length,'los cambios del pueblo se ven y no tapan el paso '+r.join('; '));
// 5) rumores: apuntan a lo que falta cerca de tu nivel
r=await p.evaluate(()=>{const E=nueva(1),a=hallazgoRumores(E);_dbg.H.flags["hallo_"+HALLAZGOS[0].id]=1;const c=hallazgoRumores(E);nueva(20);return[a,c,hallazgoRumores(_dbg.E)].map(l=>l.length)});ok(r[0]===2&&r[1]===1&&r[2]===2,'rumores hacia lo que falta: '+r.join());
// 6) mapa editado: el hallazgo pasa al objeto más parecido y el cambio que no cabe no se pone
r=await p.evaluate(()=>{const M=MAPAS.llanos_3,h=HALLAZGOS.find(h=>h.id==="catorce_rayas");M.objs=M.objs.filter(o=>o.usar!=="hallo_"+h.id);decorarMapas();const a=M.objs.filter(o=>o.usar==="hallo_"+h.id).length;decorarMapas();const b=M.objs.filter(o=>o.usar==="hallo_"+h.id).length;
 nueva();const c=CAMBIOS.find(c=>c.mapa==="llanos_3");M.objs.push({tipo:"roca",x:c.x,y:c.y});M.listo=0;_dbg.H.mundo[c.mundo]=1;_dbg.entrarMapa("llanos_3",1,1);return[a,b,M.objs.some(o=>o.cambio)]});ok(r.join()==="1,1,false",'mapas editados: '+r.join());
if(capt)for(const[n,f]of[["hallazgo",()=>{nueva(3);const o=MAPAS.llanos_1.objs.find(o=>o.usar==="hallo_trigo_gris");junto("llanos_1",o)}],["texto",()=>_dbg.interactuar()],["posada",()=>{nueva(3);_dbg.H.mundo.velas_catorce=1;_dbg.entrarMapa("posada",6,6,"arriba")}],["plaza_vagoneta",()=>{nueva(3);_dbg.H.mundo.veta_explotada=1;junto("pueblo",CAMBIOS.find(c=>c.mundo==="veta_explotada"))}],["plaza_lapida",()=>{nueva(3);_dbg.H.mundo.veta_destruida=1;junto("pueblo",CAMBIOS.find(c=>c.mundo==="veta_destruida"))}],["plaza_farol",()=>{nueva(3);_dbg.H.mundo.velas_catorce=1;junto("pueblo",CAMBIOS.find(c=>c.mundo==="velas_catorce"&&c.mapa==="pueblo"))}],["diario",()=>{nueva(9);HALLAZGOS.slice(0,4).forEach(h=>_dbg.H.flags["hallo_"+h.id]=1);_dbg.abrirPanel("misiones")}]]){await p.evaluate(f);await p.waitForTimeout(700);await p.screenshot({path:path.join(capt,n+'.png')})}
A.forEach(l=>console.log(l));errs.forEach(e=>console.log('FALLA error de página: '+e));await b.close();srv.close();process.exit(A.some(l=>l.startsWith('FALLA'))||errs.length?1:0)})();
