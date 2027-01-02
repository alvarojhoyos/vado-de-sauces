// Mide lo que gasta el juego: carga, memoria, entrada a los mapas, mapa en marcha y combate. No es una prueba: da números para comparar (docs/rendimiento.md).
// Uso, desde la raíz del repo: node herramientas/medir_rendimiento.js [carpeta del juego] [mapas…]
//   Para comparar con main: git worktree add /tmp/base origin/main; node herramientas/medir_rendimiento.js /tmp/base; git worktree remove /tmp/base
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.resolve(process.argv[2]||path.join(__dirname,'..')),mapas=process.argv.slice(3);if(!mapas.length)mapas.push('pueblo','bosque_1','ho_plaza','banos_1');
const tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};let bytes=0,pedidos=0;
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}pedidos++;bytes+=fs.statSync(f).size;r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
// Memoria de todos los procesos del navegador (PSS: lo compartido se reparte). Solo en Linux.
const memoria=pid=>{try{const padre=p=>+fs.readFileSync(`/proc/${p}/stat`,'utf8').split(') ')[1].split(' ')[1],todos=fs.readdirSync('/proc').filter(x=>/^\d+$/.test(x)).map(Number),rama=new Set([pid]);
  for(let n=0;n!==rama.size;){n=rama.size;for(const p of todos)try{if(rama.has(padre(p)))rama.add(p)}catch(e){}}
  let s=0;for(const p of rama)try{s+=+/Pss:\s+(\d+)/.exec(fs.readFileSync(`/proc/${p}/smaps_rollup`,'utf8'))[1]/1024}catch(e){}return Math.round(s)+' MB'}catch(e){return 'sin dato'}};
(async()=>{await new Promise(k=>srv.listen(0,k));const sv=await chromium.launchServer(),b=await chromium.connect(sv.wsEndpoint()),pid=sv.process().pid,p=await(await b.newContext({viewport:{width:1920,height:1080}})).newPage(),errs=new Set();
p.on('pageerror',e=>errs.add(e.message));await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));const t0=Date.now();
await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`,{waitUntil:'commit'});await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:60000,polling:20});const listo=Date.now()-t0;
await p.evaluate(()=>window.ARTE_TARDE);await p.waitForTimeout(1500);console.log(`Carga: se puede jugar en ${listo} ms. ${pedidos} archivos, ${Math.round(bytes/1e6)} MB. Memoria en el título: ${memoria(pid)}`);
await p.evaluate(()=>empezarPartida(migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase:"guerrero",talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["vit","vit","vit"]}))));
for(let i=0;i<14;i++){await p.waitForTimeout(250);await p.evaluate(()=>{const q=document.querySelector(".cine-saltar");if(q)q.click()})}
await p.evaluate(()=>{document.querySelectorAll(".cine").forEach(c=>c.remove());_dbg.cerrarModal()});
const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');
const marcha=async()=>{const g=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value])),a=await g();
 const fps=await p.evaluate(()=>new Promise(k=>{let n=0;const t=performance.now(),f=()=>{n++;performance.now()-t<2500?requestAnimationFrame(f):k(n/2.5)};requestAnimationFrame(f)})),z=await g(),q=x=>Math.round((z[x]-a[x])/(z.Timestamp-a.Timestamp)*100);return `${Math.round(fps)} cuadros/s, código ${q('ScriptDuration')} % y total ${q('TaskDuration')} % de un núcleo`};
for(const m of mapas){const ms=await p.evaluate(m=>{const M=MAPAS[m],a=performance.now();_dbg.entrarMapa(m,M.w>>1,M.h>>1);return Math.round(performance.now()-a)},m);
 await p.waitForTimeout(2000);await p.evaluate(()=>_dbg.cerrarModal());console.log(`${m}: entrar ${ms} ms. ${await marcha()}`)}
console.log('Memoria jugando:',memoria(pid));
await p.evaluate(()=>{_dbg.iniciarCombate({tipo:"mon",esp:"lobo",id:"x",x:0,y:0,n:3})});await p.waitForFunction(()=>_dbg.CB&&!_dbg.CB.ocupado,null,{timeout:15000});await p.waitForTimeout(500);
console.log(`Combate: ${await marcha()}. Memoria: ${memoria(pid)}`);if(errs.size)console.log('ERRORES',[...errs].slice(0,5));
await b.close();await sv.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
