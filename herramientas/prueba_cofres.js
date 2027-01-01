// Prueba de cofres.js: todos se tocan, se ven abiertos y los de mazmorra tienen guardián sin cortar ningún camino.
// Uso, desde la raíz del repo: node herramientas/prueba_cofres.js   (FOTOS=carpeta guarda capturas)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(l,t)=>A.push(l.length?'FALLA '+t+': '+l.join('; '):'OK    '+t),T={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:process.env.FOTOS?2:1}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));p.on('console',m=>/mazmorras:/.test(m.text())&&errs.push(m.text()));
const url=`http://localhost:${srv.address().port}/index.html`;
await p.addInitScript(()=>{if(!sessionStorage.getItem('ya')){sessionStorage.setItem('ya','1');sessionStorage.setItem('vado_sin_titulo','1');sessionStorage.setItem('vado_aldea','vado_de_sauces')}});
await p.goto(url);await p.waitForFunction(()=>window._dbg&&window.empezarPartida);
await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:"humano",clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
for(let i=0;i<30&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(100);
const R=await p.evaluate(()=>{const D=_dbg,E=D.E,r={tocar:[],guarda:[],abrir:[],camino:[]};
 const GUARDADOS=["cripta_3","tv_1","tv_2","ol_1","ol_2","cantera_2","cisternas_1","tumbas_1","tubos_1","galerias_1","catacumba_1"];
 const cierra=()=>{for(let i=0;i<4;i++)D.cerrarModal()};
 for(const id in MAPAS)for(const o of MAPAS[id].objs)if(o.tipo==="cofre"&&!(o.usar&&o.texto))r.tocar.push(id+" "+o.x+","+o.y);
 const V=[[1,0],[-1,0],[0,1],[0,-1]];
 for(const id of GUARDADOS){D.entrarMapa(id,...(MAPAS[id].inicio||MAPAS[id].salidas[0].llegada||[1,1]));cierra();const m=MAPAS[id],g=(m.spawns||[]).filter(s=>s.guarda),o=m.objs.find(o=>o.tipo==="cofre");
  if(g.length!==1){r.guarda.push(id+" sin guardián");continue}const[gx,gy]=g[0].area;
  const andar=tapa=>{const v=new Set(),c=[];for(const s of m.salidas)for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const a=s.x+i,b=s.y+j;if(!m.solido[b][a]){c.push([a,b]);v.add(a+","+b)}}
   while(c.length){const[x,y]=c.pop();for(const[i,j]of V){const a=x+i,b=y+j,k=a+","+b;if(a>=0&&b>=0&&a<m.w&&b<m.h&&!m.solido[b][a]&&!v.has(k)&&!(tapa&&a===gx&&b===gy)){v.add(k);c.push([a,b])}}}return v};
  const junto=(v,x,y)=>V.some(([i,j])=>v.has((x+i)+","+(y+j)));
  if(!junto(andar(),o.x,o.y))r.camino.push(id+": cofre inalcanzable");if(junto(andar(true),o.x,o.y))r.guarda.push(id+": se llega sin pasar por el guardián");
  const v=andar(true);for(const s of m.salidas)if(!Array.from({length:s.w*s.h},(_,q)=>[s.x+q%s.w,s.y+(q/s.w|0)]).some(([a,b])=>v.has(a+","+b)))r.camino.push(id+": salida a "+s.destino+" cortada");
  for(const q of m.objs)if(q!==o&&(q.usar||q.texto)&&!(q.solido||[[q.x,q.y]]).some(([a,b])=>v.has(a+","+b)||junto(v,a,b)))r.camino.push(id+": "+q.tipo+" "+q.x+","+q.y+" inalcanzable")}
 // abrir: los sueltos
 const abre=(id,o)=>{cierra();D.entrarMapa(id,...(MAPAS[id].inicio||MAPAS[id].salidas[0].llegada||[6,7]));cierra();D.usarZona(o);cierra()};
 E.vencidos=[];E.pj.inventario=[];
 for(const id of["torre","cantera_2","cisternas_1","tumbas_1","tubos_1","galerias_1"]){const o=MAPAS[id].objs.find(o=>o.usar==="cofre_viejo"),c=E.pj.cobre;
  abre(id,o);if(id==="torre"){if(cofreAbierto(E,id,o)||E.pj.cobre!==c)r.abrir.push("torre abre con Grukk en pie");E.vencidos=["grukk"];abre(id,o)}
  const c1=E.pj.cobre;if(!cofreAbierto(E,id,o)||c1<=c)r.abrir.push(id+" no se abre");abre(id,o);if(E.pj.cobre!==c1)r.abrir.push(id+" se abre dos veces")}
 return r});
ok(R.tocar,'todos los cofres se pueden tocar');ok(R.guarda,'guardianes');ok(R.camino,'nada queda cortado');ok(R.abrir,'abrir los cofres sueltos');
// andando: el guardián tapa la entrada, se choca con él y salta el combate
const W=await p.evaluate(()=>{const D=_dbg,m=MAPAS.tubos_1,sp=m.spawns.find(s=>s.guarda),o=m.objs.find(o=>o.tipo==="cofre"),[gx,gy]=sp.area;
 const[dx,dy]=[[1,0],[-1,0],[0,1],[0,-1]].find(([i,j])=>Math.max(Math.abs(gx+i-o.x),Math.abs(gy+j-o.y))===3&&!m.solido[gy+j*2][gx+i*2]);D.E.muertos={};D.entrarMapa("tubos_1",gx+dx*2,gy+dy*2);return{gx,gy,tecla:dx>0?"ArrowLeft":dx<0?"ArrowRight":dy>0?"ArrowUp":"ArrowDown"}});
if(process.env.FOTOS){await p.waitForTimeout(800);await p.screenshot({path:process.env.FOTOS+'/cofre_guardado.png'})}
await p.keyboard.down(W.tecla);await p.waitForTimeout(1500);await p.keyboard.up(W.tecla);
if(process.env.FOTOS)await p.screenshot({path:process.env.FOTOS+'/choque.png'});
ok(await p.evaluate(()=>/salen al paso|Huir/i.test(document.body.innerText))?[]:["no salta el combate"],'al llegar al guardián hay combate');
ok(errs,'sin errores de consola');console.log(A.join('\n'));await b.close();srv.close();process.exit(A.some(x=>x.startsWith('FALLA'))?1:0)})();
