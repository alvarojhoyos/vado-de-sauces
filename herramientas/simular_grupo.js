// Mide el equilibrio de 1 a 4 jugadores (niveles 1 a 20) con las reglas reales del combate en red. Uso, desde la raíz del repo: node herramientas/simular_grupo.js [peleas por casilla] [clases|talentos|altos]
// Con «clases» compara las trece: cada una va con 1, 2 y 3 compañeros al azar contra jefes y élites.
// Con «talentos» compara los exclusivos de los sauces con unos cuantos comunes («Buen Descanso» no hace nada en combate): todo el grupo lleva el mismo. Pelean contra todas las especies hasta nivel 20.
// Con «altos» mide los niveles 20 a 50 contra las criaturas que suben con el jugador, con tres equipos: de tienda hasta el 20, de tienda al día y forjado (Raro).
// Cada jugador usa una táctica sencilla: cura a quien va mal, apoya en élites y jefes y, si no, elige el ataque que más daño hace. Las clases del grupo salen al azar.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.log('ERROR',e.message);process.exitCode=1});
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await p.goto(`http://localhost:${srv.address().port}/index.html`);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const R=await p.evaluate(([N,equipos,porClase,porSauce,porNivel])=>{let talento="Buen Descanso",ropa="tienda";const D=_dbg,al=l=>l[Math.random()*l.length|0];
 // personaje entrenado de un nivel: puntos en su atributo de ataque y Vitalidad, habilidades aprendidas y equipo de tienda
 const personaje=(clase,nivel)=>{const pj=migrarPJ(crearPersonaje({nombre:clase,raza:"humano",clase,talento,aspecto:{},personalidad:"",rasgos:[],azar:["vit","vel","vol"]})),A=CLASES[clase].ataca;
  while(pj.nivel<nivel)ganarXP(pj,xpSubir(pj.nivel)-pj.xp);let i=0;while(pj.libres)ponerLibre(pj,[A,"vit",A,clase==="custodio"?"dff":"vit","des"][i++%5]);
  if(nivel>=12)asignarSubclase(pj,al(SUBCLASES[clase])[0]);
  const mias=Object.keys(HAB).filter(id=>HAB[id].c===clase&&!HAB[id].sub).sort((a,b)=>HAB[a].n-HAB[b].n);
  mias.forEach(id=>{if(!pj.hab[id])gastarHab(pj,id)});(PASIVAS[clase]||[]).forEach(x=>gastarPasiva(pj,x[0]));for(let k=0;k<2;k++)[...mias].reverse().forEach(id=>gastarHab(pj,id));
  if(nivel>20)for(let k=0;k<3;k++){[...mias,SUBRASGO[pj.subclase].hab].reverse().forEach(id=>gastarHab(pj,id));gastarPasiva(pj,AFIANZA.id);PASIVAS[clase].forEach(x=>gastarPasiva(pj,x[0]))}
  const nv=(ropa==="forja"&&nivel>=25?[25,30,35,40,45,50]:[1,3,5,8,11,14,17,20,...(ropa==="viejo"?[]:[23,26,29,32,35,38,41,44,47,50])]).filter(n=>n<=nivel).pop(),r=ropa==="forja"&&nivel>=25?"Raro":nv>=5?"Poco común":"Común",arma=pj.equipo.arma&&pj.equipo.arma.tipo;
  if(arma&&arma!=="no")pj.equipo.arma=pieza(arma,nv,r);const cu=(pj.equipo.cuerpo||{}).tipo||"tela";pj.equipo.cuerpo=pieza(cu,nv,r);if(pj.equipo.secundaria)pj.equipo.secundaria=pieza(pj.equipo.secundaria.tipo,nv,r);if(nivel>=3)pj.equipo.cuello=pieza("amuleto",nv,r);
  pj.inventario=[consumible(ropa!=="viejo"&&nivel>=38?"pocion_vieja":ropa!=="viejo"&&nivel>=23?"pocion_mayor":nivel>=6?"pocion":"pocion_menor",2)];const q=recursos(pj);pj.vida=q.vida;pj.mana=q.mana;pj.energia=q.energia;return pj};
 const elige=(C,yo,pj)=>{const en=C.enem.map((m,i)=>[m,i]).filter(([m])=>m.vida>0&&!m.fuera),todos=[C.pj,...C.alis],vivosA=todos.filter(a=>a.vida>0),herido=[...vivosA].sort((a,b)=>a.vida/a.vidaMax-b.vida/b.vidaMax)[0],f=herido.vida/herido.vidaMax;
  const dest=T=>T===yo?{}:yo===C.pj?{aliado:C.alis.indexOf(T)}:{dest:T===C.pj?{k:"h"}:{k:"a",i:C.alis.indexOf(T)}};
  const hs=habilidadesDe(pj).filter(id=>!armaFalta(id,yo)).map(id=>[id,habRango(HAB[id],pj.hab[id])]).filter(([,h])=>(h.g==="mana"?yo.mana:yo.ene)>=costoHab(h,yo.N)),fuerte=C.enem.some(m=>m.jefe||m.elite);
  if(f<.45){const h=hs.filter(([,h])=>h.cura).sort((a,b)=>b[1].cura*(b[1].grupo?vivosA.filter(x=>x.vida<x.vidaMax*.7).length:1)-a[1].cura*(a[1].grupo?vivosA.filter(x=>x.vida<x.vidaMax*.7).length:1))[0];if(h)return{tipo:"hab",id:h[0],obj:0,...dest(herido)};
   const inv=yo===C.pj?C.inv:yo.inv,o=inv.find(i=>OBJ[i.id]&&OBJ[i.id].vida&&i.n>0);if(f<.35&&o)return{tipo:"objeto",id:o.id,obj:0,...dest(herido)};
   if(yo.vida<yo.vidaMax*.4&&!yo.usado.aliento&&hs.some(([id])=>id==="segundo_aliento"))return{tipo:"hab",id:"segundo_aliento",obj:0}}
  if(fuerte){const s=hs.find(([id,h])=>(h.anima||h.protege||h.grupo&&h.mej)&&!h.p&&!yo.mods.some(m=>m.id==="Ánimo"||m.id==="Protección"||h.mej&&m.id===h.mej.id));if(s){const T=vivosA.filter(x=>x!==yo)[0]||yo;return{tipo:"hab",id:s[0],obj:0,...(D.esApoyo(HAB[s[0]])?dest(T):{})}}
   const e=hs.find(([id,h])=>h.est&&!h.p&&["Marcado"].includes(h.est[0])&&!en[0][0].estados.Marcado);if(e)return{tipo:"hab",id:e[0],obj:en[0][1]}}
  const meta=en.sort((a,b)=>a[0].vida-b[0].vida)[0];let mejor={v:0,a:{tipo:"atacar",obj:meta[1]}};
  const est=(m,pw,atr,t,h)=>Math.min(m.vida,danioBase(yo,m,pw,atr,t)*.92*probAcierto(yo,m,h)/100);mejor.v=est(meta[0],10,yo.ataca,yo.base)*1.15;
  for(const[id,h]of hs)if(h.p){const atr=h.atr||(h.g==="mana"&&!["paladin","explorador"].includes(pj.clase)?"mag":yo.ataca),v=(h.todos?en:[meta]).reduce((s,[m])=>s+Math.min(m.vida,est(m,h.p,atr,h.t||yo.base,h)*(h.golpes||1)),0);if(v>mejor.v)mejor={v,a:{tipo:"hab",id,obj:meta[1]}}}
  return mejor.a};
 const pelea=(clases,nivel,esp)=>{const pjs=clases.map(c=>personaje(c,nivel)),P=combatientePJ(pjs[0]),n=tamGrupo(esp),C={pj:P,pjBase:pjs[0].atr,enem:Array.from({length:n},()=>crearMonstruoNivel(esp,0,nivel)),rangos:pjs[0].hab,clase:pjs[0].clase,inv:pjs[0].inventario,ent:{esp},alis:pjs.slice(1).map((x,i)=>D.crearHumano(x,"j"+i))};
  if(clases.length>1){C.multi={id:"s",mapa:"x",ofertas:{}};C.accsH={};C.pendHum=[]}C.enem.forEach(m=>D.escalarGrupo(m,C.alis));
  let t=0;while(!C.fin&&t++<60){C.alis.forEach((a,i)=>{if(a.vida>0)C.accsH[a.jid]=elige(C,a,pjs[i+1])});ronda(C,P.vida>0?elige(C,P,pjs[0]):{tipo:"defender"})}
  const l=[P,...C.alis];return{gana:C.fin==="victoria",queda:l.reduce((s,a)=>s+Math.max(0,a.vida)/a.vidaMax,0)/l.length,caidos:l.filter(a=>a.vida<=0).length/l.length,t}};
 const media=(l,k)=>l.reduce((s,x)=>s+ +x[k],0)/l.length,esps=Object.keys(ESPECIES).filter(e=>ESPECIES[e].nivel<=20&&FICHA[e]),clases=Object.keys(CLASES),out=[];
 const lote=(esp,j,cl)=>{const l=[];for(let i=0;i<N;i++)l.push(pelea(cl||Array.from({length:j},()=>al(clases)),ESPECIES[esp].nivel,esp));return{gana:media(l,"gana"),queda:media(l,"queda"),caidos:media(l,"caidos"),t:media(l,"t")}};
 if(porClase)return{clases:clases.map(X=>[X,...[2,3,4].map(j=>{const l=["grukk","huargo","osobuho","corteza","ogro","engendro"].flatMap(e=>Array.from({length:N},()=>pelea([...Array.from({length:j-1},()=>al(clases)),X],ESPECIES[e].nivel,e)));return[media(l,"gana"),media(l,"queda")]})])};
 if(porNivel){const zona=Object.keys(ESPECIES).filter(e=>FICHA[e]&&!ESPECIES[e].jefe&&ESPECIES[e].nivel>=12&&ESPECIES[e].nivel<=20);
  return{altos:["viejo","tienda","forja"].map(q=>{ropa=q;return[q,[20,25,30,35,40,45,50].map(n=>[n,...[1,2,4].map(j=>{const l=zona.flatMap(e=>Array.from({length:N},()=>pelea(Array.from({length:j},()=>al(clases)),n,e)));return[media(l,"gana"),media(l,"queda"),media(l,"t")]})])]}),
   clases:clases.map(X=>[X,...[25,35,50].map(n=>{ropa="tienda";const l=zona.flatMap(e=>Array.from({length:N},()=>pelea([X],n,e)));return[media(l,"gana"),media(l,"queda"),media(l,"t")]})])}}
 if(porSauce)return{sauces:["Buen Descanso","Piel de Roble","Sueño Ligero","Lomo Duro","Mano Zurda","Pies de Junco","Puño de Yunque","Guardia del Vado",...Object.keys(TALENTO_SAUCE)].map(t=>{talento=t;return[t,...[1,4].map(j=>{const l=esps.map(e=>lote(e,j));return[media(l,"gana"),media(l,"queda")]})]})};
 for(const esp of esps.sort((a,b)=>ESPECIES[a].nivel-ESPECIES[b].nivel))out.push([esp,ESPECIES[esp].nivel,ESPECIES[esp].rango,...[1,2,3,4].map(j=>lote(esp,j))]);
 const eq=equipos.map(([n,cl])=>[n,...["lobo","grukk","juncia","huargo","corteza","gnoll","engendro"].map(e=>lote(e,cl.length,cl))]);
 return{out,eq}},[+process.argv[2]||150,[["guerrero solo",["guerrero"]],["mago solo",["mago"]],["custodio+clérigo+mago+pícaro",["custodio","clerigo","mago","picaro"]],["4 de daño",["mago","hechicero","barbaro","picaro"]],["custodio+clérigo",["custodio","clerigo"]],["bardo+mago",["bardo","mago"]],["2 clérigos",["clerigo","clerigo"]],["4 bardos",["bardo","bardo","bardo","bardo"]]],process.argv[3]==="clases",process.argv[3]==="talentos",process.argv[3]==="altos"]);
if(R.altos){const c=([g,q,t])=>`${(100*g).toFixed(0)}/${(100*q).toFixed(0)}/${t.toFixed(1)}`.padEnd(13);console.log("% de victorias / % de Vida que queda / turnos, con 1, 2 y 4 jugadores");R.altos.forEach(([q,l])=>{console.log("Equipo: "+{viejo:"de tienda, sin pasar del 20",tienda:"de tienda, al día",forja:"forjado (Raro)"}[q]);l.forEach(([n,...x])=>console.log("  nivel "+n+"  "+x.map(c).join("")))});console.log("Cada clase sola con equipo de tienda, niveles 25, 35 y 50");R.clases.forEach(([n,...x])=>console.log("  "+n.padEnd(12)+x.map(c).join("")));await b.close();srv.close();return}
if(R.sauces){console.log('Por talento: % de victorias / % de Vida que queda con 1 y 4 jugadores');R.sauces.forEach(([n,...c])=>console.log(n.padEnd(20)+c.map(([g,q])=>`${(100*g).toFixed(1)}/${(100*q).toFixed(1)}`.padEnd(12)).join('')));await b.close();srv.close();return}
if(R.clases){console.log('Por clase: % de victorias / % de Vida que queda en grupos de 2, 3 y 4');R.clases.sort((a,b)=>b[1][0]+b[2][0]+b[3][0]-a[1][0]-a[2][0]-a[3][0]).forEach(([n,...c])=>console.log(n.padEnd(12)+c.map(([g,q])=>`${Math.round(100*g)}/${Math.round(100*q)}`.padEnd(8)).join('')));await b.close();srv.close();return}
const f=x=>`${String(Math.round(100*x.gana)).padStart(3)}% ${String(Math.round(100*x.queda)).padStart(3)} ${String(Math.round(100*x.caidos)).padStart(3)} ${x.t.toFixed(1).padStart(4)}`;
console.log('Por casilla: % de victorias, % de Vida que queda, % de caídos, turnos\n'+'criatura'.padEnd(16)+'nv rango    '+[1,2,3,4].map(j=>(j+' jugador'+(j>1?'es':'')).padEnd(19)).join('| '));
R.out.forEach(([e,n,r,...c])=>console.log(e.padEnd(16)+String(n).padStart(2)+' '+r.padEnd(9)+c.map(f).join(' | ')));
for(const r of['esbirro','normal','elite','jefe']){const l=R.out.filter(x=>x[2]===r);console.log(('media '+r).padEnd(28)+[3,4,5,6].map(k=>f(Object.fromEntries(['gana','queda','caidos','t'].map(q=>[q,l.reduce((s,x)=>s+x[k][q],0)/l.length])))).join(' | '))}
console.log('\nEquipos fijos'.padEnd(33)+['lobo','grukk','juncia','huargo','corteza','gnoll','engendro'].map(x=>x.padEnd(19)).join('| '));R.eq.forEach(([n,...c])=>console.log(n.padEnd(32)+c.map(f).join(' | ')));
await b.close();srv.close()})();
