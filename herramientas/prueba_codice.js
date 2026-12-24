// Prueba de los códices del Valle (T39). Uso, desde la raíz del repo: node herramientas/prueba_codice.js [captura.png]
// Necesita Playwright. Sirve la carpeta en un puerto local, abre index.html y comprueba reglas, combate, botín y guardado.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='assert')errs.push(m.text())});
await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForTimeout(2500);
const out=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t);
 const nuevo=clase=>{const pj=crearPersonaje({nombre:"Prueba",raza:"humano",clase,talento:"Sueño Ligero",aspecto:{},personalidad:"",rasgos:[]});migrarPJ(pj);return pj};
 // datos
 ok(Object.keys(CODICES).length===10,"10 códices");
 const pts=c=>c.hojas.reduce((s,id)=>s+RAR_PTS[(CPAS[id]||HAB[id]).r],0);
 A.push("info: puntos para completar cada árbol: "+Object.entries(CODICES).map(([k,c])=>`${k} ${pts(c)}`).join(", "));
 ok(pts(CODICES.vigia)===18,"Vigía = 18 puntos (1+2+3 por rama, como en la Parte 2b)");
 ok(Object.values(CODICES).every(c=>c.hojas.every((id,i)=>(CPAS[id]||HAB[id]).r===["C","P",c.r][i%3])),"rarezas común / poco común / la del códice");
 ok(Object.keys(HAB).filter(id=>HAB[id].c==="codice").every(id=>habDesc(HAB[id]).length>3),"todas las activas tienen descripción");
 // vincular y aprender
 const pj=nuevo("guerrero");pj.nivel=6;pj.puntosHab=10;
 ok(vincularCodice(pj,"vigia",5)==="No llevas ese códice.","no vincula sin el objeto");
 aBolsa(pj,consumible("codice_vigia"));aBolsa(pj,consumible("codice_juncia"));
 ok(codicesEnBolsa(pj).join()==="vigia,juncia","ve los códices de la bolsa");
 ok(vincularCodice(pj,"vigia",5)===null&&pj.codice.id==="vigia"&&pj.codice.dia===5&&pj.codice.nivel===6,"vincula con fecha y nivel");
 ok(!pj.inventario.some(i=>i.id==="codice_vigia"),"el objeto se gasta");
 ok(vincularCodice(pj,"juncia",5)==="Ya tienes un códice vinculado.","solo uno, para siempre");
 ok(/Primero/.test(gastarCodice(pj,"cod_vigia_12")),"las hojas se abren en orden");
 ok(gastarCodice(pj,"cod_vigia_11")===null&&pj.hab.cod_vigia_11===1&&pj.puntosHab===9,"hoja común: 1 punto");
 ok(gastarCodice(pj,"cod_vigia_12")===null&&pj.puntosHab===7,"hoja poco común: 2 puntos");
 ok(gastarCodice(pj,"cod_vigia_13")===null&&pj.pas.cod_vigia_13===1&&pj.puntosHab===4,"hoja rara (pasiva): 3 puntos");
 ok(gastarCodice(pj,"cod_juncia_11")==="No disponible.","no aprende hojas de otro códice");
 const ramas=hojasArbol(pj),rc=ramas.find(r=>r.id==="codice");
 ok(rc.hojas.length===9&&rc.sub==="Juramento del Vigía"&&rc.hojas.filter(x=>x.estado==="tiene").length===3,"la rama Códice brota en el sauce");
 ok(!ramas.find(r=>r.id==="aprendidas").hojas.some(x=>x.id&&x.id.startsWith("cod_")),"las hojas del códice no salen en Aprendidas");
 // rasgo y combate
 ok(rzPJ(pj).enPie===1,"Último en pie entra en el rasgo");
 const C={pj:combatientePJ(pj,false),pjBase:pj.atr,enem:[crearMonstruo("lobo")],rangos:pj.hab,clase:pj.clase,inv:pj.inventario,best:()=>{}};
 C.pj.vida=1;const L=[];C.enem[0].a.fue*=50;golpe(C,C.enem[0],C.pj,{p:30,nombre:"x",nofalla:1},"fue","Cortante",t=>L.push(t),()=>.5);
 ok(C.pj.vida===1&&C.pj.usado.enPie===1,"Último en pie salva una vez");
 golpe(C,C.enem[0],C.pj,{p:30,nombre:"x",nofalla:1},"fue","Cortante",()=>{},()=>.5);ok(C.pj.vida<=0,"…y solo una vez por combate");
 const C2={pj:combatientePJ(pj,false),pjBase:pj.atr,enem:[crearMonstruo("trasgo")],rangos:pj.hab,clase:pj.clase,inv:pj.inventario,best:()=>{},ronda:1};
 C2.pj.ene=99;const ene0=C2.pj.ene;accionPJ(C2,{tipo:"hab",id:"cod_vigia_11",obj:0},()=>{},()=>0);
 ok(C2.pj.mods.some(m=>m.id==="Protección")&&C2.enem[0].estados.Provocado&&C2.pj.ene<ene0,"Postura del vigía: Protección + Provocado (segundo efecto)");
 // Precio en Vida (Fragmento) y atributo según el personaje
 const pb=nuevo("barbaro");pb.nivel=20;pb.puntosHab=40;aBolsa(pb,consumible("codice_piedra"));vincularCodice(pb,"piedra",1);
 ok(HAB.cod_piedra_11.atr==="fue"&&HAB.cod_piedra_11.g==="ene","Fragmento con un bárbaro: pega con Fuerza y gasta Energía");
 ["cod_piedra_31","cod_piedra_32","cod_piedra_33"].forEach(id=>gastarCodice(pb,id));
 const C3={pj:combatientePJ(pb,false),pjBase:pb.atr,enem:[crearMonstruo("trasgo")],rangos:pb.hab,clase:pb.clase,inv:pb.inventario,best:()=>{},ronda:1};
 C3.enem[0].vida=C3.enem[0].vidaMax=99999;C3.pj.ene=999;const v0=C3.pj.vida;accionPJ(C3,{tipo:"hab",id:"cod_piedra_33",obj:0},()=>{},()=>.5);
 ok(v0-C3.pj.vida===Math.round(C3.pj.vidaMax*.25),"El precio cobra el 25 % de la Vida máxima");
 C3.pj.vida=3;accionPJ(C3,{tipo:"hab",id:"cod_piedra_33",obj:0},()=>{},()=>.5);ok(C3.pj.vida===1,"…pero nunca te mata");
 // herrería
 const pf=nuevo("guerrero");pf.puntosHab=20;aBolsa(pf,consumible("codice_forja"));vincularCodice(pf,"forja",1);const e0=extraPrueba(pf,"forja");
 ["cod_forja_11","cod_forja_12","cod_forja_13"].forEach(id=>gastarCodice(pf,id));
 ok(Math.abs(extraPrueba(pf,"forja")-e0-30)<1e-9&&forjaCodice(pf,"cocina")===0,"rama Yunque: +30 a la Herrería y nada en otras mesas");
 // botín
 const bt=botin(crearMonstruo("grukk"),()=>.5);ok(bt.items.some(i=>i.id==="codice_vigia"),"Grukk suelta el Juramento del Vigía");
 ok(["juncia","corteza","engendro"].every(e=>botin(crearMonstruo(e),()=>.5).items.some(i=>OBJ[i.id]&&OBJ[i.id].codice)),"Juncia, Corteza y el Engendro sueltan su códice");
 ok(!botin(crearMonstruo("contrabandista"),()=>.5).items.some(i=>i.id==="codice_contrabandista")&&botin(crearMonstruo("contrabandista"),()=>.05).items.some(i=>i.id==="codice_contrabandista"),"contrabandista: 10 %");
 ok(["urga_garra","brokk_notas","remedios_cronica"].every(id=>HISTORIAS.find(h=>h.id===id)),"3 regalos de confianza en las historias");
 return A});
// partida real: empezar, vincular desde la pestaña Habilidades, guardar y recargar
console.log(out.join('\n'));out.length=0;
const flujo=await p.evaluate(async()=>{const A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t);
 const pj=crearPersonaje({nombre:"Ilda",raza:"humano",clase:"custodio",talento:"Sueño Ligero",aspecto:{},personalidad:"",rasgos:[]});pj.nivel=8;pj.puntosHab=8;
 window.empezarPartida(pj);await new Promise(r=>setTimeout(r,800));const v=window.vivo();v.pj.inventario.push(consumible("codice_vigia"));
 window._dbg.cerrarModal();window._dbg.abrirPanel("habilidades");await new Promise(r=>setTimeout(r,300));if(!document.querySelector('.rama-codice'))return[...A,"FALLA no se abre el panel: "+document.body.innerText.slice(0,300)];
 document.querySelector('.rama-codice .hoja-h').click();await new Promise(r=>setTimeout(r,100));
 const bv=document.querySelector('[data-vinc="vigia"]');ok(!!bv,"botón Vincular en la rama dormida");bv.click();bv.click();await new Promise(r=>setTimeout(r,300));
 ok(window.vivo().pj.codice&&window.vivo().pj.codice.id==="vigia","vincula desde la pestaña");
 document.querySelector('[data-k="c:cod_vigia_11"]').click();await new Promise(r=>setTimeout(r,100));const b1=document.querySelector('[data-arb="c:cod_vigia_11"]');if(b1)b1.click();await new Promise(r=>setTimeout(r,200));
 ok(window.vivo().pj.hab.cod_vigia_11===1,"aprende una hoja con el botón");
 const g=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith("vado_p_"))||"vado_partida_v1"));
 ok(g&&g.pj.codice&&g.pj.codice.id==="vigia"&&g.pj.hab.cod_vigia_11===1,"queda en la partida guardada");
 document.querySelector('[data-k="c:cod_vigia_12"]').click();return A});
out.push(...flujo);
if(process.argv[2]){await p.evaluate(()=>document.querySelectorAll('.tt-caja').forEach(e=>e.parentElement.remove()));for(let i=0;i<4;i++){const sal=await p.$('button:has-text("Saltar"), button:has-text("Comenzar")');if(!sal)break;await sal.click();await p.waitForTimeout(1200)}
 await p.evaluate(()=>{window._dbg.cerrarModal();if(!document.querySelector('.rama-codice'))window._dbg.abrirPanel("habilidades");const h=document.querySelector('[data-k="c:cod_vigia_12"]');if(h)h.click()});await p.waitForTimeout(300);await p.screenshot({path:process.argv[2]})}
await b.close();srv.close();
console.log(out.join('\n'));if(errs.length)console.log('ERRORES:\n'+errs.join('\n'));
process.exit(out.some(l=>l.startsWith('FALLA'))||errs.length?1:0)})();
