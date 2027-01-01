// Prueba de cómo progresan, pelean y reciben equipo los compañeros (companeros.js). Uso, desde la raíz del repo: node herramientas/prueba_companeros_nivel.js [carpeta para capturas]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'},fotos=process.argv[2];
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,400)));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const foto=async n=>fotos&&p.screenshot({path:path.join(fotos,n+'.png')});
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:"humano",clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));const E=_dbg.E;while(E.pj.nivel<10)ganarXP(E.pj,xpSubir(E.pj.nivel)-E.pj.xp);E.bienvenida=1;
 window.abre=id=>{_dbg.cerrarModal();if(!_dbg.ents.some(e=>e.id===id))_dbg.ents.push({tipo:"npc",id,x:1,y:1,px:0,py:0,dir:"abajo",ruta:[]});_dbg.hablarCon(id,1)};
 window.rojo=t=>{const b=[...document.querySelectorAll("#serv button")].find(x=>x.textContent===t);b&&b.click();return!!b}});
for(let i=0;i<20;i++){const n=await p.evaluate(()=>{const b=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');b&&b.click();const l=document.querySelectorAll('.cine').length;return l});if(!n&&i)break;await p.waitForTimeout(500)} // la presentación tapa las ventanas
// reglas
const r=await p.evaluate(()=>{const R={},joven={},fijo={nivel:24},adulto={crece:[6,12]},q={c:"mago",arma:"baculo",arm:"tela"};
 R.fijo=nivelCompa(fijo,null,5,1,false)===24&&entrenarCompa(fijo,{n:24,xp:0,d:1},1e6,50)===0;
 R.solo=nivelCompa(joven,{n:5,xp:0,d:1},9,5,false)===7&&nivelCompa(joven,{n:5,xp:0,d:1},20,5,false)===18&&nivelCompa(joven,{n:9,xp:0,d:1},8,99,false)===9;
 R.viejo=nivelCompa(joven,undefined,13,1,true)===13;
 const s={n:10,xp:0,d:1};entrenarCompa(adulto,s,1e6,50);R.tope=s.n===12&&s.xp===0;const s2={n:3,xp:0,d:1};entrenarCompa(joven,s2,24,9);R.alcanza=s2.n===4;
 R.malas=[];for(const c of Object.keys(CLASES))if(c!=="monje"){const qq={c,arma:EQUIPO_CLASE[c][1],arm:EQUIPO_CLASE[c][0]};let antes=null;for(let n=1;n<=50;n++){const a=fichaCompa("x",qq,n,"humano","Equis"),b=fichaCompa("x",qq,n,"humano","Equis");
  if(JSON.stringify([a.atr,a.hab,a.pas,a.subclase])!==JSON.stringify([b.atr,b.hab,b.pas,b.subclase])||a.nivel!==n||a.libres)R.malas.push(c+n);if(antes&&(Object.keys(antes.hab).some(h=>!(a.hab[h]>=antes.hab[h]))||ATR.some(k=>a.atr[k]<antes.atr[k])))R.malas.push("baja "+c+n);antes=a}
  if(Object.keys(HAB).some(h=>HAB[h].c===c&&!HAB[h].sub&&HAB[h].n<=10&&!fichaCompa("x",qq,14,"humano","Equis").hab[h]))R.malas.push("no aprende "+c)}
 const pj=fichaCompa("x",q,10,"humano","Equis"),p=(...a)=>pieza(...a);R.rech=[rechazaPieza(pj,p("baculo",10,"Raro")),rechazaPieza(pj,p("espada",10,"Raro")),rechazaPieza(pj,p("malla",10,"Raro")),rechazaPieza(pj,p("baculo",14,"Raro")),rechazaPieza(pj,p("anillo",5,"Común"))];
 const v=vestirCompa(pj,{arma:p("baculo",10,"Raro"),cuello:p("amuleto",1,"Común")});R.viste=v.equipo.arma.rareza==="Raro"&&v.equipo.cuello.nivel===8&&ataquePJ(v,"hechizo")>ataquePJ(pj,"hechizo");
 const A={nombre:"Pip"};R.txt=["Te pones en guardia y recuperas 3 de Maná.","Guarda: un escudo de 5 te protege.","Para Teo: Guarda: un escudo de 5 te protege.","Lobo cae."].map(t=>textoCompa(t,A));return R});
ok(r.fijo,'un veterano tiene nivel fijo');ok(r.solo,'un joven entrena por su cuenta y no se queda atrás');ok(r.viejo,'quien ya iba en el grupo conserva tu nivel');ok(r.tope,'un adulto se para en su límite');ok(r.alcanza,'quien va por detrás aprende más deprisa');
ok(!r.malas.length,'ficha igual para cada nivel, nunca baja y aprende todo lo de su clase '+r.malas.slice(0,5));ok(!r.rech[0]&&!r.rech[4]&&r.rech[1]&&/Pesa/.test(r.rech[2])&&/nivel 14/.test(r.rech[3]),'acepta lo que le sirve: '+r.rech.join(' | '));ok(r.viste,'el regalo cuenta en sus hechizos y solo se pone lo que mejora');
ok(r.txt.join('/')==='Pip se pone en guardia y recupera 3 de Maná./Guarda: un escudo de 5 protege a Pip./Guarda: un escudo de 5 protege a Teo./Lobo cae.','el combate habla de ellos en tercera persona: '+r.txt.join(' / '));
// unirse
const u=await p.evaluate(()=>{const E=_dbg.E,R={};E.grupo=[];E.relaciones.hagen={confianza:9,recuerdos:["Cumpliste"],promesas:[],favores:[1]};abre("hagen");document.getElementById("cerrar").click();R.dice=document.getElementById("hist")?document.getElementById("hist").textContent:"";R.no=!/Ven conmigo/.test(document.getElementById("opc").textContent)&&!E.grupo.length;
 if(!document.getElementById("capa").hidden)document.getElementById("cerrar").click();R.una=document.getElementById("capa").hidden;E.pj.nivel=E.pj.nivelMax=20;abre("hagen");document.getElementById("cerrar").click();R.si=/Ven conmigo/.test(document.getElementById("opc").textContent);_dbg.cerrarModal();E.pj.nivel=10;return R});
ok(/nivel 20/.test(u.dice)&&u.no,'un maestro no se une a un grupo débil y dice cuándo: '+u.dice);ok(u.una,'lo dice una sola vez');ok(u.si,'con nivel bastante, se ofrece');
// partida guardada anterior: compañeros en el grupo, equipo prestado y sus piezas en tu bolsa
const g=await p.evaluate(()=>{const E=_dbg.E,R={};E.grupo=["pip","hagen"];delete E.compas;E.relaciones.pip={confianza:4,recuerdos:[],promesas:[],favores:[]};E.equipoNPC={pip:{arma:pieza("laud",9,"Raro")}};
 E.pj.inventario.push({nombre:"Daga de Pip",ranura:"arma",tipo:"daga",rareza:"Común",nivel:1,atr:"car",de:"pip"},pieza("amuleto",10,"Raro"),pieza("espada",10,"Raro"),pieza("malla",10,"Poco común"),pieza("anillo",6,"Común"));
 const c=_dbg.combatienteCompanero("pip"),h=_dbg.combatienteCompanero("hagen");R.pip=c.N===10&&c.armaEq==="laud";R.hagen=h.N===14;R.pip2=c.a.arma;return R});
ok(g.pip,'partida anterior: Pip sigue a tu nivel y con lo que le diste');ok(g.hagen,'partida anterior: Hagen sigue, sin pasarse de 4 niveles sobre ti');
// ventanas
await p.evaluate(()=>{abre("pip");rojo("Ofrecerle equipo")});await p.waitForTimeout(200);
ok(await p.evaluate(()=>document.querySelectorAll(".cp-ventana [data-cat]").length>=2),'el equipo sale por cuadros de tipo');
await p.evaluate(()=>[...document.querySelectorAll(".cp-ventana [data-cat]")].find(b=>/Joy|Collar|Amul|Acces/i.test(b.textContent)).click());await p.waitForTimeout(150);
const det=()=>p.evaluate(()=>document.querySelector(".cp-ventana .detalle").textContent);
await p.evaluate(()=>{document.querySelector(".cp-ventana [data-k]").focus()});ok(/Regalar/.test(await det()),'al señalar un icono sale su información');await foto('regalar');
const d=await p.evaluate(()=>{const E=_dbg.E,n=E.pj.inventario.length;document.getElementById("cpDar").click();return{menos:n-E.pj.inventario.length,lleva:Object.keys(E.equipoNPC.pip)}});ok(d.menos===1&&d.lleva.length===2,'regalar lo saca de tu bolsa y no te deja nada a cambio');
await p.evaluate(()=>document.querySelector(".cp-volver").click());ok(await p.evaluate(()=>_dbg.charla&&_dbg.charla.id==="pip"&&document.querySelector(".ch-esc").style.display===""),'«Volver» regresa a la charla');
await p.evaluate(()=>rojo("Ver su perfil"));await p.waitForTimeout(150);const vis=new Set();for(const k of['ArrowDown','ArrowDown','ArrowRight','ArrowUp','ArrowUp','ArrowRight','ArrowDown']){await p.keyboard.press(k);vis.add(await p.evaluate(()=>(document.querySelector(".cp-ventana .det-cab h3")||{}).textContent))}
ok(vis.size>=3,'en su perfil las flechas recorren el equipo: '+[...vis].join(', '));await foto('perfil');
// el mando (mando.js) recorre lo mismo
await p.evaluate(()=>{window.__b=Array(17).fill(0).map(()=>({pressed:false,value:0}));const g={connected:true,index:0,mapping:"standard",axes:[0,0,0,0],get buttons(){return window.__b}};navigator.getGamepads=()=>[g]});
const pulsa=async i=>{await p.evaluate(i=>window.__b[i]={pressed:true,value:1},i);await p.waitForTimeout(90);await p.evaluate(i=>window.__b[i]={pressed:false,value:0},i);await p.waitForTimeout(90)};const vm=new Set();for(const k of[13,13,15,12,12,15,13]){await pulsa(k);vm.add(await p.evaluate(()=>(document.querySelector(".cp-ventana .det-cab h3")||{}).textContent))}
ok(vm.size>=3,'con el mando también: '+[...vm].join(', '));await pulsa(1);ok(await p.evaluate(()=>!document.querySelector(".cp-ventana")&&!!_dbg.charla),'B vuelve a la charla');await p.evaluate(()=>{navigator.getGamepads=()=>[];document.body.classList.remove("mando")});
const dv=await p.evaluate(()=>{const E=_dbg.E,n=E.pj.inventario.length;rojo("Aquí nos separamos");const sigue=Object.keys(E.equipoNPC.pip).length===2&&E.pj.inventario.length===n&&!E.grupo.includes("pip");rojo("Pedirle que te devuelva lo que le diste");return{sigue,vuelve:E.pj.inventario.length===n+2}});
ok(dv.sigue,'al separaros se queda el regalo y no pide nada');ok(dv.vuelve,'si se lo pides, te lo devuelve');
// combate de verdad con la escena
await p.evaluate(()=>{_dbg.cerrarModal();const E=_dbg.E;E.grupo=["pip","mirelle"];E.compas={pip:{n:5,xp:69,d:1},mirelle:{n:9,xp:0,d:1}};const r=recursos(E.pj);E.pj.vida=r.vida;_dbg.iniciarCombate({esp:"lobo",n:2,spawn:{}})});
await p.waitForTimeout(5000);await foto('combate');
const c=await p.evaluate(()=>{const C=_dbg.CB,E=_dbg.E,R={npc:C.alis.every(a=>a.npc&&a.id)};C.enem.forEach(m=>m.vida=0);C.fin="victoria";_dbg.terminarCombate(C);R.xp=E.compas.pip.n>5||E.compas.pip.xp>69;R.txt=document.getElementById("modal").textContent;R.guarda=JSON.parse(JSON.stringify(E.compas));return R});
ok(c.npc&&c.xp,'el combate del juego lleva a los compañeros y les da experiencia');ok(/Pip sube al nivel 6/.test(c.txt),'la victoria dice quién sube: '+(c.txt.match(/Pip sube[^.]*/)||[''])[0]);
A.forEach(l=>console.log(l));errs.forEach(e=>console.log('FALLA error de página: '+e));await b.close();srv.close();process.exit(A.some(l=>l.startsWith('FALLA'))||errs.length?1:0)})();
