// Tiempo límite de la aventura (historia principal, decidido por Alvaro el 24-12-2026): la criatura del norte despierta al año y medio de juego.
// Al cumplirse un año, el Tirón crece mes a mes: la Flojera y las criaturas alteradas duran más. El golpe de medianoche (la mitad del Maná y la Energía) no cambia.
// Si el plazo se agota, final malo definitivo: esa partida se cierra para siempre.
// Todo sale de la fecha, así que en red es igual para todos y no hay que mandarlo. En la partida solo se guardan E.plazo (última señal contada) y E.final (día en que se cerró).
// Vencer a la criatura será poner la marca PLAZO.vencida en E.hist.flags: el plazo se para y el Tirón vuelve a lo de siempre.
// Textos PROPUESTOS hasta que Alvaro los apruebe.
// cierra: false mientras no se pueda llegar al norte (no hay islas ni criatura): hay señales, pero ninguna partida se cierra sin haber podido ganar.
// Al ponerlo en true, dar margen a las partidas que ya pasen del día 361.
const PLAZO={signos:361,fin:540,cierra:false,vencida:"criatura_vencida"};
// Por mes desde el primer aniversario (el 0 es lo de siempre): [hora en que acaba la Flojera, hora en que acaban las criaturas alteradas, señal que nota todo el mundo].
const TIRON_MES=[
 [1,4],
 [1,5,"Han dado las cuatro y las criaturas siguen alteradas. Los viejos miran la hora y luego se miran entre ellos. En cientos de años no había pasado nunca."],
 [2,5,"La Flojera dura ya dos horas. Han revisado la campana, por si era la campana. No era la campana."],
 [2,6,"A las cinco de la mañana todavía hay ojos en los caminos. Los carros esperan a que se vea bien el suelo para salir."],
 [3,6,"Tres horas de Flojera. La gente se levanta más cansada de lo que se acostó. Los perros pasan la noche de pie, mirando al norte."],
 [3,7,"Las criaturas alteradas ya ven salir el sol. Se dice en voz baja y en todas partes: lo que tira de nosotros está en el norte, y se está despertando."],
 [4,7,"Cuatro horas de Flojera. Nadie habla del año que viene. Si alguien va a ir al norte, tiene que ser ahora."]];
const FINAL_MALO=[
 "Medianoche. Llega el Tirón, como todas las noches.",
 "Esta vez no para.",
 "Lejos, en el norte, lo que dormía se levanta. No odia a nadie. No sabe que hay alguien. Solo tiene hambre.",
 "Las campanas de Eredia suenan todas a la vez. Luego, de una en una, dejan de sonar."];
const criaturaVencida=E=>!!(((E&&E.hist)||{}).flags||{})[PLAZO.vencida];
// En qué mes de señales estamos: 0 antes del primer aniversario, de 1 a 6 después.
const mesPlazo=(E,dia)=>dia<PLAZO.signos||criaturaVencida(E)?0:Math.min(TIRON_MES.length-1,1+Math.floor((dia-PLAZO.signos)/30));
// Hasta qué hora duran hoy la Flojera y las criaturas alteradas.
const horasTiron=(E,dia)=>{const[flojera,alteradas]=TIRON_MES[mesPlazo(E,dia)];return{flojera,alteradas}};
// Lo que ya se ha notado (rumores y diario).
const senalPlazo=E=>criaturaVencida(E)?"":TIRON_MES[E.plazo||0][2]||"";
// La señal nueva, una sola vez; se cuenta por la mañana, cuando ya se ha vivido. Quien lleve tiempo sin jugar en red solo oye la última.
function senalNueva(E,dia){const m=mesPlazo(E,dia);if(m<=(E.plazo||0))return"";E.plazo=m;return TIRON_MES[m][2]}
const plazoAgotado=(E,dia)=>PLAZO.cierra&&dia>PLAZO.fin&&!criaturaVencida(E);
