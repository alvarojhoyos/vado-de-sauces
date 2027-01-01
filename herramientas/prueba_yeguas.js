// Las yeguas pasean, pacen, no cierran el paso y vuelven a su sitio; en la carrera a pie decide el motor.
// Uso, desde la raíz del repo: node herramientas/prueba_yeguas.js [carpeta para capturas]
const{chromium}=require("playwright"),http=require("http"),fs=require("fs"),path=require("path");
const raiz=path.join(__dirname,".."),capt=process.argv[2],tipos={".html":"text/html",".js":"text/javascript",".png":"image/png"};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split("?")[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{"Content-Type":tipos[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1100,height:700}}),errs=[];p.on("pageerror",e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem("vado_sin_titulo","1"));
await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=prado_hondo`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida&&window.animales,null,{timeout:30000});
await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector(".cine-ok")||document.querySelector(".cine-saltar");if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.evaluate(()=>{window.tic=dt=>animales(dt,{mapa:_dbg.mapa,jugador:_dbg.jugador,ents:[],solidosDe:o=>o.solido||[[o.x,o.y]],id:_dbg.E.mapa})});
const r=await p.evaluate(()=>{const mal=[],D=_dbg,lejos=id=>{D.cerrarModal();D.entrarMapa(id,...MAPAS[id].inicio||MAPAS.ph_plaza.inicio);D.jugador.x=D.jugador.y=0};
 for(const id of["ph_plaza","dehesa_1","dehesa_2"]){lejos(id);const M=D.mapa,y=M.dibujables.map(d=>d.o).filter(o=>/^yegua/.test(o.tipo)),casa=y.map(o=>o.x+","+o.y),antes=M.solido.flat().filter(Boolean).length,vistos=new Set();let pace=0;
  for(let i=0;i<6000;i++){tic(.1);for(const o of y){vistos.add(o.tipo+o.x+","+o.y);if(o.an.que==="pace")pace=1;if(!M.solido[o.y][o.x])mal.push(id+": no bloquea su casilla")}}
  if(!y.length||vistos.size<=y.length)mal.push(id+": no se mueven");if(!pace)mal.push(id+": no pacen");
  if(M.solido.flat().filter(Boolean).length!==antes)mal.push(id+": deja paredes sueltas");
  lejos("carrizo_1");tic(.1);if(y.map(o=>o.x+","+o.y).join()!==casa.join())mal.push(id+": no vuelven a su sitio")}
 const s=ALDEAS.prado_hondo.sucesos.find(s=>s.id==="ph_e_carrera");
 if(s.op.filter(o=>o[1].azar).length!==2||s.op.some(o=>/ganar/i.test(o[0])))mal.push("carrera: se sigue eligiendo ganar");
 for(const o of s.op)if(o[1].azar){const p=o[1].azar.p(D.E.pj);if(!(p>=20&&p<=80))mal.push("carrera: probabilidad "+p)}
 return[...new Set(mal)]});
if(capt){for(const[n,que]of[["pacen","pace"],["quietas","quieta"]]){await p.evaluate(q=>{const D=_dbg;D.cerrarModal();D.entrarMapa("dehesa_1",...MAPAS.dehesa_1.inicio||[20,28]);const y=D.mapa.dibujables.map(d=>d.o).filter(o=>/^yegua/.test(o.tipo));D.jugador.x=y[0].x-4;D.jugador.y=y[0].y+2;D.jugador.px=D.jugador.x*32;D.jugador.py=D.jugador.y*32;D.E.x=D.jugador.x;D.E.y=D.jugador.y;tic(.01);for(const o of y){o.an.que=q;o.an.k=5;o.an.t=60;o.an.izq=0}},que);await p.waitForTimeout(900);await p.screenshot({path:path.join(capt,n+".png")})}}
console.log([...errs,...r].join("\n")||"ok");await b.close();srv.close();process.exit(errs.length+r.length?1:0)})();
