// Prueba de rangos: toda habilidad y toda pasiva mejora al subir, en el combate y en su texto (0.3.4). Uso, desde la raíz del repo: node herramientas/prueba_rangos.js
// Necesita Playwright. TABLA=1 escribe lo que gana cada una; FOTOS=carpeta guarda capturas.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:process.env.FOTOS?2:1}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/Assertion/.test(m.text()))errs.push(m.text())});
p.setDefaultTimeout(5000);await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const {A,T}=await p.evaluate(()=>{const A=[],T=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t);
 const nuevo=window.nuevoPJ=(clase,sub,raza="humano")=>{const pj=migrarPJ(crearPersonaje({nombre:"Lin",raza,clase,talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["car","car","car"]}));if(sub)asignarSubclase(pj,sub);return pj};
 const C0=(pj,rangos,esp="jabali")=>{const P=combatientePJ(pj);P.vida=1e5;P.vidaMax=1e6;P.mana=1e4;P.manaMax=P.eneMax=1e5;P.ene=1e4;const m=crearMonstruo(esp);m.vida=m.vidaMax=1e8;ATR.forEach(k=>{m.a[k]=10;P.a[k]=30});return{pj:P,pjBase:pj.atr,enem:[m],rangos,clase:pj.clase,inv:[],alis:[],ent:{esp},ronda:1}};
 const claseDe=h=>CLASES[h.c]?h.c:"guerrero";
 // Lo que de verdad deja una habilidad en el combate, en cifras donde más es mejor. suerte 0 = todo entra.
 const real=(id,rg)=>{const pj=nuevo(claseDe(HAB[id])),C=C0(pj,{[id]:rg}),P=C.pj,m=C.enem[0],r=HAB[id].req;P.armaEq=r?(r[0]==="@filo"?"espada":r[0]==="@punos"?"no":r[0]==="@dosmanos"?"lanza":r[0]):"no";P.dosEq=!!r&&r[0]==="@dosmanos";P.escudoEq=true;
  if(HAB[id].esp==="pacto"||HAB[id].vidaCosto)P.vida=5e5;const v0=P.vida,m0=P.mana;let prob=0;const pe=probEstado;probEstado=(a,d,e,b,k)=>{prob+=b;return pe(a,d,e,b,k)};
  try{accionPJ(C,{tipo:"hab",id,obj:0},()=>{},()=>0)}finally{probEstado=pe}
  const o={dano:1e8-m.vida,vida:P.vida-v0,mana:P.mana-m0,escudo:P.escudo?P.escudo.v:0,prob,dif:(C.diferido||[]).reduce((s,d)=>s+d.p,0),fuera:m.fuera?1:0};
  for(const e in m.estados)o["est "+e]=m.estados[e].t;for(const x of P.mods)for(const k in x)if(typeof x[k]==="number")o[x.id+" "+k]=k==="recibe"?-x[k]:x[k];return o};
 const malas=[],textos=[],viejos=[];let n=0;
 for(const id in HAB){n++;const h=HAB[id];if(h.esp==="calmar"){const f=rg=>{let s=0;for(let i=0;i<4e3;i++){const C=C0(nuevo("bardo"),{[id]:rg});C.enem[0].a.vol=30;accionPJ(C,{tipo:"hab",id,obj:0},()=>{},()=>i/4e3);s+=C.enem[0].fuera?1:0}return s/40};const v=[1,2,3].map(f);if(!(v[0]===60&&v[1]===70&&v[2]===80))malas.push(h.nombre+" "+v)}
  else for(const rg of EVO[id]?[1,2,3]:[1,2]){const a=real(id,rg),b=real(id,rg+1),k=[...new Set([...Object.keys(a),...Object.keys(b)])].filter(x=>rg<3||x!=="mana"||a.mana>0); /* al evolucionar sube la rareza, y con ella el coste */if(k.some(x=>(b[x]||0)<(a[x]||0)-1e-9)||!k.some(x=>(b[x]||0)>(a[x]||0)+1e-9))malas.push(`${h.nombre} ${rg}→${rg+1} ${JSON.stringify([a,b])}`)}
  const pj=nuevo(claseDe(h)),rs=EVO[id]?[1,2,3,4]:[1,2,3],pt=rs.map(r=>habPartes(habRango(h,r),"Cortante",pj)),g=rs.slice(1).map((_,i)=>i).map(i=>cambiosRango(pt[i],pt[i+1]));
  if(g.some(x=>!x.length)||/undefined|NaN|null/.test(pt+g))textos.push(h.nombre+": "+g);if(h.d)viejos.push(h.nombre);
  T.push(`${h.nombre} (${h.sub||h.cod||h.c})\n   I: ${pt[0].join("; ")}\n   II: ${g[0].join("; ")}\n   III: ${g[1].join("; ")}${g[2]?`\n   ${EVO[id][0]} (nivel 25): ${g[2].join("; ")}`:""}`)}
 ok(!malas.length,`${n} habilidades: ninguna cifra empeora y alguna sube en cada rango ${malas.join("\n   ")}`);
 ok(!textos.length,`${n} habilidades: la ficha dice qué gana en cada rango ${textos.join("\n   ")}`);
 ok(!viejos.length,`ninguna lleva cifras escritas a mano ${viejos.join()}`);
 // cifras concretas
 const una=(id,rg,clase)=>{const pj=nuevo(clase),C=C0(pj,{[id]:rg}),P=C.pj;P.vida=100;P.vidaMax=200;P.mana=0;P.manaMax=100;accionPJ(C,{tipo:"hab",id,obj:0},()=>{},()=>0);return P};
 ok([30,40,50].every((m,i)=>{const P=una("pacto_de_sangre",i+1,"brujo");return P.mana===m&&P.vida===80}),"Trato de sangre: siempre 10 % de Vida por 30, 40 y 50 % de Maná");
 {const g=[1,2,3].map(rg=>{const C=C0(nuevo("mago"),{x:1}),P=C.pj,m=C.enem[0];P.mods=[{...habRango(HAB.sub_escuela_del_espejismo,rg).mej}];const v=P.vida;let n=0;while(n<5){golpe(C,m,P,{p:10,nombre:"x",nofalla:1},"fue","Cortante",()=>{},()=>.5);if(P.vida<v-1.5*(n+1))break;n++}return n});ok(g.join()==="1,1,2","Doble de humo: anula 1, 1 y 2 golpes "+g)}
 // los de un turno protegen de verdad desde el rango I
 for(const id of["retirada_astuta","cod_contrabandista_32"]){const g=[1,2,3].map(rg=>{let f=0,n=0;for(let i=0;i<1500;i++){const C=C0(nuevo("picaro"),{[id]:rg});C.ronda=0;ATR.forEach(k=>C.enem[0].a[k]=30);const ev=ronda(C,{tipo:"hab",id,obj:0}).filter(x=>x.obj===C.pj&&(x.golpe||x.fallo));n+=ev.length;f+=ev.filter(x=>x.fallo).length}return Math.round(100*f/n)});ok(g[0]>45&&g[2]>g[0],`${HAB[id].nombre}: el enemigo falla ${g.join(", ")} % (antes 16 % en los rangos I y II)`)}
 // pasivas
 {const mal=[],pas=[];for(const c in PASIVAS)PASIVAS[c].forEach(x=>pas.push([c,x[0],x[3],x[2]]));for(const id in CPAS)pas.push(["mago",id,CPAS[id].rz,CPAS[id].nombre]);
  for(const[c,id,rz,nom]of pas){const pj=nuevo(c),v=[1,2,3].map(r=>{pj.pas={[id]:r};const z=rzPJ(pj);return Object.keys(rz).map(k=>Math.abs(z[k]))});if(!v[0].every((x,i)=>x<v[1][i]&&v[1][i]<v[2][i]))mal.push(nom+" "+JSON.stringify(v));T.push(`${nom} (pasiva): ${[1,2,3].map(r=>pasDesc(pasRango(rz,r))).join(" | ")}`)}
  ok(pas.length===26+Object.keys(CPAS).length&&!mal.length,`${pas.length} pasivas: suben en cada rango ${mal}`)}
 {const pj=nuevo("barbaro","Sangre Caliente"),v=[0,1,2,3].map(r=>{pj.pas=r?{afianzado:r}:{};return rzPJ(pj).crit});ok(v.join()==="10,15,16.5,18","Camino afianzado: +10 de crítico pasa a "+v.slice(1))}
 {const pj=nuevo("custodio");pj.pas={cod_vigia_13:3};const C=C0(pj,{}),P=C.pj;P.vida=1;P.vidaMax=200;golpe(C,C.enem[0],P,{p:500,nombre:"x",nofalla:1},"fue","Cortante",()=>{},()=>.5);ok(P.vida===40,"Último en pie III deja un 20 % de la Vida: "+P.vida)}
 {const pj=nuevo("barbaro","","orco"),C=C0(pj,{}),P=C.pj;P.vida=1;golpe(C,C.enem[0],P,{p:500,nombre:"x",nofalla:1},"fue","Cortante",()=>{},()=>.5);ok(P.vida===1,"la furia orca sigue dejando 1 de Vida")}
 // defensa acumulada: nunca llega a curar ni a anular el daño
 {let peor=0;for(const c in CLASES)for(const s of[...(SUBCLASES[c]||[])])for(const cid in CODICES){const pj=nuevo(c,s[0]);pj.pas={afianzado:3};PASIVAS[c].forEach(x=>pj.pas[x[0]]=3);CODICES[cid].hojas.forEach(id=>{if(CPAS[id])pj.pas[id]=3});const z=rzPJ(pj);peor=Math.min(peor,(z.recibe||0)+(z.recibeMag||0))}ok(peor>-80,`con todo al máximo, lo más que se reduce el daño mágico es ${peor} %`)}
 // puntos y partidas viejas
 {const pj=nuevo("brujo");pj.nivel=5;pj.puntosHab=20;ok(gastarHab(pj,"pacto_de_sangre")===null&&/nivel 6/.test(gastarHab(pj,"pacto_de_sangre")),"subir a rango II pide un nivel más");pj.nivel=8;gastarHab(pj,"pacto_de_sangre");gastarHab(pj,"pacto_de_sangre");ok(pj.hab.pacto_de_sangre===3&&pj.puntosHab===13&&gastarHab(pj,"pacto_de_sangre")==="Necesitas nivel 25.","rangos I, II y III cuestan 1, 2 y 4 puntos y la evolución espera al nivel 25");
  pj.pas={marca_del_trato:1};ok(rzPJ(pj).dmg===.05,"una pasiva de una partida anterior vale lo mismo que antes");ok(gastarPasiva(pj,"marca_del_trato")===null&&pj.pas.marca_del_trato===2&&rzPJ(pj).dmg===.07,"y ahora se puede subir");
  aBolsa(pj,consumible("codice_juncia"));vincularCodice(pj,"juncia",1);pj.puntosHab=99;gastarCodice(pj,"cod_juncia_11");ok(gastarHab(pj,"cod_juncia_11")===null&&pj.hab.cod_juncia_11===2,"las hojas de códice también suben");
  aBolsa(pj,consumible("codice_forja"));const f=nuevo("guerrero");f.pas={cod_forja_11:3};ok(forjaCodice(f,"forja")===8&&precioPasiva(nuevo("mago"),"cod_forja_11")===null,"Ojo de fragua III: +8, y sin aprenderla no se puede subir")}
 return{A,T}});
const ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),foto=async n=>process.env.FOTOS&&p.screenshot({path:`${process.env.FOTOS}/${n}.png`});
if(process.env.TABLA)console.log(T.join('\n'));
// en pantalla: ninguna hoja sin mejora, y subir con el botón
await p.evaluate(()=>{const pj=nuevoPJ("brujo","Pacto del Pozo");empezarPartida(pj)});await p.waitForTimeout(500);
for(let i=0;i<20;i++){if(!await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return !!c}))break;await p.waitForTimeout(200)}
await p.evaluate(()=>{document.querySelectorAll('.cine').forEach(c=>c.remove());if(!document.querySelector('#capa').hidden)_dbg.cerrarModal();const pj=_dbg.E.pj;pj.nivel=30;pj.puntosHab=300;for(const id in HAB)if(HAB[id].c==="brujo"&&!HAB[id].sub)pj.hab[id]=1;pj.hab.punetazo=1;pj.pas={afianzado:1};PASIVAS.brujo.forEach(x=>pj.pas[x[0]]=1);aBolsa(pj,consumible("codice_piedra"));vincularCodice(pj,"piedra",1);CODICES.piedra.hojas.forEach(id=>gastarCodice(pj,id));_dbg.abrirPanel("habilidades")});await p.waitForTimeout(200);
const vista=await p.evaluate(()=>{const mal=[],ks=[...document.querySelectorAll('.hoja-h.tiene')].map(b=>b.dataset.k).filter(k=>k!=="s:rasgo");for(const k of ks){document.querySelector(`[data-k="${k}"]`).click();const t=document.querySelector('.hoja-detalle').textContent;if(!/Al subir a rango II: .{8,}/.test(t)||!document.querySelector(`[data-arb="${k}"]`)||/por ahora|undefined|NaN/.test(t))mal.push(k+": "+t)}return{n:ks.length,mal}});
ok(vista.n>=20&&!vista.mal.length,`${vista.n} hojas en pantalla (clase, subclase, códice, aprendidas y pasivas) dicen qué ganan ${vista.mal.join("\n")}`);
await p.click('[data-k="h:pacto_de_sangre"]');await p.waitForTimeout(200);ok(/30 → 40 %/.test(await p.textContent('.hoja-detalle')),"Trato de sangre: "+(await p.textContent('.hoja-detalle')).replace(/\s+/g," "));await foto("trato");
for(const k of["h:pacto_de_sangre","p:afianzado","c:cod_piedra_11","c:cod_piedra_33","h:punetazo"]){await p.click(`[data-k="${k}"]`);await p.click(`[data-arb="${k}"]`);await p.waitForTimeout(80);await p.click(`[data-arb="${k}"]`);await p.waitForTimeout(80)}
ok(await p.evaluate(()=>{const x=_dbg.E.pj;return x.hab.pacto_de_sangre===3&&x.pas.afianzado===3&&x.hab.cod_piedra_11===3&&x.hab.cod_piedra_33===3&&x.hab.punetazo===3}),"el botón sube a rango III en clase, pasiva, códice y aprendidas");
await p.click('[data-k="h:pacto_de_sangre"]');ok(/Al evolucionar a «Trato cerrado»/.test(await p.textContent('.hoja-detalle'))&&/50 % de tu Maná/.test(await p.textContent('.hoja-detalle')),"en el rango III enseña su cifra final y en qué evoluciona");await foto("trato3");
await p.evaluate(()=>{const D=_dbg;D.cerrarModal();D.E.pj.mana=20;D.E.pj.energia=500;D.E.pj.vida=80;D.iniciarCombate({tipo:"mon",esp:"rata",id:"x",x:0,y:0,n:1})});await p.waitForFunction(()=>_dbg.CB&&!_dbg.CB.ocupado&&document.querySelector('[data-a="hech"]'),null,{timeout:15000});await p.click('[data-a="hech"]');await p.hover('[data-h="pacto_de_sangre"]');
ok(/Trato de sangre III/.test(await p.textContent('#cbInfo'))&&/50 % de tu Maná/.test(await p.textContent('#cbInfo')),"en combate, el texto es el de su rango: "+(await p.textContent('#cbInfo')).replace(/\s+/g," "));await foto("combate");
console.log(A.join('\n'));errs.forEach(e=>console.log('FALLA error de página: '+e));
await b.close();srv.close();if(errs.length||A.some(x=>x.startsWith('FALLA')))process.exitCode=1})().catch(e=>{console.error(e);process.exit(1)});
