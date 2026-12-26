// Prueba del regreso de los jefes (regreso.js): se van al vencerlos, vuelven pasados unos días con más nivel, las partidas de antes sirven y los que no regresan siguen caídos.
// Uso, desde la raíz: node herramientas/prueba_regreso.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..');
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage(),fallos=[];p.on('pageerror',e=>fallos.push('error de página: '+e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:60000});
const R=await p.evaluate(()=>{const mal=[],D=_dbg,ok=(c,t)=>{if(!c)mal.push(t)};empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));
 const E=D.E,donde=k=>Object.keys(MAPAS).find(id=>(MAPAS[id].spawns||[]).some(s=>s.especie===k));
 const hay=k=>{const id=donde(k);D.entrarMapa(id,...(MAPAS[id].inicio||[1,1]),"abajo");return D.ents.filter(x=>x.tipo==="monstruo"&&x.esp===k).length};
 for(const k in REGRESO){ok(ESPECIES[k]&&ESPECIES[k].jefe,k+": no es un jefe");ok(donde(k),k+": sin sitio en ningún mapa");ok(REGRESO[k].cae&&REGRESO[k].vuelve,k+": sin texto");if(!donde(k))continue;
  E.vencidos=[];E.regresos={};E.hist=E.hist||{hechas:{},flags:{}};E.hist.hechas={};E.hist.flags={};ok(hay(k)===1,k+": no está la primera vez");
  if(REGRESO[k].tras){jefeCae(E,k);E.min+=ESPERA_JEFE*3;ok(hay(k)===0&&!jefesDeVuelta(E).length,k+": vuelve antes de decidir el final");ok(!despedidaJefe(k,0),k+": despedida antes de decidir");
   for(const d of["al","au","ho","mq","os","ps","ph"])E.hist.hechas[d+"_decidir"]={dia:1,eleccion:"x"};for(const f of["veta_sellada","vientos_libres","once_abre"])E.hist.flags[f]=1;E.vencidos=[];E.regresos={}}
  ok(jefeCae(E,k)===true,k+": no anota la derrota");ok(jefeCae(E,k)===false,k+": la anota dos veces");ok(hay(k)===0,k+": sigue ahí recién vencido");
  E.min+=ESPERA_JEFE;ok(hay(k)===1,k+": no vuelve");ok(jefesDeVuelta(E).length===1&&!jefesDeVuelta(E).length,k+": la noticia no sale una sola vez");
  const N=ESPECIES[k].nivel,m=crearMonstruoNivel(k,0,1);ok(m.N===N+SUBE_JEFE&&m.vez===1,k+": nivel al volver "+m.N);ok(m.vidaMax>crearMonstruo(k).vidaMax,k+": no aguanta más");
  ok(crearMonstruoNivel(k,0,60).N===60,k+": no alcanza a quien pelea");
  ok(jefeCae(E,k)&&E.regresos[k].n===2&&E.vencidos.filter(x=>x===k).length===1,k+": segunda derrota mal anotada");
  E.regresos[k].n=MAX_REGRESOS;E.regresos[k].t=E.min;ok(hay(k)===1,k+": falta el quinto regreso");ok(crearMonstruoNivel(k,0,1).N===N+SUBE_JEFE*MAX_REGRESOS,k+": nivel del quinto regreso");
  jefeCae(E,k);E.min+=ESPERA_JEFE*3;ok(hay(k)===0&&!jefesDeVuelta(E).length,k+": vuelve por sexta vez");ok(/no habrá regreso/.test(despedidaJefe(k,MAX_REGRESOS)),k+": sin despedida final")}
 // el relevo de Grukk no repite sus trofeos
 E.vencidos=["grukk"];E.regresos={grukk:{n:1,t:E.min}};const g=crearMonstruoNivel("grukk",0,1);ok(g.nombre==="Grukk el Joven","relevo sin nombre propio");ok(!botin(g).items.some(i=>i.prueba==="grukk"),"el relevo repite el hacha");
 E.vencidos=[];E.regresos={};ok(botin(crearMonstruoNivel("grukk",0,1)).items.some(i=>i.prueba==="grukk"),"Grukk ya no da su hacha");
 // partida de antes: jefe caído sin fecha de regreso; empieza a contar ahora
 E.vencidos=["juncia","engendro"];delete E.regresos;E.hist.flags={};ok(hay("juncia")===0,"partida vieja: Juncia aparece de golpe");E.min+=ESPERA_JEFE;ok(hay("juncia")===1,"partida vieja: Juncia no vuelve");ok(hay("engendro")===0,"el Engendro vuelve sin decidir la Veta");E.hist.flags.veta_sellada=1;jefesDeVuelta(E);E.min+=ESPERA_JEFE;ok(hay("engendro")===1,"partida vieja con la Veta decidida: no llega el sucesor");
 // en red: la derrota de otro, el regreso y una segunda derrota valen aquí
 E.vencidos=[];E.regresos={};E.multi={jid:"yo",codigo:"ABCD",miembros:[{jid:"yo",nombre:"Yo"},{jid:"otro",nombre:"Ana"}]};
 const msg=r=>D.mundoMsg({de:"otro",v:[["juncia","otro"]],r,f:[],m:[],h:[],z:[],d:[],c:[]});
 msg([["juncia",1,E.min+100]]);ok(E.vencidos.includes("juncia")&&E.regresos.juncia.t===E.min+100,"red: no toma la fecha de vuelta ajena");ok(hay("juncia")===0,"red: sigue ahí");
 E.min+=100;ok(hay("juncia")===1,"red: no vuelve");msg([["juncia",2,E.min+500]]);ok(E.regresos.juncia.n===2&&!D.ents.some(x=>x.esp==="juncia"),"red: la segunda derrota no llega");
 msg([["juncia",1,E.min+50]]);ok(E.regresos.juncia.n===2,"red: un aviso viejo deshace la derrota");delete E.multi;
 // ganar de verdad un combate contra quien vuelve
 E.vencidos=["juncia"];E.regresos={juncia:{n:1,t:E.min}};E.pj.nivel=30;hay("juncia");for(let i=0;i<4;i++)D.cerrarModal();const e=D.ents.find(x=>x.esp==="juncia");D.iniciarCombate(e);const C=D.CB;
 if(!C)mal.push("no se puede abrir el combate (falta CB en _dbg)");else{ok(C.enem[0].nombre==="La Hija de Juncia","combate: sin el nombre del relevo");C.enem.forEach(m=>m.vida=0);C.fin="victoria";D.terminarCombate(C);ok(E.regresos.juncia.n===2&&E.min<E.regresos.juncia.t,"combate: no anota la derrota");ok(document.getElementById("modal").textContent.includes("se hunde entre los juncos"),"combate: sin despedida")}
 return{n:Object.keys(REGRESO).length,mal}});
fallos.push(...R.mal);
console.log(fallos.length?fallos.join('\n'):`OK: ${R.n} jefes regresan`);process.exitCode=fallos.length?1:0;await b.close();srv.close()})();
