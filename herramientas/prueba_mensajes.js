// Prueba de los textos de objetos (esperan al botón) y de los mensajes flotantes de recompensas y encargos. Uso, desde la raíz del repo: node herramientas/prueba_mensajes.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..'),A=[],ok=(v,t)=>A.push((v?'OK    ':'FALLA ')+t);
const T={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>ok(false,'error de página: '+e.stack.slice(0,300)));
await p.addInitScript(()=>{sessionStorage.setItem('vado_sin_titulo','1');const g=window.PAD={index:0,id:'prueba',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>window.CON_PAD?[g]:[]});
await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida);
await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:"humano",clase:"guerrero",talento:"",aspecto:{},personalidad:"",rasgos:[]})));
for(let i=0;i<60&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(100);
await p.evaluate(()=>_dbg.cerrarModal());
const abierto=()=>p.isVisible('#capa'),texto=()=>p.textContent('#modal');
// objeto de zona: se queda hasta pulsar
const usa=()=>p.evaluate(()=>{_dbg.cerrarModal();_dbg.usarZona({x:3,y:3,usar:"setas",texto:"Setas junto al tronco."})});
await usa();await p.waitForTimeout(7000);ok(await abierto()&&/Recoges/.test(await texto()),'el texto sigue en pantalla a los 7 s');
await p.keyboard.press('Enter');ok(!await abierto(),'Enter continúa');
await usa();ok(/mañana habrá más/.test(await texto()),'el «ya no queda» también espera');await p.keyboard.press('e');ok(!await abierto(),'E continúa');
await usa();await p.keyboard.press('Escape');ok(!await abierto(),'Escape continúa');
await usa();await p.evaluate(()=>window.CON_PAD=1);await p.waitForTimeout(300);
await p.evaluate(()=>PAD.buttons[0]={pressed:true,value:1});await p.waitForTimeout(150);await p.evaluate(()=>PAD.buttons[0]={pressed:false,value:0});await p.waitForTimeout(150);ok(!await abierto(),'A del mando continúa');
await p.evaluate(()=>window.CON_PAD=0);
// en conversación: encargo generado y recompensa
const notas=()=>p.evaluate(()=>[...document.querySelectorAll('#premios p')].map(e=>e.textContent));
const npc=await p.evaluate(()=>{const{E,crearEncargo,notas,hablarCon}=_dbg;E.gremio=true;let id=(_dbg.ents.find(e=>e.tipo==='npc'&&e.id!==ALDEA.gremio.recepcion)||{}).id;if(!id){id=Object.keys(ALDEA.npcs).find(k=>k!==ALDEA.gremio.recepcion);_dbg.ents.push({tipo:'npc',id,x:0,y:0,dir:'abajo'})}hablarCon(id);const out={lineas:[]};crearEncargo({meta:"entregar",material:"moras",cantidad:1,titulo:"Moras de prueba"},id,out);notas(out);return id});
ok((await notas()).some(t=>/Nuevo encargo.*Moras de prueba/.test(t)),'aviso de encargo nuevo en la conversación');
ok(await p.isVisible('#chCv'),'la conversación está abierta');
const vis=await p.evaluate(()=>{const e=document.querySelector('#premios p'),r=e.getBoundingClientRect();return r.width>100&&r.height>15&&+getComputedStyle(document.querySelector('#premios')).zIndex>+getComputedStyle(document.querySelector('#capa')).zIndex});ok(vis,"el mensaje flota por encima de la conversación");
await p.evaluate(id=>{const{E,entregarEncargo,encargosVivos}=_dbg;document.querySelector('#premios').textContent="";E.pj.inventario.push(consumible("moras",1));entregarEncargo(encargosVivos().find(x=>x.titulo==="Moras de prueba"))},npc);
ok((await notas()).some(t=>/te paga.*XP/.test(t)),'mensaje de lo recibido al entregar');await p.waitForTimeout(600);await p.screenshot({path:'/tmp/premio.png'});
// fuera de conversación (escoltas, historias cumplidas lejos)
await p.evaluate(()=>{const{cerrarModal,notas}=_dbg;cerrarModal();document.querySelector('#premios').textContent="";notas({lineas:[["Lía te paga 5 cobres. +10 XP.","Pagado"]]})});
ok((await notas()).some(t=>/Pagado: /.test(t)),'mensaje fuera de conversación');
console.log(A.join('\n'));await b.close();srv.close();process.exit(A.some(x=>x.startsWith('FALLA'))?1:0)})();
