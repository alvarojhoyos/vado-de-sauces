// Prueba de los botones para volver al menú: desde el creador (sin perder lo elegido), desde la partida (guardada e intacta) y desde una sala en red.
// Uso, desde la raíz del repo: node herramientas/prueba_menu.js   (FOTOS=carpeta guarda capturas)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),c=await b.newContext({viewport:{width:1280,height:720}}),p=await c.newPage(),errs=[],A=[],ok=(v,t)=>A.push((v?'OK    ':'FALLA ')+t);
const foto=async n=>{if(process.env.FOTOS)await p.screenshot({path:`${process.env.FOTOS}/${n}.png`})},titulo=()=>p.waitForSelector('#ttNueva',{timeout:30000}),ve=s=>p.isVisible(s);
p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,4).join(' ')));p.setDefaultTimeout(8000);
await p.goto(`http://localhost:${srv.address().port}/index.html`);await titulo();
// creador
await p.click('#ttNueva');await p.click('[data-t=quien]');await p.fill('#nombre','Lin');await foto('creador');
await p.click('#crMenu');ok(await ve('#titulo')&&await p.isDisabled('#ttCont'),"del creador al menú, sin partida que continuar");
await p.click('#ttNueva');ok(await p.inputValue('#nombre')==='Lin',"al volver al creador sigue lo elegido");
// partida
const empieza=()=>p.evaluate(()=>empezarPartida(migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase:"mago",talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["vit","vit","vit"]}))));
const jugar=async()=>{await p.waitForSelector('.presenta');await p.click('.presenta .cine-saltar');await p.evaluate(()=>{const o=_dbg.E.antesDelRito&&_dbg.mapa.objs.find(o=>o.tipo==='sauce');if(o)_dbg.ruta=_dbg.bfs(o.x,o.y)});await p.waitForSelector('.cine');for(let i=0;i<60&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!document.querySelector('.cine')});i++)await p.waitForTimeout(80);while(await p.$('#vamos'))await p.click('#vamos')};
await empieza();await jugar();await foto('partida');
await p.click('#dock [data-p=inventario]');await p.click('#libroX');
ok(await p.evaluate(()=>{const d=document.querySelector('#dock');return d.scrollHeight<=d.clientHeight&&document.querySelector('#dockMenu').getBoundingClientRect().bottom<=innerHeight}),"la barra con el botón Menú cabe en 720 px de alto");
await p.click('#dockMenu');ok(await ve('#opcMenu'),"el botón Menú de la barra abre el menú");await foto('menu');
await p.evaluate(()=>{_dbg.E.pj.cobre=777});await p.click('#opcMenu');await foto('titulo');
ok(await ve('#titulo')&&/Lin/.test(await p.textContent('#ttCont')),"de la partida al menú, con Continuar");ok(!await ve('#aviso'),"ningún aviso de la partida tapa el título");
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('vado_partida_v1')).pj.cobre)===777,"la partida queda guardada al salir");
const pos=()=>p.evaluate(()=>[_dbg.E.min,_dbg.jugador.x,_dbg.jugador.y].join());const antes=await pos();await p.keyboard.down('ArrowDown');await p.waitForTimeout(700);await p.keyboard.up('ArrowDown');await p.keyboard.press('Escape');ok(await pos()===antes&&!await ve('#capa'),"en el menú el juego está parado y las teclas no hacen nada");
await p.click('#ttCarga');await p.click('#pVolver');ok(await ve('#titulo')&&!await ve('#capa'),"Volver en partidas guardadas deja en el título");
await p.click('#ttCont');ok(!await ve('#titulo')&&await p.evaluate(()=>_dbg.E.pj.cobre)===777,"Continuar sigue la partida");
await p.keyboard.press('Escape');ok(await ve('#opcMenu'),"Esc sigue abriendo el menú");await p.click('#opcMenu');
await p.reload();await titulo();await p.click('#ttCont');ok(await p.evaluate(()=>_dbg.E.pj.cobre)===777,"y también tras cerrar y abrir el juego");
// nueva partida desde el menú: la anterior se conserva
await p.keyboard.press('Escape');await p.click('#opcMenu');await Promise.all([p.waitForNavigation({waitUntil:"commit"}),p.click('#ttNueva')]);await p.click('#crMenu');ok(/Lin/.test(await p.textContent('#ttCont')),"arrepentirse en el creador conserva la partida anterior");
// red: crear mundo y volver desde el creador
await p.click('#ttMulti');await p.click('#mjCrear');await p.waitForSelector('#bannerMulti');await Promise.all([p.waitForNavigation({waitUntil:"commit"}),p.click('#crMenu')]);await titulo();ok(/Lin/.test(await p.textContent('#ttCont')),"de una sala en red al menú");
// red con dos jugadores: uno sale, el otro espera, y al Continuar siguen
await p.click('#ttMulti');await p.click('#mjCrear');await p.waitForSelector('#bannerMulti');const cod=(await p.textContent('#bannerMulti')).match(/sala ([A-Z]{4})/)[1];
const q=await c.newPage();q.setDefaultTimeout(15000);q.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,4).join(' ')));await q.goto(p.url());await q.waitForSelector('#ttMulti');await q.click('#ttMulti');await q.fill('#mjCod',cod);await q.click('#mjUnir');await q.waitForSelector('#crear:not([hidden])');await q.waitForSelector('#bannerMulti');
const pj=(x,n,cl)=>x.evaluate(([n,cl])=>empezarPartida(migrarPJ(crearPersonaje({nombre:n,raza:"humano",clase:cl,talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["vit","vit","vit"]}))),[n,cl]);
await pj(p,'Ana','mago');await pj(q,'Beto','guerrero');await p.click('#lobbyIni:enabled');await p.waitForFunction(()=>_dbg.E&&_dbg.E.multi);await q.waitForFunction(()=>_dbg.E&&_dbg.E.multi);await p.waitForTimeout(500);await jugar();
await p.keyboard.press('Escape');ok(/en pausa/.test(await p.textContent('#modal')),"en grupo avisa de que los demás quedan en pausa");await foto('grupo');
// dos pestañas comparten el guardado del navegador: se deja el de Ana
await Promise.all([p.waitForNavigation({waitUntil:"commit"}),p.click('#opcMenu')]);await titulo();await q.waitForSelector('#pausaRed',{timeout:20000});ok(1,"el otro jugador ve la pausa");
ok(!await p.$('#pausaRed'),"quien sale ve el menú, no la pausa");
ok(!errs.length,"sin errores en la página "+errs.join(" | "));console.log(A.join("\n"));await b.close();srv.close();process.exit(A.some(x=>x.startsWith("FALLA"))?1:0)})().catch(e=>{console.error(e);process.exit(1)});
