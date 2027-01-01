// Prueba de los gestos del cuerpo en combate (gestos.js): qué gesto pide cada acción, que el cuerpo, el pelo y el arma se mueven, y que sin dibujos nada cambia.
// Uso, desde la raíz del repo: node herramientas/prueba_gestos.js   (FOTOS=carpeta guarda capturas; usa la carrera del maniquí como gesto de prueba)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[],A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t);p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
for(const[c,t]of await p.evaluate(()=>{const R=[],q=(...a)=>gestoDe(...a),malos=Object.keys(GESTO_HAB).filter(i=>!HAB[i]);R.push([!malos.length,"todas las habilidades con gesto existen "+malos]);
 const mal=Object.keys(HAB).filter(i=>!FX_BOCA.has(i)&&["espada","daga","arco","no",undefined].some(a=>!GESTOS_8.includes(q(i,a))));R.push([!mal.length,`las ${Object.keys(HAB).length} habilidades piden uno de los 8 gestos (menos lo que sale de la boca) ${mal}`]);
 const v=[["com_corte","espada"],["com_golpe","maza"],["com_daga","daga"],["com_flecha","arco"],["com_punetazo","no"],["com_punetazo",undefined],["tajo","espada"],["tajo","arco"],["golpe_brutal","no"],["rayo_de_fuego","baculo"],["com_fuego","espada",true],["com_curarse","espada"],[undefined,"espada"]].map(a=>q(...a)).join(" ");
 R.push([v==="tajo mazazo estocada disparo punetazo punetazo tajo disparo punetazo conjuro conjuro  ","cada arma con su gesto: "+v]);return R}))ok(c,t);
await p.evaluate(()=>empezarPartida(migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase:"guerrero",talento:"",aspecto:{genero:"masculino",pelo:"rapado",barba:"no",ropa:"rojo"},personalidad:"",rasgos:[],azar:["vit","vit","vit"]}))));
// los gestos ya dibujados están enteros y se montan; luego se apartan para probar con unos de mentira
await p.waitForFunction(()=>ARTE.gesto_m_mediano_tajo_7,null,{timeout:30000}).catch(()=>{});
{const r=await p.evaluate(()=>{const o={...aspectoPJ(_dbg.E.pj),pelo:"rapado",barba:"no"},f=GESTOS_8.filter(g=>{const G=gestoPJ(o,g);return!G||G.n!==8||[...Array(8).keys()].some(k=>!G.img(k))});delete GESTOS.m_mediano;for(const k in _gesto)delete _gesto[k];return f});ok(!r.length,"los 8 gestos del hombre humano están dibujados "+r)}
for(let i=0;i<30;i++){if(!await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return !!c}))break;await p.waitForTimeout(200)}
await p.evaluate(()=>{document.querySelectorAll('.cine').forEach(c=>c.remove());if(!document.querySelector('#capa').hidden)_dbg.cerrarModal();_dbg.iniciarCombate({tipo:"mon",esp:"lobo",id:"x",x:0,y:0,n:1});
 window.ver=async(x,para)=>{const C=_dbg.CB,yo=C.act[0],de=c=>c==="yo"?C.pj:c===undefined?c:C.enem[c],g=new Set(),t0=performance.now();let fin=0,dx=0,foto=0;C.fx=[];
  const pr=_dbg.reproducir(C,{txt:"",...x,a:de(x.a),obj:de(x.obj),por:de(x.por)}).then(()=>fin=performance.now()-t0);
  while(!fin||C.tw.length){if(yo.gi)g.add(yo.gi);dx=Math.max(dx,yo.dx);await new Promise(requestAnimationFrame);if(performance.now()-t0>5000)break}await pr;return{n:g.size,ms:Math.round(fin),dx,quieto:!yo.gi&&!yo.dx&&!yo.dy}}});
await p.waitForFunction(()=>_dbg.CB&&!_dbg.CB.ocupado,null,{timeout:15000});const ver=o=>p.evaluate(o=>ver(o),o),golpe={golpe:1,dano:5,tipo:"Físico",rel:1,a:"yo",obj:0,fx:"com_corte"};
{const r=await ver(golpe);ok(!r.n&&r.quieto&&r.dx>50,`sin dibujos del gesto se ve como hasta ahora, ${r.ms} ms`)}
// gesto de prueba: quieto, carrera, quieto; con los puntos que da herramientas/gestos.py para esos cuadros
const listo=await p.evaluate(()=>{const F=["0","c0","c1","c2","c3","c4","c5","0"],c=[[0,0,62,70,0],[12,3,88,49,-20],[12,5,84,54,-40],[12,2,76,58,-20],[12,1,85,50,40],[12,4,87,49,100],[12,5,83,55,60],[0,0,62,70,20]];GESTOS.m_mediano={};
 for(const g of GESTOS_8){GESTOS.m_mediano[g]={golpe:5,c};F.forEach((f,k)=>{const v=document.createElement("canvas");v.width=128;v.height=96;v.getContext("2d").drawImage(ARTE["maniqui_m_mediano_lado_"+f],32,16);ARTE[`gesto_m_mediano_${g}_${k}`]=v})}
 const o={...aspectoPJ(_dbg.E.pj),pelo:"rapado",barba:"no"},G=gestoPJ(o,"tajo"),alfa=(im,x,y)=>im.getContext("2d").getImageData(x,y,1,1).data[3],caja=im=>{const d=im.getContext("2d").getImageData(0,0,im.width,im.height).data;let y1=0;for(let i=3;i<d.length;i+=4)if(d[i]>128)y1=Math.floor(i/4/im.width);return im.height-y1};
 const R=[];R.push([G&&G.n===8&&G.golpe===5,"el gesto se monta con sus 8 cuadros"]);if(!G)return R;
 const q=spritePJ(o,"der",0);R.push([caja(G.img(0))===caja(q),`los pies quedan a la misma altura (${caja(G.img(0))} y ${caja(q)})`]);
 // arma: en el golpe apunta hacia delante desde la mano
 const con=G.img(5),sin=gestoPJ({...o,arma:"no",escudo:"no"},"tajo").img(5);R.push([alfa(con,87+16+18,49+32+3)>0&&!alfa(sin,87+16+18,49+32+3),"la espada sale de la mano y apunta hacia delante"]);
 // pelo: una capa de prueba sigue a la cabeza
 const cv=document.createElement("canvas");cv.width=64;cv.height=80;const x=cv.getContext("2d");x.fillStyle="#00ff00";x.fillRect(30,2,4,3);ARTE.capa_pelo_prueba_m_mediano_lado=cv;const H=gestoPJ({...o,pelo:"prueba"},"tajo");
 const dat=im=>im.getContext("2d").getImageData(0,0,im.width,im.height).data,sitio=k=>{const h=dat(H.img(k)),g=dat(G.img(k));for(let i=0;i<h.length;i++)if(h[i]!==g[i])return[(i>>2)%H.img(k).width,Math.floor((i>>2)/H.img(k).width)];return[0,0]},a=sitio(0),e=sitio(2);
 R.push([e[0]-a[0]===12&&e[1]-a[1]===5,`el pelo sigue a la cabeza en cada cuadro (${e[0]-a[0]}, ${e[1]-a[1]})`]);
 R.push([gestoPJ({...o,pelo:"no_existe"},"tajo")===null&&gestoPJ({...o,raza:"no_existe"},"tajo")===null&&gestoPJ({arte:"varo"},"tajo")===null,"sin peinado, sin gesto de ese maniquí o con figura propia: como siempre"]);
 _dbg.E.pj.aspecto={..._dbg.E.pj.aspecto,pelo:"rapado",barba:"no"};return R});for(const[c,t]of listo)ok(c,t);
{const r=await ver(golpe);ok(r.n>=6&&r.quieto&&r.dx>50,`tajo: el cuerpo pasa por ${r.n} cuadros, avanza y vuelve a su sitio, ${r.ms} ms`)}
{const r=await ver({...golpe,magico:1,fx:"rayo_de_fuego"});ok(r.n>=6&&r.quieto&&!r.dx,`hechizo: gesto sin moverse del sitio, ${r.ms} ms`)}
{const r=await ver({...golpe,golpe:0,dano:0,fallo:1});ok(r.n>=6&&r.quieto,"un fallo también hace el gesto")}
{const r=await ver({obj:0,por:"yo",estado:"Marcado",fx:"maleficio"});ok(r.n>=6&&r.quieto,"un estado sin golpe: quien lo lanza hace el gesto")}
{const r=await ver({...golpe,a:0,obj:"yo",fx:"com_mordisco"});ok(!r.n,"cuando ataca el monstruo, tú no haces gesto")}
if(process.env.FOTOS){fs.mkdirSync(process.env.FOTOS,{recursive:true});const pr=ver(golpe);for(let i=0;i<9;i++){await p.screenshot({path:`${process.env.FOTOS}/gesto_${i}.png`});}await pr}
ok(!errs.length,"sin errores de código "+errs.slice(0,3));console.log(A.join("\n"));await b.close();srv.close();process.exit(A.some(t=>t.startsWith("FALLA"))?1:0)})();
