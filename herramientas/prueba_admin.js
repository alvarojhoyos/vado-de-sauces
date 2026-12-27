// Prueba de Admin: cada pestaña se abre y funciona (combate, pesca, forja, mesas, galerías, personaje, criaturas), se pasa de una a otra sin restos, y la partida guardada no cambia.
// Uso, desde la raíz del repo: node herramientas/prueba_admin.js   (FOTOS=carpeta guarda capturas)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const A=[];
(async()=>{await new Promise(ok=>srv.listen(0,ok));const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}}),errs=[],ok=(c,t)=>A.push((c?'OK    ':'FALLA ')+t),foto=async n=>{if(process.env.FOTOS)await p.screenshot({path:`${process.env.FOTOS}/${n}.png`})};
p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join(' ')));p.on('dialog',d=>d.dismiss());p.setDefaultTimeout(15000);
const url=`http://localhost:${srv.address().port}/index.html`,guardado=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>/^vado_p/.test(k)).map(([k,v])=>{try{const o=JSON.parse(v);delete o.t;delete o.semilla;/* sorteo de equipo: se añade sola a partidas sin ella */return[k,JSON.stringify(o)]}catch(e){return[k,v]}}).sort()));
const ir=async k=>{await p.click(`[data-ad=${k}]`);await p.waitForFunction(k=>_dbg.PROBADOR.tab===k,k)},escenas=()=>p.locator('#escena').count(),menu=()=>p.waitForFunction(()=>document.querySelector('#pzMenu [data-k]'));
// partida guardada de verdad
await p.addInitScript(()=>{if(!localStorage.getItem('ya')){sessionStorage.setItem('vado_sin_titulo','1');localStorage.setItem('ya','1')}});
await p.goto(url);await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
await p.evaluate(()=>empezarPartida(migrarPJ(crearPersonaje({nombre:"Lin",raza:"humano",clase:"mago",talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["vit","vit","vit"]}))));
await p.waitForFunction(()=>localStorage.getItem('vado_partida_v1'));await p.reload();await p.waitForSelector('#ttAdmin',{timeout:30000});await p.waitForTimeout(500);const antes=await guardado();await foto('titulo');
ok(!await p.getByRole('button',{name:'Editor de mapas'}).count()&&!await p.getByRole('button',{name:'Probar animaciones'}).count(),"en el título solo queda «Admin»");
await p.click('#ttAdmin');await p.waitForSelector('#prUsar:enabled');await foto('animaciones');ok(1,"abre en Animaciones");const min0=await p.evaluate(()=>_dbg.E.min);
// cambiar de pestaña a media animación
await p.click('#prUsar');await ir('combate');ok(await escenas()===0,"al salir de Animaciones no queda la escena");
// combate entero
await p.selectOption('#coEsp','rata');await p.selectOption('#coN','2');await p.click('#coIr');await p.waitForSelector('#cbMenu [data-a=atacar]');await foto('combate');ok(await p.evaluate(()=>!!document.querySelector('.ad-escena #escena')&&_dbg.CB.enem.length===2),"el combate sale dentro de la pestaña");
for(let i=0;i<25&&await p.evaluate(()=>!!_dbg.CB);i++){await p.keyboard.press('1');await p.waitForFunction(()=>!_dbg.CB||!_dbg.CB.ocupado&&!_dbg.CB.fin,null,{timeout:30000})}
ok(/^Ganaste en \d+ turno/.test(await p.textContent('#coRes')),"se gana con el teclado y dice el resultado: "+await p.textContent('#coRes'));
await p.selectOption('#coHora','2');await p.click('#coIr');await p.waitForSelector('#cbMenu [data-a=huir]');ok(await p.evaluate(()=>_dbg.CB.lobunas),"criaturas alteradas");
// perder no lleva a la posada
await p.evaluate(()=>{_dbg.CB.pj.vida=1;_dbg.CB.enem.forEach(m=>{m.a.vel=999;m.a.des=999;m.a.fue=999})});for(let i=0;i<8&&await p.evaluate(()=>!!_dbg.CB);i++){await p.keyboard.press('1');await p.waitForFunction(()=>!_dbg.CB||!_dbg.CB.ocupado&&!_dbg.CB.fin,null,{timeout:30000})}
ok(/^Caíste/.test(await p.textContent('#coRes'))&&await p.isHidden('#capa'),"perder solo se cuenta");
await p.click('#coIr');await p.waitForTimeout(200);await ir('pesca');ok(await escenas()===0&&!await p.evaluate(()=>_dbg.CB),"se deja un combate en la entrada sin restos");
// pesca: el pez elegido, cuatro lances seguidos
await p.selectOption('#pePez','abuelo_rio');await p.selectOption('#peOf','10');await p.click('#peIr');await menu();let peces=0;
for(let i=0;i<4;i++){await p.click('#pzMenu [data-k=migas]');await p.waitForFunction(()=>PESCA.fase==="pica",null,{timeout:12000});await p.keyboard.press('Space');await p.waitForFunction(()=>PESCA.fase==="duelo");if(!i)await foto('pesca');if(await p.evaluate(()=>PESCA.C.id)==='abuelo_rio')peces++;
 if(i===3)break;await p.evaluate(()=>PESCA.C.dist=.1);for(let j=0;j<150&&await p.evaluate(()=>PESCA.fase==="duelo");j++){await p.evaluate(()=>{if(PESCA.fase==="duelo")document.querySelector(`#pzMenu [data-k=${PescaMotor.BUENA[PESCA.C.hace]}]`).click()});await p.waitForTimeout(100)}
 await p.waitForSelector('#pzMenu [data-k=otra]');
 await p.click('#pzMenu [data-k=otra]')}
ok(peces===4,"pica el pez elegido y no hay tope de lances");
const sitios=await p.locator('#peMapa option').evaluateAll(l=>l.map(o=>o.value));for(const s of sitios){await p.selectOption('#peMapa',s);await menu()}ok(sitios.length>5&&await escenas()===1,`se pesca en los ${sitios.length} sitios`);
await p.keyboard.press('Escape');await p.waitForTimeout(500);ok(await escenas()===0&&await p.isVisible('.ad-vacio'),"Esc deja la pesca");
// forja: todas las piezas abren; una se termina
await ir('forja');const piezas=await p.locator('#foPza option').evaluateAll(l=>l.map(o=>o.value)),mal=[];
for(const z of piezas)if(!await p.evaluate(z=>{const s=document.querySelector('#foPza');s.value=z;s.dispatchEvent(new Event('change'));document.querySelector('#foIr').click();return!!FRAGUA&&!!FRAGUA.C},z))mal.push(z);
ok(piezas.length>60&&!mal.length,`se forjan las ${piezas.length} piezas y estilos `+mal);await foto('forja');
const juega=async n=>{let i=0,v=0;while(await p.evaluate(()=>FRAGUA&&FRAGUA.fase==="trabajo")&&i<n&&v++<600){const k=await p.evaluate(()=>{const C=FRAGUA.C;if(C.ocio>0||C.fin)return 0;if(C.calor<56)return 4;return C.senal&&C.senal.t>.5?1+["fuerte","fino","girar"].indexOf(FraguaMotor.BUENA[C.senal.tipo]):0});if(k){if(i<6)await foto('2-pide'+i);await p.keyboard.press(String(k));if(i<6){await p.waitForTimeout(260);await foto('3-hace'+i)}i++}await p.waitForTimeout(60)}};
await p.evaluate(()=>{(_dbg.E.pj.tutos=_dbg.E.pj.tutos||{}).forja=1});await p.selectOption('#foPza','hacha|');await p.click('#foIr');await menu();await juega(99);await p.waitForFunction(()=>FRAGUA.fase==="elige");
await p.click('#pzMenu [data-k=agua]');await p.waitForFunction(()=>FRAGUA.fase==="temple"&&FRAGUA.t>.35&&FRAGUA.t<.5);await p.evaluate(()=>{FRAGUA.t=.475});await p.keyboard.press('Space');await p.waitForSelector('#pzMenu [data-k=otra]');ok(await p.evaluate(()=>_dbg.E.pj.inventario.some(i=>i.forjada&&i.tipo==="hacha")),"la pieza terminada va a la bolsa: "+await p.textContent('#pzInfo h4'));
await p.click('#pzMenu [data-k=otra]');await p.waitForSelector('#modal [data-h]',{state:'attached'});await foto('mesa');await p.click('#ok');
for(const m of['alquimia','cocina']){await p.click(`[data-mesa=${m}]`);const n=await p.locator('#modal [data-h]:enabled').count(),t=await p.locator('#modal [data-h]').count();await p.evaluate(()=>document.querySelector('#modal .receta-l').open=true);await p.locator('#modal [data-h]').first().click();ok(n===t&&n>2&&!/llena|falta/i.test(await p.textContent('#aviso')),`${m}: ${n} recetas listas`);await p.click('#ok')}
// personaje
await ir('personaje');await p.waitForTimeout(300);await foto('personaje');ok(await p.isVisible('#contenido .pj3')&&!await p.isVisible('#borrar')&&/Nivel 10/.test(await p.textContent('#contenido')),"la ficha de verdad, sin «Borrar personaje»");
await p.selectOption('#cf_clase','mago');await p.selectOption('#cf_nivel','50');await p.selectOption('#cf_raza','elfo');ok(/Elfo · Mago/.test(await p.textContent('#contenido'))&&/Nivel 50/.test(await p.textContent('#contenido')),"cambia raza, clase y nivel");
for(const t of['habilidades','inventario','bestiario','bestiario'])await p.click(`#libroTabs [data-p=${t}]`);ok(await p.isVisible('#contenido'),"árbol, bolsa y bestiario; pulsar dos veces no lo cierra");
const roto=await p.evaluate(()=>{const mal=[],s=(id,v)=>{const e=document.querySelector(id);e.value=v;e.dispatchEvent(new Event('change'))};for(const c in CLASES)for(const n of[1,50,100])for(const r of Object.keys(RAREZA)){try{s('#cf_clase',c);s('#cf_nivel',n);s('#cf_rareza',r);const pj=_dbg.E.pj;if(pj.clase!==c||pj.nivel!==n||!(recursos(pj).vida>0))mal.push(c+n+r)}catch(e){mal.push(c+n+r+e.message)}}return mal});ok(!roto.length,"las 13 clases a nivel 1, 50 y 100 con toda rareza "+roto.slice(0,4));
await ir('combate');ok(/nivel 100/.test(await p.textContent('#coRes')),"el combate usa ese personaje");
// galerías
await ir('sprites');await p.evaluate(()=>window.ARTE_TARDE);await p.waitForTimeout(300);const cu=await p.textContent('#gaN');ok(/^\d{3,} a la vista/.test(cu),"sprites: "+cu);await p.fill('#gaQ','lobo_lado');await p.locator('#gaL button').first().click();await foto('sprites');ok(/lobo_lado_0 a lobo_lado_1/.test(await p.textContent('#gaI')),"agrupa los cuadros y los anima");
await p.fill('#gaQ','');await p.check('#gaF');await foto('faltan');ok(await p.locator('#gaL button:not(.falta)').count()===0&&await p.locator('#gaL button').count()>10,"«Solo lo que falta»");
await ir('iconos');ok(/^\d{3,} a la vista/.test(await p.textContent('#gaN')),"iconos: "+await p.textContent('#gaN'));await foto('iconos');
const vacios=await p.evaluate(()=>[...document.querySelectorAll('#gaL button')].filter(b=>!b.querySelector('canvas').getContext('2d').getImageData(0,0,96,96).data.some(v=>v)).map(b=>b.textContent));ok(await p.evaluate(()=>[...document.querySelectorAll('#gaL button')].every(b=>b.scrollHeight<=b.clientHeight+1)),"las fichas no se cortan");ok(!vacios.length,"todo icono se ve "+vacios.slice(0,5));
// criaturas
await ir('criaturas');const n=await p.locator('#crT tr').count();await p.click('[data-o=vida]');await p.click('[data-o=vida]');await foto('criaturas');ok(n===await p.evaluate(()=>Object.keys(FICHA).length)&&await p.evaluate(()=>{const v=[...document.querySelectorAll('#crT tr')].map(r=>+r.children[4].textContent);return v.every((x,i)=>!i||v[i-1]>=x)}),`las ${n} criaturas, ordenadas por Vida`);
// el resto
ok(await p.evaluate(()=>_dbg.E.min)-min0<1440*2&&!await p.evaluate(()=>(_dbg.E.registro||[]).some(x=>/Campana|Medianoche/.test(x.t))),"el reloj no corre");
await p.setViewportSize({width:390,height:844});for(const k of['combate','pesca','forja','sprites','personaje','criaturas']){await ir(k);await p.waitForTimeout(100);await foto('movil_'+k);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=390),"cabe en estrecho: "+k)}await p.setViewportSize({width:1280,height:720});
await p.waitForTimeout(500);ok(await guardado()===antes,"la partida guardada no cambia");
// mapas y vuelta
await Promise.all([p.waitForURL(/editor-mapas/),p.click('[data-ad=mapas]')]);await p.waitForSelector('#carga',{state:'hidden',timeout:30000}).catch(()=>{});await p.waitForTimeout(800);await foto('mapas');
const tE=await p.locator('nav button').allTextContents();await Promise.all([p.waitForURL(/index/),p.click('[data-ad=iconos]')]);await p.waitForFunction(()=>window._dbg&&_dbg.PROBADOR&&_dbg.PROBADOR.tab==="iconos",null,{timeout:30000});ok(tE.join()===await p.evaluate(()=>ADMIN_TABS.map(t=>t[1]).join()),"el editor de mapas lleva las mismas pestañas y vuelve a la elegida");
await p.click('#prSalir');await p.waitForSelector('#ttCont',{timeout:30000});ok(/Lin/.test(await p.textContent('#ttCont'))&&await guardado()===antes,"al salir vuelve el título con tu partida");
// quién ve Admin: solo quien puede editar el prototipo; ni lectores ni la descargable, tampoco con la marca de volver del editor
for(const[n,ini,ve]of[["un lector no ve Admin",()=>{window.claude={use:async()=>({canEdit:async()=>false})}},0],["un editor sí ve Admin",()=>{window.claude={use:async()=>({canEdit:async()=>true})}},1],["si falla el permiso no se ve",()=>{window.claude={use:async()=>{throw 1}}},0],["la descargable no lleva Admin",()=>{window.__TAURI__={core:{invoke:async()=>{throw 1},Channel:class{}}}},0]]){
 const c=await b.newContext(),q=await c.newPage();await q.addInitScript(ini);await q.addInitScript(()=>sessionStorage.setItem('vado_admin','iconos'));await q.goto(url);
 await q.waitForSelector('#ttNueva',{timeout:30000});await q.waitForTimeout(800);const abierto=await q.locator('#admin').count();
 ok(abierto===ve&&(ve||!await q.isVisible('#ttAdmin')),n);await c.close()}
ok(!errs.length,"sin errores en la página "+errs.join(" | "));console.log(A.join("\n"));await b.close();srv.close();process.exit(A.some(x=>x.startsWith("FALLA"))?1:0)})().catch(e=>{console.log(A.join('\n'));console.error(e);process.exit(1)});
