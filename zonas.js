// Fase 2 del prototipo: Ribera del Serena, Bosque Hondaverde, Faldas de los Dientes Grises y Mina Honda.
// Cada zona nueva tiene varias partes (mapas): al cruzar un borde cambias de mapa aunque sigas en la misma zona.
// Monstruos con las fichas de la Parte 2c del motor (aprobadas). El Espinoso y el Hongo andante ya tienen arte (T48) y salen en el Bosque.
{
// ---------- monstruos ----------
Object.assign(ESPECIES,{
 sapo:{nombre:"Sapo gigante",nivel:4,rango:"normal",vista:2,lenta:1},
 cangrejo:{nombre:"Cangrejo acorazado",nivel:5,rango:"normal",vista:2,lenta:1},
 serpiente:{nombre:"Serpiente de junco",nivel:5,rango:"normal",vista:3},
 cieno:{nombre:"Cieno verde",nivel:6,rango:"normal",vista:2,lenta:1},
 contrabandista:{nombre:"Contrabandista",nivel:6,rango:"normal",vista:4},
 ahogado:{nombre:"Ahogado",nivel:7,rango:"normal",vista:3,lenta:1},
 juncia:{nombre:"Madre Juncia",nivel:9,rango:"jefe",vista:0,jefe:1},
 arana:{nombre:"Araña tejedora",nivel:8,rango:"normal",vista:4},
 huargo:{nombre:"Huargo",nivel:10,rango:"elite",vista:5},
 osobuho:{nombre:"Osobúho",nivel:10,rango:"elite",vista:3},
 driade:{nombre:"Dríade marchita",nivel:11,rango:"normal",vista:3},
 corteza:{nombre:"Viejo Corteza",nivel:13,rango:"jefe",vista:0,jefe:1},
 arpia:{nombre:"Arpía",nivel:12,rango:"normal",vista:5,vuela:1},
 gnoll:{nombre:"Gnoll",nivel:13,rango:"esbirro",vista:4},
 gargola:{nombre:"Gárgola",nivel:14,rango:"elite",vista:2},
 ogro:{nombre:"Ogro",nivel:15,rango:"elite",vista:3,lenta:1},
 escarbador:{nombre:"Escarbador",nivel:17,rango:"elite",vista:3},
 catorce:{nombre:"Sombra de minero (Los Catorce)",nivel:17,rango:"esbirro",vista:4},
 engendro:{nombre:"Engendro de la Veta",nivel:20,rango:"jefe",vista:0,jefe:1}});
Object.assign(ESPECIES,{ // T48: propuesta de A (arte de Alvaro); Alvaro puede ajustar nivel y fichas
 espinoso:{nombre:"Espinoso",nivel:9,rango:"normal",vista:3,lenta:1},
 hongo:{nombre:"Hongo andante",nivel:8,rango:"normal",vista:2,lenta:1}});
// Habilidades con apoyo:1 o info:1 no las elige el turno normal: las de apoyo (cura o protección) las usa a veces; las info solo explican algo en el bestiario.
Object.assign(FICHA,{
 espinoso:{altos:["dff","vit"],bajos:["vel"],ataca:"fue",base:"Perforante",debil:{Fuego:2,Cortante:1.5,Naturaleza:.5,Agua:.5,Perforante:.5},
  habs:[{nombre:"Espinas",p:12,t:"Perforante",est:["Sangrado",30]},{nombre:"Zarcillo",p:10,t:"Contundente",est:["Enredado",30]}],mat:[["espina_zarza","Espina de zarza","colmillo"],["zarcillo","Zarcillo flexible","hierba"],["baya_espinosa","Baya espinosa","gema"]]},
 hongo:{altos:["vol","vit"],bajos:["vel","des"],ataca:"mag",base:"Naturaleza",debil:{Fuego:1.5,Cortante:1.5,Naturaleza:.5,Agua:.5},
  habs:[{nombre:"Esporas",p:8,t:"Naturaleza",est:["Sueño",30]},{nombre:"Sombrerazo",p:15,t:"Contundente"},{nombre:"Brotar",apoyo:1,cura:15,d:"Cura Poder 15 a sí mismo"}],mat:[["sombrero_moteado","Sombrero moteado","hongo"],["esporas_dormidas","Esporas dormidas","pocion"],["pie_hongo","Pie de hongo","carne"]]},
 sapo:{altos:["vit"],ataca:"fue",base:"Contundente",debil:{Fuego:1.5,Hielo:1.5,Agua:0},animal:1,
  habs:[{nombre:"Lengua",p:10,t:"Contundente",est:["Enredado",30]},{nombre:"Engullir",p:15,t:"Ácido"}],mat:[["piel_sapo","Piel de sapo","piel"],["lengua_sapo","Lengua pegajosa","carne"],["ojo_sapo","Ojo dorado de sapo","gema"]]},
 cangrejo:{altos:["dff","vit"],bajos:["vel"],ataca:"fue",base:"Cortante",debil:{Contundente:1.5,Rayo:1.5,Cortante:.5,Perforante:.5,Agua:.5},animal:1,
  habs:[{nombre:"Pinza",p:15,t:"Cortante"},{nombre:"Caparazón",apoyo:1,protege:1,d:"Se cierra en su caparazón: Protección a sí mismo"}],mat:[["caparazon","Trozo de caparazón","cuero"],["pinza","Pinza de cangrejo","colmillo"],["perla_rio","Perla de río","gema"]],extra:["carne_cangrejo","Carne de cangrejo","carne"]},
 serpiente:{altos:["vel","des"],ataca:"des",base:"Perforante",debil:{Hielo:1.5,Cortante:1.5,Naturaleza:.5},animal:1,
  habs:[{nombre:"Mordida",p:5,t:"Perforante",est:["Veneno",60]},{nombre:"Constricción",p:10,t:"Contundente",est:["Enredado",30]}],mat:[["muda","Piel de muda","piel"],["colmillo_veneno","Colmillo venenoso","colmillo"],["glandula","Glándula de veneno","gema"]]},
 cieno:{altos:["vit","dff"],bajos:["vel","des"],ataca:"fue",base:"Ácido",debil:{Fuego:1.5,Hielo:1.5,Cortante:.5,Perforante:.5,Ácido:0},
  habs:[{nombre:"Corrosión",p:10,t:"Ácido",est:["Debilitado",30]}],mat:[["baba_verde","Baba verde","pocion"],["nucleo_cieno","Núcleo de cieno","gema"],["perla_limo","Perla de limo","gema"]]},
 contrabandista:{altos:["des","car"],ataca:"des",base:"Perforante",debil:{},humano:1,
  habs:[{nombre:"Estocada",p:15,t:"Perforante"},{nombre:"Bomba de humo",est:["Ceguera",50]}],mat:[["panuelo","Pañuelo oscuro","tela"],["frasquito","Frasquito sin etiqueta","pocion"],["sello_contrabando","Sello de contrabando","amuleto"]]},
 ahogado:{altos:["vit","fue"],bajos:["vel"],ataca:"fue",base:"Agua",debil:{Luz:1.5,Fuego:1.5,Necrótico:.5,Agua:.5},inmuneEst:["Miedo","Sueño"],
  habs:[{nombre:"Agarre",p:10,t:"Agua",est:["Enredado",30]},{nombre:"Mordisco",p:10,t:"Necrótico",est:["Veneno",30]}],mat:[["alga_podrida","Alga podrida","harapo"],["anillo_herrumbre","Anillo herrumbroso","amuleto"],["perla_negra","Perla negra","gema"]]},
 juncia:{altos:["mag","vol","dfm"],bajos:["fue"],ataca:"mag",base:"Ácido",debil:{Fuego:1.5,Luz:1.5,Agua:.5,Naturaleza:.5,Psíquico:.5},humano:1,
  habs:[{nombre:"Maldición",p:15,t:"Ácido",est:["Veneno",30]},{nombre:"Ilusión",est:["Confusión",60]},{nombre:"Garra",p:15,t:"Cortante"}],mat:[["trenza_junco","Trenza de junco","harapo"],["concha_blanca","Concha blanca","gema"],["craneo_pez","Cráneo de pez tallado","amuleto"]]},
 arana:{altos:["des","vel"],ataca:"des",base:"Perforante",debil:{Fuego:1.5,Contundente:1.5},animal:1,
  habs:[{nombre:"Telaraña",est:["Enredado",60]},{nombre:"Mordisco",p:10,t:"Perforante",est:["Veneno",30]}],mat:[["seda","Seda de araña","tela"],["colmillo_arana","Colmillo de araña","colmillo"],["saco_veneno","Saco de veneno","gema"]]},
 huargo:{altos:["fue","vel"],ataca:"fue",base:"Perforante",debil:{Fuego:1.5,Luz:1.5,Hielo:.5},animal:1,
  llama:{esp:"lobo",n:2,umbral:.5,txt:"aúlla: ¡llegan 2 lobos de pradera!"},
  habs:[{nombre:"Mordisco desgarrador",p:15,t:"Perforante",est:["Sangrado",30]},{nombre:"Aullido",info:1,d:"Una vez, al quedar a media Vida, llama a 2 lobos"}],mat:[["piel_huargo","Piel de huargo","piel"],["colmillo_huargo","Colmillo de huargo","colmillo"],["ojo_huargo","Ojo rojo de huargo","gema"]]},
 osobuho:{altos:["fue","vit"],bajos:["mag"],ataca:"fue",base:"Cortante",debil:{Rayo:1.5,Contundente:.5,Hielo:.5},animal:1,furia:1,
  habs:[{nombre:"Abrazo",p:10,t:"Contundente",est:["Enredado",60]},{nombre:"Zarpazo doble",p:20,t:"Cortante",d:"Dos zarpazos seguidos (Poder 10 + 10)"},{nombre:"Furia",info:1,d:"Bajo la mitad de su Vida se enfurece: Ánimo a sí mismo"}],mat:[["plumon","Plumón de osobúho","piel"],["garra_osobuho","Garra de osobúho","colmillo"],["pluma_real","Pluma real","ala"]]},
 driade:{altos:["mag","car"],bajos:["dff"],ataca:"mag",base:"Naturaleza",debil:{Fuego:1.5,Cortante:1.5,Necrótico:1.5,Naturaleza:.5,Agua:.5,Roca:.5},
  habs:[{nombre:"Encanto",est:["Confusión",60]},{nombre:"Látigo de raíz",p:15,t:"Naturaleza"},{nombre:"Savia",apoyo:1,cura:15,d:"Cura Poder 15 a sí misma"}],mat:[["corteza_seca","Corteza seca","harapo"],["savia","Savia ambarina","pocion"],["semilla_driade","Semilla de dríade","gema"]]},
 corteza:{altos:["fue","vit","dff"],bajos:["vel"],ataca:"fue",base:"Contundente",debil:{Fuego:2,Cortante:1.5,Luz:1.5,Perforante:.5,Contundente:.5,Naturaleza:.5,Agua:.5},
  habs:[{nombre:"Aplastar",p:25,t:"Contundente"},{nombre:"Raíces",est:["Enredado",60]},{nombre:"Beber la veta",apoyo:1,unaVez:1,cura:20,d:"Una vez por combate: cura Poder 20"}],mat:[["musgo_viejo","Musgo viejo","harapo"],["nudo_corteza","Nudo de corteza","amuleto"],["corazon_roble","Corazón de roble","gema"]]},
 arpia:{altos:["vel","car"],ataca:"des",base:"Cortante",debil:{Perforante:1.5,Rayo:1.5,Viento:.5},
  habs:[{nombre:"Canto",est:["Sueño",60]},{nombre:"Garras",p:15,t:"Cortante"}],mat:[["pluma_arpia","Pluma de arpía","ala"],["garra_arpia","Garra de arpía","colmillo"],["huevo_arpia","Huevo de arpía","gema"]]},
 gnoll:{altos:["fue","vel"],bajos:["int"],ataca:"fue",base:"Perforante",debil:{Luz:1.5,Fuego:1.5},humano:1,
  habs:[{nombre:"Lanza",p:15,t:"Perforante"}],mat:[["pelaje_moteado","Pelaje moteado","piel"],["punta_lanza","Punta de lanza","lanza"],["collar_dientes","Collar de dientes","amuleto"]]},
 gargola:{altos:["dff","vit"],bajos:["vel"],ataca:"fue",base:"Roca",debil:{Contundente:2,Rayo:1.5,Cortante:.5,Perforante:.5,Fuego:.5,Psíquico:0},inmuneEst:["Sueño"],petrificada:1,
  habs:[{nombre:"Garra",p:15,t:"Roca"},{nombre:"Petrificada",info:1,d:"Recibe la mitad de daño hasta que actúa por primera vez"}],mat:[["polvo_piedra","Polvo de piedra","harapo"],["ala_piedra","Ala de piedra","ala"],["ojo_ambar","Ojo de ámbar","gema"]]},
 ogro:{altos:["fue","vit"],bajos:["int","vol","des"],ataca:"fue",base:"Contundente",debil:{Perforante:1.5,Psíquico:1.5,Contundente:.5},humano:1,
  habs:[{nombre:"Garrotazo",p:25,t:"Contundente",acierto:-25},{nombre:"Barrido",p:12,t:"Contundente"}],mat:[["cuero_ogro","Cuero de ogro","cuero"],["diente_ogro","Diente de ogro","colmillo"],["anillo_ogro","Anillo de hierro","amuleto"]]},
 escarbador:{altos:["fue","dff"],ataca:"fue",base:"Cortante",debil:{Rayo:1.5,Hielo:1.5,Cortante:.5,Perforante:.5,Roca:.5},animal:1,
  habs:[{nombre:"Emboscada desde abajo",p:20,t:"Perforante"},{nombre:"Salto",p:12,t:"Contundente",est:["Aturdido",30]}],mat:[["placa_escarbador","Placa de escarbador","cuero"],["garra_escarbador","Garra cavadora","colmillo"],["coraza_dorada","Coraza dorada","gema"]]},
 catorce:{altos:["vol","mag"],bajos:["fue"],ataca:"mag",base:"Necrótico",debil:{Luz:2,Arcano:1.5,Cortante:.5,Perforante:.5,Contundente:.5,Necrótico:0},inmuneEst:["Veneno"],
  habs:[{nombre:"Toque helado",p:10,t:"Necrótico",est:["Miedo",30]},{nombre:"Lamento",est:["Miedo",30]}],mat:[["polvo_minero","Polvo de la galería","harapo"],["lampara_apagada","Lámpara apagada","amuleto"],["recuerdo_minero","Recuerdo de minero","pergamino"]]},
 engendro:{altos:["fue","vit","vol"],ataca:"fue",base:"Roca",debil:{Luz:1.5,Contundente:1.5,Necrótico:0,Sombra:.5,Ácido:.5},inmuneEst:["Veneno"],
  llama:{esp:"catorce",n:2,umbral:.5,txt:"ruge: ¡dos sombras de mineros salen de la veta!"},
  habs:[{nombre:"Pulso",p:15,t:"Necrótico"},{nombre:"Garra de piedra sed",p:25,t:"Roca",roba:.3},{nombre:"Grito",est:["Miedo",60]},{nombre:"Fase 2",info:1,d:"A media Vida llama a 2 sombras de mineros"}],mat:[["cristal_sed","Cristal de piedra sed","gema"],["carne_palida","Carne pálida petrificada","carne"],["corazon_veta","Corazón de la Veta","gema"]]}});
Object.assign(GRUPO,{espinoso:[1,2],hongo:[1,2],sapo:[1,2],cangrejo:[1,2],serpiente:[1,2],cieno:[1,3],contrabandista:[2,3],ahogado:[1,2],juncia:[1,1],arana:[1,2],huargo:[1,1],osobuho:[1,1],driade:[1,1],corteza:[1,1],arpia:[1,2],gnoll:[2,4],gargola:[1,1],ogro:[1,1],escarbador:[1,1],catorce:[2,4],engendro:[1,1]});
Object.assign(TAM,{espinoso:2.4,hongo:2.2,sapo:2,cangrejo:2,serpiente:2.2,cieno:2,contrabandista:3,ahogado:3,juncia:3.8,arana:2.5,huargo:3.8,osobuho:3.6,driade:3.2,corteza:4.5,arpia:3,gnoll:3.2,gargola:3.4,ogro:4.2,escarbador:3.4,catorce:3,engendro:4.6});
// Inmunidades a estados y gárgola petrificada al empezar el combate.
// Ajuste de dificultad (18-12-2026, todo lo abierto para niveles 1-20; el Engendro es el tope y pide nivel 20 bien entrenado): [vida, daño] sobre lo normal de su rango.
const AJUSTE_FASE2={juncia:[.8,.32],corteza:[.5,1],escarbador:[.5,.8],catorce:[.6,.45],engendro:[.45,.55]};
// Equipo hasta nivel 50: la herrería y el almacén venden piezas Poco común cada 3 niveles, del 8 al 50, cuando te acercas a ese nivel (2 niveles antes).
{const tramos=pj=>[8,11,14,17,20,23,26,29,32,35,38,41,44,47,50].filter(n=>pj.nivel>=n-2&&pj.nivel<=n+5);
 ampliarTiendas("herreria",(l,pj)=>{const a=CLASES[pj.clase].ataca;tramos(pj).forEach(n=>["espada","hacha","maza","lanza","daga","cuero","malla","redondo","cometa"].forEach(t=>l.push(pieza(t,n,"Poco común",a))));return l});
 ampliarTiendas("almacen",(l,pj)=>{const a=CLASES[pj.clase].ataca;tramos(pj).forEach(n=>["arco","baculo","amuleto","tela",...(pj.clase==="bardo"?["laud"]:[])].forEach(t=>l.push(pieza(t,n,"Poco común",a))));return l})
 // En los almacenes de todas las aldeas los laúdes se venden a cualquiera (también sirven para un compañero bardo); al bardo ya se los dan laud.js y la línea de arriba.
 ampliarTiendas("almacen",(l,pj)=>{if(pj.clase!=="bardo"){const a=CLASES[pj.clase].ataca;[1,3].forEach(n=>l.push(pieza("laud",n,"Común",a)));tramos(pj).forEach(n=>l.push(pieza("laud",n,"Poco común",a)))}return l})}
const _crear=crearMonstruo;
crearMonstruo=function(esp,extraN){const m=_crear(esp,extraN),F=FICHA[esp]||{},aj=AJUSTE_FASE2[esp]||F.ajuste; // las especies de otras aldeas llevan su ajuste en su ficha
 if(aj){m.vida=m.vidaMax=Math.round(m.vida*aj[0]);m.dm*=aj[1]}
 if(F.inmuneEst){m.inmuneA=m.inmuneA||{};F.inmuneEst.forEach(k=>m.inmuneA[k]=1e9)}
 if(F.petrificada)m.mods.push({id:"Petrificada",t:99,recibe:-50});
 return m};
// Niveles 21-100: los enemigos de las zonas altas (nivel 12 o más) suben con el jugador; los jefes, aparte (reforzarJefe). Hasta el 20 no cambia nada.
// La distancia que les saca el jugador se cierra poco a poco: a nivel 20 es la de siempre y del 30 en adelante van a su par, para que el equipo y las evoluciones se noten.
// Las criaturas de los lugares especiales (mazmorras.js) pasan del 20: nunca bajan de su nivel, y suben cuando el jugador las alcanza.
function crearMonstruoNivel(esp,noche,nivelPJ){const S=ESPECIES[esp],d=nivelPJ-20;
 if(S.jefe)return reforzarJefe(crearMonstruo(esp,noche+Math.round(subeJefe(esp,nivelPJ)*Math.max(0,nivelPJ-S.nivel))),nivelPJ);
 const sube=S.nivel>=12,x=d>0&&sube?Math.max(0,d+Math.round((20-S.nivel)*Math.min(1,d/10))):0,m=crearMonstruo(esp,noche+x),
  r=sube?Math.pow(clamp((Math.min(nivelPJ,m.N)-VETERANA.desde)/(VETERANA.completa-VETERANA.desde),0,1),.75):0;
 if(x)m.vida=m.vidaMax=Math.round(m.vida/(1+.025*x*(1-r))/(r?1+VETERANA.largas*Math.max(0,m.N-40):1)); // a niveles muy altos, menos Vida de la que tocaría para que no se eternicen
 if(r){m.vet=r;m.vida=m.vidaMax=Math.round(m.vida*(1+VETERANA.vida*r));m.dm*=1+VETERANA.dm*r}
 return m}
// Turno de los monstruos nuevos: llamar refuerzos, furia, curarse o protegerse. Lo demás lo decide el turno de siempre.
const _accion=accionMonstruo;
accionMonstruo=function(C,m,log,rnd){const F=FICHA[m.esp]||{};
 if(m.carga){m.carga=0;const h={nombre:"Golpe descargado",p:VETERANA.golpe};golpe(C,m,C.pj,h,m.ataca,m.base,conFx(log,fxMon(h,m.esp),m),rnd);return}
 if(m.vet&&!F.furia&&!m.furia&&m.vida<m.vidaMax*.4){m.furia=1;m.mods.push({id:"Ánimo",t:99,hace:VETERANA.furia*m.vet});log(`${m.nombre}, malherido, se enfurece: sus golpes duelen más.`,{a:m,mejora:1,fx:"com_animo"})} // no le gasta el turno
 if(m.vet&&!m.estados.Confusión&&!m.estados.Provocado&&rnd()<VETERANA.carga*m.vet){m.carga=1;log(`${m.nombre} toma impulso: su próximo golpe será mucho más fuerte. Cúbrete.`,{a:m,mejora:1,fx:"com_animo"});return}
 if(F.petrificada&&m.mods.some(x=>x.id==="Petrificada")){m.mods=m.mods.filter(x=>x.id!=="Petrificada");log(`${m.nombre} despierta de su piedra.`)}
 if(F.llama&&!m.llamo&&m.vida<m.vidaMax*F.llama.umbral){m.llamo=1;C.enem.push(...Array.from({length:F.llama.n},()=>crearMonstruo(F.llama.esp)));log(`${m.nombre} ${F.llama.txt}`);C.nuevos=1;if(C.bestVisto)C.bestVisto(m,F.habs.find(h=>h.info)||{nombre:"Llamada"});return}
 if(F.furia&&!m.furia&&m.vida<m.vidaMax*.5){m.furia=1;m.mods.push({id:"Ánimo",t:99,hace:apoyo(m)});log(`${m.nombre} se enfurece.`,{a:m,mejora:1,fx:"com_animo"});if(C.bestVisto)C.bestVisto(m,F.habs.find(h=>h.nombre==="Furia")||{nombre:"Furia"});return}
 const ap=(F.habs||[]).filter(h=>h.apoyo&&!(h.unaVez&&m["usó_"+h.nombre])&&(!h.cura||m.vida<m.vidaMax*.6)&&(!h.protege||!m.mods.some(x=>x.id==="Protección")));
 if(ap.length&&!m.estados.Confusión&&!m.estados.Provocado&&rnd()<.3){const h=ap[rnd()*ap.length|0];m["usó_"+h.nombre]=1;if(C.bestVisto)C.bestVisto(m,h);
  if(cortaHechizo(C,m,h,log,rnd))return;
  if(h.cura)curar(C,m,h.cura,conFx(log,"com_curarse",m),h.nombre);
  if(h.protege){m.mods=m.mods.filter(x=>x.id!=="Protección");m.mods.push({id:"Protección",t:3,def:apoyo(m)});log(`${m.nombre} usa ${h.nombre}: Protección.`,{a:m,mejora:1,fx:"com_guardia"})}
  return}
 const habs=F.habs;if(!habs||!habs.some(h=>h.apoyo||h.info))return _accion(C,m,log,rnd);
 F.habs=habs.filter(h=>!h.apoyo&&!h.info);try{return _accion(C,m,log,rnd)}finally{F.habs=habs}};

// ---------- objetos nuevos (PNG de Alvaro; si falta, dibujo por código parecido) ----------
const vacio=()=>({px:Object.assign(new Px(2,2),{esc:2}),ox:0,oy:0});
// ---------- Arreglos del mapa (18-12-2026, prueba de Alvaro) ----------
// Rieles en vertical: el mismo suelo de vías girado 90°.
{let rv=null;SUELO.vias_v=(x0,y0)=>{const v=ARTE.suelo_vias_v;if(v&&v.width===64&&v.height===64)return pxDePNG(v);const c=ARTE.suelo_vias;if(!(c&&c.width===64&&c.height===64))return SUELO.vias(x0,y0);
 if(!rv){rv=document.createElement("canvas");rv.width=rv.height=64;const g=rv.getContext("2d");g.translate(64,0);g.rotate(Math.PI/2);g.drawImage(c,0,0)}return pxDePNG(rv)}}
// Torre del Vigía con el dibujo de Alvaro (arte/objetos/ruina.png, mismo tamaño que el dibujo por código).
{const r0=PROP.ruina;PROP.ruina=()=>{const c=ARTE.ruina;return c&&c.width===320&&c.height===300?{px:pxDePNG(c),ox:-64,oy:-118}:r0()}}
// Por dónde se puede caminar: las casas bloquean las casillas que su dibujo cubre al menos a medias; los demás objetos, las casillas de su fila de apoyo
// que cubren al menos un 40 %. Árboles y objetos con huella fija siguen como estaban. Si no sale ninguna casilla, vale la de siempre.
const SIN_PISAR=new Set(["setas","juncos","nenufares"]); // plantas bajas: se pasa por encima
const SIN_HUELLA=new Set(["arbol","pino","sauce","roble","arbol_muerto","flores_obj","ventana_int","tablon_int","alfombra","nenufares","antorcha","farol","cartel","setas","juncos","flores"]);
function huellaObj(o,objArte){if(SIN_PISAR.has(o.tipo))return[];if(SIN_HUELLA.has(o.tipo))return null;let a;try{a=objArte(o)}catch(e){return null}const img=a&&a.img;if(!img||!img.getContext)return null;
 const T=32,W=img.width,H=img.height,d=img.getContext("2d").getImageData(0,0,W,H).data,x0=o.x*T+a.ox,y0=o.y*T+a.oy,casa=o.tipo==="casa",out=[];
 const cubre=(tx,ty)=>{let n=0,t=0;for(let py=ty*T;py<ty*T+T;py+=2)for(let px=tx*T;px<tx*T+T;px+=2){const cx=(px-x0)*2,cy=(py-y0)*2;t++;if(cx>=0&&cy>=0&&cx<W&&cy<H&&d[(cy*W+cx)*4+3]>127)n++}return n/t};
 const tx0=Math.floor(x0/T),tx1=Math.floor((x0+W/2-1)/T),ty0=casa?Math.floor(y0/T):o.y;
 for(let ty=ty0;ty<=o.y;ty++)for(let tx=tx0;tx<=tx1;tx++)if(cubre(tx,ty)>=(casa?.5:.4))out.push([tx,ty]);
 return out.length?out:null}
// El pie del sauce (tronco, raíces y piedras) no se atraviesa. Cada dibujo ocupa lo suyo: [fila, desde, hasta] respecto a la casilla del sauce.
// Manda sobre el «solido» del mapa, así vale también para los mapas guardados con el editor.
const HUELLA_SAUCE={comun:[[0,-1,1]],prado_hondo:[[0,-2,1],[-1,-2,0]],pena_del_sauce:[[0,-2,1],[-1,-1,1]],oasis_salobre:[[0,-2,2],[-1,-1,1]]};
function huellaSauce(o){const id=Object.keys(MAPAS).find(k=>MAPAS[k].objs.includes(o));
 return(HUELLA_SAUCE[aldeaDeMapa(id)]||HUELLA_SAUCE.comun).flatMap(([f,a,b])=>Array.from({length:b-a+1},(_,i)=>[o.x+a+i,o.y+f]))}
const pngProp=(k,fb,extra={})=>()=>{const c=arteDe("obj_"+k);if(c)return{px:pxDePNG(c),ox:Math.round(16-c.width/4)+(extra.dx||0),oy:Math.round(32-c.height/2)+(extra.dy||0),luz:extra.luz};return fb()};
Object.assign(PROP,{
 roble:pngProp("roble",()=>arbol(0),{dy:4}),arbol_muerto:pngProp("arbol_muerto",()=>arbol(2),{dy:4}),setas:pngProp("setas",PROP.arbusto),tocon:pngProp("tocon",PROP.roca),
 tronco_caido:pngProp("tronco_caido",PROP.roca),juncos:pngProp("juncos",PROP.arbusto),nenufares:pngProp("nenufares",vacio),barca:pngProp("barca",PROP.carro),
 redes:pngProp("redes",PROP.cajas),roca_rio:pngProp("roca_rio",PROP.roca),antorcha:pngProp("antorcha",PROP.farol,{luz:[6,4]}),cristal_sed:pngProp("cristal_sed",PROP.roca),
 roca_grande:pngProp("roca_grande",PROP.roca),vagoneta:pngProp("vagoneta",PROP.carro),entrada_mina:pngProp("entrada_mina",vacio,{dx:16,dy:2})});

// ---------- mapas ----------
// Rodea el mapa con objetos (árboles, rocas…), salvo en los huecos de las salidas. f(x,y,i) da [tipo, extra].
function cerco(m,f,huecos){const h=new Set(huecos.map(([x,y])=>x+","+y));let i=0;
 const pon=(x,y)=>{if(h.has(x+","+y))return;const[t,e]=f(x,y,i++);obj(m,t,x,y,e)};
 for(let x=0;x<m.w;x++)for(const y of[0,m.h-1])pon(x,y);
 for(let y=1;y<m.h-1;y++)for(const x of[0,m.w-1])pon(x,y)}
const arboles=(x,y,i)=>i%3?["pino",{}]:["arbol",{v:i%3}];
const salida=(x,y,w,h,destino,llegada,dir)=>({x,y,w,h,destino,horas:0,llegada,dir,parte:1});
const zonaN=(m,zona,fondo)=>{m.zona=zona;m.fondo=fondo;return m};
// Arboleda: un árbol cada 3 casillas, movido un poco al azar, salvo donde libre(x,y) diga que hay camino o claro.
const arboleda=(m,sem,libre)=>{for(let y=2;y<m.h-2;y+=3)for(let x=2;x<m.w-2;x+=3){const r=ruido(x,y,sem),tx=x+(r*3|0)%2,ty=y+(r*7|0)%2;if(libre(tx,ty)||r<.15||RELIEVE.has(m.suelo[ty][tx]))continue;obj(m,r<.35?"roble":r<.7?"pino":"arbol",tx,ty,{v:(r*10|0)%3,solido:[[tx,ty]]})}};
const salpica=(m,suelo,semilla,umbral,base)=>{for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if((!base||m.suelo[y][x]===base)&&ruido(x,y,semilla)<umbral)m.suelo[y][x]=suelo};

// Ribera del Serena (niveles 4-9): Puente de Piedra → Cañaveral → Remanso de la Bruja.
MAPAS.ribera_1=(()=>{const m=zonaN(mapaVacio(40,30),"ribera","ribera");m.nombre="Ribera del Serena · Puente de Piedra";
 salpica(m,"flores",41,.05);rect(m,"arena",12,0,1,30);rect(m,"arena",19,0,1,30);rect(m,"agua",13,0,6,30);
 rect(m,"barro",8,2,4,9);rect(m,"barro",20,19,6,8);rect(m,"barro",6,20,6,6);
 rect(m,"tierra",0,15,13,1);rect(m,"puente",13,15,6,1);rect(m,"tierra",19,15,21,1);rect(m,"grava",30,6,1,9);
 cerco(m,arboles,[[0,15],[39,15]]);
 [[11,4],[11,8],[11,22],[20,3],[20,7],[20,24],[11,26]].forEach(([x,y])=>obj(m,"juncos",x,y));
 [[15,5],[16,22],[14,26]].forEach(([x,y])=>obj(m,"nenufares",x,y));[[17,9],[14,19]].forEach(([x,y])=>obj(m,"roca_rio",x,y));
 obj(m,"barca",20,12);obj(m,"redes",23,12);
 [[5,5],[26,4],[34,9],[27,24],[34,22],[4,24]].forEach(([x,y],i)=>obj(m,i%2?"arbol":"roble",x,y,{v:i%3,solido:[[x,y]]}));
 [[7,12],[24,9],[32,18]].forEach(([x,y])=>obj(m,"roca",x,y));
 obj(m,"cartel",2,14,{texto:"Oeste: Vado de Sauces. Este: el Cañaveral del Serena, donde acampan contrabandistas."});
 m.salidas.push(salida(0,15,1,1,"pueblo",[38,15],"izq"),salida(39,15,1,1,"ribera_2",[1,15],"der"));
 m.spawns=[{especie:"sapo",area:[6,2,11,25],n:3},{especie:"sapo",area:[20,18,26,27],n:2},{especie:"cangrejo",area:[19,1,25,28],n:2},{especie:"cangrejo",area:[8,1,12,28],n:1},{especie:"serpiente",area:[24,2,37,13],n:2},{especie:"serpiente",area:[26,17,37,27],n:2}];
 m.inicio=[1,15];return m})();
MAPAS.ribera_2=(()=>{const m=zonaN(mapaVacio(40,30),"ribera","ribera");m.nombre="Ribera del Serena · Cañaveral";
 salpica(m,"barro",43,.35);rect(m,"arena",13,9,12,10);rect(m,"agua",14,10,10,8);
 rect(m,"grava",0,15,8,1);rect(m,"grava",7,4,1,12);rect(m,"grava",7,4,14,1);rect(m,"grava",20,0,2,5);rect(m,"grava",25,21,12,1);rect(m,"grava",7,15,1,7);rect(m,"grava",7,21,19,1);
 rect(m,"tierra",29,3,8,6);
 cerco(m,(x,y,i)=>i%4?["pino",{}]:["arbusto",{}],[[0,15],[20,0],[21,0]]);
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;obj(m,"juncos",Math.round(19+Math.cos(a)*7),Math.round(14+Math.sin(a)*5.5))}
 [[16,12],[21,15]].forEach(([x,y])=>obj(m,"nenufares",x,y));
 // campamento de los contrabandistas
 [[30,3],[35,3]].forEach(([x,y])=>obj(m,"cajas",x,y));[[29,7],[36,7],[31,4]].forEach(([x,y])=>obj(m,"barril",x,y));obj(m,"redes",33,8);obj(m,"barca",28,10);
 [[4,4],[4,26],[12,26],[33,16],[36,26]].forEach(([x,y],i)=>obj(m,"arbol_muerto",x,y,{solido:[[x,y]]}));
 obj(m,"cartel",2,14,{texto:"Oeste: Puente de Piedra. Norte: el Remanso. Dicen que una bruja vive entre los juncos."});
 m.salidas.push(salida(0,15,1,1,"ribera_1",[38,15],"izq"),salida(20,0,2,1,"ribera_3",[20,28],"arriba"));
 m.spawns=[{especie:"cieno",area:[2,2,12,13],n:2},{especie:"cieno",area:[24,13,37,27],n:2},{especie:"serpiente",area:[2,17,12,27],n:2},{especie:"contrabandista",area:[28,2,37,9],n:2},{especie:"sapo",area:[13,20,24,27],n:2}];
 m.inicio=[1,15];return m})();
MAPAS.ribera_3=(()=>{const m=zonaN(mapaVacio(40,30,"barro"),"ribera","ribera");m.nombre="Ribera del Serena · Remanso de la Bruja";
 salpica(m,"pasto",47,.25);rect(m,"agua",3,3,7,5);rect(m,"agua",28,18,8,6);rect(m,"agua",30,4,6,4);rect(m,"grava",20,20,2,10);rect(m,"grava",17,9,8,11);
 cerco(m,(x,y,i)=>i%3?["pino",{}]:["arbol_muerto",{solido:[[x,y]]}],[[20,29],[21,29]]);
 [[11,5],[10,9],[26,19],[27,23],[29,9],[17,8],[24,8]].forEach(([x,y])=>obj(m,"juncos",x,y));
 [[5,5],[31,20],[33,5]].forEach(([x,y])=>obj(m,"nenufares",x,y));
 [[13,14],[27,13],[8,22],[35,12],[14,24]].forEach(([x,y])=>obj(m,"arbol_muerto",x,y,{solido:[[x,y]]}));
 m.salidas.push(salida(20,29,2,1,"ribera_2",[20,1],"abajo"));
 m.spawns=[{especie:"ahogado",area:[2,9,15,27],n:2},{especie:"ahogado",area:[24,10,37,17],n:2},{especie:"cieno",area:[2,2,14,8],n:1},{especie:"juncia",area:[21,10,21,10],n:1,jefe:1}];
 m.inicio=[20,28];return m})();

// Bosque Hondaverde (niveles 8-13): Linde → Espesura → Corazón del bosque.
MAPAS.bosque_1=(()=>{const m=zonaN(mapaVacio(40,30),"bosque","bosque");m.nombre="Bosque Hondaverde · Linde";
 for(let y=0;y<30;y++)for(let x=0;x<40;x++)if(x<26||ruido(x,y,51)<.5)m.suelo[y][x]="bosque";
 m.inicio=[38,15];montana(m,{base:"bosque",capas:[{o:[[20,15,60,60]],alto:0},{o:[[7,5.5,6.5,4.8]],alto:64}],escaleras:[{x:6,y:10,w:2,h:2,dir:"n"}]});
 salpica(m,"hojarasca",53,.3,"bosque");rect(m,"sendero_bosque",20,15,20,1);rect(m,"sendero_bosque",20,0,2,16);
 cerco(m,arboles,[[39,15],[20,0],[21,0]]);
 [[4,4],[10,3],[15,6],[3,11],[9,9],[14,12],[5,19],[11,17],[16,21],[4,26],[12,25],[25,5],[30,8],[35,4],[26,22],[33,24]].forEach(([x,y],i)=>obj(m,i%3?"pino":"roble",x,y,{solido:[[x,y]]}));
 [[8,14],[17,10],[28,19],[36,11]].forEach(([x,y])=>obj(m,"tocon",x,y));[[24,12],[7,23]].forEach(([x,y])=>obj(m,"setas",x,y));
 obj(m,"tronco_caido",28,27);
 obj(m,"cartel",37,14,{texto:"Este: Vado de Sauces. Norte: la Espesura. Urga dice que los lobos de aquí son más grandes."});
 m.salidas.push(salida(39,15,1,1,"pueblo",[1,15],"der"),salida(20,0,2,1,"bosque_2",[20,28],"arriba"));
 m.spawns=[{especie:"arana",area:[2,2,18,13],n:3},{especie:"arana",area:[2,17,18,27],n:2},{especie:"lobo",area:[23,2,37,13],n:3},{especie:"huargo",area:[2,2,37,27],n:1,noche:1}];
 m.inicio=[38,15];return m})();
MAPAS.bosque_2=(()=>{const m=zonaN(mapaVacio(40,30,"bosque"),"bosque","bosque");m.nombre="Bosque Hondaverde · Espesura";
 salpica(m,"hojarasca",57,.4);rect(m,"sendero_bosque",20,12,2,18);rect(m,"sendero_bosque",0,12,22,1);
 cerco(m,arboles,[[20,29],[21,29],[0,12]]);
 arboleda(m,61,(x,y)=>Math.abs(y-12)<2||(Math.abs(x-20.5)<2.5&&y>10)||(x<9&&y===7));
 [[9,16],[30,6],[27,22]].forEach(([x,y])=>obj(m,"tocon",x,y));[[13,8],[25,15],[6,22],[33,18]].forEach(([x,y])=>obj(m,"setas",x,y));
 obj(m,"tronco_caido",4,7);
 m.salidas.push(salida(20,29,2,1,"bosque_1",[20,1],"abajo"),salida(0,12,1,1,"bosque_3",[38,12],"izq"));
 m.spawns=[{especie:"arana",area:[23,14,37,27],n:2},{especie:"osobuho",area:[23,2,37,10],n:1},{especie:"driade",area:[2,14,18,27],n:2},{especie:"huargo",area:[2,2,18,10],n:1},{especie:"lobo",area:[2,2,37,27],n:2,noche:1}];
 m.inicio=[20,28];return m})();
MAPAS.bosque_3=(()=>{const m=zonaN(mapaVacio(40,30,"bosque"),"bosque","bosque");m.nombre="Bosque Hondaverde · Corazón del bosque";
 salpica(m,"hojarasca",67,.45);for(let y=0;y<30;y++)for(let x=0;x<40;x++)if((x-16)**2/64+(y-14)**2/36<1)m.suelo[y][x]="pasto";
 rect(m,"sendero_bosque",22,12,18,1);
 // el claro queda hundido: se baja por el sendero o por el lado de poniente
 m.inicio=[38,12];montana(m,{base:"bosque",capas:[{o:[[20,15,60,60]],alto:0}],huecos:[{o:[[16,14,9,7]],alto:64,piso:1}],escaleras:[{x:23,y:12,w:3,h:1,dir:"e",alto:10},{x:6,y:14,w:3,h:1,dir:"o",alto:10}]});
 cerco(m,(x,y,i)=>i%2?["pino",{}]:["roble",{solido:[[x,y]]}],[[39,12]]);
 arboleda(m,71,(x,y)=>(x-16)**2/81+(y-14)**2/49<1||Math.abs(y-12)<2&&x>20);
 obj(m,"roble",16,9,{solido:[[16,9]]});[[12,16],[20,17],[11,11]].forEach(([x,y])=>obj(m,"setas",x,y));[[9,14],[23,14]].forEach(([x,y])=>obj(m,"tocon",x,y));
 m.salidas.push(salida(39,12,1,1,"bosque_2",[1,12],"der"));
 m.spawns=[{especie:"driade",area:[24,2,37,10],n:2},{especie:"osobuho",area:[24,15,37,27],n:1},{especie:"arana",area:[2,22,14,27],n:2},{especie:"corteza",area:[16,12,16,12],n:1,jefe:1}];
 m.inicio=[38,12];return m})();

// Faldas de los Dientes Grises (niveles 12-16): Sendero → Pedregal de la Mina.
MAPAS.faldas_1=(()=>{const m=zonaN(mapaVacio(40,30,"hierba_seca"),"faldas","faldas");m.nombre="Faldas de los Dientes Grises · Sendero";
 salpica(m,"roca",77,.3);salpica(m,"grava",79,.08);
 rect(m,"tierra",23,22,2,8);rect(m,"tierra",17,22,8,1);rect(m,"tierra",17,13,1,10);rect(m,"tierra",17,13,10,1);rect(m,"tierra",26,6,1,8);rect(m,"tierra",18,6,9,1);rect(m,"tierra",18,0,2,7);
 // Dos alturas con el borde en curvas cruzan la zona, y abajo a la derecha hay un cerro con una roca que picar. Cada cortado se sube por dos escaleras y se baja también saltando un escalón (formas.js).
 m.inicio=[23,28];montana(m,{base:"hierba_seca",capas:[{o:[[20,15,60,60]],alto:0},{o:[[6,8,11,13.5],[18,8,9,11.7],[32,6,13,13.5],[32.5,24,4.2,2.5]],alto:84},{o:[[5,0,9,10.5],[18,0,9,7.2],[30,-1,13,8.7]],alto:84}],
  escaleras:[{x:17,y:19,w:2,h:2,dir:"n"},{x:6,y:21,w:2,h:2,dir:"n"},{x:25,y:7,w:3,h:3,dir:"no"},{x:4,y:10,w:3,h:3,dir:"ne"},{x:31,y:26,w:2,h:2,dir:"n"}],saltos:[[32,3,1],[31,3,2]]});
 cerco(m,(x,y,i)=>i%3?["roca",{}]:["pino",{}],[[23,29],[24,29],[18,0],[19,0]]);
 [[5,5],[9,12],[4,20],[12,25],[30,4],[34,12],[26,23],[37,22],[12,4],[28,17]].forEach(([x,y],i)=>obj(m,i%2?"roca_grande":"pino",x,y,{solido:i%2?[[x,y],[x+1,y]]:[[x,y]]}));
 [[21,18],[14,9],[30,9],[8,17],[33,24]].forEach(([x,y])=>obj(m,"roca",x,y));
 obj(m,"cartel",25,27,{texto:"Sur: Llanos de Trigoalto. Norte: el Pedregal y la vieja Mina Honda, cerrada desde el Derrumbe. Los cortados se suben por las escaleras; los escalones bajos solo se saltan hacia abajo."});
 m.salidas.push(salida(23,29,2,1,"llanos_3",[23,1],"abajo"),salida(18,0,2,1,"faldas_2",[18,28],"arriba"));
 m.spawns=[{especie:"arpia",area:[2,2,15,12],n:2},{especie:"arpia",area:[28,14,37,27],n:1},{especie:"gnoll",area:[28,2,37,12],n:2},{especie:"gnoll",area:[2,15,14,27],n:2},{especie:"lobo",area:[2,2,37,27],n:2,noche:1}];
 m.inicio=[23,28];return m})();
MAPAS.faldas_2=(()=>{const m=zonaN(mapaVacio(40,30,"roca"),"faldas","faldas");m.nombre="Faldas de los Dientes Grises · Pedregal de la Mina";
 salpica(m,"grava",83,.3);salpica(m,"hierba_seca",85,.15);rect(m,"risco",0,0,40,3);rect(m,"tierra",19,3,4,1);rect(m,"tierra",20,0,2,3);
 rect(m,"tierra",18,4,2,26);rect(m,"vias_v",20,4,1,10);
 m.inicio=[18,28];montana(m,{base:"roca",capas:[{o:[[20,15,60,60]],alto:0},{o:[[7,6,10,11.5],[14,7,5,10],[19,5,8,11.6],[32,5,12,12.8]],alto:84},{o:[[32.5,6.5,5,3]],alto:70}],huecos:[{o:[[9,22.5,2.6,1.6]],alto:110}],
  escaleras:[{x:18,y:16,w:2,h:2,dir:"n"},{x:4,y:16,w:2,h:3,dir:"n"},{x:31,y:9,w:3,h:3,dir:"ne"}],saltos:[[27,3]]});
 cerco(m,(x,y,i)=>i%2?["roca",{}]:["pino",{}],[[18,29],[19,29]].concat(Array.from({length:40},(_,x)=>[x,0])));
 obj(m,"entrada_mina",20,2,{solido:[[19,2],[22,2]],orden:1.5});obj(m,"antorcha",19,3);obj(m,"antorcha",22,3);obj(m,"vagoneta",21,6);
 [[5,6],[11,10],[30,7],[34,14],[7,19],[28,23],[12,25],[35,25]].forEach(([x,y])=>obj(m,"roca_grande",x,y));
 [[25,11],[14,15],[24,19],[8,13]].forEach(([x,y])=>obj(m,"roca",x,y));
 obj(m,"cartel",16,5,{texto:"MINA HONDA. Cerrada por orden del gremio tras el Derrumbe. Quien entre, que no espere ayuda."});
 m.salidas.push(salida(18,29,2,1,"faldas_1",[18,1],"abajo"),{...salida(20,1,2,1,"mina_1",[20,28],"arriba"),arco:1});m.suelo[0][20]=m.suelo[0][21]="risco";rect(m,"boca",20,1,2,2); // la pared cierra por encima del arco
 m.spawns=[{especie:"gargola",area:[3,4,14,12],n:1},{especie:"gargola",area:[27,4,37,12],n:1},{especie:"ogro",area:[23,14,37,27],n:1},{especie:"gnoll",area:[2,14,15,27],n:2},{especie:"escarbador",area:[24,4,37,13],n:1},{especie:"arpia",area:[2,4,37,27],n:1}];
 m.inicio=[18,28];return m})();

// Mina Honda (niveles 16-20): Galerías → La Veta.
MAPAS.mina_1=(()=>{const m=zonaN(mapaVacio(40,30,"pared_mina"),"mina","mina");m.nombre="Mina Honda · Galerías";
 rect(m,"mina",19,22,4,8);rect(m,"mina",6,20,30,3);rect(m,"mina",6,6,3,17);rect(m,"mina",33,6,3,17);rect(m,"mina",6,5,30,3);rect(m,"mina",18,0,4,6);
 rect(m,"mina",12,10,16,7);rect(m,"mina",14,8,2,13);rect(m,"mina",25,8,2,13);
 rect(m,"vias_v",20,8,1,22);rect(m,"vias",7,21,28,1);
 [[8,4],[34,4],[5,19],[36,19],[18,23],[23,23],[11,13],[28,13],[17,1],[22,1]].forEach(([x,y])=>obj(m,"antorcha",x,y));
 [[13,11],[26,15],[7,8],[34,16]].forEach(([x,y])=>obj(m,"cristal_sed",x,y));obj(m,"vagoneta",9,21);obj(m,"vagoneta",31,6);[[16,15],[24,11]].forEach(([x,y])=>obj(m,"roca",x,y));
 m.salidas.push(salida(19,29,4,1,"faldas_2",[20,3],"abajo"),salida(18,0,4,1,"mina_2",[20,28],"arriba"));
 m.spawns=[{especie:"escarbador",area:[12,10,27,16],n:1},{especie:"catorce",area:[6,6,8,22],n:2},{especie:"catorce",area:[33,6,35,22],n:2},{especie:"catorce",area:[6,20,35,22],n:2}];
 m.inicio=[20,28];return m})();
MAPAS.mina_2=(()=>{const m=zonaN(mapaVacio(40,30,"pared_mina"),"mina","mina");m.nombre="Mina Honda · La Veta";
 rect(m,"mina",18,20,4,10);for(let y=0;y<30;y++)for(let x=0;x<40;x++)if((x-20)**2/196+(y-11)**2/64<1)m.suelo[y][x]="ceniza";
 rect(m,"vias_v",20,19,1,11);
 [[9,9],[31,9],[14,4],[26,4],[12,15],[28,15]].forEach(([x,y])=>obj(m,"cristal_sed",x,y));[[17,21],[22,21]].forEach(([x,y])=>obj(m,"antorcha",x,y));
 m.salidas.push(salida(18,29,4,1,"mina_1",[20,1],"abajo"));
 m.spawns=[{especie:"catorce",area:[8,6,16,16],n:2},{especie:"catorce",area:[24,6,32,16],n:2},{especie:"engendro",area:[20,8,20,8],n:1,jefe:1}];
 m.inicio=[20,28];return m})();

// Llanos de Trigoalto (niveles 1–3), partidos en tres partes como las otras zonas: Campos de Trigo → Estanque y Cerros → Torre del Vigía.
// El camino principal va por las columnas 23–24 en las tres partes, así que se enlazan de sur a norte sin saltos. Sustituyen al mapa único `llanos` de mapas.js.
MAPAS.llanos_1=(()=>{const m=zonaN(mapaVacio(40,30),"llanos");m.nombre="Llanos de Trigoalto · Campos de Trigo";
 for(let y=0;y<30;y++)for(let x=0;x<40;x++)if(ruido(x,y,31)<.04)m.suelo[y][x]="flores";
 rect(m,"tierra",23,0,2,30);rect(m,"tierra",8,14,15,1);
 rect(m,"trigo",4,17,12,8);rect(m,"trigo",28,14,10,8);rect(m,"arado",28,22,10,3);m.inicio=[23,28];
 montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[33,5.5,5.6,4.4]],alto:60}],escaleras:[{x:32,y:9,w:2,h:2,dir:"n"}]});
 edificio(m,null,5,12,5,4,{techo:"paja",puerta:2,chimenea:1});edificio(m,null,12,12,5,4,{techo:"rojo",pared:"madera",puerta:2});
 obj(m,"espantapajaros",9,21);obj(m,"espantapajaros",32,18);obj(m,"heno",18,16);obj(m,"heno",19,18);obj(m,"heno",27,25);obj(m,"carro",19,12);
 for(let x=4;x<16;x++)obj(m,"valla_h",x,26);for(let x=28;x<38;x++)obj(m,"valla_h",x,13);
 [[6,5],[11,8],[15,3],[3,9],[17,9],[33,4],[36,10],[29,8]].forEach(([x,y])=>obj(m,"roca",x,y));
 for(let i=0;i<10;i++)obj(m,"arbusto",30+(i%4)*2-(i>>2)%2,3+(i>>2)*2+(i%2));
 [[20,5],[28,11],[6,27],[36,27],[3,15]].forEach(([x,y],i)=>obj(m,"arbol",x,y,{v:i%3}));
 cerco(m,arboles,[[23,0],[24,0],[23,29],[24,29]]);
 obj(m,"cartel",22,27,{texto:"Sur: Vado de Sauces (1 hora). Norte: el Estanque y los Cerros, y más allá la Torre del Vigía y las Faldas."});
 m.salidas.push(salida(23,29,2,1,"pueblo",[19,1],"abajo"),salida(23,0,2,1,"llanos_2",[23,28],"arriba"));
 m.npcs.push({id:"nilo",x:8,y:15,dir:"abajo"});
 m.spawns=[{especie:"rata",area:[3,16,20,28],n:3},{especie:"rata",area:[26,13,38,28],n:3},{especie:"jabali",area:[27,2,38,10],n:1},{especie:"chupasangre",area:[3,3,38,27],n:2,noche:1}];
 m.inicio=[23,28];return m})();
MAPAS.llanos_2=(()=>{const m=zonaN(mapaVacio(40,30),"llanos");m.nombre="Llanos de Trigoalto · Estanque y Cerros";
 for(let y=0;y<30;y++)for(let x=0;x<40;x++){const r=ruido(x,y,32);if(r<.04)m.suelo[y][x]="flores";if((((x-6)/13)**2+((y-4)/9.5)**2<.95||((x-15.5)/4.6)**2+((y-10)/4)**2<.9)&&ruido(x>>2,y>>2,5)<.6)m.suelo[y][x]="colina"}
 rect(m,"tierra",23,0,2,30);rect(m,"tierra",8,22,15,1);rect(m,"arena",28,11,9,6);rect(m,"agua",29,12,7,4);m.inicio=[23,28];
 montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[6,4,13,9.5],[15.5,10,4.6,4]],alto:70},{o:[[6,2.8,7,3.5]],alto:60}],escaleras:[{x:8,y:13,w:2,h:2,dir:"n"},{x:13,y:13,w:3,h:3,dir:"no"},{x:9,y:5,w:2,h:3,dir:"n"}],saltos:[[3,3]]});m.suelo[12][18]="risco_c";m.formas.bajo["18,12"]="colina"; // rincón entre el molino y el borde
 [[6,5],[11,8],[15,3],[3,11],[17,10],[33,4],[36,22],[29,8],[12,24],[4,26]].forEach(([x,y])=>obj(m,"roca",x,y));
 for(let i=0;i<12;i++)obj(m,"arbusto",30+(i%4)*2-(i>>2)%2,19+(i>>2)*3+(i%2));
 [[20,15],[28,8],[6,16],[34,26],[3,22],[17,26]].forEach(([x,y],i)=>obj(m,"arbol",x,y,{v:i%3}));
 cerco(m,arboles,[[23,0],[24,0],[23,29],[24,29]]);
 obj(m,"cartel",22,27,{texto:"Sur: los Campos de Trigo. Norte: la Torre del Vigía y las Faldas."});
 m.salidas.push(salida(23,29,2,1,"llanos_1",[23,1],"abajo"),salida(23,0,2,1,"llanos_3",[23,28],"arriba"));
 m.npcs.push({id:"urga",x:5,y:8,dir:"der"});
 m.spawns=[{especie:"lobo",area:[2,2,18,12],n:3},{especie:"lobo",area:[2,2,38,27],n:2,noche:1},{especie:"jabali",area:[27,18,38,27],n:3},{especie:"jabali",area:[3,14,20,26],n:1},{especie:"chupasangre",area:[3,3,38,27],n:2,noche:1},{especie:"trasgo",area:[27,2,38,9],n:2}];
 m.inicio=[23,28];return m})();
MAPAS.llanos_3=(()=>{const m=zonaN(mapaVacio(40,30),"llanos");m.nombre="Llanos de Trigoalto · Torre del Vigía";
 for(let y=0;y<30;y++)for(let x=0;x<40;x++)if(ruido(x,y,33)<.04)m.suelo[y][x]="flores";
 rect(m,"tierra",23,0,2,30);rect(m,"tierra",24,18,10,1);rect(m,"tierra",32,12,2,7);m.inicio=[23,28];
 montana(m,{base:"pasto",capas:[{o:[[20,15,60,60]],alto:0},{o:[[34,8,6,7.5]],alto:70}],escaleras:[{x:32,y:14,w:2,h:3,dir:"n"}],saltos:[[35,3]]});
 m.puertas.push({x:34,y:12,destino:"torre",nombre:"Torre del Vigía"});
 obj(m,"ruina",34,12,{orden:12.5,solido:[[32,12],[33,12],[35,12],[36,12],[32,11],[33,11],[34,11],[35,11],[36,11],[33,10],[34,10],[35,10]]}); // torre de Alvaro (arte/objetos/ruina.png): la puerta queda en 34,12 y el camino llega por debajo
 [[6,5],[11,8],[15,3],[3,11],[17,10],[29,4],[12,24],[4,26],[36,22],[30,25]].forEach(([x,y])=>obj(m,"roca",x,y));
 for(let i=0;i<10;i++)obj(m,"arbusto",3+(i%4)*2-(i>>2)%2,18+(i>>2)*3+(i%2));
 [[20,15],[28,18],[6,16],[34,26],[9,22],[17,26],[36,16]].forEach(([x,y],i)=>obj(m,"arbol",x,y,{v:i%3}));
 cerco(m,arboles,[[23,0],[24,0],[23,29],[24,29]]);
 obj(m,"cartel",22,27,{texto:"Sur: el Estanque y los Cerros. Norte: las Faldas de los Dientes Grises. Este: la Torre del Vigía."});
 m.salidas.push(salida(23,29,2,1,"llanos_2",[23,1],"abajo"),salida(23,0,2,1,"faldas_1",[23,28],"arriba"));
 m.spawns=[{especie:"trasgo",area:[26,2,38,9],n:3},{especie:"lobo",area:[2,2,20,22],n:2,noche:1},{especie:"chupasangre",area:[3,3,38,27],n:2,noche:1},{especie:"trasgo",area:[3,17,20,27],n:3},{especie:"trasgo",area:[27,19,38,27],n:2}];
 m.inicio=[23,28];return m})();
delete MAPAS.llanos;MAPAS.torre.fuera="llanos_3"; MAPAS.torre.fondo="torre"; /* T89: fondo de combate propio dentro de la Torre (arte/fondos/fondo_torre.png) */ // el mapa único de mapas.js se sustituye por las tres partes; la torre sale a la última
{const sp=MAPAS.pueblo.salidas.find(s=>s.destino==="llanos");if(sp)Object.assign(sp,{destino:"llanos_1",horas:0,llegada:[23,28],dir:"arriba"})}

// Se abren las salidas de Vado de Sauces y de los Llanos (el resto de esas dos zonas no cambia).
for(const[m,x,y,destino,llegada,dir]of[["pueblo",39,15,"ribera_1",[1,15],"der"],["pueblo",0,15,"bosque_1",[38,15],"izq"]]){
 const s=MAPAS[m].salidas.find(s=>s.x===x&&s.y===y);if(s){delete s.cerrada;Object.assign(s,{destino,horas:0,llegada,dir})}}

// Mapa del valle: las zonas (abiertas, con sus niveles y la Mina Honda) y sus caminos están en la ficha de la aldea (T40).
// Partes de una zona y qué parte se abre al pulsar la zona en el mapa del valle.
window.partesZona=z=>Object.keys(MAPAS).filter(k=>!MAPAS[k].interior&&(MAPAS[k].zona||(ALDEAS[aldeaDeMapa(k)]||ALDEAS[ALDEA_BASE]).centro)===z);
window.spawnsZona=z=>partesZona(z).flatMap(k=>MAPAS[k].spawns||[]);
window.mapaDeZona=(z,actual,visto)=>{const p=partesZona(z);return p.includes(actual)?actual:p.find(k=>(visto||{})[k])||p[0]||z};
window.navPartes=(id,visto)=>{const z=(MAPAS[id]||{}).zona,p=z?partesZona(z).filter(k=>(visto||{})[k]):[];
 return p.length>1?`<p class="partes">${p.map(k=>`<button class="sec" data-parte="${k}"${k===id?' aria-pressed="true"':""}>${MAPAS[k].nombre.split(" · ").pop()}</button>`).join(" ")}</p>`:""};

// ---------- Objetos nuevos, lote 2 (PNG de Alvaro: arte/objetos/obj_<tipo>.png; si falta, dibujo por código parecido) ----------
// Tipos nuevos: nada existente cambia de id. Con PNG ausente cada uno cae a un dibujo ya conocido.
Object.assign(PROP,{
 fogata:pngProp("fogata",PROP.cajas,{luz:[16,12]}),cofre:pngProp("cofre",PROP.cajas),cofre_abierto:pngProp("cofre_abierto",PROP.cajas),cofre_llave:pngProp("cofre_llave",pngProp("cofre",PROP.cajas)),
 caldero:pngProp("caldero",PROP.barril),mesa_alquimia:pngProp("mesa_alquimia",PROP.mesa),armero:pngProp("armero",PROP.estante),
 maniqui:pngProp("maniqui",PROP.barril),libreria:pngProp("libreria",PROP.estante),telar:pngProp("telar",PROP.mesa),
 hongos:pngProp("hongos",PROP.arbusto),lena:pngProp("lena",PROP.cajas),cepo:pngProp("cepo",PROP.roca),lapida:pngProp("lapida",PROP.roca),
 monolito:pngProp("monolito",PROP.roca_grande),bote:pngProp("bote",PROP.carro),puesto_mercado:pngProp("puesto_mercado",()=>PROP.mostrador(3)),
 molino:pngProp("molino",PROP.cajas),tienda_campana:pngProp("tienda_campana",PROP.cajas),cueva_mina:pngProp("cueva_mina",vacio,{dy:2})});
SIN_PISAR.add("hongos");SIN_HUELLA.add("hongos");

// Colocación: cada pieza va en la casilla libre más cercana al punto pedido (sin pisar casas, objetos, puertas, salidas, agua ni paredes).
{const OK=new Set(["pasto","flores","tierra","hierba_seca","roca","grava","arena","barro","bosque","hojarasca","ceniza","madera","piedra_int","colina","nieve","hielo"]);
 const caja=o=>o.tipo==="casa"?[o.x,o.y-o.h+1,o.x+o.w-1,o.y]:[o.x,o.y,o.x,o.y];
 const libre=(m,x,y,w)=>{const hw=w>1?(w-1)>>1:0;for(let i=x-hw;i<=x+hw;i++){if(i<2||i>=m.w-2||y<2||y>=m.h-(m.interior?3:2)||!OK.has(m.suelo[y][i]))return false;
   for(const o of m.objs){const[a,b,c,d]=caja(o);if(i>=a-1&&i<=c+1&&y>=b-1&&y<=d+1)return false}
   for(const p of m.puertas)if(Math.abs(p.x-i)<=1&&Math.abs(p.y-y)<=1)return false;
   for(const s of m.salidas)if(i>=s.x-2&&i<=s.x+s.w+1&&y>=s.y-2&&y<=s.y+s.h+1)return false;
   for(const n of m.npcs||[])if(n.x===i&&n.y===y)return false}return true};
 const pon=(id,tipo,x,y,w=1)=>{const m=MAPAS[id];if(!m)return;for(let r=0;r<=8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
   if(libre(m,x+dx,y+dy,w)){obj(m,tipo,x+dx,y+dy);return}}};
 pon("pueblo","puesto_mercado",20,17,3);
 pon("llanos_2","molino",16,12,3);
 pon("llanos_1","tienda_campana",24,14,3);pon("llanos_1","fogata",28,15);pon("llanos_1","lena",30,16);
 MAPAS.bosque_1.spawns.push({especie:"hongo",area:[2,3,18,12],n:2},{especie:"espinoso",area:[22,17,37,27],n:1});MAPAS.bosque_2.spawns.push({especie:"hongo",area:[24,15,37,27],n:1},{especie:"espinoso",area:[2,3,14,12],n:2});MAPAS.bosque_3.spawns.push({especie:"espinoso",area:[2,14,18,27],n:1}); // T48
 pon("bosque_1","cepo",18,17);pon("bosque_2","hongos",14,12);pon("bosque_2","lapida",26,18);pon("bosque_3","monolito",20,14);
 pon("ribera_2","bote",24,20,3);pon("faldas_1","fogata",20,18);
}
// Piezas para armar los mapas de otras aldeas (aldeas/<id>-mapas.js).
window.UTIL_MAPA={cerco,arboles,salida,zonaN,arboleda,salpica,pngProp,
 pon:(m,tipo,l,f)=>l.forEach(([x,y],i)=>obj(m,tipo,x,y,f?f(x,y,i):{})),fijo:(x,y)=>({solido:[[x,y]]}),
 campo:(id,nombre,zona,como,fondo,suelo="pasto")=>{const m=zonaN(mapaVacio(40,30,suelo),zona,fondo);m.nombre=nombre;m.como=como;return MAPAS[id]=m},
 dentro:fuera=>(id,como,nombre,suelo,pared,cosas,npcs)=>{const m=interior(id,nombre,suelo,pared,cosas,npcs);m.fuera=fuera;m.como=como;MAPAS[id]=m}, // interiores de una aldea
 leer:(mapa,t)=>MAPAS[mapa].objs.forEach(o=>{const M=MAPAS[mapa];if(t[o.tipo]&&!o.texto&&o.x>0&&o.y>0&&o.x<M.w-1&&o.y<M.h-1)Object.assign(o,typeof t[o.tipo]==="string"?{texto:t[o.tipo]}:t[o.tipo])}),
 picar:l=>l.forEach(id=>{const M=MAPAS[id];M.objs.filter(o=>o.tipo==="roca"&&!o.texto&&o.x>2&&o.x<M.w-3&&o.y>2&&o.y<M.h-3).forEach(o=>{o.usar="minar";o.texto="Una veta asoma en la roca."})}),
 pescar:(l,tipo,texto)=>l.forEach(id=>MAPAS[id].objs.filter(o=>o.tipo===tipo&&!o.texto).slice(0,3).forEach(o=>{o.usar="pescar";o.texto=texto}))};
// Piezas cortas para escribir encargos e historias de una aldea.
window.UTIL_HIST={venc:(S,e)=>!!(S.vencido&&S.vencido(e)),F:k=>S=>!!S.flags[k],hallo:k=>S=>!!S.flags["hallo_"+k],
 caza:(especie,cantidad,K,titulo,objetivo)=>({meta:"cazar",especie,cantidad,K,titulo,objetivo}),trae:(material,cantidad,K,titulo,objetivo)=>({meta:"entregar",material,cantidad,K,titulo,objetivo})};
}

// Zonas hechas con el Editor de mapas: cada archivo mapas/mapa_<id>.js reemplaza esa zona entera (mismo id, nada se borra).
// Para sumar una zona: sube su archivo a mapas/ y añade su id a esta lista. Se cargan aquí mismo, antes de los scripts que siguen,
// así que todo el juego ve ya el mapa nuevo. Si un archivo no existe, no pasa nada.
window.ZONAS_EDITADAS=[];
window.ZONAS_EDITADAS.forEach(id=>document.write('<script src="mapas/mapa_'+id+'.js"><\/script>'));

// Mapas guardados desde el Editor de mapas con «Guardar en el juego» (T92): viven en la base de datos del prototipo (mapas/<id>),
// los escriben solo los editores y los lee todo el que juega. Mismo formato que mapas/mapa_<id>.js. Sin base de datos se usa la copia mapas/nube.js, que la versión descargable lleva dentro (escritorio/copiar-web.mjs).
window.aplicarMapaGuardado=(id,c)=>{if(!MAPAS[id]||!c||!c.datos||!c.suelo||!c.leyenda)return false;const d=c.datos;d.suelo=c.suelo.map(r=>Array.from(r,ch=>c.leyenda[ch]));MAPAS[id]=achicar(d);return true};
window.MAPAS_NUBE=(async()=>{try{if(!window.claude||!window.claude.use)return window.MAPAS_LOCAL||{};const db=await Promise.race([window.claude.use("db"),new Promise(r=>setTimeout(()=>r(null),8000))]);if(!db)return{};
 const s=await Promise.race([db.collection("mapas").get(),new Promise((_,no)=>setTimeout(()=>no("tarde"),8000))]),r={};
 s.docs.forEach(d=>{try{const v=d.data();if(v&&v.texto)r[d.id]=JSON.parse(v.texto)}catch(e){}});return r}catch(e){return{}}})();
