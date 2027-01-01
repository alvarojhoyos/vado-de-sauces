// Prueba del duelo de entrenamiento (motor). Uso, desde la raíz del repo: node herramientas/prueba_duelo.js
// Necesita Playwright. Enfrenta a todas las clases entre sí con rondas reales y comprueba que siempre acaba, sin errores y sin tocar a los personajes.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const{A,tabla,clases}=await p.evaluate(()=>{const{dueloHumano,dueloFinal}=_dbg,A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),azar=l=>l[Math.random()*l.length|0];
 const nuevo=(clase,talento="")=>migrarPJ(crearPersonaje({nombre:clase,raza:"humano",clase,talento,aspecto:{},personalidad:"",rasgos:[],azar:["car","car","car"]}));
 const nivel=(pj,n)=>{while(pj.nivel<n)ganarXP(pj,xpSubir(pj.nivel)-pj.xp);pj.atr[CLASES[pj.clase].ataca]+=2*(n-1);pj.atr.vit+=n-1;pj.libres=0;for(const id in HAB)if(HAB[id].c===pj.clase&&!HAB[id].sub&&HAB[id].n<=n)pj.hab[id]=pj.hab[id]||1;return pj};
 const duelo=(a,b)=>{const P=dueloHumano({pj:a},"a"),B=dueloHumano({pj:b},"b");P.nombre="Ana";B.nombre="Beto";return{pj:P,enem:[B],alis:[],duelo:1}};
 empezarPartida(nuevo("guerrero"));
 // turnos seguidos de la barra hasta que los dos han actuado una vez (o el duelo se acaba)
 const rondaDuelo=(C,a,b)=>{const ev=[],hecho=new Set();if(!C.turnoDe)ev.push(...arrancarCombate(C));while(hecho.size<2&&!dueloFinal(C)){const q=C.turnoDe;hecho.add(q);ev.push(...ronda(C,q===C.pj?a:b))}return ev};
 // acciones al azar entre lo que se puede pagar, con preferencia por las habilidades de daño
 const elige=c=>{const l=c.habs.filter(id=>{const h=HAB[id];return(h.g==="mana"?c.mana:c.ene)>=costoHab(h,c.N)&&!armaFalta(id,c)}),dan=l.filter(id=>HAB[id].p);if(c.inv.length&&Math.random()<.1)return{tipo:"objeto",id:azar(c.inv).id};return dan.length&&Math.random()<.6?{tipo:"hab",id:azar(dan)}:l.length&&Math.random()<.4?{tipo:"hab",id:azar(l)}:{tipo:"atacar"}};
 const jugar=C=>{let f=null;while(!(f=dueloFinal(C))){const ev=rondaDuelo(C,elige(C.pj),elige(C.enem[0]));for(const x of ev)if(!x.q||x.f.length!==2||x.f.some(z=>![z.v,z.m,z.e].every(Number.isFinite)))throw Error("evento malo: "+x.txt)}return f};
 const cl=Object.keys(CLASES),tabla=[];
 for(const n of[1,5,10,20]){const pjs=cl.map(c=>nivel(nuevo(c),n)),antes=JSON.stringify(pjs),gana=cl.map(()=>0),juega=cl.map(()=>0);let tur=0,tope=0,N=0,max=0;
  for(let i=0;i<cl.length;i++)for(let j=0;j<cl.length;j++)if(i!==j)for(let k=0;k<20;k++){const C=duelo(pjs[i],pjs[j]),f=jugar(C);N++;tur+=C.ronda;max=Math.max(max,C.ronda);if(f.mot)tope++;juega[i]++;juega[j]++;if(f.g==="h")gana[i]++;if(f.g==="r")gana[j]++}
  ok(JSON.stringify(pjs)===antes,`nivel ${n}: ${N} duelos y ningún personaje cambia (vida, maná, bolsa, experiencia)`);ok(max<=60,`nivel ${n}: ningún duelo pasa de 60 turnos`);
  tabla.push({nivel:n,turnos_media:+(tur/N).toFixed(1),"% al tope":+(100*tope/N).toFixed(1),...Object.fromEntries(cl.map((c,i)=>[c,Math.round(100*gana[i]/juega[i])]))})}
 // quien reta no tiene ventaja
 {let h=0,N=3000;const a=nivel(nuevo("guerrero"),5);for(let i=0;i<N;i++)if(jugar(duelo(a,a)).g==="h")h++;ok(Math.abs(h/N-.5)<.04,`entre dos iguales, quien reta gana el ${(100*h/N).toFixed(1)} %`)}
 // objetos: tope de tres
 {const a=nuevo("guerrero");a.inventario=[consumible("pocion_menor",9)];const C=duelo(a,a);C.pj.vidaMax=C.enem[0].vidaMax=1e5;C.pj.vida=C.enem[0].vida=1e4;for(let i=0;i<5;i++)rondaDuelo(C,{tipo:"objeto",id:"pocion_menor"},{tipo:"defender"});ok(C.pj.inv[0].n===6&&a.inventario[0].n===9,"solo cuentan tres objetos por duelo, y la bolsa de verdad no baja")}
 // provocado solo ataca; quien despierta de un sueño queda inmune un rato
 {const C=duelo(nuevo("mago"),nuevo("custodio"));C.pj.estados.Provocado={t:2};const ev=rondaDuelo(C,{tipo:"hab",id:"rayo_de_escarcha"},{tipo:"defender"});ok(ev.some(x=>/provocación/.test(x.txt))&&ev.some(x=>/Ana usa Ataque/.test(x.txt)),"provocado: ataca aunque eligiera un hechizo")}
 {const C=duelo(nuevo("mago"),nuevo("custodio"));C.enem[0].vida=C.enem[0].vidaMax=1e5;C.pj.vida=C.pj.vidaMax=1e5;C.pj.habs.push("dormir");let seg=0,max=0;for(let i=0;i<400;i++){C.pj.mana=99;const ev=rondaDuelo(C,{tipo:"hab",id:"dormir"},{tipo:"defender"});if(ev.some(x=>/Beto duerme/.test(x.txt)))max=Math.max(max,++seg);else seg=0}ok(max>0&&max<=4,`no se puede dormir al rival sin fin: máximo ${max} turnos seguidos`)}
 // acciones inválidas o tramposas
 {const C=duelo(nuevo("mago"),nuevo("guerrero"));for(const a of[null,{},{tipo:"hab",id:"rayo"},{tipo:"objeto",id:"nada"},{tipo:"hab",id:"calmar"},{tipo:"atacar",obj:99}])rondaDuelo(C,{tipo:"defender"},a);ok(1,"acciones no válidas: se defiende sin error")}
 {const C=duelo(nuevo("druida","Voz mansa"),nuevo("guerrero"));C.pj.habs.push("calmar");C.pj.ene=99;ok(rondaDuelo(C,{tipo:"hab",id:"calmar"},{tipo:"defender"}).some(x=>/no es un animal/.test(x.txt)),"Voz mansa no funciona con personas")}
 return{A,tabla,clases:cl}});
console.log(A.join('\n'));console.table(tabla);errs.forEach(e=>console.log('FALLA error de página: '+e));
await b.close();srv.close();if(errs.length||A.some(x=>x.startsWith('FALLA')))process.exitCode=1})();
