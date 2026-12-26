// Prueba de los puños del monje y del talento Guardia del Vado. Uso, desde la raíz del repo: node herramientas/prueba_monje_guardia.js
// Necesita Playwright. Sirve la carpeta en un puerto local, abre index.html y juega rondas reales del motor.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html?aldea=vado_de_sauces`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
// Una vuelta de la barra: actúa el jugador, después quienes se unieron (con lo que haya en C.accsH) y al final los enemigos.
await p.evaluate(()=>{window.vuelta=(C,acc,rnd)=>{C.turnoDe=null;C.accsH=C.accsH||{};(C.alis||[]).forEach(a=>{a.ct=99;if(a.hum&&!C.accsH[a.jid])C.accsH[a.jid]={tipo:"defender"}});C.enem.forEach(e=>e.ct=98);const ev=ronda(C,acc,rnd);while(!C.fin&&C.turnoDe&&C.turnoDe!==C.pj&&C.accsH[C.turnoDe.jid])ev.push(...ronda(C,null,rnd));return ev}});
const{A,tabla}=await p.evaluate(()=>{const{combatienteCompanero,crearHumano}=_dbg,A=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t);
 const nuevo=(clase,talento="")=>migrarPJ(crearPersonaje({nombre:clase,raza:"humano",clase,talento,aspecto:{},personalidad:"",rasgos:[],azar:["car","car","car"]}));
 const nivel=(pj,n)=>{while(pj.nivel<n)ganarXP(pj,xpSubir(pj.nivel)-pj.xp);pj.atr[CLASES[pj.clase].ataca]+=2*(n-1);return pj}; // 2 de los 5 puntos por nivel al atributo de ataque
 // la mejor arma de tienda que puede llevar a ese nivel
 const mejor=(pj,t)=>{const l=[...TIENDAS.herreria.vende(pj),...TIENDAS.almacen.vende(pj)].filter(i=>i.tipo===t&&i.nivel<=pj.nivel);l.sort((a,b)=>conEquipo(20,b)-conEquipo(20,a));if(l[0])pj.equipo.arma=l[0];return pj};
 empezarPartida(nuevo("guerrero"));
 const tabla=[];
 for(const n of [1,3,5,7,8,10,12,15,18,20]){const viejo=nivel(nuevo("monje"),n),m=nivel(nuevo("monje"),n),pi=mejor(nivel(nuevo("picaro"),n),"daga"),g=mejor(nivel(nuevo("guerrero"),n),"espada");
  const f=x=>+x.toFixed(1),antes=conEquipo(viejo.atr.des,viejo.equipo.arma);tabla.push({nivel:n,monje_antes:f(antes),monje:f(atrFinal(m,"des")),picaro_daga:f(atrFinal(pi,"des")),guerrero_espada:f(atrFinal(g,"fue"))})}
 // puños
 {const m=nivel(nuevo("monje"),10),con=atrFinal(m,"des");delete m.equipo.arma;ok(atrFinal(m,"des")===con,"sin nada en la mano, los puños valen lo mismo que con las vendas");
  const g=nuevo("guerrero");g.atr.des=30;delete g.equipo.arma;ok(atrFinal(g,"des")===30,"las demás clases no ganan nada con las manos vacías");
  const v=nivel(nuevo("monje"),20).equipo.arma;ok(v.nivel===1&&valor(piezaReal({clase:"monje",nivel:20,atr:{}},v))===valor(v),"la pieza guardada no cambia ni se vende más cara")}
 // Guardia del Vado: C de combate mínimo
 const C0=(tal,alis,esp,n=1)=>{const pj=nivel(nuevo("custodio",tal),8);pj.vida=9999;const P=combatientePJ(pj);P.vidaMax=P.vida=99999;return{pj:P,pjBase:pj.atr,enem:Array.from({length:n},()=>{const m=crearMonstruo(esp);m.vida=m.vidaMax=1e6;return m}),rangos:pj.hab,clase:pj.clase,inv:[],alis,ent:{esp}}};
 const npc=()=>{const c=combatienteCompanero("mirelle",100);c.vida=c.vidaMax=1e6;return c};
 const hum=(tal,jid)=>{const pj=nivel(nuevo("monje",tal),8),H=crearHumano(pj,jid);H.vida=H.vidaMax=1e6;return H};
 const T="Guardia del Vado",jugar=(C,r=300)=>{let g=0,malas=0,alAli=0,dosEnTurno=0;for(let i=0;i<r&&!C.fin;i++){const ev=vuelta(C,{tipo:"defender",obj:0}),gs=ev.filter(x=>/Guardia del Vado/.test(x.txt)&&(x.golpe||x.fallo));
   // como mucho una vez entre un turno y otro de quien lo tiene
   const por={};let dos=0;for(const x of ev){if(x.turno)por[x.a.jid||"yo"]=0;else if(gs.includes(x)){const k=x.a.jid||"yo";if((por[k]=(por[k]||0)+1)>1)dos=1}}dosEnTurno+=dos;
   const aOtro=ev.some(x=>x.obj&&x.obj!==C.pj&&C.alis.includes(x.obj));if(aOtro)alAli++;if(gs.some(x=>x.a===C.pj)!==aOtro&&C.pj.talento===T&&!C.pj.estados.Aturdido&&!C.pj.estados.Sueño)malas++;g+=gs.length}return{g,malas,alAli,dosEnTurno}};
 let r=jugar(C0(T,[npc()],"jabali",3));ok(r.g>0&&!r.dosEnTurno,`con un compañero: ${r.g} golpes en 300 turnos (${r.alAli} con ataque al aliado), nunca dos en un turno`);ok(r.malas<=r.alAli*.1,`salta cuando atacan al aliado y solo entonces (${r.malas} turnos dudosos por aturdimiento)`);
 r=jugar(C0("",[npc()],"jabali",3));ok(r.g===0,"sin el talento no salta");
 r=jugar(C0(T,[],"jabali",3));ok(r.g===0,"solo, si te atacan a ti, no salta");
 {const C=C0("",[hum(T,"b")],"jabali",3);C.multi={jid:"a",id:"t",mapa:"llanos_1",sig:0,ofertas:{},pide:[]};r=jugar(C);ok(r.g>0&&!r.dosEnTurno,`en red, un jugador unido con el talento: ${r.g} golpes en 300 turnos`);
  const D=C0(T,[hum(T,"b"),npc()],"jabali",4);D.multi={jid:"a",id:"t",mapa:"llanos_1",sig:0,ofertas:{},pide:[]};r=jugar(D);ok(r.g>300&&!r.dosEnTurno,`en red, anfitrión y unido a la vez: ${r.g} golpes, máximo uno por jugador y turno`)}
 // huida
 {let golpeado=0,huyo=0,muere=0,orden=1;for(let i=0;i<400;i++){const C=C0(T,[],"trasgo");const m=C.enem[0];m.vidaMax=100;m.vida=i%2?1:25;const ev=vuelta(C,{tipo:"defender",obj:0}),k=ev.findIndex(x=>/Guardia del Vado/.test(x.txt)),h=ev.findIndex(x=>/huye/.test(x.txt));if(k>=0)golpeado++;if(h>=0){huyo++;if(k<0||k>h)orden=0}if(k>=0&&m.vida<=0){muere++;if(m.fuera||h>=0||C.fin!=="victoria")orden=0}}
  ok(golpeado>0&&huyo>0&&muere>0&&orden,`al huir recibe antes el golpe: ${golpeado} intentos, ${huyo} escapan, ${muere} caen y cuentan como derrotados`)}
 {const C=C0(T,[npc()],"jabali",3);let g=0;for(let i=0;i<60;i++){C.pj.estados.Sueño={t:1e9};C.pj.estados.Aturdido={t:1e9};C.pj.mods=[{id:"inmune",t:1e9,inmune:1}];g+=vuelta(C,{tipo:"defender",obj:0}).filter(x=>/Guardia del Vado/.test(x.txt)).length}ok(g===0,"aturdido o dormido no salta")}
 return{A,tabla}});
console.log(A.join('\n'));console.table(tabla);errs.forEach(e=>console.log('FALLA error de página: '+e));
await b.close();srv.close();if(errs.length||A.some(x=>x.startsWith('FALLA')))process.exitCode=1})();
