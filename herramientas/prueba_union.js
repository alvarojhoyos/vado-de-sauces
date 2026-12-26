// Comprueba lo que solo se nota al juntar ramas: criaturas nuevas, regreso de jefes, botín por lugar y peces con clima. Uso: node herramientas/prueba_union.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..');
const T={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida);
const A=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t);
 const jefes=Object.keys(ESPECIES).filter(k=>ESPECIES[k].jefe);
 ok(jefes.every(k=>REGRESO[k]),`${jefes.length} jefes: todos tienen regreso `+jefes.filter(k=>!REGRESO[k]));
 // piezas de jefe: el material raro cae del jefe también cuando vuelve
 const raros=[...new Set(Object.values(RECETAS).filter(r=>r.da.unica).flatMap(r=>r.pide.map(q=>q[0])))],deJefe={};jefes.forEach(k=>{const m=FICHA[k]&&FICHA[k].mat&&FICHA[k].mat[2];if(m)deJefe[m[0]]=k});
 const usados=raros.filter(m=>deJefe[m]);const nocae=usados.filter(m=>{const k=deJefe[m];for(const n of[ESPECIES[k].nivel,ESPECIES[k].nivel+20]){let s=0;for(let i=0;i<300&&!s;i++)s=botin(crearMonstruoNivel(k,0,n)).items.some(it=>it.id===m);if(!s)return true}return false});
 ok(usados.length>20&&!nocae.length,`${usados.length} materiales de jefe usados en piezas caen a su nivel y al volver con más `+nocae);
 const nuevas=["cangrejo_losa","anguila_grieta","sanguijuela_aljibe","centinela_sal","chacal_tumba","porteador_vendado","armino_hondo","golem_carambano"];
 const mal=nuevas.filter(k=>{try{const m=crearMonstruo(k,0),h=botin(m);return!(m.vida>0)||!h||!Object.values(MAPAS).some(M=>(M.spawns||[]).some(s=>s.especie===k))||(FICHA[k].mat||[]).some(q=>q&&!q[0])}catch(e){return true}});
 ok(!mal.length,'las 8 criaturas nuevas se crean, sueltan botín y salen en algún mapa '+mal);
 const ids=new Set();Object.values(FICHA).forEach(F=>(F.mat||[]).forEach(q=>q&&ids.add(q[0])));
 // peces con clima: en alguna de sus aguas ese tiempo llega a darse
 const malos=[];for(const[id,z]of Object.entries(PECES)){if(!z.clima)continue;const donde=Object.entries(MAPAS).filter(([m,M])=>(M.objs||[]).some(o=>o.usar==="pescar")&&pescaAqui(z,m) /* zonas: dónde es más fácil, no el único sitio */);
  const posibles=new Set(donde.flatMap(([m])=>{const P=Clima.perfil(m,aldeaDeMapa(m));return P?Object.keys(Clima.PERFILES[P]):[]}));if(donde.length&&!z.clima.some(c=>posibles.has(c)))malos.push(`${id} (${z.clima}; allí: ${[...posibles]})`)}
 const conClima=Object.values(PECES).filter(z=>z.clima).length,sinAgua=Object.entries(PECES).filter(([,z])=>z.clima&&!Object.entries(MAPAS).some(([m,M])=>(M.objs||[]).some(o=>o.usar==="pescar")&&pescaAqui(z,m) /* zonas: dónde es más fácil, no el único sitio */)).map(x=>x[0]);ok(!sinAgua.length,"los peces con clima tienen dónde pescarse "+sinAgua);ok(conClima>0&&!malos.length,`${conClima} peces con condición de clima: todos pueden picar `+malos.join(', '));
 return A});
console.log(A.join('\n'));errs.forEach(e=>console.log('FALLA error de página: '+e));await b.close();srv.close();process.exit(A.some(x=>x.startsWith('FALLA'))||errs.length?1:0)})();
