// Cuándo seguir camino: las siete aldeas avisan, hacia el nivel 16, de que los retos están en otro sitio, y hacia el 21 señalan las torres.
// También las criaturas de nivel 16 y 18 que faltaban antes del jefe en Peña del Sauce, Oasis Salobre, Mesa Quebrada y Albanieve. Textos y valores PROPUESTOS.
// Se carga después de los encargos. No cambiar los ids publicados.
{const{F}=UTIL_HIST;

// ---------- criaturas de nivel 16 y 18 ----------
// Mientras no tengan dibujo usan el de otra («como»); al llegar sus PNG (arte/monstruos/<id>_…) se usan solos.
Object.assign(ESPECIES,{
 cangrejo_losa:{nombre:"Cangrejo de losa",nivel:16,rango:"normal",vista:2,lenta:1,como:"cangrejo"},
 anguila_grieta:{nombre:"Anguila de grieta",nivel:18,rango:"elite",vista:3,como:"serpiente"},
 sanguijuela_aljibe:{nombre:"Sanguijuela de aljibe",nivel:16,rango:"normal",vista:3,como:"cieno"},
 centinela_sal:{nombre:"Centinela de sal",nivel:18,rango:"elite",vista:2,lenta:1,como:"gargola"},
 chacal_tumba:{nombre:"Chacal de las tumbas",nivel:16,rango:"normal",vista:5,como:"lobo"},
 porteador_vendado:{nombre:"Porteador sin descanso",nivel:18,rango:"elite",vista:2,lenta:1,como:"ogro"},
 armino_hondo:{nombre:"Armiño de las galerías",nivel:16,rango:"normal",vista:4,como:"rata"},
 golem_carambano:{nombre:"Gólem de carámbanos",nivel:18,rango:"elite",vista:2,lenta:1,como:"gargola"}});
Object.assign(FICHA,{
 cangrejo_losa:{altos:["dff","vit"],bajos:["vel"],ataca:"fue",base:"Cortante",debil:{Contundente:1.5,Rayo:1.5,Cortante:.5,Perforante:.5,Agua:.5},animal:1,
  habs:[{nombre:"Pinza de cantera",p:16,t:"Cortante",est:["Sangrado",25]},{nombre:"Meterse bajo la losa",apoyo:1,protege:1,d:"Se mete bajo su losa: Protección a sí mismo"}],mat:[["losa_cangrejo","Caparazón de losa","caparazon"],["pinza_gris","Pinza gris","colmillo"],["percebe_piedra","Percebe de piedra","gema"]]},
 anguila_grieta:{altos:["vel","fue"],bajos:["dff"],ataca:"fue",base:"Perforante",debil:{Rayo:1.5,Hielo:1.5,Agua:.5},animal:1,ajuste:[.9,.9],
  habs:[{nombre:"Dentellada desde la grieta",p:18,t:"Perforante",est:["Sangrado",25]},{nombre:"Enroscarse",p:14,t:"Contundente",est:["Enredado",30]}],mat:[["piel_anguila","Piel de anguila","piel"],["diente_anguila","Diente curvo","colmillo"],["ambar_marino","Ámbar marino","gema"]]},
 sanguijuela_aljibe:{altos:["vit","vol"],bajos:["vel","int"],ataca:"fue",base:"Ácido",debil:{Fuego:1.5,Rayo:1.5,Agua:.5},animal:1,
  habs:[{nombre:"Ventosa",p:16,t:"Perforante",est:["Debilitado",25]},{nombre:"Escupir salmuera",p:14,t:"Ácido",est:["Ceguera",25]}],mat:[["piel_sanguijuela","Piel de sanguijuela","piel"],["ventosa_seca","Ventosa seca","harapo"],["gota_salmuera","Gota que no se seca","gema"]]},
 centinela_sal:{altos:["dff","fue"],bajos:["vel"],ataca:"fue",base:"Contundente",debil:{Agua:2,Contundente:1.5,Cortante:.5,Perforante:.5,Veneno:0},inmuneEst:["Veneno","Sangrado","Miedo","Sueño"],ajuste:[.85,.85],
  habs:[{nombre:"Golpe de sal",p:18,t:"Contundente",est:["Aturdido",20]},{nombre:"Costra",apoyo:1,protege:1,d:"Se cubre de costra: Protección a sí mismo"}],mat:[["bloque_sal","Bloque de sal vieja","harapo"],["punta_sal","Punta de sal","colmillo"],["corazon_salino","Corazón salino","gema"]]},
 chacal_tumba:{altos:["vel","des"],bajos:["vit"],ataca:"des",base:"Perforante",debil:{Fuego:1.5,Luz:1.5,Necrótico:.5},animal:1,ajuste:[.85,.85],
  habs:[{nombre:"Mordisco de carroña",p:16,t:"Perforante",est:["Veneno",25]},{nombre:"Risa en lo oscuro",est:["Miedo",30]}],mat:[["pelo_chacal","Pelo de chacal","piel"],["colmillo_chacal","Colmillo de chacal","colmillo"],["cuenta_azul","Cuenta azul de collar","amuleto"]]},
 porteador_vendado:{altos:["vit","fue"],bajos:["vel","int"],ataca:"fue",base:"Contundente",debil:{Fuego:1.5,Luz:1.5,Necrótico:0,Veneno:0,Perforante:.5},inmuneEst:["Veneno","Sangrado","Miedo"],ajuste:[.8,.82],
  habs:[{nombre:"Soltar la carga",p:19,t:"Contundente",est:["Aturdido",20]},{nombre:"Correa de cuero",p:14,t:"Contundente",est:["Ralentizado",30]}],mat:[["correa_porteador","Correa de porteador","piel"],["venda_sudada","Venda endurecida","seda"],["pesa_bronce","Pesa de bronce","amuleto"]]},
 armino_hondo:{altos:["vel","des"],bajos:["vit"],ataca:"des",base:"Perforante",debil:{Fuego:1.5,Hielo:.5},animal:1,ajuste:[.85,.85],
  habs:[{nombre:"Mordisco a la nuca",p:16,t:"Perforante",est:["Sangrado",30]},{nombre:"Torbellino de escarcha",p:13,t:"Hielo",est:["Ralentizado",25]}],mat:[["piel_armino","Piel de armiño","piel"],["diente_armino","Diente de armiño","colmillo"],["cuarzo_azul","Cuarzo azul","gema"]]},
 golem_carambano:{altos:["dff","vit"],bajos:["vel"],ataca:"fue",base:"Hielo",debil:{Fuego:2,Contundente:1.5,Perforante:.5,Hielo:0,Veneno:0},inmuneEst:["Veneno","Sangrado","Miedo","Sueño"],ajuste:[.85,.85],
  habs:[{nombre:"Caída de carámbanos",p:18,t:"Hielo",est:["Ralentizado",30]},{nombre:"Puño helado",p:16,t:"Contundente",est:["Aturdido",20]}],mat:[["esquirla_eterna","Esquirla que no funde","harapo"],["carambano_duro","Carámbano duro","colmillo"],["ojo_escarcha","Ojo de escarcha","gema"]]}});
Object.assign(FX_CRIATURA,{cangrejo_losa:"com_golpe",anguila_grieta:"com_mordisco_fiero",sanguijuela_aljibe:"com_agua",centinela_sal:"com_golpe",chacal_tumba:"com_mordisco_fiero",porteador_vendado:"com_golpe",armino_hondo:"com_garras",golem_carambano:"com_golpe"});
Object.assign(GRUPO,{cangrejo_losa:[1,2],anguila_grieta:[1,1],sanguijuela_aljibe:[1,2],centinela_sal:[1,1],chacal_tumba:[1,2],porteador_vendado:[1,1],armino_hondo:[1,2],golem_carambano:[1,1]});
Object.assign(TAM,{cangrejo_losa:2.8,anguila_grieta:3.4,sanguijuela_aljibe:2.6,centinela_sal:3.8,chacal_tumba:2.8,porteador_vendado:4,armino_hondo:2.2,golem_carambano:4});
// Van a las dos partes de la última zona, en sitios donde ya salían otras: [mapa, criatura, criatura cuyo sitio comparte].
const salen=()=>[["gruta_1","cangrejo_losa","cangrejo"],["gruta_2","cangrejo_losa","lagarto_pizarra"],["gruta_2","anguila_grieta","ahogado"],
 ["cisternas_1","sanguijuela_aljibe"],["cisternas_2","sanguijuela_aljibe"],["cisternas_2","centinela_sal"],
 ["tumbas_1","chacal_tumba"],["tumbas_2","chacal_tumba"],["tumbas_2","porteador_vendado"],
 ["galerias_1","armino_hondo"],["galerias_2","armino_hondo"],["galerias_2","golem_carambano"]].forEach(([mapa,especie,con],i)=>{const l=MAPAS[mapa].spawns;if(l.some(s=>s.especie===especie))return;
  const libres=l.filter(s=>!s.jefe&&!s.noche&&!s.ev),sitio=libres.find(s=>s.especie===con)||libres[i%libres.length];l.push({especie,area:sitio.area,n:1})});
salen();{const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();salen()}} // también sobre los mapas guardados desde el editor
avisosTablon([
 ["ps_t_losa","Losas con pinzas",16,3,10,"cangrejo_losa",3,"dorna","En la gruta hay losas que caminan. Dorna quiere que dejen de caminar 3."],
 ["ps_t_anguila","Algo en la grieta",18,4,12,"anguila_grieta",2,"fermin","Las anguilas de la grieta muerden las botas. Fermín pide 2 y, si se puede, que le digan cuánto miden. Es de lo último que queda aquí a tu medida: después, la vega de Aurelia, al este de Redeluna."],
 ["os_t_sanguijuela","El aljibe muerde",16,3,10,"sanguijuela_aljibe",3,"zaida","En las cisternas hay sanguijuelas del tamaño de un brazo. Abate 3 antes de que alguien beba con ellas."],
 ["os_t_centinela","Estatuas de sal",18,4,12,"centinela_sal",2,"simun","Simún jura que ayer la sal no tenía forma de guardia. Deshaz 2. Es de lo último que queda aquí a tu medida: después, la vega de Aurelia, al este de Redeluna."],
 ["mq_t_chacal","Risas en las tumbas",16,3,10,"chacal_tumba",4,"leonor","Los chacales ya no dejan cerrar el libro de rutas de las tumbas. Abate 4."],
 ["mq_t_porteador","La carga que no llega",18,4,12,"porteador_vendado",2,"kaldrax","Hay porteadores que siguen cargando. Kaldrax pide que 2 puedan descansar. Es de lo último que queda aquí a tu medida: después, la vega de Aurelia, al este de Redeluna."],
 ["al_t_armino","Dientes blancos",16,3,10,"armino_hondo",4,"joren","En las galerías cazan armiños grandes como perros. Joren dice que con 4 menos se puede volver a entrar."],
 ["al_t_carambano","El hielo que anda",18,4,12,"golem_carambano",2,"sigrid","Se oye crujir y no es el lago. Deshaz 2 gólems de carámbanos. Es de lo último que queda aquí a tu medida: después, la vega de Aurelia, al este de Redeluna."]]);

// ---------- seguir camino ----------
// Cada aldea: quién lo dice, el camino a Aurelia y el camino a las dos torres.
const MARCHA={
 vado_de_sauces:{p:"vv",npc:"hagen",maestra:0,
  via:"Sal por la Ribera hacia el este: el Camino Real lleva a Redeluna, y de allí a la vega de Aurelia y al Lago Alto.",
  dice:"Te he visto entrar. Ya no miras la puerta al pasar, miras el suelo: te aburres. Aquí te queda poco que te haga sudar. En la vega de Aurelia hay mastines sin dueño y desertores que no preguntan el nombre. Ve. Las aldeas se quedan donde están.",
  quedo:"Quédate. Termina lo que tengas a medias, que para eso es casa. Pero no confundas estar a gusto con seguir creciendo.",
  torres:"Ya no te puedo enseñar nada, y me molesta decirlo. Quedan dos sitios que yo no pisé. La Torre de la Calma, al oeste del Bosque Gris, casi una jornada. Y después Oncellaves, al este de la cantera de Peña del Sauce. En ese orden."},
 prado_hondo:{p:"ph",npc:"aldara",
  via:"Toma el camino del oeste hasta el Vado, y desde su Ribera sigue al este por el Camino Real hasta Redeluna y Aurelia.",
  dice:"Un potro que ya salta la cerca no se queda en el picadero. En la Dehesa no queda nada que te tire de la silla. En la vega de Aurelia sí: mastines sin dueño y desertores. Vete antes de que te acostumbres a ganar.",
  quedo:"Como quieras. Aquí hay pan. Lo que no hay es quien te haga mejor.",
  torres:"Mi abuelo hablaba de dos sitios a los que no se va a caballo. La Torre de la Calma, al oeste del bosque del Vado. Y Oncellaves, al este de la cantera de Peña del Sauce, que es peor. Primero la torre."},
 pena_del_sauce:{p:"ps",npc:"dorna",
  via:"Baja por los bancales hacia el este hasta el Vado, y desde su Ribera sigue el Camino Real a Redeluna y Aurelia.",
  dice:"Ya no suenas hueco. Suenas lleno. Una piedra así no se deja en el mismo muro: hace falta en otro. Aquí arriba te queda la gruta y poco más. En la vega de Aurelia hay desertores que pegan en serio. Ve a que te peguen.",
  quedo:"Las piedras también se quedan. Algunas, mil años. No te lo recomiendo.",
  torres:"Te queda grande el valle. Hay una torre al oeste del bosque del Vado, la de la Calma. Y aquí mismo, al este de la cantera, Oncellaves. No entres en Oncellaves antes de haber subido la torre. Lo digo en serio."},
 oasis_salobre:{p:"os",npc:"zaida",
  via:"Ve al norte hasta Peña del Sauce, baja al este hasta el Vado, y desde su Ribera sigue el Camino Real a Redeluna y Aurelia.",
  dice:"El agua quieta cría sal. Tú también, si te quedas. Por aquí ya solo te cuesta lo más hondo de las cisternas. En la vega de Aurelia, lejos, hay desertores y mastines que no beben de tu mano. Llena dos odres y ve.",
  quedo:"A quien quiere quedarse, también se le da agua. Pero te lo volveré a decir.",
  torres:"Ya no hay sed aquí que te enseñe nada. Las caravanas hablan de la Torre de la Calma, al oeste del bosque del Vado, y de Oncellaves, al este de la cantera de la Peña. La torre antes."},
 mesa_quebrada:{p:"mq",npc:"kaldrax",
  via:"Por las caravanas hacia el este llegas al Vado, y desde su Ribera el Camino Real sigue a Redeluna y Aurelia.",
  dice:"Ya te sabes la puerta, el barranco y la vuelta. Eso era el principio de la ruta, no la ruta. Aquí ya casi nada te cambia el paso. En la vega de Aurelia hay desertores que cortan caminos. Ve por la larga. Pero ve.",
  quedo:"Quedarse también es una ruta. Muy corta. Ya la conoces.",
  torres:"Quedan dos destinos que no vendo a nadie que no haya vuelto entero de Aurelia. La Torre de la Calma, al oeste del bosque del Vado. Y Oncellaves, al este de la cantera de Peña del Sauce. Primero el primero."},
 hornalba:{p:"ho",npc:"ignara",
  via:"Sube por las laderas hasta Prado Hondo, sigue al oeste hasta el Vado, y desde su Ribera toma el Camino Real a Redeluna y Aurelia.",
  dice:"He repartido calor suficiente para saber cuándo sobra. Tú sobras. No te enfades: sobras aquí. Fuera de los tubos ya nada te quema. En la vega de Aurelia hay desertores y mastines. Allí harás falta.",
  quedo:"Bien. Tu cuenco sigue en la mesa. Pero cada noche te voy a mirar así.",
  torres:"Más allá de Aurelia hay dos sitios que no se enfrían. La Torre de la Calma, al oeste del bosque del Vado, y Oncellaves, al este de la cantera de Peña del Sauce. Ve a la torre primero y vuelve a contarlo."},
 albanieve:{p:"al",npc:"sigrid",
  via:"Baja por las trampas hacia el sur hasta el Vado, y desde su Ribera sigue al este por el Camino Real a Redeluna y Aurelia.",
  dice:"La manada que se queda donde ya no hay pasto se muere gorda y lenta. Fuera de las galerías ya no hay pasto para ti. Al sur, en la vega de Aurelia, hay desertores y mastines. Caza allí un tiempo. Vuelve a comer cuando quieras.",
  quedo:"Quédate hasta el deshielo si quieres. Aquí no hay deshielo.",
  torres:"Quien me trae noticias del sur habla de dos sitios. La Torre de la Calma, al oeste del bosque del Vado. Y Oncellaves, al este de la cantera de Peña del Sauce. No subas a ninguno sin compañía ni cena."}};

for(const id in MARCHA){const M=MARCHA[id],A=ALDEAS[id],p=M.p,n=NPCS[M.npc],quien=n.corto||n.nombre.split(" ")[0];
 HISTORIAS.push({id:p+"_marcha",npc:M.npc,arco:"rumbo",busca:1,tema:"Ya va siendo hora de seguir camino",aviso:`${quien} quiere hablarte: cree que aquí ya te quedan pocos retos.`,c:S=>S.gremio&&S.nivel>=16,
  esc:{inicio:{dice:M.dice,gesto:"serio",op:[["¿Por dónde se va?",{rel:[[M.npc,1,"Le preguntó por el camino a Aurelia"]],flag:p+"_marcha_va"},"via"],["Todavía me quedo un tiempo",{flag:p+"_marcha_queda"},"quedo"]]},
   via:{dice:M.via,gesto:"asiente",fin:1},quedo:{dice:`${M.quedo} El camino, cuando lo quieras: ${M.via}`,gesto:"pensativo",fin:1}}});
 HISTORIAS.push({id:p+"_torres",npc:M.npc,arco:"rumbo",req:[p+"_marcha"],busca:1,tema:"Las dos torres",aviso:`${quien} tiene algo que decirte sobre dónde quedan los retos de verdad.`,c:S=>S.nivel>=21,
  esc:{inicio:{dice:M.torres,gesto:"serio",op:[["Primero la Torre de la Calma",{rel:[[M.npc,1,"Escuchó su consejo sobre las torres"]],flag:p+"_torres_va"},"va"],["Lo pensaré",{flag:p+"_torres_piensa"},"piensa"]]},
   va:{dice:"Lleva comida para dos días y no subas sin haber descansado.",gesto:"asiente",fin:1},piensa:{dice:"Piénsalo andando.",gesto:"neutral",fin:1}}});
}

// ---------- el correo de Aurelia: un evento en cada plaza ----------
const PLAZA={vado_de_sauces:["pueblo",19,19],prado_hondo:["ph_plaza",19,17],pena_del_sauce:["ps_plaza",19,19],oasis_salobre:["os_plaza",19,19],mesa_quebrada:["mq_plaza",19,18],hornalba:["ho_plaza",20,16],albanieve:["al_plaza",19,20]};
for(const id in PLAZA){const A=ALDEAS[id],M=MARCHA[id],p=M.p,[mapa,x,y]=PLAZA[id],s=p+"_e_correo";
 A.sucesos=(A.sucesos||[]).concat([{id:s,mapa,tipo:"cartel",x,y,pone:1,nivel:16,tema:"El correo de Aurelia",cita:"el correo de Aurelia",pregunta:"¿Qué traía el correo de Aurelia?",
  cuando:{si:S=>S.nivel>=16,horas:[9,19],prob:100,dura:5},
  anuncia:`Ha llegado a ${A.nombre} un correo de Aurelia con un bando y mucha prisa. Alguien querrá contártelo en la plaza.`,
  cuenta:["«Ha pasado el correo de Aurelia, con barro hasta las rodillas. Dice que la vega está perdida de desertores y que la Corona paga. No a cualquiera: a quien ya no tenga nada que aprender en su pueblo.» Te mira mucho rato."],
  op:[["Preguntarle por el camino",{flag:p+"_correo_camino"},`«Fácil», dice. ${M.via}`],
   ["Preguntarle qué hay allí",{flag:p+"_correo_hay"},"«En la vega, mastines, espantajos y desertores. En el Lago Alto, cosas que salen del agua. Si vuelves entero de los dos, pregunta por la torre.»"],
   ["Ayudarle a clavar el bando",{flag:p+"_correo_clava",oro:20},"Le sujetas el papel. Te paga veinte cobres de un fondo que, según dice, es para imprevistos. El imprevisto eres tú."]],
  ya:"El bando de Aurelia sigue clavado. Pide gente para la vega, al este de Redeluna.",
  pasa:["El correo de Aurelia siguió su ruta. El bando se quedó: pide gente para la vega, al este de Redeluna."],
  dicen:{[M.npc]:[[F(p+"_correo_camino"),"Así que ya has preguntado el camino. Bien. Preguntar es medio viaje.","asiente","La otra mitad son los pies."],[F(p+"_correo_clava"),"Has clavado el bando torcido. Se lee igual.","sonrie","Léelo otra vez."],[0,"Ese correo pasa cuando Aurelia tiene un problema. Últimamente pasa mucho.","serio","Ya veremos."]]}}])}
}

// ---------- tablón del nivel 21 en adelante ----------
// Las criaturas de nivel 12 o más crecen con quien las pelea, así que sirven de encargo a cualquier nivel. Cada gremio pide, de 5 en 5 niveles
// (23, 28… 98), cuatro cacerías: tres en otras tierras, para que haya que salir, y una cerca. Las listas son fijas: el id sale de ellas y las partidas lo recuerdan.
{const CAMPO=["arpia","golem_escombros","gusano_sal","garza","gnoll","gargola","momia","nacar","oso_hielo","mastin","ogro","armino_hondo","cangrejo_losa","chacal_tumba","espantajo","sanguijuela_aljibe","vecino_fondo","catorce","escarbador","anguila_grieta","centinela_sal","desertor","golem_carambano","porteador_vendado"],
  TORRES={23:["rana_tejado","polilla_helada"],28:["topo_candil","casco_hueco"],33:["yunque_andante","ascuero"]}, // las de las torres, a su nivel
  GREMIOS={vado_de_sauces:["lia","hagen"],prado_hondo:["beltran","aldara"],pena_del_sauce:["fermin","dorna"],oasis_salobre:["iven","zaida"],mesa_quebrada:["leonor","kaldrax"],hornalba:["cosme","ignara"],albanieve:["eirlys","sigrid"],redeluna:["tadeo","catalina"],aurelia:["fabian","ofelia"]};
 const sitios=esp=>Object.keys(MAPAS).filter(id=>(MAPAS[id].spawns||[]).some(s=>s.especie===esp&&!s.ev));
 Object.entries(GREMIOS).forEach(([aldea,gente],a)=>{for(let i=0,N=23;N<=98;i++,N+=5){
  const de=esp=>sitios(esp).some(m=>aldeaDeMapa(m)===aldea),giro=(l,k)=>{const d=(a*3+i*5+k)%l.length;return[...l.slice(d),...l.slice(0,d)]},
   fuera=giro(CAMPO,0).filter(e=>sitios(e).length&&!de(e)),cerca=giro(CAMPO,7).filter(de),elegidas=[...(TORRES[N]||[]).slice(a%2,a%2+1),...fuera.filter((e,k)=>k%5===0)].slice(0,3);
  elegidas.push(cerca[0]||fuera[1]);
  [...new Set(elegidas)].forEach((esp,j)=>{const S=ESPECIES[esp],m=sitios(esp).find(m=>aldeaDeMapa(m)===aldea)||sitios(esp)[0];if(!S||!m)return;
   const tierra=aldeaDeMapa(m),zona=String(MAPAS[m].nombre).split(" · ")[0],donde=tierra===aldea?`Aquí cerca, en ${zona}`:`Lejos, en ${zona} (tierras de ${ALDEAS[tierra].nombre})`,n=S.rango==="elite"?4:S.rango==="esbirro"?8:6;
   MISIONES.push({id:`alta_${aldea}_${N}_${esp}`,titulo:`Se busca: ${S.nombre}`,nivel:N,K:S.rango==="elite"?3:2,plazo:20,esp,n,pide:gente[j%2],lejos:1,desc:`${donde}, hay criaturas crecidas que ya nadie se atreve a tocar: ${S.nombre}. El gremio pide abatir ${n}.`})})}})}
