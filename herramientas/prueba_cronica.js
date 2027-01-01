// Prueba de cronica.js: el mundo sigue tras el día 75 (trama sin resolver, lo que viene tras cada final, temporadas, criaturas y precios).
// Uso, desde la raíz del repo: node herramientas/prueba_cronica.js [archivo para una captura del diario]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),capt=process.argv[2],tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));
 window.IDS=Object.keys(CRONICA);window.minDe=(dia,h=12)=>(dia-1)*1440+h*60-HORA_INICIO;
 window.nueva=(al,dia=1)=>{const E=_dbg.E;usarAldea(al);_dbg.cerrarModal();E.hist=undefined;E.cronica=undefined;E.eventos=[];E.registro=[];E.muertos={};E.multi=undefined;E.etapa=1;E.vencidos=[];E.min=minDe(dia);E.pj.nivel=15;_dbg.H;return E};
 window.decidir=(al,fin,dia)=>{const H=_dbg.H;H.flags[fin]=1;if(ALDEAS[al].decide)H.hechas[ALDEAS[al].decide]={dia,eleccion:"x"}};
 // pasa los días de verdad (pasar) y apunta en cuál se contó cada cosa
 window.correr=(E,de,a)=>{const l=[];for(let d=de;d<=a;d++){E.eventos=[];_dbg.pasar(minDe(d)-E.min);E.eventos.filter(e=>e.texto.startsWith("En el pueblo: ")).forEach(e=>l.push([d,e.texto.slice(14)]))}return l}});
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.waitForTimeout(400);
// 1) datos: siete aldeas, todos los finales, temporadas sin pisarse, efectos sobre cosas que existen
let r=await p.evaluate(()=>{const mal=[];if(IDS.length!==7)mal.push("aldeas "+IDS.length);const fuente=[...HISTORIAS.flatMap(h=>Object.values(h.esc).flatMap(n=>(n.op||[]).map(o=>[h.id,o[1]&&o[1].flag])))];
 for(const id of IDS){const A=ALDEAS[id],q=id+": ",T=A.temporadas;
  A.trama.forEach((t,i)=>{if(i&&t[0]<=A.trama[i-1][0])mal.push(q+"trama desordenada")});if(A.trama[A.trama.length-1][0]<=75)mal.push(q+"la trama acaba el 75");
  if(A.decide){const f=fuente.filter(([h,k])=>h===A.decide&&k).map(x=>x[1]).sort().join();if(f!==Object.keys(A.tras).sort().join())mal.push(q+"finales "+f)}
  T.forEach((t,i)=>{const fin=t[0]+t[1]-1,sig=T[i+1];if(t[0]<1||fin>360||sig&&sig[0]<=fin)mal.push(q+"temporada "+t[2])});
  for(const e of [...A.trama,...Object.values(A.tras).flat()].map(x=>x[2]).concat(T.map(t=>t[4])).filter(Boolean)){
   if(e.cria){const[m,s,n,a]=e.cria;if(!MAPAS[m]||aldeaDeMapa(m)!==id||!ESPECIES[s]||!(n>0)||a[2]>=MAPAS[m].w||a[3]>=MAPAS[m].h)mal.push(q+"criatura "+e.cria);else{const niv=MAPAS[m].spawns.filter(x=>!x.cr&&!x.ev).map(x=>ESPECIES[x.especie].nivel);if(ESPECIES[s].nivel>Math.max(...niv)+1)mal.push(q+s+" muy fuerte para "+m)}}
   if(e.precio&&(!A.tiendas[e.precio[0]]||e.precio[1]<.85||e.precio[1]>1.1))mal.push(q+"precio "+e.precio)}}return mal});
ok(!r.length,'fichas completas y con sentido '+r.join('; '));
// 2) sin resolver nada: dos años y pico, cada texto una vez (las temporadas, una por año) y sin huecos largos
r=await p.evaluate(()=>{const mal=[];let hueco=0,n=0;for(const id of IDS){const E=nueva(id),l=correr(E,2,800),A=ALDEAS[id],cu=t=>l.filter(x=>x[1]===t).length;n+=l.length;
  A.trama.slice(1).forEach(t=>{if(cu(t[1])!==1||l.find(x=>x[1]===t[1])[0]!==t[0])mal.push(id+" trama "+t[0]+" "+cu(t[1]))});
  A.temporadas.forEach(t=>{const esp=[0,1,2].filter(a=>a*360+t[0]>75&&a*360+t[0]<=800).length;if(cu(t[3])!==esp)mal.push(id+" "+t[2]+" "+cu(t[3])+"/"+esp)});
  l.forEach((x,i)=>{if(i&&x[0]>75)hueco=Math.max(hueco,x[0]-l[i-1][0])});if(fecha(E.min).anio!==414)mal.push("año "+fecha(E.min).anio)}return{mal,hueco,n}});
ok(!r.mal.length,`800 días en cada aldea: ${r.n} avisos, hueco más largo ${r.hueco} días `+r.mal.join('; '));
// 3) cada final: la trama vieja se calla y vienen sus tres pasos, en su día
r=await p.evaluate(()=>{const mal=[];let n=0;for(const id of IDS)for(const fin in ALDEAS[id].tras)for(const d0 of[30,90]){n++;const E=nueva(id);correr(E,2,d0);decidir(id,fin,d0);const l=correr(E,d0,d0+200),A=ALDEAS[id];
  if(l.some(x=>A.trama.some(t=>t[1]===x[1])))mal.push(fin+" sigue la trama");const v=l.filter(x=>A.tras[fin].some(t=>t[1]===x[1])).map(x=>x[0]-d0).join();if(v!==A.tras[fin].map(t=>t[0]).join())mal.push(fin+" pasos "+v)}return{mal,n}});
ok(!r.mal.length&&r.n===42,`${r.n} finales (decididos antes y después del 75) `+r.mal.join('; '));
// 4) criaturas de más: solo en su temporada, en vivo y al entrar
r=await p.evaluate(()=>{const mal=[];let n=0;for(const id of IDS)for(const t of ALDEAS[id].temporadas.filter(t=>t[4].cria)){n++;const[m,esp,k]=t[4].cria,E=nueva(id,t[0]-1),cu=()=>_dbg.ents.filter(e=>e.spawn&&e.spawn.cr&&e.esp===esp).length,ir=()=>{const M=MAPAS[m];_dbg.entrarMapa(m,...(M.inicio||Object.values(MAPAS).flatMap(q=>q.salidas).find(q=>q.destino===m&&q.llegada).llegada))};
  decidir(id,Object.keys(ALDEAS[id].tras)[0],t[0]-1);ir();if(cu())mal.push(t[2]+" antes");E.min=minDe(t[0]);_dbg.refrescarMapa();if(cu()!==k)mal.push(t[2]+" en vivo "+cu()+"/"+k);ir();if(cu()!==k)mal.push(t[2]+" al entrar "+cu());E.min=minDe(t[0]+t[1]);_dbg.refrescarMapa();if(cu())mal.push(t[2]+" no se van")}return{mal,n}});
ok(!r.mal.length&&r.n>=15,`${r.n} temporadas con criaturas `+r.mal.join('; '));
r=await p.evaluate(()=>{const n=()=>Object.values(MAPAS).reduce((t,M)=>t+(M.spawns||[]).filter(q=>q.cr).length,0),a=n();decorarMapas();return[a,n()]});ok(r[0]>0&&r[0]===r[1],'no se repiten al redecorar los mapas: '+r.join());
// 5) precios: la tienda cobra lo que dice y nunca se gana dinero comprando y revendiendo, ni con el mejor talento
r=await p.evaluate(()=>{const mal=[];let peor=9,n=0;const tal=["","Ojo de Mercader","Labia de Feria",...IDS.flatMap(i=>ALDEAS[i].sauce.talentos.filter(t=>t.regateo).map(t=>t.nombre))];
 for(const id of IDS)for(const fin of["",...Object.keys(ALDEAS[id].tras)])for(let d=76;d<=436;d+=3){const E=nueva(id,d);if(fin)decidir(id,fin,1);for(const t in ALDEAS[id].tiendas){const f=factorCronica(t,E,d);if(f<.7||f>1.25)mal.push(t+" "+f);for(const x of tal){const pj={...E.pj,talento:x};n++;const k=(1-descuento(pj))*f/(.5+(x==="Ojo de Mercader"?.1:0));if(k<peor)peor=k}}}
 const E=nueva("vado_de_sauces",131);_dbg.entrarMapa("horno",...MAPAS.horno.inicio||[5,6]);E.pj.talento="";_dbg.abrirTienda("horno");const L=TIENDAS.horno.vende(E.pj),b=[...document.querySelectorAll("[data-c]")].map(x=>x.textContent),q=L.map(it=>dinero(Math.max(1,Math.round(precioCompra(E.pj,it)*.85))));_dbg.cerrarModal();
 return{mal:[...new Set(mal)],peor,n,igual:b.join()===q.join()&&b.length>0}});
ok(!r.mal.length&&r.peor>1&&r.igual,`precios: comprar cuesta siempre al menos ${r.peor.toFixed(2)} veces lo que pagan por revender `+r.mal.join('; '));
// 6) partida guardada antes de este cambio, ya pasado el 75; y otra con la Veta decidida hace tiempo
r=await p.evaluate(()=>{const o=[];let E=nueva("vado_de_sauces",200);E.etapa=4;let l=correr(E,200,201);o.push(l.length>=1,E.etapa===7,!correr(E,202,203).length);
 E=nueva("vado_de_sauces",200);decidir("vado_de_sauces","veta_sellada",0);l=correr(E,200,209);o.push(!l.some(x=>ALDEAS.vado_de_sauces.tras.veta_sellada.some(t=>t[1]===x[1])),E.cronica.vado_de_sauces.dia===200);o.push(correr(E,210,211).length===1);
 const g=JSON.parse(JSON.stringify(E.cronica));o.push(g.vado_de_sauces.dia===200);return o});ok(r.every(Boolean),'partidas antiguas: '+r.join());
// 7) al llegar a otra aldea se cuenta cómo está; rumores y diario
r=await p.evaluate(()=>{const o=[];let E=nueva("vado_de_sauces",155);correr(E,155,156);usarAldea("hornalba");const l=correr(E,156,157);o.push(l.length===1&&l[0][1]===ALDEAS.hornalba.trama[5][1]);usarAldea("vado_de_sauces");o.push(!correr(E,158,158).length);
 E=nueva("vado_de_sauces",131);decidir("vado_de_sauces","veta_sellada",1);correr(E,131,132);_dbg.abrirPanel("misiones");const t=document.body.innerText;o.push(/cómo está vado de sauces/i.test(t),t.includes("La siega"),t.includes("comprar cuesta un 15 % menos"),!/undefined|NaN/.test(t));return o});ok(r.every(Boolean),'llegada, diario y efecto explicado: '+r.join());
if(capt)await p.screenshot({path:capt,type:'jpeg',quality:80});
A.forEach(l=>console.log(l));errs.forEach(e=>console.log('FALLA error de página: '+e));await b.close();srv.close();process.exit(A.some(l=>l.startsWith('FALLA'))||errs.length?1:0)})();
