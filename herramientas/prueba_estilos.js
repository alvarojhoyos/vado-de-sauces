// Prueba de los estilos de armas y armaduras, la maestría con armaduras, las tiendas y el Bestiario (estilos.js). Uso, desde la raíz del repo: node herramientas/prueba_estilos.js  (FOTO=carpeta guarda capturas)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:900}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const A=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),cerca=(a,b)=>Math.abs(a-b)<1e-9;
 const nuevo=clase=>migrarPJ(crearPersonaje({nombre:clase,raza:"humano",clase,talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["car","car","car"]})),con=(clase,...l)=>{const pj=nuevo(clase);l.forEach(it=>pj.equipo[it.ranura]=it);return pj};
 empezarPartida(nuevo("guerrero"));
 // datos
 const K=['tag',"tipo","nombre","d","dan","crit","acierto","perfora","est","base","dosManos","def","mod","res","atr","de","aldea","retirado"],tiposDano=new Set([...Object.values(TIPO_ARMA),...Object.values(FICHA).flatMap(F=>[F.base,...Object.keys(F.debil||{}),...F.habs.map(h=>h.t)])]);
 for(const[id,e]of Object.entries(ESTILOS)){const mal=t=>ok(0,`${id}: ${t}`);if(!EQUIPO_TIPO[e.tipo]&&!TIPO_ARMA[e.tipo]&&!["amuleto","anillo"].includes(e.tipo))mal("tipo");if(!e.nombre||!e.d||!ALDEAS[e.aldea])mal("faltan nombre, texto o aldea");
  Object.keys(e).forEach(k=>K.includes(k)||mal("campo "+k));Object.keys(e.mod||{}).forEach(k=>ATR.includes(k)||mal("atributo "+k));Object.keys(e.est||{}).forEach(k=>DUR[k]||mal("estado "+k));[e.base,...Object.keys(e.res||{})].forEach(k=>!k||tiposDano.has(k)||mal("daño "+k));(e.de||[]).forEach(c=>CLASES[c]||mal("clase "+c));
  if(ARTE&&OBJ[id])mal("id repetido");
  const r=rasgosEstilo(nuevo("guerrero"),pieza(e.tipo,1,"Común","fue",id));if(!r.some(x=>x[0])||!r.some(x=>!x[0]))mal("sin ventaja o sin coste")}
 ok(!A.length,`${Object.keys(ESTILOS).length} estilos con datos válidos, todos con ventaja y coste`);
 // la pieza clásica no cambia
 {const e=efectosPieza(pieza("espada",5,"Raro"));ok(!e.dan&&!e.crit&&e.def===1&&!Object.keys(e.mod).length,"sin estilo, la pieza es la de siempre")}
 // efectos en combate
 {const g=(id,k)=>combatientePJ(con("guerrero",pieza("espada",1,"Común","fue",id)))[k];ok(g("estoque","base")==="Perforante"&&g(undefined,"base")==="Cortante"&&g("estoque","critA")===8&&cerca(g("estoque","dan"),.92),"el estoque perfora, da crítico y quita daño")}
 {const M=crearMonstruo("jabali");M.a.dff=40;const P=combatientePJ(con("guerrero",pieza("hacha",1,"Común","fue","hacha_barbada"))),d=(q)=>danioBase({...P,...q},M,10,"fue","Cortante");ok(Math.abs(d({perfora:.15})/d({perfora:0})-1/.85)<1e-9,"perforar un 15 % de defensa = 1/0,85 de daño")}
 {const P=combatientePJ(con("picaro",pieza("daga",1,"Común","des","daga_curva")));let n=0,N=4000,q=0;for(let i=0;i<N;i++){const m=crearMonstruo("jabali");m.vida=m.vidaMax=1e6;const C={pj:{...P,estados:{},mods:[],vida:1e6,vidaMax:1e6,usado:{}},pjBase:P.a,enem:[m],rangos:{},clase:"picaro",inv:[],alis:[],ent:{esp:"jabali"}};q+=probEstado(P,m,"Sangrado",18,P.ataca)/100*probAcierto(P,m,null)/100;const antes=ronda(C,{tipo:"atacar",obj:0});if(antes.some(e=>e.estado==="Sangrado"))n++}ok(Math.abs(n-q)/N<.02,`la daga curva hace sangrar ${(100*n/N).toFixed(1)} % de los ataques (calculado ${(100*q/N).toFixed(1)} %)`)}
 ok(cerca(combatientePJ(con("barbaro",pieza("cuero",1,"Común","fue","pieles_norte"))).debil.Hielo,.75)&&(()=>{const t=con("barbaro",pieza("cuero",1,"Común","fue","mandil_fragua"));t.raza="tiflin";return cerca(combatientePJ(t).debil.Fuego,.375)})(),"las pieles protegen del hielo y se suman a la resistencia de la raza");
 // manos
 {const pj=nuevo("guerrero");pj.inventario.push(pieza("espada",1,"Común","fue","mandoble"));equipar(pj,0+pj.inventario.length-1);ok(!pj.equipo.secundaria&&pj.equipo.arma.dosManos,"el mandoble quita el escudo");pj.inventario.push(pieza("lanza",1,"Común","fue","lanza_corta"));equipar(pj,pj.inventario.length-1);const k=pj.inventario.findIndex(i=>i.tipo==="redondo"||i.tipo==="cometa");ok(equipar(pj,k)===null&&pj.equipo.secundaria&&pj.equipo.arma.estilo==="lanza_corta","la lanza corta deja llevar escudo");
  const v=JSON.parse(JSON.stringify(pj));migrarPJ(v);ok(v.equipo.arma.dosManos===false&&v.equipo.secundaria,"y sigue igual al cargar la partida");ok(armaFalta("golpe_pesado",combatientePJ(pj))!==""&&armaFalta("golpe_pesado",combatientePJ(con("guerrero",pieza("espada",1,"Común","fue","mandoble"))))==="","Golpe pesado vale con mandoble y no con lanza corta")}
 // maestría
 {const pj=con("mago",pieza("malla",1,"Común"));const v0=atrFinal(pj,"vel");pj.maestria={malla:20};ok(cerca(v0,pj.atr.vel*.7)&&cerca(atrFinal(pj,"vel"),pj.atr.vel*.85),"con maestría 20, la malla cuesta la mitad de Velocidad")}
 {const pj=con("clerigo",pieza("malla",1,"Común"));let r=[];for(let i=0;i<30;i++)r.push(practicarArma(pj,[1]));ok(pj.maestria.malla===20&&pj.maestria.maza===20&&/malla/.test(r[4]),"cada victoria enseña a llevar la armadura, hasta 20")}
 ok(maestriaDe(nuevo("picaro"),"espada",pieza("espada",1,"Común","fue","estoque"))===105,"estilo favorito: +5 % de maestría");
 // rasgos de la forja
 {const it={...pieza("espada",1,"Común"),rasgos:[{n:"Filo fino",crit:3},{n:"Torcida",acierto:-4,mod:{vel:-.05}},{n:"x",est:{Sangrado:8}}]},pj=con("guerrero",it),P=combatientePJ(pj),t=rasgosEquipo(pj,it);ok(P.critA===3&&cerca(P.aci,.96)&&P.armaEst.Sangrado===8&&/Filo fino/.test(t)&&/3 puntos de crítico/.test(t)&&/5 % de Velocidad/.test(t),"los rasgos de la forja funcionan y se leen: "+t)}
 ok(efectosPieza({rasgos:[{crit:"<b>"},null,5]}).crit===0&&efectosPieza({estilo:"no_existe"}).dan===0&&efectosPieza({estilo:"constructor"}).dan===0&&pieza("espada",1,"Común","fue","otro").estilo===undefined,"un estilo o rasgo raro no rompe nada");
 // tiendas
 {const g=nuevo("guerrero"),suya=[];for(const[aid,Al]of Object.entries(ALDEAS))for(const id in Al.tiendas){const l=TIENDAS[id].vende(g),es=l.filter(i=>i.estilo);es.forEach(i=>{if(ESTILOS[i.estilo].aldea===aid)suya.push(i.estilo);if(i.nivel>g.nivel)ok(0,"nivel de tienda "+id)});if(es.some(i=>i.tipo==="laud"))ok(0,"laúd a quien no es bardo")}
  const b=nuevo("bardo");for(const[aid,Al]of Object.entries(ALDEAS))for(const id in Al.tiendas)TIENDAS[id].vende(b).forEach(i=>i.estilo&&ESTILOS[i.estilo].aldea===aid&&suya.push(i.estilo));
  ok(Object.keys(ESTILOS).every(k=>suya.includes(k)),"cada estilo se vende siempre en su aldea");
  const d=n=>estilosTienda("herreria","vado_de_sauces","herreria",n).join(),s=new Set();for(let i=1;i<=60;i++)d(i).split(",").forEach(k=>s.add(k));ok(d(3)===d(3)&&new Set([1,2,3,4].map(d)).size>1&&s.size===Object.keys(ESTILOS).filter(k=>TIENDA_ESTILO.herreria.includes(ESTILOS[k].tipo)).length,"los de fuera cambian cada día, iguales para todos, y en 60 días pasan todos")}
 ok(TIENDAS.herreria.vende(nuevo("guerrero")).some(i=>i.ranura==="cabeza")&&TIENDAS.almacen.vende(nuevo("guerrero")).some(i=>i.ranura==="pies"),"se venden cascos y botas");
 {const c=valor(pieza("casco",10,"Poco común")),y=valor(pieza("cuero",10,"Poco común"));ok(c<y/2,`un casco vale ${c} c y un jubón ${y} c`)}
 {const s={};for(let i=0;i<3000;i++){const it=piezaSuelta(6);s[it.ranura]=1;if(!it.nombre||!it.atr)ok(0,"pieza suelta rota")}ok(Object.keys(s).length===6,"los enemigos sueltan de todo: "+Object.keys(s).join(", "))}
 return A});
const ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t);
for(let i=0;i<30&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!document.querySelector('.cine')});i++)await p.waitForTimeout(150);
await p.evaluate(()=>{const D=_dbg;D.cerrarModal();D.E.pj.armeria={};D.E.pj.inventario=[];aBolsa(D.E.pj,pieza("espada",1,"Común","fue","mandoble"));aBolsa(D.E.pj,pieza("casco",1,"Común","fue","yelmo"));D.abrirPanel("bestiario")});
const foto=n=>process.env.FOTO?p.screenshot({path:`${process.env.FOTO}/${n}.png`}):0;
for(const[v,n]of[["peces",/0 de \d+ especies/]]){await p.click(`.pz-tabs [data-v="${v}"]`);ok(n.test(await p.textContent('.pz-libro')),"libro de peces");await foto(v)}
ok(await p.locator('.pz-tabs [data-v="armas"],.pz-tabs [data-v="armaduras"]').count()===0,"el Bestiario ya no tiene álbumes de armas ni armaduras");
await p.click('.pz-tabs [data-v="criaturas"]');await p.waitForSelector('.pz-tabs [data-v="criaturas"][aria-pressed=true]');ok(await p.locator('.libro-b').count()===1,'vuelve a las criaturas');
await p.evaluate(()=>{_dbg.abrirPanel("inventario")});await p.click('[data-b="0"]');{const t=await p.textContent('#detalle');ok(/dos manos/.test(t)&&/5 puntos de crítico/.test(t)&&/doble de Fuerza/.test(t),'la ficha del mandoble explica qué hace');await foto('mandoble')}
await p.click('#libroX');await p.evaluate(()=>{_dbg.cerrarModal();_dbg.E.pj.armeria={};_dbg.abrirTienda("herreria")});ok(await p.evaluate(()=>!!_dbg.E.pj.armeria.espada_ancha),'ver un estilo en la tienda lo anota en el libro');await foto('tienda');
console.log(A.join('\n'));errs.forEach(e=>console.log('FALLA error de página: '+e));
await b.close();srv.close();if(errs.length||A.some(x=>x.startsWith('FALLA')))process.exitCode=1})().catch(e=>{console.error(e);process.exit(1)});
