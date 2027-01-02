// Gestos del cuerpo en combate: 8 animaciones compartidas por todas las habilidades, dibujadas en PixelLab una vez por maniquí y solo de lado.
// Cuadros: arte/gestos/gesto_<g>_<cuerpo>_<gesto>_<n>.png, de 128×96 (pies en y=92, centro en x=64). Los puntos de cada cuadro están en arte/gestos.js:
// GESTOS.<g>_<cuerpo>.<gesto>={golpe:n,c:[[dx,dy,mx,my,ang],…]}: lo que se movió la cabeza respecto al maniquí quieto, la mano del arma y el ángulo del arma
// (0 = hacia arriba, 90 = hacia delante). En «disparo», dos números más en los cuadros con el arco tensado: la mano que tira de la cuerda. Los calcula herramientas/gestos.py y se pueden corregir a mano. Sin maniquí o sin gesto, el combate se ve como siempre.
const GESTOS_8=["tajo","mazazo","estocada","punetazo","patada","embate","disparo","conjuro"];
// Las habilidades que no están aquí usan «conjuro».
const GESTO_HAB=Object.fromEntries(Object.entries({
 tajo:"golpe_barrido hachazo_giratorio sed_de_sangre tajo sub_sangre_caliente sub_espada_letrada sub_cuchillo_de_noche cod_vigia_22 cod_contrabandista_21 cod_contrabandista_22 cod_contrabandista_23 cod_garra_23 cod_garra_22 golpe_divino sub_cercado_de_la_luna sub_cosecha sub_vigilia_armada cod_garra_33",
 mazazo:"golpe_brutal golpe_imparable golpe_pesado castigo_atronador castigo_luminoso sub_primer_brazo cod_forja_21 cod_forja_22 cod_forja_23",
 estocada:"acometida ataque_furtivo punalada golpe_mortal cod_vigia_21 cod_garra_31 sub_senda_del_canaveral sub_rapinero",
 punetazo:"rafaga_de_golpes golpe_aturdidor palma_temblorosa punetazo sub_palma_mansa",patada:"paso_del_viento sub_veterano_de_frontera sub_los_cuatro_vientos",
 embate:"embestida golpe_de_escudo embate_de_escudo empujon muro interponerse bastion postura_defensiva sub_baluarte esquiva esquiva_asombrosa cod_vigia_11 cod_vigia_12 cod_garra_12 cod_forja_31 cod_forja_33",
 disparo:"disparo_certero lluvia_de_flechas flecha_de_escarcha disparo_doble sub_montero"}).flatMap(([g,l])=>l.split(" ").map(i=>[i,g])));
const GESTO_ARMA={espada:"tajo",hacha:"tajo",maza:"mazazo",baculo:"mazazo",laud:"mazazo",daga:"estocada",lanza:"estocada",arco:"disparo"};
// Lo que sale de la boca (alientos, escupitajos, pullas): sin gesto de la mano, y el efecto nace en la cara (boca() en index.html).
const FX_BOCA=new Set(["aliento_draconido","sub_sangre_de_brasa","burla_hiriente","cod_juncia_31"]);
// Gesto de una acción según su efecto y el arma que se ve. "" = sin gesto (pociones, guardia).
function gestoDe(fx,arma,magico){if(!fx||FX_BOCA.has(fx))return"";const a=nadaEq(arma)?"":arma;
 if(fx.startsWith("com_"))return["com_curarse","com_animo","com_guardia"].includes(fx)?"":fx==="com_garras"?"tajo":magico?"conjuro":GESTO_ARMA[a]||"punetazo";
 const g=GESTO_HAB[fx]||"conjuro";return["tajo","mazazo","estocada"].includes(g)?a==="arco"?"disparo":a?g:"punetazo":g}
// Arco tensado: la cuerda va de las dos puntas a la mano de atrás (cx, cy), con la flecha puesta.
function flecha(x,X,Y,cx,cy,[px,py]=[-5,-14]){const linea=(x0,y0,x1,y1,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);x.fillStyle=c;for(let i=0;i<=n;i++)x.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,1)};
 linea(Math.round(X+px),Y+py,cx,cy,"#ece6d6");linea(Math.round(X+px),Y-py,cx,cy,"#ece6d6");linea(cx,cy,X+7,Y,"#e0bd86");x.fillStyle="#c8d0d8";x.fillRect(X+7,Y-1,3,3)}
// El gesto montado para un personaje: {n, golpe, img(k)}, o null si le falta el maniquí, su peinado o algún cuadro.
const G_AN=160,G_AL=128; // lienzo montado: cabe un arma larga por encima de la cabeza y por delante
const _gesto={},_armaSola={};
function armaSola(a){if(_armaSola[a])return _armaSola[a];const t=new Lienzo(96,96);arma64(t,a,47,47,9);return _armaSola[a]=lienzoDe(t.contorno().g)}
function escudoSolo(e,canto){const k=e+canto;if(_armaSola[k])return _armaSola[k];const t=new Lienzo(64,64);escudo64(t,e,32,30,1,canto);return _armaSola[k]=lienzoDe(t.contorno().g)}
function gestoPJ(o,gesto,dir="der"){if(!o||o.arte||!gesto)return null;const{g,c,cols}=datosPJ(o),D=typeof GESTOS!=="undefined"&&(GESTOS[`${g}_${c}`]||{})[gesto],L=D&&capasManiqui(o,"lado",g,c);if(!L)return null;
 const q=k=>`gesto_${g}_${c}_${gesto}_${k}`;if(!D.c.length||D.c.some((_,k)=>!ARTE[q(k)]))return null;
 const img=k=>{const n=q(k),K=[n,...L.encima,o.arma,o.escudo,clavePrendas(o),o.raza,dir,cols].join("|");if(_gesto[K])return _gesto[K];
  const[dx,dy,mx,my,giro,cuerda]=D.c[k],tenso=cuerda!==undefined&&o.arma==="arco";
  // Con la mano abajo: lanza y báculo se inclinan para que la punta pase por delante de la cara, y en reposo las de filo miran al suelo, como en el mapa.
  const ang=(o.arma==="lanza"||o.arma==="baculo")&&my>=55&&giro>=-20&&giro<62||o.arma==="arco"&&(!k||k===D.c.length-1)?62:CAIDA[o.arma]&&my>=65&&giro>=-5&&giro<=20?125:giro;
  // Se pinta dos veces con las mismas medidas: la normal y, si la figura tiene dibujo al doble, la del doble.
  const pinta=(x,fino)=>{const con=(c,X,Y)=>x.drawImage(fino&&c.hd||c,X,Y,c.width,c.height);x.imageSmoothingEnabled=false;
  if(dir==="izq"){x.translate(G_AN,0);x.scale(-1,1)}
  const X=mx+16,Y=my+32,alFrente=gesto==="embate"&&!nadaEq(o.escudo),capa=n=>con(tenirVarios(n,cols),48+dx,48+dy);
  if(!nadaEq(o.escudo)&&!alFrente&&!pintarEscudoPNG(x,o,48+19+dx,48+44+dy,false,true))x.drawImage(escudoSolo(o.escudo,true),48+22-32+dx,48+42-30+dy);
  // Lanza y báculo van por detrás de la figura, para no cruzarle la cara ni el cuerpo; la mano los sujeta.
  const asta=o.arma==="lanza"||o.arma==="baculo"||o.arma==="arco"&&(!k||k===D.c.length-1);let propia=null; // el arco, igual en reposo
  const ponArma=()=>{if(nadaEq(o.arma)||alFrente)return;x.save();x.translate(X,Y);x.rotate(ang*Math.PI/180);propia=pintarArmaPNG(x,o,0,0,tenso);if(!propia)x.drawImage(!tenso&&agarreSuelta(o.arma)||armaSola(tenso?"arco_tenso":o.arma),-48,-48);x.restore()};
  if(asta)ponArma();
  con(tenirVarios(n,cols),16,32);L.encima.forEach(capa);const pr=prendasDe(o,`maniqui_${g}_${c}_lado_0`,"lado");if(pr)x.drawImage(pr,48+dx,48+dy);
  if(!nadaEq(o.arma)&&!alFrente){if(!asta)ponArma();{const h=document.createElement("canvas");h.width=G_AN;h.height=G_AL;const g2=h.getContext("2d"),b=tenirVarios(n,cols),D2=b.getContext("2d").getImageData(0,0,b.width,b.height).data; // los dedos, encima del mango
   for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){const bx=X+u-16,by=Y+v-32,i=(by*b.width+bx)*4;if(bx<0||by<0||bx>=b.width||by>=b.height||!D2[i+3]||grupoMatiz(D2[i],D2[i+1],D2[i+2])!==0)continue;{const f=fino&&b.hd||b,e=f.width/b.width;x.drawImage(f,bx*e,by*e,e,e,X+u,Y+v,1,1)}}}if(tenso)flecha(x,X,Y,D.c[k][5]+16,D.c[k][6]+32,propia?propia.punta:undefined)}
  if(alFrente&&!pintarEscudoPNG(x,o,X,Y))x.drawImage(escudoSolo(o.escudo,false),X-32,Y-32);
  };
  const cv=document.createElement("canvas");cv.width=G_AN;cv.height=G_AL;pinta(cv.getContext("2d"));
  conFino(cv,()=>{if(!tenirVarios(n,cols).hd)return;const[f,y]=lienzoFino(G_AN,G_AL);y.scale(2,2);pinta(y,true);return f});
  return _gesto[K]=cv};
 return{n:D.c.length,golpe:Math.max(1,Math.min(D.golpe,D.c.length-1)),img}}
