// Oncellaves: la fortaleza enana caída (M10 del mapa total). Textos APROBADOS por Alvaro (24-12-2026); los valores de combate y botín, PROPUESTOS.
// Once familias, una puerta y once llaves. Un día faltó una y nadie quiso decir cuál. No toca la historia principal.
// Dibujos que faltan: cada especie usa mientras tanto el de otra («como»); objetos nuevos: cerradura_once, palanca_fuelle. Fondo de combate: arte/fondos/fondo_oncellaves.png.
{const{cerco,salida,salpica,pngProp,pon,fijo,campo,pescar,picar}=UTIL_MAPA;
Object.assign(ESPECIES,{
 topo_candil:{nombre:"Topo de candil",nivel:28,rango:"esbirro",vista:3,como:"rata"},
 casco_hueco:{nombre:"Casco hueco",nivel:29,rango:"normal",vista:3,lenta:1,como:"gnoll"},
 deudor:{nombre:"Deudor sin nombre",nivel:30,rango:"esbirro",vista:4,como:"catorce"},
 ascuero:{nombre:"Ascuero",nivel:31,rango:"normal",vista:3,como:"trasgo"},
 yunque_andante:{nombre:"Yunque andante",nivel:33,rango:"elite",vista:3,lenta:1,como:"ogro"},
 llavero:{nombre:"El Último Llavero",nivel:35,rango:"jefe",vista:0,jefe:1,como:"engendro"}});
Object.assign(FICHA,{
 topo_candil:{altos:["vel","des"],bajos:["mag"],ataca:"des",base:"Perforante",debil:{Luz:1.5,Agua:1.5,Roca:.5},animal:1,
  habs:[{nombre:"Morder la luz",p:11,t:"Perforante",est:["Ceguera",30]}],mat:[["piel_topo","Piel de topo de candil","piel"],["una_topo","Uña de topo","colmillo"],["candil_topo","Candil minúsculo","antorcha"]]},
 casco_hueco:{altos:["dff","vit"],bajos:["vel","int"],ataca:"fue",base:"Contundente",debil:{Rayo:1.5,Ácido:1.5,Cortante:.5,Perforante:.5,Psíquico:0},inmuneEst:["Veneno","Sangrado","Miedo","Sueño"],
  habs:[{nombre:"Orden de guardia",p:16,t:"Contundente"},{nombre:"Cerrar filas",apoyo:1,protege:1,d:"Junta los escudos: Protección a sí mismo"}],mat:[["remache_enano","Remache enano","lingote"],["visera_rota","Visera rota","placas"],["placa_familia","Placa con un apellido","amuleto"]]},
 deudor:{altos:["vol","mag"],bajos:["dff"],ataca:"mag",base:"Necrótico",debil:{Luz:2,Arcano:1.5,Necrótico:0,Contundente:.5},inmuneEst:["Veneno","Sangrado"],
  habs:[{nombre:"Toque de cobro",p:12,t:"Necrótico",roba:.3},{nombre:"¿Fuiste tú?",est:["Confusión",30]}],mat:[["pagare","Pagaré sin firma","pergamino"],["moneda_once","Moneda de once lados","amuleto"],["tinta_seca","Tinta que no se seca","pocion"]]},
 ascuero:{altos:["fue","vel"],bajos:["dfm"],ataca:"fue",base:"Fuego",debil:{Agua:2,Hielo:1.5,Fuego:0,Roca:.5},inmuneEst:["Quemadura"],
  habs:[{nombre:"Paletada de ascuas",p:14,t:"Fuego",est:["Quemadura",35]},{nombre:"Beber brasas",apoyo:1,unaVez:1,cura:18,d:"Se aviva a sí mismo: recupera Vida"}],mat:[["ceniza_fragua","Ceniza de fragua vieja","harapo"],["ascua_terca","Ascua terca","antorcha"],["corazon_ascua","Corazón de ascua","gema"]]},
 yunque_andante:{altos:["fue","dff","vit"],bajos:["vel","des"],ataca:"fue",base:"Contundente",debil:{Hielo:1.5,Rayo:1.5,Cortante:.5,Perforante:.5,Fuego:0},inmuneEst:["Veneno","Sangrado","Sueño","Miedo"],ajuste:[.85,.8],
  habs:[{nombre:"Caer de canto",p:24,t:"Contundente",acierto:-15},{nombre:"Tañido",p:12,t:"Rayo",est:["Aturdido",25]}],mat:[["hierro_viejo","Hierro de cien golpes","lingote"],["pata_yunque","Pata de yunque","maza"],["gema_temple","Gema de temple","gema"]]},
 llavero:{altos:["fue","dff","vol"],ataca:"fue",base:"Contundente",debil:{Rayo:1.5,Ácido:1.5,Necrótico:.5,Psíquico:0},inmuneEst:["Veneno","Sangrado","Miedo","Sueño","Confusión"],ajuste:[.6,.6],
  llama:{esp:"deudor",n:2,umbral:.5,txt:"golpea el libro de cuentas: ¡dos deudores se ponen en fila!"},
  habs:[{nombre:"Manojo de llaves",p:20,t:"Contundente"},{nombre:"Echar el cerrojo",p:12,t:"Roca",est:["Enredado",35]},{nombre:"La llave que falta",p:26,t:"Perforante",acierto:-15},{nombre:"Pasar lista",info:1,d:"A media Vida llama a 2 deudores"}],
  mat:[["aro_llavero","Aro del Último Llavero","lingote"],["llave_partida","Llave partida","daga"],["ojo_cerradura","Ojo de cerradura","gema"]]}});
Object.assign(GRUPO,{topo_candil:[2,3],casco_hueco:[1,2],deudor:[2,3],ascuero:[1,2],yunque_andante:[1,1],llavero:[1,1]});
Object.assign(FX_CRIATURA,{topo_candil:"com_garras",casco_hueco:"com_golpe",deudor:"com_espectro",ascuero:"com_fuego",yunque_andante:"com_aplastar",llavero:"com_golpe"});
Object.assign(TAM,{topo_candil:1.8,casco_hueco:3.2,deudor:3,ascuero:2.4,yunque_andante:4.4,llavero:4.8});
HAB.cerrojo={c:"saber",nombre:"Palabra de cerrojo",r:"P",g:"ene",prio:1,mej:{id:"Cerrojo",t:2,def:25,recibe:-15}};

// ---------- objetos ----------
const cerradura=()=>{const t=new Px(64,56);t.r(4,6,56,50,"#5a5e68");t.r(8,10,48,42,"#474b54");t.r(4,6,56,3,"#7c828e");for(let i=0;i<11;i++){const x=12+(i%4)*12,y=15+(i>>2)*13;t.el(x,y,3,3,"#c89a3a");t.r(x-1,y,3,6,"#15161a");t.p(x,y-1,"#15161a")}t.borde();return{px:t,ox:-16,oy:-24}};
const palanca=()=>{const t=new Px(32,40);t.r(8,30,16,10,"#5a5e68");t.r(8,30,16,2,"#7c828e");for(let i=0;i<20;i++)t.r(14+(i>>2),30-i,3,1,"#8a6238");t.el(20,9,3,3,"#b8452f");t.borde();return{px:t,ox:0,oy:-8}};
Object.assign(PROP,{cerradura_once:pngProp("cerradura_once",cerradura),palanca_fuelle:pngProp("palanca_fuelle",palanca)});

// ---------- mapas ----------
{const m=campo("ol_0","Oncellaves · El portón","oncellaves","faldas_2","faldas","roca");
 salpica(m,"grava",711,.25);salpica(m,"hierba_seca",713,.12);rect(m,"pared_piedra",0,0,40,3);rect(m,"tierra",20,0,2,3);rect(m,"adoquin",19,3,4,18);rect(m,"tierra",0,20,21,1);
 obj(m,"entrada_mina",20,2,{solido:[[19,2],[22,2]],orden:1.5});pon(m,"antorcha",[[18,3],[23,3]]);
 pon(m,"monolito",[[17,5],[17,8],[17,11],[17,14],[17,17],[24,5],[24,8],[24,11],[24,14],[24,17]],fijo);
 pon(m,"tienda_campana",[[29,21]]);pon(m,"fogata",[[32,24]]);pon(m,"lapida",[[34,18],[36,18],[38,18]],fijo);pon(m,"cofre",[[28,24]]);pon(m,"roca_grande",[[5,7],[10,13],[33,9],[7,25]],(x,y)=>({solido:[[x,y],[x+1,y]]}));pon(m,"pino",[[4,15],[12,5],[30,5],[14,25]],fijo);
 cerco(m,(x,y,i)=>i%3?["roca",{}]:["pino",{}],[[0,20],...Array.from({length:40},(_,x)=>[x,0])]);
 obj(m,"cartel",26,22,{texto:"Un campamento con seis mantas y polvo de meses. En la olla queda un cucharón. Las tres tumbas las cavó alguien con prisa."});
 m.salidas.push(Object.assign(salida(0,20,1,1,"cantera_1",[38,12],"izq"),{min:240}),{...salida(20,1,2,1,"ol_1",[20,28],"arriba"),arco:1});m.suelo[0][20]=m.suelo[0][21]="pared_piedra";m.inicio=[1,20]}
{const m=campo("ol_1","Oncellaves · El salón de los once apellidos","oncellaves","mina_1","mina","pared_piedra");
 rect(m,"piedra_int",18,23,4,7);rect(m,"piedra_int",10,8,20,16);rect(m,"adoquin",18,8,4,22);rect(m,"piedra_int",18,0,4,8);
 rect(m,"piedra_int",2,6,6,7);rect(m,"piedra_int",8,9,2,2);rect(m,"piedra_int",2,17,6,7);rect(m,"piedra_int",8,20,2,2);rect(m,"piedra_int",32,11,6,8);rect(m,"piedra_int",30,14,2,2);
 pon(m,"antorcha",[[11,9],[28,9],[11,22],[28,22],[17,2],[22,2]]);pon(m,"monolito",[[14,12],[14,18],[25,12],[25,18]],fijo);
 obj(m,"mesa",4,9);obj(m,"barril",3,7);obj(m,"horno_pan",5,7);obj(m,"yunque",4,20);obj(m,"armero",5,18);obj(m,"libreria",35,12);obj(m,"cofre",36,17);obj(m,"banco",12,15);obj(m,"banco",27,15);
 m.salidas.push(salida(18,29,4,1,"ol_0",[20,3],"abajo"),salida(18,0,4,1,"ol_2",[20,28],"arriba"));
 m.spawns=[{especie:"casco_hueco",area:[12,10,17,21],n:1},{especie:"casco_hueco",area:[22,10,27,21],n:1},{especie:"topo_candil",area:[2,8,7,12],n:2},{especie:"topo_candil",area:[2,19,7,23],n:2},{especie:"deudor",area:[32,13,37,18],n:2}];m.inicio=[20,28]}
{const m=campo("ol_2","Oncellaves · Las fraguas","oncellaves","mina_2","mina","pared_piedra");
 rect(m,"mina",18,24,4,6);rect(m,"ceniza",4,4,32,21);salpica(m,"mina",715,.3,"ceniza");rect(m,"lava",4,12,32,3);rect(m,"mina",18,0,4,4);rect(m,"agua",28,19,7,4);rect(m,"pared_piedra",13,15,1,6);rect(m,"pared_piedra",25,4,1,5);
 pon(m,"antorcha",[[18,26],[21,26],[17,2],[22,2]]);pon(m,"roca_rio",[[27,21],[31,18]]);obj(m,"palanca_fuelle",7,20,fijo(7,20));obj(m,"forja",9,6);obj(m,"yunque",13,8);obj(m,"yunque",22,18);obj(m,"cofre",31,6);obj(m,"caldero",16,18);obj(m,"estante",28,9);pon(m,"roca",[[6,9],[33,9],[24,23]]);
 m.salidas.push(salida(18,29,4,1,"ol_1",[20,1],"abajo"),salida(18,0,4,1,"ol_3",[20,28],"arriba"));
 m.spawns=[{especie:"yunque_andante",area:[5,17,11,23],n:1},{especie:"ascuero",area:[15,16,26,23],n:2},{especie:"ascuero",area:[6,5,16,10],n:1},{especie:"casco_hueco",area:[27,5,34,10],n:1}];m.inicio=[20,28]}
{const m=campo("ol_3","Oncellaves · La sala de las llaves","oncellaves","mina_2","mina","pared_piedra");
 rect(m,"adoquin",18,22,4,8);for(let y=0;y<30;y++)for(let x=0;x<40;x++)if(((x-19.5)/13)**2+((y-13)/9.5)**2<1)m.suelo[y][x]="piedra_int";rect(m,"adoquin",15,9,10,8);
 pon(m,"antorcha",[[18,25],[21,25],[10,11],[29,11]]);obj(m,"cerradura_once",20,5,{solido:[[19,5],[20,5],[21,5]]});obj(m,"cofre",13,8);obj(m,"mesa",26,8);pon(m,"monolito",[[9,15],[30,15]],fijo);
 m.salidas.push(salida(18,29,4,1,"ol_2",[20,1],"abajo"));m.spawns=[{especie:"llavero",area:[20,11,20,11],n:1,jefe:1},{especie:"deudor",area:[10,14,16,19],n:1},{especie:"deudor",area:[24,14,30,19],n:1}];m.inicio=[20,28]}
pescar(["ol_2"],"roca_rio","La alberca donde se templaba el acero. El agua está tibia y no se ve el fondo.");picar(["ol_2"]);

MUNDO.oncellaves_abierta="El portón de Oncellaves está abierto de par en par. Algunos enanos viejos han subido a dejar pan en el umbral.";
const venc=S=>UTIL_HIST.venc(S,"llavero"),llaveFalta="La cerradura pide otra llave.";
lugar({id:"oncellaves",nombre:"Oncellaves",tipo:"mazmorra",de:"pena_del_sauce",sitio:[355,560],valle:[76,14],junto:"cantera",jefe:"llavero",prueba:32,
 mapas:["ol_0","ol_1","ol_2","ol_3"],
 descripcion:{oncellaves:"La fortaleza de las once familias enanas. Se cerró por dentro hace siglo y medio. Nadie la asedió: discutían."},
 antes:["Al este de la cantera está Oncellaves. Los enanos no hablan de ella. Si preguntas, te cobran la siguiente ronda.",
  "El año pasado pasaron por aquí seis con buenas armas, camino de Oncellaves. Buenas de verdad. Volvieron tres, y no volvieron las armas."],
 durante:["¿Que has entrado en Oncellaves? Mi bisabuelo decía que allí dentro siguen haciendo guardia. Le pregunté quién. Se puso a barrer."],
 despues:["Dicen que en Oncellaves ya no se oyen llaves por la noche. La Peña entera ha dormido mal, de la falta de costumbre."],
 entrada:{mapa:"cantera_1",lado:"der",en:12,ancho:1,cartel:[37,10],suelo:[["tierra",22,12,18,1]],a:"ol_0",llegada:[1,20],min:240,
  texto:"Este: Oncellaves, una jornada larga. El cartel es enano y está bien clavado. Alguien ha escrito debajo: «Éramos seis, y de los buenos». La letra tiembla."},
 ambiente:{ol_1:{penumbra:.4,tinte:"16,16,30"},ol_2:{penumbra:.34,tinte:"44,14,6",clima:"ascuas"},ol_3:{penumbra:.46,tinte:"14,14,26"}},
 puertas:[{mapa:"ol_1",a:"ol_2",pide:["llave_pan","llave_hierro","llave_libro"],cerrada:"Una puerta con once cerraduras. Ocho están abiertas. Las tres que faltan llevan grabados un pan, un martillo y un libro."}],
 suelos:[{mapa:"ol_2",con:"fuelle",pone:"roca",en:[18,12,4,3]}],
 usos:{
  llave_pan:{mapa:"ol_1",tipo:"mesa",x:4,y:9,clase:"llave",texto:"Una mesa puesta para siete.",cuenta:["Bajo el plato de la cabecera hay una llave con un pan grabado. La harina de encima tiene huellas de topo.","Una de las cerraduras del norte hace clac."],ya:"Siete platos y ninguna llave más."},
  llave_hierro:{mapa:"ol_1",tipo:"yunque",x:4,y:20,clase:"llave",texto:"Un yunque pequeño, de enseñar a los niños.",cuenta:["La llave del martillo está soldada al yunque. Un golpe seco, otro, y es tuya.","Una de las cerraduras del norte hace clac."],ya:"Queda la marca de la llave en el yunque."},
  llave_libro:{mapa:"ol_1",tipo:"libreria",x:35,y:12,clase:"llave",texto:"Una librería de cuentas.",cuenta:["Un tomo suena a hueco: «Quién debe a quién, volumen XL». La llave del libro está dentro, y lleva ciento cincuenta años de intereses.","Una de las cerraduras del norte hace clac."],ya:"El volumen XL está vacío. La deuda sigue."},
  fuelle:{mapa:"ol_2",tipo:"palanca_fuelle",x:7,y:20,clase:"llave",texto:"Una palanca con un cartel: «TEMPLE. Avisar antes».",cuenta:["Tiras. Nadie avisa a nadie. El agua del temple cae sobre el canal y la lava se queda de piedra con un suspiro muy largo.","Se puede cruzar por el centro."],ya:"El canal ya está templado."},
  cofre_campamento:{mapa:"ol_0",tipo:"cofre",x:28,y:24,clase:"cofre",texto:"El cofre del campamento.",cuenta:["Hay una nota: «Si lees esto y vas a entrar, llévatelo tú. Nosotros nos volvemos a casa»."],da:[["pocion_mayor",2],["vendas",3]]},
  cofre_deudas:{mapa:"ol_1",tipo:"cofre",x:36,y:17,clase:"cofre",texto:"La caja de las deudas.",cuenta:["Está llena de pagarés. Debajo, por una vez, hay dinero."],cobre:2600},
  cofre_fragua:{mapa:"ol_2",tipo:"cofre",x:31,y:6,clase:"cofre",texto:"Un cofre negro de hollín.",cuenta:["Los herreros guardaban aquí la merienda y lo importante, por ese orden."],cobre:2000,da:[["tonico_ene_mayor",2],["tonico_mana_mayor",1]]},
  cofre_llaves:{mapa:"ol_3",tipo:"cofre",x:13,y:8,clase:"cofre",pide:[{jefe:"llavero"}],falta:"El Llavero no aparta la mirada del cofre. Mientras esté en pie, ni lo pienses.",texto:"El arca de las once familias.",
   cuenta:["El arca de las once familias tiene once candados, todos abiertos. Dentro hay una pieza sin apellido: la hicieron entre todos, antes de pelearse."],cobre:6000,da:[["pocion_mayor",4]],pieza:{tipo:"arma",nivel:35,rareza:"Épico",nombre:"de las Once Familias"}},
  s_mojones:{mapa:"ol_0",tipo:"monolito",x:17,y:11,clase:"saber",titulo:"Los once mojones",texto:"Diez piedras con apellido, en dos filas.",cuenta:["Cada mojón lleva un apellido y una llave. Cuentas diez. En el sitio del once hay un agujero, y no lo hizo el tiempo: lo hizo un pico."]},
  s_columna:{mapa:"ol_1",tipo:"monolito",x:25,y:12,clase:"saber",titulo:"La regla de la puerta",texto:"Una columna escrita de arriba abajo.",cuenta:["«Once llaves abren, once llaves cierran. Así nadie sale sin que lo sepan todos, y nadie entra sin que todos quieran». Alguien añadió: «Y nadie cena hasta que venga Dorna»."]},
  s_estante:{mapa:"ol_2",tipo:"estante",x:28,y:9,clase:"saber",titulo:"El turno de noche",texto:"Un estante con el libro de turnos.",cuenta:["Día 3 sin puerta: «Hay comida para un año». Día 40: «Los Barbas de Cobre comen aparte». Día 90: «Se registran las casas, por turnos». Día 91: «Nadie ha encontrado nada. Nadie ha pedido perdón»."]},
  s_caldero:{mapa:"ol_2",tipo:"caldero",x:16,y:18,clase:"saber",titulo:"La llave número doce",texto:"Un crisol frío.",cuenta:["En el crisol hay un molde de llave a medio llenar. Estaban fundiendo otra. Al lado, en tiza: «Votación: seis a favor, cinco en contra. Hacen falta once». Lo dejaron ahí."]},
  s_cuentas:{mapa:"ol_3",tipo:"mesa",x:26,y:8,clase:"saber",titulo:"El libro del Llavero",texto:"El libro del Llavero, abierto.",cuenta:["«La undécima la tengo yo desde el primer día. La escondí para que hicieran las paces antes de salir. Cada noche pienso: mañana la enseño. Cada mañana están más enfadados». Es la misma frase en todas las páginas."]}},
 leccion:{id:"cerrojo",cuenta:["Ya sabes cómo cerraban los enanos: no con la llave, sino con el hombro y una palabra. La dices en voz baja y las rodillas se te plantan solas."]},
 sucesos:[{id:"undecima_llave",mapa:"ol_3",tipo:"cerradura_once",x:20,y:5,nivel:29,tema:"La undécima llave",cita:"la undécima llave",pregunta:"En Oncellaves faltaba una llave. ¿Sabías quién la tenía?",antes:"Una cerradura con once ojos. Diez tienen llave. El que falta está gastado de tanto mirarlo.",si:venc,
  cuenta:["La undécima llave estaba en el cinturón del Llavero. Entra sin ruido.","Si la giras, se abrirá el portón grande y los que siguen de guardia podrán irse. Si no, Oncellaves seguirá siendo lo que es: un sitio cerrado, con todo dentro."],
  op:[["Girar la llave y abrir",{flag:"once_abre",mundo:"oncellaves_abierta"},"Once clacs, uno detrás de otro. Oyes pasos de mucha gente que no ves, y a alguien que dice «después de ti». Tarda un buen rato en quedarse en silencio."],
   ["Contar primero lo que pasó",{flag:"once_cuenta",mundo:"oncellaves_abierta"},"Lees el libro del Llavero en voz alta, entero, a una sala vacía. Al final alguien se ríe, muy bajito, y otro también. Entonces giras la llave."],
   ["Llevarte la llave y dejarlo cerrado",{flag:"once_calla",oro:1100},"Te guardas la llave: es de oro. A tu espalda, las guardias siguen dando la vuelta. Una te saluda, por costumbre."]],
  ya:[["once_calla","Diez llaves y un ojo vacío. Te mira."],[0,"Las once llaves, puestas. Entra aire de la calle."]],
  despues:[["once_abre",5,"En el umbral de Oncellaves han aparecido once panes, cada uno de una casa distinta. Alguien los ha puesto en la misma mesa."],
   ["once_cuenta",5,"Dos familias enanas que no se hablaban desde sus bisabuelos han cenado juntas en la Peña. Discutieron toda la noche. Dicen que fue estupendo."],
   ["once_calla",5,"Un enano mayor te ha parado en el camino. «He soñado con una puerta», ha dicho. Te ha mirado el bolsillo y se ha ido sin decir más."]]}]});
}
