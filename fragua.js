// fragua.js — forjar a mano y en vivo: la pieza pide cosas con lo que se ve en ella y el jugador responde con cuatro botones; luego, el temple. Y variedad de las piezas. Se carga después de forja.js.
// La regla de la forja no cambia (1d100 + oficio/3 + atributos/10): lo bien que trabajas le suma entre −15 y +15 («mano»).
// Tiempo (Alvaro, 23-12-2026): no hay duración fija. El reloj del juego corre como siempre lo que el jugador tarde.
// Variedad: cada pieza forjada guarda it.rasgos=[{n, …}] con uno o dos rasgos buenos y, a veces, uno malo. Los lee efectosPieza (estilos.js). Las piezas viejas no llevan.
// Claves: dan, crit, acierto, perfora (puntos de %); def (fracción de su defensa); mod:{atributo:fracción}; est:{estado:% de causarlo}.
// Arte opcional: arte/forja/fragua_*.png (herramientas y piezas a medio hacer) y arte/fondos/fondo_forja.png (640×360, solo pared y suelo); si falta, se pinta aquí. El puesto de cada oficio (fragua, yunque, banco, caldero, barril) va siempre encima.

// ---------- rasgos ----------
// [nombre, clave, mínimo, máximo]; clave "mod.vel" = atributo. Cada temple tiene sus rasgos buenos.
const TEMPLES={
 agua:{tono:"#5fa2d8",dice:["Queda dura: mejor filo y más daño al penetrar.","Queda dura: aguanta mejor los golpes.","Brilla más: Suerte y Magia."],
  arma:[["Filo fino","crit",2,5],["Punta dura","perfora",4,9]],defensa:[["Capas duras","def",.05,.1]],joya:[["Brillo vivo","mod.sue",.03,.06],["Piedra clara","mod.mag",.02,.05]]},
 aceite:{tono:"#c98a2a",dice:["Queda equilibrada: acierta más y golpea mejor.","Queda flexible: deja moverse y protege de la magia.","Queda firme: Defensa mágica."],
  arma:[["Bien equilibrada","acierto",3,7],["Peso justo","dan",3,6]],defensa:[["Buen ajuste","mod.des",.02,.05],["Forro grueso","mod.dfm",.03,.06]],joya:[["Engaste limpio","mod.dfm",.03,.06]]},
 aire:{tono:"#cfd6de",dice:["Queda ligera: más Velocidad o Destreza.","Queda ligera: más Velocidad.","Queda fina: Velocidad y Destreza."],
  arma:[["Hoja ligera","mod.vel",.03,.06],["Agarre firme","mod.des",.02,.05]],defensa:[["Aligerada","mod.vel",.03,.06]],joya:[["Montura fina","mod.vel",.03,.05],["Montura suave","mod.des",.02,.04]]}};
const FALLOS={arma:[["Mal equilibrada","acierto",-5,-2],["Golpe flojo","dan",-4,-2],["Pesada","mod.vel",-.04,-.02]],
 defensa:[["Uniones flojas","def",-.07,-.03],["Rígida","mod.vel",-.04,-.02],["Estorba al moverse","mod.des",-.04,-.02]],
 joya:[["Engaste flojo","mod.dfm",-.04,-.02],["Montura pesada","mod.vel",-.03,-.02]]};
// Rasgos que se contradicen: [bueno, malo, cómo se llama ahora el malo en las piezas viejas que ya llevaban los dos]. Una pieza nueva nunca junta los dos.
const CHOCAN=[["Peso justo","Pesada","Torpe de manejar"],["Buen ajuste","Uniones flojas","Costuras flojas"]];
// Nombres que no pegan con la pieza: un arco no tiene filo ni un báculo hoja. Los números no cambian.
const CON_HOJA=["espada","hacha","daga","lanza"],CON_PUNTA=["espada","daga","lanza","arco"];
function nombreRasgo(n,tipo){if(n==="Filo fino"&&!CON_HOJA.includes(tipo))return"Golpe certero";if(n==="Hoja ligera"&&!CON_HOJA.includes(tipo))return"Poco peso";if(n==="Punta dura"&&!CON_PUNTA.includes(tipo))return"Golpe penetrante";return n==="Estorba al mover los brazos"?"Estorba al moverse":n}
// Partidas guardadas: recorre todo (bolsa, baúl, equipo de compañeros…) y cambia solo el nombre; la pieza conserva sus números.
function sinContradiccion(o){if(!o||typeof o!=="object")return;if(Array.isArray(o.rasgos))for(const[b,m,n]of CHOCAN)if(o.rasgos.some(x=>x&&x.n===b))o.rasgos.forEach(x=>{if(x&&x.n===m)x.n=n});if(Array.isArray(o.rasgos))o.rasgos.forEach(x=>{if(x&&x.n)x.n=nombreRasgo(x.n,o.tipo)});Object.values(o).forEach(sinContradiccion)}
// Un arma puede heredar el estado que causa el monstruo del que sale; una armadura o joya, su atributo fuerte. Sin aturdir ni dormir: serían demasiado fuertes.
const HUELLA_EST=["Veneno","Sangrado","Quemadura","Ralentizado","Ceguera","Enredado","Debilitado","Miedo"],HUELLA_ATR=["fue","des","mag","sue","vel","dff","dfm"];
const grupoPieza=it=>it.ranura==="arma"?"arma":["cuello","anillo"].includes(it.ranura)?"joya":"defensa";
function huella(r,g){const F=FICHA[r.da.esp];if(!F||!ESPECIES[r.da.esp])return null;const n="Herencia: "+ESPECIES[r.da.esp].nombre.toLowerCase();
 if(g==="arma"){const h=(F.habs||[]).find(h=>h.est&&HUELLA_EST.includes(h.est[0]));return h?[n,"est."+h.est[0],4,8]:null}
 const k=(F.altos||[]).find(k=>HUELLA_ATR.includes(k));return k?[n,"mod."+k,.02,.05]:null}
// t: 0 a 1, en qué punto del margen cae.
function rasgoDe([n,clave,a,b],t){const v=a+(b-a)*t,[k,s]=clave.split("."),x=k==="mod"||k==="def"?Math.round(v*100)/100:Math.round(v);return s?{n,[k]:{[s]:x}}:{n,[k]:x}}
// Cuanto más rara, más características: de Rara para arriba una es daño de otro tipo (o resistencia a él) y la Épica trae además una pasiva.
// Las cifras crecen con el nivel de la pieza (nivel 30: +10 de daño de fuego).
const ELEMENTOS=["Fuego","Hielo","Rayo","Luz"];
function especiales(ri,g,nivel,rnd){const t=ELEMENTOS[Math.floor(rnd()*ELEMENTOS.length)],out=[];
 if(ri>=2)out.push(g==="arma"?{n:"Esencia de "+t.toLowerCase(),elem:{[t]:Math.round(2+.27*nivel)}}:{n:"Guarda contra "+t.toLowerCase(),res:{[t]:-Math.min(.35,Math.round(10+nivel/5)/100)}});
 if(ri>=3)out.push(g==="arma"?{n:"Sed de vida",vamp:Math.round(4+nivel/15)}:{n:"Paso escurridizo",esquiva:Math.round(4+nivel/15)});
 return out}
// Tosca: un fallo. Normal: un rasgo bueno y 35 % de llevar además un fallo. Lograda: dos buenos distintos. Una pieza más rara nunca trae menos que su rareza.
function rasgosForja(r,it,calidad,op={},rnd=Math.random){const g=grupoPieza(it),t=TEMPLES[op.temple]||Object.values(TEMPLES)[Math.floor(rnd()*3)],h=huella(r,g),mano=op.mano||0,out=[];
 const usadas=[],saca=(l,x)=>{l=l.filter(c=>!usadas.includes(c[1])&&!CHOCAN.some(([b,m])=>c[0]===m&&out.some(x=>x.n===b)));const c=l[Math.floor(rnd()*l.length)];if(!c)return;usadas.push(c[1]);out.push(rasgoDe(c,x()))}; // ni repetido, ni bueno y malo en lo mismo, ni contradictorio
 const ri=RAR_ORDEN.indexOf(it.rareza),extra=especiales(ri,g,it.nivel,rnd),buenas=Math.max(calidad==="defectuoso"?0:calidad==="logrado"?2:1,ri)-extra.length,propios=[...t[g],...(h?[h]:[])],otros=Object.values(TEMPLES).flatMap(x=>x[g]);
 for(let i=0;i<buenas;i++)saca(propios.some(c=>!usadas.includes(c[1]))?propios:otros,()=>.7*rnd()+.3*(mano+15)/30);
 if(calidad==="defectuoso"||calidad==="normal"&&ri<2&&rnd()<.35)saca(FALLOS[g],rnd);
 out.forEach(x=>x.n=nombreRasgo(x.n,it.tipo));
 return[...out,...extra]}
// Una línea por rasgo, para la ventana y el aviso.
function rasgoTxt(x){const pct=v=>`${v>0?"+":"−"}${Math.abs(v)} %`,p=[];
 if(x.dan)p.push(pct(x.dan)+" de daño");if(x.crit)p.push(pct(x.crit)+" de crítico");if(x.acierto)p.push(pct(x.acierto)+" de precisión");if(x.perfora)p.push(`ignora un ${x.perfora} % de la defensa`);
 if(x.def)p.push(pct(Math.round(x.def*100))+" de su defensa");for(const k in x.mod||{})p.push(pct(Math.round(x.mod[k]*100))+" de "+ATR_NOMBRE[k]);for(const k in x.est||{})p.push(`${x.est[k]} % de causar ${k} con el ataque básico`);
 for(const k in x.elem||{})p.push(`+${x.elem[k]} de daño de ${k}`);for(const k in x.res||{})p.push(`recibes un ${Math.round(Math.abs(x.res[k])*100)} % menos de daño de ${k}`);
 if(x.vamp)p.push(`recuperas un ${x.vamp} % del daño que haces`);if(x.esquiva)p.push(`te aciertan un ${x.esquiva} % menos`);
 return`${x.n}: ${p.join(", ")}`}
const rasgoMalo=x=>[x.dan,x.crit,x.acierto,x.def,...Object.values(x.mod||{})].some(v=>v<0);

// ---------- motor (sin pantalla) ----------
// En vivo (Alvaro, 25-12-2026): en la pieza va saliendo una señal (bulto, borde basto o se tuerce) y hay un momento para responder. El material se enfría solo.
const FRAGUA_GOLPES=14,FRIO=45; // pasos antes de que el material ya no dé más de sí · por debajo de este calor, golpear agrieta
// Nada espera al jugador (Alvaro, 25-12): el material se enfría y, si una señal se queda sin respuesta, la pieza se va dañando.
const ENFRIA=3,HELADA=25,GRIETA_FRIO=2; // calor que se pierde por segundo · por debajo de HELADA la pieza se agrieta sola
const GRIETA_ESPERA=5,PIERDE_ESPERA=3,AGUANTA=3; // por segundo de retraso: grietas y forma perdida · segundos de retraso hasta que el daño queda hecho
const FraguaMotor=(()=>{
 const PIDE=["bulto","basta","torcida"],BUENA={bulto:"fuerte",basta:"fino",torcida:"girar"},tope=(v,a,b)=>Math.max(a,Math.min(b,v));
 // j: {oficio 0-100, fue, des, per}. Con más Percepción y oficio la señal se ve antes y dura más.
 const dura=j=>tope(2.1+j.per*.015+j.oficio*.01,2,4),sube=j=>tope(1.1-j.per*.012-j.oficio*.005,.2,1);
 function senal(C,rnd){const h=PIDE.filter(x=>x!==C.antes||rnd()<.4),tipo=h[Math.floor(rnd()*h.length)];C.antes=tipo;C.senal={tipo,t:0,dur:dura(C.j)}}
 // golpes: acciones del jugador (sirve para no cobrar nada si sale sin haber tocado la pieza).
 function crear(j,rnd=Math.random){const C={j,calor:90,forma:0,grietas:0,turno:0,golpes:0,ocio:0,espera:.8,antes:null,senal:null,fin:null};return C}
 const acaba=C=>C.fin=C.grietas>=100?"rajada":C.forma>=100?"lista":C.turno>=FRAGUA_GOLPES?"fria":null;
 // Lo que se tarda en responder cuenta: enseguida cunde más; pasado el plazo, la pieza ya se está estropeando.
 const prisa=(C)=>{const s=C.senal;return!s?1:s.t<=sube(C.j)+.9?1.2:s.t<=s.dur?1:.6};
 // Deja pasar dt segundos. Devuelve {tarde:true} cuando el daño de una señal sin respuesta ya queda hecho.
 function tic(C,dt,rnd=Math.random){if(C.fin)return null;C.calor=Math.max(0,C.calor-ENFRIA*dt);
  if(C.calor<HELADA)C.grietas=Math.min(100,C.grietas+GRIETA_FRIO*dt);
  if(acaba(C))return{fin:C.fin};
  if(C.ocio>0){C.ocio-=dt;return null} // mientras se hace algo, la señal no avanza
  if(!C.senal){C.espera-=dt;if(C.espera<=0)senal(C,rnd);return null}
  const S=C.senal;S.t+=dt;if(S.t<=S.dur)return null;
  C.grietas=Math.min(100,C.grietas+GRIETA_ESPERA*dt);C.forma=Math.max(0,C.forma-PIERDE_ESPERA*dt);
  if(S.t<S.dur+AGUANTA)return acaba(C)?{fin:C.fin}:null;
  C.senal=null;C.espera=.4+rnd()*.6;C.turno++;return{tarde:true,pide:S.tipo,fin:acaba(C)}}
 function pulsa(C,acc,rnd=Math.random){if(C.fin||C.ocio>0)return null;const pide=C.senal&&C.senal.tipo,r={acc,pide,bien:!!pide&&BUENA[pide]===acc,frio:false,quema:false,prisa:prisa(C)};let f=0,g=0;C.golpes++;
  if(acc==="fuego"){const c=C.calor+45;r.bien=c<=105;r.quema=c>105;C.calor=Math.min(100,c);if(r.quema)g=10;C.ocio=1}
  else{r.frio=acc!=="girar"&&C.calor<FRIO;
   if(r.bien)f=((acc==="girar"?10:12)+C.j.fue*.04)*r.prisa;else{f=acc==="girar"||!pide?0:4;g=acc==="girar"?5:10}
   if(r.frio){f*=.4;g+=12}else if(acc!=="girar")f*=.8+C.calor*.004; // cuanto más caliente, más cunde
   C.calor=Math.max(0,C.calor-(acc==="fuerte"?10:acc==="fino"?8:6));C.ocio=.5;C.senal=null;C.espera=.3+rnd()*.5;C.turno++}
  C.forma=Math.min(100,C.forma+f);C.grietas=Math.min(100,C.grietas+g);r.fin=acaba(C);return r}
 // Franja del temple, de 0 a 1: más ancha con Destreza y oficio.
 const franja=j=>tope(.06+j.des*.001+j.oficio*.0006,.07,.16);
 const punto=(j,x)=>{const d=Math.abs(x-.5),w=franja(j);return d<=w?1:Math.max(0,1-(d-w)/.25)};
 // De −15 a +15. temple: 0 a 1.
 const mano=(C,temple)=>Math.round(tope(C.forma*.2-C.grietas*.25+temple*10-15,-15,15));
 return{PIDE,BUENA,crear,tic,pulsa,prisa,dura,sube,franja,punto,mano}})();

// ---------- un oficio por material ----------
// Alvaro, 23-12-2026: el proceso y lo que se ve deben ser los de lo que se fabrica. Mismas reglas en todos; cambian el puesto, las herramientas, los pasos, los remates y las chispas.
// acc: [nombre, ayuda, icono, herramienta]. sena: lo que se ve en la pieza y pide cada botón (bulto, borde, torcida y sin calor). bruto: [medio ancho, medio alto] del material sin trabajar, en celdas; tono: [oscuro, normal, claro].
const OFICIO_MAT={
 metal:{calor:"Calor",dano:"Grietas",sitio:"yunque",fuente:"fragua",caliente:1,bruto:[17,3],tono:["#5a606c","#8b93a0","#c9ced6"],resto:["#ffc050","#fff2c0"],guia:"Mira la pieza: cada señal pide su botón. No la dejes apagar.",
  sena:["bulto","borde basto","se tuerce","se apaga"],
  acc:{fuerte:["Golpe fuerte","Aplana los bultos. Es lo que más calor gasta. Si no hacía falta, agrieta la pieza.","fragua_martillo","martillo"],fino:["Golpe fino","Afina el borde basto. Si no hacía falta, agrieta la pieza.","fragua_martillo","martillo"],girar:["Girar la pieza","Endereza lo que se tuerce. Se puede hacer aunque esté fría.","fragua_tenazas","tenazas"],fuego:["Al fuego","Devuelve calor. Si ya estaba muy caliente, se quema.","fragua_viva_hogar"]},
  malFrio:"Golpeas en frío y salta una grieta.",sube:"El metal vuelve a brillar.",quema:"Demasiado calor: el metal se quema un poco.",fin:"¿Cómo la templas?",remate:["Agua","Aceite","Aire"]},
 malla:{calor:"Calor",dano:"Anillas rotas",sitio:"yunque",fuente:"fragua",caliente:1,bruto:[14,8],tono:["#4e535d","#7d8592","#b4bac4"],anillas:1,resto:["#d8dde4","#ffc050"],guia:"Mira la pieza: cada señal pide su botón. No dejes enfriar el alambre.",
  sena:["anillas sueltas","borde abierto","filas torcidas","se apaga"],
  acc:{fuerte:["Cerrar anillas","Cierra con las tenazas las anillas que quedan sueltas.","fragua_tenazas","tenazas"],fino:["Remachar","Golpes pequeños para que ninguna anilla se abra.","fragua_martillo","martillo"],girar:["Estirar la malla","Pone rectas las filas que se tuercen.","fragua_mano","manos"],fuego:["Al fuego","Ablanda el alambre. Si ya estaba caliente, se quema.","fragua_viva_hogar"]},
  malFrio:"El alambre frío se parte.",sube:"El alambre vuelve a ablandarse.",quema:"Demasiado calor: varias anillas se funden.",fin:"¿Cómo templas la malla?",remate:["Agua","Aceite","Aire"]},
 cuero:{calor:"Humedad",dano:"Desgarros",sitio:"banco",fuente:"cubo",bruto:[15,13],tono:["#6a4326","#a06a3c","#c8925c"],resto:["#a06a3c","#d8b48a"],guia:"Mira la pieza: cada señal pide su botón. No dejes secar el cuero.",
  sena:["sobra cuero","hilos sueltos","se encoge","se seca"],
  acc:{fuerte:["Cortar","Quita con la cuchilla el cuero que sobra. Si no sobra nada, lo desgarras.","fragua_cuchilla","cuchilla"],fino:["Coser","Une el borde con puntadas de hilo encerado.","fragua_aguja","aguja"],girar:["Tensar","Estira la piel cuando se encoge. Se puede hacer aunque esté seca.","fragua_mano","manos"],fuego:["Remojar","La ablanda en agua. Si ya estaba empapada, se estropea.","fragua_viva_cubo_1"]},
  malFrio:"El cuero seco se rasga.",sube:"El agua ablanda el cuero.",quema:"Demasiada agua: el cuero se hincha.",fin:"¿Con qué rematas el cuero?",remate:["Cera","Grasa","Humo"]},
 tela:{calor:"Vapor",dano:"Rotos",sitio:"banco",fuente:"caldero",bruto:[16,11],tono:["#6a6480","#9a94b4","#c8c4da"],resto:["#c8c4da","#f0eef8"],guia:"Mira la pieza: cada señal pide su botón. No la dejes sin vapor.",
  sena:["sobra tela","se deshilacha","se arruga","sin vapor"],
  acc:{fuerte:["Cortar el patrón","Quita la tela que sobra. Si no sobra nada, la rompes.","fragua_tijeras","tijeras"],fino:["Coser","Cierra el borde que se deshilacha.","fragua_aguja","aguja"],girar:["Planchar","Deja recto lo que se arruga.","fragua_plancha","plancha"],fuego:["Al vapor","Ablanda la tela. Si ya estaba muy mojada, encoge.","fragua_viva_caldero_1"]},
  malFrio:"La tela tiesa se deshilacha.",sube:"El vapor ablanda la tela.",quema:"Demasiado vapor: la tela encoge.",fin:"¿Cómo rematas la tela?",remate:["Almidón","Lanolina","Al aire"]},
 madera:{calor:"Vapor",dano:"Astillas",sitio:"banco",fuente:"caldero",bruto:[19,4],tono:["#5c3a1e","#8a5a32","#b88450"],vetas:1,resto:["#b88450","#e0b880"],guia:"Mira la pieza: cada señal pide su botón. No la dejes secar.",
  sena:["nudo","astillas","se vence","sin vapor"],
  acc:{fuerte:["Desbastar","Quita madera con la azuela donde sobra. Si no sobra, la astillas.","fragua_azuela","azuela"],fino:["Lijar","Suaviza el borde áspero.","fragua_lija","lija"],girar:["Curvar","Dobla la madera hasta su sitio cuando se vence.","fragua_mano","manos"],fuego:["Al vapor","Ablanda la madera. Si ya estaba empapada, se abre.","fragua_viva_caldero_1"]},
  malFrio:"La madera seca se astilla.",sube:"El vapor ablanda la madera.",quema:"Demasiado vapor: la madera se abre.",fin:"¿Cómo rematas la madera?",remate:["Barniz","Aceite","Humo"]},
 joya:{calor:"Calor",dano:"Rayas",sitio:"banco",fuente:"fragua",caliente:1,bruto:[6,6],tono:["#8a6420","#d8b45a","#f6e39a"],resto:["#f6e39a","#ffffff"],guia:"Mira la pieza: cada señal pide su botón. No la dejes enfriar.",
  sena:["rebaba","mate","se ladea","se apaga"],
  acc:{fuerte:["Limar","Quita con la lima lo que sobresale. Si no sobra nada, rayas la pieza.","fragua_lima","lima"],fino:["Pulir","Suaviza el borde áspero con un paño.","fragua_pano","pano"],girar:["Centrar","Endereza la montura con las pinzas.","fragua_tenazas","tenazas"],fuego:["A la llama","Ablanda el engaste. Si ya estaba caliente, se funde.","fragua_viva_hogar"]},
  malFrio:"En frío, la herramienta raya la pieza.",sube:"El engaste vuelve a ablandarse.",quema:"Demasiado calor: el engaste se funde un poco.",fin:"¿Cómo terminas la joya?",remate:["Agua fría","Aceite","Al aire"]}};
const MATERIAL_DE={espada:"metal",hacha:"metal",maza:"metal",lanza:"metal",daga:"metal",cometa:"metal",malla:"malla",cuero:"cuero",casco:"cuero",guantes:"cuero",botas:"cuero",tela:"tela",arco:"madera",baculo:"madera",laud:"madera",redondo:"madera",amuleto:"joya",anillo:"joya"};
const oficioMat=tipo=>OFICIO_MAT[MATERIAL_DE[tipo]||"metal"];

// ---------- la pieza que toma forma ----------
// Sale del icono de verdad (el del estilo si tiene PNG): del material en bruto se pasa poco a poco a esa silueta, y luego a sus colores. Un tipo sin icono propio usa la figura de aquí.
const FIGURA={casco:t=>{t.el(16,17,10,10,"#8a5a32",(x,y)=>x<-3&&y<0?"#b07a48":x>5?"#6a4326":"#8a5a32");t.r(5,18,22,10,null);t.r(5,17,23,4,"#5c3a1e");t.r(6,18,21,1,"#c8925c");t.r(15,6,3,12,"#5c3a1e");t.r(7,21,4,6,"#8a5a32");t.r(22,21,4,6,"#6a4326")},
 guantes:t=>[3,17].forEach((a,i)=>{t.r(a+1,17,10,11,"#8a5a32");t.r(a+1,17,3,10,"#b07a48");t.r(a,24,12,5,"#6a4326");t.r(a,24,12,1,"#c8925c");for(let k=0;k<4;k++)t.r(a+1+k*3-(k>1?1:0),7+(k===0||k===3?2:0),2,11,k?"#8a5a32":"#b07a48");t.r(i?a-1:a+10,16,3,6,"#8a5a32")}),
 botas:t=>[3,17].forEach(a=>{t.r(a+4,5,8,18,"#8a5a32");t.r(a+4,5,2,18,"#b07a48");t.r(a+3,4,10,4,"#6a4326");t.r(a+3,4,10,1,"#c8925c");t.r(a,20,12,6,"#8a5a32");t.r(a,20,6,2,"#b07a48");t.r(a,26,12,2,"#3a2716")}),
 anillo:t=>{t.el(16,19,9,9,"#d8b45a",(x,y)=>x+y<-3?"#f6e39a":x+y>6?"#a87c30":"#d8b45a");for(let v=0;v<32;v++)for(let u=0;u<32;u++)if((u-15.5)**2+(v-18.5)**2<27)t.g[v][u]=null;t.r(12,5,9,7,"#5fa2d8");t.r(13,5,4,2,"#d8f0ff");t.r(11,11,11,2,"#a87c30")}};
const REJA=48,_mol={};
const LARGAS=["espada","hacha","maza","lanza","daga","baculo","laud"]; // sus iconos van en diagonal: se tumban con la punta a la izquierda
function moldeDe(it){const k=icoK2(it),clave=it.tipo+"|"+k;if(_mol[clave])return _mol[clave];const c=document.createElement("canvas");c.width=c.height=32;const x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingEnabled=false;
 const propio=ARTE["icono_"+k]||!FIGURA[it.tipo];let I;if(propio)I=ICONO(k);else{const t=new Px(32,32);FIGURA[it.tipo](t);t.borde();I=lienzoDe(t.g)}x.drawImage(I,0,0,32,32);const d=x.getImageData(0,0,32,32).data,n=REJA,col=new Array(n*n).fill(null),D=new Float32Array(n*n);
 for(let v=0;v<n;v++)for(let u=0;u<n;u++){const a=u-23.5,b=v-23.5,[p,q]=LARGAS.includes(it.tipo)?[(-a-b)*.707,(a-b)*.707]:it.tipo==="arco"?[-b,a]:[a,b],ix=Math.round(p+15.5),iy=Math.round(q+15.5),o=(iy*32+ix)*4;if(ix>=0&&iy>=0&&ix<32&&iy<32&&d[o+3]>120)col[v*n+u]=[d[o],d[o+1],d[o+2]]}
 // distancia al contorno: negativa dentro, positiva fuera
 const dist=f=>{const z=new Float32Array(n*n);for(let i=0;i<n*n;i++)z[i]=f(col[i])?0:99;const m=(i,j,w)=>{if(z[j]+w<z[i])z[i]=z[j]+w};for(let v=0;v<n;v++)for(let u=0;u<n;u++){const i=v*n+u;if(u)m(i,i-1,1);if(v){m(i,i-n,1);if(u)m(i,i-n-1,1.4);if(u<n-1)m(i,i-n+1,1.4)}}for(let v=n-1;v>=0;v--)for(let u=n-1;u>=0;u--){const i=v*n+u;if(u<n-1)m(i,i+1,1);if(v<n-1){m(i,i+n,1);if(u<n-1)m(i,i+n+1,1.4);if(u)m(i,i+n-1,1.4)}}return z};
 const fuera=dist(c=>c),dentro=dist(c=>!c);for(let i=0;i<n*n;i++)D[i]=col[i]?.5-dentro[i]:fuera[i]-.5;return _mol[clave]={col,D}}
const mezcla=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgbDe=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// Color del metal según el calor: gris, rojo oscuro, naranja y amarillo claro.
function colorCalor(c){const E=[[0,[92,98,110]],[30,[110,60,58]],[50,[196,58,34]],[75,[244,132,40]],[100,[255,226,140]]];let i=0;while(i<3&&c>E[i+1][0])i++;return mezcla(E[i][1],E[i+1][1],Math.max(0,Math.min(1,(c-E[i][0])/(E[i+1][0]-E[i][0]))))}
const _pieza={c:null,k:""};
// Devuelve un lienzo de 48×48 celdas con la pieza como está ahora. Solo se rehace cuando algo cambia.
function pintaPieza(it,C,pide){const n=REJA,O=oficioMat(it.tipo),f=C.forma/100,k=[it.tipo,it.estilo,Math.round(C.forma),Math.round(C.calor/3),Math.round(C.grietas),pide].join();if(_pieza.k===k)return _pieza.c;_pieza.k=k;
 const c=_pieza.c=_pieza.c||Object.assign(document.createElement("canvas"),{width:n,height:n}),x=c.getContext("2d"),im=x.createImageData(n,n),M=moldeDe(it),t=O.tono.map(rgbDe),[bw,bh]=it.tipo==="redondo"?[13,13]:it.tipo==="cometa"?[11,14]:["casco","guantes","botas"].includes(it.tipo)?[12,10]:O.bruto,m=Math.min(1,f*1.08),P=new Float32Array(n*n);
 for(let v=0;v<n;v++)for(let u=0;u<n;u++){const a=u-23.5,b=v-23.5,sv=pide==="torcida"?Math.round(v+Math.sin((u-6)/36*Math.PI)*5-2):v,b2=sv-23.5,qx=Math.abs(a)-bw,qy=Math.abs(b2)-bh,bruto=Math.max(qx,qy)>0?Math.hypot(Math.max(qx,0),Math.max(qy,0)):Math.max(qx,qy);
  let p=bruto*(1-m)+(sv>=0&&sv<n?M.D[sv*n+u]:9)*m;if(pide==="bulto")p-=Math.max(0,5-Math.hypot(a+4,(b2+bh*(1-m)+4*m)*.9)*.75);if(pide==="basta")p+=ruido(u>>1,v>>1,11)*2.2-1.1;P[v*n+u]=p}
 const calor=O.caliente?Math.max(0,Math.min(.88,(C.calor-22)/62)):0,cal=colorCalor(C.calor),ve=(f-.3)/.65;
 for(let v=0;v<n;v++)for(let u=0;u<n;u++){const i=v*n+u;if(P[i]>=0)continue;const sv=pide==="torcida"?Math.round(v+Math.sin((u-6)/36*Math.PI)*5-2):v,ic=sv>=0&&sv<n?M.col[sv*n+u]:null,h=ruido(u,v,3),borde=!u||!v||u===n-1||v===n-1||P[i-1]>=0||P[i+1]>=0||P[i-n]>=0||P[i+n]>=0;
  let q=borde?[26,20,16]:P[i-n]>-1.6&&P[i-n]>P[Math.min(n*n-1,i+n)]?t[2]:P[Math.min(n*n-1,i+n)]>-1.6?t[0]:t[1];
  if(!borde){if(O.anillas&&(u+(v>>1)%2*1)%3===0&&v%2)q=t[0];if(O.vetas&&(v+Math.round(Math.sin(u/5)*1.2))%4===0)q=mezcla(q,t[0],.5)}
  if(ic&&h<ve)q=ic;if(calor&&!borde)q=mezcla(q,cal,calor*(ic&&h<ve&&!["metal","malla"].includes(MATERIAL_DE[it.tipo])?.35:1));else if(!O.caliente&&!borde)q=mezcla(q,[40,28,20],C.calor/100*.22);
  if(C.grietas>11&&!borde){const g=Math.floor(C.grietas/12);for(let z=0;z<g;z++){const gu=10+z*37%28,gd=v-(16+z*23%16);if(gd>=-4&&gd<=4&&u===gu+(gd&1)+(gd>1?1:0))q=[26,20,16]}}
  im.data.set([q[0],q[1],q[2],255],i*4)}
 c.bajo=0;for(let i=n*n-1;i>=0;i--)if(P[i]<0){c.bajo=Math.floor(i/n)+1;break}
 x.putImageData(im,0,0);return c}
// ---------- dibujos propios (arte/forja/), si han llegado; si no, todo lo de arriba ----------
// La pieza pasa por tres dibujos: el material en bruto del oficio y dos momentos de su tipo (_1 recién empezada, _2 casi terminada). Desde 90 de forma se ve ya su icono.
// Se usan solo si están los tres. Sobre ellos van el calor, las grietas y lo que pide la pieza (bulto, borde basto, torcida).
const _etapa={c:null,k:""};
function pintaEtapa(it,C,pide){const O=oficioMat(it.tipo),b=ARTE[`fragua_${MATERIAL_DE[it.tipo]||"metal"}_bruto`],a=ARTE[`fragua_${it.tipo}_1`],z=ARTE[`fragua_${it.tipo}_2`];if(!b||!a||!z||C.forma>=90)return null;
 const I=C.forma<25?b:C.forma<60?a:z,calor=O.caliente?Math.max(0,Math.min(.75,(C.calor-22)/70)):0,grietas=Math.floor(C.grietas/12),k=[it.tipo,C.forma<25?0:C.forma<60?1:2,Math.round(C.calor/3),grietas,pide].join();if(_etapa.k===k)return _etapa.c;_etapa.k=k;
 const n=Math.max(I.width,I.height)+12,c=_etapa.c=_etapa.c||document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d",{willReadFrequently:true}),x0=(n-I.width)>>1,y0=(n-I.height)>>1;
 if(pide==="torcida")for(let u=0;u<I.width;u++)x.drawImage(I,u,0,1,I.height,x0+u,y0+Math.round(Math.sin(u/I.width*Math.PI)*5-2),1,I.height);else x.drawImage(I,x0,y0);
 const im=x.getImageData(0,0,n,n),d=im.data,cal=colorCalor(C.calor),hay=(u,v)=>u>=0&&v>=0&&u<n&&v<n&&d[(v*n+u)*4+3]>120,pon=(u,v,q)=>{if(u>=0&&v>=0&&u<n&&v<n)d.set([q[0],q[1],q[2],255],(v*n+u)*4)};
 let izq=n,bajo=0;for(let v=0;v<n;v++)for(let u=0;u<n;u++)if(hay(u,v)){izq=Math.min(izq,u);bajo=Math.max(bajo,v+1)}
 if(pide==="bulto"){const cu=izq+Math.round(I.width*.3);let cv=0;while(cv<n-1&&!hay(cu,cv))cv++;const q=rgbDe(O.tono[1]);for(let v=-5;v<=2;v++)for(let u=-6;u<=6;u++){const r=Math.hypot(u,v*1.2);if(r<6&&!hay(cu+u,cv+v))pon(cu+u,cv+v,r>4.8?[26,20,16]:q)}}
 if(pide==="basta"){const fuera=[];for(let v=0;v<n;v++)for(let u=0;u<n;u++)if(!hay(u,v)&&(hay(u-1,v)||hay(u+1,v)||hay(u,v-1)||hay(u,v+1))&&((u>>1)*7+(v>>1)*3)%5<2)fuera.push([u,v]);fuera.forEach(([u,v])=>pon(u,v,[26,20,16]))}
 for(let i=0;i<n*n;i++){const o=i*4;if(d[o+3]<=120||d[o]+d[o+1]+d[o+2]<90)continue;const q=calor?mezcla([d[o],d[o+1],d[o+2]],cal,calor):!O.caliente?mezcla([d[o],d[o+1],d[o+2]],[40,28,20],C.calor/100*.22):null;if(q)d.set(q,o)}
 for(let g=0;g<grietas;g++){const u0=izq+Math.round(I.width*(.2+g*37%61/100));let v0=0;while(v0<n-1&&!hay(u0,v0))v0++;for(let j=0;j<7;j++){const u=u0+(j&1)+(j>3?1:0);if(hay(u,v0+j))pon(u,v0+j,[26,20,16])}}
 c.bajo=bajo;x.putImageData(im,0,0);return c}
// ---------- herramientas ----------
// Se dibujan con el mango hacia la mano (a la derecha) y la parte que trabaja en 0,0.
// Dibujo de cada herramienta: fragua_<nombre>.png. El número es por dónde se coge: a qué fracción del ancho y del alto queda el punto que trabaja.
// ---------- las señales ----------
// Cada oficio enseña a su manera lo que pide la pieza. Se pintan encima, en las celdas del dibujo, con el centro de la pieza en 0,0.
const _cont=new WeakMap();
// Alto y bajo de la silueta en cada columna; se mide una vez por dibujo y señal.
function contorno(I,clave){let c=_cont.get(I);if(c&&c.clave===clave)return c;const n=I.width,d=I.getContext("2d").getImageData(0,0,n,I.height).data,cols=[];
 for(let u=0;u<n;u++){let a=-1,b=-1;for(let v=0;v<I.height;v++)if(d[(v*n+u)*4+3]>120){if(a<0)a=v;b=v}if(a>=0)cols.push({u:u-n/2+.5,a:a-I.height/2,b:b+1-I.height/2})}
 c={clave,cols};_cont.set(I,c);return c}
function pintaSenal(x,mat,tipo,k,cols,cel,t){if(!cols.length)return;const N="#1a1410",en=f=>cols[Math.min(cols.length-1,Math.floor(f*cols.length))],P=c=>c*cel;
 const linea=(c,w,p)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()},disco=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
 const estrella=(a,b,r)=>{linea("#fff",3,[[a-r,b],[a+r,b]]);linea("#fff",3,[[a,b-r],[a,b+r]])};
 x.globalAlpha=k;const lat=.5+.5*Math.sin(t*9);
 if(tipo==="bulto"){const c=en(.3),a=P(c.u),b=P(c.a),R=P(2.5+2.5*k)*(1+lat*.18);
  if(mat==="metal"){const g=x.createRadialGradient(a,b,2,a,b,R*2);g.addColorStop(0,"rgba(255,255,220,.95)");g.addColorStop(.45,"rgba(255,170,60,.7)");g.addColorStop(1,"rgba(255,120,30,0)");disco(a,b,R*2,g);disco(a,b,R*.6,"#fff6d0")}
  else if(mat==="malla")for(let i=0;i<7;i++){const s=Math.abs(Math.sin(t*7+i*1.9)),aa=a+(i-3)*P(2.2),bb=b-s*P(6)-P(i%2);x.strokeStyle=N;x.lineWidth=6;x.beginPath();x.ellipse(aa,bb,P(1.3),P(1),i,0,7);x.stroke();x.strokeStyle="#e8ecf2";x.lineWidth=3;x.stroke()}
  else if(mat==="cuero"||mat==="tela"){const w=Math.sin(t*6)*P(2),L=P(9)*k,col=mat==="cuero"?["#a06a3c","#6a4326"]:["#b4aed0","#6a6480"];
   x.fillStyle=col[0];x.strokeStyle=N;x.lineWidth=3;x.beginPath();x.moveTo(a-P(5),b+P(1));x.quadraticCurveTo(a-P(8)+w,b-L,a+w,b-L*.9);x.quadraticCurveTo(a+P(4),b-P(3),a+P(5),b+P(1));x.closePath();x.fill();x.stroke();linea(col[1],3,[[a-P(2),b-P(1)],[a-P(3)+w*.7,b-L*.6]])}
  else if(mat==="madera"){const bb=P((c.a+c.b)/2);disco(a,b+P(1),R*1.15,N);disco(a,b+P(1),R,"#8a5a32");for(const[f,col]of[[.72,"#4a2c14"],[.46,"#b88450"],[.22,"#2a1808"]])disco(a,b+P(1),R*f,col);linea("#4a2c14",2,[[a,b+P(2)],[a+P(3),bb]])}
  else{x.fillStyle="#f6e39a";x.strokeStyle=N;x.lineWidth=3;x.beginPath();x.moveTo(a-P(2),b+P(1));x.lineTo(a-P(3)*k,b-P(7)*k);x.lineTo(a+P(2),b+P(1));x.closePath();x.fill();x.stroke();estrella(a-P(3)*k,b-P(7)*k,P(1.5)+lat*P(2))}}
 else if(tipo==="basta"){
  if(mat==="joya")for(let i=0;i<9;i++){const c=en(.1+.8*ruido(i,7,2)),a=P(c.u),b=P(c.a+(c.b-c.a)*ruido(i,3,9));x.globalAlpha=k*(.45+.45*Math.abs(Math.sin(t*5+i)));disco(a,b,P(2),"#4a4a44")}
  else for(let i=0;i<11;i++){const c=en((i+.5)/11),abajo=i%2,a=P(c.u),b=P(abajo?c.b:c.a),s=abajo?1:-1,v=Math.sin(t*8+i*2.1),L=P(2+2.5*ruido(i,1,4))*k;
   if(mat==="metal"){const sal=(t*.9+ruido(i,5,5))%1;x.fillStyle=N;x.fillRect(a-5,b+s*L*.5-5,11,11);x.fillStyle=i%3?"#6a5a52":"#ff9a40";x.fillRect(a-3,b+s*L*.5-3,7,7);x.globalAlpha=k*(1-sal);x.fillStyle="#ffc050";x.fillRect(a+v*6,b+s*(L+sal*P(6)),4,4);x.globalAlpha=k}
   else if(mat==="malla"){const q=b+s*P(1.5);for(const[w,col]of[[7,N],[3,lat>.5?"#fff":"#c9ced6"]]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.arc(a,q,P(1.6),i+v*.3,i+v*.3+4.4);x.stroke()}}
   else if(mat==="madera"){x.fillStyle="#e0b880";x.strokeStyle=N;x.lineWidth=2;x.beginPath();x.moveTo(a-P(1),b);x.lineTo(a+P(2.5)+v,b+s*L*1.5);x.lineTo(a+P(1),b);x.closePath();x.fill();x.stroke()}
   else{const p=[[a,b-s*P(1)],[a+v*P(1.4),b+s*L*.7],[a-v*P(1.8),b+s*L*1.5]];linea(N,6,p);linea(mat==="cuero"?"#f0d8a8":"#f0eef8",3,p)}}}
 else{ // torcida: la pieza ya sale doblada; esto enseña por dónde
  const L=cols.filter((c,i)=>!(i%3)),centro=c=>(c.a+c.b)/2;
  if(mat==="malla")for(let j=-1;j<=1;j++)linea(N,4,L.map(c=>[P(c.u),P(centro(c)+j*4+c.u*.35*Math.sin(t*3))]));
  else if(mat==="tela")for(let j=-1;j<=1;j++){linea("#3a3450",5,L.map(c=>[P(c.u),P(centro(c)+j*4+Math.sin(c.u*.6+t*4+j)*1.6)]));linea("#e8e6f4",2,L.map(c=>[P(c.u),P(centro(c)+j*4+Math.sin(c.u*.6+t*4+j)*1.6-1)]))}
  else for(const e of[cols[0],cols[cols.length-1]]){const s=e.u<0?-1:1,a=P(e.u+s*3),b=P(centro(e)),g=Math.sin(t*7)*P(1.5); // dos tirones en las puntas, en sentidos contrarios
   const p=[[a-s*P(1),b-s*P(5)+g],[a+s*P(1.5),b+g],[a-s*P(1),b+s*P(5)+g]];linea(N,9,p);linea("#f6e39a",4,p)}}
 x.globalAlpha=1}

// ---------- herramientas ----------
// Se dibujan con el mango hacia la mano (a la derecha) y la parte que trabaja en 0,0.
// Dibujo de cada herramienta: fragua_<nombre>.png. El número es por dónde se coge: a qué fracción del ancho y del alto queda el punto que trabaja.
const ASA={martillo:[.15,.4],azuela:[.15,.4],cuchilla:[.15,.5],tijeras:[0,.5],aguja:[0,.5],plancha:[.5,.8],lija:[.5,.8],lima:[.25,.5],pano:[.5,.7],tenazas:[.08,.5]};
function herramienta(x,h){const I=ARTE["fragua_"+(h==="manos"?"mano":h)];
 if(I){if(h==="manos"){x.drawImage(I,-38,-12,I.width*2,I.height*2);x.save();x.scale(-1,1);x.drawImage(I,-38,-12,I.width*2,I.height*2);x.restore()}else{const[a,b]=ASA[h];x.drawImage(I,-Math.round(I.width*2*a),-Math.round(I.height*2*b),I.width*2,I.height*2)}return}
 const N="#1a1410",r=(a,b,w,q,c)=>{x.fillStyle=N;x.fillRect(a-2,b-2,w+4,q+4);x.fillStyle=c;x.fillRect(a,b,w,q)};
 if(h==="cuchilla"){r(16,-6,46,8,"#8a5a32");r(-6,-10,22,14,"#c9ced6");x.fillStyle="#eef1f5";x.fillRect(-6,-10,22,4)}
 else if(h==="tijeras"){r(14,-14,14,14,"#7d8592");r(14,4,14,14,"#7d8592");x.fillStyle=N;x.fillRect(18,-10,6,6);x.fillRect(18,8,6,6);r(-12,-6,28,4,"#c9ced6");r(-12,2,28,4,"#eef1f5")}
 else if(h==="aguja"){x.strokeStyle="#f0e6c8";x.lineWidth=2;x.beginPath();x.moveTo(26,0);x.quadraticCurveTo(52,26,78,4);x.stroke();r(0,-1,28,3,"#eef1f5")}
 else if(h==="plancha"){r(-14,-8,40,14,"#6a7080");x.fillStyle="#9aa2b0";x.fillRect(-14,-8,40,4);r(-2,-22,20,6,"#8a5a32")}
 else if(h==="lija"){r(-10,-8,30,12,"#c8a060");x.fillStyle="#8a6a3a";for(let i=0;i<9;i++)x.fillRect(-8+i*3,-4+i%3*3,2,2)}
 else if(h==="lima"){r(-20,-3,40,6,"#8b93a0");x.fillStyle="#5a606c";for(let i=0;i<9;i++)x.fillRect(-18+i*4,-3,2,6);r(22,-4,24,8,"#8a5a32")}
 else if(h==="pano"){r(-14,-10,28,16,"#c84a3a");x.fillStyle="#e87a5a";x.fillRect(-14,-10,28,4);x.fillRect(-4,-4,4,8)}
 else if(h==="tenazas"){r(8,-10,56,5,"#6a7080");r(8,5,56,5,"#6a7080");r(-8,-8,18,6,"#9aa2b0");r(-8,2,18,6,"#9aa2b0")}
 else if(h==="manos"){r(-34,-8,14,12,"#e0ac7a");r(22,-8,14,12,"#e0ac7a")}
 else{const az=h==="azuela";r(4,-4,62,6,"#8a5a32");if(az){r(-10,-6,16,8,"#7d8592");r(-14,-4,6,20,"#c9ced6")}else{r(-10,-14,18,28,"#8b93a0");x.fillStyle="#c9ced6";x.fillRect(-10,-14,18,4)}}}

// ---------- la forja de cerca ----------
// Se ve la pieza en grande, sobre el yunque (metal y malla) o sobre el banco (los demás), con dos brazos trabajando: uno la sujeta y el otro usa la herramienta.
// Dibujos del Taller (arte/forja/fragua_viva_*.png), todos a la misma escala. Sin ellos, lo de cerca se pinta aquí.
const YUNQUE_Y=186,VIVA=3; // alto de la cara del yunque en pantalla · cuánto se amplían los dibujos
const viva=n=>ARTE["fragua_viva_"+n];
// El dibujo de una herramienta como icono de botón: sin el margen vacío del PNG, que la dejaría diminuta.
const _icoUtil={};
function icoUtil(k){const c=ARTE[k];if(!c)return"";if(!_icoUtil[k]){const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>40){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  const r=document.createElement("canvas");r.width=Math.max(1,x1-x0+1);r.height=Math.max(1,y1-y0+1);r.getContext("2d").drawImage(c,-x0,-y0);_icoUtil[k]=r.toDataURL()}
 return`<img class="pz-util" src="${_icoUtil[k]}" alt="">`}
// Punto que trabaja en cada dibujo de mano derecha.
const PUNTA={cuchilla:[33,40],tijeras:[21,45],aguja:[27,41],plancha:[52,54],azuela:[27,22],lija:[47,48],lima:[21,50],pano:[32,48],pinzas:[26,50]};
// px, py: punto de apoyo dentro del dibujo, que cae en x, y de la pantalla. estira: el borde por donde entra el brazo se alarga hasta salir de la pantalla.
function ponViva(x,I,px,py,sx,sy,k=VIVA,estira){const a=Math.round(sx-px*k),b=Math.round(sy-py*k),w=I.width*k,h=I.height*k;x.drawImage(I,a,b,w,h);
 if(estira==="der"&&a+w<JP.W_ESC)x.drawImage(I,I.width-5,0,1,I.height,a+w-4*k,b,JP.W_ESC-a-w+4*k,h);if(estira==="izq"&&a>0)x.drawImage(I,0,0,2,I.height,0,b,a+1,h)}
// La barra de la espada tiene dibujo propio: tres momentos, y cómo se ve con cada señal, agrietada o rajada. Se tiñe con el calor.
const _hierro={c:null,k:""};
function pintaHierro(it,C,pide){if(it.tipo!=="espada"||C.forma>=92)return null;const n=C.fin==="rajada"?8:{bulto:4,basta:5,torcida:6}[pide]||(C.grietas>=50?7:C.forma<33?1:C.forma<66?2:3),I=viva("hierro_"+n);if(!I)return null;
 const k=n+":"+Math.round(C.calor/3);if(_hierro.k===k)return _hierro.c;_hierro.k=k;const c=_hierro.c=_hierro.c||document.createElement("canvas");c.width=I.width;c.height=I.height;const x=c.getContext("2d");x.drawImage(I,0,0);
 x.globalCompositeOperation="source-atop";x.globalAlpha=Math.max(0,Math.min(.5,(C.calor-22)/110));x.fillStyle=`rgb(${colorCalor(C.calor).map(Math.round)})`;x.fillRect(0,0,c.width,c.height);x.globalAlpha=1;x.globalCompositeOperation="source-over";return c}
function fondoCerca(mat){const{W_ESC,H_ESC}=JP,c=document.createElement("canvas");c.width=W_ESC;c.height=H_ESC;const x=c.getContext("2d"),r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 r(0,0,W_ESC,H_ESC,"#2a221e");for(let y=0;y<10;y++)for(let i=-1;i<10;i++){const v=ruido(i,y,8),a=i*76+(y%2)*38;r(a+3,y*30+3,70,24,v<.33?"#3a302a":v<.66?"#352b26":"#3f342d");r(a+3,y*30+3,70,3,"#4a3e34")}
 if(ARTE.fondo_forja)x.drawImage(ARTE.fondo_forja,0,0,W_ESC,H_ESC);
 if(mat!=="metal"&&mat!=="malla"){const banco=viva("banco"),N="#14100e",b=(a,y,w,h,col,l)=>{r(a-3,y-3,w+6,h+6,N);r(a,y,w,h,col);r(a,y,w,4,l)};
  if(banco)ponViva(x,banco,88,24,360,YUNQUE_Y);else{b(184,YUNQUE_Y+20,28,110,"#6a4326","#8a5a32");b(456,YUNQUE_Y+20,28,110,"#6a4326","#8a5a32");b(150,YUNQUE_Y,372,24,"#a8743c","#c8965a");for(let i=0;i<14;i++)r(162+i*25,YUNQUE_Y+8+i%3*4,16,2,"#8a5a32")}
  return c}
 const hogar=viva("hogar"),yunque=viva("yunque");
 if(hogar&&yunque){ponViva(x,hogar,75,90,126,206);ponViva(x,yunque,80,8,330,YUNQUE_Y);return c}
 // hogar a la izquierda
 r(0,96,120,200,"#1a1410");r(0,100,116,196,"#5a4e46");for(let y=0;y<7;y++)for(let i=0;i<3;i++)r(i*40+(y%2)*16-12,104+y*28,36,24,ruido(i,y,2)<.5?"#6a5c52":"#645650");r(0,150,96,84,"#140c08");r(0,218,96,16,"#3a1a0c");
 // yunque y tocón
 const N="#14100e",b=(a,y,w,h,col,l)=>{r(a-3,y-3,w+6,h+6,N);r(a,y,w,h,col);r(a,y,w,4,l)};
 b(236,268,170,80,"#6a4326","#8a5a32");b(268,240,108,30,"#4a4e58","#6a707c");b(196,YUNQUE_Y,256,30,"#6c7380","#aab2c0");x.fillStyle=N;x.beginPath();x.moveTo(196,YUNQUE_Y-3);x.lineTo(146,YUNQUE_Y+6);x.lineTo(196,YUNQUE_Y+30);x.fill();x.fillStyle="#7d8592";x.beginPath();x.moveTo(196,YUNQUE_Y+2);x.lineTo(156,YUNQUE_Y+7);x.lineTo(196,YUNQUE_Y+24);x.fill();
 return c}
function llamas(x,t,fuerte){const F=viva("fx_"+(1+Math.floor(t*7)%3));if(F&&viva("hogar")){const k=fuerte?2.6:1.9;ponViva(x,F,32,46,104,208,k);return}for(let i=0;i<11;i++){const a=8+i*8,h=(16+22*ruido(i,1,7)+Math.sin(t*9+i*1.7)*7)*(fuerte?1.8:1);for(const[col,k]of[["#c8381c",1],["#f08428",.68],["#ffe08a",.36]]){x.fillStyle=col;x.beginPath();x.moveTo(a-7,230);x.quadraticCurveTo(a-6*k,230-h*k*.5,a+Math.sin(t*7+i)*4,230-h*k);x.quadraticCurveTo(a+7*k,230-h*k*.4,a+7,230);x.fill()}}}
// La fuente de cada oficio de banco, a la izquierda: cubo de agua, caldero con vapor o lamparilla de joyero.
function fuenteViva(x,mat,t,fuerte){const F=1+Math.floor(t*3)%2,nombre=mat==="cuero"?"cubo":mat==="joya"?"lamparilla":"caldero",I=viva(nombre+"_"+(mat==="cuero"?fuerte?2:1:F));
 if(I){ponViva(x,I,I.width/2,I.height,80,238);return}
 const pon=(k,a,b,z)=>{const O=ARTE["obj_"+k];if(O)x.drawImage(O,a,b,O.width*z,O.height*z);return O};
 if(mat==="cuero"){if(!pon("barril",30,130,3.4)){x.fillStyle="#6a4326";x.fillRect(40,170,80,80)}if(fuerte){x.fillStyle="#5fa2d8";for(let i=0;i<10;i++)x.fillRect(46+i*8,150-Math.abs(Math.sin(t*9+i))*26,4,6)}}
 else if(mat==="joya"){x.fillStyle="#14100e";x.fillRect(58,204,44,34);x.fillStyle="#d8b45a";x.fillRect(61,207,38,28);const h=(fuerte?58:30)+Math.sin(t*11)*4;for(const[col,k]of[["#f08428",1],["#ffe08a",.55]]){x.fillStyle=col;x.beginPath();x.moveTo(80-13*k,206);x.quadraticCurveTo(80-10*k,206-h*k*.6,80,206-h*k);x.quadraticCurveTo(80+10*k,206-h*k*.6,80+13*k,206);x.fill()}}
 else{pon("fogata",44,188,3);if(!pon("caldero",30,116,3.4)){x.fillStyle="#4a4e58";x.fillRect(40,150,84,70)}for(let i=0;i<9;i++){const k=(t*.5+i/9)%1;x.globalAlpha=(1-k)*(fuerte?.6:.3);x.fillStyle="#fff";x.beginPath();x.arc(82+Math.sin(t*2+i)*20,140-k*110,6+k*12,0,7);x.fill()}x.globalAlpha=1}}
// Mano derecha con una herramienta sin dibujo animado: el brazo y, encima, la herramienta del juego. tx, ty: donde trabaja.
function manoHerramienta(x,her,tx,ty,giro,codo){const mx=tx+Math.cos(giro)*96,my=ty+Math.sin(giro)*96;brazo(x,690,my+codo,mx,my);x.save();x.translate(tx,ty);x.rotate(giro);x.scale(1.7,1.7);herramienta(x,her);x.restore();x.fillStyle="#8a5a32";x.beginPath();x.arc(mx,my,12,0,7);x.fill()}
// Un brazo de herrero: manga y guante desde un punto fuera de la pantalla hasta la mano.
function brazo(x,cx,cy,mx,my){const tramo=(a,b,c,d,w,col)=>{x.lineCap="round";x.strokeStyle="#14100e";x.lineWidth=w+6;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();x.strokeStyle=col;x.lineWidth=w;x.stroke()},ex=cx+(mx-cx)*.45,ey=cy+(my-cy)*.45+14;
 tramo(cx,cy,ex,ey,38,"#b9ab8e");tramo(ex,ey,mx,my,28,"#7a4e2a");x.fillStyle="#14100e";x.beginPath();x.arc(mx,my,21,0,7);x.fill();x.fillStyle="#8a5a32";x.beginPath();x.arc(mx,my,18,0,7);x.fill();x.fillStyle="#a8743c";x.beginPath();x.arc(mx-4,my-5,8,0,7);x.fill();x.lineCap="butt"}
// hx, hy: dónde está la cara del martillo; giro: inclinación del mango.
function martillo(x,hx,hy,giro){const mx=hx+Math.cos(giro)*104,my=hy-20+Math.sin(giro)*104;brazo(x,690,my-70,mx,my);
 x.save();x.translate(hx,hy-20);x.rotate(giro);const r=(a,b,w,h,col)=>{x.fillStyle="#14100e";x.fillRect(a-3,b-3,w+6,h+6);x.fillStyle=col;x.fillRect(a,b,w,h)};r(14,-6,108,12,"#8a5a32");r(-20,-24,38,44,"#7d8592");x.fillStyle="#c9ced6";x.fillRect(-20,-24,38,8);x.fillStyle="#5a606c";x.fillRect(-20,12,38,8);x.restore();
 x.fillStyle="#8a5a32";x.beginPath();x.arc(mx,my,12,0,7);x.fill()}
function tenazas(x,px,py,abre,vuelta){const mx=px-96,my=py+26;brazo(x,-50,my+66,mx,my);const h=8*Math.cos(vuelta)+abre;
 for(const s of[-1,1]){x.lineCap="round";for(const[w,col]of[[13,"#14100e"],[7,"#8b93a0"]]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(mx-6,my-s*h);x.lineTo(mx+46,my+(py-my)*.5+s*3);x.lineTo(px+6,py+s*h*.7);x.stroke()}x.lineCap="butt"}}

// ---------- la ventana ----------
const FIN_FRAGUA={lista:"La pieza ya tiene su forma.",fria:"El material no da más de sí: hay que terminarla como está.",rajada:"La pieza se raja. Habrá que salvar lo que se pueda."};
let FRAGUA=null; // la ventana abierta, o null
// o: {r (receta), tipo, maestro, hacer(op) → {titulo, html, texto, item}, volver()}. hacer es quien gasta los materiales, una sola vez y al final: si algo se corta antes, no se pierde nada.
function abrirFragua(o){if(FRAGUA)return;const{W_ESC,H_ESC,esc,barraMini,MJ}=JP,pj=JP.E().pj,it={tipo:o.tipo,estilo:o.estilo},O=oficioMat(o.tipo),ACC=O.acc,g=RANURA_DE(o.tipo==="anillo"?"amuleto":o.tipo),gi=g==="arma"?0:g==="cuello"?2:1;
 JP.bloquear({});document.getElementById("aviso").hidden=true;MJ.act="forja";MJ.actT=Infinity;
 const d=document.createElement("div");d.id="escena";d.className="pesca fragua listo";
 d.innerHTML=`<div class="esc-caja"><canvas width="${W_ESC*2}" height="${H_ESC*2}"></canvas><button class="sec pz-salir" id="pzSalir">Dejarlo <kbd>Esc</kbd></button>
  <div class="esc-pie"><div class="esc-yo" id="pzYo"></div><div class="esc-info" id="pzInfo" aria-live="polite"></div><div class="esc-menu" id="pzMenu"></div></div></div>`;
 document.body.append(d);
 const j={oficio:oficioDe(pj,"forja"),fue:atrFinal(sinArma(pj),"fue"),des:atrFinal(sinArma(pj),"des"),per:atrFinal(sinArma(pj),"per")};
 const V=FRAGUA={fase:"trabajo",vivo:true,C:FraguaMotor.crear(j),t:0,fx:[],golpe:9,temple:null,bien:0,mal:0},C=V.C,cv2=d.querySelector("canvas"),x=cv2.getContext("2d"),q=id=>d.querySelector("#"+id);x.imageSmoothingEnabled=false;
 const mat=MATERIAL_DE[o.tipo]||"metal",yunque=mat==="metal"||mat==="malla",fondo=fondoCerca(mat);let antes=performance.now();
 const di=h=>{q("pzInfo").innerHTML=h;q("pzInfo").scrollTop=0};
 // data-mando: el botón del mando que lo pulsa directamente (0 A, 1 B, 2 X, 3 Y), sin mover el foco.
 const menu=(l,fn)=>{q("pzMenu").innerHTML=l.map(([k,t,ic,cls,sub,m],i)=>`<button data-k="${k}" class="${cls||""}"${m!=null?` data-mando="${m}"`:""}><i>${ic.startsWith("fragua_")?icoUtil(ic):ic}</i><span>${esc(t)}${sub?`<small>${esc(sub)}</small>`:""}</span><kbd>${i+1}</kbd></button>`).join("");q("pzMenu").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{if(V.vivo&&!JP.pausa())fn(b.dataset.k)})};
 const ayuda=f=>q("pzMenu").querySelectorAll("[data-k]").forEach(b=>b.onmouseenter=b.onfocus=()=>{const a=q("pzAyuda");if(a)a.textContent=f(b.dataset.k)});
 // Las barras se rehacen una sola vez y luego solo se mueven: en vivo cambian sin parar.
 const barra=(t,c)=>`<label>${t}</label><div class="mini ${c}" data-b="${t}"><i></i><span></span></div>`;
 q("pzYo").innerHTML=barra(O.calor,"ten")+barra("Forma","e")+barra(O.dano,"alta")+`<p class="nota" id="pzPasos"></p>`;
 const barras=()=>{[[O.calor,C.calor],["Forma",C.forma],[O.dano,C.grietas]].forEach(([t,v],i)=>{const b=q("pzYo").querySelector(`[data-b="${t}"]`),n=Math.round(v);b.firstChild.style.width=n+"%";b.lastChild.textContent=n+"/100";if(!i)b.className="mini "+(v<FRIO?"floja pz-fria":v>60?"alta":"ten")});q("pzPasos").textContent=`Pasos que quedan: ${FRAGUA_GOLPES-C.turno}`};
 // Lo que pasa se ve en la pieza: aquí no se escribe nada hasta que se acaba el trabajo.
 const resultado=r=>{if(r.acc||r.tarde){V[r.bien&&!r.frio?"bien":"mal"]=1;V.prisa=r.prisa>1}barras();
  if(r.fin){V.fase="fin-trabajo";q("pzMenu").querySelectorAll("button").forEach(b=>b.disabled=true);setTimeout(()=>{if(V.vivo&&V.fase==="fin-trabajo")elegirTemple(FIN_FRAGUA[r.fin])},900)}};
 const jugar=k=>{if(V.fase!=="trabajo"||V.ayuda)return;const antes=C.senal&&C.senal.tipo,r=FraguaMotor.pulsa(C,k);if(!r)return;V.hizo=k;V.pide=antes;V.golpe=0;V.bien_=r.bien&&!r.frio;V.saltan=0;resultado(r)};
 const botones=()=>Object.entries(O.acc).map(([k,[t,,ic]],i)=>[k,t,ic,"pz-acc",null,[0,2,3,1][i]]);
 const trabajo=()=>{barras();di("");menu(botones(),jugar)};
 const elegirTemple=t=>{V.fase="elige";di(`<p>${esc(t)}</p><h4>${O.fin}</h4><p class="nota" id="pzAyuda">Cada forma da rasgos distintos a la pieza.</p>`);
  menu(Object.entries(TEMPLES).map(([k],i)=>[k,O.remate[i],k==="agua"?"≈":k==="aceite"?"●":"≋"]),k=>{V.temple=k;V.fase="temple";V.t=0;di("<h4>Pulsa cuando el aro entre en el dorado</h4>");menu([["ya","¡Ahora!","↓","pz-tirar",null,0]],templar)});ayuda(k=>TEMPLES[k].dice[gi])};
 // Ayuda: una pantalla fija con lo que se puede ver y hacer. Sale sola la primera vez (pj.tutos.forja) y se vuelve a abrir con «H»; mientras está, la forja no avanza.
 const tarjeta=(pide,frio)=>(x,W,H)=>{const C2={forma:45,calor:frio?15:80,grietas:0},h=pintaHierro(it,C2,pide),D=h?null:pintaEtapa(it,C2,pide),I=h||D||pintaPieza(it,C2,pide),cel=h?(W-30)/I.width:Math.min((W-20)/I.width,(H+40)/I.height);
   x.save();x.translate(W/2,H/2+8);x.drawImage(I,-I.width*cel/2,-I.height*cel/2,I.width*cel,I.height*cel);if(pide&&!h)pintaSenal(x,mat,pide,1,contorno(I,pide).cols,cel,.4);
   if(h&&pide==="bulto"){const g=x.createRadialGradient(I.width*cel*.12,-I.height*cel/2+6,2,I.width*cel*.12,-I.height*cel/2+6,26);g.addColorStop(0,"#ffffdc");g.addColorStop(1,"rgba(255,140,40,0)");x.fillStyle=g;x.fillRect(-W/2,-H/2-8,W,H)}
   if(frio){x.fillStyle="#bfe4ff";for(let i=0;i<9;i++){const a=-60+ruido(i,8,1)*120,b=-30+ruido(i,3,3)*46;x.fillRect(a-4,b,9,3);x.fillRect(a-1,b-3,3,9)}}x.restore()};
 const abrirAyuda=()=>{if(V.ayuda||V.fase==="fin"||JP.pausa())return;V.ayuda=pantallaAyuda(d.querySelector(".esc-caja"),{titulo:"Cómo se forja",intro:"La pieza no espera: mira lo que le pasa y responde. Cuanto antes, mejor queda; si tardas, se daña.",
   tarjetas:Object.values(O.acc).map(([t],i)=>({nombre:t,tecla:i+1,texto:["Cuando veas: "+O.sena[0]+".","Cuando veas: "+O.sena[1]+".","Cuando veas: "+O.sena[2]+".","Cuando la pieza "+O.sena[3]+" (se pone oscura)."][i].replace("la pieza sin vapor","la pieza queda sin vapor"),dibuja:tarjeta(FraguaMotor.PIDE[i]||null,i===3)})),
   nota:"Al terminar eliges el remate y pulsas cuando el aro entre en la franja dorada. Las barras muestran el calor, la forma y el daño.",boton:pj.tutos&&pj.tutos.forja?"Volver a la forja":"¡A forjar!"},
  ()=>{V.ayuda=null;if(!(pj.tutos&&pj.tutos.forja)){(pj.tutos=pj.tutos||{}).forja=1;JP.guardar()}})};
 d.querySelector(".esc-caja").append(botonAyuda(abrirAyuda));
 const marca=()=>.5-.5*Math.cos(V.t*Math.PI/.95);
 const templar=()=>{if(V.fase!=="temple")return;V.punto=FraguaMotor.punto(j,marca());V.humo=1;V.quieta=marca();V.fase="sale";menu([],()=>{});di(`<h4>${V.punto===1?"¡En su punto!":V.punto>.4?"Casi en su punto.":"Se te pasa el momento."}</h4>`);setTimeout(()=>{if(V.vivo&&V.fase==="sale")acabar()},900)};
 const remata=()=>{const R=o.hacer({temple:V.temple,mano:FraguaMotor.mano(C,V.punto||0)});V.hecha=1;return R};
 const acabar=()=>{const R=remata();V.fase="fin";V.item=R.item;V.calidad=R.calidad;q("pzSalir").hidden=true;V.fx.push({v:1,x:382,y:158,bien:1});di(`<h4>${esc(R.titulo)}</h4>${R.html}`);
  menu([["otra","Volver a la forja","fragua_martillo"],["salir","Salir","➜","sec"]],k=>{cerrar();if(k==="otra")o.volver()})};
 // Dejarlo sin haber dado un golpe no gasta nada. A medias, el maestro termina la pieza con lo que haya: no se repite gratis ni se pierden los materiales.
 // ya = entra en un combate: la ventana se quita en el acto.
 const cerrar=ya=>{if(!V.vivo)return;const aMedias=!V.hecha&&C.golpes>0;V.vivo=false;FRAGUA=null;removeEventListener("keydown",tecla,true);MJ.act="";MJ.actT=0;JP.bloquear(null);
  if(ya)d.remove();else{d.classList.add("sale");setTimeout(()=>d.remove(),350)}
  if(aMedias){const R=remata();o.avisar(`${o.maestro} termina la pieza por ti. ${R.texto}`)}JP.actualizarHUD()};
 V.cerrar=cerrar;q("pzSalir").dataset.mando=8;q("pzSalir").onclick=()=>{if(!JP.pausa())cerrar()};
 const tecla=e=>{if(JP.pausa()||e.ctrlKey||e.altKey||e.metaKey||e.target.closest&&e.target.closest("input,textarea,#cbBar"))return;
  if(V.ayuda){if(["Escape","Enter","Space","KeyH"].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)V.ayuda.cerrar()}else if(+e.key){e.preventDefault();e.stopImmediatePropagation()}return}
  if(e.code==="KeyH"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)abrirAyuda();return}
  if(e.code==="Escape"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)cerrar();return}
  const n=+e.key,l=q("pzMenu").querySelectorAll("[data-k]"),b=V.fase==="temple"&&["Space","Enter","KeyE"].includes(e.code)?l[0]:l[n-1];
  if(b){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)b.click()}};
 addEventListener("keydown",tecla,true);
 const quieto=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const cuadro=now=>{if(!V.vivo&&!d.isConnected)return;requestAnimationFrame(cuadro);const dt=Math.max(0,Math.min(.1,(now-antes)/1000));antes=now;
  if(V.vivo&&!JP.pausa()&&!V.ayuda){V.t+=dt;V.golpe+=dt;V.bien=Math.max(0,V.bien-dt*1.6);V.mal=Math.max(0,V.mal-dt*1.6);
   if(V.fase==="trabajo"){const r=FraguaMotor.tic(C,dt);if(r)resultado(r);else barras()}if(V.fase==="temple"&&V.t>9)templar()}pinta(now/1000,dt)};
 const pinta=(t,dt)=>{x.setTransform(2,0,0,2,0,0);x.drawImage(fondo,0,0);const T=V.golpe,fuego=V.hizo==="fuego"&&T<1&&V.fase.includes("trabajo"),cx=V.hx||320;
  // la fuente y su resplandor
  if(yunque)llamas(x,quieto?0:t,fuego);else fuenteViva(x,mat,quieto?0:t,fuego);
  if(O.caliente){const luz=.2+Math.sin(t*7)*.03+(fuego?.22:0),G=x.createRadialGradient(60,200,8,60,200,yunque?300:200);G.addColorStop(0,`rgba(255,150,50,${luz})`);G.addColorStop(1,"rgba(255,120,30,0)");x.fillStyle=G;x.fillRect(0,0,W_ESC,H_ESC)}
  // lo que hace la mano derecha: martillo y azuela golpean, lo demás se desliza por la pieza
  const usa=V.fase.includes("trabajo")&&T<.6&&V.hizo!=="fuego"&&V.hizo?ACC[V.hizo][3]:null,her=usa||ACC.fuerte[3],golpe=["martillo","azuela"].includes(her),pasada=(T%.3)/.3;
  if(usa&&V.saltan<=Math.floor(T/.3)&&pasada>.85){V.saltan=Math.floor(T/.3)+1;V.fx.push({v:1,x:cx,y:V.arriba||150,bien:V.bien_})}
  // la pieza: en su puesto, en el fuego, el agua o el vapor, o en el remate
  if(V.fase!=="fin"){let a=320,b=YUNQUE_Y-30,k=1,w,osc=0;if(fuego){const m=Math.sin(Math.min(1,T)*Math.PI);a-=220*m;b+=(mat==="cuero"?20:-6)*m;osc=m}
   if(V.fase.includes("trabajo")&&V.hizo==="girar"&&T<.5)k=O===OFICIO_MAT.metal?Math.cos(T/.5*Math.PI*2):1+Math.sin(T/.5*Math.PI)*.12;
   if(V.fase==="sale")C.calor=Math.max(0,C.calor-dt*90);
   const sn=V.fase==="trabajo"&&!fuego?C.senal:null,sev=sn&&sn.t>sn.dur?Math.min(1,(sn.t-sn.dur)/AGUANTA):0;const fuerza=sn?Math.min(1,sn.t/FraguaMotor.sube(j)):0,ve=sn&&fuerza>.35?sn.tipo:V.golpe<.2&&!V.bien_?V.pide:null,apura=sn&&V.fase==="trabajo"?Math.max(0,Math.min(1,(sn.t/sn.dur-.6)/.4)):0;
   if(O.caliente&&C.calor>40){const h=x.createRadialGradient(a,b,4,a,b,120);h.addColorStop(0,`rgba(255,140,50,${(C.calor-40)/170})`);h.addColorStop(1,"rgba(255,140,50,0)");x.fillStyle=h;x.fillRect(a-120,b-120,240,240)}
   const H=pintaHierro(it,C,ve),D=H?null:pintaEtapa(it,C,ve),I=H||D||pintaPieza(it,C,ve),medio=(H?I.height:I.bajo)-I.height/2,largo=LARGAS.includes(o.tipo);
   const cel=H?VIVA:Math.min(D?(largo?5:4):largo?7:4.5,76/Math.max(1,medio));w=I.width*cel*(fuego?1-.35*osc:1); // que ninguna pieza se salga por arriba
   if(!fuego){b=YUNQUE_Y-medio*cel;if(V.fase==="sale")b+=Math.min(1,(1-V.humo)*3)*26} // apoyada, sea cual sea su alto
   const kw=O===OFICIO_MAT.metal?1:k,kh=O===OFICIO_MAT.metal?Math.max(.15,Math.abs(k)):1,torc=ve==="torcida",giro=torc&&!quieto?Math.sin(t*5)*(mat==="joya"?.3:.07)*fuerza:0,encoge=torc&&mat==="cuero"?1-.18*fuerza*(1+Math.sin(t*5))/2:1;
   x.save();x.translate(Math.round(a+(quieto?0:Math.sin(t*55)*(V.mal*7+apura*3))),Math.round(b));x.rotate(giro);x.scale(encoge*(1+sev*(ve==="bulto"?.04:0)),encoge*(1+sev*(ve==="bulto"?.18:ve==="torcida"?-.12:0)));const hh=w*I.height/I.width;x.drawImage(I,-w*kw/2,-hh*kh/2,w*kw,hh*kh);
   if(sn&&fuerza>0&&H&&sn.tipo==="bulto"){const bx=w*.12,by=-hh/2+14,R=(30+12*Math.sin(t*9))*fuerza*(1+sev*.5),g=x.createRadialGradient(bx,by,2,bx,by,R);g.addColorStop(0,"rgba(255,255,220,.95)");g.addColorStop(.4,"rgba(255,180,70,.6)");g.addColorStop(1,"rgba(255,130,30,0)");x.fillStyle=g;x.fillRect(bx-R,by-R,R*2,R*2)}
   if(sn&&fuerza>0&&!H){if(!sn.cols)sn.cols=contorno(I,sn.tipo).cols;pintaSenal(x,mat,sn.tipo,fuerza,sn.cols,cel*(1+sev*.45),quieto?0:t)}
   const ancho=H||D?w*.8:w*.6;V.pinza=[a-ancho/2+10,b];V.der=a+ancho/2-10;V.arriba=b-medio*cel+10;V.hx=a+(sn&&sn.tipo==="bulto"?-w*.18:0);
   x.restore();
   if(sev>0&&!quieto)for(let i=0;i<8;i++){const m=(t*.7+i/8)%1;x.globalAlpha=(1-m)*.45*sev;x.fillStyle="#191410";x.beginPath();x.arc(a-w*.3+ruido(i,2,2)*w*.6,b-m*70,5+m*9,0,7);x.fill()}x.globalAlpha=1;
   // acierto: un aro dorado que se abre; fallo: una marca roja; a punto de perderse la señal: parpadea
   const marco=(c,al,r)=>{r=Math.max(0,r);x.globalAlpha=al;x.strokeStyle=c;x.lineWidth=5;x.beginPath();x.ellipse(a,b,r*2.6,r,0,0,7);x.stroke();x.globalAlpha=1};
   if(V.bien){marco("#ffe08a",V.bien,30+(1-V.bien)*55);if(V.prisa)marco("#fff",V.bien,16+(1-V.bien)*90)}if(V.mal){marco("#e0463a",V.mal,52);x.globalAlpha=V.mal;x.strokeStyle="#e0463a";x.lineWidth=9;x.beginPath();x.moveTo(a-18,b-70);x.lineTo(a+18,b-40);x.moveTo(a+18,b-70);x.lineTo(a-18,b-40);x.stroke();x.globalAlpha=1}
   if(apura&&Math.sin(t*(14+14*apura))>0)marco(sev?"#e0463a":"#fff",.5*apura,56);
   if(V.fase==="trabajo"&&C.calor<FRIO)for(let i=0;i<10;i++){const m=(t*.35+ruido(i,3,3))%1;x.globalAlpha=Math.sin(m*Math.PI)*.9;x.fillStyle="#bfe4ff";const sx=a-90+ruido(i,8,1)*180,sy=b-45+m*60;x.fillRect(sx-4,sy,9,3);x.fillRect(sx-1,sy-3,3,9)}x.globalAlpha=1;
   if(O.fuente==="cubo"&&osc>.3){x.fillStyle="#5fa2d8";for(let i=0;i<10;i++)x.fillRect(Math.round(a-50+i*11),Math.round(b+30-Math.abs(Math.sin(t*9+i))*26),3,5)}
   if(O.calor==="Vapor"&&C.calor>FRIO&&!quieto)for(let i=0;i<5;i++){const m=(t*.6+i/5)%1;x.globalAlpha=(1-m)*.22;x.fillStyle="#fff";x.beginPath();x.arc(a-50+i*24+Math.sin(t*2+i)*6,b-12-m*50,5+m*7,0,7);x.fill()}
   if(O.calor==="Humedad"&&C.calor>FRIO&&!quieto){x.fillStyle="#8ac4ea";for(let i=0;i<4;i++){const m=(t*.8+i/4)%1;x.globalAlpha=(1-m)*.8;x.fillRect(Math.round(a-36+i*24),Math.round(b+30+m*26),2,4)}}x.globalAlpha=1}
  if(V.fase!=="fin"){const mt=quieto?0:t,giro=V.hizo==="girar"&&T<.5?Math.sin(T/.5*Math.PI):0,[px0,py0]=V.pinza||[180,160],vaiven=Math.sin(mt*2.3)*1.5;
   // mano izquierda: tenazas en el yunque; en el banco, la mano que sujeta
   if(yunque){const I=viva("tenazas_"+(giro>.7?3:giro>.25?2:1));if(I)ponViva(x,I,70,20,px0,py0+vaiven,VIVA,"izq");else tenazas(x,px0,py0+vaiven,0,giro*Math.PI)}
   else{const I=viva("sujeta_"+(giro>.25?2:1));if(I)ponViva(x,I,50,24,px0-giro*16,py0+vaiven,VIVA,"izq");else brazo(x,px0-110,310,px0-4-giro*16,py0+26+vaiven)}
   // mano derecha
   const trabaja=usa&&V.hizo!=="girar",veces=V.hizo==="fino"?.2:.3,fase=trabaja?(T%veces)/veces:0,sube=trabaja?(fase<.55?1-Math.pow(fase/.55,2):(fase-.55)/.45*.5):0,suave=V.hizo==="fino",arriba=V.arriba||150;
   if(V.hizo==="girar"&&usa&&her==="manos"){const I=viva("tensa_"+(giro>.5?2:1)),dx=(V.der||460)+giro*22;if(I)ponViva(x,I,30,24,dx,py0+vaiven,VIVA,"der");else brazo(x,690,py0+70,dx,py0+vaiven)}
   else{const h=her==="manos"?ACC.fuerte[3]:her==="tenazas"&&!yunque?"pinzas":her,M1=viva(h+"_1"),golpea=trabaja&&golpe;
    let hx=yunque?420:(V.der||420)+26,hy=(yunque?arriba-46:(V.pinza?V.pinza[1]:160)+(M1?36:-6))+Math.sin(mt*3.1)*(yunque?9:4); // en reposo: en alto sobre el yunque, a un lado en el banco
    if(golpea){hx=cx;hy=arriba-(suave?6:sube*70)}else if(trabaja){hx=cx+Math.sin(T*(h==="aguja"?18:13))*60;hy=arriba+8-(h==="aguja"?Math.abs(Math.sin(T*18))*34:h==="tijeras"||h==="martillo"?sube*30:0)}
    if(h==="martillo"&&M1){const n=!trabaja?2:fase<.2?1:fase<.45?3:fase<.75?4:5;ponViva(x,viva("martillo_"+n)||M1,27,63,golpea?cx:392,golpea?arriba-(suave?0:sube*16):hy+30,VIVA,"der")}
    else if(M1){let n=1;while(viva(h+"_"+(n+1)))n++;ponViva(x,viva(h+"_"+(trabaja?1+Math.floor(fase*n)%n:1)),...(PUNTA[h]||[22,48]),hx,hy,VIVA,"der")}
    else manoHerramienta(x,h,hx,hy,yunque?(golpea?-.15-sube*.6:-.35+(trabaja?0:Math.sin(mt*3.1)*.08)):(golpea?.15-sube*.5:.3),yunque?-60:70)}}
  if(V.fase==="temple"||V.fase==="sale"){const T2=TEMPLES[V.temple],w=FraguaMotor.franja(j),m=V.fase==="sale"?V.quieta:marca(),ox=320,cy=V.pinza?V.pinza[1]:160,R=n=>80*(.3+1.4*n),aro=(r,g,c)=>{x.strokeStyle=c;x.lineWidth=g;x.beginPath();x.ellipse(ox,cy,r*1.5,r,0,0,7);x.stroke()},dentro=Math.abs(m-.5)<=w;
   x.globalAlpha=dentro?.85:.5;aro(R(.5),R(.5+w)-R(.5-w),"#f6d860");x.globalAlpha=1;aro(R(m),10,"#1a1410");aro(R(m),5,dentro?"#fff6c0":T2.tono);
   if(V.fase==="sale"){V.humo=Math.max(0,V.humo-dt*1.2);x.fillStyle=T2.tono;for(let i=0;i<16;i++){const k=1-V.humo;x.globalAlpha=V.humo*.7;x.beginPath();x.arc(230+i*13+Math.sin(i*5)*10,YUNQUE_Y-k*(60+i*11%50),8+k*14,0,7);x.fill()}x.globalAlpha=1}}
  V.fx=V.fx.filter(f=>(f.v-=dt*2.2)>0);V.fx.forEach(f=>{const S=O.caliente&&yunque&&f.bien&&viva("fx_"+(4+Math.min(2,Math.floor((1-f.v)*3))));if(S){ponViva(x,S,32,44,f.x,f.y,VIVA);return}const k=1-f.v,n=f.bien?18:8;for(let i=0;i<n;i++){const a=Math.PI*(.05+.9*i/(n-1)),R=k*(50+i*17%40);x.globalAlpha=Math.min(1,f.v*1.6);x.fillStyle=O.resto[i%3?0:1];x.fillRect(Math.round(f.x+Math.cos(a)*R),Math.round(f.y-Math.sin(a)*R*.8+k*k*40),3,3)}x.globalAlpha=1});
  if(V.fase==="fin"&&V.item){const b=Math.sin(t*2.5)*3;x.fillStyle="rgba(20,14,6,.6)";x.beginPath();x.ellipse(376,120,92,78,0,0,7);x.fill();
   if(V.calidad==="logrado"&&!quieto)for(let i=0;i<12;i++){const a=t*.6+i*Math.PI/6;x.fillStyle="#ffe08a";x.globalAlpha=.5+.5*Math.sin(t*4+i);x.fillRect(Math.round(376+Math.cos(a)*74),Math.round(120+Math.sin(a)*62),4,4)}x.globalAlpha=1;{const cel=LARGAS.includes(o.tipo)?3:3.5;x.drawImage(pintaPieza(it,{forma:100,calor:0,grietas:0},null),376-24*cel,120-24*cel+b,48*cel,48*cel)}}};
 trabajo();if(!(pj.tutos&&pj.tutos.forja))abrirAyuda();requestAnimationFrame(cuadro)}
if(typeof module!=="undefined")module.exports={TEMPLES,FALLOS,FraguaMotor,rasgoDe,rasgoMalo,FRAGUA_GOLPES,FRIO};
