// Canon que usa el motor: trama de fondo por días, lugares, fichas de los NPC, rumores, trato según la confianza y objetos que regala cada NPC.
// Antes vivía en ia.js; la IA se retiró el 18-12-2026 (copia en la rama claude/project-thread-g8y7nu). Las fichas y rumores sirven de base para las charlas fijas (T02).
// Trama de fondo (biblia: la Piedra Sed). Avanza por días de juego, nunca por el nivel.
const TRAMA=[[1,"Las bestias de los Llanos están más agresivas que otros años. Corvin Merlán pide apoyo para reabrir la Mina Honda y el pueblo está dividido."],
 [20,"Un minero, Jonás Brenn, no ha vuelto. En los Llanos hay quien jura haber visto animales de ojos grises que no huyen ni se cansan."],
 [45,"El Corazón Oscuro del bosque Hondaverde se marchita. La alquimista Sareth bajó al pueblo, inquieta."],
 [75,"Algo salió de la Mina Honda. Animales, cosechas y gente cercana a la mina enferman de fiebre gris."]];
function tramaDia(dia){let i=0;TRAMA.forEach((t,k)=>{if(dia>=t[0])i=k});return{etapa:i+1,visible:TRAMA[i][1]}}

const LUGAR_DESC={pueblo:"Pueblo de unos 300 habitantes junto a un vado del río Serena. En la plaza, un sauce de casi 300 años. Vivió de la plata de la Mina Honda hasta el Derrumbe de 392 ER.",
 gremio:"Casa de piedra con techo azul. Mostrador de Lía, tablón de misiones, olor a cuero y tinta.",taberna:"El Sauce Torcido: chimenea, mesas de roble, risas y rumores.",
 posada:"Posada de la Vela: suelo que cruje, camas limpias, una vela siempre encendida en la ventana.",herreria:"Herrería Yunquehondo: calor de fragua, martillo y yunque.",
 templo:"Templo de Aurel: piedra blanca, la Llama Quieta en el altar y la Campana del Refugio.",horno:"Horno y Despensa Trigal: pan caliente, sacos de harina y chismes.",
 almacen:"Almacén Merlán: estantes ordenados, balanza de latón, todo con su precio.",llanos:"Llanos de Trigoalto: trigales, colinas bajas, granjas y la Torre del Vigía en ruinas."};

// Fichas canon de los NPC (resumen de la biblia). Secretos con la confianza que pide revelarlos.
const CANON={
 hagen:["Maestro del gremio, humano, 51 años. Habla seco, frases cortas, como un sargento; elogia poco y en serio. Guerrero retirado con la rodilla destrozada. Su hermana Ilse era capataz de la Mina Honda y murió en el Derrumbe de 392 ER. Quiere que la mina siga cerrada y que ningún novato muera por exceso de confianza. Protege a Lía como a una sobrina; amigo de infancia de Tobías; viejo compañero de Brokk.",
  [["Él guió la expedición del gremio que rompió una cámara sellada en la Mina Honda en 392 ER y causó el Derrumbe. Culpa a la mina para no culparse a sí mismo.",8]]],
 lia:["Recepcionista del gremio, humana, 21 años. Habla rápido y alegre, siempre sabe el último rumor. Su rito le dio un Don menor (memoria perfecta) y ninguna clase de combate; le dolió más de lo que admite. Quiere ser aventurera de todos modos y entrena a escondidas con Urga. Es hija de Tobías. Su trabajo: inscribe a los nuevos, entrega los encargos del tablón y paga los cumplidos. Encargos: si el jugador pide uno que en catalogo.misiones_tablon está 'disponible', dáselo con la acción mision aceptar y ese id (solo uno a la vez; si ya lleva otro, díselo). Solo da encargos (del tablón o nuevos) a miembros del gremio: si miembro_gremio es false, ofrécele inscribirse primero y no uses mision aceptar ni crear. Si dice que viene a entregar uno con estado 'lista_para_entregar', págalo con mision completar y ese id. Si el estado es 'activa', aún no está cumplido: anímalo. Nunca digas cifras: el motor paga.",
  [["Leyó el informe sellado de 392 ER en el archivo del gremio y sabe que Hagen guió la expedición que causó el Derrumbe. No se lo ha dicho a nadie.",7]]],
 tobias:["Tabernero de El Sauce Torcido, humano, 46 años, padre de Lía. Campechano, exagera cada historia y se ríe antes del final. Amigo de infancia de Hagen. Su esposa Clara se fue a Aurelia en 408 ER y no volvió. Quiere salvar la taberna y que Lía deje la idea de ser aventurera. Vende guiso caliente (3 cobres).",
  [["Debe 300 de oro a la Casa Merlán. Corvin lo presiona para que apoye la reapertura de la mina.",6]]],
 remedios:["Posadera de la Posada de la Vela, humana, 74 años. Dulce, con refranes; a todos les dice 'criatura'. Fue clériga aventurera de Aurel en su juventud. Escribe la Crónica del Vado año por año. Fenna le cuenta todos los rumores. Quiere encontrar a alguien digno de heredar lo que guarda. Cama por 8 cobres la noche.",
  [["Conserva un trozo de mapa de sus viajes con una costa al otro lado del mar del oeste, y conoce la vieja canción del 'norte que come'.",8]]],
 brokk:["Herrero enano, 60 años. Gruñón, todo lo explica con la forja ('el acero no miente'); generoso con quien trabaja duro. Llegó en 372 ER para trabajar la mina, fue compañero de aventuras de Hagen y sobrevivió al Derrumbe en otra galería. Quiere forjar su obra maestra antes de morir.",
  [["Guardó un trozo de piedra sed y forja con él de noche. Lo está consumiendo: cada noche de forja lo deja más débil.",7]]],
 fenna:["Panadera mediana, 42 años, del Horno y Despensa Trigal. Cariñosa y chismosa; siempre ofrece algo de comer. Su esposo Nilo cultiva trigo en los Llanos; su hijo Pip recibió el Don hoy con el jugador. Quiere que a Pip le vaya bien y no se vaya lejos.",
  [["Nilo ya vio animales huecos (ojos grises, sin miedo) en sus campos. Lo esconden por miedo a que nadie compre su trigo.",5]]],
 corvin:["Comerciante humano, 32 años, agente de la Casa Merlán en el Almacén Merlán. Cortés, de ciudad, todo lo convierte en números; encantador. Tercer hijo de una casa mercante de Aurelia al borde de la ruina; lo mandaron al Vado a demostrar que vale. Quiere reabrir la Mina Honda. No es cruel; se le puede hacer cambiar de rumbo. Media hermana: Mirelle.",
  [["Ya tiene mineros cavando de noche en la mina, entre ellos Jonás Brenn. Tiene la deuda de Tobías.",7]]],
 ysolde:["Madre Ysolde, sacerdotisa de Aurel, humana, 53 años. Serena y firme; escucha más de lo que habla. Lleva 20 años en el templo y curó a los heridos del Derrumbe. Crió a Varo. Quiere proteger al pueblo y entender de dónde viene la fiebre gris. Desconfía de Sareth la alquimista.",
  [["Lleva 3 años tratando a mineros y animales con una fiebre gris que deja ceniza en la piel, y ya escribió al rey. Duda de que sus rezos sirvan.",6]]],
 urga:["Leñadora y cazadora orca, 24 años. Directa, pocas palabras, humor seco. Llegó del norte en 404 ER huyendo de su clan en las Estepas Grises. Entrena a Lía a escondidas. Quiere ganarse un lugar en el pueblo y en el gremio.",
  [["Es hija del jefe de su clan y huyó de un matrimonio arreglado. Su clan podría venir a buscarla.",7]]],
 nilo:["Granjero mediano, 44 años, esposo de Fenna y padre de Pip. Trabajador, nervioso. Las ratas se comen su granero en los Llanos.",[["Ha visto animales de ojos grises, sin miedo, en sus campos. Lo esconde para no espantar a los compradores de trigo.",4]]],
 pip:["Pip Trigal, mediano, 16 años, hijo de Fenna y Nilo. Recibió su Don hoy junto al jugador. Entusiasta, un poco miedoso; quiere quedarse en el valle y no decepcionar a su madre.",[]],
 teo:["Teo Duro, humano, 16 años, sobrino de Hagen; su padre Bruno perdió una pierna en el Derrumbe. Recibió el Don hoy con el jugador. Serio, terco; quiere saber qué pasó de verdad en el Derrumbe.",[]],
 mirelle:["Mirelle Merlán, semielfa, 16 años, media hermana de Corvin; llegó con él de Aurelia. Recibió el Don hoy. Orgullosa, aburrida del pueblo; quiere hacerse un nombre en la capital.",[]],
 varo:["Varo Ceniza, tiflin, 16 años, huérfano criado en el templo por Madre Ysolde. Recibió el Don hoy. Callado y a la defensiva; quiere que el pueblo deje de temerle.",[]]};
// Lo que todo el pueblo sabe (rumores comunes): cualquier NPC puede hablar de esto con naturalidad.
const RUMORES="Rumores que todo el Vado conoce: Grukk el Tuerto, un jefe rapiñero grande y tuerto, se hizo fuerte en la Torre del Vigía en ruinas, al noreste de los Llanos de Trigoalto, con una banda de rapiñeros que asalta a viajeros junto a la charca del este; el gremio paga por acabar con él y es peligroso para novatos (mejor ir con nivel 4 o 5 y pociones). Las ratas se comen el granero de los Trigal. Lobos de pradera bajan de las colinas del noroeste. De noche salen zumbasangres que pican al ganado. A las 22:00 suena la Campana del Refugio; a medianoche llega el Tirón y todos buscan techo. Corvin Merlán quiere reabrir la Mina Honda y el pueblo está dividido.";
const TRATO=c=>c<=-6?"Hostil":c<=-2?"Frío":c<=1?"Neutral":c<=5?"Cordial":"De confianza";
// Objetos que cada NPC puede regalar o dar (dar_objeto). Lo demás se compra en su tienda.
const OBJ_NPC={fenna:["racion"],tobias:["racion"],remedios:["vendas","racion"],ysolde:["pocion_menor","agua_bendita","vendas"],urga:["vendas"],lia:[],brokk:[],corvin:[]};
