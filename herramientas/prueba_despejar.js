// Caminos despejados (despejar.js). Uso, desde la raíz del repo: node herramientas/prueba_despejar.js
// Cada cosa movida ya no está en su casilla vieja, queda fuera del camino y se llega andando a ella.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg'};
const A=[];
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),errs=[];
for(const conNube of[false,true]){const x=await b.newContext();
if(conNube)await x.addInitScript(fs.readFileSync(raiz+'/mapas/nube.js','utf8'));
const p=await x.newPage();p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));
await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForTimeout(3000);
await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
for(let i=0;i<20&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.waitForTimeout(800);await p.evaluate(()=>{for(let v;v=document.getElementById('vamos');)v.click()});
const mal=await p.evaluate(()=>{const mal=[],V=[[1,0],[-1,0],[0,1],[0,-1]],C=["tierra","sendero_bosque","puente","vias","vias_v","escalera","escalon"];
 const DATOS=Object.values(ALDEAS).flatMap(A=>[...(A.hallazgos||[]),...(A.sucesos||[]),...(A.cambios||[])]);
 for(const[id,x,y,a,c]of CAMINOS_DESPEJADOS){_dbg.entrarMapa(id,...MAPAS[id].inicio||[20,15]);_dbg.ents.length=0;const m=_dbg.mapa,q=[m.inicio||[20,15]],vis=new Set([q[0].join()]);
  while(q.length){const[i,j]=q.shift();for(const[u,v]of V){const X=i+u,Y=j+v,k=X+","+Y;if(X<0||Y<0||X>=m.w||Y>=m.h||vis.has(k)||m.solido[Y][X])continue;vis.add(k);q.push([X,Y])}}
  const n=`${id} ${x},${y}→${a},${c}`,hay=m.objs.some(o=>o.x===a&&o.y===c),dato=DATOS.some(h=>h.mapa===id&&h.x===a&&h.y===c);
  if(m.objs.some(o=>o.x===x&&o.y===y))mal.push(n+" sigue en el camino");if(!hay&&!dato)mal.push(n+" no hay nada en el sitio nuevo");
  if(C.includes(m.suelo[c][a])&&!(id==="mq_plaza"&&m.suelo[c][a]==="tierra"))mal.push(n+" cae en camino");if(!vis.has(a+","+c)&&!V.some(([u,v])=>vis.has((a+u)+","+(c+v))))mal.push(n+" no se llega")}
 return mal});
A.push((mal.length?'FALLA ':'OK    ')+(conNube?'mapas del editor: ':'mapas del repositorio: ')+mal.join('; '));await x.close()}
if(errs.length)A.push('FALLA errores '+errs.slice(0,3));console.log(A.join('\n'));await b.close();srv.close();process.exit(A.some(l=>l.startsWith('FALLA'))?1:0)})();
