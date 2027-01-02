// Prueba de los sucesos de zona (campo «sucesos», explorar.js) y de las subtramas propias de cada jugador. Uso, desde la raíz del repo: node herramientas/prueba_sucesos.js [carpeta para capturas]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),capt=process.argv[2],tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),errs=[];
// la partida de prueba, en una pestaña nueva
const abrir=async()=>{const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
p.on('console',m=>{if(/explorar|conversaciones|Assertion/.test(m.text()))errs.push(m.text())});
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});await p.evaluate(()=>{PAUSAS.libre=1}); // aquí se prueban todos a la vez, sin turnos (ritmo.js)

await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));
 window.nueva=(n=20,al=ALDEA_BASE)=>{const D=_dbg,E=D.E;usarAldea(al);D.cerrarModal();E.guia=null;E.gremio=1;E.hist=undefined;E.charlas=undefined;E.vencidos=[];E.visto={};E.bestiario={};E.relaciones={};E.eventos=[];E.registro=[];E.encargos=[];E.zona=undefined;E.min=600;E.pj.nivel=n;E.pj.cobre=500;E.pj.inventario=[];E.multi=undefined;D.H;return E};
 window.junto=(m,o)=>{const D=_dbg,M=MAPAS[m];D.entrarMapa(m,...(M.inicio||Object.values(MAPAS).flatMap(q=>q.salidas).find(q=>q.destino===m&&q.llegada).llegada));
  const c=D.bfs(o.x,o.y);if(!c.length)return 0;const V={arriba:[0,-1],abajo:[0,1],izq:[-1,0],der:[1,0]};for(const d of c){if(d.startsWith("mirar:")){D.jugador.dir=d.slice(6);break}[D.jugador.x,D.jugador.y]=destinoPaso(D.mapa,D.jugador.x+V[d][0],D.jugador.y+V[d][1],d,(x,y)=>!!D.mapa.solido[y]&&D.mapa.solido[y][x]===0||!D.mapa.solido[y]?.[x])} // como el juego: escalones y rampas laterales (relieve.js)
 return 1};
 window.botones=()=>[...document.querySelectorAll('#modal button')];window.pulsa=t=>{const x=botones().find(x=>x.textContent.includes(t));if(x)x.click();return!!x};
  // los sucesos con una persona esperan su dibujo (figuras.js): aquí se les pone uno de relleno para recorrer sus opciones
 ESPERAN_DIBUJO.forEach(id=>{const k=document.createElement("canvas");k.width=k.height=64;ARTE["obj_"+id]=k});
 // deja la partida lista para que ocurra el suceso
 window.lista=s=>{const E=nueva(20,aldeaDeMapa(s.mapa)),H=_dbg.H;E.vencidos=Object.keys(ESPECIES).filter(e=>ESPECIES[e].jefe);Object.keys(ESPECIES).forEach(e=>E.bestiario[e]={derrotados:99});Object.keys(MAPAS).forEach(m=>E.visto[m]="0".repeat(1200));E.encargos=Array.from({length:20},(_,i)=>({id:"x"+i,npc:"",hecho:"cumplido"})); // lo que piden algunos en «si»
  s.op.forEach(o=>{for(const m of (o[3]+"").matchAll(/flags\.(\w+)/g))H.flags[m[1]]=1});(s.req||[]).forEach(k=>["hallo_"+k,"suc_"+k,k].forEach(f=>H.flags[f]=1));
  if(s.cuando){const h=(s.cuando.horas||[12])[0];E.min=(h*60-HORA_INICIO%1440+2880)%1440;H.flags["ev_"+s.id]=1;H.eventos={[s.id]:{fin:E.min+1440*s.cuando.dura,dicho:1}}} // un evento: ya empezado y a su hora
  return E};
 window.objeto=s=>{const M=MAPAS[s.mapa];_dbg.entrarMapa(s.mapa,...(M.inicio||Object.values(MAPAS).flatMap(q=>q.salidas).find(q=>q.destino===s.mapa&&q.llegada).llegada));return M.objs.find(o=>o.usar==="suc_"+s.id)}});
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.waitForTimeout(500);return p};
const PARTES=4,ps=await Promise.all(Array.from({length:PARTES},abrir)),p=ps[0];
// 0) sin su dibujo, un suceso con persona no se pone en el mapa ni se rumorea
let w=await p.evaluate(()=>ESPERAN_DIBUJO.filter(id=>{const s=SUCESOS.find(s=>s.id===id),a=ARTE["obj_"+id];lista(s);delete ARTE["obj_"+id];const o=objeto(s),mal=!!(o&&o.cambio)||sucesoToca(s,_dbg.histEstado());ARTE["obj_"+id]=a;return mal}));
ok(!w.length,'los sucesos con persona esperan su dibujo '+w.join(' '));
// 1) cada opción de cada suceso: se llega andando, se elige, deja su marca, no se repite y sus consecuencias llegan en su día
let r=(await Promise.all(ps.map((p,i)=>p.evaluate(([i,k])=>{const mal=[],raro=/undefined|NaN|\[object|null/;let n=0;
 for(const s of SUCESOS.filter((s,j)=>j%k===i))for(const[t,ef]of s.op){n++;const E=lista(s),H=_dbg.H,o=objeto(s),q=s.id+" «"+t+"»: ";if(s.anda){if(o)mal.push(q+"deja objeto");_dbg.abrirSuceso(s)}else{if(!o){mal.push(q+"no está en el mapa");continue}
  if(!junto(s.mapa,o)){mal.push(q+"no se llega");continue}if(!_dbg.sucesoPend(o))mal.push(q+"sin brillo");
  _dbg.interactuar()} // los de s.anda los trae un vecino andando: el paseo, en prueba_visitas.js
  if(H.flags["suc_"+s.id])mal.push(q+"decidido antes de elegir");if(raro.test(document.querySelector('#modal').textContent))mal.push(q+"texto raro");
  if(!pulsa(window.velaNombres(t,s.mapa))){mal.push(q+"falta la opción "+document.querySelector('#modal').textContent.slice(0,80));continue}
  if(!H.flags["suc_"+s.id]||!H.flags[ef.flag]&&!(ef.azar&&H.flags[ef.azar.gana[0].flag]))mal.push(q+"no deja marca");if(ef.mundo&&!H.mundo[ef.mundo])mal.push(q+"no cambia el pueblo");if(raro.test(document.querySelector('#modal').textContent))mal.push(q+"texto raro después");
  if(ef.oro&&E.pj.cobre!==500+ef.oro)mal.push(q+"oro "+E.pj.cobre);
  if(ef.combate){pulsa("pelear");const C=_dbg.CB;if(!C||C.enem.length!==ef.combate[1]||C.enem[0].esp!==ef.combate[0])mal.push(q+"no empieza la pelea");if(C){C.enem.forEach(m=>m.vida=0);C.fin=1;_dbg.terminarCombate(C);if(!H.flags["suc_"+s.id+"_gana"])mal.push(q+"ganar no deja marca")}}
  _dbg.cerrarModal();_dbg.abrirSuceso(s,o);if(botones().some(b=>b.dataset.n!==undefined))mal.push(q+"se puede repetir");_dbg.cerrarModal();
  const dd=s.despues?s.despues.filter(d=>d[0]===ef.flag||d[0]==="suc_"+s.id):[];for(const d of dd){const txt=()=>E.registro.some(x=>x.t===d[2]);if(d[1]>1){E.min=600+1440*(d[1]-1);_dbg.revisarSucesos();if(txt())mal.push(q+"consecuencia antes de tiempo")}E.min=600+1440*(d[1]+1);for(let k=0;k<5;k++)_dbg.revisarSucesos();
   if(E.registro.filter(x=>x.t===d[2]).length!==1)mal.push(q+"consecuencia no llega una vez")}}
 return{mal,n}},[i,PARTES])))).reduce((a,x)=>({mal:[...a.mal,...x.mal],n:a.n+x.n}));await Promise.all(ps.slice(1).map(p=>p.close()));
ok(!r.mal.length,`las ${r.n} opciones funcionan y sus consecuencias llegan una vez `+r.mal.join('; '));
// 2) las historias que nacen de ellos se abren al decidir, y no antes
r=await p.evaluate(()=>{const mal=[];for(const[h,f]of[["nilo_saco","saco_callado"],["fenna_tartas","trasgo_libre"],["tobias_peaje","peaje_trabajo"],["corvin_vigia","vigia_rio"]]){const E=nueva(3),H=_dbg.H,hay=()=>_dbg.histMias(0).some(b=>b.id===h);if(hay())mal.push(h+" antes");const s=SUCESOS.find(s=>s.op.some(o=>o[1].flag===f));H.flags[f]=1;H.flags["suc_"+s.id]=1;if(!hay())mal.push(h+" no se abre")}return mal});ok(!r.length,'de cuatro elecciones nace una historia con un vecino '+r.join('; '));
// 3) partida antigua: sin campos nuevos, y con la mina cerrada no se rumorea al minero
r=await p.evaluate(()=>{const E=nueva(12);E.hist={hechas:{nilo_ojos:{dia:1,eleccion:"x"}},flags:{veta_sellada:1},mundo:{},pend:[],log:[],ult:-99,ultNpc:{}};_dbg.revisarHistorias(1);const s=SUCESOS.find(s=>s.id==="minero_huido");return[sucesoToca(s,_dbg.histEstado()),hallazgoRumores(E,_dbg.histEstado()).includes(s.pista),!!E.hist.viv].join()});ok(r==='false,false,false','partida antigua y mina cerrada: '+r);
// 4) en red: decide uno, el otro lo ve decidido, lo vive y sigue con la continuación; el hallazgo de uno no es del otro
r=await p.evaluate(()=>{const o=[],s=SUCESOS.find(s=>s.id==="saco_llanos"),E=nueva(3),H=_dbg.H;E.multi={jid:"yo",miembros:[{jid:"yo",nombre:"Yo"},{jid:"otro",nombre:"Ana"}]};_dbg.histViv();
 _dbg.mundoMsg({de:"otro",v:[],f:[["suc_saco_llanos","otro"],["saco_callado","otro"],["hallo_trigo_gris","otro"]],m:[],h:[],z:[],d:[],c:[]});
 const hay=h=>_dbg.histMias(0).some(b=>b.id===h);o.push(!H.flags.hallo_trigo_gris,!!H.flags.saco_callado,!hay("nilo_saco"),!_dbg.temasDe("nilo").some(t=>t.t.id==="s_saco_llanos"));
 const ob=objeto(s);o.push(_dbg.sucesoPend(ob));_dbg.abrirSuceso(s,ob);o.push(/Ana ya decidió por todos: «Yo no he visto nada»/.test(document.querySelector('#modal').textContent));_dbg.cerrarModal();
 o.push(hay("nilo_saco"),_dbg.temasDe("nilo").some(t=>t.t.id==="s_saco_llanos"),!_dbg.sucesoPend(ob));return o});ok(r.every(Boolean),'en red, lo decidido por otro se ve y cada uno abre lo suyo: '+r.join());
// 5) en red: historia de un vecino ya decidida por otro («eco»): se vive, da aprecio propio, no repite dinero ni cambia lo hecho, y abre el paso siguiente
r=await p.evaluate(()=>{const o=[],E=nueva(6),H=_dbg.H;E.multi={jid:"yo",miembros:[{jid:"yo",nombre:"Yo"},{jid:"otro",nombre:"Ana"}]};_dbg.histViv();H.flags.hallo_fogata=1;
 const t="Guárdale la jarra. Volverá",hay=h=>_dbg.histMias(0).some(b=>b.id===h);_dbg.mundoMsg({de:"otro",v:[],f:[["tobias_guarda","otro"]],m:[],h:[["tobias_jarra",1,t,"otro"]],z:[],d:[],c:[]});
 o.push(hay("tobias_jarra"),!hay("fenna_brenn"));H.pend=[{id:"tobias_jarra",desde:1}];const n=MAPAS.taberna.npcs.find(n=>n.id==="tobias");_dbg.entrarMapa("taberna",n.x,n.y+1);_dbg.hablarCon("tobias");_dbg.abrirHist("tobias_jarra");
 const bs=()=>[...document.querySelectorAll('button')].filter(x=>x.offsetParent),x=bs().find(x=>x.textContent.includes(t));o.push(!!x,!bs().some(x=>x.textContent.includes("¿Quién les paga?")),bs().some(x=>x.textContent.includes("Yo no habría hecho eso")));const antes=(E.relaciones.tobias||{}).confianza||0;if(x)x.click();
 o.push(((E.relaciones.tobias||{}).confianza||0)>antes,H.hechas.tobias_jarra.por==="otro",(E.min+=1440,hay("fenna_brenn"))||_dbg.H.pend.some(q=>q.id==="fenna_brenn"),!hay("tobias_jarra"));_dbg.cerrarModal();return o});ok(r.every(Boolean),'en red, la historia que decidió otro se vive y continúa: '+r.join());
// 6) en red: si el mundo ya cambió y esa escena no puede vivirse, no bloquea; una partida en red anterior conserva todo lo abierto
r=await p.evaluate(()=>{const o=[],E=nueva(12),H=_dbg.H;E.multi={jid:"yo",miembros:[{jid:"yo",nombre:"Yo"},{jid:"otro",nombre:"Ana"}]};_dbg.histViv();H.flags.veta_sellada=1;H.hechas.nilo_trigo={dia:1,eleccion:"Quémalo y cava una zanja",por:"otro"};_dbg.histMias(0);o.push(!!H.viv.nilo_trigo,E.registro.some(r=>/Te cuentan lo que Ana habló con Nilo/.test(r.t)));
 const E2=nueva(12),H2=_dbg.H;E2.multi={jid:"yo",miembros:[{jid:"yo"},{jid:"otro",nombre:"Ana"}]};H2.hechas.tobias_jarra={dia:1,eleccion:"x",por:"otro"};H2.flags.hallo_fogata=1;o.push(_dbg.histMias(0).some(b=>b.id==="fenna_brenn"),!_dbg.histMias(0).some(b=>b.id==="tobias_jarra"));E2.multi=undefined;return o});ok(r.every(Boolean),'nadie se queda bloqueado y las partidas en red anteriores conservan lo abierto: '+r.join());
if(capt)for(const[n,f]of[["suceso",()=>{const s=SUCESOS.find(s=>s.id==="cepo_linde");nueva(6);junto(s.mapa,objeto(s))}],["eleccion",()=>_dbg.interactuar()],["resultado",()=>pulsa("Llevárselo a Urga")],["cartel",()=>{const s=SUCESOS.find(s=>s.id==="peaje_puente");nueva(6);junto(s.mapa,objeto(s))}],["carro",()=>{const s=SUCESOS.find(s=>s.id==="carro_volcado");nueva(6);junto(s.mapa,objeto(s))}],["diario",()=>{const E=nueva(6),H=_dbg.H;["saco_llanos","vigia"].forEach(i=>{const s=SUCESOS.find(s=>s.id===i);_dbg.abrirSuceso(s,objeto(s));botones()[1].click();_dbg.cerrarModal()});_dbg.abrirPanel("misiones")}]]){await p.evaluate(f);await p.waitForTimeout(700);await p.screenshot({path:path.join(capt,n+'.png')})}
A.forEach(l=>console.log(l));errs.forEach(e=>console.log('FALLA error de página: '+e));await b.close();srv.close();process.exit(A.some(l=>l.startsWith('FALLA'))||errs.length?1:0)})();
