// Prueba de plazo.js: señales desde el año, el Tirón crece mes a mes y final malo al año y medio.
// Uso, desde la raíz del repo: node herramientas/prueba_plazo.js [carpeta para dos capturas]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),capt=process.argv[2],tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
const abrir=async()=>{await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});await p.evaluate(()=>{window.minDe=(dia,h=12)=>(dia-1)*1440+h*60-HORA_INICIO})};
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await abrir();
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));
 window.nueva=(dia,h)=>{const E=_dbg.E;_dbg.cerrarModal();E.hist=undefined;E.plazo=undefined;E.final=undefined;E.eventos=[];E.registro=[];E.min=minDe(dia,h);return E}});
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.waitForTimeout(400);
// 1) fechas y horas: antes del año, igual que siempre; después, cada mes dura más algo y nunca menos
let r=await p.evaluate(()=>{const E=nueva(1),h=d=>Object.values(horasTiron(E,d)).join(),m=[];for(let d=1;d<=360;d++)if(h(d)!=="1,4")m.push(d);
 const l=[360,361,390,391,421,451,481,511,540,900].map(h),s=TIRON_MES.map(t=>t[0]+t[1]);return{m,l,crece:s.every((x,i)=>!i||x>s[i-1]),f:[361,540].map(d=>{const f=fecha(minDe(d));return[f.dia,f.mes,f.anio].join(" ")})}});
ok(!r.m.length&&r.crece&&r.l.join(" ")==="1,4 1,5 1,5 2,5 2,6 3,6 3,7 4,7 4,7 4,7",'horas del Tirón '+r.l.join(' '));
ok(r.f.join()==="1 Siembra 413,30 Espiga 413",'señales y fin: '+r.f.join(' / '));
// 2) dos años jugados de verdad: seis señales, una vez cada una, por la mañana de su día; el golpe de medianoche no cambia
r=await p.evaluate(()=>{const E=nueva(2,0),l=[],av=[];const ob=new MutationObserver(()=>av.push(document.getElementById("aviso").textContent));for(let k=0;k<720*24;k++){E.eventos=[];_dbg.pasar(60);E.eventos.filter(e=>e.texto.startsWith("En todo el mundo: ")).forEach(e=>l.push([fecha(E.min).diaAbs,fecha(E.min).h,TIRON_MES.findIndex(t=>t[2]===e.texto.slice(18))].join(":")))}
 E.bajoTecho=false;const M=recursos(E.pj);E.min=minDe(520,23)+30;E.pj.mana=M.mana;E.pj.energia=M.energia;_dbg.pasar(31);return{l:l.join(),fin:E.final,g:[M.mana,E.pj.mana]}});
ok(r.l==="361:5:1,391:5:2,421:6:3,451:6:4,481:7:5,511:7:6",'señales (día:hora:cuál) '+r.l);ok(!r.fin,'sin norte al que ir, la partida no se cierra');ok(Math.abs(r.g[1]-r.g[0]/2)<=r.g[0]*.06+2,'medianoche quita la mitad, como siempre: '+r.g);
// 3) combate: Flojera y criaturas alteradas según la hora del mes; HUD, diario y rumores
r=await p.evaluate(async()=>{const o=[],prueba=(d,h)=>{const E=nueva(d,h);_dbg.pasar(1);return[document.getElementById("hora").textContent.includes("alteradas"),window.vivo().alteradas,horasTiron(E,d).flojera>h]};
 o.push(prueba(360,3).join()==="true,true,false",prueba(360,4).join()==="false,false,false",prueba(515,3).join()==="true,true,true",prueba(515,6).join()==="true,true,false",prueba(515,7).join()==="false,false,false");
 _dbg.abrirPanel("misiones");o.push(document.body.innerText.includes(TIRON_MES[6][2]));return o});ok(r.every(Boolean),'HUD, códices y diario: '+r.join());
r=await p.evaluate(async()=>{const o=[];for(const[d,h]of[[360,3],[515,3],[515,6],[515,8]]){nueva(d,h);_dbg.cerrarModal();document.querySelectorAll("#escena").forEach(x=>x.remove());const m=_dbg.mapa;_dbg.iniciarCombate({esp:"lobo",n:1,spawn:{},x:1,y:1});const C=_dbg.CB;o.push(C?[C.lobunas,C.flojera].join():"sin combate");if(C){C.fin="huida";_dbg.terminarCombate(C);await new Promise(k=>setTimeout(k,1500))}}return o});
ok(r.join(' ')==="true,false true,true true,false false,false",'combate (alteradas,Flojera): '+r.join(' '));
// 4) partida antigua pasada del año: solo la última señal. Criatura vencida: todo vuelve a lo de siempre y no hay final
r=await p.evaluate(()=>{const o=[];let E=nueva(455,12);_dbg.pasar(5);_dbg.pasar(5);const n=()=>E.eventos.filter(e=>e.texto.startsWith("En todo el mundo: ")).length;o.push(n()===1&&E.plazo===4);E=nueva(515,12);_dbg.H.flags.criatura_vencida=1;PLAZO.cierra=true;_dbg.pasar(5);o.push(!n(),Object.values(horasTiron(E,515)).join()==="1,4");_dbg.pasar(1440*60);o.push(!E.final);PLAZO.cierra=false;return o});ok(r.every(Boolean),'partida antigua y criatura vencida: '+r.join());
// 5) final malo: justo tras el día 540, el reloj se para, no se juega más, y al recargar sigue cerrada
r=await p.evaluate(()=>{const E=nueva(540,23);PLAZO.cierra=true;_dbg.pasar(59);const a=!E.final;_dbg.pasar(1);const m=E.min;_dbg.pasar(600);return[a,E.final===541,E.min===m]});ok(r.every(Boolean),'se cierra al acabar el día 540: '+r.join());
await p.waitForSelector('#finAv .cine-sig',{timeout:15000});await p.waitForTimeout(1300);if(capt)await p.screenshot({path:capt+'/final-1.png'});
r=await p.evaluate(()=>{const x=_dbg.jugador.x+","+_dbg.jugador.y;window._pos=x;return x});await p.keyboard.press('Escape');for(const k of['ArrowUp','ArrowLeft'])await p.keyboard.down(k),await p.waitForTimeout(400),await p.keyboard.up(k);
ok(await p.evaluate(()=>window._pos===_dbg.jugador.x+","+_dbg.jugador.y&&!!document.getElementById("finAv")),'con el final a la vista no se mueve ni se quita con Esc');
for(let i=0;i<4;i++)await p.click('#finAv .cine-sig');ok(await p.evaluate(()=>/no se puede continuar/.test(document.getElementById("finAv").innerText)),'última página');await p.waitForTimeout(1300);if(capt)await p.screenshot({path:capt+'/final-2.png'});
await p.evaluate(()=>_dbg.pasar(0));await p.waitForTimeout(5300);await p.reload();await abrir();await p.waitForSelector('#finAv',{timeout:5000});ok(true,'al recargar solo se ve el final');
await p.click('#finAv .cine-saltar');await p.click('#finAv .cine-ok');await p.waitForTimeout(700);ok(await p.evaluate(()=>!!document.getElementById("titulo")||!!document.getElementById("finAv")),'vuelve al menú principal');
A.forEach(l=>console.log(l));errs.forEach(e=>console.log('FALLA error de página: '+e));await b.close();srv.close();process.exit(A.some(l=>l.startsWith('FALLA'))||errs.length?1:0)})().catch(e=>{A.forEach(l=>console.log(l));console.log('FALLA '+e.stack.slice(0,500));process.exit(1)});
