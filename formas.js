// Formas del mapa: montañas redondas, terrazas a varias alturas, agujeros, escaleras y mapas que no acaban en un rectángulo.
// Va después de relieve.js (usa su roca) y antes de los mapas. Los cortados rectos siguen en relieve.js.
//
// montana(m,{base, capas, huecos, escaleras, lejos}): todo son datos, así que el mapa se copia y se edita como los demás. Medidas en casillas, alturas en píxeles (64 = una casilla).
//   base:"ceniza"                                suelo que hay debajo de la roca
//   capas:[{o:[[cx,cy,rx,ry],…], alto}]          de abajo arriba; cada una es la unión de sus óvalos y enseña una pared de `alto` por el sur. Fuera de la primera no hay mapa: es vacío
//   huecos:[{o:[…], alto, fondo:"lava"}]         agujeros; se ve la pared de dentro y, debajo, el fondo (sin fondo, negro)
//                                                con piso:1 es una hondonada: abajo se anda y se baja por una escalera
//   saltos:[[x,ancho],…]                         columnas donde la pared es un escalón bajo que se salta hacia el sur, como en relieve.js (con más de una pared, [x,ancho,capa])
//   escaleras:[{x,y,w,h,dir}]                    dir "n" sube hacia el norte; "o" sube hacia el oeste y "e" hacia el este: solo para desniveles sin pared a la vista, como los lados de una hondonada
//                                                dir "ne" (sube a la derecha) o "no" (a la izquierda): escalera de lado que cruza la pared, w×3 casillas desde {x,y} (w de 5 o 6 queda tendida); andando de lado se sube
//   manchas:[{suelo, semilla, de}]              calvas de otro suelo con contorno irregular; de 0 a 1, cuanto más alto menos hay. No cambian el paso
//   lejos:"costa"                                lo que se ve abajo, por el vacío (LEJOS)
// Llamarla con el mapa ya pintado y antes de poner objetos; m.inicio tiene que estar puesto: lo que no se alcance andando desde ahí queda cerrado.
// Suelos nuevos: risco_c (roca de una forma, no se pasa), vacio (no se pasa), escalera (subir o bajar tarda ×1,4; también se puede pintar suelta en un mapa normal).
["risco_c","vacio","escalera"].forEach(k=>RELIEVE.add(k));["risco_c","vacio"].forEach(k=>SUELO_SOLIDO.add(k));

{const NADA=0,PISO=1,PARED=2,DENTRO=3,FONDO=4,PASO=5;
 // El contorno ondula hasta 28 px: el ruido solo se calcula cerca del borde, que es donde decide.
 const dentro=(o,X,Y)=>{for(const[cx,cy,rx,ry]of o){const a=(X/64-cx)/rx,b=(Y/64-cy)/ry,r=a*a+b*b;if(r>4)continue;const s=(1-Math.sqrt(r))*Math.min(rx,ry)*64;
  if(s>28||s>-28&&s+(suave(X,Y,70,51)-.5)*44+(suave(X,Y,16,52)-.5)*12>0)return true}return false};
 // Donde una escalera cruza una pared, el propio contorno entra hacia el norte: los lados de la muesca son la misma pared, que dobla hacia dentro.
 const bocaEscalera=e=>{const c=(e.x+e.w/2)*64;return[c,c]};
 const HONDO=46,muesca=(E,X)=>{let b=0;for(const{e,cx}of E){const v=Math.max(0,Math.min(1,(e.w*32+36-Math.abs(X-cx)+(suave(X,e.y*64,11,95)-.5)*18)/52));b=Math.max(b,HONDO*v*v*(3-2*v))}return Math.round(b)};
 // Qué hay en cada punto, mirando uno de cada p píxeles: clase, capa y distancia al borde de arriba.
 function clasifica(m,p){const F=m.formas,w=m.w*64/p,h=m.h*64/p,R={w,h,p,que:new Uint8Array(w*h),capa:new Uint8Array(w*h),d:new Uint8Array(w*h)},q=p>>1;
  const salta=(X,k)=>F.saltos.some(([a,n,c=1])=>c===k&&X>=a*64&&X<(a+n)*64);
  const pasa=(f,hueco,k)=>{const lim=(c,r,s)=>Math.round((c+s*r)*64/p)+s*(32/p+1),x0=Math.max(0,Math.min(...f.o.map(o=>lim(o[0],o[2],-1)))),x1=Math.min(w,Math.max(...f.o.map(o=>lim(o[0],o[2],1)))),y0=Math.max(0,Math.min(...f.o.map(o=>lim(o[1],o[3],-1)))),y1=Math.min(h,Math.max(...f.o.map(o=>lim(o[1],o[3],1)))+Math.ceil((f.alto+HONDO)/p));
   // las escaleras al norte que cruzan la pared de esta forma
   const E=hueco||p>=16?[]:F.escaleras.filter(e=>e.dir==="n").map(e=>({e,cx:bocaEscalera(e)[1]})).filter(({e,cx})=>dentro(f.o,cx,e.y*64)&&!dentro(f.o,cx,(e.y+e.h)*64));
   for(let x=x0|0;x<x1;x++){const b=E.length?muesca(E,x*p+q):0;let ult=-1e6;for(let y=y0|0;y<y1;y++){const i=y*w+x,si=dentro(f.o,x*p+q,y*p+q)&&(!b||dentro(f.o,x*p+q,y*p+q+b));
    if(si!==!!hueco)ult=y;const d=(y-ult)*p;
    if(hueco){if(si&&R.que[i]===PISO){R.que[i]=d<=f.alto?DENTRO:FONDO;R.capa[i]=k;R.d[i]=Math.min(255,d)}}
    else if(si){R.que[i]=PISO;R.capa[i]=k;R.d[i]=0}else if(d<=(f.alto>34&&!hueco&&salta(x*p+q,k)?34:f.alto+b)){R.que[i]=PARED;R.capa[i]=k;R.d[i]=Math.min(255,d)}}}};
  F.capas.forEach((f,k)=>pasa(f,0,k));F.huecos.forEach((f,k)=>pasa(f,1,k));
  // Al dibujar (p<16), la pared sigue entera por detrás de las que suben al norte: la escalera se talla encima, siguiendo su curva.
  F.escaleras.forEach((e,k)=>{if(e.dir[0]==="n"&&p<16)return;const lado=e.dir==="ne"||e.dir==="no",c=64/p;
   for(let y=e.y*c;y<(e.y+e.h)*c;y++)for(let x=e.x*c;x<(e.x+e.w)*c;x++)if(!lado||enLateral(e,x/c|0,y/c|0)){R.que[y*w+x]=PASO;R.capa[y*w+x]=k}});
  return R}

 const casillas=c=>{const l=[c[0]];for(let i=1;i<c.length;i++){let[x,y]=c[i-1];const[X,Y]=c[i];while(x!==X||y!==Y){x+=Math.sign(X-x);y+=Math.sign(Y-y);l.push([x,y])}}return l};
 // Relieve de un mapa pintado: por dónde se anda se calca de la pintura, columna a columna desde x=0.
 // cols[x]=[última fila de arriba, primera fila de abajo, ...filas del canto de atrás que se cierran]: entre las dos primeras está la pared. paso: casillas de rampas y escaleras que la cruzan.
 // linea (opcional): el centro pintado de una rampa, en casillas; en las de paso cercanas se dibuja a quien anda corrido hasta ella (m.desvio, en píxeles).
 window.calcaPintura=(m,cols,paso,linea)=>{const F=m.formas,si=new Set(paso.map(String));m.desvio={};
  if(linea)for(const[x,y]of paso){const px=x+.5,py=y+.94;let d=1.3,q;linea.slice(1).forEach(([bx,by],i)=>{const[ax,ay]=linea[i],vx=bx-ax,vy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy))),h=Math.hypot(ax+vx*t-px,ay+vy*t-py);if(h<d){d=h;q=[ax+vx*t,ay+vy*t]}});
   if(q)m.desvio[x+","+y]=[Math.round((q[0]-px)*32),Math.round((q[1]-py)*32)]}
  cols.forEach(([a,b,...c],x)=>{for(let y=0;y<m.h;y++){const k=m.suelo[y][x],bajo=RELIEVE.has(k)?(F.bajo||{})[x+","+y]||F.base:k;
    if((y<=a||y>=b)&&!c.includes(y))m.suelo[y][x]=bajo;else{F.bajo[x+","+y]=bajo;m.suelo[y][x]=si.has(x+","+y)?"escalera":"risco_c"}}})};
 window.montana=(m,f)=>{const F=m.formas={base:"ceniza",huecos:[],manchas:[],saltos:[],escaleras:[],caminos:[],...f},R=clasifica(m,16),niv=m.suelo.map(l=>l.map(()=>-1)),V=[[1,0],[-1,0],[0,1],[0,-1]];
  F.bajo={}; // suelo que había en las casillas que ahora son roca o escalera: se ve por donde la roca no tapa
  const pon=(x,y,k)=>{if(k!=="vacio"&&!RELIEVE.has(m.suelo[y][x]))F.bajo[x+","+y]=m.suelo[y][x];m.suelo[y][x]=k};
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const n=[0,0,0,0,0,0];for(let j=0;j<4;j++)for(let i=0;i<4;i++)n[R.que[(y*4+j)*R.w+x*4+i]]++;
   const o=(y*4+2)*R.w+x*4+2,c=R.que[o],hu=F.huecos[R.capa[o]];
   if(n[PASO])pon(x,y,"escalera");else if(n[NADA]===16)pon(x,y,"vacio");else if(c===FONDO&&hu.piso&&n[FONDO]>10)niv[y][x]=9;else if(n[FONDO]===16&&hu.fondo)pon(x,y,hu.fondo);
   else if(c!==PISO||n[PISO]<11)pon(x,y,"risco_c");else niv[y][x]=10+R.capa[o]}
  const cierra=(x,y)=>{if((niv[y]||[])[x]>=0){pon(x,y,"risco_c");niv[y][x]=-1}};
  // entre dos alturas distintas siempre queda una casilla de roca; y a la escalera se entra por sus extremos
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(V.some(([a,b])=>{const v=(niv[y+b]||[])[x+a];return v>=0&&v<niv[y][x]}))cierra(x,y);
  // escalón: la casilla de pared de esa columna, si es una sola y tiene suelo a los dos lados
  for(const[a,n,k=1]of F.saltos)for(let x=a;x<a+n;x++)for(let y=1;y<m.h-1;y++)if(m.suelo[y][x]==="risco_c"&&niv[y-1][x]===10+k&&niv[y+1][x]>=0&&niv[y+1][x]<10+k){m.suelo[y][x]="escalon";break}
  for(const e of F.escaleras){if(e.dir==="ne"||e.dir==="no"){for(let y=e.y;y<e.y+e.h;y++)for(let x=e.x;x<e.x+e.w;x++)if(!enLateral(e,x,y))cierra(x,y)}else if(e.dir==="n")for(let y=e.y;y<e.y+e.h;y++){cierra(e.x-1,y);cierra(e.x+e.w,y)}else for(let x=e.x;x<e.x+e.w;x++){cierra(x,e.y-1);cierra(x,e.y+e.h)}}
  // caminos que suben: sus casillas se andan y las de alrededor quedan cerradas por el muro, salvo junto a sus dos extremos
  for(const C of F.caminos){const l=casillas(C.c),dentro=new Set(l.map(String));
   for(const[x,y]of l){pon(x,y,"escalera");niv[y][x]=-1}
   for(const[x,y]of l.slice(2,-2))for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(!dentro.has((x+a)+","+(y+b)))cierra(x+a,y+b)}
  const vis=new Set([m.inicio.join()]),c=[m.inicio];while(c.length){const[x,y]=c.pop();for(const[a,b]of V){const X=x+a,Y=y+b,k=X+","+Y,s=(m.suelo[Y]||[])[X];if(!s||vis.has(k)||SUELO_SOLIDO.has(s))continue;vis.add(k);c.push([X,Y])}}
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(!vis.has(x+","+y)&&!SUELO_SOLIDO.has(m.suelo[y][x]))cierra(x,y)};

 // El suelo de debajo se pinta como siempre; la roca, las sombras y el vacío van encima, en pintaFormas.
 const cr=window.cuadroRelieve;// Qué suelo se ve en una casilla, aunque encima lleve roca o escalera.
 window.sueloVisto=(m,x,y)=>{const k=(m.suelo[y]||[])[x],F=m.formas;return F&&(k==="risco_c"||k==="escalera"||k==="escalon")?(F.bajo||{})[x+","+y]||F.base:k};
 const hueca=P64(); // el vacío es transparente: se ve el fondo del juego, sin cuadros
 window.cuadroRelieve=(m,x,y)=>{const k=(m.suelo[y]||[])[x];if(k==="vacio")return hueca;if(k==="escalera"&&!m.formas)return dibujoSuelo(k)||SUELO.escalera(x,y,m);
  if(m.formas&&(k==="risco_c"||k==="escalera"||k==="escalon")){const s=cuadroSuave(m,x,y,0);if(s)return s;const v=sueloVisto(m,x,y);return v==="flores"?SUELO.pasto(x,y,1):SUELO[v](x,y,0)}return cr(m,x,y)};

 const RGB={},rgb=h=>{const n=parseInt(h.slice(1),16);return RGB[h]=[n>>16,n>>8&255,n&255]};
 const plano=t=>{const a=new Uint8Array(64*64*3);t.g.forEach((f,j)=>f.forEach((c,i)=>a.set(RGB[c]||rgb(c),(j*64+i)*3)));return a};
 window.pintaFormas=(m,ctx)=>{const F=m.formas,R=clasifica(m,2),{w,h,que,capa,d}=R,top=F.capas.length-1,rocas={},fondos={};
  const roca=(x,y)=>rocas[(x&7)+","+(y&3)]=rocas[(x&7)+","+(y&3)]||plano(rocaRelieve(m,x,y)),fondo=(k,x,y)=>{const q=arteDe("suelo_"+k)?k:k+x+","+y;return fondos[q]=fondos[q]||plano(SUELO[k](x,y,0))}; // un suelo con PNG es igual en todas las casillas
  // Peldaños: píxeles de la propia pared que pasan a ser huella (se ve el suelo del mapa, sombreado) o canto de piedra.
  // esc: 0 pared normal; si no, 1+sombra de la huella (0-100), 120 contrahuella, 121 filo, 122 pared al fondo de la repisa, 123 frente de la repisa.
  const esc=new Uint8Array(w*h);for(const e of F.escaleras){if(e.dir!=="n")continue;const[abajo,arriba]=bocaEscalera(e);
   for(let x=Math.max(0,e.x*32);x<Math.min(w,(e.x+e.w)*32);x++){const X=x*2;
    for(let y=Math.max(0,(e.y-1)*32);y<Math.min(h,(e.y+e.h+1)*32);y++){const i=y*w+x,Y=y*2;if(que[i]!==PARED)continue;const tot=F.capas[capa[i]].alto+HONDO,z=d[i],v=Math.min(1,z/tot),
      cx=arriba+(abajo-arriba)*v,medio=e.w*32-28+16*v+(suave(X,Y,11,96)-.5)*12;if(Math.abs(X-cx)>medio)continue;
     const u=(z+((X-cx)/medio)**2*5+(suave(X,Y,13,97)-.5)*4)/(tot/6),fr=u-Math.floor(u),pegado=X-(cx-medio);
     esc[i]=fr>.68?120:fr>.58?121:1+Math.round(Math.min(100,10+34*v+(fr<.2?30:0)+(pegado<14?(14-pegado)*3:0)))}}}

  // Luz del suelo: arriba a la izquierda. Lo alto da sombra al pie de su pared y hacia el este; cuanto más bajo, más oscuro.
  const luz=new Float32Array(w*h).fill(1);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(que[i]!==PISO)continue;let l=1-.07*(top-capa[i]);
   for(let s=1;s<14;s++){if(y>=s&&que[i-s*w]===PARED&&capa[i-s*w]>capa[i]){if(!(esc[i-s*w]&&esc[i-s*w]<120))l*=.56+.034*s;break}}
   for(let s=2;s<20;s+=2){const j=i-s-(s>>1)*w;if(x>=s&&y>=s&&(que[j]===PISO||que[j]===PARED)&&capa[j]>capa[i]){l*=.7+.015*s;break}}
   const n=y>5?i-5*w:i,o=x>3?i-3:i,e=x<w-3?i+3:i; // canto de la meseta: claro donde da la luz, oscuro al este
   if(capa[n]<capa[i]&&que[n]===PISO||que[n]===NADA||capa[o]<capa[i]&&que[o]!==PASO||que[o]===NADA)l*=1.28;else if(capa[e]<capa[i]&&que[e]!==PASO||que[e]===NADA)l*=.8;
   if(y>1&&que[i-w]===PISO&&capa[i-w]>capa[i]||y<h-2&&que[i+2*w]===PISO&&capa[i+2*w]>capa[i])l*=.5;
   if(y>3&&que[i-3*w]===FONDO)l*=que[i-w]===FONDO?.45:1.4; // labio de este lado del agujero
   if(y<h-3&&(que[i+3*w]===PARED||que[i+3*w]===DENTRO))l*=1.25;luz[i]=l}
  const mancha=new Uint8Array(w*h);F.manchas.forEach((M,k)=>{for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)if(que[i]===PISO){const n0=suave(x,y,62,M.semilla)*.72;if(n0+.28<=M.de)continue;const n=n0+suave(x,y,13,M.semilla+1)*.2+suave(x,y,4,M.semilla+2)*.08;if(n>M.de)mancha[i]=(k+1)*2+(n<M.de+.012?1:0)}});
  const im=ctx.createImageData(w*2,64),D=im.data,centro=(f,X)=>{let v=0,g=-9;for(const[cx,,rx]of f.o){const a=(X/64-cx)/rx;if(1-Math.abs(a)>g){g=1-Math.abs(a);v=a}}return Math.max(-1,Math.min(1,v))};
  const tira=document.createElement("canvas");tira.width=w*2;tira.height=64;const tx=tira.getContext("2d");
  for(let y=0;y<m.h;y++){D.fill(0);const borra=[];
   for(let u=0;u<m.w;u++){let tR=null,tM={},tF={};for(let j=0;j<64;j++)for(let X=u*64;X<u*64+64;X++){const Y=y*64+j,i=(Y>>1)*w+(X>>1),q=que[i],o=(j*w*2+X)*4;let c,l=1,a=255;
    if(q===PISO){l=luz[i];const M=mancha[i];
     if(M){const t=tM[M>>1]=tM[M>>1]||fondo(F.manchas[(M>>1)-1].suelo,u,y),n=(j*64+(X&63))*3;l*=M&1?.72:1;D[o]=t[n]*l;D[o+1]=t[n+1]*l;D[o+2]=t[n+2]*l;D[o+3]=255;continue}
     if(l===1)continue;D[o]=D[o+1]=D[o+2]=l>1?255:12;D[o+3]=Math.round(255*(l>1?(l-1)*.6:1-l));continue}
    if(q===NADA){borra.push(o,255);continue}
    if(q===PASO)continue;
    if(q===FONDO&&F.huecos[capa[i]].piso){D[o+3]=Math.round(255*(d[i]<F.huecos[capa[i]].alto+22?.34:.12));continue}
    if(q===FONDO){const k=F.huecos[capa[i]].fondo;if(k){const t=tF[k]=tF[k]||fondo(k,u,y),n=(j*64+(X&63))*3;D[o]=t[n];D[o+1]=t[n+1];D[o+2]=t[n+2]}D[o+3]=255;continue}
    const f=(q===PARED?F.capas:F.huecos)[capa[i]],z=d[i],t=tR=tR||roca(u,y),n=(j*64+(X&63))*3,v=z/f.alto,nx=centro(f,X);
    // pared: canto claro, sombra bajo el canto, vetas que siguen la curva y un lado más oscuro que el otro, que es lo que la hace parecer redonda
    const k=esc[(Y>>1)*w+(X>>1)];
    if(k&&k<120){D[o]=D[o+1]=D[o+2]=12;D[o+3]=Math.round((k-1)*2.1);continue} // huella: el suelo de siempre, con su sombra
    l=z<5?1.35:z<12?.62:1-.38*v;l*=1-(q===PARED?.34:-.3)*nx;if((z+Math.round(suave(X,Y,22,61)*10))%34<4)l*=.74;
    if(k===121)l=1.55;else if(k===120)l=.5;
    let r=t[n]*l,g=t[n+1]*l,b=t[n+2]*l;
    if(q===DENTRO&&f.fondo==="lava"){r+=150*v*v;g+=52*v*v}else if(q===DENTRO&&!f.piso)r*=1-.6*v,g*=1-.6*v,b*=1-.6*v;
    if(q===PARED&&!capa[i]&&F.lejos&&v>.35)borra.push(o,Math.round(255*(v-.35)/.65)); // la pared que da al vacío se pierde en la bruma
    D[o]=r;D[o+1]=g;D[o+2]=b;D[o+3]=a}}
   for(let k=0;k<borra.length;k+=2)if(D[borra[k]+3])D[borra[k]+3]=255-borra[k+1];
   // primero se quita el suelo de donde manda la roca o el vacío, y luego se pinta
   const ag=tx.createImageData(w*2,64);for(let k=0;k<borra.length;k+=2)ag.data[borra[k]+3]=255;tx.putImageData(ag,0,0);ctx.globalCompositeOperation="destination-out";ctx.drawImage(tira,0,y*64);ctx.globalCompositeOperation="source-over";
   tx.clearRect(0,0,w*2,64);tx.putImageData(im,0,0);ctx.drawImage(tira,0,y*64)}
  F.escaleras.forEach(e=>{if(e.dir==="o"||e.dir==="e")escalera(ctx,m,e);else if(e.dir!=="n")rampaLado(ctx,m,e,R,roca,fondo);else if(e.muro)muretes(ctx,e,R,roca)});F.caminos.forEach(C=>camino(ctx,m,C,roca,fondo))};

 // Escalera tallada en la misma roca que la pared: sus colores, sus juntas y su luz, con peldaños gastados y sin barandillas.
 const PAL={},palRoca=m=>{const k=TINTES_ROCA[m&&m.risco]?m.risco:"gris";return PAL[k]=PAL[k]||TINTES_ROCA[k].map(rgb)};
 // Color de un punto de peldaño. t: píxeles desde el fondo del peldaño; n: lo que mide, con su contrahuella; a: a lo ancho.
 const peldano=(P,a,s,t,n)=>{const largo=26+(rz(s,3,74)*14|0),u=a+(rz(s,1,73)*30|0),pie=t>=n-5,junta=u%largo<1&&!pie,b=rz(u/largo|0,s,75);
  let k=pie?1.3:t<2?2.2:t>=n-7?4.5:3.1+b*.7;if(junta)k=1.6;if(!pie&&t<n-7)k+=(suave(a,s*40+t,5,76)-.5)*1.6;if(pie)k+=(rz(a>>2,s,77)-.5)*.8;
  k=Math.max(0,Math.min(5,k));const i=Math.min(4,k|0),v=k-i;return P[i].map((c,j)=>c+(P[i+1][j]-c)*v)};
 // Sillares de un murete: cada piedra es [x, y, poste]. Se pintan de atrás hacia delante.
 function sillares(ctx,piedras,roca){
  const tono=k=>{const g=roca(k%7,k%3),n=(20*64+20+k%24)*3;return[g[n],g[n+1],g[n+2]]},rgbS=(q,l)=>`rgb(${q.map(v=>Math.min(255,v*l+18)|0)})`,base=[150,140,132];
  piedras.sort((a,b)=>a[1]-b[1]).forEach(([a,b,poste],k)=>{const q=tono(k*5+1).map((v,i)=>(v+base[i])/2),an=poste?22:16+(rz(k,1,63)*4|0),fr=poste?20:10+(rz(k,2,64)*3|0),ta=poste?14:10+(rz(k,4,65)*3|0),x=Math.round(a-an/2),y=Math.round(b-ta-fr+4);
   ctx.fillStyle="rgba(10,6,8,.35)";ctx.fillRect(x+3,y+ta+fr-2,an,5);ctx.fillStyle="#241d1e";ctx.fillRect(x-2,y-2,an+4,ta+fr+4);
   ctx.fillStyle=rgbS(q,1.12);ctx.fillRect(x,y,an,ta);ctx.fillStyle=rgbS(q,1.3);ctx.fillRect(x,y,an,2);ctx.fillStyle=rgbS(q,.7);ctx.fillRect(x,y+ta,an,fr);ctx.fillStyle=rgbS(q,.52);ctx.fillRect(x+an-4,y+ta,4,fr);
   for(let j=0;j<9;j++){ctx.fillStyle=rgbS(q,rz(k,j,66)<.5?.8:1.28);ctx.fillRect(x+(rz(k,j,67)*(an-3)|0),y+(rz(k,j,68)*(ta+fr-3)|0),2+(j%3),2)}
   ctx.fillStyle="#241d1e";ctx.fillRect(x+(rz(k,0,69)<.5?0:an-3),y,3,3);if(rz(k,0,70)<.22){ctx.fillStyle="#55702f";ctx.fillRect(x+2,y+ta-2,an*.6|0,3);ctx.fillRect(x+4,y+ta+1,4,4)}});
 }
 // Muretes a los lados de una escalera recta, desde el canto hasta el suelo.
 function muretes(ctx,e,R,roca){const{w,que,p}=R,cx=(e.x+e.w/2)*64,y0=Math.max(0,(e.y-1)*64),y1=(e.y+e.h+1)*64;let a=null,b=null;
  for(let Y=y0;Y<y1;Y+=p){if(que[(Y/p|0)*w+(cx/p|0)]===PARED){if(a===null)a=Y;b=Y}else if(a!==null)break}if(a===null)return;
  const piedras=[];for(const q of[-1,1])for(let Y=a-6;Y<b+10;Y+=15){const v=Math.max(0,Math.min(1,(Y-a)/(b-a)));piedras.push([cx+q*(e.w*32-22+16*v),Y+10,Y<a+8||Y+15>=b+10?1:0])}
  sillares(ctx,piedras,roca)}

 // Rampa arrimada al acantilado: baja poco a poco siguiendo su forma, con murete por fuera y su propia roca hasta el suelo.
 // c: casillas de cada esquina (por donde se anda), de arriba abajo; linea: la curva que se dibuja, en casillas; alto: lo que sube, en píxeles.
 function camino(ctx,m,C,roca,fondo){const R=C.ancho||30,P=2;let pts=C.linea.map(([x,y])=>[x*64,y*64]);
  for(let n=0;n<3;n++){const q=[pts[0]];for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b),t=Math.min(.25,40/L);q.push([a+(c-a)*t,b+(d-b)*t],[c+(a-c)*t,d+(b-d)*t])}q.push(pts[pts.length-1]);pts=q}
  const tramos=[];let L=0;for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,d]=pts[i+1],l=Math.hypot(c-a,d-b);if(l<.5)continue;tramos.push({a,b,c,d,l,s:L});L+=l}
  const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),X0=Math.min(...xs)-90,Y0=Math.min(...ys)-110,W=Math.max(...xs)-X0+90,H=Math.max(...ys)-Y0+150,w=W/P|0,h=H/P|0;
  const dist=new Float32Array(w*h).fill(1e9),arco=new Float32Array(w*h);
  for(const t of tramos){const dx=t.c-t.a,dy=t.d-t.b;for(let y=Math.max(0,(Math.min(t.b,t.d)-R-Y0)/P|0);y<Math.min(h,(Math.max(t.b,t.d)+R-Y0)/P+1|0);y++)for(let x=Math.max(0,(Math.min(t.a,t.c)-R-X0)/P|0);x<Math.min(w,(Math.max(t.a,t.c)+R-X0)/P+1|0);x++){
    const X=X0+x*P,Y=Y0+y*P,u=Math.max(0,Math.min(1,((X-t.a)*dx+(Y-t.b)*dy)/(t.l*t.l))),d=Math.hypot(X-t.a-dx*u,Y-t.b-dy*u),i=y*w+x;if(d<dist[i]){dist[i]=d;arco[i]=t.s+u*t.l}}}
  const c=document.createElement("canvas");c.width=w*P;c.height=h*P;const x2=c.getContext("2d"),im=x2.createImageData(w*P,h*P),D=im.data;
  const de=(f,X,Y)=>{const g=f(Math.max(0,Math.min(m.w-1,X>>6)),Math.max(0,Math.min(m.h-1,Y>>6))),n=((Y&63)*64+(X&63))*3;return[g[n],g[n+1],g[n+2]]},
    pon=(x,y,q,l=1,a=255)=>{for(let j=0;j<P;j++)for(let i=0;i<P;i++){const o=((y*P+j)*w*P+x*P+i)*4;D[o]=q[0]*l;D[o+1]=q[1]*l;D[o+2]=q[2]*l;D[o+3]=a}};
  const alto=s=>8+(C.alto||84)*Math.max(0,1-s/L);
  for(let x=0;x<w;x++){let ult=-1e6,f=0;for(let y=0;y<h;y++){const i=y*w+x,X=X0+x*P|0,Y=Y0+y*P|0;
     if(dist[i]<=R){ult=Y;f=alto(arco[i]);const g=de((u,v)=>fondo("tierra",u,v),X,Y);pon(x,y,g,dist[i]>R-9?.78:1.04)}
     else if(Y-ult<=f){const d=Y-ult;pon(x,y,de(roca,X+23,Y),d<8?.5:1.12-.55*d/f)}
     else if(Y-ult<=f+16)pon(x,y,[10,6,8],1,Math.round(120*(1-(Y-ult-f)/16)))}}
  x2.putImageData(im,0,0);ctx.drawImage(c,X0|0,Y0|0);
  // los sillares, de atrás hacia delante
  const piedras=[],en=s=>{const t=tramos.find(t=>s<=t.s+t.l)||tramos[tramos.length-1],u=(s-t.s)/t.l,nx=-(t.d-t.b)/t.l,ny=(t.c-t.a)/t.l;return[t.a+(t.c-t.a)*u,t.b+(t.d-t.b)*u,nx,ny]};
  const libre=(X,Y)=>{const x=(X-X0)/P|0,y=(Y-Y0)/P|0;return!(dist[y*w+x]<R-3)};
  for(const q of[-1,1])for(let s=8;s<L-20;s+=15){const[X,Y,nx,ny]=en(s),a=X+nx*q*(R+3),b=Y+ny*q*(R+3);if(libre(a,b)&&!piedras.some(p=>Math.abs(p[0]-a)<12&&Math.abs(p[1]-b)<9))piedras.push([a,b,0])}
  for(const s of[6,L-18])for(const q of[-1,1]){const[X,Y,nx,ny]=en(s);piedras.push([X+nx*q*(R+4),Y+ny*q*(R+4)+1,1])}
  sillares(ctx,piedras,roca);
  // matas en la pared
  for(let k=0;k<26;k++){const[X,Y]=en(20+rz(k,3,57)*(L*.6)),x=Math.round(X+rz(k,5,58)*30-15),y=Math.round(Y+R+12+rz(k,7,59)*22);if(!libre(x,y)||!libre(x,y-14))continue;
   for(let j=0;j<22;j++){ctx.fillStyle=["#3f5226","#55702f","#6f8a3a","#8ea64a"][rz(k,j,60)*4|0];ctx.fillRect(x+(rz(j,k,61)*22-11|0),y+(rz(j,k,62)*10-5|0),4,4)}}
 }

 // Escalera de lado (sin pintura): una cuña arrimada a la pared, con peldaños. Arriba, el mismo suelo del mapa algo pisado; de frente, la misma roca, cada vez más baja.
 function rampaLado(ctx,m,e,R,roca,fondo){const{w:rw,que,p}=R,X0=e.x*64,W=e.w*64,der=e.dir==="ne",A=24,L=W-64,M=48;
  // dónde empieza y acaba la pared en cada columna
  const T=[],B=[];for(let a=0;a<=W;a+=2){const x=der?X0+a:X0+W-a;let t=null,b=null;for(let Y=Math.max(0,(e.y-1)*64);Y<Math.min(m.h*64,(e.y+e.h)*64+32);Y+=p){const q=que[(Y/p|0)*rw+((Math.min(x,m.w*64-1))/p|0)];if(q===PARED){if(t===null)t=Y;b=Y+p}else if(t!==null)break}T.push(t);B.push(b)}
  const llena=l=>{let v=l.find(q=>q!==null);return v===undefined?null:l.map(q=>q===null?v:(v=q))},t=llena(T),b=llena(B);if(!t)return;
  const col=(l,a)=>l[Math.max(0,Math.min(l.length-1,a>>1))],pie=(e.y+e.h)*64-26,cima=Math.min(col(t,A+L)+4,(e.y+.6)*64);
  const Y0=Math.floor(Math.min(cima,...t))-48,H=Math.ceil(Math.max(pie,...b))+44-Y0,c=document.createElement("canvas");c.width=W+M*2;c.height=H;
  const x2=c.getContext("2d"),im=x2.createImageData(W+M*2,H),D=im.data;
  const de=(f,X,Y)=>{const g=f(Math.max(0,Math.min(m.w-1,X>>6)),Math.max(0,Y>>6)),n=((Y&63)*64+(X&63))*3;return[g[n],g[n+1],g[n+2]]},suelo=(k,X,Y)=>de((u,v)=>fondo(k,u,v),X,Y);
  for(let a=-30;a<W+10;a++){const X=der?X0+a:X0+W-a,i=(der?a:W-a)+M;if(X<0||X>=m.w*64)continue;
   const u=(a-A)/L,s=Math.max(0,Math.min(1,u)),sube=s*s*(3-2*s)*.3+s*.7,centro=pie+(cima-pie)*sube,ancho=1-.18*s;
   const atras=centro-30*ancho+(suave(X,e.y*31,19,89)-.5)*9,canto=centro+20*ancho+(suave(X,e.y*71,15,82)-.5)*9,
     suela=Math.max(canto,Math.min(pie+24,col(b,a)+16*(1-s)+8)+(suave(X,e.y*13,9,83)-.5)*11),
     funde=Math.min(1,(a+30)/34,u>1?1-(u-1)*5.5:1);if(funde<=0)continue;
   for(let j=0;j<H;j++){const Y=Y0+j;let q=null,l=1,al=255;
    if(Y>=atras&&Y<canto){const g=suelo(m.formas.base,X,Y),tr=suelo("tierra",X,Y),v=.48+.3*(suave(X,Y,17,90)-.5)-Math.abs((Y-atras)/(canto-atras)-.5)*.3;
     q=g.map((n,k)=>n+(tr[k]-n)*Math.max(0,v));l=1.09-.06*sube;const g2=((Y%14)+14)%14;l*=g2<7?1:g2<10?1.3:.55;if(Y<atras+9)l*=.62+(Y-atras)*.04;if(Y>canto-4&&u<1)l=1.34}
    else if(Y>=canto&&Y<suela&&u<1.05){const h=(Y-canto)/(suela-canto+1);q=de(roca,X+37,Y);l=Y<canto+4?.55:1.14-.46*h}
    else if(Y>=suela&&Y<suela+15&&suela>canto+3){q=[10,6,8];al=Math.round(125*(1-(Y-suela)/15))}
    else if(Y<atras&&Y>atras-16&&Y>col(t,a)+5&&u>0){q=[10,6,8];al=Math.round(95*(1-(atras-Y)/16))} // la pared, a la sombra de la rampa
    if(!q||funde<1&&rz(X>>2,Y>>2,94)>funde)continue;
    const o=(j*(W+M*2)+i)*4;D[o]=q[0]*l;D[o+1]=q[1]*l;D[o+2]=q[2]*l;D[o+3]=al}}
  x2.putImageData(im,0,0);ctx.drawImage(c,X0-M,Y0)}

 // De lado (lados de una hondonada): peldaños de tierra, hechos con el mismo suelo que pisan.
 function escalera(ctx,m,e){const X0=e.x*64,Y0=e.y*64,W=e.w*64,H=e.h*64,G=12;
  const c=document.createElement("canvas"),w=c.width=W+G*2,h=c.height=H+G*2,x=c.getContext("2d"),im=x.createImageData(w,h),D=im.data;
  const p=(i,j,q,l=1,a=255)=>{const o=((j+G)*w+i+G)*4;if(o<0||i<-G||i>=W+G)return;D[o]=q[0]*l;D[o+1]=q[1]*l;D[o+2]=q[2]*l;D[o+3]=a};
  // de lado: peldaños de tierra, hechos con el mismo suelo que pisan
  const sube=e.dir==="e";for(let i=0;i<W;i++)for(let j=2;j<H-2;j++){const a=i+Math.round((suave(X0+i,j,9,83)-.5)*9),q=sube?15-(a&15):a&15,b=Math.min(1,Math.min(j-1,H-2-j)/9)*(suave(a>>4,j,6,84)<.25?.35:1);
    if(q>=12)p(i,j,[14,9,8],1,b*(q>13?150:95));else if(q>=10)p(i,j,[255,240,205],1,b*70);else if(q<3)p(i,j,[14,9,8],1,b*34)}
  x.putImageData(im,0,0);ctx.drawImage(c,X0-G,Y0-G)}

 window.lucesFormas=m=>m.formas.huecos.filter(f=>f.fondo==="lava").flatMap(f=>f.o.map(([x,y,rx])=>[x*32,y*32,rx*48]));

 // ---- lo que se ve por el vacío: una estampa de lejos que se mueve más despacio que el suelo, y nubes por encima ----
 const HECHO={};
 const LEJOS={costa(x,W,H){const im=x.createImageData(W,H),D=im.data; // la ladera cayendo hacia el mar, con sus ríos de lava
   for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const n=suave(X,Y,60,81)*.7+suave(X,Y,15,82)*.3,mar=Y-H*.6+(n-.5)*170,r=Math.abs(suave(X,Y,46,83)-.5),o=(Y*W+X)*4;
    const c=mar>14?(suave(X*.35,Y,5,84)>.7?[74,112,140]:mar>50?[42,76,110]:[54,92,122]):mar>4?[176,190,190]:r<.012&&n>.42?[222,112,46]:n<.4?[62,56,64]:n<.55?[76,69,74]:[92,84,86];D.set([...c.map((v,i)=>v*.78+[150,160,180][i]*.22),255],o)}x.putImageData(im,0,0);
   for(let i=0;i<22;i++){const a=W*.5+(rz(i,1,85)-.5)*90|0,b=H*.47+(rz(i,2,85)-.5)*40|0;x.fillStyle="#3a3238";x.fillRect(a,b,6,4);x.fillStyle=i%3?"#9a4a3c":"#6d6a74";x.fillRect(a,b-2,6,3)}}};
 window.pintaLejos=(x,W,H,cam,t,m)=>{const f=LEJOS[m.formas.lejos];if(!f)return;const k=.35,w=Math.ceil((m.w*32*k+900)/2),h=Math.ceil((m.h*32*k+700)/2);
  let c=HECHO[m.formas.lejos];if(!c){c=HECHO[m.formas.lejos]=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h)}
  x.drawImage(c,-Math.max(0,Math.min(w*2-W,cam.x*k+60)),-Math.max(0,Math.min(h*2-H,cam.y*k+60)),w*2,h*2);
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)t=0;const mod=(a,b)=>(a%b+b)%b;
  for(let i=0;i<16;i++){const a=mod(ruido(i,1,91)*(W+400)-cam.x*.6+t*(5+i%4*3),W+400)-200,b=mod(ruido(i,2,91)*(H+160)-cam.y*.6,H+160)-80,g=70+ruido(i,3,91)*80;x.fillStyle="rgba(226,226,236,.13)";for(let q=0;q<4;q++)x.fillRect(Math.round(a-g+q*g*.22),Math.round(b-14+q*9),Math.round(g*(2-Math.abs(q-1.5)*.5)),12)}};

 SUELO.risco_c=SUELO.boca=(x,y)=>SUELO.risco(x,y);SUELO.vacio=()=>P64();
 SUELO.escalera=(x,y,m)=>{const t=P64(),P=palRoca(m),es=a=>!m||(m.suelo[y]||[])[x+a]==="escalera",W=!es(-1),E=!es(1);for(let j=0;j<64;j++)for(let i=0;i<64;i++){const o=(suave(j+(y||0)*64,i<32?5:90,6,85)-.5)*8,l=W&&i<7+o||E&&i>56+o?.42:W&&i<18+o?.75:1;t.p(i,j,"#"+peldano(P,i+(x||0)*64,(y||0)*4+(j>>4),j&15,16).map(v=>(v*l|0).toString(16).padStart(2,"0")).join(""))}return t};
}

// ---------- bordes naturales: el suelo no cambia en línea recta ni en esquina, sino con un contorno redondeado e irregular ----------
// Solo es dibujo: por dónde se pasa sigue saliendo de m.suelo, casilla a casilla. Junto a agua, lava, paredes, puertas, salidas y bordes el contorno se aparta de su casilla menos de media;
// lejos de todo eso, donde pisar un suelo u otro da igual, caminos y claros serpentean hasta una casilla y media. Lo construido (adoquín, puente, vías, bancales, madera…) sigue recto.
const SUAVE=new Set(["pasto","flores","colina","tierra","arena","agua","lava","hielo","nieve","ceniza","roca","grava","barro","hierba_seca","bosque","hojarasca","sendero_bosque","mina","pared_mina","pared_piedra"]);
{const TONO=new Map(),osc=(c,l)=>{const k=c+l;let v=TONO.get(k);if(!v)TONO.set(k,v=oscurecer(c,l));return v},base=k=>k==="flores"?"pasto":k,BAJO=new Set(["agua","lava"]);
 // Cuánto puede serpentear cada casilla, según lo lejos que esté de algo que no debe moverse. Se rehace al preparar el mapa.
 const MARGEN=new WeakMap(),QUIETO=k=>!SUAVE.has(k)||SUELO_SOLIDO.has(k)||BAJO.has(k);
 window.prepararSuave=m=>{if(m.interior)return;const w=m.w,h=m.h,d=m.suelo.map((f,y)=>f.map((k,x)=>QUIETO(k)?0:Math.min(x+1,y+1,w-x,h-y,9)));
  for(const s of[...(m.puertas||[]),...(m.salidas||[])])for(let j=0;j<(s.h||1);j++)for(let i=0;i<(s.w||1);i++)for(const b of[0,1])if(d[s.y+j+b]&&d[s.y+j+b][s.x+i]!==undefined)d[s.y+j+b][s.x+i]=0;
  for(let r=0;r<9;r++)for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const v=(d[y+b]||[])[x+a];if(v===r&&d[y][x]>r+1)d[y][x]=r+1}
  MARGEN.set(m,d.map(f=>f.map(v=>Math.max(0,Math.min(1.5,(v-1)*.5)))))};
 // Cuadro de una casilla que toca otro suelo suave, o null si a su alrededor es todo igual. fr: cuadro del agua.
 window.cuadroSuave=(m,x,y,fr)=>{if(m.interior)return null;const mio=base(sueloVisto(m,x,y));if(!SUAVE.has(mio))return null;
  const A=MARGEN.get(m)||[],am=(a,b)=>(A[Math.max(0,Math.min(m.h-1,y+b))]||[])[Math.max(0,Math.min(m.w-1,x+a))]||0,L=am(0,0)||am(1,0)||am(-1,0)||am(0,1)||am(0,-1)?3:1,Q=2*L+1;
  const G=[],ks=[mio];for(let b=-L;b<=L;b++)for(let a=-L;a<=L;a++){let k=sueloVisto(m,x+a,y+b);k=k&&SUAVE.has(k)?base(k):mio;if(!ks.includes(k))ks.push(k);G.push(ks.indexOf(k))}
  if(ks.length<2||fr&&!ks.includes("agua"))return null;
  const T=ks.map((k,q)=>SUELO[k](x,y,k==="agua"?fr:k==="pasto"&&m.suelo[y][x]==="flores"?1:0)),t=P64(),N=ks.length,W=new Float32Array(N),K=new Uint8Array(32*37),M=new Float32Array(32*37);
  // de media en media casilla: manda el suelo que más pesa entre las cuatro casillas más cercanas, con la posición movida por un ruido
  const OU=[],OV=[];if(L>1)for(let r=0;r<6;r++)for(let c=0;c<5;c++){const X=x*64+c*16,Y=y*64+(r-1)*16;OU.push((suave(X,Y,390,91)*.7+suave(X,Y,170,92)*.3-.5)*3.4);OV.push((suave(X,Y,390,93)*.7+suave(X,Y,170,94)*.3-.5)*3.4)}
  const lim=L-.01,E=[-1,0,1].map(b=>[-1,0,1].map(a=>am(a,b)));
  for(let j=-5;j<32;j++)for(let i=0;i<32;i++){const X=x*64+i*2,Y=y*64+j*2;let u=(i+.5)/32-.5+(suave(X,Y,34,95)-.5)*.5+(suave(X,Y,9,96)-.5)*.16,v=(j+.5)/32-.5+(suave(X,Y,34,97)-.5)*.5+(suave(X,Y,9,98)-.5)*.16;
   if(L>1){const p=(i+.5)/32-.5,q=(j+.5)/32-.5,a=p<0?0:1,b=q<0?0:1,f=p-(a-1),g=q-(b-1),s=(E[b][a]*(1-f)+E[b][a+1]*f)*(1-g)+(E[b+1][a]*(1-f)+E[b+1][a+1]*f)*g;if(s){
     // la onda larga cambia despacio: basta con calcularla cada 16 px y repartir
     const c=i>>3,r=(j+8)>>3,p=(i&7)/8,q=((j+8)&7)/8,n=r*5+c,z=O=>(O[n]*(1-p)+O[n+1]*p)*(1-q)+(O[n+5]*(1-p)+O[n+6]*p)*q;u+=z(OU)*s;v+=z(OV)*s}}
   u=Math.max(-lim,Math.min(lim,u));v=Math.max(-lim,Math.min(lim,v));
   const a=Math.floor(u),b=Math.floor(v),f=u-a,g=v-b,o=(b+L)*Q+a+L;W.fill(0);W[G[o]]+=(1-f)*(1-g);W[G[o+1]]+=f*(1-g);W[G[o+Q]]+=(1-f)*g;W[G[o+Q+1]]+=f*g;
   let p=0,s=-1;for(let q=1;q<N;q++)if(W[q]>W[p])p=q;for(let q=0;q<N;q++)if(q!==p&&W[q]>s)s=W[q];const n=(j+5)*32+i;K[n]=p;M[n]=W[p]-s}
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){const n=(j+5)*32+i,k=K[n],bajo=BAJO.has(ks[k]);let q=k,l=1;
   if(bajo){for(let s=1;s<5;s++)if(!BAJO.has(ks[K[n-s*32]])){q=K[n-s*32];l=s===1?.7:.5;break} // la orilla de arriba se ve de frente
    if(q===k&&M[n]<.13)l=ks[k]==="agua"?1.3:.75}
   else if(M[n]<.07)l=.84;
   for(let b=0;b<2;b++)for(let a=0;a<2;a++){const X=i*2+a,Y=j*2+b,c=T[q].g[Y][X];t.p(X,Y,l===1?c:osc(c,l))}}
  return t};
 window.tocaAgua=(m,x,y)=>{for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if((m.suelo[y+b]||[])[x+a]==="agua")return true;return false}}

// ---------- Subidas pintadas en cuesta: encima de la pintura se les dibujan peldaños (1-1-2027) ----------
// Cada lista es el contorno del paso entre sus dos muretes, en píxeles del mapa (x,y,x,y…). Si se repinta un mapa y la subida se mueve, se corrige aquí.
const PELDANOS={
  cantera_1:[[465,1300,490,1310,344,1462,306,1452],[2069,594,2094,590,2234,762,2209,764]],
  caravanas_1:[[2148,348,2170,345,2293,466,2258,491,2148,376]],
  caravanas_2:[[338,334,364,330,481,496,454,508,338,364],[2078,1622,2096,1617,2245,1762,2222,1775,2078,1656]],
  dehesa_2:[[2386,731,2422,747,2376,792,2288,879,2251,849,2301,806]],
  dunas_1:[[822,347,861,346,735,508,690,492]],
  faldas_1:[[1628,449,1652,449,1768,565,1741,589],[386,662,425,666,314,777,282,768]],
  faldas_2:[[2118,595,2151,605,2031,736,2008,713]],
  laderas_1:[[1860,732,1902,722,1952,736,2072,790,2192,839,2252,875,2242,890,2187,892,2092,852,2007,812,1877,758,1850,748]],
  lago_2:[[1757,222,1780,214,1912,354,1884,382,1866,363,1757,244]],
  llanos_2:[[870,862,1001,972,978,992,858,879]],
  marena_1:[[2048,471,2087,475,1976,636,1921,623],[543,1628,563,1618,676,1767,648,1777,543,1656]],
  marena_2:[[2080,414,2098,405,2232,546,2209,560,2080,440]],
  palmeral_2:[[1752,287,1772,282,1880,406,1914,423,1905,432,1880,433,1752,307]],
  pinar_2:[[2109,1184,2151,1183,2038,1327,1985,1310],[338,479,371,476,504,604,491,630,338,504]],
  trampas_1:[[250,735,289,741,172,885,119,875]],
  trampas_2:[[1746,277,1776,270,1924,342,2054,420,2044,437,2009,442,1914,384,1744,297]],
  tumulos_2:[[657,1561,687,1571,533,1721,502,1704],[2079,1574,2104,1572,2248,1703,2248,1722,2207,1722,2079,1604]],
  vidrio_1:[[244,194,327,194,332,235,345,290,372,341,400,390,440,434,437,466,530,529,630,576,745,611,800,634,807,666,760,691,665,691,620,649,530,604,435,554,350,491,255,356,235,315,227,270,232,224]]};
// Peldaños horizontales dentro del contorno: borde claro, contrahuella oscura y pisada algo sombreada al fondo.
// Se oscurece y aclara lo que ya hay pintado, así cada escalera sale del color de su piedra.
function pintaPeldanos(ctx,id){(PELDANOS[id]||[]).forEach(p=>{let x0=1e9,x1=0,y0=1e9,y1=0;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
 ctx.save();ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx[i?"lineTo":"moveTo"](p[i],p[i+1]);ctx.closePath();ctx.clip();
 const banda=(y,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x0,y,x1-x0,h)};
 for(let y=y0+3;y<y1;y+=14){banda(y,3,"rgba(20,10,8,.22)");banda(y+7,3,"rgba(255,244,220,.55)");banda(y+10,3,"rgba(20,10,8,.62)");banda(y+13,1,"rgba(20,10,8,.35)")}
 ctx.restore()})}
