const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),cp=require('child_process');const raiz=process.argv[2];
const T={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,async()=>{const b=await chromium.launch({args:['--js-flags=--expose-gc','--user-agent=M'+process.pid]});const p=await b.newPage();
const c=await p.context().newCDPSession(p);
const pid=()=>+cp.execSync("ps -eo pid,ppid,rss,args --sort=-rss | grep type=renderer | grep -v grep | head -1 || true").toString().trim().split(/\s+/)[2]/1024|0;
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg);await p.evaluate(()=>Promise.all([ARTE_PRONTO,ARTE_TARDE]));
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"P",raza:"humano",clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}))});
const out=[pid()];const ms=await p.evaluate(()=>Object.keys(MAPAS).filter(m=>/^(bosque|faldas|ribera|llanos|pueblo|mina)/.test(m)));
for(let v=0;v<4;v++){for(const m of ms){await p.evaluate(m=>{const M=MAPAS[m],s=Object.values(MAPAS).flatMap(q=>q.salidas||[]).find(q=>q.destino===m&&q.llegada);_dbg.entrarMapa(m,...(M.inicio||s&&s.llegada||[5,5]))},m).catch(()=>0);await p.waitForTimeout(90)}out.push(pid());}
await p.evaluate(()=>gc());await p.waitForTimeout(1000);out.push('gc',pid());console.log(raiz,ms.length,out.join(' '));await b.close();srv.close()});
