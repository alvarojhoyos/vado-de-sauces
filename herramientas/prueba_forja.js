// Prueba de la mesa de trabajo (T09). Uso, desde la raíz del repo: node herramientas/prueba_forja.js
// Necesita Playwright. Sirve la carpeta en un puerto local, abre index.html y comprueba reglas, matemática y guardado.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForTimeout(2500);
const out=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t);
 const pj=crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"Manos de Forja",aspecto:{},personalidad:"",rasgos:[]});
 pj.nivel=5;
 // sets únicos por mesa
 const sets={};let dup=0;for(const[id,r]of Object.entries(RECETAS)){const k=r.mesa+":"+r.pide.map(x=>x[0]).sort().join("|");if(sets[k])dup++;sets[k]=id}ok(dup===0,"mezclas únicas por mesa ("+Object.keys(RECETAS).length+" recetas)");
 // regla de precios
 // Las que gastan la rareza de un jefe están limitadas por ella (vuelve 5 veces como mucho): no siguen la regla de precios.
 const deJefe=r=>r.pide.some(([m])=>Object.keys(FICHA).some(k=>ESPECIES[k]&&(ESPECIES[k].jefe||ESPECIES[k].rango==="jefe")&&FICHA[k].mat[2]&&FICHA[k].mat[2][0]===m));
 ok(Object.values(RECETAS).every(r=>deJefe(r)||costeReceta(r)>=precioReceta(r)&&costeReceta(r)<=2*precioReceta(r)),"precio ≤ coste ≤ 2×precio en todas las que no gastan rareza de jefe");
 ok(Object.values(RECETAS).every(r=>!deJefe(r)||r.pide.every(([m,n])=>n<=30)),"ninguna receta de jefe pide más de 30 de nada");
 // prueba
 ok(oficioDe(pj,"forja")===10&&oficioDe(pj,"alquimia")===0,"talento da 10 de Herrería");
 const r0=prueba(pj,"forja",()=>0),r9=prueba(pj,"forja",()=>.9999);ok(r0.d===1&&r9.d===100,"1d100 va de 1 a 100");
 const x=10/3+(pj.atr.fue+pj.atr.des)/10;ok(Math.abs(r9.t-Math.round(100+x))<1e-9,"tirada = d + oficio/3 + atr/10 ("+r9.t+")");
 const c0=chances({...pj,talento:"",oficios:{}},"forja");pj.oficios={herreria:100};const c1=chances(pj,"forja");pj.oficios={};
 A.push(`info: oficio 0 → mal ${c0.def} %, lograda ${c0.log} % · oficio 100 → mal ${c1.def} %, lograda ${c1.log} %`);
 // forjar
 prepararOficios(pj);ok(pj.recetas.length===3,"3 recetas de inicio");
 aBolsa(pj,material("lobo",0,20));aBolsa(pj,material("lobo",1,10));aBolsa(pj,itemBib("lingote_hierro",3));
 let R=hacerReceta(pj,"f_arma_lobo",{tipo:"espada"});ok(R.error&&/conoces/.test(R.error),"no deja sin conocer la receta");
 R=experimentar(pj,"forja",["piel_lobo","colmillo_lobo","lingote_hierro"]);ok(R.descubre==="f_arma_lobo","experimentar descubre la receta sin gastar");ok(pj.inventario.find(i=>i.id==="piel_lobo").n===20,"no gastó al descubrir");
 R=hacerReceta(pj,"f_arma_lobo",{tipo:"espada"},()=>.5);ok(R.item&&R.item.rareza==="Poco común"&&R.item.nivel===2&&R.item.nombre==="Espada de colmillo de lobo","normal: "+(R.item&&R.item.nombre));
 ok(pj.inventario.find(i=>i.id==="piel_lobo").n===17&&pj.inventario.find(i=>i.id==="colmillo_lobo").n===8,"gasta 3 pieles y 2 colmillos");
 pj.oficios.herreria=100;R=hacerReceta(pj,"f_arma_lobo",{tipo:"lanza",nombre:"Aguijón <b>"},()=>.99);pj.oficios.herreria=12;ok(R.item.rareza==="Raro"&&R.item.nombre==="Aguijón b","lograda sube a Raro, nombre propio limpio: "+R.item.nombre+" "+R.prueba.calidad);
 ok(R.item.dosManos===true&&R.item.atr==="fue","lanza a dos manos y con Fuerza");
 const v=valor(R.item);ok(v===precioEquipo("Raro",2),"precio de la pieza por fórmula ("+v+")");
 R=hacerReceta(pj,"f_arm_lobo",{tipo:"cuero"},()=>0);ok(R.prueba.calidad==="defectuoso"&&R.item.rareza==="Común"&&R.item.nivel===1&&/tosco/.test(R.item.nombre),"defectuoso: "+R.item.nombre);
 ok(pj.oficios.herreria===13,"oficio sube 1 por pieza ("+pj.oficios.herreria+")");
 pj.oficios.herreria=40;ok(subirOficio(pj,"forja",{nivel:2})===0,"receta de nivel 2 ya no enseña con oficio 40");
 // fallo al experimentar
 const antes=pj.inventario.find(i=>i.id==="piel_lobo").n;R=experimentar(pj,"forja",["piel_lobo","colmillo_lobo"]);ok(!R.descubre&&R.pista===false,"mezcla mala ( sin pista: todas sus recetas conocidas)");ok(pj.inventario.find(i=>i.id==="piel_lobo").n===antes-1,"pierde 1 de cada");
 // bolsa llena: no pierde
 const pj2=JSON.parse(JSON.stringify(pj));while(pj2.inventario.length<BOLSA_MAX)pj2.inventario.push({nombre:"x",ranura:"arma",tipo:"daga",rareza:"Común",nivel:1});
 aBolsa(pj2,itemBib("lingote_hierro"));const inv=JSON.stringify(pj2.inventario);R=hacerReceta(pj2,"f_arma_lobo",{tipo:"daga"});ok(R.error==="La bolsa está llena."&&JSON.stringify(pj2.inventario)===inv,"bolsa llena: no se pierden materiales");
 // consumibles
 aBolsa(pj,material("rata",0,12));aBolsa(pj,itemBib("frasco",2));R=hacerReceta(pj,"a_tisana",{},()=>.5);ok(R.item.id==="pocion_menor"&&R.item.n===2,"tisana ×2");
 R=hacerReceta(pj,"a_tisana",{},()=>0);ok(R.item.n===1&&pj.oficios.alquimia===2,"tisana defectuosa ×1");
 // aprender
 pj.cobre=100;const ens=ensenables(pj,"forja",esp=>esp==="jabali");ok(ens.includes("f_arma_jabali")&&!ens.includes("f_arma_huargo"),"enseña solo de monstruos vencidos");
 R=aprenderReceta(pj,"f_arma_jabali");ok(R.pagado===20&&pj.cobre===80,"aprender cuesta 10+5×nivel");
 // joya: atributo del monstruo
 const j=piezaForjada(RECETAS.f_joya_rata,"anillo","normal",pj);ok(j.ranura==="anillo"&&j.atr==="vel","anillo de rata da Velocidad");
 return A});
out.forEach(l=>console.log(l));
out.forEach(l=>console.log(l));if(errs.length)console.log('Errores de página:',errs);
const mal=out.filter(l=>l.startsWith('FALLA')).length+errs.length;console.log(mal?`${mal} fallos`:'Todo bien');await b.close();srv.close();process.exit(mal?1:0)})();
