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
