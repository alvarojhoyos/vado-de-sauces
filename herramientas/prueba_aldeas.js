// Prueba de varias aldeas a la vez. Uso, desde la raíz del repo: node herramientas/prueba_aldeas.js
// Añade una aldea inventada (solo dentro de esta prueba) y comprueba que se juega en ella, que Vado no cambia y que las partidas viejas cargan.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const FICHA=`;{const v=ALDEAS.vado_de_sauces,g=(id,nombre)=>({...v.npcs.pip,nombre,canon:"c",secretos:[]});ALDEAS.prueba={...v,id:"prueba",nombre:"Aldea de Prueba",region:"Tierra de Prueba",lista:0,centro:"pr_plaza",
 mapas:{aldea:["pr_plaza"],edificios:["pr_gremio","pr_posada"],alrededores:["pr_campo"]},lugares:{pr_plaza:"x"},sello:" de Prueba",tablon:["pr_m"],ritmo:{},comida:"pr_ana",companeroHistoria:"pr_leo",pistas:["Pista de prueba."],
 rito:{oficia:"pr_ana",intro:"Intro de prueba.",mano:"{nombre}, prueba.",otros:"Otros."},bienvenida:{npc:"pr_leo",lineas:["—Hola, {nombre}, {clase}."]},
 gremio:{mapa:"pr_gremio",recepcion:"pr_ana",maestro:"pr_leo",senas:"Señas.",alta:"—Alta."},posada:{mapa:"pr_posada",npc:"pr_leo",nombre:"la Posada de Prueba",cuida:"Leo te cuidó.",despierta:[5,6]},
 npcs:{pr_ana:g("pr_ana","Ana Prueba"),pr_leo:g("pr_leo","Leo Prueba")},tiendas:{pr_t:{tipo:"almacen",npc:"pr_ana",nombre:"Tienda",vende:[{objetos:["vendas"]}]}},
 mesas:{forja:{...v.mesas.forja,npc:"pr_leo",nombre:"Forja de Prueba"}},rutinas:{},companeros:{pr_leo:{conf:3,poder:9,si:"—Sí.",no:"—No.",adios:"—Adiós.",clase:{c:"mago",arma:"baculo",arm:"tela"}}},escoltas:{},
 zonas:[{id:"pr_plaza",nombre:"Aldea de Prueba",nivel:"",x:50,y:50},{id:"pr_zona",nombre:"Campo de Prueba",nivel:"1",x:50,y:20}],caminos:[["pr_plaza","pr_zona",1]],trama:[[1,"Trama de prueba."]]}}`;
const MAPAS_=`;{const c=(de,id,m)=>MAPAS[id]=Object.assign(JSON.parse(JSON.stringify(MAPAS[de])),m);
 c("pueblo","pr_plaza",{nombre:"Aldea de Prueba",zona:"pr_plaza",npcs:[{id:"pr_leo",x:18,y:17,dir:"abajo"}]});c("llanos_1","pr_campo",{nombre:"Campo",zona:"pr_zona",npcs:[]});
 c("gremio","pr_gremio",{nombre:"Gremio",fuera:"pr_plaza",npcs:[{id:"pr_ana",x:3,y:2,dir:"abajo"}]});c("posada","pr_posada",{nombre:"Posada",fuera:"pr_plaza",npcs:[]});MAPAS.pr_plaza.puertas.forEach(p=>{if(p.destino==="gremio")p.destino="pr_gremio"});MAPAS.pr_gremio.salidas.forEach(s=>s.afuera="pr_gremio");
 MISIONES.push({id:"pr_m",titulo:"Misión de prueba",nivel:1,K:1,plazo:4,esp:"rata",n:1,pide:"pr_ana",desc:"d"});HISTORIAS.push({id:"pr_h",npc:"pr_leo",tema:"t",c:()=>true,esc:{inicio:{dice:"d",fin:1}}})}`;
let extra=1;
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(raiz,u);if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});const mas=extra&&{'/aldeas/vado_de_sauces.js':FICHA,'/misiones.js':MAPAS_}[u];mas?r.end(fs.readFileSync(f,'utf8')+mas):fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),errs=[],url=`http://localhost:${srv.address().port}/index.html`;
const abrir=async(q='',prep)=>{const x=await b.newContext(),p=await x.newPage();p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));p.on('console',m=>{if(m.type()==='error'&&/Assertion|aldeas|conversaciones/.test(m.text()))errs.push(m.text())});
 await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));if(prep)await p.addInitScript(prep);await p.goto(url+q);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:60000});return p};
const nuevo=async p=>{await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
 for(let i=0;i<20&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150)};
// 1) sin forzarla, una aldea sin terminar nunca sale en el sorteo
let p=await abrir();let r=await p.evaluate(()=>aldeasDeInicio());ok(r.length===7&&!r.includes("prueba"),"solo se sortean las aldeas terminadas: "+r);
await nuevo(p);ok(r.includes(await p.evaluate(()=>_dbg.E.aldea)),"sin elegir, empieza en una de las siete");p=await abrir('?aldea=vado_de_sauces');
await nuevo(p);r=await p.evaluate(()=>[_dbg.E.aldea,_dbg.E.mapa,histProximos({hechas:{},pend:[],flags:{},ultNpc:{}},{..._dbg.histEstado(),dia:9,min:99999},0).map(h=>h.id),MESAS.forja.npc,pieza("espada",3,"Poco común").nombre]);
ok(r[0]==="vado_de_sauces"&&r[1]==="pueblo"&&!r[2].includes("pr_h")&&r[3]==="brokk"&&/de Yunquehondo$/.test(r[4]),"en Vado todo es de Vado "+JSON.stringify(r));
// 2) partida en la aldea de prueba
p=await abrir('?aldea=prueba');await nuevo(p);r=await p.evaluate(()=>document.getElementById('modal').innerText);ok(/Leo Prueba[\s\S]*Hola, Prueba, Guerrero/.test(r),"su propio vecino da la bienvenida");
r=await p.evaluate(()=>{for(let v;v=document.getElementById('vamos');)v.click();const D=_dbg,E=D.E;const o={aldea:E.aldea,mapa:E.mapa,guia:E.guia,forja:MESAS.forja.npc,sello:pieza("espada",3,"Poco común").nombre,trama:tramaDia(1).visible};
 const M={activas:{},hechas:[]};window.pjTablon=()=>({nivel:1,vencidos:[]});avanzarTablon(M,1);o.tab=M.tablon.map(t=>t.id).join();for(let d=2;d<40;d++)avanzarTablon(M,d);o.tab2=[...new Set(M.tablon.map(t=>t.id))].join();
 o.hist=histProximos({hechas:{},pend:[],flags:{},ultNpc:{}},{...D.histEstado(),dia:9,min:99999},0).map(h=>h.id).join();o.tienda=TIENDAS.pr_t.vende(E.pj).map(i=>i.nombre);
 D.abrirPanel("mapa");document.getElementById("mapaAqui").click();o.region=document.querySelector("#mapaCaja h2").textContent;o.vecinas=[...document.querySelectorAll("#mapaCaja .valle g")].map(g=>g.dataset.z).join();D.entrarMapa("pr_gremio",3,5,"arriba");return o});
ok(r.aldea==="prueba"&&r.mapa==="pr_plaza"&&r.guia==="pr_gremio","empieza en su plaza y la flecha lleva a su gremio");ok(r.forja==="pr_leo"&&/de Prueba$/.test(r.sello)&&r.trama==="Trama de prueba.","forja, sello y trama propios");
ok(r.tab==="pr_m"&&r.tab2==="pr_m","su tablón solo tiene encargos suyos: "+r.tab2);ok(r.hist==="pr_h","solo se abren sus historias: "+r.hist);ok(r.tienda.includes("Frasco de vidrio"),"su almacén recibe el surtido común");
ok(r.region==="Tierra de Prueba"&&r.vecinas==="pr_plaza","mapa de su comarca: "+r.region+" "+r.vecinas);
r=await p.evaluate(async()=>{const D=_dbg,E=D.E,bot=()=>[...document.querySelectorAll('#modal button')].map(b=>b.textContent);D.hablarCon("pr_ana");await new Promise(k=>setTimeout(k,300));const o={bot:bot()};
 const i=[...document.querySelectorAll('#modal button')].find(b=>/Inscribirme/.test(b.textContent));i.click();o.alta=document.getElementById('modal').innerText;o.gremio=E.gremio;D.abrirMisiones();o.tablon=document.getElementById('modal').textContent; // los carteles salen plegados
 D.cerrarModal();
 D.entrarMapa("pr_campo",10,10,"abajo");D.iniciarCombate({tipo:"monstruo",esp:"rata",spawn:{},x:9,y:10,px:0,py:0});await new Promise(k=>setTimeout(k,300));return o});
ok(["Comerciar","Comer un guiso (3 c)","Inscribirme en el gremio"].every(t=>r.bot.some(b=>b.includes(t))),"servicios según su ficha: "+r.bot.join(" | "));ok(/Ana: —Alta/.test(r.alta)&&r.gremio&&/Pedírselo a Ana/.test(r.tablon),"inscripción y tablón con su recepcionista");
r=await p.evaluate(async()=>{const D=_dbg,C=D.CB;C.pj.vida=0;C.fin="derrota";D.terminarCombate(C);await new Promise(k=>setTimeout(k,300));const t=document.getElementById('modal').innerText;document.getElementById('ok').click();return[t,D.E.mapa,D.E.x,D.E.y]});
ok(/la Posada de Prueba\. Leo te cuidó/.test(r[0])&&r[1]==="pr_posada"&&r[2]===5&&r[3]===6,"al caer despiertas en su posada");
// ir a Vado y volver cambia de aldea; la natal no cambia
r=await p.evaluate(()=>{const D=_dbg,l=[];D.entrarMapa("pueblo",20,20);l.push(MESAS.forja.npc,D.E.aldea);D.entrarMapa("pr_plaza",20,20);l.push(MESAS.forja.npc);return l.join()});ok(r==="brokk,prueba,pr_leo","la aldea activa sigue al jugador y la natal se conserva: "+r);
// 3) partida guardada antes de que hubiera aldeas
const guardada=await p.evaluate(()=>{const g=JSON.parse(JSON.stringify(_dbg.E));delete g.aldea;Object.assign(g,{mapa:"llanos",x:20,y:30,zonas:["pueblo","llanos"],misiones:{activas:{ratas:2},hechas:["lobos"]},relaciones:{lia:{confianza:3,recuerdos:["Hola"]}},hist:undefined});return JSON.stringify(g)});
const clave=await p.evaluate(()=>Object.keys(localStorage).filter(k=>localStorage[k].includes('"pj"')));
p=await abrir('',`if(!localStorage.vieja){localStorage.setItem(${JSON.stringify(clave[0])},${JSON.stringify(guardada)});localStorage.vieja=1}`);r=await p.evaluate(()=>{if(!_dbg.E)return null;const E=_dbg.E;_dbg.abrirMisiones();return{a:E.aldea,m:E.mapa,act:E.misiones.activas,con:E.relaciones.lia.confianza,t:document.getElementById('modal').innerText}});
ok(r&&r.a==="vado_de_sauces"&&r.m==="llanos_1"&&r.act.ratas===2&&r.con>=3&&/Lía/.test(r.t),"una partida vieja sin aldea sigue en Vado con su encargo y sus relaciones "+(r?r.a+" "+r.m:"no cargó; claves "+clave));
ok(!errs.length,"sin errores "+errs.join("\n"));
console.log(A.join("\n"));await b.close();srv.close();process.exit(A.some(x=>x.startsWith('FALLA'))?1:0)})();
