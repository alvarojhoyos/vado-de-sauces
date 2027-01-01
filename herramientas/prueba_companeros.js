// Prueba de cómo se unen los compañeros. Uso, desde la raíz del repo: node herramientas/prueba_companeros.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=hornalba`);await p.waitForFunction(()=>window._dbg&&typeof empezarPartida==="function");
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}))});
await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const E=_dbg.E,R={},$=i=>document.getElementById(i),enGrupo=id=>(E.grupo||[]).includes(id),txt=()=>$("modal").textContent,botones=()=>[...document.querySelectorAll("#opc button")].map(x=>x.textContent),
  pulsa=t=>{const b=[...document.querySelectorAll("#opc button")].find(x=>x.textContent.includes(t));b&&b.click();return!!b},
  abre=id=>{_dbg.cerrarModal();if(!_dbg.ents.some(e=>e.id===id))_dbg.ents.push({tipo:"npc",id,x:1,y:1,px:0,py:0,dir:"abajo",ruta:[]});_dbg.hablarCon(id)};
 E.pj.nivel=10;E.grupo=[];E.grupoDia=undefined;_dbg.pasar(24*60);R.solos=E.grupo.length;
 abre("greta");R.sinInvitar=!botones().some(t=>/acompañarme|venir conmigo/i.test(t));
 $("cerrar").click();R.propone=/te detiene/.test(txt())&&botones().includes("Ven conmigo")&&!enGrupo("greta");
 pulsa("Ahora no");R.no=!enGrupo("greta");R.pendiente=botones().findIndex(t=>/venir conmigo/.test(t));R.n=botones().length;
 $("cerrar").click();R.cierra=$("capa").hidden;
 abre("greta");pulsa("venir conmigo");pulsa("Ven conmigo");R.une=enGrupo("greta")&&E.histGrupo===1;
 // relación: sin confianza no se ofrece; con ella, sí
 E.grupo=[];E.grupoSalio={};abre("tino");E.relaciones.tino.confianza=0;$("cerrar").click();R.frio=$("capa").hidden;
 abre("tino");E.relaciones.tino.confianza=5;$("cerrar").click();R.rel=!$("capa").hidden&&pulsa("Ven conmigo")&&enGrupo("tino");
 E.grupo=[];E.grupoPropuso={};E.pj.nivel=1;abre("tino");$("cerrar").click();R.nivel1=$("capa").hidden;
 // en el grupo: botones rojos fijos, sin «Sobre nuestro viaje»
 const rojos=()=>[...document.querySelectorAll("#serv button")].map(x=>x.textContent),rojo=t=>[...document.querySelectorAll("#serv button")].find(x=>x.textContent===t).click();
 E.pj.nivel=10;E.grupo=["greta"];abre("greta");R.rojos=["Ver su perfil","Ofrecerle equipo","Aquí nos separamos"].every(t=>rojos().includes(t));
 pulsa("¿Qué tal todo?");R.siguen=rojos().includes("Ver su perfil")&&!botones().some(t=>/viaje|perfil|equipo/i.test(t));
 rojo("Aquí nos separamos");R.fuera=!enGrupo("greta")&&!rojos().includes("Ver su perfil");
 abre("greta");R.sin=!rojos().includes("Ofrecerle equipo");
 return R});
ok(r.solos===0,'a nivel 10 nadie entra solo en el grupo');ok(r.sinInvitar,'no hay botón para invitar');ok(r.propone,'al despedirte lo propone y pide respuesta');
ok(r.no&&r.cierra,'«Ahora no» no une y la segunda despedida cierra');ok(r.pendiente>=0&&r.n<=3,'queda a la vista, entre tres como máximo ('+r.pendiente+' de '+r.n+')');ok(r.une,'aceptando se une');
ok(r.frio,'sin confianza no se ofrece');ok(r.rel,'con confianza se ofrece');ok(r.nivel1,'a nivel 1 no se ofrece');
ok(r.rojos,'en el grupo, perfil, equipo y separarse son botones rojos');ok(r.siguen,'siguen a la vista al responder y no se repiten en las respuestas');ok(r.fuera&&r.sin,'al separarse desaparecen');
// solo y a nivel 5, el compañero de tu historia viene a buscarte sin que le hables
await p.evaluate(()=>{const D=_dbg,E=D.E;D.cerrarModal();delete E.antesDelRito;delete E.histGrupo;E.gremio=1;E.casaDicha=1;E.guia=null;E.pj.nivel=5;E.grupo=[];E.grupoPropuso={};E.relaciones={};E.visitas={};E.min=12*60-HORA_INICIO;D.entrarMapa(ALDEA.centro,...MAPAS[ALDEA.centro].inicio)});
const viene=await p.waitForFunction(()=>/viene a buscarte: lleva/.test(document.getElementById('modal').textContent),null,{timeout:30000}).then(()=>p.evaluate(()=>{const b=[...document.querySelectorAll('#opc button')].find(x=>x.textContent.includes('Ven conmigo'));b&&b.click();return(_dbg.E.grupo||[]).includes("greta")}),()=>false);
ok(viene,'a nivel 5 tu compañero de historia viene andando y se une si aceptas');
A.forEach(l=>console.log(l));errs.forEach(e=>console.log('FALLA error de página: '+e));await b.close();srv.close();process.exit(A.some(l=>l.startsWith('FALLA'))||errs.length?1:0)})();
