// Prueba del probador de animaciones (pestaña «Animaciones» de Admin): cada ataque de la lista se resuelve con el motor y pide su efecto; se abre desde el título, no guarda nada y no toca la partida.
// Uso, desde la raíz del repo: node herramientas/prueba_probador.js   (FOTOS=carpeta guarda capturas)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[],A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),foto=async n=>{if(process.env.FOTOS)await p.screenshot({path:`${process.env.FOTOS}/${n}.png`})};p.on('pageerror',e=>errs.push(e.message));
const url=`http://localhost:${srv.address().port}/index.html`,guardado=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>/^vado_p/.test(k)).map(([k,v])=>{try{const o=JSON.parse(v);delete o.t;delete o.semilla;return[k,JSON.stringify(o)]}catch(e){return[k,v]}}).sort()));
// una partida guardada de verdad, para comprobar que sale intacta
await p.addInitScript(()=>{if(!localStorage.getItem('ya')){sessionStorage.setItem('vado_sin_titulo','1');localStorage.setItem('ya','1')}});
await p.goto(url);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
await p.evaluate(()=>empezarPartida(migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase:"mago",talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["vit","vit","vit"]}))));
await p.waitForFunction(()=>localStorage.getItem('vado_partida_v1'),null,{timeout:15000});
await p.reload();await p.waitForSelector('#ttAdmin',{timeout:30000});await p.waitForTimeout(500);await foto('titulo');const antes=await guardado();
await p.click('#ttAdmin');await p.waitForSelector('#prUsar:enabled',{timeout:15000});await foto('abierto');
// el motor: todos los ataques, con acierto, crítico y fallo
const r=await p.evaluate(()=>{const P=_dbg.PROBADOR.anim,mal=[],caidos=[],sinCrit=[],sinFallo=[];for(const a of P.L){P.est.a=a;
 P.est.res="acierta";let[C,ev]=P.preparar();if(!ev.length||a.fx&&!ev.some(x=>x.fx===a.fx)||/No tienes|Necesitas|no funciona/.test(ev[0].txt)||ev.some(x=>x.crit)&&!["ataque_furtivo"].includes(a.k)&&!(a.h&&a.h.esp==="furtivo"))mal.push(a.k+": "+ev.map(x=>x.txt+"|"+x.fx).join(" / "));if(C.pj.vida<=0||C.enem.some(m=>m.vida<=0))caidos.push(a.k);
 if(!ev.some(x=>x.golpe))continue;P.est.res="critico";if(!P.preparar()[1].some(x=>x.crit))sinCrit.push(a.k);P.est.res="falla";const f=P.preparar()[1];if(!f.some(x=>x.fallo)&&!(a.h&&a.h.nofalla))sinFallo.push(a.k)}
 P.est.a=P.L.find(a=>a.k==="tajo");P.est.res="acierta";return{n:P.L.length,hab:P.L.filter(a=>a.h).length,habs:Object.keys(HAB).length,mal,caidos,sinCrit,sinFallo}});
ok(r.hab===r.habs,`están las ${r.habs} habilidades; ${r.n} ataques en total`);ok(!r.mal.length,"cada ataque se resuelve y pide su efecto "+r.mal.slice(0,8).join("\n      "));ok(!r.caidos.length,"nadie cae "+r.caidos);ok(!r.sinCrit.length,"crítico "+r.sinCrit);ok(!r.sinFallo.length,"fallo "+r.sinFallo.slice(0,20));
// la pantalla: usar de verdad
const usar=async(busca,n)=>{await p.fill('#prBusca',busca);await p.locator('#prLista button').first().click();const t=await p.textContent('#cbInfo h4');await p.click('#prUsar');await p.waitForTimeout(330);await foto(n);const oc=await p.isDisabled('#prUsar');await p.waitForSelector('#prUsar:enabled',{timeout:15000});return[t,oc]};
ok((await usar('tajo recio','tajo')).join()==='Tajo recio,true',"«Usar» anima y el botón vuelve");
ok((await usar('rayo de','rayo'))[1],"un hechizo");
ok((await usar('mordisco','lobo'))[1],"un ataque de monstruo");
ok((await usar('las crías','refuerzos'))[1]&&await p.evaluate(()=>_dbg.CB.enem.length)===1,"los refuerzos llegan y se retiran al volver");
await p.selectOption('#prN','3');await p.selectOption('#prFondo','bosque');ok((await usar('guadañazo','grupo'))[1]&&await p.evaluate(()=>_dbg.CB.enem.length)===3,"tres enemigos y otro fondo");
// con los seis cuadros puestos, el probador los enseña
await p.evaluate(()=>{for(let k=0;k<6;k++){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.strokeStyle='#ff7a30';x.lineWidth=6;x.arc(32,32,8+k*3,0,7);x.stroke();ARTE['fx_tajo_'+k]=c}});
await usar('tajo recio','con_dibujo');ok(/Dibujo: fx_tajo_0/.test(await p.textContent('#cbInfo'))&&/con dibujo/.test(await p.evaluate(()=>{const q=document.querySelector('#prBusca');q.dispatchEvent(new Event('input'));return document.querySelector('#prLista').textContent})),"avisa de que ya tiene dibujo");
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(200);await foto('movil');ok(await p.evaluate(()=>document.querySelector('#probador').scrollWidth<=390),"cabe en una pantalla estrecha");await p.setViewportSize({width:1280,height:720});
await p.waitForTimeout(5500);ok(await guardado()===antes,"la partida guardada no cambia");
await p.click('#prSalir');await p.waitForSelector('#ttCont',{timeout:30000});ok(/Lin/.test(await p.textContent('#ttCont')),"al salir vuelve el título con tu partida");
// y sin ninguna partida
await Promise.all([p.waitForNavigation(),p.evaluate(()=>{localStorage.clear();localStorage.setItem('ya','1');location.reload()})]);
await p.waitForSelector('#ttAdmin',{timeout:30000});await p.click('#ttAdmin');await p.waitForSelector('#prUsar:enabled',{timeout:15000});await p.click('#prUsar');await p.waitForSelector('#prUsar:enabled',{timeout:15000});ok(1,"también se abre sin partida");
ok(!errs.length,"sin errores en la página "+errs.join(" | "));console.log(A.join("\n"));await b.close();srv.close();process.exit(A.some(x=>x.startsWith("FALLA"))?1:0)})().catch(e=>{console.error(e);process.exit(1)});
