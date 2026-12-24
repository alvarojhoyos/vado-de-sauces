// Prueba de conversaciones.js y del ritmo de las historias. Uso, desde la raíz del repo: node herramientas/prueba_conversaciones.js [carpeta para capturas]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),capt=process.argv[2],tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
p.on('console',m=>{if(m.type()==='error'&&/conversaciones|explorar/.test(m.text()))errs.push(m.text())});
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));
 window.nueva=()=>{const D=_dbg,E=D.E;usarAldea(ALDEA_BASE);D.cerrarModal();E.guia=null;E.hist=undefined;E.charlas=undefined;E.vencidos=[];E.visto={};E.bestiario={};E.relaciones={};E.eventos=[];E.registro=[];E.min=240;E.pj.nivel=1;E.multi=undefined;D.H;D.H.pend=[];return E};
 window.botones=()=>[...document.querySelectorAll('#ops button,.ops button,.opciones button')].map(x=>x.textContent.trim())});
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.waitForTimeout(500);
// 1) recién llegado: nadie habla de lo que no has descubierto y cada menú es distinto
let r=await p.evaluate(()=>{nueva();const T={};for(const id in TEMAS_VIVOS)T[id]=_dbg.temasDe(id).filter(x=>x.t.v).map(x=>x.t.id);return T});
ok(Object.values(r).every(l=>!l.length),'al empezar no aparece ningún tema por descubrir '+JSON.stringify(Object.entries(r).filter(([,l])=>l.length)));
// 2) cada variante de cada tema se puede alcanzar con algún estado
const usosTxt=fs.readFileSync(path.join(raiz,'index.html'),'utf8').match(/H\.flags\.\w+=1/g).join();
r=await p.evaluate(usosTxt=>{const mal=[];const flags=new Set(),hist=new Set();const src=JSON.stringify(Object.values(TEMAS_VIVOS).flat().map(t=>[t.si+"",...t.v.map(v=>v[0]+"")]))+NOVEDADES.map(n=>n[1]+"").join();
 for(const m of src.matchAll(/flags\.(\w+)|mio\(\\?"(\w+)/g))flags.add(m[1]||m[2]);for(const m of src.matchAll(/(?:hecha|mia)\(\\?"(\w+)/g))hist.add(m[1]);
 HISTORIAS.forEach(b=>{if(aldeaDeNpc(b.npc)===ALDEA_BASE)return;const t=JSON.stringify(b);if(t.includes('"enc"'))flags.add(b.id+"_ok");for(const m of t.matchAll(/"flag":"(\w+)"/g))flags.add(m[1])}); // las otras aldeas miran sus marcas con funciones de ayuda
 HALLAZGOS.forEach(h=>{flags.add("hallo_"+h.id);usosTxt+=`flags.hallo_${h.id}=`});
 SUCESOS.forEach(s=>{const u="suc_"+s.id;[u,u+"_gana",...(s.cuando?["ev_"+s.id,u+"_pasa"]:[]),...s.op.map(o=>o[1].flag),...(s.despues||[]).map(d=>d[3]&&d[3].flag)].filter(Boolean).forEach(f=>{flags.add(f);usosTxt+=`flags.${f}=`})});
 [...hist].forEach(h=>HISTORIAS.some(b=>b.id===h)||mal.push("no existe la historia "+h));
 const fuente=HISTORIAS.map(b=>JSON.stringify(b)+b.c).join()+usosTxt;[...flags].forEach(f=>/_ok$/.test(f)?HISTORIAS.some(b=>b.id===f.slice(0,-3))||mal.push("marca "+f):fuente.includes('"'+f+'"')||usosTxt.includes("flags."+f+"=")||f.startsWith("veta_")||mal.push("nadie pone la marca "+f));
 for(const[id,l]of Object.entries(TEMAS_VIVOS))for(const t of l)t.v.forEach((v,i)=>{let visto=0;
  for(let k=0;k<4000&&!visto;k++){const E=nueva(),H=_dbg.H,q=k/4000,az=()=>Math.random();E.gremio=az()<.7?1:0;E.pj.nivel=1+Math.floor(az()*22);const d=az();
   flags.forEach(f=>{if(az()<d*.4)H.flags[f]=1});hist.forEach(h=>{if(az()<.6)H.hechas[h]={dia:1}});Object.keys(MAPAS).forEach(m=>{if(az()<.6)E.visto[m]="1"});Object.keys(ESPECIES).filter(e=>ESPECIES[e].jefe).forEach(e=>{if(az()<.5)E.vencidos.push(e)});
   Object.keys(ESPECIES).forEach(e=>{if(az()<.6)E.bestiario[e]={derrotados:2}});Object.keys(NPCS).forEach(n=>E.relaciones[n]={confianza:3,recuerdos:[]});const x=_dbg.temasDe(id).find(x=>x.t===t);if(x&&x.ver==="v"+i)visto=1}
  if(!visto)mal.push("no se alcanza "+t.id+" "+i)});return mal},usosTxt);
ok(!r.length,'todas las respuestas se pueden alcanzar y sus condiciones existen '+r.join('; '));
// 3) recorrer de verdad los menús de los vecinos en tres momentos de la partida
r=await p.evaluate(()=>{const mal=[],men={},raro=/undefined|NaN|\[object|null/;
 for(const fase of[0,1,2])for(const id in OPCIONES_NPC){const E=nueva(),H=_dbg.H;E.gremio=1;
  if(fase){E.pj.nivel=[0,9,20][fase];HISTORIAS.forEach(h=>H.hechas[h.id]={dia:1});Object.keys(MAPAS).forEach(m=>E.visto[m]="1");Object.keys(ESPECIES).forEach(e=>E.bestiario[e]={derrotados:3});E.vencidos=fase===1?["grukk"]:["grukk","juncia","corteza","engendro"];if(fase===2)H.flags.veta_sellada=1;E.relaciones[id]={confianza:fase*4,recuerdos:[]};
   E.eventos=[{fecha:"3 de Brote",texto:"Prueba venció a Grukk."}];E.registro=[{t:"Vences a 3 × rata de campo: +9 XP."}]}
  _dbg.hablarCon(id);if(!_dbg.charla){const n=Object.keys(MAPAS).find(k=>(MAPAS[k].npcs||[]).some(n=>n.id===id)),q=MAPAS[n].npcs.find(n=>n.id===id);_dbg.entrarMapa(n,q.x,q.y+1);_dbg.hablarCon(id)}
  if(!_dbg.charla){mal.push("no se pudo hablar con "+id+" "+_dbg.E.min+" "+_dbg.ents.map(e=>e.id||e.tipo).join());continue}
  _dbg.charlaMenu(id);const bs=()=>[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&!x.closest('#dock'));men[id+fase]=bs().map(x=>x.textContent.trim()).filter(t=>/Volver/.test(t)?0:1);
  const pro=OPCIONES_NPC[id].propia[0];for(let k=0;k<6;k++){const x=bs().find(x=>x.textContent.trim()===pro);if(!x){mal.push(id+": falta «"+pro+"»");break}x.click()}
  _dbg.temasMenu(id);const n=_dbg.temasDe(id);for(const t of n){const x=bs().find(x=>x.textContent.trim()==="✦ "+t.t.tema);if(!x)mal.push(id+": no sale nuevo «"+t.t.tema+"»");else x.click()}
  if(_dbg.temasDe(id).some(t=>t.nuevo&&!t.t.t))mal.push(id+": un tema sigue como nuevo");const u=n.find(t=>t.t.v);if(u){bs().find(x=>x.textContent.trim()===u.t.tema).click()}
  const txt=document.body.innerText;if(u&&!txt.includes(u.luego.slice(0,25)))mal.push(id+": al repetir no recuerda «"+u.t.tema+"»");if(raro.test(txt))mal.push(id+" "+fase+": texto raro "+raro.exec(txt)+txt.slice(raro.exec(txt).index-60,raro.exec(txt).index+30))}
 return{mal,men}});
ok(!r.mal.length,'los vecinos responden en tres momentos de la partida '+r.mal.join('; '));
{const l=Object.entries(r.men).filter(([k])=>k.endsWith('0')).map(([,v])=>v.join('|'));ok(new Set(l).size===l.length&&l.length>=24,`los ${l.length} menús son distintos`);ok(!r.men.hagen0.join().match(/chisme|se cuenta/)&&r.men.lia0.some(t=>/chisme/.test(t)),'Hagen no cuenta chismes y Lía sí');
 ok(r.men.brokk1.some(t=>/tema.*\d+ nuevo/.test(t)),'el botón dice cuántos temas nuevos hay: '+r.men.brokk1.find(t=>/tema/.test(t)));if(process.env.VER)console.log(r.men)}
// 4) saludos: suceso una sola vez, último tema otro día, días sin verte
r=await p.evaluate(()=>{const E=nueva(),H=_dbg.H,S=id=>_dbg.saludoNPC(id);E.relaciones.hagen={confianza:1,recuerdos:[]};E.relaciones.teo={confianza:2,recuerdos:[]};const o=[S("hagen")];E.vencidos=["grukk"];o.push(S("hagen"),S("hagen"));
 H.hechas.teo_derrumbe={dia:1};S("teo");const x=_dbg.temasDe("teo").find(x=>x.t.id==="v_teo_derrumbe");_dbg.E.charlas.teo.ult={id:x.t.id,dia:1};E.min+=1440;o.push(S("teo"),S("teo"));E.min+=1440*7;o.push(S("teo"));E.vencidos.push("juncia","corteza");H.flags.veta_sellada=1;o.push(S("hagen"),S("hagen"));return o});
ok(/Grukk/.test(r[1])&&!/Grukk ha caído/.test(r[2])&&!/Grukk/.test(r[0]),'Hagen comenta lo de Grukk una sola vez');ok(/hablamos del Derrumbe/.test(r[3])&&r[4]!==r[3],'al día siguiente Teo retoma el tema: '+r[3]);ok(/7 días/.test(r[5]),'nota los días sin verte: '+r[5]);ok(/roble/.test(r[6])&&r[7]!==r[6],'de varios sucesos juntos comenta solo el último');
// 5) un tema vuelve como nuevo si la partida lo cambia; partida antigua (temas=1) sigue valiendo
r=await p.evaluate(()=>{const E=nueva(),H=_dbg.H;H.hechas.nilo_ojos={dia:1};E.relaciones.nilo={confianza:1};E.relaciones.lia={confianza:1};E.charlas={nilo:{temas:{v_nilo_ojos:"v3"}},lia:{temas:{[BIB.charlas.lia[0].id]:1}}};const n=()=>_dbg.temasDe("nilo").find(x=>x.t.id==="v_nilo_ojos").nuevo,o=[n()];H.flags.veta_destruida=1;o.push(n(),_dbg.temasDe("lia").find(x=>x.t===BIB.charlas.lia[0]).nuevo);return o});
ok(!r[0]&&r[1]&&!r[2],'el tema vuelve al cambiar la historia y lo hablado en partidas antiguas se respeta');
// 6) en red: lo que hizo un compañero no te lo atribuyen a ti
r=await p.evaluate(()=>{const E=nueva(),H=_dbg.H;H.hechas.mirelle_capital={dia:1,por:"otro"};H.flags.mirelle_carta=1;H.por={"f:mirelle_carta":"otro"};E.vencidos=["grukk"];E.multi={jid:"yo",miembros:[{jid:"yo"}]};const S=_dbg.histEstado(),o=[S.mia("mirelle_capital"),S.hecha("mirelle_capital"),S.mio("mirelle_carta"),S.vencido("grukk")];E.multi=undefined;return o});
ok(r.join()==='false,true,false,false','en red, lo que hizo un compañero no te lo atribuyen: '+r.join());
// 7) ritmo: con el nivel del grupo se abre la historia aunque sea pronto; un día sin nivel, no
r=await p.evaluate(()=>{const ab=n=>{const E=nueva(),H=_dbg.H;E.gremio=1;E.pj.nivel=n;Object.keys(ESPECIES).forEach(e=>E.bestiario[e]={derrotados:9});let t=0;while(E.min<1440*3){_dbg.revisarHistorias(1);H.pend.forEach(q=>{const h=HISTORIAS.find(b=>b.id===q.id);H.hechas[h.id]={dia:1};if(h.flag)H.flags[h.flag]=1});H.pend=[];E.min+=30}return Object.keys(H.hechas).length};return[ab(1),ab(5),ab(12)]});
ok(r[0]<r[1]&&r[1]<r[2],`historias abiertas en dos días a nivel 1, 5 y 12: ${r.join(', ')}`);
// 8) con la Veta decidida, de cualquier forma, la trama de fondo no sigue (lo que viene después lo prueba prueba_cronica.js)
r=await p.evaluate(()=>{const f=v=>{const E=nueva();E.cronica=undefined;_dbg.H.flags[v]=1;E.min=1440*46;E.etapa=2;E.min-=1;_dbg.pasar(5);return[E.etapa,E.eventos.filter(e=>/^En el pueblo/.test(e.texto)).length].join()};return[f("veta_sellada"),f("veta_explotada")]});
ok(r[0]==='3,0'&&r[1]==='3,0','con la Veta decidida no llega la trama de la mina sin resolver: '+r.join(' / '));
if(capt){await p.evaluate(()=>{const E=nueva(),H=_dbg.H;["nilo_ojos","hagen_verdad"].forEach(h=>H.hechas[h]={dia:1});E.pj.nivel=9;E.visto={mina_1:"1"};H.flags.cajas_sello=1;E.relaciones.hagen={confianza:3,recuerdos:[]};const n=Object.keys(MAPAS).find(k=>(MAPAS[k].npcs||[]).some(n=>n.id==="hagen")),q=MAPAS[n].npcs.find(n=>n.id==="hagen");_dbg.entrarMapa(n,q.x,q.y+1);_dbg.hablarCon("hagen");_dbg.charlaMenu("hagen")});await p.waitForTimeout(700);await p.screenshot({path:path.join(capt,'menu.png')});
 await p.evaluate(()=>_dbg.temasMenu("hagen"));await p.waitForTimeout(400);await p.screenshot({path:path.join(capt,'temas.png')})}
errs.forEach(e=>A.push('FALLA error de página: '+e));console.log(A.join('\n'));await b.close();srv.close();if(A.some(x=>x.startsWith('FALLA')))process.exitCode=1})().catch(e=>{console.log(A.join('\n'));console.error(e.message);process.exit(1)});
