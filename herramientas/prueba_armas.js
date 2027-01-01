// Prueba de armas a dos manos, atributo de cada arma en la forja y monje sin armas (0.3.2). Uso, desde la raíz del repo: node herramientas/prueba_armas.js
// Necesita Playwright. Sirve la carpeta en un puerto local, abre index.html y usa las reglas y pantallas reales.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const A=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),cerca=(a,b)=>Math.abs(a-b)<1e-9;
 const nuevo=(clase,talento="")=>migrarPJ(crearPersonaje({nombre:clase,raza:"humano",clase,talento,aspecto:{},personalidad:"",rasgos:[],azar:["sue","sue","sue"]}));
 empezarPartida(nuevo("guerrero"));
 // dos manos
 for(const[uno,dos,k]of[["espada","lanza","fue"],["daga","arco","des"]])for(const[n,r]of[[1,"Común"],[7,"Poco común"],[20,"Raro"]]){const g=t=>conEquipo(20,pieza(t,n,r))-20;if(!cerca(g(dos),2*g(uno))||pieza(dos,n,r).atr!==k)ok(0,`${dos} nivel ${n}`)}
 ok(!A.length,"lanza y arco dan el doble de bono que espada y daga, en todos los niveles y rarezas");
 // gana peleas con más ventaja que una mano sola; el escudo sigue protegiendo más
 const pelea=(arma,sec)=>{let g=0,v=0,N=1500;for(let i=0;i<N;i++){const pj=nuevo("guerrero");ganarXP(pj,60);pj.atr.fue+=2*(pj.nivel-1);pj.atr.vit+=2*(pj.nivel-1);const n=pj.nivel;pj.equipo={cuerpo:pieza("cuero",n,"Común"),arma:pieza(arma,n,"Común"),...(sec?{secundaria:pieza(sec,n,"Común")}:{})};
  const P=combatientePJ(pj);P.vida=P.vidaMax;const C={pj:P,pjBase:pj.atr,enem:[crearMonstruo("jabali",n-ESPECIES.jabali.nivel)],rangos:pj.hab,clase:"guerrero",inv:[],alis:[],ent:{esp:"jabali"}};let j=0;while(!C.fin&&j++<60)ronda(C,{tipo:"atacar",obj:0});g+=j;v+=Math.max(0,P.vida)/P.vidaMax}return{t:g/N,v:v/N}};
 {const s=pelea("espada"),e=pelea("espada","redondo"),l=pelea("lanza"),f=x=>`${x.t.toFixed(1)} turnos y ${(100*x.v).toFixed(0)} % de Vida`;ok(l.t<s.t&&l.v>s.v&&l.t<e.t,`contra un jabalí: espada ${f(s)}; con escudo ${f(e)}; lanza ${f(l)}`)}
 {const pj=nuevo("guerrero");ok(pj.equipo.secundaria.atr==="dff"&&atrFinal(pj,"dff")>pj.atr.dff,"el escudo inicial da defensa");
  const v=pieza("arco",1,"Común");delete v.dosManos;pj.inventario.push(v);migrarPJ(pj);ok(v.dosManos===true,"un arma de dos manos guardada sin marcar se corrige al cargar");
  equipar(pj,pj.inventario.indexOf(v));ok(pj.equipo.arma===v&&!pj.equipo.secundaria,"el arma de dos manos quita el escudo")}
 // monje
 {const m=nuevo("monje"),antes=JSON.stringify(m.equipo),d=pieza("daga",1,"Común"),b=pieza("baculo",1,"Común");m.inventario.push(d,b);ok([d,b].every(x=>/manos desnudas/.test(equipar(m,m.inventario.indexOf(x))))&&JSON.stringify(m.equipo)===antes&&m.inventario.includes(d)&&m.inventario.includes(b),"el monje no puede ponerse ni daga ni báculo, y no los pierde");
  const e=pieza("redondo",1,"Común");m.inventario.push(e);ok(/escudos/.test(equipar(m,m.inventario.indexOf(e)))&&m.inventario.includes(e)&&!m.equipo.secundaria,"el monje tampoco puede llevar escudo, y no lo pierde");
  quitar(m,"arma");ok(equipar(m,m.inventario.findIndex(x=>x.tipo==="no"))===null,"el monje puede quitarse y ponerse las vendas");
  const g=nuevo("guerrero"),h=pieza("hacha",1,"Común");g.inventario.push(h);ok(equipar(g,g.inventario.indexOf(h))===null,"las demás clases se equipan igual que antes")}
 // monje guardado con armas puestas, con la bolsa llena
 {const m=nuevo("monje","Mano Zurda"),v=m.equipo.arma,a=pieza("daga",1,"Común"),z=pieza("daga",1,"Poco común");while(m.inventario.length<BOLSA_MAX-1)m.inventario.push(pieza("amuleto",1,"Común"));m.inventario.push(v);m.equipo.arma=a;m.equipo.secundaria=z;
  migrarPJ(m);const n=m.inventario.length;ok(m.equipo.arma===v&&!m.equipo.secundaria&&m.inventario.includes(a)&&m.inventario.includes(z)&&n===BOLSA_MAX+1,"monje guardado con dos dagas y la bolsa llena: vuelve a los puños y no pierde nada");
  migrarPJ(m);ok(m.inventario.length===n&&combatientePJ(m).armaEq==="no"&&combatientePJ(m).zurda,"cargar otra vez no cambia nada y Mano Zurda sigue dando el otro puño");
  {const c=nuevo("monje"),x=pieza("cometa",1,"Poco común"),v=c.equipo.arma;c.equipo.secundaria=x;migrarPJ(c);ok(!c.equipo.secundaria&&c.inventario.includes(x)&&c.equipo.arma===v&&c.avisoPunos===1,"monje guardado con escudo: vuelve a la bolsa, conserva las vendas y deja el aviso")}
  const w=nuevo("monje");w.equipo.arma=pieza("baculo",1,"Común");migrarPJ(w);ok(!w.equipo.arma&&atrFinal(w,"des")===atrFinal(nuevo("monje"),"des"),"si ya no tenía las vendas, pelea igual con las manos vacías")}
 return A});
const ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t);
// Pantallas: forja, inventario y partida guardada de un monje armado
const cierra=()=>p.evaluate(()=>{document.querySelectorAll('.cine').forEach(c=>c.remove());if(!document.querySelector('#capa').hidden)_dbg.cerrarModal()});
const con=async(clase,t)=>{await p.evaluate(([clase,t])=>empezarPartida(migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase,talento:t,aspecto:{},personalidad:"",rasgos:[]}))),[clase,t]);await p.waitForTimeout(400);for(let i=0;i<20;i++){if(!await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return !!c}))break;await p.waitForTimeout(200)}await cierra()};
await con("guerrero","");
{const t=await p.evaluate(()=>{const id=Object.keys(RECETAS).find(k=>k.startsWith("f_arma_")),E=_dbg.E;E.pj.recetas=[id];const nada=()=>{};abrirMesa("forja",{E,abrirModal:h=>{const m=document.getElementById("modal");document.getElementById("capa").hidden=false;m.innerHTML=h},cerrarModal:nada,aviso:nada,guardar:nada,pasar:nada,registrar:nada,actualizar:nada,esc:x=>x,conf:()=>0,resumen:()=>"",comparar:()=>""});
  return{ops:[...document.querySelectorAll("#modal select option")].map(o=>o.textContent),txt:document.querySelector("#modal .mision").textContent,real:RECETAS[id].da.pieza.map(t=>ATR_NOMBRE[piezaForjada(RECETAS[id],t,"normal",E.pj).atr])}});
 if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'/forja.png'});
 ok(t.ops.length===8&&t.ops.every((o,i)=>o.includes(t.real[i]))&&new Set(t.real).size===3&&/Daga · [^·|]*Destreza/.test(t.txt),'forja: '+t.ops.join(' | '))}
await con("monje","");
await p.evaluate(()=>{const E=_dbg.E;E.pj.inventario=[pieza("daga",1,"Común")];_dbg.abrirPanel("inventario")});
await p.click('[data-b="0"]');{const d=await p.textContent('#detalle');ok(/no puedes usar armas ni escudos/.test(d)&&!await p.$('#accion')&&!!await p.$('#tirar'),'inventario del monje: la daga dice que no puede usarla y no hay botón Equipar')}
if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'/monje.png'});
// partida guardada: se recarga la página con la daga puesta
const g=await p.evaluate(()=>{const g=JSON.parse(JSON.stringify(_dbg.E));g.pj.equipo.arma=pieza("daga",1,"Poco común");g.pj.inventario=[];return JSON.stringify(g)});
const q=await b.newPage();q.on('pageerror',e=>errs.push(e.message));await q.addInitScript(g=>{sessionStorage.setItem('vado_sin_titulo','1');localStorage.setItem('vado_partida_v1',g)},g);await q.goto(p.url());await q.waitForFunction(()=>window._dbg&&_dbg.E&&_dbg.E.pj,null,{timeout:30000});
{const r=await q.evaluate(()=>({a:document.getElementById("aviso").textContent,e:_dbg.E.pj.equipo.arma,i:_dbg.E.pj.inventario.map(x=>x.tipo)}));ok(!r.e&&r.i.includes("daga")&&/manos desnudas/.test(r.a),'partida guardada de un monje con daga: carga, la daga va a la bolsa y sale el aviso')}
console.log(A.join('\n'));errs.forEach(e=>console.log('FALLA error de página: '+e));
await b.close();srv.close();if(errs.length||A.some(x=>x.startsWith('FALLA')))process.exitCode=1})();
