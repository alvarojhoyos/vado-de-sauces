// Prueba de los encargos ganados (encargos.js) y de lo que tiene cada aldea. Uso, desde la raíz del repo: node herramientas/prueba_encargos.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..'),A=[],ok=(l,t)=>A.push(l.length?'FALLA '+t+': '+l.join('; '):'OK  '+t);
const T={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:60000});
await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
for(let i=0;i<30&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(100);
const r=await p.evaluate(()=>{const cant=[],ids=[],cond=[],lim=[],pis=[],tabla=[];
 const rep=l=>l.filter((x,i)=>l.indexOf(x)!==i);ids.push(...rep(HISTORIAS.map(h=>h.id)),...rep(MISIONES.map(m=>m.id)),...rep(SUCESOS.map(s=>s.id)));
 const nada=()=>({dia:9,h:12,nivel:20,gremio:true,oro:0,etapa:0,min:99999,grupo:20,rel:()=>0,hechas:[],mat:()=>0,combates:0,noche:0,flags:{},vencido:()=>false,tiene:()=>0,fue:()=>false,favores:0,peces:0,pez:()=>0,hecha:()=>false,eligio:()=>false,mio:()=>false,mia:()=>false,cayo:()=>false,vive:()=>false}),mats={},campo=["moras","ruda_silvestre"];
 for(const e in FICHA)[...(FICHA[e].mat||[]),FICHA[e].extra].forEach(q=>q&&(mats[q[0]]=e));
 for(const id in ALDEAS){const a=ALDEAS[id],mios=mapasDeAldea(a),esp=new Set(mios.flatMap(m=>(MAPAS[m].spawns||[]).map(s=>s.especie))),H=HISTORIAS.filter(b=>a.npcs[b.npc]),M=MISIONES.filter(m=>a.npcs[m.pide]),S=SUCESOS.filter(s=>mios.includes(s.mapa)),G=H.filter(b=>b.gana);
  tabla.push(`${id} ${H.length}/${M.length}/${S.length} (${G.length} ganados)`);if(H.length<45||M.length<45||S.length<14)cant.push(tabla[tabla.length-1]);
  usarAldea(id);
  for(const n in a.npcs)if(G.filter(b=>b.npc===n).length<2)cant.push(n+" tiene menos de 2 encargos ganados");
  for(const b of G){const vacio={hechas:{},pend:[],flags:{}};
   if(histProximos(vacio,nada(),0).includes(b))cond.push(b.id+" se abre sin haber hecho nada");
   // lo que mira la condición tiene que existir y poder hacerse en esta comarca
   const pide=[],E=nada();E.mat=e=>(pide.push(["criatura",e,esp.has(e)]),99);E.tiene=x=>(pide.push(["objeto",x,campo.includes(x)||esp.has(mats[x])]),99);E.fue=m=>(pide.push(["sitio",m,mios.includes(m)]),true);E.hechas={includes:x=>(pide.push(["trabajo",x,M.some(m=>m.id===x)]),true)};
   E.flags=new Proxy({},{get:(_,k)=>(pide.push(["marca",k,/_ok$/.test(k)?H.some(h=>h.id===k.slice(0,-3)):HALLAZGOS.some(h=>"hallo_"+h.id===k&&mios.includes(h.mapa))]),1)});E.favores=E.peces=E.noche=99;
   if(!b.c(E))cond.push(b.id+" no se abre ni habiéndolo hecho todo");pide.filter(x=>!x[2]).forEach(x=>cond.push(`${b.id} pide ${x[0]} ${x[1]}, que no está en su comarca`));
   if(!histProximos({...vacio,flags:{}},{...E,flags:Object.fromEntries(pide.filter(x=>x[0]==="marca").map(x=>[x[1],1]))},0).includes(b))cond.push(b.id+" no llega a abrirse");
   const e=(b.esc.inicio.op[0][1]||{}).enc;if(!e||!(e.especie?esp.has(e.especie):mats[e.material]?esp.has(mats[e.material]):campo.includes(e.material)))cond.push(b.id+" encarga algo que no hay en su comarca");
   if(b.pista&&!HISTORIAS.filter(x=>x.gana&&x.npc===b.npc).some(x=>x.pista===pistaEncargo(b.npc,vacio,{...nada(),nivel:b.nv})))pis.push(b.id)}
  // con todo hecho: nunca más de dos ganados sin escuchar, dejan de salir con tres en marcha y las historias siguen saliendo
  const T=nada();T.mat=T.tiene=()=>99;T.fue=()=>true;T.hechas={includes:()=>true};T.favores=T.peces=T.noche=99;T.flags=Object.fromEntries([...HALLAZGOS.map(h=>["hallo_"+h.id,1]),...G.map(b=>[b.id+"_ok",1])]);T.rel=()=>9;
  const g2=G.slice(0,2).map(b=>({id:b.id})),c=l=>l.filter(b=>b.gana).length;
  if(!c(histProximos({hechas:{},pend:[],flags:T.flags},T,2)))lim.push(id+": con dos en marcha debería salir otro");if(c(histProximos({hechas:{},pend:[],flags:T.flags},T,3)))lim.push(id+": sale con tres en marcha");
  if(c(histProximos({hechas:{},pend:g2,flags:T.flags},T,0)))lim.push(id+": salen más de dos sin escuchar");if(c(histProximos({hechas:{},pend:[],flags:T.flags,ultGana:T.min-30},T,0)))lim.push(id+": no espera una hora entre dos");
  if(!histProximos({hechas:{},pend:g2,flags:T.flags},T,0).some(b=>!b.gana))lim.push(id+": los ganados tapan las historias");
  if(c(histProximos({hechas:{},pend:H.filter(b=>!b.gana).slice(0,4).map(b=>({id:b.id})),flags:T.flags},T,0))===0)lim.push(id+": las historias tapan los ganados")}
 return{cant,ids,cond,lim,pis,tabla}});
ok(r.cant,'cada aldea tiene al menos 45 historias, 45 avisos y 14 sucesos, y cada vecino 2 encargos ganados');ok(r.ids,'ningún id repetido');ok(r.cond,'cada encargo se abre solo con su hazaña, y todo está en su comarca');ok(r.lim,'límites: 2 sin escuchar, 3 en marcha, una hora entre dos, y las historias siguen');ok(r.pis,'si preguntas antes, dan una pista');
// en la partida: una hazaña real abre el encargo; una partida guardada antes de esto sigue; con cinco en marcha no se pierde ninguno
const j=await p.evaluate(()=>{const mal=[],D=_dbg;usarAldea(ALDEA_BASE);const E=D.E;E.multi=undefined;E.min=1440*3+600;E.gremio=1;E.pj.nivel=2;E.pj.cobre=100;delete E.peces;delete E.encargos;E.vencidos=[];E.bestiario={};E.hist={hechas:{},flags:{},mundo:{},pend:[],ultNpc:{}};
 const G=()=>D.H.pend.map(q=>q.id).filter(i=>HISTORIAS.find(b=>b.id===i).gana);
 D.revisarHistorias(1);if(G().length)mal.push("sale uno sin hacer nada: "+G());E.bestiario.jabali={derrotados:3};D.revisarHistorias(1);if(G()[0]!=="vs_g_tob_jabali")mal.push("tres jabalíes no abren el de Tobías: "+G());
 const viv=n=>E.encargos=Array.from({length:n},(_,i)=>({id:"h9"+i,npc:"x"+i,titulo:"x",tipo:"cazar",esp:"rata",n:3,prog:0,K:1,nivel:1,dia:0}));
 const n=Object.keys(MAPAS).find(k=>(MAPAS[k].npcs||[]).some(n=>n.id==="tobias")),q=MAPAS[n].npcs.find(n=>n.id==="tobias");D.cerrarModal();D.entrarMapa(n,q.x,q.y+1);
 viv(5);if(D.abrirHist("vs_g_tob_jabali"))mal.push("se abre con cinco en marcha");if(!G().length)mal.push("se pierde con cinco en marcha");viv(1);if(!D.abrirHist("vs_g_tob_jabali"))mal.push("no se abre con sitio");
 // el diario marca el avance de los encargos de la gente, como el del gremio
 D.cerrarModal();viv(1);E.encargos[0].npc="tobias";E.encargos[0].prog=2;E.encargos.push({id:"h99",npc:"tobias",titulo:"y",tipo:"entregar",entrega:"pielJabali",n:4,K:1,nivel:1,dia:0});document.querySelector('#libroTabs [data-p="misiones"]').click();
 const t=[...document.querySelectorAll('.encargo .prog')].map(e=>e.textContent);if(!t.includes("Progreso: 2/3")||!t.includes("Progreso: 0/4"))mal.push("el diario no marca el avance: "+t);
 return mal});ok(j,'en la partida: la hazaña lo abre, con cinco en marcha espera, y las partidas antiguas siguen');ok(errs,'sin errores de página');
console.log(r.tabla.join('\n')+'\n'+A.join('\n'));await b.close();srv.close();process.exit(A.some(l=>l.startsWith('FALLA'))?1:0)})();
