// Prueba de los eventos (sucesos con «cuando», explorar.js): qué los desata, a qué hora se ven, cómo acaban solos y en red. Las opciones y su «despues» las recorre prueba_sucesos.js.
// Uso, desde la raíz del repo: node herramientas/prueba_eventos.js [carpeta para capturas]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),capt=process.argv[2],tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
p.on('console',m=>{if(/explorar|conversaciones|Assertion/.test(m.text()))errs.push(m.text())});
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));
 window.ev=id=>EVENTOS.find(s=>s.id===id);window.min=(dia,h)=>(dia-1)*1440+h*60-HORA_INICIO; // minuto de juego del día y la hora
 window.nueva=(n,al,m)=>{const D=_dbg,E=D.E;usarAldea(al);D.cerrarModal();E.guia=null;E.gremio=1;E.hist=undefined;E.charlas=undefined;E.vencidos=[];E.visto={};E.muertos={};E.bestiario={};E.relaciones={};E.eventos=[];E.registro=[];E.encargos=[];E.zona=undefined;E.min=m??600;E.semilla="x";E.pj.nivel=n;E.pj.cobre=500;E.pj.inventario=[];E.multi=undefined;D.H;return E};
 // semilla con la que este evento es el que toca en su aldea
 window.semillaDe=(s,otra)=>{for(let i=0;i<4000;i++){const t="s"+i,v=azarDe(t+s.id)<(s.cuando.prob||100);if(otra?!v:v&&EVENTOS.filter(o=>o!==s&&aldeaDeMapa(o.mapa)===aldeaDeMapa(s.mapa)).every(o=>azarDe(t+o.id)>=(o.cuando.prob||100)||azarDe(t+o.id+"o")>azarDe(t+s.id+"o")))return t}};
 window.ir=id=>{const M=MAPAS[id];_dbg.entrarMapa(id,...(M.inicio||Object.values(MAPAS).flatMap(q=>q.salidas).find(q=>q.destino===id&&q.llegada).llegada))};
 window.empieza=(s,E)=>{E.semilla=semillaDe(s);const d=s.cuando.dias?s.cuando.dias[0]:3,h=(s.cuando.horas||[12])[0];E.min=min(d,h);if(s.cuando.si){E.bestiario=new Proxy({},{get:()=>({derrotados:9,vistos:9})});}_dbg.revisarEventos()}});
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.waitForTimeout(400);
// 1) cada uno: no empieza sin su causa ni fuera de su día, empieza con ella, se avisa una vez, y si nadie va termina solo una vez y deja lo suyo
let r=await p.evaluate(()=>{const mal=[],raro=/undefined|NaN|\[object/;for(const s of EVENTOS){const al=aldeaDeMapa(s.mapa),q=s.id+": ",mal0=mal.length,f=()=>_dbg.H.flags,ev="ev_"+s.id,no="suc_"+s.id+"_pasa",veces=t=>_dbg.E.registro.filter(x=>x.t===t).length;
  let E=nueva(s.nivel,al);E.semilla=semillaDe(s);
  if(s.cuando.dias){for(let d=2;d<=30;d++){if(s.cuando.dias.includes(d))continue;_dbg.H.evFin=-1e6;E.min=min(d,12);const S=_dbg.histEstado();if(eventoNuevo(S,E.semilla,d,-1e6,al)===s)mal.push(q+"empieza el día "+d)}}
  if(s.cuando.si){const S=_dbg.histEstado();S.dia=5;if(eventoNuevo(S,E.semilla,5,-1e6,al)===s)mal.push(q+"empieza sin causa")}
  E=nueva(s.nivel-2,al);if(s.nivel>2){empieza(s,E);if(f()[ev])mal.push(q+"empieza con dos niveles de menos")}
  E=nueva(s.nivel,al);empieza(s,E);if(!f()[ev]){mal.push(q+"no empieza");continue}
  if(veces(s.anuncia)!==1)mal.push(q+"aviso "+veces(s.anuncia));_dbg.revisarEventos();if(veces(s.anuncia)!==1)mal.push(q+"aviso repetido");
  _dbg.abrirPanel("misiones");const dia=document.body.textContent;if(!dia.includes("Está pasando ahora")||!dia.includes(s.tema))mal.push(q+"no sale en el diario");if(raro.test(document.querySelector("#panel")?.textContent||""))mal.push(q+"texto raro");
  const h0=E.min;E.min=h0+s.cuando.dura*1440-1;_dbg.revisarEventos();if(f()[no])mal.push(q+"acaba antes de tiempo");
  E.min=h0+s.cuando.dura*1440;_dbg.revisarEventos();_dbg.revisarEventos();if(!f()[no])mal.push(q+"no acaba");if(veces(s.pasa[0])!==1)mal.push(q+"final "+veces(s.pasa[0]));
  const ef=s.pasa[1]||{};if(ef.mundo&&!_dbg.H.mundo[ef.mundo])mal.push(q+"no cambia el pueblo");if(sucesoToca(s,_dbg.histEstado()))mal.push(q+"sigue abierto al acabar");
  Object.keys(s.dicen||{}).forEach(n=>{if(!_dbg.temasDe(n).some(t=>t.t.id==="s_"+s.id))mal.push(q+n+" no lo comenta")});
  _dbg.abrirPanel("misiones");if(!document.body.textContent.includes("Lo que pasó sin ti"))mal.push(q+"no queda en el diario")}return{mal,n:EVENTOS.length}});
ok(!r.mal.length&&r.n===22,`los ${r.n} eventos empiezan por su causa, avisan una vez y acaban solos `+r.mal.join('; '));
// 2) azar: el mismo código da lo mismo, no ocurren siempre, y nunca hay dos a la vez en una aldea ni seguidos
r=await p.evaluate(()=>{const o=[],s=ev("ev_marca")||EVENTOS[0],al=aldeaDeMapa(s.mapa);o.push(azarDe("abc")===azarDe("abc"));let n=0;for(let i=0;i<2000;i++)n+=azarDe("p"+i+s.id)<(s.cuando.prob||100);o.push(Math.abs(n/20-(s.cuando.prob||100))<4);
 const E=nueva(s.nivel,al);empieza(s,E);E.semilla=semillaDe(s,1);o.push(!!_dbg.H.flags["ev_"+s.id]);
 let max=0,tot=0;for(let g=0;g<20;g++){const E=nueva(20,al);E.semilla="g"+g;E.bestiario=new Proxy({},{get:()=>({derrotados:9})});let fin=-1e9;for(let d=2;d<=30;d++)for(let h=0;h<24;h+=3){E.min=min(d,h);const a=EVENTOS.filter(s=>_dbg.H.flags["ev_"+s.id]).length;_dbg.revisarEventos();const viv=EVENTOS.filter(s=>eventoVivo(s,_dbg.H.flags)).length;max=Math.max(max,viv);if(EVENTOS.filter(s=>_dbg.H.flags["ev_"+s.id]).length>a&&E.min-fin<720)max=99;if(_dbg.H.evFin!==undefined)fin=_dbg.H.evFin}tot+=EVENTOS.filter(s=>_dbg.H.flags["ev_"+s.id]).length}
 return[...o,max===1,tot,tot<20*EVENTOS.filter(s=>aldeaDeMapa(s.mapa)===al).length]});ok(r.every(Boolean),'azar estable, no ocurren todos en cada partida y nunca dos a la vez: '+r.join());
// 3) horas: se ve en su hora y no fuera; aparece y desaparece con el jugador dentro del mapa
r=await p.evaluate(()=>{const mal=[];for(const s of EVENTOS.filter(s=>s.cuando.horas)){const E=nueva(s.nivel,aldeaDeMapa(s.mapa));empieza(s,E);const[a,z]=s.cuando.horas,esta=()=>MAPAS[s.mapa].objs.some(o=>o.usar==="suc_"+s.id);
  const dia=Math.floor((E.min+HORA_INICIO)/1440);E.min=dia*1440-HORA_INICIO+(z%24)*60+(z%24<=a?1440:0)+30;const S=_dbg.histEstado();if(sucesoToca(s,S))mal.push(s.id+" visible a las "+S.h);
  E.registro=[];ir(s.mapa);if(esta())mal.push(s.id+" puesto fuera de hora");_dbg.H.eventos[s.id].fin=1e9;E.min=(Math.floor((E.min+HORA_INICIO)/1440)+1)*1440-HORA_INICIO+a*60+5;const o={x:_dbg.jugador.x,y:_dbg.jugador.y};if(Math.max(Math.abs(o.x-s.x),Math.abs(o.y-s.y))<=3)continue;_dbg.cerrarModal();_dbg.ents.splice(0);_dbg.refrescarMapa();if(!esta())mal.push(s.id+" no aparece en vivo");
  _dbg.H.flags["suc_"+s.id]=1;_dbg.refrescarMapa();if(!s.queda&&esta())mal.push(s.id+" no se va")}return mal});ok(!r.length,'se ven solo en su hora, también con alguien ya en el mapa '+r.join('; '));
// 4) criaturas de más: están mientras toca y se van; no quedan muertos sueltos que estorben
r=await p.evaluate(()=>{const mal=[];let n=0;for(const s of EVENTOS)for(const c of s.criaturas||[]){n++;const E=nueva(s.nivel,aldeaDeMapa(s.mapa)),cu=()=>_dbg.ents.filter(e=>e.spawn&&e.spawn.cuando&&e.esp===c.especie).length;ir(c.mapa);if(cu())mal.push(s.id+" criaturas antes");
  empieza(s,E);if(c.con){_dbg.H.flags[c.con]=1;if(!/_pasa$/.test(c.con))_dbg.H.flags["suc_"+s.id]=1;_dbg.revisarEventos()}ir(c.mapa);if(cu()!==(c.n||1))mal.push(s.id+" criaturas "+cu()+"/"+c.n);
  if(c.con&&c.dias){E.min+=c.dias*1440+60}else if(!c.con){_dbg.H.flags["suc_"+s.id]=1}else continue;_dbg.revisarEventos();if(cu())mal.push(s.id+" no se van en vivo");ir(c.mapa);if(cu())mal.push(s.id+" criaturas después")}return{mal,n}});ok(!r.mal.length&&r.n>0,`${r.n} grupos de criaturas vienen y se van `+r.mal.join('; '));
// 5) en red: el mismo código da el mismo evento, y manda quien decide o el plazo, lo que llegue antes
r=await p.evaluate(()=>{const o=[],s=EVENTOS.find(s=>aldeaDeMapa(s.mapa)==="vado_de_sauces"&&s.cuando.dias),al="vado_de_sauces",red=()=>{const E=nueva(s.nivel,al);E.multi={jid:"yo",codigo:semillaDe(s),miembros:[{jid:"yo",nombre:"Yo"},{jid:"otro",nombre:"Ana"}]};_dbg.histViv();return E},msg=f=>_dbg.mundoMsg({de:"otro",v:[],f,m:[],h:[],z:[],d:[],c:[]});
 let E=red();empieza(s,E);o.push(!!_dbg.H.flags["ev_"+s.id]);E=red();E.min=min(s.cuando.dias[0],s.cuando.horas?s.cuando.horas[0]:12);msg([["ev_"+s.id,"otro"]]);_dbg.revisarEventos();o.push(!!_dbg.H.eventos[s.id],E.registro.some(x=>x.t===s.anuncia));
 const f=s.op[0][1].flag;msg([["suc_"+s.id,"otro"],[f,"otro"]]);_dbg.revisarEventos();E.min+=5*1440;_dbg.revisarEventos();o.push(!_dbg.H.flags["suc_"+s.id+"_pasa"],!!_dbg.H.eventos[s.id].cerrado,!E.registro.some(x=>x.t===s.pasa[0]),sucesoAjeno(s,_dbg.histEstado()));
 E=red();empieza(s,E);msg([["suc_"+s.id+"_pasa","otro"]]);_dbg.revisarEventos();o.push(E.registro.filter(x=>x.t===s.pasa[0]).length===1);return o});ok(r.every(Boolean),'en red, a todos les ocurre lo mismo: '+r.join());
// 6) partida antigua, sin los campos nuevos
r=await p.evaluate(()=>{const E=nueva(12,"vado_de_sauces");delete E.semilla;E.hist={hechas:{},flags:{},mundo:{},pend:[],log:[],ult:-99,ultNpc:{}};E.min=min(9,12);_dbg.revisarSucesos();const s=E.semilla;_dbg.revisarSucesos();return[!!s,s===E.semilla,!!E.hist.eventos,JSON.parse(JSON.stringify(E.hist)).eventos!==undefined]});ok(r.every(Boolean),'partida antigua: '+r.join());
if(capt)for(const id of await p.evaluate(()=>EVENTOS.map(s=>s.id))){await p.evaluate(id=>{const s=ev(id),E=nueva(s.nivel,aldeaDeMapa(s.mapa));empieza(s,E);E.bestiario={};if(_dbg.CB){_dbg.CB.enem.forEach(m=>m.vida=0);_dbg.CB.fin=1;_dbg.terminarCombate(_dbg.CB)}_dbg.cerrarModal();ir(s.mapa);if(!(s.criaturas||[]).length)_dbg.ents.splice(0,1e3,..._dbg.ents.filter(e=>e.tipo!=='monstruo'));const M=MAPAS[s.mapa],c=_dbg.bfs(s.x,s.y),V={arriba:[0,-1],abajo:[0,1],izq:[-1,0],der:[1,0]},J=_dbg.jugador;for(const d of c){if(d.startsWith("mirar:")){J.dir=d.slice(6);break}J.x+=V[d][0];J.y+=V[d][1]}J.px=J.x*48;J.py=J.y*48},id);await p.waitForTimeout(600);await p.screenshot({path:path.join(capt,id+'.jpg'),type:'jpeg',quality:70})}
A.forEach(l=>console.log(l));errs.forEach(e=>console.log('FALLA error de página: '+e));await b.close();srv.close();process.exit(A.some(l=>l.startsWith('FALLA'))||errs.length?1:0)})();
