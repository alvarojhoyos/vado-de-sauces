// Prueba de los encargos de acompañar (ESCOLTAS). Uso, desde la raíz del repo: node herramientas/prueba_escoltas.js
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..');
const T={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida);
await p.evaluate(()=>empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]})));
for(let i=0;i<30&&await p.evaluate(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!c});i++)await p.waitForTimeout(100);
const r=await p.evaluate(()=>{const mal=[],D=_dbg,E=D.E;let n=0;const{ESCOLTAS,aceptarEscolta,escoltaTick,encListo,listosDe,entregarEncargo}=D,mapaAct=()=>D.mapa;E.multi=undefined;E.pj.nivel=30;E.gremio=1;
 const hora=(h,m=0)=>{E.min=1440*3+h*60+m-HORA_INICIO};
 // casilla libre dentro del radio del destino a la que se llega andando desde una entrada del mapa
 const meta=Z=>{const M=mapaAct(),vis=new Set(),q=[];const pon=(x,y)=>{const k=x+","+y;if(x<0||y<0||x>=M.w||y>=M.h||vis.has(k)||M.solido[y][x])return;vis.add(k);q.push([x,y])};
  (M.salidas||[]).forEach(s=>{for(let i=0;i<s.w;i++)for(let j=0;j<s.h;j++)pon(s.x+i,s.y+j)});(M.puertas||[]).forEach(s=>{pon(s.x,s.y+1);pon(s.x,s.y-1)});
  while(q.length){const[x,y]=q.shift();if(Math.max(Math.abs(x-Z.x),Math.abs(y-Z.y))<=Z.r&&!(M.puertas||[]).some(p=>p.x===x&&p.y===y))return[x,y];pon(x+1,y);pon(x-1,y);pon(x,y+1);pon(x,y-1)}return null};
 for(const id in ESCOLTAS){n++;const C=ESCOLTAS[id],al=Object.keys(ALDEAS).find(a=>ALDEAS[a].npcs[id])||ALDEA_BASE;usarAldea(al);
  const casa=Object.keys(MAPAS).find(k=>(MAPAS[k].npcs||[]).some(q=>q.id===id)),q=MAPAS[casa].npcs.find(q=>q.id===id),f=t=>mal.push(id+": "+t);
  E.encargos=[];E.escolta=null;D.cerrarModal();hora(10);D.entrarMapa(casa,q.x,q.y+1);const oro=E.pj.cobre;
  aceptarEscolta(id);const x=E.encargos[0];if(!x||!E.escolta){f("no se acepta a las 10:00");continue}
  if(encListo(x)||listosDe(id).length)f("se puede entregar sin haber ido");
  entregarEncargo(x);escoltaTick();if(x.hecho||E.pj.cobre!==oro)f("cobra sin haber ido");
  D.entrarMapa(C.destino.mapa,C.destino.x,C.destino.y);const t=meta(C.destino);if(!t){f("no se puede llegar al destino");continue}
  D.entrarMapa(C.destino.mapa,t[0],t[1]);escoltaTick();if(x.hecho!=="cumplido"||E.escolta||!(E.pj.cobre>oro))f("al llegar no se cumple ("+x.hecho+")");
  // horas: de día y con tiempo para llegar antes de las 22:00
  const u=22-C.horas;
  for(const[h,m,si]of[[5,59,0],[6,0,1],[u,0,1],[u,1,0],[23,0,0],[2,0,0]]){E.encargos=[];E.escolta=null;hora(h,m);aceptarEscolta(id);if(!!E.escolta!==!!si)f(`a las ${h}:${String(m).padStart(2,"0")} ${si?"debería":"no debería"} aceptarse`)}}
 E.encargos=[];E.escolta=null;return{n,mal}});
const mal=[...r.mal,...errs];console.log(mal.length?'FALLA\n'+mal.join('\n'):`OK  ${r.n} encargos de acompañar: no se cobran sin ir, se cumplen al llegar y respetan el horario`);await b.close();srv.close();process.exit(mal.length?1:0)})();
