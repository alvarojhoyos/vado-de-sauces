// ayuda.js — pantalla fija de ayuda para las ventanas en vivo (forja y pesca): qué se ve y qué se puede hacer. Se carga antes de fragua.js y pesca.js.
// pantallaAyuda(ventana, {titulo, intro, tarjetas:[{nombre, texto, tecla, dibuja(ctx, ancho, alto)}], nota, boton}, alCerrar) → {cerrar()}
// La ventana que la abre se queda quieta mientras tanto y maneja sus teclas. botonAyuda(abrir) crea el «?» para volver a consultarla.
if(typeof document!=="undefined"){const st=document.createElement("style");st.textContent=`.ayuda-juego{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:#0a0704d9;overflow:auto;padding:12px}
.ayuda-juego>div{width:min(940px,100%);max-height:100%;overflow:auto;background:linear-gradient(#3e2a18,#24180c);border:3px solid #8a6a2a;border-radius:10px;padding:14px 18px;color:#f3e2b8;text-align:center;font-size:clamp(13px,1.2vw,16px)}
.ayuda-juego h3{margin:0 0 4px;font:700 1.6em "Cinzel";color:#f6e39a}.ayuda-juego p{margin:4px 0}
.ayuda-tarjetas{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:10px 0}
.ayuda-tarjetas article{background:#1a1209;border:2px solid #6a4a2c;border-radius:8px;padding:8px}.ayuda-tarjetas canvas{width:100%;height:auto;image-rendering:pixelated;background:#2a221e;border-radius:5px}
.ayuda-tarjetas h4{margin:6px 0 2px;font:700 1.05em "Cinzel";color:#f6e39a}.ayuda-juego .ayuda-cerrar{min-width:220px;margin-top:8px}
.ayuda-abrir{position:absolute;top:12px;right:150px;z-index:3}`;document.head.append(st)}
function pantallaAyuda(ventana,o,alCerrar){const d=document.createElement("div");d.className="ayuda-juego";d.setAttribute("role","dialog");d.setAttribute("aria-label",o.titulo);
 d.innerHTML=`<div><h3>${o.titulo}</h3><p>${o.intro||""}</p><section class="ayuda-tarjetas">${o.tarjetas.map(t=>`<article><canvas width="220" height="120"></canvas><h4>${t.nombre}${t.tecla?` <kbd>${t.tecla}</kbd>`:""}</h4><p>${t.texto}</p></article>`).join("")}</section><p>${o.nota||""}</p><button class="ayuda-cerrar" data-mando="0">${o.boton||"Entendido"}</button></div>`;
 ventana.prepend(d); // primero en la ventana: el botón A del mando lo encuentra antes que las acciones de debajo
 d.querySelectorAll("canvas").forEach((c,i)=>{const x=c.getContext("2d");x.imageSmoothingEnabled=false;if(o.tarjetas[i].dibuja)o.tarjetas[i].dibuja(x,c.width,c.height)});
 const cerrar=()=>{if(!d.isConnected)return;d.remove();if(alCerrar)alCerrar()},b=d.querySelector(".ayuda-cerrar");b.onclick=cerrar;b.focus({preventScroll:true});return{cerrar}}
function botonAyuda(abrir){const b=document.createElement("button");b.className="sec ayuda-abrir";b.innerHTML="¿Cómo se juega? <kbd>H</kbd>";b.dataset.mando=9;b.onclick=abrir;return b}
