// Prueba de las visitas (visitas.js y visitaTick en index.html): quien tiene algo que decirte viene andando. Uso: node herramientas/prueba_visitas.js [carpeta para capturas]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),capt=process.argv[2],tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':tipos[path.extname(f)]||''});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida);
await p.evaluate(()=>{empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}))});
for(let i=0;i<40&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(150);
await p.waitForTimeout(400);
// Deja la partida en la plaza del Vado a mediodía, sin nada pendiente.
const preparar=()=>p.evaluate(()=>{const D=_dbg,E=D.E;usarAldea("vado_de_sauces");D.cerrarModal();document.getElementById("aviso").hidden=true;E.guia=null;E.gremio=1;E.casaDicha=1;E.hist=undefined;E.visitas=undefined;E.relaciones={pip:{confianza:0,recuerdos:[],saludado:1}};E.bestiario={}; // Pip ya te conoce: un desconocido no viene (trata, index.html)
 E.min=12*60-HORA_INICIO;D.entrarMapa("pueblo",...MAPAS.pueblo.inicio);D.histEstado()});
const npc=()=>p.evaluate(()=>{const e=_dbg.ents.find(e=>e.visita===1);return e&&{id:e.id,d:Math.abs(e.x-_dbg.jugador.x)+Math.abs(e.y-_dbg.jugador.y)}});
const charla=(ms=30000)=>p.waitForFunction(()=>document.querySelector('#modal.m-charla'),null,{timeout:ms}).then(()=>p.evaluate(()=>({nom:document.querySelector('.ch-nom b').textContent,txt:document.getElementById("modal").textContent}))).catch(()=>null);
const calla=async()=>{await p.waitForTimeout(3000);return p.evaluate(()=>!document.querySelector('#modal.m-charla')&&!_dbg.ents.some(e=>e.visita===1))};

await preparar();ok(await calla(),'sin motivo no viene nadie');
// historia que te busca
await preparar();await p.evaluate(()=>{const e=_dbg.ents.find(e=>e.id==="pip");Object.assign(e,{x:28,y:17,px:28*32,py:17*32,mov:null,ruta:[],espera:99});_dbg.H.pend=[{id:"pip_miedo",dia:1}]});await p.waitForTimeout(1300);
let v=await npc();ok(v&&v.id==="pip"&&v.d>1,'Pip sale a buscarte y aún está lejos '+JSON.stringify(v));if(capt){await p.waitForTimeout(400);await p.screenshot({path:capt+'/viene.png'})}
let c=await charla();ok(c&&/Pip/.test(c.nom),'al llegar abre su historia '+(c&&c.nom));if(capt)await p.screenshot({path:capt+'/llega.png'});
// decisión tuya en un suceso: al día siguiente viene a quien le afectó
const caso=await p.evaluate(()=>{const casa=id=>Object.keys(MAPAS).find(m=>(MAPAS[m].npcs||[]).some(n=>n.id===id));
 for(const s of SUCESOS)for(const o of s.op)for(const[n,d]of o[1].rel||[])if(s.dicen&&s.dicen[n]&&casa(n)==="pueblo"){const S={flags:{["suc_"+s.id]:1,[o[1].flag]:1},mundo:{},vive:()=>true,mat:()=>0};const x=s.dicen[n].find(([c])=>c&&c(S));if(x)return{s:s.id,op:o[0],flag:o[1].flag,n,txt:x[1]}}});
ok(!!caso,'hay un suceso de prueba '+JSON.stringify(caso&&[caso.s,caso.n]));
const decidir=dias=>p.evaluate(([c,dias])=>{const H=_dbg.H,hoy=_dbg.histEstado().dia;H.flags["suc_"+c.s]=1;H.flags[c.flag]=1;H.sucesos={[c.s]:{dia:hoy-dias,que:c.op}}},[caso,dias]);
await preparar();await decidir(0);ok(await calla(),'el mismo día no viene');
await preparar();await decidir(1);c=await charla();const frases=await p.evaluate(c=>{const s=SUCESOS.find(s=>s.id===c.s);return Object.values(s.dicen).flatMap(v=>v.filter(x=>x[0]).map(x=>x[1]))},caso);ok(c&&frases.some(f=>c.txt.includes(f.slice(0,30))),'al día siguiente viene y dice su frase '+(c&&c.nom));if(capt)await p.screenshot({path:capt+'/frase.png'});
await p.evaluate(()=>{_dbg.cerrarModal();_dbg.E.visitas.ult=undefined});ok(await calla(),'no repite lo que ya contó');
await p.waitForTimeout(6000);ok(await p.evaluate(()=>!_dbg.ents.some(e=>e.visita)),'después vuelve a lo suyo');
// evento: solo quien te conoce
const ev=await p.evaluate(()=>{const s=EVENTOS.find(s=>s.id==="ev_titiritero");return{n:Object.keys(s.dicen)}});
const empezar=conf=>p.evaluate(([n,conf])=>{_dbg.H.flags.ev_ev_titiritero=1;_dbg.H.eventos={ev_titiritero:{fin:_dbg.E.min+9999}};for(const i of n)_dbg.E.relaciones[i]={confianza:conf,recuerdos:[],promesas:[],favores:[]}},[ev.n,conf]);
await preparar();await empezar(0);ok(await calla(),'evento: un desconocido no viene');
await preparar();await empezar(2);c=await charla();ok(!!c,'evento: quien te aprecia viene a contarlo '+(c&&c.nom));
ok(await p.evaluate(()=>_dbg.H.eventos.ev_titiritero.visto===1),'y el evento queda visto');
// de noche no, y al cambiar de mapa lo pendiente sigue pendiente
await preparar();await p.evaluate(()=>{_dbg.E.min=23*60-HORA_INICIO;_dbg.H.pend=[{id:"pip_miedo",dia:1}]});ok(await calla(),'de noche no sale nadie');
await preparar();await p.evaluate(()=>{_dbg.H.pend=[{id:"pip_miedo",dia:1}]});await p.waitForTimeout(1200);
await p.evaluate(()=>{_dbg.entrarMapa("pueblo",...MAPAS.pueblo.inicio)});c=await charla();ok(c&&/Pip/.test(c.nom),'si cambias de mapa, te vuelve a buscar');
// en red: quien no decidió no recibe la visita por lo que decidió otro
const red=async quien=>{await preparar();await p.evaluate(()=>{_dbg.E.multi={codigo:"PRUEBA",jid:"a"}});await decidir(1);await p.evaluate(([c,q])=>{_dbg.H.por={["f:suc_"+c.s]:q};_dbg.H.viv={["suc_"+c.s]:1}},[caso,quien])};
await red("b");ok(await calla(),'en red, lo que decidió otro no te trae visitas');
await red("a");ok(!!(await charla()),'en red, lo que decidiste tú sí');await p.evaluate(()=>{_dbg.cerrarModal();delete _dbg.E.multi});
ok(!errs.length,'sin errores '+errs.join('|'));console.log(A.join('\n'));await b.close();srv.close();process.exit(A.some(a=>a.startsWith('FALLA'))?1:0)})();
