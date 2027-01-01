// Prueba del ritmo (ritmo.js): los sucesos salen por turnos y las novedades dejan un rato entre una y otra. Uso: node herramientas/prueba_ritmo.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida);
await p.evaluate(()=>{APAGADOS.clear()}); // esta prueba recorre también lo que diaadia.js apaga o sortea
const R=await p.evaluate(()=>{const A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t);
 for(const aldea of Object.keys(ALDEAS)){const de=SUCESOS.filter(s=>!s.cuando&&!DIA_SUCESO[s.id]&&aldeaDeMapa(s.mapa)===aldea);if(!de.length)continue;
  const flags={},H={},S={min:0,dia:1,h:12,nivel:100,grupo:100,flags,rel:()=>10,mat:()=>99,hechas:[],gremio:true,etapa:4,oro:1e6,combates:999,noche:999,favores:99,peces:99,pez:()=>99,tiene:()=>99,fue:()=>true,saludado:()=>true,plazo:12,llegada:"",hecha:()=>true,mia:()=>true,mio:k=>!!flags[k],eligio:()=>true,vive:k=>!!flags[k],vencido:()=>true,cayo:()=>true};
  const abiertos=()=>de.filter(s=>sucesoToca(s,{...S,turno:H.turno})).length,paso=m=>{S.min+=m;turnosAvanza(H,S,aldea)};
  paso(0);const uno=abiertos();paso(30);const aun=abiertos();paso(PAUSAS.pausa);const dos=abiertos();paso(PAUSAS.pausa*3);const tope=abiertos();
  const id=H.turno[aldea].ids[0];flags["suc_"+id]=1;paso(30);const tras=abiertos();paso(PAUSAS.pausa);const relevo=abiertos();
  ok(uno===1&&aun===1&&dos===2&&tope===2&&tras===1&&relevo===2,`${aldea}: de ${de.length} sucesos, abiertos ${[uno,aun,dos,tope,tras,relevo]}`)}
 const H={};ok(novedadLibre(H,0),'la primera novedad no espera');novedadAnota(H,0);ok(!novedadLibre(H,PAUSAS.novedad-1)&&novedadLibre(H,PAUSAS.novedad),'la siguiente espera su rato');
 return A});
R.push((errs.length?'FALLA ':'OK  ')+'sin errores '+errs.join('|'));console.log(R.join('\n'));await b.close();srv.close();process.exit(R.some(a=>a.startsWith('FALLA'))?1:0)})();
