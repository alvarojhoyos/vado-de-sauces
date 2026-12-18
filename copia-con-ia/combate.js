// Combate, botín, niveles y economía (Parte 2 del motor). Reglas puras: sin dibujo ni IA.
const TIPO_ARMA={espada:"Cortante",hacha:"Cortante",maza:"Contundente",lanza:"Perforante",arco:"Perforante",baculo:"Contundente",daga:"Perforante",no:"Contundente",nada:"Contundente"};
const RAR_COSTO={C:5,P:7,R:10},RAR_NOM={C:"Común",P:"Poco común",R:"Raro"},RAR_PTS={C:1,P:2,R:3};
// Habilidades de clase niveles 1-10 (Doc Parte 2a). g: ene|mana. Sin p = solo efecto.
// mej: mejora sobre sí mismo {id,t, atk,def,hace,recibe,evade,vel,huida (en %)}; anima/protege/presteza usan +(10+Car/4) %.
const HAB={
 golpe_brutal:{c:"barbaro",n:1,nombre:"Golpe brutal",r:"C",g:"ene",p:15},
 furia:{c:"barbaro",n:1,nombre:"Furia",r:"C",g:"ene",mej:{id:"Furia",t:3,atk:25,def:-15},d:"3 turnos: +25 % de Fuerza y −15 % de Defensa física"},
 grito_salvaje:{c:"barbaro",n:3,nombre:"Grito salvaje",r:"C",g:"ene",est:["Miedo",60],todos:1},
 hachazo_giratorio:{c:"barbaro",n:5,nombre:"Hachazo giratorio",r:"P",g:"ene",p:12,todos:1},
 sed_de_sangre:{c:"barbaro",n:7,nombre:"Sed de sangre",r:"P",g:"ene",p:15,roba:.3},
 golpe_imparable:{c:"barbaro",n:10,nombre:"Golpe imparable",r:"R",g:"ene",p:22,nofalla:1},
 tajo:{c:"guerrero",n:1,nombre:"Tajo",r:"C",g:"ene",p:15},
 segundo_aliento:{c:"guerrero",n:1,nombre:"Segundo aliento",r:"C",g:"ene",esp:"aliento",d:"Recupera un 20 % de su Vida máxima; una vez por combate"},
 embestida:{c:"guerrero",n:3,nombre:"Embestida",r:"C",g:"ene",p:10,est:["Aturdido",30]},
 golpe_barrido:{c:"guerrero",n:5,nombre:"Golpe barrido",r:"P",g:"ene",p:12,todos:1},
 postura_defensiva:{c:"guerrero",n:7,nombre:"Postura defensiva",r:"P",g:"ene",mej:{id:"Postura defensiva",t:3,def:40,hace:-20},d:"3 turnos: +40 % de Defensa física y −20 % de daño hecho"},
 acometida:{c:"guerrero",n:10,nombre:"Acometida",r:"R",g:"ene",p:20,prio:1},
 rafaga_de_golpes:{c:"monje",n:1,nombre:"Ráfaga de golpes",r:"C",g:"ene",p:7,golpes:2},
 esquiva:{c:"monje",n:1,nombre:"Esquiva",r:"C",g:"ene",prio:1,mej:{id:"Esquiva",t:2,evade:30},d:"Prioridad; 2 turnos: −30 % de acierto a quien lo ataque"},
 golpe_aturdidor:{c:"monje",n:3,nombre:"Golpe aturdidor",r:"C",g:"ene",p:10,est:["Aturdido",30]},
 paso_del_viento:{c:"monje",n:5,nombre:"Paso del viento",r:"P",g:"ene",p:12,t:"Viento",prio:1,presteza:1},
 palma_temblorosa:{c:"monje",n:7,nombre:"Palma temblorosa",r:"P",g:"ene",p:10,esp:"palma",d:"Poder 10 ahora y Poder 10 al final del turno siguiente"},
 pureza_del_cuerpo:{c:"monje",n:10,nombre:"Pureza del cuerpo",r:"R",g:"ene",esp:"pureza",d:"Quita sus estados alterados y queda inmune a ellos 3 turnos"},
 ataque_furtivo:{c:"picaro",n:1,nombre:"Ataque furtivo",r:"C",g:"ene",p:15,esp:"furtivo",d:"Poder 15; crítico seguro si actúa antes que el objetivo o este tiene un estado alterado"},
 retirada_astuta:{c:"picaro",n:1,nombre:"Retirada astuta",r:"C",g:"ene",prio:1,mej:{id:"Retirada astuta",t:1,evade:50,huida:50},d:"Prioridad; ese turno −50 % de acierto contra él y +50 % a su próxima huida"},
 dardo_envenenado:{c:"picaro",n:3,nombre:"Dardo envenenado",r:"C",g:"ene",p:5,est:["Veneno",60]},
 esquiva_asombrosa:{c:"picaro",n:5,nombre:"Esquiva asombrosa",r:"P",g:"ene",prio:1,mej:{id:"Esquiva asombrosa",t:2,recibe:-50,unGolpe:1},d:"Prioridad; el siguiente golpe que reciba (en 2 turnos) hace la mitad"},
 punalada:{c:"picaro",n:7,nombre:"Puñalada en las sombras",r:"P",g:"ene",p:20,crit:20},
 golpe_mortal:{c:"picaro",n:10,nombre:"Golpe mortal",r:"R",g:"ene",p:25,esp:"mortal",d:"Poder 25; doble si el objetivo tiene menos del 30 % de Vida"},
 golpe_de_escudo:{c:"custodio",n:1,nombre:"Golpe de escudo",r:"C",g:"ene",p:10,t:"Contundente",atr:"dff",est:["Aturdido",30]},
 provocar:{c:"custodio",n:1,nombre:"Provocar",r:"C",g:"ene",est:["Provocado",60],todos:1},
 muro:{c:"custodio",n:3,nombre:"Muro",r:"C",g:"ene",mej:{id:"Muro",t:2,recibe:-40},d:"2 turnos: −40 % de daño recibido"},
 interponerse:{c:"custodio",n:5,nombre:"Interponerse",r:"P",g:"ene",prio:1,mej:{id:"Interponerse",t:2,recibe:-30},d:"Prioridad; 2 turnos: recibe los ataques dirigidos a un aliado, con −30 % de daño"},
 embate_de_escudo:{c:"custodio",n:7,nombre:"Embate de escudo",r:"P",g:"ene",p:12,t:"Contundente",atr:"dff",todos:1},
 bastion:{c:"custodio",n:10,nombre:"Bastión",r:"R",g:"ene",mej:{id:"Bastión",t:3,recibe:-30},d:"3 turnos: él y sus aliados reciben −30 % de daño"},
 burla_hiriente:{c:"bardo",n:1,nombre:"Burla hiriente",r:"C",g:"mana",p:10,t:"Psíquico",est:["Debilitado",30]},
 cancion_de_animo:{c:"bardo",n:1,nombre:"Canción de ánimo",r:"C",g:"mana",anima:1},
 nana:{c:"bardo",n:3,nombre:"Nana",r:"C",g:"mana",est:["Sueño",60]},
 acorde_atronador:{c:"bardo",n:5,nombre:"Acorde atronador",r:"P",g:"mana",p:12,t:"Rayo",todos:1},
 cancion_de_descanso:{c:"bardo",n:7,nombre:"Canción de descanso",r:"P",g:"mana",cura:12},
 himno_heroico:{c:"bardo",n:10,nombre:"Himno heroico",r:"R",g:"mana",anima:1,protege:1},
 descarga_sobrenatural:{c:"brujo",n:1,nombre:"Descarga sobrenatural",r:"C",g:"mana",p:15,t:"Sombra"},
 maleficio:{c:"brujo",n:1,nombre:"Maleficio",r:"C",g:"mana",est:["Marcado",100]},
 brazo_de_las_sombras:{c:"brujo",n:3,nombre:"Brazo de las sombras",r:"C",g:"mana",p:10,t:"Sombra",est:["Debilitado",30]},
 pacto_de_sangre:{c:"brujo",n:5,nombre:"Pacto de sangre",r:"P",g:"mana",esp:"pacto",gratis:1,d:"Sin costo: pierde un 10 % de su Vida y recupera un 30 % de su Maná"},
 rafaga_sobrenatural:{c:"brujo",n:7,nombre:"Ráfaga sobrenatural",r:"P",g:"mana",p:7,t:"Sombra",golpes:3},
 hambre_del_vacio:{c:"brujo",n:10,nombre:"Hambre del vacío",r:"R",g:"mana",p:10,t:"Sombra",todos:1,est:["Ralentizado",30]},
 curar_heridas:{c:"clerigo",n:1,nombre:"Curar heridas",r:"C",g:"mana",cura:15},
 llama_sagrada:{c:"clerigo",n:1,nombre:"Llama sagrada",r:"C",g:"mana",p:12,t:"Luz",nofalla:1},
 bendicion:{c:"clerigo",n:3,nombre:"Bendición",r:"C",g:"mana",protege:1},
 palabra_de_curacion:{c:"clerigo",n:5,nombre:"Palabra de curación",r:"P",g:"mana",cura:15,prio:1},
 guardian_espiritual:{c:"clerigo",n:7,nombre:"Guardián espiritual",r:"P",g:"mana",p:12,t:"Luz",todos:1},
 curacion_en_masa:{c:"clerigo",n:10,nombre:"Curación en masa",r:"R",g:"mana",cura:15},
 latigo_de_espinas:{c:"druida",n:1,nombre:"Látigo de espinas",r:"C",g:"mana",p:15,t:"Naturaleza"},
 bayas_curativas:{c:"druida",n:1,nombre:"Bayas curativas",r:"C",g:"mana",regen:5,d:"Regeneración: cura Poder 5 al final de cada turno durante 3 turnos"},
 enredadera:{c:"druida",n:3,nombre:"Enredadera",r:"C",g:"mana",est:["Enredado",60]},
 rayo_de_luna:{c:"druida",n:5,nombre:"Rayo de luna",r:"P",g:"mana",p:20,t:"Luz"},
 tormenta_de_granizo:{c:"druida",n:7,nombre:"Tormenta de granizo",r:"P",g:"mana",p:12,t:"Hielo",todos:1},
 forma_salvaje:{c:"druida",n:10,nombre:"Forma salvaje",r:"R",g:"mana",esp:"forma",d:"4 turnos en forma de bestia: Escudo de Poder 25 y su ataque básico pasa a Poder 20, con Magia"},
 rayo_de_fuego:{c:"hechicero",n:1,nombre:"Rayo de fuego",r:"C",g:"mana",p:15,t:"Fuego"},
 proyectil_magico:{c:"hechicero",n:1,nombre:"Proyectil mágico",r:"C",g:"mana",p:4,t:"Arcano",golpes:3,nofalla:1},
 rociada_de_color:{c:"hechicero",n:3,nombre:"Rociada de color",r:"C",g:"mana",p:5,t:"Luz",est:["Ceguera",60]},
 relampago:{c:"hechicero",n:5,nombre:"Relámpago",r:"P",g:"mana",p:20,t:"Rayo"},
 bola_de_fuego:{c:"hechicero",n:7,nombre:"Bola de fuego",r:"P",g:"mana",p:12,t:"Fuego",todos:1},
 potenciar:{c:"hechicero",n:10,nombre:"Potenciar",r:"R",g:"mana",mej:{id:"Potenciar",t:2,potencia:1},d:"Su siguiente hechizo (en 2 turnos) hace ×1,6 de daño"},
 rayo_de_escarcha:{c:"mago",n:1,nombre:"Rayo de escarcha",r:"C",g:"mana",p:10,t:"Hielo",est:["Ralentizado",30]},
 escudo_arcano:{c:"mago",n:1,nombre:"Escudo arcano",r:"C",g:"mana",prio:1,escudo:15},
 dormir:{c:"mago",n:3,nombre:"Dormir",r:"C",g:"mana",est:["Sueño",60]},
 flecha_acida:{c:"mago",n:5,nombre:"Flecha ácida",r:"P",g:"mana",p:15,t:"Ácido",est:["Veneno",30]},
 cono_de_frio:{c:"mago",n:7,nombre:"Cono de frío",r:"P",g:"mana",p:12,t:"Hielo",todos:1},
 rayo:{c:"mago",n:10,nombre:"Rayo",r:"R",g:"mana",p:25,t:"Rayo"},
 golpe_divino:{c:"paladin",n:1,nombre:"Golpe divino",r:"C",g:"mana",p:15,t:"Luz",atr:"fue"},
 imposicion_de_manos:{c:"paladin",n:1,nombre:"Imposición de manos",r:"C",g:"mana",cura:15},
 escudo_de_fe:{c:"paladin",n:3,nombre:"Escudo de fe",r:"C",g:"mana",escudo:15},
 castigo_atronador:{c:"paladin",n:5,nombre:"Castigo atronador",r:"P",g:"ene",p:15,t:"Rayo",atr:"fue",est:["Aturdido",30]},
 aura_de_proteccion:{c:"paladin",n:7,nombre:"Aura de protección",r:"P",g:"mana",protege:1},
 castigo_luminoso:{c:"paladin",n:10,nombre:"Castigo luminoso",r:"R",g:"ene",p:20,t:"Luz",atr:"fue",est:["Ceguera",30]},
 disparo_certero:{c:"explorador",n:1,nombre:"Disparo certero",r:"C",g:"ene",p:12,nofalla:1},
 marca_del_cazador:{c:"explorador",n:1,nombre:"Marca del cazador",r:"C",g:"mana",est:["Marcado",100]},
 lluvia_de_flechas:{c:"explorador",n:3,nombre:"Lluvia de flechas",r:"C",g:"ene",p:9,todos:1},
 trampa_de_cazador:{c:"explorador",n:5,nombre:"Trampa de cazador",r:"P",g:"ene",est:["Enredado",70]},
 flecha_de_escarcha:{c:"explorador",n:7,nombre:"Flecha de escarcha",r:"P",g:"mana",p:15,t:"Hielo",est:["Ralentizado",30]},
 disparo_doble:{c:"explorador",n:10,nombre:"Disparo doble",r:"R",g:"ene",p:12,golpes:2},
 // Talentos y razas (Parte 2b)
 punetazo:{c:"talento",nombre:"Puñetazo",r:"C",g:"ene",p:10,t:"Contundente",est:["Aturdido",30]},
 empujon:{c:"talento",nombre:"Empujón",r:"C",g:"ene",p:10,est:["Aturdido",30]},
 golpe_pesado:{c:"talento",nombre:"Golpe pesado",r:"C",g:"ene",p:25,acierto:-25},
 discurso:{c:"talento",nombre:"Discurso",r:"C",g:"ene",escudo:10,atr:"car"},
 esconderse:{c:"talento",nombre:"Esconderse",r:"C",g:"ene",mej:{id:"Escondido",t:2,evade:50,critSeguro:1},d:"2 turnos o hasta que ataques: −50 % de acierto contra ti y tu siguiente ataque es crítico seguro"},
 calmar:{c:"talento",nombre:"Calmar",r:"C",g:"ene",esp:"calmar",d:"Un animal deja de pelear (60 %, con Carisma)"},
 aliento_draconido:{c:"raza",nombre:"Aliento dracónido",r:"C",g:"ene",p:9,t:"Fuego",todos:1}};
const MAGICOS=new Set(["mag","car"]);
const habDesc=h=>h.d||[h.p&&`Poder ${h.p}${h.t?" de "+h.t:""}${h.golpes?` ×${h.golpes} golpes`:""}${h.todos?" a todos los enemigos":""}`,h.est&&!h.p&&h.todos&&`${h.est[0]} a todos los enemigos (${h.est[1]===100?"siempre entra":h.est[1]+" %"})`,h.est&&!(h.todos&&!h.p)&&`${h.est[0]} (${h.est[1]===100?"siempre entra":h.est[1]+" %"})`,h.cura&&`Cura Poder ${h.cura}`,h.escudo&&`Escudo de Poder ${h.escudo}`,h.anima&&"Ánimo (+daño, 3 turnos)",h.protege&&"Protección (+defensas, 3 turnos)",h.presteza&&"se da Presteza",h.roba&&"recupera un 30 % del daño como Vida",h.nofalla&&"no puede fallar",h.prio&&"prioridad",h.crit&&"+20 puntos de crítico",h.acierto&&"−25 % de precisión"].filter(Boolean).join("; ");
const TALENTO_HAB={"Manos de Sanador":"curar_heridas","Puño de Hierro":"punetazo","Maestro del Escudo":"empujon","Gran Arma":"golpe_pesado","Voz de Mando":"discurso","Sombra Silente":"esconderse","Amigo de Bestias":"calmar"};
function habilidadesDe(pj){return Object.keys(pj.hab||{}).filter(id=>HAB[id])}
function migrarPJ(pj){if(!pj.hab){pj.hab={};Object.entries(HAB).filter(([,h])=>h.c===pj.clase&&h.n===1).forEach(([id])=>pj.hab[id]=1);
  if(TALENTO_HAB[pj.talento])pj.hab[TALENTO_HAB[pj.talento]]=1;if(pj.raza==="draconido")pj.hab.aliento_draconido=1;
  if(pj.talento==="Chispa Arcana"){const ops=Object.keys(HAB).filter(id=>HAB[id].g==="mana"&&HAB[id].r==="C"&&HAB[id].n===1&&HAB[id].c!==pj.clase&&HAB[id].p);for(let i=0;i<2&&ops.length;i++)pj.hab[ops.splice(Math.random()*ops.length|0,1)[0]]=1}
  if(pj.raza==="humano")pj.puntosHab=(pj.puntosHab||0)+1}
 pj.gastados=pj.gastados||[];pj.libres=pj.libres||0;pj.puntosHab=pj.puntosHab||0;return pj}
const costoHab=(h,N)=>h.gratis?0:Math.max(1,Math.round(RAR_COSTO[h.r]*(N+9)/10));
// Gasto de puntos de habilidad: aprender (1) o subir rango (II nivel 5, III nivel 10). Devuelve error o null.
function precioRango(pj,id){const h=HAB[id],r=pj.hab[id];if(!r)return h.c===pj.clase&&!h.sub&&pj.nivel>=h.n?{pts:1}:null;if(r>=3)return null;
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
const RANGO={esbirro:[.46,.46,1/3],normal:[1.15,1.15,1],elite:[1.84,1.38,2],jefe:[2.65,1.15,5]};
const xpEspecie=esp=>Math.round(3*ESPECIES[esp].nivel*RANGO[ESPECIES[esp].rango][2]);
const V=n=>2*n+4;
function crearMonstruo(esp,extraN=0){const F=FICHA[esp],S=ESPECIES[esp],N=S.nivel+extraN,[mv,md]=RANGO[S.rango];
 const base=k=>(F.altos.includes(k)?13+3*(N-1):(F.bajos||[]).includes(k)?5+(N-1):7+1.5*(N-1))*(.9+Math.random()*.2);
 const a={},crudo={};ATR.forEach(k=>{crudo[k]=base(k);a[k]=(crudo[k]+.45*(2*N+4)/3)*(1+.1/3)}); // equipo natural: 1/3 de una pieza poco común
 const vida=Math.round((10+3*crudo.vit+3*N)*mv);
 return{esp,nombre:S.nombre,N,a,vida,vidaMax:vida,mana:99,ene:99,dm:md,ataca:F.ataca,base:F.base,debil:F.debil,estados:{},mods:[],jefe:S.rango==="jefe",elite:S.rango==="elite"}}

// ---------- personaje en combate ----------
function atrFinal(pj,k){let v=pj.atr[k];Object.values(pj.equipo).forEach(it=>{if(it.atr===k){const f=it.ranura==="arma"?1:1-Math.min(.6,.08*deficit(pj,it));v=v+(conEquipo(v,it)-v)*f}});return v}
function combatientePJ(pj,flojera){const a={};ATR.forEach(k=>a[k]=atrFinal(pj,k));if(flojera)["des","dff","dfm"].forEach(k=>a[k]*=.8);const r=recursos(pj);
 // Peso y requisitos: ir pasado de carga o con armadura/escudo que te queda grande resta velocidad y agilidad; un arma que te queda grande hace menos daño y falla más.
 const sob=sobrecarga(pj);let pes=0;Object.values(pj.equipo).forEach(it=>{if(it.ranura==="cuerpo"||it.ranura==="secundaria")pes+=deficit(pj,it)});
 a.vel*=1-Math.min(.6,sob+.03*pes);a.des*=1-Math.min(.6,sob+.02*pes);
 const ar=pj.equipo.arma,tA=ar?ar.tipo:"no",dA=ar?deficit(pj,ar):0,mA=(1-Math.min(.7,.08*dA))*maestriaDe(pj,tA)/100;
 return{pj:1,nombre:pj.nombre,N:pj.nivel,a,vida:pj.vida,vidaMax:r.vida,mana:pj.mana,manaMax:r.mana,ene:pj.energia,eneMax:r.energia,ataca:CLASES[pj.clase].ataca,
  base:TIPO_ARMA[tA],mArma:mA,penAc:Math.min(.4,.04*dA),debil:pj.raza==="tiflin"?{Fuego:.5}:{},estados:{},mods:[],dm:1,raza:pj.raza,talento:pj.talento,usado:{},rz:SUBRASGO[pj.subclase]||{}}}

// ---------- reglas de combate (Doc Parte 1 y 2a) ----------
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const modSum=(c,k)=>c.mods.reduce((s,m)=>s+(m[k]||0),0);
const apoyo=c=>Math.min(50,10+c.a.car/4);
function vel(c){return c.a.vel*(c.estados.Ralentizado?.5:1)*(1+modSum(c,"vel")/100)}
function atkDe(c,atr){let A=c.a[atr]*(1+modSum(c,"atk")/100);if(c.estados.Debilitado)A*=.75;return A}
function defDe(c,magico){let D=(magico?c.a.dfm:c.a.dff)*(1+modSum(c,"def")/100);if(!magico&&c.estados.Quemadura)D*=.8;return Math.max(1,D)}
function relacion(c,tipo){return c.debil[tipo]??1}
const ETIQ=r=>r>=2?"Muy eficaz":r>1?"Eficaz":r===1?"Normal":r>0?"Poco eficaz":r===0?"No le afecta":"Lo cura";
function probAcierto(at,def,h){if(h&&h.nofalla)return 100;if(def.estados.Enredado||def.estados.Sueño||def.estados.Aturdido)return 100;
 let p=95*(.5+at.a.des/(at.a.des+def.a.des));p*=1-((def.rz||{}).evade||0)/100;if(at.estados.Ceguera)p*=.7;if(h&&h.acierto)p*=1+h.acierto/100;p*=1-modSum(def,"evade")/100;if(at.penAc)p*=1-at.penAc;return clamp(p,25,100)}
// Daño sin azar ni crítico: sirve para el daño estimado del bestiario.
function danioBase(at,def,poder,atr,tipo){const mag=MAGICOS.has(atr);
 let d=poder*.7*atkDe(at,atr)/defDe(def,mag)*(at.N+9)/10*clamp(1+.05*(at.N-def.N),.5,1.5)*relacion(def,tipo)*at.dm;
 if(def.estados.Marcado)d*=1.25;let hace=modSum(at,"hace");if(at.estados.Miedo)hace-=30;d*=1+hace/100;d*=1+modSum(def,"recibe")/100;if(def.defiende)d*=.5;return d}
function rangoDanio(at,def,poder,atr,tipo,arma){const d=danioBase(at,def,poder,atr,tipo)*(arma&&at.mArma!==undefined?at.mArma:1);return[Math.max(d>0?1:0,Math.round(d*.85)),Math.max(d>0?1:0,Math.round(d))]}
function probEstado(at,def,est,base,atr){if(base>=100)return 100;if(def.mods.some(m=>m.inmune))return 0;if(def.inmuneA&&def.inmuneA[est]>0)return 0;
 let p=base*2*at.a[atr]/(at.a[atr]+def.a.vol);if(def.jefe&&["Aturdido","Sueño","Confusión"].includes(est))p/=2;if(est==="Veneno"&&def.raza==="enano")p/=2;return Math.min(95,p)}
const DUR={Veneno:3,Quemadura:3,Sangrado:3,Ralentizado:2,Enredado:2,Aturdido:1,Sueño:3,Miedo:2,Ceguera:2,Debilitado:3,Confusión:2,Marcado:3,Provocado:2};
const vivos=l=>l.filter(c=>c.vida>0&&!c.fuera);

// Resuelve una ronda completa. acc: {tipo:"atacar"|"hab"|"objeto"|"defender"|"huir", id, obj (índice de enemigo)}.
// Devuelve eventos [{txt, a (quién), dano, cura, obj}] y deja C.fin = "victoria"|"derrota"|"huida".
function ronda(C,acc,rnd=Math.random){
 const ev=[],P=C.pj,foto=c=>({v:c.vida,m:c.mana,e:c.ene,f:c.fuera||(c.vida<=0?1:0),ch:Object.keys(c.estados).concat(c.mods.map(m=>m.id)).concat(c.escudo?["Escudo "+c.escudo.v]:[])}),
  log=(txt,x={})=>ev.push({txt,...x,snap:{p:foto(P),e:C.enem.map(foto)}});C.log=log;C.ronda=(C.ronda||0)+1;
 // Huir va primero.
 if(acc.tipo==="huir"){const vm=Math.max(...vivos(C.enem).map(vel));
  let p=clamp(50*vel(P)/vm,10,100)+modSum(P,"huida");if(P.talento==="Pies Ligeros")p=100;if(C.enem.some(e=>e.jefe))p=0;if(P.estados.Enredado)p=0;
  if(rnd()*100<p){log("Escapas.");C.fin="huida";return ev}log("No logras escapar.")}
 const lista=[P,...vivos(C.enem)];const prio=c=>c===P?((acc.tipo==="hab"&&HAB[acc.id].prio)||(C.ronda===1&&P.talento==="Ojo de Vigía")?1:0):0;
 lista.forEach(c=>c._az=rnd());lista.sort((a,b)=>prio(b)-prio(a)||vel(b)-vel(a)||b.a.sue-a.a.sue||a._az-b._az);
 lista.forEach((c,i)=>c._orden=i);
 for(const c of lista){if(C.fin)break;if(c.vida<=0||c.fuera)continue;
  if(!inicioTurno(C,c,log))continue;
  if(c===P){if(acc.tipo!=="huir")accionPJ(C,acc,log,rnd)}else accionMonstruo(C,c,log,rnd);
  finTurno(C,c,log);fin(C)}
 // daño diferido (Palma temblorosa)
 (C.diferido||[]).filter(d=>d.ronda===C.ronda).forEach(d=>{if(d.obj.vida>0&&!C.fin){golpe(C,P,d.obj,{p:d.p,nombre:"Palma temblorosa (eco)",nofalla:1},P.ataca,d.t,log,rnd);fin(C)}});
 return ev}
function fin(C){if(C.pj.vida<=0)C.fin="derrota";else if(!vivos(C.enem).length)C.fin="victoria"}
function inicioTurno(C,c,log){c.defiende=0;const E=c.estados,max=c.vidaMax;
 const dot=(k,f)=>{if(E[k]){const d=Math.max(1,Math.round(max*f));c.vida-=d;log(`${c.nombre} sufre ${d} por ${k}.`,{a:c,dano:d})}};
 dot("Veneno",.05);dot("Quemadura",.05);if(E.Sangrado){const n=4-E.Sangrado.t;dot("Sangrado",.03*n)}
 if(c.vida<=0){if(salvaOrco(c,log))c.vida=1;else{log(`${c.nombre} cae.`);return false}}
 if(E.Aturdido){log(`${c.nombre} está aturdido y pierde el turno.`);return false}
 if(E.Sueño){log(`${c.nombre} duerme.`);return false}
 if(E.Miedo&&Math.random()<.25){log(`${c.nombre} tiembla de miedo y no actúa.`);return false}
 return true}
function finTurno(C,c,log){if(c.vida<=0)return;
 for(const k in c.estados){if(--c.estados[k].t<=0){delete c.estados[k];if(c.jefe&&["Aturdido","Sueño","Confusión"].includes(k))(c.inmuneA=c.inmuneA||{})[k]=3}}
 if(c.inmuneA)for(const k in c.inmuneA)c.inmuneA[k]--;
 c.mods.forEach(m=>{if(m.regen){const h=Math.round(m.regen);c.vida=Math.min(c.vidaMax,c.vida+h);log(`${c.nombre} recupera ${h} de Vida.`,{a:c,cura:h})}});
 c.mods=c.mods.filter(m=>--m.t>0);if(c.escudo&&--c.escudo.t<=0)c.escudo=null;
 if(c.pj){if(!c.estados.Veneno)c.mana=Math.min(c.manaMax,c.mana+Math.max(1,Math.floor(C.pjBase.vol/5)));c.ene=Math.min(c.eneMax,c.ene+Math.max(1,Math.floor(C.pjBase.agu/5)))}}
function salvaOrco(c,log){if(c.pj&&c.raza==="orco"&&!c.usado.orco){c.usado.orco=1;log("Tu furia orca te mantiene en pie con 1 de Vida.");return true}return false}
function ponerEstado(C,at,def,est,base,atr,log,rnd){const p=probEstado(at,def,est,base,atr);const ok=rnd()*100<p;
 if(at.pj&&C.best)C.best(def,"estado",est,ok);
 if(ok){def.estados[est]={t:DUR[est]+(at.pj?C.rangoT||0:0)};log(`${def.nombre}: ${est}.`,{obj:def,estado:est})}else log(`${def.nombre} resiste ${est.toLowerCase()==="sueño"?"el sueño":est}.`,{obj:def,resiste:est});return ok}
// Un golpe: acierto, crítico, daño, escudo, estados. h = {p, t?, nofalla, crit, roba, nombre, est}
function golpe(C,at,def,h,atr,tipo,log,rnd,extra={}){
 if(rnd()*100>=probAcierto(at,def,h)){
  if(at.pj&&C.sauce&&C.sauce()){/* Suerte del Sauce: corrige el fallo en silencio */}
  else if(at.pj&&at.raza==="mediano"&&!at.usado.mediano){at.usado.mediano=1;if(rnd()*100>=probAcierto(at,def,h)){log(`${at.nombre} falla (${h.nombre}).`,{a:at,obj:def,fallo:1,tipo,magico:MAGICOS.has(atr)});return 0}}
  else{log(`${at.nombre} usa ${h.nombre}, pero falla.`,{a:at,obj:def,fallo:1,tipo,magico:MAGICOS.has(atr)});return 0}}
 let d=danioBase(at,def,h.p,atr,tipo)*(.85+rnd()*.15);const conArma=at.pj&&at.mArma!==undefined&&(h.basico||!h.t);if(conArma)d*=at.mArma;
 const rz=at.rz||{},rd=def.rz||{},mg=MAGICOS.has(atr);d*=1+(rz.dmg||0)+(mg?0:rz.dmgFis||0)+(def.jefe||def.elite?rz.vsJefe||0:0);d*=1+((rd.recibe||0)+(mg?rd.recibeMag||0:0))/100;
 const pc=Math.min(40,5+at.a.sue/2)+(h.crit||0)+(rz.crit||0);const esc=at.mods.find(m=>m.critSeguro);
 const crit=extra.critSeguro||esc||rnd()*100<pc;if(crit)d*=1.5;if(esc)at.mods=at.mods.filter(m=>m!==esc);
 if(extra.mult)d*=extra.mult;
 const pot=at.mods.find(m=>m.potencia);if(pot&&MAGICOS.has(atr)&&!h.basico){d*=1.6;at.mods=at.mods.filter(m=>m!==pot)}
 const unG=def.mods.find(m=>m.unGolpe);if(unG)def.mods=def.mods.filter(m=>m!==unG);
 if(at.pj&&C.best)C.best(def,"tipo",tipo);
 const rel=relacion(def,tipo);
 if(rel<0){const c=Math.round(-d);def.vida=Math.min(def.vidaMax,def.vida+c);log(`${h.nombre}: ¡${def.nombre} absorbe el golpe y recupera ${c}!`,{a:def,cura:c});return 0}
 d=rel===0?0:Math.max(1,Math.round(d));
 if(def.escudo&&d>0){const ab=Math.min(def.escudo.v,d);def.escudo.v-=ab;d-=ab;if(def.escudo.v<=0)def.escudo=null;if(ab)log(`El escudo absorbe ${ab}.`)}
 def.vida-=d;if(def.estados.Sueño&&d>0)delete def.estados.Sueño;if(conArma&&d>0&&def!==at&&C.maest)C.maest(def);
 if(def.vida<=0&&salvaOrco(def,log))def.vida=1;
 log(`${at.nombre} usa ${h.nombre}${crit?" ¡crítico!":""}: ${d} de daño${rel!==1?` (${ETIQ(rel).toLowerCase()})`:""}.`,{a:at,obj:def,dano:d,crit,golpe:1,tipo,magico:MAGICOS.has(atr),rel});
 if(h.roba&&d>0){const c=Math.round(d*h.roba);at.vida=Math.min(at.vidaMax,at.vida+c);log(`${at.nombre} recupera ${c} de Vida.`,{a:at,cura:c})}
 if(def.vida<=0){log(`${def.nombre} cae.`);if(rz.matarCura){const c=Math.round(at.vidaMax*rz.matarCura);at.vida=Math.min(at.vidaMax,at.vida+c);log(`${at.nombre} recupera ${c} de Vida.`,{a:at,cura:c})}if(rz.matarEscudo)at.escudo={v:Math.round(rz.matarEscudo*at.a.mag/20),t:3}}
 return d}
function curar(C,c,poder,log,nombre){let h=Math.round(poder*c.a.mag/20*(1+((c.rz||{}).cura||0)));if(c.estados.Veneno)h=Math.round(h/2);delete c.estados.Sangrado;c.vida=Math.min(c.vidaMax,c.vida+h);log(`${nombre}: ${c.nombre} recupera ${h} de Vida.`,{a:c,cura:h})}
function accionPJ(C,acc,log,rnd){const P=C.pj,en=vivos(C.enem);let obj=C.enem[acc.obj];if(!obj||obj.vida<=0||obj.fuera)obj=en[0];
 if(P.estados.Confusión&&rnd()<.3){log("Confundido, te golpeas a ti mismo.");golpe(C,P,P,{p:10,nombre:"Golpe torpe",nofalla:1,basico:1},P.ataca,P.base,log,rnd);return}
 if(acc.tipo==="defender"){P.defiende=1;P.ene=Math.min(P.eneMax,P.ene+Math.floor(C.pjBase.agu/5));log("Te pones en guardia.",{a:P,mejora:1});return}
 if(acc.tipo==="objeto")return usarObjeto(C,acc.id,log);
 if(acc.tipo==="atacar"){const f=P.mods.find(m=>m.basico);golpe(C,P,obj,{p:f?20:10,nombre:"Ataque",basico:1},f?"mag":P.ataca,P.base,log,rnd);return}
 const h=HAB[acc.id],rg=C.rangos[acc.id]||1,costo=costoHab(h,P.N),rec=h.g==="mana"?"mana":"ene";
 if(P[rec]<costo){log(`No tienes ${rec==="mana"?"Maná":"Energía"} para ${h.nombre}.`);return}
 if(h.esp==="aliento"&&P.usado.aliento){log("Ya usaste Segundo aliento en este combate.");return}
 P[rec]-=costo;const atr=h.atr||(h.g==="mana"&&!["paladin","explorador"].includes(C.clase)?"mag":P.ataca);const tipo=h.t||P.base;
 const pw=h.p&&h.p+3*(rg-1);C.rangoT=0;
 const hh={...h,p:pw,nombre:h.nombre};
 if(h.esp==="pacto"){const d=Math.round(P.vidaMax*.1);P.vida-=d;const m=Math.round(P.manaMax*.3);P.mana=Math.min(P.manaMax,P.mana+m);log(`Pacto de sangre: pierdes ${d} de Vida y recuperas ${m} de Maná.`,{a:P,dano:d});if(P.vida<=0&&!salvaOrco(P,log))P.vida=0;else if(P.vida<=0)P.vida=1;return}
 if(h.esp==="aliento"){P.usado.aliento=1;const c=Math.round(P.vidaMax*.2);P.vida=Math.min(P.vidaMax,P.vida+c);log(`Segundo aliento: recuperas ${c} de Vida.`,{a:P,cura:c});return}
 if(h.esp==="pureza"){P.estados={};P.mods.push({id:"Pureza",t:3+rg-1,inmune:1});log("Pureza del cuerpo: quedas limpio e inmune a los estados.");return}
 if(h.esp==="forma"){P.escudo={v:Math.round((25+3*(rg-1))*P.a.mag/20),t:4};P.mods.push({id:"Forma salvaje",t:4,basico:1});log("Te transformas en bestia.");return}
 if(h.esp==="calmar"){if(!FICHA[obj.esp].animal){log(`${obj.nombre} no es un animal: Calmar no funciona.`);return}
  if(rnd()*100<Math.min(95,60*2*P.a.car/(P.a.car+obj.a.vol))){obj.fuera="calmado";log(`${obj.nombre} se calma y se aleja.`)}else log(`${obj.nombre} no se calma.`);return}
 if(h.cura){curar(C,P,h.cura+3*(rg-1),log,h.nombre);return}
 if(h.escudo){P.escudo={v:Math.round((h.escudo+3*(rg-1))*P.a[h.atr||"mag"]/20),t:3};log(`${h.nombre}: un escudo de ${P.escudo.v} te protege.`,{a:P,mejora:1});return}
 if(h.regen){P.mods=P.mods.filter(m=>m.id!=="Regeneración");P.mods.push({id:"Regeneración",t:3,regen:(h.regen+3*(rg-1))*P.a.mag/20});log(`${h.nombre}: te regeneras.`,{a:P,mejora:1});return}
 if(h.mej){P.mods=P.mods.filter(m=>m.id!==h.mej.id);P.mods.push({...h.mej});log(`Usas ${h.nombre}.`,{a:P,mejora:1});return}
 if(h.anima||h.protege){const v=apoyo(P);if(h.anima){P.mods=P.mods.filter(m=>m.id!=="Ánimo");P.mods.push({id:"Ánimo",t:3,hace:v})}if(h.protege){P.mods=P.mods.filter(m=>m.id!=="Protección");P.mods.push({id:"Protección",t:3,def:v})}log(`${h.nombre}: ${[h.anima&&"Ánimo",h.protege&&"Protección"].filter(Boolean).join(" y ")} (+${Math.round(v)} %).`,{a:P,mejora:1});return}
 const objetivos=h.todos?en:[obj];
 for(const o of objetivos){if(o.vida<=0)continue;
  if(pw){let extra={};if(h.esp==="furtivo"&&(P._orden<o._orden||Object.keys(o.estados).length))extra.critSeguro=1;if(h.esp==="mortal"&&o.vida<o.vidaMax*.3)extra.mult=2;
   let total=0;for(let g=0;g<(h.golpes||1)&&o.vida>0;g++)total+=golpe(C,P,o,hh,atr,tipo,log,rnd,extra);
   if(h.esp==="palma")(C.diferido=C.diferido||[]).push({ronda:C.ronda+1,obj:o,p:pw,t:tipo});
   if(h.est&&o.vida>0&&total>0)ponerEstado(C,P,o,h.est[0],h.est[1]+10*(rg-1),atr,log,rnd)}
  else if(h.est)ponerEstado(C,P,o,h.est[0],h.est[1]+10*(rg-1),atr,log,rnd)}
 if(h.presteza){P.mods=P.mods.filter(m=>m.id!=="Presteza");P.mods.push({id:"Presteza",t:3,vel:apoyo(P)})}
 P.mods=P.mods.filter(m=>!(m.id==="Escondido"))}
function accionMonstruo(C,m,log,rnd){const F=FICHA[m.esp],P=C.pj;
 if(F.huye&&m.vida<m.vidaMax*F.huye&&rnd()<.5){m.fuera="huyó";log(`${m.nombre} huye despavorido.`);return}
 if(F.grito&&!m.grito&&m.vida<m.vidaMax*.5){m.grito=1;const n=[crearMonstruo("trasgo"),crearMonstruo("trasgo")];C.enem.push(...n);log(`${m.nombre} lanza su grito de banda: ¡llegan 2 trasgos!`);C.nuevos=1;return}
 if(m.estados.Confusión&&rnd()<.3){log(`${m.nombre}, confundido, se golpea a sí mismo.`);golpe(C,m,m,{p:10,nombre:"golpe torpe",nofalla:1},m.ataca,m.base,log,rnd);return}
 const h=rnd()<.5?{nombre:"Ataque",p:10,t:m.base}:F.habs[rnd()*F.habs.length|0];
 if(C.bestVisto)C.bestVisto(m,h);
 if(h.aullido){vivos(C.enem).filter(o=>o.esp===m.esp).forEach(o=>{o.mods=o.mods.filter(x=>x.id!=="Ánimo");o.mods.push({id:"Ánimo",t:3,hace:apoyo(o)})});log(`${m.nombre} aúlla: la manada se anima.`,{a:m,mejora:1});return}
 if(h.p){const d=golpe(C,m,P,h,m.ataca,h.t||m.base,log,rnd);if(h.est&&d>0&&P.vida>0)ponerEstado(C,m,P,h.est[0],h.est[1],m.ataca,log,rnd)}
 else if(h.est)ponerEstado(C,m,P,h.est[0],h.est[1],m.ataca,log,rnd)}

// ---------- objetos y precios (Doc Parte 3) ----------
const OBJ={
 pocion_menor:{nombre:"Poción de Vida menor",icono:"pocion",precio:10,vida:25,d:"Cura 25 de Vida"},
 pocion:{nombre:"Poción de Vida",icono:"pocion",precio:30,vida:60,d:"Cura 60 de Vida"},
 tonico_mana_menor:{nombre:"Tónico de Maná menor",icono:"tonico_mana",precio:15,mana:15,d:"Recupera 15 de Maná"},
 tonico_mana:{nombre:"Tónico de Maná",icono:"tonico_mana",precio:45,mana:35,d:"Recupera 35 de Maná"},
 tonico_ene_menor:{nombre:"Tónico de Energía menor",icono:"tonico_ene",precio:15,ene:15,d:"Recupera 15 de Energía"},
 tonico_ene:{nombre:"Tónico de Energía",icono:"tonico_ene",precio:45,ene:35,d:"Recupera 35 de Energía"},
 antidoto:{nombre:"Antídoto",icono:"antidoto",precio:10,quita:["Veneno"],d:"Quita Veneno"},
 vendas:{nombre:"Vendas",icono:"vendas",precio:10,quita:["Sangrado"],d:"Quita Sangrado"},
 unguento:{nombre:"Ungüento",icono:"antidoto",precio:15,quita:["Quemadura"],d:"Quita Quemadura"},
 agua_bendita:{nombre:"Agua bendita",icono:"tonico_mana",precio:30,quita:["Miedo","Confusión"],d:"Quita Miedo y Confusión"},
 racion:{nombre:"Ración de viaje",icono:"racion",precio:4,eneP:.2,d:"+20 % de Energía"}};
const consumible=(id,n=1)=>({id,nombre:OBJ[id].nombre,tipo:OBJ[id].icono,n});
function usarObjeto(C,id,log){const P=C.pj,o=OBJ[id],inv=C.inv,it=inv.find(i=>i.id===id);if(!it)return;
 if(--it.n<=0)inv.splice(inv.indexOf(it),1);
 const partes=[];if(o.vida){let h=o.vida;if(P.estados.Veneno)h=Math.round(h/2);delete P.estados.Sangrado;h=Math.min(h,P.vidaMax-P.vida);P.vida+=h;partes.push(`+${h} Vida`);log(`Bebes ${o.nombre}: +${h} de Vida.`,{a:P,cura:h});return}
 if(o.mana){const h=Math.min(o.mana,P.manaMax-P.mana);P.mana+=h;partes.push(`+${h} Maná`)}
 if(o.ene||o.eneP){const h=Math.min(o.ene||Math.round(P.eneMax*o.eneP),P.eneMax-P.ene);P.ene+=h;partes.push(`+${h} Energía`)}
 if(o.quita){o.quita.forEach(k=>delete P.estados[k]);partes.push("quita "+o.quita.join(" y "))}
 log(`Usas ${o.nombre}: ${partes.join(", ")}.`,{a:P,mejora:1})}
const precioEquipo=(r,n)=>Math.round({"Común":3,"Poco común":6,"Raro":20,"Épico":60,"Legendario":200}[r]*V(n)*(n+19)/20);
function valor(it){if(it.valor)return it.valor;if(it.id&&OBJ[it.id])return OBJ[it.id].precio;if(it.ranura)return precioEquipo(it.rareza,it.nivel);return 1}
const precioVenta=it=>Math.max(1,Math.floor(valor(it)/2));
const MAT_F=[.5,1.5,5];
function material(esp,k,n=1){const F=FICHA[esp],m=k==="extra"?F.extra:F.mat[k],N=ESPECIES[esp].nivel;return{id:m[0],nombre:m[1],tipo:m[2],n,material:1,valor:Math.max(1,Math.round(MAT_F[k==="extra"?0:k]*V(N))),rareza:["Común","Poco común","Raro"][k==="extra"?0:k]}}
// Botín de un monstruo derrotado (tabla de la Parte 3).
function botin(m,rnd=Math.random){const S=ESPECIES[m.esp],F=FICHA[m.esp],r=S.rango,N=S.nivel,out=[];let cobre=0;const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
 const nCom={esbirro:rnd()<.6?1:0,normal:ri(1,3),elite:ri(2,4),jefe:ri(4,6)}[r];
 if(F.mat[0]&&nCom)out.push(material(m.esp,0,F.humano?Math.max(1,nCom>>1):nCom));
 if(F.extra&&nCom)out.push(material(m.esp,"extra",ri(1,2)));
 if(F.mat[1]&&rnd()<{esbirro:.08,normal:.25,elite:.5,jefe:1}[r])out.push(material(m.esp,1));
 if(F.mat[2]&&rnd()<{esbirro:.01,normal:.03,elite:.15,jefe:1}[r])out.push(material(m.esp,2));
 if(F.humano)cobre=Math.round((.5+rnd())*V(N)*RANGO[r][2]);
 if(m.esp==="grukk"){out.push({nombre:"Hacha de Grukk",ranura:"arma",tipo:"hacha",rareza:"Poco común",nivel:4,atr:"fue"},{nombre:"Ojo de vidrio",ranura:"cuello",tipo:"amuleto",rareza:"Raro",nivel:4,atr:"per"})}
 else if(r==="normal"&&rnd()<.02)out.push(pieza("espada",N,"Común","fue"));
 return{items:out,cobre}}

// ---------- niveles y muerte (Doc Parte 1) ----------
function ganarXP(pj,x){pj.xp+=x;let sube=0;while(pj.nivel<100&&pj.xp>=xpSubir(pj.nivel)){pj.xp-=xpSubir(pj.nivel);const r0=recursos(pj);pj.nivel++;
  ATR.forEach(k=>pj.atr[k]++);CLASES[pj.clase].clave.forEach(k=>pj.atr[k]++);pj.libres+=2;pj.puntosHab+=2;sube++;
  const r1=recursos(pj);pj.vida+=r1.vida-r0.vida;pj.mana+=r1.mana-r0.mana;pj.energia+=r1.energia-r0.energia}return sube}
function ponerLibre(pj,k){if(pj.libres<1)return;pj.libres--;pj.atr[k]++;pj.gastados.push(k)}
// Cae: −1 nivel (al inicio de ese nivel), −10 % del oro; pierde los atributos de ese nivel, incluidos sus 2 puntos libres.
function morir(pj){const perdido=Math.floor(pj.cobre*.1);pj.cobre-=perdido;
 if(pj.nivel>1){pj.nivel--;ATR.forEach(k=>pj.atr[k]--);CLASES[pj.clase].clave.forEach(k=>pj.atr[k]--);
  let quita=2;const q=Math.min(quita,pj.libres);pj.libres-=q;quita-=q;while(quita-->0&&pj.gastados.length)pj.atr[pj.gastados.pop()]--;
  pj.puntosHab=Math.max(0,pj.puntosHab-2)}
 pj.xp=0;const r=recursos(pj);pj.vida=Math.max(1,Math.round(r.vida*.25));pj.mana=Math.min(pj.mana,r.mana);pj.energia=Math.min(pj.energia,r.energia);return perdido}

// ---------- tiendas, servicios y misiones (Doc Parte 3) ----------
const NOMBRE_PIEZA={espada:["Espada corta","Espada de hierro","Espada larga"],hacha:["Hacha de mano","Hacha de hierro","Hacha de guerra"],maza:["Maza","Maza de hierro","Maza de pinchos"],lanza:["Lanza","Lanza de hierro","Partesana"],daga:["Daga","Daga de hierro","Puñal fino"],
 arco:["Arco corto","Arco de tejo","Arco largo"],baculo:["Báculo de fresno","Báculo de roble","Báculo rúnico"],cuero:["Jubón de cuero","Cuero tachonado","Cuero endurecido"],malla:["Cota de malla","Cota de anillas","Cota de escamas"],
 redondo:["Escudo redondo","Escudo reforzado","Escudo de roble y hierro"],cometa:["Escudo de cometa","Cometa de hierro","Cometa templada"],amuleto:["Amuleto de hueso","Amuleto de cobre","Amuleto de plata"]};
const RANURA_DE=t=>["cuero","malla","tela"].includes(t)?"cuerpo":["redondo","cometa"].includes(t)?"secundaria":t==="amuleto"?"cuello":"arma";
function pieza(tipo,nivel,rareza,atrArma){const ran=RANURA_DE(tipo),i=nivel>=5?2:nivel>=3?1:0;
 return{nombre:NOMBRE_PIEZA[tipo][i]+(rareza==="Poco común"&&ran!=="cuello"&&["espada","hacha","maza","lanza","daga","malla","redondo","cometa"].includes(tipo)?" de Yunquehondo":""),ranura:ran,tipo,rareza,nivel,
  atr:ran==="arma"?atrArma:ran==="cuello"?"dfm":"dff",dosManos:ran==="arma"&&DOS_MANOS.includes(tipo)}}
const TIENDAS={
 almacen:{npc:"corvin",nombre:"Almacén Merlán",vende:pj=>["pocion_menor","pocion","tonico_mana_menor","tonico_mana","tonico_ene_menor","tonico_ene","antidoto","vendas","unguento","agua_bendita","racion"].map(id=>consumible(id)).concat([1,3].flatMap(n=>["arco","baculo","amuleto"].map(t=>pieza(t,n,"Común",CLASES[pj.clase].ataca))))},
 herreria:{npc:"brokk",nombre:"Herrería Yunquehondo",vende:pj=>{const a=CLASES[pj.clase].ataca,l=[];
  [1,3,5].forEach(n=>["espada","hacha","maza","lanza","daga","cuero","malla","redondo"].forEach(t=>l.push(pieza(t,n,"Común",a))));
  [3,5].forEach(n=>["espada","hacha","maza","malla","cometa"].forEach(t=>l.push(pieza(t,n,"Poco común",a))));return l}},
 horno:{npc:"fenna",nombre:"Horno y Despensa Trigal",vende:()=>[consumible("racion")]}};
function descuento(pj){return(pj.talento==="Ojo de Mercader"?.1:0)+(pj.talento==="Lengua de Plata"?.1:0)}
const precioCompra=(pj,it)=>Math.max(1,Math.round(valor(it)*(1-descuento(pj))));
const precioVentaPJ=(pj,it)=>Math.max(1,Math.floor(valor(it)*(.5+(pj.talento==="Ojo de Mercader"?.1:0))));
// XP = K × 3N, oro = K × 2V (Parte 3).
const MISIONES=[
 {id:"ratas",titulo:"Ratas en el granero",nivel:1,K:1,esp:"rata",n:6,desc:"Las ratas se comen el granero de los Trigal, en los Llanos. Nilo pide que alguien acabe con 6."},
 {id:"chupa",titulo:"Chupasangres de noche",nivel:1,K:1,esp:"chupasangre",n:3,desc:"De noche, los chupasangres pican al ganado de los Llanos. Mata 3. Ojo con la medianoche."},
 {id:"carne",titulo:"Carne para el horno",nivel:2,K:1,entrega:"carne_jabali",n:2,desc:"Fenna necesita carne de jabalí cornudo para sus empanadas. Trae 2 piezas al gremio."},
 {id:"lobos",titulo:"Lobos en los rebaños",nivel:2,K:2,esp:"lobo",n:6,desc:"Las manadas de lobos de pradera bajan de las colinas del noroeste. Mata 6."},
 {id:"trasgos",titulo:"Trasgos en el camino",nivel:2,K:2,esp:"trasgo",n:4,desc:"Trasgos merodean junto a la charca del este y asaltan a los viajeros. Mata 4."},
 {id:"grukk",titulo:"La banda de Grukk",nivel:4,K:5,esp:"grukk",n:1,desc:"Grukk el Tuerto se hizo fuerte en la Torre del Vigía, al noreste de los Llanos. Peligro: es un jefe y no se puede huir de él."}];
const premioMision=m=>({xp:m.K*3*m.nivel,cobre:m.K*2*V(m.nivel)});
if(typeof module!=="undefined")module.exports={tamGrupo,regenVida,HAB,FICHA,crearMonstruo,combatientePJ,ronda,botin,ganarXP,morir,migrarPJ,gastarHab,precioEquipo,premioMision,MISIONES,xpEspecie,rangoDanio,probAcierto,vivos,pieza,ponerLibre};

// Tamaño del grupo al hacer contacto: el motor lo elige al azar dentro del rango de la especie.
const GRUPO={rata:[2,4],chupasangre:[1,2],jabali:[1,1],lobo:[2,3],trasgo:[2,3],grukk:[1,1]};
// Los grupos pequeños son más comunes: con rata [2,4] sale 2 el 58 %, 3 el 24 % y 4 el 18 %.
function tamGrupo(esp,rnd=Math.random){const[a,b]=GRUPO[esp]||[1,1];return a+Math.floor(Math.pow(rnd(),2)*(b-a+1))}
console.assert(tamGrupo("rata",()=>.75)===3&&tamGrupo("rata",()=>.5)===2&&tamGrupo("rata",()=>.99)===4,"tamGrupo");
// Escala de cada especie en la escena de combate (el personaje va a 3): rata pequeña, lobo del tamaño del personaje, jefes grandes. En el mapa se usa TAM/3.
const TAM={rata:1.5,chupasangre:1.5,jabali:2.5,lobo:3.5,trasgo:2.5,grukk:3.8};
// Vida que se recupera por hora fuera de combate (depende de la Vitalidad).
const regenVida=pj=>1+Math.floor(pj.atr.vit/5);
// Para qué sirve cada atributo (ayuda al pasar el ratón).
const ATR_DESC={fue:"Daño de las armas pesadas y de las técnicas de Fuerza (guerrero, bárbaro, paladín). Cada punto añade 2 kg a lo que puedes cargar.",des:"Daño de armas finas y a distancia. Acertar tus golpes y esquivar los del rival.",mag:"Daño de los hechizos y cuánto curan. También tu Maná máximo (2 por punto).",sue:"Probabilidad de crítico (5 % + Suerte ÷ 2, máximo 40 %). Desempata quién actúa primero.",
 vel:"Quién actúa primero en cada ronda y la probabilidad de huir.",dff:"Reduce el daño de golpes físicos y de armas.",dfm:"Reduce el daño de hechizos y ataques mágicos.",vit:"Vida máxima (3 por punto) y cuánta Vida recuperas por hora.",
 agu:"Energía máxima (2 por punto) y cuánta recuperas cada turno (Aguante ÷ 5). Defender te da más.",vol:"Resistir estados alterados (veneno, sueño, miedo…) y recuperar Maná cada turno (Voluntad ÷ 5).",int:"Oficios como la alquimia y la herrería, y entender lo que ves. Más uso con la IA (parte 3).",car:"Fuerza de tus apoyos (Ánimo, Protección: +10 % + Carisma ÷ 4) y trato con la gente.",per:"Notar trampas, objetos ocultos y mentiras. Más uso con la IA (parte 3)."};
const ACC_DESC={atacar:"Golpe básico con tu arma (Poder 10). No gasta nada.",tec:"Habilidades que gastan Energía.",hech:"Habilidades que gastan Maná.",obj:"Pociones, tónicos y remedios de tu bolsa. Usar uno gasta tu turno.",
 defender:"Recibes la mitad del daño hasta tu próximo turno y recuperas Energía extra (Aguante ÷ 5).",huir:"Intentas escapar. Depende de tu Velocidad contra la del enemigo más rápido. Si fallas, te atacan."};

// ---------- subclases (Doc Parte 2b) ----------
// [nombre, se asigna si, rasgo (texto), rz = efecto numérico del rasgo que aplica el motor, habilidad poco común]
// atajo: los rasgos que no son un número simple (tótems, oleada salvaje, compañero animal…) solo se describen por ahora.
const SUBCLASES={
 barbaro:[["Sangre Roja","Pelea sin medir el riesgo y abusa de Furia","+10 puntos de probabilidad de crítico",{crit:10},{nombre:"Frenesí",p:10,golpes:2}],
  ["Espíritu Animal","Convive con bestias, rastrea, protege a los suyos","Tótem del oso: −15 % de daño recibido",{recibe:-15},{nombre:"Llamada del tótem",anima:1,protege:1}]],
 guerrero:[["Campeón","Busca el combate directo y la gloria","+10 puntos de probabilidad de crítico",{crit:10},{nombre:"Golpe poderoso",p:20}],
  ["Maestro de Batalla","Pelea con táctica, combina habilidades","Disciplina táctica: +10 % de daño",{dmg:.1},{nombre:"Desarme",p:10,est:["Debilitado",60]}],
  ["Caballero Arcano","Se interesa por la magia, lee, visita al templo o a Sareth","Recibe −10 % de daño mágico",{recibeMag:-10},{nombre:"Golpe arcano",p:15,t:"Arcano",atr:"fue"}]],
 monje:[["Mano Abierta","Pelea sin armas y con disciplina","+10 % de daño físico",{dmgFis:.1},{nombre:"Palma abierta",p:15,t:"Contundente",est:["Aturdido",30]}],
  ["Camino de la Sombra","Se mueve de noche, espía, evita ser visto","Los enemigos tienen −10 % de acierto contra él",{evade:10},{nombre:"Paso sombrío",p:15,t:"Sombra",prio:1}],
  ["Cuatro Elementos","Medita, busca la naturaleza y lo espiritual","+10 % de daño",{dmg:.1},{nombre:"Ola elemental",p:12,t:"Viento",todos:1}]],
 picaro:[["Ladrón","Roba, regatea, se queda con lo ajeno","Saca más oro del botín",{oro:.25},{nombre:"Mano rápida",p:10,prio:1}],
  ["Asesino","Elimina objetivos con sigilo y sangre fría","+10 puntos de probabilidad de crítico",{crit:10},{nombre:"Asesinar",p:20,crit:30}],
  ["Embaucador Arcano","Engaña, usa trucos, se acerca a la magia","Los enemigos tienen −10 % de acierto contra él",{evade:10},{nombre:"Distracción arcana",est:["Ceguera",70],g:"mana"}]],
 custodio:[["Baluarte","Protege a otros, se pone delante","Recibe −10 % de daño",{recibe:-10},{nombre:"Escudo compartido",escudo:12,atr:"dff"}],
  ["Centinela","Vigila refugios, caravanas y la noche","Recibe −10 % de daño mágico",{recibeMag:-10},{nombre:"Guardia firme",est:["Provocado",60],todos:1}]],
 bardo:[["Escuela de la Pluma","Pregunta, investiga, colecciona historias","+10 % de daño",{dmg:.1},{nombre:"Palabras cortantes",p:10,t:"Psíquico",est:["Confusión",30]}],
  ["Escuela del Estandarte","Anima y lidera a otros en combate","Sus curaciones curan un 10 % más",{cura:.1},{nombre:"Inspiración de combate",anima:1,presteza:1}]],
 brujo:[["Pacto del Bosque Velado","Engaña, seduce, hace tratos","Los enemigos tienen −10 % de acierto contra él",{evade:10},{nombre:"Presencia feérica",est:["Miedo",50],todos:1}],
  ["Pacto de la Brasa","Es agresivo y no perdona","Al derrotar a un enemigo gana un escudo",{matarEscudo:10},{nombre:"Reprensión infernal",p:20,t:"Fuego"}],
  ["Pacto del Abismo","Persigue secretos y lo prohibido","+10 % de daño",{dmg:.1},{nombre:"Susurros del abismo",p:15,t:"Psíquico",est:["Miedo",30]}]],
 clerigo:[["Vida y Luz","Cura y protege a todos","Sus curaciones curan un 20 % más",{cura:.2},{nombre:"Rayo de luz",p:15,t:"Luz",est:["Ceguera",30]}],
  ["Naturaleza","Cuida animales, campos y bosque","Recibe −10 % de daño mágico",{recibeMag:-10},{nombre:"Furia de la cosecha",p:12,t:"Naturaleza",todos:1}],
  ["Conocimiento","Lee, estudia, busca la verdad","+10 % de daño",{dmg:.1},{nombre:"Lectura de mente",p:15,t:"Psíquico",est:["Marcado",30]}],
  ["Tempestad y Superchería","Arriesga, viaja, confía en la suerte","+10 puntos de probabilidad de crítico",{crit:10},{nombre:"Ola atronadora",p:12,t:"Agua",todos:1}],
  ["Guerra","Pelea en primera línea","+10 % de daño físico",{dmgFis:.1},{nombre:"Golpe guiado",p:17,nofalla:1,atr:"fue"}]],
 druida:[["Círculo de la Tierra","Cuida el equilibrio y estudia plantas y piedras","Recibe −10 % de daño",{recibe:-10},{nombre:"Muro de piedras",p:15,t:"Roca",est:["Aturdido",30]}],
  ["Círculo de la Luna","Vive como una bestia, caza y se transforma","+10 % de daño físico",{dmgFis:.1},{nombre:"Zarpazo lunar",p:15,t:"Cortante",est:["Sangrado",30]}]],
 hechicero:[["Linaje Dracónico","Muestra orgullo, fuerza y dominio","+10 % de daño",{dmg:.1},{nombre:"Aliento ancestral",p:12,t:"Fuego",todos:1}],
  ["Magia Salvaje","Actúa por impulso y le pasan cosas raras","+10 puntos de probabilidad de crítico",{crit:10},{nombre:"Oleada caótica",p:20,t:"Arcano"}]],
 mago:[["Abjuración","Se protege y protege a otros","Recibe −15 % de daño mágico",{recibeMag:-15},{nombre:"Contrahechizo",prio:1,escudo:20}],
  ["Conjuración","Resuelve con objetos y criaturas","Sus curaciones curan un 10 % más",{cura:.1},{nombre:"Invocar elemental menor",p:10,golpes:2,t:"Fuego"}],
  ["Adivinación","Investiga, anticipa, pregunta por el futuro","Los enemigos tienen −10 % de acierto contra él",{evade:10},{nombre:"Prever",mej:{id:"Prever",t:2,evade:30},d:"2 turnos: −30 % de acierto en tu contra"}],
  ["Encantamiento","Convence, manipula, conversa","+10 % de daño",{dmg:.1},{nombre:"Hechizar",est:["Confusión",70]}],
  ["Evocación","Busca el daño puro","+10 % de daño",{dmg:.1},{nombre:"Explosión arcana",p:20,t:"Arcano"}],
  ["Ilusión","Engaña y evita el choque directo","Los enemigos tienen −15 % de acierto contra él",{evade:15},{nombre:"Doble ilusorio",mej:{id:"Doble ilusorio",t:2,recibe:-100,unGolpe:1},d:"El siguiente golpe en 2 turnos lo recibe la ilusión"}],
  ["Nigromancia","Se acerca a la muerte, los muertos o la piedra sed","Al derrotar a un enemigo recupera un 10 % de su Vida",{matarCura:.1},{nombre:"Toque necrótico",p:15,t:"Necrótico",roba:.3}],
  ["Transmutación","Experimenta con materiales y alquimia","Recibe −10 % de daño",{recibe:-10},{nombre:"Piel de piedra",protege:1}]],
 paladin:[["Devoción","Cumple su palabra y defiende al débil","Sus curaciones curan un 10 % más",{cura:.1},{nombre:"Arma sagrada",mej:{id:"Arma sagrada",t:3,hace:15},d:"3 turnos: +15 % de daño"}],
  ["Antiguos","Protege la naturaleza, la belleza y la alegría","Recibe −20 % de daño mágico",{recibeMag:-20},{nombre:"Abrazo de los antiguos",est:["Enredado",70]}],
  ["Venganza","Persigue a quien hizo daño, sin descanso","+10 % de daño",{dmg:.1},{nombre:"Voto de enemistad",est:["Marcado",100],anima:1}]],
 explorador:[["Cazador","Caza presas grandes y misiones de bestias","+20 % de daño contra élites y jefes",{vsJefe:.2},{nombre:"Volea",p:12,t:"Perforante",todos:1}],
  ["Señor de Bestias","Cuida y se hace amigo de animales","+10 % de daño",{dmg:.1},{nombre:"Orden de ataque",p:20}]]};
// Cada habilidad de subclase entra en HAB (rareza Poco común, nivel 3). Solo la aprende quien recibe esa subclase.
const SUBRASGO={};
for(const[c,l]of Object.entries(SUBCLASES))l.forEach(([nom,,,rz,h])=>{const id="sub_"+nom.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/\W+/g,"_");
 HAB[id]={c,n:3,r:"P",g:CLASES[c]&&["fue","des","dff","vel"].includes(CLASES[c].ataca)?"ene":"mana",sub:nom,...h};SUBRASGO[nom]={...rz,hab:id}});
function asignarSubclase(pj,nom){const s=(SUBCLASES[pj.clase]||[]).find(x=>x[0]===nom);if(!s||pj.subclase)return false;pj.subclase=nom;pj.hab[SUBRASGO[nom].hab]=1;return true}
