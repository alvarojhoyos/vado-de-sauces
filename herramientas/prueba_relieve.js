// Prueba de los desniveles (relieve.js). Uso, desde la raíz del repo: node herramientas/prueba_relieve.js [captura.png]
// En cada mapa con desniveles todo sigue siendo alcanzable sin saltar; con el teclado, el cortado no se pasa, la cuesta se sube más despacio y el escalón solo se salta hacia abajo; el editor los conoce.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),errs=[],url=`http://localhost:${srv.address().port}/`,x=await b.newContext({viewport:{width:1280,height:900}});
const abrir=async()=>{const p=await x.newPage();p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(url+'index.html');await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:60000});return p};
const p=await abrir();
await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
for(let i=0;i<20&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.waitForTimeout(800);await p.evaluate(()=>{for(let v;v=document.getElementById('vamos');)v.click()});
// 1) en cada mapa con desniveles: desde el inicio, sin saltar, se llega a todo el suelo libre, a las salidas, a las puertas y a los objetos que se usan o se leen
const mapas=await p.evaluate(()=>Object.keys(MAPAS).filter(id=>MAPAS[id].suelo.some(f=>f.some(k=>RELIEVE.has(k)))));ok(mapas.length>0,"mapas con desniveles: "+mapas);
let r=await p.evaluate(mapas=>{const mal=[],V=[[1,0],[-1,0],[0,1],[0,-1]];for(const id of mapas){_dbg.entrarMapa(id,...MAPAS[id].inicio);const m=_dbg.mapa,q=[m.inicio],vis=new Set([m.inicio.join()]),llega=(x,y)=>V.some(([a,c])=>vis.has((x+a)+","+(y+c)));
 while(q.length){const[x,y]=q.shift();for(const[a,c]of V){const X=x+a,Y=y+c,k=X+","+Y;if(X<0||Y<0||X>=m.w||Y>=m.h||vis.has(k)||m.solido[Y][X])continue;vis.add(k);q.push([X,Y])}}
 for(let y=0;y<m.h;y++)for(let i=0;i<m.w;i++)if(!m.solido[y][i]&&!vis.has(i+","+y))mal.push(`${id} suelo ${i},${y}`);
 for(const s of m.salidas)if(!vis.has(s.x+","+s.y))mal.push(`${id} salida ${s.x},${s.y}`);for(const d of m.puertas)if(!llega(d.x,d.y))mal.push(`${id} puerta ${d.x},${d.y}`);
 for(const o of m.objs)if((o.usar||o.texto)&&!vis.has(o.x+","+o.y)&&!llega(o.x,o.y))mal.push(`${id} ${o.tipo} ${o.x},${o.y}`);
 for(const o of m.objs)if(o.x>0&&o.y>0&&o.x<m.w-1&&o.y<m.h-1&&RELIEVE.has(m.suelo[o.y][o.x])&&!/^(antorcha|entrada_)/.test(o.tipo))mal.push(`${id} ${o.tipo} sobre un desnivel ${o.x},${o.y}`);
 for(const h of [...HALLAZGOS,...SUCESOS])if(h.mapa===id&&h.pone&&(RELIEVE.has(m.suelo[h.y][h.x])||!vis.has(h.x+","+h.y)&&!llega(h.x,h.y)))mal.push(`${id} ${h.id} ${h.x},${h.y}`); // los que aparecen más tarde
 for(const n of m.npcs)if(!llega(n.x,n.y))mal.push(`${id} vecino ${n.id}`);
 for(const s of m.spawns){let n=0;const[a,c,d,e]=s.area;for(let y=c;y<=e;y++)for(let i=a;i<=d;i++)n+=vis.has(i+","+y);if(n<Math.min(s.n*6,s.jefe?1:99))mal.push(`${id} ${s.especie} sin sitio`)}
 // cada escalera une dos sitios a los que se llega
 for(const e of(m.formas||{}).escaleras||[]){const lado=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(vis.has((x+i)+","+(y+j)))return 1};if(e.dir[0]==="n"&&e.dir!=="n"?!lado(e.dir==="ne"?e.x+e.w-1:e.x,e.y-1,1,1)||!(lado(e.dir==="ne"?e.x:e.x+e.w-1,e.y+e.h,1,1)||lado(e.dir==="ne"?e.x-1:e.x+e.w,e.y+e.h-1,1,1)):e.dir==="n"?!lado(e.x,e.y-1,e.w,1)||!lado(e.x,e.y+e.h,e.w,1):!lado(e.x-1,e.y,1,e.h)||!lado(e.x+e.w,e.y,1,e.h))mal.push(`${id} escalera sin salida ${e.x},${e.y}`)}
 // las llegadas desde otros mapas caen en suelo libre
 for(const o of Object.values(MAPAS))for(const s of o.salidas)if(s.destino===id&&!vis.has(s.llegada.join()))mal.push(`${id} llegada ${s.llegada}`)}return mal},mapas);ok(!r.length,"nada queda inalcanzable "+r.join("; "));
r=await p.evaluate(mapas=>[...HALLAZGOS,...SUCESOS].filter(h=>mapas.includes(h.mapa)&&!MAPAS[h.mapa].objs.some(o=>o.x===h.x&&o.y===h.y||o.usar==="suc_"+h.id||o.usar==="hallo_"+h.id)&&!h.pone).map(h=>h.id),mapas);ok(!r.length,"los hallazgos siguen en su sitio "+r);
// 2) con el teclado, sin nadie alrededor
const anda=async(x0,y0,t,ms)=>{await p.evaluate(([a,c])=>{_dbg.entrarMapa("faldas_1",a,c);_dbg.mapa.spawns.length=0;_dbg.ents.length=0},[x0,y0]);await p.waitForTimeout(80);await p.keyboard.down(t);await p.waitForTimeout(ms);await p.keyboard.up(t);await p.waitForTimeout(500);return p.evaluate(()=>[_dbg.jugador.x,_dbg.jugador.y])};
r=await anda(14,6,'s',700);ok(r.join()==="14,6","un cortado no se baja "+r);r=await anda(20,21,'w',700);ok(r.join()==="20,21","ni se sube "+r);
r=await anda(34,18,'s',150);ok(r.join()==="34,20","el escalón se salta hacia abajo "+r);r=await anda(34,20,'w',700);ok(r.join()==="34,20","y no se sube "+r);
r=await anda(15,8,'d',700);ok(r.join()==="15,8","el borde este no se pasa "+r);r=await anda(27,24,'d',700);ok(r.join()==="27,24","ni el oeste de la meseta "+r);r=await anda(32,20,'s',700);ok(r.join()==="32,20","ni el norte "+r);
// 2b) por el arco de la mina y de la cripta se entra andando, y al volver se sale delante
for(const[de,a,vuelve]of[["faldas_2","mina_1",20],["tumulos_2","catacumba_1",20]]){r=await p.evaluate(async([de,a,vx])=>{_dbg.entrarMapa(de,20,4);_dbg.mapa.spawns.length=0;_dbg.ents.length=0;const ev=n=>document.body.dispatchEvent(new KeyboardEvent(n,{code:"KeyW",key:"w",bubbles:true})),t=performance.now();ev("keydown");while(_dbg.E.mapa===de&&performance.now()-t<6000)await new Promise(requestAnimationFrame);ev("keyup");const s=MAPAS[a].salidas.find(q=>q.destino===de);return[_dbg.E.mapa===a,s.llegada[0]===vx&&!SUELO_SOLIDO.has(MAPAS[de].suelo[s.llegada[1]][vx])&&s.llegada[1]===3]},[de,a,vuelve]);ok(r[0]&&r[1],`se entra por el arco de ${de} y se sale delante `+r)}
// 3) subir una cuesta tarda más que bajarla y el reloj lo cuenta, en la primera zona que tenga una con suelo libre a los dos lados
const C=await p.evaluate(()=>{for(const id of Object.keys(MAPAS)){_dbg.entrarMapa(id,...MAPAS[id].inicio);const m=_dbg.mapa,S=m.suelo;for(let x=0;x<m.w;x++)for(let y=3;y<m.h-3;y++)if(S[y][x]==="cuesta"&&S[y+1][x]==="cuesta"&&[y-2,y-1,y+2,y+3].every(k=>S[k][x]!=="cuesta"&&!m.solido[k][x]))return{id,x,y}}
// si ningún mapa tiene ya cuestas (todos van con escaleras), se pinta una en un claro para probar la regla
for(const id of Object.keys(MAPAS)){_dbg.entrarMapa(id,...MAPAS[id].inicio);const m=_dbg.mapa;for(let x=2;x<m.w-2;x++)for(let y=4;y<m.h-4;y++)if([-3,-2,-1,0,1,2,3].every(j=>!m.solido[y+j][x]&&!RELIEVE.has(m.suelo[y+j][x]))){MAPAS[id].suelo[y][x]=MAPAS[id].suelo[y+1][x]="cuesta";return{id,x,y}}}});

const cuesta=(y0,t)=>p.evaluate(async([C,y0,t])=>{_dbg.entrarMapa(C.id,C.x,y0);_dbg.ents.length=0;const m0=_dbg.E.min,ev=n=>document.body.dispatchEvent(new KeyboardEvent(n,{code:t,key:"x",bubbles:true})),fin=y0>C.y?C.y-1:C.y+2,a=performance.now();ev("keydown");while(_dbg.jugador.y!==fin&&performance.now()-a<8000)await new Promise(requestAnimationFrame);const d=performance.now()-a;ev("keyup");return[d,_dbg.E.min-m0]},[C,y0,t]);
const sube=await cuesta(C.y+2,"KeyW");await p.waitForTimeout(700);const baja=await cuesta(C.y-1,"KeyS");await p.waitForTimeout(600);ok(sube[0]>baja[0]*1.2&&sube[1]>baja[1]*1.2,`subir ${sube.map(v=>v.toFixed(1))} · bajar ${baja.map(v=>v.toFixed(1))} (ms, min de juego)`);
// 4) camino con el ratón: usa el salto al bajar y la cuesta al subir
r=await p.evaluate(()=>{_dbg.entrarMapa("faldas_1",34,18);_dbg.ents.length=0;const a=_dbg.bfs(34,22).length;_dbg.entrarMapa("faldas_1",34,22);_dbg.ents.length=0;const c=_dbg.bfs(34,18).length;return[a,c]});ok(r[0]===3&&r[1]>20,"camino con el ratón, bajar y subir "+r);
// 5) una criatura pegada al otro lado del cortado no cruza
r=await p.evaluate(async()=>{_dbg.entrarMapa("faldas_1",14,6);_dbg.ents.length=0;const s={especie:"lobo",area:[2,2,37,27],n:1};_dbg.ents.push({tipo:"monstruo",esp:"lobo",spawn:s,si:0,x:14,y:9,cx:14,cy:9,px:0,py:0,izq:0,f:0,t:0,calma:0,uid:"z"});for(let i=0;i<30;i++){await new Promise(k=>setTimeout(k,100));const e=_dbg.ents[0];if(!e||e.y<8||_dbg.CB)return"cruza"}return"no"});ok(r==="no","las criaturas no cruzan el cortado");
// 5b) en red, el salto y la cuesta de un compañero se ven andados, no a golpes
r=await p.evaluate(C=>{const f=(x0,y0,x,y,dir)=>{const m=_dbg.mapa,e={tipo:"jugador",x:x0,y:y0,cam:[]};_dbg.mjPaso(e,x,y,dir,0);let n=0,alto=0;while((e.cam.length||e.mov)&&n<500){_dbg.mjAndar(e,.01);alto=Math.max(alto,alturaSalto(m,e));n++}return[e.x,e.y,n,alto]};const a=f(34,18,34,20,"abajo");_dbg.entrarMapa(C.id,C.x,C.y+2);return[a,f(C.x,C.y+2,C.x,C.y+1,"arriba"),f(C.x,C.y-1,C.x,C.y,"abajo")]},C);
ok(r[0][1]===20&&r[0][3]>8&&r[1][3]===0&&r[1][2]>r[2][2]*1.5,"compañeros en red: salto, subida y bajada "+JSON.stringify(r));
if(process.argv[2]){await p.evaluate(()=>{_dbg.entrarMapa("faldas_1",27,12);_dbg.ents.length=0});await p.waitForTimeout(900);await p.screenshot({path:process.argv[2]})}
// 6) partida guardada donde ahora hay un cortado
await p.evaluate(()=>{_dbg.entrarMapa("faldas_1",20,19)});await p.close();const p2=await abrir();await p2.waitForTimeout(500);r=await p2.evaluate(()=>[_dbg.E.mapa,_dbg.E.x,_dbg.E.y].join());ok(r==="faldas_1,23,28","una partida guardada sobre el cortado abre en el inicio de la zona "+r);await p2.close();
// 7) editor de mapas
const e=await x.newPage();e.on('pageerror',q=>errs.push("editor: "+q.stack.slice(0,300)));await e.goto(url+'editor-mapas.html');r=await e.waitForFunction(()=>document.querySelectorAll('#pSuelo .ficha').length&&["risco","risco_n","risco_o","risco_e","cuesta","escalon"].every(k=>document.querySelector(`#pSuelo [data-k="${k}"] canvas`)),null,{timeout:60000}).then(()=>1,()=>0);ok(r,"el editor ofrece los seis suelos de desnivel");
ok(!errs.length,"sin errores "+errs.join("\n"));console.log(A.join("\n"));await b.close();srv.close();process.exit(A.some(l=>l.startsWith("FALLA"))?1:0)})();
