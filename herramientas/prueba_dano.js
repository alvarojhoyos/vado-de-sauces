// Prueba de cómo escala el daño: arma con daño propio, habilidades con su atributo y malla que pide Fuerza. Uso, desde la raíz del repo: node herramientas/prueba_dano.js  (FOTO=carpeta guarda capturas)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage({deviceScaleFactor:2}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const A=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),cerca=(a,b)=>Math.abs(a-b)<1e-9;
 const nuevo=(clase,raza="humano",talento="")=>migrarPJ(crearPersonaje({nombre:clase,raza,clase,talento,aspecto:{},personalidad:"",rasgos:[],azar:["car","car","car"]}));
 empezarPartida(nuevo("guerrero"));
 // cuánto cambia el daño base de una habilidad al subir 10 puntos un atributo
 const sube=(pj,id,k)=>{const M=crearMonstruo("jabali"),d=()=>{const P=combatientePJ(pj),h=HAB[id];return h.p?danioBase(P,M,h.p,atrHab(h,P,pj.clase),h.t||P.base):h.cura*magiaDe(P)};const a=d();pj.atr[k]+=10;const z=d();pj.atr[k]-=10;return z/a-1};
 for(const c in CLASES){const pj=nuevo(c),P=combatientePJ(pj),k=P.escala;
  if(!cerca(atrFinal(pj,"fue"),pj.atr.fue)||!cerca(atrFinal(pj,"des"),pj.atr.des*(pj.equipo.cuerpo.tipo==="cuero"?1.08:1)))ok(0,c+": el arma cambia un atributo");
  if(k!==CLASES[c].ataca)ok(0,`${c}: su arma inicial escala con ${k}`);if(!Object.values(P.a).every(Number.isFinite))ok(0,c+": ataque sin número")}
 ok(!A.length,"en las trece clases el arma no suma a ningún atributo y escala con el de la clase");
 {const g=nuevo("guerrero"),P=combatientePJ(g);ok(cerca(P.a.arma,danoArma(g.equipo.arma)+g.atr.fue/2),`ataque = daño del arma (${Math.round(danoArma(g.equipo.arma))}) + la mitad de la Fuerza (${g.atr.fue}): ${P.a.arma.toFixed(1)}`)}
 {const t=(n,r,x)=>danoArma(pieza(x||"espada",n,r));let bien=1;for(const r in RAREZA)for(let n=2;n<=100;n++)if(t(n,r)<=t(n-1,r)||t(n,r,"lanza")<=t(n,r))bien=0;const R=Object.keys(RAREZA);for(let i=1;i<5;i++)for(let n=1;n<=100;n++)if(t(n,R[i])<=t(n,R[i-1]))bien=0;ok(bien,"más nivel, más rareza o dos manos: siempre más daño (niveles 1 a 100)")}
 {const d=nuevo("picaro","draconido"),x={...d,equipo:{...d.equipo,arma:pieza("daga",1,"Raro")}},al=p=>combatientePJ(p).a.cuerpo;ok(sube(d,"aliento_draconido","vit")>0&&["des","fue","mag"].every(k=>sube(d,"aliento_draconido",k)===0)&&al(d)===al(x),"aliento dracónido: escala con Vitalidad y no con el arma")}
 {const d=nuevo("paladin");ok(sube(d,"imposicion_de_manos","mag")>0&&sube(d,"imposicion_de_manos","fue")===0,"Palma sanadora: cura con Magia, la Fuerza no la cambia");ok(sube(d,"golpe_divino","fue")>0&&sube(d,"golpe_divino","mag")===0,"Golpe de juramento: tu arma y Fuerza")}
 {const m=nuevo("mago");ok(sube(m,"rayo_de_escarcha","mag")>0&&sube(m,"rayo_de_escarcha","fue")===0,"hechizo: Magia");const d=habDesc(HAB.rayo_de_escarcha,baseDe(m),m);ok(/Poder 10 de Hielo \(daño \d+, escala con Magia\)/.test(d),"se lee: "+d.slice(0,60))}
 // ninguna habilidad queda sin explicar con qué escala
 {const mal=[];for(const id in HAB){const h=HAB[id];if(!(h.p||h.cura||h.escudo||h.regen))continue;for(const c of h.c&&CLASES[h.c]?[h.c]:Object.keys(CLASES))for(const t of[habDesc(habRango(h),"",nuevo(c)),habDesc(habRango(h))])if(!/escala con [A-Zt]/.test(t)||/undefined|NaN/.test(t))mal.push(id+": "+t)}ok(!mal.length,"todas las habilidades que dañan, curan o protegen dicen con qué escalan "+mal.slice(0,3).join(" | "))}
 // malla y escudos
 {const m=nuevo("mago"),x=pieza("malla",1,"Común");m.inventario.push(x);const e=equipar(m,m.inventario.indexOf(x));ok(/12 de Fuerza/.test(e||"")&&m.inventario.includes(x),"el mago sin Fuerza no puede con la malla: "+e);m.atr.fue=12;const f=atrFinal(m,"fue"),v=atrFinal(m,"vel"),g=atrFinal(m,"mag");
  const tun=atrFinal({...m,equipo:{}},"mag");ok(equipar(m,m.inventario.indexOf(x))===null&&atrFinal(m,"fue")===f&&atrFinal(m,"vel")<v&&cerca(atrFinal(m,"mag"),tun),"con Fuerza sí: pierde Velocidad, no Fuerza ni Magia")}
 for(const c of["guerrero","paladin","custodio","clerigo"]){const g=nuevo(c),x=g.equipo.cuerpo;quitar(g,"cuerpo");if(equipar(g,g.inventario.indexOf(x))!==null)ok(0,c+" no puede volver a ponerse su malla inicial")}
 // partida guardada antes del cambio
 {const g=nuevo("brujo");g.nivel=8;g.equipo.cuerpo=pieza("malla",8,"Poco común");g.equipo.arma={...pieza("daga",7,"Raro"),atr:"mag"};const v=JSON.parse(JSON.stringify(g));migrarPJ(v);const P=combatientePJ(v);ok(v.equipo.cuerpo&&v.equipo.cuerpo.tipo==="malla"&&JSON.stringify(v.atr)===JSON.stringify(g.atr)&&Object.values(P.a).every(Number.isFinite),"partida guardada: conserva atributos y la malla que ya llevaba puesta")}
 {const g=nuevo("guerrero"),con=combatientePJ(g).a.arma;delete g.equipo.arma;const sin=combatientePJ(g).a.arma;ok(sin>0&&sin<con,`sin arma pega menos (${con.toFixed(1)} → ${sin.toFixed(1)})`)}
 {const P=combatientePJ(nuevo("picaro","humano","Mano Zurda")),z=nuevo("picaro","humano","Mano Zurda");z.equipo.secundaria=pieza("espada",1,"Común");ok(!P.zurda&&cerca(combatientePJ(z).zurda.atk,danoArma(z.equipo.secundaria)+atrFinal(z,"des")/2),"Mano Zurda: el segundo golpe usa el daño de la segunda arma")}
 return A});
const ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),foto=async n=>{if(process.env.FOTO)await p.screenshot({path:`${process.env.FOTO}/${n}.png`})};
for(let i=0;i<20;i++){if(!await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return !!c}))break;await p.waitForTimeout(150)}
await p.evaluate(()=>{document.querySelectorAll('.cine').forEach(c=>c.remove());if(!document.querySelector('#capa').hidden)_dbg.cerrarModal();_dbg.E.pj.inventario=[pieza("hacha",1,"Poco común"),pieza("malla",1,"Común")];_dbg.E.pj.atr.fue=11;_dbg.abrirPanel("inventario")});if(!await p.isVisible('[data-b="0"]'))await p.evaluate(()=>_dbg.abrirPanel("inventario"));
await p.click('[data-b="0"]');{const t=await p.textContent('#detalle');ok(/Daño \d+ Cortante \+ la mitad de tu Fuerza/.test(t)&&/Ataque con el arma/.test(t),'inventario: el hacha dice su daño, con qué escala y cuánto cambia tu ataque')}await foto('inventario');
await p.click('[data-b="1"]');ok(/Necesitas 12 de Fuerza/.test(await p.textContent('#detalle')),'inventario: la malla dice la Fuerza que falta');await foto('malla');
await p.evaluate(()=>_dbg.abrirPanel("personaje"));if(!await p.isVisible('.pj3'))await p.evaluate(()=>_dbg.abrirPanel("personaje"));ok(/Ataque con el arma\d+ Cortante/.test(await p.textContent('#contenido')),'la ficha muestra el ataque');await foto('ficha');
console.log(A.join('\n'));errs.forEach(e=>console.log('FALLA error de página: '+e));
await b.close();srv.close();if(errs.length||A.some(x=>x.startsWith('FALLA')))process.exitCode=1})();
