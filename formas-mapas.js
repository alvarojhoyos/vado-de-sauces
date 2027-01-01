// Contornos naturales de los mapas ya hechos: lagos y ríos sin esquinas y un borde de bosque o rocas de grosor desigual.
// Va después de todo lo que pone cosas en los mapas (continente.js incluido), porque las respeta: no tapa salidas, encargos, vecinos ni nada que se use.
// Se repite sin peligro: cada mapa lleva la marca `contorno`. Si un mapa guardado con el Editor sustituye al de siempre, decorarMapas() se lo vuelve a aplicar.
// Para sumar otra región, añade sus mapas a CONTORNO.
const CONTORNO=["llanos_1","llanos_2","llanos_3","ribera_1","ribera_2","ribera_3","bosque_1","bosque_2","bosque_3","faldas_1","faldas_2",
 "terrazas_1","terrazas_2","pinar_1","pinar_2","cantera_1","dehesa_1","dehesa_2","carrizo_1","carrizo_2","tumulos_1","tumulos_2",
 "barranco_1","barranco_2","caravanas_1","caravanas_2","marena_1","marena_2","salinas_1","salinas_2","palmeral_1","palmeral_2","dunas_1","dunas_2",
 "laderas_1","laderas_2","banos_1","banos_2","vidrio_1","vidrio_2","trampas_1","trampas_2","escarcha_1","escarcha_2","lago_1","lago_2",
 "camino_1","camino_2","alto_1","alto_2","vega_1","vega_2"];
{const SECO=new Set(["pasto","flores","colina","hierba_seca","bosque","hojarasca","roca","ceniza","nieve","barro","arena","grava"]),V=[[1,0],[-1,0],[0,1],[0,-1]];
 const orden=(a,b)=>ruido(a,b,7);
 // Casillas que tienen que quedar libres, con r de margen.
 function reserva(id,m){const R=new Set(),pon=(x,y,r)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)R.add((x+a)+","+(y+b))};
  for(const s of m.salidas)for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++)pon(s.x+i,s.y+j,3);
  for(const o of Object.values(MAPAS))for(const s of o.salidas)if(s.destino===id&&s.llegada)pon(...s.llegada,2);
  for(const h of[...(window.HALLAZGOS_TODOS||[]),...(typeof HALLAZGOS!=="undefined"?HALLAZGOS:[]),...(typeof SUCESOS!=="undefined"?SUCESOS:[])])if(h.mapa===id)pon(h.x,h.y,2);
  for(const A of Object.values(ALDEAS))for(const k of["hallazgos","sucesos","rastros"])for(const h of A[k]||[])if(h.mapa===id)pon(h.x,h.y,2);
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(["escalera","cuesta","escalon"].includes(m.suelo[y][x]))pon(x,y,2);
  for(const n of m.npcs)pon(n.x,n.y,3);for(const p of m.puertas)pon(p.x,p.y+1,2);pon(...m.inicio,2);
  for(const s of m.spawns)if(s.jefe)pon(s.area[0],s.area[1],3);
  for(const o of m.objs)if(o.x>0&&o.y>0&&o.x<m.w-1&&o.y<m.h-1)pon(o.x,o.y,o.usar||o.texto?2:o.tipo==="casa"?3:1);
  return R}
 const llano=(m,x,y)=>{if([-1,0,1].some(b=>[-1,0,1].some(a=>(m.suelo[y+b]||[])[x+a]==="arena")))return"arena";const n={};for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const k=(m.suelo[y+b]||[])[x+a];if(SECO.has(k))n[k]=(n[k]||0)+1}return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||"pasto"};

 // Lagos: el rectángulo de agua pasa a ser un óvalo irregular dentro de casi el mismo sitio.
 function lagos(m){const vis=new Set();for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){if(m.suelo[y][x]!=="agua"||vis.has(x+","+y))continue;
   const q=[[x,y]],C=[];vis.add(x+","+y);let suelto=1,x0=x,x1=x,y0=y,y1=y;while(q.length){const[a,b]=q.pop();C.push([a,b]);x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);if(!a||!b||a===m.w-1||b===m.h-1)suelto=0;
    for(const[i,j]of V){const k=(m.suelo[b+j]||[])[a+i],c=(a+i)+","+(b+j);if(k==="agua"){if(!vis.has(c)){vis.add(c);q.push([a+i,b+j])}}else if(!SECO.has(k)&&k!=="tierra")suelto=0}}
   const w=x1-x0+1,h=y1-y0+1;if(!suelto||w<4||h<3||C.length<w*h*.9)continue; // ni ríos, ni pilas de obra, ni lo que ya tenía forma
   const cx=(x0+x1)/2,cy=(y0+y1)/2,ocupa=new Set(m.objs.map(o=>o.x+","+o.y));
   for(let b=y0-1;b<=y1+1;b++)for(let a=x0-1;a<=x1+1;a++){const g=Math.atan2((b-cy)*w/h,a-cx),r=((a-cx)/(w/2+.12))**2+((b-cy)/(h/2+.12))**2+Math.sin(g*3+cx)*.1+Math.sin(g*2+cy)*.13,es=m.suelo[b][a]==="agua";
    if(es&&r>=1&&!m.objs.some(o=>o.tipo==="nenufares"&&o.x===a&&o.y===b))m.suelo[b][a]=llano(m,a,b);else if(!es&&r<.93&&SECO.has(m.suelo[b][a])&&!ocupa.has(a+","+b))m.suelo[b][a]="agua"}}}

 // Claros, playas y barrizales hechos con un rectángulo: pierden las esquinas.
 function claros(m){const vis=new Set();for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){const k=m.suelo[y][x];if(!SECO.has(k)||vis.has(x+","+y))continue;
   const q=[[x,y]],C=[];vis.add(x+","+y);let x0=x,x1=x,y0=y,y1=y,toca=0;while(q.length){const[a,b]=q.pop();C.push([a,b]);x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);if(!a||!b||a===m.w-1||b===m.h-1)toca=1;
    for(const[i,j]of V){const c=(a+i)+","+(b+j);if((m.suelo[b+j]||[])[a+i]===k&&!vis.has(c)){vis.add(c);q.push([a+i,b+j])}}}
   const w=x1-x0+1,h=y1-y0+1;if(toca||w<5||h<5||w>16||h>16)continue;
   const cx=(x0+x1)/2,cy=(y0+y1)/2,borde=[];for(let a=x0;a<=x1;a++)borde.push([a,y0],[a,y1]);for(let b=y0;b<=y1;b++)borde.push([x0,b],[x1,b]);
   if(borde.filter(([a,b])=>m.suelo[b][a]===k).length<borde.length*.8)continue; // ya tenía forma, o es un camino
   const fuera=C.filter(([a,b])=>{const g=Math.atan2((b-cy)*w/h,a-cx);return Math.abs((a-cx)/(w/2+.2))**2.6+Math.abs((b-cy)/(h/2+.2))**2.6+Math.sin(g*3+cx)*.12+Math.sin(g*2+cy)*.1>1}),de=fuera.map(([a,b])=>{const n={};for(let j=-3;j<4;j++)for(let i=-3;i<4;i++){const t=(m.suelo[b+j]||[])[a+i];if(SECO.has(t)&&t!==k)n[t]=(n[t]||0)+1}return Object.keys(n).sort((p,q)=>n[q]-n[p])[0]});
   fuera.forEach(([a,b],i)=>{if(de[i])m.suelo[b][a]=de[i]})}}

 // Ríos que cruzan de arriba abajo en línea recta: serpentean hasta dos casillas. Cerca de puentes y de lo que se usa en la orilla no se mueven; juncos y nenúfares van con ellos.
 function rios(m,R){const s=m.suelo[1];let a=s.indexOf("agua");if(a<3)return;let b=a;while(s[b+1]==="agua")b++;if(b>m.w-5||b-a>9)return;
  const recto=y=>{const f=m.suelo[y];for(let x=a;x<=b;x++)if(f[x]!=="agua")return false;return f[a-1]!=="agua"&&f[b+1]!=="agua"};
  const va=o=>["juncos","nenufares","roca_rio"].includes(o.tipo)&&o.x>=a-2&&o.x<=b+2,fija=[];
  for(let y=0;y<m.h;y++)fija[y]=y<2||y>m.h-3||!recto(y)||m.objs.some(o=>!va(o)&&o.tipo!=="casa"&&o.x>=a-3&&o.x<=b+3&&Math.abs(o.y-y)<2)||m.salidas.some(s=>s.x>=a-4&&s.x<=b+4&&Math.abs(s.y-y)<3);
  const lejos=y=>{let d=9;for(let k=0;k<m.h;k++)if(fija[k])d=Math.min(d,Math.abs(k-y));return d},S=m.suelo.map(f=>f.slice()),off=[];
  for(let y=0;y<m.h;y++){const d=Math.max(0,lejos(y)-1);off[y]=Math.round(Math.sin(y*.42+a)*Math.min(2.4,d*.6))}
  for(let y=1;y<m.h;y++)off[y]=Math.max(off[y-1]-1,Math.min(off[y-1]+1,off[y]));for(let y=m.h-1;y>=0;y--)if(fija[y])off[y]=0;
  for(let y=m.h-2;y>=0;y--)off[y]=fija[y]?0:Math.max(off[y+1]-1,Math.min(off[y+1]+1,off[y]));
  for(let y=0;y<m.h;y++){const d=off[y];if(!d)continue;for(let x=a-1;x<=b+1;x++)if(SECO.has(S[y][x+d])||S[y][x+d]==="agua")m.suelo[y][x+d]=S[y][x];
   for(let k=0;k<Math.abs(d);k++){const x=d>0?a-1+k:b+1-k;m.suelo[y][x]=S[y][d>0?a-2:b+2]}}
  m.objs.forEach(o=>{if(va(o))o.x+=off[o.y]||0})}

 // Borde: el cerco de una casilla gana fondo hacia dentro, sobre todo en las esquinas, con el mismo árbol o roca que ya había allí.
 function borde(m,R){const cerco=m.objs.filter(o=>(o.x===0||o.y===0||o.x===m.w-1||o.y===m.h-1)&&!o.usar&&!["casa","cartel"].includes(o.tipo)&&!/^valla/.test(o.tipo));if(cerco.length<30)return;
  const fondo=cerco.filter(o=>o.tipo!=="monton_sal"); // los montones de sal marcan el borde, pero no hacen bosque
  const como=(x,y)=>{let c=fondo[0],d=1e9;for(const o of fondo){const e=Math.abs(o.x-x)+Math.abs(o.y-y)+orden(o.x+x*3,o.y+y*5)*4;if(e<d){d=e;c=o}}return{tipo:c.tipo,v:c.v}};
  const nuevos=new Map(),cabe=(x,y)=>SECO.has(m.suelo[y][x])&&!R.has(x+","+y)&&!RELIEVE.has((m.suelo[y+1]||[])[x]),mete=(x,y)=>{const c=como(x,y);nuevos.set(x+","+y,{...c,v:c.v||0,x,y,solido:[[x,y]]})};
  for(let y=1;y<m.h-1;y++)for(let x=1;x<m.w-1;x++){const d=Math.min(x,y,m.w-1-x,m.h-1-y),e=Math.abs(2*x/(m.w-1)-1)**5+Math.abs(2*y/(m.h-1)-1)**5,n=suave(x,y,4.5,m.w*7+cerco.length);
   if((d<n*5.2-1||e>1.02+(n-.5)*.7)&&cabe(x,y))mete(x,y)}
  // lo que se haya quedado encerrado se rellena, si estaba libre; si encierra algo que importa, se quita lo que estorba
  const sol=Array.from({length:m.h},(_,y)=>m.suelo[y].map(k=>SUELO_SOLIDO.has(k)?1:0));m.objs.forEach(o=>{let l=[[o.x,o.y]];try{l=window.solidosDe?solidosDe(o):o.solido||l}catch(e){}l.forEach(([x,y])=>{if(sol[y]&&x>=0&&x<m.w)sol[y][x]=1})});
  const llega=()=>{const v=new Set([m.inicio.join()]),q=[m.inicio];while(q.length){const[x,y]=q.pop();for(const[a,b]of V){const X=x+a,Y=y+b,k=X+","+Y;if(X<0||Y<0||X>=m.w||Y>=m.h||v.has(k)||sol[Y][X]||nuevos.has(k))continue;v.add(k);q.push([X,Y])}}return v};
  const guarda=new Map(nuevos);nuevos.clear();const antes=llega();guarda.forEach((v,k)=>nuevos.set(k,v));
  for(let n=0;n<4;n++){const v=llega(),mal=[...antes].filter(k=>!v.has(k)&&!nuevos.has(k));if(!mal.length)break;
   for(const k of mal){const[x,y]=k.split(",").map(Number);if(cabe(x,y)&&n<2)mete(x,y);else for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)nuevos.delete((x+a)+","+(y+b))}}
  m.objs.push(...nuevos.values());
  // rincones sueltos entre la roca y los árboles, a los que nadie llega: se cierran sin cambiar su dibujo
  const v=llega(),F=m.formas;if(F)for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const k=x+","+y;if(!v.has(k)&&!sol[y][x]&&!nuevos.has(k)&&!RELIEVE.has(m.suelo[y][x])){F.bajo[k]=m.suelo[y][x];m.suelo[y][x]="risco_c"}}
  // el texto de los árboles del borde que ya no se alcanzan no hace falta
  cerco.forEach(o=>{if(o.texto&&!V.some(([a,b])=>v.has((o.x+a)+","+(o.y+b))))delete o.texto})}

 window.contornoMapas=()=>{for(const id of CONTORNO){const m=MAPAS[id];if(!m||m.contorno)continue;m.contorno=1;lagos(m);claros(m);rios(m);borde(m,reserva(id,m));m.listo=0}if(window.puntosAlAgua)puntosAlAgua()};
 contornoMapas();const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();contornoMapas()}}
