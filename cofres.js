// Cofres (Alvaro, 01-01-2027): todos se pueden tocar, se ven abiertos al abrirlos y los de criptas, torres y mazmorras
// tienen un guardián que cierra el único paso. Dibujos: arte/objetos/obj_cofre.png y obj_cofre_abierto.png.
(()=>{
 // Cofres que no eran de ninguna historia. Los demás sin contenido están vacíos. pide: jefe que guarda la llave.
 const PREMIOS={"torre":{pide:"grukk",cobre:60,da:[["pocion",1]]},"cantera_2":{cobre:160,da:[["pocion",1]]},"cisternas_1":{cobre:160,da:[["pocion",1]]},
  "tumbas_1":{cobre:180,da:[["pocion",1]]},"tubos_1":{cobre:180,da:[["pocion",1]]},"galerias_1":{cobre:180,da:[["pocion",1]]}};
 // Mapas con un cofre al que hay que llegar peleando (los de jefe ya lo exigen).
 const GUARDADOS=["cripta_3","tv_1","tv_2","ol_1","ol_2","cantera_2","cisternas_1","tumbas_1","tubos_1","galerias_1","catacumba_1"];
 const esCofre=o=>o.tipo==="cofre";
 function ponerCofres(){for(const id in MAPAS)for(const o of MAPAS[id].objs)if(esCofre(o)&&!o.usar){o.usar="cofre_viejo";o.texto=o.texto||"Un cofre viejo."}}
 ponerCofres();{const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();ponerCofres()}}
 {const ue=window.usarExtra;window.usarExtra=(o,c)=>{if(o.usar!=="cofre_viejo")return ue?ue(o,c):undefined;
  const E=c.E,p=PREMIOS[E.mapa];
  if(p&&p.pide&&!(E.vencidos||[]).includes(p.pide))return c.aviso(`Cerrado con llave. La llave la lleva ${ESPECIES[p.pide].nombre}.`,1);
  if((E.zona.hecho||{})[c.k])return c.aviso("El cofre está abierto y vacío.",1);
  const n=p?p.da.filter(([x])=>!E.pj.inventario.some(i=>i.id===x)).length:0;
  if(E.pj.inventario.length+n>BOLSA_MAX)return c.aviso(`No te cabe lo que hay dentro. Haz sitio en la bolsa (${n}) y vuelve a abrirlo.`,1);
  c.unico();if(!p)return c.aviso("Levantas la tapa. Está vacío.",1);
  E.pj.cobre+=p.cobre;return c.contarZona(["Abres el cofre.",`Recibes ${dinero(p.cobre)}.`,...p.da.map(([x,k])=>c.darZona(consumible(x,k)))])}}

 // Cerrado con llave: falta vencer a quien lo guarda.
 const conLlave=(E,id,o)=>{const u=o.usar,v=E.vencidos||[];
  if(u==="cofre_viejo"){const p=PREMIOS[id];return!!(p&&p.pide)&&!v.includes(p.pide)}
  if(u.startsWith("mz:")){const[,l,k]=u.split(":");return!UTIL_LUGAR.cumple(E,l,LUGARES[l].usos[k].pide)}
  if(u.startsWith("hallo_")){const h=hallazgoPor(u);return!!(h&&h.jefe)&&!v.includes(h.jefe)}
  return false};
 // Con qué dibujo se pinta: abierto, con llave o el de siempre (null). Sin obj_cofre_llave.png sale el cofre de siempre.
 window.cofreDibujo=(E,id,o)=>!E||!esCofre(o)||!o.usar?null:cofreAbierto(E,id,o)?"cofre_abierto":conLlave(E,id,o)?"cofre_llave":null;
 // ¿Este jugador ya lo abrió?
 window.cofreAbierto=(E,id,o)=>{if(!E||!esCofre(o)||!o.usar)return false;const u=o.usar;
  if(u.startsWith("mz:")){const[,l,k]=u.split(":");return!!((E.mazm||{}).c||{})[l+":"+k]}
  if(u.startsWith("hallo_")){const h=hallazgoPor(u);return!!h&&(h.unica?!!((E.pj.unicas||{})[h.unica]):hallado(E,h))}
  return(u==="cofre_viejo"||u==="cofre_cripta")&&!!((E.zona||{}).hecho||{})[id+":"+o.x+","+o.y]};

 // ---- el guardián: se cierra un recinto alrededor del cofre con una sola entrada y en ella espera una criatura ----
 const VECINOS=[[1,0],[-1,0],[0,1],[0,-1]];
 window.guardarCofre=(id,m,solidosDe)=>{if(m.guardado||!GUARDADOS.includes(id))return;m.guardado=1;
  const cofre=m.objs.find(o=>esCofre(o)&&o.usar&&!o.usar.startsWith("casa_"));if(!cofre)return;
  const especie=(m.spawns||[]).filter(s=>!s.jefe&&!s.cuando&&!s.noche&&!s.suceso&&!s.guarda).map(s=>s.especie).sort((a,b)=>ESPECIES[b].nivel-ESPECIES[a].nivel)[0];if(!especie)return;
  const W=m.w,H=m.h,n=(x,y)=>y*W+x,dentro=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
  const solido=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(SUELO_SOLIDO.has(m.suelo[y][x]))solido[n(x,y)]=1;
  m.objs.forEach(o=>solidosDe(o).forEach(([x,y])=>{if(dentro(x,y))solido[n(x,y)]=1}));(m.puertas||[]).forEach(p=>solido[n(p.x,p.y)]=1);
  const salidas=m.salidas.map(s=>{const l=[];for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++)l.push([s.x+i,s.y+j]);return l});
  const usables=m.objs.filter(o=>o!==cofre&&(o.usar||o.texto)).map(o=>solidosDe(o).concat([[o.x,o.y]]));
  const desde=m.inicio&&!solido[n(...m.inicio)]?m.inicio:salidas.flat().find(([x,y])=>!solido[n(x,y)]);if(!desde)return;
  // desde todas las salidas: una palanca puede tener el paso cortado al preparar el mapa
  const fuentes=[desde,...salidas.flat()].filter(([x,y])=>!solido[n(x,y)]);
  const andar=cerrado=>{const c=fuentes.filter(([x,y])=>!cerrado.has(n(x,y))),v=new Set(c.map(([x,y])=>n(x,y)));while(c.length){const[x,y]=c.pop();for(const[i,j]of VECINOS){const a=x+i,b=y+j,k=n(a,b);if(dentro(a,b)&&!solido[k]&&!cerrado.has(k)&&!v.has(k)){v.add(k);c.push([a,b])}}}return v};
  // El sitio de un jefe no se puede tapiar: quedaría dentro de la pared y no habría cómo llegar a él.
  const deJefe=(m.spawns||[]).filter(s=>s.jefe).flatMap(({area:[a,b,c,d]})=>{const l=[];for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)l.push([x,y]);return l});
  const junto=(v,celdas)=>celdas.some(([x,y])=>dentro(x,y)&&(v.has(n(x,y))||VECINOS.some(([i,j])=>dentro(x+i,y+j)&&v.has(n(x+i,y+j)))));
  const antes=andar(new Set()),debe=[...salidas,...usables].filter(c=>junto(antes,c));
  const muro=String(m.suelo[0][0]).startsWith("pared")?m.suelo[0][0]:null;
  for(const r of[2,3]){const anillo=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r){const x=cofre.x+i,y=cofre.y+j;if(dentro(x,y)&&!solido[n(x,y)])anillo.push([x,y])}
   // la entrada: recta (con paso hacia fuera y hacia dentro) y, entre las que valen, la más cercana a por donde se llega
   const puertas=anillo.filter(([x,y])=>Math.abs(x-cofre.x)!==r||Math.abs(y-cofre.y)!==r).sort((a,b)=>Math.abs(a[0]-desde[0])+Math.abs(a[1]-desde[1])-Math.abs(b[0]-desde[0])-Math.abs(b[1]-desde[1]));
   for(const[gx,gy]of puertas){const pared=anillo.filter(([x,y])=>x!==gx||y!==gy),cerrado=new Set(pared.map(([x,y])=>n(x,y)));
    const pisa=(x,y)=>salidas.flat().concat(usables.flat(),deJefe).some(([a,b])=>a===x&&b===y);if(pared.some(([x,y])=>pisa(x,y))||pisa(gx,gy))continue;
    const abierto=andar(cerrado),conGuarda=andar(new Set([...cerrado,n(gx,gy)]));
    if(!abierto.has(n(gx,gy))||!junto(abierto,[[cofre.x,cofre.y]])||junto(conGuarda,[[cofre.x,cofre.y]]))continue;
    if(!debe.every(c=>junto(conGuarda,c)))continue;
    pared.forEach(([x,y])=>{if(muro)m.suelo[y][x]=muro;else obj(m,"roca",x,y,{solido:[[x,y]]})});
    m.spawns.push({especie,area:[gx,gy,gx,gy],n:1,guarda:1});return}}
  console.warn("cofres: sin sitio para el guardián en "+id)}
})();
