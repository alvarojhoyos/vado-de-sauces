// Combate, botín, niveles y economía (Parte 2 del motor). Reglas puras: sin dibujo ni IA.
const TIPO_ARMA={espada:"Cortante",hacha:"Cortante",maza:"Contundente",lanza:"Perforante",arco:"Perforante",baculo:"Contundente",daga:"Perforante",no:"Contundente",nada:"Contundente"};
const RAR_COSTO={C:5,P:7,R:10},RAR_NOM={C:"Común",P:"Poco común",R:"Raro"},RAR_PTS={C:1,P:2,R:3};
// Habilidades de clase niveles 1-10 (Doc Parte 2a). g: ene|mana. Sin p = solo efecto.
// mej: mejora sobre sí mismo {id,t, atk,def,hace,recibe,evade,vel,huida (en %)}; anima/protege/presteza usan +(10+Car/4) %.
// canto: coplas del bardo; multiplica anima/protege/presteza y duran un turno más.
const HAB={
 golpe_brutal:{c:"barbaro",n:1,nombre:"Golpe de trilla",r:"C",g:"ene",p:17},
 furia:{c:"barbaro",n:1,nombre:"Arrebato",r:"C",g:"ene",mej:{id:"Arrebato",t:3,atk:25,def:-15}},
 grito_salvaje:{c:"barbaro",n:3,nombre:"Alarido del Vado",r:"C",g:"ene",est:["Miedo",60],todos:1},
 hachazo_giratorio:{c:"barbaro",n:5,nombre:"Siega",r:"P",g:"ene",p:12,todos:1},
 sed_de_sangre:{c:"barbaro",n:7,nombre:"Hambre de lobo",r:"P",g:"ene",p:18,roba:.3},
 golpe_imparable:{c:"barbaro",n:10,nombre:"Alud",r:"R",g:"ene",p:26,nofalla:1},
 tajo:{c:"guerrero",n:1,nombre:"Tajo recio",r:"C",g:"ene",p:15},
 segundo_aliento:{c:"guerrero",n:1,nombre:"Resuello",r:"C",g:"ene",esp:"aliento"},
 embestida:{c:"guerrero",n:3,nombre:"Arremetida",r:"C",g:"ene",p:10,est:["Aturdido",30]},
 golpe_barrido:{c:"guerrero",n:5,nombre:"Guadañazo",r:"P",g:"ene",p:12,todos:1},
 postura_defensiva:{c:"guerrero",n:7,nombre:"Pie firme",r:"P",g:"ene",mej:{id:"Pie firme",t:3,def:40,hace:-20}},
 acometida:{c:"guerrero",n:10,nombre:"Acometida de Trigoalto",r:"R",g:"ene",p:20,prio:1},
 rafaga_de_golpes:{c:"monje",n:1,nombre:"Lluvia de nudillos",r:"C",g:"ene",p:7,t:"Contundente",golpes:2},
 esquiva:{c:"monje",n:1,nombre:"Cimbreo",r:"C",g:"ene",prio:1,mej:{id:"Cimbreo",t:2,evade:30}},
 golpe_aturdidor:{c:"monje",n:3,nombre:"Nudillo seco",r:"C",g:"ene",p:10,t:"Contundente",est:["Aturdido",30]},
 paso_del_viento:{c:"monje",n:5,nombre:"Paso de brisa",r:"P",g:"ene",p:12,t:"Viento",prio:1,presteza:1},
 palma_temblorosa:{c:"monje",n:7,nombre:"Palma de eco",r:"P",g:"ene",p:10,t:"Contundente",esp:"palma"},
 pureza_del_cuerpo:{c:"monje",n:10,nombre:"Agua clara",r:"R",g:"ene",esp:"pureza"},
 ataque_furtivo:{c:"picaro",n:1,nombre:"Navaja en la niebla",r:"C",g:"ene",p:14,esp:"furtivo"},
 retirada_astuta:{c:"picaro",n:1,nombre:"Escabullirse",r:"C",g:"ene",prio:1,mej:{id:"Escabullirse",t:2,evade:50,huida:50}},
 dardo_envenenado:{c:"picaro",n:3,nombre:"Dardo de cicuta",r:"C",g:"ene",p:5,est:["Veneno",60]},
 esquiva_asombrosa:{c:"picaro",n:5,nombre:"Pellejo de anguila",r:"P",g:"ene",prio:1,mej:{id:"Pellejo de anguila",t:2,recibe:-50,unGolpe:1}},
 punalada:{c:"picaro",n:7,nombre:"Puñalada de medianoche",r:"P",g:"ene",p:17,crit:20},
 golpe_mortal:{c:"picaro",n:10,nombre:"Remate",r:"R",g:"ene",p:23,esp:"mortal"},
 golpe_de_escudo:{c:"custodio",n:1,nombre:"Golpe de escudo",r:"C",g:"ene",p:10,t:"Contundente",atr:"dff",est:["Aturdido",30]},
 provocar:{c:"custodio",n:1,nombre:"Provocar",r:"C",g:"ene",est:["Provocado",60],todos:1},
 muro:{c:"custodio",n:3,nombre:"Muro de escudos",r:"C",g:"ene",mej:{id:"Muro de escudos",t:2,recibe:-40}},
 interponerse:{c:"custodio",n:5,nombre:"Interponerse",r:"P",g:"ene",prio:1,mej:{id:"Interponerse",t:2,recibe:-30},nota:"los enemigos te atacan a ti en vez de a tus aliados"},
 embate_de_escudo:{c:"custodio",n:7,nombre:"Embate de escudo",r:"P",g:"ene",p:12,t:"Contundente",atr:"dff",todos:1},
 bastion:{c:"custodio",n:10,nombre:"Bastión",r:"R",g:"ene",grupo:1,mej:{id:"Bastión",t:3,recibe:-30}},
 burla_hiriente:{c:"bardo",n:1,nombre:"Pulla afilada",r:"C",g:"mana",p:20,t:"Psíquico",est:["Debilitado",30]},
 cancion_de_animo:{c:"bardo",n:1,nombre:"Copla de ánimo",r:"C",g:"mana",anima:1,grupo:1,canto:1.5},
 nana:{c:"bardo",n:3,nombre:"Arrullo",r:"C",g:"mana",est:["Sueño",60]},
 acorde_atronador:{c:"bardo",n:5,nombre:"Acorde de tormenta",r:"P",g:"mana",p:15,t:"Rayo",todos:1},
 cancion_de_descanso:{c:"bardo",n:7,nombre:"Copla de hogar",r:"P",g:"mana",cura:12,grupo:1},
 himno_heroico:{c:"bardo",n:10,nombre:"Himno del Vado",r:"R",g:"mana",anima:1,protege:1,grupo:1,canto:1.5},
 descarga_sobrenatural:{c:"brujo",n:1,nombre:"Saeta de sombra",r:"C",g:"mana",p:17,t:"Sombra",roba:.2},
 maleficio:{c:"brujo",n:1,nombre:"Mal de ojo",r:"C",g:"mana",est:["Marcado",100]},
 brazo_de_las_sombras:{c:"brujo",n:3,nombre:"Zarpa de la sombra",r:"C",g:"mana",p:11,t:"Sombra",est:["Debilitado",30]},
 pacto_de_sangre:{c:"brujo",n:5,nombre:"Trato de sangre",r:"P",g:"mana",esp:"pacto",gratis:1},
 rafaga_sobrenatural:{c:"brujo",n:7,nombre:"Tres saetas",r:"P",g:"mana",p:8,t:"Sombra",golpes:3},
 hambre_del_vacio:{c:"brujo",n:10,nombre:"Hambre del pozo",r:"R",g:"mana",p:11,t:"Sombra",todos:1,est:["Ralentizado",30]},
 curar_heridas:{c:"clerigo",n:1,nombre:"Calor de la Llama",r:"C",g:"mana",cura:15},
 llama_sagrada:{c:"clerigo",n:1,nombre:"Llama Quieta",r:"C",g:"mana",p:14,t:"Luz",nofalla:1},
 bendicion:{c:"clerigo",n:3,nombre:"Favor de Aurel",r:"C",g:"mana",protege:1},
 palabra_de_curacion:{c:"clerigo",n:5,nombre:"Susurro de la Llama",r:"P",g:"mana",cura:15,prio:1},
 guardian_espiritual:{c:"clerigo",n:7,nombre:"Cirios guardianes",r:"P",g:"mana",p:12,t:"Luz",todos:1},
 curacion_en_masa:{c:"clerigo",n:10,nombre:"Hogar encendido",r:"R",g:"mana",cura:20,grupo:1},
 latigo_de_espinas:{c:"druida",n:1,nombre:"Zarza",r:"C",g:"mana",p:15,t:"Naturaleza"},
 bayas_curativas:{c:"druida",n:1,nombre:"Moras del seto",r:"C",g:"mana",regen:2.5,paso:1.5},
 enredadera:{c:"druida",n:3,nombre:"Maraña",r:"C",g:"mana",est:["Enredado",60]},
 rayo_de_luna:{c:"druida",n:5,nombre:"Luna sobre el río",r:"P",g:"mana",p:20,t:"Luz"},
 tormenta_de_granizo:{c:"druida",n:7,nombre:"Pedrisco",r:"P",g:"mana",p:12,t:"Hielo",todos:1},
 forma_salvaje:{c:"druida",n:10,nombre:"Piel de bestia",r:"R",g:"mana",esp:"forma"},
 rayo_de_fuego:{c:"hechicero",n:1,nombre:"Pavesa",r:"C",g:"mana",p:13,t:"Fuego"},
 proyectil_magico:{c:"hechicero",n:1,nombre:"Tres luceros",r:"C",g:"mana",p:3,t:"Arcano",golpes:3,nofalla:1},
 rociada_de_color:{c:"hechicero",n:3,nombre:"Fulgor",r:"C",g:"mana",p:5,t:"Luz",est:["Ceguera",60]},
 relampago:{c:"hechicero",n:5,nombre:"Centella",r:"P",g:"mana",p:15,t:"Rayo"},
 bola_de_fuego:{c:"hechicero",n:7,nombre:"Estallido de brasas",r:"P",g:"mana",p:10,t:"Fuego",todos:1},
 potenciar:{c:"hechicero",n:10,nombre:"Sangre en ebullición",r:"R",g:"mana",mej:{id:"Sangre en ebullición",t:2,potencia:1.6}},
 rayo_de_escarcha:{c:"mago",n:1,nombre:"Rayo de helada",r:"C",g:"mana",p:10,t:"Hielo",est:["Ralentizado",30]},
 escudo_arcano:{c:"mago",n:1,nombre:"Guarda de tinta",r:"C",g:"mana",prio:1,escudo:15},
 dormir:{c:"mago",n:3,nombre:"Sopor",r:"C",g:"mana",est:["Sueño",60]},
 flecha_acida:{c:"mago",n:5,nombre:"Saeta de vitriolo",r:"P",g:"mana",p:15,t:"Ácido",est:["Veneno",30]},
 cono_de_frio:{c:"mago",n:7,nombre:"Ventisca",r:"P",g:"mana",p:12,t:"Hielo",todos:1},
 rayo:{c:"mago",n:10,nombre:"Descarga de tormenta",r:"R",g:"mana",p:25,t:"Rayo"},
 golpe_divino:{c:"paladin",n:1,nombre:"Golpe de juramento",r:"C",g:"mana",p:15,t:"Luz",atr:"arma"},
 imposicion_de_manos:{c:"paladin",n:1,nombre:"Palma sanadora",r:"C",g:"mana",cura:15},
 escudo_de_fe:{c:"paladin",n:3,nombre:"Escudo de la Llama",r:"C",g:"mana",escudo:15},
 castigo_atronador:{c:"paladin",n:5,nombre:"Juramento tronante",r:"P",g:"ene",p:15,t:"Rayo",atr:"arma",est:["Aturdido",30]},
 aura_de_proteccion:{c:"paladin",n:7,nombre:"Cobijo del juramento",r:"P",g:"mana",protege:1,grupo:1},
 castigo_luminoso:{c:"paladin",n:10,nombre:"Golpe de alba",r:"R",g:"ene",p:20,t:"Luz",atr:"arma",est:["Ceguera",30]},
 disparo_certero:{c:"explorador",n:1,nombre:"Saeta certera",r:"C",g:"ene",p:12,nofalla:1},
 marca_del_cazador:{c:"explorador",n:1,nombre:"Rastro fresco",r:"C",g:"mana",est:["Marcado",100]},
 lluvia_de_flechas:{c:"explorador",n:3,nombre:"Chubasco de flechas",r:"C",g:"ene",p:9,todos:1},
 trampa_de_cazador:{c:"explorador",n:5,nombre:"Cepo",r:"P",g:"ene",est:["Enredado",70]},
 flecha_de_escarcha:{c:"explorador",n:7,nombre:"Flecha de helada",r:"P",g:"mana",p:15,t:"Hielo",est:["Ralentizado",30]},
 disparo_doble:{c:"explorador",n:10,nombre:"Pareja de flechas",r:"R",g:"ene",p:12,golpes:2},
 // Talentos y razas (Parte 2b)
 punetazo:{c:"talento",nombre:"Puñetazo",r:"C",g:"ene",atr:"golpe",p:10,t:"Contundente",est:["Aturdido",30]},
 empujon:{c:"talento",nombre:"Empujón",r:"C",g:"ene",atr:"golpe",p:10,t:"Contundente",est:["Aturdido",30]},
 golpe_pesado:{c:"talento",nombre:"Golpe pesado",r:"C",g:"ene",p:25,acierto:-25},
 discurso:{c:"talento",nombre:"Arenga",r:"C",g:"ene",escudo:10,atr:"car",grupo:1},
 esconderse:{c:"talento",nombre:"Esconderse",r:"C",g:"ene",mej:{id:"Escondido",t:2,evade:50,critSeguro:1},nota:"se acaba si atacas"},
 calmar:{c:"talento",nombre:"Voz mansa",r:"C",g:"ene",esp:"calmar"},
 aliento_draconido:{c:"raza",nombre:"Aliento dracónido",r:"C",g:"ene",atr:"cuerpo",p:9,t:"Fuego",todos:1}};
// Ataques del personaje (ataquePJ). Cada habilidad usa uno: "arma" = tu arma; "armaM" = tu arma cuando escala con Magia (contra la Defensa mágica); "hechizo" = Magia, sin arma; "golpe" = Fuerza, sin arma; "cuerpo" = Vitalidad, sin arma.
// En las habilidades, atr dice cuál (o un atributo suelto: dff, car). Sin atr: las de Energía, el arma; las de Maná, hechizo (paladín y explorador usan el arma).
const ATAQUES=["arma","armaM","hechizo","golpe","cuerpo"],MAGICOS=new Set(["mag","car","armaM","hechizo"]);
const atrHab=(h,P,clase)=>P.a.arma===undefined?h.atr&&ATR.includes(h.atr)?h.atr:P.ataca:h.atr||(h.g==="mana"&&!["paladin","explorador"].includes(clase)?"hechizo":P.ataca);
const magiaDe=c=>c.a.hechizo??c.a.mag; // cuánto curan y protegen los hechizos
// Habilidades que exigen un arma concreta equipada ("@escudo" = cualquier escudo). Para cambiar una exigencia basta editar esta tabla.
// Grupos: "@filo", "@punos" (sin arma; las vendas del monje cuentan como manos libres) y "@dosmanos". Los códices no exigen arma: los vincula cualquier clase y para siempre.
const GRUPO_ARMA={"@filo":["espada","hacha","daga","lanza"],"@punos":["no","nada"],"@dosmanos":DOS_MANOS};
const REQ_ARMA={disparo_certero:["arco"],lluvia_de_flechas:["arco"],flecha_de_escarcha:["arco"],disparo_doble:["arco"],sub_montero:["arco"],
 hachazo_giratorio:["hacha"],tajo:["@filo"],golpe_barrido:["@filo"],sub_espada_letrada:["@filo"],ataque_furtivo:["daga","espada"],punalada:["daga"],sub_cuchillo_de_noche:["daga","espada"],golpe_pesado:["@dosmanos"],
 rafaga_de_golpes:["@punos"],golpe_aturdidor:["@punos"],palma_temblorosa:["@punos"],sub_palma_mansa:["@punos"],
 golpe_de_escudo:["@escudo"],embate_de_escudo:["@escudo"],muro:["@escudo"],sub_baluarte:["@escudo"]};
const REQ_TXT={"@escudo":"un escudo equipado","@filo":"un arma de filo equipada (espada, hacha, daga o lanza)","@punos":"las manos libres, sin arma","@dosmanos":"un arma de dos manos equipada (lanza, báculo o arco)",arco:"un arco equipado",hacha:"un hacha equipada",daga:"una daga equipada",espada:"una espada equipada"};
const reqTxt=l=>l.map(t=>REQ_TXT[t]).join(" o ").replace(/ equipada(?= o )/g,"");
const armaFalta=(id,c)=>{const r=REQ_ARMA[id];if(!r||r.some(t=>t==="@escudo"?c.escudoEq:t==="@dosmanos"&&c.dosEq!==undefined?c.dosEq:(GRUPO_ARMA[t]||[t]).includes(c.armaEq)))return"";return`Necesitas ${reqTxt(r)}`};
// Qué hace cada estado, para explicárselo al jugador. Provocado se añade más abajo (script del laúd 2/2).
const EST_EFECTO={Veneno:"pierde el 5 % de su Vida máxima al empezar cada turno",Quemadura:"pierde el 5 % de su Vida máxima por turno y su defensa física baja un 20 %",Sangrado:"pierde Vida al empezar cada turno, cada vez más (3 %, 6 % y 9 % de su máxima)",Ralentizado:"su Velocidad baja a la mitad",Enredado:"no puede huir y todos los golpes le aciertan",Aturdido:"pierde su turno y todos los golpes le aciertan",Sueño:"no actúa y todos los golpes le aciertan; despierta si recibe daño",Miedo:"25 % de perder el turno y hace un 30 % menos de daño",Ceguera:"falla más: −30 % de precisión",Debilitado:"su ataque baja un 25 %",Confusión:"30 % de golpearse a sí mismo en su turno",Marcado:"recibe un 25 % más de daño"};
const turnosTxt=n=>`${n} turno${n===1?"":"s"}`;
const estTxt=e=>{const t=e[2]||DUR[e[0]];return`${e[0]} (${e[1]===100?"siempre entra":e[1]+" % de probabilidad"}${t?`, dura ${turnosTxt(t)}`:""})${EST_EFECTO[e[0]]?": "+EST_EFECTO[e[0]]:""}`};
// ---------- rangos ----------
// Todo lo que gana una habilidad al subir de rango sale de aquí: el combate y los textos usan la misma habilidad ya mejorada.
// Poder, curas y escudos +3 · estados +10 de probabilidad (y +1 turno en el III; los que ya entran casi siempre, +1 turno por rango) · mejoras +5 puntos (y +1 turno en el III) · Ánimo, Protección y Presteza ×1,1 y ×1,2.
const RANGO_MAX=3;
// Habilidades especiales: [cifra base (h.v), cuánto gana por rango]. aliento: % de Vida; pacto: % de Maná; calmar: % de éxito; pureza: turnos; forma: Poder del escudo.
const ESP_RANGO={aliento:[20,5],pacto:[30,10],calmar:[60,10],pureza:[3,1],forma:[25,3]},PACTO_VIDA=.1;
function estRango(e,k){return[e[0],Math.min(100,e[1]+10*k),(DUR[e[0]]||2)+(e[1]>=90?k:k>=2?1:0)]}
function mejRango(m,k){m={...m};if(!k)return m;
 if(m.recibe<=-100){m.t++;if(k>=2)m.unGolpe=2;return m} // ya anula el golpe entero: dura más y luego anula dos
 let sube=0;for(const c of["atk","def","hace","vel"])if(m[c]>0){m[c]+=5*k;sube=1}
 if(m.evade){m.evade=Math.min(80,m.evade+5*k);sube=1}if(m.recibe<0){m.recibe=Math.max(-60,m.recibe-5*k);sube=1}if(m.potencia){m.potencia=Math.round(10*m.potencia+2*k)/10;sube=1}
 m.t+=sube?(k>=2?1:0):k;return m}
function habRango(h,rg=1){const k=Math.max(1,Math.min(RANGO_MAX,rg||1))-1,r={...h},E=ESP_RANGO[h.esp];
 for(const c of["p","cura","escudo","regen"])if(h[c])r[c]=h[c]+(h.paso||3)*k;
 if(E)r.v=E[0]+E[1]*k;if(h.est)r.est=estRango(h.est,k);if(h.mej)r.mej=mejRango(h.mej,k);
 if(h.anima||h.protege||h.presteza){r.apoyo=(h.canto||1)*(1+.1*k);r.apoyoT=(k>=2?4:3)+(h.canto?1:0)}
 if(h.y){r.y={...h.y};if(h.y.est)r.y.est=estRango(h.y.est,k);if(h.y.mej)r.y.mej=mejRango(h.y.mej,k);if(h.y.limpia&&!h.mej&&k)r.cura=5*k} // Rezo breve: además cura
 return r}
// base = tipo de daño del arma que lleva el personaje, para decirlo entre paréntesis.
// Un arma que escala con Magia no golpea: lanza un ataque mágico (Arcano, o el elemento de su estilo). Sin clase, el tipo de la pieza tal cual.
const FISICOS=["Cortante","Contundente","Perforante"];
const baseArma=(it,clase)=>{const b=(estiloDe(it)||{}).base||TIPO_ARMA[it.tipo]||"Contundente";return clase&&FISICOS.includes(b)&&escalaArma(clase,it.tipo)==="mag"?"Arcano":b},baseDe=pj=>baseArma(pj.equipo.arma||{tipo:"no"},pj.clase);
// Tipo de daño en palabras: «Poder 7 Contundente», «Poder 12 de Viento» o, si depende del arma, se dice.
const tipoTxt=(t,base)=>!t?` del tipo de daño de tu arma${base?` (${base})`:""}`:/(nte|ico|cano|Ácido)$/.test(t)?" "+t:" de "+t;
const ESP_TXT={furtivo:"crítico seguro si eres más rápido que el objetivo o si este tiene un estado alterado",mortal:"daño doble si el objetivo tiene menos del 30 % de Vida"};
const signo=n=>(n<0?"−":"+")+Math.abs(n),coma=n=>String(n).replace(".",",");
const mejTxt=m=>`${turnosTxt(m.t)}: `+[m.atk&&`${signo(m.atk)} % de ataque`,m.def&&`${signo(m.def)} % de defensas`,m.hace&&`${signo(m.hace)} % de daño hecho`,m.vel&&`${signo(m.vel)} % de Velocidad`,
 m.evade&&`−${m.evade} % de acierto contra ti`,m.recibe<=-100?`una ilusión recibe por ti ${m.unGolpe>1?`los siguientes ${m.unGolpe} golpes`:"el siguiente golpe"}`:m.unGolpe?`el siguiente golpe que recibas hace un ${-m.recibe} % menos de daño`:m.recibe&&`recibes ${signo(m.recibe)} % de daño`,
 m.huida&&(m.huida>=100?"huida segura (salvo de jefes o si estás enredado)":`+${m.huida} % a tu huida`),m.potencia&&`tu siguiente hechizo hace ×${coma(m.potencia)} de daño`,m.critSeguro&&"tu siguiente ataque es crítico seguro",m.inmune&&"eres inmune a los estados alterados"].filter(Boolean).join(" y ");
// Partes de la explicación de una habilidad (ya pasada por habRango). Con pj, las curas y escudos dicen también los puntos reales de ese personaje.
function habPartes(h,base,pj){const r=pj&&recursos(pj),pts=(n,atr,cura)=>`${pj?` (${Math.round(n*(ATAQUES.includes(atr)?ataquePJ(pj,atr):atrFinal(pj,atr))/20*(cura?1+(rzPJ(pj).cura||0):1))} puntos)`:""}, escala con ${atr==="hechizo"?"Magia":ATR_NOMBRE[atr]}`,
  ka=h.p&&atrHab(h,{a:{arma:1},ataca:"arma"},pj?pj.clase:h.c),escala=()=>` (${pj?`daño ${Math.round(h.p/10*(ATAQUES.includes(ka)?ataquePJ(pj,ka):atrFinal(pj,ka)))}, `:""}escala con ${{arma:"tu arma"+(pj?` y ${ATR_NOMBRE[escalaDe(pj)]}`:""),hechizo:"Magia",golpe:pj&&pj.clase==="monje"?"tus puños y Destreza":"Fuerza",cuerpo:"Vitalidad"}[ka]||ATR_NOMBRE[ka]})`,de=(n,q)=>pj?` (${Math.round(r[q]*n/100)} puntos)`:"",
  ap=(n,q)=>`${n} (${pj?`+${Math.round(Math.min(50,10+atrFinal(pj,"car")/4)*h.apoyo)} % de ${q}`:`+${q}${h.apoyo>1?` ×${coma(h.apoyo.toFixed(1))}`:""}`}, ${turnosTxt(h.apoyoT||3)})${gr}`,y=h.y||{},gr=h.grupo?" a todo tu grupo":"";
 return[h.d,h.vidaCosto&&`paga un ${Math.round(h.vidaCosto*100)} % de tu Vida máxima`,h.p&&`Poder ${h.p}${tipoTxt(h.t,base)}${h.golpes?` ×${h.golpes} golpes`:""}${h.todos?" a todos los enemigos":""}${h.mon?"":escala()}`,h.esp==="palma"&&`otro golpe de Poder ${h.p} al final del turno siguiente`,
  h.est&&`${!h.p&&h.todos?"A todos los enemigos: ":""}${estTxt(h.est)}`,h.cura&&`Cura Poder ${h.cura}${pts(h.cura,"hechizo",1)}${gr}`,h.escudo&&`Escudo de Poder ${h.escudo}${pts(h.escudo,h.atr||"hechizo")}${gr}`,h.regen&&`Regeneración: cura Poder ${coma(h.regen)}${pts(h.regen,"hechizo")} al final de cada turno durante 3 turnos`,
  h.esp==="aliento"&&`Recuperas un ${h.v} % de tu Vida máxima${de(h.v,"vida")}, una vez por combate`,h.esp==="pacto"&&`Sin costo: pierdes un ${PACTO_VIDA*100} % de tu Vida${de(PACTO_VIDA*100,"vida")} y recuperas un ${h.v} % de tu Maná${de(h.v,"mana")}`,
  h.esp==="pureza"&&`Quita tus estados alterados y quedas inmune a ellos ${turnosTxt(h.v)}`,h.esp==="forma"&&`4 turnos en forma de bestia: Escudo de Poder ${h.v}${pts(h.v,"hechizo")} y tu ataque básico pasa a Poder ${h.v-5}, con Magia`,h.esp==="calmar"&&`Calma a un animal y deja de pelear. Acierta el ${h.v} % de las veces si tu Carisma iguala su Voluntad: más Carisma sube la probabilidad (máximo 95 %) y menos la baja`,
  h.anima&&ap("Ánimo","daño"),h.protege&&ap("Protección","defensas"),h.presteza&&ap("Presteza","Velocidad"),h.mej&&`${h.grupo?"Todo tu grupo, ":""}${mejTxt(h.mej)}`,y.limpia&&"quita tus estados alterados",y.est&&estTxt(y.est),y.mej&&mejTxt(y.mej),y.debil&&"descubres una debilidad del enemigo",
  h.roba&&`recuperas un ${Math.round(h.roba*100)} % del daño como Vida`,ESP_TXT[h.esp],h.nofalla&&"no puede fallar",h.prio&&"prioridad",h.crit&&`+${h.crit} puntos de probabilidad de crítico`,h.acierto&&`−${-h.acierto} % de precisión`,h.nota,h.req&&`Requiere ${reqTxt(h.req)}`].filter(Boolean)}
const habDesc=(h,base,pj)=>may1(habPartes(h,base,pj).join("; ")),may1=t=>t&&t[0].toUpperCase()+t.slice(1);
// Qué cambia entre dos rangos, parte por parte: «Poder 15 → 18 Perforante». Lo que no cambia no sale.
const CIFRA=/[+−×]?\d+(?:,\d+)?/g;
function cambiosRango(a,b){const molde=s=>s.replace(CIFRA,"#").replace(/turnos/g,"turno"),libres=a.filter(s=>!b.includes(s));
 return b.filter(s=>!a.includes(s)).map(s=>{const i=libres.findIndex(x=>molde(x)===molde(s));if(i<0)return s;const v=libres.splice(i,1)[0].match(CIFRA);let n=0;return s.replace(EST_COLA,"").replace(CIFRA,x=>{const y=v[n++];return y===x?x:`${y} → ${x}`})})}
const EST_COLA=/(?<=\)): .*$/; // la explicación del estado ya se lee arriba
const TALENTO_HAB={"Manos de Sanador":"curar_heridas","Puño de Yunque":"punetazo","Muro Andante":"empujon","Brazo de Leñador":"golpe_pesado","Voz de Pregonero":"discurso","Paso de Gato":"esconderse","Amigo de Bestias":"calmar"};
function habilidadesDe(pj){return Object.keys(pj.hab||{}).filter(id=>HAB[id])}
const REN_TAL={"Ojo de Vigía": "Sueño Ligero", "Chispa Arcana": "Don Prestado", "Puño de Hierro": "Puño de Yunque", "Maestro del Escudo": "Muro Andante", "Gran Arma": "Brazo de Leñador", "Ojo de Halcón": "Pulso de Cazador", "Dos Filos": "Mano Zurda", "Centinela": "Guardia del Vado", "Pies Ligeros": "Pies de Junco", "Voz de Mando": "Voz de Pregonero", "Lengua de Plata": "Labia de Feria", "Políglota": "Lector de Piedras", "Observador": "Ojo de Pastor", "Sombra Silente": "Paso de Gato", "Cazamagos": "Cortadones", "Explorador de Ruinas": "Rastreador de Ruinas", "Robusto": "Lomo Duro"},REN_SUB={"Sangre Roja": "Sangre Caliente", "Espíritu Animal": "Pelaje del Oso", "Campeón": "Primer Brazo", "Maestro de Batalla": "Veterano de Frontera", "Caballero Arcano": "Espada Letrada", "Mano Abierta": "Palma Mansa", "Camino de la Sombra": "Senda del Cañaveral", "Cuatro Elementos": "Los Cuatro Vientos", "Ladrón": "Rapiñero", "Asesino": "Cuchillo de Noche", "Embaucador Arcano": "Charlatán", "Centinela": "Atalaya", "Escuela de la Pluma": "Juglar de Archivo", "Escuela del Estandarte": "Juglar de Estandarte", "Pacto del Bosque Velado": "Pacto de la Niebla", "Pacto de la Brasa": "Pacto de la Ceniza", "Pacto del Abismo": "Pacto del Pozo", "Vida y Luz": "Llama del Hogar", "Naturaleza": "Cosecha", "Conocimiento": "Memoria", "Tempestad y Superchería": "Crecida", "Guerra": "Vigilia Armada", "Círculo de la Tierra": "Cercado de Piedra", "Círculo de la Luna": "Cercado de la Luna", "Linaje Dracónico": "Sangre de Brasa", "Magia Salvaje": "Don Desbocado", "Abjuración": "Escuela de la Guarda", "Conjuración": "Escuela de la Llamada", "Adivinación": "Escuela del Presagio", "Encantamiento": "Escuela del Embeleso", "Evocación": "Escuela del Estallido", "Ilusión": "Escuela del Espejismo", "Nigromancia": "Escuela de la Ceniza", "Transmutación": "Escuela del Crisol", "Devoción": "Juramento de la Llama", "Antiguos": "Juramento del Sauce", "Venganza": "Juramento de Deuda", "Cazador": "Montero", "Señor de Bestias": "Pastor de Fieras"};
const slugSub=nom=>"sub_"+nom.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\W+/g,"_");
// Partidas guardadas antes del cambio de nombres: pasa talento, subclase, su habilidad y los nombres de objetos a los nuevos.
function renombrarViejos(pj){if(REN_TAL[pj.talento])pj.talento=REN_TAL[pj.talento];
 if(pj.subclase&&REN_SUB[pj.subclase]){const o=slugSub(pj.subclase),n=slugSub(REN_SUB[pj.subclase]);if(pj.hab&&pj.hab[o]!==undefined&&o!==n){pj.hab[n]=pj.hab[o];delete pj.hab[o]}pj.subclase=REN_SUB[pj.subclase]}
 if(typeof repararNombres==="function")repararNombres(pj)} // en forja.js
// Los personajes creados tras el cambio de nombres no recibieron los atributos de su talento. Se cuenta lo que debería tener sin él y, si falta, se suma (una sola vez: después ya cuadra).
function reponerTalento(pj){const tb=TALENTO_ATR[pj.talento];if(!tb)return;const[k,n]=tb,suben=Math.max(pj.nivelMax||0,pj.nivel)-1,cl=CLASES[pj.clase].clave.includes(k)?1:0,cuenta=l=>(l||[]).filter(x=>x===k).length;
 if(pj.atr[k]<10+cl*(3+suben)+(RAZAS[pj.raza].bono[k]||0)+cuenta(pj.azar)+cuenta(pj.gastados)+n)pj.atr[k]+=n}
function migrarPJ(pj){renombrarViejos(pj);corregirArmas(pj);soltarArmas(pj);reponerTalento(pj);const r0=recursos(pj);crecer(pj);const r1=recursos(pj);for(const k of["vida","mana","energia"])if(pj[k]>0)pj[k]+=r1[k]-r0[k];if(!pj.hab){pj.hab={};Object.entries(HAB).filter(([,h])=>h.c===pj.clase&&h.n===1).forEach(([id])=>pj.hab[id]=1);
  if(TALENTO_HAB[pj.talento])pj.hab[TALENTO_HAB[pj.talento]]=1;if(pj.raza==="draconido")pj.hab.aliento_draconido=1;
  if(pj.talento==="Don Prestado"){const ops=Object.keys(HAB).filter(id=>HAB[id].g==="mana"&&HAB[id].r==="C"&&HAB[id].n===1&&HAB[id].c!==pj.clase&&HAB[id].p);for(let i=0;i<2&&ops.length;i++)pj.hab[ops.splice(Math.random()*ops.length|0,1)[0]]=1}
  if(pj.raza==="humano")pj.puntosHab=(pj.puntosHab||0)+1}
 pj.gastados=pj.gastados||[];pj.libres=pj.libres||0;pj.puntosHab=pj.puntosHab||0;return pj}
const COSTE_MANA=2; // los hechizos (maná) cuestan el doble: la magia es fuerte pero no para espamear; los ataques básicos y defenderse también cuentan (sobre todo en los primeros niveles)
const costoHab=(h,N)=>h.gratis?0:Math.max(1,Math.round(RAR_COSTO[h.r]*(N+9)/10*(h.g==="mana"?COSTE_MANA:1)));
// Gasto de puntos de habilidad: aprender (1) o subir rango (II un nivel después de poder aprenderla, III tres). Devuelve error o null.
function precioRango(pj,id){const h=HAB[id],r=pj.hab[id];if(!r)return h.c===pj.clase&&!h.sub&&pj.nivel>=h.n?{pts:1}:null;if(r>=RANGO_MAX)return null;
 const base=RAR_PTS[h.r],n=h.n||1;return r===1?{pts:base,nivel:n+1}:{pts:base*2,nivel:n+3}}
function gastarHab(pj,id){const p=precioRango(pj,id);if(!p)return"No disponible.";if(p.nivel&&pj.nivel<p.nivel)return`Necesitas nivel ${p.nivel}.`;if(pj.puntosHab<p.pts)return"No tienes puntos suficientes.";
 pj.puntosHab-=p.pts;pj.hab[id]=(pj.hab[id]||0)+1;return null}

// ---------- monstruos (Doc Parte 2c) ----------
const FICHA={
 rata:{altos:["vel","des"],bajos:["mag"],ataca:"des",base:"Perforante",debil:{Fuego:1.5,Contundente:1.5},animal:1,
  habs:[{nombre:"Mordisco sucio",p:10,t:"Perforante",est:["Veneno",30]}],mat:[["cola_rata","Cola de rata","cola"],["incisivo","Incisivo amarillo","colmillo"],["corona_rata","Corona de rata","gema"]]},
 chupasangre:{altos:["vel"],bajos:["vit"],ataca:"des",base:"Perforante",debil:{Viento:1.5,Fuego:1.5},animal:1,
  habs:[{nombre:"Picadura",p:10,t:"Perforante",roba:.3}],mat:[["ala_membranosa","Ala membranosa","ala"],["colmillo_hueco","Colmillo hueco","colmillo"],["sangre_cuajada","Sangre cuajada","gema"]]},
 jabali:{altos:["fue","vit"],bajos:["mag","int"],ataca:"fue",base:"Contundente",debil:{Contundente:.5},animal:1,
  habs:[{nombre:"Embestida",p:10,t:"Contundente",est:["Aturdido",30]},{nombre:"Cornada",p:15,t:"Perforante"}],mat:[["cuero_jabali","Cuero de jabalí","piel"],["colmillo_cornudo","Colmillo cornudo","colmillo"],["cuerno_entero","Cuerno entero","colmillo"]],extra:["carne_jabali","Carne de jabalí","carne"]},
 lobo:{altos:["vel","fue"],ataca:"fue",base:"Perforante",debil:{Fuego:1.5},animal:1,
  habs:[{nombre:"Mordisco",p:15,t:"Perforante"},{nombre:"Aullido",aullido:1,d:"Ánimo a toda la manada"}],mat:[["piel_lobo","Piel de lobo","piel"],["colmillo_lobo","Colmillo de lobo","colmillo"],["pelaje_plateado","Pelaje plateado","piel"]]},
 trasgo:{altos:["des","vel"],ataca:"des",base:"Cortante",debil:{Luz:1.5},humano:1,huye:.3,
  habs:[{nombre:"Navajazo",p:15,t:"Cortante"},{nombre:"Arena",est:["Ceguera",60]}],mat:[["harapos","Harapos","harapo"],["navaja_oxidada","Navaja oxidada","daga"],["amuleto_hueso","Amuleto de hueso","amuleto"]]},
 grukk:{altos:["fue","vit"],bajos:["des"],ataca:"fue",base:"Cortante",debil:{Perforante:1.5},humano:1,
  habs:[{nombre:"Hachazo",p:20,t:"Cortante"},{nombre:"Golpe sucio",p:10,t:"Contundente",est:["Ceguera",30]}],grito:1,mat:[null,null,null]}};
const RANGO={esbirro:[.46,.46,1/3],normal:[1.15,1.15,1],elite:[1.84,1.38,2],jefe:[3.1,1.3,5]};
const xpEspecie=esp=>Math.round(3*ESPECIES[esp].nivel*RANGO[ESPECIES[esp].rango][2]);
const V=n=>2*n+4;
// La rata (46 % de vida y daño, grupos de 2 a 3) es el enemigo más débil de la primera zona. El resto sube: zumbasangre 140 %, lobos y rapiñeros 62 %, jabalí 130 %.
const CRECE_ENEMIGO=.45,CRECE_VIDA=.35; // la Vida crece menos, para que los combates no se alarguen
const AJUSTE_ESBIRRO={chupasangre:1.4,lobo:.62,trasgo:.62,jabali:1.3};
function crearMonstruo(esp,extraN=0){const F=FICHA[esp],S=ESPECIES[esp],N=S.nivel+extraN;let[mv,md]=RANGO[S.rango];if(AJUSTE_ESBIRRO[esp])mv=md=AJUSTE_ESBIRRO[esp];
 // Las criaturas también crecen en todo, como los personajes (CRECE_ENEMIGO por nivel encima de lo de su especie).
 const sube=(N-1)*CRECE_ENEMIGO,base=k=>((F.altos.includes(k)?13+3*(N-1):(F.bajos||[]).includes(k)?5+(N-1):7+1.5*(N-1))+sube*(k==="vit"?CRECE_VIDA:1))*(.9+Math.random()*.2);
 const a={},crudo={};ATR.forEach(k=>{crudo[k]=base(k);a[k]=(crudo[k]+.45*(2*N+4)/3)*(1+.1/3)}); // equipo natural: 1/3 de una pieza poco común
 const vida=Math.round((10+3*crudo.vit+3*N)*mv);
  // Las especies rápidas actúan más veces y pegan menos cada vez; las lentas, al revés: así la barra cambia el orden sin desequilibrar el combate.
 const rapidez=ritmo({a:{vel:((F.altos.includes("vel")?13+3*(N-1):(F.bajos||[]).includes("vel")?5+(N-1):7+1.5*(N-1))+sube+.45*(2*N+4)/3)*(1+.1/3)},N,estados:{},mods:[]});
 return{esp,nombre:S.nombre,N,a,vida,vidaMax:vida,mana:99,ene:99,dm:md/rapidez*(S.rango==="esbirro"?1:1.15),ataca:F.ataca,base:F.base,debil:F.debil,estados:{},mods:[],jefe:S.rango==="jefe",elite:S.rango==="elite"}}

// ---------- personaje en combate ----------
// Los puños del monje son su arma: valen como un arma de su propio nivel (Común hasta el 4, Poco común desde el 5, como las de tienda). Se calcula al vuelo: la pieza guardada no cambia.
const PUNOS_POCO=5;
function piezaReal(pj,it){return it&&it.tipo==="no"&&pj.clase==="monje"?{...it,nivel:pj.nivel,rareza:pj.nivel>=PUNOS_POCO?"Poco común":"Común",atr:CLASES.monje.ataca,valor:valor(it),d:"Arma del monje: sube de nivel contigo"}:it&&it.tipo==="tela"&&pj.clase==="monje"?{...it,k:TUNICA_MONJE}:it}
function atrFinal(pj,k){let v=pj.atr[k];const e=pj.equipo,eq=pj.clase==="monje"&&!e.arma?{...e,arma:{tipo:"no"}}:e;Object.entries(eq).forEach(([r,x])=>{const it=piezaReal(pj,x);if(it.atr===k&&it.ranura!=="arma"&&it.tipo!=="no")v=conEquipo(v,it)});if(e.arma&&escalaArma(pj.clase,e.arma.tipo)===k)v+=statArma(e.arma);Object.values(e).forEach(it=>v*=1+(modEquipo(pj,it)[k]||0));return v+(pj.guiso&&pj.guiso.atr===k?pj.guiso.k:0)}
// Para lo que no se hace con el arma en la mano (pescar, forjar).
const sinArma=pj=>{const{arma,...e}=pj.equipo;return{...pj,equipo:e}};
// Ataque del personaje según de dónde sale el golpe (ver ATAQUES). it = arma con la que se mide; flojera quita Destreza de madrugada.
const armaReal=pj=>piezaReal(pj,pj.equipo.arma||{tipo:"no"}),escalaDe=pj=>escalaArma(pj.clase,armaReal(pj).tipo);
function ataquePJ(pj,k,it=armaReal(pj),flojera){const at=x=>ESCALA*atrFinal(pj,x)*(flojera&&x==="des"?.8:1),propio=danoPropio(pj.nivel),esc=escalaArma(pj.clase,it.tipo),w=RAREZA[it.rareza]?danoArma(it):propio/2; // con las manos vacías, la mitad
 if(k==="hechizo")return at("mag")+(esc==="mag"?Math.max(w,propio):propio);
 if(k==="cuerpo"||k==="golpe"&&pj.clase!=="monje")return at(k==="cuerpo"?"vit":"fue")+propio;
 return at(esc)+w}
// Daño de un arma en palabras: «daño 10 Cortante + mitad de Fuerza».
const danoTxt=(pj,it)=>{const k=ATR_NOMBRE[escalaArma(pj.clase,it.tipo)],s=statArma(it);return`daño ${Math.round(danoArma(it))} ${baseArma(it,pj.clase)} + mitad de ${k}${s?` · +${s} de ${k}`:""}`};
// Mano Zurda: tipo de daño y ataque del segundo golpe, como si llevaras esa arma en la principal. El monje sin armas usa el otro puño. null = no hay segundo golpe.
function zurdaDe(pj,flojera){if(pj.talento!=="Mano Zurda")return null;const{arma,secundaria:s}=pj.equipo;
 if(!s&&pj.clase==="monje"&&(!arma||arma.tipo==="no"))return{arma:"no",base:TIPO_ARMA.no,atk:ataquePJ(pj,"arma",undefined,flojera)};
 if(!s||s.ranura!=="arma"||!arma||!ARMAS_ZURDA.includes(arma.tipo))return null;return{arma:s.tipo,base:baseArma(s,pj.clase),atk:ataquePJ(pj,"arma",s,flojera)}}
// Efectos de los talentos exclusivos de los sauces: null si el del personaje es común. Nombre, texto y números, en la ficha de la aldea (sauce.talentos).
const talentoSauce=pj=>Object.hasOwn(TALENTO_SAUCE,pj.talento)?TALENTO_SAUCE[pj.talento]:null;
// Lo que se gasta una vez por combate. true = se usa ahora.
const sauceUna=(c,k)=>!!(c.sauceT&&c.sauceT[k]&&!c.usado.sauceT&&(c.usado.sauceT=1));
const mediaVida=c=>c.vida>0&&c.vida<c.vidaMax/2;
function aliviar(c,log){if(!mediaVida(c)||!sauceUna(c,"alivio"))return;const h=Math.round(c.vidaMax*c.sauceT.alivio);c.vida+=h;log(`${c.sauceT.nombre}: ${c.nombre} recupera ${h} de Vida.`,{a:c,cura:h})}
// Lo que el estilo y los rasgos del arma principal cambian al pegar (efectosPieza, en el motor).
function armaEf(it){const e=efectosPieza(it);return{dan:1+e.dan/100,critA:e.crit,aci:1+e.acierto/100,perfora:clamp(e.perfora/100,-.5,.5),esquiva:e.esquiva/100,armaEst:e.est,elem:e.elem,vamp:e.vamp/100,dosEq:!!it&&esDosManos(it)}}
// Lo que te cuesta acertarle: suma lo de todas las piezas, salvo una segunda arma en la otra mano.
const esquivaDe=pj=>Object.entries(pj.equipo).reduce((s,[r,it])=>s+(r==="secundaria"&&it.ranura==="arma"?0:efectosPieza(it).esquiva),0)/100;
// Daño que recibes según su tipo: el de la raza por lo que protege cada pieza.
function resisteDe(pj){const d=pj.raza==="tiflin"?{Fuego:.5}:{};Object.values(pj.equipo).forEach(it=>{const r=efectosPieza(it).res;for(const k in r)d[k]=(d[k]??1)*clamp(1+r[k],.5,1.5)});return d}
function combatientePJ(pj,flojera){const a={},ts=talentoSauce(pj);ATR.forEach(k=>a[k]=atrFinal(pj,k));if(flojera)["des","dff","dfm"].forEach(k=>a[k]*=.8);ATAQUES.forEach(k=>a[k]=ataquePJ(pj,k,undefined,flojera));const escala=escalaDe(pj),r=recursos(pj);
 return{pj:1,clase:pj.clase,...(ts&&ts.nevada?{escudo:{v:Math.round(r.vida*ts.nevada),t:3}}:{}),nombre:pj.nombre,N:pj.nivel,a,vida:pj.vida,vidaMax:r.vida,mana:pj.mana,manaMax:r.mana,ene:pj.energia,eneMax:r.energia,ataca:escala==="mag"?"armaM":"arma",escala,
  base:baseDe(pj),debil:resisteDe(pj),...armaEf(pj.equipo.arma),esquiva:esquivaDe(pj),estados:{},mods:[],dm:1,maes:maestriaDe(pj,pj.equipo.arma?pj.equipo.arma.tipo:"no",pj.equipo.arma)/100,manos:pj.clase==="monje",raza:pj.raza,talento:pj.talento,sauceT:ts,zurda:zurdaDe(pj,flojera),usado:{},rz:typeof rzPJ==="function"?rzPJ(pj):SUBRASGO[pj.subclase]||{},armaEq:pj.equipo.arma?pj.equipo.arma.tipo:"no",escudoEq:!!(pj.equipo.secundaria&&["redondo","cometa"].includes(pj.equipo.secundaria.tipo))}}

// ---------- reglas de combate (Doc Parte 1 y 2a) ----------
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const modSum=(c,k)=>c.mods.reduce((s,m)=>s+(m[k]||0),0);
const apoyo=c=>Math.min(50,10+c.a.car/4);
function vel(c){return c.a.vel*(c.estados.Ralentizado?.5:1)*(1+(modSum(c,"vel")+(c.sauceT&&!c.usado.turno1&&c.sauceT.velIni||0))/100)}
function atkDe(c,atr){let A=c.a[atr]*(1+modSum(c,"atk")/100);if(c.estados.Debilitado)A*=.75;return A}
function defDe(c,magico){let D=(magico?c.a.dfm:c.a.dff)*(1+modSum(c,"def")/100);if(!magico&&c.estados.Quemadura)D*=.8;if(c.estados.Provocado)D*=.85;return Math.max(1,D)}
function relacion(c,tipo){return c.debil[tipo]??1}
const ETIQ=r=>r>=2?"Muy eficaz":r>1?"Eficaz":r===1?"Normal":r>0?"Poco eficaz":r===0?"No le afecta":"Lo cura";
function probAcierto(at,def,h){if(h&&h.nofalla)return 100;if(def.estados.Enredado||def.estados.Sueño||def.estados.Aturdido)return 100;
 let p=95*(.5+at.a.des/(at.a.des+def.a.des));p*=1-((def.rz||{}).evade||0)/100;const rumbo=at.sauceT&&at.sauceT.rumbo;if(at.estados.Ceguera&&!rumbo)p*=.7;if(rumbo)p*=1+rumbo;if(at.talento==="Pulso de Cazador"&&at.armaEq==="arco")p*=1.15;if(h&&h.acierto)p*=1+h.acierto/100;if(at.aci)p*=at.aci;p*=(1-modSum(def,"evade")/100)*(1-(def.esquiva||0))*(1-(def.sauceT&&def.sauceT.esquiva||0));return clamp(p,25,100)}
// Criaturas veteranas (21 en adelante, ver crearMonstruoNivel en zonas.js): pegan más, aguantan más, atraviesan parte de la guardia del jugador y pelean con dos tácticas propias.
// Todo entra poco a poco: nada a nivel 20 y completo del 35 en adelante. vida, dm y guardia dicen cuánto suma cada cosa ya completa; carga, cada cuánto toman impulso; golpe, el poder del golpe descargado; largas, cuánta Vida pierden por nivel pasado el 40; alivio, cuánto menos daño hacen a las clases que peor las aguantan.
const VETERANA={desde:20,completa:35,vida:.25,dm:.3,guardia:.4,largas:.006,carga:.2,golpe:24,furia:25,jefe:{vida:.25,dm:.2,alto:.2},alivio:{picaro:.34,mago:.06,clerigo:.08,custodio:.09}};
// Jefes a nivel alto: con un jugador por encima de 20 y por encima del nivel del jefe, el jefe sube hacia su nivel (del todo desde el 35) y pelea como veterano.
// Quien llega con el nivel del jefe o menos lo encuentra como siempre. subeJefe = cuánto se le acerca (0 a 1).
const subeJefe=(esp,nivelPJ)=>nivelPJ>ESPECIES[esp].nivel?Math.pow(clamp((nivelPJ-VETERANA.desde)/(VETERANA.completa-VETERANA.desde),0,1),.75):0;
function reforzarJefe(m,nivelPJ){const r=subeJefe(m.esp,nivelPJ);
 if(r){m.vet=r;m.vida=m.vidaMax=Math.round(m.vida*(1+VETERANA.jefe.vida*r)/(1+VETERANA.largas*Math.max(0,m.N-40)));m.dm*=1+VETERANA.jefe.dm*r+VETERANA.jefe.alto*clamp((m.N-35)/15,0,1)} // alto: del 35 al 50 el equipo y las evoluciones pesan más
 return m}
// Daño sin azar ni crítico: sirve para el daño estimado del bestiario.
function danioBase(at,def,poder,atr,tipo){const mag=MAGICOS.has(atr);
 const guardia=at.esp&&!def.esp&&def.N>20?2.5*(def.N-20)*(1-(at.vet||0)*VETERANA.guardia*clamp((100-def.N)/60,0,1)):0; // 21-100: los personajes aguantan más ante los monstruos
 let d=poder*.7*atkDe(at,atr)/(defDe(def,mag)*(1-(at.perfora||0))+guardia)*(at.N+9)/10*clamp(1+.05*(at.N-def.N),.5,1.5)*relacion(def,tipo)*at.dm*(at.maes||1)*(at.dan||1);
 if(at.vet&&def.pj)d*=1-at.vet*(VETERANA.alivio[def.clase]||0);
 if(at.talento==="Pulso de Cazador"&&at.armaEq==="arco")d*=1.1;if(at.talento==="Cortadones"&&def.esp&&MAGICOS.has(def.ataca))d*=1.2;
 if(mag&&def.talento==="Muro Andante"&&(def.escudoEq||def.manos))d*=.8;
 if(at.sauceT)d*=1+(!at.usado.turno1&&at.sauceT.danoIni||0)+(mediaVida(at)&&at.sauceT.brasa||0)+Math.min(5,at.usado.turno1||0)*(at.sauceT.cantera||0)+(Object.keys(def.estados).length&&at.sauceT.sal||0);
 if(def.estados.Marcado)d*=1.25;let hace=modSum(at,"hace");if(at.estados.Miedo)hace-=30;d*=1+hace/100;d*=1+modSum(def,"recibe")/100;if(def.defiende)d*=.5;return d}
function rangoDanio(at,def,poder,atr,tipo){const d=danioBase(at,def,poder,atr,tipo);return[Math.max(d>0?1:0,Math.round(d*.85)),Math.max(d>0?1:0,Math.round(d))]}
function probEstado(at,def,est,base,atr){if(def.sauceT&&(def.sauceT.inmune||[]).includes(est))return 0;if(base>=100)return 100;if(def.mods.some(m=>m.inmune))return 0;if(def.inmuneA&&def.inmuneA[est]>0)return 0;if(def.duelo&&def.estados[est]&&["Aturdido","Sueño","Confusión"].includes(est))return 0; // en un duelo no se renueva hasta que se pasa
 let p=base*2*at.a[atr]/(at.a[atr]+def.a.vol*(def.talento==="Lomo Duro"?1.25:1));if(def.jefe&&["Aturdido","Sueño","Confusión"].includes(est))p/=2;if(est==="Veneno"&&def.raza==="enano")p/=2;return Math.min(95,p)}
const DUR={Veneno:3,Quemadura:3,Sangrado:3,Ralentizado:2,Enredado:2,Aturdido:1,Sueño:3,Miedo:2,Ceguera:2,Debilitado:3,Confusión:2,Marcado:3,Provocado:2};
const vivos=l=>l.filter(c=>c.vida>0&&!c.fuera);

// ---------- barra de velocidad ----------
// Cada combatiente avanza por una barra al ritmo de su Velocidad y actúa al llegar al final; los demás conservan lo avanzado,
// así que quien es mucho más rápido puede actuar dos o más veces seguidas. C.turnoDe = persona a la que le toca elegir.
const BARRA=100,BARRA_PRIO=10,BARRA_EXP=.7,CUBRIRSE=.15;
// La Velocidad se mide contra la normal de cada tipo: la de los personajes no sube sola con el nivel y la de las criaturas sí.
// Sin esto, una criatura normal de nivel 20 atacaría casi cuatro veces por cada turno tuyo.
const velNormal=c=>c.pj?11:(7+1.5*(c.N-1)+.15*(2*c.N+4))*(1+.1/3);
// Las clases rápidas ganan Velocidad en cada nivel (bardo, explorador, hechicero, monje y pícaro) y llegaban a actuar el doble que las demás.
// Lo que un personaje tiene por encima de lo normal cuenta menos, con tope; las mejoras y frenos de combate siguen valiendo igual que antes.
const BARRA_PJ_EXP=.3,BARRA_PJ_TOPE=1.4;
const ritmo=c=>{if(!c.pj)return Math.pow(clamp(vel(c)/velNormal(c),.4,3),BARRA_EXP);
 const r=c.a.vel/velNormal(c),propio=r>1?Math.min(BARRA_PJ_TOPE,Math.pow(r,BARRA_PJ_EXP)):Math.pow(Math.max(.4,r),BARRA_EXP);return propio*Math.pow(clamp(vel(c)/c.a.vel,.4,3),BARRA_EXP)};
const enBarra=C=>[C.pj,...(C.alis||[]),...C.enem].filter(c=>c.vida>0&&!c.fuera);
// Avanza la barra hasta que alguien llega al final y lo devuelve.
function avanzarBarra(C,rnd){let elegido=null,dt=Infinity;
 for(const c of enBarra(C)){const d=Math.max(0,BARRA-(c.ct||0))/ritmo(c),az=rnd();
  if(d<dt-1e-9||d<dt+1e-9&&(ritmo(c)-ritmo(elegido)||c.a.sue-elegido.a.sue||az-.5)>0){dt=d;elegido=c}}
 if(elegido)for(const c of enBarra(C))c.ct=c===elegido?BARRA:Math.min(BARRA,(c.ct||0)+dt*ritmo(c));
 return elegido}
const esPersona=(C,c)=>c===C.pj||!!c.hum||!!C.duelo;
// Ejecuta fn desde el punto de vista de c: C.pj = c (y en un duelo, su único enemigo es el otro).
function como(C,c,fn){
 if(C.duelo){const en=C.enem,bd=C.bando,sc=C.sauce,otro=c===C.pj?C.enem[0]:C.pj;C.q=c;
  return conCtx(C,c,()=>{C.enem=[otro];C.bando=[c];C.sauce=()=>c.talento==="Suerte del Sauce"&&(c.usado.sauce=(c.usado.sauce||0)+1)<=3;try{return fn()}finally{C.enem=en;C.bando=bd;C.sauce=sc}})}
 return(c.hum||c.npc)&&c!==C.pj?conCtx(C,c,fn):fn()}
function fin(C){if(C.duelo)return;const personas=[C.pj,...(C.alis||[]).filter(a=>a.hum)];if(personas.every(x=>x.vida<=0))C.fin="derrota";else if(!vivos(C.enem).length)C.fin="victoria"}
// Empieza el turno de c. false = lo pierde (ha caído, está aturdido…).
function abrirTurno(C,c,log,rnd){c.cortado=c.guardado=0;if(C.duelo)C.q=c;log("",{turno:1,a:c});
 const ok=como(C,c,()=>inicioTurno(C,c,log));
 // daño diferido (Palma de eco): llega al empezar el siguiente turno de quien la usó
 const eco=(C.diferido||[]).filter(d=>d.de===c);if(eco.length){C.diferido=C.diferido.filter(d=>d.de!==c);
  eco.forEach(d=>{if(d.obj.vida>0)como(C,c,()=>golpe(C,c,d.obj,{p:d.p,nombre:"Palma de eco (eco)",nofalla:1},c.ataca,d.t,log,rnd))})}
 fin(C);return ok&&c.vida>0&&!C.fin}
function cerrarTurno(C,c,log){como(C,c,()=>finTurno(C,c,log));c.ct=c.prio?BARRA_PRIO:0;c.prio=0;fin(C)}
// La IA juega sola hasta que le toca elegir a una persona (C.turnoDe) o el combate termina.
function correrBarra(C,log,rnd){C.turnoDe=null;
 for(let n=0;!C.fin&&n<300;n++){const c=avanzarBarra(C,rnd);if(!c)break;
  if(abrirTurno(C,c,log,rnd)){
   if(esPersona(C,c)){C.turnoDe=c;return}
   if(C.enem.includes(c))accionMonstruo(C,c,log,rnd);else ataqueAliadoNPC(C,c,log,rnd)}
  if(c.vida>0)cerrarTurno(C,c,log);else{c.ct=0;fin(C)}}}
function registroCombate(C,ev){const P=C.pj,B=C.duelo&&C.enem[0];
 return(txt,x={})=>{if(B){ev.push({txt,...x,q:C.q,f:[fotoC(P),fotoC(B)]});return}
  const off=C.alisOff&&x.al;ev.push({txt,...x,snap:{p:off?x.al[0]:fotoC(P),e:C.enem.map(fotoC)},al:off?x.al.slice(1):fotosAli(C)})}}
// Coloca a todos en la salida de la barra y la mueve hasta el primer turno de una persona.
function arrancarCombate(C,rnd=Math.random){const ev=[],log=registroCombate(C,ev);C.log=log;C.diferido=[];
 enBarra(C).forEach(c=>c.ct=c.talento==="Sueño Ligero"?BARRA:0);correrBarra(C,log,rnd);return ev}
// La acción de la persona a la que le toca.
function actuar(C,c,acc,log,rnd){
 if(C.duelo){como(C,c,()=>{let a=accHumano(C,c,acc);if(a.tipo==="objeto"&&(c.objs=(c.objs||0)+1)>DUELO.objs)a={tipo:"defender"};
   if(c.estados.Provocado&&a.tipo!=="atacar"){log(`${c.nombre} cae en la provocación y solo piensa en atacar.`);a={tipo:"atacar"}}
   const h=a.tipo==="hab"&&HAB[a.id],rival=C.enem[0];if(h&&h.g==="mana"){C.bando=[rival];const corta=cortaHechizo(C,c,h,log,rnd);C.bando=[c];if(corta)return}
   if(h&&h.esp==="calmar"){log(`${rival.nombre} no es un animal: ${h.nombre} no funciona.`);return}
   accionPJ(C,{...a,obj:0,dest:undefined},log,rnd);if(h&&h.prio)c.prio=1});return}
 if(c===C.pj){
  if(acc.tipo==="huir"){const vm=Math.max(...vivos(C.enem).map(vel));
   let p=clamp(50*vel(c)/vm,10,100)+modSum(c,"huida");if(c.talento==="Pies de Junco")p=100;if(C.enem.some(e=>e.jefe))p=0;if(c.estados.Enredado)p=0;
   const solo=!(C.alis||[]).length;if(rnd()*100<p){log(solo?"Escapas.":"Escapáis.");C.fin="huida"}else log(solo?"No logras escapar.":"No lográis escapar.");return}
  accionPJ(C,acc,log,rnd);return}
 actuarAliado(C,c,acc,log,rnd)}
// Un aliado (jugador unido en red o compañero) usa su acción con sus propias habilidades.
function actuarAliado(C,c,acc,log,rnd){const a=accHumano(C,c,acc);como(C,c,()=>{
  if(a.dest!==undefined&&accApoyo(a)){const P=C.duenio,T=a.dest==="h"?P:C.alis[a.dest];
   if(T&&T!==c&&T.vida>0){const real=C.alis;C.alis=[P,...real];C.alisOff=1;const a2={...a,aliado:C.alis.indexOf(T)};delete a2.dest;
    try{accionPJ(C,a2,log,rnd)}finally{C.alis=real;C.alisOff=0}return}}
  accionPJ(C,{...a,aliado:undefined},log,rnd)})}
// Resuelve la acción de quien tiene el turno y mueve la barra hasta que le vuelva a tocar a una persona.
// acc: {tipo:"atacar"|"hab"|"objeto"|"defender"|"huir", id, obj (índice de enemigo)}. Los jugadores unidos en red dejan la suya en C.accsH[jid].
// Devuelve eventos [{txt, a (quién), dano, cura, obj}] y deja C.fin = "victoria"|"derrota"|"huida".
function ronda(C,acc,rnd=Math.random){
 const ev=[],log=registroCombate(C,ev);C.log=log;C.duenio=C.pj;
 if(!C.turnoDe){C.pj.ct=BARRA;if(abrirTurno(C,C.pj,log,rnd))C.turnoDe=C.pj;else{if(C.pj.vida>0)cerrarTurno(C,C.pj,log);if(!C.fin)correrBarra(C,log,rnd);return ev}}
 const c=C.turnoDe;C.turnoDe=null;C.ronda=(C.ronda||0)+1;
 if(c!==C.pj&&!C.duelo){acc=(C.accsH||{})[c.jid];delete (C.accsH||{})[c.jid]}
 actuar(C,c,acc,log,rnd);
 if(acc&&acc.tipo==="hab"&&HAB[acc.id]&&HAB[acc.id].prio)c.prio=1;
 cerrarTurno(C,c,log);if(!C.fin)correrBarra(C,log,rnd);return ev}
function inicioTurno(C,c,log){c.defiende=0;const E=c.estados,max=c.vidaMax;
 const dot=(k,f)=>{if(E[k]){const d=Math.max(1,Math.round(max*f));c.vida-=d;salvado(c,log,()=>log(`${c.nombre} sufre ${d} por ${k}.`,{a:c,dano:d}))}};
 dot("Veneno",.05);dot("Quemadura",.05);if(E.Sangrado){const n=4-E.Sangrado.t;dot("Sangrado",.03*Math.max(1,n))}
 if(c.vida<=0){log(`${c.nombre} cae.`);return false}
 aliviar(c,log);
 if(E.Aturdido){log(`${c.nombre} está aturdido y pierde el turno.`);return false}
 if(E.Sueño){log(`${c.nombre} duerme.`);return false}
 if(E.Miedo&&Math.random()<.25){log(`${c.nombre} tiembla de miedo y no actúa.`);return false}
 return true}
function finTurno(C,c,log){if(c.vida<=0)return;if(c.usado)c.usado.turno1=(c.usado.turno1||0)+1;
 for(const k in c.estados){if(--c.estados[k].t<=0){delete c.estados[k];if((c.jefe||c.duelo)&&["Aturdido","Sueño","Confusión"].includes(k))(c.inmuneA=c.inmuneA||{})[k]=3}}
 if(c.inmuneA)for(const k in c.inmuneA)c.inmuneA[k]--;
 c.mods.forEach(m=>{if(m.regen){const h=Math.round(m.regen);c.vida=Math.min(c.vidaMax,c.vida+h);log(`${c.nombre} recupera ${h} de Vida.`,{a:c,cura:h})}});
 c.mods=c.mods.filter(m=>--m.t>0);if(c.escudo&&--c.escudo.t<=0)c.escudo=null;
 if(c.pj){const f=c.sauceT&&c.sauceT.corriente||1;if(!c.estados.Veneno)c.mana=Math.min(c.manaMax,c.mana+f*Math.max(1,Math.floor(C.pjBase.vol/5)));c.ene=Math.min(c.eneMax,c.ene+f*Math.max(1,Math.floor(C.pjBase.agu/5)))}}
// Devuelve la Vida con la que se queda en pie, o 0 si cae.
function salvaOrco(c,log){if(c.pj&&c.raza==="orco"&&!c.usado.orco){c.usado.orco=1;log(`Furia orca: ${c.nombre} sigue en pie con 1 de Vida.`);return 1}return 0}
// Anota un daño propio (fn) y, si lo habría tumbado, la pasiva que lo mantiene en pie. La Vida se repone antes de escribir: cada línea del registro
// guarda una foto de la Vida, y con 0 la escena daba al personaje por caído y borraba su figura.
function salvado(c,log,fn){const av=[];if(c.vida<=0){const s=salvaOrco(c,t=>av.push(t));if(s)c.vida=s}fn&&fn();av.forEach(t=>log(t))}
function ponerEstado(C,at,def,est,base,atr,log,rnd,turnos=DUR[est]){const p=probEstado(at,def,est,base,atr);const ok=rnd()*100<p;
 if(ok&&at!==def&&sauceUna(def,"deshielo")){log(`${def.sauceT.nombre}: ${def.nombre} se libra de ${est}.`,{a:def,mejora:1});return false}
 if(at.pj&&C.best)C.best(def,"estado",est,ok);
 if(ok){def.estados[est]={t:turnos,por:at};log(`${def.nombre}: ${est}.`,{obj:def,estado:est})}else log(`${def.nombre} resiste ${est.toLowerCase()==="sueño"?"el sueño":est}.`,{obj:def,resiste:est});return ok}
// Un golpe: acierto, crítico, daño, escudo, estados. h = {p, t?, nofalla, crit, roba, nombre, est}
function golpe(C,at,def,h,atr,tipo,log,rnd,extra={}){
 if(rnd()*100>=probAcierto(at,def,h)){
  if(at.pj&&C.sauce&&C.sauce()){/* Suerte del Sauce: corrige el fallo en silencio */}
  else if(at.pj&&at.raza==="mediano"&&!at.usado.mediano){at.usado.mediano=1;if(rnd()*100>=probAcierto(at,def,h)){log(`${at.nombre} falla (${h.nombre}).`,{a:at,obj:def,fallo:1,tipo,magico:MAGICOS.has(atr)});return 0}}
  else{log(`${at.nombre} usa ${h.nombre}, pero falla.`,{a:at,obj:def,fallo:1,tipo,magico:MAGICOS.has(atr)});return 0}}
 let d=danioBase(at,def,h.p,atr,tipo)*(.85+rnd()*.15);
 const rz=at.rz||{},rd=def.rz||{},mg=MAGICOS.has(atr);d*=1+(rz.dmg||0)+(mg?0:rz.dmgFis||0)+(def.jefe||def.elite?rz.vsJefe||0:0);d*=1+((rd.recibe||0)+(mg?rd.recibeMag||0:0))/100;
 const pc=Math.min(40,5+at.a.sue/2)+(h.crit||0)+(rz.crit||0)+(at.critA||0);const esc=at.mods.find(m=>m.critSeguro);
 const crit=extra.critSeguro||esc||rnd()*100<pc;const sT=at.sauceT;if(crit)d*=1.5*(1+(sT&&sT.eco||0));if(sT&&sT.manada&&vivos(C.enem).length>1)d*=1+sT.manada;if(sT&&sT.tercero&&(at.usado.golpes=(at.usado.golpes||0)+1)%3===0)d*=1+sT.tercero;if(esc)at.mods=at.mods.filter(m=>m!==esc);
 if(extra.mult)d*=extra.mult;
 const pot=at.mods.find(m=>m.potencia);if(pot&&MAGICOS.has(atr)&&!h.basico){d*=pot.potencia;at.mods=at.mods.filter(m=>m!==pot)}
 const unG=def.mods.find(m=>m.unGolpe);if(unG&&--unG.unGolpe<=0)def.mods=def.mods.filter(m=>m!==unG);
 if(at.pj&&C.best)C.best(def,"tipo",tipo);
 const rel=relacion(def,tipo);
 if(rel<0){const c=Math.round(-d);def.vida=Math.min(def.vidaMax,def.vida+c);log(`${h.nombre}: ¡${def.nombre} absorbe el golpe y recupera ${c}!`,{a:def,cura:c});return 0}
 d=rel===0?0:Math.max(1,Math.round(d));
 const conArma=at!==def&&(atr==="arma"||atr==="armaM"); // lo que añade el arma: daño de otro tipo y robo de vida
 if(conArma)for(const t in at.elem||{})d+=Math.round(at.elem[t]*Math.max(0,relacion(def,t)));
 if(d>0&&at!==def&&sauceUna(def,"muro")){d=Math.max(1,Math.round(d*def.sauceT.muro));log(`${def.sauceT.nombre}: ${def.nombre} aguanta el primer golpe.`,{a:def,mejora:1})}
 if(def.escudo&&d>0){const ab=Math.min(def.escudo.v,d);def.escudo.v-=ab;d-=ab;if(def.escudo.v<=0)def.escudo=null;if(ab)log(`El escudo absorbe ${ab}.`)}
 def.vida-=d;if(def.estados.Sueño&&d>0)delete def.estados.Sueño;
 salvado(def,log);
 log(`${at.nombre} usa ${h.nombre}${crit?" ¡crítico!":""}: ${d} de daño${rel!==1?` (${ETIQ(rel).toLowerCase()})`:""}.`,{a:at,obj:def,hab:h.nombre,dano:d,crit,golpe:1,tipo,magico:MAGICOS.has(atr),rel});
 aliviar(def,log);
 if(def.sauceT&&def.sauceT.vidrio&&d>0&&at!==def&&at.vida>1){const q=Math.min(at.vida-1,Math.max(1,Math.round(d*def.sauceT.vidrio)));at.vida-=q;log(`${def.sauceT.nombre}: ${at.nombre} recibe ${q} de daño.`,{a:at,dano:q})}
 if(at.vamp&&conArma&&d>0&&at.vida<at.vidaMax){const c=Math.min(at.vidaMax-at.vida,Math.max(1,Math.round(d*at.vamp)));at.vida+=c;log(`${at.nombre} recupera ${c} de Vida.`,{a:at,cura:c})}
 if(h.roba&&d>0){const c=Math.round(d*h.roba);at.vida=Math.min(at.vidaMax,at.vida+c);log(`${at.nombre} recupera ${c} de Vida.`,{a:at,cura:c})}
 if(def.vida<=0){log(`${def.nombre} cae.`);if(rz.matarCura){const c=Math.round(at.vidaMax*rz.matarCura);at.vida=Math.min(at.vidaMax,at.vida+c);log(`${at.nombre} recupera ${c} de Vida.`,{a:at,cura:c})}if(rz.matarEscudo)at.escudo={v:Math.round(rz.matarEscudo*magiaDe(at)/20),t:3}}
 return d}
// de = quien cura (su Magia y su bono); sin él, el propio curado.
function curar(C,c,poder,log,nombre,de=c){let h=Math.round(poder*magiaDe(de)/20*(1+((de.rz||{}).cura||0)));if(c.estados.Veneno)h=Math.round(h/2);delete c.estados.Sangrado;c.vida=Math.min(c.vidaMax,c.vida+h);log(`${nombre}: ${c.nombre} recupera ${h} de Vida.`,{a:c,cura:h})}
// ---------- efectos dibujados (arte/fx/fx_<id>_<0-5>.png) ----------
// Cada suceso del combate lleva en fx el efecto que le toca: el id de la habilidad o uno común (com_…). Si falta su dibujo, la escena se ve como siempre.
const FX_TIPO={Cortante:"corte",Contundente:"golpe",Perforante:"estocada",Fuego:"fuego",Hielo:"hielo",Agua:"agua",Rayo:"luz",Roca:"roca",Viento:"viento",Naturaleza:"atrapar",Ácido:"acido",Luz:"luz",Sombra:"espectro",Necrótico:"espectro",Psíquico:"encanto",Arcano:"luz"};
const fxTipo=t=>"com_"+(FX_TIPO[t]||"golpe");
// Ataque básico con arma: el efecto es el del arma, no el del tipo de daño (una daga, un arco y una lanza perforan de forma distinta). Si pega con magia, manda el tipo.
const FX_ARMA={espada:"com_corte",hacha:"com_hacha",maza:"com_golpe",baculo:"com_golpe",laud:"com_golpe",lanza:"com_estocada",daga:"com_daga",arco:"com_flecha",no:"com_punetazo",nada:"com_punetazo"};
const fxArma=(arma,base)=>base===TIPO_ARMA[arma]&&FX_ARMA[arma]||fxTipo(base);
// Ataque normal de cada criatura: con lo que pega de verdad (dientes, garras, cuernos…). Una criatura nueva se añade aquí; si falta, se usa su tipo de daño.
const FX_CRIATURA=Object.fromEntries(Object.entries({com_mordisco:"rata murcielago_cantera murcielago_ceniza",com_mordisco_fiero:"lobo huargo zorro_nieve cojo_blanco madre_blanca lagarto_pizarra gusano_sal",com_colmillos:"serpiente sierpe_esclusa arana hilandera_cornisa",
 com_garras:"osobuho arpia gargola escarbador engendro oso_hielo",com_embestida:"jabali uro cabra_risco escarabajo_cuerno liebre_cornuda",com_aguijon:"chupasangre espinoso escorpion_blanco",com_picotazo:"buitre pico_pelado",com_pinza:"cangrejo tenazas_pecio",
 com_latigazo:"sapo driade medusa_varada",com_aplastar:"corteza ogro tajamontes abuela_pizarra",com_roca:"golem_escombros",com_nube:"hongo",com_golpe:"momia guia_enterrado",com_corte:"trasgo cuatrero dosmarcas capitan_peaje raquero salteador",com_hacha:"grukk",com_daga:"contrabandista",com_estocada:"gnoll esqueleto_jinete jinete",
 com_acido:"cieno juncia",com_agua:"ahogado reina_salmuera",com_espectro:"catorce",com_fuego:"farolero diablillo_brasa salamandra babosa_lava madre_escoria el_fuelle",com_hielo:"espectro_ventisca"}).flatMap(([f,l])=>l.split(" ").map(e=>[e,f])));
// Ataques de los monstruos por su nombre (gana el primero que coincide); los demás, por su tipo de daño.
const FX_MON=[["com_telarana",/Telaraña/],["com_mordisco",/Mordisco|Mordida|Dentellada/],["com_animo",/^Aullido$|Furia|Fase 2|Los que|Las crías|La fila|La camada/],["com_curarse",/Savia|Brotar|Volver a fundirse|Rehacerse$|Beber|^Encogerse$/],["com_guardia",/Meterse bajo|^Costra$|Caparazón|Bajo el casco|Petrificada|Cerrar filas/],["com_drenar",/Picadura|piedra sed|^Sed$|Pulso/],["com_embestida",/Embestida|Cornada|Topetazo|Carga|Volcar/],["com_latigazo",/Coletazo|Lengua$|Látigo/],["com_atrapar",/Lazo|Raíces|Zarcillo|Constricción|Abrazo/],["com_polvo",/^Arena|Tormenta de arena|Polvo/],["com_garras",/Garra|Zarpazo|desde abajo/],["com_hielo",/Nieve|Llamar a la puerta|Aullido de invierno/],["com_nube",/humo|Esporas|Nube/],["com_picotazo",/Picotazo/],["com_aguijon",/Aguijón|Espinas/],["com_coz",/^Coz|Patada/],["com_espectro",/Toque|Galope|Lamento/],["com_grito",/^Grito|Chillido|Relincho|Quejido|Tos|De rodillas|Nadie/],["com_encanto",/Ilusión|Encanto|Canto|Por aquí|Burla/],["com_fuego",/Chispazo|Lengua de fuego|Baba|Bocanada/],["com_acido",/Corrosión|Engullir|Tragar|Maldición|Roce|Rastro/],["com_agua",/Agarre|Marea/],["com_viento",/Batir|Ráfaga/],["com_roca",/Derrumbe|Encogerse de hombros/],["com_luz",/Farol/],["com_aplastar",/Aplastar|Garrotazo|Salto|Salir|encima|Tiritona/],["com_hacha",/Hachazo/],["com_pinza",/Pinza/],["com_corte",/Navajazo|Tajo|Lomo/],["com_estocada",/Estocada|Lanza|Garfio/],["com_punetazo",/Golpe sucio/],["com_golpe",/Golpe|Sombrerazo|Barrido|Bastón/]];
// Los que muerden usan siempre su propia boca: el mordisco del lobo no es el de la araña.
const fxMon=(h,esp)=>{const suyo=FX_CRIATURA[esp];if(h.nombre==="Ataque")return suyo||fxTipo(h.t);const f=(FX_MON.find(([,r])=>r.test(h.nombre))||[fxTipo(h.t)])[0];return f==="com_mordisco"&&/mordisco|colmillos/.test(suyo)?suyo:f};
// Mientras no llega el dibujo de un efecto nuevo se usa el más parecido de los ya encargados.
const FX_PARECIDO={com_mordisco_fiero:"com_mordisco",com_colmillos:"com_mordisco",com_picotazo:"com_aguijon",com_pinza:"com_corte",com_coz:"com_golpe",com_hacha:"com_corte",com_daga:"com_estocada",com_flecha:"com_estocada",com_punetazo:"com_golpe"};
// true = se ve sobre quien la usa; false = sobre el enemigo.
const fxPropio=id=>{const h=HAB[id];return h?!h.p&&!h.est&&h.esp!=="calmar":["com_curarse","com_animo","com_guardia"].includes(id)};
// Envuelve el registro: marca cada golpe y, si no pega, solo el primer suceso de cada objetivo.
function conFx(log,id,yo,obj){const h=HAB[id]||{},propio=fxPropio(id),ya=new Set();return(t,x={})=>{
 const c=propio?(x.obj?null:x.a||(ya.size?null:yo)):x.obj||(h.esp==="calmar"?obj:null);
 if(c&&(x.golpe||x.fallo||!ya.has(c))){ya.add(c);x={...x,[propio?"a":"obj"]:c,fx:id,por:yo};if(propio&&h.grupo&&x.mejora)x.fxG=1}
 return log(t,x)}}
function accionPJ(C,acc,log,rnd){const P=C.pj,en=vivos(C.enem);let obj=C.enem[acc.obj];if(!obj||obj.vida<=0||obj.fuera)obj=en[0];
 if(P.estados.Confusión&&rnd()<.3){log("Confundido, te golpeas a ti mismo.");golpe(C,P,P,{p:10,nombre:"Golpe torpe",nofalla:1,basico:1},P.ataca,P.base,log,rnd);return}
 if(acc.tipo==="defender"){P.defiende=1;const m=P.estados.Veneno?0:Math.min(P.manaMax-P.mana,Math.round(P.manaMax*CUBRIRSE)),e=Math.min(P.eneMax-P.ene,Math.round(P.eneMax*CUBRIRSE));P.mana+=m;P.ene+=e;log(`Te pones en guardia${m||e?` y recuperas ${[m&&`${m} de Maná`,e&&`${e} de Energía`].filter(Boolean).join(" y ")}`:""}.`,{a:P,mejora:1,fx:"com_guardia"});if(P.sauceT&&P.sauceT.abrigo&&P.vida<P.vidaMax){const h=Math.min(P.vidaMax-P.vida,Math.round(P.vidaMax*P.sauceT.abrigo));P.vida+=h;log(`${P.sauceT.nombre}: ${P.nombre} recupera ${h} de Vida.`,{a:P,cura:h})}return}
 if(acc.tipo==="objeto")return usarObjeto(C,acc.id,OBJ[acc.id].vida?conFx(log,"com_curarse",P):log,acc.kg);
 if(acc.tipo==="atacar"){const f=P.mods.find(m=>m.basico),log0=log;log=conFx(log,f?"com_garras":fxArma(P.armaEq,P.base));const da=golpe(C,P,obj,{p:f?f.basico:10,nombre:"Ataque",basico:1},f?"hechizo":P.ataca,P.base,log,rnd);
  if(da>0&&!f&&obj.vida>0)for(const e in P.armaEst||{})if(DUR[e]&&!obj.estados[e]&&rnd()*100<probEstado(P,obj,e,P.armaEst[e],P.ataca))ponerEstado(C,P,obj,e,100,P.ataca,log,rnd);
  if(P.zurda&&!f&&obj.vida>0&&P.vida>0){const a0=P.a[P.ataca];P.a[P.ataca]=P.zurda.atk;try{golpe(C,P,obj,{p:5,nombre:"Mano Zurda",basico:1},P.ataca,P.zurda.base,conFx(log0,fxArma(P.zurda.arma,P.zurda.base)),rnd)}finally{P.a[P.ataca]=a0}}return}
 const h=habRango(HAB[acc.id],C.rangos[acc.id]),costo=costoHab(h,P.N),rec=h.g==="mana"?"mana":"ene";
 {const fa=armaFalta(acc.id,P);if(fa){log(`${fa} para usar ${h.nombre}.`);return}}if(P[rec]<costo){log(`No tienes ${rec==="mana"?"Maná":"Energía"} para ${h.nombre}.`);return}
 if(h.esp==="aliento"&&P.usado.aliento){log("Ya usaste Resuello en este combate.");return}
 P[rec]-=costo;log=conFx(log,acc.id,P,obj);const atr=atrHab(h,P,C.clase);const tipo=h.t||P.base;
 if(h.esp==="pacto"){const d=Math.round(P.vidaMax*PACTO_VIDA);P.vida-=d;const m=Math.round(P.manaMax*h.v/100);P.mana=Math.min(P.manaMax,P.mana+m);salvado(P,log,()=>log(`${h.nombre}: pierdes ${d} de Vida y recuperas ${m} de Maná.`,{a:P,dano:d}));P.vida=Math.max(0,P.vida);return}
 if(h.esp==="aliento"){P.usado.aliento=1;const c=Math.round(P.vidaMax*h.v/100);P.vida=Math.min(P.vidaMax,P.vida+c);log(`${h.nombre}: recuperas ${c} de Vida.`,{a:P,cura:c});return}
 if(h.esp==="pureza"){P.estados={};P.mods.push({id:"Pureza",t:h.v,inmune:1});log(`${h.nombre}: quedas limpio e inmune a los estados.`);return}
 if(h.esp==="forma"){P.escudo={v:Math.round(h.v*magiaDe(P)/20),t:4};P.mods.push({id:"Piel de bestia",t:4,basico:h.v-5});log("Te transformas en bestia.");return}
 if(h.esp==="calmar"){if(!FICHA[obj.esp].animal){log(`${obj.nombre} no es un animal: Calmar no funciona.`);return}
  if(rnd()*100<Math.min(95,h.v*2*P.a.car/(P.a.car+obj.a.vol))){obj.fuera="calmado";log(`${obj.nombre} se calma y se aleja.`)}else log(`${obj.nombre} no se calma.`);return}
 if(h.cura){(h.grupo?(C.bando||[P]).filter(c=>c.vida>0):[P]).forEach(c=>curar(C,c,h.cura,log,h.nombre,P));return}
 if(h.escudo&&h.grupo){const v=Math.round(h.escudo*(h.atr?P.a[h.atr]:magiaDe(P))/20),l=(C.bando||[P]).filter(c=>c.vida>0);l.forEach(c=>c.escudo={v,t:3});log(`${h.nombre}: un escudo de ${v} ${l.length>1?"protege a todo el grupo":"te protege"}.`,{a:P,mejora:1});return}
 if(h.escudo){P.escudo={v:Math.round(h.escudo*(h.atr?P.a[h.atr]:magiaDe(P))/20),t:3};log(`${h.nombre}: un escudo de ${P.escudo.v} te protege.`,{a:P,mejora:1});return}
 if(h.regen){P.mods=P.mods.filter(m=>m.id!=="Regeneración");P.mods.push({id:"Regeneración",t:3,regen:h.regen*magiaDe(P)/20});log(`${h.nombre}: te regeneras.`,{a:P,mejora:1});return}
 if(h.mej){const l=h.grupo?(C.bando||[P]).filter(c=>c.vida>0):[P];l.forEach(c=>{c.mods=c.mods.filter(m=>m.id!==h.mej.id);c.mods.push({...h.mej})});log(`Usas ${h.nombre}${l.length>1?": protege a todo el grupo":""}.`,{a:P,mejora:1});return}
 const v=apoyo(P)*(h.apoyo||1),refuerza=(id,k)=>(h.grupo?(C.bando||[P]).filter(c=>c.vida>0):[P]).forEach(c=>{c.mods=c.mods.filter(m=>m.id!==id);c.mods.push({id,t:h.apoyoT,[k]:v})});
 if(h.presteza)refuerza("Presteza","vel");if(h.anima)refuerza("Ánimo","hace");if(h.protege)refuerza("Protección","def");
 if(h.anima||h.protege){log(`${h.nombre}: ${[h.anima&&"Ánimo",h.protege&&"Protección",h.presteza&&"Presteza"].filter(Boolean).join(" y ")}${h.grupo&&(C.bando||[]).length>1?" para todo el grupo":""} (+${Math.round(v)} %).`,{a:P,mejora:1});if(!h.est)return}
 const objetivos=h.todos?en:[obj];
 for(const o of objetivos){if(o.vida<=0)continue;
  if(h.p){let extra={};if(h.esp==="furtivo"&&(ritmo(P)>ritmo(o)||Object.keys(o.estados).length))extra.critSeguro=1;if(h.esp==="mortal"&&o.vida<o.vidaMax*.3)extra.mult=2;
   let total=0;for(let g=0;g<(h.golpes||1)&&o.vida>0;g++)total+=golpe(C,P,o,h,atr,tipo,log,rnd,extra);
   if(h.esp==="palma")(C.diferido=C.diferido||[]).push({obj:o,p:h.p,t:tipo,de:P});
   if(h.est&&o.vida>0&&total>0)ponerEstado(C,P,o,h.est[0],h.est[1],atr,log,rnd,h.est[2])}
  else if(h.est)ponerEstado(C,P,o,h.est[0],h.est[1],atr,log,rnd,h.est[2])}
 P.mods=P.mods.filter(m=>!(m.id==="Escondido"))}
// Talento «Cortadones»: una vez por turno, 30 % de cortar el hechizo (cualquier habilidad de un enemigo que ataca con Magia). C.bando = todo el grupo.
function cortaHechizo(C,m,h,log,rnd){if(!MAGICOS.has(m.ataca))return false;
 for(const G of C.bando||[C.pj]){if(G.talento!=="Cortadones"||G.vida<=0||G.cortado||G.estados.Aturdido||G.estados["Sueño"])continue;G.cortado=1;
  if(rnd()<.3){log(`${G.nombre} interrumpe ${h.nombre} de ${m.nombre} (Cortadones).`,{a:G,mejora:1});return true}}return false}
function accionMonstruo(C,m,log,rnd){const F=FICHA[m.esp],P=C.pj;
 if(F.huye&&m.vida<m.vidaMax*F.huye&&rnd()<.5){m.fuera="huyó";log(`${m.nombre} huye despavorido.`);return}
 if(F.grito&&!m.grito&&m.vida<m.vidaMax*.5){m.grito=1;const n=[crearMonstruo("trasgo"),crearMonstruo("trasgo")];C.enem.push(...n);log(`${m.nombre} lanza su grito de banda: ¡llegan 2 rapiñeros!`);C.nuevos=1;return}
 if(m.estados.Confusión&&rnd()<.3){log(`${m.nombre}, confundido, se golpea a sí mismo.`);golpe(C,m,m,{p:10,nombre:"golpe torpe",nofalla:1},m.ataca,m.base,log,rnd);return}
 const h=rnd()<.5||m.estados.Provocado?{nombre:"Ataque",p:10,t:m.base}:F.habs[rnd()*F.habs.length|0];
 if(C.bestVisto)C.bestVisto(m,h);if(h.nombre!=="Ataque"&&cortaHechizo(C,m,h,log,rnd))return;log=conFx(log,fxMon(h,m.esp),m);
 if(h.aullido){vivos(C.enem).filter(o=>o.esp===m.esp).forEach(o=>{o.mods=o.mods.filter(x=>x.id!=="Ánimo");o.mods.push({id:"Ánimo",t:3,hace:apoyo(o)})});log(`${m.nombre} aúlla: la manada se anima.`,{a:m,mejora:1});return}
 if(h.p){const d=golpe(C,m,P,h,m.ataca,h.t||m.base,log,rnd);if(h.est&&d>0&&P.vida>0)ponerEstado(C,m,P,h.est[0],h.est[1],m.ataca,log,rnd)}
 else if(h.est)ponerEstado(C,m,P,h.est[0],h.est[1],m.ataca,log,rnd)}

// ---------- objetos y precios (Doc Parte 3) ----------
const OBJ={
 pocion_menor:{nombre:"Tisana de Sauce",icono:"pocion",precio:10,vida:25,d:"Cura 25 de Vida"},
 pocion:{nombre:"Elixir de Sauce",icono:"pocion",precio:30,vida:60,d:"Cura 60 de Vida"},
 tonico_mana_menor:{nombre:"Rocío del Don menor",icono:"tonico_mana",precio:15,mana:15,d:"Recupera 15 de Maná"},
 tonico_mana:{nombre:"Rocío del Don",icono:"tonico_mana",precio:45,mana:35,d:"Recupera 35 de Maná"},
 tonico_ene_menor:{nombre:"Caldo de Fragua menor",icono:"tonico_ene",precio:15,ene:15,d:"Recupera 15 de Energía"},
 tonico_ene:{nombre:"Caldo de Fragua",icono:"tonico_ene",precio:45,ene:35,d:"Recupera 35 de Energía"},
 antidoto:{nombre:"Cataplasma de ruda",icono:"antidoto",precio:10,quita:["Veneno"],d:"Quita Veneno"},
 vendas:{nombre:"Vendas",icono:"vendas",precio:10,quita:["Sangrado"],d:"Quita Sangrado"},
 unguento:{nombre:"Ungüento de Ysolde",icono:"antidoto",precio:15,quita:["Quemadura"],d:"Quita Quemadura"},
 agua_bendita:{nombre:"Agua de la Llama",icono:"tonico_mana",precio:30,quita:["Miedo","Confusión"],d:"Quita Miedo y Confusión"},
 racion:{nombre:"Hogaza de camino",icono:"racion",precio:4,eneP:.2,d:"+20 % de Energía"},
 empanada:{nombre:"Empanada de jabalí",icono:"racion",precio:12,vida:30,eneP:.25,d:"Cura 30 de Vida y +25 % de Energía"}};
// Los peces llevan su peso (kg): cada uno es un objeto aparte, no se apila, y da según lo que pese (pesca.js).
const claveObj=i=>i.kg!==undefined?i.id+"@"+i.kg:i.id;
const objDe=it=>it.kg!==undefined&&typeof pezObj==="function"?pezObj(it):OBJ[it.id];
const consumible=(id,n=1)=>({id,nombre:OBJ[id].nombre,tipo:OBJ[id].icono,n});
function usarObjeto(C,id,log,kg){const P=C.pj,inv=C.inv,it=inv.find(i=>i.id===id&&i.kg===kg);if(!it)return;const o=objDe(it);
 if(--it.n<=0)inv.splice(inv.indexOf(it),1);
 const partes=[];if(o.vida){let h=Math.round(o.vida*(1+(P.sauceT&&P.sauceT.cuenco||0)));if(P.estados.Veneno)h=Math.round(h/2);delete P.estados.Sangrado;h=Math.min(h,P.vidaMax-P.vida);P.vida+=h;partes.push(`+${h} Vida`);log(`Bebes ${o.nombre}: +${h} de Vida.`,{a:P,cura:h});return}
 if(o.mana){const h=Math.min(o.mana,P.manaMax-P.mana);P.mana+=h;partes.push(`+${h} Maná`)}
 if(o.ene||o.eneP){const h=Math.min(o.ene||Math.round(P.eneMax*o.eneP*(P.talento==="Buen Descanso"?2:1)),P.eneMax-P.ene);P.ene+=h;partes.push(`+${h} Energía`)}
 if(o.quita){o.quita.forEach(k=>delete P.estados[k]);partes.push("quita "+o.quita.join(" y "))}
 log(`Usas ${o.nombre}: ${partes.join(", ")}.`,{a:P,mejora:1})}
const precioEquipo=(r,n)=>Math.round({"Común":3,"Poco común":6,"Raro":20,"Épico":60,"Legendario":200}[r]*V(n)*(n+19)/20);
function valor(it){if(it.valor)return it.valor;if(it.id&&OBJ[it.id])return OBJ[it.id].precio;if(it.ranura)return Math.max(1,Math.round(precioEquipo(it.rareza,it.nivel)*(PRECIO_TIPO[it.tipo]||1)*(it.valorF||1)));return 1}
const PRECIO_TIPO={casco:.4,guantes:.4,botas:.4}; // las piezas pequeñas protegen menos y cuestan menos
const precioVenta=it=>Math.max(1,Math.floor(valor(it)/2));
const MAT_F=[.5,1.5,5];
function material(esp,k,n=1){const F=FICHA[esp],m=k==="extra"?F.extra:F.mat[k],N=ESPECIES[esp].nivel;return{id:m[0],nombre:m[1],tipo:m[2],n,material:1,valor:Math.max(1,Math.round(MAT_F[k==="extra"?0:k]*V(N))),rareza:["Común","Poco común","Raro"][k==="extra"?0:k]}}
// Suerte y Velocidad favorecen el botín poco común y raro: +0,3 % por punto de Suerte y +0,15 % por punto de Velocidad, tope +25 % (N14). En grupo cuenta la media.
// Suerte al forjar y al pescar (Alvaro, 25-12): puntos porcentuales extra para la rareza, Suerte ÷ 10 y como mucho 5.
// Legendario = min(20, mérito) + este extra, y solo si el mérito es mayor que 0: nunca está garantizado.
const bonoSuerte=pj=>Math.min(5,atrFinal(pj,"sue")/10);
let BONO_BOTIN=0;
const bonoBotin=l=>BONO_BOTIN=Math.min(.25,l.reduce((s,c)=>s+c.a.sue*.003+c.a.vel*.0015,0)/l.length);
// Botín de un monstruo derrotado (tabla de la Parte 3).
function botin(m,rnd=Math.random){const S=ESPECIES[m.esp],F=FICHA[m.esp],r=S.rango,N=m.vez?m.N:S.nivel,out=[];let cobre=0;const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
 const nCom={esbirro:rnd()<.6?1:0,normal:ri(1,3),elite:ri(2,4),jefe:ri(4,6)}[r];
 if(F.mat[0]&&nCom)out.push(material(m.esp,0,F.humano?Math.max(r==="jefe"?4:1,nCom>>1):nCom)); // un jefe humano da al menos 4: lo que pide como mucho su pieza
 if(F.extra&&nCom)out.push(material(m.esp,"extra",ri(1,2)));
 if(F.mat[1]&&rnd()<{esbirro:.08,normal:.25,elite:.5,jefe:1}[r]*(1+BONO_BOTIN))out.push(material(m.esp,1));
 if(F.mat[2]&&rnd()<{esbirro:.01,normal:.03,elite:.15,jefe:1}[r]*(1+BONO_BOTIN))out.push(material(m.esp,2));
 if(F.humano)cobre=Math.round((.5+rnd())*V(N)*RANGO[r][2]);
 if(m.esp==="grukk"&&!m.vez){out.push({nombre:"Hacha de Grukk",ranura:"arma",tipo:"hacha",rareza:"Poco común",nivel:4,atr:"fue",prueba:"grukk"},{nombre:"Ojo de vidrio",ranura:"cuello",tipo:"amuleto",rareza:"Raro",nivel:4,atr:"per",prueba:"grukk"})}
 else if(m.esp==="grukk"||r==="normal"&&rnd()<.02*(1+BONO_BOTIN))out.push(piezaSuelta(N,rnd)); // el relevo de Grukk no lleva su hacha
 return{items:out,cobre}}
// quiero (Set de objetos que pide un encargo y aún te faltan): esos caen mucho más a menudo mientras los necesites.
const BOTIN_PEDIDO={esbirro:.35,normal:.5,elite:.7,jefe:1};
function botinPedido(b,m,quiero,rnd=Math.random){const F=FICHA[m.esp];if(quiero&&quiero.size)for(const k of["extra",0,1,2]){const q=k==="extra"?F.extra:F.mat[k];
 if(q&&quiero.has(q[0])&&!b.items.some(i=>i.id===q[0])&&rnd()<BOTIN_PEDIDO[ESPECIES[m.esp].rango])b.items.push(material(m.esp,k))}return b}

// ---------- niveles y muerte (Doc Parte 1) ----------
const PUNTOS_NIVEL=5; // puntos de atributo que se reparten a mano por nivel (antes 2)
// Además de lo clave (+1 cada nivel), todo lo demás sube a su ritmo: el atributo con el que pega, si no es clave, cada 2 niveles; el resto cada 3, repartidos para que cada nivel suban varios.
const CRECE_ATACA=2,CRECE_RESTO=3;
const subeSolo=(clase,n)=>{const C=CLASES[clase];return ATR.filter(k=>!C.clave.includes(k)).filter((k,i)=>k===C.ataca?n%CRECE_ATACA===0:(n+i)%CRECE_RESTO===0)};
// pj.crecido = último nivel que ya recibió esa subida. Las partidas anteriores reciben de una vez la de todos los niveles alcanzados.
function crecer(pj){const tope=Math.max(pj.nivelMax||0,pj.nivel);for(let n=(pj.crecido||1)+1;n<=tope;n++)subeSolo(pj.clase,n).forEach(k=>pj.atr[k]++);pj.crecido=tope}
function ganarXP(pj,x){pj.xp+=x;let sube=0;const vivo=pj.vida>0;pj.nivelMax=Math.max(pj.nivelMax||0,pj.nivel);while(pj.nivel<100&&pj.xp>=xpSubir(pj.nivel)){pj.xp-=xpSubir(pj.nivel);const r0=recursos(pj);pj.nivel++;
  if(pj.nivel>pj.nivelMax){pj.nivelMax=pj.nivel;CLASES[pj.clase].clave.forEach(k=>pj.atr[k]++);pj.libres+=PUNTOS_NIVEL;pj.puntosHab+=2;crecer(pj)} // solo el primer paso por un nivel da puntos y mejora atributos (además, el jugador reparte los suyos); volver a subir tras morir no da nada
  sube++;
  const r1=recursos(pj);pj.vida+=r1.vida-r0.vida;pj.mana+=r1.mana-r0.mana;pj.energia+=r1.energia-r0.energia}
 // Al subir se recupera la mitad del máximo de vida, maná y energía, sin pasarse (una vez aunque suban varios niveles de golpe). Quien está caído no se levanta.
 if(sube&&vivo){const r=recursos(pj);for(const k of["vida","mana","energia"])pj[k]=Math.max(pj[k],Math.min(r[k],pj[k]+Math.ceil(r[k]/2)))}
 return sube}
function ponerLibre(pj,k){if(pj.libres<1)return;pj.libres--;pj.atr[k]++;pj.gastados.push(k)}
// Cae: pierde el 50 % de la experiencia máxima del nivel en el que está (nivel 1: 5 de 10) y el 10 % del oro.
// Si no tiene tanta experiencia, lo que falta se le descuenta del nivel anterior: baja de nivel y queda con esa deuda por recuperar
// (nivel 3 con 5 XP pierde 18 → baja a nivel 2 con 22−13 = 9 XP). Nunca baja del nivel 1 ni queda en negativo.
// Conserva atributos y puntos; al volver a subir por niveles que ya había alcanzado no gana puntos nuevos (solo al pasar su nivel más alto, pj.nivelMax).
// Lo que exige más nivel del que tiene se desequipa y pasa a la bolsa.
function retirarSobreNivel(pj){const fuera=[],antes=conReqCumplido(pj);for(const k of Object.keys(pj.equipo)){const it=pj.equipo[k];if(it&&it.nivel>pj.nivel){pj.inventario.push(it);delete pj.equipo[k];fuera.push(it.nombre)}}return soltarSinReq(pj,antes,fuera)}
function morir(pj){const perdido=Math.floor(pj.cobre*.1);pj.cobre-=perdido;pj.nivelMax=Math.max(pj.nivelMax||0,pj.nivel);
 const nivelAntes=pj.nivel,deuda=Math.floor(xpSubir(pj.nivel)/2);let xp=pj.xp-deuda;
 while(xp<0&&pj.nivel>1){pj.nivel--;xp+=xpSubir(pj.nivel)}
 pj.xpPerdida=deuda+Math.min(0,xp);pj.xp=Math.max(0,xp);pj.nivelesPerdidos=nivelAntes-pj.nivel;pj.sinEquipo=retirarSobreNivel(pj);
 const r=recursos(pj);pj.vida=Math.max(1,Math.round(r.vida*.25));pj.mana=Math.min(pj.mana,r.mana);pj.energia=Math.min(pj.energia,r.energia);return perdido}

// ---------- tiendas, servicios y misiones (Doc Parte 3) ----------
const NOMBRE_PIEZA={espada:["Espada corta","Espada de hierro","Espada larga","Espada de acero","Espada de duelo"],hacha:["Hacha de mano","Hacha de hierro","Hacha de guerra","Hacha de acero","Hacha de verdugo"],maza:["Maza","Maza de hierro","Maza de pinchos","Maza de acero","Martillo de guerra"],lanza:["Lanza","Lanza de hierro","Partesana","Lanza de acero","Alabarda"],daga:["Daga","Daga de hierro","Puñal fino","Daga de acero","Estilete"],
 arco:["Arco corto","Arco de tejo","Arco largo","Arco recurvo","Arco de guerra"],baculo:["Báculo de fresno","Báculo de roble","Báculo rúnico","Báculo de ébano","Báculo de los sabios"],tela:["Túnica","Túnica de lana","Túnica bordada","Túnica de seda","Túnica de ceremonia"],cuero:["Jubón de cuero","Cuero tachonado","Cuero endurecido","Cuero hervido","Cuero de cazador mayor"],malla:["Cota de malla","Cota de anillas","Cota de escamas","Coraza de láminas","Coraza de placas"],
 redondo:["Escudo redondo","Escudo reforzado","Escudo de roble y hierro","Rodela de acero","Rodela de guardia"],cometa:["Escudo de cometa","Cometa de hierro","Cometa templada","Escudo de acero","Pavés de asedio"],amuleto:["Amuleto de hueso","Amuleto de cobre","Amuleto de plata","Amuleto de oro","Amuleto de ébano"],anillo:["Anillo de hueso","Anillo de cobre","Anillo de plata","Anillo de oro","Anillo de ébano"],
 casco:["Casquete de cuero","Casco de hierro","Casco reforzado","Casco de acero","Casco de guardia"],guantes:["Guantes de cuero","Guantes tachonados","Guantes reforzados","Guantes de acero","Guantes de guardia"],botas:["Botas de cuero","Botas tachonadas","Botas reforzadas","Botas de acero","Botas de guardia"]};
const RANURA_FIJA={amuleto:"cuello",anillo:"anillo",casco:"cabeza",guantes:"manos",botas:"pies"};
const RANURA_DE=t=>["cuero","malla","tela"].includes(t)?"cuerpo":["redondo","cometa"].includes(t)?"secundaria":RANURA_FIJA[t]||"arma";
// La estadística que da un arma depende del arma, no de la clase de quien la lleva (espada, hacha, maza y lanza: Fuerza; daga y arco: Destreza; báculo: Magia).
const ATR_ARMA={espada:"fue",hacha:"fue",maza:"fue",lanza:"fue",daga:"des",arco:"des",baculo:"mag"};
function corregirArmas(pj){[...Object.values(pj.equipo||{}),...(pj.inventario||[])].forEach(it=>{if(it&&it.ranura==="arma"&&ATR_ARMA[it.tipo]){it.atr=ATR_ARMA[it.tipo];it.dosManos=esDosManos(it)}
 if(it&&it.ranura==="secundaria"&&!it.atr)it.atr="dff"})} // también arregla las armas de partidas ya empezadas, y el escudo inicial, que no daba defensa
// Monjes de partidas anteriores con un arma o un escudo puestos: vuelve a la bolsa (aunque esté llena, para no perderla) y pelean con los puños.
function soltarArmas(pj){if(pj.clase!=="monje"||!pj.equipo)return;for(const r of["arma","secundaria"]){const it=pj.equipo[r];if(!armaVetada(pj,it))continue;delete pj.equipo[r];
  const i=r==="arma"?pj.inventario.findIndex(x=>x.ranura==="arma"&&x.tipo==="no"):-1;if(i>=0)pj.equipo.arma=pj.inventario.splice(i,1)[0];pj.inventario.push(it);pj.avisoPunos=1}}
// estilo = id de ESTILOS (estilos.js); sin él, la pieza clásica de siempre.
function pieza(tipo,nivel,rareza,atrArma,estilo){const ran=RANURA_DE(tipo),es=estiloDe({estilo}),l=NOMBRE_PIEZA[tipo],i=Math.min(l.length-1,nivel>=38?4:nivel>=23?3:nivel>=5?2:nivel>=3?1:0);
 return{nombre:(es?es.nombre:l[i])+(rareza==="Poco común"&&ran!=="cuello"&&["espada","hacha","maza","lanza","daga","malla","redondo","cometa"].includes(tipo)?ALDEA.sello:""),ranura:ran,tipo,rareza,nivel,
  atr:es&&es.atr||(ran==="arma"?(ATR_ARMA[tipo]||atrArma):ran==="cuello"||ran==="anillo"?"dfm":"dff"),dosManos:ran==="arma"&&esDosManos({tipo,estilo}),...(es?{estilo}:{})}}
// ---------- historias de los NPC: pasos que se abren según lo que haces, sin IA ----------
// Cada paso (beat) pertenece a un NPC y se abre cuando se cumple su condición (confianza, encargos hechos, monstruos derrotados, días, pasos anteriores).
// Puede ser una escena con decisiones, un encargo directo o un cambio en el pueblo. Con busca:true el NPC te busca; si no, te lo ofrece al hablarle.
// Todo sale del estado de la partida: no usa IA. Las decisiones dejan marcas (flags) que abren o cierran pasos posteriores.
var histMundo=()=>false; // lo reemplaza el juego: ¿ya cambió esto en el pueblo?
const HIST={pausa:1,esperaNpc:2,maxPend:2,pausaMin:60,esperaMin:240,maxEnc:5,encGana:3,pendGana:1}; // maxEnc: encargos de la gente a la vez; los ganados (encargos.js) dejan de abrirse con encGana en marcha o pendGana sin escuchar, para que las historias siempre quepan. // pausa y esperaNpc en días; las historias que ya tocan por nivel solo esperan pausaMin y esperaMin (minutos de juego)
// Ritmo de las historias: cuando el grupo llega al nivel que la ficha de la aldea da a una historia, deja de esperar días, hace falta una sola baja donde pedía varias
// y basta con cerca de la mitad de la confianza (nunca con alguien a quien le caes mal). Lo que cuenta la historia (jefe vencido, pista hallada, encargo cumplido) se sigue exigiendo.
const RITMO=juntarAldeas("ritmo"),tocaPorNivel=(b,S)=>S.grupo>=(RITMO[b.id]||Infinity);
const estadoRelajado=S=>({...S,dia:Infinity,etapa:Infinity,rel:id=>{const r=S.rel(id);return r<0?r:1+2*r},mat:e=>S.mat(e)?Infinity:0});
// Explorar también abre historias (ALDEA.explora, explorar.js): con una pista hallada o la zona pisada no se pide confianza, salvo que le caigas mal.
const tocaPorExplorar=(b,S)=>(EXPLORA[b.id]||[]).some(k=>k.startsWith("mapa:")?!!(S.fue&&S.fue(k.slice(5))):!!(S.flags[k]||S.flags["hallo_"+k]));
const estadoExplorado=S=>({...estadoRelajado(S),rel:id=>S.rel(id)<0?S.rel(id):Infinity});
const historiaLista=(b,S)=>{try{return!!b.c(S)&&!(b.dia&&S.dia<b.dia)||tocaPorExplorar(b,S)&&!!b.c(estadoExplorado(S))||tocaPorNivel(b,S)&&!!b.c(estadoRelajado(S))}catch(e){return false}};
const MUNDO={empanadas:"Fenna vende empanadas de jabalí en el Horno y Despensa Trigal.",herreria_7:"Brokk ofrece piezas más finas en la herrería (nivel 7).",ysolde_remedio:"Madre Ysolde te da su remedio de la Llama una vez al día, sin cobrar.",gremio_secreto:"Hagen y tú compartís el secreto de la Mina Honda."};
const MUNDO_SALUDO=[
 ["empanadas","fenna","—¡Ay, la que salvó a mi Nilo! Pasa, que acabo de sacar las empanadas de jabalí."],
 ["tobias_prestamo","tobias","—¡Mi acreedor favorito! Hoy el guiso va casi por la casa… casi."],
 ["hagen_perdon","hagen","—Tú. Siéntate si quieres. Hoy la rodilla duele menos."],
 ["corvin_pacto","corvin","—Mi socio más listo. Pasa: los números sonríen cuando apareces."],
 ["corvin_rechazo","corvin","—Ah, la conciencia del pueblo. Mira lo que hay, y sin rencores."],
 ["ysolde_remedio","ysolde","—Que la Llama Quieta te guarde. Si vienes herido, no me pidas permiso."],
 ["herreria_7","brokk","—Hmpf. Mira esas piezas: el acero no miente, y esta tanda tampoco."],
 ["pip_junto","pip","—¡Dijiste que iríamos juntos! Yo ya estoy listo. Casi."],
 ["varo_plaza","varo","—Ayer en la plaza nadie cruzó la calle al verme. Fue… raro. Bueno."],
 ["urga_deuda","urga","—Si algún día vienen por mí, ya sé a quién avisar."]];
// c: condición sobre el estado S. req: pasos anteriores. flag: marca exigida. dia: día mínimo. busca: el NPC te busca. usaEnc: necesita sitio para un encargo.
// esc: nodos de la escena; cada opción es [texto, efectos, siguienteNodo]; un nodo con fin:1 cierra. Efectos: rel[[npc,±,recuerdo]], flag, oro, dar[obj,n], enc{…}, mundo, evento, si(S) para mostrar la opción.
const HISTORIAS=[
 {id:"nilo_ojos",npc:"nilo",arco:"granja",busca:1,usaEnc:1,tema:"Nilo quiere contarte algo",aviso:"Nilo, el granjero de los Llanos, quiere hablarte a solas.",
  c:S=>S.hechas.includes("ratas")&&S.rel("nilo")>=0,
  esc:{inicio:{dice:"Gracias por lo de las ratas. Eso ya no me quita el sueño… lo otro sí. Hay animales en mis campos con los ojos grises. No huyen. No tienen miedo. Ni a Fenna se lo he dicho.",accion:"Nilo mira el trigal y baja la voz.",gesto:"nervioso",
    op:[["Cuéntame más: voy a ayudarte",{rel:[["nilo",2,"Prometió ayudarle con los animales de ojos grises"]],flag:"nilo_acepto",enc:{meta:"cazar",especie:"jabali",cantidad:3,K:1,titulo:"Ojos grises en el lindero",objetivo:"Nilo ha visto animales de ojos grises en el lindero norte de sus campos. Abate 3 jabalíes cornudos y vuelve a contárselo."}},"si"],
     ["Díselo a Hagen: el gremio sabrá qué hacer",{rel:[["nilo",1,"Le aconsejó avisar al gremio de los animales grises"]],flag:"nilo_aviso"},"gremio"],
     ["No es asunto mío",{rel:[["nilo",-1,"Le dio la espalda cuando pidió ayuda"]],flag:"nilo_rechazo"},"no"]]},
   si:{dice:"Rondan el lindero norte. Si ves alguno con esos ojos, acaba con él. Te pagaré lo que pueda, y Fenna te guardará pan.",gesto:"asiente",fin:1},
   gremio:{dice:"Hagen… sí, él sabría. Pero no sé si me creerá. Lo pensaré, gracias.",gesto:"pensativo",fin:1},
   no:{dice:"Claro. Perdona que te lo pidiera.",gesto:"triste",fin:1}}},
 {id:"fenna_empanadas",npc:"fenna",arco:"granja",busca:1,req:["nilo_ojos"],flag:"nilo_ojos_ok",tema:"Fenna te espera con algo caliente",aviso:"Fenna te busca: Nilo le contó lo de los campos.",
  c:S=>true,
  esc:{inicio:{dice:"Me lo contó todo, criatura. Lo de los ojos grises, lo de los jabalíes. Y yo sin enterarme. Déjame darte las gracias como sé: con el horno.",accion:"Fenna te pone en las manos un paquete que huele a masa y jabalí.",gesto:"sonrie",
    op:[["Acepto encantado",{rel:[["fenna",2,"Le agradeció que ayudara a Nilo con los campos"]],dar:["empanada",2],mundo:"empanadas"},"fin"],
     ["No hace falta, Fenna",{rel:[["fenna",1,"Rechazó el pago por ayudar a Nilo"]],mundo:"empanadas"},"fin"]]},
   fin:{dice:"Desde hoy en el horno habrá empanadas de jabalí. Y a ti, la primera. Y no me discutas.",gesto:"rie",fin:1}}},
 {id:"pip_miedo",npc:"pip",arco:"rito",busca:1,tema:"Pip parece asustado",aviso:"Pip te hace señas desde lejos: parece preocupado.",
  c:S=>S.combates>=3&&S.dia>=2,
  esc:{inicio:{dice:"Te vi volver de los Llanos con la ropa rota. Yo… yo todavía no he peleado con nada. Mamá cree que me quedaré con el horno, y a veces pienso que tiene razón. ¿Tú tuviste miedo?",accion:"Pip retuerce el borde de la camisa.",gesto:"nervioso",
    op:[["Mucho. Y seguí adelante",{rel:[["pip",2,"Le confesó que también tuvo miedo"]],flag:"pip_animo"},"animo"],
     ["Vamos juntos la próxima vez",{rel:[["pip",3,"Prometió ir con él la próxima vez"]],flag:"pip_junto"},"junto"],
     ["Quédate en el pueblo, es lo seguro",{rel:[["pip",-1,"Le dijo que mejor se quedara en el pueblo"]],flag:"pip_atras"},"atras"]]},
   animo:{dice:"¿De verdad? Entonces quizá no soy tan cobarde. Gracias por decírmelo.",gesto:"sonrie",fin:1},
   junto:{dice:"¡Dijiste que iríamos juntos! No lo olvides. Voy a practicar con la honda.",gesto:"rie",fin:1},
   atras:{dice:"Sí… quizá. Es lo que dice mamá también.",gesto:"triste",fin:1}}},
 {id:"teo_derrumbe",npc:"teo",arco:"derrumbe",busca:1,tema:"Teo busca respuestas",aviso:"Teo te espera: quiere preguntarte algo sobre el Derrumbe.",
  c:S=>S.dia>=12&&S.rel("teo")>=1,
  esc:{inicio:{dice:"Mi padre perdió la pierna en el Derrumbe y mi tío no habla de eso. Tú hablas con todos. ¿Sabes algo? Quiero saber qué pasó de verdad.",accion:"Teo cruza los brazos, terco.",gesto:"serio",
    op:[["Prometo averiguarlo",{rel:[["teo",2,"Prometió averiguar la verdad del Derrumbe"]],flag:"teo_promesa"},"promesa"],
     ["Pregúntaselo a Hagen",{rel:[["teo",0,"Le dijo que preguntara a su tío"]],flag:"teo_pregunta"},"pregunta"],
     ["Déjalo, ya pasó",{rel:[["teo",-1,"Le dijo que dejara el pasado en paz"]],flag:"teo_olvida"},"olvida"]]},
   promesa:{dice:"Entonces cuenta con mi palabra a cambio. Si descubres algo, dímelo a mí primero.",gesto:"asiente",fin:1},
   pregunta:{dice:"Ya lo intenté. Se pone en pie y sale. Pero lo intentaré otra vez.",gesto:"pensativo",fin:1},
   olvida:{dice:"Eso dice todo el mundo. Por eso nadie sabe nada.",gesto:"enfadado",fin:1}}},
 {id:"varo_pueblo",npc:"varo",arco:"rito",tema:"Varo quiere decirte algo",
  c:S=>S.dia>=8&&S.rel("varo")>=1,
  esc:{inicio:{dice:"En el pueblo cruzan la calle cuando me ven. Dicen que los tiflin traen mala suerte. Madre Ysolde dice que con el tiempo cambiarán. Yo ya no sé si quiero esperar.",accion:"Varo mira el suelo del templo.",gesto:"triste",
    op:[["Te acompaño a la plaza",{rel:[["varo",3,"Lo acompañó a la plaza a la vista de todos"],["ysolde",1,"Acompañó a Varo a la plaza"]],flag:"varo_plaza"},"plaza"],
     ["Dales tiempo",{rel:[["varo",1,"Le aconsejó tener paciencia con el pueblo"]]},"tiempo"],
     ["Quizá tengan razones para temer",{rel:[["varo",-2,"Le dio la razón a quienes lo temen"]],flag:"varo_dolido"},"razon"]]},
   plaza:{dice:"…Gracias. Nadie había caminado a mi lado así. Hoy cruzaron la calle menos.",gesto:"sonrie",fin:1},
   tiempo:{dice:"Quizá. Pero cuesta tanto esperar.",gesto:"neutral",fin:1},
   razon:{dice:"Ya. Supongo que sí. Ve con cuidado.",gesto:"enfadado",fin:1}}},
 {id:"mirelle_capital",npc:"mirelle",arco:"rito",tema:"Mirelle te pide un favor",
  c:S=>S.nivel>=3&&S.rel("mirelle")>=1,
  esc:{inicio:{dice:"Cuando me vaya a Aurelia, necesitaré cartas de gente con nombre. Tú ya empiezas a tenerlo. ¿Me escribirías una recomendación? Sería tuya, sin trampas.",accion:"Mirelle se alisa el cabello, fingiendo que le da igual.",gesto:"serio",
    op:[["Te la escribo con gusto",{rel:[["mirelle",2,"Le escribió una carta de recomendación"]],flag:"mirelle_carta"},"carta"],
     ["Aquí también se puede hacer un nombre",{rel:[["mirelle",1,"Le sugirió buscar su fama en el valle"]],flag:"mirelle_valle"},"valle"],
     ["Primero demuéstrame que la mereces",{rel:[["mirelle",-1,"Le pidió pruebas antes de recomendarla"]]},"prueba"]]},
   carta:{dice:"Gracias. No es que lo necesite, pero… gracias.",gesto:"sonrie",fin:1},
   valle:{dice:"Aquí no pasa nada. Aunque quizá este año sí.",gesto:"pensativo",fin:1},
   prueba:{dice:"Qué poco generoso. Ya lo haré yo sola.",gesto:"enfadado",fin:1}}},
 {id:"lia_archivo",npc:"lia",arco:"derrumbe",tema:"Lía quiere decirte algo en voz baja",
  c:S=>S.gremio&&S.rel("lia")>=4&&S.hechas.length>=2,
  esc:{inicio:{dice:"Puedo guardar un secreto, pero este pesa. En el archivo del gremio hay un informe sellado del Derrumbe de 392. Lo leí. Hagen guió la expedición que rompió la cámara. Nadie lo sabe. ¿Qué hago?",accion:"Lía mira hacia la puerta y cierra el libro de cuentas.",gesto:"nervioso",
    op:[["Guárdalo, no es nuestro para contarlo",{rel:[["lia",2,"Le confió lo del informe y juró guardar el secreto"]],flag:"lia_secreto"},"secreto"],
     ["Habla con Hagen: se lo debes",{rel:[["lia",1,"Le aconsejó hablar con Hagen"]],flag:"lia_pregunta"},"hablar"],
     ["Deberían saberlo en el pueblo",{rel:[["lia",-2,"Quiso que el informe se hiciera público"]],flag:"lia_publico"},"publico"]]},
   secreto:{dice:"Gracias. Y gracias por no mirarme como si hubiera hecho algo malo. A veces la memoria perfecta es una carga.",gesto:"sonrie",fin:1},
   hablar:{dice:"Tienes razón, se lo diré a su cara. Pero necesito valor. Dame unos días.",gesto:"pensativo",fin:1},
   publico:{dice:"No lo sé… no quiero destruir a Hagen. Pero tampoco puedo mentirle al pueblo.",gesto:"triste",fin:1}}},
 {id:"hagen_prueba",npc:"hagen",arco:"gremio",usaEnc:1,tema:"Hagen tiene un trabajo para ti",
  c:S=>S.gremio&&S.nivel>=3&&S.hechas.includes("trasgos")&&S.rel("hagen")>=1,
  esc:{inicio:{dice:"Novato ya no. Tengo una cosa que mi rodilla no me deja hacer. Los rapiñeros siguen merodeando junto a la charca, y cada vez más. Seis. Si los dejas peor de lo que están, te debo una.",accion:"Hagen se apoya en el mostrador.",gesto:"serio",
    op:[["Cuenta conmigo",{rel:[["hagen",2,"Aceptó limpiar la charca de rapiñeros"]],enc:{meta:"cazar",especie:"trasgo",cantidad:6,K:2,titulo:"Limpiar la charca",objetivo:"Hagen quiere que dejes la charca del este sin rapiñeros: abate 6 y vuelve a verlo."}},"si"],
     ["Hoy no puedo",{rel:[["hagen",-1,"Rechazó el trabajo de la charca"]]},"no"]]},
   si:{dice:"Bien. Vuelve entero. Eso es parte del trabajo.",gesto:"asiente",fin:1},
   no:{dice:"Entendido. Cuando puedas.",gesto:"serio",fin:1}}},
 {id:"hagen_verdad",npc:"hagen",arco:"derrumbe",busca:1,req:["lia_archivo"],tema:"Hagen te espera en el gremio",aviso:"Hagen te manda llamar: quiere hablar contigo a solas.",
  c:S=>S.rel("hagen")>=4&&(S.flags.lia_secreto||S.flags.lia_pregunta||S.flags.lia_publico)&&S.dia>=15,
  esc:{inicio:{dice:"Lía habló conmigo. O tú. Da igual. Es cierto: yo guié la expedición que rompió la cámara. Mi hermana Ilse murió allí. Culpo a la mina porque si no, me culpo a mí. ¿Y tú? ¿Qué piensas?",accion:"Hagen se sienta con trabajo, la rodilla rígida.",gesto:"serio",
    op:[["No fue solo culpa tuya",{rel:[["hagen",3,"Le dijo que el Derrumbe no fue solo culpa suya"]],flag:"hagen_perdon",mundo:"gremio_secreto"},"perdon"],
     ["Debiste contarlo antes",{rel:[["hagen",1,"Le dijo que debió confesarlo antes"]],flag:"hagen_critica"},"critica"],
     ["Esto queda entre nosotros",{rel:[["hagen",2,"Juró guardar el secreto de la Mina Honda"]],flag:"hagen_pacto",mundo:"gremio_secreto"},"pacto"]]},
   perdon:{dice:"Me lo han dicho en misa y no valía nada. Dicho por ti, algo vale.",gesto:"asiente",fin:1},
   critica:{dice:"Sí. Tienes razón. Y no me gusta que la tengas.",gesto:"serio",fin:1},
   pacto:{dice:"Entonces somos dos los que cargamos con ello. Peor sería uno solo.",gesto:"asiente",fin:1}}},
 {id:"teo_verdad",npc:"teo",arco:"derrumbe",busca:1,req:["hagen_verdad","teo_derrumbe"],flag:"teo_promesa",tema:"Teo espera tu respuesta",aviso:"Teo te busca: ha oído que has hablado con su tío.",
  c:S=>true,
  esc:{inicio:{dice:"Dijiste que lo averiguarías. Hablaste con mi tío, ¿verdad? Lo veo en su cara. ¿Qué pasó en la mina?",accion:"Teo se planta delante de ti.",gesto:"serio",
    op:[["Te diré la verdad",{rel:[["teo",3,"Le contó la verdad sobre el Derrumbe"],["hagen",-1,"Contó su secreto a Teo"]],flag:"teo_sabe"},"verdad"],
     ["Que te lo cuente él cuando pueda",{rel:[["teo",1,"Le pidió que esperase a que Hagen hablara"],["hagen",1,"Respetó que él contara su historia"]],flag:"teo_espera"},"espera"]]},
   verdad:{dice:"…Entonces no fue la mina sola. Gracias por decírmelo. Me dolió, pero prefiero esto a no saber.",gesto:"triste",fin:1},
   espera:{dice:"Está bien. Esperaré. Pero que no sea mucho.",gesto:"pensativo",fin:1}}},
 {id:"tobias_deuda",npc:"tobias",arco:"taberna",usaEnc:1,tema:"Tobías anda agobiado",
  c:S=>S.dia>=10&&S.rel("tobias")>=1,
  esc:{inicio:{dice:"Te voy a contar la del tabernero que le debe trescientas piezas de oro a Corvin Merlán. No tiene gracia. Esta vez, ninguna. Si el Sauce Torcido cierra, Lía se lanza a las aventuras de lleno y yo me quedo sin nada.",accion:"Tobías limpia la misma jarra por tercera vez.",gesto:"triste",
    op:[["Toma, te presto algo (30 cobres)",{rel:[["tobias",3,"Le prestó 30 cobres para aguantar la deuda"]],oro:-30,flag:"tobias_prestamo"},"prestamo",S=>S.oro>=30],
     ["Te ayudo a llenar la taberna: carne de jabalí para el guiso",{rel:[["tobias",1,"Aceptó conseguirle carne para el guiso"]],enc:{meta:"entregar",material:"carne_jabali",cantidad:3,K:1,titulo:"Carne para el Sauce Torcido",objetivo:"Tobías quiere preparar un guiso grande para atraer clientes. Trae 3 piezas de carne de jabalí."}},"carne"],
     ["Lo siento, no puedo",{rel:[["tobias",0,"No pudo ayudarle con la deuda"]]},"no"]]},
   prestamo:{dice:"…No puedo ni mirarte. Te lo devuelvo con intereses de guiso, que lo sepas.",gesto:"sonrie",fin:1},
   carne:{dice:"Con eso sí hago una noche de las buenas. Gracias, de verdad.",gesto:"asiente",fin:1},
   no:{dice:"No pasa nada. Ya inventaré una historia para el banquero.",gesto:"triste",fin:1}}},
 {id:"corvin_oferta",npc:"corvin",arco:"mina",busca:1,tema:"Corvin tiene una propuesta",aviso:"Corvin Merlán te hace llamar: tiene una propuesta de negocios.",
  c:S=>S.etapa>=2&&S.rel("corvin")>=0,
  esc:{inicio:{dice:"El pueblo está dividido sobre la mina. Una voz con peso, como la tuya, inclinaría la balanza. Sesenta cobres por hablar bien de la reapertura. Sin letra pequeña. Bueno, con muy poca.",accion:"Corvin deja una bolsa sobre el mostrador con una sonrisa cortés.",gesto:"sonrie",
    op:[["Acepto",{rel:[["corvin",2,"Aceptó apoyar la reapertura de la mina"],["tobias",-1,"Se puso del lado de Corvin"],["hagen",-1,"Apoyó reabrir la Mina Honda"]],oro:60,flag:"corvin_pacto"},"acepto"],
     ["Primero quiero ver esa mina",{rel:[["corvin",1,"Pidió ver la Mina Honda antes de decidir"]],flag:"corvin_visita"},"visita"],
     ["No pienso ayudarte con eso",{rel:[["corvin",-1,"Rechazó apoyar la mina"],["hagen",1,"Se negó a apoyar la reapertura"]],flag:"corvin_rechazo"},"rechazo"]]},
   acepto:{dice:"Un placer hacer negocios. Y recuerda: yo no soy el enemigo.",gesto:"sonrie",fin:1},
   visita:{dice:"Prudente. Lo arreglaremos cuando quieras. Pero no tardes: la casa Merlán no espera.",gesto:"pensativo",fin:1},
   rechazo:{dice:"Es una pena. Pero admiro a quien no se vende barato.",gesto:"serio",fin:1}}},
 {id:"ysolde_fiebre",npc:"ysolde",arco:"templo",busca:1,usaEnc:1,tema:"Madre Ysolde necesita muestras",aviso:"Madre Ysolde te manda llamar: tiene una petición delicada.",
  c:S=>(S.etapa>=3||S.mat("lobo")>=6)&&S.rel("ysolde")>=1,
  esc:{inicio:{dice:"Hace tres años que trato una fiebre gris que deja ceniza en la piel. Mis rezos no bastan. Necesito colmillos de lobo de pradera para estudiar la sangre. ¿Me los traerías?",accion:"Ysolde aprieta entre los dedos el colgante de Aurel.",gesto:"serio",
    op:[["Cuenta con ellos",{rel:[["ysolde",2,"Aceptó traer muestras para estudiar la fiebre gris"]],enc:{meta:"entregar",material:"colmillo_lobo",cantidad:4,K:2,titulo:"Muestras para Madre Ysolde",objetivo:"Madre Ysolde quiere estudiar la fiebre gris: trae 4 colmillos de lobo de pradera."}},"si"],
     ["Ahora estoy ocupado",{rel:[["ysolde",0,"Pospuso la petición de las muestras"]]},"no"]]},
   si:{dice:"Que la Llama Quieta te cuide. Y no toques la sangre con las manos desnudas.",gesto:"asiente",fin:1},
   no:{dice:"Cuando puedas. La enfermedad no corre prisa, pero tampoco espera siempre.",gesto:"neutral",fin:1}},
  alCumplir:{rel:[["ysolde",2,"Le llevó los colmillos para estudiar la fiebre gris"]],mundo:"ysolde_remedio",evento:"Madre Ysolde comenzó a estudiar la fiebre gris con las muestras del jugador."}},
 {id:"brokk_pieza",npc:"brokk",arco:"herreria",usaEnc:1,tema:"Brokk te necesita para su obra",
  c:S=>S.rel("brokk")>=3&&S.nivel>=3,
  esc:{inicio:{dice:"Hmpf. Llevo años queriendo hacer una pieza que valga mi nombre. Me faltan colmillos de jabalí cornudo para el temple. Dos. Si me los traes, la herrería te enseña otra cara.",accion:"Brokk golpea el yunque con el martillo, como pensando.",gesto:"serio",
    op:[["Los traigo",{rel:[["brokk",2,"Aceptó traerle colmillos para su obra maestra"]],enc:{meta:"entregar",material:"colmillo_cornudo",cantidad:2,K:2,titulo:"Colmillos para la obra maestra",objetivo:"Brokk necesita 2 colmillos cornudos para el temple de su obra maestra."}},"si"],
     ["Ahora mismo no",{},"no"]]},
   si:{dice:"Bien. El acero no miente, pero a veces se hace esperar.",gesto:"asiente",fin:1},
   no:{dice:"Hmpf. Cuando quieras.",gesto:"serio",fin:1}},
  alCumplir:{rel:[["brokk",2,"Le trajo los colmillos para su obra maestra"]],mundo:"herreria_7"}},
 {id:"brokk_noche",npc:"brokk",arco:"herreria",busca:1,req:["brokk_pieza"],dia:30,tema:"Brokk parece enfermo",aviso:"Brokk no ha abierto la herrería hoy: alguien dice que lo vio pálido.",
  c:S=>S.rel("brokk")>=4,
  esc:{inicio:{dice:"Guardé un trozo de piedra sed. Solo para forjar. Cada noche lo toco y me deja más cansado. Pero la pieza queda mejor. Dime que estoy loco.",accion:"Brokk se sostiene del borde del yunque, con ojeras.",gesto:"triste",
    op:[["Dame esa piedra, yo me ocupo",{rel:[["brokk",2,"Se ofreció a quedarse con la piedra sed"]],flag:"brokk_piedra"},"piedra"],
     ["Deja de forjar de noche",{rel:[["brokk",1,"Le pidió que dejara de forjar de noche"]],flag:"brokk_descanso"},"descanso"],
     ["Es tu vida, tú decides",{rel:[["brokk",-1,"Le dio igual su salud"]]},"libre"]]},
   piedra:{dice:"…Está bien. Guárdala bien lejos de mí. Gracias por no juzgarme.",gesto:"asiente",fin:1},
   descanso:{dice:"Lo intentaré. El acero no entiende de sueño.",gesto:"neutral",fin:1},
   libre:{dice:"Hmpf. Así es. Largo de aquí, y cierra la puerta.",gesto:"enfadado",fin:1}}},
 {id:"urga_clan",npc:"urga",arco:"llanos",usaEnc:1,tema:"Urga quiere hablarte en privado",
  c:S=>S.rel("urga")>=4&&S.dia>=15&&S.mat("lobo")>=3,
  esc:{inicio:{dice:"Huí del norte. Soy hija del jefe de mi clan y me querían casar. Si alguien viene por mí, no será para saludar. Entreno a Lía a escondidas, y tú sabes pelear. Hay lobos en el collado: ven conmigo a limpiarlo y cuéntame si te quedas cerca.",accion:"Urga habla sin mirarte, afilando el hacha.",gesto:"serio",
    op:[["Cuenta conmigo si viene tu clan",{rel:[["urga",3,"Prometió estar con ella si venía su clan"]],flag:"urga_deuda"},"clan"],
     ["Vamos a los collados",{rel:[["urga",2,"Aceptó cazar lobos con ella"]],enc:{meta:"cazar",especie:"lobo",cantidad:4,K:2,titulo:"Lobos del collado",objetivo:"Urga quiere abatir 4 lobos de pradera en los collados; vuelve a avisarla."}},"collado"],
     ["Suena a problemas",{rel:[["urga",-1,"Le dijo que su pasado sonaba a problemas"]]},"no"]]},
   clan:{dice:"Pocos dicen eso y lo cumplen. Veremos.",gesto:"asiente",fin:1},
   collado:{dice:"Bien. Tú al flanco, yo al frente. No me estorbes.",gesto:"sonrie",fin:1},
   no:{dice:"Lo sé. Por eso casi nunca lo cuento.",gesto:"serio",fin:1}}}
];
// Pasos que se abren ahora (función pura: sirve para pruebas).
// H = {hechas, pend, flags, ult, ultNpc, ultMin, ultNpcMin}; S = estado de la partida (min = reloj, grupo = nivel medio del grupo); vivos = encargos de la gente en curso.
function histProximos(H,S,vivos){const r=[],hace=(t,n)=>S.min-(t===undefined?-Infinity:t)>=n,gana=id=>(HISTORIAS.find(b=>b.id===id)||{}).gana,
  pg=H.pend.filter(p=>gana(p.id)).length,main=typeof DIA_HIST==="object"?H.pend.filter(p=>DIA_HIST[p.id]).length:0,lleno=H.pend.length-pg-main>=HIST.maxPend; // las historias y los encargos ganados llevan cuentas aparte
 for(const b of HISTORIAS){if(aldeaDeNpc(b.npc)!==ALDEA.id)continue; // cada aldea cuenta sus historias
  if(H.hechas[b.id]||H.pend.some(p=>p.id===b.id))continue;if(S.trata&&!S.trata(b))continue;if(typeof diaPermiteHist==="function"&&!diaPermiteHist(b,S))continue;
  if((b.req||[]).some(x=>!H.hechas[x]||S.verde&&S.verde("h:"+x)))continue;if(b.flag&&(!H.flags[b.flag]||S.verde&&S.verde("f:"+b.flag)))continue;if(b.usaEnc&&vivos>=(b.gana?HIST.encGana:HIST.maxEnc))continue;
  if(b.gana){if(pg<HIST.pendGana&&hace(H.ultGana,HIST.pausaMin)&&historiaLista(b,S))r.push(b);continue}
  if(lleno)continue;
  if(tocaPorNivel(b,S)||tocaPorExplorar(b,S)?!hace(H.ultMin,HIST.pausaMin)||!hace((H.ultNpcMin||{})[b.npc],HIST.esperaMin)
   :S.dia-(H.ult===undefined?-99:H.ult)<HIST.pausa||((H.ultNpc||{})[b.npc]===undefined?-99:H.ultNpc[b.npc])+HIST.esperaNpc>S.dia)continue;
  if(historiaLista(b,S))r.push(b)}
 return r.sort((a,b)=>tocaPorExplorar(b,S)-tocaPorExplorar(a,S))} // primero, lo que nace de explorar

// Caja de cada tienda (C6): capital total por tienda, sin tope por objeto. Aldea 10 oro (Alvaro, 18-12; el doc 05 decía 5); pueblo 20, ciudad 300, lujo 3.000.
const CAPITAL={aldea:1000,pueblo:2000,ciudad:30000,lujo:300000};
// Tiendas de la ficha de la aldea (T40): su surtido se arma con los grupos de «vende» (objetos, piezas × niveles, si = historia del pueblo).
function surtido(grupos,pj){const a=CLASES[pj.clase].ataca,l=[];
 grupos.forEach(g=>{if(g.si&&!histMundo(g.si))return;(g.objetos||[]).forEach(id=>l.push(consumible(id)));(g.niveles||[]).forEach(n=>(g.piezas||[]).forEach(t=>l.push(pieza(t,n,g.rareza,a))))});return l}
const TIENDAS=Object.fromEntries(Object.entries(juntarAldeas("tiendas")).map(([id,t])=>[id,{...t,vende:pj=>surtido(t.vende,pj)}]));
// Suma surtido a todas las tiendas de un tipo («herreria», «almacen») de cualquier aldea. f(lista, pj) → lista.
const ampliarTiendas=(tipo,f)=>Object.values(TIENDAS).filter(t=>t.tipo===tipo).forEach(t=>{const v=t.vende;t.vende=pj=>f(v(pj),pj)});
// cajas = lo que guarda la partida ({id:{c,dia}}). Lo que compras entra en la caja y lo que vendes sale de ella.
// Cada día la caja se acerca 1/5 de su capital a ese capital (aldea: 2 plata) (repone o gasta en surtido). Sin caja guardada, empieza llena.
function caja(cajas,id,dia){const base=TIENDAS[id].capital||CAPITAL.aldea,c=cajas[id]||(cajas[id]={c:base,dia}),d=dia-c.dia;
 if(d>0){const paso=Math.ceil(base/5)*d;c.c=c.c<base?Math.min(base,c.c+paso):Math.max(base,c.c-paso);c.dia=dia}return c}
function descuento(pj){return(pj.talento==="Ojo de Mercader"?.1:0)+(pj.talento==="Labia de Feria"?.1:0)+(talentoSauce(pj)&&talentoSauce(pj).regateo||0)}
const precioCompra=(pj,it)=>Math.max(1,Math.round(valor(it)*(1-descuento(pj))));
const precioVentaPJ=(pj,it)=>Math.max(1,Math.floor(valor(it)*(.5+(pj.talento==="Ojo de Mercader"?.1:0))*(typeof mermaPez==="function"?mermaPez(pj,it):1)));
// XP = K × 3N, oro = K × 2V (Parte 3).
const MISIONES=[
 {id:"ratas",titulo:"Ratas en el granero",nivel:1,K:1,plazo:4,esp:"rata",n:6,pide:"nilo",desc:"Las ratas se comen el granero de los Trigal, en los Llanos. Nilo pide que alguien acabe con 6."},
 {id:"chupa",titulo:"Zumbasangres de noche",nivel:1,K:1,plazo:3,esp:"chupasangre",n:3,pide:"nilo",desc:"De noche, los zumbasangres pican al ganado de los Llanos. Mata 3. Ojo con la medianoche."},
 {id:"carne",titulo:"Carne para el horno",nivel:2,K:1,plazo:5,entrega:"carne_jabali",n:2,pide:"fenna",desc:"Fenna necesita carne de jabalí cornudo para sus empanadas. Trae 2 piezas al gremio."},
 {id:"lobos",titulo:"Lobos en los rebaños",nivel:2,K:2,plazo:6,esp:"lobo",n:6,pide:"urga",desc:"Las manadas de lobos de pradera bajan de las colinas del noroeste. Mata 6."},
 {id:"trasgos",titulo:"Rapiñeros en el camino",nivel:2,K:2,plazo:5,esp:"trasgo",n:4,pide:"corvin",desc:"Rapiñeros merodean junto a la charca del este y asaltan a los viajeros. Mata 4."},
 {id:"grukk",titulo:"La banda de Grukk",nivel:4,K:5,plazo:10,esp:"grukk",n:1,pide:"hagen",desc:"Grukk el Tuerto se hizo fuerte en la Torre del Vigía, al noreste de los Llanos. Peligro: es un jefe y no se puede huir de él."},
 // Encargos que llegan con el tiempo (los mueve el motor del tablón, sin IA).
 {id:"jabalies",titulo:"Jabalíes en las huertas",nivel:2,K:1,plazo:4,esp:"jabali",n:2,pide:"tobias",desc:"Los jabalíes cornudos pisan las huertas que abastecen la taberna de Tobías. Mata 2."},
 {id:"pieles",titulo:"Pieles para Brokk",nivel:2,K:2,plazo:9,entrega:"piel_lobo",n:3,pide:"brokk",desc:"Brokk quiere forrar petos de cuero y le faltan pieles de lobo. Trae 3 al gremio."},
 {id:"alas",titulo:"Alas para los ungüentos",nivel:1,K:1,plazo:4,entrega:"ala_membranosa",n:3,pide:"ysolde",desc:"Madre Ysolde prepara ungüentos para los enfermos y necesita alas de zumbasangre. Trae 3 al gremio."},
 {id:"colas",titulo:"Colas de rata por recompensa",nivel:1,K:1,plazo:8,entrega:"cola_rata",n:5,pide:"lia",desc:"El gremio paga por cada plaga que se controla: trae 5 colas de rata para llevar la cuenta."},
 {id:"harapos",titulo:"Harapos para las mantas",nivel:2,K:1,plazo:7,entrega:"harapos",n:4,pide:"remedios",desc:"Doña Remedios cose mantas para quien no tiene techo y le sirven harapos de rapiñero. Trae 4."}];
const premioMision=m=>({xp:m.K*3*m.nivel,cobre:m.K*2*V(m.nivel)});
// ---------- tablón vivo: lo renueva el motor con los días, sin IA ----------
// Cada aviso dura de 5 a 9 días; si nadie lo toma, caduca. Al cumplir un encargo, vuelve a salir a los 3 días. Cada día puede llegar uno nuevo (hasta 6 a la vez).
// Todo sale de la fecha del juego (diaAbs) con un azar fijo por día, así el resultado no depende de cuántas veces se mire.
const TABLON={max:6,minDur:5,maxDur:9,enfria:3,pausa:2},plazoMision=m=>m.plazo||4+m.nivel,urgencia=m=>plazoMision(m)<=4?"Urgente":plazoMision(m)<=6?"Con algo de prisa":"Sin prisa",pesoRel=m=>m.K>=3?2:1;
// Cada aldea tiene su tablón: solo salen los encargos que pide su gente, y la ficha dice cuáles salen el primer día (tablon).
// atajo: la partida guarda un solo tablón; cuando se pueda viajar de una aldea a otra habrá que guardar uno por aldea.
const deAqui=m=>aldeaDeNpc(m.pide)===ALDEA.id;
function rngDia(dia,sal){let s=(Math.imul(dia,2654435761)^Math.imul(sal+1,40503))>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const durAviso=r=>TABLON.minDur+Math.floor(r()*(TABLON.maxDur-TABLON.minDur+1));
// Primer tablón (partida nueva o guardada antes de que existiera): los encargos iniciales de la aldea; los ya cumplidos esperan su turno.
function iniciarTablon(M,dia){M.activas=M.activas||{};M.hechas=M.hechas||[];M.enfria=M.enfria||{};M.plazo=M.plazo||{};M.tablon=[];M.dia=dia;
 Object.keys(M.activas).forEach(id=>{const m=MISIONES.find(x=>x.id===id);if(M.plazo[id]===undefined)M.plazo[id]=dia+(m?plazoMision(m):6)});
 const r=rngDia(dia,1);M.hechas.forEach(id=>{M.enfria[id]=dia+TABLON.enfria});
 (ALDEA.tablon||[]).forEach(id=>{if(M.activas[id]===undefined&&M.hechas.includes(id))return;M.tablon.push({id,desde:dia,hasta:dia+durAviso(r)})});
 Object.keys(M.activas).forEach(id=>{if(!M.tablon.some(p=>p.id===id))M.tablon.push({id,desde:dia,hasta:dia+durAviso(r)})})}
// Un día del tablón: caducan los avisos que nadie tomó, vencen los encargos tomados que no se cumplieron a tiempo (listo(id): ya está cumplido, solo falta cobrar, y no vence) y puede llegar uno nuevo.
// Devuelve {nuevos, vencidas}.
var tablonApto=()=>true; // lo reemplazan las misiones de las zonas (nivel del aviso)
function diaTablon(M,dia,listo){const r=rngDia(dia,2),nuevos=[],vencidas=[];M.plazo=M.plazo||{};
 Object.keys(M.activas).forEach(id=>{const m=MISIONES.find(x=>x.id===id);if(M.plazo[id]===undefined)M.plazo[id]=dia+(m?plazoMision(m):6);
  if(M.plazo[id]<dia&&!(listo&&listo(id))){delete M.activas[id];delete M.plazo[id];M.enfria[id]=dia+TABLON.pausa;M.tablon=M.tablon.filter(p=>p.id!==id);vencidas.push(id)}});
 M.tablon=M.tablon.filter(p=>{if(M.activas[p.id]!==undefined||p.hasta>dia)return true;M.enfria[p.id]=dia+TABLON.pausa;return false});
 const visibles=()=>M.tablon.filter(p=>M.activas[p.id]===undefined).length,
  poner=m=>{M.tablon.push({id:m.id,desde:dia,hasta:dia+durAviso(r)});nuevos.push(m.id)};
 if(visibles()<TABLON.max&&(visibles()<=2||r()<.6)){const l=MISIONES.filter(m=>!M.tablon.some(p=>p.id===m.id)&&M.activas[m.id]===undefined&&(M.enfria[m.id]||0)<=dia&&deAqui(m)&&tablonApto(m));if(l.length)poner(l[Math.floor(r()*l.length)])}
 if(!visibles()){const l=MISIONES.filter(m=>M.activas[m.id]===undefined&&deAqui(m)&&tablonApto(m));if(l.length)poner(l[Math.floor(r()*l.length)])} // el tablón nunca se queda vacío
 return{nuevos,vencidas}}
// Pone el tablón al día hasta la fecha dada (máximo 40 días atrás). Devuelve {nuevos, vencidas}: avisos que salieron y encargos tomados que vencieron.
function avanzarTablon(M,dia,listo){if(!M.tablon){iniciarTablon(M,dia);return{nuevos:[],vencidas:[]}}
 if(M.dia>=dia)return{nuevos:[],vencidas:[]};const nuevos=[],vencidas=[];for(let d=Math.max(M.dia+1,dia-40);d<=dia;d++){const r=diaTablon(M,d,listo);nuevos.push(...r.nuevos);vencidas.push(...r.vencidas)}M.dia=dia;
 return{nuevos:nuevos.filter(id=>M.tablon.some(p=>p.id===id)),vencidas}}
if(typeof module!=="undefined")module.exports={CAPITAL,caja,tamGrupo,regenVida,HAB,FICHA,crearMonstruo,combatientePJ,ronda,botin,ganarXP,morir,migrarPJ,gastarHab,precioEquipo,premioMision,MISIONES,TABLON,plazoMision,urgencia,pesoRel,iniciarTablon,diaTablon,avanzarTablon,xpEspecie,rangoDanio,probAcierto,vivos,pieza,ponerLibre};

// Tamaño del grupo al hacer contacto: el motor lo elige al azar dentro del rango de la especie.
const GRUPO={rata:[2,3],chupasangre:[1,2],jabali:[1,1],lobo:[2,3],trasgo:[2,3],grukk:[1,1]};
// Los grupos pequeños son más comunes: con rata [2,4] sale 2 el 58 %, 3 el 24 % y 4 el 18 %.
function tamGrupo(esp,rnd=Math.random){const[a,b]=GRUPO[esp]||[1,1];return a+Math.floor(Math.pow(rnd(),2)*(b-a+1))}
console.assert(tamGrupo("rata",()=>.75)===3&&tamGrupo("rata",()=>.5)===2&&tamGrupo("rata",()=>.99)===3,"tamGrupo");
// Escala de cada especie en la escena de combate (el personaje va a 3): rata pequeña, lobo del tamaño del personaje, jefes grandes. En el mapa se usa TAM/3.
const TAM={rata:1.5,chupasangre:1.5,jabali:2.5,lobo:3.5,trasgo:2.5,grukk:3.8};
// Vida que se recupera por hora fuera de combate (depende de la Vitalidad).
const regenVida=pj=>Math.round((1+Math.floor(pj.atr.vit/5)+recursos(pj).vida*.05)*10)/10;
// Para qué sirve cada atributo (ayuda al pasar el ratón).
const ATR_DESC={fue:"La mitad se suma al daño de espadas, hachas, mazas y lanzas y de las técnicas que usan esas armas. También hace falta para llevar malla y escudos.",des:"La mitad se suma al daño de dagas y arcos (y de los puños del monje y la espada del pícaro). Acertar tus golpes y esquivar los del rival.",mag:"La mitad se suma a la fuerza de tus hechizos: cuánto dañan, curan y protegen, en todas las clases. También tu Maná máximo (2 por punto).",sue:"Probabilidad de crítico (5 % + Suerte ÷ 2, máximo 40 %). Desempata quién actúa primero. Mejora un poco el botín poco común y raro.",
 vel:"Quién actúa primero en cada ronda y la probabilidad de huir. Mejora un poco el botín poco común y raro.",dff:"Reduce el daño de golpes físicos y de armas.",dfm:"Reduce el daño de hechizos y ataques mágicos.",vit:"Vida máxima (3 por punto) y cuánta Vida recuperas por hora. La mitad se suma al aliento de los dracónidos.",
 agu:"Energía máxima (2 por punto) y cuánta recuperas cada turno (Aguante ÷ 5). Defender te da más.",vol:"Resistir estados alterados (veneno, sueño, miedo…) y recuperar Maná cada turno (Voluntad ÷ 5).",int:"Oficios como la alquimia y la herrería, y entender lo que ves.",car:"Fuerza de tus apoyos (Ánimo, Protección: +10 % + Carisma ÷ 4) y trato con la gente.",per:"Notar trampas, objetos ocultos y mentiras."};
const ACC_DESC={atacar:"Golpe básico con tu arma (Poder 10). No gasta nada.",obj:"Pociones, tónicos y remedios de tu bolsa. Usar uno gasta tu turno.",
 defender:"Recibes la mitad del daño hasta tu próximo turno y recuperas el 15 % de tu Maná y de tu Energía.",huir:"Intentas escapar. Depende de tu Velocidad contra la del enemigo más rápido. Si fallas, pierdes el turno."};

// ---------- subclases (Doc Parte 2b) ----------
// [nombre, se asigna si, rasgo (texto), rz = efecto numérico del rasgo que aplica el motor, habilidad poco común]
// atajo: los rasgos que no son un número simple (tótems, oleada salvaje, compañero animal…) solo se describen por ahora.
const SUBCLASES={
 barbaro:[["Sangre Caliente","Pelea sin medir el riesgo y abusa de Furia","+10 puntos de probabilidad de crítico",{crit:10},{nombre:"Torbellino",p:10,golpes:2}],
  ["Pelaje del Oso","Convive con bestias, rastrea, protege a los suyos","Tótem del oso: −15 % de daño recibido",{recibe:-15},{nombre:"Llamada de la manada",anima:1,protege:1,grupo:1}]],
 guerrero:[["Primer Brazo","Busca el combate directo y la gloria","+10 puntos de probabilidad de crítico",{crit:10},{nombre:"Golpe de campeón de feria",p:18,crit:25}],
  ["Veterano de Frontera","Pelea con táctica, combina habilidades","Disciplina táctica: +10 % de daño",{dmg:.1},{nombre:"Zancadilla",p:10,est:["Debilitado",60]}],
  ["Espada Letrada","Se interesa por la magia, lee, visita al templo o a Sareth","Recibe −10 % de daño mágico",{recibeMag:-10},{nombre:"Filo de tinta",p:14,t:"Arcano",atr:"arma",est:["Marcado",40]}]],
 monje:[["Palma Mansa","Pelea sin armas y con disciplina","+10 % de daño físico",{dmgFis:.1},{nombre:"Palma mansa",p:15,t:"Contundente",est:["Debilitado",50]}],
  ["Senda del Cañaveral","Se mueve de noche, espía, evita ser visto","Los enemigos tienen −10 % de acierto contra él",{evade:10},{nombre:"Paso entre juncos",p:15,t:"Sombra",esp:"furtivo"}],
  ["Los Cuatro Vientos","Medita, busca la naturaleza y lo espiritual","+10 % de daño",{dmg:.1},{nombre:"Ráfaga de los cuatro vientos",p:12,t:"Viento",todos:1}]],
 picaro:[["Rapiñero","Roba, regatea, se queda con lo ajeno","Saca más oro del botín",{oro:.25},{nombre:"Mano larga",p:10,prio:1}],
  ["Cuchillo de Noche","Elimina objetivos con sigilo y sangre fría","+10 puntos de probabilidad de crítico",{crit:10},{nombre:"Degüello",p:17,est:["Sangrado",50]}],
  ["Charlatán","Engaña, usa trucos, se acerca a la magia","Los enemigos tienen −10 % de acierto contra él",{evade:10},{nombre:"Humo de feria",est:["Ceguera",70],g:"mana"}]],
 custodio:[["Baluarte","Protege a otros, se pone delante","Recibe −10 % de daño",{recibe:-10},{nombre:"Escudo compartido",escudo:12,atr:"dff"}],
  ["Atalaya","Vigila refugios, caravanas y la noche","Recibe −10 % de daño mágico",{recibeMag:-10},{nombre:"Voz de alarma",est:["Marcado",60],todos:1}]],
 bardo:[["Juglar de Archivo","Pregunta, investiga, colecciona historias","+10 % de daño",{dmg:.1},{nombre:"Verso cortante",p:10,t:"Psíquico",est:["Confusión",30]}],
  ["Juglar de Estandarte","Anima y lidera a otros en combate","Sus curaciones curan un 10 % más",{cura:.1},{nombre:"Canto de marcha",anima:1,presteza:1,grupo:1,canto:1.5}]],
 brujo:[["Pacto de la Niebla","Engaña, seduce, hace tratos","Los enemigos tienen −10 % de acierto contra él",{evade:10},{nombre:"Presencia de la niebla",est:["Miedo",50],todos:1}],
  ["Pacto de la Ceniza","Es agresivo y no perdona","Al derrotar a un enemigo gana un escudo",{matarEscudo:10},{nombre:"Castigo de ceniza",p:17,t:"Fuego",est:["Quemadura",40]}],
  ["Pacto del Pozo","Persigue secretos y lo prohibido","+10 % de daño",{dmg:.1},{nombre:"Susurros del pozo",p:15,t:"Psíquico",est:["Miedo",30]}]],
 clerigo:[["Llama del Hogar","Cura y protege a todos","Sus curaciones curan un 20 % más",{cura:.2},{nombre:"Rayo de cirio",p:15,t:"Luz",est:["Ceguera",30]}],
  ["Cosecha","Cuida animales, campos y bosque","Recibe −10 % de daño mágico",{recibeMag:-10},{nombre:"Hoz de la cosecha",p:16,t:"Naturaleza",roba:.3}],
  ["Memoria","Lee, estudia, busca la verdad","+10 % de daño",{dmg:.1},{nombre:"Lectura de rostro",p:15,t:"Psíquico",est:["Marcado",30]}],
  ["Crecida","Arriesga, viaja, confía en la suerte","+10 puntos de probabilidad de crítico",{crit:10},{nombre:"Ola de crecida",p:10,t:"Agua",todos:1,est:["Ralentizado",50]}],
  ["Vigilia Armada","Pelea en primera línea","+10 % de daño físico",{dmgFis:.1},{nombre:"Golpe de vigilia",p:18,atr:"arma",y:{mej:{id:"Vigilia",t:2,recibe:-20}}}]],
 druida:[["Cercado de Piedra","Cuida el equilibrio y estudia plantas y piedras","Recibe −10 % de daño",{recibe:-10},{nombre:"Muro de piedras",p:15,t:"Roca",est:["Aturdido",30]}],
  ["Cercado de la Luna","Vive como una bestia, caza y se transforma","+10 % de daño físico",{dmgFis:.1},{nombre:"Zarpazo de luna",p:15,t:"Cortante",est:["Sangrado",30]}]],
 hechicero:[["Sangre de Brasa","Muestra orgullo, fuerza y dominio","+10 % de daño",{dmg:.1},{nombre:"Aliento de la sangre",p:9,t:"Fuego",todos:1,est:["Quemadura",40]}],
  ["Don Desbocado","Actúa por impulso y le pasan cosas raras","+10 puntos de probabilidad de crítico",{crit:10},{nombre:"Desborde",p:18,t:"Arcano",crit:30}]],
 mago:[["Escuela de la Guarda","Se protege y protege a otros","Recibe −15 % de daño mágico",{recibeMag:-15},{nombre:"Contrañuda",prio:1,mej:{id:"Contrañuda",t:2,recibe:-30},y:{limpia:1}}],
  ["Escuela de la Llamada","Resuelve con objetos y criaturas","Sus curaciones curan un 10 % más",{cura:.1},{nombre:"Llamar al duende de fuego",p:10,golpes:2,t:"Fuego"}],
  ["Escuela del Presagio","Investiga, anticipa, pregunta por el futuro","Los enemigos tienen −10 % de acierto contra él",{evade:10},{nombre:"Presentir",mej:{id:"Presentir",t:2,evade:30}}],
  ["Escuela del Embeleso","Convence, manipula, conversa","+10 % de daño",{dmg:.1},{nombre:"Embelesar",est:["Confusión",70]}],
  ["Escuela del Estallido","Busca el daño puro","+10 % de daño",{dmg:.1},{nombre:"Estallido arcano",p:16,t:"Arcano",nofalla:1}],
  ["Escuela del Espejismo","Engaña y evita el choque directo","Los enemigos tienen −15 % de acierto contra él",{evade:15},{nombre:"Doble de humo",mej:{id:"Doble de humo",t:2,recibe:-100,unGolpe:1}}],
  ["Escuela de la Ceniza","Se acerca a la muerte, los muertos o la piedra sed","Al derrotar a un enemigo recupera un 10 % de su Vida",{matarCura:.1},{nombre:"Toque de marchitez",p:15,t:"Necrótico",roba:.3}],
  ["Escuela del Crisol","Experimenta con materiales y alquimia","Recibe −10 % de daño",{recibe:-10},{nombre:"Piel de crisol",protege:1}]],
 paladin:[["Juramento de la Llama","Cumple su palabra y defiende al débil","Sus curaciones curan un 10 % más",{cura:.1},{nombre:"Arma bendecida",mej:{id:"Arma bendecida",t:3,hace:15}}],
  ["Juramento del Sauce","Protege la naturaleza, la belleza y la alegría","Recibe −20 % de daño mágico",{recibeMag:-20},{nombre:"Abrazo del sauce",est:["Enredado",70]}],
  ["Juramento de Deuda","Persigue a quien hizo daño, sin descanso","+10 % de daño",{dmg:.1},{nombre:"Voto de deuda",est:["Marcado",100],anima:1}]],
 explorador:[["Montero","Caza presas grandes y misiones de bestias","+20 % de daño contra élites y jefes",{vsJefe:.2},{nombre:"Tiro de gracia",p:16,t:"Perforante",esp:"mortal"}],
  ["Pastor de Fieras","Cuida y se hace amigo de animales","+10 % de daño",{dmg:.1},{nombre:"Silbido de caza",p:20}]]};
// Cada habilidad de subclase entra en HAB (rareza Poco común, nivel 3). Solo la aprende quien recibe esa subclase.
const SUBRASGO={};
for(const[c,l]of Object.entries(SUBCLASES))l.forEach(([nom,,,rz,h])=>{const id="sub_"+nom.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/\W+/g,"_");
 HAB[id]={c,n:3,r:"P",g:CLASES[c]&&["fue","des","dff","vel"].includes(CLASES[c].ataca)?"ene":"mana",sub:nom,...h};SUBRASGO[nom]={...rz,hab:id}});
for(const id in REQ_ARMA)HAB[id].req=REQ_ARMA[id];
function asignarSubclase(pj,nom){const s=(SUBCLASES[pj.clase]||[]).find(x=>x[0]===nom);if(!s||pj.subclase)return false;pj.subclase=nom;pj.hab[SUBRASGO[nom].hab]=1;return true}

