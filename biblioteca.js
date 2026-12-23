// ===================== BIBLIOTECA GRANDE DEL MOTOR (T03) =====================
// Aquí se añade contenido nuevo sin tocar el motor: objetos, equipo con nombre, materiales, botín por monstruo,
// habilidades, frases de NPC, temas de conversación con ramas y recetas (para la forja, T09).
// Cómo llenarla: ver guia-biblioteca.md. Al cargar, el motor revisa cada entrada; los errores salen en la consola
// (F12) y en BIB_ERRORES, y la entrada con error no se carga. Nada de esto se guarda en la partida: solo sus ids.
// Reglas de oro: NUNCA cambies ni borres un id ya publicado (rompería partidas guardadas): ponle retirado:1.
// Va en index.html justo antes del bucle del juego (después de las conversaciones), con <script src="biblioteca.js">.

const BIB={
 // Consumibles. Mismo formato que OBJ del motor. id: {nombre, icono, precio, vida, mana, ene, eneP, quita, d}
 objetos:{
 },
 // Equipo con nombre propio. id: {nombre, tipo, rareza, nivel, atr, precio, d}
 equipo:{
 },
 // Materiales que no salen de la ficha de un monstruo (setas, minerales, hierbas…). id: {nombre, tipo, valor, rareza, d}
 materiales:{
 },
 // Botín extra por monstruo: {de: especie, da: id de objeto, equipo o material, prob: 0-1, n}
 botin:[
 ],
 // Habilidades. Mismo formato que HAB del motor. id: {c, n, nombre, r, g, p, t, est, …}
 habilidades:{
 },
 // Frases de NPC que se suman a DIALOGO. npc: {tal, ti, sec, zona, gusta, odia, halago, pide}
 frases:{
 },
 // Frases fijas del combate (T07). Momentos: inicio_jefe, vida_baja, victoria_jefe, derrota.
 // "momento" vale para todos; "momento:especie" solo para ese jefe (se mezclan con las generales). {pj} = tu nombre, {enemigo} = el monstruo.
 combate:{
  "inicio_jefe":["El aire se queda quieto. {enemigo} te ha visto y no piensa apartarse.","Notas el pulso en las sienes. Con {enemigo} no habrá segundas oportunidades.","Aprietas el arma. {enemigo} avanza sin prisa, seguro de sí mismo.","Nadie en el pueblo te creería si lo contaras. {enemigo} está justo delante de ti."],
  "inicio_jefe:grukk":["Grukk el Tuerto escupe al suelo y te mira con su único ojo: «Aquí se paga peaje».","El tuerto ríe, y las ratas de los alrededores callan de golpe."],
  "inicio_jefe:juncia":["Los juncos se cierran a tu espalda. Madre Juncia sonríe desde el agua negra.","El Remanso huele a cieno viejo. Madre Juncia ya ha empezado a susurrar."],
  "inicio_jefe:corteza":["Las raíces crujen bajo tus pies. Viejo Corteza se despereza, rama a rama.","El bosque entero parece contener la respiración ante Viejo Corteza."],
  "inicio_jefe:engendro":["La piedra late como un corazón. Del cristal se desprende el Engendro de la Veta.","Un olor a fruta pasada llena la galería. El Engendro de la Veta respira."],
  "vida_baja":["Te zumban los oídos y las piernas no responden como antes. Aguanta un poco más.","Notas el sabor del hierro en la boca. Todavía puedes seguir en pie.","Todo se vuelve lento y estrecho. Respira, {pj}, respira.","Una voz dentro de ti dice que no es hora de caer."],
  "victoria_jefe":["{enemigo} se desploma y el silencio llega de golpe. Lo has conseguido.","Las manos te tiemblan, pero sigues en pie. {enemigo} ya no volverá a levantarse.","Algo en el Valle se afloja cuando {enemigo} cae. Esta historia la contarán en la taberna.","Te apoyas en el arma para no caer. {enemigo} ha caído, y tú no."],
  "victoria_jefe:grukk":["Sin Grukk, el camino de los Llanos huele un poco menos a miedo."],
  "victoria_jefe:engendro":["El cristal se apaga poco a poco. Por primera vez en mucho tiempo, la mina está en calma."],
  "derrota":["Lo último que ves es el cielo girando. Después, nada.","El suelo sube a tu encuentro y todo se apaga. Quizá mañana haya otra oportunidad.","Caes de rodillas, luego de lado. Los ruidos se alejan, como si te hundieras en agua.","Te falla el último golpe. Lo demás es oscuridad y, muy lejos, una campana."]
 },
 // Temas de conversación repetibles (T02), en «Conversar → Hablar de un tema». npc: [{id, tema, pregunta, min, t:[frío, neutral, cordial, confianza], g:[4 gestos], mem:[[palabra de un recuerdo, frase]]}]
 // min = confianza mínima para que el tema aparezca. mem: si entre sus recuerdos de ti hay uno que contenga la palabra, antepone la frase. La 1.ª vez en tono cordial o mejor sube +1 la confianza.
 charlas:{
  lia:[
   {id:"lia_gremio",tema:"El gremio y sus libros",pregunta:"¿Cómo funciona el gremio, de verdad?",min:-1,
    t:["El gremio apunta, paga y cobra su parte. Si quieres más, lee el reglamento.","Cada aviso pasa por mis manos: quién lo pide, quién lo toma y quién lo cumple. Todo en el libro, nada de «creo que»…","Te cuento algo: el libro no es solo para cobrar. Si alguien desaparece, es lo primero que se revisa. Quien cumple deja un rastro bueno.","Los avisos son la mitad del trabajo. La otra mitad es que alguien confíe en que volverás. Tú ya tienes ese crédito conmigo."],
    mem:[["Cumplió el encargo","Y tus encargos cumplidos están anotados con tu nombre. "]]},
   {id:"lia_don",tema:"Su Don de recordarlo todo",pregunta:"¿Cómo es eso de recordarlo todo?",min:2,
    t:["No tengo por qué contártelo.","Es como tener un libro abierto detrás de los ojos. A veces cansa. Casi nunca ayuda a dormir.","Puedo repetirte una charla de hace un mes, palabra por palabra. Lo malo es que también repito las discusiones.","Hay cosas que quisiera olvidar. Pero entre todo lo que recuerdo, lo que te he visto hacer por el Vado me cae bien guardarlo."],
    g:["serio","pensativo","sonrie","triste"]},
   {id:"lia_archivo",tema:"El archivo del gremio",pregunta:"¿Qué guardáis en el archivo?",min:4,
    t:["Papeles. Muchos.","Contratos viejos, mapas de la mina y cartas que nadie vino a recoger.","Hay cuadernos de aventureros que no volvieron. Los leo de vez en cuando: aprenden uno más de lo que creen.","Si algún día quieres leer uno, dímelo. A ti no te diría que no."],
    g:["neutral","neutral","pensativo","asiente"]}],
  tobias:[
   {id:"tobias_historias",tema:"Las historias de la taberna",pregunta:"Cuéntame una historia de la taberna.",min:-1,
    t:["Hoy no cuento nada. Si quieres historias, escúchalas de las mesas.","Una vez un viajero pagó con un anillo y desapareció sin su caballo. El caballo sigue en la cuadra. Come como cuatro.","El mejor cuento de este local no lo cuento por la noche: lo cuento cuando alguien me trae un buen motivo. Y a ti ya te conozco.","Esta, no se la cuento a cualquiera: la noche en que el Sauce Torcido se llenó de gente por la tormenta, y nadie quiso irse al amanecer. Eso es lo que hace una taberna."],
    g:["serio","rie","sonrie","sonrie"]},
   {id:"tobias_guiso",tema:"El secreto del guiso",pregunta:"¿Qué lleva el guiso de la casa?",min:0,
    t:["Cosas. Compra y calla.","Carne, cebolla y paciencia. Lo demás es suerte.","Un puñado de hierbas de la ribera, un hueso bueno y que nadie lo remueva con prisa. Ese es todo el truco.","Te voy a decir lo que no le digo a Fenna: lo que lleva el guiso es el cariño de quien se lo come. Lo demás es sal."],
    mem:[["Le regaló","Y gracias por lo que me has traído, que ayuda. "]]},
   {id:"tobias_gente",tema:"La gente del Sauce Torcido",pregunta:"¿Quiénes son tus clientes de siempre?",min:3,
    t:["Los de siempre.","Hagen, Corvin, los de la mina… cada uno con su silla y sus penas.","Algunos vienen por cerveza y otros vienen a que alguien les oiga. La segunda clientela es más fiel.","Si tú te sientas, cualquiera lo nota. Aquí se hace sitio a quien se lo ha ganado."],
    g:["neutral","pensativo","sonrie","asiente"]}],
  brokk:[
   {id:"brokk_oficio",tema:"El oficio de herrero",pregunta:"¿Qué hace falta para forjar bien?",min:-1,
    t:["Hmpf. Paciencia. Tú no la tienes.","Fuego parejo, golpe seguro y no engañarse con el material. Eso es todo.","Escucha el yunque, muchacho. Cuando suena limpio, la hoja está lista. Cuando suena hueco, empieza otra vez.","Te diría que dejes de preguntar y vengas a probar. Te enseñaría. A pocos se lo he dicho."],
    mem:[["Cumplió el encargo","Y a quien me trae lo que pido, le contesto con gusto. "]]},
   {id:"brokk_temple",tema:"El temple y la piedra sed",pregunta:"¿Qué sabes de la piedra sed?",min:2,
    t:["Nada que te importe.","Es una piedra que bebe calor. Mala para la mano, buena para el filo. Si alguien la trabaja mal, la mina se vengará.","Con el polvo justo, un filo dura el doble. Con una pizca de más, se parte en la mano. Hay que medirla como un secreto.","Una vez vi una hoja de piedra sed. Fue en el Derrumbe. Aún siento su frío en la mano. No es para cualquiera, y menos para mí."],
    g:["serio","pensativo","pensativo","triste"]}],
  ysolde:[
   {id:"ysolde_llama",tema:"La Llama Quieta",pregunta:"¿Qué es la Llama Quieta?",min:-1,
    t:["Es la luz del templo. Si la necesitas, ya sabes dónde está.","Es la llama que Aurel nos dejó. No quema. Da calor a quien lo necesita y no pide nada a cambio.","Cuando alguien muere en el Vado, encendemos una vela de su llama. Mientras arda, se le recuerda. Hay muchas ardiendo, criatura.","Contigo puedo decirlo sin adornos: la Llama no cura; nos recuerda que no estamos solos. Eso es lo que cura."],
    g:["serio","neutral","triste","sonrie"]},
   {id:"ysolde_heridos",tema:"Cuidar a los heridos",pregunta:"¿Cómo se cuida a un herido?",min:2,
    t:["No te hace falta saberlo.","Agua limpia, vendas apretadas pero no tanto, y hablarles. Eso último es lo que más se olvida.","Muchos no mueren de la herida, sino de la soledad. Quédate a su lado y habla de cosas pequeñas.","Tú ya sabes hacerlo mejor que muchos. No lo olvides cuando te toque a ti caer."],
    mem:[["Cumplió el encargo","Y has cuidado de la gente, ya lo he notado. "]]}]
 },
 // Temas de conversación con ramas. Mismo formato que HISTORIAS, pero la condición va en "si" (datos, no código).
 temas:[
 ],
 // Recetas (las usará la mesa de trabajo de T09). id: {mesa, nombre, pide:[[id,n],…], da:{objeto|equipo|material:id, n}, nivel, minutos}
 recetas:{
 }
};

// ------------------------- cargador (no hace falta tocarlo) -------------------------
var BIB_ERRORES=[];
const BIB_ICONOS=["pocion","tonico_mana","tonico_ene","antidoto","vendas","racion","carne","piel","colmillo","ala","cola","harapo","gema","pergamino","libro","mapa","moneda"]; // los que dibuja ICONO
const BIB_GESTOS=["neutral","sonrie","rie","serio","enfadado","sorprendido","triste","pensativo","nervioso","asiente","niega"];
const BIB_MESAS=["forja","alquimia","cocina","costura","carpinteria"];
const BIB_TIPOS_EQ={espada:"arma",hacha:"arma",maza:"arma",lanza:"arma",arco:"arma",baculo:"arma",daga:"arma",laud:"arma",tela:"cuerpo",cuero:"cuerpo",malla:"cuerpo",redondo:"secundaria",cometa:"secundaria",amuleto:"cuello",anillo:"anillo"};
const BIB_CLAVES={
 objetos:["nombre","icono","precio","vida","mana","ene","eneP","quita","d","retirado"],
 equipo:["nombre","tipo","rareza","nivel","atr","precio","d","retirado"],
 materiales:["nombre","tipo","valor","rareza","d","retirado"],
 botin:["de","da","prob","n","retirado"],
 habilidades:["c","n","nombre","r","g","p","t","atr","est","todos","golpes","cura","escudo","regen","anima","protege","presteza","roba","nofalla","prio","crit","acierto","mej","esp","gratis","d","retirado"],
 frases:["tal","ti","sec","zona","gusta","odia","halago","pide"],
 temas:["id","npc","arco","tema","busca","aviso","si","req","dia","esc","retirado"],
 recetas:["mesa","nombre","pide","da","nivel","minutos","d","retirado"],
 si:["confianza","flag","sinFlag","hecha","vencido","derrotados","nivel","tiene","dia"],
 efectos:["rel","flag","oro","dar","enc","mundo","evento","quitar","xp"]};

// Ids de materiales que ya existen (fichas de monstruos) más los de la biblioteca.
function bibMateriales(){const s=new Set(Object.keys(BIB.materiales));
 Object.values(typeof FICHA!=="undefined"?FICHA:{}).forEach(F=>[...(F.mat||[]),F.extra].forEach(m=>m&&s.add(m[0])));return s}
const bibExiste=id=>!!(OBJ[id]||BIB.objetos[id]||BIB.equipo[id]||bibMateriales().has(id));

// Crea el objeto que va a la bolsa. Equipo: sin id, para que no se apile (igual que las piezas del motor).
function itemBib(id,n=1){
 if(OBJ[id])return consumible(id,n); // los de BIB.objetos ya están en OBJ tras cargar
 const q=BIB.equipo[id];
 if(q){const ran=BIB_TIPOS_EQ[q.tipo];return{nombre:q.nombre,ranura:ran,tipo:q.tipo,rareza:q.rareza,nivel:q.nivel,
  atr:q.atr||(ran==="arma"?(ATR_ARMA[q.tipo]||"fue"):ran==="cuello"?"dfm":"dff"),dosManos:ran==="arma"&&DOS_MANOS.includes(q.tipo),bib:id,...(q.precio?{valor:q.precio}:{}),...(q.d?{d:q.d}:{})}}
 const m=BIB.materiales[id];
 if(m)return{id,nombre:m.nombre,tipo:m.tipo,n,material:1,valor:m.valor,rareza:m.rareza||"Común"};
 for(const[esp,F]of Object.entries(FICHA)){const k=(F.mat||[]).findIndex(x=>x&&x[0]===id);if(k>=0)return material(esp,k,n);if(F.extra&&F.extra[0]===id)return material(esp,"extra",n)}
 return null}

// "si" en datos → la función c(S) que espera el motor de historias.
function bibCondicion(si,npc){si=si||{};return S=>{
 const conf=typeof si.confianza==="number"?{[npc]:si.confianza}:si.confianza||{};
 for(const[id,n]of Object.entries(conf))if(S.rel(id)<n)return false;
 if(si.flag&&!S.flags[si.flag])return false;
 if(si.sinFlag&&S.flags[si.sinFlag])return false;
 if(si.hecha&&!S.hechas.includes(si.hecha))return false;
 if(si.vencido&&!(S.vencido&&S.vencido(si.vencido)))return false;
 for(const[esp,n]of Object.entries(si.derrotados||{}))if(S.mat(esp)<n)return false;
 if(si.nivel&&S.nivel<si.nivel)return false;
 for(const[id,n]of Object.entries(si.tiene||{}))if(!(S.tiene&&S.tiene(id)>=n))return false;
 return true}}

function bibRevisar(){const E=[],err=(sec,id,t)=>E.push(`${sec} «${id}»: ${t}`),
 raras=(sec,id,o,cl)=>Object.keys(o).filter(k=>!BIB_CLAVES[cl||sec].includes(k)).forEach(k=>err(sec,id,`campo desconocido «${k}» (¿error de escritura?)`)),
 num=(v,a,b)=>typeof v==="number"&&v>=a&&v<=b;
 const mats=bibMateriales();
 for(const[id,o]of Object.entries(BIB.objetos)){raras("objetos",id,o);
  if(OBJ[id]&&OBJ[id].bib!==1)err("objetos",id,"ese id ya existe en el motor");
  if(!o.nombre)err("objetos",id,"falta nombre");if(!num(o.precio,0,1e6))err("objetos",id,"precio debe ser un número");
  if(!BIB_ICONOS.includes(o.icono))err("objetos",id,`icono «${o.icono}» no existe; usa ${BIB_ICONOS.join(", ")}`);
  if(o.quita&&!o.quita.every(e=>DUR[e]))err("objetos",id,"quita un estado que no existe")}
 for(const[id,q]of Object.entries(BIB.equipo)){raras("equipo",id,q);
  if(OBJ[id]||mats.has(id))err("equipo",id,"ese id ya lo usa un objeto o material");
  if(!q.nombre)err("equipo",id,"falta nombre");if(!BIB_TIPOS_EQ[q.tipo])err("equipo",id,`tipo «${q.tipo}» no vale; usa ${Object.keys(BIB_TIPOS_EQ).join(", ")}`);
  if(!RAREZA[q.rareza])err("equipo",id,`rareza «${q.rareza}» no vale`);if(!num(q.nivel,1,100))err("equipo",id,"nivel de 1 a 100");
  if(q.atr&&!ATR.includes(q.atr))err("equipo",id,`atr «${q.atr}» no existe`)}
 for(const[id,m]of Object.entries(BIB.materiales)){raras("materiales",id,m);
  if(OBJ[id])err("materiales",id,"ese id ya es un objeto");if(!m.nombre||!m.tipo)err("materiales",id,"falta nombre o tipo");
  if(!num(m.valor,1,1e6))err("materiales",id,"valor debe ser un número ≥ 1")}
 BIB.botin.forEach((l,i)=>{const id=l.de+"→"+l.da;raras("botin",id,l,"botin");
  if(!ESPECIES[l.de])err("botin",id,`no hay monstruo «${l.de}»`);if(!bibExiste(l.da))err("botin",id,`no existe «${l.da}»`);
  if(!num(l.prob,0.0001,1))err("botin",id,"prob entre 0 y 1 (0.05 = 5 %)")});
 for(const[id,h]of Object.entries(BIB.habilidades)){raras("habilidades",id,h);
  if(HAB[id]&&HAB[id].bib!==1)err("habilidades",id,"ese id ya existe en el motor");
  if(!h.nombre)err("habilidades",id,"falta nombre");if(!CLASES[h.c]&&!["talento","raza"].includes(h.c))err("habilidades",id,`clase «${h.c}» no existe`);
  if(CLASES[h.c]&&!num(h.n,1,100))err("habilidades",id,"n = nivel en que se aprende (1-100)");
  if(!RAR_COSTO[h.r])err("habilidades",id,"r debe ser C, P o R");if(!["ene","mana"].includes(h.g))err("habilidades",id,"g debe ser ene o mana");
  if(h.est&&(!DUR[h.est[0]]||!num(h.est[1],1,100)))err("habilidades",id,"est = [estado, probabilidad 1-100]");
  if(h.atr&&!ATR.includes(h.atr))err("habilidades",id,`atr «${h.atr}» no existe`);
  if(!h.p&&!h.est&&!h.cura&&!h.escudo&&!h.mej&&!h.anima&&!h.protege&&!h.regen&&!h.d)err("habilidades",id,"no hace nada: pon p, est, cura, escudo, mej… o d")}
 for(const[npc,f]of Object.entries(BIB.frases)){raras("frases",npc,f);
  if(!NPCS[npc])err("frases",npc,"ese NPC no existe");
  if(f.tal&&!(Array.isArray(f.tal)&&f.tal.length===4))err("frases",npc,"tal lleva 4 frases: [frío, neutral, cordial, confianza]");
  (f.pide||[]).forEach(p=>{if(p[0]==="entregar"&&!bibExiste(p[1]))err("frases",npc,`pide «${p[1]}», que no existe`);if(p[0]==="cazar"&&!ESPECIES[p[1]])err("frases",npc,`pide cazar «${p[1]}», que no existe`)})}
 for(const[npc,l]of Object.entries(BIB.charlas||{})){if(!NPCS[npc])err("charlas",npc,"ese NPC no existe");
  (l||[]).forEach(t=>{const k=npc+"/"+(t.id||"(sin id)");if(!t.id||!t.tema)err("charlas",k,"faltan id o tema");
   if(!(typeof t.t==="string"||Array.isArray(t.t)&&t.t.length===4))err("charlas",k,"t lleva 4 frases: [frío, neutral, cordial, confianza]");
   if(t.g&&(!Array.isArray(t.g)||t.g.length!==4||t.g.some(x=>!BIB_GESTOS.includes(x))))err("charlas",k,"g lleva 4 gestos válidos")})}
 const ids=new Set(HISTORIAS.filter(b=>!b.bib).map(b=>b.id));
 BIB.temas.forEach(t=>{const id=t.id||"(sin id)";raras("temas",id,t);if(t.si)raras("temas",id,t.si,"si");
  if(!t.id)err("temas",id,"falta id");else if(ids.has(t.id))err("temas",id,"id repetido");ids.add(t.id);
  if(!NPCS[t.npc])err("temas",id,`NPC «${t.npc}» no existe`);if(!t.tema)err("temas",id,"falta tema (lo que se ve en el botón)");
  if(t.busca&&!t.aviso)err("temas",id,"con busca:1 hace falta aviso");
  const esc=t.esc||{};if(!esc.inicio)err("temas",id,"falta el nodo inicio");
  for(const[nid,n]of Object.entries(esc)){if(!n.dice)err("temas",id,`nodo ${nid} sin dice`);
   if(n.gesto&&!BIB_GESTOS.includes(n.gesto))err("temas",id,`nodo ${nid}: gesto «${n.gesto}» no existe`);
   if(!n.fin&&!(n.op&&n.op.length))err("temas",id,`nodo ${nid}: pon op o fin:1`);
   (n.op||[]).forEach(([txt,ef,sig])=>{if(!txt)err("temas",id,`nodo ${nid}: opción sin texto`);
    if(!esc[sig])err("temas",id,`nodo ${nid}: la opción «${txt}» va a «${sig}», que no existe`);
    if(ef){raras("temas",id+"/"+nid,ef,"efectos");
     (ef.rel||[]).forEach(r=>{if(!NPCS[r[0]])err("temas",id,`rel con NPC «${r[0]}», que no existe`)});
     if(ef.dar&&!OBJ[ef.dar[0]])err("temas",id,`dar solo admite objetos; «${ef.dar[0]}» no lo es`);
     if(ef.quitar&&!bibExiste(ef.quitar[0]))err("temas",id,`quitar «${ef.quitar[0]}», que no existe`);
     if(ef.enc&&ef.enc.especie&&!ESPECIES[ef.enc.especie])err("temas",id,`enc: no hay monstruo «${ef.enc.especie}»`);
     // atajo: el motor solo acepta en encargos materiales de monstruos; T09 puede sumar los de la biblioteca en matsMision.
     if(ef.enc&&ef.enc.material&&(!bibMateriales().has(ef.enc.material)||BIB.materiales[ef.enc.material]))err("temas",id,`enc: «${ef.enc.material}» no es material de monstruo`)}})}});
 for(const[id,r]of Object.entries(BIB.recetas)){raras("recetas",id,r);
  if(!BIB_MESAS.includes(r.mesa))err("recetas",id,`mesa «${r.mesa}» no vale; usa ${BIB_MESAS.join(", ")}`);
  if(!(r.pide&&r.pide.length))err("recetas",id,"falta pide");
  (r.pide||[]).forEach(([m,n])=>{if(!bibExiste(m))err("recetas",id,`pide «${m}», que no existe`);if(!num(n,1,99))err("recetas",id,"cantidad de 1 a 99")});
  const da=r.da||{},cual=da.objeto||da.equipo||da.material;if(!cual||!bibExiste(cual))err("recetas",id,`da «${cual}», que no existe`)}
 return E}

// Mete en el motor lo que pasó la revisión. Una entrada con error se salta entera.
function cargarBiblioteca(){BIB_ERRORES=bibRevisar();const malo=(sec,id)=>BIB_ERRORES.some(e=>e.startsWith(`${sec} «${id}`));
 for(const[id,o]of Object.entries(BIB.objetos))if(!malo("objetos",id))OBJ[id]={...o,bib:1};
 for(const[id,h]of Object.entries(BIB.habilidades))if(!malo("habilidades",id)&&!h.retirado)HAB[id]={...h,bib:1};
 for(const[npc,f]of Object.entries(BIB.frases)){if(malo("frases",npc))continue;const D=DIALOGO[npc]=DIALOGO[npc]||{tal:["…","…","…","…"],gusta:[],odia:[],halago:0,pide:[]};
  ["tal","ti","sec","halago"].forEach(k=>{if(f[k]!==undefined)D[k]=f[k]});
  if(f.zona)D.zona={...(D.zona||{}),...f.zona};["gusta","odia","pide"].forEach(k=>{if(f[k])D[k]=[...(D[k]||[]),...f[k]]})}
 BIB.temas.forEach(t=>{if(malo("temas",t.id)||t.retirado)return;const{si,...b}=t;
  HISTORIAS.push({...b,bib:1,usaEnc:JSON.stringify(t.esc).includes('"enc"')?1:undefined,c:bibCondicion(si,t.npc)})});
 BIB_ERRORES.forEach(e=>console.warn("Biblioteca:",e));return BIB_ERRORES}

// Botín extra: se suma al del motor sin cambiar sus reglas.
{const _botin=botin;botin=function(m,rnd=Math.random){const r=_botin(m,rnd);
 BIB.botin.forEach(l=>{if(l.de===m.esp&&!l.retirado&&bibExiste(l.da)&&rnd()<l.prob){const it=itemBib(l.da,l.n||1);if(it)r.items.push(it)}});return r}}

// Mesa de trabajo (base para T09): ¿se puede hacer? y hacerla. Devuelven texto de error o null.
const bibTiene=(pj,id)=>(pj.inventario.find(i=>i.id===id)||{n:0}).n;
function puedeCraftear(pj,id){const r=BIB.recetas[id];if(!r||r.retirado)return"No existe esa receta.";
 if(r.nivel&&pj.nivel<r.nivel)return`Necesitas nivel ${r.nivel}.`;
 const falta=r.pide.filter(([m,n])=>bibTiene(pj,m)<n);return falta.length?"Te falta: "+falta.map(([m,n])=>`${(itemBib(m)||{nombre:m}).nombre} ×${n-bibTiene(pj,m)}`).join(", "):null}
function craftear(pj,id){const e=puedeCraftear(pj,id);if(e)return e;const r=BIB.recetas[id],da=r.da,it=itemBib(da.objeto||da.equipo||da.material,da.n||1);
 const copia=JSON.stringify(pj.inventario);
 r.pide.forEach(([m,n])=>{const x=pj.inventario.find(i=>i.id===m);x.n-=n;if(x.n<=0)pj.inventario.splice(pj.inventario.indexOf(x),1)});
 if(!aBolsa(pj,it)){pj.inventario=JSON.parse(copia);return"La bolsa está llena."} // no se pierden materiales
 return null}

cargarBiblioteca();
