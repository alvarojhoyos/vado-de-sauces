// Prueba del mando (mando.js) con un mando simulado: todo se hace solo con él, desde el título hasta el combate, la pesca y la forja.
// Tres partes a la vez, cada una en su página. Uso, desde la raíz del repo: node herramientas/prueba_mando.js   (FOTOS=carpeta guarda capturas)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(k=>srv.listen(0,k));const b=await chromium.launch(),A=[],ok=(v,t)=>A.push((v?'OK    ':'FALLA ')+t);
const parte=async(nombre,cuerpo)=>{const cx=await b.newContext({viewport:{width:1280,height:720}}),p=await cx.newPage();try{await cuerpo(await util(p))}catch(e){A.push(`FALLA ${nombre}: ${e.stack.slice(0,400)}`)}await cx.close()};
const util=async p=>{
p.on('pageerror',e=>A.push('FALLA error de página: '+e.stack.slice(0,400)));p.setDefaultTimeout(10000);
const foto=async n=>{if(process.env.FOTOS)await p.screenshot({path:`${process.env.FOTOS}/${n}.png`})},ve=s=>p.isVisible(s),ev=f=>p.evaluate(f),esp=ms=>p.waitForTimeout(ms);
await p.addInitScript(()=>{const g=window.PAD={index:0,id:'prueba',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[g,null,null,null]});
const N={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,VER:8,MENU:9,arriba:12,abajo:13,izq:14,der:15};
const baja=k=>p.evaluate(i=>{PAD.buttons[i]={pressed:true,value:1}},N[k]),sube=k=>p.evaluate(i=>{PAD.buttons[i]={pressed:false,value:0}},N[k]);
const cuadros=()=>ev(()=>new Promise(k=>{let n=3;const f=()=>--n?requestAnimationFrame(f):k();requestAnimationFrame(f)})); // el mando se lee una vez por cuadro
const pulsa=async(...l)=>{for(const k of l){await baja(k);await cuadros();await sube(k);await cuadros()}};
const foco=()=>ev(()=>{const e=document.activeElement;const r=e.getBoundingClientRect();return[e.id||e.value||e.textContent.trim(),r.left|0,r.top|0].join()});
// Lleva el foco hasta lo que pida el selector usando solo la cruceta: prueba que se puede llegar a todo.
const ir=async s=>{const vistos=new Set();for(let i=0;i<70;i++){const d=await p.evaluate(s=>{const q=document.querySelector(s),a=document.activeElement;if(!q)return'no existe';if(a===q)return'';const c=e=>(/^(radio|checkbox)$/.test(e.type)&&e.closest('label')||e).getBoundingClientRect(),r=c(q),f=c(a);
  const dy=(r.top+r.bottom-f.top-f.bottom)/2,dx=(r.left+r.right-f.left-f.right)/2;const l=[dy>0?'abajo':'arriba',dx>0?'der':'izq'];return Math.abs(dy)>Math.min(r.height,f.height)/2+1?l:l.reverse()},s);if(!d)return true;if(d==='no existe')break;const x=await foco(),k=vistos.has(x+d[0])?d[1]:d[0];vistos.add(x+d[0]);await pulsa(k)}
 ok(false,`no se llega a ${s} (foco en «${(await foco()).slice(0,40)}»)`);return false};
const pulsaEn=async s=>{if(await ir(s))await pulsa('A')};
const abrir=()=>p.goto(`http://localhost:${srv.address().port}/index.html`);
const pos=()=>ev(()=>[_dbg.jugador.x,_dbg.jugador.y]);
const partida=async()=>{await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));await abrir();await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
 await ev(()=>empezarPartida(crearPersonaje({nombre:"Lin",raza:"humano",clase:"guerrero",talento:"",aspecto:{},personalidad:"",rasgos:[]})));await p.waitForSelector('.cine');for(let i=0;i<60&&await ev(()=>{const c=document.querySelector('.cine-ok')||document.querySelector('.cine-saltar');if(c)c.click();return!!document.querySelector('.cine')});i++)await esp(80);await p.click('#vamos');await esp(700);await ev(()=>{_dbg.cerrarModal();_dbg.E.guia=null;_dbg.E.pj.cobre=5000})};
const sitio=()=>ev(()=>{const D=_dbg,m=D.mapa;D.cerrarModal();for(let y=2;y<m.h-2;y++)for(let x=8;x<m.w-9;x++){let v=1;for(let k=0;k<8;k++)if(m.solido[y][x+k]||D.ents.some(e=>e.x===x+k&&e.y===y&&e.tipo!=='pj'))v=0;if(v){D.jugador.x=x;D.jugador.y=y;D.jugador.mov=null;return}}});
return{p,foto,ve,ev,esp,baja,sube,pulsa,foco,ir,pulsaEn,abrir,pos,partida,sitio}};
await Promise.all([parte('título y creador',async({p,foto,ve,ev,esp,pulsa,pulsaEn,abrir})=>{
await abrir();await p.waitForSelector('#ttNueva',{timeout:30000});
await pulsaEn('#ttCtrl');ok(/Con mando/.test(await p.textContent('#modal')),'los controles explican el mando');await foto('1-controles');await pulsa('B');ok(!await ve('#capa')&&await ve('#titulo'),'B cierra la ventana y deja el título');
await pulsaEn('#ttAldea');await foto('2-lista');await pulsa('abajo','A');ok(await ev(()=>!!document.querySelector('#ttAldea').value)&&!await ve('#mandoTec'),'una lista desplegable se elige con el mando');
await p.selectOption('#ttAldea','');await pulsaEn('#ttNueva');
// creador
ok(await ve('#crear'),'se llega al creador');await pulsaEn('[data-k=raza][value=elfo]');ok(await p.isChecked('[data-k=raza][value=elfo]'),'se elige la raza');await foto('3-creador');
await pulsa('RB');ok(await ve('#cr_cuerpo'),'RB pasa de pestaña');await pulsa('LB','LB');ok(await ve('#cr_quien'),'LB vuelve y da la vuelta');
await pulsaEn('#nombre');ok(await ve('#mandoTec'),'sale el teclado en pantalla');await pulsaEn('[data-tl=l]');await pulsaEn('[data-tl=i]');await pulsaEn('[data-tl=n]');await pulsaEn('[data-tl=o]');await foto('4-teclado');await pulsa('X','B');ok(await p.inputValue('#nombre')==='Lin'&&!await ve('#mandoTec'),'se escribe el nombre: '+await p.inputValue('#nombre'));
await pulsaEn('#rasgos button:nth-child(3)');ok(await ev(()=>document.querySelector('#rasgos button:nth-child(3)').getAttribute('aria-pressed')==='true'),'se marca un rasgo');
await pulsaEn('#rito');await p.waitForSelector('.cine');await foto('5-presentacion');await pulsa('B');await esp(200);ok(!await p.$('.presenta')&&await ev(()=>!!_dbg.E.antesDelRito),'B salta la presentación y sales a la puerta de tu casa');await ev(()=>{const o=_dbg.E.antesDelRito&&_dbg.mapa.objs.find(o=>o.tipo==='sauce');if(o)_dbg.ruta=_dbg.bfs(o.x,o.y)});await p.waitForSelector('.cine',{timeout:40000});
const enSig=()=>ev(()=>document.activeElement.className==='cine-sig');ok(await enSig(),'la cinemática empieza en Siguiente');await pulsa('A');await esp(150);ok(await enSig(),'tras Siguiente la selección no salta a Saltar');await foto('5-rito');await pulsa('B');for(let i=0;i<60&&await p.$('.cine:not(.fuera)');i++){await pulsa('A');await esp(80)}ok(!await p.$('.cine:not(.fuera)'),'el rito se pasa con el mando');
for(let i=0;i<20&&!await ve('#vamos');i++)await esp(100);await pulsaEn('#vamos');await esp(900);ok(!await ve('#capa'),'empieza la partida');
}),parte('mapa y paneles',async({p,ir,foto,ve,ev,esp,baja,sube,pulsa,pulsaEn,pos,partida,sitio})=>{await partida();
await sitio();let a=await pos();await ev(()=>{PAD.axes[0]=.9});await esp(1000);await ev(()=>{PAD.axes[0]=0});await esp(400);let z=await pos();const lento=Math.abs(z[0]-a[0]);ok(lento>1,'la palanca camina ('+lento+' casillas en 1 s)');await esp(300);ok((await pos()).join()===z.join(),'al soltar se para');
await sitio();a=await pos();await baja('B');await ev(()=>{PAD.axes[0]=.9});await esp(1000);await ev(()=>{PAD.axes[0]=0});await sube('B');await esp(400);z=await pos();ok(Math.abs(z[0]-a[0])>lento,'con B se corre ('+Math.abs(z[0]-a[0])+' casillas)');
// paneles
await pulsa('Y');ok(await ve('#libro')&&await ev(()=>libro.dataset.tema)==='personaje','Y abre Personaje');await foto('6-personaje');const vistos=[];for(let i=0;i<8;i++){await pulsa('RB');vistos.push(await ev(()=>libro.dataset.tema))}ok(new Set(vistos).size===8,'RB recorre los ocho paneles');
await pulsa('Y');await foto('7-explica');await pulsa('B');ok(!await ve('#libro')&&!await ve('#capa'),'B cierra el panel sin abrir nada más');
await pulsa('VER');ok(await ve('.valle.eredia'),'Ver abre el mapa');await pulsaEn('#mapaAqui');await esp(100);ok(await ve('#mapaCaja .valle'),'se abre la ventana del lugar');await pulsaEn('#mapaCaja g.zona');await esp(100);ok(await ve('.mloc'),'se abre el mapa de una zona');await pulsa('B');ok(await ve('#mapaCaja .valle'),'B vuelve al lugar');await pulsa('B');ok(!await ve('#mapaCaja')&&await ve('.valle.eredia'),'B vuelve al mapa grande');await pulsa('B');
await pulsa('X');ok(await ev(()=>libro.dataset.tema)==='inventario','X abre Inventario');await foto('8-inventario');await pulsa('X');ok(!await ve('#libro'),'X otra vez lo cierra');
// el detalle sigue al foco y A entra en las acciones
await ev(()=>_dbg.E.pj.inventario.splice(0,99,consumible('lombrices',5),consumible('cana_pescar')));await pulsa('X');const enCelda=n=>p.evaluate(n=>document.activeElement.dataset.b===n,n),det=()=>p.textContent('#detalle h3');
await ir('[data-b="0"]');const d0=await det();await pulsa('der');ok(await enCelda('1')&&await det()!==d0,'el detalle cambia al moverse por la bolsa');await pulsa('A');ok(await ev(()=>!!document.activeElement.closest('#detalle')),'A entra en las acciones');await foto('8b-acciones');
await pulsa('A');ok(await ve('#tirarNo')&&await ev(()=>document.activeElement.id)==='tirarNo','al pedir tirar, el foco queda en Cancelar');await pulsa('B');ok(!await ve('#tirarNo'),'B cancela');await pulsa('B');ok(await enCelda('1'),'B vuelve al objeto');
await pulsa('RB','RB','RB','RB','RB','RB','RB','RB');await pulsa('LB');const hoja=()=>p.textContent('.hoja-detalle h4');ok(await ev(()=>document.activeElement.matches('.hoja-h')),'en el árbol el foco está en una hoja');const h0=await hoja();await pulsa('arriba');ok(await ev(()=>document.activeElement.matches('.hoja-h.sel'))&&await hoja()!==h0,'el detalle del árbol sigue al foco');
{const sitio=()=>ev(()=>{const d=document.activeElement.dataset;return[+d.col,+d.fila]});await pulsa('abajo','abajo','abajo','abajo','abajo','abajo','abajo','abajo','abajo');let[c,f]=await sitio();ok(f===0,'abajo llega al pie de la rama');await pulsa('arriba');ok(String(await sitio())===String([c,1]),'arriba sube por la misma rama');await pulsa(c<3?'der':'izq');ok(String(await sitio())===String([c<3?c+1:c-1,1])||(await sitio())[0]!==c,'al lado se cambia de rama');
await p.keyboard.press('ArrowDown');ok((await sitio())[1]===0,'las flechas del teclado hacen lo mismo que la cruceta')};await pulsa('X');
await pulsa('MENU');ok(await ve('#opcMenu'),'Menú abre el menú');await foto('9-menu');await pulsaEn('#opcAuto');ok(await p.isChecked('#opcAuto'),'se marca una casilla');await pulsa('MENU');ok(!await ve('#capa'),'Menú otra vez lo cierra');
await pulsa('MENU');await pulsaEn('#opcVol');const vol=+await p.inputValue('#opcVol');await pulsa('izq');ok(+await p.inputValue('#opcVol')<vol,'el volumen baja con la cruceta');await pulsa('B');
await ev(()=>{const b=document.createElement('button');b.id='pruebaSalir';b.style.cssText='position:fixed;left:50%;bottom:8px;z-index:20';b.textContent='x';b.onclick=()=>window.TOCADO=1;document.body.append(b)});await pulsa('LT','A');ok(await ev(()=>window.TOCADO===1),'LT llega a los botones que flotan sobre el mapa');await pulsa('B');await ev(()=>pruebaSalir.remove());
// hablar y comprar
await ev(()=>{const D=_dbg;D.E.guia=null;const m=MAPAS;const id=TIENDAS.almacen.npc,mid=Object.keys(m).find(k=>(m[k].npcs||[]).some(n=>n.id===id));D.abrirTienda('almacen')});await esp(100);
const antesC=await ev(()=>_dbg.E.pj.cobre);await pulsaEn('#modal [data-cat^="comprar|"]');ok(await ev(()=>!!document.querySelector('#modal [data-art^=c]')),'A despliega una categoría');const art=await ev(()=>document.querySelector('#modal [data-art^=c]').dataset.art); // el primero que se ve: la tienda va por categorías
await pulsaEn('[data-art='+art+']');ok(await ev(()=>_dbg.E.pj.cobre)===antesC,'elegir un artículo no compra');await pulsa('A');ok(await ev(()=>_dbg.E.pj.cobre)<antesC,'se compra');ok(await ev(()=>document.activeElement.dataset.c)===art.slice(1),'el foco sigue en lo que compraste');await foto('10-tienda');await pulsa('B');ok(await ev(()=>document.activeElement.dataset.art)===art,'B vuelve al artículo');
// vender: se baja artículo a artículo hasta el último, aunque no quepan en la lista
await ev(()=>{const D=_dbg;D.E.pj.inventario.splice(0,99,...Array.from({length:14},()=>consumible('cana_pescar')),consumible('lombrices',5));D.abrirTienda('almacen')});await esp(100);await ir('[data-art=v0]');const bajadas=[];for(let i=0;i<14;i++){await pulsa('abajo');bajadas.push(await ev(()=>document.activeElement.dataset.art))}ok(bajadas.join()===Array.from({length:14},(_,i)=>'v'+(i+1)).join(),'al vender se baja objeto a objeto: '+bajadas.join());await foto('10b-vender');
await pulsa('A');if(await p.$('#modal [data-q]')){await ir('#modal [data-v="14"]');await ir('#modal [data-vt="14"]');await pulsaEn('#modal [data-q]');await pulsaEn('[data-tl="2"]');await pulsa('B');ok(await p.inputValue('#modal [data-q]')==='2','una cantidad se escribe con el teclado de números')}
const c2=await ev(()=>_dbg.E.pj.cobre);await pulsaEn('#modal [data-v="14"]');ok(await ev(()=>_dbg.E.pj.cobre)>c2,'se vende');await pulsa('B','B');ok(!await ve('#capa'),'B sale de la tienda');
const npc=await ev(()=>{const D=_dbg,g=ALDEA.gremio&&ALDEA.gremio.mapa||'gremio';D.entrarMapa(g,6,8,'arriba');const e=D.ents.find(e=>e.tipo==='npc');if(!e)return'';for(const[x,y,d]of[[e.x,e.y+1,'arriba'],[e.x-1,e.y,'der'],[e.x+1,e.y,'izq'],[e.x,e.y+2,'arriba']])if(!D.mapa.solido[y][x]){D.jugador.x=x;D.jugador.y=y;D.jugador.dir=d;D.jugador.mov=null;return e.id}return''});
await pulsa('A');await esp(200);ok(await ve('.ch-dialogo'),'A habla con '+npc);ok(await ev(()=>!!document.activeElement.closest('#opc,#serv')),'la charla no empieza en Despedirse');await foto('11-charla');const h=await p.textContent('#hist');await pulsaEn('#opc button');await esp(300);await pulsa('B');for(let i=0;i<3&&await ve('#capa');i++)await pulsa('B');ok(!await ve('#capa'),'B se despide');
// el teclado y el ratón siguen mandando
await ev(()=>_dbg.entrarMapa(ALDEA.centro,10,10));await sitio();a=await pos();await p.keyboard.down('ArrowRight');await esp(700);await p.keyboard.up('ArrowRight');ok((await pos()).join()!==a.join(),'el teclado camina con el mando conectado');
await p.mouse.move(300,300);await p.mouse.move(320,310);ok(await ev(()=>!document.body.classList.contains('mando')),'al mover el ratón se quita el marco del mando');
}),parte('combate, pesca y forja',async({p,foto,ve,ev,esp,pulsa,pulsaEn,partida})=>{await partida();
await pulsa('Y','B');const pelea=()=>ev(()=>{const D=_dbg;D.cerrarModal();D.entrarMapa('llanos_1',MAPAS.llanos_1.w>>1,MAPAS.llanos_1.h>>1,'abajo')});
await pelea();await ev(()=>{const D=_dbg;D.E.pj.vida=recursos(D.E.pj).vida;const e={tipo:'monstruo',esp:'rata',n:3,x:1,y:1,spawn:{},uid:'x'};D.ents.push(e);D.iniciarCombate(e)});await p.waitForSelector('#cbMenu [data-a]',{timeout:15000});await esp(200);
ok(await ev(()=>document.activeElement.dataset.a)==='atacar','en combate el foco empieza en Atacar');ok(await ev(()=>[...document.querySelectorAll('#escena,#escena *')].every(e=>!e.scrollTop||/auto|scroll/.test(getComputedStyle(e).overflowY))),'la escena no se descoloca');await foto('12-combate');
if(await ev(()=>_dbg.CB.enem.length>1)){const s=await ev(()=>_dbg.CB.sel);await pulsa('RT');ok(await ev(()=>_dbg.CB.sel)!==s,'RT cambia de objetivo')}else A.push('aviso: combate con un solo enemigo, objetivo sin probar');
await pulsaEn('#cbMenu [data-a=obj]');ok(await ve('#cbVolver'),'se abren los objetos');await foto('13-objetos');await pulsa('B');ok(await ve('#cbMenu [data-a=atacar]'),'B vuelve a las acciones');
await ev(()=>_dbg.CB.enem.forEach(m=>m.vida=1));for(let i=0;i<120&&!await ve('#modal');i++){if(await p.$('#cbMenu [data-a=atacar]'))await pulsaEn('#cbMenu [data-a=atacar]');await esp(250)}
ok(await ve('#modal'),'el combate se acaba atacando con A');await foto('14-fin');for(let i=0;i<5&&await ve('#capa');i++)await pulsa('A');ok(!await ve('#capa'),'se cierra el resultado');
// pesca
await ev(()=>{const D=_dbg;D.cerrarModal();D.E.pj.inventario.push(consumible('cana_pescar'),consumible('lombrices',5));D.entrarMapa('ribera_1',10,4);D.usarZona(D.mapa.objs.find(o=>o.usar==='pescar'))});await esp(200);
ok(await ve('.ayuda-juego'),'sale la ayuda de la pesca');await pulsa('A');ok(!await ve('.ayuda-juego'),'A la cierra');await pulsa('MENU');ok(await ve('.ayuda-juego'),'Menú la vuelve a abrir');await pulsa('A');await pulsaEn('#pzMenu [data-k=lombrices]');await p.waitForFunction(()=>PESCA.fase==='pica',null,{timeout:15000});await pulsa('A');ok(await ev(()=>PESCA.fase)==='duelo','A clava el pez');await foto('15-pesca');
const BOT={tirar:'Y',soltar:'X',bajar:'A',ladear:'B'};let v=0;while(await ev(()=>PESCA&&PESCA.fase==='duelo')&&v++<250){const k=await ev(()=>PescaMotor.BUENA[PESCA.C.hace]);if(await ev(k=>PESCA&&PESCA.acc!==k,k))await pulsa(BOT[k]);await esp(100)}
ok(await ev(()=>PESCA&&PESCA.fase)==='fin','el lance se juega entero');await pulsa('B');await esp(500);ok(await ev(()=>!PESCA)&&!await ve('#capa'),'B deja la pesca');
// forja
await ev(()=>abrirFragua({tipo:'espada',hacer:()=>({titulo:'Lista',html:'',texto:'Hecha',item:{tipo:'espada',nombre:'Espada'}}),avisar(){},volver(){}}));await esp(200);let n=0;
await p.waitForFunction(()=>FRAGUA&&FRAGUA.ayuda);await pulsa('A');ok(await ev(()=>!FRAGUA.ayuda),'la ayuda de la forja se cierra con A');await pulsa('MENU');ok(await ev(()=>!!FRAGUA.ayuda),'Menú la vuelve a abrir');await pulsa('A');
// en vivo: A, X e Y golpean según lo que pida la pieza y B la devuelve al fuego, sin mover el foco
const boton={fuerte:'A',fino:'X',girar:'Y',fuego:'B'},usados=new Set();
while(await ev(()=>FRAGUA&&FRAGUA.fase!=='fin')&&n++<300){const q=await ev(()=>{const V=FRAGUA,C=V.C;if(V.fase==='trabajo')return C.ocio>0||C.fin?'':C.calor<56?'fuego':C.senal&&C.senal.t>.5?FraguaMotor.BUENA[C.senal.tipo]:'';const b=document.querySelector('#pzMenu [data-k]:not(:disabled)');return b?`#pzMenu [data-k=${b.dataset.k}]`:''});if(q[0]==='#')await pulsaEn(q);else if(q){usados.add(q);await pulsa(boton[q])}await esp(100)}
ok(usados.size>=3&&await ev(()=>!FRAGUA||FRAGUA.C.golpes>=8),'cada botón del mando hace su acción: '+[...usados].join(', '));
await foto('16-forja');ok(await ev(()=>!FRAGUA||FRAGUA.fase==='fin'),'la forja a mano se juega entera: '+await ev(()=>FRAGUA&&FRAGUA.fase));
})]);
console.log(process.env.TODO?A.join('\n'):A.filter(x=>!x.startsWith('OK')).join('\n'));const f=A.filter(x=>x.startsWith('FALLA')).length;console.log(`${A.filter(x=>x.startsWith('OK')).length} bien, ${f} fallos`);await b.close();srv.close();if(f)process.exitCode=1})().catch(e=>{console.error(e);process.exit(1)});
