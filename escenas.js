// Ventanas animadas: lo que pasa en un suceso o evento y la entrega de la tarjeta al entrar en el gremio.
// Todo se compone con dibujos que ya existen (fondo de la zona, vecinos, criaturas y objetos); no pide arte nuevo.
// Un suceso sin entrada en ESCENAS sale solo: su objeto y, si lo cuenta alguien («anda»), esa persona.
// Criaturas: solo las que ya están cuando se cuenta («bichos»). Las de una opción de combate salen al elegirla, no antes.
// Vecinos: solo los que están allí («gente»), o quien viene andando a contarlo (s.anda). «dicen» es lo que comentan después y no cuenta.
// El estado del juego vive dentro de index.html: lo que hace falta llega en «j» ({ap:aspecto del jugador, mon:dibujo de criatura, obj:dibujo de objeto}).
// Entrada: gente:[ids de NPC], bichos:[[especie, cuántos]] (se ven desde el principio), aire:"nieve"|"ceniza"|"polvo"|"luces"|"velas", noche:1, corre:1, sinObjeto:1 (el dibujo genérico dice otra cosa que el texto; con dibujo propio obj_<id> vuelve a salir).
const ESCENAS={
 // Vado de Sauces
 ev_jabalies:{gente:["nilo"],bichos:[["jabali",3]]},
 ev_titiritero:{gente:["hagen","teo"]},
 ev_velas:{gente:["remedios","pip"],aire:"velas",noche:1},
 ev_marca:{bichos:[["contrabandista",3]],aire:"luces",noche:1},
 carro_volcado:{bichos:[["lobo",2]]},
 lle_vd_baul:{gente:["lia","corvin"]},
 lle_vd_apuesta:{gente:["tobias","fenna"]},
 // Albanieve
 al_e_puerta:{aire:"nieve",noche:1},
 al_e_zorros:{gente:["bersi","joren"],bichos:[["zorro_nieve",3]],aire:"nieve",noche:1},
 al_e_hielo:{gente:["lua"],aire:"nieve"},
 al_g_eco:{bichos:[["oso_hielo",1]]},
 lle_al_plato:{gente:["yrsa","joren"]},
 lle_al_reno:{gente:["uzka","bersi","nieves"]},
 // Hornalba
 ho_e_rio:{gente:["greta"],bichos:[["babosa_lava",1]],aire:"ceniza",noche:1},
 ho_e_ceniza:{gente:["ignara"],aire:"ceniza"},
 ho_e_enviada:{gente:["tizon"]},
 lle_ho_gatos:{gente:["greta","tino"]},
 lle_ho_vidrio:{gente:["durgan","marga"],sinObjeto:1},
 // Mesa Quebrada
 mq_s_registro:{bichos:[["momia",1]]},
 mq_e_puente:{gente:["lucio"],aire:"polvo"},
 mq_e_huespedes:{gente:["kaldrax"],noche:1},
 mq_e_kaldrax:{gente:["kaldrax"],bichos:[["farolero",1]],aire:"luces",noche:1},
 lle_mq_cuerda:{gente:["lucio","bruna"],sinObjeto:1},
 // Oasis Salobre
 os_s_fuego:{bichos:[["raquero",3]],noche:1},
 os_s_criado:{bichos:[["ahogado",1]]},
 os_g_botella:{bichos:[["raquero",1]]},
 os_e_medusas:{gente:["omar"],bichos:[["medusa_varada",3]],aire:"luces",noche:1},
 os_e_tormenta:{aire:"polvo"},
 lle_os_caja:{gente:["tuerca","tecla"]},
 lle_os_sombra:{gente:["omar","rashid","simun"]},
 // Peña del Sauce
 ps_s_cepo:{bichos:[["lobo",1]]},
 ps_e_cabras:{bichos:[["cabra_risco",3]],corre:1},
 ps_e_cascotes:{aire:"polvo"},
 ps_e_queso:{gente:["tome","vera","fermin"]},
 lle_ps_bulto:{gente:["runa","nela"]},
 lle_ps_banco:{gente:["hilda","kili"]},
 // Prado Hondo
 ph_s_dados:{bichos:[["esqueleto_jinete",2]]},
 ph_g_relevo:{bichos:[["esqueleto_jinete",1]]},
 ph_e_yeguas:{bichos:[["cuatrero",2]]},
 ph_e_potrillo:{aire:"luces",noche:1},
 ph_e_carrera:{gente:["lino","osric"],aire:"polvo",corre:1},
 lle_ph_yegua:{gente:["aldara","milo"]},
 lle_ph_aire:{gente:["quico","gaspar"]},
 // Redeluna y Aurelia
 rl_g_practicas:{bichos:[["salteador_real",2]]},
 rl_e_campana:{gente:["oliva","catalina","candela"],noche:1},
 lle_rl_hora:{gente:["tadeo","amparo"],sinObjeto:1},
 lle_rl_lombrices:{gente:["bartolo","ginebra"]},
 frascos_brisela:{sinObjeto:1},
 au_s_estatua:{sinObjeto:1},
 au_s_espantajo:{bichos:[["espantajo",2]]},
 au_e_subasta:{gente:["leocadia"]},
 lle_au_moneda:{gente:["pulga","simon","gil"]}};
// Los de la escena solo saltan de alegría si lo elegido le sienta bien a alguien y mal a nadie.
const alegra=ef=>{const r=(ef&&ef.rel)||[];return r.some(x=>x[1]>0)&&!r.some(x=>x[1]<0)?1:0};
const ESC_W=640,ESC_H=300;

// Dibuja en bucle mientras el lienzo siga en la ventana. cuadro(x, segundos)
function animarLienzo(cv,cuadro){const x=cv.getContext("2d"),t0=performance.now();x.imageSmoothingEnabled=false;
 let visto=false;const paso=now=>{if(!cv.isConnected){if(visto)return}else{visto=true;x.clearRect(0,0,cv.width,cv.height);cuadro(x,(now-t0)/1000)}requestAnimationFrame(paso)};
 paso(t0)}
const lienzoEscena=alto=>`<canvas class="escena" width="${ESC_W}" height="${alto||ESC_H}" aria-hidden="true"></canvas>`;
const escSuave=p=>{p=Math.max(0,Math.min(1,p));return p*p*(3-2*p)};
function sombra(x,cx,y,w){x.fillStyle="rgba(0,0,0,.35)";x.beginPath();x.ellipse(cx,y,w,w/4,0,0,7);x.fill()}
// Partícula i del aire: posiciones fijas por número, sin azar que parpadee.
function aire(x,tipo,t){const n=tipo==="luces"||tipo==="velas"?18:70;
 for(let i=0;i<n;i++){const a=(i*137.5)%ESC_W,b=(i*71.3)%ESC_H;
  if(tipo==="nieve"||tipo==="ceniza"){x.fillStyle=tipo==="nieve"?"rgba(240,248,255,.9)":i%9?"rgba(150,140,135,.8)":"#ff9a40";
   const y=(b+t*(26+i%5*9))%ESC_H,px=(a+Math.sin(t+i)*14+ESC_W)%ESC_W,d=i%3?2:3;x.fillRect(px,y,d,d)}
  else if(tipo==="polvo"){x.fillStyle="rgba(215,185,130,.45)";const px=(a+t*(90+i%7*30))%ESC_W,y=ESC_H*.35+b*.65+Math.sin(t*3+i)*4;x.fillRect(px,y,8+i%4*4,2)}
  else{const y=tipo==="velas"?ESC_H-70+i%6*11+Math.sin(t*2+i)*2:ESC_H*.3+b*.5+Math.sin(t+i)*10,px=tipo==="velas"?(a+t*14)%ESC_W:a+Math.cos(t*.7+i)*12,al=.6+.4*Math.sin(t*3+i);
   const color=tipo==="velas"?"255,190,80":"130,220,255";x.fillStyle=`rgba(${color},${al*.25})`;x.fillRect(px-5,y-5,13,13);x.fillStyle=`rgba(${color},${al})`;x.fillRect(px,y,3,3)}}}
function fondoSuceso(x,mapa){const M=MAPAS[mapa]||{},f=ARTE["fondo_"+M.zona]||M.fondo&&arteDe("fondo_"+M.fondo)||ARTE.fondo_pueblo;
 if(f)x.drawImage(f,0,f.height*.12,f.width,f.height*.88,0,0,ESC_W,ESC_H);else{x.fillStyle="#6f9ab8";x.fillRect(0,0,ESC_W,ESC_H*.55);x.fillStyle="#4f7a3c";x.fillRect(0,ESC_H*.55,ESC_W,ESC_H*.45)}}
const objetoSuceso=(s,j)=>{try{return ARTE["obj_"+s.id]||j.obj({tipo:s.tipo,v:0}).img}catch(e){return null}};

// Monta la escena de un suceso en el lienzo de la ventana abierta. fin: nada al empezar; tras elegir, {combate:[especie,n]} o {bien:1}.
function escenaSuceso(s,j,fin){const cv=document.querySelector("#modal canvas.escena");if(!cv)return;
 const D=ESCENAS[s.id]||{},yo=spritePJ(j.ap,"der",0),yo1=spritePJ(j.ap,"der",1);
 const gente=(D.gente||(s.anda||[]).slice(0,1)).filter(id=>NPCS[id]).slice(0,3).map(id=>[0,1].map(k=>spritePJ(NPCS[id].a,"izq",k)));
 const combate=fin&&fin.combate,especies=combate?[combate]:D.bichos||[];
 const bichos=especies.flatMap(([esp,n])=>Array.from({length:Math.min(n||1,4)},()=>[0,1].map(k=>j.mon(esp,k,1))));
 const obj=D.sinObjeto&&!ARTE["obj_"+s.id]?null:objetoSuceso(s,j),suelo=ESC_H-28;
 animarLienzo(cv,(x,t)=>{
  fondoSuceso(x,s.mapa);const entra=escSuave(t/1.4);
  if(D.noche){x.fillStyle="rgba(10,16,55,.45)";x.fillRect(0,0,ESC_W,ESC_H)}
  if(obj){const e=Math.min(2,130/obj.height,190/obj.width),w=obj.width*e,h=obj.height*e;x.drawImage(obj,ESC_W*.42-w/2,suelo-h-30,w,h)}
  // tú, por la izquierda
  {const andando=entra<1,img=andando&&Math.floor(t*7)%2?yo1:yo,salto=fin&&fin.bien?Math.abs(Math.sin(t*5))*8*Math.max(0,1-t/3):0;
   const px=-90+entra*130;sombra(x,px+48,suelo,30);x.drawImage(img,px,suelo-img.height*1.5-salto,img.width*1.5,img.height*1.5)}
  gente.forEach((l,i)=>{const andando=entra<1,img=l[andando&&Math.floor(t*7+i)%2?1:0],salto=fin&&fin.bien?Math.abs(Math.sin(t*5+i+1))*8*Math.max(0,1-t/3):0;
   const px=ESC_W+i*40-entra*(ESC_W-170-i*62),y=suelo-(i%2)*14,resp=andando?0:Math.round(Math.sin(t*2.2+i*2));
   sombra(x,px+40,y,28);x.drawImage(img,px,y-img.height*1.4-salto+resp,img.width*1.4,img.height*1.4)});
  bichos.forEach((l,i)=>{const img=l[Math.floor(t*4+i)%2];if(!img)return;const e=Math.min(1.6,120/img.height);
   let px=ESC_W*.55+i*58-(bichos.length-1)*20,y=suelo-22-(i%2)*18,salto=D.corre?Math.abs(Math.sin(t*6+i*1.7))*16:Math.abs(Math.sin(t*2.5+i*1.7))*4;
   if(D.corre)px+=Math.sin(t*1.4+i*2)*60;
   if(combate){const g=Math.max(0,Math.sin(t*4-i*.8));px-=escSuave(t)*70+g*g*26}
   px+=(1-entra)*260;sombra(x,px+img.width*e/2,y,img.width*e*.32);x.drawImage(img,px,y-img.height*e-salto,img.width*e,img.height*e)});
  if(D.aire)aire(x,D.aire,t);
  if(combate&&t<.5){x.fillStyle=`rgba(200,40,30,${.45*(1-t*2)})`;x.fillRect(0,0,ESC_W,ESC_H)}
  if(t<.4){x.fillStyle=`rgba(0,0,0,${1-t/.4})`;x.fillRect(0,0,ESC_W,ESC_H)}})}

// La tarjeta de aventurero, como una ceremonia: quien atiende el mostrador la desliza, se levanta girando, se escribe tu nombre,
// cae el sello y salta la celebración. El botón no aparece hasta el final, para no saltársela sin querer; un clic en el dibujo la adelanta.
const TARJETA_FIN=4.4,TARJETA_ALTO=400;
function escenaTarjeta(recepcion,j){const cv=document.querySelector("#modal canvas.escena");if(!cv)return;
 const pj=j.pj,quien=spritePJ(NPCS[recepcion].a,"abajo",0),yo=spritePJ(j.ap,"abajo",0);
 const raza=(RAZAS[pj.raza]||{}).nombre||pj.raza,clase=(CLASES[pj.clase]||{}).nombre||pj.clase;
 const modal=cv.closest("#modal"),boton=modal.querySelector(".botones");modal.classList.add("alta-gremio");boton.style.visibility="hidden";
 let salta=0;cv.onclick=()=>salta=10;
 const texto=(x,t,px,py,tam,color,peso,ancho)=>{x.fillStyle=color;x.font=`${peso||700} ${tam}px 'Pixelify Sans',monospace`;x.textAlign="center";x.fillText(t,px,py,ancho||420);x.textAlign="left"};
 const tarjeta=(x,escrito,sello)=>{ // 460×270, con el centro en 0,0
  x.fillStyle="#3a2412";x.fillRect(-234,-139,468,278);x.fillStyle="#d8b45a";x.fillRect(-230,-135,460,270);x.fillStyle="#f1dfae";x.fillRect(-221,-126,442,252);x.strokeStyle="#b8955a";x.lineWidth=2;x.strokeRect(-213,-118,426,236);
  for(const[a,b]of[[-213,-118],[213,-118],[-213,118],[213,118]]){x.fillStyle="#9c6a2a";x.fillRect(a-5,b-5,10,10);x.fillStyle="#f6e39a";x.fillRect(a-2,b-2,4,4)}
  texto(x,"GREMIO DE AVENTUREROS",0,-85,27,"#4a2a10");x.fillStyle="#b8955a";x.fillRect(-180,-70,360,3);
  x.fillStyle="#6a4a2c";x.fillRect(-199,-54,126,154);x.fillStyle="#ddc58c";x.fillRect(-195,-50,118,146);
  x.save();x.beginPath();x.rect(-195,-50,118,146);x.clip();const s=Math.max(1,Math.round(150/yo.height*2)/2);x.drawImage(yo,-136-yo.width*s/2,-40,yo.width*s,yo.height*s);x.restore();
  const letras=(t,n)=>t.slice(0,Math.max(0,Math.round(t.length*n)));
  texto(x,letras(pj.nombre,escrito*2),70,-20,34,"#2a1c10",700,250);
  texto(x,letras(`${raza} · ${clase}`,escrito*2-.6),70,14,20,"#4a3420",500,250);
  texto(x,letras(`Nivel ${pj.nivel}`,escrito*2-1),70,42,20,"#4a3420",500,250);
  texto(x,letras(`${ALDEA.nombre}, ${j.fecha}`,escrito*2-1),35,76,16,"#6a5236",500,180);
  if(sello){x.save();x.translate(172,80);x.rotate(-.3);const e=1+(1-sello)*2.4;x.scale(e,e);x.globalAlpha=Math.min(1,sello*1.5);
   x.strokeStyle="#9c2a1e";x.fillStyle="rgba(156,42,30,.2)";x.lineWidth=5;x.beginPath();x.arc(0,0,40,0,7);x.fill();x.stroke();x.lineWidth=2;x.beginPath();x.arc(0,0,32,0,7);x.stroke();
   texto(x,"ADMITIDO",0,5,14,"#9c2a1e");x.restore()}};
 animarLienzo(cv,(x,tr)=>{const t=tr+salta,W=ESC_W,H=cv.height,cx=W/2;
  if(t>=TARJETA_FIN&&boton.style.visibility){boton.style.visibility="";const b=boton.querySelector("button");b&&b.focus()}
  // pared de tablas, antorchas, quien atiende y mostrador
  for(let i=0;i<W;i+=40){x.fillStyle=i%80?"#3b2a1c":"#443020";x.fillRect(i,0,40,H)}
  [60,W-100].forEach((px,i)=>{const b=.75+.25*Math.sin(t*9+i*3);x.fillStyle=`rgba(255,170,60,${.16*b})`;x.beginPath();x.arc(px+20,90,70,0,7);x.fill();x.fillStyle="#2a1a10";x.fillRect(px+16,94,8,30);x.fillStyle="#ffb040";x.fillRect(px+14,78-b*6,12,18+b*4);x.fillStyle="#ffe890";x.fillRect(px+17,84,6,10)});
  const resp=Math.round(Math.sin(t*2.2));x.drawImage(quien,cx-quien.width*1.75,255-quien.height*3.1+resp,quien.width*3.5,quien.height*3.5);
  x.fillStyle="#8a6034";x.fillRect(0,245,W,30);x.fillStyle="#5a3c20";x.fillRect(0,275,W,H-275);x.fillStyle="#b88a50";x.fillRect(0,245,W,5);for(let i=30;i<W;i+=110){x.fillStyle="#4a3018";x.fillRect(i,292,70,H-310)}
  const desliza=escSuave((t-.4)/.8),sube=escSuave((t-1.4)/.8),escrito=Math.max(0,Math.min(1,(t-2.3)/1)),sello=Math.max(0,Math.min(1,(t-3.5)/.2)),golpe=t-3.7,fiesta=t-3.75;
  // la sala se apaga mientras la tarjeta sube, y detrás de ella giran los rayos al caer el sello
  if(sube){x.fillStyle=`rgba(10,6,2,${.6*sube})`;x.fillRect(0,0,W,H)}
  if(fiesta>0){x.save();x.translate(cx,H/2);x.rotate(t*.35);x.fillStyle=`rgba(255,214,100,${.22*Math.min(1,fiesta*2)})`;for(let i=0;i<12;i++){x.rotate(Math.PI/6);x.beginPath();x.moveTo(0,0);x.lineTo(460,-52);x.lineTo(460,52);x.fill()}x.restore()}
  if(t>.4){const tiembla=golpe>0&&golpe<.3?Math.sin(t*90)*9*(1-golpe/.3):0;x.save();x.translate(cx+tiembla,258+(H/2-258)*sube+tiembla*.5);
   const e=(.2+1.02*sube)*(golpe>0&&golpe<.25?1+.05*Math.sin(golpe/.25*Math.PI):1);x.scale(e*(t>1.4&&t<2.2?Math.max(.05,Math.abs(Math.cos(sube*Math.PI*2))):1),e*(.4*(1-sube)+sube));
   x.translate(0,(1-desliza)*-80);x.globalAlpha=desliza;tarjeta(x,escrito,sello);
   if(golpe>0&&golpe<.5){x.globalAlpha=1-golpe*2;x.fillStyle="#9c2a1e";for(let i=0;i<14;i++){const a=i*2.4,r=45+golpe*(110+(i%3)*50);x.fillRect(170+Math.cos(a)*r,80+Math.sin(a)*r,6,6)}}
   x.restore()}
  if(golpe>0&&golpe<.2){x.fillStyle=`rgba(255,245,210,${.55*(1-golpe/.2)})`;x.fillRect(0,0,W,H)}
  if(fiesta>0){const colores=["#ffe07a","#e0602a","#7ac8f0","#8fd070","#f090b0"]; // confeti que sale de abajo y cae
   for(let i=0;i<70;i++){const lado=i%2?1:-1,vx=40+(i*37)%230,vy=300+(i*53)%240,px=cx+lado*(300-vx*fiesta),py=H-vy*fiesta+170*fiesta*fiesta;
    if(py<H+10){x.fillStyle=colores[i%5];x.fillRect(px,py,6,Math.max(2,10*Math.abs(Math.sin(t*8+i))))}}
   for(let i=0;i<16;i++){const a=i*.4+1,r=250+(i%4)*18+Math.sin(t*3+i)*8;x.globalAlpha=.4+.6*Math.abs(Math.sin(t*4+i));x.fillStyle="#ffe07a";const px=cx+Math.cos(a*3)*r,py=H/2+Math.sin(a*5)*r*.6;x.fillRect(px-1,py-5,3,11);x.fillRect(px-5,py-1,11,3)}x.globalAlpha=1}})}

// Subida de nivel en el mapa: columna de luz, dos ondas en el suelo, chispas y el rótulo sobre tu personaje.
// dibujar() pide el estado una vez por cuadro (subidaNivel) y pinta por capas (pintaSubida) para que lo que queda detrás del
// personaje pase por detrás: "suelo" (mitad de atrás de las ondas, bajo todos), "detras" (columna y chispas del fondo, antes de tu
// dibujo), "delante" (mitad de delante de las ondas y chispas cercanas, después) y "rotulo" (encima de todo).
// Vigila el nivel de la ficha, así vale para combate, encargos, sucesos y red; si hay una ventana abierta (o una cinemática),
// espera a que se cierre. La recuperación del 50 % la hace ganarXP (combate.js).
const SUBIDA_DURA=3.2,nivelVisto=new WeakMap();let subida=null;
function subidaNivel(pj,reloj,libre){
 const antes=nivelVisto.get(pj);if(antes!==pj.nivel){nivelVisto.set(pj,pj.nivel);if(antes!==undefined)subida=pj.nivel>antes?{pj,t0:null}:null}
 if(!subida||subida.pj!==pj||!libre)return null;if(subida.t0===null)subida.t0=reloj;
 const t=reloj-subida.t0;if(t>SUBIDA_DURA){subida=null;return null}
 return{t,nivel:pj.nivel,fin:Math.min(1,(SUBIDA_DURA-t)/.6),entra:escSuave(t/.35)}}
function pintaSubida(ctx,S,capa,px,py){ // px,py: pies del personaje en pantalla
 if(!S)return;const{t,fin,entra}=S,delante=capa==="delante";
 if(capa==="rotulo"){const sube=escSuave(t/.5),y=Math.round(py-46-sube*18);ctx.save();ctx.globalAlpha=fin*sube;ctx.textAlign="center";ctx.lineJoin="round";ctx.strokeStyle="#1a1410";
  const rotulo=(txt,ty,tam,color)=>{ctx.font=`700 ${tam}px 'Pixelify Sans',monospace`;ctx.lineWidth=3;ctx.strokeText(txt,px,ty);ctx.fillStyle=color;ctx.fillText(txt,px,ty)};
  rotulo(`¡Nivel ${S.nivel}!`,y,15,"#ffe07a");rotulo("+50 % vida, maná y energía",y+11,8,"#f4ecd0");ctx.restore();return}
 ctx.save();ctx.globalCompositeOperation="lighter";
 // las ondas: en pantalla la mitad de arriba de cada elipse es la de atrás
 if(capa!=="detras")for(const d of[0,.35]){const k=(t-d)/.8;if(k<0||k>1)continue;ctx.strokeStyle=`rgba(255,225,120,${1-k})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,py-2,8+k*46,3+k*17,0,delante?0:Math.PI,delante?Math.PI:Math.PI*2);ctx.stroke()}
 if(capa==="suelo"){ctx.restore();return}
 const ancho=15*entra*(1+Math.sin(t*14)*.08),alfa=(delante?.14:.45)*fin,g=ctx.createLinearGradient(0,py-96,0,py);g.addColorStop(0,"rgba(255,230,140,0)");g.addColorStop(1,`rgba(255,220,110,${alfa})`);
 ctx.fillStyle=g;ctx.fillRect(px-ancho,py-96,ancho*2,96);
 for(let i=0;i<18;i++){const a=i*2.4+t*2;if((Math.cos(a)>0)!==delante)continue; // cada chispa gira alrededor: delante o detrás
  const k=(t*.9+i*.13)%1,x=Math.round(px+Math.sin(a)*(8+(i%5)*4)),y=Math.round(py-k*70);ctx.fillStyle=`rgba(255,${200+i%3*25},110,${(1-k)*fin})`;ctx.fillRect(x-1,y-3,2,6);ctx.fillRect(x-3,y-1,6,2)}
 ctx.restore()}
