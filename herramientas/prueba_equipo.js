// Prueba de ventajas y costes del equipo y de la maestría con arma (0.3.4). Uso, desde la raíz del repo: node herramientas/prueba_equipo.js  (FOTO=carpeta guarda capturas)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage({deviceScaleFactor:2}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const A=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),cerca=(a,b)=>Math.abs(a-b)<1e-9;
 const nuevo=clase=>migrarPJ(crearPersonaje({nombre:clase,raza:"humano",clase,talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["car","car","car"]}));
 const con=(clase,eq)=>{const pj=nuevo(clase);pj.equipo={};for(const t of eq){const x=pieza(t,1,"Común");pj.equipo[x.ranura]=x}return pj},f=(clase,eq,k)=>atrFinal(con(clase,eq),k);
 empezarPartida(nuevo("guerrero"));
 ok(f("guerrero",["malla"],"dff")>f("guerrero",["cuero"],"dff")&&f("guerrero",["cuero"],"dff")>f("guerrero",["tela"],"dff"),"defensa: malla > cuero > túnica");
 const g=nuevo("guerrero").atr,m=nuevo("mago").atr;
 ok(cerca(f("guerrero",["malla"],"vel"),g.vel*.85)&&cerca(f("guerrero",["malla"],"fue"),g.fue),"guerrero con malla: −15 % de Velocidad y nada más");
 ok(cerca(f("mago",["malla"],"mag"),m.mag)&&cerca(f("mago",["malla"],"vel"),m.vel*.7)&&cerca(f("mago",["tela"],"mag"),m.mag*1.2),"mago: la malla le frena el doble, sin quitarle Magia, y la túnica le da");
 ok(cerca(f("picaro",["redondo"],"vel"),nuevo("picaro").atr.vel*.9)&&cerca(f("picaro",["redondo"],"des"),nuevo("picaro").atr.des)&&cerca(f("paladin",["redondo"],"vel"),nuevo("paladin").atr.vel),"el escudo solo estorba a las clases que no lo usan");
 ok(f("monje",["tela"],"dff")>f("guerrero",["malla"],"dff")-g.dff+nuevo("monje").atr.dff,"el monje con túnica gana más defensa que con malla");
 {const x=pieza("tela",1,"Común"),pj=nuevo("monje");pj.equipo.cuerpo=x;atrFinal(pj,"dff");ok(x.k===undefined,"la túnica guardada del monje no cambia")}
 ok(cerca(conEquipo(20,{...pieza("tela",1,"Común"),atr:"mag"})-20,conEquipo(20,pieza("daga",1,"Común"))-20),"una túnica especial que da otro atributo lo da entero");
 for(const c in CLASES){const pj=nuevo(c),t=pj.equipo.arma?pj.equipo.arma.tipo:"no";if(maestriaDe(pj,t)!==100)ok(0,`${c} no domina su arma inicial (${t})`)}
 const d=(clase,arma,puntos)=>{const pj=con(clase,[arma]);if(puntos)pj.maestria={[arma]:puntos};pj.vida=1;const P=combatientePJ(pj),M=crearMonstruo("jabali");M.a.dff=20;return danioBase(P,M,10,"fue","Cortante")};
 ok(cerca(d("guerrero","espada",20),d("guerrero","espada",0)*1.2),"maestría al máximo: +20 % de daño");
 {const pj=nuevo("guerrero");let r=[];for(let i=0;i<30;i++)r.push(practicarArma(pj,[1]));ok(maestriaDe(pj,"espada")===120&&r.filter(Boolean).length===4,"sube 1 por combate, avisa cada 5 y se para en 120 %: "+r.find(Boolean));
  pj.nivel=9;pj.equipo.arma=pieza("hacha",1,"Común");practicarArma(pj,[5]);ok(maestriaDe(pj,"hacha")===100,"los enemigos muy por debajo de tu nivel no enseñan");
  delete pj.equipo.arma;practicarArma(pj,[9]);ok(maestriaDe(pj,"no")===81,"sin arma también cuenta");ok(maestriaDe(JSON.parse(JSON.stringify(pj)),"espada")===120,"la maestría se guarda con la partida")}
 ok(TIENDAS.almacen.vende(nuevo("mago")).filter(x=>x.tipo==="tela").length>=3,"el almacén vende túnicas");
 return A});
const ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t);
// lo que se lee en el inventario
const leer=async(clase,tipo)=>{await p.evaluate(([clase,tipo])=>{document.querySelectorAll('.cine').forEach(c=>c.remove());empezarPartida(migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase,talento:"",aspecto:{},personalidad:"",rasgos:[]})))},[clase,tipo]);await p.waitForTimeout(400);
 for(let i=0;i<20;i++){if(!await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return !!c}))break;await p.waitForTimeout(150)}
 await p.evaluate(tipo=>{document.querySelectorAll('.cine').forEach(c=>c.remove());if(!document.querySelector('#capa').hidden)_dbg.cerrarModal();_dbg.E.pj.inventario=[pieza(tipo,1,"Común")];_dbg.abrirPanel("inventario")},tipo);if(!await p.isVisible('[data-b="0"]'))await p.evaluate(()=>_dbg.abrirPanel("inventario"));await p.click('[data-b="0"]');
 if(process.env.FOTO)await p.screenshot({path:`${process.env.FOTO}/${clase}-${tipo}.png`});return p.textContent('#detalle')};
{const t=await leer("mago","malla");ok(/Pesada: mucha defensa/.test(t)&&/30 % de Velocidad/.test(t)&&!/% de Magia/.test(t)&&/no está hecha/.test(t),'inventario del mago con malla: explica el coste')}
{const t=await leer("guerrero","daga");ok(/Maestría: haces el 90 % de daño/.test(t)&&/hasta el 110 %/.test(t),'inventario del guerrero con daga: explica la maestría')}
{const t=await leer("monje","redondo");ok(/ni escudos/.test(t)&&!await p.$('#accion'),'inventario del monje con escudo: no se puede equipar')}
await p.evaluate(()=>{_dbg.E.pj.inventario=[];_dbg.abrirPanel("personaje")});ok(/Maestría con el arma/.test(await p.textContent('#contenido')),'la ficha muestra la maestría');
await p.evaluate(()=>_dbg.abrirTienda("almacen"));await p.evaluate(()=>document.querySelector('[data-cat="comprar|Armaduras y escudos"]').click());ok(/Túnica[^]*Magia/.test(await p.textContent('#modal')),'la tienda muestra la ventaja de la túnica');if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'/tienda.png'});
console.log(A.join('\n'));errs.forEach(e=>console.log('FALLA error de página: '+e));
await b.close();srv.close();if(errs.length||A.some(x=>x.startsWith('FALLA')))process.exitCode=1})();
