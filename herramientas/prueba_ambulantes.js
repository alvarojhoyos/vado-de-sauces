// Prueba de los comerciantes ambulantes (ambulantes.js). Uso, desde la raíz del repo: node herramientas/prueba_ambulantes.js [captura.png]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),errs=[],url=`http://localhost:${srv.address().port}/index.html`;
const probar=async(nombre,nube)=>{const x=await b.newContext({viewport:{width:1280,height:900}});if(nube)await x.addInitScript(nube);const p=await x.newPage();p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(url);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:60000});
 await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
 for(let i=0;i<20&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
 await p.waitForTimeout(800);await p.evaluate(()=>{for(let v;v=document.getElementById('vamos');)v.click()});
 // 1) en cada zona de cada ruta hay sitio: el comerciante aparece, se llega andando a su lado y no corta el paso entre salidas
 let r=await p.evaluate(()=>{const D=_dbg,mal=[],D1=[[1,0],[-1,0],[0,1],[0,-1]];for(const[id,a]of Object.entries(AMBULANTES))for(const z of new Set(a.ruta)){let dia=0;while(zonaAmbulante(id,dia)!==z)dia++;
  D.E.min=dia*1440+600;while(fecha(D.E.min).diaAbs<dia||zonaAmbulante(id,fecha(D.E.min).diaAbs)!==z)D.E.min+=1440;
  D.entrarMapa(z,...MAPAS[z].inicio);const e=D.ents.find(e=>e.id===id),m=D.mapa;if(!e){mal.push(id+" no aparece en "+z);continue}
  const de=MAPAS[z].inicio,vis=new Set([de.join()]),q=[de];while(q.length){const[x,y]=q.shift();for(const[i,j]of D1){const X=x+i,Y=y+j,k=X+","+Y;if(X<0||Y<0||X>=m.w||Y>=m.h||vis.has(k)||m.solido[Y][X]||X===e.x&&Y===e.y)continue;vis.add(k);q.push([X,Y])}}
  if(!D1.some(([i,j])=>vis.has((e.x+i)+","+(e.y+j))))mal.push(id+" inalcanzable en "+z);
  for(const s of m.salidas)if(!vis.has(s.x+","+s.y))mal.push(`${z}: salida ${s.x},${s.y} cortada`)}return mal});
 ok(!r.length,nombre+": sitio en todas las paradas "+r.join("; "));
 return{x,p}};
const{p}=await probar("mapas del repositorio");const nube=fs.readFileSync(path.join(raiz,'mapas/nube.js'),'utf8');await probar("mapas del editor",nube).then(o=>o.x.close());
// 2) charla, compra con recargo, venta, caja, noche y día siguiente
let r=await p.evaluate(()=>{const D=_dbg,E=D.E,o={};let d=fecha(E.min).diaAbs;E.min+=1440;d=fecha(E.min).diaAbs;const z=zonaAmbulante("baldomero",d);E.min+=(10-fecha(E.min).h)*60;while(zonaAmbulante("baldomero",fecha(E.min).diaAbs)!==z)E.min+=1440;
 D.entrarMapa(z,...MAPAS[z].inicio);const e=D.ents.find(e=>e.id==="baldomero");D.ents.splice(0,D.ents.length,...D.ents.filter(q=>q.tipo!=="monstruo"));
 const abre=()=>{D.cerrarModal();D.jugador.x=e.x;D.jugador.y=e.y+1;D.jugador.dir="arriba";document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyE",key:"e",bubbles:true}));document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"KeyE",key:"e",bubbles:true}))};
 abre();o.saludo=document.getElementById("hist").textContent;o.botones=[...document.querySelectorAll("#serv button,#opc button")].map(b=>b.textContent);
 [...document.querySelectorAll("#opc button")].find(b=>/mañana/.test(b.textContent)).click();o.manana=document.getElementById("hist").textContent;
 E.pj.cobre=10000;[...document.querySelectorAll("#serv button")].find(b=>b.textContent==="Comerciar").click();
 const antes=E.pj.cobre,caja0=E.cajas.baldomero.c;(()=>{const _ver=(col,sel)=>{if(document.querySelector(sel))return document.querySelector(sel);for(const c of [...document.querySelectorAll(`[data-cat^="${col}|"]`)].map(b=>b.dataset.cat)){document.querySelector(`[data-cat="${c}"]`).click();if(document.querySelector(sel))break}return document.querySelector(sel)};return _ver("comprar",'[data-c="0"]')})().click();o.precio=antes-E.pj.cobre;o.caja=E.cajas.baldomero.c-caja0;
 o.esperado=Math.round(precioCompra(E.pj,consumible("pocion_menor"))*factorEconomia(E.mapa)*1.2);
 abre();o.segundo=document.getElementById("hist").textContent;document.getElementById("cerrar").click();return o});
ok(r.botones.includes("Comerciar")&&!r.botones.some(t=>/acompañ/.test(t)),"charla: "+r.botones.join(" | "));
ok(r.saludo!==r.segundo&&r.saludo&&r.segundo,"saludo de desconocido y después otro");ok(/en .+/.test(r.manana),"dice dónde estará: "+r.manana);
ok(r.precio===r.esperado&&r.caja===r.precio,`compra ${r.precio} c (esperado ${r.esperado}), entra en caja ${r.caja}`);
if(process.argv[2]){await p.evaluate(()=>{const D=_dbg,e=D.ents.find(e=>e.id==="baldomero");D.jugador.x=e.x-1;D.jugador.y=e.y+1;D.jugador.px=D.jugador.x*32;D.jugador.py=D.jugador.y*32});await p.waitForTimeout(600);await p.screenshot({path:process.argv[2]})}
r=await p.evaluate(async()=>{const D=_dbg,E=D.E,esp=async()=>{for(let i=0;i<16;i++){document.getElementById("aviso").hidden=true;await new Promise(k=>setTimeout(k,120))}},hay=()=>D.ents.some(e=>e.id==="baldomero");const o={dia:hay()};E.min+=(23-fecha(E.min).h)*60;await esp();o.noche=hay();E.min+=11*60;await esp();o.otroDia=hay();return o});
ok(r.dia&&!r.noche&&!r.otroDia,"de noche se va y al día siguiente está en otra zona "+JSON.stringify(r));
ok(!errs.length,"sin errores "+errs.join("\n"));console.log(A.join("\n"));await b.close();srv.close();process.exit(A.some(l=>l.startsWith("FALLA"))?1:0)})();
