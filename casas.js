// Casas de los jugadores en su aldea natal: hasta cuatro, una por jugador (la de cada uno sale de su puesto en el grupo).
// Se abren tantas como jugadores haya. El dueño duerme en su cama y guarda cosas en su baúl (E.baul, en su propia partida); los demás solo miran.
// Aquí están los mapas; la cama, el baúl y la puerta los atiende index.html (usarCasa, entrarEdificio).
const CASAS_MAX=4,casaId=(A,n)=>A.centro+"_casa_"+n,casaDe=mid=>{const r=/^(.+)_casa_(\d)$/.exec(mid||"");return r&&{centro:r[1],n:+r[2]}};
// Da puerta a las casas sin dueño de la plaza y, si faltan, levanta las de la ficha (casas:[[x,y,ancho,alto,estilo]]) donde no estorben.
// Se repite sobre los mapas guardados desde el editor, que pueden ser anteriores a las casas.
function ponerCasas(){for(const A of Object.values(ALDEAS)){const m=MAPAS[A.centro];if(!m||!A.casas)continue;
 const puerta=o=>o.x+((o.estilo||{}).puerta??Math.floor(o.w/2)),con=n=>m.puertas.some(p=>p.destino===casaId(A,n)),libres=()=>m.objs.filter(o=>o.tipo==="casa"&&!m.puertas.some(p=>p.y===o.y&&p.x>=o.x&&p.x<o.x+o.w));
 const ocupadas=()=>new Set([...m.objs.flatMap(o=>o.tipo==="casa"?Array.from({length:o.w*o.h},(_,i)=>[o.x+i%o.w,o.y-(i/o.w|0)]):o.solido||[[o.x,o.y],...(o.tipo==="carro"?[[o.x+1,o.y]]:[])]),...m.npcs.map(n=>[n.x,n.y])].map(String));
 let faltan=0;for(let n=1;n<=CASAS_MAX;n++)if(!con(n))faltan++;
 for(const[x,y,w,h,estilo]of A.casas){if(libres().length>=faltan)break;const oc=ocupadas();let cabe=true;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(oc.has((x+i)+","+(y-j)))cabe=false;if(oc.has((x+(estilo.puerta??w>>1))+","+(y+1)))cabe=false;if(cabe)edificio(m,null,x,y,w,h,estilo)}
 const l=libres();for(let n=1;n<=CASAS_MAX&&l.length;n++)if(!con(n)){const o=l.shift();m.puertas.push({x:puerta(o),y:o.y,destino:casaId(A,n),nombre:"Casa"})}
 for(let n=1;n<=CASAS_MAX;n++){const id=casaId(A,n);if(MAPAS[id])continue;const g=n%2;
  const c=interior(id,"Casa","madera",A.casaPared||"yeso",[["chimenea",g?1:9,1],["ventana_int",4,1],["ventana_int",7,1],["cama",g?10:1,3,{texto:"Una cama con manta de lana.",usar:"casa_cama"}],["cofre",g?8:3,2,{texto:"Un baúl de madera con candado.",usar:"casa_baul"}],["mesa",g?3:8,5],["taburete",g?2:7,5],["taburete",g?4:9,5],["estante",g?5:5,1],["tablon_int",g?9:2,1,{texto:"Tu pared de trofeos.",usar:"casa_trofeos"}],["barril",g?0:11,7],["alfombra",5,4,{w:2,h:4}]],[]);
  c.fuera=A.centro;c.como="posada";MAPAS[id]=c;if(!A.mapas.edificios.includes(id))A.mapas.edificios.push(id)}}}
ponerCasas();
