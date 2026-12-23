// Arte del mundo en pixel art (16 bits, cuadros de 32 px). Todo se dibuja en grillas y se pasa a lienzo una vez.
const T=32;
function Px(w,h){this.w=w;this.h=h;this.g=Array.from({length:h},()=>Array(w).fill(null))}
Px.prototype.p=function(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<this.w&&y<this.h&&c)this.g[y][x]=c};
Px.prototype.r=function(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,c)};
Px.prototype.el=function(cx,cy,rx,ry,c,fn){for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++)if((x*x)/(rx*rx+.01)+(y*y)/(ry*ry+.01)<=1)this.p(cx+x,cy+y,fn?fn(x,y):c)};
Px.prototype.borde=function(c="#1a1410"){const g=this.g,o=g.map(f=>f.slice());for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(!g[y][x]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>g[y+b]&&g[y+b][x+a]))o[y][x]=c;this.g=o;return this};
function ruido(x,y,s=0){let n=x*374761393+y*668265263+s*982451653;n=(n^(n>>13))*1274126177;return((n^(n>>16))>>>0)/4294967295}
const os=(h,f)=>oscurecer(h,f);

// ---------- SUELOS al doble (cuadros de 64x64; el ruido usa coordenadas del mundo para que encajen) ----------
const T2=64;
function P64(){const t=new Px(T2,T2);t.esc=2;return t}
// Recorre el cuadro con coordenadas del mundo (X,Y) para el ruido.
function cada(t,x0,y0,fn){for(let y=0;y<T2;y++)for(let x=0;x<T2;x++)t.p(x,y,fn(x0*T2+x,y0*T2+y,x,y))}
const PASTO=["#2e5a26","#3c7230","#467f35","#4c8838","#54923f","#7cb852"];
const SUELO={
 pasto(x0,y0,v){const t=P64();cada(t,x0,y0,(X,Y)=>{const n=suave(X,Y,14,1)*.7+suave(X,Y,5,2)*.3;return n<.3?PASTO[2]:n>.64?PASTO[4]:PASTO[3]});
  for(let i=0;i<5;i++){const x=4+rz(x0*9+i,y0,11)*54|0,y=6+rz(x0,y0*9+i,12)*54|0,alto=3+(rz(i,x0+y0)*3|0); // matas en V con puntas claras
   for(const[dx,inc]of[[-2,-.5],[0,0],[2,.5]])for(let s=0;s<alto;s++)t.p(Math.round(x+dx*.6+inc*s),y-s,s===alto-1?PASTO[5]:s===0?PASTO[0]:PASTO[1])}
  const nf=v===1?5:rz(x0,y0,13)<.18?1:0;
  for(let i=0;i<nf;i++){const x=5+rz(i,x0*5+y0,14)*52|0,y=6+rz(x0+i,y0*3,15)*50|0,c=["#f4f0e4","#f2d04a","#e46a82","#a2bcf2"][(i+x0+y0)%4];
   t.p(x,y+2,PASTO[0]);t.p(x,y+1,PASTO[1]);for(const[a,b]of[[0,-1],[-1,0],[1,0],[0,1]])t.p(x+a,y+b-1,c);t.p(x,y-1,"#f6d64a")}
  return t},
 tierra(x0,y0){const t=P64(),C=["#8c6640","#a8804e","#c09a62","#d6b47a","#e6c890"];
  cada(t,x0,y0,(X,Y)=>{const n=suave(X,Y,9,7)*.7+suave(X,Y,3,8)*.3;return n<.28?C[1]:n>.7?C[3]:C[2]});
  for(let i=0;i<7;i++){const x=2+rz(x0*7+i,y0,13)*58|0,y=2+rz(x0,y0*7+i,16)*58|0;t.p(x,y,"#e6d2a8");t.p(x+1,y,"#b49468");t.p(x,y+1,"#7a5a38");t.p(x+1,y+1,"#6a4a2c")}
  return t},
 adoquin(x0,y0){const t=P64(),C=["#6e6a62","#9a9384","#b5ad9b","#c9c1ae","#dcd4c0"];
  // piedras de 16x11 en hileras desplazadas, cada una con luz arriba-izquierda y sombra abajo-derecha
  cada(t,x0,y0,(X,Y)=>{const f=Math.floor(Y/11),of=f%2?8:0,cx=Math.floor((X+of)/16),lx=(X+of)%16,ly=Y%11;
   if(lx===15||ly===10)return C[0];const n=rz(cx,f,3);let k=n<.3?2:n>.75?3:2.5;
   if(lx===0||ly===0)k+=1;else if(lx===14||ly===9)k-=1;if((lx===0||lx===14)&&(ly===0||ly===9))return C[0];
   return C[Math.max(1,Math.min(4,Math.round(k)))]});
  for(let i=0;i<4;i++)t.p(rz(x0+i,y0,5)*63|0,rz(x0,y0+i,6)*63|0,"#8a8476");return t},
 agua(x0,y0,v){const t=P64(),A=["#1c3e7a","#24549a","#3070b6","#4a90cc","#a8d4f0"];
  cada(t,x0,y0,(X,Y)=>{const w=Math.sin(X*.18+Y*.55+Math.sin(Y*.11)*2+v*2.1)+(suave(X,Y,10,6)-.5)*1.2;return w>1.25?A[3]:w>.4?A[2]:w<-.7?A[0]:A[1]});
  for(let i=0;i<3;i++){const x=rz(x0*3+i,y0,9+v)*54|0,y=rz(x0,y0*3+i,10+v)*62|0;for(let k=0;k<3+(i%3);k++)t.p(x+k,y,A[4])}
  return t},
 arena(x0,y0){const t=P64();cada(t,x0,y0,(X,Y)=>{const n=suave(X,Y,5,8),o=Math.sin(X*.25+Math.sin(Y*.2)*2+Y*.6);return o>.92?"#f2e2b4":o<-.95?"#cdb57e":n<.3?"#d8c088":"#e0c890"});return t},
 trigo(x0,y0){const t=P64();t.r(0,0,T2,T2,"#8a6a2a");
  for(let x=1;x<T2;x+=3)for(let y=0;y<T2;y++){const X=x0*T2+x,Y=y0*T2+y,ola=Math.round(Math.sin(Y*.12+X*.05)*1.2),e=(Y+X*7)%10;
   t.p(x+ola,y,e<3?"#f2d870":e<6?"#e3c34d":"#c9a83a");if(e===0){t.p(x+ola+1,y,"#f6e39a");t.p(x+ola-1,y+1,"#b08a3a")}}
  return t},
 arado(x0,y0){const t=P64();cada(t,x0,y0,(X,Y)=>{const s=Y%10;return s<2?"#6a4a30":s<4?"#7a5a3a":s<8?(suave(X,Y,4,2)<.3?"#9c7550":"#8a6644"):"#a8825a"});
  for(let x=3;x<T2;x+=9){const y=((x0*13+x*7)%6)*10+4;t.p(x,y,"#4c8838");t.p(x+1,y-1,"#5e9c42");t.p(x-1,y-1,"#5e9c42");t.p(x,y-1,"#3c7230")}return t},
 madera(x0,y0){const t=P64(),M=["#4e321c","#8a5a32","#a26c40","#b47b4a","#c8945e"];
  cada(t,x0,y0,(X,Y,x,y)=>{const tabla=y>>4,of=((tabla+y0*4)*23+x0*13)%T2,lx=(x+of)%T2,ly=y%16;
   if(ly===15||lx===0)return M[0];if(ly===14||lx===63)return M[1];if(ly===0||lx===1)return M[4];
   const veta=Math.sin(X*.09+Math.sin(Y*.7+tabla)*2+tabla*3);return veta>.85?M[2]:rz(X>>2,Y,tabla)<.08?M[2]:M[3]});
  for(let k=0;k<4;k++){const y=k*16+7,x=((k*23+y0*4*23+x0*13)%T2+60)%T2;t.p(x,y,"#3a2414")}return t},
 piedra_int(x0,y0){const t=P64(),C=["#5e5a52","#837e74","#9d988d","#aaa598","#bdb8ab"];
  cada(t,x0,y0,(X,Y,x,y)=>{const f=y>>5,lx=(x+f*16)%32,ly=y%32;if(lx===31||ly===31)return C[0];if(lx===0||ly===0)return C[4];if(lx===30||ly===30)return C[1];return rz(X>>1,Y>>1,4)<.15?C[1]:suave(X,Y,6,3)<.4?C[2]:C[3]});return t},
 alfombra(x0,y0){const t=P64();cada(t,x0,y0,(X,Y,x,y)=>{if(x<3||x>60)return x<1||x>62?"#5e1c18":"#7a2622";if(x<6||x>57)return"#d9b04a";if(x<8||x>55)return"#7a2622";
  const m=(y+4)%16,c=Math.abs(x-32)+Math.abs(m-8);return c<3?"#d9b04a":c<5?"#c84a40":c===9||c===10?"#8f2f2a":"#a8362f"});return t},
 puente(x0,y0){const t=P64();cada(t,x0,y0,(X,Y,x,y)=>{const b=y%16;if(b===15)return"#6e6a62";if(b===0)return"#cfc8b4";return rz(X>>2,Y>>2,y0)<.2?"#a39b8a":"#b5ad9b"});
  t.r(0,0,T2,6,"#7c776c");t.r(0,0,T2,2,"#9a948a");t.r(0,58,T2,6,"#7c776c");t.r(0,62,T2,2,"#55524c");return t},
 colina(x0,y0){const t=SUELO.pasto(x0,y0,0);for(let y=0;y<T2;y++)for(let x=0;x<T2;x++)if(suave(x+x0*T2,y+y0*T2,12,6)<.42)t.p(x,y,oscurecer(t.g[y][x],.88));return t},
};
// Borde suave entre suelos distintos: el de al lado invade unos píxeles con flecos y deja una línea de sombra.
// col puede ser un color o el cuadro vecino dibujado en este mismo sitio (así la textura sigue sin corte).
function franja(t,lado,col,x0,y0){const N=t.w;for(let i=0;i<N;i++){const d=2+Math.round(suave(i,x0*7+y0*3+lado.length*50,5,9)*5);
 for(let k=0;k<=d;k++){const[x,y]=lado==="n"?[i,k]:lado==="s"?[i,N-1-k]:lado==="o"?[k,i]:[N-1-k,i];const c=typeof col==="string"?col:col.g[y][x];t.p(x,y,k===d?oscurecer(c,.86):c)}}}
// Pared interior (64x64): yeso con viga y zócalo, o piedra.
function paredInt(x0,y0,tipo){const t=P64();cada(t,x0,y0,(X,Y,x,y)=>{let c;
 if(tipo==="piedra"){const f=y>>4,of=f%2?16:0,lx=(x+of)%32,ly=y%16;c=(ly===15||lx===31)?"#5e5a52":(ly===0||lx===0)?"#bdb5a3":rz((x+of)>>5,f,x0+y0)<.4?"#8f887a":"#a39b8a"}
 else{c=suave(X,Y,4,3)<.25?"#d8c9a4":"#e9dcbc";if(rz(X,Y,2)<.03)c="#cdbd96";if(x0%3===0&&x<10)c=x<2?"#4e321c":x<8?"#7a5233":"#5e3e24"}
 if(y<8)c=y<2?"#3e2614":y<6?"#5e3e24":"#4a2e18";if(y>55)c=y===56?"#9a6c3e":y>61?"#4e321c":"#7a5233";return c});return t}

// ---------- OBJETOS al doble ----------
// Cada objeto devuelve {px, ox, oy}: ox,oy en unidades del mundo (cuadro de 32), como antes; el dibujo mide el doble.
// Caja con bisel: borde de arriba e izquierda con luz, de abajo y derecha en sombra.
Lienzo.prototype.caja=function(x,y,w,h,R,z,k=3){for(let j=0;j<h;j++)for(let i=0;i<w;i++){let kk=k;if(j===0||i===0)kk=Math.min(4,k+1);if(j===h-1||i===w-1)kk=Math.max(1,k-1);this.pon(x+i,y+j,R,kk,z)}};
const MAD_C=rampa("#a8703f"),MAD_O=rampa("#6e4524"),PIEDRA=rampa("#a39b8a"),HIERRO=rampa("#5a5e66"),PAJA=rampa("#d9b25a"),YESO=rampa("#e8e2d0"),FUEGO="#f6b04a";
const HOJAS=[rampa("#4a8c3a"),rampa("#3f7f34"),rampa("#4a8c3a")];
function copa(t,cx,cy,rx,ry,R,n,z0,semilla){const rac=[];for(let i=0;i<n;i++){const a=rz(i,1,semilla)*Math.PI*2,d=Math.sqrt(rz(i,2,semilla))*.82;rac.push([cx+Math.cos(a)*d*rx,cy+Math.sin(a)*d*ry,rx*.2+rz(i,3,semilla)*rx*.14])}
 for(let i=0;i<7;i++)rac.push([cx-rx*.8+i*rx*.27,cy+ry*.78+Math.sin(i*1.7)*ry*.1,rx*.2+rz(i,9,semilla)*rx*.07]);
 rac.sort((a,b)=>a[1]-b[1]);const big=Math.max(rx,ry)*1.1;
 rac.forEach(([x0,y0,r],i)=>t.forma((x,y)=>{const u=(x-x0)/r,v=(y-y0)/r,d=u*u+v*v,bord=1-.16*Math.abs(Math.sin(Math.atan2(v,u)*7+i));if(d>bord*bord)return null;
  const U=(x-cx)/big,V=(y-cy)/big,D=Math.min(.98,U*U+V*V);return[u*.5+U*.9,v*.5+V*.9,Math.sqrt(1-Math.min(.98,d*.25+D*.75))]},R,z0+i,(x,y)=>(rz(x>>1,y>>1,5)-.5)*.22))}
function arbol(v){const t=new Lienzo(128,192),K=rampa("#76522e");
 t.forma(tronco(64,104,170,14,18,-.05),K,1,(x,y)=>.25*Math.sin(x*1.3+Math.sin(y*.3)*2));
 t.forma(caps(58,166,50,174,4,2),K,1);t.forma(caps(70,166,78,174,4,2),K,1);
 for(let y=112;y<166;y++)if(rz(1,y,4)<.35){const x=58+(rz(2,y,4)*12|0);t.oscurece(x,y,1);t.oscurece(x,y+1,1)}
 copa(t,64,80,52,48,v===1?rampa("#3e7a34"):rampa("#4a8c3a"),60,10,21+v);
 if(v===2)for(let i=0;i<9;i++){const x=24+rz(i,3)*80|0,y=48+rz(3,i)*64|0;if(t.tonoEn(x,y)>=0){t.forma(elip(x,y,2.4,2.4),rampa("#d8402e"),200);t.col(x-1,y-1,"#ffc0a0",201)}}
 return{px:t.contorno(),ox:-16,oy:-64}}
function pino(){const t=new Lienzo(96,192),K=rampa("#5a3d22"),V=rampa("#2f6e3e");
 t.forma(tronco(48,140,176,10,12),K,1);t.forma(caps(43,172,36,178,3,1.5),K,1);t.forma(caps(53,172,60,178,3,1.5),K,1);
 for(let k=0;k<6;k++){const y0=8+k*24,h=40,w=10+k*7;
  t.forma((x,y)=>{const d=y-y0;if(d<0||d>h)return null;const ww=w*d/h+2,u=(x-48)/ww;if(Math.abs(u)>1)return null;const fl=y>y0+h-6&&((x>>2)%2)&&Math.abs(u)>.3;if(fl)return null;return[u*.8,-.2+d/h*.5,.7]},V,2+k,(x,y)=>(rz(x>>1,y,7)-.5)*.3+((x+y*2)%7<1?-.3:0))}
 return{px:t.contorno(),ox:-8,oy:-64}}
function sauce(){const t=new Lienzo(352,352),K=rampa("#6b4a2a"),V=rampa("#5aa344");
 t.forma(tronco(176,210,330,30,44),K,1,(x,y)=>.3*Math.sin(x*.7+Math.sin(y*.2)*3));
 for(const a of[-1,1])t.forma(caps(176+a*14,318,176+a*34,332,8,3),K,1);
 copa(t,176,130,140,96,V,90,10,77);
 // ramas que cuelgan
 for(let i=0;i<150;i++){const x=40+rz(i,1)*272|0,y0=90+rz(1,i)*70|0,l=60+rz(i,2)*90|0;for(let y=0;y<l;y++){const xx=x+Math.round(Math.sin(y*.06+i)*3);if(y0+y<340)t.pon(xx,y0+y,V,y>l-6?4:(i%3?3:2),300)}}
 return{px:t.contorno(),ox:-72,oy:-144}}
function casa(w,h,e){// w,h en cuadros; e: {techo, pared, puerta(dx), ventanas, letrero, chimenea, campana}
 const W=w*64,H=h*64,t=new Lienzo(W,H+16),muro=Math.min(2,h-1)*64,top=H-muro;
 const PA={yeso:rampa("#e9dcbc"),piedra:rampa("#b5ad9b"),madera:rampa("#b47b4a")}[e.pared||"yeso"],VIGA=rampa("#7a5233");
 const TE={rojo:rampa("#c0503a"),azul:rampa("#4f6f9a"),paja:rampa("#d9b25a"),gris:rampa("#8a8f96"),verde:rampa("#4f8a4a")}[e.techo||"rojo"];
 // pared
 for(let y=top;y<H;y++)for(let x=0;x<W;x++){let k=3;
  if(e.pared==="piedra"){const f=(y-top)>>4,of=f%2?16:0,lx=(x+of)%32,ly=(y-top)%16;k=(ly===15||lx===31)?0:(ly===0||lx===0)?4:rz((x+of)>>5,f,9)<.4?2:3;if(k===0)k=1}
  else if(e.pared==="madera"){const lx=x%16;k=lx===15?1:lx===0?4:rz(x>>4,y>>3,5)<.2?2:3}
  else{k=suave(x,y,6,4)<.25?2:3;if(x<8||x>W-9||(x%128<8&&x>8)){t.pon(x,y,VIGA,x%128===0||x===W-1?2:3,1);continue}if(y<top+8){t.pon(x,y,VIGA,y===top+7?1:3,1);continue}}
  t.pon(x,y,PA,k,1)}
 for(let x=0;x<W;x++)for(let y=H-6;y<H;y++)t.pon(x,y,PIEDRA,y===H-6?3:2,2);
 // ventanas con postigos y alféizar
 const pdx=(e.puerta??Math.floor(w/2))*64;
 for(let vx=32;vx<W-32;vx+=128){if(Math.abs(vx+24-(pdx+32))<72)continue;const vy=top+36;
  t.caja(vx-8,vy,8,44,TE,3,2);t.caja(vx+48,vy,8,44,TE,3,2);
  t.caja(vx,vy,48,44,MAD_O,3,2);
  for(let y=vy+4;y<vy+40;y++)for(let x=vx+4;x<vx+44;x++){const refl=(x-vx)+(y-vy)<34&&(x-vx)+(y-vy)>22;t.col(x,y,refl?"#d0ecfa":y<vy+20?"#8fc4e8":"#6fa8d4",4)}
  for(let y=vy+4;y<vy+40;y++){t.pon(vx+22,y,MAD_O,2,5);t.pon(vx+23,y,MAD_O,3,5);t.pon(vx+24,y,MAD_O,2,5)}for(let x=vx+4;x<vx+44;x++){t.pon(x,vy+20,MAD_O,3,5);t.pon(x,vy+21,MAD_O,2,5)}
  t.caja(vx-4,vy+44,56,6,MAD_C,5,3);
  for(let i=0;i<6;i++)t.forma(elip(vx+4+i*8,vy+42,3,2.6),rampa(["#e0607a","#f2d04a","#f4f1e6"][i%3]),6)}
 // puerta con tablas, bisagras, pomo y escalón
 t.caja(pdx+4,H-84,56,84,MAD_O,3,2);
 for(let y=H-80;y<H;y++)for(let x=pdx+10;x<pdx+54;x++){const lx=(x-pdx-10)%11;t.pon(x,y,MAD_C,lx===10?1:lx===0?4:rz(x>>2,y>>3,7)<.15?2:3,4)}
 for(const yy of[H-70,H-24])for(let x=pdx+10;x<pdx+30;x++){t.pon(x,yy,HIERRO,3,5);t.pon(x,yy+1,HIERRO,2,5)}
 t.forma(elip(pdx+44,H-40,2.4,2.4),ORO_R,6);
 t.caja(pdx,H-88,64,6,MAD_O,6,3);
 // techo: tejas en escamas (o paja en mechones), alero con sombra
 for(let y=0;y<top;y++)for(let x=0;x<W;x++){let k;
  if(e.techo==="paja"){const s=Math.sin(x*.9+Math.sin(y*.3)*2)+(rz(x,y>>2,2)-.5)*1.4;k=(y%10)<2?1:s>.9?4:s<-.6?2:3}
  else{const f=y>>3,of=f%2?8:0,lx=(x+of)%16,ly=y%8,cur=Math.abs(lx-7.5)/7.5;k=ly>=7-Math.round(cur*cur*3)?1:ly<2?4:lx<3?4:lx>12?2:3}
  if(y<6)k=y<2?2:1;t.pon(x,y,TE,k,7)}
 for(let x=0;x<W;x++){t.pon(x,top-4,TE,1,8);t.pon(x,top-3,TE,0,8);t.pon(x,top-2,TE,1,8);t.oscurece(x,top,2);t.oscurece(x,top+1,2);t.oscurece(x,top+2,1);t.oscurece(x,top+3,1)}
 if(e.chimenea!=null){const cx=e.chimenea*64+16;for(let y=0;y<Math.min(top-12,52);y++)for(let x=cx;x<cx+28;x++){const f=y>>3,of=f%2?6:0;const lad=(y%8===7||(x+of-cx)%12===11);t.pon(x,y,PIEDRA,lad?1:x<cx+3?4:x>cx+24?2:3,9)}t.caja(cx-4,0,36,8,PIEDRA,10,2)}
 if(e.campana){const cx=W/2-32;t.caja(cx,0,64,top-8,PIEDRA,9,3);t.caja(cx+16,16,32,36,rampa("#3b2a1e"),10,2);t.forma(elip(cx+32,36,10,12),ORO_R,11);t.forma(elip(cx+32,47,3,2),ORO_R,12);t.caja(cx-6,0,76,8,TE,12,2)}
 // letrero colgante con su icono
 if(e.letrero){const lx=pdx+(e.letreroLado==="izq"?-60:68),ly=H-104;
  for(let x=lx-4;x<lx+52;x++){t.pon(x,ly-8,HIERRO,3,13);t.pon(x,ly-7,HIERRO,2,13)}for(const x of[lx,lx+44])for(let y=ly-6;y<ly+4;y++)t.pon(x,y,HIERRO,2,13);
  t.caja(lx-4,ly+4,56,44,MAD_O,13,2);t.caja(lx,ly+8,48,36,rampa("#c9a873"),14,3);icono(t,e.letrero,lx+8,ly+10)}
 return{px:t.contorno(),ox:0,oy:-(h-1)*32}}
// Iconos de los letreros (32x32, dentro de un lienzo).
function icono(t,k,x,y){const z=20,I={
 jarra:()=>{t.caja(x+6,y+4,20,24,rampa("#e8d080"),z,3);t.caja(x+6,y+4,20,6,rampa("#f8f4e8"),z+1,3);t.forma(caps(x+28,y+12,x+28,y+22,3,3),MAD_O,z-1);for(let yy=y+6;yy<y+28;yy+=6)for(let xx=x+7;xx<x+25;xx++)t.oscurece(xx,yy,1)},
 cama:()=>{t.caja(x+2,y+16,28,10,rampa("#a8362f"),z,3);t.caja(x+2,y+12,10,6,rampa("#f4f1e6"),z+1,3);t.caja(x,y+8,4,22,MAD_O,z+2,3);t.caja(x+28,y+16,4,14,MAD_O,z+2,3)},
 yunque:()=>{t.caja(x+4,y+10,26,8,HIERRO,z,3);t.forma(caps(x,y+12,x+6,y+12,3,3),HIERRO,z);t.caja(x+12,y+18,10,6,HIERRO,z,2);t.caja(x+8,y+24,18,4,HIERRO,z,1)},
 espada:()=>{arma64(t,"espada",x+15,y+24,z)},
 pan:()=>{t.forma(elip(x+16,y+18,14,8),rampa("#c98a3a"),z);for(const dx of[-6,0,6])for(let i=0;i<4;i++)t.oscurece(x+16+dx+i*.5,y+14+i,2)},
 saco:()=>{t.forma(elip(x+16,y+20,12,10),rampa("#c9a873"),z);t.forma(elip(x+16,y+8,5,4),rampa("#a8864f"),z+1);for(let i=-6;i<=6;i++)t.pon(x+16+i,y+11,CINTO,2,z+2)},
 sol:()=>{t.forma(elip(x+16,y+16,8,8),rampa("#f2c94c"),z,()=>.3);for(let i=0;i<8;i++){const a=i*Math.PI/4;t.forma(elip(x+16+Math.cos(a)*13,y+16+Math.sin(a)*13,1.6,1.6),rampa("#f2c94c"),z)}}};
 (I[k]||(()=>{}))()}
const PROP={
 farol:()=>{const t=new Lienzo(32,96);t.caja(14,24,4,68,HIERRO,1,3);t.caja(8,88,16,8,HIERRO,2,2);t.caja(6,4,20,22,HIERRO,3,2);t.caja(10,8,12,14,rampa("#f6d77a"),4,3);t.col(12,10,"#fffbe0",5);t.col(13,10,"#fffbe0",5);t.caja(4,0,24,6,HIERRO,5,3);return{px:t.contorno(),ox:8,oy:-16,luz:[16,8]}},
 pozo:()=>{const t=new Lienzo(64,112);for(const x of[8,52])t.caja(x,0,4,80,MAD_O,1,3);t.caja(4,36,56,8,MAD_O,1,3);
  for(let y=0;y<12;y++)for(let x=0;x<64;x++){const lx=(x+(y>>2)%2*4)%8;t.pon(x,y,rampa("#9a3a28"),y%4===3?1:lx===0?4:3,2)}
  for(let y=12;y<40;y++)t.col(31,y,"#c9b080",3);t.caja(28,38,8,8,MAD_O,3,2);
  t.forma((x,y)=>{const u=(x-32)/28,v=(y-88)/20,d=u*u+v*v;return d>1?null:[u,v,.8]},PIEDRA,4,(x,y)=>((Math.floor(x/8)+Math.floor(y/5))%2?-.2:0));t.forma(elip(32,80,20,7),rampa("#2a3a50"),5,()=>-.3);t.forma(elip(26,78,6,2),rampa("#4a6a90"),6);
  return{px:t.contorno(),ox:0,oy:-24}},
 barril:()=>{const t=new Lienzo(44,52);t.forma((x,y)=>{const u=(x-22)/(20-Math.abs(y-26)*.12),v=(y-26)/24;return Math.abs(u)>1||Math.abs(v)>1?null:[u*.9,-.1,Math.sqrt(1-u*u*.8)]},MAD_C,1,(x,y)=>((x-2)%7<1?-.3:0));
  for(const yy of[9,22,30,43])t.forma((x,y)=>{const n=[(x-22)/20,0,.8];return Math.abs(y-yy)<1.5&&t.tonoEn(x,y)>=0?n:null},HIERRO,2);t.forma(elip(22,4,16,4),MAD_O,3,()=>.2);return{px:t.contorno(),ox:5,oy:6}},
 cajas:()=>{const t=new Lienzo(60,56);[[0,20,36,36,1],[24,0,32,32,3]].forEach(([x,y,w,h,z])=>{t.caja(x,y,w,h,rampa("#b98a55"),z,3);t.caja(x,y,w,4,rampa("#d9b07a"),z+1,3);for(const[a,b,c,d]of[[x,y,4,h],[x+w-4,y,4,h],[x,y+h-4,w,4]])t.caja(a,b,c,d,MAD_O,z+1,3);for(let i=0;i<w;i++)for(let k=0;k<2;k++)t.pon(x+i,y+Math.round(i*h/w)+k,MAD_O,3-k,z+1)});return{px:t.contorno(),ox:1,oy:4}},
 heno:()=>{const t=new Lienzo(60,44);for(let y=4;y<44;y++)for(let x=0;x<60;x++){const s=Math.sin(x*1.1+Math.sin(y*.4)*2);t.pon(x,y,PAJA,y<8?4:s>.8?4:s<-.7?2:3,1)}for(const x of[18,40])for(let y=4;y<44;y++){t.pon(x,y,rampa("#8a6a2a"),2,2);t.pon(x+1,y,rampa("#8a6a2a"),3,2)}return{px:t.contorno(),ox:1,oy:8}},
 roca:()=>{const t=new Lienzo(56,44);const R=rampa("#959aa0");t.forma(elip(27,25,25,17),R,1,(x,y,n)=>(n[0]<-.2&&n[1]<-.2?.15:0)+(Math.abs(x*.6-y-4)%9<1?-.35:0));t.forma(elip(44,32,10,8),R,2);for(let i=0;i<7;i++)t.col(6+i*7,40+(i%2),"#4c8838",3);return{px:t.contorno(),ox:2,oy:8}},
 arbusto:()=>{const t=new Lienzo(60,48);copa(t,30,26,26,18,rampa("#4a8c3a"),16,1,12);return{px:t.contorno(),ox:1,oy:6}},
 flores:()=>{const t=new Lienzo(64,64);for(let i=0;i<14;i++){const x=6+rz(i,4)*52|0,y=12+rz(4,i)*44|0,c=rampa(["#e0607a","#f2d04a","#f4f1e6","#9ab8f0"][i%4]);for(let k=0;k<6;k++)t.pon(x,y+3+k,rampa("#3f7f2f"),k<3?3:2,1);for(const[a,b]of[[0,-2],[-2,0],[2,0],[0,2],[-1,-1],[1,-1],[-1,1],[1,1]])t.pon(x+a,y+b,c,(a+b)<0?4:3,2);t.col(x,y,"#f6e39a",3)}return{px:t,ox:0,oy:0,plano:1}},
 valla_h:()=>{const t=new Lienzo(64,44);for(const py of[12,26])t.caja(0,py,64,6,MAD_C,1,3);for(const px of[4,52]){t.forma(tronco(px+4,4,44,8,8.5),rampa("#8a5a32"),2);t.forma(elip(px+4,4,4,2),rampa("#c49060"),3)}return{px:t.contorno(),ox:0,oy:8}},
 valla_v:()=>{const t=new Lienzo(24,80);t.forma(tronco(12,0,80,8,8.5),rampa("#8a5a32"),2);t.forma(elip(12,1,4,2),rampa("#c49060"),3);for(const py of[16,48])t.caja(4,py,16,6,MAD_C,3,3);return{px:t.contorno(),ox:10,oy:-8}},
 banco:()=>{const t=new Lienzo(64,36);t.caja(0,8,64,12,MAD_C,2,3);t.caja(0,8,64,3,rampa("#c49060"),3,3);for(const x of[6,50])t.caja(x,20,8,16,MAD_O,1,2);return{px:t.contorno(),ox:0,oy:10}},
 tablon:()=>{const t=new Lienzo(80,96);for(const x of[8,64])t.caja(x,28,8,68,MAD_O,1,3);t.caja(0,0,80,60,rampa("#8a5a32"),2,3);t.caja(6,6,68,48,rampa("#c49a62"),3,3);
  [[12,12],[38,10],[16,32],[44,30]].forEach(([x,y],i)=>{t.caja(x,y,22,18,rampa(["#f4efe0","#efe6c8"][i%2]),4+i,3);for(const[yy,l]of[[6,14],[10,10],[13,12]])for(let k=0;k<l;k++)t.col(x+4+k,y+yy,"#8a8070",10);t.forma(elip(x+11,y+2,2,2),rampa("#a8362f"),10)});return{px:t.contorno(),ox:-4,oy:-16}},
 espantapajaros:()=>{const t=new Lienzo(64,112);t.caja(30,20,6,92,MAD_O,1,3);t.caja(8,44,48,6,MAD_O,1,3);
  t.forma(tronco(33,40,76,30,34),rampa("#7a5a9a"),2,(x,y)=>((x*3+y)%11<1?-.4:0));for(let x=17;x<50;x++)for(let y=72;y<77;y++)t.pon(x,y,PAJA,y===72?4:3,3);
  t.forma(elip(33,24,13,13),rampa("#e0c890"),4);t.col(28,22,"#2a2120",5);t.col(38,22,"#2a2120",5);for(let x=28;x<39;x++)t.col(x,30+(x%2),"#5a3a20",5);
  t.forma(elip(33,12,22,4),rampa("#8a6a2a"),6);t.forma(elip(33,6,10,7),rampa("#8a6a2a"),6);for(let i=0;i<8;i++)t.pon(8+i,50+(i%2)*2,PAJA,3,3);return{px:t.contorno(),ox:0,oy:-24}},
 carro:()=>{const t=new Lienzo(112,72);t.caja(4,12,96,32,MAD_C,2,3);t.caja(4,12,96,6,rampa("#c49060"),3,3);for(let x=16;x<100;x+=20)for(let y=18;y<44;y++)t.pon(x,y,MAD_O,2,3);
  t.forma(elip(52,8,44,10),PAJA,1,(x,y)=>(Math.sin(x*1.1)>.8?.3:0));t.caja(96,28,16,4,MAD_O,1,3);
  for(const wx of[28,80]){t.forma(elip(wx,52,16,16),MAD_O,5);t.forma(elip(wx,52,12,12),rampa("#8a6238"),6);for(let a=0;a<4;a++){const an=a*Math.PI/4;for(let r=-12;r<=12;r++)t.pon(wx+Math.cos(an)*r,52+Math.sin(an)*r,MAD_O,2,7)}t.forma(elip(wx,52,3,3),HIERRO,8)}return{px:t.contorno(),ox:-12,oy:-4}},
 ruina:()=>{const t=new Lienzo(320,300);
  for(let y=0;y<300;y++)for(let x=0;x<320;x++){const d=Math.hypot(x-160,(y-180)*1.3),alto=120+Math.sin(x*.045)*44+rz(x>>4,1,5)*50;if(d<140&&d>104&&y>300-alto-40-((x*7)%26)){const f=y>>4,of=f%2?12:0,lx=(x+of)%24,ly=y%16;const cara=x<160?(d<112?2:3):(d>132?2:3);t.pon(x,y,PIEDRA,ly===15||lx===23?1:ly===0||lx===0?4:rz((x+of)/24|0,f,3)<.3?cara-1:cara,1)}}
  for(let i=0;i<10;i++){const x=40+rz(i,2)*240|0,y=240+rz(2,i)*52|0;t.forma(elip(x,y,10,6),PIEDRA,2)}
  for(let i=0;i<40;i++){const x=rz(i,8)*320|0,y=rz(8,i)*300|0;if(t.tonoEn(x,y)>=2)t.forma(elip(x,y,3,2),rampa("#4a7a3a"),3)}
  t.caja(140,192,40,68,rampa("#3b2616"),4,1);return{px:t.contorno(),ox:-64,oy:-118}},
 cartel:()=>{const t=new Lienzo(64,80);t.caja(28,20,8,60,MAD_O,1,3);t.caja(0,4,64,28,rampa("#8a5a32"),2,3);t.caja(4,8,52,20,rampa("#c49a62"),3,3);
  t.forma((x,y)=>x>=52&&x<64&&Math.abs(y-18)<=14-(x-52)*1.1?[.3,0,.9]:null,rampa("#8a5a32"),3);for(const[yy,l]of[[14,28],[20,20]])for(let k=0;k<l;k++)t.col(12+k,yy,"#5a3820",4);return{px:t.contorno(),ox:0,oy:-8}},
 // interiores
 mostrador:(w=3)=>{const W=w*64,t=new Lienzo(W,80);t.caja(0,20,W,60,rampa("#8a5a32"),1,3);for(let x=0;x<W;x+=32)t.caja(x+4,26,24,50,rampa("#7a4e2c"),2,3);t.caja(0,0,W,22,rampa("#c49060"),3,3);for(let x=0;x<W;x++)t.pon(x,4,rampa("#c49060"),4,4);return{px:t.contorno(),ox:0,oy:-8}},
 mesa:()=>{const t=new Lienzo(96,72);t.caja(40,44,16,28,MAD_O,1,2);t.forma(elip(48,28,44,24),rampa("#b47b4a"),2,(x,y)=>(Math.sin(x*.3+y*.1)>.9?-.3:0));t.forma(si(elip(48,28,44,24),(x,y)=>y>40),rampa("#8a5a32"),3);
  t.caja(28,16,12,10,rampa("#e8d080"),4,3);t.caja(28,16,12,4,rampa("#f8f4e8"),5,3);t.forma(elip(64,24,8,4),rampa("#e0c890"),4);t.forma(elip(64,23,5,2),rampa("#c98a3a"),5);return{px:t.contorno(),ox:-8,oy:-4}},
 taburete:()=>{const t=new Lienzo(36,44);for(const x of[6,26])t.caja(x,14,4,30,MAD_O,1,2);t.forma(elip(18,10,16,8),rampa("#b47b4a"),2);return{px:t.contorno(),ox:7,oy:10}},
 cama:()=>{const t=new Lienzo(72,120);t.caja(0,0,72,20,MAD_O,1,3);t.caja(4,16,64,100,rampa("#8a5a32"),2,3);t.caja(8,20,56,92,YESO,3,3);t.forma(elip(36,32,22,9),rampa("#f8f6ee"),4);
  for(let y=48;y<112;y++)for(let x=8;x<64;x++)t.pon(x,y,rampa("#4f63b8"),y===48?4:(y-48)%8===7?2:x<12?4:3,5);for(let x=8;x<64;x++)t.pon(x,50,rampa("#e8e2d0"),3,6);return{px:t.contorno(),ox:-2,oy:-28}},
 chimenea:()=>{const t=new Lienzo(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const f=y>>4,of=f%2?16:0,lx=(x+of)%32,ly=y%16;t.pon(x,y,PIEDRA,ly===15||lx===31?1:ly===0||lx===0?4:rz((x+of)>>5,f,4)<.3?2:3,1)}
  t.caja(24,48,80,80,rampa("#2a1f17"),2,2);t.caja(16,40,96,10,PIEDRA,3,2);for(let i=0;i<5;i++)t.caja(36+i*12,108,8,16,MAD_O,3,3);return{px:t.contorno(),ox:0,oy:-32,fuego:[32,52],luz:[32,46]}},
 yunque:()=>{const t=new Lienzo(72,60);t.caja(8,8,52,16,HIERRO,1,3);t.forma(caps(0,12,10,12,4,6),HIERRO,1);t.caja(8,8,52,4,rampa("#8a9098"),2,3);t.caja(24,24,20,16,HIERRO,1,2);t.caja(16,40,36,8,HIERRO,1,1);t.forma(tronco(34,48,60,44,48),rampa("#6b4a2a"),2);return{px:t.contorno(),ox:-2,oy:2}},
 forja:()=>{const t=new Lienzo(128,144);for(let y=16;y<144;y++)for(let x=8;x<120;x++){const f=y>>4,of=f%2?16:0,lx=(x+of)%32,ly=y%16;t.pon(x,y,rampa("#6e6a62"),ly===15||lx===31?1:ly===0||lx===0?4:3,1)}
  t.caja(28,0,72,20,rampa("#55524c"),2,2);t.caja(20,72,88,40,rampa("#2a1f17"),3,1);for(let y=88;y<108;y++)for(let x=28;x<100;x++)t.col(x,y,(x+y*3)%9<4?"#f6b04a":y<96?"#e0602a":"#f6d070",4);return{px:t.contorno(),ox:0,oy:-40,fuego:[32,46],luz:[32,46]}},
 altar:()=>{const t=new Lienzo(128,88);t.caja(0,24,128,64,YESO,1,3);t.caja(0,24,128,8,rampa("#f8f6ee"),2,3);t.caja(0,80,128,8,rampa("#b5ad9b"),2,2);t.caja(48,40,32,28,ORO_R,3,3);t.forma(elip(64,54,10,10),rampa("#f2c94c"),4,()=>.3);
  for(const x of[16,104]){t.caja(x,2,8,24,rampa("#f4f1e6"),3,3);t.forma(elip(x+4,0,2.4,3.2),rampa(FUEGO),4,()=>.6)}return{px:t.contorno(),ox:0,oy:-12,luz:[32,8]}},
 banco_igl:()=>{const t=new Lienzo(128,52);t.caja(0,0,128,16,rampa("#8a5a32"),1,3);t.caja(0,16,128,16,MAD_C,2,3);t.caja(0,16,128,4,rampa("#c49060"),3,3);for(const x of[8,112])t.caja(x,32,8,20,MAD_O,1,2);return{px:t.contorno(),ox:0,oy:6}},
 estante:()=>{const t=new Lienzo(128,128);t.caja(0,0,128,128,MAD_O,1,3);for(let y=12;y<128;y+=40){t.caja(8,y,112,28,rampa("#3b2616"),2,2);for(let x=12;x<116;x+=14){const c=rampa(["#a8362f","#4f63b8","#3e7a45","#d9b04a","#9a6fb0"][((x>>3)+y)%5]),h=18+(x*7%5);t.caja(x,y+28-h,10,h,c,3,3);t.caja(x+2,y+28-h+3,6,3,YESO,4,3)}t.caja(8,y+28,112,4,rampa("#8a5a32"),5,3)}return{px:t.contorno(),ox:0,oy:-32}},
 horno_pan:()=>{const t=new Lienzo(128,128);t.forma(elip(64,72,60,56),rampa("#b8946a"),1,(x,y)=>((Math.floor(x/12)+Math.floor(y/8))%2?-.1:0));t.caja(0,112,128,16,PIEDRA,2,3);t.forma(elip(64,88,24,20),rampa("#2a1f17"),3,()=>-.5);
  for(let y=90;y<108;y++)for(let x=42;x<86;x++)if(t.tonoEn(x,y)>=0)t.col(x,y,(x+y*3)%9<4?"#f6b04a":"#e0602a",4);return{px:t.contorno(),ox:0,oy:-32,fuego:[32,48],luz:[32,46]}},
 sacos:()=>{const t=new Lienzo(72,60);[[20,36],[48,36],[34,16]].forEach(([x,y],i)=>{t.forma(elip(x,y,18,20),rampa("#c9a873"),1+i,(a,b)=>((a+b*2)%9<1?-.3:0));t.forma(elip(x,y-20,6,4),rampa("#a8864f"),4+i);for(let k=-6;k<=6;k++)t.pon(x+k,y-17,CINTO,2,5+i)});return{px:t.contorno(),ox:-2,oy:2}},
 ventana_int:()=>{const t=new Lienzo(64,64);t.caja(4,8,56,48,MAD_O,1,2);for(let y=12;y<52;y++)for(let x=8;x<56;x++){const r=(x-8)+(y-12)<36&&(x-8)+(y-12)>24;t.col(x,y,r?"#e0f2fc":y<32?"#9fd0f0":"#80bce6",2)}
  for(let y=12;y<52;y++){t.pon(30,y,MAD_O,2,3);t.pon(31,y,MAD_O,3,3);t.pon(32,y,MAD_O,2,3)}for(let x=8;x<56;x++){t.pon(x,30,MAD_O,3,3);t.pon(x,31,MAD_O,2,3)}t.caja(0,54,64,6,MAD_C,4,3);return{px:t,ox:0,oy:0,plano:1,luz:[16,16]}},
};

// ---------- MONSTRUOS al doble (miran a la derecha; f = cuadro de paso) ----------
const MONSTRUO={
 rata(f){const t=new Lienzo(64,64),b=f?1:0,G=rampa("#8a7a6a"),C=rampa("#b8a894"),P=rampa("#d8a0a0");
  const pel=(x,y)=>(rz(Math.floor((x+(y%3)*2)/3),y,4)-.5)*.3;
  for(let i=0;i<14;i++){const a=i/13;t.forma(elip(16-a*12,46-Math.sin(a*3+f)*4-b,2.2-a*.9,2.2-a*.9),P,1)}            // cola
  t.forma(caps(22+(f?2:0),50,20+(f?2:0),57,2.4,1.8),G,1,()=>-.4);t.forma(caps(40-(f?2:0),50,42-(f?2:0),57,2.2,1.8),G,1,()=>-.4); // patas de atrás
  t.forma(elip(30,44-b,16,11),G,3,pel);t.forma(si(elip(30,44-b,15,10),(x,y)=>y>48-b),C,4,pel);
  t.forma(elip(47,42-b,9,8),G,5,pel);t.forma(caps(50,43-b,60,46-b,6,2.4),G,6,pel);t.forma(si(caps(50,43-b,60,46-b,6,2.4),(x,y)=>y>46-b),C,7);
  t.forma(elip(61,45.5-b,1.8,1.6),P,8);
  t.forma(elip(43,32-b,4,4.6),G,4);t.forma(elip(43.4,32.6-b,2.4,3),P,5);                                                 // oreja
  t.col(52,40-b,"#c02020");t.col(52,39-b,"#ff8080");t.col(53,40-b,"#2a0a0a");                                          // ojo
  t.col(58,49-b,"#f4f1e6");t.col(59,49-b,"#f4f1e6");                                                                 // dientes
  for(const[x,y]of[[56,45],[57,47]])for(let i=0;i<5;i++)t.col(x+i,y-b+(i>>1)*(y>46?1:-1)*.5,"#3a3028",9);              // bigotes
  t.forma(elip(26-(f?2:0),56,3,2),P,8);t.forma(elip(45+(f?2:0),56,3,2),P,8);                                          // patitas
  return t.contorno()},
 chupasangre(f){const t=new Lienzo(64,64),G=rampa("#9a3a4a"),M=rampa("#7a3a4a"),O=rampa("#3a2028");const a=f?-8:6;
  for(const s of[-1,1]){const ala=(x,y)=>{const u=(x-32)*s;if(u<4||u>29)return null;const top=26-u*.35+a*u/29,bot=top+12-u*.18+3*Math.abs(Math.sin(u*.42));return y>=top&&y<=bot?[s*.2,-.3,.85]:null};
   t.forma(ala,M,1,(x,y)=>Math.abs(Math.sin((x-32)*s*.42))<.2?-.5:0);
   for(let k=0;k<3;k++){const u0=10+k*7;for(let u=6;u<u0+6;u++)t.pon(32+s*u,26-u*.35+a*u/29+(u>u0?(u-u0)*1.6:0),O,2,2)}}
  t.forma(elip(32,33,8,11),G,3,(x,y)=>(rz(x>>1,y,5)-.5)*.25);t.forma(elip(32,21,6.4,6),G,4);
  for(const s of[-1,1])t.forma(caps(32+s*3.5,17,32+s*6,9,2.2,.8),G,5);
  t.col(29,20,"#f6e39a");t.col(30,20,"#f6e39a");t.col(34,20,"#f6e39a");t.col(35,20,"#f6e39a");t.col(30,20,"#fffbe0");t.col(34,20,"#fffbe0");
  for(let i=0;i<10;i++)t.pon(37+i,24+i*.2,O,i<8?2:3,6);                                                               // aguijón
  t.col(31,25,"#f4f1e6");t.col(33,25,"#f4f1e6");
  for(const x of[29,35])for(let y=43;y<51;y++)t.pon(x+(y>48?(x<32?-1:1):0),y,O,2,2);
  return t.contorno()},
 jabali(f){const t=new Lienzo(80,64),b=f?1:0,G=rampa("#5e4029"),C=rampa("#8a6a52"),N=rampa("#2e2016"),S=rampa("#b48a7a"),H=rampa("#2a1c12");
  const pel=(x,y)=>(rz(Math.floor((x+(y%3)*2)/3),y,6)-.5)*.34;
  const pata=(x,dx,z,os)=>{t.forma(caps(x+dx,44,x+dx,56,3.4,2.6),G,z,()=>os);t.forma(elip(x+dx,57.5,3.2,2),H,z+1)};
  pata(20,f?-2:2,1,-.4);pata(52,f?2:-2,1,-.4);
  for(let i=0;i<6;i++)t.pon(8-i*.3,30+i-b,N,2,2);                                                                    // cola
  t.forma(elip(30,38-b,21,13),G,3,pel);t.forma(elip(48,32-b,13,13),G,4,pel);
  t.forma(si(elip(32,38-b,20,12.5),(x,y)=>y>44-b),C,5,pel);
  // cabeza en cuña hacia el hocico
  t.forma((x,y)=>{if(x<52||x>75)return null;const k=(x-52)/23,top=24+k*13-b,bot=52-k*6-b;return y>=top&&y<=bot?[.3,(y-(top+bot)/2)/((bot-top)/2)*.8,.6]:null},G,6,pel);
  t.forma(elip(76,40.5-b,2.6,4.2),S,7);t.col(77,39-b,"#5a3a30");t.col(77,42-b,"#5a3a30");
  for(const[x,y]of[[69,49],[70,48],[71,47],[72,46],[72,45],[73,44],[73,43]])t.col(x,y-b,y<45?"#fffaf0":"#f2ead6",9);         // colmillo
  t.col(62,33-b,"#120a06");t.col(63,33-b,"#120a06");t.col(62,32-b,"#e8d8c0");for(let x=60;x<65;x++)t.col(x,31-b,"#1e140c");
  t.forma(caps(56,26-b,55,19-b,3,1.2),G,7);t.forma(caps(56,25-b,55.5,21-b,1.4,.6),S,8);                                     // oreja
  for(let x=16;x<60;x++){const h=3+Math.round(rz(x,3,7)*4)+(x>36&&x<56?2:0),top=(x<36?26:x<56?20:22+(x-56))-b;for(let y=top-h;y<top+2;y++)t.pon(x,y,N,x%2?1:2,8)} // crin
  pata(26,f?2:-2,10,0);pata(58,f?-2:2,10,0);
  return t.contorno()},
 lobo(f){const t=new Lienzo(80,64),G=rampa("#7a7a8c"),C=rampa("#cec6b6"),b=f?1:0;
  const pel=(x,y)=>(rz(Math.floor((x+(y%3)*2)/3),y,3)-.5)*.32,lejos=()=>-.4,fa=f?3:-3;
  t.forma(caps(55,40,56-fa,56,2.6,2),G,1,lejos);t.forma(elip(57.3-fa,57.6,2.8,1.6),G,1,lejos);
  t.forma(caps(28,40,25+fa,49,3.4,2.1),G,1,lejos);t.forma(caps(25+fa,49,27+fa,57,2.1,1.8),G,1,lejos);t.forma(elip(28.4+fa,58,2.6,1.6),G,1,lejos);
  const cola=[[19,26],[13,29],[10,35],[9.5,42],[11,48]].map(([x,y],i)=>[x,y-b*(i>2?2:1)]);
  for(let i=0;i<cola.length-1;i++){const r0=4.6-i*.5,r1=4.6-(i+1)*.5;t.forma(caps(...cola[i],...cola[i+1],r0,r1),i>=3?C:G,2,pel)}
  const y0=-b;
  t.forma(elip(39,30+y0,17,8),G,3,(x,y)=>pel(x,y)+(y>33+y0?.3:0));t.forma(elip(26,31+y0,8.5,9.5),G,4,pel);t.forma(elip(52,32+y0,8,10),G,4,pel);
  t.forma(si(elip(40,31+y0,15,8.4),(x,y)=>y>35+y0+Math.sin(x*.9)*.8),C,5,pel);t.forma(si(elip(53,32+y0,7.8,10),(x,y)=>x>53.5+Math.sin(y*1.3)*1.1),C,5,pel);
  t.forma(caps(50,38+y0,50+fa,56,3,2.2),G,6,pel);t.forma(elip(51.6+fa,57.6,3.2,1.8),G,6);
  t.forma(caps(28,37+y0,24-fa,48,4,2.4),G,6,pel);t.forma(caps(24-fa,48,26-fa,57,2.4,2),G,6,pel);t.forma(elip(27.4-fa,58,3,1.8),G,6);
  t.forma(caps(55,30+y0,61,19+y0,8,7),G,7,pel);t.forma(si(caps(55,30+y0,61,19+y0,8,7),(x,y)=>x>59.5+(y-19-y0)*.35+Math.sin(y*1.4)),C,8,pel);
  t.forma(elip(65,16.5+y0,9,7.6),G,9,pel);t.forma(si(elip(65,16.5+y0,9,7.6),(x,y)=>y>18.5+y0+Math.sin(x*1.2)*.6&&x>60),C,10);
  t.forma(caps(69,18.5+y0,77.5,20.5+y0,4.6,2.8),G,11,(x,y)=>pel(x,y)*.5);t.forma(si(caps(69,18.5+y0,77.5,20.5+y0,4.6,2.8),(x,y)=>y>20.5+y0),C,12);
  t.forma(elip(78,19.4+y0,1.9,1.6),rampa("#2e2e38"),13);
  for(let x=71;x<=77;x++)t.col(x,21+(x<73?1:0)+y0,"#24202a",13);t.col(73,22+y0,"#f2ece0",13);t.col(76,22+y0,"#f2ece0",13);
  const oreja=(tx,ty,inc,z,os)=>t.forma((x,y)=>{if(y<ty||y>11+y0)return null;const hw=(y-ty)*.45+.5,mx=tx+(y-ty)*inc;return Math.abs(x-mx)<=hw?[(x-mx)/(hw+1)*.6,-.4,.8]:null},G,z,()=>os);
  oreja(61.5,3+y0,-.15,8,-.35);oreja(67,2.5+y0,.05,14,0);for(let y=6;y<11;y++)t.pon(67,y+y0,rampa("#a86a6e"),1,15);
  t.col(68,14+y0,"#24202a",16);t.col(69,14+y0,"#24202a",16);t.col(70,14+y0,"#24202a",16);t.col(71,15+y0,"#24202a",16);t.col(68,15+y0,"#fff2b0",16);t.col(69,15+y0,"#20140a",16);t.col(70,15+y0,"#c47a18",16);
  for(let x=24;x<54;x++)for(let y=18+y0;y<27+y0;y++)if(t.tonoEn(x,y)>=2&&y<23+y0+Math.sin(x*.45)*1.6)t.oscurece(x,y,1);
  return t.contorno()},
 trasgo(f){const t=new Lienzo(64,80),b=f?1:0,P=rampa("#7fa356"),T=rampa("#8a7a5a"),B=rampa("#4a3a2a"),cx=31.5;
  for(const[lx,up]of[[26,f?0:2],[37,f?2:0]]){t.forma(tronco(lx,52,74-up,6,5.5),P,2);t.forma(elip(lx+.5,74.5-up,4,2),B,3)}
  t.forma((x,y)=>{if(y<36-b||y>58-b)return null;const hw=9+(y-36+b)*.15,u=(x-cx)/hw;if(Math.abs(u)>1)return null;const dent=y>55-b&&((x>>1)%2);return dent?null:[u*.9,-.1,.8]},T,4,(x,y)=>((x*3+y)%9<1?-.4:0));
  for(let x=22;x<42;x++)t.pon(x,50-b,B,2,5);t.pon(cx,50-b,ORO_R,3,6);
  for(const s of[-1,1]){t.forma(caps(cx+s*10,38-b,cx+s*11.5,50-b,2.8,2.4),P,6);t.forma(plano(elip(cx+s*11.8,53-b,3,3),.6),P,7)}
  // cabeza grande con orejas largas
  for(const s of[-1,1])t.forma((x,y)=>{const u=(x-cx)*s-8;if(u<0||u>14)return null;const yy=20-u*.5-b,hw=3-u*.18;return Math.abs(y-yy)<=hw?[s*.3,-.3,.8]:null},P,8);
  t.forma(elip(cx,22-b,11,11),P,9,(x,y)=>y>26-b?-.2:0);
  for(const ex of[26,37]){t.col(ex,20-b,"#2a1a10",10);t.col(ex+1,20-b,"#2a1a10",10);t.col(ex,21-b,"#f2d04a",10);t.col(ex+1,21-b,"#f2d04a",10);t.col(ex+(ex<cx?1:0),21-b,"#1a1010",11);t.col(ex,22-b,"#c8a030",10);t.col(ex+1,22-b,"#c8a030",10)}
  for(let x=25;x<39;x++)t.col(x,18-b+(Math.abs(x-cx)<3?1:0),"#3e5a28",10);
  t.oscurece(cx,24-b,1);t.oscurece(cx+1,25-b,1);
  for(let x=26;x<38;x++)t.col(x,28-b,"#3a1e14",10);t.col(28,29-b,"#f4f1e6",11);t.col(31,29-b,"#f4f1e6",11);t.col(35,29-b,"#f4f1e6",11);t.col(28,27-b,"#f4f1e6",11);
  arma64(t,"daga",Math.round(cx+12),Math.round(52-b),12);
  return t.contorno()},
 grukk(f){const t=new Lienzo(80,96),b=f?1:0,P=rampa("#6f9446"),A=rampa("#6b5a3a"),B=rampa("#3b2a1e"),cx=38;
  for(const[lx,up]of[[30,f?0:2],[46,f?2:0]]){t.forma(tronco(lx,62,90-up,11,10),B,2);t.forma(elip(lx+.5,90-up,6.5,3),B,3)}
  t.forma((x,y)=>{if(y<38-b||y>72-b)return null;const t0=y-38+b,hw=t0<4?20-(4-t0)*1.6:20-t0*.05,u=(x-cx)/hw;return Math.abs(u)>1?null:[u*.9,t0<4?-.5:-.1,.8]},A,4);
  for(let y=42;y<68;y+=6)for(let x=cx-15;x<=cx+15;x+=6)t.forma(elip(x+((y/6)%2?3:0),y-b,1.6,1.6),ACERO,5);
  for(let x=cx-19;x<=cx+19;x++)for(let y=63;y<67;y++)t.pon(x,y-b,CINTO,y===63?3:2,6);for(let x=cx-3;x<=cx+3;x++)for(let y=62;y<68;y++)t.pon(x,y-b,ORO_R,(x===cx-3||y===62)?4:2,7);
  for(const s of[-1,1]){t.forma(caps(cx+s*21,42-b,cx+s*24,60-b,6,5),P,6);t.forma(elip(cx+s*21,42-b,7,6),A,7);t.forma(plano(elip(cx+s*24.5,64-b,5,5),.6),P,7)}
  // cabeza
  for(const s of[-1,1])t.forma((x,y)=>{const u=(x-cx)*s-13;if(u<0||u>9)return null;const yy=20-u*.4-b,hw=3.2-u*.25;return Math.abs(y-yy)<=hw?[s*.3,-.3,.8]:null},P,8);
  t.forma(elip(cx,24-b,15,15),P,9,(x,y)=>y>30-b?-.15:0);
  for(let x=cx-15;x<cx+15;x++)t.col(x,17-b+Math.round((x-cx)*.15),"#1a1a1a",10);   // correa del parche
  for(let x=cx-9;x<=cx-3;x++)for(let y=19;y<25;y++)t.col(x,y-b,(x+y)%5?"#1a1a1a":"#2e2a2a",11);
  t.col(cx+5,21-b,"#2a1a10",10);t.col(cx+6,21-b,"#2a1a10",10);t.col(cx+7,21-b,"#2a1a10",10);t.col(cx+5,22-b,"#f2d04a",10);t.col(cx+6,22-b,"#1a1010",10);t.col(cx+7,22-b,"#c8a030",10);
  for(let x=cx-6;x<=cx+6;x++)t.col(x,33-b,"#2a1e14",10);for(const x of[cx-5,cx+5]){t.col(x,32-b,"#f4f1e6",11);t.col(x,31-b,"#f4f1e6",11);t.col(x,30-b,"#f4f1e6",11)}
  t.oscurece(cx,27-b,1);t.oscurece(cx+1,28-b,1);t.oscurece(cx-1,28-b,1);
  // hacha grande
  for(let y=8;y<76;y++){t.pon(cx+25,y-b,MADERA,3,12);t.pon(cx+26,y-b,MADERA,2,12)}
  t.forma(si(elip(cx+27,18-b,10,12),(x,y)=>x>cx+27&&!(x<cx+31&&Math.abs(y-18+b)>4)),ACERO,13);t.forma((x,y)=>{const u=cx+25-x;return u>0&&u<6&&Math.abs(y-18+b)<3-u*.45?[-.3,0,.9]:null},ACERO,13);
  for(let y=7;y<30;y++)t.aclara(cx+36-Math.abs(y-18)**2*.06,y-b,1);
  return t.contorno()},
};
const ICONO=(()=>{const ac="#c9ced6",acO="#7d8592",acB="#eef1f5",ma="#8a5a32",maO="#5c3a1e",oro="#d8b45a";
 const diag=(t,x0,y0,n,c,w=1)=>{for(let i=0;i<n;i++)for(let k=0;k<w;k++)t.p(x0+i+k,y0-i,c)};
 const f={
 espada(t){for(let i=0;i<9;i++){t.p(5+i,10-i,ac);t.p(6+i,10-i,acB);t.p(5+i,11-i,acO)}t.r(2,10,4,2,maO);t.p(3,12,oro);t.p(5,13,oro);t.p(4,11,oro);t.p(6,12,oro);t.p(2,13,ma);t.p(1,14,oro)},
 hacha(t){diag(t,2,14,11,ma,2);t.el(11,4,3,4,ac);t.r(12,1,2,7,acO);t.p(9,2,acB);t.p(9,6,acB);t.p(8,4,acB)},
 maza(t){diag(t,2,14,9,ma,2);t.el(11,4,3,3,acO);t.el(11,4,2,2,ac);t.p(11,0,acO);t.p(15,4,acO);t.p(7,4,acO);t.p(11,8,acO);t.p(10,3,acB)},
 lanza(t){diag(t,1,15,11,ma,1);t.r(11,2,3,3,ac);t.p(14,1,ac);t.p(13,1,acB);t.p(15,0,acB);t.p(11,5,acO)},
 arco(t){for(let y=1;y<15;y++){const x=3+Math.round(Math.sin((y-1)/13*Math.PI)*7);t.p(x,y,ma);t.p(x+1,y,maO)}for(let y=1;y<15;y++)t.p(3,y,"#ece6d6");t.r(9,7,2,2,oro)},
 baculo(t){diag(t,2,15,11,ma,2);t.el(12,3,2,2,"#7fd0f0");t.p(12,2,"#e8fbff");t.p(10,5,oro);t.p(14,1,oro)},
 daga(t){for(let i=0;i<6;i++){t.p(7+i,8-i,ac);t.p(8+i,8-i,acB);t.p(7+i,9-i,acO)}t.r(4,8,4,2,oro);t.p(5,11,maO);t.p(4,12,maO);t.p(3,13,oro)},
 no(t){t.el(8,8,5,5,"#e8dcc0");for(let y=4;y<13;y+=3)t.r(3,y,11,1,"#b8a888")},
 tela(t){t.r(4,2,8,12,"#6a7fb0");t.r(2,3,3,6,"#6a7fb0");t.r(11,3,3,6,"#6a7fb0");t.r(6,2,4,2,"#2c3550");t.r(4,9,8,1,oro);t.r(5,13,6,1,"#4c5f90")},
 cuero(t){t.r(4,2,8,12,"#9a6538");t.r(2,3,3,6,"#9a6538");t.r(11,3,3,6,"#9a6538");t.r(6,2,4,2,"#3a2412");for(let y=4;y<13;y+=2)t.p(8,y,"#5c3a1e");t.r(4,10,8,1,"#5c3a1e");t.p(8,10,oro)},
 malla(t){t.r(4,2,8,12,acO);t.r(2,3,3,6,acO);t.r(11,3,3,6,acO);for(let y=2;y<14;y++)for(let x=2;x<14;x++)if(t.g[y][x]&&(x+y)%2)t.p(x,y,ac);t.r(6,2,4,2,"#2c2f36");t.r(4,10,8,1,maO)},
 placas(t){t.r(4,2,8,12,ac);t.r(2,3,3,5,acO);t.r(11,3,3,5,acO);t.r(6,2,4,2,"#2c2f36");t.r(5,4,6,1,acB);t.r(4,8,8,1,acO);t.r(4,11,8,1,acO)},
 redondo(t){t.el(8,8,6,6,ma);t.el(8,8,4,4,"#b0703e");for(let i=-6;i<=6;i++){t.p(8+i,8,maO);t.p(8,8+i,maO)}t.el(8,8,1,1,ac);t.p(8,8,acB)},
 cometa(t){for(let y=1;y<15;y++){const w=y<6?6:Math.round(6*(15-y)/9);t.r(8-w,y,w*2,1,"#3d5f9a")}for(let y=1;y<15;y++){const w=y<6?6:Math.round(6*(15-y)/9);t.p(8-w,y,ac);t.p(7+w,y,ac)}t.r(2,1,12,1,ac);t.r(7,3,2,9,oro);t.r(4,5,8,2,oro)},
 amuleto(t){for(let i=0;i<7;i++){t.p(3+i,1+i,"#8a7a5a");t.p(12-i,1+i,"#8a7a5a")}t.el(8,11,3,3,"#efe6cf");t.p(8,10,"#5c4a30");t.p(7,12,"#5c4a30");t.p(9,12,"#5c4a30")},
 racion(t){t.el(8,10,6,4,"#c99a52");t.el(8,9,5,3,"#e0b870");t.r(4,9,8,1,"#a87a3a");t.r(3,5,4,4,"#e8dcc0");t.p(4,6,"#c9b89a");t.r(11,4,2,4,"#b84a3a")},
 pocion(t){t.r(7,1,2,3,"#b8c8d0");t.r(6,1,4,1,ma);t.el(8,10,5,5,"#c8dde6");t.el(8,11,4,3,"#d0453a");t.p(6,8,"#fff")},
 tonico_mana(t){t.r(7,1,2,3,"#b8c8d0");t.r(6,1,4,1,ma);t.el(8,10,5,5,"#c8dde6");t.el(8,11,4,3,"#3a72d0");t.p(6,8,"#fff")},
 tonico_ene(t){t.r(7,1,2,3,"#b8c8d0");t.r(6,1,4,1,ma);t.el(8,10,5,5,"#c8dde6");t.el(8,11,4,3,"#a8b832");t.p(6,8,"#fff")},
 antidoto(t){t.r(6,2,4,3,"#b8c8d0");t.r(5,1,6,1,ma);t.r(5,5,6,9,"#c8dde6");t.r(6,7,4,6,"#4aa860");t.p(6,6,"#fff")},
 vendas(t){t.el(8,9,6,4,"#efe6cf");for(let x=3;x<14;x+=3)t.r(x,6,1,7,"#c9b89a");t.r(12,10,3,2,"#efe6cf")},
 piel(t){t.el(8,8,6,5,"#9a6a3a");t.el(8,8,4,3,"#b8844e");t.r(1,4,3,2,"#9a6a3a");t.r(12,11,3,2,"#9a6a3a")},
 colmillo(t){for(let y=2;y<14;y++){const w=Math.max(1,Math.round((14-y)/3));t.r(8-w+Math.round((y-2)/4),y,w*2,1,y<4?"#c9b89a":"#efe6cf")}},
 carne(t){t.el(9,8,5,4,"#c04a3a");t.el(9,8,3,2,"#e07060");t.r(2,10,4,2,"#efe6cf");t.el(2,11,1,2,"#efe6cf")},
 ala(t){for(let i=0;i<12;i++)t.r(2+i,4+Math.round(i/3),1,10-Math.round(i/2),i%3?"#4a3a52":"#2c2234")},
 cola(t){for(let i=0;i<12;i++)t.r(2+i,8+Math.round(Math.sin(i/2)*3),2,2,"#c08a8a")},
 harapo(t){t.r(3,3,10,10,"#7a6a50");for(let x=3;x<13;x+=2)t.p(x,13,"#7a6a50");t.r(5,6,3,2,"#5a4a36")},
 gema(t){t.el(8,8,5,5,"#a02a3a");t.el(7,7,2,2,"#e05a6a");t.p(6,6,"#fff")},
 pergamino(t){t.r(3,2,10,12,"#e8d6a8");t.r(2,1,12,2,"#c9b07a");t.r(2,13,12,2,"#c9b07a");for(let y=4;y<12;y+=2)t.r(5,y,6,1,"#8a6a3a")},
 libro(t){t.r(2,2,12,12,"#7a3a2a");t.r(3,3,10,10,"#9a4a32");t.r(12,2,2,12,"#e8d6a8");t.r(5,5,5,4,"#d8b45a");t.p(7,6,"#7a3a2a")},
 mapa(t){t.r(1,3,14,10,"#e8d6a8");t.r(5,3,1,10,"#c9b07a");t.r(10,3,1,10,"#c9b07a");for(let i=0;i<8;i++)t.p(3+i,10-Math.round(i/2),"#b84a3a");t.p(12,5,"#b84a3a");t.p(11,6,"#b84a3a");t.p(13,6,"#b84a3a")},
 cana_pescar(t){diag(t,2,14,12,ma,1);diag(t,2,15,4,maO,2);for(let y=3;y<11;y++)t.p(14,y,"#ece6d6");t.p(13,11,acO);t.p(14,12,acO);t.p(13,12,ac);t.r(5,10,2,2,oro)},
 lombrices(t){for(let i=0;i<11;i++){t.r(2+i,5+Math.round(Math.sin(i/1.6)*2),2,2,i===4?"#e8a8a0":"#c0605a");t.r(3+i,11+Math.round(Math.cos(i/1.8)*2),2,2,i===6?"#e8a8a0":"#a84c48")}},
 moneda(t){t.el(8,8,6,6,oro);t.el(8,8,4,4,"#f0d27a");t.r(7,5,2,6,"#b8902e")}};
 const cache={};return k=>{const e=typeof ARTE!=="undefined"&&ARTE["icono_"+k];if(e)return e;if(!f[k]){const o={casco:"placas",guantes:"cuero",botas:"piel",anillo:"amuleto"}[k];if(o)return cache[k]=cache[k]||(typeof ARTE!=="undefined"&&ARTE["icono_"+o])||ICONO(o);k="racion"}if(!cache[k]){const t=new Px(16,16);f[k](t);t.borde();cache[k]=doble(lienzoDe(t.g))}return cache[k]}})(); // iconos de 32 px: los PNG tal cual y los de código ampliados x2

// ---------- Arte externo (lote 2): objetos y suelos PNG sobre el dibujo por código ----------
// Si el PNG existe y mide lo mismo que el objeto de código, se usa; si no, sigue el dibujo por código.
const _pxPNG=new Map();
function pxDePNG(c){let t=_pxPNG.get(c);if(!t){t=new Px(c.width,c.height);t.esc=2;const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const o=(y*c.width+x)*4;if(d[o+3]>127)t.g[y][x]="#"+((1<<24)+(d[o]<<16)+(d[o+1]<<8)+d[o+2]).toString(16).slice(1)}_pxPNG.set(c,t)}
 const u=new Px(t.w,t.h);u.esc=2;u.g=t.g.map(f=>f.slice());return u}
for(const k of ["cartel", "espantapajaros", "farol", "pozo", "arbusto", "banco", "barril", "cajas", "flores", "heno", "roca", "valla_v", "carro", "tablon", "valla_h", "mesa", "mostrador_centro", "mostrador_der", "mostrador_izq", "taburete", "cama", "estante", "ventana_int", "chimenea", "horno_pan", "forja", "sacos", "yunque", "altar", "banco_igl"]){const f=PROP[k];if(!f)continue;
 PROP[k]=(...q)=>{const r=f(...q),c=arteDe("obj_"+k);if(c&&c.width===r.px.w&&c.height===r.px.h)r.px=pxDePNG(c);return r}}
{const f=PROP.mostrador;PROP.mostrador=(w=3)=>{const r=f(w),I=ARTE.obj_mostrador_izq,C=ARTE.obj_mostrador_centro,D=ARTE.obj_mostrador_der;
 if(!(I&&C&&D)||r.px.w!==w*64||r.px.h!==80)return r;
 const t=new Px(w*64,80);t.esc=2;
 for(let i=0;i<w;i++){const s=pxDePNG(w===1?C:i===0?I:i===w-1?D:C);for(let y=0;y<80;y++)for(let x=0;x<64;x++)t.g[y][i*64+x]=s.g[y][x]}
 r.px=t;return r}}
for(const k of ["barro","bosque","grava","hojarasca","pared_piedra","sendero_bosque","ceniza","hierba_seca","mina","pared_mina","roca","vias"])
 SUELO[k]=(x0,y0)=>{const c=arteDe("suelo_"+k);return c&&c.width===64&&c.height===64?pxDePNG(c):SUELO.tierra(x0,y0)};
// Suelos de nieve, hielo y lava (aldeas del volcán y del norte): dibujo sencillo por código mientras no exista arte/suelos/suelo_<nombre>.png de 64x64.
{const LISO={nieve:["#cfdbe8","#e6edf5","#f8fbff"],hielo:["#8fbbd6","#abd1e6","#d2ebf5"],lava:["#7a2412","#cf4a1c","#f6a23a"]};
 for(const k in LISO)SUELO[k]=(x0,y0)=>{const c=arteDe("suelo_"+k);if(c&&c.width===64&&c.height===64)return pxDePNG(c);const t=P64(),C=LISO[k];cada(t,x0,y0,(X,Y)=>{const n=suave(X,Y,11,21)*.7+suave(X,Y,4,22)*.3;return n<.36?C[0]:n>.62?C[2]:C[1]});return t}}

