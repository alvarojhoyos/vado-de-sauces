// Caminos despejados (pedido de Alvaro, 26-12): lo que quedaba atravesado en un camino pasa a un lado. Nada se borra.
// Cada fila: [mapa, x, y, x nueva, y nueva]. Vale para los objetos del mapa (también los guardados con el Editor)
// y para los sucesos, hallazgos y cambios que ponen el suyo en esa casilla.
(()=>{const MOVER=[
 ["llanos_1",24,14,26,19], // la carpa de los Campos de Trigo
 ["llanos_3",28,18,28,16],["mina_1",20,19,21,22],["laderas_1",20,7,18,7],["vidrio_2",18,15,16,15],
 ["lago_1",19,15,19,19],["palmeral_2",27,15,27,13],["barranco_1",20,21,21,21],
 ["pueblo",24,21,24,20],["pueblo",17,21,15,16],["pueblo",14,27,14,26],
 ["dehesa_1",20,24,22,24],["tumulos_1",10,12,10,11],["mq_plaza",20,22,18,25],
 ["os_plaza",14,18,15,16],["os_plaza",15,18,16,16],["os_plaza",13,17,12,14],["os_plaza",24,18,27,15],["os_plaza",28,19,27,18],
 ["ho_plaza",34,24,34,22]];
function despejar(){for(const[id,x,y,a,b]of MOVER){const m=MAPAS[id];if(!m)continue;
  for(const o of m.objs)if(o.x===x&&o.y===y){o.x=a;o.y=b;if(o.solido)o.solido=o.solido.map(([i,j])=>[i+a-x,j+b-y]);m.listo=0}}}
for(const A of Object.values(ALDEAS))for(const k of["hallazgos","sucesos","cambios"])for(const h of A[k]||[]){
  const f=MOVER.find(f=>f[0]===h.mapa&&f[1]===h.x&&f[2]===h.y);if(f){h.x=f[3];h.y=f[4]}}
window.CAMINOS_DESPEJADOS=MOVER;
despejar();{const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();despejar()}} // también sobre los mapas del editor
})();
