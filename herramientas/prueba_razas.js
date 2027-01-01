// Prueba de los rasgos de raza. Uso, desde la raíz del repo: node herramientas/prueba_razas.js
// Necesita Playwright. Sirve la carpeta en un puerto local, abre index.html y comprueba reglas, matemática y guardado.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const out=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t);
 const nuevo=raza=>crearPersonaje({nombre:"Prueba",raza,clase:"guerrero",talento:"",aspecto:{},personalidad:"",rasgos:[]});
 const base=nuevo("humano");
 // Herrería, Alquimia y cocina: puntos sobre la prueba, con los mismos atributos
 for(const[raza,esp]of Object.entries({humano:[0,0,0],enano:[10,0,0],gnomo:[5,10,5],tiflin:[0,0,0]}))["forja","alquimia","cocina"].forEach((m,i)=>{const d=extraPrueba({...base,raza},m)-extraPrueba(base,m);ok(Math.abs(d-esp[i])<1e-9,`${raza} en ${m}: +${d}`)});
 for(const raza of["humano","enano","gnomo"])for(const m of["forja","alquimia"]){const c=chances({...base,raza},m);A.push(`info: ${raza} ${m}: mal ${c.def} %, lograda ${c.log} %`)}
 // Economía: aun con el bono y el oficio al máximo, fabricar para vender (50 % del precio) no da dinero en los consumibles
 let peor=0;for(const r of Object.values(RECETAS)){if(!r.da.objeto||!r.da.n)continue;const v=valor(itemBib(r.da.objeto)),n=r.da.n;peor=Math.max(peor,(/^cana_/.test(r.da.objeto)?n:n+1)*Math.floor(v*.6)/costeReceta(r))}
 ok(peor<1,"vender lo fabricado nunca cubre el coste (máximo "+peor.toFixed(2)+")");
 const D=_dbg,partida=raza=>{empezarPartida(nuevo(raza));const E=D.E;E.pj.cobre=500;return E};
 // Piezas: aun con +10, una obra lograda vendida (50 %) no suele pasar del coste; se mira la media
 for(const R of["humano","enano"]){let peorP=0;for(const[id,r]of Object.entries(RECETAS)){if(!r.da.pieza)continue;const pj={...base,raza:R,oficios:{herreria:100}},c=chances(pj,r.mesa,15),v=k=>valor(piezaForjada(r,r.da.pieza[0],k,pj))*.5,m=(c.def*v("defectuoso")+(100-c.def-c.log)*v("normal")+c.log*v("logrado"))/100;peorP=Math.max(peorP,m/costeReceta(r))}
 A.push("info: piezas, venta media ÷ coste como máximo "+peorP.toFixed(2)+` (${R}, oficio 100, ventana perfecta)`)}
 // Trato del semielfo: +20 % al ganar, igual al perder
 const gana=(raza,d)=>{partida(raza);return D.cambiarRel("pip",d,"x")};
 ok(Math.abs(gana("semielfo",3)-gana("humano",3)*1.2)<.002&&gana("humano",3)>0,`semielfo gana ${gana("semielfo",3)} donde un humano gana ${gana("humano",3)}`);
 ok(gana("semielfo",-3)===gana("humano",-3),"perder aprecio es igual");
 // Sentidos élficos: pasadizos de la Cripta y la roca de los Llanos
 const halla=raza=>{partida(raza);const E=D.E;let n=0,saltos=0;for(let i=0;i<1000;i++){E.mapa="cripta_1";E.zona={dia:{},hecho:{}};E.secretos={};E.pj.inventario=[];E.pj.vida=recursos(E.pj).vida;const v=E.pj.vida;D.usarZona(MAPAS.cripta_1.objs.find(o=>o.x===26&&o.y===17&&o.tipo==="roca"));if(E.zona.hecho["cripta_1:26,17"]){n++;if(E.pj.vida<v)saltos++}}return{pct:n/10,saltos:saltos/n,per:E.pj.atr.per}};
 const h=halla("humano"),e=halla("elfo");ok(Math.abs(e.pct-(20+e.per/2+25))<5&&e.pct>h.pct+18,`pasadizos: ${h.pct.toFixed(0)} % humano, ${e.pct.toFixed(0)} % elfo`);ok(h.saltos===1&&Math.abs(e.saltos-.5)<.07,`trampa: salta ${(100*e.saltos).toFixed(0)} % de las veces al elfo`);
 {const E=partida("elfo"),c=E.pj.cobre;E.mapa="llanos_1";D.usarZona(MAPAS.llanos_1.objs.find(o=>o.x===3&&o.y===9&&o.tipo==="roca"));ok(E.pj.cobre===c+30,"el elfo ve lo escondido en los Llanos sin el rumor")}
 return A});
// De noche: captura del mismo sitio con cada raza (con FOTOS=carpeta) y claridad media de la pantalla
const luz={};for(const raza of["humano","elfo","tiflin"]){await p.evaluate(r=>{empezarPartida(migrarPJ(crearPersonaje({nombre:"Lin",raza:r,clase:"mago",talento:"",aspecto:{},personalidad:"",rasgos:[]})))},raza);
 for(let i=0;i<30;i++){if(!await p.evaluate(()=>{const c=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/^Saltar/.test(b.textContent))||document.querySelector('.cine-ok');if(c)c.click();document.querySelectorAll('.cine').forEach(x=>x.remove());if(!document.querySelector('#capa').hidden)_dbg.cerrarModal();return!!c}))break;await p.waitForTimeout(150)}
 await p.evaluate(()=>{const f=fecha(_dbg.E.min);_dbg.E.min+=(25*60-f.h*60-f.m)%1440});await p.waitForTimeout(1200);luz[raza]=await p.evaluate(()=>{const c=document.getElementById('mapa'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s/(d.length/4*3)});
 if(process.env.FOTOS)await p.screenshot({path:`${process.env.FOTOS}/noche_${raza}.png`})}
out.push((luz.tiflin>luz.elfo&&luz.elfo>luz.humano?'OK  ':'FALLA ')+`de noche se ve más: humano ${luz.humano.toFixed(1)}, elfo ${luz.elfo.toFixed(1)}, tiflin ${luz.tiflin.toFixed(1)}`);
out.forEach(l=>console.log(l));if(errs.length)console.log('Errores de página:',errs);
const mal=out.filter(l=>l.startsWith('FALLA')).length+errs.length;console.log(mal?`${mal} fallos`:'Todo bien');await b.close();srv.close();process.exit(mal?1:0)})();
