// Probador de animaciones de combate (22-12-2026): se abre desde el título del prototipo web.
// Usa la escena, el motor y los dibujos de verdad: lo que se ve aquí es lo que se ve en una pelea. Trabaja con un personaje de prueba, nunca guarda y al salir recarga la página.
// J = lo que el bloque del juego (index.html) le presta: iniciarCombate, reproducir, fondoEscena, actorEnem, pintarYo, pintarCartas, info, ponMapa, CB, E.
function crearProbador(J,aspecto){
 const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const GRUPOS_EXTRA={talento:"Talentos",raza:"Razas",codice:"Códices"},ARMAS=[["espada","Espada"],["hacha","Hacha"],["maza","Maza"],["lanza","Lanza"],["daga","Daga"],["arco","Arco"],["baculo","Báculo"],["laud","Laúd"],["no","Puños"]];
 // ---- la lista: básicos, habilidades de clase, talentos, razas, códices y monstruos ----
 const L=[...ARMAS.map(([a,n])=>({k:"bas_"+a,g:"Ataques básicos",n:"Ataque: "+n,arma:a,acc:{tipo:"atacar"},fx:fxArma(a,TIPO_ARMA[a])})),
  {k:"bas_def",g:"Ataques básicos",n:"Defender",acc:{tipo:"defender"},fx:"com_guardia"},{k:"bas_poc",g:"Ataques básicos",n:"Beber una tisana",acc:{tipo:"objeto",id:"pocion_menor"},fx:"com_curarse"},
  ...Object.entries(HAB).map(([id,h])=>({k:id,g:CLASES[h.c]?CLASES[h.c].nombre:GRUPOS_EXTRA[h.c]||"Otras",n:h.nombre,sub:h.sub||"",h,acc:{tipo:"hab",id},fx:id})),
  ...Object.keys(FICHA).flatMap(esp=>{const F=FICHA[esp],m=(n,h)=>({k:esp+"_"+n,g:"Monstruos",n,sub:ESPECIES[esp].nombre,esp,mh:h,fx:h.nombre==="Furia"?"com_animo":h.info?"":fxMon(h,esp)});
   return[m("Ataque",{nombre:"Ataque",t:F.base,basico:1}),...F.habs.filter(h=>h.nombre!=="Petrificada").map(h=>m(h.nombre,h)),...(F.grito?[m("Grito de banda",{nombre:"Grito de banda",info:1})]:[])]})];
 // Cuerpos con gestos ya dibujados (gestos.js): se prueban con el maniquí calvo, aunque falten sus peinados.
 const CUERPOS=Object.keys(typeof GESTOS==="undefined"?{}:GESTOS),RAZA_C={mediano:"humano",halfling:"mediano"},deCuerpo=k=>{const[g,c]=k.split("_");return{...aspecto,genero:g==="f"?"femenino":"masculino",raza:RAZA_C[c]||c,pelo:"rapado",barba:"no",rostro:"ovalado"}};
 const GR=[...new Set(L.map(a=>a.g))],est={a:L.find(a=>a.k==="tajo")||L[0],esp:"jabali",n:1,res:"acierta",ocupado:0,cuerpo:CUERPOS[0]||""};
 const hay=id=>!!id&&[0,1,2,3,4,5].every(i=>ARTE[`fx_${id}_${i}`]),conDibujo=a=>hay(a.fx);
 // ---- quién pelea: personaje de la clase de la habilidad, con el arma que exige ----
 function personaje(){const a=est.a,h=a.h||{},clase=CLASES[h.c]?h.c:h.g==="mana"?"mago":"guerrero",pj=migrarPJ(crearPersonaje({nombre:"Prueba",raza:"humano",clase,talento:"",aspecto:est.cuerpo?deCuerpo(est.cuerpo):aspecto,personalidad:"",rasgos:[],azar:["vit","vit","vit"]}));
  const r=a.arma||(REQ_ARMA[a.k]||h.req||[])[0],arma={"@filo":"espada","@punos":"no","@dosmanos":"lanza"}[r]||r,at=CLASES[clase].ataca;
  if(r==="@escudo"){pj.equipo.arma=pieza("espada",1,"Común",at);pj.equipo.secundaria=pieza("redondo",1,"Común",at)}
  else if(arma){delete pj.equipo.arma;if(arma!=="no")pj.equipo.arma=pieza(arma,1,"Común",at);if(arma==="no"||DOS_MANOS.includes(arma))delete pj.equipo.secundaria}
  if(h.c==="talento"||h.c==="raza"||h.c==="codice"||h.sub||h.n)pj.hab[a.k]=1;
  pj.inventario=[consumible("pocion_menor",1)];return pj}
 // Vuelve a poner la escena como al principio. tope = Vida de todos: se ve bajar la barra sin que nadie caiga.
 function reponer(tope=300){const C=J.CB,a=est.a,pj=personaje(),P=combatientePJ(pj),mon=a.esp,mh=a.mh||{};J.E.pj=pj;
  P.vidaMax=tope;P.vida=Math.round(tope*.6);P.manaMax=P.mana=Math.max(P.manaMax,99);P.eneMax=P.ene=Math.max(P.eneMax,99);if(a.esp)P.vida=tope;
  const jefe=e=>ESPECIES[e].jefe,n=mon||jefe(est.esp)?1:est.n;
  C.enem=Array.from({length:n},()=>{const m=crearMonstruo(mon||est.esp);m.mods=[];m.vidaMax=tope;m.vida=mon?Math.round(tope*(mh.info?.4:mh.cura?.55:1)):tope;if(!mh.info)m.llamo=m.furia=m.grito=1;return m});
  const crit=est.res==="critico"?1e4:-1e4;for(const c of[P,...C.enem])c.rz={...c.rz,crit}; // el crítico se elige, no se sortea
  if(est.res==="falla")for(const c of[P,...C.enem])c.a.des=1; // para que hasta el más certero pueda fallar
  C.pj=P;C.pjBase=pj.atr;C.rangos=pj.hab;C.clase=pj.clase;C.inv=pj.inventario;C.diferido=[];C.fin=C.foto=null;if(!C.enem[C.sel])C.sel=0;
  C.act=[{c:P,img:spritePJ(aspectoPJ(pj),"der",0),x:150,y:262,s:1.5,dx:0,dy:0,a:1,fl:0}];C.enem.forEach((m,i)=>C.act.push(J.actorEnem(C,m,i,0)));C.fx=[];return C}
 // Resuelve la acción con el motor y devuelve sus sucesos, igual que ronda() pero solo con quien la usa.
 function sucesos(C){const a=est.a,ev=[],foto=J.fotoC,log=(txt,x={})=>ev.push({txt,...x,snap:{p:foto(C.pj),e:C.enem.map(foto)}}),dado=est.res==="falla"?.999:.01;
  if(!a.esp){accionPJ(C,{...a.acc,obj:C.sel},log,()=>dado);return ev}
  const F=FICHA[a.esp],habs=F.habs,h=a.mh,cola=[h.basico||h.apoyo?.01:.6];if(!h.info)F.habs=h.basico?[]:[h];
  try{accionMonstruo(C,C.enem[0],log,()=>cola.length?cola.shift():dado)}finally{F.habs=habs}return ev}
 function preparar(){let C,ev;for(const tope of[300,3000,30000]){C=reponer(tope);const antes=C.enem.map(J.fotoC),yo=J.fotoC(C.pj),n=C.enem.length;ev=sucesos(C);if(C.pj.vida>0&&C.enem.every(m=>m.vida>0)){C.foto={p:yo,e:antes.concat(C.enem.slice(n).map(J.fotoC))};break}}return[C,ev]}
 async function usar(){if(est.ocupado)return;est.ocupado=1;const[C,ev]=preparar();C.ocupado=1;pintarBoton();$("cbLog").innerHTML="";J.pintarYo();J.pintarCartas();
  try{for(const x of ev)await J.reproducir(C,x);while(C.fx.length||C.tw.length)await new Promise(requestAnimationFrame);await new Promise(r=>setTimeout(r,350))}finally{est.ocupado=0;mostrar()}}
 function mostrar(){const C=reponer();C.ocupado=0;J.pintarYo();J.pintarCartas();pintarBoton()}
 // ---- pantalla ----
 function descripcion(){const a=est.a,h=a.h,d=conDibujo(a);let t=a.g==="Monstruos"?a.mh.d||(a.mh.basico?"Su ataque normal.":a.mh.p?`Golpe de Poder ${a.mh.p}${a.mh.est?", puede causar "+a.mh.est[0]:""}.`:a.mh.est?`Causa ${a.mh.est[0]}.`:""):h?habDesc(h,baseDe(J.E.pj))+".":"";
  return`<h4>${esc(a.n)}${a.sub?` · ${esc(a.sub)}`:""}</h4><p>${esc(t)}</p><p class="nota">${!a.fx?"No lleva dibujo propio: solo llegan refuerzos.":d?`Dibujo: fx_${a.fx}_0 a _5.`:`Falta el dibujo (fx_${a.fx}_0 a _5): se ve ${hay(FX_PARECIDO[a.fx])?`el más parecido (fx_${FX_PARECIDO[a.fx]})`:"el efecto provisional"}.`}${gesto(a)}</p>`}
 function gesto(a){if(a.esp)return"";const o=aspectoPJ(J.E.pj),g=gestoDe(a.fx,o.arma);return g?` Gesto del cuerpo: ${g}${gestoPJ(o,g)?"":" (este cuerpo aún no lo tiene)"}.`:""}
 function pintarBoton(){const m=$("cbMenu");if(!m)return;m.innerHTML=`<button id="prUsar"${est.ocupado?" disabled":""}>▶ Usar</button>`;$("prUsar").onclick=usar;J.info(descripcion())}
 const visibles=()=>{const g=$("prGrupo").value,q=$("prBusca").value.trim().toLowerCase();return L.filter(a=>(!g||a.g===g)&&(!q||(a.n+" "+a.sub+" "+a.g).toLowerCase().includes(q)))};
 function lista(){const l=visibles();$("prCuenta").textContent=`${l.length} de ${L.length} · ${l.filter(conDibujo).length} con dibujo`;
  $("prLista").innerHTML=l.map(a=>`<button data-k="${L.indexOf(a)}" aria-pressed="${a===est.a}"><b>${esc(a.n)}</b><small>${esc(a.sub||a.g)}${conDibujo(a)?' · <i>con dibujo</i>':""}</small></button>`).join("")||'<p class="nota">Nada con ese nombre.</p>'}
 const st=document.createElement("style");st.textContent=`#probador{position:fixed;inset:0;z-index:40;background:#0b0f0d;color:#f4ecd0;display:grid;grid-template-columns:300px minmax(0,1fr);gap:12px;padding:12px;font:16px "Alegreya Sans",sans-serif}
#probador .pr-izq{display:flex;flex-direction:column;gap:8px;min-height:0}#probador h2{margin:0;font:700 24px "Pixelify Sans",sans-serif;color:#f6e39a}#probador .nota{margin:0;color:#b9c9b4;font-size:14px}
#probador input,#probador select{font:inherit;min-height:44px;width:100%;box-sizing:border-box;padding:0 10px;background:#1c2620;color:#f4ecd0;border:1px solid #6a5a30;border-radius:6px}
#prLista{flex:1;min-height:0;overflow:auto;display:grid;gap:4px;align-content:start}#prLista button{display:grid;justify-items:start;text-align:left;min-height:44px;padding:5px 10px;background:#1c2620;border:1px solid #35443a;color:#f4ecd0;border-radius:6px;box-shadow:none;transform:none}#prLista button:hover{border-color:#b9a050}#prLista button[aria-pressed=true]{background:#4a3a18;border-color:#f6d860}#prLista small{color:#b9c9b4;font:14px "Alegreya Sans",sans-serif}#prLista i{color:#8fe08a;font-style:normal}
#probador .pr-der{display:flex;flex-direction:column;gap:10px;min-width:0;min-height:0}#probador .pr-op{display:grid;grid-template-columns:repeat(5,minmax(0,1fr)) auto;gap:8px;align-items:end}#probador label{display:grid;gap:3px;font-size:14px;color:#b9c9b4}#probador .pr-op button{min-height:44px}
#prEscena{flex:1;min-height:0;display:grid;place-items:start center;container-type:size}#prEscena #escena{position:static;width:100%;height:100%;background:none;place-items:start center}#prEscena .esc-caja{width:min(100cqw,177.7cqh)}#prEscena .esc-titulo{display:none}#prUsar{grid-column:1/-1;font-size:clamp(18px,2vw,28px);min-height:48px}
@media(max-width:900px){#probador{grid-template-columns:minmax(0,1fr);overflow:auto;align-content:start}#probador .pr-der{order:-1}#probador .pr-op{grid-template-columns:1fr 1fr}#prLista{max-height:50vh}#prEscena{container-type:inline-size;flex:none}#prEscena{padding-bottom:250px}#prEscena .esc-caja{width:100cqw;overflow:visible}#prEscena .esc-pie{position:absolute;top:100%;bottom:auto;height:240px;box-sizing:border-box;grid-template-columns:1fr 1fr;grid-template-rows:minmax(0,1fr) auto;gap:8px;padding:8px 0;background:none}#prEscena .esc-menu{grid-column:1/-1}#prEscena .esc-banda{display:none}#probador .pr-der{overflow-x:clip}#prEscena .esc-yo .mini{min-width:0}}`;
 document.head.append(st);
 const d=document.createElement("div");d.id="probador";const op=l=>l.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join("");
 const FONDOS=[["plaza","Pueblo"],["ribera","Ribera"],["bosque","Bosque"],["faldas","Faldas"],["mina","Mina"]];
 d.innerHTML=`<div class="pr-izq"><h2>Probar animaciones</h2><input id="prBusca" type="search" placeholder="Buscar ataque" aria-label="Buscar ataque"><select id="prGrupo" aria-label="Grupo">${op([["","Todos los grupos"],...GR.map(g=>[g,g])])}</select><p class="nota" id="prCuenta"></p><div id="prLista"></div></div>
  <div class="pr-der"><div class="pr-op"><label>Enemigo<select id="prEsp">${op(Object.keys(FICHA).map(e=>[e,ESPECIES[e].nombre]).sort((a,b)=>a[1].localeCompare(b[1])))}</select></label><label>Cuántos<select id="prN">${op([[1,"1"],[2,"2"],[3,"3"]])}</select></label><label>Resultado<select id="prRes">${op([["acierta","Acierta"],["critico","Crítico"],["falla","Falla"]])}</select></label><label>Fondo<select id="prFondo">${op(FONDOS)}</select></label><label>Cuerpo<select id="prCuerpo">${op([...CUERPOS.map(k=>[k,`Maniquí ${k.replace("_"," ")}`]),["","Tu personaje"]])}</select></label><button id="prSalir" class="sec">Salir</button></div><div id="prEscena"></div></div>`;
 document.body.append(d);
 $("prLista").onclick=e=>{const b=e.target.closest("[data-k]");if(!b||est.ocupado)return;est.a=L[+b.dataset.k];$("prLista").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));mostrar()};
 $("prBusca").oninput=$("prGrupo").onchange=lista;$("prEsp").value=est.esp;
 const cambia=f=>e=>{f(e.target.value);if(!est.ocupado&&J.CB)mostrar()};
 $("prEsp").onchange=cambia(v=>est.esp=v);$("prN").onchange=cambia(v=>est.n=+v);$("prRes").onchange=cambia(v=>est.res=v);
 $("prCuerpo").onchange=cambia(v=>est.cuerpo=v);
 $("prFondo").onchange=e=>{const v=e.target.value;J.ponMapa({nombre:"Prueba",zona:v==="plaza"?"pueblo":v});J.CB.fondo=J.fondoEscena(false)};
 $("prSalir").onclick=()=>location.reload();
 lista();Promise.resolve(window.ARTE_TARDE).then(lista,()=>{}); // los dibujos llegan por partes
 J.E.pj=personaje();J.ponMapa({nombre:"Prueba",zona:"pueblo"});
 return{abrir(){J.iniciarCombate({tipo:"mon",esp:est.esp,id:"prueba",x:0,y:0,n:1});$("prEscena").append(J.CB.dom)},menu(){if(!est.ocupado)pintarBoton()},usar,L,est,preparar}}
