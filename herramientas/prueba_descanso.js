// Prueba del descanso con comida. Uso, desde la raíz del repo: node herramientas/prueba_descanso.js   (FOTOS=carpeta guarda capturas)
// Qué comida se gasta, dónde se puede cada descanso, cuánto se recupera y el botón del mando.
// También el reloj: corre igual andando, quieto, en una charla y peleando; con el menú (Esc) se para.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>ok(false,'error de página: '+e.stack.slice(0,300)));
await p.addInitScript(()=>{sessionStorage.setItem('vado_sin_titulo','1');window.PAD={index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[PAD]});
await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida);
await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Lin",raza:"humano",clase:"guerrero",talento:"",aspecto:{},personalidad:"",rasgos:[]})));
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
const foto=n=>process.env.FOTOS?p.screenshot({path:`${process.env.FOTOS}/${n}.png`}):0;
// el reparto de la comida, contra todas las combinaciones posibles
const mal=await p.evaluate(()=>{const ids=Object.keys(OBJ).filter(id=>_dbg.horasComida({id})),mal=[];let s=7;const rnd=n=>(s=s*16807%2147483647)%n;
 for(let v=0;v<400;v++){const inv=Array.from({length:1+rnd(4)},()=>({id:ids[rnd(ids.length)],n:1+rnd(3)})),h=v%2?8:2;let mej=[-1,0];
  const prueba=(i,hs,c)=>{if(i===inv.length){const t=Math.min(h,hs);if(t>mej[0]||t===mej[0]&&c<mej[1])mej=[t,c];return}for(let n=0;n<=inv[i].n;n++)prueba(i+1,hs+n*_dbg.horasComida(inv[i]),c+n*OBJ[inv[i].id].precio)};prueba(0,0,0);
  const r=_dbg.planComida(inv,h),c=r.usa.reduce((a,[it,n])=>a+n*OBJ[it.id].precio,0);if(r.horas!==mej[0]||c!==mej[1]||r.usa.some(([it,n])=>n>it.n))mal.push([inv,h,r,mej])}return mal});
ok(!mal.length,'gasta la comida más barata que cubre las horas '+JSON.stringify(mal[0]||''));
const h=await p.evaluate(()=>[_dbg.horasComida({id:'racion'}),_dbg.horasComida({id:'empanada'}),_dbg.horasComida({id:'abuelo_rio'}),_dbg.horasComida({id:'pocion'}),_dbg.horasComida({id:'nada'})]);ok(h.join()==='2,3,8,0,0','horas por comida: '+h);
// pone al personaje en un sitio, sin monstruos cerca, con esa comida
const pon=(inv,donde='fogata',lobo)=>p.evaluate(([inv,donde,lobo])=>{const D=_dbg,E=D.E;D.cerrarModal();E.min=9*60+Math.ceil(E.min/1440)*1440;
 if(donde==='casa')D.entrarMapa(ALDEA.centro+'_casa_1',8,4,'arriba');else{D.entrarMapa(donde==='taberna'?'taberna':'faldas_1',6,6);const f=D.mapa.objs.find(o=>o.tipo===(donde==='taberna'?'chimenea':'fogata'));D.jugador.mov=null;D.jugador.x=f.x+(donde==='lejos'?4:1);D.jugador.y=f.y+1}
 D.ents.forEach(e=>{if(e.tipo==='monstruo')e.oculto=1});if(lobo){const e=D.ents.find(e=>e.tipo==='monstruo');e.oculto=0;e.x=D.jugador.x+3;e.y=D.jugador.y}
 E.pj.inventario=inv.map(([id,n])=>consumible(id,n));E.pj.vida=5;E.pj.mana=0;E.pj.energia=0;document.getElementById('aviso').textContent='';D.abrirDescanso();
 const m=document.getElementById('capa').hidden?'':document.getElementById('modal').innerText,l=document.getElementById('deLargo');return{m,largo:!!l&&!l.disabled,av:document.getElementById('aviso').textContent,min:E.min}},[inv,donde,lobo]);
const est=()=>p.evaluate(()=>{const E=_dbg.E,r=recursos(E.pj);return{min:E.min,inv:E.pj.inventario.map(i=>i.id+i.n).join(),p:[E.pj.vida/r.vida,E.pj.mana/r.mana,E.pj.energia/r.energia]}});
const fin=()=>p.waitForFunction(()=>!document.querySelector('.activ'),null,{timeout:9000});
let r=await pon([['racion',9]],'lejos');ok(r.m&&!r.largo,'lejos del fuego, solo el corto');
r=await pon([['pocion',2]]);ok(!r.m&&/necesitas comida/.test(r.av),'sin comida no se descansa');
r=await pon([['racion',2]],'fogata',1);ok(!r.m&&/monstruo/.test(r.av),'con un monstruo cerca no se descansa');
r=await pon([['racion',1]]);ok(r.m&&!r.largo,'una hogaza no da para el largo');await p.click('#deCorto');await p.waitForTimeout(300);await fin();let e=await est();ok(Math.abs(e.min-r.min-120)<5&&!e.inv&&e.p[2]>0&&e.p[2]<.6,'corto: 2 h, gasta la hogaza y recupera algo '+JSON.stringify(e));
r=await pon([['racion',5],['abuelo_rio',1]]);await foto('ventana');ok(r.largo,'con comida sale el largo');await p.click('#deLargo');await p.waitForTimeout(300);await fin();e=await est();ok(Math.abs(e.min-r.min-480)<5&&e.inv==='racion1,abuelo_rio1'&&e.p.every(x=>x===1),'largo: 8 h, cuatro hogazas y todo al máximo '+JSON.stringify(e));
r=await pon([['racion',2]]);await p.click('#deLargo');await p.waitForTimeout(300);await fin();e=await est();ok(Math.abs(e.min-r.min-240)<5&&!e.inv&&e.p[0]>.45&&e.p.every(x=>x<1),'largo con poca comida: 4 h y media recuperación '+JSON.stringify(e));
r=await pon([['racion',9]],'taberna');ok(r.m&&!r.largo,'en la taberna, solo el corto');r=await pon([['racion',9]],'casa');ok(r.largo,'en tu casa, los dos');
// mando: R3 abre la ventana con el corto elegido y A lo confirma
r=await pon([['racion',1]]);await p.evaluate(()=>_dbg.cerrarModal());const pulsa=async k=>{for(const v of[true,false]){await p.evaluate(([k,v])=>PAD.buttons[k]={pressed:v,value:+v},[k,v]);await p.waitForTimeout(120);await p.evaluate(()=>new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(k))))}};
await pulsa(11);await p.waitForFunction(()=>document.activeElement.id==='deCorto',null,{timeout:5000}).catch(()=>{});ok(await p.evaluate(()=>document.activeElement.id)==='deCorto','R3 abre con el descanso corto elegido');await pulsa(0);await p.waitForTimeout(200);await fin();e=await est();ok(e.min-r.min>=120&&!e.inv,'A lo confirma');
// Al caer se despierta en la última aldea donde se descansó, se caiga donde se caiga; acampar no la cambia.
const cae=async()=>{await p.evaluate(()=>{const D=_dbg,c={pj:{vida:0,mana:0,ene:0,a:{sue:0,vel:0}},fin:'derrota',dom:document.createElement('div'),alis:[],enem:[],ent:{esp:'lobo'},bando:[]};D.cerrarModal();D.terminarCombate(c)});const t=await p.evaluate(()=>document.getElementById('modal').innerText);await p.click('#ok');await p.waitForTimeout(200);return[await p.evaluate(()=>_dbg.E.mapa),t]};
await p.evaluate(()=>{delete _dbg.E.descanso;_dbg.entrarMapa('dehesa_1',...MAPAS.dehesa_1.inicio)});let d=await cae();ok(d[0]==='posada','sin haber descansado, despierta en la posada de su aldea, no en la de donde cae: '+d[0]);
await p.evaluate(()=>{const D=_dbg;D.cerrarModal();D.entrarMapa('ph_taberna',...MAPAS.ph_taberna.inicio);const f=D.mapa.objs.find(o=>o.tipo==='chimenea');D.jugador.x=f.x;D.jugador.y=f.y+1;D.E.pj.inventario=[consumible('racion',3)];D.descansar(2)});await p.waitForTimeout(300);await fin();
await p.evaluate(()=>{_dbg.cerrarModal();_dbg.entrarMapa('faldas_1',...MAPAS.faldas_1.inicio)});d=await cae();ok(d[0]==='ph_posada'&&/Despiertas en/.test(d[1]),'despierta donde descansó por última vez: '+d[0]);
// reloj: mismos minutos por segundo real hagas lo que hagas
await p.evaluate(()=>{_dbg.cerrarModal();_dbg.entrarMapa('faldas_1',6,6);_dbg.ents.forEach(e=>{if(e.tipo==='monstruo')e.oculto=1});_dbg.E.min=9*60+Math.ceil(_dbg.E.min/1440)*1440});
const ritmo=async(antes,despues)=>{if(antes)await antes();await p.waitForTimeout(400);const lee=()=>p.evaluate(()=>[_dbg.E.min,performance.now()]),a=await lee();await p.waitForTimeout(6000);const z=await lee();if(despues)await despues();return(z[0]-a[0])/(z[1]-a[1])*1000};
const R={quieto:await ritmo(),andando:await ritmo(()=>p.keyboard.down('ArrowRight'),()=>p.keyboard.up('ArrowRight')),
 'con una ventana':await ritmo(()=>p.evaluate(()=>_dbg.abrirDescanso()),()=>p.evaluate(()=>_dbg.cerrarModal())),
 peleando:await ritmo(()=>p.evaluate(()=>{_dbg.E.pj.vida=99999;_dbg.iniciarCombate(_dbg.ents.find(e=>e.tipo==='monstruo'));if(!_dbg.CB)throw new Error('sin combate')}))};
for(const[k,v]of Object.entries(R))ok(Math.abs(v-25/18)<.25,`reloj ${k}: ${v.toFixed(2)} min de juego por segundo`);
await p.reload();await p.waitForFunction(()=>window._dbg&&window.empezarPartida);await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Lin",raza:"humano",clase:"guerrero",talento:"",aspecto:{},personalidad:"",rasgos:[]})));
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.evaluate(()=>_dbg.cerrarModal());await p.keyboard.press('Escape');const m=await ritmo();ok(m<.05,'con el menú abierto el reloj se para: '+m.toFixed(2));
console.log(A.join('\n'));await b.close();srv.close();process.exit(A.some(x=>x.startsWith('FALLA'))?1:0)})();
