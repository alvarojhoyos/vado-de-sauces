// Evolución de habilidades (nivel 25). Aprobado en 05-decisiones, sección 3: 3 puntos y un paso más de rareza. La de nivel 60 no está hecha.
// Es un cuarto rango de las habilidades de clase y de subclase: pj.hab[id]=4. Va después de codice.js (usa la rareza Épico) y antes de glosario.js.
// Toda evolución da lo mismo que un paso de rareza (Poder, cura o escudo +5; +4 si alcanza a varios) y además lo que diga su ficha.
// Una evolución nunca cambia a quién apunta la habilidad ni su prioridad: el menú y la red leen eso de la habilidad base.
const EVO_RANGO=4,EVO_NIVEL=25,EVO_PTS=3,EVO_RAR={C:"P",P:"R",R:"E"};
const evoMej=(id,t,x)=>({y:{mej:{id,t,...x}}}),evoEst=(e,n)=>({y:{est:[e,n]}}),evoLimpia={y:{limpia:1}};
// id: [nombre nuevo, qué gana]. Mismos campos que HAB; mej se mezcla con la mejora que ya tenía.
const EVO={
 golpe_brutal:["Trilla mayor",{est:["Sangrado",35]}],furia:["Arrebato rojo",{mej:{atk:45}}],grito_salvaje:["Alarido que quiebra",evoEst("Debilitado",50)],
 hachazo_giratorio:["Siega entera",{est:["Sangrado",30]}],sed_de_sangre:["Hambre de manada",{roba:.45}],golpe_imparable:["Alud de piedra",{est:["Aturdido",30]}],
 tajo:["Tajo hondo",{est:["Sangrado",35]}],segundo_aliento:["Resuello de veterano",{v:40,...evoLimpia}],embestida:["Arremetida de toro",evoMej("Empuje",2,{hace:10})],
 golpe_barrido:["Guadañazo largo",{est:["Debilitado",30]}],postura_defensiva:["Pie de roca",{mej:{hace:0}}],acometida:["Carga de Trigoalto",{est:["Aturdido",35]}],
 rafaga_de_golpes:["Aguacero de nudillos",{crit:10}],esquiva:["Cimbreo de junco",{mej:{evade:50}}],golpe_aturdidor:["Nudillo de hierro",evoEst("Debilitado",35)],
 paso_del_viento:["Paso de vendaval",{crit:10}],palma_temblorosa:["Palma de trueno",{est:["Ralentizado",40]}],pureza_del_cuerpo:["Agua de manantial",{v:6,...evoMej("Manantial",3,{recibe:-15})}],
 ataque_furtivo:["Navaja sin ruido",{est:["Sangrado",35]}],retirada_astuta:["Desvanecerse",{mej:{evade:70,huida:100}}],dardo_envenenado:["Dardo de cicuta negra",evoEst("Debilitado",40)],
 esquiva_asombrosa:["Pellejo de serpiente",{mej:{recibe:-75}}],punalada:["Puñalada de luna nueva",{crit:35}],golpe_mortal:["Remate limpio",{nofalla:1}],
 golpe_de_escudo:["Choque de escudo",evoMej("Guardia alta",2,{recibe:-10})],provocar:["Desafío",evoMej("Desafío",2,{def:20})],muro:["Muralla de escudos",{mej:{recibe:-60}}],
 interponerse:["Cuerpo por delante",{mej:{recibe:-50}}],embate_de_escudo:["Embate de muralla",{est:["Ralentizado",40]}],bastion:["Gran bastión",{mej:{recibe:-45}}],
 burla_hiriente:["Pulla que escuece",evoEst("Miedo",30)],cancion_de_animo:["Copla de victoria",{presteza:1}],nana:["Arrullo hondo",evoEst("Debilitado",40)],
 acorde_atronador:["Acorde de trueno",{est:["Aturdido",20]}],cancion_de_descanso:["Copla de la lumbre",evoLimpia],himno_heroico:["Himno de los siete sauces",evoMej("Himno",3,{recibe:-15})],
 descarga_sobrenatural:["Saeta del pozo",{est:["Debilitado",35]}],maleficio:["Mal de ojo viejo",evoEst("Debilitado",50)],brazo_de_las_sombras:["Zarpa hambrienta",{roba:.25}],
 pacto_de_sangre:["Trato cerrado",{v:65}],rafaga_sobrenatural:["Tres saetas negras",{est:["Marcado",30]}],hambre_del_vacio:["Hambre del fondo",{roba:.15}],
 curar_heridas:["Calor de hogar",evoLimpia],llama_sagrada:["Llama que no tiembla",{est:["Ceguera",35]}],bendicion:["Favor del alba",evoMej("Alba",3,{recibe:-10})],
 palabra_de_curacion:["Susurro de Aurel",evoMej("Susurro",2,{recibe:-15})],guardian_espiritual:["Cirios del umbral",{est:["Ceguera",30]}],curacion_en_masa:["Hogar de todos",evoMej("Hogar",2,{recibe:-15})],
 latigo_de_espinas:["Zarzal",{est:["Enredado",35]}],bayas_curativas:["Moras maduras",evoLimpia],enredadera:["Maraña de espinas",evoEst("Veneno",50)],
 rayo_de_luna:["Luna llena sobre el río",{est:["Ceguera",35]}],tormenta_de_granizo:["Pedrisco de montaña",{est:["Ralentizado",35]}],forma_salvaje:["Piel de gran bestia",{v:36,...evoMej("Gran bestia",4,{recibe:-15})}],
 rayo_de_fuego:["Pavesa viva",{est:["Quemadura",40]}],proyectil_magico:["Luceros del alba",{est:["Ceguera",30]}],rociada_de_color:["Fulgor blanco",evoEst("Marcado",40)],
 relampago:["Centella ramificada",{est:["Aturdido",25]}],bola_de_fuego:["Estallido de fragua",{est:["Quemadura",35]}],potenciar:["Sangre en llamas",{mej:{potencia:2.3}}],
 rayo_de_escarcha:["Rayo de glaciar",evoEst("Debilitado",35)],escudo_arcano:["Guarda de tinta doble",evoMej("Guarda doble",2,{recibe:-10})],dormir:["Sopor profundo",evoEst("Debilitado",40)],
 flecha_acida:["Saeta corrosiva",evoEst("Debilitado",35)],cono_de_frio:["Ventisca de invierno",{est:["Ralentizado",35]}],rayo:["Descarga del cielo",{crit:15}],
 golpe_divino:["Golpe de voto",{roba:.2}],imposicion_de_manos:["Palma de luz",evoLimpia],escudo_de_fe:["Escudo del alba",evoMej("Escudo del alba",3,{def:15})],
 castigo_atronador:["Juramento de tormenta",evoEst("Debilitado",35)],aura_de_proteccion:["Cobijo de todos",evoMej("Cobijo",3,{recibe:-15})],castigo_luminoso:["Golpe de mediodía",{nofalla:1}],
 disparo_certero:["Saeta infalible",{crit:15}],marca_del_cazador:["Rastro abierto",evoEst("Ralentizado",50)],lluvia_de_flechas:["Tormenta de flechas",{est:["Sangrado",30]}],
 trampa_de_cazador:["Cepo de dientes",evoEst("Sangrado",60)],flecha_de_escarcha:["Flecha de carámbano",evoEst("Enredado",30)],disparo_doble:["Pareja certera",{nofalla:1}],
 // subclases
 sub_sangre_caliente:["Torbellino rojo",{est:["Sangrado",30]}],sub_pelaje_del_oso:["Llamada del gran oso",evoMej("Gran oso",3,{recibe:-15})],
 sub_primer_brazo:["Golpe de campeón del valle",evoMej("Ovación",3,{atk:15})],sub_veterano_de_frontera:["Zancadilla y remate",{crit:25}],sub_espada_letrada:["Filo de tinta negra",{roba:.2}],
 sub_palma_mansa:["Palma serena",evoMej("Serenidad",2,{recibe:-15})],sub_senda_del_canaveral:["Paso entre sombras",{est:["Ceguera",40]}],sub_los_cuatro_vientos:["Vendaval de los cuatro vientos",{est:["Ralentizado",35]}],
 sub_rapinero:["Mano invisible",{crit:20}],sub_cuchillo_de_noche:["Degüello silencioso",{crit:20}],sub_charlatan:["Gran humo de feria",evoMej("Entre el humo",2,{evade:25})],
 sub_baluarte:["Escudo de la guardia",evoMej("Tras el escudo",3,{recibe:-15})],sub_atalaya:["Voz de la atalaya",evoMej("Alerta",3,{def:20})],
 sub_juglar_de_archivo:["Verso que hiere",evoEst("Debilitado",40)],sub_juglar_de_estandarte:["Canto de victoria",{protege:1}],
 sub_pacto_de_la_niebla:["Niebla honda",evoMej("Niebla honda",2,{evade:20})],sub_pacto_de_la_ceniza:["Castigo de brasa y ceniza",{roba:.25}],sub_pacto_del_pozo:["Voces del pozo",evoEst("Confusión",35)],
 sub_llama_del_hogar:["Rayo de cien cirios",evoLimpia],sub_cosecha:["Hoz de la gran cosecha",{roba:.45}],sub_memoria:["Lectura del alma",evoEst("Debilitado",40)],sub_crecida:["Ola de riada",{crit:15}],sub_vigilia_armada:["Golpe de larga vigilia",{crit:15}],
 sub_cercado_de_piedra:["Muro de peñascos",evoMej("Tras las peñas",3,{def:25})],sub_cercado_de_la_luna:["Zarpazo de luna llena",{roba:.3}],
 sub_sangre_de_brasa:["Aliento de brasa viva",{crit:10}],sub_don_desbocado:["Desborde total",{est:["Confusión",40]}],
 sub_escuela_de_la_guarda:["Contrañuda doble",{mej:{recibe:-50}}],sub_escuela_de_la_llamada:["Llamar al gran duende de fuego",{est:["Quemadura",45]}],sub_escuela_del_presagio:["Ver venir",{mej:{evade:50}}],
 sub_escuela_del_embeleso:["Embeleso hondo",evoEst("Debilitado",50)],sub_escuela_del_estallido:["Gran estallido arcano",{crit:15}],sub_escuela_del_espejismo:["Doble de humo fiel",{mej:{unGolpe:3}}],
 sub_escuela_de_la_ceniza:["Toque de ceniza",evoEst("Debilitado",40)],sub_escuela_del_crisol:["Crisol al rojo",evoMej("Crisol al rojo",3,{recibe:-15})],
 sub_juramento_de_la_llama:["Arma consagrada",{mej:{hace:35}}],sub_juramento_del_sauce:["Abrazo del sauce viejo",evoEst("Debilitado",50)],sub_juramento_de_deuda:["Voto cumplido",evoEst("Debilitado",50)],
 sub_montero:["Tiro de gran cazador",{crit:20}],sub_pastor_de_fieras:["Silbido de la jauría",{est:["Sangrado",40]}]};
const EVO_DE=new Map(Object.entries(EVO).map(([id,e])=>[HAB[id],e]));
{const _hr=habRango;habRango=function(h,rg=1){const r=_hr(h,rg),e=rg>=EVO_RANGO&&EVO_DE.get(h);if(!e)return r;
 const{mej,y,...x}=e[1],mas=h.golpes?2:h.todos||h.grupo?4:5; // +2 por golpe
 for(const c of["p","cura","escudo"])if(r[c])r[c]+=mas;if(r.regen)r.regen+=h.paso||3;if(r.apoyo)r.apoyo=Math.round(r.apoyo*110)/100;
 Object.assign(r,x,{nombre:e[0],r:EVO_RAR[h.r]});if(mej)r.mej={...r.mej,...mej};if(y)r.y={...r.y,...y};return r};
 const _pr=precioRango;precioRango=function(pj,id){return pj.hab[id]===RANGO_MAX&&EVO[id]?{pts:EVO_PTS,nivel:EVO_NIVEL}:_pr(pj,id)}}
// Nombre con su rango: «Tajo recio II» o, ya evolucionada, su nombre nuevo.
const nomRango=(h,rg)=>habRango(h,rg).nombre+(rg>1&&rg<EVO_RANGO?" "+["","I","II","III"][rg]:"");
console.assert(Object.keys(HAB).every(id=>!!EVO[id]===(HAB[id].sub!==undefined||!!CLASES[HAB[id].c])),"evoluciones: falta o sobra alguna habilidad");
