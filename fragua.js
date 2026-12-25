// fragua.js — forjar a mano: ventana propia (calor, golpes y temple) y variedad de las piezas. Se carga después de forja.js.
// La regla de la forja no cambia (1d100 + oficio/3 + atributos/10): lo bien que trabajas le suma entre −15 y +15 («mano»).
// Tiempo (Alvaro, 23-12-2026): no hay duración fija. El reloj del juego corre, al ritmo de estar quieto, lo que el jugador tarde.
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
 defensa:[["Uniones flojas","def",-.07,-.03],["Rígida","mod.vel",-.04,-.02],["Estorba al mover los brazos","mod.des",-.04,-.02]],
 joya:[["Engaste flojo","mod.dfm",-.04,-.02],["Montura pesada","mod.vel",-.03,-.02]]};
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
 const usadas=[],saca=(l,x)=>{l=l.filter(c=>!usadas.includes(c[1]));const c=l[Math.floor(rnd()*l.length)];usadas.push(c[1]);out.push(rasgoDe(c,x()))}; // ni repetido ni bueno y malo en lo mismo
 const ri=RAR_ORDEN.indexOf(it.rareza),extra=especiales(ri,g,it.nivel,rnd),buenas=Math.max(calidad==="defectuoso"?0:calidad==="logrado"?2:1,ri)-extra.length,propios=[...t[g],...(h?[h]:[])],otros=Object.values(TEMPLES).flatMap(x=>x[g]);
 for(let i=0;i<buenas;i++)saca(propios.some(c=>!usadas.includes(c[1]))?propios:otros,()=>.7*rnd()+.3*(mano+15)/30);
 if(calidad==="defectuoso"||calidad==="normal"&&ri<2&&rnd()<.35)saca(FALLOS[g],rnd);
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
const FRAGUA_GOLPES=14,FRIO=45; // pasos antes de que el metal ya no dé más de sí · por debajo de este calor, golpear agrieta
const FraguaMotor=(()=>{
 const PIDE=["bulto","basta","torcida"],BUENA={bulto:"fuerte",basta:"fino",torcida:"girar"},tope=(v,a,b)=>Math.max(a,Math.min(b,v));
 // j: {oficio 0-100, fue, des, per}
 function crear(j,rnd=Math.random){const C={j,calor:90,forma:0,grietas:0,turno:0,fin:null};prepara(C,rnd);return C}
 function prepara(C,rnd){const h=PIDE.filter(x=>x!==C.pide||rnd()<.4);C.pide=h[Math.floor(rnd()*h.length)];C.lectura=tope(58+C.j.per*.5+C.j.oficio*.3,30,95);
  if(rnd()*100<C.lectura)C.ve=[C.pide];else{const o=PIDE.filter(x=>x!==C.pide),f=o[Math.floor(rnd()*2)];C.ve=rnd()<.5?[C.pide,f]:[f,C.pide]}}
 function paso(C,acc,rnd=Math.random){if(C.fin)return null;const pide=C.pide,r={acc,pide,bien:BUENA[pide]===acc,frio:false,quema:false};let f=0,g=0;
  if(acc==="fuego"){const c=C.calor+45;r.bien=c<=105;r.quema=c>105;C.calor=Math.min(100,c);if(r.quema)g=10}
  else{r.frio=acc!=="girar"&&C.calor<FRIO;
   if(r.bien)f=(acc==="girar"?11:13)+C.j.fue*.04;else{f=acc==="girar"?0:4;g=acc==="girar"?5:10}
   if(r.frio){f*=.4;g+=12}else if(acc!=="girar")f*=.8+C.calor*.004; // cuanto más caliente, más cunde
   C.calor=Math.max(0,C.calor-(acc==="fuerte"?14:acc==="fino"?11:8))}
  C.forma=Math.min(100,C.forma+f);C.grietas=Math.min(100,C.grietas+g);C.turno++;
  C.fin=C.grietas>=100?"rajada":C.forma>=100?"lista":C.turno>=FRAGUA_GOLPES?"fria":null;r.fin=C.fin;if(!C.fin&&acc!=="fuego")prepara(C,rnd);return r}
 // Franja del temple, en la barra de 0 a 1: más ancha con Destreza y oficio.
 const franja=j=>tope(.06+j.des*.001+j.oficio*.0006,.07,.16);
 const punto=(j,x)=>{const d=Math.abs(x-.5),w=franja(j);return d<=w?1:Math.max(0,1-(d-w)/.25)};
 // De −15 a +15. temple: 0 a 1.
 const mano=(C,temple)=>Math.round(tope(C.forma*.2-C.grietas*.25+temple*10-15,-15,15));
 return{PIDE,BUENA,crear,paso,franja,punto,mano}})();

// ---------- un oficio por material ----------
// Alvaro, 23-12-2026: el proceso y lo que se ve deben ser los de lo que se fabrica. Mismas reglas en todos; cambian el puesto, las herramientas, los pasos, los remates y las chispas.
// acc: [nombre, ayuda, icono, herramienta]. pide y corto: lo que se ve en la pieza. bruto: [medio ancho, medio alto] del material sin trabajar, en celdas; tono: [oscuro, normal, claro].
const OFICIO_MAT={
 metal:{calor:"Calor",dano:"Grietas",sitio:"yunque",fuente:"fragua",caliente:1,bruto:[17,3],tono:["#5a606c","#8b93a0","#c9ced6"],resto:["#ffc050","#fff2c0"],guia:"Dale forma a golpes antes de que se acaben los pasos. No la dejes enfriar.",
  acc:{fuerte:["Golpe fuerte","Aplana los bultos. Es lo que más calor gasta. Si no hacía falta, agrieta la pieza.","⚒","martillo"],fino:["Golpe fino","Afina el borde basto. Si no hacía falta, agrieta la pieza.","✦","martillo"],girar:["Girar la pieza","Endereza lo que se tuerce. Se puede hacer aunque esté fría.","↻","tenazas"],fuego:["Al fuego","Devuelve calor. Si ya estaba muy caliente, se quema.","♨"]},
  pide:{bulto:"Queda un bulto en el metal: pide un golpe fuerte.",basta:"El borde está basto: pide golpes finos.",torcida:"La pieza se está torciendo: gírala para enderezarla."},corto:{bulto:"tiene un bulto",basta:"tiene el borde basto",torcida:"se está torciendo"},
  frio:"Está fría: si la golpeas así, se agrieta.",malFrio:"Golpeas en frío y salta una grieta.",sube:"El metal vuelve a brillar.",quema:"Demasiado calor: el metal se quema un poco.",fin:"¿Cómo la templas?",remate:["Agua","Aceite","Aire"]},
 malla:{calor:"Calor",dano:"Anillas rotas",sitio:"yunque",fuente:"fragua",caliente:1,bruto:[14,8],tono:["#4e535d","#7d8592","#b4bac4"],anillas:1,resto:["#d8dde4","#ffc050"],guia:"Cierra y remacha las anillas fila a fila. El alambre frío se parte.",
  acc:{fuerte:["Cerrar anillas","Cierra con las tenazas las anillas que quedan sueltas.","◎","tenazas"],fino:["Remachar","Golpes pequeños para que ninguna anilla se abra.","✦","martillo"],girar:["Estirar la malla","Pone rectas las filas que se tuercen.","↔","manos"],fuego:["Al fuego","Ablanda el alambre. Si ya estaba caliente, se quema.","♨"]},
  pide:{bulto:"Hay un montón de anillas sueltas: ciérralas.",basta:"El borde tiene anillas abiertas: remáchalas.",torcida:"Las filas se están torciendo: estira la malla."},corto:{bulto:"tiene anillas sueltas",basta:"tiene el borde sin remachar",torcida:"tiene las filas torcidas"},
  frio:"El alambre está frío: si lo doblas así, se parte.",malFrio:"El alambre frío se parte.",sube:"El alambre vuelve a ablandarse.",quema:"Demasiado calor: varias anillas se funden.",fin:"¿Cómo templas la malla?",remate:["Agua","Aceite","Aire"]},
 cuero:{calor:"Humedad",dano:"Desgarros",sitio:"banco",fuente:"cubo",bruto:[15,13],tono:["#6a4326","#a06a3c","#c8925c"],resto:["#a06a3c","#d8b48a"],guia:"Corta, tensa y cose antes de que se acaben los pasos. El cuero seco se rasga.",
  acc:{fuerte:["Cortar","Quita con la cuchilla el cuero que sobra. Si no sobra nada, lo desgarras.","✂","cuchilla"],fino:["Coser","Une el borde con puntadas de hilo encerado.","⌁","aguja"],girar:["Tensar","Estira la piel cuando se encoge. Se puede hacer aunque esté seca.","↔","manos"],fuego:["Remojar","La ablanda en agua. Si ya estaba empapada, se estropea.","≈"]},
  pide:{bulto:"Sobra cuero por un lado: córtalo.",basta:"El borde está suelto: pide unas puntadas.",torcida:"La piel se encoge y se tuerce: ténsala."},corto:{bulto:"tiene cuero de sobra",basta:"tiene el borde sin coser",torcida:"se está encogiendo"},
  frio:"El cuero está seco: si lo trabajas así, se rasga.",malFrio:"El cuero seco se rasga.",sube:"El agua ablanda el cuero.",quema:"Demasiada agua: el cuero se hincha.",fin:"¿Con qué rematas el cuero?",remate:["Cera","Grasa","Humo"]},
 tela:{calor:"Vapor",dano:"Rotos",sitio:"banco",fuente:"caldero",bruto:[16,11],tono:["#6a6480","#9a94b4","#c8c4da"],resto:["#c8c4da","#f0eef8"],guia:"Corta el patrón, plánchalo y cóselo. La tela sin vapor se deshilacha.",
  acc:{fuerte:["Cortar el patrón","Quita la tela que sobra. Si no sobra nada, la rompes.","✂","tijeras"],fino:["Coser","Cierra el borde que se deshilacha.","⌁","aguja"],girar:["Planchar","Deja recto lo que se arruga.","▰","plancha"],fuego:["Al vapor","Ablanda la tela. Si ya estaba muy mojada, encoge.","♨"]},
  pide:{bulto:"Sobra tela por un lado: córtala.",basta:"El borde se deshilacha: cóselo.",torcida:"La tela se arruga: plánchala."},corto:{bulto:"tiene tela de sobra",basta:"tiene el borde deshilachado",torcida:"se está arrugando"},
  frio:"La tela está tiesa: si la trabajas así, se deshilacha.",malFrio:"La tela tiesa se deshilacha.",sube:"El vapor ablanda la tela.",quema:"Demasiado vapor: la tela encoge.",fin:"¿Cómo rematas la tela?",remate:["Almidón","Lanolina","Al aire"]},
 madera:{calor:"Vapor",dano:"Astillas",sitio:"banco",fuente:"caldero",bruto:[19,4],tono:["#5c3a1e","#8a5a32","#b88450"],vetas:1,resto:["#b88450","#e0b880"],guia:"Desbasta, lija y endereza antes de que se acaben los pasos. La madera seca se astilla.",
  acc:{fuerte:["Desbastar","Quita madera con la azuela donde sobra. Si no sobra, la astillas.","⚒","azuela"],fino:["Lijar","Suaviza el borde áspero.","▤","lija"],girar:["Curvar","Dobla la madera hasta su sitio cuando se vence.","↷","manos"],fuego:["Al vapor","Ablanda la madera. Si ya estaba empapada, se abre.","♨"]},
  pide:{bulto:"Queda un nudo de madera: desbástalo.",basta:"El borde está áspero: líjalo.",torcida:"La madera se vence: cúrvala hasta su sitio."},corto:{bulto:"tiene un nudo",basta:"tiene el borde áspero",torcida:"se está venciendo"},
  frio:"La madera está seca: si la trabajas así, se astilla.",malFrio:"La madera seca se astilla.",sube:"El vapor ablanda la madera.",quema:"Demasiado vapor: la madera se abre.",fin:"¿Cómo rematas la madera?",remate:["Barniz","Aceite","Humo"]},
 joya:{calor:"Calor",dano:"Rayas",sitio:"banco",fuente:"fragua",caliente:1,bruto:[6,6],tono:["#8a6420","#d8b45a","#f6e39a"],resto:["#f6e39a","#ffffff"],guia:"Lima, pule y centra la pieza antes de que se acaben los pasos. En frío se raya.",
  acc:{fuerte:["Limar","Quita con la lima lo que sobresale. Si no sobra nada, rayas la pieza.","▦","lima"],fino:["Pulir","Suaviza el borde áspero con un paño.","✧","pano"],girar:["Centrar","Endereza la montura con las pinzas.","⌖","tenazas"],fuego:["A la llama","Ablanda el engaste. Si ya estaba caliente, se funde.","♨"]},
  pide:{bulto:"Algo sobresale: pasa la lima.",basta:"El borde está áspero: púlelo.",torcida:"La montura se ladea: céntrala."},corto:{bulto:"tiene algo que sobresale",basta:"tiene el borde áspero",torcida:"se está ladeando"},
  frio:"El engaste está frío: si lo trabajas así, se raya.",malFrio:"En frío, la herramienta raya la pieza.",sube:"El engaste vuelve a ablandarse.",quema:"Demasiado calor: el engaste se funde un poco.",fin:"¿Cómo terminas la joya?",remate:["Agua fría","Aceite","Al aire"]}};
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
// Celda en píxeles de pantalla y alto que ocupa: las armas se tumban; lo demás se apoya de pie en el puesto.
const encaje=it=>LARGAS.includes(it.tipo)||it.tipo==="arco"?{cel:it.tipo==="daga"?3:4,y:158,tumba:1}:["amuleto","anillo"].includes(it.tipo)?{cel:2.5,y:138}:{cel:3,y:124};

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

// ---------- la ventana ----------
const FIN_FRAGUA={lista:"La pieza ya tiene su forma.",fria:"El material no da más de sí: hay que terminarla como está.",rajada:"La pieza se raja. Habrá que salvar lo que se pueda."};
let FRAGUA=null; // la ventana abierta, o null
function fondoFragua(O){const{W_ESC,H_ESC}=JP,c=document.createElement("canvas");c.width=W_ESC;c.height=H_ESC;const x=c.getContext("2d");x.imageSmoothingEnabled=false;
 if(ARTE.fondo_forja)x.drawImage(ARTE.fondo_forja,0,0,W_ESC,H_ESC);
 else{x.fillStyle="#3a302a";x.fillRect(0,0,W_ESC,190);
 for(let y=0;y<10;y++)for(let i=-1;i<14;i++){const v=ruido(i,y,8),a=i*48+(y%2)*24;x.fillStyle=v<.33?"#4a3e36":v<.66?"#44382f":"#50443a";x.fillRect(a+2,y*19+2,44,15);x.fillStyle="#5e5146";x.fillRect(a+2,y*19+2,44,2);x.fillStyle="#2c2420";x.fillRect(a+2,y*19+15,44,2)}
 x.fillStyle="#3a2b1c";x.fillRect(0,190,W_ESC,170);
 for(let y=0;y<9;y++)for(let i=-1;i<9;i++){const v=ruido(i,y,5);x.fillStyle=v<.5?"#5a4632":"#523f2c";x.fillRect(i*84+(y%2)*42,190+y*20,82,18);x.fillStyle="#3a2b1c";x.fillRect(i*84+(y%2)*42,208+y*20,84,2)}
 x.fillStyle="#241a12";x.fillRect(0,186,W_ESC,6);x.fillStyle="#6a4a2c";x.fillRect(440,62,170,8);x.fillStyle="#3a2716";x.fillRect(440,70,170,3);
 ["espada","hacha","maza","daga"].forEach((k,i)=>x.drawImage(ICONO(k),448+i*40,24,36,36));}
 const F=ARTE.obj_forja,Y=ARTE.obj_yunque,pon=(k,a,b,z)=>{const I=ARTE["obj_"+k];if(I)x.drawImage(I,a,b,I.width*z,I.height*z);return I};
 if(O.fuente==="fragua"&&F)x.drawImage(F,20,38,192,216);
 if(O.fuente==="caldero"){pon("fogata",64,196,1.5);pon("caldero",52,122,2)}
 if(O.fuente==="cubo"){pon("barril",40,150,2);pon("barril",120,166,2)}
 if(O.sitio==="yunque"){if(Y)x.drawImage(Y,310,164,144,120);else{x.fillStyle="#2a2a30";x.fillRect(320,178,124,24);x.fillRect(356,202,52,50)}}
 else{const b=(a,y,w,h,c,l)=>{x.fillStyle="#1a1410";x.fillRect(a-2,y-2,w+4,h+4);x.fillStyle=c;x.fillRect(a,y,w,h);x.fillStyle=l;x.fillRect(a,y,w,2)}; // banco de trabajo
  b(276,204,14,60,"#6a4326","#8a5a32");b(456,204,14,60,"#6a4326","#8a5a32");b(284,232,178,8,"#5c3a1e","#7a4e2a");b(262,176,222,14,"#a8743c","#c8965a");b(262,190,222,12,"#7a4e2a","#5c3a1e");x.fillStyle="#8a5a32";for(let i=0;i<9;i++)x.fillRect(270+i*24,181+i%3*3,14,2)}
 return c}
// o: {r (receta), tipo, maestro, hacer(op) → {titulo, html, texto, item}, volver()}. hacer es quien gasta los materiales, una sola vez y al final: si algo se corta antes, no se pierde nada.
function abrirFragua(o){if(FRAGUA)return;const{W_ESC,H_ESC,esc,barraMini,MJ}=JP,pj=JP.E().pj,it={tipo:o.tipo,estilo:o.estilo},O=oficioMat(o.tipo),ACC=O.acc,EN=encaje(it),g=RANURA_DE(o.tipo==="anillo"?"amuleto":o.tipo),gi=g==="arma"?0:g==="cuello"?2:1;
 JP.bloquear({});document.getElementById("aviso").hidden=true;MJ.act="forja";MJ.actT=Infinity;
 const d=document.createElement("div");d.id="escena";d.className="pesca fragua listo";
 d.innerHTML=`<div class="esc-caja"><canvas width="${W_ESC*2}" height="${H_ESC*2}"></canvas><button class="sec pz-salir" id="pzSalir">Dejarlo <kbd>Esc</kbd></button>
  <div class="esc-pie"><div class="esc-yo" id="pzYo"></div><div class="esc-info" id="pzInfo" aria-live="polite"></div><div class="esc-menu" id="pzMenu"></div></div></div>`;
 document.body.append(d);
 const j={oficio:oficioDe(pj,"forja"),fue:atrFinal(pj,"fue"),des:atrFinal(pj,"des"),per:atrFinal(pj,"per")};
 const V=FRAGUA={fase:"trabajo",vivo:true,C:FraguaMotor.crear(j),t:0,fx:[],golpe:9,temple:null},C=V.C,cv2=d.querySelector("canvas"),x=cv2.getContext("2d"),q=id=>d.querySelector("#"+id);x.imageSmoothingEnabled=false;
 const img=spritePJ(aspectoPJ(pj),"izq",0),fondo=fondoFragua(O);let antes=performance.now();
 const di=h=>{q("pzInfo").innerHTML=h;q("pzInfo").scrollTop=0};
 const menu=(l,fn)=>{q("pzMenu").innerHTML=l.map(([k,t,ic,cls],i)=>`<button data-k="${k}" class="${cls||""}"><i>${ic}</i>${esc(t)}<kbd>${i+1}</kbd></button>`).join("");q("pzMenu").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{if(V.vivo&&!JP.pausa())fn(b.dataset.k)})};
 const ayuda=f=>q("pzMenu").querySelectorAll("[data-k]").forEach(b=>b.onmouseenter=b.onfocus=()=>{const a=q("pzAyuda");if(a)a.textContent=f(b.dataset.k)});
 const barras=()=>{q("pzYo").innerHTML=`<label>${O.calor}</label>${barraMini(Math.round(C.calor),100,C.calor<FRIO?"floja":C.calor>60?"alta":"ten")}<label>Forma</label>${barraMini(Math.round(C.forma),100,"e")}<label>${O.dano}</label>${barraMini(Math.round(C.grietas),100,"alta")}<p class="nota">Pasos que quedan: ${FRAGUA_GOLPES-C.turno}</p>`};
 const trabajo=txt=>{V.ocupado=0;barras();
  di(`${txt?`<p>${esc(txt)}</p>`:""}<h4>${C.ve.length===1?O.pide[C.ve[0]]:`No lo ves claro: la pieza ${O.corto[C.ve[0]]} o ${O.corto[C.ve[1]]}.`}</h4>${C.calor<FRIO?`<p class="efi">${O.frio}</p>`:""}<p class="nota" id="pzAyuda">${C.turno?"":O.guia}</p>`);
  menu(Object.entries(ACC).map(([k,[t,,ic]])=>[k,t,ic]),jugar);ayuda(k=>ACC[k][1])};
 const jugar=k=>{if(V.fase!=="trabajo"||V.ocupado)return;const r=FraguaMotor.paso(C,k);if(!r)return;V.ocupado=1;V.hizo=k;V.pide=r.pide;V.golpe=0;V.bien=r.bien&&!r.frio;V.saltan=0;menu([],()=>{});barras();
  const t=r.quema?O.quema:k==="fuego"?O.sube:r.frio?O.malFrio:r.bien?"¡Justo lo que pedía!":`${ACC[k][0]} no era lo que pedía.`;
  di(`<h4>${t}</h4>`);setTimeout(()=>{if(!V.vivo||V.fase!=="trabajo")return;r.fin?elegirTemple(FIN_FRAGUA[r.fin]):trabajo(t)},k==="fuego"?1000:750)};
 const elegirTemple=t=>{V.fase="elige";V.pide=null;di(`<p>${esc(t)}</p><h4>${O.fin}</h4><p class="nota" id="pzAyuda">Cada forma da rasgos distintos a la pieza.</p>`);
  menu(Object.entries(TEMPLES).map(([k],i)=>[k,O.remate[i],k==="agua"?"≈":k==="aceite"?"●":"≋"]),k=>{V.temple=k;V.fase="temple";V.t=0;di("<h4>Espera al punto justo</h4><p>Pulsa cuando la marca pase por la franja dorada.</p>");menu([["ya","¡Ahora!","↓","pz-tirar"]],templar)});ayuda(k=>TEMPLES[k].dice[gi])};
 const marca=()=>.5-.5*Math.cos(V.t*Math.PI/.95);
 const templar=()=>{if(V.fase!=="temple")return;V.punto=FraguaMotor.punto(j,marca());V.humo=1;V.quieta=marca();V.fase="sale";menu([],()=>{});di(`<h4>${V.punto===1?"¡En su punto!":V.punto>.4?"Casi en su punto.":"Se te pasa el momento."}</h4>`);setTimeout(()=>{if(V.vivo&&V.fase==="sale")acabar()},900)};
 const remata=()=>{const R=o.hacer({temple:V.temple,mano:FraguaMotor.mano(C,V.punto||0)});V.hecha=1;return R};
 const acabar=()=>{const R=remata();V.fase="fin";V.item=R.item;V.calidad=R.calidad;q("pzSalir").hidden=true;V.fx.push({v:1,x:382,y:158,bien:1});di(`<h4>${esc(R.titulo)}</h4>${R.html}`);
  menu([["otra","Volver a la forja","⚒"],["salir","Salir","➜","sec"]],k=>{cerrar();if(k==="otra")o.volver()})};
 // Dejarlo sin haber dado un golpe no gasta nada. A medias, el maestro termina la pieza con lo que haya: no se repite gratis ni se pierden los materiales.
 // ya = entra en un combate: la ventana se quita en el acto.
 const cerrar=ya=>{if(!V.vivo)return;reloj(0,1);const aMedias=!V.hecha&&C.turno>0;V.vivo=false;FRAGUA=null;removeEventListener("keydown",tecla,true);MJ.act="";MJ.actT=0;JP.bloquear(null);
  if(ya)d.remove();else{d.classList.add("sale");setTimeout(()=>d.remove(),350)}
  if(aMedias){const R=remata();o.avisar(`${o.maestro} termina la pieza por ti. ${R.texto}`)}JP.actualizarHUD()};
 V.cerrar=cerrar;q("pzSalir").onclick=()=>{if(!JP.pausa())cerrar()};
 const tecla=e=>{if(JP.pausa()||e.ctrlKey||e.altKey||e.metaKey||e.target.closest&&e.target.closest("input,textarea,#cbBar"))return;
  if(e.code==="Escape"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)cerrar();return}
  const n=+e.key,l=q("pzMenu").querySelectorAll("[data-k]"),b=V.fase==="temple"&&["Space","Enter","KeyE"].includes(e.code)?l[0]:l[n-1];
  if(b){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)b.click()}};
 addEventListener("keydown",tecla,true);
 // Reloj: minutos de juego según el tiempo real; en red, además se sigue al que vaya más adelantado, sin saltos.
 let seg=0,tReloj=0;const reloj=(dt,ya)=>{seg+=dt*JP.ritmo;tReloj+=dt;if(tReloj<.5&&!ya)return;tReloj=0;const E=JP.E();let m=E.min+seg;
  if(JP.mjActivo())for(const z of E.multi.miembros)if(z.jid!==E.multi.jid&&JP.mjViva(z.jid))m=Math.max(m,MJ.rem[z.jid].min);
  const g=ya?seg:m-E.min;if(ya?g>0:g>=1){seg=0;JP.pasar(Math.min(g,Math.max(15,g/4)))}};
 const quieto=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const cuadro=now=>{if(!V.vivo&&!d.isConnected)return;requestAnimationFrame(cuadro);const dt=Math.min(.1,(now-antes)/1000);antes=now;
  if(V.vivo&&!JP.pausa()){reloj(dt);V.t+=dt;V.golpe+=dt;if(V.fase==="temple"&&V.t>9)templar()}pinta(now/1000,dt)};
 const pinta=(t,dt)=>{x.setTransform(2,0,0,2,0,0);x.drawImage(fondo,0,0);const T=V.golpe,fuego=V.hizo==="fuego"&&T<1&&V.fase==="trabajo",px=506,pie=262,s=1.5;
  // brasas y resplandor, solo donde hay fuego
  if(O.fuente==="fragua"){const luz=.24+Math.sin(t*7)*.03+Math.sin(t*13)*.02+(fuego?.2:0),G=x.createRadialGradient(116,162,8,116,162,230);G.addColorStop(0,`rgba(255,150,50,${luz})`);G.addColorStop(1,"rgba(255,120,30,0)");x.fillStyle=G;x.fillRect(0,0,W_ESC,H_ESC)}
  if(!quieto)for(let i=0;i<9;i++){const k=(t*.5+ruido(i,2,6))%1;if(O.fuente==="cubo")break;if(O.fuente==="caldero"){x.globalAlpha=(1-k)*.35;x.fillStyle="#fff";x.beginPath();x.arc(116+ruido(i,4,6)*30-15+Math.sin(t*2+i)*6,140-k*80,5+k*9,0,7);x.fill();continue}
   x.globalAlpha=1-k;x.fillStyle=i%2?"#ffb040":"#ffe08a";x.fillRect(Math.round(92+ruido(i,4,6)*50+Math.sin(t*3+i)*5),Math.round(160-k*70),2,2)}x.globalAlpha=1;
  // personaje y herramienta: dos pasadas por paso. Martillo y azuela golpean; lo demás se desliza por la pieza
  const usa=V.fase==="trabajo"&&T<.6&&V.hizo!=="fuego"&&V.hizo?ACC[V.hizo][3]:null,pega=!!usa,her=usa||ACC.fuerte[3],pesa=["martillo","azuela"].includes(her),fz=V.hizo==="fuerte",c=pega?(T%.3)/.3:1,yp=EN.y+(EN.tumba?0:14),
   alza=pega?(fz?1.3:.75)*(c<.55?Math.sin(c/.55*Math.PI/2):1-(c-.55)/.45):.4+Math.sin(t*2)*.03;
  if(pega&&V.saltan<=Math.floor(T/.3)&&c>.85){V.saltan=Math.floor(T/.3)+1;V.fx.push({v:1,x:pesa?414+(V.saltan-1)*16-8:376+(V.saltan-1)*30,y:pesa?154:yp,bien:V.bien})}
  const paso=pega&&!pesa?30:0;x.fillStyle="rgba(0,0,0,.35)";x.beginPath();x.ellipse(px-paso,pie-3,26,6,0,0,7);x.fill();x.drawImage(img,px-paso-img.width*s/2,pie-img.height*s+(pega&&c>.85?2:0),img.width*s,img.height*s);
  // la pieza: en su puesto, en el fuego, el agua o el vapor, o en el remate
  if(V.fase!=="fin"){let a=376,b=EN.y,k=1,w,osc=0;if(fuego){const m=Math.sin(Math.min(1,T)*Math.PI);a=376-260*m;b=EN.y+(O.fuente==="cubo"?26:4)*m;osc=m}
   if(V.fase==="trabajo"&&V.hizo==="girar"&&T<.5)k=O===OFICIO_MAT.metal?Math.cos(T/.5*Math.PI*2):1+Math.sin(T/.5*Math.PI)*.12;
   if(V.fase==="sale"){b=EN.y+Math.min(1,(1-V.humo)*3)*(EN.tumba?26:8);C.calor=Math.max(0,C.calor-dt*90)}
   const ve=V.ocupado?(T<.45?V.pide:null):V.fase==="trabajo"?(C.ve.length===1?C.ve[0]:null):null;
   if(O.caliente&&C.calor>40){const h=x.createRadialGradient(a,b,4,a,b,120);h.addColorStop(0,`rgba(255,140,50,${(C.calor-40)/170})`);h.addColorStop(1,"rgba(255,140,50,0)");x.fillStyle=h;x.fillRect(a-120,b-120,240,240)}
   const D=pintaEtapa(it,C,ve),I=D||pintaPieza(it,C,ve),cel=D?2:EN.cel;w=I.width*cel*(fuego?1-.35*osc:1);
   if(!fuego&&(D?V.fase!=="sale":!EN.tumba))b+=(O.sitio==="yunque"?172:182)-EN.y-(I.bajo-I.height/2)*cel; // apoyada en el puesto, sea cual sea su alto
   const kw=O===OFICIO_MAT.metal?1:k,kh=O===OFICIO_MAT.metal?Math.max(.15,Math.abs(k)):1;x.drawImage(I,Math.round(a-w*kw/2),Math.round(b-w*kh/2),w*kw,w*kh);
   if(O.fuente==="cubo"&&osc>.3){x.fillStyle="#5fa2d8";for(let i=0;i<10;i++)x.fillRect(Math.round(a-50+i*11),Math.round(b+30-Math.abs(Math.sin(t*9+i))*26),3,5)}
   if(O.calor==="Vapor"&&C.calor>FRIO&&!quieto)for(let i=0;i<5;i++){const m=(t*.6+i/5)%1;x.globalAlpha=(1-m)*.22;x.fillStyle="#fff";x.beginPath();x.arc(a-50+i*24+Math.sin(t*2+i)*6,b-12-m*50,5+m*7,0,7);x.fill()}
   if(O.calor==="Humedad"&&C.calor>FRIO&&!quieto){x.fillStyle="#8ac4ea";for(let i=0;i<4;i++){const m=(t*.8+i/4)%1;x.globalAlpha=(1-m)*.8;x.fillRect(Math.round(a-36+i*24),Math.round(b+30+m*26),2,4)}}x.globalAlpha=1;
   if(V.fase==="trabajo"&&!V.ocupado&&C.ve.length>1){const y=EN.tumba?b-38:b-62;x.font="700 34px 'Cinzel',monospace";x.textAlign="center";x.fillStyle="#1a1410";x.fillText("?",a+2,y);x.fillStyle="#ffd060";x.fillText("?",a,y-2);x.textAlign="start"}}
  if(V.fase!=="fin"&&V.fase!=="sale"&&!fuego){x.save();if(pesa){x.translate(px-22,pie-52);x.rotate(.62+alza);x.translate(-66,0)}
    else if(pega)x.translate(her==="manos"?376+Math.sin(T*10)*0:350+c*70,yp+Math.sin(c*Math.PI*4)*(her==="aguja"?9:3));else x.translate(px-78,pie-54+Math.sin(t*2)*1.5);
    if(her==="manos"&&pega)x.scale(1+Math.sin(T/.6*Math.PI)*.7,1);if(her!=="manos"||pega)herramienta(x,her);x.restore()}
  if(V.fase==="temple"||V.fase==="sale"){const T2=TEMPLES[V.temple],w=FraguaMotor.franja(j),m=V.fase==="temple"?marca():V.quieta,X=236,W=280,Y=22;
   x.fillStyle="#1a1410";x.fillRect(X-6,Y-6,W+12,32);x.fillStyle="#3a2716";x.fillRect(X-3,Y-3,W+6,26);x.fillStyle=T2.tono;x.globalAlpha=.35;x.fillRect(X,Y,W,20);x.globalAlpha=1;x.fillStyle="#f6d860";x.fillRect(X+W*(.5-w),Y,W*w*2,20);x.fillStyle="#1a1410";x.fillRect(X+W*m-5,Y-10,10,40);x.fillStyle="#fff";x.fillRect(X+W*m-3,Y-8,6,36);
   if(V.fase==="sale"){V.humo=Math.max(0,V.humo-dt*1.2);x.fillStyle=T2.tono;for(let i=0;i<16;i++){const k=1-V.humo;x.globalAlpha=V.humo*.7;x.beginPath();x.arc(280+i*13+Math.sin(i*5)*10,EN.y+10-k*(60+i*11%50),8+k*14,0,7);x.fill()}x.globalAlpha=1}}
  V.fx=V.fx.filter(f=>(f.v-=dt*2.2)>0);V.fx.forEach(f=>{const k=1-f.v,n=f.bien?18:8;for(let i=0;i<n;i++){const a=Math.PI*(.05+.9*i/(n-1)),R=k*(50+i*17%40);x.globalAlpha=Math.min(1,f.v*1.6);x.fillStyle=O.resto[i%3?0:1];x.fillRect(Math.round(f.x+Math.cos(a)*R),Math.round(f.y-Math.sin(a)*R*.8+k*k*40),3,3)}x.globalAlpha=1});
  if(V.fase==="fin"&&V.item){const b=Math.sin(t*2.5)*3;x.fillStyle="rgba(20,14,6,.6)";x.beginPath();x.ellipse(376,120,92,78,0,0,7);x.fill();
   if(V.calidad==="logrado"&&!quieto)for(let i=0;i<12;i++){const a=t*.6+i*Math.PI/6;x.fillStyle="#ffe08a";x.globalAlpha=.5+.5*Math.sin(t*4+i);x.fillRect(Math.round(376+Math.cos(a)*74),Math.round(120+Math.sin(a)*62),4,4)}x.globalAlpha=1;{const cel=LARGAS.includes(o.tipo)?3:3.5;x.drawImage(pintaPieza(it,{forma:100,calor:0,grietas:0},null),376-24*cel,120-24*cel+b,48*cel,48*cel)}}};
 trabajo();requestAnimationFrame(cuadro)}
if(typeof module!=="undefined")module.exports={TEMPLES,FALLOS,FraguaMotor,rasgoDe,rasgoMalo,FRAGUA_GOLPES,FRIO};
