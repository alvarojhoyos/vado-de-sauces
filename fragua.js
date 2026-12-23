// fragua.js — forjar a mano: ventana propia (calor, golpes y temple) y variedad de las piezas. Se carga después de forja.js.
// La regla de la forja no cambia (1d100 + oficio/3 + atributos/10): lo bien que trabajas le suma entre −15 y +15 («mano»).
// Tiempo (Alvaro, 23-12-2026): no hay duración fija. El reloj del juego corre, al ritmo de estar quieto, lo que el jugador tarde.
// Variedad: cada pieza forjada guarda it.rasgos=[{n, …}] con uno o dos rasgos buenos y, a veces, uno malo. Los lee efectosPieza (estilos.js). Las piezas viejas no llevan.
// Claves: dan, crit, acierto, perfora (puntos de %); def (fracción de su defensa); mod:{atributo:fracción}; est:{estado:% de causarlo}.
// Arte opcional: arte/fondos/fondo_forja.png (640×360), solo pared y suelo; si falta, se pintan aquí. La fragua y el yunque (obj_forja, obj_yunque) van siempre encima.

// ---------- rasgos ----------
// [nombre, clave, mínimo, máximo]; clave "mod.vel" = atributo. Cada temple tiene sus rasgos buenos.
const TEMPLES={
 agua:{metal:"Agua",blando:"Cera",tono:"#5fa2d8",dice:["Queda dura: mejor filo y más daño al penetrar.","Queda dura: aguanta mejor los golpes.","Brilla más: Suerte y Magia."],
  arma:[["Filo fino","crit",2,5],["Punta dura","perfora",4,9]],defensa:[["Capas duras","def",.05,.1]],joya:[["Brillo vivo","mod.sue",.03,.06],["Piedra clara","mod.mag",.02,.05]]},
 aceite:{metal:"Aceite",blando:"Aceite",tono:"#c98a2a",dice:["Queda equilibrada: acierta más y golpea mejor.","Queda flexible: deja moverse y protege de la magia.","Queda firme: Defensa mágica."],
  arma:[["Bien equilibrada","acierto",3,7],["Peso justo","dan",3,6]],defensa:[["Buen ajuste","mod.des",.02,.05],["Forro grueso","mod.dfm",.03,.06]],joya:[["Engaste limpio","mod.dfm",.03,.06]]},
 aire:{metal:"Aire",blando:"Humo",tono:"#cfd6de",dice:["Queda ligera: más Velocidad o Destreza.","Queda ligera: más Velocidad.","Queda fina: Velocidad y Destreza."],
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
// Tosca: un fallo. Normal: un rasgo bueno y 35 % de llevar además un fallo. Lograda: dos buenos distintos.
function rasgosForja(r,it,calidad,op={},rnd=Math.random){const g=grupoPieza(it),t=TEMPLES[op.temple]||Object.values(TEMPLES)[Math.floor(rnd()*3)],h=huella(r,g),mano=op.mano||0,out=[];
 const usadas=[],saca=(l,x)=>{l=l.filter(c=>!usadas.includes(c[1]));const c=l[Math.floor(rnd()*l.length)];usadas.push(c[1]);out.push(rasgoDe(c,x()))}; // ni repetido ni bueno y malo en lo mismo
 const buenas=calidad==="defectuoso"?0:calidad==="logrado"?2:1,propios=[...t[g],...(h?[h]:[])],otros=Object.values(TEMPLES).flatMap(x=>x[g]);
 for(let i=0;i<buenas;i++)saca(propios.some(c=>!usadas.includes(c[1]))?propios:otros,()=>.7*rnd()+.3*(mano+15)/30);
 if(calidad==="defectuoso"||calidad==="normal"&&rnd()<.35)saca(FALLOS[g],rnd);
 return out}
// Una línea por rasgo, para la ventana y el aviso.
function rasgoTxt(x){const pct=v=>`${v>0?"+":"−"}${Math.abs(v)} %`,p=[];
 if(x.dan)p.push(pct(x.dan)+" de daño");if(x.crit)p.push(pct(x.crit)+" de crítico");if(x.acierto)p.push(pct(x.acierto)+" de precisión");if(x.perfora)p.push(`ignora un ${x.perfora} % de la defensa`);
 if(x.def)p.push(pct(Math.round(x.def*100))+" de su defensa");for(const k in x.mod||{})p.push(pct(Math.round(x.mod[k]*100))+" de "+ATR_NOMBRE[k]);for(const k in x.est||{})p.push(`${x.est[k]} % de causar ${k} con el ataque básico`);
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

// ---------- dibujo de la pieza por código ----------
// Perfil de cada tipo: mitad del alto en 12 puntos, de la punta (izquierda) al mango. Empieza como barra y toma su forma según avanza el trabajo.
const PERFIL={espada:[1,5,6,6,6,6,6,7,14,4,4,5],hacha:[18,20,18,12,5,4,4,4,4,4,4,4],maza:[12,16,16,12,5,4,4,4,4,4,4,5],lanza:[1,7,9,5,3,3,3,3,3,3,3,3],daga:[1,5,7,8,8,8,13,5,5,5,6,6],arco:[3,5,6,6,5,5,5,5,6,6,5,3],baculo:[9,12,9,4,4,4,4,4,4,4,4,4],
 cuero:[12,18,20,20,19,18,18,19,20,20,16,8],malla:[12,18,20,20,19,18,18,19,20,20,16,8],tela:[20,20,19,18,17,16,16,17,19,20,14,6],redondo:[8,16,20,22,23,24,24,23,22,20,16,8],cometa:[2,6,10,14,17,20,22,22,22,20,18,14],laud:[10,16,18,17,13,7,4,4,4,4,6,6],casco:[4,12,18,21,23,24,24,23,21,18,12,10],guantes:[8,11,12,12,13,15,16,14,12,12,14,14],botas:[8,10,11,11,12,14,20,24,24,23,23,22],amuleto:[2,8,12,14,14,12,8,3,2,2,2,2],anillo:[4,9,12,13,14,14,14,14,13,12,9,4]};
const LARGO={espada:210,lanza:240,daga:130,arco:220,baculo:230,hacha:170,maza:170,amuleto:80,anillo:56,redondo:110,cometa:130,laud:170,casco:90,guantes:110,botas:110};
const BLANDOS=["cuero","tela","arco","baculo","laud","casco","guantes","botas"];
const mezcla=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
// Color del metal según el calor: gris, rojo oscuro, naranja y amarillo claro.
function colorCalor(c){const E=[[0,[92,98,110]],[30,[110,60,58]],[50,[196,58,34]],[75,[244,132,40]],[100,[255,226,140]]];let i=0;while(i<3&&c>E[i+1][0])i++;return mezcla(E[i][1],E[i+1][1],Math.max(0,Math.min(1,(c-E[i][0])/(E[i+1][0]-E[i][0]))))}
function dibujaPieza(x,cx,cy,tipo,C,o={}){const p=PERFIL[tipo]||PERFIL.espada,L=(LARGO[tipo]||150),f=Math.min(1,C.forma/100),blando=BLANDOS.includes(tipo),n=Math.round(L/2),pide=o.pide;
 const base=blando?mezcla([122,82,46],[176,118,64],C.calor/100):colorCalor(C.calor),t=k=>`rgb(${base.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join()})`,barra=Math.min(9,L/8);
 const filas=[];for(let i=0;i<n;i++){const u=i/(n-1)*11,k=Math.min(10,Math.floor(u)),q=p[k]+(p[k+1]-p[k])*(u-k);let h=barra+(q-barra)*f,dy=0;const m=i/n;
  if(pide==="bulto")h+=Math.max(0,1-Math.abs(m-.4)/.12)*13;if(pide==="basta")h+=(i*7%5-2)*1.1;if(pide==="torcida")dy=Math.sin(m*Math.PI)*-15+6;
  filas.push([Math.round((cx-L/2+i*2)/2)*2,Math.max(2,Math.round(h/2)*2),Math.round((cy+dy)/2)*2])}
 x.fillStyle="#1a1410";filas.forEach(([a,h,y])=>x.fillRect(a-2,y-h-2,6,h*2+4));
 filas.forEach(([a,h,y])=>{x.fillStyle=t(1);x.fillRect(a,y-h,2,h*2);x.fillStyle=t(1.25);x.fillRect(a,y-h,2,Math.max(2,Math.round(h/6)*2));x.fillStyle=t(.7);x.fillRect(a,y+h-Math.max(2,Math.round(h/6)*2),2,Math.max(2,Math.round(h/6)*2))});
 if(tipo==="anillo"&&f>.4){x.fillStyle="#1a1410";x.beginPath();x.ellipse(cx,cy,12*f,7*f,0,0,7);x.fill()}
 x.fillStyle="#1a1410";for(let i=0;i<Math.floor(C.grietas/12);i++){const z=filas[Math.floor((.12+.76*(i*37%100)/100)*n)];for(let k=0;k<4;k++)x.fillRect(z[0]+(k%2)*2,z[2]-z[1]+2+k*2+i%2*4,2,2)}}

// ---------- la ventana ----------
const PIDE_TXT={metal:{bulto:"Queda un bulto en el metal: pide un golpe fuerte.",basta:"El borde está basto: pide golpes finos.",torcida:"La pieza se está torciendo: gírala para enderezarla."},
 blando:{bulto:"Queda una parte gruesa: pide un golpe fuerte.",basta:"El borde está basto: pide un trabajo fino.",torcida:"La pieza se está torciendo: gírala y tira de ella."}};
const PIDE_CORTO={bulto:"tiene un bulto",basta:"tiene el borde basto",torcida:"se está torciendo"};
const ACC_FRAGUA={fuerte:["Golpe fuerte","Aplana los bultos. Es lo que más calor gasta. Si no hacía falta, agrieta la pieza.","⚒"],
 fino:["Golpe fino","Repasa el borde cuando está basto. Si no hacía falta, agrieta la pieza.","✦"],
 girar:["Girar la pieza","Endereza lo que se tuerce. Se puede hacer aunque esté fría.","↻"],
 fuego:["Al fuego","Devuelve calor. Si ya estaba muy caliente, se quema.","♨"]};
const FIN_FRAGUA={lista:"La pieza ya tiene su forma.",fria:"El material no da más de sí: hay que terminarla como está.",rajada:"La pieza se raja. Habrá que salvar lo que se pueda."};
let FRAGUA=null; // la ventana abierta, o null
function fondoFragua(){const{W_ESC,H_ESC}=JP,c=document.createElement("canvas");c.width=W_ESC;c.height=H_ESC;const x=c.getContext("2d");x.imageSmoothingEnabled=false;
 if(ARTE.fondo_forja)x.drawImage(ARTE.fondo_forja,0,0,W_ESC,H_ESC);
 else{x.fillStyle="#3a302a";x.fillRect(0,0,W_ESC,190);
 for(let y=0;y<10;y++)for(let i=-1;i<14;i++){const v=ruido(i,y,8),a=i*48+(y%2)*24;x.fillStyle=v<.33?"#4a3e36":v<.66?"#44382f":"#50443a";x.fillRect(a+2,y*19+2,44,15);x.fillStyle="#5e5146";x.fillRect(a+2,y*19+2,44,2);x.fillStyle="#2c2420";x.fillRect(a+2,y*19+15,44,2)}
 x.fillStyle="#3a2b1c";x.fillRect(0,190,W_ESC,170);
 for(let y=0;y<9;y++)for(let i=-1;i<9;i++){const v=ruido(i,y,5);x.fillStyle=v<.5?"#5a4632":"#523f2c";x.fillRect(i*84+(y%2)*42,190+y*20,82,18);x.fillStyle="#3a2b1c";x.fillRect(i*84+(y%2)*42,208+y*20,84,2)}
 x.fillStyle="#241a12";x.fillRect(0,186,W_ESC,6);x.fillStyle="#6a4a2c";x.fillRect(440,62,170,8);x.fillStyle="#3a2716";x.fillRect(440,70,170,3);
 ["espada","hacha","maza","daga"].forEach((k,i)=>x.drawImage(ICONO(k),448+i*40,24,36,36));}
 const F=ARTE.obj_forja,Y=ARTE.obj_yunque;if(F)x.drawImage(F,20,38,192,216);if(Y)x.drawImage(Y,310,164,144,120);else{x.fillStyle="#2a2a30";x.fillRect(320,178,124,24);x.fillRect(356,202,52,50)}
 return c}
// o: {r (receta), tipo, maestro, hacer(op) → {titulo, html, texto, item}, volver()}. hacer es quien gasta los materiales, una sola vez y al final: si algo se corta antes, no se pierde nada.
function abrirFragua(o){if(FRAGUA)return;const{W_ESC,H_ESC,esc,barraMini,MJ}=JP,pj=JP.E().pj,blando=BLANDOS.includes(o.tipo),mat=blando?"blando":"metal",g=RANURA_DE(o.tipo==="anillo"?"amuleto":o.tipo),gi=g==="arma"?0:g==="cuello"?2:1,CAL=blando?"Vapor":"Calor";
 JP.bloquear({});document.getElementById("aviso").hidden=true;MJ.act="forja";MJ.actT=Infinity;
 const d=document.createElement("div");d.id="escena";d.className="pesca fragua listo";
 d.innerHTML=`<div class="esc-caja"><canvas width="${W_ESC*2}" height="${H_ESC*2}"></canvas><button class="sec pz-salir" id="pzSalir">Dejarlo <kbd>Esc</kbd></button>
  <div class="esc-pie"><div class="esc-yo" id="pzYo"></div><div class="esc-info" id="pzInfo" aria-live="polite"></div><div class="esc-menu" id="pzMenu"></div></div></div>`;
 document.body.append(d);
 const j={oficio:oficioDe(pj,"forja"),fue:atrFinal(pj,"fue"),des:atrFinal(pj,"des"),per:atrFinal(pj,"per")};
 const V=FRAGUA={fase:"trabajo",vivo:true,C:FraguaMotor.crear(j),t:0,fx:[],golpe:9,temple:null},C=V.C,cv2=d.querySelector("canvas"),x=cv2.getContext("2d"),q=id=>d.querySelector("#"+id);x.imageSmoothingEnabled=false;
 const img=spritePJ(aspectoPJ(pj),"izq",0),fondo=fondoFragua();let antes=performance.now();
 const di=h=>{q("pzInfo").innerHTML=h;q("pzInfo").scrollTop=0};
 const menu=(l,fn)=>{q("pzMenu").innerHTML=l.map(([k,t,ic,cls],i)=>`<button data-k="${k}" class="${cls||""}"><i>${ic}</i>${esc(t)}<kbd>${i+1}</kbd></button>`).join("");q("pzMenu").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{if(V.vivo&&!JP.pausa())fn(b.dataset.k)})};
 const ayuda=f=>q("pzMenu").querySelectorAll("[data-k]").forEach(b=>b.onmouseenter=b.onfocus=()=>{const a=q("pzAyuda");if(a)a.textContent=f(b.dataset.k)});
 const barras=()=>{q("pzYo").innerHTML=`<label>${CAL}</label>${barraMini(Math.round(C.calor),100,C.calor<FRIO?"floja":C.calor>60?"alta":"ten")}<label>Forma</label>${barraMini(Math.round(C.forma),100,"e")}<label>Grietas</label>${barraMini(Math.round(C.grietas),100,"alta")}<p class="nota">Pasos que quedan: ${FRAGUA_GOLPES-C.turno}</p>`};
 const trabajo=txt=>{V.ocupado=0;barras();
  di(`${txt?`<p>${esc(txt)}</p>`:""}<h4>${C.ve.length===1?PIDE_TXT[mat][C.ve[0]]:`No lo ves claro: la pieza ${PIDE_CORTO[C.ve[0]]} o ${PIDE_CORTO[C.ve[1]]}.`}</h4>${C.calor<FRIO?`<p class="efi">${blando?"Está seca":"Está fría"}: si la golpeas así, se agrieta.</p>`:""}<p class="nota" id="pzAyuda">${C.turno?"":"Dale forma antes de que se acaben los pasos. Haz lo que la pieza pida y no dejes que se enfríe."}</p>`);
  menu(Object.entries(ACC_FRAGUA).map(([k,[t,,ic]])=>[k,blando&&k==="fuego"?"Al vapor":t,ic]),jugar);ayuda(k=>ACC_FRAGUA[k][1])};
 const jugar=k=>{if(V.fase!=="trabajo"||V.ocupado)return;const r=FraguaMotor.paso(C,k);if(!r)return;V.ocupado=1;V.hizo=k;V.pide=r.pide;V.golpe=0;V.bien=r.bien&&!r.frio;V.saltan=0;menu([],()=>{});barras();
  const t=r.quema?"Demasiado calor: la pieza se quema un poco.":k==="fuego"?(blando?"El vapor la ablanda.":"El metal vuelve a brillar."):r.frio?`Golpeas ${blando?"en seco":"en frío"} y salta una grieta.`:r.bien?"¡Justo lo que pedía!":k==="girar"?"No hacía falta girarla.":"Ese golpe no era el que pedía.";
  di(`<h4>${t}</h4>`);setTimeout(()=>{if(!V.vivo||V.fase!=="trabajo")return;r.fin?elegirTemple(FIN_FRAGUA[r.fin]):trabajo(t)},k==="fuego"?1000:750)};
 const elegirTemple=t=>{V.fase="elige";V.pide=null;di(`<p>${esc(t)}</p><h4>${blando?"¿Con qué la rematas?":"¿Cómo la templas?"}</h4><p class="nota" id="pzAyuda">Cada forma da rasgos distintos a la pieza.</p>`);
  menu(Object.entries(TEMPLES).map(([k,T])=>[k,T[mat],k==="agua"?"≈":k==="aceite"?"●":"≋"]),k=>{V.temple=k;V.fase="temple";V.t=0;di("<h4>Espera al punto justo</h4><p>Pulsa cuando la marca pase por la franja dorada.</p>");menu([["ya","¡Ahora!","↓","pz-tirar"]],templar)});ayuda(k=>TEMPLES[k].dice[gi])};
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
  // brasas y resplandor
  const luz=.24+Math.sin(t*7)*.03+Math.sin(t*13)*.02+(fuego?.2:0),G=x.createRadialGradient(116,162,8,116,162,230);G.addColorStop(0,`rgba(255,150,50,${luz})`);G.addColorStop(1,"rgba(255,120,30,0)");x.fillStyle=G;x.fillRect(0,0,W_ESC,H_ESC);
  if(!quieto)for(let i=0;i<9;i++){const k=(t*.5+ruido(i,2,6))%1;x.globalAlpha=1-k;x.fillStyle=i%2?"#ffb040":"#ffe08a";x.fillRect(Math.round(92+ruido(i,4,6)*50+Math.sin(t*3+i)*5),Math.round(160-k*70),2,2)}x.globalAlpha=1;
  // personaje y martillo: dos golpes por paso; con «alza» 0 la cabeza toca la pieza
  const pega=V.fase==="trabajo"&&T<.6&&["fuerte","fino"].includes(V.hizo),fz=V.hizo==="fuerte",c=pega?(T%.3)/.3:1,alza=pega?(fz?1.3:.75)*(c<.55?Math.sin(c/.55*Math.PI/2):1-(c-.55)/.45):.4+Math.sin(t*2)*.03;
  if(pega&&V.saltan<=Math.floor(T/.3)&&c>.85){V.saltan=Math.floor(T/.3)+1;V.fx.push({v:1,x:414+(V.saltan-1)*16-8,y:154,bien:V.bien})}
  x.fillStyle="rgba(0,0,0,.35)";x.beginPath();x.ellipse(px,pie-3,26,6,0,0,7);x.fill();x.drawImage(img,px-img.width*s/2,pie-img.height*s+(pega&&c>.85?2:0),img.width*s,img.height*s);
  // la pieza: en el yunque, en el fuego o en el temple
  if(V.fase!=="fin"){let a=376,b=160,k=1;if(fuego){const m=Math.sin(Math.min(1,T)*Math.PI);a=376-250*m;b=160+4*m}
   if(V.fase==="trabajo"&&V.hizo==="girar"&&T<.5){k=Math.cos(T/.5*Math.PI*2)}
   if(V.fase==="sale"){b=160+Math.min(1,(1-V.humo)*3)*30}
   const ve=V.ocupado?(T<.45?V.pide:null):V.fase==="trabajo"?(C.ve.length===1?C.ve[0]:null):null;
   if(V.fase==="sale")C.calor=Math.max(0,C.calor-dt*90);
   if(!blando&&C.calor>40){const h=x.createRadialGradient(a,b,4,a,b,130);h.addColorStop(0,`rgba(255,140,50,${(C.calor-40)/160})`);h.addColorStop(1,"rgba(255,140,50,0)");x.fillStyle=h;x.fillRect(a-130,b-130,260,260)}
   x.save();x.translate(a,b);x.scale(1,Math.abs(k)<.15?.15:k);dibujaPieza(x,0,0,o.tipo,C,{pide:ve});x.restore();
   if(blando&&C.calor>FRIO&&!quieto)for(let i=0;i<6;i++){const m=(t*.6+i/6)%1;x.globalAlpha=(1-m)*.3;x.fillStyle="#fff";x.beginPath();x.arc(a-60+i*24+Math.sin(t*2+i)*6,b-12-m*50,5+m*7,0,7);x.fill()}x.globalAlpha=1;
   if(V.fase==="trabajo"&&!V.ocupado&&C.ve.length>1){x.font="700 34px 'Pixelify Sans',monospace";x.textAlign="center";x.fillStyle="#1a1410";x.fillText("?",a+2,b-38);x.fillStyle="#ffd060";x.fillText("?",a,b-40);x.textAlign="start"}}
  if(V.fase!=="fin"&&V.fase!=="sale"){x.save();x.translate(px-22,pie-52);x.rotate(.62+alza);x.fillStyle="#1a1410";x.fillRect(-66,-4,68,8);x.fillStyle="#8a5a32";x.fillRect(-64,-2,64,4);x.fillStyle="#1a1410";x.fillRect(-78,-14,22,32);x.fillStyle="#8b93a0";x.fillRect(-76,-12,18,28);x.fillStyle="#c9ced6";x.fillRect(-76,-12,18,4);x.restore();}
  if(V.fase==="temple"||V.fase==="sale"){const T2=TEMPLES[V.temple],w=FraguaMotor.franja(j),m=V.fase==="temple"?marca():V.quieta,X=236,W=280,Y=96;
   x.fillStyle="#1a1410";x.fillRect(X-6,Y-6,W+12,32);x.fillStyle="#3a2716";x.fillRect(X-3,Y-3,W+6,26);x.fillStyle=T2.tono;x.globalAlpha=.35;x.fillRect(X,Y,W,20);x.globalAlpha=1;x.fillStyle="#f6d860";x.fillRect(X+W*(.5-w),Y,W*w*2,20);x.fillStyle="#1a1410";x.fillRect(X+W*m-5,Y-10,10,40);x.fillStyle="#fff";x.fillRect(X+W*m-3,Y-8,6,36);
   if(V.fase==="sale"){V.humo=Math.max(0,V.humo-dt*1.2);x.fillStyle=T2.tono;for(let i=0;i<16;i++){const k=1-V.humo;x.globalAlpha=V.humo*.7;x.beginPath();x.arc(280+i*13+Math.sin(i*5)*10,168-k*(60+i*11%50),8+k*14,0,7);x.fill()}x.globalAlpha=1}}
  V.fx=V.fx.filter(f=>(f.v-=dt*2.2)>0);V.fx.forEach(f=>{const k=1-f.v,n=f.bien?18:8;for(let i=0;i<n;i++){const a=Math.PI*(.05+.9*i/(n-1)),R=k*(50+i*17%40);x.globalAlpha=Math.min(1,f.v*1.6);x.fillStyle=blando?"#d8b48a":i%3?"#ffc050":"#fff2c0";x.fillRect(Math.round(f.x+Math.cos(a)*R),Math.round(f.y-Math.sin(a)*R*.8+k*k*40),3,3)}x.globalAlpha=1});
  if(V.fase==="fin"&&V.item){const I=ICONO(icoK2(V.item)),b=Math.sin(t*2.5)*3;x.fillStyle="rgba(20,14,6,.6)";x.beginPath();x.ellipse(376,120,92,78,0,0,7);x.fill();
   if(V.calidad==="logrado"&&!quieto)for(let i=0;i<12;i++){const a=t*.6+i*Math.PI/6;x.fillStyle="#ffe08a";x.globalAlpha=.5+.5*Math.sin(t*4+i);x.fillRect(Math.round(376+Math.cos(a)*74),Math.round(120+Math.sin(a)*62),4,4)}x.globalAlpha=1;x.drawImage(I,328,72+b,96,96)}};
 trabajo();requestAnimationFrame(cuadro)}
if(typeof module!=="undefined")module.exports={TEMPLES,FALLOS,FraguaMotor,rasgoDe,rasgoMalo,FRAGUA_GOLPES,FRIO};
