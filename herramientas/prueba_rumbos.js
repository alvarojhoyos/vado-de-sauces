// Aviso de seguir camino (rumbos.js): se abre a su nivel en las siete aldeas, el correo llega y las criaturas nuevas salen. Uso: node herramientas/prueba_rumbos.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage(),errores=[];p.on('pageerror',e=>errores.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window.abrirCaminos);
const fallos=await p.evaluate(()=>{const f=[],S=n=>({nivel:n,grupo:n,gremio:true,dia:1,etapa:1,combates:0,noche:0,oro:0,hechas:[],flags:{},rel:()=>0,mat:()=>0,fue:()=>false,tiene:()=>0});
 for(const[id,p]of Object.entries({vado_de_sauces:"vv",prado_hondo:"ph",pena_del_sauce:"ps",oasis_salobre:"os",mesa_quebrada:"mq",hornalba:"ho",albanieve:"al"})){
  for(const[h,nv]of[["_marcha",16],["_torres",21]]){const b=HISTORIAS.find(x=>x.id===p+h);if(!b||aldeaDeNpc(b.npc)!==id)f.push(`${p+h}: falta o es de otra aldea`);else if(historiaLista(b,S(nv-1))||!historiaLista(b,S(nv)))f.push(`${p+h}: no se abre justo al nivel ${nv}`)}
  const e=EVENTOS.find(x=>x.id===p+"_e_correo");if(!e)f.push(p+": sin correo");else{const M=MAPAS[e.mapa];if(M.objs.some(o=>o.x===e.x&&o.y===e.y&&o.usar!=="suc_"+e.id))f.push(`${e.id}: casilla ocupada`)}}
 for(const[m,e]of[["gruta_1","cangrejo_losa"],["gruta_2","anguila_grieta"],["cisternas_2","centinela_sal"],["cisternas_1","sanguijuela_aljibe"],["tumbas_2","porteador_vendado"],["tumbas_1","chacal_tumba"],["galerias_2","golem_carambano"],["galerias_1","armino_hondo"]])if(MAPAS[m].spawns.filter(s=>s.especie===e).length!==1)f.push(`${e} no sale una vez en ${m}`);
 return f});
[...errores.filter(e=>!/tainted/.test(e)),...fallos].forEach(x=>{console.log('FALLA '+x);process.exitCode=1});if(!process.exitCode)console.log('OK  avisos, correo y criaturas nuevas en las siete aldeas');await b.close();srv.close()})();
