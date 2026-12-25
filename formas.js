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
//                                                dir "ne" (sube a la derecha) o "no" (a la izquierda): cruza la pared en diagonal, 3×3 casillas desde {x,y}; andando de lado se sube
//   manchas:[{suelo, semilla, de}]              calvas de otro suelo con contorno irregular; de 0 a 1, cuanto más alto menos hay. No cambian el paso
//   lejos:"costa"                                lo que se ve abajo, por el vacío (LEJOS)
// Llamarla con el mapa ya pintado y antes de poner objetos; m.inicio tiene que estar puesto: lo que no se alcance andando desde ahí queda cerrado.
// Suelos nuevos: risco_c (roca de una forma, no se pasa), vacio (no se pasa), escalera (subir o bajar tarda ×1,4; también se puede pintar suelta en un mapa normal).
["risco_c","vacio","escalera"].forEach(k=>RELIEVE.add(k));["risco_c","vacio"].forEach(k=>SUELO_SOLIDO.add(k));

{const NADA=0,PISO=1,PARED=2,DENTRO=3,FONDO=4,PASO=5;
 // El contorno ondula hasta 28 px: el ruido solo se calcula cerca del borde, que es donde decide.
 const dentro=(o,X,Y)=>{for(const[cx,cy,rx,ry]of o){const a=(X/64-cx)/rx,b=(Y/64-cy)/ry,r=a*a+b*b;if(r>4)continue;const s=(1-Math.sqrt(r))*Math.min(rx,ry)*64;
  if(s>28||s>-28&&s+(suave(X,Y,70,51)-.5)*44+(suave(X,Y,16,52)-.5)*12>0)return true}return false};
 // Qué hay en cada punto, mirando uno de cada p píxeles: clase, capa y distancia al borde de arriba.
 function clasifica(m,p){const F=m.formas,w=m.w*64/p,h=m.h*64/p,R={w,h,p,que:new Uint8Array(w*h),capa:new Uint8Array(w*h),d:new Uint8Array(w*h)},q=p>>1;
  const salta=(X,k)=>F.saltos.some(([a,n,c=1])=>c===k&&X>=a*64&&X<(a+n)*64);
  const pasa=(f,hueco,k)=>{const lim=(c,r,s)=>Math.round((c+s*r)*64/p)+s*(32/p+1),x0=Math.max(0,Math.min(...f.o.map(o=>lim(o[0],o[2],-1)))),x1=Math.min(w,Math.max(...f.o.map(o=>lim(o[0],o[2],1)))),y0=Math.max(0,Math.min(...f.o.map(o=>lim(o[1],o[3],-1)))),y1=Math.min(h,Math.max(...f.o.map(o=>lim(o[1],o[3],1)))+Math.ceil(f.alto/p));
   for(let x=x0|0;x<x1;x++){let ult=-1e6;for(let y=y0|0;y<y1;y++){const i=y*w+x,si=dentro(f.o,x*p+q,y*p+q);
    if(si!==!!hueco)ult=y;const d=(y-ult)*p;
    if(hueco){if(si&&R.que[i]===PISO){R.que[i]=d<=f.alto?DENTRO:FONDO;R.capa[i]=k;R.d[i]=Math.min(255,d)}}
    else if(si){R.que[i]=PISO;R.capa[i]=k;R.d[i]=0}else if(d<=(f.alto>34&&!hueco&&salta(x*p+q,k)?34:f.alto)){R.que[i]=PARED;R.capa[i]=k;R.d[i]=Math.min(255,d)}}}};
  F.capas.forEach((f,k)=>pasa(f,0,k));F.huecos.forEach((f,k)=>pasa(f,1,k));
  // Al dibujar (p<16), la pared sigue entera por detrás de las que suben al norte: la escalera se talla encima, siguiendo su curva.
  F.escaleras.forEach((e,k)=>{if(e.dir[0]==="n"&&p<16)return;const lado=e.dir==="ne"||e.dir==="no",c=64/p;
   for(let y=e.y*c;y<(e.y+e.h)*c;y++)for(let x=e.x*c;x<(e.x+e.w)*c;x++)if(!lado||enLateral(e,x/c|0,y/c|0)){R.que[y*w+x]=PASO;R.capa[y*w+x]=k}});
  return R}

 window.montana=(m,f)=>{const F=m.formas={base:"ceniza",huecos:[],manchas:[],saltos:[],escaleras:[],...f},R=clasifica(m,16),niv=m.suelo.map(l=>l.map(()=>-1)),V=[[1,0],[-1,0],[0,1],[0,-1]];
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
  for(const e of F.escaleras){if(e.dir==="ne"||e.dir==="no"){for(let y=e.y;y<e.y+3;y++)for(let x=e.x;x<e.x+3;x++)if(!enLateral(e,x,y))cierra(x,y)}else if(e.dir==="n")for(let y=e.y;y<e.y+e.h;y++){cierra(e.x-1,y);cierra(e.x+e.w,y)}else for(let x=e.x;x<e.x+e.w;x++){cierra(x,e.y-1);cierra(x,e.y+e.h)}}
  const vis=new Set([m.inicio.join()]),c=[m.inicio];while(c.length){const[x,y]=c.pop();for(const[a,b]of V){const X=x+a,Y=y+b,k=X+","+Y,s=(m.suelo[Y]||[])[X];if(!s||vis.has(k)||SUELO_SOLIDO.has(s))continue;vis.add(k);c.push([X,Y])}}
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(!vis.has(x+","+y)&&!SUELO_SOLIDO.has(m.suelo[y][x]))cierra(x,y)};

 // El suelo de debajo se pinta como siempre; la roca, las sombras y el vacío van encima, en pintaFormas.
 const cr=window.cuadroRelieve;// Qué suelo se ve en una casilla, aunque encima lleve roca o escalera.
 window.sueloVisto=(m,x,y)=>{const k=(m.suelo[y]||[])[x],F=m.formas;return F&&(k==="risco_c"||k==="escalera"||k==="escalon")?(F.bajo||{})[x+","+y]||F.base:k};
 const hueca=P64();hueca.r(0,0,64,64,"#1b1c28");window.cuadroRelieve=(m,x,y)=>{const k=(m.suelo[y]||[])[x];if(k==="vacio")return hueca;if(k==="escalera"&&!m.formas)return SUELO.escalera(x,y,m);
  if(m.formas&&(k==="risco_c"||k==="escalera"||k==="escalon")){const s=cuadroSuave(m,x,y,0);if(s)return s;const v=sueloVisto(m,x,y);return v==="flores"?SUELO.pasto(x,y,1):SUELO[v](x,y,0)}return cr(m,x,y)};

 const RGB={},rgb=h=>{const n=parseInt(h.slice(1),16);return RGB[h]=[n>>16,n>>8&255,n&255]};
 const plano=t=>{const a=new Uint8Array(64*64*3);t.g.forEach((f,j)=>f.forEach((c,i)=>a.set(RGB[c]||rgb(c),(j*64+i)*3)));return a};
 window.pintaFormas=(m,ctx)=>{const F=m.formas,R=clasifica(m,2),{w,h,que,capa,d}=R,top=F.capas.length-1,rocas={},fondos={};
  const roca=(x,y)=>rocas[(x&7)+","+(y&3)]=rocas[(x&7)+","+(y&3)]||plano(rocaRelieve(m,x,y)),fondo=(k,x,y)=>{const q=arteDe("suelo_"+k)?k:k+x+","+y;return fondos[q]=fondos[q]||plano(SUELO[k](x,y,0))}; // un suelo con PNG es igual en todas las casillas
  // Luz del suelo: arriba a la izquierda. Lo alto da sombra al pie de su pared y hacia el este; cuanto más bajo, más oscuro.
  const luz=new Float32Array(w*h).fill(1);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(que[i]!==PISO)continue;let l=1-.07*(top-capa[i]);
   for(let s=1;s<14;s++){if(y>=s&&que[i-s*w]===PARED&&capa[i-s*w]>capa[i]){l*=.56+.034*s;break}}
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
    l=z<5?1.35:z<12?.62:1-.38*v;l*=1-(q===PARED?.34:-.3)*nx;if((z+Math.round(suave(X,Y,22,61)*10))%34<4)l*=.74;
    let r=t[n]*l,g=t[n+1]*l,b=t[n+2]*l;
    if(q===DENTRO&&f.fondo==="lava"){r+=150*v*v;g+=52*v*v}else if(q===DENTRO&&!f.piso)r*=1-.6*v,g*=1-.6*v,b*=1-.6*v;
    if(q===PARED&&!capa[i]&&F.lejos&&v>.35)borra.push(o,Math.round(255*(v-.35)/.65)); // la pared que da al vacío se pierde en la bruma
    D[o]=r;D[o+1]=g;D[o+2]=b;D[o+3]=a}}
   for(let k=0;k<borra.length;k+=2)if(D[borra[k]+3])D[borra[k]+3]=255-borra[k+1];
   // primero se quita el suelo de donde manda la roca o el vacío, y luego se pinta
   const ag=tx.createImageData(w*2,64);for(let k=0;k<borra.length;k+=2)ag.data[borra[k]+3]=255;tx.putImageData(ag,0,0);ctx.globalCompositeOperation="destination-out";ctx.drawImage(tira,0,y*64);ctx.globalCompositeOperation="source-over";
   tx.clearRect(0,0,w*2,64);tx.putImageData(im,0,0);ctx.drawImage(tira,0,y*64)}
  F.escaleras.forEach((e,k)=>(e.dir==="n"?subida:e.dir==="ne"||e.dir==="no"?subidaLado:escalera)(ctx,m,e,roca,R,fondo))};

 // Escalera tallada en la misma roca que la pared: sus colores, sus juntas y su luz, con peldaños gastados y sin barandillas.
 const PAL={},palRoca=m=>{const k=TINTES_ROCA[m&&m.risco]?m.risco:"gris";return PAL[k]=PAL[k]||TINTES_ROCA[k].map(rgb)};
 // Color de un punto de peldaño. t: píxeles desde el fondo del peldaño; n: lo que mide, con su contrahuella; a: a lo ancho.
 const peldano=(P,a,s,t,n)=>{const largo=26+(rz(s,3,74)*14|0),u=a+(rz(s,1,73)*30|0),pie=t>=n-5,junta=u%largo<1&&!pie,b=rz(u/largo|0,s,75);
  let k=pie?1.3:t<2?2.2:t>=n-7?4.5:3.1+b*.7;if(junta)k=1.6;if(!pie&&t<n-7)k+=(suave(a,s*40+t,5,76)-.5)*1.6;if(pie)k+=(rz(a>>2,s,77)-.5)*.8;
  k=Math.max(0,Math.min(5,k));const i=Math.min(4,k|0),v=k-i;return P[i].map((c,j)=>c+(P[i+1][j]-c)*v)};
 // Escalera tallada en el propio acantilado: entra un poco en el borde de arriba, los peldaños siguen la curva de la pared
 // y están hechos con la misma roca que ella y la misma tierra que pisan. Sin bordes rectos ni contorno propio.
 // Por columna (cada 2 px) de la escalera: dónde empieza (T) y acaba (B) la pared, y con qué se pinta.
 function talla(m,e,roca,R,fondo){const{w:rw,que,p}=R,X0=e.x*64,W=e.w*64,arriba=[],abajo=[];
  for(let i=0;i<W;i+=2){let a=null,b=null;for(let Y=Math.max(0,e.y*64-64);Y<Math.min(m.h*64,(e.y+e.h)*64+32);Y+=p){const q=que[(Y/p|0)*rw+((X0+i)/p|0)];if(q===PARED||q===DENTRO){if(a===null)a=Y;b=Y+p}else if(a!==null)break}arriba.push(a);abajo.push(b)}
  const llena=l=>{let v=l.find(q=>q!==null);return v===undefined?null:l.map(q=>q===null?v:(v=q))},T=llena(arriba),B=llena(abajo);if(!T)return null;
  const suelo=fila=>{let k=sueloVisto(m,e.x,Math.max(0,Math.min(m.h-1,fila)));if(k==="flores")k="pasto";return SUELO[k]&&!RELIEVE.has(k)&&!SUELO_SOLIDO.has(k)?k:m.formas.base};
  const alto=suelo(e.y-1),bajo=suelo(e.y+e.h),de=(f,X,Y)=>{const t=f(Math.max(0,Math.min(m.w-1,X>>6)),Math.max(0,Y>>6)),n=((Y&63)*64+(X&63))*3;return[t[n],t[n+1],t[n+2]]};
  const piedra=(X,Y)=>de(roca,X,Y),tierra=(k,X,Y)=>de((u,v)=>fondo(k,u,v),X,Y),mezcla=(a,b,v)=>[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,a[2]+(b[2]-a[2])*v];
  return{X0,W,T,B,alto,bajo,piedra,tierra,mezcla}}

 function subida(ctx,m,e,roca,R,fondo){const G=talla(m,e,roca,R,fondo);if(!G)return;const{X0,W,T,B,alto,bajo,piedra,tierra,mezcla}=G;
  const media=T.reduce((s,v)=>s+v,0)/T.length,pie=B.reduce((s,v)=>s+v,0)/B.length,CORTE=22,CAE=12;
  const Y0=Math.floor(Math.min(...T))-CORTE-8,H=Math.ceil(Math.max(...B))+CAE+10-Y0;
  const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),im=x.createImageData(W,H),D=im.data;
  const alta=media-CORTE,n=Math.max(4,Math.round((pie+4-alta)/20)),ph=(pie+4-alta)/n,cx=W/2;
  for(let i=0;i<W;i++){const X=X0+i,t=T[i>>1],b=B[i>>1],curva=(t-media)*.7;
   for(let j=0;j<H;j++){const Y=Y0+j,hondo=(Y-alta)/(pie-alta),v=Math.max(0,Math.min(1,hondo));
    // el hueco se abre hacia abajo y sus lados son de piedra rota
    const eje=cx+(suave(Y,e.x*91,34,71)-.5)*14,medio=W*(.27+.13*v)+(suave(Y,i<cx?7:301,13,72)-.5)*17+(suave(Y,i<cx?19:333,5,73)-.5)*7,dl=i-(eje-medio),dr=eje+medio-i,dentro=Math.min(dl,dr);
    const cima=t-CORTE+(suave(X,e.y*57,11,74)-.5)*13,suela=b+(suave(X,e.y*33,9,75)-.5)*11;
    let col=null,a=255,l=1;
    if(dentro>=0&&Y>=cima&&Y<suela){
     const u=Y-alta-curva+(suave(X,Y,19,76)-.5)*5,s=Math.floor(u/ph),f=(u-s*ph)/ph,piedraS=piedra(X+s*29,Y),polvo=suave(X,Y,13,77);
     const orilla=Math.max(0,1-v*3.2,(v-.62)*2.4); // arriba y abajo la tierra tapa la piedra
     if(f<.62){col=mezcla(piedraS,tierra(v<.5?alto:bajo,X,Y),Math.max(.25,Math.min(1,.55+orilla+(polvo-.5)*1.5)));l=f<.16?.72:1.1;if(f>.48)l=1.34}
     else{col=piedraS;l=f<.72?1:f>.88?.42:.66;if(suave(X*3,s*40,6,78)>.7)l*=.8}
     l*=1.05-.2*v;
     if(dl<12)l*=.5+.042*dl;if(dr<5)l*=1.18; // la pared izquierda da sombra dentro; la derecha recibe luz
     // los primeros y últimos píxeles se deshacen en el suelo
     const funde=Math.min((Y-cima)/10,(suela-Y)/5);if(funde<1&&rz(X>>2,Y>>2,79)>funde)a=0}
    else if(dentro<0&&dentro>-6&&Y>=t+3&&Y<b-2){col=piedra(X,Y);l=(dl<dr?1.25:.55)*(1-.25*v)} // canto del corte
    else if(Y>=b-3&&Y<b+CAE){ // cascotes al pie, de la misma roca
     const g=suave(X,Y,6,80)-(Y-b)/CAE*.22-(dentro>10?.14:0);if(g>.6){col=piedra(X,Y);l=suave(X,Y-3,6,80)-(Y-3-b)/CAE*.22<.6?1.3:g<.66?.6:.95}}
    if(!col||!a)continue;const o=(j*W+i)*4;D[o]=col[0]*l;D[o+1]=col[1]*l;D[o+2]=col[2]*l;D[o+3]=a}}
  x.putImageData(im,0,0);ctx.drawImage(c,X0,Y0)}

 // La de lado: una repisa tallada que cruza la pared en diagonal, con sus peldaños. La pared queda entera debajo y encima.
 function subidaLado(ctx,m,e,roca,R,fondo){const G=talla(m,e,roca,R,fondo);if(!G)return;const{X0,W,T,B,alto,bajo,piedra,tierra,mezcla}=G;
  const der=e.dir==="ne",Y0=Math.floor(Math.min(...T))-40,H=Math.ceil(Math.max(...B))+22-Y0,N=6,HUELLA=30;
  const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),im=x.createImageData(W,H),D=im.data;
  // u: 0 abajo, 1 arriba, a lo largo de la subida
  const col=a=>T[Math.max(0,Math.min(T.length-1,a>>1))],col2=a=>B[Math.max(0,Math.min(B.length-1,a>>1))],A=14,Z=W-30;
  for(let i=0;i<W;i++){const X=X0+i,a=der?i:W-1-i,t=col(i),b=col2(i);
   for(let j=0;j<H;j++){const Y=Y0+j,u=(a-A+(Y-(t+b)/2)*.12)/(Z-A),s=Math.floor(u*N),f=u*N-s;
    if(u<-.14||a>=W-2-suave(Y,9,11,84)*10)continue;
    // Cada peldaño es un bloque de la misma roca: huella llana arriba y, debajo, su frente hasta la línea de la pendiente. De lado se ven en diente de sierra.
    const uc=Math.max(0,Math.min(1,u)),nivel=Math.max(0,Math.min(1,(s+1)/N)),sube=v=>b+4+(t+20-b-4)*v,piso=sube(nivel)+(suave(X,e.y*71,7,82)-.5)*2.5,
     suela=Math.min(b+9,sube(uc)+30)+(suave(X,e.y*13,7,83)-.5)*7,d=Y-piso,dentro=u>0&&u<1?f:.5;
    let q=null,l=1,al=255;
    if(d<=0&&d>-HUELLA&&Y>t-24){const polvo=suave(X,Y,9,85);
     q=mezcla(piedra(X+s*23,Y),tierra(m.formas.base,X,Y),.82+(polvo-.5)*.4);l=1.3;
     if(d>-4)l=1.72;else if(d<-HUELLA+6)l=.62+(d+HUELLA)*.07;
     if(dentro<.1)l*=der?.55:.5;
     if(d<-HUELLA+3&&rz(X>>2,Y>>2,86)<.5)al=0}
    else if(d>0&&Y<suela){q=piedra(X+s*23,Y);l=d<3?.45:d<7?1.12:.82-Math.min(.3,d*.008);if(dentro<.1)l*=der?.6:.55;else if(dentro>.9&&!der)l*=.75;if(suela-Y<4)l*=.6}
    else if(Y>=suela&&Y<suela+16&&d>0){q=[10,6,8];al=Math.round(135*(1-(Y-suela)/16))} // sombra sobre la pared y el suelo
    else if(d<=-HUELLA&&d>-HUELLA-22&&Y>t+4&&u>.02&&u<1){q=[10,6,8];al=Math.round(125*(1+(d+HUELLA)/22))} // la roca de detrás queda rehundida
    if(!q||!al)continue;
    if(u<0)al*=Math.max(0,1+u/.14);
    const o=(j*W+i)*4;D[o]=q[0]*l;D[o+1]=q[1]*l;D[o+2]=q[2]*l;D[o+3]=al}}
  x.putImageData(im,0,0);ctx.drawImage(c,X0,Y0)}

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

 SUELO.risco_c=SUELO.boca=(x,y)=>SUELO.risco(x,y);SUELO.vacio=()=>{const t=P64();t.r(0,0,64,64,"#1b1c28");return t};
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
