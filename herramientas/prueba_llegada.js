// La partida creada en el juego empieza frente a tu casa: se camina hasta el sauce y allí empieza el rito. En las siete aldeas.
// Uso, desde la raíz: node herramientas/prueba_llegada.js   (FOTOS=carpeta guarda capturas)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),errs=[];let mal=0;const alSauce=async p=>{for(let i=0;i<60&&!await p.$('.cine');i++){await p.evaluate(()=>{const o=_dbg.mapa.objs.find(o=>o.tipo==='sauce');_dbg.ruta=_dbg.bfs(o.x,o.y)});await p.waitForSelector('.cine',{timeout:1500}).catch(()=>{})}};const ok=(c,t)=>{if(!c){mal++;console.log('FALLA '+t)}};
const url=`http://localhost:${srv.address().port}/index.html`,fotos=process.env.FOTOS;
for(const id of['vado_de_sauces','prado_hondo','pena_del_sauce','oasis_salobre','mesa_quebrada','hornalba','albanieve']){
 const p=await b.newPage({viewport:{width:1280,height:800}});p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));const abrir=async()=>{await p.goto(url+'?aldea='+id);await p.waitForFunction(()=>window._dbg&&window.empezarPartida)};await abrir();
 await p.click('[data-t=quien]');await p.fill('#nombre','Prueba');await p.evaluate(()=>document.querySelector('[data-r]').click());await p.click('#rito');await p.waitForSelector('.presenta');
 await p.click('.presenta .cine-saltar');await p.waitForTimeout(400);
 const r=await p.evaluate(()=>{const{E,mapa,jugador}=_dbg,pu=mapa.puertas.find(q=>q.destino.startsWith(ALDEAS[E.aldea].centro+'_casa_1')),o=mapa.objs.find(o=>o.tipo==='sauce');return{cine:!!document.querySelector('.cine'),casa:!!pu&&jugador.x===pu.x&&jugador.y===pu.y+1,libre:!mapa.solido[jugador.y][jugador.x],camino:o?_dbg.bfs(o.x,o.y).length:0,flag:E.antesDelRito}});
 ok(!r.cine&&r.casa&&r.libre&&r.flag,`${id}: empiezas frente a tu casa ${JSON.stringify(r)}`);ok(r.camino>2,`${id}: hay camino hasta el sauce (${r.camino} pasos)`);
 if(fotos)await p.screenshot({path:`${fotos}/casa_${id}.png`});
 for(const k of['KeyC','KeyZ','KeyE','KeyI'])await p.keyboard.press(k);
 ok(await p.evaluate(()=>document.querySelector('#libro').hidden&&document.querySelector('#capa').hidden),`${id}: antes del rito no hay menús`);
 await abrir();await p.waitForFunction(()=>_dbg.E&&_dbg.mapa);
 ok(await p.evaluate(()=>!!_dbg.E.antesDelRito),`${id}: al recargar sigue el paseo`);
 ok(await p.evaluate(()=>_dbg.ents.some(e=>e.reunion&&e.recibe)&&_dbg.ents.some(e=>e.reunion&&e.id===ALDEA.rito.oficia)),`${id}: el pueblo espera junto al sauce`);
 await alSauce(p);ok(await p.$('.cine'),`${id}: al llegar al sauce empieza el rito`);
 for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(120);
 const f=await p.evaluate(()=>{const{E,mapa,jugador}=_dbg,n=_dbg.ents.find(e=>e.id===ALDEAS[E.aldea].bienvenida.npc);return{flag:!!E.antesDelRito,v:!!document.querySelector('#vamos'),n:!n||(!mapa.solido[n.y][n.x]&&(n.x!==jugador.x||n.y!==jugador.y))}});
 ok(!f.flag&&f.v&&f.n,`${id}: tras el rito llega el compañero ${JSON.stringify(f)}`);
 if(fotos)await p.screenshot({path:`${fotos}/sauce_${id}.png`});await p.close()}
// En red (dos pestañas): cada jugador sale de su propia casa y llega al sauce por su cuenta.
{const x=await b.newContext({viewport:{width:1280,height:800}}),abre=async()=>{const p=await x.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push(e.message));await p.goto(url+'?aldea=vado_de_sauces');await p.waitForFunction(()=>window._dbg&&window.empezarPartida);return p};
 const titulo=async p=>{await p.click('#ttMulti')};
 const A=await abre(),B=await abre();await titulo(A);await A.click('#mjCrear');const cod=(await A.textContent('#modal')).match(/\b[A-Z0-9]{4,6}\b/);
 await A.evaluate(()=>{const n=document.querySelector('#mjN');if(n)n.value='2'});
 const crea=async(p,nombre)=>{await p.waitForSelector('#crear:not([hidden])');await p.click('[data-t=quien]');await p.fill('#nombre',nombre);await p.evaluate(()=>document.querySelector('[data-r]').click());await p.click('#rito')};
 await crea(A,'Ana');const codigo=(await A.textContent('#modal h2')).replace('Sala','').trim();
 await titulo(B);await B.fill('#mjCod',codigo);await B.click('#mjUnir');await crea(B,'Beto');
 await A.click('#lobbyIni:not([disabled])');const pos=[];
 for(const p of[A,B]){await p.bringToFront();await p.click('.presenta .cine-saltar');pos.push(await p.evaluate(()=>{const{mapa,jugador}=_dbg,pu=mapa.puertas.find(q=>q.x===jugador.x&&q.y===jugador.y-1);return{casa:pu&&pu.destino,flag:_dbg.E.antesDelRito}}))}
 ok(/_casa_1$/.test(pos[0].casa)&&/_casa_2$/.test(pos[1].casa)&&pos[0].flag&&pos[1].flag,'en red cada uno sale de su casa '+JSON.stringify(pos));
 for(const p of[A,B]){await p.bringToFront();await alSauce(p);ok(await p.$('.cine'),'en red llega al sauce y empieza su rito')}
 await x.close()}
ok(!errs.length,'sin errores de página '+errs.slice(0,3));console.log(mal?mal+' fallos':'Todo bien');await b.close();srv.close();process.exit(mal?1:0)})();
