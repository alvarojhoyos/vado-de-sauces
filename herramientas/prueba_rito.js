// El final del rito nombra a quien lo oficia en cada aldea, y el arte propio de una aldea se usa solo en ella. Uso, desde la raíz: node herramientas/prueba_rito.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),errs=[];let mal=0;const ok=(c,t)=>{console.log((c?'OK  ':'FALLA ')+t);if(!c)mal++};
const abrir=async id=>{const p=await b.newPage();p.setDefaultTimeout(45000);p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));
 await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=${id}`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida);return p};
const p0=await abrir('vado_de_sauces');const ids=await p0.evaluate(()=>Object.keys(ALDEAS));await p0.close();
const una=async id=>{const p=await abrir(id);await p.click('[data-t=quien]');await p.fill('#nombre','Prueba');await p.evaluate(()=>document.querySelector('[data-r]').click());await p.click('#rito');await p.waitForSelector('.presenta');await p.click('.presenta .cine-saltar');await p.evaluate(()=>{const o=_dbg.E.antesDelRito&&_dbg.mapa.objs.find(o=>o.tipo==='sauce');if(o)_dbg.ruta=_dbg.bfs(o.x,o.y)});await p.waitForSelector('.cine');
 for(let i=0;i<30&&!await p.$('.cine-narr');i++){await p.evaluate(()=>{const c=document.querySelector('.cine-saltar');if(c)c.click()});await p.waitForTimeout(80)}
 const t=await p.evaluate(()=>(document.querySelector('.cine-narr')||{}).textContent||''),n=await p.evaluate(()=>NPCS[ALDEA.rito.oficia].nombre);
 ok(t.startsWith(n+' te mira')&&!t.includes('{'),`${id}: «${t.slice(0,60)}…»`);
 const a=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=64;ARTE['suelo_pasto_0_'+ALDEA.id]=c;const si=arteDe('suelo_pasto_0')===c,otro=Object.keys(ALDEAS).find(k=>k!==ALDEA.id),ant=ALDEA.id;usarAldea(otro);const no=arteDe('suelo_pasto_0')!==c;usarAldea(ant);return si&&no});
 ok(a,`${id}: su dibujo propio solo se usa en ella`);await p.close()};
// De tres en tres: con todas las aldeas a la vez, cargar la página tardaba más que la espera y la prueba fallaba sola.
for(let i=0;i<ids.length;i+=3)await Promise.all(ids.slice(i,i+3).map(una));
ok(!errs.length,'sin errores '+errs.slice(0,3));await b.close();srv.close();process.exit(mal?1:0)})()
