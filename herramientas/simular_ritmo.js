// Mide a qué nivel y en qué día se abre cada historia de la aldea, solo y en grupo. Uso, desde la raíz del repo: node herramientas/simular_ritmo.js
// Usa las historias, el tablón y las cuentas reales del juego; lo supuesto es el jugador: combates por día, con quién charla y que elige siempre la primera opción.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERROR',e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const R=await p.evaluate(explora=>{const{pesoGesto,xpGrupo}=_dbg;
 const media=e=>{let s=0;for(let i=0;i<400;i++)s+=tamGrupo(e,()=>(i+.5)/400);return s/400},xpDe=e=>Math.round(3*ESPECIES[e].nivel*RANGO[ESPECIES[e].rango][2]);
 const salen=[...new Set(Object.values(MAPAS).flatMap(m=>(m.spawns||[]).filter(s=>!s.jefe).map(s=>s.especie)))];
 function correr({jug,porDia,charlas,dias}){let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const pj={nivel:1,xp:0},rel={},mat={},venc=[],H={hechas:{},flags:{},mundo:{},pend:[],ultNpc:{}},M={activas:{},hechas:[]},hoja=[],visto={},enc=[],inv={};let dia20=0;
  const sube=x=>{pj.xp+=x;while(pj.xp>=xpSubir(pj.nivel)){pj.xp-=xpSubir(pj.nivel);pj.nivel++}},g=(id,d,c)=>{rel[id]=Math.max(-10,Math.min(10,(rel[id]||0)+pesoGesto(d,c,rel[id]||0)))};
  window.pjTablon=()=>({nivel:pj.nivel,vencidos:venc});const deMat=id=>Object.keys(FICHA).find(e=>[...(FICHA[e].mat||[]),FICHA[e].extra].some(m=>m&&m[0]===id));
  const cobrar=(m)=>{const pr=premioMision(m);sube(xpGrupo(pr.xp,jug))};
  for(let dia=1;dia<=dias;dia++){avanzarTablon(M,dia);
   const ids=Object.keys(NPCS);for(let i=0;i<charlas;i++){const id=ids[(dia*charlas+i)%ids.length];g(id,1,1)}
   for(let k=0;k<porDia;k++){
    const S={dia,h:12,nivel:pj.nivel,gremio:true,oro:500,etapa:tramaDia(dia).etapa,min:dia*1440+k*960/porDia,grupo:pj.nivel,rel:id=>rel[id]||0,hechas:M.hechas,mat:e=>mat[e]||0,combates:porDia*(dia-1)+k,noche:Math.floor((dia-1)/2),favores:hoja.cumplidos||0,peces:Math.floor((dia-1)/3),pez:()=>0,flags:H.flags,vencido:e=>venc.includes(e),tiene:id=>inv[id]||(deMat(id)&&mat[deMat(id)]>=2?1:0),fue:id=>!!visto[id]};
    {const l=histProximos(H,S,enc.length);if(l.length){const b=l[0];H.pend.push({id:b.id});if(b.gana)H.ultGana=S.min;else{H.ult=dia;H.ultNpc[b.npc]=dia;H.ultMin=S.min;(H.ultNpcMin=H.ultNpcMin||{})[b.npc]=S.min}}}
    // atiende lo pendiente al momento (mejor caso)
    for(const q of H.pend.splice(0)){const h=HISTORIAS.find(x=>x.id===q.id);H.hechas[h.id]={dia};hoja.push([h.id,dia,pj.nivel]);const o=h.esc.inicio.op.find(o=>!o[3]||o[3](S)),ef=o[1]||{};(ef.rel||[]).forEach(r=>r[1]&&g(r[0],r[1]));if(ef.flag)H.flags[ef.flag]=1;if(ef.enc)enc.push({b:h,npc:h.npc,K:ef.enc.K,nivel:pj.nivel,n:ef.enc.cantidad,esp:ef.enc.especie||deMat(ef.enc.material),prog:0});if(typeof histPremio==='function')sube(xpGrupo(histPremio(pj.nivel),jug));
     if(h.id==="veta_decidir")H.flags.veta_sellada=1}
    // un aviso del tablón a la vez, el de nivel más alto que se pueda
    let act=Object.keys(M.activas)[0];if(!act){const l=M.tablon.map(q=>MISIONES.find(m=>m.id===q.id)).filter(m=>m.nivel<=pj.nivel&&(m.esp||deMat(m.entrega)));l.sort((a,b)=>b.nivel*b.K-a.nivel*a.K);if(l[0]){act=l[0].id;M.activas[act]=0;M.plazo[act]=dia+plazoMision(l[0])}}
    const mi=act&&MISIONES.find(m=>m.id===act),e0=enc.find(x=>ESPECIES[x.esp].nivel<=pj.nivel+1);
    const jefe=['grukk','juncia','corteza','engendro'].find(j=>!venc.includes(j)&&pj.nivel>=ESPECIES[j].nivel);
    // uno de cada cuatro combates es con cualquier criatura ya a su alcance: quien explora vuelve por zonas anteriores
    const esp=jefe||(e0&&e0.esp)||(mi&&(mi.esp||deMat(mi.entrega)))||(l=>l[Math.floor(rnd()*l.length)])(salen.filter(e=>ESPECIES[e].nivel<=pj.nivel&&ESPECIES[e].nivel>=(k%4?Math.min(pj.nivel,17)-4:0)));
    if(pj.nivel>=17)H.flags.jonas_pista=1; // la nota de la vagoneta de la Mina
    // quien explora ve cada zona y encuentra lo que hay en ella al llegar a su nivel (--sin-explorar lo quita, para comparar)
    if(explora)HALLAZGOS.forEach(h=>{if(pj.nivel>=h.nivel){H.flags['hallo_'+h.id]=1;visto[h.mapa]=1}});if(explora&&pj.nivel>=5)visto.ribera_3=visto.ribera_2=1;if(explora&&pj.nivel>=6)visto.cripta_1=1;if(explora&&pj.nivel>=9)visto.bosque_2=1;if(explora&&pj.nivel>=14)visto.mina_1=1;
    if(jefe)venc.push(jefe);const n=jefe?1:media(esp);mat[esp]=(mat[esp]||0)+n;inv[esp==='corteza'?'corazon_roble':'x']=1;sube(xpGrupo(xpDe(esp)*n,jug));
    if(e0&&esp===e0.esp){e0.prog+=n;if(e0.prog>=e0.n){enc.splice(enc.indexOf(e0),1);hoja.cumplidos=(hoja.cumplidos||0)+1;cobrar({K:e0.K,nivel:e0.nivel});g(e0.npc,1);H.flags[e0.b.id+'_ok']=1;((e0.b.alCumplir||{}).rel||[]).forEach(r=>g(r[0],r[1]));if((e0.b.alCumplir||{}).flag)H.flags[e0.b.alCumplir.flag]=1}}
    if(mi&&esp===(mi.esp||deMat(mi.entrega))){M.activas[act]+=n;if(M.activas[act]>=mi.n){delete M.activas[act];delete M.plazo[act];M.hechas.push(act);M.tablon=M.tablon.filter(q=>q.id!==act);M.enfria[act]=dia+3;cobrar(mi);g(mi.pide,pesoRel(mi));if(mi.pide!=='lia')g('lia',2,1)}}
    if(!dia20&&pj.nivel>=20)dia20=dia}
  }
  return{dia20,hoja,faltan:HISTORIAS.filter(h=>!H.hechas[h.id]&&aldeaDeNpc(h.npc)===ALDEA.id).map(h=>h.id)}}
 const out=[];for(const jug of[1,2])for(const porDia of[8,16])for(const charlas of[3,14])out.push([jug,porDia,charlas,correr({jug,porDia,charlas,dias:90})]);
 return{out,total:HISTORIAS.filter(h=>!h.gana&&aldeaDeNpc(h.npc)===ALDEA.id).length,ganados:HISTORIAS.filter(h=>h.gana&&aldeaDeNpc(h.npc)===ALDEA.id).map(h=>h.id)}},!process.argv.includes('--sin-explorar'));
for(const[jug,porDia,ch,r]of R.out){const ga=id=>R.ganados.includes(id),antes=r.hoja.filter(h=>h[2]<20&&!ga(h[0])),gan=r.hoja.filter(h=>h[2]<20&&ga(h[0]));
 console.log(`${jug>1?'Grupo':'Solo '} · ${porDia} combates/día · ${ch} vecinos/día: nivel 20 el día ${r.dia20}; antes del 20 se abren ${antes.length} de ${R.total} historias y ${gan.length} de ${R.ganados.length} encargos ganados; sin abrir en 90 días: ${r.faltan.join(', ')||'ninguna'}`);
 if(process.argv.includes('--detalle'))console.log('   '+r.hoja.map(h=>`${h[0]} d${h[1]} n${h[2]}`).join(' · '))}
await b.close();srv.close()})();
