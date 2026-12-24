// Prueba de los talentos que no funcionaban (0.3.1). Uso, desde la raíz del repo: node herramientas/prueba_talentos.js
// Necesita Playwright. Sirve la carpeta en un puerto local, abre index.html y usa las reglas y pantallas reales.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const A=await p.evaluate(async()=>{const A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),D=_dbg,cerca=(a,b,e)=>Math.abs(a-b)<=e;
 const nuevo=(clase,talento="")=>migrarPJ(crearPersonaje({nombre:clase,raza:"humano",clase,talento,aspecto:{},personalidad:"",rasgos:[],azar:["sue","sue","sue"]}));
 const C0=(pj,esp)=>{const P=combatientePJ(pj);P.vida=P.vidaMax=1e6;const m=crearMonstruo(esp);m.vida=m.vidaMax=1e7;return{pj:P,pjBase:pj.atr,enem:[m],rangos:pj.hab,clase:pj.clase,inv:[],alis:[],ent:{esp}}};
 // atributos al crear y al cargar partidas que no los recibieron
 for(const[t,k,n]of[["Pies de Junco","des",2],["Labia de Feria","car",3],["Ojo de Pastor","per",5]])for(const clase of["mago","explorador","bardo"]){const a=nuevo(clase),b=nuevo(clase,t);if(b.atr[k]-a.atr[k]!==n)ok(0,`${t} al crear (${clase})`);
  const v=nuevo(clase);ganarXP(v,60);while(v.libres)ponerLibre(v,Math.random()<.5?k:"vit");const antes=v.atr[k];v.talento=t;migrarPJ(v);const una=v.atr[k];migrarPJ(v);if(una-antes!==n||v.atr[k]!==una)ok(0,`${t} en partida empezada (${clase}): ${antes}→${una}→${v.atr[k]}`);
  const w=nuevo(clase,t);ganarXP(w,200);w.xp=0;morir(w);const x=w.atr[k];migrarPJ(w);if(w.atr[k]!==x)ok(0,`${t} no se repite tras morir`)}
 ok(!A.length,"Pies de Junco, Labia y Ojo de Pastor: suman al crear y una sola vez en partidas empezadas");
 // Pulso de Cazador
 {const g=t=>{const c=C0(nuevo("explorador",t),"jabali");c.enem[0].a=Object.fromEntries(ATR.map(k=>[k,60]));return[danioBase(c.pj,c.enem[0],10,"des","Luz"),probAcierto(c.pj,c.enem[0]),c]},[d0,p0]=g(""),[d1,p1,c]=g("Pulso de Cazador");ok(cerca(d1/d0,1.1,1e-9)&&cerca(p1/p0,1.15,1e-9),`Pulso de Cazador con arco: daño ×${(d1/d0).toFixed(2)}, precisión ${p0.toFixed(0)} → ${p1.toFixed(0)} %`);c.pj.armaEq="daga";ok(cerca(danioBase(c.pj,c.enem[0],10,"des","Luz"),d0,1e-9),"Pulso de Cazador sin arco no hace nada")}
 // Lomo Duro: resistencia
 {const c=C0(nuevo("guerrero"),"jabali"),P=c.pj,m=c.enem[0],a=probEstado(m,P,"Miedo",40,"fue");P.talento="Lomo Duro";const b=probEstado(m,P,"Miedo",40,"fue");P.talento="";P.a.vol*=1.25;ok(b<a&&cerca(b,probEstado(m,P,"Miedo",40,"fue"),1e-9),`Lomo Duro resiste más: ${a.toFixed(1)} → ${b.toFixed(1)} %`)}
 // Cortadones
 {let cortes=0,hech=0,max=0;const c=C0(nuevo("guerrero","Cortadones"),"juncia");for(let i=0;i<4000;i++){c.pj.estados={};c.pj.vida=1e6;c.enem[0].estados={};const ev=ronda(c,{tipo:"defender",obj:0}),n=ev.filter(x=>/interrumpe/.test(x.txt)).length;max=Math.max(max,n);cortes+=n;if(n||ev.some(x=>/Maldición|Garra|Confusión/.test(x.txt)))hech++}
  ok(cerca(cortes/hech,.3,.04)&&max===1,`Cortadones corta ${(100*cortes/hech).toFixed(0)} % de los hechizos de Juncia`);
  const j=C0(nuevo("guerrero","Cortadones"),"jabali");let n=0;for(let i=0;i<500;i++){j.pj.estados={};n+=ronda(j,{tipo:"defender",obj:0}).filter(x=>/interrumpe/.test(x.txt)).length}ok(n===0,"Cortadones no corta golpes de animales");
  const s=C0(nuevo("guerrero"),"juncia"),q=C0(nuevo("guerrero","Cortadones"),"juncia");q.enem=s.enem;ok(cerca(danioBase(q.pj,s.enem[0],10,"fue","Luz")/danioBase(s.pj,s.enem[0],10,"fue","Luz"),1.2,1e-9),"Cortadones: +20 % contra lanzadores de hechizos");
  const r=C0(nuevo("guerrero"),"juncia");r.multi={jid:"a",id:"t",mapa:"x",sig:0,ofertas:{},pide:[]};r.alis=[D.crearHumano(nuevo("picaro","Cortadones"),"b")];empezarPartida(nuevo("guerrero"));let k=0;for(let i=0;i<300;i++){r.pj.vida=1e6;r.alis[0].vida=1e6;r.alis[0].estados={};k+=ronda(r,{tipo:"defender",obj:0}).filter(x=>/interrumpe/.test(x.txt)&&x.a===r.alis[0]).length}ok(k>10,`Cortadones en red, de quien se une: ${k} cortes en 300 turnos`)}
 // Muro Andante
 {const d=(t,esc,atr)=>{const c=C0(nuevo("custodio",t),"juncia");c.enem[0].a=Object.fromEntries(ATR.map(k=>[k,30]));c.pj.escudoEq=esc;return danioBase(c.enem[0],c.pj,10,atr,"Ácido")};ok(cerca(d("Muro Andante",true,"mag")/d("",true,"mag"),.8,1e-9)&&d("Muro Andante",false,"mag")===d("",false,"mag")&&d("Muro Andante",true,"fue")===d("",true,"fue"),"Muro Andante: −20 % de daño mágico, solo con escudo")}
 // Voz de Pregonero
 {empezarPartida(nuevo("bardo"));const arma=()=>{const c=C0(nuevo("bardo","Voz de Pregonero"),"rata");c.enem.forEach(m=>{m.estados.Aturdido={t:99}});c.alis=[D.combatienteCompanero("mirelle",100)];return c},log=ev=>ev.some(x=>/protege a todo el grupo/.test(x.txt));
  const c=arma(),ev=ronda(c,{tipo:"hab",id:"discurso",obj:0,aliado:0});ok(log(ev)&&c.pj.escudo&&c.alis[0].escudo&&c.alis[0].escudo.v===Math.round(c.pj.a.car/2)&&!D.esApoyo(HAB.discurso),`Voz de Pregonero: escudo de ${c.alis[0].escudo.v} a ti y a tu compañero, sin pedir a quién`);
  const r=arma();r.multi={jid:"a",id:"t",mapa:"x",sig:0,ofertas:{},pide:[]};r.alis.push(D.crearHumano(nuevo("bardo","Voz de Pregonero"),"b"));r.accsH={b:{tipo:"hab",id:"discurso",obj:0,dest:{k:"h"}}};ronda(r,{tipo:"defender",obj:0});ok(r.pj.escudo&&r.alis.every(a=>a.escudo),"Voz de Pregonero en red: quien se une protege a todos")}
 // Mano Zurda
 {const pj=nuevo("picaro","Mano Zurda"),n0=pj.inventario.length;aBolsa(pj,pieza("daga",1,"Poco común"));const des=atrFinal(pj,"des");ok(puedeZurda(pj,pj.inventario[n0])&&!puedeZurda(nuevo("picaro"),pj.inventario[n0]),"Mano Zurda permite la segunda arma, y solo ese talento");
  ok(equiparZurda(pj,n0)===null&&pj.equipo.secundaria.tipo==="daga"&&atrFinal(pj,"des")===des,"la segunda daga se equipa y no suma a la Destreza");
  const golpes=pj=>{const c=C0(pj,"jabali");let n=0,d1=0,d2=0;c.enem[0].a.des=.01;for(let i=0;i<1500;i++){c.pj.estados={};c.enem[0].vida=1e7;c.enem[0].estados={};c.enem[0].mods=[];const ev=ronda(c,{tipo:"atacar",obj:0});ev.filter(x=>x.a===c.pj&&x.golpe).forEach(x=>/Mano Zurda/.test(x.txt)?(n++,d2+=x.dano):d1+=x.dano)}return[n,d2/d1,c]};
  let[n,r,c]=golpes(pj);ok(n>1300&&r>.4&&r<.65&&c.pj.a.des===combatientePJ(pj).a.des,`segundo golpe en ${n} de 1500 ataques, ${(r*100).toFixed(0)} % del primero`);
  const arco=pieza("arco",1,"Común");pj.inventario.push(arco);equipar(pj,pj.inventario.indexOf(arco));ok(!pj.equipo.secundaria&&!combatientePJ(pj).zurda,"un arma de dos manos quita la segunda");
  ok(golpes(nuevo("monje","Mano Zurda"))[0]>1300&&golpes(nuevo("picaro"))[0]===0,"el monje usa el otro puño; sin el talento no hay segundo golpe")}
 // Fuera de combate
 const partida=(clase,t)=>{empezarPartida(nuevo(clase,t));const E=D.E;E.pj.cobre=500;return E};
 {const comida=t=>{const E=partida("mago",t);E.pj.energia=0;const c={pj:combatientePJ(E.pj),inv:[consumible("racion")]};c.pj.ene=0;usarObjeto(c,"racion",()=>{});return c.pj.ene};ok(comida("Buen Descanso")===2*comida("")||cerca(comida("Buen Descanso"),2*comida(""),1),"Buen Descanso: la comida da el doble de Energía")}
 {const conf=t=>{const E=partida("mago",t);return D.cambiarRel("pip",3,"x")};ok(cerca(conf("Labia de Feria")/conf(""),1.25,.01),"Labia de Feria: +25 % de confianza ganada")}
 // Cripta
 const toca=(E,m,x,y)=>{E.mapa=m;const v=E.pj.vida,r=MAPAS[m].objs.find(o=>o.x===x&&o.y===y&&o.tipo==="roca");D.usarZona(r);return v-E.pj.vida};
 const halla=t=>{let n=0,dano=0,saltos=0,max=0;for(let i=0;i<250;i++){const E=D.E;E.zona={dia:{},hecho:{}};E.secretos={};E.pj.inventario=[];E.pj.vida=max=recursos(E.pj).vida;const d=toca(E,"cripta_1",26,17);if(E.zona.hecho["cripta_1:26,17"]){n++;if(d){saltos++;dano+=d}}}return{pct:n/2.5,dano:dano/saltos/max,saltos:saltos/n}};
 {partida("guerrero","");const a=halla(),b=(partida("guerrero","Rastreador de Ruinas"),halla()),c=(partida("guerrero","Ojo de Pastor"),halla());
  ok(b.pct>a.pct+35&&c.pct>a.pct+12,`pasadizos: ${a.pct.toFixed(0)} % sin talento, ${c.pct.toFixed(0)} % Ojo de Pastor, ${b.pct.toFixed(0)} % Rastreador`);ok(cerca(a.dano,.2,.02)&&cerca(b.dano,.1,.02),"la trampa quita 20 % de Vida, 10 % con Rastreador");ok(cerca(c.saltos,.5,.15)&&a.saltos===1,"Ojo de Pastor esquiva cerca de la mitad de las trampas");
  D.E.zona={dia:{},hecho:{}};D.E.secretos={"cripta_1:26,17":"visto"};D.E.pj.vida=1;toca(D.E,"cripta_1",26,17);ok(D.E.pj.vida===1,"la trampa no mata")}
 {let E=partida("mago","");toca(E,"cripta_2",12,14);ok(!Object.keys(E.secretos).length,"sin el talento la inscripción no dice nada");E=partida("mago","Lector de Piedras");toca(E,"cripta_2",12,14);toca(E,"cripta_2",27,14);toca(E,"cripta_2",20,18);const co=E.pj.cobre;toca(E,"cripta_2",20,18);ok(E.zona.hecho["cripta_2:27,14"]&&E.zona.hecho["cripta_2:20,18"]&&co===610&&E.pj.cobre===co,"Lector de Piedras lee la pista y encuentra los dos pasadizos, una sola vez cada uno");
  E=partida("mago","Ojo de Pastor");const h=E.pj.cobre;toca(E,"llanos_1",3,9);ok(E.pj.cobre===h+30,"Ojo de Pastor ve lo escondido en los Llanos sin el rumor")}
 return A});
// Pantallas: elegir atributo de Lomo Duro, segunda arma y descanso
const cierra=()=>p.evaluate(()=>{document.querySelectorAll('.cine').forEach(c=>c.remove());if(!document.querySelector('#capa').hidden)_dbg.cerrarModal()});
const con=async(clase,t)=>{await p.evaluate(([clase,t])=>empezarPartida(migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase,talento:t,aspecto:{},personalidad:"",rasgos:[]}))),[clase,t]);await p.waitForTimeout(400);for(let i=0;i<20;i++){if(!await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return !!c}))break;await p.waitForTimeout(200)}await cierra()};
const ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t);
await con("guerrero","Lomo Duro");await p.evaluate(()=>_dbg.abrirPanel("personaje"));const v0=await p.evaluate(()=>_dbg.E.pj.atr.vit);await p.selectOption("#lomoA","vit");if(process.env.FOTOS)await p.screenshot({path:process.env.FOTOS+"/lomo.png"});await p.click("#lomoB");
ok(await p.evaluate(v=>_dbg.E.pj.atr.vit===v+3&&!document.querySelector("#lomoB"),v0),"Lomo Duro: eliges +3 una sola vez en la ficha");
await con("picaro","Mano Zurda");await p.evaluate(()=>{aBolsa(_dbg.E.pj,pieza("espada",1,"Común"));_dbg.abrirPanel("inventario")});await p.click('.bolsa .celda:not([disabled]):nth-child('+(await p.evaluate(()=>_dbg.E.pj.inventario.length))+')');if(process.env.FOTOS)await p.screenshot({path:process.env.FOTOS+"/zurda1.png"});await p.click("#zurda");await p.click('[data-r=secundaria]');if(process.env.FOTOS)await p.screenshot({path:process.env.FOTOS+"/zurda2.png"});
ok(await p.evaluate(()=>_dbg.E.pj.equipo.secundaria.tipo==="espada"&&/Segunda arma/.test(document.querySelector("#detalle").textContent)),"Mano Zurda: botón «En la otra mano» del inventario");
const desc=async t=>{await con("mago",t);return p.evaluate(async()=>{const E=_dbg.E;E.pj.mana=0;E.pj.energia=0;E.regenM=E.regenE=0;_dbg.entrarMapa("pueblo",20,18);await new Promise(r=>setTimeout(r,900));_dbg.descansoCorto();await new Promise(r=>setTimeout(r,4200));return[E.pj.mana,E.pj.energia]})};
{const a=await desc(""),b=await desc("Buen Descanso");ok(a[0]>0&&[0,1].every(i=>Math.abs(b[i]-2*a[i])<=2), /* el reloj sigue corriendo: puede sumar un punto a cada uno */`Buen Descanso: descanso corto ${a} → ${b} de Maná y Energía`)}
// Manos de Sanador, desde el inventario
{const venda=async t=>{await con("mago",t);await p.evaluate(()=>{const E=_dbg.E;E.pj.inventario=[consumible("vendas",2)];E.pj.vida=1;_dbg.entrarMapa("pueblo",20,18)});await p.waitForTimeout(900);if(!await p.isVisible(`[data-b="0"]`))await p.evaluate(()=>_dbg.abrirPanel("inventario"));await p.click('[data-b="0"]');const hay=await p.$("#accion");if(hay)await hay.click();return p.evaluate(()=>[_dbg.E.pj.vida,recursos(_dbg.E.pj).vida,(_dbg.E.pj.inventario[0]||{}).n])};
 const s=await venda("Manos de Sanador"),n=await venda("");const cura=s[0]-1;ok(cura>=Math.round(s[1]*.3)&&cura<=Math.round(s[1]*.3)+8&&s[2]===1&&n[0]===1&&n[2]===2,`Manos de Sanador: una venda cura ${cura} de ${s[1]} (30 % más la hora de regeneración); sin el talento no se puede`)}
console.log(A.join('\n'));errs.forEach(e=>console.log('FALLA error de página: '+e));
await b.close();srv.close();if(errs.length||A.some(x=>x.startsWith('FALLA')))process.exitCode=1})();
