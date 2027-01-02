// Mando (Xbox, PlayStation y otros que el navegador reconoce como «standard»). No cambia ninguna regla: camina e interactúa mandando las mismas teclas
// que el teclado, y en menús, creador, combate, pesca y forja mueve el foco de un botón a otro y los pulsa. Teclado, ratón y táctil siguen igual.
const MANDO_AYUDA=`<ul><li><b>Moverte:</b> palanca izquierda o cruceta. Con <b>B</b> (○) o <b>RT</b> (R2) apretado, corres.</li><li><b>Hablar, entrar o mirar:</b> A (✕).</li><li><b>Paneles:</b> X (□) Inventario, Y (△) Personaje, Ver (Share) Mapa. Con LB y RB (L1 y R1) pasas de un panel a otro.</li><li><b>Menú del juego:</b> Menú (Options).</li><li><b>Descansar:</b> pulsa la palanca derecha (R3). El descanso corto sale ya elegido: confirma con A.</li><li><b>Zoom:</b> LB y RB mientras caminas.</li><li><b>Botones que flotan sobre el mapa</b> (grupo, unirse a un combate): LT (L2) para ir a ellos y B para volver.</li><li><b>En ventanas y menús:</b> palanca o cruceta para elegir, A para pulsar, B para volver. La palanca derecha desplaza el texto. En la bolsa y el árbol el detalle sale al pasar por encima; en ellos y en las tiendas, A entra en las acciones de lo elegido y B vuelve. Y explica las palabras subrayadas y los estados, una por una.</li><li><b>Pescando:</b> con el pez picado, A clava. En la pelea, Y o arriba tira, X o izquierda suelta, A o abajo baja y B o derecha ladea; Menú abre «¿Cómo se juega?» y Ver deja la pesca.</li><li><b>En combate:</b> LB y RB pasan de página; LT y RT cambian de objetivo.</li><li><b>Pestañas:</b> LB y RB también las cambian en el creador y en las mesas de oficio.</li><li><b>Escribir:</b> pulsa A sobre un campo y sale un teclado en pantalla.</li></ul>`;
{
const $=id=>document.getElementById(id),B={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,VER:8,MENU:9,R3:11,ARR:12,ABA:13,IZQ:14,DER:15};
const FLECHA={arriba:"ArrowUp",abajo:"ArrowDown",izq:"ArrowLeft",der:"ArrowRight"},ELEGIBLE='button,a[href],input,select,textarea,summary,g.zona,[tabindex="0"],[data-art]';
// Bolsa, equipo y árbol: el detalle sigue al foco (su clic solo elige) y las acciones están en el panel de al lado.
const VER="[data-b],[data-r],.hoja-h",DETALLE="#detalle,.hoja-detalle";
const st=document.createElement("style");st.textContent=`body.mando :focus{outline:3px solid #f6e39a!important;outline-offset:2px;box-shadow:0 0 0 6px #0009}body.mando [data-art]:focus{outline-offset:-3px;box-shadow:none}body.mando .cr-ops input:focus+span{outline:3px solid #f6e39a;outline-offset:2px}body.mando g.zona:focus circle{stroke:#f6e39a;stroke-width:1.2}
#mandoAviso{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9998;background:#140e08f5;border:2px solid #d8b45a;border-radius:8px;padding:8px 14px;color:#f3e2b8;font:16px "Alegreya Sans",sans-serif;text-align:center;pointer-events:none;max-width:92vw}
body.mando .cine:not(:has(.cine-ok)) .cine-sig[hidden]{display:block!important;opacity:.55}
#mandoTec{position:fixed;inset:0;z-index:9000;background:#05080699;display:grid;place-items:center}#mandoTec>div{background:#241a10;border:2px solid #d8b45a;border-radius:10px;padding:14px;width:min(640px,94vw);max-height:90vh;overflow:auto}
#mandoTec output{display:block;min-height:42px;padding:8px 10px;margin-bottom:10px;background:#0e0a06;border:1px solid #6a5a30;border-radius:6px;color:#f4ecd0;font:20px "Alegreya Sans",sans-serif;overflow-wrap:anywhere;white-space:pre-wrap}#mandoTec .f{display:flex;gap:6px;margin-top:6px;justify-content:center}#mandoTec button{flex:1;min-height:44px;min-width:0;padding:4px}#mandoTec .l{display:grid;gap:6px}`;
document.head.append(st);

// ---------- qué hay en pantalla ----------
const visible=e=>e.checkVisibility({visibilityProperty:true})&&e.getClientRects().length>0;
// La capa que manda es la que está más arriba; sin ninguna, se camina por el mapa.
function capa(){let m=null,z=-1;for(const e of document.querySelectorAll("#mandoTec,#pausaRed,.activ,#capa,.cine,.carga,#escena,#titulo,#libro,#crear")){if(!visible(e)||e.classList.contains("fuera")||e.classList.contains("sale"))continue;const n=+getComputedStyle(e).zIndex||0;if(n>=z){z=n;m=e}}return m}
const flotantes=()=>[$("cbBar"),$("mjBtn"),$("pruebaSalir")].filter(e=>e&&visible(e));
const elegibles=raices=>raices.flatMap(r=>[...(r.matches(ELEGIBLE)?[r]:[]),...r.querySelectorAll(ELEGIBLE)]).filter(e=>!e.disabled&&visible(e)&&e.type!=="hidden");
// los botones de opción del creador son invisibles: su sitio es el de su etiqueta
const caja=e=>(/^(radio|checkbox)$/.test(e.type)&&e.closest("label")||e).getBoundingClientRect();
const clave=e=>[e.id,...Object.entries(e.dataset||{}).filter(([k])=>k!=="kw"&&k!=="tip").map(x=>x.join("=")),e.id||Object.keys(e.dataset).length?"":e.textContent].join("|");
let foco=null,enCapa=null,rect=null,firma="",sobreMapa=false,visto="",origen="",abierta=null;
const raicesDe=c=>c?c.id==="mandoTec"?[c]:[c,...flotantes().filter(e=>e.id==="cbBar")]:sobreMapa?flotantes():[];
const rueda=x=>x.scrollHeight>x.clientHeight+4&&/auto|scroll/.test(getComputedStyle(x).overflowY);
const lista=e=>{for(let x=e.parentElement;x;x=x.parentElement)if(rueda(x))return x;return null};
// Tiendas: se recorre artículo a artículo; el precio y la cantidad solo se alcanzan tras elegir uno.
const nombreArt=f=>f.querySelector("b").textContent.replace(/ ×\d+$/,""),filaArt=()=>abierta&&document.querySelector(`#modal [data-art="${abierta.art}"]`);
function articulos(l){const f=filaArt();if(f&&nombreArt(f)===abierta.nombre){const d=l.filter(e=>e!==f&&f.contains(e));if(d.length)return d}abierta=null;return l.filter(e=>!e.parentElement.closest("[data-art]"))}
// Solo mueve lo que el jugador puede desplazar: scrollIntoView movería también la escena de combate.
function acercar(e){for(let x=e.parentElement;x;x=x.parentElement)if(rueda(x)){const r=e.getBoundingClientRect(),q=x.getBoundingClientRect(),a=Math.max(0,q.top),b=Math.min(innerHeight,q.bottom);if(r.top<a+8)x.scrollTop-=a+8-r.top;else if(r.bottom>b-8)x.scrollTop+=r.bottom-b+8}}
function enfocar(e){if(foco&&foco.matches(VER)&&e.closest(DETALLE))origen=clave(foco);foco=e;if(e.tabIndex<0)e.setAttribute("tabindex","-1");e.focus({preventScroll:true});acercar(e.closest("label")||e);rect=caja(e);firma=clave(e);
 if(e.matches(VER)&&e.closest("#libro")){if(firma!==visto){visto=firma;e.click();const n=elegibles([$("libro")]).find(x=>clave(x)===visto);if(n&&n!==e)enfocar(n)}return}
 visto="";const t=e.closest("[data-tip]");if(t)ponerTip(escGlo(t.dataset.tip),t)}
// Muchas ventanas se vuelven a pintar tras cada pulsación: se busca el mismo botón, y si ya no está, el más cercano.
function asegurar(c){if(c!==enCapa)origen=visto=""; // el artículo abierto se conserva: el teclado de números es otra capa
 const pop=c&&c.id==="libro"&&c.querySelector(".mapa-pop"),todo=elegibles(pop?[pop]:raicesDe(c)),l=c&&c.id==="mandoTec"?todo:articulos(todo),menu=c&&c.id==="escena"&&c.querySelector(".esc-menu");
 if(!l.length||menu&&!l.some(e=>menu.contains(e))){foco=null;return[]} // mientras se anima un turno no hay nada que elegir
 const otra=c!==enCapa;enCapa=c;if(!otra&&foco&&l.includes(foco)){if(document.activeElement!==foco)foco.focus({preventScroll:true});return l}
 const a=document.activeElement;if(!otra&&foco&&!foco.isConnected&&l.includes(a)&&a.matches(".hoja-h")){enfocar(a);return l} // las flechas del teclado movieron la hoja del sauce (arbol.js): no se devuelve a la de antes
 const mismo=!otra&&l.find(e=>clave(e)===firma);if(mismo){enfocar(mismo);return l}
 if(c&&c.matches(".cine")){enfocar(l.find(e=>e.matches(".cine-ok"))||l.find(e=>e.matches(".cine-sig"))||l[0]);return l} // la selección se queda en Siguiente, no salta a Saltar
 if(!otra&&origen){ // se estaba en las acciones de un objeto u hoja: se sigue en ellas, o se vuelve a lo elegido
  const det=l.filter(e=>e.closest(DETALLE)),o=l.find(e=>clave(e)===origen);if(det.length){enfocar(det.find(e=>e.id==="tirarNo")||det[0]);return l}origen=visto="";if(o){enfocar(o);return l}}
 if(l.includes(a)&&a.id!=="cerrar"){enfocar(a);return l} // el que eligió el juego al abrir la ventana; en una charla no: sería «Despedirse»
 const zona=c&&[...c.querySelectorAll(".esc-menu,#contenido,.cr-pan:not([hidden]),#opc,#serv")].find(e=>visible(e)&&e.querySelector(ELEGIBLE)),z=zona?l.filter(e=>zona.contains(e)&&!/^Borrar/.test(e.textContent.trim())):[];
 if(!otra&&rect&&!(zona&&zona.matches(".esc-menu"))){const d=e=>{const r=caja(e);return Math.hypot(r.left-rect.left,r.top-rect.top)};enfocar(l.reduce((m,e)=>d(e)<d(m)?e:m))}
 else enfocar(z.find(e=>e.dataset.a==="atacar")||z.find(e=>e.matches(".sel")&&e.matches(VER))||z[0]||l[0]);return l}
function mover(d,l){if(!foco)return;const r=caja(foco),h=d==="izq"||d==="der",s=d==="der"||d==="abajo"?1:-1;let mejor=null,m=1/0;
 if(h&&foco.type==="range"){foco.value=+foco.value+s*5;foco.dispatchEvent(new Event("input",{bubbles:true}));return}
 if(foco.matches(".hoja-h")){const n=hojaVecina(foco,d);quitarTip();if(n)enfocar(n);else if(!h)desplazar(s*60);return} // en el sauce manda la rama (arbol.js)
 // Arriba y abajo dentro de un artículo elegido lo sueltan y pasan al siguiente: si no, la marca se quedaba atrás al seguir bajando.
 if(!h&&abierta){const fa=filaArt();if(fa&&fa.contains(foco)){abierta=null;enfocar(fa);return mover(d,asegurar(capa()))}}
 // Arriba y abajo recorren primero la lista en la que se está; de otra lista solo se alcanza lo que se ve.
 const mia=lista(foco),buscar=de=>{for(const e of de){if(e===foco)continue;const q=caja(e),x=lista(e);if(x&&!x.contains(foco)){const v=x.getBoundingClientRect();if(q.bottom<=v.top||q.top>=v.bottom)continue}const [a0,a1,b0,b1]=h?[r.left,r.right,q.left,q.right]:[r.top,r.bottom,q.top,q.bottom],[c0,c1,e0,e1]=h?[r.top,r.bottom,q.top,q.bottom]:[r.left,r.right,q.left,q.right];
  if((b0+b1-a0-a1)*s<=2||(s>0?b0-a1:a0-b1)<-Math.min(a1-a0,b1-b0)/2)continue; // no está de verdad a ese lado
  const lejos=Math.max(0,s>0?b0-a1:a0-b1),lado=Math.max(0,e0-c1,c0-e1),p=lejos+lado*(h?4:2)+Math.abs(e0+e1-c0-c1)*.05;if(p<m){m=p;mejor=e}}};
 if(!h&&mia)buscar(l.filter(e=>mia.contains(e)));if(!mejor)buscar(l);
 quitarTip();if(mejor)enfocar(mejor);else if(!h)desplazar(s*60)}
function desplazar(n){const c=capa();if(!c)return;let e=foco&&c.contains(foco)?foco.parentElement:null;while(e&&!rueda(e))e=c.contains(e.parentElement)?e.parentElement:null;e=e||[c,...c.querySelectorAll("*")].find(x=>visible(x)&&rueda(x));if(e)e.scrollTop+=n}

// ---------- teclado en pantalla y listas ----------
let tec=null; // {el, mayus} campo que se está escribiendo
function cerrarTec(){const e=tec&&tec.el;tec=null;const d=$("mandoTec");if(d)d.remove();if(e&&e.isConnected){enCapa=capa();enfocar(e)}}
function abrirTec(el){tec={el,mayus:!el.value};pintarTec()}
function pintarTec(){const{el,mayus}=tec;let d=$("mandoTec");if(!d){d=document.createElement("div");d.id="mandoTec";document.body.append(d)}
 if(el.tagName==="SELECT"){d.innerHTML='<div class="l"></div>';[...el.options].filter(o=>!o.disabled).forEach(o=>{const b=document.createElement("button");b.textContent=o.textContent;if(!o.selected)b.className="sec";b.onclick=()=>{const cambia=el.value!==o.value;el.value=o.value;cerrarTec();if(cambia){el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))}};d.firstChild.append(b)});return}
 const num=el.type==="number",filas=num?["123","456","789","0"]:["1234567890","qwertyuiop","asdfghjklñ","zxcvbnm.:-","áéíóúü,¿?!"],M=c=>mayus&&!num?c.toUpperCase():c;
 d.innerHTML=`<div><output></output>${filas.map(f=>`<div class="f">${[...f].map(c=>`<button class="sec" data-tl="${c}">${M(c)}</button>`).join("")}</div>`).join("")}<div class="f">${num?"":'<button data-tl="mayus">Mayúsculas (Y)</button><button data-tl="espacio">Espacio</button>'}<button data-tl="borrar">Borrar (X)</button><button data-tl="listo">Listo (B)</button></div></div>`;
 d.querySelector("output").textContent=el.value;d.querySelectorAll("[data-tl]").forEach(b=>b.onclick=()=>teclear(b.dataset.tl))}
function teclear(k){if(!tec)return;const{el}=tec;if(k==="listo")return cerrarTec();if(k==="mayus"){tec.mayus=!tec.mayus;return pintarTec()}
 const v=el.value;let n=k==="borrar"?[...v].slice(0,-1).join(""):v+(k==="espacio"?" ":tec.mayus&&el.type!=="number"?k.toUpperCase():k);
 if(el.maxLength>=0&&n.length>el.maxLength&&k!=="borrar")return;
 if(el.type==="number"&&n!==""){if(tec.nuevo===undefined&&k!=="borrar")n=k;if(el.max!==""&&+n>+el.max)n=el.max}tec.nuevo=1; // en un número, la primera cifra sustituye a lo que había
 el.value=n;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));
 if(!el.isConnected)return cerrarTec();if(k!=="borrar"&&tec.mayus&&el.type!=="number"){tec.mayus=false;pintarTec()}else $("mandoTec").querySelector("output").textContent=el.value}

// ---------- botones ----------
const tecla=(code,tipo="keydown",key=code)=>document.body.dispatchEvent(new KeyboardEvent(tipo,{code,key,bubbles:true,cancelable:true}));
function pulsar(e){
 if(e.matches("[data-art]")){const b=e.querySelector("[data-c],[data-v]");if(b){abierta={art:e.dataset.art,nombre:nombreArt(e)};enfocar(b)}return}
 if(e.matches(VER)&&e.closest("#libro")){const b=$("libro").querySelector("#detalle .botones button,.hoja-detalle button:not([disabled])");if(b)enfocar(b);return}if(e.type==="file"){aviso("Este botón abre una ventana de tu sistema: usa el ratón, o pega el texto de la partida.");return}
 if(e.matches("select,textarea,input:not([type=radio],[type=checkbox],[type=range],[type=button])"))return abrirTec(e);
 if(e.click)e.click();else e.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}))}
function atras(c){if(tec)return cerrarTec();
 {const v=c&&c.id==="libro"&&c.querySelector("#mapaCaja #ok,#mapaVolver");if(v)return v.click()} // en el mapa, B cierra la ventana del lugar
 const f=filaArt();if(c&&f){abierta=null;return enfocar(f)}
 if(c&&c.id==="libro"&&foco&&foco.closest(DETALLE)){const no=$("tirarNo");if(no)return no.click();const o=elegibles([c]).find(e=>clave(e)===origen||!origen&&e.matches(".sel")&&e.matches(VER));if(o){origen=visto="";return enfocar(o)}}if(!c){sobreMapa=false;if(foco)foco.blur();foco=null;return}
 if(c.matches(".cine"))return c.querySelector(".cine-saltar").click();if(c.id==="crear")return $("crMenu").click();if(c.id==="titulo")return;
 if(c.id==="capa"){const b=elegibles([$("modal")]).find(b=>/^(Volver|Cerrar|Cancelar|Salir$|Ahora no|Todavía no|Despedirse)/.test(b.textContent.trim()));if(b)return b.click()}
 if(c.id==="libro"&&!c.querySelector(".mloc"))return $("libroX").click();
 tecla("Escape")}
function objetivo(c,s){const l=[...c.querySelectorAll("#cbCartas .carta")];if(l.length>1)l[(l.findIndex(x=>x.classList.contains("sel"))+s+l.length)%l.length].click()}
function pestanas(c,s){if(c.id==="escena"){const p=c.querySelectorAll("#cbMenu [data-pag]")[s>0?1:0];if(p&&!p.disabled)p.click();return}
 const l=[...c.querySelectorAll("#libroTabs [data-p],.cr-tabs [data-t],#modal .pestanas [data-p]")].filter(visible),i=l.findIndex(b=>b.getAttribute("aria-selected")==="true");if(!l.length)return;l[(i+s+l.length)%l.length].click();enCapa=null;foco=null;if(document.activeElement)document.activeElement.blur()}
// Y en una ventana: enseña una por una las explicaciones que con el ratón salen al pasar por encima.
let nTip=-1,capaTip=null;function explicar(c){const l=[...c.querySelectorAll("[data-kw],[data-est],[data-td],[data-tip]")].filter(visible);if(capaTip!==c){capaTip=c;nTip=-1}if(!l.length)return;nTip=(nTip+1)%(l.length+1);if(nTip===l.length)return quitarTip();
 const q=l[nTip];acercar(q);ponerTip(q.dataset.tip?escGlo(q.dataset.tip):tipDe(q),q)}
// En la pelea de pesca cada dirección y cada botón es una acción: izquierda/X tirar (hacia el personaje), derecha/B soltar, abajo/A bajar, arriba/Y ladear.
const peleaPez=c=>!!c&&c.matches("#escena.pesca.duelo")&&!c.querySelector(".ayuda-juego"),DIR_PEZ={[B.Y]:"arriba",[B.X]:"izq",[B.A]:"abajo",[B.B]:"der"};
function boton(b,c,l){
 if(peleaPez(c)){if(DIR_PEZ[b])tecla(FLECHA[DIR_PEZ[b]]);if(b===B.MENU)tecla("KeyH");if(b===B.VER)tecla("Escape");return}
 if(tec&&(b===B.X||b===B.Y))return teclear(b===B.X?"borrar":"mayus");
 // Acciones en vivo (forja): cada botón de la ventana tiene su botón del mando y no hace falta mover el foco.
 const directo=c&&c.querySelector(`[data-mando="${b}"]`);if(directo)return directo.click();
 if(c||sobreMapa){
  if(b===B.A){if(c&&c.matches(".cine")){if(foco&&foco.matches(".cine-saltar"))return foco.click();const ok=c.querySelector(".cine-ok");return ok?ok.click():c.click()}return foco&&pulsar(foco)}
  if(b===B.B)return atras(c);if(!c)return b===B.LT?atras(c):0;
  if(b===B.MENU)return c.matches("#libro,#capa,#mandoTec")?atras(c):0;
  if(c.id==="libro"&&b===B.X)return $("libroX").click();
  if(b===B.Y)return explicar(c);if(b===B.LB||b===B.RB)return pestanas(c,b===B.RB?1:-1);
  if(b===B.LT||b===B.RT)objetivo(c,b===B.RT?1:-1);return}
 if(b===B.A)tecla("KeyE");if(b===B.X)tecla("KeyI");if(b===B.Y)tecla("KeyC");if(b===B.VER)tecla("KeyM");if(b===B.MENU)tecla("Escape");if(b===B.R3)tecla("KeyZ");
 if(b===B.LB)tecla("Minus","keydown","-");if(b===B.RB)tecla("Equal","keydown","+");if(b===B.LT&&flotantes().length){sobreMapa=true;enCapa=null}}

// ---------- lectura del mando ----------
let avisoT;function aviso(t){let a=$("mandoAviso");if(!a){a=document.createElement("div");a.id="mandoAviso";a.setAttribute("role","status");document.body.append(a)}a.textContent=t;clearTimeout(avisoT);avisoT=setTimeout(()=>a.remove(),6000)}
let antes=[],dir=null,repite=0,camina=null,corre=false,tCamina=0,tAntes=0,capaAntes=null,fuera=false,mandoDe=-1;
const eje=(x,y,u)=>Math.hypot(x,y)<u?null:Math.abs(x)>Math.abs(y)?x>0?"der":"izq":y>0?"abajo":"arriba";
function parar(){if(camina)tecla(FLECHA[camina],"keyup");if(corre)tecla("ShiftLeft","keyup","Shift");camina=null;corre=false}
// Dos ventanas del juego en el mismo equipo: el mando solo mueve la que está delante.
addEventListener("blur",()=>{fuera=true;parar()});addEventListener("focus",()=>fuera=false);
function activo(si){if(document.body.classList.contains("mando")!==si){document.body.classList.toggle("mando",si);if(!si)quitarTip()}}
["pointermove","pointerdown"].forEach(t=>addEventListener(t,e=>{if(e.isTrusted&&(t==="pointerdown"||e.movementX||e.movementY))activo(false)},true));
function paso(t){requestAnimationFrame(paso);const dt=Math.min(.1,(t-tAntes)/1000);tAntes=t;let l;try{l=[...navigator.getGamepads()].filter(g=>g&&g.connected)}catch(e){return}
 if(!l.length||fuera){if(antes.length){antes=[];dir=null;parar()}return}
 // con varios conectados manda el último que se tocó
 const g=l.find(g=>g.index!==mandoDe&&g.buttons.some(b=>b.pressed))||l.find(g=>g.index===mandoDe)||l[0];if(g.index!==mandoDe){mandoDe=g.index;antes=[]}
 const P=g.buttons.map(b=>b.pressed||b.value>.5),[x=0,y=0,,ry=0]=g.axes,cruz=P[B.ARR]?"arriba":P[B.ABA]?"abajo":P[B.IZQ]?"izq":P[B.DER]?"der":null,d=cruz||eje(x,y,dir?.35:.5);
 const nuevos=P.map((p,i)=>p&&!antes[i]?i:-1).filter(i=>i>=0);antes=P;if(d||nuevos.length||Math.abs(ry)>.25)activo(true);
 if(!document.body.classList.contains("mando"))return;
 let c=capa();if(c!==capaAntes){capaAntes=c;quitarTip()}if(c)sobreMapa=false;else if(sobreMapa&&!flotantes().length){sobreMapa=false;foco=null}
 if(tec&&!tec.el.isConnected)cerrarTec();
 if(peleaPez(c)){parar();if(d&&d!==dir)tecla(FLECHA[d])}
 else if(c&&c.querySelector("#mapaCaja #mloc")){parar();asegurar(c); // el mapa de la comarca: la palanca y la cruceta lo desplazan (explora-mapa.js)
  const[,,rx=0]=g.axes,u=v=>Math.abs(v)>.2?v:0,cx={izq:-1,der:1}[cruz]||0,cy={arriba:-1,abajo:1}[cruz]||0;exploraMover((cx||u(x)||u(rx))*700*dt,(cy||u(y)||u(ry))*700*dt)}
 else if(c||sobreMapa){parar();const li=asegurar(c);
  if(d&&(d!==dir||t>repite)){repite=t+(d!==dir?380:120);mover(d,li)}
  if(Math.abs(ry)>.25)desplazar(ry*900*dt)}
 else if(!$("juego").hidden){abierta=null;enCapa=null;foco=null;if(document.activeElement&&document.activeElement.matches("button"))document.activeElement.blur();
  const co=P[B.B]||P[B.RT];
  // se repite como una tecla apretada, porque el juego olvida las teclas al cerrar una ventana o cambiar de zona
  if(d!==camina||co!==corre||t-tCamina>90){tCamina=t;if(camina&&d!==camina)tecla(FLECHA[camina],"keyup");if(corre&&!co)tecla("ShiftLeft","keyup","Shift");if(co)tecla("ShiftLeft","keydown","Shift");if(d)tecla(FLECHA[d]);camina=d;corre=co}}
 dir=d;for(const b of nuevos){c=capa();boton(b,c);if(c!==capa())break}}
requestAnimationFrame(paso);
addEventListener("gamepadconnected",e=>aviso(e.gamepad.mapping==="standard"?"Mando conectado. Los botones están en Controles.":"Mando conectado, pero el sistema no lo reconoce del todo: puede que algún botón esté cambiado."));
addEventListener("gamepaddisconnected",()=>{parar();aviso("Mando desconectado. Puedes seguir con el teclado o el ratón.")});
}
