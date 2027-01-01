// ===================== MESA DE TRABAJO: FORJA, ALQUIMIA Y COCINA (T09, 18-12-2026) =====================
// Todo por reglas del motor, sin IA. Va después de biblioteca.js y antes de juego.js.
// Reglas (05-decisiones, APROBADO 12-12): oficios de 0 a 100; prueba = 1d100 + oficio/3 + atributos/10;
// menos de 25 sale defectuoso, 110 o más sale logrado. Las recetas se aprenden (te las enseña el maestro de la mesa)
// o se descubren experimentando (si la mezcla no es una receta, se pierde 1 de cada material).
// Las piezas no tienen números inventados: su fuerza sale de rareza y nivel (danoArma y conEquipo) y su precio de precioEquipo.
// Guardado: solo añade pj.oficios {herreria,alquimia,cocina} y pj.recetas [ids]. Las partidas viejas cargan igual.

const rarK=it=>typeof window.rarAttr==="function"?window.rarAttr(it):""; // borde de rareza del icono (juego.js)
const icoK2=it=>typeof window.icoK==="function"?window.icoK(it):(it.tipo||it.id); // icono propio del objeto si lo tiene
// forja, alquimia y cocina son las mismas en todas las aldeas (recetas y oficio); la ficha dice de quién es y cómo se llama la de aquí.
const MESAS=Object.defineProperties({},Object.fromEntries(Object.entries(ALDEA.mesas).map(([id,m])=>[id,{enumerable:true,get:()=>(ALDEA.mesas||{})[id]||m}])));
const MESA_ALQUILER=5; // cobre por usar una mesa ajena; gratis con el talento de la mesa o confianza 3 con su dueño

// Materiales que se compran (lingote en la herrería, frasco en el almacén).
Object.assign(BIB.materiales,{
 lingote_hierro:{nombre:"Lingote de hierro",tipo:"lingote",valor:8,d:"Se compra en la herrería"},
 frasco:{nombre:"Frasco de vidrio",tipo:"frasco",valor:2,d:"Se compra en el almacén"}});
const COMPRADOS=["lingote_hierro","frasco"];
// Hasta la 0.3.2, veinte materiales salían con el nombre de un dibujo («frasco», «hierba»…) y así quedaban en la bolsa y en lo forjado con ellos.
// Pone a cada objeto guardado el nombre de su ficha. Lo forjado no guarda su material: se saca de la palabra, el tipo de pieza y el nivel.
const NOMBRE_MALO={colmillo_cornudo:"cuerno",panuelo:"hilo",seda:"hilo",alga_podrida:"hierba",trenza_junco:"hierba",musgo_viejo:"hierba",semilla_driade:"hierba",plumon:"pluma",corteza_seca:"lena",craneo_pez:"pescado"};
function repararNombres(pj){for(const it of [...Object.values(pj.equipo||{}),...(pj.inventario||[])]){if(!it)continue;
 if(it.id&&!it.ranura){const b=it.kg===undefined&&itemBib(it.id);if(b)it.nombre=b.nombre;continue}
 const mal=it.forjada&&/ con (cuerno|hilo|hierba|pluma|lena|pescado)$/.exec(it.d||"");if(!mal)continue;
 const r=Object.values(RECETAS).find(r=>r.gen&&NOMBRE_MALO[r.da.clave]===mal[1]&&r.da.pieza.includes(it.tipo)&&(r.nivel===it.nivel||(it.d.startsWith("Le faltó oficio")&&r.nivel===it.nivel+1)));if(!r)continue;
 const bien=itemBib(r.da.clave).nombre.toLowerCase(),fin=" de "+mal[1];
 it.d=it.d.slice(0,-mal[1].length)+bien;if(it.nombre.endsWith(fin))it.nombre=it.nombre.slice(0,-mal[1].length)+bien}}
// Platos nuevos (mismo precio por punto que la empanada).
Object.assign(OBJ,{
 guiso_cangrejo:{nombre:"Guiso de cangrejo",icono:"racion",precio:16,vida:40,eneP:.2,d:"Cura 40 de Vida y +20 % de Energía"},
 caldo_huesos:{nombre:"Caldo de huesos",icono:"racion",precio:8,vida:15,eneP:.15,d:"Cura 15 de Vida y +15 % de Energía"}});
ampliarTiendas("herreria",l=>[itemBib("lingote_hierro"),...l]);ampliarTiendas("almacen",l=>[itemBib("frasco"),...l]);

// Materiales de los peces raros (pesca.js).
if(typeof MATERIALES_PEZ!=="undefined")Object.assign(BIB.materiales,MATERIALES_PEZ);

// ---------- valores ----------
const valorMat=id=>{const it=itemBib(id);return it?valor(it):1};
const nivelMat=id=>{for(const[esp,F]of Object.entries(FICHA))if([...(F.mat||[]),F.extra].some(m=>m&&m[0]===id))return ESPECIES[esp].nivel;return 1};
// Precio de lo que sale (calidad normal).
function precioReceta(r){const d=r.da;if(d.pieza)return precioEquipo(d.rareza,d.nivel);
 const id=d.objeto||d.material||d.equipo,it=itemBib(id,d.n||1);return valor(it)*(d.n||1)}
// Coste de lo que entra: materiales de monstruo a su valor; lo comprado cuenta doble (se paga entero y se vende a la mitad).
const costeReceta=r=>r.pide.reduce((s,[id,n])=>s+valorMat(id)*n*(COMPRADOS.includes(id)?2:1),0);
// Regla de precios: calidad normal = ni gana ni pierde vendiendo. Coste ≥ precio (no imprime dinero) y coste ≤ 2 × precio
// (sale más barato que comprarlo). El relleno se calcula para cumplirlo.
function rellenar(r,fijos,relleno){const pide=fijos.map(x=>[...x]);let falta=precioReceta(r)-costeReceta({pide});
 if(relleno&&falta>0){const v=valorMat(relleno)*(COMPRADOS.includes(relleno)?2:1),x=pide.find(p=>p[0]===relleno),n=Math.ceil(falta/v);x?x[1]+=n:pide.push([relleno,n])}
 return pide}

// ---------- recetas ----------
const RECETAS={};
const ARMAS_F=["espada","hacha","maza","lanza","daga","arco","baculo"];
// Laúd: además se forja con las armas de las criaturas de cualquier aldea (los jefes, no).
const conLaud=esp=>{const E=ESPECIES[esp];return E.rango!=="jefe"&&!E.jefe};
// Forja: por cada monstruo con materiales, según el tipo de material (sirve también para monstruos nuevos).
for(const[esp,F]of Object.entries(FICHA)){const m=F.mat||[],N=ESPECIES[esp]&&ESPECIES[esp].nivel;if(!N||!m[0])continue;
 const add=(id,clave,rar,tipos,fijos,relleno,extra)=>{const r={mesa:"forja",nombre:`${extra} de ${clave[1].toLowerCase()}`,da:{pieza:tipos,rareza:rar,nivel:N,clave:clave[0],esp},nivel:N,gen:1};r.pide=rellenar(r,fijos,relleno);RECETAS[id]=r};
 if(m[1]&&["colmillo","daga","lanza"].includes(m[1][2]))add("f_arma_"+esp,m[1],"Poco común",conLaud(esp)?[...ARMAS_F,"laud"]:ARMAS_F,[[m[1][0],2],["lingote_hierro",1]],m[0][0],"Armas");
 const t0=m[0][2],sinPolvo=!m[0][0].includes("polvo");
 if(sinPolvo&&["piel","cuero","tela","harapo"].includes(t0))add("f_arm_"+esp,m[0],"Común",t0==="piel"?["cuero","redondo","guantes","botas"]:t0==="cuero"?["cuero","malla","redondo","cometa","casco","guantes","botas"]:["tela"],[],m[0][0],"Ropa y escudos");
 if(m[2]&&["gema","amuleto"].includes(m[2][2]))add("f_joya_"+esp,m[2],"Poco común",["amuleto","anillo"],[[m[2][0],1]],(m[1]||m[0])[0],"Joyas");} // la joya lleva una pieza rara del monstruo; lograda sube a Raro
// Alquimia y cocina: [id, mesa, da (objeto), cantidad, fijos, relleno]. El relleno se calcula con la regla de precios.
[["a_tisana","alquimia","pocion_menor",2,[["frasco",1]],"cola_rata"],
 ["a_rocio_menor","alquimia","tonico_mana_menor",2,[["frasco",1]],"ala_membranosa"],
 ["a_caldo_menor","alquimia","tonico_ene_menor",2,[["frasco",1]],"lengua_sapo"],
 ["a_antidoto","alquimia","antidoto",2,[["frasco",1]],"colmillo_veneno"],
 ["a_vendas","alquimia","vendas",2,[],"harapos"],
 ["a_unguento","alquimia","unguento",2,[["frasco",1]],"piel_sapo"],
 ["a_elixir","alquimia","pocion",2,[["frasco",1]],"baba_verde"],
 ["a_rocio","alquimia","tonico_mana",2,[["frasco",1]],"pluma_arpia"],
 ["a_caldo","alquimia","tonico_ene",2,[["frasco",1]],"colmillo_cornudo"],
 ["a_agua","alquimia","agua_bendita",2,[["frasco",1]],"perla_rio"],
 ["c_empanada","cocina","empanada",2,[],"carne_jabali"],
 ["c_guiso","cocina","guiso_cangrejo",2,[],"carne_cangrejo"],
 ["c_caldo","cocina","caldo_huesos",2,[],"incisivo"]].forEach(([id,mesa,obj,n,fijos,rel])=>{
  const r={mesa,nombre:OBJ[obj].nombre,da:{objeto:obj,n}};r.pide=rellenar(r,fijos,rel);r.nivel=Math.max(...r.pide.map(([m])=>COMPRADOS.includes(m)?1:nivelMat(m)));RECETAS[id]=r});
// Pesca: las tres cañas que solo se forjan y los cebos de legendario, con lo que dejan los peces raros.
if(typeof MATERIALES_PEZ!=="undefined")[["f_cana_hielo","forja","cana_hielo",1,6,[["escama_coraza",8],["piel_resbalosa",8],["lingote_hierro",1]]],
 ["f_cana_mar","forja","cana_mar",1,6,[["espina_pez",12],["nacar_rio",5],["lingote_hierro",2]]],
 ["f_cana_maestra","forja","cana_maestra",1,9,[["nacar_rio",10],["escama_coraza",8],["piel_resbalosa",5]]],
 ["c_cebo_abuelo","cocina","cebo_abuelo",3,6,[["escama_coraza",1],["espina_pez",1],["nacar_rio",2]]],
 ["c_cebo_abuela","cocina","cebo_abuela",3,6,[["nacar_rio",2],["piel_resbalosa",1]]],
 ["c_cebo_brasa","cocina","cebo_brasa",3,6,[["escama_coraza",2],["espina_pez",2]]],
 ["c_cebo_marrajo","cocina","cebo_marrajo",3,6,[["piel_resbalosa",2],["nacar_rio",1],["espina_pez",1]]]].forEach(([id,mesa,obj,n,nivel,pide])=>{RECETAS[id]={mesa,nombre:OBJ[obj].nombre,da:{objeto:obj,n},nivel,pide}});
// Recetas de la biblioteca (colaboradores): se suman tal cual.
for(const[id,r]of Object.entries(BIB.recetas))if(!r.retirado&&!BIB_ERRORES.some(e=>e.startsWith(`recetas «${id}`)))RECETAS[id]={...r,nivel:r.nivel||1};

// ---------- oficio y prueba ----------
const oficioDe=(pj,mesa)=>{const M=MESAS[mesa],o=(pj.oficios||{})[M.oficio];return o!==undefined?o:(M.talento&&pj.talento===M.talento?10:0)};
const extraPrueba=(pj,mesa)=>oficioDe(pj,mesa)/3+(((RAZAS[pj.raza]||{}).forja||{})[MESAS[mesa].oficio]||0)+MESAS[mesa].atr.reduce((s,k)=>s+(pj.atr[k]||0),0)/10+(typeof forjaCodice==="function"?forjaCodice(pj,mesa):0); // + Notas de la Forja Negra (T39)
// mano: lo que suma el trabajo en la ventana (fragua.js), de −15 a +15.
function prueba(pj,mesa,rnd=Math.random,mano=0){const d=1+Math.floor(rnd()*100),t=d+extraPrueba(pj,mesa)+mano;return{d,t:Math.round(t),calidad:t<25?"defectuoso":t>=110?"logrado":"normal"}}
// Probabilidades de la prueba (para mostrarlas al jugador).
function chances(pj,mesa,mano=0){const x=extraPrueba(pj,mesa)+mano,cnt=f=>Array.from({length:100},(_,i)=>f(i+1+x)).filter(Boolean).length;return{def:cnt(t=>t<25),log:cnt(t=>t>=110)}}
// Se aprende haciendo: +1 al oficio si la receta aún enseña (hasta 10 × su nivel + 20), tope 100.
function subirOficio(pj,mesa,r){const M=MESAS[mesa],o=oficioDe(pj,mesa);pj.oficios=pj.oficios||{};pj.oficios[M.oficio]=o;
 if(o<100&&o<10*(r.nivel||1)+20){pj.oficios[M.oficio]=o+1;return 1}return 0}

// ---------- piezas con nombre por reglas ----------
const RAR_ORDEN=["Común","Poco común","Raro","Épico","Legendario"];
const SUST={espada:["Espada","f"],hacha:["Hacha","f"],maza:["Maza","f"],lanza:["Lanza","f"],daga:["Daga","f"],arco:["Arco","m"],baculo:["Báculo","m"],laud:["Laúd","m"],
 cuero:["Jubón","m"],malla:["Cota","f"],tela:["Túnica","f"],redondo:["Escudo","m"],cometa:["Pavés","m"],amuleto:["Amuleto","m"],anillo:["Anillo","m"],casco:["Casco","m"],guantes:["Guantes","mp"],botas:["Botas","fp"]};
const ADJ={defectuoso:{m:"tosco",f:"tosca",mp:"toscos",fp:"toscas"},logrado:{m:"maestro",f:"maestra",mp:"maestros",fp:"maestras"},normal:{m:"",f:"",mp:"",fp:""}};
// Estilos que sabe forjar (estilos.js): los que ya ha visto en una tienda o ha tenido en las manos.
const estilosForja=(pj,tipo)=>estilosDe(tipo).filter(id=>(pj.armeria||{})[id]);
function piezaForjada(r,tipo,calidad,pj,nombre,estilo){if(r.da.unica)return{...piezaNombrada(r.da.unica,calidad==="defectuoso"?"Poco común":"Raro"),forjada:1};const d=r.da,F=FICHA[d.esp]||{},mat=itemBib(d.clave);
 let ri=RAR_ORDEN.indexOf(d.rareza),nivel=d.nivel;
 if(calidad==="logrado"){if(ri<2)ri++} // de Rara para arriba no hay escalón seguro (subirRareza)
 else if(calidad==="defectuoso"){if(ri>0)ri--;else nivel=Math.max(1,nivel-1)}
 const ran=RANURA_DE(tipo==="anillo"?"amuleto":tipo),es=estilo&&ESTILOS[estilo],[s,g]=es?[es.nombre,""]:tipo==="casco"&&typeof CABEZAS!=="undefined"&&CABEZAS[pj.clase]||SUST[tipo],adj=ADJ[calidad][g]||""; // el estilo pone el nombre
 const atr=es&&es.atr?es.atr:d.atr?d.atr[tipo]:ran==="arma"?(ATR_ARMA[tipo]||"fue"):tipo==="anillo"||tipo==="amuleto"?((F.altos||[])[0]||"dfm"):"dff"; // joyas: el atributo fuerte del monstruo
 const limpio=String(nombre||"").replace(/[<>"'&]/g,"").trim().slice(0,28);
 return{nombre:limpio||`${s}${adj?" "+adj:""} de ${mat.nombre.toLowerCase()}`,ranura:tipo==="anillo"?"anillo":ran,tipo,rareza:RAR_ORDEN[ri],nivel,atr,
  dosManos:ran==="arma"&&esDosManos({tipo,estilo}),...(es?{estilo}:{}),forjada:1,d:`${calidad==="logrado"?"Obra lograda. ":calidad==="defectuoso"?"Le faltó oficio. ":""}Hecha por ${pj.nombre} con ${mat.nombre.toLowerCase()}`}}

// Épica: nunca es segura. Solo en una obra lograda, con material de un jefe o con una receta que ya era rara, y según el oficio y la mano; la suerte suma.
// Las recetas corrientes pueden llegar hasta Rara por el mismo camino.
const topeRareza=r=>r.da.rareza==="Raro"||((ESPECIES[r.da.esp]||{}).rango==="jefe")?3:2;
function probSubir(r,it,pj,calidad,mano=0){const ri=RAR_ORDEN.indexOf(it.rareza);if(calidad!=="logrado"||ri<1||ri>=topeRareza(r))return 0;
 const merito=Math.min(50,(oficioDe(pj,r.mesa)-50)/2+Math.max(0,mano));return merito>0?merito+bonoSuerte(pj):0}
function subirRareza(r,it,pj,calidad,mano,rnd){const p=probSubir(r,it,pj,calidad,mano);if(p&&rnd()*100<p)it.rareza=RAR_ORDEN[RAR_ORDEN.indexOf(it.rareza)+1]}

// ---------- acciones (devuelven {error} o el resultado; no tocan nada si hay error) ----------
const tieneN=(pj,id)=>pj.inventario.filter(i=>i.id===id).reduce((s,i)=>s+(i.n||1),0);
const conoce=(pj,id)=>(pj.recetas||[]).includes(id);
function quitarMat(pj,id,n){for(const x of pj.inventario.filter(i=>i.id===id)){const k=Math.min(n,x.n||1);x.n=(x.n||1)-k;n-=k;if(x.n<=0)pj.inventario.splice(pj.inventario.indexOf(x),1);if(!n)break}}
function faltan(pj,r){return r.pide.filter(([m,n])=>tieneN(pj,m)<n).map(([m,n])=>[m,n-tieneN(pj,m)])}
function hacerReceta(pj,id,op={},rnd=Math.random){const r=RECETAS[id];if(!r)return{error:"No existe esa receta."};
 if(!conoce(pj,id))return{error:"Aún no conoces esa receta."};
 const f=faltan(pj,r);if(f.length)return{error:"Te falta: "+f.map(([m,n])=>`${itemBib(m).nombre} ×${n}`).join(", ")};
 if(r.da.pieza&&!r.da.pieza.includes(op.tipo))return{error:"Elige qué pieza quieres hacer."};
 if(op.estilo&&!estilosForja(pj,op.tipo).includes(op.estilo))return{error:"Aún no conoces ese estilo."};
 const p=prueba(pj,r.mesa,rnd,op.mano||0);let it;
 if(r.da.unica)it=acabarUnica(r,pj,p.calidad,op.mano||0,rnd);
 else if(r.da.pieza){it=piezaForjada(r,op.tipo,p.calidad,pj,op.nombre,op.estilo);subirRareza(r,it,pj,p.calidad,op.mano||0,rnd);it.rasgos=rasgosForja(r,it,p.calidad,op,rnd)} // fragua.js: dos piezas de la misma receta no salen iguales
 else{const d=r.da,n=d.n||1,k=p.calidad==="defectuoso"?Math.max(1,Math.floor(n/2)):p.calidad==="logrado"&&!/^cana_/.test(d.objeto)?n+1:n; /* una caña nunca sale doble: venderlas daría dinero */it=itemBib(d.objeto||d.material||d.equipo,k);if(it.id)it.n=k}
 const copia=JSON.stringify(pj.inventario);r.pide.forEach(([m,n])=>quitarMat(pj,m,n));
 if(!aBolsa(pj,it)){pj.inventario=JSON.parse(copia);return{error:"La bolsa está llena."}} // no se pierden materiales
 return{item:it,prueba:p,sube:subirOficio(pj,r.mesa,r)}}
// Experimentar: eliges 2 o 3 materiales. Si son justo los de una receta de esa mesa que no conoces, la descubres (sin gastar nada).
// Si no, se pierde 1 de cada uno; si van por buen camino (parte de una receta), te lo dice.
function experimentar(pj,mesa,ids){ids=[...new Set(ids)];if(ids.length<1||ids.length>3)return{error:"Elige de 1 a 3 materiales."};
 if(ids.some(id=>tieneN(pj,id)<1))return{error:"No tienes esos materiales."};
 const set=ids.slice().sort().join("|"),cands=Object.entries(RECETAS).filter(([id,r])=>r.mesa===mesa&&!conoce(pj,id));
 const hit=cands.find(([,r])=>r.pide.map(p=>p[0]).sort().join("|")===set);
 if(hit){(pj.recetas=pj.recetas||[]).push(hit[0]);return{descubre:hit[0]}}
 ids.forEach(id=>quitarMat(pj,id,1));
 return{pista:cands.some(([,r])=>ids.every(id=>r.pide.some(p=>p[0]===id)))}}
// Lo que enseña el maestro: recetas de monstruos que ya derrotaste (o sin monstruo). Precio: 10 + 5 × nivel.
const precioEnsenar=r=>10+5*(r.nivel||1);
function ensenables(pj,mesa,derrotados){return Object.entries(RECETAS).filter(([id,r])=>r.mesa===mesa&&!conoce(pj,id)&&pj.nivel>=(r.desde||1)&&
 r.pide.every(([m])=>COMPRADOS.includes(m)||!FICHA_DE(m)||derrotados(FICHA_DE(m)))).map(([id])=>id)}
const FICHA_DE=id=>Object.keys(FICHA).find(esp=>[...(FICHA[esp].mat||[]),FICHA[esp].extra].some(m=>m&&m[0]===id));
function aprenderReceta(pj,id){const r=RECETAS[id];if(!r||conoce(pj,id))return{error:"No hay nada que aprender."};const p=precioEnsenar(r);
 if(pj.cobre<p)return{error:`No te alcanza: son ${dinero(p)}.`};pj.cobre-=p;(pj.recetas=pj.recetas||[]).push(id);return{pagado:p}}
// Recetas con las que se empieza: una por mesa.
const RECETAS_INICIO=["a_tisana","c_caldo","f_arm_lobo"];
function prepararOficios(pj){pj.recetas=pj.recetas||RECETAS_INICIO.filter(id=>RECETAS[id]);pj.oficios=pj.oficios||{}}

// ---------- categorías de tiendas y recetas ----------
const ORDEN_CAT=["Armas","Armaduras y escudos","Accesorios","Vida","Maná","Energía","Remedios","Comida","Pesca y utensilios","Consumibles","Materiales","Otros"];
const catRanura=r=>r==="arma"?"Armas":r==="anillo"||r==="cuello"?"Accesorios":"Armaduras y escudos";
// Qué restaura o hace un consumible (para las recetas de alquimia y cocina).
const catEfecto=o=>o.util||o.cebo?"Pesca y utensilios":o.icono==="racion"||o.eneP?"Comida":o.vida?"Vida":o.mana?"Maná":o.ene?"Energía":o.quita?"Remedios":"Otros";
// En las tiendas los consumibles van juntos; la caña y los cebos, aparte.
function catObjeto(it){if(it.ranura)return catRanura(it.ranura);const o=it.id&&OBJ[it.id];if(o){const c=catEfecto(o);return c==="Pesca y utensilios"?c:"Consumibles"}return it.material?"Materiales":"Otros"}
function catReceta(r){const d=r.da;if(d.pieza)return catRanura(RANURA_DE(d.pieza[0]));const it=itemBib(d.objeto||d.material||d.equipo);return it.id&&OBJ[it.id]?catEfecto(OBJ[it.id]):catObjeto(it)}
// Lista con un título por categoría. fila(x, i) recibe la posición original de x en la lista.
function porCategorias(lista,cat,fila){const g={};lista.forEach((x,i)=>{const c=cat(x);(g[c]=g[c]||[]).push(fila(x,i))});
 return ORDEN_CAT.filter(c=>g[c]).map(c=>`<h4 class="cat">${c}</h4>${g[c].join("")}`).join("")}

// Tiendas y baúl: un cuadro por categoría y solo se ve la lista del cuadro abierto. clave: columna (p. ej. "comprar").
// Encima de las columnas hay un buscador (mira en todas las categorías), un orden y «Solo lo que puedo usar»; dentro de una
// categoría larga, botones por tipo. La búsqueda y el tipo se borran al volver a abrir; el orden y la casilla se recuerdan.
const CAT_ABIERTA={},SUB_ABIERTA={},FILTRO={q:"",orden:"",uso:false,pj:null,texto:null};
const ORDENES={"":"Como en la tienda",nivel:"Mayor nivel primero",precio:"Más baratos primero",nombre:"Por nombre"};
const TIPO_PLURAL={espada:"Espadas",hacha:"Hachas",maza:"Mazas",lanza:"Lanzas",arco:"Arcos",baculo:"Báculos",daga:"Dagas",laud:"Laúdes",no:"Vendas",tela:"Túnicas",cuero:"Cuero",malla:"Mallas",redondo:"Escudos",cometa:"Escudos",casco:"Cascos",guantes:"Guantes",botas:"Botas",anillo:"Anillos",amuleto:"Collares"};
function subCat(it){if(it.ranura)return TIPO_PLURAL[it.tipo]||"Otros";const o=it.id&&OBJ[it.id],c=o&&catEfecto(o);return c&&c!=="Pesca y utensilios"?c:""}
const sinTildes=t=>String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const puedeUsar=(pj,it)=>!it.ranura||!((it.nivel||1)>pj.nivel||armaVetada(pj,it)||faltaReq(pj,it));
function reiniciaFiltro(){FILTRO.q="";for(const k in SUB_ABIERTA)delete SUB_ABIERTA[k]}
const filtroHTML=pj=>`<div class="filtro"><input type="search" id="tq" placeholder="Buscar: espada, fuerza, maná…" aria-label="Buscar un objeto" autocomplete="off" value="${FILTRO.q.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}"><select id="tord" aria-label="Orden">${Object.entries(ORDENES).map(([k,t])=>`<option value="${k}"${k===FILTRO.orden?" selected":""}>${t}</option>`).join("")}</select><label><input type="checkbox" id="tuso"${FILTRO.uso?" checked":""}> Solo lo que puedo usar</label></div>`;
function cuadrosCat(lista,cat,icono,fila,clave){const pals=sinTildes(FILTRO.q).split(/\s+/).filter(Boolean),pj=FILTRO.pj;
 const vale=it=>(!FILTRO.uso||puedeUsar(pj,it))&&(!pals.length||(t=>pals.every(p=>t.includes(p)))(sinTildes(`${cat(it)} ${subCat(it)} ${FILTRO.texto(it)}`)));
 const g={};lista.forEach((x,i)=>{if(!vale(x))return;const c=cat(x);(g[c]=g[c]||[]).push(i)});
 const cmp={nivel:(a,b)=>(b.nivel||0)-(a.nivel||0),precio:(a,b)=>valor(a)-valor(b),nombre:(a,b)=>a.nombre.localeCompare(b.nombre,"es")}[FILTRO.orden];
 const cs=ORDEN_CAT.filter(c=>g[c]),filas=l=>(cmp?[...l].sort((a,b)=>cmp(lista[a],lista[b])):l).map(i=>fila(lista[i],i)).join("");
 if(!cs.length)return lista.length?`<p class="nota">${pals.length?"Nada coincide con la búsqueda.":"Aquí no hay nada que puedas usar todavía."}</p>`:"";
 if(pals.length)return cs.map(c=>`<h4 class="cat">${c}</h4>${filas(g[c])}`).join("");
 let a=CAT_ABIERTA[clave];if(a===undefined&&cs.length===1)a=cs[0];if(a&&!g[a])a="";
 let chips="",ver=a?g[a]:[];
 if(a){const t={};g[a].forEach(i=>{const s=subCat(lista[i]);if(s)(t[s]=t[s]||[]).push(i)});const ts=Object.keys(t);
  if(ts.length>1&&g[a].length>5){const s=t[SUB_ABIERTA[clave]]?SUB_ABIERTA[clave]:"";if(s)ver=t[s];
   chips=`<div class="subcats">${["",...ts.sort((x,y)=>x.localeCompare(y,"es"))].map(n=>`<button class="sec" data-sub="${clave}|${n}" aria-pressed="${n===s}">${n||"Todo"} <small>${n?t[n].length:g[a].length}</small></button>`).join("")}</div>`}}
 return`<div class="cats">${cs.map(c=>`<button class="cuadro-cat" data-cat="${clave}|${c}" aria-expanded="${c===a}"><canvas class="ico" width="32" height="32" data-i="${icono(lista[g[c][0]])}"></canvas><b>${c}</b><small>${g[c].length}</small></button>`).join("")}</div>${a?`<h4 class="cat">${a}</h4>${chips}${filas(ver)}`:'<p class="nota">Elige un tipo para ver sus objetos, o búscalo arriba.</p>'}`}

// Artículo delante del nombre de una especie: «del lobo de pradera», «de la rata de granero».
const ESP_FEM=/^(Rata|Serpiente|Araña|Dríade|Arpía|Gárgola|Cabra|Medusa|Garza|Salamandra|Rana|Polilla|Chispa|Veleta|Anguila|Sanguijuela) |^(Arpía|Gárgola|Salamandra)$/;
function deEspecie(n){if(n.startsWith("El "))return`del ${n.slice(3)}`;if(n.startsWith("La "))return`de la ${n.slice(3)}`;
 if(/^(Dosmarcas|Tenazas|Madre|Pico)\b/.test(n))return`de ${n}`;return`${ESP_FEM.test(n)?"de la":"del"} ${n.toLowerCase()}`}
const MESA_ABIERTA={}; // receta desplegada en cada mesa y pestaña, para no perderla al redibujar

// ---------- ventana (la abre juego.js con sus utilidades en ctx) ----------
// ctx: {E, abrirModal, cerrarModal, aviso, guardar, pasar, registrar, actualizar, esc, conf(npc), resumen(pj,it), comparar(pj,it)}
function abrirMesa(mesa,ctx,pest="recetas"){const M=MESAS[mesa],{E,esc}=ctx,pj=E.pj;prepararOficios(pj);
 const libre=(M.talento&&pj.talento===M.talento)||ctx.conf(M.npc)>=3,ch=chances(pj,mesa);
 const ico=k=>`<canvas class="ico" width="32" height="32" data-i="${esc(k)}"></canvas>`;
 // Lo que da cada pieza: las armas, su daño y con qué escala; lo demás, su atributo.
 const bono=(r,t,e)=>{const m=piezaForjada(r,t,"normal",pj,"",e),k=m.atr;return m.ranura==="arma"?danoTxt(pj,m)+(m.dosManos?" (dos manos)":""):`${ATR_NOMBRE[k]} +${(conEquipo(pj.atr[k],m)-pj.atr[k]).toFixed(1)}${m.dosManos?" (dos manos)":""}`};
 const icoObj=it=>ico(icoK2(it)).replace("<canvas ",`<canvas${rarK(it)} `);
 // T81: en Aprender el nombre no da pistas de los materiales que pide la receta
 const nomAprender=r=>r.da.pieza&&!r.da.unica&&ESPECIES[r.da.esp]?`${r.nombre.split(" de ")[0]} ${deEspecie(ESPECIES[r.da.esp].nombre)}`:r.nombre;
 const producto=r=>itemBib(r.da.objeto||r.da.material||r.da.equipo);
 // Cada receta es una línea con su icono; al desplegarla salen los detalles. Solo una abierta a la vez.
 const plegable=(id,r,nombre,estado,cuerpo,sola)=>{const it=r.da.pieza?piezaForjada(r,r.da.pieza[0],"normal",pj):producto(r);
  return`<details class="mision receta-l" name="receta" data-rec="${id}"${MESA_ABIERTA[mesa+pest]===id||sola?" open":""}><summary>${icoObj(it)}<span><b>${esc(nombre)}</b><small>nivel ${r.nivel}${r.da.pieza?` · ${r.da.rareza.toLowerCase()}`:""}</small></span>${estado}</summary>${cuerpo}</details>`};
 // Piezas que puede sacar la receta, como botones con icono.
 const elegir=(id,r)=>`<div class="piezas" data-pzs="${id}">${r.da.pieza.map(t=>`<button type="button" class="pz" data-pz="${t}" aria-pressed="false">${ico(t)}<span>${esc(SUST[t][0])}</span></button>`).join("")}</div>`;
 const sale=r=>{const it=producto(r);return`<div class="art"${rarK(it)}>${ico(icoK2(it))}<div><b>${r.da.n||1} × ${esc(it.nombre)}</b>${OBJ[it.id]?`<small>${esc(OBJ[it.id].d)}</small>`:""}</div></div>`};
 const ings=r=>`<div class="ings">${r.pide.map(([m,n])=>{const t=tieneN(pj,m),it=itemBib(m)||{id:m,nombre:m};return`<span class="${t>=n?"hay":"falta"}">${ico(icoK2(it))}${esc(it.nombre)} <b>${t}/${n}</b></span>`}).join("")}</div>`;
 const mias=Object.keys(RECETAS).filter(id=>RECETAS[id].mesa===mesa&&conoce(pj,id)).sort((a,b)=>RECETAS[a].nivel-RECETAS[b].nivel);
 const mats=pj.inventario.filter(i=>i.material);
 const derrot=esp=>E.bestiario&&E.bestiario[esp]&&E.bestiario[esp].derrotados>0,ens=ensenables(pj,mesa,derrot);
 const tab=(k,t)=>`<button class="${pest===k?"":"sec"}" data-p="${k}" aria-selected="${pest===k}">${t}</button>`;
 let cuerpo="";
 if(pest==="recetas")cuerpo=(mesa==="forja"&&mias.length?`<p class="nota">La pieza la trabajas tú: cuanto mejor lo hagas, más fácil que salga lograda.</p>`:"")+(mias.length?porCategorias(mias,id=>catReceta(RECETAS[id]),id=>{const r=RECETAS[id],ok=!faltan(pj,r).length;
  return plegable(id,r,r.nombre,ok?`<em class="hay">Listo</em>`:`<em class="falta">Faltan materiales</em>`,`${ings(r)}${r.da.pieza?`${elegir(id,r)}<select data-t="${id}" aria-label="Estilo">${r.da.pieza.map(t=>["",...estilosForja(pj,t)].map(e=>`<option value="${t}|${e}">${e?esc(ESTILOS[e].nombre):SUST[t][0]} · ${bono(r,t,e)}</option>`).join("")).join("")}</select><div class="vista" data-pv="${id}"></div>${r.da.unica&&r.da.rareza==="Legendario"?`<p class="nota">${textoLegendaria(pj,r.da.unica)}</p>`:""}<input data-n="${id}" maxlength="28" placeholder="Nombre propio (opcional)">`:sale(r)}<button data-h="${id}"${ok?"":' disabled style="opacity:.45"'}>${M.verbo}</button>`,mias.length===1)}):`<p class="nota">No conoces recetas de esta mesa.</p>`);
 if(pest==="experimentar")cuerpo=`<p class="nota">Elige de 1 a 3 materiales. Si forman una receta que no conoces, la descubres sin gastarlos. Si no, pierdes 1 de cada uno.${ctx.enRed?"":" Tarda 30 minutos."}</p>`+
  (mats.length?`<div class="piezas mats">${mats.map(it=>`<label class="pz art"${rarK(it)}><input type="checkbox" data-x="${esc(it.id)}">${ico(icoK2(it))}<span>${esc(it.nombre)} ×${it.n||1}</span></label>`).join("")}</div><div class="botones"><button id="exp">Probar la mezcla</button></div>`:`<p class="nota">No llevas materiales.</p>`);
 if(pest==="aprender")cuerpo=`<p class="nota">${esc(NPCS[M.npc].nombre)} te enseña recetas de monstruos que ya has vencido. Lo que piden lo sabrás al aprenderlas.</p>`+(ens.length?porCategorias(ens,id=>catReceta(RECETAS[id]),id=>{const r=RECETAS[id],p=precioEnsenar(r),no=pj.cobre<p;
  return plegable(id,r,nomAprender(r),`<em class="${no?"falta":"hay"}">${dinero(p)}</em>`,`${r.da.pieza?`${elegir(id,r)}<div class="muestra" data-mu="${id}"></div>`:sale(r)}<button data-a="${id}"${no?' disabled style="opacity:.45"':""}>Aprender (${dinero(p)})</button>`,ens.length===1)}):`<p class="nota">Ahora no tiene nada nuevo que enseñarte. Vence a otros monstruos y vuelve.</p>`);
 ctx.abrirModal(`<h2>${esc(M.nombre)}</h2><p class="papel">${M.oficioN} ${oficioDe(pj,mesa)}/100 · Sale mal ${ch.def} % · Sale lograda ${ch.log} % · ${libre?"Uso libre":`Uso: ${dinero(MESA_ALQUILER)}`} · Llevas ${dinero(pj.cobre)}</p>
  <div class="botones pestanas">${tab("recetas","Recetas")}${tab("experimentar","Experimentar")}${tab("aprender","Aprender")}</div>${cuerpo}<div class="botones"><button id="ok" class="sec">Salir</button></div>`,1);
 const Q=s=>document.querySelectorAll("#modal "+s);Q("canvas.ico").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
 Q("details.receta-l").forEach(d=>d.ontoggle=()=>{const k=mesa+pest,id=d.dataset.rec;if(d.open)MESA_ABIERTA[k]=id;else if(MESA_ABIERTA[k]===id)delete MESA_ABIERTA[k]});
 const marcar=(id,tipo)=>Q(`[data-pzs="${id}"] [data-pz]`).forEach(b=>b.setAttribute("aria-pressed",b.dataset.pz===tipo));
 const pintar=v=>v.querySelectorAll("canvas").forEach(c=>c.getContext("2d").drawImage(ICONO(c.dataset.i),0,0));
 const ficha=(m,nombre,nota)=>`<div class="art"${rarK(m)}>${ico(icoK2(m))}<div><b>${esc(nombre)}</b><small>${esc(ctx.resumen(pj,m))} · vale ${dinero(precioEquipo(m.rareza,m.nivel))}</small>${nota?`<small>${nota}</small>`:""}</div></div>`;
 // Vista previa de la pieza elegida tal como sale en una forja normal (sin rasgos: esos se ven al acabarla).
 const vista=v=>{const id=v.dataset.pv,sel=Q(`[data-t="${id}"]`)[0],[tipo,estilo]=sel.value.split("|"),m=piezaForjada(RECETAS[id],tipo,"normal",pj,Q(`[data-n="${id}"]`)[0].value,estilo),abierta=(v.querySelector("details")||{}).open;
  // El desplegable de estilos solo enseña los de la pieza marcada, y se esconde si no hay más que el normal.
  let n=0;for(const o of sel.options){const si=o.value.startsWith(tipo+"|");o.hidden=o.disabled=!si;n+=si}sel.hidden=n<2;marcar(id,tipo);
  v.innerHTML=`${ficha(m,m.nombre,"Así queda si sale normal, sin contar sus rasgos.")}<details${abierta?" open":""}><summary>Comparar con lo que llevas</summary>${ctx.comparar(pj,m)}</details>`;pintar(v)};
 Q(".vista").forEach(v=>{const id=v.dataset.pv,sel=Q(`[data-t="${id}"]`)[0],nom=Q(`[data-n="${id}"]`)[0];vista(v);sel.oninput=sel.onchange=nom.oninput=nom.onchange=()=>vista(v);
  Q(`[data-pzs="${id}"] [data-pz]`).forEach(b=>b.onclick=()=>{sel.value=b.dataset.pz+"|";vista(v)})});
 // En Aprender, la muestra no dice el material: solo el tipo de pieza y lo que da.
 Q(".muestra").forEach(v=>{const id=v.dataset.mu,r=RECETAS[id],ver=t=>{const m=piezaForjada(r,t,"normal",pj);marcar(id,t);v.innerHTML=ficha(m,r.da.unica?m.nombre:SUST[t][0]);pintar(v)};
  Q(`[data-pzs="${id}"] [data-pz]`).forEach(b=>b.onclick=()=>ver(b.dataset.pz));ver(r.da.pieza[0])});
 const otra=p=>abrirMesa(mesa,ctx,p),hecho=t=>{ctx.registrar(t);ctx.guardar();ctx.actualizar();otra(pest);ctx.aviso(t,t.length>100)};
 const pagar=()=>{if(libre)return true;if(pj.cobre<MESA_ALQUILER){ctx.aviso("No te alcanza para el uso de la mesa.");return false}pj.cobre-=MESA_ALQUILER;return true};
 Q("[data-p]").forEach(b=>b.onclick=()=>otra(b.dataset.p));
 const frase=(R,ch)=>{const pOk=100-ch.def,c={defectuoso:`Te sale tosco: había un ${pOk} % de que saliera bien y esta vez no hubo suerte`,logrado:`¡Te sale una obra lograda! Solo había un ${ch.log} % de lograrla`,normal:`Te sale bien: había un ${pOk} % de que saliera bien`}[R.prueba.calidad]; // N11: sin números de dado; probabilidad y resultado
  return`${c}. ${R.item.nombre}${R.item.n>1?" ×"+R.item.n:""}${R.item.rareza&&R.item.ranura?` (${R.item.rareza}, nivel ${R.item.nivel})`:""}.${(R.item.rasgos||[]).map(x=>` ${rasgoTxt(x)}.`).join("")}${R.sube?` ${M.oficioN} sube a ${oficioDe(pj,mesa)}.`:""}`};
 Q("[data-h]").forEach(b=>b.onclick=()=>{const id=b.dataset.h,r=RECETAS[id],t=document.querySelector(`#modal [data-t="${id}"]`),n=document.querySelector(`#modal [data-n="${id}"]`),[tipo,estilo]=t?t.value.split("|"):[],op={tipo,estilo,nombre:n&&n.value},min=r.minutos||M.min;
  if(r.da.pieza){ // en la ventana (fragua.js): se ensaya sobre una copia para avisar antes de empezar; lo de verdad se gasta al acabar
   if(!libre&&pj.cobre<MESA_ALQUILER)return ctx.aviso("No te alcanza para el uso de la mesa.");
   const e=hacerReceta(JSON.parse(JSON.stringify(pj)),id,op).error;if(e)return ctx.aviso(e);ctx.cerrarModal();
   return abrirFragua({r,tipo:op.tipo,estilo:op.estilo,maestro:NPCS[M.npc].nombre,volver:()=>abrirMesa(mesa,ctx,"recetas"),avisar:t=>ctx.aviso(t,1),hacer:o=>{const ch=chances(pj,mesa,o.mano),R=hacerReceta(pj,id,{...op,...o});
    if(R.error){ctx.actualizar();return{titulo:"No se pudo terminar",html:`<p>${esc(R.error)}</p>`,texto:R.error}}
    if(!libre)pj.cobre-=Math.min(pj.cobre,MESA_ALQUILER);const it=R.item,texto=frase(R,ch);ctx.registrar(texto);ctx.guardar();ctx.actualizar();
    return{item:it,calidad:R.prueba.calidad,texto,titulo:it.nombre,html:`<p>${{logrado:"¡Obra lograda!",normal:"Sale bien.",defectuoso:"Sale tosca."}[R.prueba.calidad]} ${it.rareza}, nivel ${it.nivel}. Tu trabajo: ${o.mano>0?"+":o.mano<0?"−":""}${Math.abs(o.mano)} a la prueba.</p>${it.rasgos.map(x=>`<p class="${rasgoMalo(x)?"mal":"efi"}">${esc(rasgoTxt(x))}</p>`).join("")}${R.sube?`<p class="nota">${M.oficioN} sube a ${oficioDe(pj,mesa)}.</p>`:""}`}}})}
  if(!pagar())return;const R=hacerReceta(pj,id,op);if(R.error){if(!libre)pj.cobre+=MESA_ALQUILER;return ctx.aviso(R.error)}
  ctx.pasar(min);hecho(frase(R,ch))});
 if(document.getElementById("exp"))document.getElementById("exp").onclick=()=>{const ids=[...Q("[data-x]:checked")].map(x=>x.dataset.x);if(!ids.length)return ctx.aviso("Marca algún material.");
  if(!pagar())return;const R=experimentar(pj,mesa,ids);if(R.error){if(!libre)pj.cobre+=MESA_ALQUILER;return ctx.aviso(R.error)}ctx.pasar(30);
  hecho(R.descubre?`¡Descubres una receta: ${RECETAS[R.descubre].nombre}!`:R.pista?"No sale nada, pero vas por buen camino: falta algo.":"No sale nada útil. Pierdes 1 de cada material.")};
 Q("[data-a]").forEach(b=>b.onclick=()=>{const R=aprenderReceta(pj,b.dataset.a);if(R.error)return ctx.aviso(R.error);ctx.pasar(30);hecho(`${NPCS[M.npc].nombre} te enseña: ${RECETAS[b.dataset.a].nombre} (${dinero(R.pagado)}).`)});
 document.getElementById("ok").onclick=ctx.cerrarModal}

if(typeof module!=="undefined")module.exports={MESAS,RECETAS,prueba,chances,hacerReceta,experimentar,aprenderReceta,ensenables,piezaForjada,precioReceta,costeReceta,oficioDe,subirOficio,prepararOficios};

