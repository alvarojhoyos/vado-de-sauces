// Prueba del clima (clima.js). Uso, desde la raíz: node herramientas/prueba_clima.js [carpeta para capturas]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),C=require('../clima.js'),{PECES,AGUAS,PescaMotor:M}=require('../pesca.js'),A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t),capt=process.argv[2];
const tiempos=(id,al)=>{const s=new Set;for(let i=0;i<4000;i++){const c=C.de(id,al,i*C.DURA,'x');if(c)s.add(c)}return s};
ok(Object.values(C.PERFILES).every(p=>Object.values(p).reduce((a,b)=>a+b,0)===100),'cada perfil suma 100');
ok(![...tiempos('os_plaza','oasis_salobre'),...tiempos('marena_1','mesa_quebrada'),...tiempos('palmeral_2','oasis_salobre'),...tiempos('ho_plaza','hornalba')].some(c=>c==='nieve'||c==='ventisca'),'no nieva en desierto ni volcán');
ok(!tiempos('al_plaza','albanieve').has('lluvia')&&tiempos('al_plaza','albanieve').has('nieve'),'en Albanieve nieva y no llueve');
ok(['mina_1','gruta_1','tubos_2','cripta_1','tv_2','ol_2'].every(id=>C.de(id,'vado_de_sauces',0,'x')===null),'bajo tierra no hay clima');
ok(C.de('pueblo','vado_de_sauces',500,'ABC')===C.de('pueblo','vado_de_sauces',500,'ABC'),'misma hora y semilla, mismo tiempo');
{// cada pez con clima puede verlo en alguna de sus aguas
 const aldeaDe={ribera_1:'vado_de_sauces',carrizo_1:'prado_hondo',terrazas_2:'pena_del_sauce',palmeral_1:'oasis_salobre',palmeral_2:'oasis_salobre',banos_1:'hornalba',vidrio_1:'hornalba',lago_1:'albanieve'};
 for(const[id,p]of Object.entries(PECES)){if(!p.clima)continue;const m=Object.keys(aldeaDe).find(m=>(AGUAS[m]||'serena')===(p.aguas||'serena'));
  ok(m&&p.r>=2&&p.clima.some(c=>tiempos(m,aldeaDe[m]).has(c)),`${id}: ${p.clima.join('/')} se da en ${m}`)}}
{const o=c=>({nivel:20,mapa:'ribera_3',fase:'noche',cebo:'cebo_abuelo',clima:c});ok(M.probRaro('abuelo_rio',o('niebla'))>0&&M.probRaro('abuelo_rio',o('despejado'))===0,'legendario: sin su tiempo no pica');
 const e=c=>M.probRaro('esturion',{...o(c),mapa:'ribera_1',cebo:'carne_cangrejo'});ok(e('despejado')>0&&e('despejado')<e('lluvia'),'épico: pica menos con mal tiempo')}
const tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':tipos[path.extname(f)]||''});fs.createReadStream(f).pipe(r)});
srv.listen(0,async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:700}}),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForTimeout(3000);
 const r=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=640;c.height=480;const x=c.getContext('2d'),vacios=[];
  const pinta=(k,cam,t)=>{x.clearRect(0,0,640,480);climaSuelo(x,MAPAS.pueblo,k,640,480,cam,t);climaAire(x,MAPAS.pueblo,k,640,480,cam,t);return x.getImageData(0,0,640,480).data};
  for(const k of Object.keys(Clima.NOMBRE)){if(['despejado','trueno'].includes(k))continue;if(!pinta(k,{x:0,y:0},1).some(v=>v))vacios.push(k)}
  // clavado al mapa: al mover la cámara una casilla, lo pintado se desplaza con el terreno
  const sueltos=['lluvia','nieve','arena','niebla','ascuas'].filter(k=>{const a=pinta(k,{x:64,y:64},2),b=pinta(k,{x:96,y:64},2);let n=0,mal=0;for(let y=200;y<280;y++)for(let i=200;i<400;i++){n++;if(Math.abs(a[(y*640+i+32)*4+3]-b[(y*640+i)*4+3])>12)mal++}return mal>n*.01});
  return{vacios,sueltos,sinAldea:Object.keys(MAPAS).filter(k=>!MAPAS[k].interior&&!MAPAS[k].clima&&Clima.perfil(k,aldeaDeMapa(k))&&!Clima.PERFILES[Clima.perfil(k,aldeaDeMapa(k))])}});
 ok(!r.sueltos.length,'el tiempo se queda en su sitio al moverse la cámara '+r.sueltos);ok(!r.vacios.length,'todos los tiempos se dibujan '+r.vacios);ok(!r.sinAldea.length,'todos los exteriores tienen perfil '+r.sinAldea);
 ok(!err.length,'sin errores en la página '+err.join(' | '));
 await b.close();srv.close();const mal=A.filter(x=>x.startsWith('FALLA'));console.log(mal.join('\n'));console.log(`${A.length-mal.length}/${A.length} bien`);process.exit(mal.length?1:0)});
