// Prueba de habilidades sin repetir, armas exigidas y palabras clave explicadas en todas las pantallas (0.3.3). Uso, desde la raíz del repo: node herramientas/prueba_habilidades.js
// Necesita Playwright. Sirve la carpeta en un puerto local, abre index.html y usa las reglas y pantallas reales. FOTOS=carpeta guarda capturas.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:process.env.FOTOS?2:1}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/Assertion/.test(m.text()))errs.push(m.text())});
p.setDefaultTimeout(5000);await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const A=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),D=_dbg;
 const nuevo=window.nuevoPJ=(clase,sub,arma,talento="")=>{const pj=migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase,talento,aspecto:{},personalidad:"",rasgos:[],azar:["car","car","car"]}));if(sub)asignarSubclase(pj,sub);if(arma)pj.equipo.arma=pieza(arma,1,"Común");return pj};
 const C0=(pj,esp="jabali",alis=[])=>{const P=combatientePJ(pj);P.vida=P.vidaMax=1e6;P.ene=P.eneMax=P.mana=P.manaMax=1e6;const m=crearMonstruo(esp);m.vida=m.vidaMax=1e7;m.a.vel=m.a.des=.1; /* el jugador actúa antes y no falla: la prueba no depende del azar */ return{pj:P,pjBase:pj.atr,enem:[m],rangos:pj.hab,clase:pj.clase,inv:[],alis,ent:{esp}}};
 const usa=(C,id)=>{C.rangos={...C.rangos,[id]:1};return ronda(C,{tipo:"hab",id,obj:0})};
 empezarPartida(nuevo("guerrero"));
 // mismo efecto = mismos campos sin contar números ni elemento
 const firma=h=>[h.p&&"daño",h.golpes&&"xN",h.todos&&"todos",h.est&&h.est[0],["cura","escudo","regen","anima","protege","presteza","roba","nofalla","prio","crit","grupo"].filter(k=>h[k]).join(),h.esp,h.y&&Object.keys(h.y.mej||h.y).join(),h.mej&&Object.keys(h.mej).filter(k=>k!=="id"&&k!=="t").join()].filter(Boolean).join("|");
 let rep=[],n=0;for(const c in CLASES){const l=Object.values(HAB).filter(h=>h.c===c),propias=l.filter(h=>!h.sub);for(const s of l.filter(h=>h.sub)){n++;for(const h of propias)if(firma(h)===firma(s))rep.push(`${s.nombre} = ${h.nombre}`)}
  propias.forEach((h,i)=>propias.slice(i+1).forEach(g=>{if(firma(h)+h.t===firma(g)+g.t)rep.push(`${h.nombre} = ${g.nombre}`)}))}
 ok(n===40&&!rep.length,`las ${n} habilidades de subclase no repiten ninguna de su clase ${rep.join(", ")}`);
 // armas
 ok(["rafaga_de_golpes","golpe_aturdidor","palma_temblorosa"].every(id=>HAB[id].t==="Contundente")&&/Poder 7 Contundente/.test(habDesc(HAB.rafaga_de_golpes)),"Lluvia de nudillos, Nudillo seco y Palma de eco: daño Contundente");
 {const P=(c,a)=>combatientePJ(nuevo(c,"",a)),m=P("monje");ok(!armaFalta("rafaga_de_golpes",m)&&/manos libres/.test(armaFalta("rafaga_de_golpes",P("picaro","daga"))),"Lluvia de nudillos pide las manos libres");
  const x=nuevo("monje");delete x.equipo.arma;ok(!armaFalta("rafaga_de_golpes",combatientePJ(x)),"el monje sin vendas también puede");
  const c=C0(nuevo("picaro","","daga")),e=c.pj.ene,ev=usa(c,"rafaga_de_golpes");ok(!ev.some(x=>x.a===c.pj&&x.golpe)&&c.pj.ene>=e-1,"con una daga no pega ni gasta Energía");
  ok(armaFalta("punalada",P("picaro","espada"))&&!armaFalta("ataque_furtivo",P("picaro","espada"))&&!armaFalta("punalada",P("picaro","daga"))&&armaFalta("tajo",P("guerrero","maza"))&&!armaFalta("tajo",P("guerrero","lanza"))&&armaFalta("disparo_doble",P("explorador","daga"))&&armaFalta("golpe_pesado",P("guerrero","espada"))&&!armaFalta("golpe_pesado",P("guerrero","lanza")),"daga, filo, arco y dos manos se exigen donde toca");
  const malas=[];for(const cl in CLASES)for(const id in HAB)if(HAB[id].c===cl&&armaFalta(id,combatientePJ(nuevo(cl))))malas.push(HAB[id].nombre);ok(!malas.join(),`cada clase puede usar todo lo suyo con su equipo inicial, bárbaro incluido ${malas.join(", ")}`)}
 // efectos que antes no hacían nada
 {let c=C0(nuevo("monje"));usa(c,"paso_del_viento");const v=c.pj.a.vel;ok(vel(c.pj)>v,`Presteza sube la Velocidad ${v.toFixed(1)} → ${vel(c.pj).toFixed(1)}`);
  c=C0(nuevo("bardo","Juglar de Estandarte"));usa(c,"sub_juglar_de_estandarte");ok(["Ánimo","Presteza"].every(k=>c.pj.mods.some(m=>m.id===k)),"Canto de marcha da Ánimo y también Presteza");
  c=C0(nuevo("paladin","Juramento de Deuda"));usa(c,"sub_juramento_de_deuda");ok(c.enem[0].estados.Marcado&&c.pj.mods.some(m=>m.id==="Ánimo"),"Voto de deuda marca al enemigo y da Ánimo");
  const al=()=>D.combatienteCompanero("mirelle",100);c=C0(nuevo("custodio"),"jabali",[al()]);usa(c,"bastion");ok(c.alis[0].mods.some(m=>m.id==="Bastión"),"Bastión protege también a los compañeros");
  c=C0(nuevo("clerigo"),"jabali",[al()]);c.alis[0].vida=1;c.enem[0].estados.Aturdido={t:9};usa(c,"curacion_en_masa");ok(c.alis[0].vida>1,"Hogar encendido cura a todo el grupo");
  c=C0(nuevo("custodio"),"jabali",[al(),al()]);c.alis.forEach(a=>a.vida=a.vidaMax=1e6);let otros=0;for(let i=0;i<150;i++){c.pj.estados={};otros+=usa(c,"interponerse").filter(x=>x.obj&&c.alis.includes(x.obj)).length}ok(!otros,"Interponerse: ningún golpe llega a los aliados en 150 turnos");
  c=C0(nuevo("mago","Escuela de la Guarda"));c.pj.estados={Ceguera:{t:3}};c.pj.a.vel=1e4;usa(c,"sub_escuela_de_la_guarda");ok(!c.pj.estados.Ceguera&&c.pj.mods.some(m=>m.recibe===-30),"Contrañuda limpia estados y protege");
  c=C0(nuevo("clerigo","Vigilia Armada"));usa(c,"sub_vigilia_armada");ok(c.pj.mods.some(m=>m.id==="Vigilia"),"Golpe de vigilia deja la guardia puesta")}
 // glosario
 const usados=new Set();Object.values(HAB).forEach(h=>{for(const m of habDesc(h).matchAll(GLO_RE))usados.add(claveGlo(m))});
 const pide=[...Object.keys(EST_EFECTO),"Presteza","Ánimo","Protección","Regeneración","Prioridad","Escudo","Crítico","Inmune","Estado alterado",...TIPOS_DANO];
 ok(pide.every(k=>explicaTermino(k).length>15),"todos los estados, mejoras y tipos de daño tienen explicación");
 const sin=Object.values(HAB).filter(h=>(h.t&&![...habDesc(h).matchAll(GLO_RE)].some(m=>claveGlo(m)===h.t))||(h.est&&![...habDesc(h).matchAll(GLO_RE)].some(m=>claveGlo(m)===h.est[0]))).map(h=>h.nombre);ok(!sin.join(),`cada tipo y estado se reconoce en el texto de su habilidad ${sin.join(", ")}`);
 ok(![..."El fuego del hogar y la luz del Agua clara junto a la Roca".matchAll(GLO_RE)].length,"las palabras corrientes no se subrayan");
 const mods=new Set(Object.values(HAB).flatMap(h=>[h.mej,h.y&&h.y.mej]).filter(Boolean).map(m=>m.id));ok([...mods,"Pureza","Piel de bestia"].every(m=>estDesc(m)!=="Mejora temporal."),"cada etiqueta de mejora en combate tiene explicación");
 return A});
const ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),foto=async n=>process.env.FOTOS&&p.screenshot({path:`${process.env.FOTOS}/${n}.png`}),tip=()=>p.evaluate(()=>{const t=document.getElementById("gloTip");if(!t)return"";const r=t.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight?t.textContent:"FUERA DE PANTALLA"});
const quieto=()=>p.mouse.move(2,2),cierra=()=>p.evaluate(()=>{document.querySelectorAll('.cine').forEach(c=>c.remove());if(!document.querySelector('#capa').hidden)_dbg.cerrarModal()});
const con=async(...a)=>{await p.evaluate(a=>empezarPartida(nuevoPJ(...a)),a);await p.waitForTimeout(400);for(let i=0;i<20;i++){if(!await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return !!c}))break;await p.waitForTimeout(200)}await cierra()};
const palabra=async(sel,k,donde)=>{const l=p.locator(`${sel} .kw[data-kw="${k}"]`).first();if(!await l.count())return ok(false,`${donde}: no subraya ${k}`);await l.hover();const t=await tip();ok(t.startsWith(k)&&t.length>k.length+15,`${donde}: ${t.slice(0,90)}`);await quieto();ok(await tip()==="",`${donde}: al salir se quita`)};
// Habilidades
await con("monje","Los Cuatro Vientos");await p.evaluate(()=>{const E=_dbg.E;E.pj.nivel=12;E.pj.hab.paso_del_viento=1;E.pj.puntosHab=9;_dbg.abrirPanel("habilidades")});await p.waitForTimeout(100);
await p.hover('[data-k="h:paso_del_viento"]');{const t=await tip();ok(/Paso de brisa/.test(t)&&/Presteza ?\+Velocidad/.test(t)&&/Prioridad ?Ese turno/.test(t)&&/Viento ?Tipo de daño/.test(t),'Habilidades, al pasar por la hoja: '+t.slice(0,80));await foto("hoja")}
await p.click('[data-k="h:paso_del_viento"]');await p.waitForTimeout(100);await quieto();await palabra(".hoja-detalle","Presteza","Habilidades, detalle");
// Personaje e inventario
await p.evaluate(()=>{_dbg.E.pj.talento="Paso de Gato";_dbg.E.pj.inventario=[consumible("antidoto")];_dbg.abrirPanel("personaje")});await p.waitForTimeout(100);await palabra("#contenido","Crítico","Personaje, talento");
await p.evaluate(()=>_dbg.abrirPanel("inventario"));await p.click('[data-b="0"]');await p.waitForTimeout(100);await palabra("#detalle","Veneno","Inventario");
// Bestiario
await p.evaluate(()=>{_dbg.E.bestiario.rata={derrotados:1,ataques:["Mordisco sucio"],tipos:{Fuego:"Eficaz"},estados:{Aturdido:true}};_dbg.abrirPanel("bestiario")});await p.waitForTimeout(100);
await foto("bestiario");await palabra("#contenido","Veneno","Bestiario, ataque");await palabra("#contenido","Fuego","Bestiario, tipo");await palabra("#contenido","Eficacia","Bestiario, eficacia");
await p.keyboard.press("Escape");
// Tienda
await p.evaluate(()=>_dbg.abrirTienda("almacen"));await p.waitForTimeout(150);{const l=p.locator("#modal .kw").first();if(await l.count()){await l.scrollIntoViewIfNeeded();await l.hover();ok((await tip()).length>20,"Tienda: "+(await tip()).slice(0,80))}else ok(false,"Tienda sin palabras clave")}await quieto();await cierra();
// Combate
await p.evaluate(()=>{const D=_dbg;D.E.pj.energia=500;D.iniciarCombate({tipo:"mon",esp:"rata",id:"x",x:0,y:0,n:1})});
if(!await p.evaluate(()=>!!_dbg.CB))ok(false,"no arrancó el combate");else{
 await p.waitForFunction(()=>_dbg.CB&&!_dbg.CB.ocupado&&document.querySelector('[data-a="tec"]'),null,{timeout:15000});await p.click('[data-a="tec"]');await p.hover('[data-h="paso_del_viento"]');
 {const t=await tip();ok(/Presteza ?\+Velocidad/.test(t)&&/Viento/.test(t),"Combate, al señalar la técnica: "+t.slice(0,90));await foto("combate")}
 await p.evaluate(()=>{const C=_dbg.CB;C.pj.ene=0;C.menu="principal";document.querySelector('#cbVolver').click();document.querySelector('[data-a="tec"]').click()});await quieto();const e=p.locator('[data-h="paso_del_viento"]');await e.hover();
 ok(/Presteza/.test(await tip())&&/No te alcanza/.test(await p.textContent('#cbInfo')),"Combate: también se explica la que no puedes usar");await e.click({force:true});ok(await p.evaluate(()=>_dbg.CB.nTurno===undefined||_dbg.CB.nTurno===0),"y pulsarla no gasta el turno");
 // del botón a la descripción, y de ahí a una palabra
 await p.evaluate(()=>{const i=document.querySelector('#cbInfo').getBoundingClientRect();window._ci=[i.left+i.width/2,i.top+i.height/2]});const[x,y]=await p.evaluate(()=>_ci);await p.mouse.move(x,y);await p.waitForTimeout(600);await palabra("#cbInfo","Presteza","Combate, dentro de la descripción");await p.waitForTimeout(600);ok(!/Paso de brisa/.test(await p.textContent('#cbInfo')),"al salir vuelve el registro del combate");
 await p.evaluate(()=>{const C=_dbg.CB;C.pj.estados.Veneno={t:3};C.pj.mods.push({id:"Presteza",t:3,vel:10});document.querySelector('#cbVolver').click();_dbg.pintarYo()});
 if(await p.locator('#cbYo [data-est="Presteza"]').count()){await p.hover('#cbYo [data-est="Presteza"]');ok(/Velocidad/.test(await tip()),"Combate, etiqueta: "+(await tip()).slice(0,80));await foto("etiqueta")}else ok(false,"no salió la etiqueta")}
console.log(A.join('\n'));errs.forEach(e=>console.log('FALLA error de página: '+e));
await b.close();srv.close();if(errs.length||A.some(x=>x.startsWith('FALLA')))process.exitCode=1})();
