// Elegir la aldea de la partida nueva: desde el título (solo) y al crear el mundo (en grupo: la del anfitrión vale para todos).
// Uso, desde la raíz: node herramientas/prueba_elegir_aldea.js   (FOTOS=carpeta guarda capturas)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),errs=[];let mal=0;const ok=(c,t)=>{if(!c){mal++;console.log('FALLA',t)}};
const url=`http://localhost:${srv.address().port}/index.html`,fotos=process.env.FOTOS;
const pagina=async ctx=>{const p=await ctx.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.waitForSelector('#ttAldea');return p};
const crear=async(p,nombre)=>{await p.waitForSelector('#rito',{state:'visible'});await p.click('[data-t=quien]');await p.fill('#nombre',nombre);await p.evaluate(()=>document.querySelector('[data-r]').click());await p.click('#rito')};
const aldea=async p=>{await p.waitForFunction(()=>window._dbg&&_dbg.E&&_dbg.E.aldea);return p.evaluate(()=>_dbg.E.aldea)};
// a solas
let ctx=await b.newContext({viewport:{width:1280,height:800}}),p=await pagina(ctx);
ok(await p.inputValue('#ttAldea')==='','«Al azar» viene marcada');ok(await p.$$eval('#ttAldea option',o=>o.length)===8,'siete aldeas y «Al azar»');
await p.selectOption('#ttAldea','hornalba');if(fotos)await p.screenshot({path:`${fotos}/titulo.png`});
await p.click('#ttNueva');await crear(p,'Lin');ok(await aldea(p)==='hornalba','a solas empieza en la elegida');await ctx.close();
// en grupo: [lo que elige el anfitrión, lo que tiene marcado el invitado en su título]
for(const[elige,otro]of[['albanieve','hornalba'],['','mesa_quebrada']]){
 ctx=await b.newContext({viewport:{width:1280,height:800}});const A=await pagina(ctx),B=await pagina(ctx);
 await B.selectOption('#ttAldea',otro);
 await A.click('#ttMulti');ok(await A.inputValue('#mjAldea')==='','en grupo «Al azar» viene marcada');await A.selectOption('#mjAldea',elige);if(fotos&&elige)await A.screenshot({path:`${fotos}/multi.png`});await A.click('#mjCrear');
 await A.waitForSelector('#bannerMulti');const codigo=/sala ([A-Z]{4})/.exec(await A.textContent('#bannerMulti'))[1];
 await B.click('#ttMulti');await B.fill('#mjCod',codigo);await B.click('#mjUnir');
 await crear(B,'Beto');await crear(A,'Ana');await A.click('#lobbyIni:not([disabled])');
 const a=await aldea(A),c=await aldea(B);
 ok(a===c&&(!elige||a===elige),`en grupo: anfitrión ${a}, invitado ${c}, elegida «${elige||'al azar'}»`);await ctx.close()}
await b.close();srv.close();if(errs.length)console.log('ERRORES',errs.slice(0,5));console.log(mal||errs.length?`${mal} fallos`:'Todo bien');process.exit(mal||errs.length?1:0)})();
