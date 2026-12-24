// Prueba de los efectos dibujados del combate (fx_<id>_<0-5>.png): toda habilidad y todo ataque de monstruo pide el suyo, se ve donde toca y, sin dibujo, nada cambia.
// Uso, desde la raíz del repo: node herramientas/prueba_efectos.js   (FOTOS=carpeta guarda capturas; usa dibujos de prueba, no los de arte/)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[],A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t);p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
// el motor: qué efecto pide cada acción
for(const[c,t]of await p.evaluate(()=>{const R=[],mal=[],nuevo=(clase,hab={})=>{const pj=migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase,talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["vit","vit","vit"]}));Object.assign(pj.hab,hab);return pj};
 const lucha=(clase,hab,esp="jabali",n=2)=>{const pj=nuevo(clase,hab),P=combatientePJ(pj);P.vida=P.mana=P.ene=P.manaMax=P.eneMax=5e4;P.vidaMax=1e5;P.escudoEq=true;const en=Array.from({length:n},()=>{const m=crearMonstruo(esp);m.vida=m.vidaMax=1e8;return m});return{pj:P,pjBase:pj.atr,enem:en,rangos:pj.hab,clase,inv:pj.inventario,alis:[],ent:{esp}}};
 let n=0;for(const id in HAB){n++;const h=HAB[id],C=lucha(CLASES[h.c]?h.c:"guerrero",{[id]:1}),r=(h.req||REQ_ARMA[id]||["no"])[0];C.pj.armaEq=r==="@filo"?"espada":r==="@punos"||r==="@escudo"?"no":r==="@dosmanos"?"lanza":r;C.pj.dosEq=r==="@dosmanos";
  const ev=[],al=Math.random;Math.random=()=>.01;try{accionPJ(C,{tipo:"hab",id,obj:0},(txt,x={})=>ev.push({txt,...x}),()=>.01)}finally{Math.random=al}
  const con=ev.filter(x=>x.fx),bien=fxPropio(id)?con.length===1&&con[0].a===C.pj:con.length===(h.todos?2:1)*(h.golpes||1)&&con.every(x=>C.enem.includes(x.obj));if(!bien||con.some(x=>x.fx!==id))mal.push(id+":"+con.length)}
 R.push([!mal.length,`${n} habilidades piden su efecto una vez por golpe o por objetivo ${mal}`]);
 {const C=lucha("guerrero",{});for(const[arma,fx]of[["espada","com_corte"],["hacha","com_hacha"],["maza","com_golpe"],["baculo","com_golpe"],["laud","com_golpe"],["lanza","com_estocada"],["daga","com_daga"],["arco","com_flecha"],["no","com_punetazo"]]){C.pj.armaEq=arma;C.pj.base=TIPO_ARMA[arma];const ev=[];accionPJ(C,{tipo:"atacar",obj:0},(t,x)=>ev.push(x),()=>.01);R.push([ev[0].fx===fx,`ataque básico ${arma}: ${ev[0].fx}`])}}
 {const mal=Object.keys(FICHA).filter(e=>!FX_CRIATURA[e]).concat(Object.keys(FX_CRIATURA).filter(e=>!FICHA[e]));R.push([!mal.length,`las ${Object.keys(FICHA).length} criaturas tienen su propio ataque normal ${mal}`]);
  const q=(e,n)=>fxMon(n?FICHA[e].habs.find(h=>h.nombre===n):{nombre:"Ataque",t:FICHA[e].base},e).slice(4),v=[["rata"],["lobo"],["lobo","Mordisco"],["arana"],["arana","Mordisco"],["buitre"],["buitre","Picotazo"],["cangrejo","Pinza"],["cabra_risco","Coz"],["oso_hielo","Zarpazo de escarcha"],["ahogado","Mordisco"],["grukk","Hachazo"]].map(a=>q(...a)).join(" ");
  R.push([v==="mordisco mordisco_fiero mordisco_fiero colmillos colmillos picotazo picotazo pinza coz garras mordisco hacha","cada criatura ataca con lo suyo: "+v])}
 {const vistos=new Set(),sin=[];for(const esp in FICHA){const C=lucha("guerrero",{},esp,1),m=C.enem[0];for(let i=0;i<60;i++){m.vida=i%2?1e8:4e7;m.mods=[];C.pj.vida=1e5;C.pj.estados={};let ya=0;accionMonstruo(C,m,(t,x={})=>{if(x.fx){ya=1;vistos.add(x.fx)}else if(x.golpe||x.estado&&!ya||x.cura&&x.a===m&&!/recupera \d+ de Vida\.$/.test(t))sin.push(t)},Math.random);C.enem.length=1;m.fuera=0}}
  R.push([!sin.length&&[...vistos].every(f=>/^com_/.test(f)),`ataques de monstruos: ${vistos.size} efectos comunes distintos ${sin.slice(0,3)}`])}
 return R}))ok(c,t);
// la escena: con dibujos de prueba (un aro con el número del cuadro) y sin ellos
await p.evaluate(()=>{const pj=migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase:"mago",talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["vit","vit","vit"]}));empezarPartida(pj)});
for(let i=0;i<30;i++){if(!await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return !!c}))break;await p.waitForTimeout(200)}
await p.evaluate(()=>{document.querySelectorAll('.cine').forEach(c=>c.remove());if(!document.querySelector('#capa').hidden)_dbg.cerrarModal();_dbg.iniciarCombate({tipo:"mon",esp:"lobo",id:"x",x:0,y:0,n:3});
 window.falso=(id,col)=>{for(let k=0;k<6;k++){const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),r=[8,14,20,27,20,10][k];x.strokeStyle=col;x.lineWidth=5;x.beginPath();x.arc(32,32,r,0,7);x.stroke();x.fillStyle=col;x.beginPath();x.moveTo(40,26);x.lineTo(54,32);x.lineTo(40,38);x.fill();ARTE[`fx_${id}_${k}`]=c}};
 window.ver=async(o)=>{const C=_dbg.CB;C.fx=[];const x={txt:"",...o,a:o.a==="yo"?C.pj:C.enem[o.a],obj:o.obj===undefined?undefined:o.obj==="yo"?C.pj:C.enem[o.obj]},t0=performance.now(),v=new Set();let fin=0;const pr=_dbg.reproducir(C,x).then(()=>fin=performance.now()-t0);while(!fin||C.fx.some(f=>f.t==="hab")){C.fx.forEach(f=>v.add(f.t==="hab"?`${f.id}${f.k}${f.giro?"<":""}`:f.t));await new Promise(requestAnimationFrame);if(performance.now()-t0>4000)break}await pr;return{v:[...v],ms:Math.round(fin),quieto:C.act.every(a=>Math.abs(a.dx)<1)}}});
await p.waitForFunction(()=>_dbg.CB&&!_dbg.CB.ocupado,null,{timeout:15000});
const ver=o=>p.evaluate(o=>ver(o),o),seis=(r,id,g="")=>[0,1,2,3,4,5].every(k=>r.v.includes(id+k+g));
const golpe={golpe:1,dano:5,tipo:"Fuego",rel:1};
// los dibujos de verdad ya están: se quitan aquí para probar también qué se ve cuando falta uno
await p.evaluate(async()=>{await Promise.all([window.ARTE_PRONTO,window.ARTE_TARDE]);for(const k in ARTE)if(/^fx_.+_[0-5]$/.test(k))delete ARTE[k]});
{const r=await ver({...golpe,a:"yo",obj:0,magico:1,fx:"rayo_de_fuego"}),t=await ver({...golpe,a:"yo",obj:0,fx:"tajo"});ok(r.v.includes("orbe")&&r.v.includes("chispas")&&t.v.includes("corte")&&!r.v.concat(t.v).some(x=>/\d$/.test(x)),"sin dibujo se ve como hasta ahora: "+[r.v,t.v].join(" / "))}
await p.evaluate(()=>{falso("rayo_de_fuego","#ff7a30");falso("tajo","#e8eef6");falso("com_mordisco","#fff");falso("curar_heridas","#ffc95e");falso("maleficio","#9a5ae0");falso("himno_heroico","#f2c84a")});
{const r=await ver({...golpe,a:"yo",obj:0,magico:1,fx:"rayo_de_fuego"});ok(seis(r,"rayo_de_fuego")&&!r.v.includes("orbe")&&!r.v.includes("chispas"),"hechizo que vuela: 6 cuadros, sin el orbe de antes, "+r.ms+" ms")}
{const r=await ver({...golpe,a:"yo",obj:1,fx:"tajo"});ok(seis(r,"tajo")&&!r.v.includes("corte")&&r.quieto,"tajo: 6 cuadros y vuelve a su sitio, "+r.ms+" ms")}
{const r=await ver({...golpe,a:0,obj:"yo",fx:"com_mordisco"});ok(seis(r,"com_mordisco","<"),"el ataque de un monstruo sale girado hacia ti")}
{const r=await ver({...golpe,a:0,obj:"yo",fx:"com_mordisco_fiero"});ok(seis(r,"com_mordisco","<"),"mientras falta el dibujo nuevo, se usa el más parecido")}
{await p.evaluate(()=>falso("com_flecha","#fff"));const r=await ver({...golpe,a:"yo",obj:0,fx:"com_flecha"});ok(seis(r,"com_flecha"),"la flecha vuela hasta el enemigo")}
{const r=await ver({a:"yo",cura:9,fx:"curar_heridas"});ok(seis(r,"curar_heridas")&&!r.v.includes("chispas"),"cura: 6 cuadros sobre ti")}
{const r=await ver({obj:2,estado:"Marcado",fx:"maleficio"});ok(seis(r,"maleficio"),"estado sin golpe: 6 cuadros sobre el enemigo")}
{const r=await ver({a:"yo",mejora:1,fxG:1,fx:"himno_heroico"});ok(seis(r,"himno_heroico")&&!r.v.includes("anillo"),"apoyo de grupo, pintado por detrás")}
{const r=await ver({fallo:1,a:"yo",obj:0,magico:1,tipo:"Fuego",fx:"rayo_de_fuego"});ok(r.v.includes("rayo_de_fuego1")&&!r.v.includes("rayo_de_fuego3"),"si falla, vuela pero no estalla")}
{await p.evaluate(()=>{delete ARTE.fx_tajo_4});const r=await ver({...golpe,a:"yo",obj:0,fx:"tajo"});ok(r.v.includes("corte"),"si falta un solo cuadro, se ve como hasta ahora")}
if(process.env.FOTOS){await p.evaluate(()=>{falso("tajo","#e8eef6")});for(const[n,o]of[["tajo",{...golpe,a:"yo",obj:0,fx:"tajo"}],["vuela",{...golpe,a:"yo",obj:1,magico:1,fx:"rayo_de_fuego"}],["detras",{a:"yo",mejora:1,fx:"himno_heroico"}]]){const e=ver(o);await p.waitForTimeout(n==="vuela"?150:380);await p.screenshot({path:`${process.env.FOTOS}/${n}.png`});await e}}
ok(!errs.length,"sin errores en la página "+errs.join(" | "));console.log(A.join("\n"));await b.close();srv.close();process.exit(A.some(x=>x.startsWith("FALLA"))?1:0)})();
