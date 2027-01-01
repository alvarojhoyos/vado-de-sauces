// Prueba de la historia por días (diaadia.js): qué se apaga, el sorteo de cada partida y los pasos principales. Uso: node herramientas/prueba_diaadia.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida);
const R=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t);
 const suc=id=>SUCESOS.find(s=>s.id===id);
 const nombrados=[...APAGADOS,...Object.values(ADICIONALES).flatMap(Object.keys),...Object.keys(DIA_SUCESO),...Object.keys(FIJOS)];
 ok(nombrados.every(suc),'los sucesos nombrados existen: '+nombrados.filter(i=>!suc(i)));
 ok(new Set(nombrados).size===nombrados.length,'ninguno está en dos listas');
 const sueltos=SUCESOS.filter(s=>DIAS_PRINCIPAL[aldeaDeMapa(s.mapa)]&&!nombrados.includes(s.id)&&!/_e_correo|^frascos|llave/.test(s.id)).map(s=>s.id);
 ok(!sueltos.length,'todo suceso de los nueve lugares está decidido: '+sueltos);
 ok(!Object.keys(DIA_HIST).filter(i=>!HISTORIAS.some(h=>h.id===i)).length,'los pasos principales existen: '+Object.keys(DIA_HIST).filter(i=>!HISTORIAS.some(h=>h.id===i)));
 for(const aldea in DIAS_PRINCIPAL){
  const a=sorteados(aldea,'una'),todos=new Set();for(let i=0;i<60;i++)sorteados(aldea,'p'+i).forEach(x=>todos.add(x));
  ok(a.length===Math.min(POR_PARTIDA,Object.keys(ADICIONALES[aldea]).length)&&String(a)===String(sorteados(aldea,'una'))&&todos.size===Object.keys(ADICIONALES[aldea]).length,aldea+': salen '+a.length+' adicionales y en 60 partidas salen todos');
  // Jugando día a día, contando cada paso como escuchado, salen todos y en orden de día.
  const H={pend:[]},vistas={},orden=[];
  for(let dia=1;dia<=30;dia++){const S={gremio:true,diaAldea:dia,rel:()=>0,mat:()=>0,etapa:1,flags:{},hechas:[],hecha:id=>!!vistas[id],eligio:()=>false,tiene:()=>0,fue:()=>false,nivel:1,grupo:1,dia,oro:0,combates:0};
   let h;while((h=principalNueva(H,S,vistas,aldea))){vistas[h.id]=1;orden.push([h.id,dia]);if(h.flag)S.flags[h.flag]=1}}
  const faltan=Object.keys(DIAS_PRINCIPAL[aldea]).filter(i=>!vistas[i]);
  ok(!faltan.length&&orden.every(([i,d])=>d>=DIAS_PRINCIPAL[aldea][i]),aldea+': '+orden.map(([i,d])=>d).join(',')+(faltan.length?' faltan '+faltan:''))}
 ok(!diaPermite(suc('ev_velas'),{}),'lo apagado no sale');
 ok(!diaPermite(suc('golpes_mina'),{diaAldea:19})&&diaPermite(suc('golpes_mina'),{diaAldea:20}),'los golpes en la mina esperan al día 20');
 return A});
R.push((errs.length?'FALLA ':'OK  ')+'sin errores '+errs.join('|'));console.log(R.join('\n'));await b.close();srv.close();process.exit(R.some(a=>a.startsWith('FALLA'))?1:0)})();
