// Prueba de los jefes de zona (jefes.js): aparecen en su mapa, se llega andando, no reaparecen al caer y siguen ahí si el mapa viene del editor. Uso, desde la raíz: node herramientas/prueba_jefes.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..');
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage(),fallos=[];p.on('pageerror',e=>fallos.push('error de página: '+e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:60000});
const R=await p.evaluate(()=>{const mal=[],D=_dbg;empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));
 for(const[e,[id,x,y]]of Object.entries(SITIOS_JEFE)){const M=MAPAS[id];D.E.vencidos=[];D.entrarMapa(id,...M.inicio,"abajo");const m=D.mapa,vis=new Set([M.inicio.join()]),q=[M.inicio];
  while(q.length){const[a,c]=q.shift();for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=a+i,Y=c+j,k=X+","+Y;if(X<0||Y<0||X>=m.w||Y>=m.h||vis.has(k)||m.solido[Y][X])continue;vis.add(k);q.push([X,Y])}}
  if(!vis.has(x+","+y))mal.push(e+": no se llega a su sitio");
  if(M.spawns.filter(s=>s.especie===e).length!==1)mal.push(e+": no está una sola vez en "+id);
  for(const f of["altos","mat","habs"])if(!FICHA[e][f])mal.push(e+": sin "+f);
  const mats=FICHA[e].mat.map(q=>q[0]);for(const o in FICHA)if(o!==e&&(FICHA[o].mat||[]).some(q=>q&&mats.includes(q[0])))mal.push(e+": material repetido con "+o);
  const c=crearMonstruoNivel(e,0,ESPECIES[e].nivel),bt=botin(c);if(bt.items.length<3)mal.push(e+": botín corto");
  if(!sprMon(e,0,0))mal.push(e+": sin dibujo");
  // un mapa del editor reemplaza la zona entera: el jefe vuelve a ponerse
  const antes=M.spawns;M.spawns=antes.filter(s=>s.especie!==e);decorarMapas();if(!M.spawns.some(s=>s.especie===e))mal.push(e+": se pierde con un mapa del editor");decorarMapas();if(M.spawns.filter(s=>s.especie===e).length!==1)mal.push(e+": repetido al decorar dos veces")}
 return{n:Object.keys(SITIOS_JEFE).length,mal}});
fallos.push(...R.mal);
// que aparezca en el mapa y deje de aparecer cuando ya cayó
for(const vencido of[false,true]){const r=await p.evaluate(v=>{const D=_dbg,n=[];for(const[e,[id]]of Object.entries(SITIOS_JEFE)){D.E.vencidos=v?[e]:[];D.entrarMapa(id,...MAPAS[id].inicio,"abajo");const hay=D.ents.filter(x=>x.tipo==="monstruo"&&x.esp===e).length;if(hay!==(v?0:1))n.push(e+(v?": sigue tras caer":": no aparece")+" ("+hay+")")}return n},vencido);fallos.push(...r)}
console.log(fallos.length?fallos.join('\n'):`OK: ${R.n} jefes de zona`);process.exitCode=fallos.length?1:0;await b.close();srv.close()})();
