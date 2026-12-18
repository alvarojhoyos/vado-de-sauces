// Parte 3: la IA máster. Conector de modelo + canon que ve la IA + llamada y validación (contrato v1.2).
// Para añadir otro modelo (GPT, Gemini, local): otra función en MODELOS con la firma (sistema, usuario) => Promise<texto>.
let _sample;
function iaSample(){if(!_sample)_sample=(window.claude&&window.claude.use?window.claude.use("sample"):Promise.resolve(null)).catch(()=>null).then(s=>{if(!s)setTimeout(()=>{_sample=undefined},1000);return s});return _sample} // si da null se vuelve a preguntar después
const MODELOS={
 claude:async(sistema,usuario,max)=>{const s=await iaSample();if(!s)throw{code:"sin_ia"};
  const r=await s([{role:"user",content:sistema+"\n\n# Entrada (responde solo el JSON de salida)\n"+usuario}],{cache:false,modelTier:"default"});anotarUso(sistema.length+usuario.length,(r.text||"").length);return r.text}};
// Uso de IA (estimado: unos 3,5 caracteres por token en español). Ventana de 5 h, como el límite del plan.
// atajo: el límite real del plan no se puede leer desde la página; USO_REF es una referencia aproximada.
const USO_K="vado_uso_ia",USO_REF=40,USO_VENT=5*3600e3;
function usoIA(){try{return(JSON.parse(localStorage.getItem(USO_K))||[]).filter(x=>Date.now()-x.t<USO_VENT)}catch(e){return[]}}
function anotarUso(inC,outC){const l=usoIA();l.push({t:Date.now(),i:Math.round(inC/3.5),o:Math.round(outC/3.5)});try{localStorage.setItem(USO_K,JSON.stringify(l))}catch(e){}}
function usoHTML(){const l=usoIA(),n=l.length,tok=l.reduce((a,x)=>a+x.i+x.o,0),p=Math.min(100,100*n/USO_REF);
 return`<div class="uso" title="Estimación: el límite real depende de tu plan de Claude."><span>Uso de IA, últimas 5 h: <b>${n}</b> llamada${n===1?"":"s"} · ~${(tok/1000).toFixed(tok<10000?1:0)} mil tokens</span><span class="ub"><i style="width:${p}%;background:${p<60?"#7bc86c":p<85?"#e0b040":"#d0583a"}"></i></span></div>`}
// Conectores con la clave propia del jugador (versión web, fuera de Claude). La clave se guarda solo en este navegador.
// gratis: sin pagar ni poner tarjeta. auto: lista de modelos preferidos (el primero que exista y tenga cupo gratis); la palabra "lite"/"instant" = consume menos.
const IA_K="vado_ia",PROV={
 gemini:{nombre:"Gemini de Google (gratis)",gratis:1,web:"https://aistudio.google.com/apikey",lista:"https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000",
  auto:[/^gemini-flash-lite-latest$/,/^gemini-[\d.]+-flash-lite$/,/^gemini-flash-latest$/,/^gemini-[\d.]+-flash$/],
  pasos:["Entra a <a href='https://aistudio.google.com/apikey' target='_blank' rel='noopener'>aistudio.google.com/apikey</a> con tu cuenta de Google (la de Gmail sirve).","Acepta las condiciones si te las pide y pulsa <b>Create API key</b> (Crear clave de API).","Copia la clave (empieza por <code>AIza</code>) y pégala aquí abajo. Pulsa <b>Probar</b> y luego <b>Guardar</b>."],
  aviso:"Gratis y sin tarjeta, con un límite diario de mensajes que alcanza para jugar. En el plan gratis, Google puede usar lo que escribes para mejorar sus productos."},
 groq:{nombre:"Groq (gratis)",gratis:1,web:"https://console.groq.com/keys",lista:"https://api.groq.com/openai/v1/models",
  auto:["openai/gpt-oss-120b","llama-3.3-70b-versatile","openai/gpt-oss-20b","llama-3.1-8b-instant"],
  pasos:["Entra a <a href='https://console.groq.com/keys' target='_blank' rel='noopener'>console.groq.com/keys</a> y crea una cuenta (puedes entrar con Google).","Pulsa <b>Create API Key</b>, ponle cualquier nombre y confirma.","Copia la clave (empieza por <code>gsk_</code>) y pégala aquí abajo. Solo se muestra una vez."],
  aviso:"Gratis y sin tarjeta, con un límite por minuto y por día. Es un buen respaldo si Gemini llega a su límite."},
 claude:{nombre:"Claude dentro de claude.ai (sin clave)",gratis:1,aviso:"Solo funciona si abres el juego dentro de claude.ai con tu propia cuenta. Usa el límite de tu plan de Claude, también el gratis."},
 anthropic:{nombre:"Claude con clave (de pago)",modelo:"claude-haiku-5-5",web:"https://platform.claude.com/settings/keys",
  pasos:["Entra a <a href='https://platform.claude.com/settings/keys' target='_blank' rel='noopener'>platform.claude.com</a> y crea una cuenta.","Ve a <b>API keys</b> y pulsa <b>Create key</b>.","Copia la clave (empieza por <code>sk-ant-</code>) y pégala aquí abajo."],
  aviso:"No es gratis: la suscripción de Claude no incluye la API. Las cuentas nuevas suelen traer un pequeño saldo de prueba y luego se paga por uso."},
 openai:{nombre:"ChatGPT con clave (de pago)",modelo:"gpt-6-luna",web:"https://platform.openai.com/api-keys",
  pasos:["Entra a <a href='https://platform.openai.com/api-keys' target='_blank' rel='noopener'>platform.openai.com/api-keys</a>.","Pulsa <b>Create new secret key</b>.","Copia la clave (empieza por <code>sk-</code>) y pégala aquí abajo."],
  aviso:"No es gratis: la API de OpenAI no tiene plan gratis y la suscripción a ChatGPT no la incluye. Hay que poner saldo."},
 local:{nombre:"Modelo en tu computador (gratis, avanzado)",gratis:1,modelo:"llama3.2",url:"http://localhost:11434/v1",
  pasos:["Instala <a href='https://ollama.com' target='_blank' rel='noopener'>Ollama</a> en tu computador y descarga un modelo (por ejemplo llama3.2).","Permite esta página con la variable OLLAMA_ORIGINS y deja Ollama abierto.","No necesita clave. Solo funciona en ese computador, no en el celular."],
  aviso:"Gratis y privado, pero necesita un computador potente."}};
function iaCfg(){let c={};try{c=JSON.parse(localStorage.getItem(IA_K))||{}}catch(e){}
 if(!PROV[c.prov])c.prov=window.claude&&window.claude.use?"claude":"gemini";return c}
function iaGuardar(c){try{localStorage.setItem(IA_K,JSON.stringify(c))}catch(e){}}
async function pedirJSON(url,op){let r;try{r=await fetch(url,op)}catch(e){throw{code:"sin_red"}}
 if(r.status===401||r.status===403)throw{code:"clave_mala"};if(r.status===429){const t=await r.text().catch(()=>"");throw{code:/limit\W{0,3}0\b|free.?tier/i.test(t)?"sin_cupo":"rate_limited"}}if(r.status===404)throw{code:"modelo_malo"};if(!r.ok){const t=await r.text().catch(()=>"");throw{code:/api.?key/i.test(t)?"clave_mala":"upstream_error"}}return r.json()}
const compatOpenAI=(url,clave,modelo)=>async(sistema,usuario)=>{const j=await pedirJSON(url.replace(/\/$/,"")+"/chat/completions",{method:"POST",headers:{"content-type":"application/json",...(clave?{authorization:"Bearer "+clave}:{})},
 body:JSON.stringify({model:modelo,messages:[{role:"system",content:sistema},{role:"user",content:usuario}]})});return j.choices?.[0]?.message?.content||""};
// Elige el modelo automático: el primero de la lista de preferencia que ofrezca el proveedor y que no se haya descartado.
async function autoModelo(c){const p=PROV[c.prov];if(!p.auto)return p.modelo;c.auto=c.auto||{};if(c.auto[c.prov])return c.auto[c.prov];
 const fuera=(c.fuera||{})[c.prov]||[];let ids=[];
 try{const j=await pedirJSON(p.lista,{headers:c.prov==="gemini"?{"x-goog-api-key":c.clave}:{authorization:"Bearer "+c.clave}});ids=(j.models||j.data||[]).map(x=>(x.name||x.id||"").replace(/^models\//,""))}catch(e){if(e.code==="clave_mala")throw e}
 const libres=ids.filter(i=>!fuera.includes(i)&&!/preview|exp|tts|image|live|audio|embed|guard|whisper/i.test(i)).sort().reverse();
 let m=null;for(const pr of p.auto){m=typeof pr==="string"?(libres.includes(pr)?pr:null):libres.find(i=>pr.test(i));if(m)break}
 if(!m&&!ids.length)m=p.auto.find(x=>typeof x==="string"&&!fuera.includes(x))||(c.prov==="gemini"&&!fuera.includes("gemini-flash-lite-latest")?"gemini-flash-lite-latest":null);
 if(!m)throw{code:"sin_cupo"};c.auto[c.prov]=m;iaGuardar(c);return m}
function conClave(f){const llamar=async(sistema,usuario,intento=0)=>{const c=iaCfg();if(!c.clave&&c.prov!=="local")throw{code:"sin_clave"};const m=c.modelo||await autoModelo(c);let t;
 try{t=await f(c,m,sistema,usuario)}catch(e){if(!c.modelo&&PROV[c.prov].auto&&intento<4&&(e.code==="modelo_malo"||e.code==="sin_cupo")){c.fuera=c.fuera||{};(c.fuera[c.prov]=c.fuera[c.prov]||[]).push(m);delete c.auto[c.prov];iaGuardar(c);return llamar(sistema,usuario,intento+1)}throw e}
 anotarUso(sistema.length+usuario.length,(t||"").length);if(!t)throw{code:"empty_completion"};return t};return llamar}
MODELOS.anthropic=conClave(async(c,m,sistema,usuario)=>{const j=await pedirJSON("https://api.anthropic.com/v1/messages",{method:"POST",
 headers:{"content-type":"application/json","x-api-key":c.clave,"anthropic-version":"2026-10-21","anthropic-dangerous-direct-browser-access":"true"},
 body:JSON.stringify({model:m,max_tokens:8000,system:sistema,output_config:{effort:"low"},messages:[{role:"user",content:usuario}]})});
 if(j.stop_reason==="refusal")throw{code:"refused"};return(j.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("")});
MODELOS.openai=conClave((c,m,s,u)=>compatOpenAI("https://api.openai.com/v1",c.clave,m)(s,u));
MODELOS.groq=conClave((c,m,s,u)=>compatOpenAI("https://api.groq.com/openai/v1",c.clave,m)(s,u));
MODELOS.local=conClave((c,m,s,u)=>compatOpenAI(c.url||PROV.local.url,c.clave,m)(s,u));
MODELOS.gemini=conClave(async(c,m,sistema,usuario)=>{const j=await pedirJSON(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,{method:"POST",
 headers:{"content-type":"application/json","x-goog-api-key":c.clave},body:JSON.stringify({systemInstruction:{parts:[{text:sistema}]},contents:[{role:"user",parts:[{text:usuario}]}],generationConfig:{responseMimeType:"application/json"}})});
 return(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||"").join("")});
const $id=id=>document.getElementById(id);
// Ventana para elegir la IA. volver: función a la que regresar al cerrar (p. ej. las Opciones).
function abrirConfigIA(volver){const c=iaCfg(),p=PROV[c.prov],esc=x=>String(x||"").replace(/[&<>"]/g,ch=>`&#${ch.charCodeAt(0)};`),auto=(c.auto||{})[c.prov];
 abrirModal(`<h2>Inteligencia artificial</h2><p class="nota">El juego funciona sin IA, pero los personajes solo dirán frases fijas. Para que sea gratis, usa <b>Gemini</b> o <b>Groq</b>: no piden pago ni tarjeta. Tu clave se guarda solo en este navegador.</p>
 <label class="campo">Proveedor<select id="iaProv">${Object.entries(PROV).map(([k,v])=>`<option value="${k}"${k===c.prov?" selected":""}>${v.nombre}</option>`).join("")}</select></label>
 <p class="nota">${p.aviso}</p>
 ${p.pasos?`<details class="guia"${c.clave?"":" open"}><summary>Cómo conseguir la clave</summary><ol>${p.pasos.map(x=>`<li>${x}</li>`).join("")}</ol></details>`:""}
 ${c.prov==="claude"?"":`
 <label class="campo">Clave de API${c.prov==="local"?" (no hace falta)":""}<input id="iaClave" type="password" autocomplete="off" value="${esc(c.clave)}" placeholder="Pega aquí tu clave"></label>
 <details class="guia"><summary>Modelo: ${c.modelo?esc(c.modelo):p.auto?"automático"+(auto?` (${esc(auto)})`:""):esc(p.modelo)}</summary>
 <p class="nota">${p.auto?"El juego elige solo el modelo gratis más liviano que funcione con tu clave. Escribe uno solo si sabes lo que haces.":"Modelo recomendado por su bajo consumo."}</p>
 <label class="campo">Modelo (vacío = ${p.auto?"automático":esc(p.modelo)})<input id="iaModelo" value="${esc(c.modelo)}" placeholder="${p.auto?"automático":esc(p.modelo)}"></label>
 ${c.prov==="local"?`<label class="campo">Dirección del servidor<input id="iaUrl" value="${esc(c.url||p.url)}"></label>`:""}</details>`}
 <p id="iaEstado" class="nota" aria-live="polite"></p><div class="botones">${c.prov!=="claude"?`<button id="iaProbar" class="sec">Probar</button>`:""}<button id="iaOk">Guardar</button></div>`,true);
 const leer=()=>{const n={...iaCfg(),prov:$id("iaProv").value};["clave","modelo","url"].forEach(k=>{const e=$id("ia"+k[0].toUpperCase()+k.slice(1));if(e)n[k]=e.value.trim();if(!n[k])delete n[k]});
  if(n.prov!==c.prov){if(n.clave)n.claves={...(n.claves||{}),[c.prov]:n.clave};delete n.modelo;delete n.url;delete n.clave;if(n.claves&&n.claves[n.prov])n.clave=n.claves[n.prov]}if(n.clave!==c.clave&&n.prov===c.prov){n.auto={};n.fuera={}}return n};
 $id("iaProv").onchange=()=>{iaGuardar(leer());abrirConfigIA(volver)};
 $id("iaOk").onclick=()=>{iaGuardar(leer());volver?volver():cerrarModal()};
 const pb=$id("iaProbar");if(pb)pb.onclick=async()=>{iaGuardar(leer());const e=$id("iaEstado");e.textContent="Probando…";pb.disabled=true;
  try{const t=await MODELOS[iaCfg().prov]("Responde solo con el JSON {\"ok\":true}.","{}");const n=iaCfg(),m=n.modelo||(n.auto||{})[n.prov]||PROV[n.prov].modelo;e.textContent=(leerJSON(t)?"Funciona":"Respondió, pero no con el formato esperado")+(m?` (modelo: ${m}).`:".")}catch(x){e.textContent=(SIN_IA[x&&x.code]||"No respondió.")+` (código: ${x&&x.code})`}pb.disabled=false}}
let IA_MODELO;
// Mensajes para cada código de error de la IA (los usa también juego.js).
const SIN_IA={sin_ia:"Esta vista no puede usar a Claude sin clave (pasa al abrir el juego fuera de claude.ai o desde otra cuenta). Elige una IA y pon tu clave en ⚙ Opciones › Elegir IA.",sin_clave:"Falta tu clave de API: ponla en ⚙ Opciones › Elegir IA.",clave_mala:"El proveedor rechazó la clave. Revísala en ⚙ Opciones › Elegir IA.",modelo_malo:"El proveedor no reconoce ese modelo. Cámbialo en ⚙ Opciones › Elegir IA.",sin_cupo:"Tu clave no tiene cupo gratis para ningún modelo de este proveedor ahora. Prueba con el otro proveedor gratis o espera a mañana.",sin_red:"No se pudo conectar con la IA (sin internet, o el servidor local no permite esta página).",not_granted:"No se dio permiso para usar a Claude en esta página. Recarga y acepta el permiso cuando lo pida.",
 sampling_disabled:"Esta cuenta de Claude no permite que las páginas usen la IA.",session_expired:"Tu sesión de Claude expiró: vuelve a iniciar sesión y recarga.",capability_disabled:"La IA no está disponible en esta vista (por ejemplo, en algunas apps). Prueba desde el navegador en claude.ai.",
 rate_limited:"La IA está ocupada o llegaste a tu límite de uso por ahora. Prueba en un rato.",upstream_error:"La IA no respondió (fallo pasajero). Prueba de nuevo.",refused:"La IA no quiso responder a eso. Prueba a decirlo de otra forma."};
const PARTES_MODO={turno:["base","interpretar"],resultado:["base","interpretar"],rito:["base","rito"],subclase:["base","rito"],combate:["base","combate"],cronica:["base","cronica"]};
function leerJSON(t){try{const a=t.indexOf("{"),b=t.lastIndexOf("}");return JSON.parse(t.slice(a,b+1))}catch(e){return null}}
// Tolerante: rellena lo que falte; solo reintenta si no hay JSON o falta la narración.
function validarSalida(r){if(!r||typeof r!=="object")return"La respuesta no era un objeto JSON válido.";if(typeof r.narracion!=="string")return"Falta narracion (string).";
 ["acciones","relaciones","rasgos","opciones"].forEach(k=>{if(!Array.isArray(r[k]))r[k]=[]});r.acciones=r.acciones.filter(a=>a&&typeof a.tipo==="string");
 if(!r.memoria||typeof r.memoria!=="object")r.memoria={anotar:""};r.opciones=r.opciones.filter(o=>typeof o==="string").slice(0,4);return null}
// Devuelve la salida validada, o null si falló dos veces. Lanza {code} si no hay IA (sin_ia, not_granted, rate_limited).
async function llamarMaster(modo,entrada){const sis=PARTES_MODO[modo].map(k=>PARTES[k]).join("\n\n");entrada={modo,...entrada};
 let ultimo=null;for(let i=0;i<2;i++){let txt;
  try{txt=await MODELOS[IA_MODELO||iaCfg().prov](sis,JSON.stringify(entrada))}catch(e){const c=e&&e.code||"upstream_error";if(c!=="upstream_error"&&c!=="empty_completion")throw{code:c};ultimo=c;continue}
  ultimo=null;const r=leerJSON(txt),err=validarSalida(r);if(!err)return r;entrada.error_anterior=err}
 if(ultimo)throw{code:ultimo};return null}

// Prueba interna (contrato 5b): 1d100 + 2×(atributo − nivel − 9) contra el umbral.
const DIFICULTAD={trivial:20,facil:35,normal:50,dificil:65,muy_dificil:80};
const ATR_DE_NOMBRE=Object.fromEntries(Object.entries(ATR_NOMBRE).map(([k,v])=>[v.toLowerCase(),k]));
function resolverPrueba(pj,atributo,dif,rnd=Math.random){const k=ATR_DE_NOMBRE[String(atributo).toLowerCase()],u=DIFICULTAD[dif];if(!k||!u)return null;
 const d=1+Math.floor(rnd()*100),total=d+2*(pj.atr[k]-pj.nivel-9);
 return{atributo,exito:d>=96||(d>5&&total>=u),margen:total-u,critico:d>=96?"exito":d<=5?"pifia":null}}
console.assert(resolverPrueba({atr:{fue:10},nivel:1},"Fuerza","normal",()=>.5).margen===1,"prueba: d51+0-50");

// Trama de fondo (biblia: la Piedra Sed). Avanza por días de juego, nunca por el nivel.
const TRAMA=[[1,"Las bestias de los Llanos están más agresivas que otros años. Corvin Merlán pide apoyo para reabrir la Mina Honda y el pueblo está dividido."],
 [20,"Un minero, Jonás Brenn, no ha vuelto. En los Llanos hay quien jura haber visto animales de ojos grises que no huyen ni se cansan."],
 [45,"El Corazón Oscuro del bosque Hondaverde se marchita. La alquimista Sareth bajó al pueblo, inquieta."],
 [75,"Algo salió de la Mina Honda. Animales, cosechas y gente cercana a la mina enferman de fiebre gris."]];
function tramaDia(dia){let i=0;TRAMA.forEach((t,k)=>{if(dia>=t[0])i=k});return{etapa:i+1,visible:TRAMA[i][1]}}

const LUGAR_DESC={pueblo:"Pueblo de unos 300 habitantes junto a un vado del río Serena. En la plaza, un sauce de casi 300 años. Vivió de la plata de la Mina Honda hasta el Derrumbe de 392 ER.",
 gremio:"Casa de piedra con techo azul. Mostrador de Lía, tablón de misiones, olor a cuero y tinta.",taberna:"El Sauce Torcido: chimenea, mesas de roble, risas y rumores.",
 posada:"Posada de la Vela: suelo que cruje, camas limpias, una vela siempre encendida en la ventana.",herreria:"Herrería Yunquehondo: calor de fragua, martillo y yunque.",
 templo:"Templo de Aurel: piedra blanca, la Llama Quieta en el altar y la Campana del Refugio.",horno:"Horno y Despensa Trigal: pan caliente, sacos de harina y chismes.",
 almacen:"Almacén Merlán: estantes ordenados, balanza de latón, todo con su precio.",llanos:"Llanos de Trigoalto: trigales, colinas bajas, granjas y la Torre del Vigía en ruinas."};

// Fichas canon que ve la IA (resumen de la biblia). Secretos con la confianza que pide revelarlos.
const CANON={
 hagen:["Maestro del gremio, humano, 51 años. Habla seco, frases cortas, como un sargento; elogia poco y en serio. Guerrero retirado con la rodilla destrozada. Su hermana Ilse era capataz de la Mina Honda y murió en el Derrumbe de 392 ER. Quiere que la mina siga cerrada y que ningún novato muera por exceso de confianza. Protege a Lía como a una sobrina; amigo de infancia de Tobías; viejo compañero de Brokk.",
  [["Él guió la expedición del gremio que rompió una cámara sellada en la Mina Honda en 392 ER y causó el Derrumbe. Culpa a la mina para no culparse a sí mismo.",8]]],
 lia:["Recepcionista del gremio, humana, 21 años. Habla rápido y alegre, siempre sabe el último rumor. Su rito le dio un Don menor (memoria perfecta) y ninguna clase de combate; le dolió más de lo que admite. Quiere ser aventurera de todos modos y entrena a escondidas con Urga. Es hija de Tobías. Su trabajo: inscribe a los nuevos, entrega los encargos del tablón y paga los cumplidos. Encargos: si el jugador pide uno que en catalogo.misiones_tablon está 'disponible', dáselo con la acción mision aceptar y ese id (solo uno a la vez; si ya lleva otro, díselo). Solo da encargos (del tablón o nuevos) a miembros del gremio: si miembro_gremio es false, ofrécele inscribirse primero y no uses mision aceptar ni crear. Si dice que viene a entregar uno con estado 'lista_para_entregar', págalo con mision completar y ese id. Si el estado es 'activa', aún no está cumplido: anímalo. Nunca digas cifras: el motor paga.",
  [["Leyó el informe sellado de 392 ER en el archivo del gremio y sabe que Hagen guió la expedición que causó el Derrumbe. No se lo ha dicho a nadie.",7]]],
 tobias:["Tabernero de El Sauce Torcido, humano, 46 años, padre de Lía. Campechano, exagera cada historia y se ríe antes del final. Amigo de infancia de Hagen. Su esposa Clara se fue a Aurelia en 408 ER y no volvió. Quiere salvar la taberna y que Lía deje la idea de ser aventurera. Vende guiso caliente (3 cobres).",
  [["Debe 300 de oro a la Casa Merlán. Corvin lo presiona para que apoye la reapertura de la mina.",6]]],
 remedios:["Posadera de la Posada de la Vela, humana, 74 años. Dulce, con refranes; a todos les dice 'criatura'. Fue clériga aventurera de Aurel en su juventud. Escribe la Crónica del Vado año por año. Fenna le cuenta todos los rumores. Quiere encontrar a alguien digno de heredar lo que guarda. Cama por 8 cobres la noche.",
  [["Conserva un trozo de mapa de sus viajes con una costa al otro lado del mar del oeste, y conoce la vieja canción del 'norte que come'.",8]]],
 brokk:["Herrero enano, 60 años. Gruñón, todo lo explica con la forja ('el acero no miente'); generoso con quien trabaja duro. Llegó en 372 ER para trabajar la mina, fue compañero de aventuras de Hagen y sobrevivió al Derrumbe en otra galería. Quiere forjar su obra maestra antes de morir.",
  [["Guardó un trozo de piedra sed y forja con él de noche. Lo está consumiendo: cada noche de forja lo deja más débil.",7]]],
 fenna:["Panadera mediana, 42 años, del Horno y Despensa Trigal. Cariñosa y chismosa; siempre ofrece algo de comer. Su esposo Nilo cultiva trigo en los Llanos; su hijo Pip recibió el Don hoy con el jugador. Quiere que a Pip le vaya bien y no se vaya lejos.",
  [["Nilo ya vio animales huecos (ojos grises, sin miedo) en sus campos. Lo esconden por miedo a que nadie compre su trigo.",5]]],
 corvin:["Comerciante humano, 32 años, agente de la Casa Merlán en el Almacén Merlán. Cortés, de ciudad, todo lo convierte en números; encantador. Tercer hijo de una casa mercante de Aurelia al borde de la ruina; lo mandaron al Vado a demostrar que vale. Quiere reabrir la Mina Honda. No es cruel; se le puede hacer cambiar de rumbo. Media hermana: Mirelle.",
  [["Ya tiene mineros cavando de noche en la mina, entre ellos Jonás Brenn. Tiene la deuda de Tobías.",7]]],
 ysolde:["Madre Ysolde, sacerdotisa de Aurel, humana, 53 años. Serena y firme; escucha más de lo que habla. Lleva 20 años en el templo y curó a los heridos del Derrumbe. Crió a Varo. Quiere proteger al pueblo y entender de dónde viene la fiebre gris. Desconfía de Sareth la alquimista.",
  [["Lleva 3 años tratando a mineros y animales con una fiebre gris que deja ceniza en la piel, y ya escribió al rey. Duda de que sus rezos sirvan.",6]]],
 urga:["Leñadora y cazadora orca, 24 años. Directa, pocas palabras, humor seco. Llegó del norte en 404 ER huyendo de su clan en las Estepas Grises. Entrena a Lía a escondidas. Quiere ganarse un lugar en el pueblo y en el gremio.",
  [["Es hija del jefe de su clan y huyó de un matrimonio arreglado. Su clan podría venir a buscarla.",7]]],
 nilo:["Granjero mediano, 44 años, esposo de Fenna y padre de Pip. Trabajador, nervioso. Las ratas se comen su granero en los Llanos.",[["Ha visto animales de ojos grises, sin miedo, en sus campos. Lo esconde para no espantar a los compradores de trigo.",4]]],
 pip:["Pip Trigal, mediano, 16 años, hijo de Fenna y Nilo. Recibió su Don hoy junto al jugador. Entusiasta, un poco miedoso; quiere quedarse en el valle y no decepcionar a su madre.",[]],
 teo:["Teo Duro, humano, 16 años, sobrino de Hagen; su padre Bruno perdió una pierna en el Derrumbe. Recibió el Don hoy con el jugador. Serio, terco; quiere saber qué pasó de verdad en el Derrumbe.",[]],
 mirelle:["Mirelle Merlán, semielfa, 16 años, media hermana de Corvin; llegó con él de Aurelia. Recibió el Don hoy. Orgullosa, aburrida del pueblo; quiere hacerse un nombre en la capital.",[]],
 varo:["Varo Ceniza, tiflin, 16 años, huérfano criado en el templo por Madre Ysolde. Recibió el Don hoy. Callado y a la defensiva; quiere que el pueblo deje de temerle.",[]]};
// Lo que todo el pueblo sabe (rumores comunes): cualquier NPC puede hablar de esto con naturalidad.
const RUMORES="Rumores que todo el Vado conoce: Grukk el Tuerto, un jefe rapiñero grande y tuerto, se hizo fuerte en la Torre del Vigía en ruinas, al noreste de los Llanos de Trigoalto, con una banda de rapiñeros que asalta a viajeros junto a la charca del este; el gremio paga por acabar con él y es peligroso para novatos (mejor ir con nivel 4 o 5 y pociones). Las ratas se comen el granero de los Trigal. Lobos de pradera bajan de las colinas del noroeste. De noche salen zumbasangres que pican al ganado. A las 22:00 suena la Campana del Refugio; a medianoche llega el Tirón y todos buscan techo. Corvin Merlán quiere reabrir la Mina Honda y el pueblo está dividido.";
const TRATO=c=>c<=-6?"Hostil":c<=-2?"Frío":c<=1?"Neutral":c<=5?"Cordial":"De confianza";
// Objetos que cada NPC puede regalar o dar (dar_objeto). Lo demás se compra en su tienda.
const OBJ_NPC={fenna:["racion"],tobias:["racion"],remedios:["vendas","racion"],ysolde:["pocion_menor","agua_bendita","vendas"],urga:["vendas"],lia:[],brokk:[],corvin:[]};
// Cifra del nivel de pago (contrato: pago). V = 2N+4 cobres.
function cifraPago(nivel,N){const v=2*N+4;return({propina:2,pequeno:v,justo:3*v,generoso:6*v})[nivel]}
if(typeof module!=="undefined")module.exports={resolverPrueba,tramaDia,cifraPago,leerJSON,validarSalida};
