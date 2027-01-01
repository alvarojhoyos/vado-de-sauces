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
// 4b) señales en la gente y en el mapa: nada antes del año; después, frases, indicios y marcas en el mapa del continente
r=await p.evaluate(()=>{const mal=[],vivos=Object.keys(DIALOGO).filter(id=>Object.values(ALDEAS).some(A=>aldeaDeNpc(id)===A.id)),sin=vivos.filter(id=>!VOZ_PLAZO[id]);if(sin.length)mal.push("sin frase: "+sin);
 for(const[id,[mes,t,g]]of Object.entries(VOZ_PLAZO)){if(!NPCS[id]||!BIB_GESTOS.includes(g)||!(mes>=1&&mes<=6)||t[0]!=="—"){mal.push("mal escrita "+id);continue}
  const E=nueva(100,12);E.charlas=undefined;E.relaciones={[id]:{confianza:0,recuerdos:[],saludado:1}};const di=n=>{E.plazo=n;return _dbg.saludoNPC(id).includes(t.slice(1))};
  if(di(mes-1))mal.push(id+" antes de tiempo");if(!di(mes))mal.push(id+" no lo dice");if(di(mes))mal.push(id+" lo repite");E.charlas=undefined;E.relaciones={};if(di(6))mal.push(id+" se lo dice a un desconocido")}
 return mal});ok(!r.length,'cada vecino tiene su frase, en su mes y una vez '+r.join('; '));
r=await p.evaluate(()=>{const mal=[],hay=h=>MAPAS[h.mapa].objs.some(o=>o.usar==="hallo_"+h.id);for(const h of Object.values(INDICIOS)){const E=nueva(100,12),ir=n=>{E.plazo=n;_dbg.entrarMapa(h.mapa,...MAPAS[h.mapa].inicio||[20,18],"abajo")};ir(h.mes-1);const id=aldeaDeMapa(h.mapa);
  if(hay(h)||hallazgoRumores(E,_dbg.histEstado()).includes(h.pista))mal.push(h.id+" antes de tiempo");ir(h.mes);if(!hay(h))mal.push(h.id+" no sale");if(!indicioPend(E,id))mal.push(h.id+" sin marca");if(!hallazgoRumores(E,_dbg.histEstado()).includes(h.pista))mal.push(h.id+" sin rumor");ir(0);if(hay(h))mal.push(h.id+" se queda en otra partida")}
 const E=nueva(100,12);const m0=continenteHTML(["pueblo"],"vado_de_sauces",E);if(/indicio|al-norte|norte-nota/.test(m0))mal.push("mapa antes del año");E.plazo=1;E.hist={flags:{hallo_norte_losa:1}};if(!/al-norte/.test(continenteHTML(["pueblo"],"vado_de_sauces",E)))mal.push("sin flecha al norte");E.hist=undefined;return mal});ok(!r.length,'indicios en su mes, con rumor y marca en el mapa '+r.join('; '));
if(capt)await p.evaluate(()=>_dbg.abrirPanel('misiones'));
if(capt)for(const k of await p.evaluate(()=>Object.keys(INDICIOS))){await p.evaluate(k=>{const h=INDICIOS[k],E=nueva(500,12);E.plazo=6;E.bajoTecho=false;_dbg.entrarMapa(h.mapa,h.x,h.y+2,"arriba")},k);await p.waitForTimeout(700);await p.screenshot({path:capt+'/ind_'+k+'.jpg',type:'jpeg',quality:70})}
if(capt){await p.evaluate(()=>{const E=nueva(500,12);E.plazo=6;_dbg.H.flags.hallo_norte_losa=1;E.visto=Object.fromEntries(Object.keys(MAPAS).map(m=>[m,"1"]));_dbg.abrirPanel("mapa");const v=document.querySelectorAll("svg.valle");v[v.length-1].scrollIntoView()});await p.waitForTimeout(4500);await p.screenshot({path:capt+'/mapa.png'});await p.evaluate(()=>_dbg.abrirPanel("mapa"))}
// 5) final malo: justo tras el día 540, el reloj se para, no se juega más, y al recargar sigue cerrada
r=await p.evaluate(()=>{const E=nueva(540,23);PLAZO.cierra=true;_dbg.pasar(59);const a=!E.final;_dbg.pasar(1);const m=E.min;_dbg.pasar(600);return[a,E.final===541,E.min===m]});ok(r.every(Boolean),'se cierra al acabar el día 540: '+r.join());
await p.waitForSelector('#finAv .cine-sig',{timeout:15000});await p.waitForTimeout(1300);if(capt)await p.screenshot({path:capt+'/final-1.png'});
r=await p.evaluate(()=>{const x=_dbg.jugador.x+","+_dbg.jugador.y;window._pos=x;return x});await p.keyboard.press('Escape');for(const k of['ArrowUp','ArrowLeft'])await p.keyboard.down(k),await p.waitForTimeout(400),await p.keyboard.up(k);
ok(await p.evaluate(()=>window._pos===_dbg.jugador.x+","+_dbg.jugador.y&&!!document.getElementById("finAv")),'con el final a la vista no se mueve ni se quita con Esc');
for(let i=0;i<4;i++)await p.click('#finAv .cine-sig');ok(await p.evaluate(()=>/no se puede continuar/.test(document.getElementById("finAv").innerText)),'última página');await p.waitForTimeout(1300);if(capt)await p.screenshot({path:capt+'/final-2.png'});
await p.evaluate(()=>_dbg.pasar(0));await p.waitForTimeout(5300);await p.reload();await abrir();await p.waitForSelector('#finAv',{timeout:5000});ok(true,'al recargar solo se ve el final');
await p.click('#finAv .cine-saltar');await p.click('#finAv .cine-ok');await p.waitForTimeout(700);ok(await p.evaluate(()=>!!document.getElementById("titulo")||!!document.getElementById("finAv")),'vuelve al menú principal');
A.forEach(l=>console.log(l));errs.forEach(e=>console.log('FALLA error de página: '+e));await b.close();srv.close();process.exit(A.some(l=>l.startsWith('FALLA'))||errs.length?1:0)})().catch(e=>{A.forEach(l=>console.log(l));console.log('FALLA '+e.stack.slice(0,500));process.exit(1)});
