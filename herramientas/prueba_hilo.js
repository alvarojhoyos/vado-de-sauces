// Prueba de hilo.js y pedidos.js: opciones de la charla y encargos que salen al hablar. Uso, desde la raíz: node herramientas/prueba_hilo.js [carpeta para capturas]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(l,t)=>A.push(l.length?'FALLA '+t+': '+l.slice(0,12).join('; '):'OK  '+t),capt=process.argv[2],T={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:60000});
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));
 // va a donde está el vecino, de día, con la partida limpia, y le habla
 window.con=(id,f)=>{const D=_dbg,E=D.E;D.cerrarModal();usarAldea(aldeaDeNpc(id));E.aldea=aldeaDeNpc(id);E.guia=null;E.hist=undefined;E.charlas={};E.vencidos=[];E.visto={};E.bestiario={};E.relaciones={};E.encargos=[];E.escolta=null;E.multi=undefined;E.gremio=1;E.min=1440*3+600;E.pj.nivel=5;E.registro=[];D.H.pend=[];if(f)f(E,D.H);
  const m=Object.keys(MAPAS).find(k=>(MAPAS[k].npcs||[]).some(n=>n.id===id)),q=m&&MAPAS[m].npcs.find(n=>n.id===id);if(!q)return false;for(const h of[10,13,8,18,20]){E.min=1440*3+h*60-HORA_INICIO;D.entrarMapa(m,q.x,q.y+1);D.hablarCon(id);if(D.charla&&D.charla.id===id)return true}return false};
 window.bot=()=>[...document.querySelectorAll('#opc button')].map(x=>x.textContent);window.pulsa=t=>{const x=[...document.querySelectorAll('#opc button')].find(x=>typeof t==="string"?x.textContent===t:t.test(x.textContent));if(x)x.click();return!!x};window.dice=()=>document.querySelector('#hist').textContent;
 window.REAC=new RegExp(Object.values(REACCION).flatMap(r=>r.di).map(t=>t.replace(/[.?]/g,"\\$&")).join("|"))});
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(120);
let r=await p.evaluate(()=>{const mal=[];let n=0;for(const id in DIALOGO){for(const f of DIALOGO[id].pide||[]){n++;const t=(PEDIDOS[id]||{})[f[4]];if(!t)mal.push(`${id}: falta «${f[4]}»`);else if(f[2]>1&&!new RegExp(`\\b(${f[2]}|${["","","dos","tres","cuatro","cinco","seis"][f[2]]})\\b`,"i").test(t))mal.push(`${id}: «${f[4]}» no dice cuántos`)}
  for(const t in PEDIDOS[id]||{})if(!(DIALOGO[id].pide||[]).some(f=>f[4]===t))mal.push(`${id}: sobra «${t}»`)}window.nF=n;return mal});ok(r,`los ${await p.evaluate(()=>nF)} favores tienen su frase y dicen la cantidad`);
// recorrer la charla de cada vecino pulsando siempre lo primero que no sea un encargo: pocas opciones, sin preguntas fijas, sin bucles y sin texto roto
r=await p.evaluate(()=>{const mal=[],pierde=[],asoma=[];let max=0;for(const id in DIALOGO)for(const c of[-4,0,8]){if(!con(id,E=>{E.relaciones[id]={confianza:c,recuerdos:["Le ayudó"],saludado:1};E.pj.nivel={"-4":5,0:12,8:25}[c]})){mal.push("no se pudo hablar con "+id);break}
  if(bot().some(t=>/Conversar|Volver|Hay algo más|Cuenta conmigo/.test(t)))mal.push(id+": menú viejo o encargo nada más saludar "+bot().join("|"));
  const total=new Set(_dbg.HILO_CHARLA.temasCharla(id).map(x=>x[1])),vistos=new Set();
  for(let i=0;i<40;i++){const l=bot();max=Math.max(max,l.length);const x=l.find(t=>total.has(t)&&!vistos.has(t));l.forEach(t=>vistos.add(t));if(!pulsa(x||l[0]))break;_dbg.cerrarModal();_dbg.E.min=1440*3+600;_dbg.hablarCon(id)} // charla tras charla se llega a todo
  total.forEach(t=>vistos.has(t)||t==="¿Qué tal todo?"||pierde.push(id+": no se llega a «"+t+"»"));con(id,E=>{E.relaciones[id]={confianza:c,recuerdos:["Le ayudó"],saludado:1};E.pj.nivel={"-4":5,0:12,8:25}[c]});
  let k=0;for(;k<80&&bot().length;k++){const l=bot();max=Math.max(max,l.length);l.forEach(t=>vistos.add(t));if(new Set(l).size!==l.length)mal.push(id+": opción repetida "+l.join("|"));
   if(/undefined|NaN|\[object|null/.test(document.querySelector('.ch-dialogo').innerText+l.join()))mal.push(id+": texto raro "+dice());
   if(l.includes("Hablar de otra cosa…"))mal.push(id+": sigue el botón");const x=l.find(t=>!/acompañarme/.test(t)&&!REAC.test(t))||l.find(t=>REAC.test(t));if(!x)break;if(/algo más, ¿verdad|Eso no es todo|Qué ha pasado/.test(x)){asoma.push(id)}if(x==="Ahora no puedo"||!pulsa(l.includes("Ahora no puedo")?"Ahora no puedo":x))if(!l.includes("Ahora no puedo"))break}
  if(k>=80)mal.push(id+": la charla no acaba");total.forEach(t=>vistos.has(t)||t==="¿Qué tal todo?"||pierde.push(id+": no se llega a «"+t+"»"))}
 return{mal,pierde,max,sin:Object.keys(DIALOGO).filter(id=>(DIALOGO[id].pide||[]).length&&!asoma.includes(id))}});
ok(r.mal,'todas las charlas se recorren de principio a fin');ok(r.pierde,'no se pierde ningún tema');ok(r.max>3?['llega a '+r.max]:[],`nunca más de ${r.max} opciones a la vez`);if(r.sin.length)A.push('aviso: sin asunto en todo el recorrido: '+r.sin.join());
// cada respuesta abre las suyas: la lista del principio no vuelve y la charla acaba
r=await p.evaluate(()=>{const mal=[];con("tobias",E=>{E.relaciones.tobias={confianza:4,recuerdos:[],saludado:1}});const ini=bot();
 pulsa("¿Qué tal todo?");let k=0;for(;k<12;k++){const l=bot();if(l.some(t=>ini.includes(t)))mal.push("vuelve a la lista: "+l.join("|"));const x=l.find(t=>!/Cuenta conmigo|Ahora no|verdad\?|no es todo|ha pasado/.test(t));if(!x)break;pulsa(x)}
 if(k>=12)mal.push("no acaba");const c0=_dbg.E.relaciones.tobias.confianza;if(!(c0>4))mal.push("charlar no afecta a la relación: "+c0);return mal});ok(r,'cada respuesta abre opciones nuevas y la charla casual cuenta');
// lo que dices cambia lo que pasa
r=await p.evaluate(()=>{const mal=[],abre=()=>con("tobias"),E=()=>_dbg.E;
 abre();if(!pulsa("¿Qué tal todo?")||bot().some(t=>/verdad\?|Cuenta conmigo/.test(t)))mal.push("asoma con una sola frase");
 // interesarse lo adelanta; aceptar crea el encargo
 abre();pulsa("¿Qué tal todo?");_dbg.charla.hilo.gesto="triste";_dbg.charlaMenu("tobias");if(!pulsa(/Con calma|pesa menos/))mal.push("falta la reacción de apoyo");if(!bot().includes("Cuenta conmigo"))mal.push("escuchar no hace que lo cuente: "+bot());
 pulsa("¿Y qué hay para mí?");if(!/\d/.test(dice()))mal.push("no dice la paga: "+dice());pulsa("Cuenta conmigo");const x=E().encargos[0];if(!x||x.npc!=="tobias")mal.push("no se crea el encargo");
 // ya con un encargo suyo no pide otro
 for(let i=0;i<6;i++)pulsa(bot().find(t=>!REAC.test(t)));if(E().encargos.length!==1)mal.push("pide dos a la vez");
 // cortarle lo cierra
 abre();pulsa("¿Qué tal todo?");_dbg.charla.hilo.gesto="triste";_dbg.charlaMenu("tobias");pulsa(/Quejarse|Así andan/);for(let i=0;i<8;i++)pulsa(bot().find(t=>!REAC.test(t)));if(bot().some(t=>/verdad\?|no es todo|ha pasado/.test(t))||_dbg.charla.hilo.asunto)mal.push("cortarle no lo cierra");
 // a los de carácter duro les gusta la franqueza y no los halagos
 con("brokk");pulsa("¿Qué tal todo?");_dbg.charla.hilo.gesto="triste";_dbg.charlaMenu("brokk");const c0=(E().relaciones.brokk||{}).confianza;pulsa(/Quejarse|Así andan/);if(!(E().relaciones.brokk.confianza>c0))mal.push("a Brokk no le gusta la franqueza");
 // decir que no: no insiste ese día
 abre();_dbg.charla.hilo.abierto=1;pulsa("¿Qué tal todo?");if(!pulsa("Ahora no puedo"))mal.push("no se puede rechazar");_dbg.cerrarModal();_dbg.hablarCon("tobias");_dbg.charla.hilo.abierto=1;if(_dbg.HILO_CHARLA.favorDe("tobias"))mal.push("insiste el mismo día");
 // lo que tiene que contarte abre la charla; contado, no salen otros temas
 const h=HISTORIAS.find(b=>b.npc==="tobias"&&!b.busca&&!b.gana);con("tobias",(E,H)=>H.pend.push({id:h.id}));if(!_dbg.charla.hist||_dbg.charla.hist.id!==h.id)mal.push("no empieza por lo que tiene que contarte: "+dice());
 for(let i=0;i<8&&_dbg.charla.hist;i++)pulsa(bot()[0]);if(_dbg.charla.hist||bot().length)mal.push("tras la historia quedan opciones: "+bot());
 _dbg.cerrarModal();_dbg.hablarCon("tobias");if(_dbg.charla.hist||!bot().includes("¿Qué tal todo?"))mal.push("la siguiente charla no vuelve a los temas: "+bot());
 // un tema no salta a otro asunto ni ofrece respuestas genéricas
 con("tobias",E=>E.relaciones.tobias={confianza:4,recuerdos:[],saludado:1});const pro=OPCIONES_NPC.tobias.propia[0];for(let i=0;i<20&&!pulsa(pro);i++){pulsa(bot()[0]);_dbg.cerrarModal();_dbg.hablarCon("tobias")}if(bot().length)mal.push("tras «"+pro+"» siguen respuestas: "+bot());
 // con cinco encargos en marcha una historia que da encargo espera, sin quedarse en blanco
 const g=HISTORIAS.find(b=>b.npc==="tobias"&&!b.busca&&b.usaEnc);con("tobias",(E,H)=>{H.pend.push({id:g.id});E.encargos=[1,2,3,4,5].map(i=>({id:"h9"+i,npc:"x"+i,titulo:"x",tipo:"cazar",esp:"rata",n:3,prog:0,K:1,nivel:1,dia:0}))});if(_dbg.charla.hist||!bot().includes("¿Qué tal todo?")||!_dbg.H.pend.length)mal.push("con cinco encargos se atasca: "+bot());
 // escolta
 con("fenna");_dbg.charla.hilo.abierto=1;pulsa("¿Qué tal todo?");if(!pulsa(/verdad\?|no es todo|ha pasado/)||!bot().includes("Te acompaño"))mal.push("la escolta no sale hablando: "+bot());
 // preguntar por una zona orienta el favor
 con("ysolde",E=>E.pj.nivel=14);_dbg.charla.hilo.zona="bosque";const fz=_dbg.HILO_CHARLA.favorDe("ysolde");if(ALDEA.zonas.some(z=>z.id==="bosque")&&fz[1]!=="savia")mal.push("la zona no orienta el favor: "+fz);
 // entregar sigue a la vista desde el saludo
 con("tobias",E=>E.encargos=[{id:"h1",npc:"tobias",titulo:"Prueba",tipo:"cazar",esp:"rata",n:1,prog:1,K:1,nivel:1,dia:0}]);if(!pulsa("Vengo a entregar «Prueba»")||!E().encargos[0].hecho)mal.push("no se entrega");
 // regalo
 con("tobias",E=>E.pj.inventario.push({id:"vendas",nombre:"Vendas",n:1,tipo:"vendas",valor:2}));const rg=[...document.querySelectorAll('#serv button')].find(x=>/regalo/.test(x.textContent));if(!rg)mal.push("falta el regalo");else{rg.click();pulsa(/Vendas/);if(!bot().includes("¿Qué tal todo?"))mal.push("tras el regalo no sigue la charla")}
 return mal});ok(r,'lo que dices y haces cambia la charla y el encargo sale hablando');ok(errs,'sin errores de página');
if(capt){const foto=n=>p.waitForTimeout(500).then(()=>p.screenshot({path:path.join(capt,n+'.png')}));await p.evaluate(()=>con("elvira"));await foto('1-saludo');await p.evaluate(()=>pulsa("¿Qué tal todo?"));await foto('2-reaccion');await p.evaluate(()=>{pulsa(/sueño|preocupa|Con calma/)||pulsa(bot().find(t=>!REAC.test(t)))});await foto('3-sigue');await p.evaluate(()=>{pulsa(/verdad\?|no es todo|ha pasado/)});await foto('4-asunto')}
console.log(A.join('\n'));await b.close();srv.close();process.exitCode=A.some(l=>l.startsWith('FALLA'))?1:0})().catch(e=>{console.log(A.join('\n'));console.error(e.stack);process.exit(1)});
