// Nombres de objetos y dibujos de los encargos. Uso, desde la raíz: node herramientas/prueba_nombres.js [carpeta para capturas]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),capt=process.argv[2],tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:2}),errs=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));
const foto=async n=>{if(capt)await p.screenshot({path:path.join(capt,n+'.png')})};
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);
await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:15000});await p.evaluate(()=>Promise.all([window.ARTE_PRONTO,window.ARTE_TARDE]));
const out=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),nuevo=()=>crearPersonaje({nombre:"Prueba",raza:"humano",clase:"guerrero",talento:"",aspecto:{},personalidad:"",rasgos:[]});
 const ids=[...new Set([...bibMateriales(),...Object.keys(OBJ)])],dib=new Set(Object.keys(ARTE).filter(k=>k.startsWith("icono_")).map(k=>k.slice(6))),its=ids.map(id=>itemBib(id));
 const malos=its.filter(i=>dib.has(i.nombre)||i.nombre[0]!==i.nombre[0].toUpperCase());ok(!malos.length,`${ids.length} objetos y ninguno con nombre de dibujo ${malos.map(i=>i.id)}`);
 const rep=its.map(i=>i.nombre).filter((n,i,l)=>l.indexOf(n)!==i);ok(!rep.length,"ningún nombre repetido "+rep);
 A.push("info: sin icono propio: "+its.filter(i=>!dib.has(i.id)).map(i=>`${i.nombre} (${i.tipo}${dib.has(i.tipo)?"":", por código"})`).join(", "));
 A.push("info: monstruos sin dibujo: "+(Object.keys(ESPECIES).filter(e=>!ARTE[e+"_frente_0"]&&!ARTE[e+"_lado_0"]).join(", ")||"ninguno"));
 // partida vieja: todo con el nombre malo
 const pj=nuevo();pj.inventario=ids.filter(id=>!OBJ[id]).slice(0,40).map(id=>({...itemBib(id,3),nombre:"frasco"}));const n0=JSON.stringify(pj.inventario.map(i=>[i.id,i.n]));
 migrarPJ(pj);ok(pj.inventario.filter(i=>i.id).every(i=>i.nombre===itemBib(i.id).nombre),"la bolsa vieja recupera los nombres");ok(JSON.stringify(pj.inventario.filter(i=>i.id).map(i=>[i.id,i.n]))===n0,"no cambia ids ni cantidades");
 let n=0,mal=[];for(const r of Object.values(RECETAS))if(!r.da.unica&&NOMBRE_MALO[r.da.clave])for(const tipo of r.da.pieza)for(const cal of["defectuoso","normal","logrado"])for(const propio of["","Mi tesoro"]){
  const bien=piezaForjada(r,tipo,cal,pj,propio),b=itemBib(r.da.clave).nombre.toLowerCase(),w=NOMBRE_MALO[r.da.clave],v={...bien,nombre:propio||bien.nombre.replace(b,w),d:bien.d.replace(b,w)},q={...nuevo(),equipo:{},inventario:[v]};
  repararNombres(q);n++;if(JSON.stringify(q.inventario[0])!==JSON.stringify(bien))mal.push(r.da.clave+tipo+cal+q.inventario[0].nombre)}
 ok(n&&!mal.length,`${n} piezas forjadas viejas quedan como nuevas ${mal.slice(0,5)}`);
 const e={...nuevo(),inventario:[]};e.equipo={cuerpo:{nombre:"Túnica de hierba",tipo:"tela",ranura:"cuerpo",rareza:"Común",nivel:9,forjada:1,d:"Hecha por X con hierba"}};repararNombres(e);ok(e.equipo.cuerpo.nombre==="Túnica de trenza de junco",e.equipo.cuerpo.nombre+" (equipada)");
 return A});
// menús: todos los encargos en el tablón y en el diario
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:"humano",clase:"guerrero",talento:"",aspecto:{},personalidad:"",rasgos:[]}))});await p.waitForTimeout(800);
const mirar=(sel,cap)=>p.evaluate(([sel])=>{const A=[],l=[...document.querySelectorAll(sel)];l.forEach(d=>{const t=d.querySelector("b").textContent,m=MISIONES.find(x=>x.titulo===t);if(!m)return;
  const pinta=c=>c&&c.dataset.ok&&c.getContext("2d").getImageData(0,0,64,64).data.some(x=>x),mon=pinta(d.querySelector("[data-mon]")),obj=pinta(d.querySelector("[data-obj]")),suelta=m.entrega&&FICHA_DE(m.entrega);
  if((m.esp||suelta)&&!mon)A.push(t+": falta monstruo");if(m.entrega&&!obj)A.push(t+": falta objeto");if(m.entrega&&!d.textContent.includes(itemBib(m.entrega).nombre))A.push(t+": falta nombre")});return[l.length,A]},[sel]);
await p.evaluate(()=>{const E=window._dbg.E;E.gremio=true;E.guia=null;E.pj.inventario=["savia","baba_verde","musgo_viejo","alga_podrida","trenza_junco","semilla_driade","seda","plumon","frasco","craneo_pez"].map(id=>itemBib(id,2));document.querySelectorAll(".cine").forEach(c=>c.remove());
 const f=window._dbg.abrirMisiones;f();E.misiones.tablon=MISIONES.map(m=>({id:m.id,desde:0,hasta:1e9}));f()});
await p.waitForTimeout(600);let r=await mirar("#modal .mision");out.push((r[0]>=45&&!r[1].length?"OK  ":"FALLA ")+`tablón: ${r[0]} encargos ${r[1]}`);
await p.evaluate(()=>{const s=[...document.querySelectorAll("#modal .mision")].find(d=>/Savia/.test(d.textContent));s&&s.scrollIntoView({block:"center"})});await foto("tablon");
await p.evaluate(()=>{const D=window._dbg,E=D.E;D.cerrarModal();for(const m of MISIONES)E.misiones.activas[m.id]=0;(E.encargos=E.encargos||[]).push({id:"h1",npc:"remedios",titulo:"El anillo de Anselmo",objetivo:"Trae un anillo herrumbroso.",K:2,nivel:5,tipo:"entregar",entrega:"anillo_herrumbre",n:1,prog:0,dia:0})});
await p.keyboard.press("j");await p.waitForTimeout(600);r=await mirar("#contenido .encargo");out.push((r[0]>=46&&!r[1].length?"OK  ":"FALLA ")+`diario: ${r[0]} encargos ${r[1]}`);
out.push(((await p.evaluate(()=>{const d=[...document.querySelectorAll("#contenido .encargo")].find(d=>/Anselmo/.test(d.textContent));d.scrollIntoView({block:"center"});return!!d.querySelector('[data-mon="ahogado"][data-ok]')&&!!d.querySelector("[data-obj][data-ok]")}))?"OK  ":"FALLA ")+"encargo de Doña Remedios con ahogado y anillo");await foto("diario");
await p.keyboard.press("i");await p.waitForTimeout(400);await p.click('[data-b="0"]');await p.waitForTimeout(300);out.push(((await p.textContent("#detalle h3")).startsWith("Savia ambarina")?"OK  ":"FALLA ")+"inventario: Savia ambarina");await foto("inventario");
out.forEach(l=>console.log(l));if(errs.length)console.log('Errores de página:',errs);const mal=out.filter(l=>l.startsWith('FALLA')).length+errs.length;console.log(mal?`${mal} fallos`:'Todo bien');await b.close();srv.close();process.exit(mal?1:0)})();
