// Jefes de zona (25-12-2026): uno en cada región que no tenía jefe a medio camino. PROPUESTOS: nombres y valores sin aprobar; ninguno toca la historia principal.
// Como todos los jefes, caen una sola vez y en red caen para todos. No se huye de ellos, así que cada uno espera quieto, apartado de los caminos entre salidas.
// Para ajustar la dificultad basta con «ajuste» [vida, daño] de cada ficha; el daño se calcula con las fórmulas de siempre.
// Mientras no tengan PNG propio (arte/monstruos/<id>_…) se ven con el de la especie de «como».
{
// ---------- dónde está cada uno: [mapa, x, y] ----------
const SITIOS_JEFE={
 tajamontes:["faldas_2",29,14],
 dosmarcas:["carrizo_2",27,17],
 hilandera_cornisa:["pinar_2",26,14],
 tenazas_pecio:["palmeral_2",20,15],
 pico_pelado:["caravanas_2",20,24],
 madre_escoria:["vidrio_2",11,15],
 cojo_blanco:["escarcha_2",28,15],
 capitan_peaje:["camino_2",5,26],
 sierpe_esclusa:["vega_2",28,15]};

Object.assign(ESPECIES,{
 tajamontes:{nombre:"Tajamontes",nivel:16,rango:"jefe",vista:0,jefe:1,como:"ogro"},
 dosmarcas:{nombre:"Dosmarcas el Cuatrero",nivel:8,rango:"jefe",vista:0,jefe:1,como:"cuatrero"},
 hilandera_cornisa:{nombre:"La Hilandera de la Cornisa",nivel:11,rango:"jefe",vista:0,jefe:1,como:"arana"},
 tenazas_pecio:{nombre:"Tenazas, el del Pecio",nivel:8,rango:"jefe",vista:0,jefe:1,como:"cangrejo"},
 pico_pelado:{nombre:"Pico Pelado",nivel:11,rango:"jefe",vista:0,jefe:1,vuela:1,como:"buitre"},
 madre_escoria:{nombre:"La Madre Escoria",nivel:13,rango:"jefe",vista:0,jefe:1,como:"babosa_lava"},
 cojo_blanco:{nombre:"El Cojo Blanco",nivel:11,rango:"jefe",vista:0,jefe:1,como:"huargo"},
 capitan_peaje:{nombre:"El Capitán Portazgo",nivel:13,rango:"jefe",vista:0,jefe:1,como:"salteador_real"},
 sierpe_esclusa:{nombre:"La Sierpe de la Esclusa",nivel:19,rango:"jefe",vista:0,jefe:1,como:"serpiente"}});

Object.assign(FICHA,{
 tajamontes:{altos:["fue","vit"],bajos:["int","des"],ataca:"fue",base:"Contundente",debil:{Perforante:1.5,Psíquico:1.5,Contundente:.5},humano:1,ajuste:[.62,.66],
  habs:[{nombre:"Tronco de pino",p:25,t:"Contundente",acierto:-15},{nombre:"Peñasco",p:18,t:"Roca",est:["Aturdido",25]},{nombre:"Bramido del paso",est:["Miedo",50]}],
  mat:[["correa_tajamontes","Correa de piel cosida","cuero"],["colmillo_tajamontes","Colmillo partido","colmillo"],["hebilla_minero","Hebilla de capataz","amuleto"]]},
 dosmarcas:{altos:["des","vel"],ataca:"des",base:"Cortante",debil:{},humano:1,ajuste:[.7,.7],
  llama:{esp:"cuatrero",n:2,umbral:.5,txt:"silba con dos dedos: ¡dos de los suyos salen del carrizal!"},
  habs:[{nombre:"Lazo doble",est:["Enredado",60]},{nombre:"Hierro al rojo",p:15,t:"Fuego"},{nombre:"Tajo al paso",p:18,t:"Cortante"},{nombre:"Su cuadrilla",info:1,d:"A media Vida llama a 2 cuatreros"}],
  mat:[["sombrero_dosmarcas","Sombrero de ala quemada","tela"],["hierro_dosmarcas","Hierro de dos marcas","maza"],["espuela_plata","Espuela de plata","amuleto"]]},
 hilandera_cornisa:{altos:["des","vel","vol"],ataca:"des",base:"Perforante",debil:{Fuego:1.5,Contundente:1.5},animal:1,ajuste:[.85,.8],
  habs:[{nombre:"Telaraña",est:["Enredado",60]},{nombre:"Mordisco",p:15,t:"Perforante",est:["Veneno",40]},{nombre:"Caída desde arriba",p:20,t:"Contundente"}],
  mat:[["seda_cornisa","Seda de la cornisa","tela"],["quelicero","Quelícero curvo","colmillo"],["ovillo_brillante","Ovillo con algo dentro","gema"]]},
 tenazas_pecio:{altos:["dff","vit"],bajos:["vel"],ataca:"fue",base:"Cortante",debil:{Contundente:1.5,Rayo:1.5,Cortante:.75,Perforante:.75,Agua:.5},animal:1,ajuste:[.95,1],
  habs:[{nombre:"Tenaza mayor",p:20,t:"Cortante",est:["Sangrado",30]},{nombre:"Golpe de quilla",p:15,t:"Contundente",est:["Aturdido",25]},{nombre:"Bajo el casco",apoyo:1,protege:1,d:"Se mete bajo su concha de tablas: Protección a sí mismo"}],
  mat:[["tabla_pecio","Tabla encostrada","cuero"],["pinza_mayor","Pinza mayor","colmillo"],["doblon_hundido","Doblón hundido","gema"]]},
 pico_pelado:{altos:["vel","vit","fue"],bajos:["mag"],ataca:"des",base:"Perforante",debil:{Rayo:1.5,Perforante:1.5,Necrótico:.5},animal:1,ajuste:[.85,.9],
  llama:{esp:"buitre",n:1,umbral:.5,txt:"grazna hacia el cielo: ¡baja otro buitre!"},
  habs:[{nombre:"Picotazo",p:18,t:"Perforante",est:["Sangrado",35]},{nombre:"Batir de alas",p:12,t:"Viento",est:["Ceguera",35]},{nombre:"La bandada",info:1,d:"A media Vida llama a 1 buitre"}],
  mat:[["pluma_pelado","Pluma larga y gris","ala"],["pico_ganchudo","Pico ganchudo","colmillo"],["anillo_buche","Anillo del buche","amuleto"]]},
 madre_escoria:{altos:["vit","mag"],bajos:["vel","des"],ataca:"mag",base:"Fuego",debil:{Hielo:2,Agua:1.5,Fuego:0},ajuste:[.68,.68],
  habs:[{nombre:"Salpicadura de escoria",p:15,t:"Fuego",est:["Debilitado",30]},{nombre:"Aplastar",p:22,t:"Contundente"},{nombre:"Volver a fundirse",apoyo:1,unaVez:1,cura:20,d:"Una vez por combate: cura Poder 20"}],
  mat:[["costra_escoria","Costra de escoria","harapo"],["vidrio_negro","Lágrima de vidrio negro","gema"],["corazon_tibio","Núcleo tibio","gema"]]},
 cojo_blanco:{altos:["fue","vel"],ataca:"fue",base:"Perforante",debil:{Fuego:1.5,Hielo:.5},animal:1,ajuste:[.8,.78],
  llama:{esp:"lobo",n:2,umbral:.5,txt:"aúlla sin mover la pata herida: ¡acuden 2 lobos!"},
  habs:[{nombre:"Mordisco desgarrador",p:18,t:"Perforante",est:["Sangrado",30]},{nombre:"Embestida de nieve",p:15,t:"Hielo",est:["Aturdido",25]},{nombre:"Aullido",info:1,d:"A media Vida llama a 2 lobos"}],
  mat:[["piel_cojo","Piel blanca con cicatrices","piel"],["colmillo_cojo","Colmillo amarillento","colmillo"],["cepo_roto","Cepo roto","amuleto"]]},
 capitan_peaje:{altos:["fue","des","car"],ataca:"des",base:"Cortante",debil:{},humano:1,ajuste:[.6,.6],
  llama:{esp:"salteador_real",n:1,umbral:.5,txt:"grita «¡a mí el portazgo!»: ¡llega uno de sus hombres!"},
  habs:[{nombre:"Sablazo",p:20,t:"Cortante",est:["Sangrado",30]},{nombre:"Culatazo",p:14,t:"Contundente",est:["Aturdido",25]},{nombre:"Pagar o sangrar",info:1,d:"A media Vida llama a 1 salteador"}],
  mat:[["banda_capitan","Banda descolorida","tela"],["sable_mellado","Hoja de sable mellada","lanza"],["sello_portazgo","Sello de portazgo falso","amuleto"]]},
 sierpe_esclusa:{altos:["fue","vit","vel"],ataca:"fue",base:"Agua",debil:{Rayo:1.5,Cortante:1.5,Agua:.5},animal:1,ajuste:[.6,.65],
  habs:[{nombre:"Constricción",p:15,t:"Contundente",est:["Enredado",50]},{nombre:"Dentellada",p:20,t:"Perforante",est:["Veneno",30]},{nombre:"Golpe de compuerta",p:25,t:"Agua",acierto:-15}],
  mat:[["escama_esclusa","Escama verdosa","cuero"],["colmillo_sierpe","Colmillo de sierpe","colmillo"],["llave_esclusa","Llave de la vieja esclusa","amuleto"]]}});

Object.assign(TAM,{tajamontes:5,dosmarcas:3.6,hilandera_cornisa:4.4,tenazas_pecio:4.2,pico_pelado:4.4,madre_escoria:4.4,cojo_blanco:4.6,capitan_peaje:3.8,sierpe_esclusa:4.8});
for(const e in SITIOS_JEFE)GRUPO[e]=[1,1];

// Se añaden al final de las criaturas de cada mapa (las partidas guardadas recuerdan las demás por su posición) y también sobre los mapas del editor.
const ponerJefes=()=>{for(const[e,[id,x,y]]of Object.entries(SITIOS_JEFE)){const M=MAPAS[id],l=M.spawns=M.spawns||[];if(!l.some(s=>s.especie===e))l.push({especie:e,area:[x-1,y-1,x+1,y+1],n:1,jefe:1})}};
ponerJefes();{const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();ponerJefes()}}
window.SITIOS_JEFE=SITIOS_JEFE;
}
