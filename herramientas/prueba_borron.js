// La 0.7.1 descargable borra una vez las partidas de versiones anteriores; las nuevas se quedan. Uso: node herramientas/prueba_borron.js
const path=require('path'),http=require('http'),fs=require('fs'),raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const{chromium}=require('playwright');
(async()=>{await new Promise(k=>srv.listen(0,k));const url=`http://localhost:${srv.address().port}/index.html`,b=await chromium.launch(),errs=[];let mal=0;const ok=(c,t)=>{if(!c){mal++;console.log('FALLA:',t)}};
 // Partidas de una versión anterior, sembradas una sola vez antes de que corra el juego.
 const abrir=async escritorio=>{const x=await b.newContext();if(escritorio)await x.addInitScript(()=>{window.__TAURI__={core:{invoke:async()=>({actual:'0.7.1'})}}});
  await x.addInitScript(conPartida=>{if(localStorage.sembrado)return;localStorage.sembrado=1;const g=JSON.stringify({id:'vieja',pj:{nombre:'Vieja',clase:'mago',nivel:3,inventario:[],equipo:{}},mapa:'pueblo',x:15,y:24,multi:{anfitrion:true}});
   if(conPartida)localStorage.setItem('vado_partida_v1',g);localStorage.setItem('vado_p_otra',g);localStorage.setItem('vado_lista','[{"id":"otra","nombre":"Vieja","nivel":3}]');localStorage.setItem('vado_opciones','{"mando":"tap"}');localStorage.setItem('vado_anfitrion','10.0.0.2')},escritorio);
  const p=await x.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.waitForSelector('#ttNueva',{timeout:30000});return p};
 const claves=p=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('vado_p')||k==='vado_lista').sort().join());
 let p=await abrir(true);
 ok(await claves(p)==='','escritorio: las partidas viejas se borran ('+await claves(p)+')');
 ok(await p.evaluate(()=>localStorage.vado_opciones.includes('tap')&&localStorage.vado_anfitrion==='10.0.0.2'),'escritorio: los ajustes se quedan');
 await p.click('#ttNueva');await p.waitForSelector('#rito',{state:'visible'});await p.click('[data-t=quien]');await p.fill('#nombre','Nora');await p.click('#rito');
 await p.waitForFunction(()=>_dbg.E?.pj?.nombre,null,{timeout:60000});
 await p.evaluate(()=>localStorage.setItem('vado_p_grupo',JSON.stringify({..._dbg.E,id:'grupo'})));
 for(let i=0;i<2;i++){await p.reload();await p.waitForSelector('#ttCont',{timeout:60000});
  ok(await p.evaluate(()=>_dbg.E?.pj?.nombre==='Nora'&&!!localStorage.vado_p_grupo),'escritorio: las partidas nuevas siguen al volver a abrir')}
 p=await abrir(false);
 ok(await claves(p)==='vado_lista,vado_p_otra','web: no se borra nada (las demás pruebas de la web cargan la partida activa)');
 ok(!errs.length,'errores de página: '+errs.join(' | '));
 console.log(mal?mal+' fallos':'Borrado de partidas: todo bien');await b.close();srv.close();process.exit(mal?1:0)})();
