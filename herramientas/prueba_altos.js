// Prueba del progreso del nivel 21 al 50: evoluciones, equipo, materiales, recetas y remedios. Uso, desde la raíz del repo: node herramientas/prueba_altos.js
// Necesita Playwright. FOTOS=carpeta guarda capturas. Que cada evolución mejora sus cifras lo comprueba prueba_rangos.js; las victorias, simular_grupo.js 40 altos.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:process.env.FOTOS?2:1}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/Assertion/.test(m.text()))errs.push(m.text())});
p.setDefaultTimeout(8000);await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const A=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t);
 const nuevo=window.nuevoPJ=(clase,nivel,sub)=>{const pj=migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase,talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["car","car","car"]}));while(pj.nivel<nivel)ganarXP(pj,xpSubir(pj.nivel)-pj.xp);if(sub)asignarSubclase(pj,sub);return pj};
 // evoluciones
 const ids=Object.keys(EVO),cambia=ids.filter(id=>{const a=HAB[id],b=habRango(a,4);return["todos","grupo","prio","g","c","n","req","golpes"].some(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))});
 ok(!cambia.length,`${ids.length} evoluciones: ninguna cambia objetivo, prioridad ni recurso ${cambia}`);
 ok(new Set(ids.map(id=>EVO[id][0])).size===ids.length&&!ids.some(id=>Object.values(HAB).some(h=>h.nombre===EVO[id][0])),"nombres de evolución únicos");
 {const pj=nuevo("guerrero",24);pj.puntosHab=50;pj.hab.tajo=3;const a=gastarHab(pj,"tajo");ganarXP(pj,xpSubir(24)-pj.xp);pj.puntosHab=2;const c=gastarHab(pj,"tajo");pj.puntosHab=3;const d=gastarHab(pj,"tajo");
  ok(/nivel 25/.test(a)&&/puntos/.test(c)&&d===null&&pj.hab.tajo===4&&pj.puntosHab===0&&gastarHab(pj,"tajo")==="No disponible.","evolucionar pide rango III, nivel 25 y 3 puntos, y solo una vez");
  ok(nomRango(HAB.tajo,4)==="Tajo hondo"&&nomRango(HAB.tajo,3)===HAB.tajo.nombre+" III","el nombre cambia al evolucionar");
  ok(migrarPJ(JSON.parse(JSON.stringify(pj))).hab.tajo===4,"la evolución se guarda y se carga")}
 {const f=nivel=>{const pj=nuevo("guerrero",nivel);return pj.puntosHab+Object.values(pj.hab).reduce((s,r)=>s+[0,1,3,7][r],0)};const todo=c=>Object.keys(HAB).filter(id=>HAB[id].c===c&&!HAB[id].sub).length*10;ok(f(50)>f(20)&&f(50)>0,`puntos de habilidad ganados hasta el 20: ${f(20)}, hasta el 50: ${f(50)}; subir y evolucionar solo las de clase cuesta ${todo("guerrero")}`)}
 // criaturas: hasta el 20, como siempre; después, a la par
 const zona=Object.keys(ESPECIES).filter(e=>FICHA[e]&&!ESPECIES[e].jefe&&ESPECIES[e].nivel>=12&&ESPECIES[e].nivel<=20);
 ok(Object.keys(ESPECIES).filter(e=>FICHA[e]).every(e=>[1,12,20].every(n=>{const az=Math.random;Math.random=()=>.5;try{return JSON.stringify(crearMonstruoNivel(e,0,n))===JSON.stringify(crearMonstruo(e,0))}finally{Math.random=az}})),"hasta el nivel 20 ninguna criatura cambia");
 ok(zona.every(e=>{let u=0;for(let n=20;n<=50;n++){const N=crearMonstruoNivel(e,0,n).N;if(N<u||N>n||n>=30&&N!==n)return false;u=N}return true}),"del 21 al 50 suben sin saltos atrás, nunca por encima del jugador, y del 30 en adelante van a su nivel");
 ok(zona.every(e=>!crearMonstruoNivel(e,0,20).vet&&crearMonstruoNivel(e,0,35).vet===1),"veteranas: ninguna a nivel 20, completas a 35");
 ok(Object.keys(ESPECIES).filter(e=>FICHA[e]&&ESPECIES[e].jefe).every(e=>{const n=ESPECIES[e].nivel,a=crearMonstruoNivel(e,0,Math.min(20,n)),b=crearMonstruoNivel(e,0,n),c=crearMonstruoNivel(e,0,50);return!a.vet&&!b.vet&&a.N===n&&b.N===n&&c.vet===1&&c.N===50}),"jefes: igual para quien llega con su nivel o menos; a nivel 50 suben hasta el jugador");
 // botín
 const altos=new Set(TRAMOS_ALTOS.flatMap(t=>t.slice(2).map(x=>x[0]))),cae=(e,n)=>{const s=new Set();for(let i=0;i<300;i++)botin(crearMonstruoNivel(e,0,n)).items.forEach(it=>altos.has(it.id)&&s.add(it.id));return s};
 ok(zona.every(e=>!cae(e,20).size),"a nivel 20 no cae ningún material nuevo");
 ok(TRAMOS_ALTOS.every((t,i)=>{const s=new Set(zona.flatMap(e=>[...cae(e,[28,36,48][i])]));return t.slice(2).every(x=>s.has(x[0]))&&s.size===3}),"cada tramo suelta sus tres materiales y ningún otro");
 // recetas
 const nuevas=Object.keys(RECETAS).filter(id=>RECETAS[id].desde&&!RECETAS[id].da.unica), // las de jefe y legendarias (da.unica) las mira prueba_equipo_lugares.js
 ve=n=>{const pj=nuevo("guerrero",n);return["forja","alquimia"].flatMap(m=>ensenables(pj,m,()=>true)).filter(id=>nuevas.includes(id))};
 ok(nuevas.length===22&&nuevas.every(id=>{const r=RECETAS[id];return costeReceta(r)>=precioReceta(r)&&costeReceta(r)<=2*precioReceta(r)}),`${nuevas.length} recetas nuevas: precio ≤ coste ≤ 2×precio`);
 ok(!ve(22).length&&ve(23).length>0&&ve(50).length===22,`se enseñan por nivel: ${[22,23,33,43,50].map(n=>n+": "+ve(n).length).join(", ")}`);
 {const mal=[];nuevas.filter(id=>RECETAS[id].da.pieza).forEach(id=>[].concat(RECETAS[id].da.pieza).forEach(t=>{const it=piezaForjada(RECETAS[id],t,"normal",nuevo("guerrero",30),"");if(!it.nombre||/undefined/.test(it.nombre)||it.rareza!=="Raro"||!(valor(it)>0)||!it.atr)mal.push(id+" "+t)}));ok(!mal.length,"todas las piezas forjadas salen Raras, con nombre, atributo y precio "+mal)}
 // tiendas y remedios
 const venta=n=>{const pj=nuevo("guerrero",n);return Object.keys(TIENDAS).flatMap(t=>TIENDAS[t].vende(pj))};
 ok([25,30,35,40,45,50].every(n=>venta(n).some(it=>it.ranura==="arma"&&it.nivel>=n-1&&it.nivel<=n+2)),"en cada nivel del 25 al 50 hay equipo al día en la tienda");
 {const a=venta(20).map(x=>x.id),c=venta(40).map(x=>x.id);ok(!a.includes("pocion_mayor")&&["pocion_mayor","pocion_vieja","tonico_mana_mayor","tonico_ene_mayor"].every(x=>c.includes(x)),"los remedios mayores solo se venden a partir del nivel 23 (el viejo, del 38)")}
 {const nom=new Set();for(const t in NOMBRE_PIEZA)if(NOMBRE_PIEZA[t].length!==5||new Set(NOMBRE_PIEZA[t]).size!==5)nom.add(t);ok(!nom.size,"cada tipo de pieza tiene cinco nombres "+[...nom])}
 return A});
const ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),foto=async n=>process.env.FOTOS&&p.screenshot({path:`${process.env.FOTOS}/${n}.png`});
// en pantalla: evolucionar con el botón y usarla en combate
await p.evaluate(()=>empezarPartida(nuevoPJ("guerrero",30)));await p.waitForTimeout(500);
for(let i=0;i<20;i++){if(!await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return !!c}))break;await p.waitForTimeout(200)}
await p.evaluate(()=>{document.querySelectorAll('.cine').forEach(c=>c.remove());if(!document.querySelector('#capa').hidden)_dbg.cerrarModal();const pj=_dbg.E.pj;pj.hab.tajo=3;_dbg.abrirPanel("habilidades")});
await p.click('[data-k="h:tajo"]');const d1=await p.textContent('.hoja-detalle');ok(/Al evolucionar a «Tajo hondo»: .{8,}/.test(d1)&&/Pasa a costar 27 \(ahora 20\)/.test(d1)&&/Evolucionar · 3 puntos/.test(d1),"la ficha enseña qué gana: "+d1.replace(/\s+/g," "));await foto("altos-ficha");
await p.click('[data-arb="h:tajo"]');await p.waitForTimeout(150);await p.click('[data-k="h:tajo"]');const d2=await p.textContent('.hoja-detalle');ok(/^Tajo hondo ✦/.test(d2.trim())&&/Evolucionada/.test(d2),"el botón evoluciona");await foto("altos-hecha");
await p.evaluate(()=>{const D=_dbg;D.cerrarModal();const q=recursos(D.E.pj);D.E.pj.vida=q.vida;D.E.pj.energia=q.energia;D.iniciarCombate({tipo:"mon",esp:"osobuho",id:"x",x:0,y:0,n:1})});
await p.waitForFunction(()=>_dbg.CB&&!_dbg.CB.ocupado&&document.querySelector('[data-a="atacar"]'),null,{timeout:15000});
ok(/Tajo hondo/.test(await p.getAttribute('[data-h="tajo"]',"aria-label")),"en combate sale con su nombre nuevo");await p.hover('[data-h="tajo"]');await foto("altos-combate");
// red: lo que ve el invitado
{const r=await p.evaluate(()=>{const esp=Object.keys(ESPECIES).find(e=>FICHA[e]&&!ESPECIES[e].jefe&&ESPECIES[e].nivel>=12),m=crearMonstruoNivel(esp,0,40),r=N=>_dbg.remEnem({esp,N,v:9,vm:10}).N;return[m.N,r(m.N),r(),ESPECIES[esp].nivel]});ok(r[0]===40&&r[1]===40&&r[2]===r[3],"en red, el invitado ve la criatura con su nivel real (y sin el dato, con el de antes) "+r)}
console.log(A.join('\n'));if(errs.length)console.log('ERRORES',errs);await b.close();srv.close();process.exitCode=errs.length||A.some(x=>/^FALLA/.test(x))?1:0})();
