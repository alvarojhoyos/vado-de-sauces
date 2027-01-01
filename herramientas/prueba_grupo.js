// Prueba de lo que tiene que funcionar en grupo: dificultad por jugador, refuerzos, provocar, apoyos, objetos y talentos de quien se une. Uso, desde la raíz del repo: node herramientas/prueba_grupo.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
// Una vuelta de la barra: actúa el jugador, después quienes se unieron (con lo que haya en C.accsH) y al final los enemigos.
await p.evaluate(()=>{window.vuelta=(C,acc,rnd)=>{C.turnoDe=null;C.accsH=C.accsH||{};(C.alis||[]).forEach(a=>{a.ct=99;if(a.hum&&!C.accsH[a.jid])C.accsH[a.jid]={tipo:"defender"}});C.enem.forEach(e=>e.ct=98);const ev=ronda(C,acc,rnd);while(!C.fin&&C.turnoDe&&C.turnoDe!==C.pj&&C.accsH[C.turnoDe.jid])ev.push(...ronda(C,null,rnd));return ev}});
const A=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),D=_dbg,cerca=(a,b,e=1e-9)=>Math.abs(a-b)<=e;
 const nuevo=(clase,talento="",hab={})=>{const pj=migrarPJ(crearPersonaje({nombre:clase,raza:"humano",clase,talento,aspecto:{},personalidad:"",rasgos:[],azar:["vit","vit","vit"]}));Object.assign(pj.hab,hab);return pj};
 const J=(pj,jid)=>{const H=D.crearHumano(pj,jid);H.vida=H.vidaMax=1e6;H.mana=H.manaMax=H.ene=H.eneMax=500;return H};
 // red: anfitrión + los que se unen
 const red=(esp,pj,...otros)=>{const P=combatientePJ(pj);P.vida=P.vidaMax=1e6;P.mana=P.manaMax=P.ene=P.eneMax=500;const m=crearMonstruo(esp);m.vida=m.vidaMax=1e7;
  return{pj:P,pjBase:pj.atr,enem:[m],rangos:pj.hab,clase:pj.clase,inv:pj.inventario,ent:{esp},multi:{id:"t",mapa:"x",ofertas:{}},accsH:{},pendHum:[],alis:otros.map((o,i)=>J(o,"j"+(i+1)))}};
 empezarPartida(nuevo("guerrero"));const defiende={tipo:"defender",obj:0};
 // dificultad
 {const m=crearMonstruo("jabali"),v=m.vidaMax,d=m.dm,[a,z]=D.ESCALA_JUG.todos,H=[1,2,3].map(()=>({hum:1}));D.escalarGrupo(m,H.slice(0,1));D.escalarGrupo(m,H.slice(0,1));ok(cerca(m.vidaMax,v*(1+a),1)&&cerca(m.dm,d*(1+z)),"un compañero: Vida y daño suben una sola vez aunque se repita");
  D.escalarGrupo(m,H);ok(cerca(m.vidaMax,v*(1+3*a),2)&&cerca(m.dm,d*(1+3*z)),"si entran más a mitad, queda igual que empezando los cuatro");
  const n=crearMonstruo("jabali"),v2=n.vidaMax;D.escalarGrupo(n,[]);ok(n.vidaMax===v2&&n.dm===crearMonstruo("jabali").dm,"en solitario no cambia nada");D.escalarGrupo(n,[{id:"teo"}]);ok(cerca(n.vidaMax,v2*(1+D.ESCALA_NPC.todos[0]),1),"un vecino cuenta lo suyo")}
 {const c=red("huargo",nuevo("guerrero"),nuevo("mago"));D.escalarGrupo(c.enem[0],c.alis);c.enem[0].vida=c.enem[0].vidaMax*.4;vuelta(c,defiende);ok(c.enem.length===3&&c.enem.slice(1).every(x=>cerca(x.dm,crearMonstruo("lobo").dm*(1+D.ESCALA_JUG.todos[1]))),"los refuerzos llegan ajustados al grupo")}
 // provocar
 for(const quien of["el anfitrión","quien se une"]){const cu=nuevo("custodio"),ma=nuevo("mago"),c=quien==="el anfitrión"?red("jabali",cu,ma):red("jabali",ma,cu),T=quien==="el anfitrión"?c.pj:c.alis[0],O=quien==="el anfitrión"?c.alis[0]:c.pj;let a=0,b=0;
  for(let i=0;i<200;i++){c.enem[0].estados={Provocado:{t:2,por:T}};[c.pj,c.alis[0]].forEach(x=>{x.estados={}});vuelta(c,defiende).filter(x=>x.a===c.enem[0]&&(x.golpe||x.fallo)).forEach(x=>x.obj===T?a++:x.obj===O&&b++)}ok(a>150&&!b,`Provocar (${quien}): los ${a} ataques van a por el custodio`);
  c.enem[0].estados={};c.enem[0].a.vel=.1;let e;for(let i=0;i<60&&!e;i++){if(T===c.pj)vuelta(c,{tipo:"hab",id:"provocar",obj:0});else{c.accsH={j1:{tipo:"hab",id:"provocar",obj:0}};vuelta(c,defiende)}e=c.enem[0].estados.Provocado}ok(e&&e.por===T,`Provocar (${quien}): recuerda quién provocó`)}
 // apoyos para todo el grupo
 for(const id of["cancion_de_animo","himno_heroico","aura_de_proteccion"]){const cl=HAB[id].c,c=red("rata",nuevo("guerrero"),nuevo(cl,"",{[id]:1}),nuevo("mago"));c.enem[0].estados={Aturdido:{t:9}};c.accsH={j1:{tipo:"hab",id,obj:0}};vuelta(c,defiende);ok([c.pj,...c.alis].every(x=>x.mods.some(m=>/Ánimo|Protección/.test(m.id)))&&/a todo tu grupo/.test(habDesc(habRango(HAB[id],1)))&&!D.esApoyo(HAB[id]),`${HAB[id].nombre}, de quien se une, llega a todos y su ficha lo dice`)}
 {const pj=nuevo("bardo"),P=combatientePJ(pj),c={pj:P,pjBase:pj.atr,enem:[crearMonstruo("rata")],rangos:pj.hab,clase:"bardo",inv:[],alis:[],ent:{esp:"rata"}};vuelta(c,{tipo:"hab",id:"cancion_de_animo",obj:0});ok(P.mods.some(m=>m.id==="Ánimo"),"en solitario la copla sigue animándote a ti")}
 {const c=red("rata",nuevo("guerrero"),nuevo("bardo","",{cancion_de_descanso:1}),nuevo("mago")),l=[c.pj,...c.alis];c.enem[0].estados={Aturdido:{t:9}};l.forEach(x=>x.vida=5);c.accsH={j1:{tipo:"hab",id:"cancion_de_descanso",obj:0}};vuelta(c,defiende);ok(l.every(x=>x.vida>5),"Copla de hogar cura a todo el grupo")}
 {const b=habRango(HAB.cancion_de_animo,1),o=habRango(HAB.bendicion,1);ok(b.apoyo===1.5&&b.apoyoT===4&&o.apoyo===1&&o.apoyoT===3,"las coplas del bardo animan más y duran un turno más; los demás apoyos, igual")}
 // segundo efecto y limpieza a un compañero
 const cod=n=>Object.keys(HAB).find(id=>HAB[id].nombre===n);
 {const id=cod("Rezo breve"),c=red("rata",nuevo("clerigo","",{[id]:1}),nuevo("mago"));c.enem[0].estados={Aturdido:{t:9}};c.alis[0].estados={Ceguera:{t:9}};c.pj.estados={Veneno:{t:9}};c.pj.a.vel=999;vuelta(c,{tipo:"hab",id,obj:0,aliado:0});ok(!c.alis[0].estados.Ceguera&&c.pj.estados.Veneno,"Rezo breve limpia al compañero elegido, no a ti")}
 {const id=cod("Sello del Círculo"),c=red("rata",nuevo("clerigo"),nuevo("druida","",{[id]:1}));c.enem[0].estados={Aturdido:{t:9}};c.accsH={j1:{tipo:"hab",id,obj:0,dest:{k:"h"}}};vuelta(c,defiende);ok(c.pj.escudo&&c.pj.mods.some(m=>m.inmune)&&!c.alis[0].mods.some(m=>m.inmune),"Sello del Círculo: escudo e inmunidad van a la misma persona")}
 // tónicos a un compañero
 {const g=nuevo("guerrero");g.inventario=[consumible("tonico_mana",1)];const c=red("rata",g,nuevo("mago"));c.enem[0].estados={Aturdido:{t:9}};c.alis[0].mana=10;c.pj.mana=100;c.pj.a.vel=999;c.alis[0].a.vel=1;vuelta(c,{tipo:"objeto",id:"tonico_mana",obj:0,aliado:0});ok(c.alis[0].mana>=45&&c.pj.mana<=110&&!c.inv.length,`Rocío del Don al mago: ${c.alis[0].mana} de Maná`)
  const m=nuevo("mago");m.inventario=[consumible("tonico_ene",1)];const d=red("rata",nuevo("guerrero"),m);d.enem[0].estados={Aturdido:{t:9}};d.pj.ene=10;d.accsH={j1:{tipo:"objeto",id:"tonico_ene",obj:0,dest:{k:"h"}}};vuelta(d,defiende);ok(d.pj.ene>=45&&!d.alis[0].inv.length,"Caldo de Fragua de quien se une al anfitrión")}
 // palma de eco y suerte de quien se une
 {const c=red("jabali",nuevo("mago"),nuevo("monje","",{palma_temblorosa:1}));c.enem[0].estados={Aturdido:{t:99}};c.accsH={j1:{tipo:"hab",id:"palma_temblorosa",obj:0}};const primera=vuelta(c,defiende);const ev=[...primera,...vuelta(c,defiende)].find(x=>/\(eco\)/.test(x.txt));ok(ev&&ev.a===c.alis[0],"Palma de eco: el segundo golpe lo da el monje")}
 {const g=nuevo("guerrero","Suerte del Sauce");g.sauceQ=3;const c=red("jabali",nuevo("mago"),g);c.enem[0].a.des=1e6;for(let i=0;i<60;i++){c.enem[0].estados={};c.alis[0].estados={};c.accsH={j1:{tipo:"atacar",obj:0}};vuelta(c,defiende)}ok(c.alis[0].sauceQ===0,"Suerte del Sauce también salva fallos de quien se une, tres al día")}
 return A});
console.log(A.join('\n'));errs.forEach(e=>console.log('FALLA error de página: '+e));
await b.close();srv.close();if(errs.length||A.some(x=>x.startsWith('FALLA')))process.exitCode=1})();
