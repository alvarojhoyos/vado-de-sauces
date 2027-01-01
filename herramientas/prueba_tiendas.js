// Prueba de las cajas de las tiendas (T38). Uso, desde la raíz del repo: node herramientas/prueba_tiendas.js
// Necesita Playwright. Sirve la carpeta en un puerto local, abre index.html y comprueba la caja, la tienda y la economía.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000}).catch(()=>{});
const out=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t);
 // reglas de la caja
 const cj={};let c=caja(cj,"almacen",1);ok(c.c===1000,"empieza llena con 10 oro (aldea)");
 c.c=0;c=caja(cj,"almacen",1);ok(c.c===0,"el mismo día no repone");
 c=caja(cj,"almacen",2);ok(c.c===200,"un día repone 2 plata");
 c=caja(cj,"almacen",9);ok(c.c===1000,"no pasa del capital al reponer");
 c.c=1500;c=caja(cj,"almacen",11);ok(c.c===1100,"si tiene de más, baja 1/5 por día");
 c=caja(cj,"almacen",30);ok(c.c===1000,"y se queda en su capital");
 ok(caja(cj,"herreria",30).c===1000&&caja(cj,"horno",30).c===1000,"cada tienda tiene su caja");
 // tienda de verdad
 const _ver=(col,sel)=>{if(document.querySelector(sel))return document.querySelector(sel);for(const c of [...document.querySelectorAll(`[data-cat^="${col}|"]`)].map(b=>b.dataset.cat)){document.querySelector(`[data-cat="${c}"]`).click();if(document.querySelector(sel))break}return document.querySelector(sel)};
 const pj0=crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{},personalidad:"",rasgos:[]});
 empezarPartida(pj0);const D=window._dbg,E=D.E,pj=E.pj,abrirTienda=D.abrirTienda,cerrarModal=D.cerrarModal;
 pj.inventario=[];aBolsa(pj,material("lobo",0,1000));const u=precioVentaPJ(pj,pj.inventario[0]);
 abrirTienda("almacen");const vt=document.querySelector("[data-vt]");if(!vt)return [document.getElementById("modal").innerHTML.slice(0,600)];vt.click();
 const quedan=(pj.inventario[0]||{n:0}).n,vendidas=1000-quedan;
 ok(vendidas===Math.floor(1000/u)&&E.cajas.almacen.c===1000-vendidas*u,`"Todo" vende solo lo que paga la caja (${vendidas} de 1000 a ${u} c)`);
 const antes=pj.cobre;_ver("vender","[data-v]").click();ok(pj.cobre===antes||E.cajas.almacen.c>=u,"con la caja vacía no paga");
 pj.cobre=1000;const cc=E.cajas.almacen.c;_ver("comprar","[data-c]").click();ok(E.cajas.almacen.c>cc&&pj.cobre<1000,"comprar llena la caja");
 cerrarModal();
 // guardado: la caja va en la partida y una partida vieja sin cajas empieza llena
 const g=JSON.parse(localStorage.getItem("vado_partida_v1")||localStorage.getItem("vado_p_"+E.id)||"{}");ok(g.cajas&&g.cajas.almacen&&g.cajas.almacen.c===E.cajas.almacen.c,"la caja se guarda con la partida");
 delete E.cajas;abrirTienda("herreria");ok(E.cajas.herreria.c===1000,"partida vieja sin cajas: tiendas llenas");cerrarModal();
 // economía: lo que se saca por combate (venta al 50 %) frente a la caja
 const nivs=[...new Set(Object.values(ESPECIES).map(s=>s.nivel))].sort((a,b)=>a-b);
 for(const n of [1,5,10,15,20]){const es=Object.keys(ESPECIES).filter(e=>FICHA[e]&&Math.abs(ESPECIES[e].nivel-n)<=2);if(!es.length)continue;let t=0,k=0;
  for(let i=0;i<400;i++){const e=es[i%es.length];const m=crearMonstruo(e);const bt=botin(m);t+=bt.items.reduce((s,it)=>s+precioVentaPJ(pj,it)*(it.n||1),0);k++}
  A.push(`info: nivel ~${n}: botín vendible medio por monstruo ${(t/k).toFixed(1)} c → la caja de una tienda (1000) compra ~${Math.round(1000/(t/k))} monstruos; las 3 reponen 600 c/día`)}
 const pr=[1,5,10,20].map(n=>`nivel ${n}: ${precioVentaPJ(pj,pieza("espada",n,"Poco común","fue"))} c`);A.push("info: vender una espada poco común → "+pr.join(" · "));
 return A});
console.log(out.join("\n"));if(errs.length)console.log("ERRORES:",errs.join(" | "));await b.close();srv.close();process.exit(out.some(l=>l.startsWith("FALLA"))||errs.length?1:0)})();
