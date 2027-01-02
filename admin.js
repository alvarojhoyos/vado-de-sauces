// Admin (23-12-2026): todas las herramientas de prueba en un solo sitio, desde el título del prototipo web.
// Usa el motor, las ventanas y los dibujos de verdad. Trabaja con un personaje de prueba, el reloj está parado, nunca guarda y al salir recarga la página.
// J = lo que el bloque del juego (index.html) le presta: lo del probador (probador.js) más quitarCombate, panel, cerrarPanel, abrirModal, cerrarModal, aviso, iconoHab y E (la partida de prueba).
// Una pestaña nueva = una entrada en TABS y una función en ABRIR.
const ADMIN_TABS=[["mapas","Mapas"],["animaciones","Animaciones"],["combate","Combate"],["mazmorras","Mazmorras"],["pesca","Pesca"],["forja","Forja"],["sprites","Sprites"],["iconos","Iconos"],["personaje","Personaje"],["criaturas","Criaturas"]]; // editor-mapas.html repite estos botones
function crearAdmin(J,aspecto){
 const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),E=J.E;
 const op=(l,v)=>l.map(([k,t])=>`<option value="${esc(k)}"${String(k)===String(v)?" selected":""}>${esc(t)}</option>`).join(""),sel=(id,t,l,v)=>`<label>${t}<select id="${id}">${op(l,v)}</select></label>`;
 const porNombre=l=>l.sort((a,b)=>a[1].localeCompare(b[1])),especies=()=>porNombre(Object.keys(FICHA).map(e=>[e,`${ESPECIES[e].nombre} · nv ${ESPECIES[e].nivel}`])),espera=ms=>new Promise(r=>setTimeout(r,ms));
 const fondos=()=>[["pueblo","Pueblo"],...Object.keys(ARTE).filter(k=>/^fondo_/.test(k)&&!["fondo_pueblo","fondo_pesca","fondo_forja"].includes(k)).map(k=>k.slice(6)).map(k=>[k,k[0].toUpperCase()+k.slice(1).replace(/_/g," ")])];
 const ponHora=h=>{while(fecha(E.min).h!==+h)E.min+=60};
 // ---- personaje de prueba: el mismo en combate, pesca, forja y stats ----
 const cfg={raza:"humano",genero:"masculino",clase:"guerrero",nivel:10,rareza:"Poco común",talento:"",subclase:"",hab:"1"};let pj;
 function montar(){const at=CLASES[cfg.clase].ataca,nv=+cfg.nivel;
  pj=migrarPJ(crearPersonaje({nombre:"Prueba",raza:cfg.raza,clase:cfg.clase,talento:cfg.talento,aspecto:{...aspecto,raza:cfg.raza,genero:cfg.genero},personalidad:"",rasgos:[],azar:["vit","vit","vit"]}));
  while(pj.nivel<nv)ganarXP(pj,xpSubir(pj.nivel)-pj.xp);
  for(let i=0;pj.libres;i++)ponerLibre(pj,CLASES[cfg.clase].clave[i%3]); // los puntos van por igual a los tres atributos clave
  for(const r of Object.keys(pj.equipo)){const v=pj.equipo[r];if(NOMBRE_PIEZA[v.tipo])pj.equipo[r]=pieza(v.tipo,nv,cfg.rareza,at)} // las vendas del monje se quedan como están
  Object.assign(pj.equipo,{cabeza:pieza("casco",nv,cfg.rareza,at),manos:pieza("guantes",nv,cfg.rareza,at),pies:pieza("botas",nv,cfg.rareza,at),anillo1:pieza("anillo",nv,cfg.rareza,at),anillo2:pieza("anillo",nv,cfg.rareza,at)});
  if(cfg.hab)for(const[id,h]of Object.entries(HAB))if(h.c===pj.clase&&h.n<=nv)pj.hab[id]=pj.hab[id]||1;
  if(cfg.subclase)asignarSubclase(pj,cfg.subclase);
  pj.armeria=Object.fromEntries(Object.keys(ESTILOS).map(k=>[k,1]));pj.cobre=1e5;pj.inventario=[];llenar();E.pj=pj}
 const COMIDA=["pocion_menor","pocion","tonico_mana","tonico_ene","antidoto","vendas"];
 function llenar(){for(const id of COMIDA){const i=pj.inventario.find(x=>x.id===id);i?i.n=Math.max(i.n,9):pj.inventario.push(consumible(id,9))}const r=recursos(pj);pj.vida=r.vida;pj.mana=r.mana;pj.energia=r.energia}
 E.peces=Object.fromEntries(Object.keys(PECES).map(k=>[k,{n:1,max:PECES[k].kg[1],dia:0}]));
 Object.defineProperty(E,"oficioUsos",{get:()=>({prueba:{dia:fecha(E.min).diaAbs,n:0}}),set(){}}); // sin tope de lances al día

 // ---- armazón ----
 const st=document.createElement("style");st.textContent=`#admin{position:fixed;inset:0;z-index:40;background:#100a06;color:#f4ecd0;display:grid;grid-template-rows:auto minmax(0,1fr);font:16px "Alegreya Sans",sans-serif}
#adBarra{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 12px;border-bottom:2px solid #6a5a30;background:#1c130c}#adBarra h1{margin:0 10px 0 0;font:700 26px "Cinzel",sans-serif;color:#f6e39a}
#adBarra button{min-height:44px;padding:0 14px;background:#241910;border:1px solid #35443a;color:#f4ecd0;border-radius:6px;box-shadow:none;transform:none;font-size:16px}#adBarra button:hover{border-color:#b9a050}#adBarra button[aria-selected=true]{background:#4a3a18;border-color:#f6d860;color:#f6e39a}#adBarra #prSalir{margin-left:auto}
#adZona{position:relative;min-height:0;min-width:0}#adZona>.ad-p{position:absolute;inset:0;padding:12px;display:flex;flex-direction:column;gap:10px;min-height:0;box-sizing:border-box}
#admin .nota{margin:0;color:#d8c7a0;font-size:15px}#admin input:not([type=range]),.ad-op select,.gal select{font:inherit;min-height:44px;width:100%;box-sizing:border-box;padding:0 10px;background:#241910;color:#f4ecd0;border:1px solid #6a5a30;border-radius:6px}
.ad-op{display:flex;flex-wrap:wrap;gap:8px;align-items:end}.ad-op label{display:grid;gap:3px;font-size:14px;color:#d8c7a0;flex:1 1 130px;max-width:230px;min-width:0}.ad-op button{min-height:44px}
.ad-escena{position:relative;flex:1;min-height:0;display:grid;place-items:center;container-type:size}.ad-escena>*{grid-area:1/1}.ad-vacio{text-align:center;color:#d8c7a0;max-width:46ch;padding:12px}.ad-vacio h2{font:700 26px "Cinzel",sans-serif;color:#f6e39a;margin:0 0 8px}.ad-escena:has(#escena)>.ad-vacio{display:none}
.ad-escena #escena{position:static;width:100%;height:100%;background:none;place-items:center}.ad-escena .esc-caja{width:min(100cqw,177.7cqh)}
#admin #capa{position:absolute;z-index:3;background:rgba(11,15,13,.94)}#admin #aviso{z-index:6!important}
.ad-pj{flex:1;min-height:0;display:grid;grid-template-columns:260px minmax(0,1fr);gap:12px}.ad-lado{overflow:auto;display:grid;gap:8px;align-content:start}.ad-lado label{display:grid;gap:3px;font-size:14px;color:#d8c7a0}.ad-lado select{font:inherit;min-height:44px;width:100%;padding:0 10px;background:#241910;color:#f4ecd0;border:1px solid #6a5a30;border-radius:6px}
#adAnda{width:100%;image-rendering:pixelated;background:#3d2b1a;border-radius:6px}
#admin #libro{position:static;padding:0;background:none;min-height:0;height:100%}#admin #libro #libroX,#admin #libro [data-p=misiones],#admin #libro [data-p=mapa],#admin #libro [data-p=registro],#admin #libro [data-p=relaciones],#admin #borrar{display:none}
.gal{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:12px}.gal-izq{display:flex;flex-direction:column;gap:8px;min-height:0;min-width:0}.gal-f{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.gal-f input[type=search]{flex:1 1 180px;width:auto!important}.gal-f select{flex:0 1 220px;width:auto}.gal-f label{display:flex;align-items:center;gap:6px;min-height:44px}.gal-f input[type=checkbox]{width:20px!important;min-height:20px!important}
.gal-l{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));grid-auto-rows:max-content;gap:6px;align-content:start}.gal-l button{display:grid;justify-items:center;align-content:space-between;gap:4px;padding:6px 4px;background:#241910;border:1px solid #35443a;color:#f4ecd0;border-radius:6px;box-shadow:none;transform:none;font:14px "Alegreya Sans",sans-serif;min-width:0;overflow-wrap:anywhere}.gal-l button:hover{border-color:#b9a050}.gal-l button[aria-pressed=true]{background:#4a3a18;border-color:#f6d860}.gal-l button.falta{border-style:dashed;border-color:#8a5a3a}.gal-l canvas{image-rendering:pixelated}.gal-l small{color:#d8c7a0;font-size:13px}.gal-l .falta small{color:#ffb090}
.gal-v{overflow:auto;display:grid;gap:8px;align-content:start}.gal-v h2{margin:0;font:700 22px "Cinzel",sans-serif;color:#f6e39a;overflow-wrap:anywhere}.gal-g{height:300px;display:grid;place-items:center;border-radius:6px;overflow:auto}.gal-g canvas,.gal-t canvas{image-rendering:pixelated;max-width:100%}.gal-t{display:flex;flex-wrap:wrap;gap:4px}.gal-t canvas{background:#3d2b1a;border-radius:4px}
.f-cuadros{background:repeating-conic-gradient(#33230f 0 25%,#2f4438 0 50%) 0 0/24px 24px}.f-oscuro{background:#0a0a0c}.f-claro{background:#f0e6cc}.f-pasto{background:#4c8838}
.ad-tabla{flex:1;min-height:0;overflow:auto}.ad-tabla table{border-collapse:collapse;width:100%}.ad-tabla th{position:sticky;top:0;background:#1c130c;padding:0;z-index:1}.ad-tabla th button{width:100%;min-height:44px;background:none;border:0;box-shadow:none;color:#f6e39a;font-size:15px;padding:0 8px;text-align:left}.ad-tabla td{padding:4px 8px;border-top:1px solid #2a352e;font-variant-numeric:tabular-nums}.ad-tabla canvas{image-rendering:pixelated;display:block}
@media(max-width:900px){#adZona>.ad-p{overflow:auto}.gal,.ad-pj{grid-template-columns:minmax(0,1fr);flex:none}.gal-v{order:-1}.gal-g{height:200px}.gal-l{max-height:60vh}.ad-pj #adLibro{height:80vh}.ad-escena{min-height:300px;flex:1 0 300px}#adBarra{flex-wrap:nowrap;overflow-x:auto}#adBarra button{flex:none}.ad-tabla{flex:none;max-height:75vh}}`;
 document.head.append(st);
 const d=document.createElement("div");d.id="admin";
 d.innerHTML=`<nav id="adBarra" role="tablist" aria-label="Herramientas"><h1>Admin</h1>${ADMIN_TABS.map(([k,t])=>`<button role="tab" data-ad="${k}" aria-selected="false">${t}</button>`).join("")}<button id="prSalir">Salir</button></nav><div id="adZona"></div>`;
 document.body.append(d);const zona=$("adZona");d.append($("capa"),$("aviso"));$("aviso").hidden=true;
 $("prSalir").onclick=()=>location.reload();
 d.querySelectorAll("[data-ad]").forEach(b=>b.onclick=()=>ir(b.dataset.ad));
 // Las ventanas del juego (combate, pesca, forja) se abren en el body: se traen a la pestaña abierta.
 new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.id==="escena"){const h=zona.querySelector(".ad-escena");if(h)h.append(n)}}).observe(document.body,{childList:true});
 let tab="",anim=null,cierra=null,turno=0;
 const panel=h=>{const p=document.createElement("div");p.className="ad-p";p.innerHTML=h;zona.replaceChildren(p);return p};
 const escena=(titulo,txt)=>`<div class="ad-escena"><div class="ad-vacio"><h2>${titulo}</h2><p>${txt}</p></div></div>`;
 async function ir(k){if(k==="mapas"){location.href="editor-mapas.html";return}
  const yo=++turno;d.querySelectorAll("[data-ad]").forEach(b=>b.setAttribute("aria-selected",b.dataset.ad===k));
  while(J.CB&&J.CB.ocupado){await espera(60);if(yo!==turno)return} // un turno a medias se deja terminar
  if(cierra)cierra();cierra=null;if(J.CB)J.quitarCombate();if(PESCA)PESCA.cerrar(true);if(FRAGUA)FRAGUA.cerrar(true);J.cerrarModal();$("aviso").hidden=true;
  document.querySelectorAll("#adZona #escena").forEach(x=>x.remove());usarAldea(ALDEA_BASE);J.E.pj=pj;tab=k;ABRIR[k]()}

 const ABRIR={
 animaciones(){const p=panel("");anim=crearProbador(J,aspecto,p);anim.abrir()},
 combate(){const o=ABRIR.combate.o=ABRIR.combate.o||{esp:"lobo",n:"",zona:"pueblo",hora:"14"};
  panel(`<div class="ad-op">${sel("coEsp","Enemigo",especies(),o.esp)}${sel("coN","Cuántos",[["","Lo normal"],...[1,2,3,4,5,6].map(n=>[n,n])],o.n)}${sel("coZona","Fondo",fondos(),o.zona)}${sel("coHora","Hora",[["14","Día"],["21","Noche"],["2","Criaturas alteradas"]],o.hora)}<button id="coIr">Pelear</button></div><p class="nota" id="coRes" role="status">Peleas con el personaje de la pestaña Personaje: ${esc(CLASES[pj.clase].nombre)} de nivel ${pj.nivel}. Empieza siempre con todo lleno.</p>`+escena("Combate de prueba","Elige el enemigo y pulsa «Pelear». Es un combate completo, con las mismas reglas que en el juego."));
  for(const[id,k]of[["coEsp","esp"],["coN","n"],["coZona","zona"],["coHora","hora"]])$(id).onchange=e=>o[k]=e.target.value;
  $("coIr").onclick=()=>{if(J.CB&&J.CB.ocupado)return;if(J.CB)J.quitarCombate();document.querySelectorAll("#adZona #escena").forEach(x=>x.remove());llenar();ponHora(o.hora);J.ponMapa({nombre:"Prueba",zona:o.zona});$("coRes").textContent="";J.iniciarCombate({tipo:"mon",esp:o.esp,id:"prueba",x:0,y:0,n:o.n?+o.n:tamGrupo(o.esp)})}},
 // Se juega de verdad: recarga con una partida de prueba que nunca se guarda (PRUEBA, en index.html).
 mazmorras(){const o=ABRIR.mazmorras.o=ABRIR.mazmorras.o||{lugar:Object.keys(LUGARES)[0],clase:cfg.clase,mapa:0},L=LUGARES[o.lugar];
  panel(`<div class="ad-op">${sel("mzLugar","Lugar",Object.values(LUGARES).map(l=>[l.id,`${l.nombre} · ${l.tipo}`]),o.lugar)}${sel("mzClase","Clase",Object.keys(CLASES).map(k=>[k,CLASES[k].nombre]),o.clase)}${sel("mzMapa","Empezar en",L.mapas.map((m,i)=>[i,MAPAS[m].nombre.split(" · ").pop()]),o.mapa)}<button id="mzIr">Entrar</button></div><p class="nota">Personaje de nivel ${L.prueba} con equipo de tienda y pociones. Se juega como en la partida, y no se guarda nada: tu partida sigue como estaba.</p>`+escena(esc(L.nombre),esc(L.descripcion[L.id])));
  $("mzLugar").onchange=e=>{o.lugar=e.target.value;o.mapa=0;ABRIR.mazmorras()};$("mzClase").onchange=e=>o.clase=e.target.value;$("mzMapa").onchange=e=>o.mapa=+e.target.value;
  $("mzIr").onclick=()=>{Object.assign(cfg,{clase:o.clase,nivel:L.prueba,rareza:"Poco común",subclase:SUBCLASES[o.clase][0][0],hab:"1"});montar();pj.cobre=2000;
   pj.inventario=[["pocion_mayor",6],["tonico_mana_mayor",3],["tonico_ene_mayor",3],["vendas",5],["antidoto",3],["cana_pescar",1],["lombrices",10]].map(([id,n])=>consumible(id,n));
   try{sessionStorage.setItem("vado_probar",JSON.stringify({pj,mapa:L.mapas[o.mapa],lugar:L.id,aldea:L.de}))}catch(e){return}location.reload()}},
 pesca(){const sitios=Object.entries(MAPAS).filter(([,m])=>m.objs.some(x=>x.usar==="pescar")).map(([id,m])=>[id,m.nombre]),FASES=[["9","Mañana"],["14","Tarde"],["5","Amanecer"],["18","Atardecer"],["22","Noche"]];
  const o=ABRIR.pesca.o=ABRIR.pesca.o||{mapa:sitios[0][0],hora:"9",of:"5",pez:""};
  const p=panel(`<div class="ad-op">${sel("peMapa","Sitio",sitios,o.mapa)}${sel("peHora","Hora",FASES,o.hora)}${sel("peOf","Nivel de pescador",Array.from({length:20},(_,i)=>[i+1,i+1]),o.of)}${sel("pePez","Pez que pica",[["","El que toque"],...porNombre(Object.entries(PECES).map(([k,v])=>[k,v.nombre]))],o.pez)}<button id="peIr">Pescar</button></div>`+escena("Pesca de prueba","Elige el sitio, la hora y el pez, y pulsa «Pescar». No hay tope de lances y llevas todos los cebos."));
  const elige=PescaMotor.elegirPez;PescaMotor.elegirPez=(x,r)=>o.pez||elige(x,r);cierra=()=>PescaMotor.elegirPez=elige;
  const pescar=()=>{if(PESCA)PESCA.cerrar(true);p.querySelectorAll("#escena").forEach(x=>x.remove());usarAldea(aldeaDeMapa(o.mapa));E.mapa=o.mapa;ponHora(o.hora);oficioUtil.oficio(E,"pesca").xp=6*(o.of-1)**2;J.ponMapa(MAPAS[o.mapa]);
   for(const id of["cana_pescar","lombrices","carne_cangrejo"]){const it=pj.inventario.find(i=>i.id===id);it?it.n=99:pj.inventario.push(itemBib(id,99))}
   (pj.tutos=pj.tutos||{}).pesca=1;abrirPesca(MAPAS[o.mapa].objs.find(x=>x.usar==="pescar"),{E,k:"prueba",aviso:J.aviso})};
  for(const[id,k]of[["peMapa","mapa"],["peHora","hora"],["peOf","of"],["pePez","pez"]])$(id).onchange=e=>{o[k]=e.target.value;if(PESCA)pescar()};
  $("peIr").onclick=pescar},
 forja(){const o=ABRIR.forja.o=ABRIR.forja.o||{of:"30",pza:"espada|"},mats=new Set([...bibMateriales()]),propios=pj.inventario;
  const tipos=[...new Set(Object.values(RECETAS).flatMap(r=>r.da.pieza||[]))],piezas=tipos.flatMap(t=>[[t+"|",SUST[t][0]],...estilosDe(t).map(e=>[`${t}|${e}`,`${SUST[t][0]} · ${ESTILOS[e].nombre}`])]);
  panel(`<div class="ad-op">${sel("foPza","Pieza",piezas,o.pza)}<button id="foIr">Forjar</button>${sel("foOf","Oficio (0 a 100)",Array.from({length:11},(_,i)=>[i*10,i*10]),o.of)}<button class="sec" data-mesa="forja">Mesa de forja</button><button class="sec" data-mesa="alquimia">Alquimia</button><button class="sec" data-mesa="cocina">Cocina</button></div>`+escena("Forja de prueba","Elige una pieza y pulsa «Forjar», o abre una mesa con todas las recetas. Los materiales no se acaban, y lo que hagas queda en la bolsa de la pestaña Personaje."));
  const surtir=()=>{for(const id of mats){const it=pj.inventario.find(i=>i.id===id);it?it.n=999:pj.inventario.push(itemBib(id,999))}};
  const ctx={E,esc,abrirModal:J.abrirModal,cerrarModal:J.cerrarModal,aviso:J.aviso,guardar(){},pasar(){},registrar(){},conf:()=>3,resumen:J.resumen,comparar:J.comparar,actualizar:surtir};
  const listo=()=>{if(FRAGUA)FRAGUA.cerrar(true);document.querySelectorAll("#adZona #escena").forEach(x=>x.remove());pj.recetas=Object.keys(RECETAS);pj.oficios=Object.fromEntries(Object.values(MESAS).map(m=>[m.oficio,+o.of]));surtir()};
  const bolsa=aBolsa;aBolsa=(q,it)=>{const n=q.inventario.length;if(it.id&&!it.ranura)return bolsa(q,it)||q.inventario.push(it)>n;q.inventario.push(it);return true}; // con todos los materiales encima, la bolsa no tiene tope
  cierra=()=>{aBolsa=bolsa;pj.inventario=pj.inventario.filter(i=>!mats.has(i.id));const cabe=BOLSA_MAX;if(pj.inventario.length>cabe)pj.inventario=[...pj.inventario.slice(0,COMIDA.length),...pj.inventario.slice(COMIDA.length-cabe)]}; // se quedan las piezas más nuevas
  $("foPza").onchange=e=>o.pza=e.target.value;$("foOf").onchange=e=>o.of=e.target.value;
  zona.querySelectorAll("[data-mesa]").forEach(b=>b.onclick=()=>{listo();abrirMesa(b.dataset.mesa,ctx)});
  // La receta de esa pieza que mejor va con el nivel del personaje, por el mismo camino que en la mesa.
  $("foIr").onclick=()=>{listo();const t=o.pza.split("|")[0],id=Object.keys(RECETAS).filter(k=>(RECETAS[k].da.pieza||[]).includes(t)).sort((a,b)=>Math.abs(RECETAS[a].nivel-pj.nivel)-Math.abs(RECETAS[b].nivel-pj.nivel))[0];
   abrirMesa("forja",ctx);const m=$("modal");m.querySelector(`[data-t="${id}"]`).value=o.pza;m.querySelector(`[data-h="${id}"]`).click()}},
 sprites(){galeria("sprites",catSprites)},
 iconos(){galeria("iconos",catIconos)},
 personaje(){const NIV=[1,2,3,5,8,10,15,20,25,30,35,40,45,50,60,80,100],subs=()=>[["","Ninguna"],...(SUBCLASES[cfg.clase]||[]).map(s=>[s[0],s[0]])];
  const p=panel(`<div class="ad-pj"><div class="ad-lado"><canvas id="adAnda" width="256" height="80"></canvas>${sel("adMov","Movimiento",[["a","Caminar"],["c","Correr"],["","Quieto"]],"a")}${[["raza","Raza",Object.keys(RAZAS).map(k=>[k,RAZAS[k].nombre])],["genero","Género",[["masculino","Masculino"],["femenino","Femenino"]]],["clase","Clase",Object.keys(CLASES).map(k=>[k,CLASES[k].nombre])],["subclase","Subclase",subs()],["nivel","Nivel",NIV.map(n=>[n,n])],["rareza","Equipo",Object.keys(RAREZA).map(k=>[k,k])],["talento","Talento",[["","Ninguno"],...Object.keys(TALENTO_DESC).sort().map(t=>[t,t])]],["hab","Habilidades",[["1","Todas las de su nivel"],["","Solo las iniciales"]]]].map(([k,t,l])=>sel("cf_"+k,t,l,cfg[k])).join("")}<p class="nota">Con este personaje peleas, pescas y forjas en las otras pestañas. Cambiar algo aquí lo vuelve a crear.</p></div><div id="adLibro"></div></div>`);
  $("adLibro").append($("libro"));const ver=k=>J.panel(k);
  for(const k in cfg)$("cf_"+k).onchange=e=>{cfg[k]=e.target.value;if(k==="clase"){cfg.subclase="";$("cf_subclase").innerHTML=op(subs(),"")}const t=$("libro").dataset.tema;montar();ver(["personaje","habilidades","inventario","bestiario"].includes(t)?t:"personaje")};
  ver("personaje");
  let n=0;const t=setInterval(()=>{const c=$("adAnda"),x=c.getContext("2d"),m=$("adMov").value;x.imageSmoothingEnabled=false;x.clearRect(0,0,256,80);n=(n+1)%8;["abajo","der","arriba","izq"].forEach((q,i)=>{const im=spritePJ(aspectoPJ(pj),q,m?(n>>1)%2:0,m?m+n:undefined);x.drawImage(im,i*64+32-im.width/2,80-im.height)})},110);
  cierra=()=>{clearInterval(t);J.cerrarPanel();document.body.append($("libro"))}},
 criaturas(){const r=Math.random;Math.random=()=>.5;let F;try{F=Object.keys(FICHA).map(e=>{const m=crearMonstruo(e),S=ESPECIES[e],a=k=>Math.round(m.a[k]);return{e,nombre:S.nombre,nivel:S.nivel,rango:S.rango,vida:m.vidaMax,fue:a("fue"),des:a("des"),mag:a("mag"),dff:a("dff"),dfm:a("dfm"),vel:a("vel"),xp:xpEspecie(e),deb:Object.entries(FICHA[e].debil||{}).map(([t,v])=>`${t} ×${String(v).replace(".",",")}`).join(", ")||"—",at:FICHA[e].habs.map(h=>h.nombre).join(", ")}})}finally{Math.random=r} // valores medios: en el juego varían un 10 %
  const C=[["nombre","Criatura"],["nivel","Nivel"],["rango","Rango"],["vida","Vida"],["fue","Fuerza"],["des","Destreza"],["mag","Magia"],["dff","Def. física"],["dfm","Def. mágica"],["vel","Velocidad"],["xp","XP"],["deb","Daño que recibe"],["at","Ataques"]];let ord="nivel",sg=1;
  panel(`<div class="ad-op"><label>Buscar<input id="crBusca" type="search" placeholder="Nombre, rango o ataque"></label><p class="nota" id="crCuenta"></p></div><div class="ad-tabla"><table><thead><tr><th></th>${C.map(([k,t])=>`<th><button data-o="${k}">${t}</button></th>`).join("")}</tr></thead><tbody id="crT"></tbody></table></div>`);
  const pinta=()=>{const q=$("crBusca").value.trim().toLowerCase(),l=F.filter(x=>!q||`${x.nombre} ${x.rango} ${x.at}`.toLowerCase().includes(q)).sort((a,b)=>sg*(typeof a[ord]==="number"?a[ord]-b[ord]:a[ord].localeCompare(b[ord])));$("crCuenta").textContent=`${l.length} de ${F.length}. Valores medios de una sola criatura, sin contar el grupo. Pulsa una columna para ordenar.`;
   $("crT").innerHTML=l.map(x=>`<tr><td><canvas width="48" height="48" data-e="${x.e}"></canvas></td>${C.map(([k])=>`<td>${esc(x[k])}</td>`).join("")}</tr>`).join("");$("crT").querySelectorAll("canvas").forEach(c=>encaja(c,sprMon(c.dataset.e,0,0)))};
  $("crBusca").oninput=pinta;zona.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{sg=ord===b.dataset.o?-sg:1;ord=b.dataset.o;pinta()});pinta()}};

 // ---- galería: sprites e iconos ----
 function encaja(c,im){const x=c.getContext("2d"),k=Math.min(c.width/im.width,c.height/im.height),z=k>=1?Math.floor(k):k,w=im.width*z,h=im.height*z;x.imageSmoothingEnabled=false;x.clearRect(0,0,c.width,c.height);x.drawImage(im,Math.round((c.width-w)/2),Math.round((c.height-h)/2),w,h)}
 // Los dibujos cargados, agrupados: «lobo_lado_0» y «lobo_lado_1» son dos cuadros de «lobo_lado». Lo que el juego pide y aún no tiene PNG sale como «falta».
 const CAR={personajes:"Personajes",aliados:"Aliados",npcs:"Vecinos",retratos:"Retratos",monstruos:"Criaturas",fx:"Efectos",peces:"Peces",objetos:"Objetos",casas:"Casas",suelos:"Suelos",fondos:"Fondos"},PRE=[["maniqui_","personajes"],["capa_","personajes"],["pj_","personajes"],["retrato_","retratos"],["fx_","fx"],["pez_","peces"],["obj_","objetos"],["casa_","casas"],["suelo_","suelos"],["fondo_","fondos"]];
 function catSprites(){const carp={};for(const r of ARTE_LISTA)carp[r.split("/").pop().replace(/\.png$/,"")]=r.split("/")[0];
  const esp=Object.keys(ESPECIES),g={};for(const n of Object.keys(ARTE)){if(/^icono_|_hd$/.test(n)||!(n in ARTE))continue;const m=/^(.+)_([a-z]?)(\d+)$/.exec(n),k=m?m[1]+(m[2]?"_"+m[2]:""):n;(g[k]=g[k]||[]).push([m?+m[3]:0,n])}
  const l=Object.entries(g).map(([k,f])=>{f.sort((a,b)=>a[0]-b[0]);const n=f.map(x=>x[1]),c=carp[n[0]]||(PRE.find(p=>k.startsWith(p[0]))||[])[1]||(esp.some(e=>k.startsWith(e+"_"))?"monstruos":"npcs");return{k,nombre:k,cat:CAR[c]||c,ims:()=>n.map(x=>ARTE[x]),claves:n,anima:["personajes","npcs","monstruos","fx","aliados"].includes(c)&&n.length>1}});
  const falta=(cat,k,nombre,im,como)=>l.push({k,nombre,cat:CAR[cat],falta:1,claves:[k+".png"],ims:()=>im?[im()]:[],txt:como});
  for(const e of esp)if(!["frente","lado","quieto"].some(v=>ARTE[`${e}_${v}_0`]))falta("monstruos",e+"_frente_0",ESPECIES[e].nombre,()=>sprMon(e,0,0),ESPECIES[e].como?`Ahora se ve el dibujo de ${ESPECIES[ESPECIES[e].como].nombre}.`:"Ahora se ve el dibujo por código.");
  for(const[id,N]of Object.entries(NPCS)){if(!N.a)continue;const a=N.a.arte||id;if(!((a+"_frente_0")in ARTE))falta("npcs",a+"_frente_0",N.nombre,()=>spritePJ(N.a,"abajo",0),"Ahora se ve una figura del creador.");if(!ARTE[`retrato_${a}_34_neutral`])falta("retratos",`retrato_${a}_34_neutral`,N.nombre,null,"Ahora se ve el retrato por código.")}
  for(const p in PECES)if(!(("pez_"+p)in ARTE))falta("peces","pez_"+p,PECES[p].nombre,()=>dibujoPez(p),"Ahora se ve el dibujo por código.");
  for(const h in HAB)if(!(`fx_${h}_0`in ARTE))falta("fx",`fx_${h}_0`,HAB[h].nombre,null,FX_PARECIDO[h]?`Ahora se ve el más parecido (fx_${FX_PARECIDO[h]}) o el efecto provisional.`:"Ahora se ve el efecto provisional.");
  return l}
 function catIconos(){const l=[],usa=new Set(),pon=(cat,id,nombre,im,como)=>{const n="icono_"+id,ok=n in ARTE;usa.add(n);l.push({k:cat+n,nombre,cat,falta:!ok,claves:[n+(ok?"":".png")],ims:()=>[im()],txt:ok?"":como})};
  const cosa=(cat,id)=>{const it=itemBib(id);if(it&&!it.ranura){const k=icoK(it);pon(cat,id,it.nombre,()=>ICONO(OBJ[id]&&k===id&&!ARTE["icono_"+id]?OBJ[id].icono||id:k),`Ahora usa el icono «${OBJ[id]&&OBJ[id].icono||it.tipo}».`)}};
  for(const id in OBJ)cosa("Objetos",id);for(const id of bibMateriales())cosa("Materiales",id);
  for(const t in NOMBRE_PIEZA)pon("Equipo",t,NOMBRE_PIEZA[t][0],()=>ICONO(t),"Ahora se ve el dibujo por código.");
  for(const e in ESTILOS)if(!ESTILOS[e].retirado)pon("Estilos de equipo",e,ESTILOS[e].nombre,()=>ICONO(icoK({tipo:ESTILOS[e].tipo,estilo:e})),`Ahora usa el icono de ${ESTILOS[e].tipo}.`);
  for(const h in HAB)l.push({k:"hab"+h,nombre:HAB[h].nombre,cat:"Habilidades",claves:[h],ims:()=>[J.iconoHab(HAB[h])],txt:"Los iconos de habilidad se dibujan por código."});
  for(const n of Object.keys(ARTE))if(/^icono_/.test(n)&&!usa.has(n))l.push({k:n,nombre:n.slice(6).replace(/_/g," "),cat:"Interfaz y otros",claves:[n],ims:()=>[ARTE[n]]});
  return l}
 function galeria(id,hacer){let L=hacer(),v=null,n=0;const o=galeria[id]=galeria[id]||{cat:"",q:"",f:0,fondo:"cuadros",vel:8};
  panel(`<div class="gal"><div class="gal-izq"><div class="gal-f"><input id="gaQ" type="search" placeholder="Buscar" aria-label="Buscar" value="${esc(o.q)}"><select id="gaC" aria-label="Grupo"></select><label><input id="gaF" type="checkbox"${o.f?" checked":""}> Solo lo que falta</label></div><p class="nota" id="gaN" role="status"></p><div class="gal-l" id="gaL"></div></div>
   <div class="gal-v" id="gaV"><h2 id="gaT">Elige un dibujo</h2><div class="gal-g" id="gaG"></div><p class="nota" id="gaI"></p><div class="ad-op">${sel("gaB","Fondo",[["cuadros","Cuadros"],["oscuro","Oscuro"],["claro","Claro"],["pasto","Hierba"]],o.fondo)}${sel("gaS","Velocidad",[[4,"Lenta"],[8,"Normal"],[12,"Rápida"],[0,"Parada"]],o.vel)}</div><div class="gal-t" id="gaR"></div></div></div>`);
  const visibles=()=>L.filter(x=>(!o.cat||x.cat===o.cat)&&(!o.f||x.falta)&&(!o.q||`${x.nombre} ${x.claves[0]}`.toLowerCase().includes(o.q.toLowerCase())));
  const pinta=()=>{const l=visibles(),cats=[...new Set(L.map(x=>x.cat))];$("gaC").innerHTML=op([["",`Todos (${L.length})`],...cats.map(c=>[c,`${c} (${L.filter(x=>x.cat===c).length})`])],o.cat);
   $("gaN").textContent=`${l.length} a la vista · ${l.filter(x=>!x.falta).length} con dibujo · ${l.filter(x=>x.falta).length} sin dibujo propio`;
   $("gaL").innerHTML=l.map(x=>`<button data-k="${L.indexOf(x)}" class="${x.falta?"falta":""}" aria-pressed="${!!v&&v.k===x.k}"><canvas width="96" height="96"></canvas><span>${esc(x.nombre)}</span><small>${x.falta?"falta":x.claves.length>1?x.claves.length+" cuadros":"&nbsp;"}</small></button>`).join("")||'<p class="nota">Nada con ese nombre.</p>';
   $("gaL").querySelectorAll("canvas").forEach((c,i)=>{const im=l[i].ims()[0];if(im)encaja(c,im)})};
  const ver=x=>{v=x;n=0;const I=x.ims();$("gaT").textContent=x.nombre;$("gaI").innerHTML=`${x.falta?"Falta el archivo ":""}<b>${esc(x.claves[0])}</b>${x.claves.length>1?` a ${esc(x.claves.at(-1))}`:""}${I[0]?` · ${I[0].width}×${I[0].height} px`:""}${x.txt?`<br>${esc(x.txt)}`:""}`;
   $("gaR").replaceChildren(...(I.length>1?I.map(im=>{const c=document.createElement("canvas");c.width=c.height=72;encaja(c,im);return c}):[]));cuadro();$("gaL").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",L[+b.dataset.k]===x))};
  const cuadro=()=>{const g=$("gaG");g.className="gal-g f-"+o.fondo;if(!v)return;const I=v.ims();if(!I.length)return g.replaceChildren();const im=I[v.anima?n%I.length:0],c=g.querySelector("canvas")||document.createElement("canvas"),z=Math.max(1,Math.min(4,Math.floor(280/Math.max(im.width,im.height))));c.width=im.width*z;c.height=im.height*z;const q=c.getContext("2d");q.imageSmoothingEnabled=false;q.drawImage(im,0,0,c.width,c.height);if(!c.parentNode)g.replaceChildren(c)};
  $("gaL").onclick=e=>{const b=e.target.closest("[data-k]");if(b)ver(L[+b.dataset.k])};
  $("gaQ").oninput=e=>{o.q=e.target.value.trim();pinta()};$("gaC").onchange=e=>{o.cat=e.target.value;pinta()};$("gaF").onchange=e=>{o.f=e.target.checked?1:0;pinta()};$("gaB").onchange=e=>{o.fondo=e.target.value;cuadro()};
  let t;const ritmo=()=>{clearInterval(t);if(o.vel)t=setInterval(()=>{if(v&&v.anima){n++;cuadro()}},1000/o.vel)};$("gaS").onchange=e=>{o.vel=+e.target.value;ritmo()};
  ritmo();pinta();cuadro();const mia=turno;cierra=()=>clearInterval(t);
  Promise.resolve(window.ARTE_TARDE).then(()=>{if(mia===turno&&tab===id){L=hacer();if(v)v=L.find(x=>x.k===v.k)||null;pinta()}},()=>{})} // los dibujos llegan por partes

 // Fin de un combate de prueba: solo se cuenta qué pasó; no hay muerte, experiencia ni botín de verdad.
 function fin(C){const xp=C.enem.filter(m=>m.vida<=0&&!m.fuera).reduce((s,m)=>s+Math.round(3*Math.max(m.N,ESPECIES[m.esp].nivel)*RANGO[ESPECIES[m.esp].rango][2]),0),p=$("coRes");if(!p)return;
  p.textContent=`${{victoria:"Ganaste",derrota:"Caíste",huida:"Escapaste"}[C.fin]} en ${C.nTurno} ${C.nTurno===1?"turno":"turnos"}. Te quedan ${Math.max(0,Math.round(C.pj.vida))} de ${C.pj.vidaMax} de Vida.${C.fin==="victoria"?` En el juego darían ${xp} XP.`:""}`}
 montar();
 return{ir,fin,cfg,get tab(){return tab},get anim(){return anim},animando:()=>tab==="animaciones",menu(){anim&&anim.menu()},sinTeclas:()=>!(PESCA||FRAGUA||J.CB&&tab==="combate")}}
