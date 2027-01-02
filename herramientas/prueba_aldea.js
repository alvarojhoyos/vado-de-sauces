// Prueba de una aldea entera: mapas (se llega a todo andando) e historias (todas las opciones). Uso, desde la raíz del repo: node herramientas/prueba_aldea.js <id de la aldea>
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..'),ID=process.argv[2]||'prado_hondo',A=[];
const T={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1300,height:1000}});p.on('pageerror',e=>A.push('FALLA error de página: '+e.stack.slice(0,300)));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))console.log(m.text())});
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=${ID}`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:60000});
await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
for(let i=0;i<20&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.waitForTimeout(800);await p.evaluate(()=>{for(let v;v=document.getElementById('vamos');)v.click()});
const m=await p.evaluate(ID=>{const mal=[];const A=ALDEAS[ID],F=(_dbg.E.hist=_dbg.E.hist||{}).flags=_dbg.E.hist.flags||{};Object.values(LUGARES).forEach(L=>(L.suelos||[]).forEach(c=>F[UTIL_LUGAR.marca(L.id,c.con)]=1)); // lava y puentes, ya resueltos: cerrados los mira prueba_mazmorras.js
 for(const id of mapasDeAldea(A)){const M=MAPAS[id];_dbg.entrarMapa(id,...M.inicio,"abajo");const m=_dbg.mapa,vis=new Set([M.inicio.join()]),q=[M.inicio];const sal=[...m.salidas.flatMap(s=>Array.from({length:(s.w||1)*(s.h||1)},(_,i)=>[s.x+i%(s.w||1),s.y+(i/(s.w||1)|0)]))];
 while(q.length){const[x,y]=q.shift();for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+c,k=X+","+Y;if(X<0||Y<0||X>=m.w||Y>=m.h||vis.has(k)||m.solido[Y][X])continue;vis.add(k);q.push([X,Y])}}
 const cerca=(x,y)=>[[0,0],[1,0],[-1,0],[0,1],[0,-1],[0,2]].some(([a,c])=>vis.has((x+a)+","+(y+c)));
 if(m.solido[M.inicio[1]][M.inicio[0]])mal.push(id+" inicio sólido");
 sal.forEach(([x,y])=>{if(!vis.has(x+","+y))mal.push(`${id} salida ${x},${y} no se alcanza`)});m.salidas.forEach(s=>{if(s.destino){const D=MAPAS[s.destino];if(!D)mal.push("sin mapa "+s.destino);else{_dbg.entrarMapa(s.destino,...s.llegada,"abajo");if(_dbg.mapa.solido[s.llegada[1]][s.llegada[0]])mal.push(`${id}→${s.destino} llega a sólido`)}}});
 m.puertas.forEach(p=>{if(!cerca(p.x,p.y+1)&&p.destino)mal.push(id+" puerta "+p.destino)});m.npcs.forEach(n=>{if(!cerca(n.x,n.y))mal.push(id+" npc "+n.id)});
 m.objs.forEach(o=>{if(o.texto&&!cerca(o.x,o.y))mal.push(`${id} ${o.tipo} ${o.x},${o.y} con texto inalcanzable`)});
 m.spawns.forEach(s=>{const[a,c,d,e]=s.area;let n=0;for(let y=c;y<=e;y++)for(let x=a;x<=d;x++)if(vis.has(x+","+y))n++;if(n<(s.jefe||s.guarda?1:6))mal.push(id+" spawn "+s.especie+" "+n)});
 for(const o of m.objs)if(!["casa","arbol","pino","sauce","alfombra"].includes(o.tipo)&&!PROP[o.tipo]&&!PROP[o.tipo.replace("_obj","").replace("_int","")])mal.push("objeto sin dibujo "+o.tipo)}
 return mal},ID);A.push(m.length?"FALLA mapas: "+m.join("; "):"OK  mapas: inicio, salidas, puertas, vecinos, textos y criaturas al alcance");
const h=await p.evaluate(ID=>{const mal=[],D=_dbg,E=D.E,gente=ALDEAS[ID].npcs;
 const bot=()=>[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&!x.closest('#dock'));
 const ir=id=>{const n=Object.keys(MAPAS).find(k=>(MAPAS[k].npcs||[]).some(n=>n.id===id)),q=MAPAS[n].npcs.find(n=>n.id===id);D.cerrarModal();D.entrarMapa(n,q.x,q.y+1)};
 const mats={moras:1,ruda_silvestre:1};Object.values(FICHA).forEach(F=>{(F.mat||[]).forEach(q=>{if(q)mats[q[0]]=1});if(F.extra)mats[F.extra[0]]=1});for(const id in gente)for(const q of (DIALOGO[id]||{}).pide||[])if(q[0]==="entregar"?!mats[q[1]]:!ESPECIES[q[1]])mal.push(id+" pide algo que no existe: "+q[1]);for(const q of MISIONES)if(q.entrega&&!mats[q.entrega])mal.push(q.id+" pide algo que no existe: "+q.entrega);
 for(const id in gente){E.min=1440+240;ir(id);D.hablarCon(id);if(!D.charla)mal.push("no se puede hablar con "+id)}
 E.gremio=1;for(const b of HISTORIAS.filter(b=>gente[b.npc]))for(const[nid,n]of Object.entries(b.esc))for(const o of n.op||[]){if(nid!=="inicio")continue; // cada opción de la primera escena, hasta el final
  E.min=1440*2+240;E.encargos=[];E.pj.nivel=18;E.pj.cobre=500;E.pj.inventario=[];E.vencidos=Object.keys(ESPECIES).filter(e=>ESPECIES[e].jefe);const H=D.H;H.flags={};H.hechas={};H.pend=[{id:b.id,dia:1}];
  HALLAZGOS.forEach(h=>H.flags["hallo_"+h.id]=1);if(o[3])for(const m of (o[3]+"").matchAll(/flags\.(\w+)/g))H.flags[m[1]]=1;
  if(o[3])for(const m of (o[3]+"").matchAll(/(?<!!)tiene\(S,"(\w+)"/g))E.pj.inventario.push({id:m[1],nombre:m[1],n:1,material:true}); // lo que la opción exige llevar encima
  ir(b.npc);if(!D.abrirHist(b.id)){mal.push("no abre "+b.id);break}const busca=f=>{for(let k=0;k<6;k++){const q=bot().find(f);if(q)return q;const m=bot().find(q=>q.textContent==="Más respuestas…");if(!m)return;m.click()}}; // solo se ven tres: la tercera enseña las siguientes
  const x=busca(q=>q.textContent.includes(o[0]));if(!x){mal.push(`${b.id}: no sale «${o[0]}»`);continue}x.click();
  for(let g=0;g<6&&!bot().some(q=>/Despedirse/.test(q.textContent));g++){const y=busca(q=>Object.values(b.esc).some(n=>(n.op||[]).some(o=>q.textContent.includes(o[0]))));if(!y)break;y.click()}
  if(!H.hechas[b.id])mal.push(b.id+": no queda hecha");if(!bot().some(q=>/Despedirse/.test(q.textContent)))mal.push(b.id+": sin final desde «"+o[0]+"»");if(o[1].enc&&!(E.encargos||[]).some(e=>e.beat===b.id))mal.push(b.id+": no da su encargo");
  const raro=/undefined|NaN|\[object/.exec(document.body.innerText);if(raro)mal.push(b.id+": "+raro[0])}
 for(const m of MISIONES.filter(m=>gente[m.pide]&&!m.lejos))if(m.esp?!Object.values(ALDEAS[ID].mapas).flat().some(k=>MAPAS[k].spawns.some(s=>s.especie===m.esp)):0)mal.push("encargo sin criatura en la comarca: "+m.id);
 return mal},ID);A.push(h.length?"FALLA historias: "+h.join("; "):"OK  historias: todas se abren, cada opción llega al final y da su encargo");
// Preparado mientras está puesta otra aldea (al cargar la partida o al abrir el mapa), cada mapa conserva sus dibujos.
const d=await p.evaluate(ID=>{const A=ALDEAS[ID],foto=id=>{MAPAS[id].listo=0;return _dbg.prepararMapa(id).dibujables.map(d=>d.a.img.toDataURL()).join()};
 return mapasDeAldea(A).filter(id=>{usarAldea(ID);const bien=foto(id);usarAldea(ID===ALDEA_BASE?"prado_hondo":ALDEA_BASE);return foto(id)!==bien})},ID);A.push(d.length?"FALLA dibujos de otra aldea en: "+d.join(", "):"OK  dibujos: cada mapa conserva los de su aldea");
console.log(A.join("\n"));await b.close();srv.close();process.exit(A.some(l=>l.startsWith("FALLA"))?1:0)})();
