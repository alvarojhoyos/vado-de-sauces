// Prueba de formas.js y miradores.js en la corona del volcán (laderas_3). Uso, desde la raíz del repo: node herramientas/prueba_formas.js [carpeta para vídeo y capturas]
// Se sube a pie desde La Boca Tapada hasta el cráter por las dos escaleras; la roca, el vacío y la lava no se pasan; el mirador se abre y se cierra; el editor abre el mapa. Que todo sea alcanzable lo mira prueba_relieve.js.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),sale=process.argv[2],A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const url=`http://localhost:${srv.address().port}/`,b=await chromium.launch(),errs=[],tam={width:1280,height:720},x=await b.newContext({viewport:tam,...(sale?{recordVideo:{dir:sale,size:tam}}:{})}),t0=Date.now();
const p=await x.newPage();p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(url+'index.html');await p.waitForFunction(()=>window._dbg&&typeof empezarPartida==="function");
await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
for(let i=0;i<20&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.waitForTimeout(800);await p.evaluate(()=>{for(let v;v=document.getElementById('vamos');)v.click();const h=fecha(_dbg.E.min);_dbg.E.min+=((11-h.h+24)%24)*60;for(const k of["laderas_2","laderas_3"])MAPAS[k].spawns.length=0});
const donde=()=>p.evaluate(()=>[_dbg.E.mapa,_dbg.E.x,_dbg.E.y].join());
// mantiene una tecla hasta estar en la casilla (o se rinde)
const hasta=async(tecla,f,max=9000)=>{await p.keyboard.down(tecla);const t=Date.now();while(Date.now()-t<max&&!await p.evaluate(f))await p.waitForTimeout(15);await p.keyboard.up(tecla);await p.waitForTimeout(260)};
await p.evaluate(()=>_dbg.entrarMapa("laderas_2",13,8));await p.waitForTimeout(400);const seg=(Date.now()-t0)/1000;
await hasta('w',()=>_dbg.E.mapa==="laderas_3");await p.waitForTimeout(700);let r=await donde();ok(r.startsWith("laderas_3,21,4"),"la escalera de La Boca Tapada lleva a la corona "+r);
await hasta('w',()=>_dbg.E.y<=32);await hasta('a',()=>_dbg.E.x<=15);await hasta('w',()=>_dbg.E.y<=26);r=await donde();ok(/,26$/.test(r),"primera escalera, hacia el norte "+r);
await hasta('d',()=>_dbg.E.x>=20);await hasta('w',()=>_dbg.E.y<=21);r=await donde();ok(r==="laderas_3,20,21","segunda escalera, hasta el cráter "+r);
await p.evaluate(()=>_dbg.entrarMapa("laderas_3",22,21,"arriba"));await p.waitForTimeout(500);const antes=await p.evaluate(()=>_dbg.E.min);
await p.keyboard.press('e');await p.waitForTimeout(sale?4500:1200);
ok(await p.evaluate(()=>!!document.querySelector('.mirador canvas')),"el banco abre el mirador");if(sale)await p.screenshot({path:path.join(sale,'mirador.png')});
await p.keyboard.press('e');await p.waitForTimeout(800);r=await p.evaluate(()=>[!document.querySelector('.mirador'),_dbg.E.min]);ok(r[0]&&r[1]>antes,"se cierra con una tecla y pasa un rato");
const antesD=await donde();await hasta('a',()=>_dbg.E.x<=20);ok(await donde()!==antesD,"y después se puede andar");const fin=(Date.now()-t0)/1000;
// lo que no se pasa, casilla a casilla: de una altura a otra solo por las escaleras; ni lava, ni vacío, ni roca
r=await p.evaluate(()=>{const m=_dbg.mapa,mal=[];let n={};m.suelo.forEach((f,y)=>f.forEach((k,x)=>{n[k]=(n[k]||0)+1;if(["risco_c","vacio","lava"].includes(k)&&!m.solido[y][x])mal.push(k+x+","+y)}));return[mal,n]});ok(!r[0].length&&r[1].lava>20&&r[1].vacio>200,"roca, vacío y lava cierran el paso "+JSON.stringify(r[1]));
r=await p.evaluate(()=>{const m=_dbg.mapa,F=m.formas.escaleras,sin=F.map(e=>{const v=new Set([m.inicio.join()]),q=[m.inicio];while(q.length){const[x,y]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,k=X+","+Y;if(X<0||Y<0||X>=m.w||Y>=m.h||v.has(k)||m.solido[Y][X]||X>=e.x&&X<e.x+e.w&&Y>=e.y&&Y<e.y+e.h)continue;v.add(k);q.push([X,Y])}}return v.has("22,21")});return sin});ok(r.every(v=>!v),"sin cualquiera de las dos escaleras no se llega arriba");
if(sale){await p.close();fs.renameSync(await p.video().path(),path.join(sale,'subida.webm'));console.log(`vídeo útil: de ${seg.toFixed(1)} a ${fin.toFixed(1)} s`)}
const e=await b.newPage();e.on('pageerror',q=>errs.push("editor: "+q.stack.slice(0,300)));await e.goto(url+'editor-mapas.html');await e.waitForFunction(()=>document.querySelectorAll('#pSuelo .ficha').length>5,null,{timeout:20000}).catch(()=>errs.push("el editor no arranca"));
await e.selectOption("#mapa","laderas_3");await e.waitForTimeout(500);r=await e.evaluate(()=>document.getElementById("lienzo").width/document.getElementById("lienzo").height);if(sale)await e.screenshot({path:path.join(sale,"editor.png")});ok(r===1&&!errs.length,"el editor abre la corona");
ok(!errs.length,"sin errores "+errs.join("\n"));console.log(A.join("\n"));await b.close();srv.close();process.exit(A.some(l=>l.startsWith("FALLA"))?1:0)})();
