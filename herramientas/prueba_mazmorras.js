// Prueba de los lugares especiales (mazmorras.js y lugares/*.js): se recorren andando, llaves, secuencias, cofres, saberes, sucesos, partidas viejas, red, Editor y Admin.
// Uso, desde la raíz del repo: node herramientas/prueba_mazmorras.js   (FOTOS=carpeta guarda capturas)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(l,t)=>A.push(l.length?'FALLA '+t+': '+l.join('; '):'OK    '+t),T={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:process.env.FOTOS?2:1}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));p.on('console',m=>/mazmorras:/.test(m.text())&&errs.push(m.text()));
const url=`http://localhost:${srv.address().port}/index.html`;
await p.addInitScript(()=>{if(!sessionStorage.getItem('ya')){sessionStorage.setItem('ya','1');sessionStorage.setItem('vado_sin_titulo','1');sessionStorage.setItem('vado_aldea','vado_de_sauces')}});
await p.goto(url);await p.waitForFunction(()=>window._dbg&&window.empezarPartida);
await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:"humano",clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
for(let i=0;i<30&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(100);
const R=await p.evaluate(()=>{const D=_dbg,E=D.E,r={datos:[],andar:[],llaves:[],sec:[],cofres:[],saber:[],suceso:[],vieja:[],nivel:[],editor:[]};
 const suelo=(id,x,y)=>{const m=MAPAS[id],v=new Set([x+","+y]),c=[[x,y]];while(c.length){const[a,b]=c.pop();for(const[i,j]of[[a+1,b],[a-1,b],[a,b+1],[a,b-1]])if(i>=0&&j>=0&&i<m.w&&j<m.h&&!m.solido[j][i]&&!v.has(i+","+j)){v.add(i+","+j);c.push([i,j])}}return v};
 const junto=(v,x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>v.has((x+i)+","+(y+j))),objDe=(m,k)=>MAPAS[m].objs.find(o=>o.usar===k);
 const cierra=()=>{for(let i=0;i<4;i++)D.cerrarModal()},texto=()=>document.querySelector("#modal").textContent+" "+document.querySelector("#aviso").textContent;
 const usar=(L,id)=>{const u=L.usos[id],o=objDe(u.mapa,`mz:${L.id}:${id}`);cierra();D.usarZona(o);const t=texto();cierra();return t};
 E.hist=E.hist||{};E.hist.flags=E.hist.flags||{};const limpia=()=>{delete E.mazm;E.vencidos=[];for(const k in E.hist.flags)if(k.startsWith("mz_"))delete E.hist.flags[k];E.pj.inventario=[]};
 const N=/nivel(es)?\s*\d|\bnv\.?\s*\d/i,rep=l=>l.filter((x,i)=>l.indexOf(x)!==i);
 // el nombre de un material tiene que ser único por id en todo el juego
 r.datos.push(...rep(Object.values(FICHA).flatMap(F=>(F.mat||[]).filter(Boolean).map(m=>m[0]))).filter(id=>new Set(Object.values(FICHA).flatMap(F=>(F.mat||[]).filter(m=>m&&m[0]===id).map(m=>m[1]))).size>1).map(x=>"material repetido "+x));
 for(const L of Object.values(LUGARES)){const F=E.hist.flags,ext=L.entrada,pasos=Object.keys(L.usos),f=id=>`mz_${L.id}_${id}`;limpia();
  // ---- datos ----
  if(aldeaDeMapa(L.mapas[0])!==L.de)r.datos.push(L.id+" no cuelga de su comarca");
  for(const m of L.mapas)for(const s of MAPAS[m].spawns||[])if(!ESPECIES[s.especie]||!FICHA[s.especie]||!GRUPO[s.especie]||!TAM[s.especie])r.datos.push("faltan datos de "+s.especie);
  for(const id of pasos){const u=L.usos[id];if(!objDe(u.mapa,`mz:${L.id}:${id}`))r.datos.push(id+" sin objeto");(u.da||[]).forEach(([x])=>OBJ[x]||r.datos.push(id+" da "+x))}
  if(!HAB[L.leccion.id])r.datos.push("lección sin habilidad");
  if(!L.mapas.some(m=>MAPAS[m].objs.some(o=>o.usar==="pescar"))||!Object.values(PECES).some(x=>x))r.datos.push(L.id+" sin pesca");
  // ---- nada antes de entrar dice el nivel ----
  usarAldea(L.de);E.zonas=(E.zonas||[]).filter(z=>z!==L.id);[ext.texto,...mazmorraRumores(E),...Object.values(L.descripcion),continenteHTML(E.zonas,L.de),mazmorraHTML(E)].forEach(t=>N.test(t)&&r.nivel.push(t.slice(0,80)));
  if(!mazmorraRumores(E).length)r.nivel.push(L.id+" sin rumores");if(continenteHTML(E.zonas,L.de).includes(L.nombre)||mazmorraHTML(E).includes(L.nombre))r.nivel.push(L.id+" sale en el mapa antes de visitarlo");
  // ---- recorrido a pie, con las llaves en su orden ----
  const cent=ALDEAS[L.de].centro;{const m=ext.mapa;D.entrarMapa(m,...MAPAS[m].inicio);const v=suelo(m,...MAPAS[m].inicio),s=MAPAS[m].salidas.find(s=>s.destino===ext.a);if(!s||!v.has(s.x+","+s.y))r.andar.push("no se llega a la boca en "+m);
   MAPAS[m].salidas.forEach(s=>v.has(s.x+","+s.y)||r.andar.push(`${m}: salida a ${s.destino} cortada`))}
  let [x,y]=ext.llegada;const vistos=new Set(),abre=id=>{const u=L.usos[id];if(u.clase==="llave")usar(L,id);else if(u.clase==="paso"&&!F[f(u.sec)])L.secuencias[u.sec].orden.forEach(k=>usar(L,k))};
  L.mapas.forEach((m,i)=>{D.entrarMapa(m,x,y);if(MAPAS[m].solido[y][x])r.andar.push(m+": se llega a un sólido");
   const sig=L.mapas[i+1],puerta=(L.puertas||[]).find(p=>p.mapa===m&&p.a===sig),sal=MAPAS[m].salidas.find(s=>s.destino===sig);if(puerta&&!sal.cerrada)r.llaves.push(m+": la puerta está abierta de entrada");
   let v=suelo(m,x,y);const mios=pasos.filter(k=>L.usos[k].mapa===m),al=k=>{const o=objDe(m,`mz:${L.id}:${k}`);return[[o.x,o.y],...(o.solido||[])].some(([a,b])=>junto(v,a,b)||v.has(a+","+b))};
   for(const k of mios.filter(k=>["llave","paso"].includes(L.usos[k].clase)))al(k)?vistos.add(k):r.andar.push(`${m}: ${k} no se alcanza antes de abrir`);
   const con=(L.suelos||[]).filter(c=>c.mapa===m);if(con.length&&sal&&v.has(sal.x+","+sal.y))r.llaves.push(m+": se pasa sin la palanca");
   mios.filter(k=>["llave","paso"].includes(L.usos[k].clase)).forEach(abre);D.entrarMapa(m,x,y);v=suelo(m,x,y);
   for(const k of mios)al(k)||r.andar.push(`${m}: ${k} no se alcanza`);
   for(const s of MAPAS[m].salidas)if(!Array.from({length:s.w*s.h},(_,q)=>[s.x+q%s.w,s.y+(q/s.w|0)]).some(([a,b])=>v.has(a+","+b)))r.andar.push(`${m}: salida a ${s.destino} cortada`);
   for(const s of MAPAS[m].spawns||[]){let n=0;for(let b=s.area[1];b<=s.area[3];b++)for(let a=s.area[0];a<=s.area[2];a++)n+=v.has(a+","+b);if(n<s.n)r.andar.push(`${m}: ${s.especie} no tiene sitio`)}
   for(const o of MAPAS[m].objs.filter(o=>o.usar==="pescar"||sucesoPor(o.usar)))if(![[o.x,o.y],...(o.solido||[])].some(([a,b])=>junto(v,a,b)))r.andar.push(`${m}: ${o.tipo} no se alcanza`);
   if(puerta&&sal.cerrada)r.llaves.push(m+": la puerta sigue cerrada");if(sal)[x,y]=sal.llegada});
  // vuelta: cada salida deja en suelo libre
  for(const m of L.mapas)for(const s of MAPAS[m].salidas){D.entrarMapa(s.destino,...s.llegada);const q=D.mapa;if(q.solido[s.llegada[1]][s.llegada[0]])r.andar.push(`${m}: la salida a ${s.destino} deja en un sólido`);if(q.salidas.some(z=>s.llegada[0]>=z.x&&s.llegada[0]<z.x+z.w&&s.llegada[1]>=z.y&&s.llegada[1]<z.y+z.h))r.andar.push(`${m}: se llega a ${s.destino} encima de otra salida`)}
  // ---- secuencias: mal quita Vida sin matar, y vuelve a empezar ----
  for(const s in L.secuencias||{}){const S=L.secuencias[s];D.entrarMapa(L.usos[S.orden[0]].mapa,...MAPAS[L.usos[S.orden[0]].mapa].inicio);delete F[f(s)];E.pj.vida=recursos(E.pj).vida;const v=E.pj.vida;usar(L,S.orden[0]);usar(L,S.orden[2]);if(E.pj.vida>=v)r.sec.push(s+": fallar no cuesta");
   usar(L,S.orden[1]);usar(L,S.orden[2]);if(F[f(s)])r.sec.push(s+": se abre sin empezar de cero");E.pj.vida=1;usar(L,S.orden[1]);if(E.pj.vida<1)r.sec.push(s+": mata");S.orden.forEach(k=>usar(L,k));if(!F[f(s)])r.sec.push(s+": en orden no se abre")}
  // ---- cofres: bolsa llena, una vez, el del jefe espera, y otro personaje abre el suyo ----
  limpia();for(const k of pasos.filter(k=>L.usos[k].clase==="cofre")){const u=L.usos[k],mia=()=>E.mazm&&E.mazm.c&&E.mazm.c[L.id+":"+k];
   if((u.pide||[]).length){usar(L,k);if(mia())r.cofres.push(k+" se abre con el jefe en pie");E.vencidos=[L.jefe]}
   E.pj.inventario=Array.from({length:BOLSA_MAX},(_,i)=>({id:"x"+i,n:1}));const c0=E.pj.cobre;usar(L,k);if(((u.da||[]).length||u.pieza)&&(mia()||E.pj.cobre!==c0))r.cofres.push(k+" se vacía con la bolsa llena");
   E.pj.inventario=[];if(!mia()){usar(L,k)}if(!mia()||E.pj.cobre!==c0+(u.cobre||0)||E.pj.inventario.length!==(u.da||[]).length+(u.pieza?1:0)+(u.unicas||[]).length)r.cofres.push(k+" no da lo suyo");
   const n=E.pj.inventario.length,c1=E.pj.cobre;usar(L,k);if(E.pj.cobre!==c1||E.pj.inventario.length!==n)r.cofres.push(k+" se abre dos veces");
   const mz=E.mazm;E.mazm=undefined;E.pj.inventario=[];usar(L,k);if(!mia())r.cofres.push(k+": otro personaje no puede abrir el suyo");E.mazm=mz}
  for(const c of Object.keys(CLASES)){const pj=crearPersonaje({nombre:c,raza:"humano",clase:c,talento:"",aspecto:{},personalidad:"",rasgos:[]});for(const u of Object.values(L.usos))if(u.pieza){const it=UTIL_LUGAR.premio(u.pieza,pj);if(!it||!it.nombre||/undefined/.test(it.nombre))r.cofres.push("premio malo para "+c)}}
  // ---- saberes: al leer el último, la habilidad ----
  const S=UTIL_LUGAR.saberes(L);delete E.pj.hab[L.leccion.id];S.forEach((k,i)=>{usar(L,k);if(!!E.pj.hab[L.leccion.id]!==(i===S.length-1))r.saber.push(`${k}: lección a destiempo`)});if(!habilidadesDe(E.pj).includes(L.leccion.id))r.saber.push(L.leccion.id+" no sale en el combate");
  // ---- visitado: sale en el mapa, sin nivel ----
  usarAldea(L.de);E.zonas.push(L.id);if(!continenteHTML(E.zonas,L.de).includes(`data-lugar="${L.id}"`)||!mazmorraHTML(E).includes(L.nombre))r.nivel.push(L.id+" visitado no sale en el mapa");if(N.test(mazmorraHTML(E)))r.nivel.push("el mapa dice el nivel");
  // ---- suceso: solo con el jefe vencido; cada opción deja su marca ----
  for(const s of L.sucesos||[]){const st=v=>({...D.histEstado(),vencido:e=>v&&e===L.jefe});for(const v of[0,1]){E.vencidos=v?[L.jefe]:[];if(!!s.si(D.histEstado())!==!!v)r.suceso.push(`${s.id}: ${v?"no se abre":"se abre antes de tiempo"}`)}
   s.op.forEach(([t,e])=>{if(e.mundo&&!MUNDO[e.mundo])r.suceso.push(s.id+": consecuencia sin texto");if(!s.despues.some(d=>d[0]===e.flag))r.suceso.push(`${s.id}: «${t}» sin eco`)})}
  // ---- partida vieja, sin nada de esto ----
  limpia();delete E.mazm;const v=prepararPartidaVieja(E);try{mazmorraHTML(v);mazmorraRumores(v);L.mapas.forEach(m=>MAPAS[m].objs.forEach(o=>mazmorraPend(v,o)))}catch(e){r.vieja.push(e.message)}
  D.entrarMapa(L.mapas[0],...ext.llegada);
  // ---- Editor de mapas: reaplicar no duplica ni pierde ----
  const cuenta=()=>L.mapas.concat(ext.mapa).map(m=>MAPAS[m].objs.filter(o=>/^mz:/.test(o.usar||"")).length+"/"+MAPAS[m].salidas.length).join();const a=cuenta();decorarMapas();decorarMapas();if(cuenta()!==a)r.editor.push(`${L.id}: ${a} pasa a ${cuenta()}`);
  const m0=pasos.map(k=>L.usos[k].mapa)[0];MAPAS[m0].objs.forEach(o=>{if(/^mz:/.test(o.usar||"")){delete o.usar;delete o.texto}});decorarMapas();if(cuenta()!==a)r.editor.push(L.id+": un mapa del Editor pierde sus usos")}
 function prepararPartidaVieja(E){const g=JSON.parse(JSON.stringify(E));delete g.mazm;delete g.zonas;delete g.vencidos;delete g.hist;return g}
 for(const e of["cierzo","llavero"])if(!BOTIN_CODICE[e]&&!JSON.stringify(BOTIN_CODICE).includes(e))r.datos.push(e+" no suelta códice");
 return r});
ok(R.datos,'datos: comarca, criaturas, objetos, pesca, códices y materiales');ok(R.andar,'todo se alcanza andando y se puede volver');ok(R.llaves,'puertas y lava: cerradas sin la llave, abiertas con ella');ok(R.sec,'secuencias: fallar cuesta Vida sin matar y se empieza de cero');
ok(R.cofres,'cofres: bolsa llena, una vez por personaje, el del jefe espera');ok(R.saber,'saberes: la habilidad llega con el último');ok(R.nivel,'el nivel no se dice en ningún sitio y el lugar no sale en el mapa hasta visitarlo');ok(R.suceso,'sucesos: con el jefe vencido y con eco');ok(R.vieja,'partidas de antes');ok(R.editor,'mapas cambiados con el Editor');
// red: la palanca, la secuencia y el jefe de otro jugador valen aquí; sus cofres y saberes, no
ok(await p.evaluate(()=>{const D=_dbg,E=D.E,m=[],pasa=(a,b)=>MAPAS[a].salidas.find(s=>s.destino===b);for(let i=0;i<4;i++)D.cerrarModal();delete E.mazm;E.vencidos=[];for(const k in E.hist.flags)if(k.startsWith("mz_"))delete E.hist.flags[k];
 E.multi={jid:"yo",codigo:"ABCD",miembros:[{jid:"yo",nombre:"Yo"},{jid:"otro",nombre:"Ana"}]};D.entrarMapa("ol_2",19,17);if(!D.mapa.solido[13][19])m.push("la lava ya está fría");
 D.mundoMsg({de:"otro",v:[["llavero","otro"]],f:[["mz_oncellaves_fuelle","otro"],["mz_oncellaves_llave_pan","otro"],["mz_oncellaves_llave_hierro","otro"],["mz_oncellaves_llave_libro","otro"],["mz_torre_calma_veletas","otro"]],m:[],h:[],z:[],d:[],c:[]});
 if(D.mapa.solido[13][19])m.push("la lava sigue para mí");if(pasa("ol_1","ol_2").cerrada||pasa("tv_3","tv_4").cerrada)m.push("puerta cerrada para mí");if(D.ents.some(e=>e.esp==="llavero"))m.push("el jefe sigue");
 const c=E.pj.cobre;E.pj.inventario=[];D.usarZona(MAPAS.ol_3.objs.find(o=>o.usar==="mz:oncellaves:cofre_llaves"));if(E.pj.cobre<=c)m.push("no puedo abrir mi cofre");D.cerrarModal();delete E.multi;return m}),'en red: lo abierto por otro vale para todos y cada uno tiene su cofre');
// guardar y volver a cargar
const g=await p.evaluate(async()=>{const D=_dbg,L=LUGARES.oncellaves;D.E.hist.flags.mz_oncellaves_fuelle=1;D.E.mazm={c:{"oncellaves:cofre_fragua":1},s:{},q:{}};D.entrarMapa("ol_2",20,20);return localStorage.getItem("vado_partida_v1").includes("cofre_fragua")});
await p.evaluate(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.reload();await p.waitForFunction(()=>window._dbg&&_dbg.mapa);
ok(await p.evaluate(g=>{const m=[];if(!g)m.push("no se guarda");if(_dbg.E.mapa!=="ol_2")m.push("no carga dentro");if(MAPAS.ol_2.suelo[13][19]!=="roca")m.push("la lava vuelve");if(!_dbg.E.mazm.c["oncellaves:cofre_fragua"])m.push("cofre lleno otra vez");
 return m},g),'guardar y cargar dentro del lugar');
// Admin: partida de prueba que no toca la guardada
const antes=await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("vado_partida_v1"));delete o.t;delete o.min;return JSON.stringify(o.pj)});await p.reload();await p.waitForSelector('#ttAdmin:not([hidden])');
const ad=[];for(const[l,m]of[["torre_calma",0],["oncellaves",1]]){await p.click('#ttAdmin');await p.waitForSelector('[data-ad=mazmorras]');await p.waitForTimeout(300);await p.click('[data-ad=mazmorras]');await p.waitForSelector('#mzIr');await p.selectOption('#mzLugar',l);await p.selectOption('#mzMapa',String(m));await p.selectOption('#mzClase','mago');
 await p.click('#mzIr');await p.waitForSelector('#pruebaSalir');await p.waitForTimeout(800);if(process.env.FOTOS)await p.screenshot({path:`${process.env.FOTOS}/admin_${l}.png`});
 const e=await p.evaluate(()=>({m:_dbg.E.mapa,n:_dbg.E.pj.nivel,c:_dbg.E.pj.clase}));if(e.m!==await p.evaluate(([l,m])=>LUGARES[l].mapas[m],[l,m])||e.c!=="mago"||e.n<20)ad.push(l+" "+JSON.stringify(e));await p.waitForTimeout(5200);await p.click('#pruebaSalir');await p.waitForSelector('#ttAdmin:not([hidden])')}
if(await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("vado_partida_v1"));return JSON.stringify(o.pj)})!==antes)ad.push("la partida guardada cambió");ok(ad,'Admin: se entra a probar y la partida guardada no cambia');
ok(errs,'sin errores de página');console.log(A.join('\n'));await b.close();srv.close();process.exit(A.some(l=>l.startsWith('FALLA'))?1:0)})();
