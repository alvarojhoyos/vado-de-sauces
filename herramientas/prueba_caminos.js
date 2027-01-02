// Prueba de los caminos entre aldeas (continente.js). Uso, desde la raíz del repo: node herramientas/prueba_caminos.js [captura.png]
// Con los mapas del repositorio y con los guardados desde el editor: cada camino se recorre andando en los dos sentidos, el tablón es de cada aldea y la partida se guarda y se abre lejos de casa.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),errs=[],url=`http://localhost:${srv.address().port}/index.html`;
const abrir=async x=>{const p=await x.newPage();p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(url);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:60000});return p};
const probar=async(nombre,nube)=>{const x=await b.newContext({viewport:{width:1280,height:900}});if(nube)await x.addInitScript(nube);let p=await abrir(x);
 const hall=await p.evaluate(()=>HALLAZGOS.filter(h=>!h.pone&&!MAPAS[h.mapa].objs.some(o=>o.x===h.x&&o.y===h.y)).map(h=>h.id));
 await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
 for(let i=0;i<20&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
 await p.waitForTimeout(800);await p.evaluate(()=>{for(let v;v=document.getElementById('vamos');)v.click()});
 // 1) desde el inicio de cada mapa se llega andando a la boca, al cartel y a las demás salidas; quien llega aparece en suelo libre y no de vuelta en la boca
 let r=await p.evaluate(()=>{const mal=[],{RUTAS,borde,llegada}=RUTAS_CAMINO;for(const[a,c]of RUTAS)for(const[u,v]of[[a,c],[c,a]]){_dbg.entrarMapa(u.mapa,...MAPAS[u.mapa].inicio);const m=_dbg.mapa,s=borde(u),l=llegada(u),vis=new Set([l.join()]),q=[l];
  if(m.solido[l[1]][l[0]])mal.push(u.mapa+" llega a sólido");
  while(q.length){const[x,y]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,k=X+","+Y;if(X<0||Y<0||X>=m.w||Y>=m.h||vis.has(k)||m.solido[Y][X])continue;vis.add(k);q.push([X,Y])}}
  if(!vis.has(MAPAS[u.mapa].inicio.join()))mal.push(u.mapa+" no une con su inicio");for(const z of m.salidas)for(let i=0;i<(z.w||1);i++)for(let j=0;j<(z.h||1);j++)if(!vis.has((z.x+i)+","+(z.y+j)))mal.push(`${u.mapa} salida ${z.x+i},${z.y+j}`);
  const g=m.objs.filter(o=>o.tipo==="cartel"&&o.x===u.cartel[0]&&o.y===u.cartel[1]);if(g.length!==1||!g[0].texto.includes(ALDEAS[aldeaDeMapa(v.mapa)].nombre))mal.push(u.mapa+" cartel");if(![[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>vis.has((u.cartel[0]+i)+","+(u.cartel[1]+j))))mal.push(u.mapa+" cartel inalcanzable");
  if(m.salidas.filter(z=>z.ruta).some(z=>!MAPAS[z.destino]))mal.push(u.mapa+" destino")}return mal});
 ok(!r.length,nombre+": bocas, carteles y llegadas "+r.join("; "));ok(!hall.length,nombre+": los hallazgos siguen en su sitio "+hall);
 // 2) andando con el teclado por cada camino, ida y vuelta
 r=await p.evaluate(async()=>{const mal=[],{RUTAS,borde,llegada}=RUTAS_CAMINO,T={arriba:"KeyW",abajo:"KeyS",izq:"KeyA",der:"KeyD"},esp=ms=>new Promise(k=>setTimeout(k,ms));
  const cruza=async(u,v)=>{const t={code:T[u.lado],key:T[u.lado][3].toLowerCase(),bubbles:true};document.body.dispatchEvent(new KeyboardEvent("keydown",t));for(let i=0;i<60&&_dbg.E.mapa===u.mapa;i++)await esp(100);document.body.dispatchEvent(new KeyboardEvent("keyup",t));await esp(500);return _dbg.E.mapa===v.mapa&&ALDEA.id===aldeaDeMapa(v.mapa)};
  for(const[a,c]of RUTAS){_dbg.entrarMapa(a.mapa,...llegada(a));await esp(200);for(let i=0;i<80&&document.querySelector('.carga');i++)await esp(100);_dbg.ents.length=0;const min=_dbg.E.min;if(!await cruza(a,c))mal.push(a.mapa+"→"+c.mapa);_dbg.ents.length=0;if(!await cruza(c,a))mal.push(c.mapa+"→"+a.mapa);if(!(_dbg.E.min>min))mal.push("el reloj no corre")}return mal});
 ok(!r.length,nombre+": los caminos se andan en los dos sentidos "+r.join("; "));
 return{x,p}};
const nube=fs.readFileSync(path.join(raiz,'mapas/nube.js'),'utf8');
const[{x,p}]=await Promise.all([probar("mapas del repositorio"),probar("mapas del editor",nube).then(o=>o.x.close())]);
// coherencia: en exteriores se llega por el lado contrario al que se sale, y seguir siempre el mismo rumbo nunca devuelve a un mapa ya pisado
let c=await p.evaluate(()=>{const mal=[],lado=(m,x,y,q)=>y<q?"arriba":y>=m.h-q?"abajo":x<q?"izq":x>=m.w-q?"der":"",contra={arriba:"abajo",abajo:"arriba",izq:"der",der:"izq"},g={};
 for(const[id,m]of Object.entries(MAPAS)){if(m.interior)continue;for(const s of m.salidas){const d=MAPAS[s.destino],l=lado(m,s.x,s.y,1);if(!d||d.interior||!l)continue;const al=lado(d,...s.llegada,3);
   (g[l]=g[l]||{})[id]=[...(g[l][id]||[]),s.destino];if(al&&al!==contra[l]&&!/^(tv_|ol_|cripta)/.test(id+s.destino))mal.push(`${id} ${l} llega a ${s.destino} por ${al}`)}}
 for(const[l,G]of Object.entries(g)){const visto={};const ver=(n,camino)=>{if(camino.includes(n))return mal.push(`bucle ${l}: ${[...camino,n].join(">")}`);if(visto[n])return;(G[n]||[]).forEach(q=>ver(q,[...camino,n]));visto[n]=1};Object.keys(G).forEach(n=>ver(n,[]))}
 return mal});
ok(!c.length,"conexiones coherentes "+c.join("; "));
// pesca: todo punto está en el agua o en el hielo del lago, con orilla donde ponerse
c=await p.evaluate(()=>Object.entries(MAPAS).flatMap(([id,m])=>m.objs.filter(o=>(o.usar==="pescar"||o.usar==="perla")&&!(["agua","hielo"].includes(m.suelo[o.y][o.x])&&[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>!["agua"].includes(m.suelo[o.y+j][o.x+i])&&!SUELO_SOLIDO.has(m.suelo[o.y+j][o.x+i])))).map(o=>id+" "+o.x+","+o.y)));
ok(!c.length,"los puntos de pesca están en el agua "+c.join("; "));
// 3) las siete aldeas quedan unidas
let r=await p.evaluate(()=>{const v=new Set(["vado_de_sauces"]);for(let i=0;i<9;i++)RUTAS_CAMINO.VECINAS.forEach(([a,b])=>{if(v.has(a)||v.has(b)){v.add(a);v.add(b)}});return[v.size,Object.keys(ALDEAS).filter(a=>!v.has(a))]});ok(r[0]===9&&!r[1].length,"desde Vado se llega a todos los lugares "+r[1]);
// 4) tablón por aldea: el encargo aceptado viaja contigo y el de casa espera
r=await p.evaluate(()=>{const D=_dbg,E=D.E,ids=()=>E.misiones.tablon.map(t=>t.id),de=l=>[...new Set(l.map(id=>aldeaDeNpc(MISIONES.find(m=>m.id===id).pide)))];const ir=a=>{const c=ALDEAS[a].centro;D.entrarMapa(c,...MAPAS[c].inicio);D.pasar(1)};
 E.gremio=1;E.misiones={activas:{},hechas:[]};ir("vado_de_sauces");const v=ids(),mia=v[0];E.misiones.activas[mia]=0;E.misiones.plazo[mia]=99;ir("hornalba");const h=ids(),o={mia,v:de(v),h:de(h.filter(i=>i!==mia)),va:h.includes(mia)};
 delete E.misiones.activas[mia];delete E.misiones.plazo[mia];E.misiones.enfria[mia]=99;ir("vado_de_sauces");const w=ids();o.igual=v.slice(1).every(i=>w.includes(i));o.hecha=w.includes(mia);o.w=de(w);ir("hornalba");o.h2=de(ids());return o});
ok(r.v.join()==="vado_de_sauces"&&r.w.join()==="vado_de_sauces"&&r.h.join()==="hornalba"&&r.h2.join()==="hornalba"&&r.va&&r.igual&&!r.hecha,"cada aldea tiene su tablón y el encargo aceptado va contigo "+JSON.stringify(r));
// 5) mapa del continente: visitadas y anunciadas
r=await p.evaluate(()=>{const D=_dbg;D.E.zonas=["pueblo","ho_plaza"];D.abrirPanel("mapa");const g=s=>[...document.querySelectorAll('[data-aldea]'+s)].map(n=>n.dataset.aldea).sort().join();return[g('.aqui'),g(':not(.oidas)'),g('.oidas')]});
ok(r[0]==="hornalba"&&r[1]==="hornalba,vado_de_sauces"&&r[2]==="albanieve,mesa_quebrada,pena_del_sauce,prado_hondo,redeluna","mapa de Eredia "+JSON.stringify(r));if(process.argv[2]){await p.evaluate(()=>document.querySelector('.oidas').scrollIntoView({block:'center'}));await p.screenshot({path:process.argv[2]})};
// 6) guardar lejos de casa y volver a abrir
await p.evaluate(()=>{_dbg.cerrarModal();_dbg.E.gremio=1});const antes=await p.evaluate(()=>{const E=_dbg.E;_dbg.entrarMapa("caravanas_2",...RUTAS_CAMINO.llegada(RUTAS_CAMINO.RUTAS[2][1]));return[E.mapa,E.x,E.y,E.aldea].join()});await p.close();const p2=await abrir(x);await p2.waitForTimeout(500);r=await p2.evaluate(()=>_dbg.E&&[_dbg.E.mapa,_dbg.E.x,_dbg.E.y,_dbg.E.aldea,ALDEA.id].join());ok(r===antes+",mesa_quebrada","la partida se abre donde quedó y conserva la aldea natal "+r);
ok(!errs.length,"sin errores "+errs.join("\n"));console.log(A.join("\n"));await b.close();srv.close();process.exit(A.some(l=>l.startsWith("FALLA"))?1:0)})();
