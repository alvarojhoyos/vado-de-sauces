// Arte del mundo en pixel art (16 bits, cuadros de 32 px). Todo se dibuja en grillas y se pasa a lienzo una vez.
const T=32;
function Px(w,h){this.w=w;this.h=h;this.g=Array.from({length:h},()=>Array(w).fill(null))}
Px.prototype.p=function(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<this.w&&y<this.h&&c)this.g[y][x]=c};
Px.prototype.r=function(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,c)};
Px.prototype.el=function(cx,cy,rx,ry,c,fn){for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++)if((x*x)/(rx*rx+.01)+(y*y)/(ry*ry+.01)<=1)this.p(cx+x,cy+y,fn?fn(x,y):c)};
Px.prototype.borde=function(c="#1a1410"){const g=this.g,o=g.map(f=>f.slice());for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(!g[y][x]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>g[y+b]&&g[y+b][x+a]))o[y][x]=c;this.g=o;return this};
function ruido(x,y,s=0){let n=x*374761393+y*668265263+s*982451653;n=(n^(n>>13))*1274126177;return((n^(n>>16))>>>0)/4294967295}
const os=(h,f)=>oscurecer(h,f);

// ---------- SUELOS (32x32) ----------
const SUELO={
 pasto(x0,y0,v){const t=new Px(T,T);for(let y=0;y<T;y++)for(let x=0;x<T;x++){const n=ruido(x0*T+x,y0*T+y);t.p(x,y,n<.08?"#4e9439":n>.94?"#6cb84f":"#5aa344")}
  for(let i=0;i<7;i++){const x=ruido(x0,y0,i)*30|0,y=ruido(y0,x0,i+9)*28|0;t.p(x,y,"#3f7f2f");t.p(x,y+1,"#3f7f2f");t.p(x+1,y-1,"#7cc05a")}
  if(v===1)for(let i=0;i<2;i++){const x=2+ruido(x0,y0,i+30)*27|0,y=2+ruido(y0,x0,i+40)*27|0,c=["#f4f1e6","#f2d04a","#e0607a","#9ab8f0"][i%4];t.p(x,y,c);t.p(x+1,y,c);t.p(x,y+1,c);t.p(x+1,y+1,c);t.p(x,y+2,"#3f7f2f")}
  return t},
 tierra(x0,y0){const t=new Px(T,T);for(let y=0;y<T;y++)for(let x=0;x<T;x++){const n=ruido(x0*T+x,y0*T+y,3);t.p(x,y,n<.1?"#c49a62":n>.92?"#e3c590":"#d4b07a")}
  for(let i=0;i<5;i++){const x=ruido(x0,y0,i+5)*29|0,y=ruido(y0,x0,i+7)*29|0;t.r(x,y,2,2,"#a8845a");t.p(x,y,"#e8d2a4")}return t},
 adoquin(x0,y0){const t=new Px(T,T);for(let y=0;y<T;y++)for(let x=0;x<T;x++){const fila=(y/8|0),of=fila%2?4:0,borde=y%8===7||((x+of)%8===7);const n=ruido((x+of)/8|0,fila,x0*13+y0);t.p(x,y,borde?"#8c8577":(n<.3?"#bdb5a3":n>.8?"#d8d0bd":"#cbc3b0"))}
  for(let i=0;i<3;i++)t.p(ruido(x0,y0,i)*31|0,ruido(y0,x0,i)*31|0,"#a39b8a");return t},
 agua(x0,y0,v){const t=new Px(T,T);for(let y=0;y<T;y++)for(let x=0;x<T;x++){const w=Math.sin((x+x0*T)*.35+(y+y0*T)*.15+v*1.6);t.p(x,y,w>.85?"#7ab4ea":w<-.6?"#2f6fbf":"#3b7fd0")}
  for(let i=0;i<3;i++){const x=ruido(x0,y0,i+v*7)*26|0,y=ruido(y0,x0,i+v*5)*30|0;t.r(x,y,4,1,"#cfe6fb")}return t},
 arena(x0,y0){const t=new Px(T,T);for(let y=0;y<T;y++)for(let x=0;x<T;x++){const n=ruido(x0*T+x,y0*T+y,8);t.p(x,y,n<.1?"#cdb57e":n>.9?"#efdcaa":"#e0c890")}return t},
 trigo(x0,y0){const t=new Px(T,T);t.r(0,0,T,T,"#b08a3a");for(let x=1;x<T;x+=3)for(let y=0;y<T;y++){const n=ruido(x0*T+x,y0*T+y,4);t.p(x,y,(y+x0+x)%6<2?"#f0d36a":n<.3?"#c9a83a":"#e3c34d");if((y+x*3)%8===0)t.p(x+1,y,"#f6e39a")}return t},
 arado(x0,y0){const t=new Px(T,T);for(let y=0;y<T;y++)for(let x=0;x<T;x++)t.p(x,y,y%6<2?"#7a5a3a":ruido(x+x0*T,y+y0*T,2)<.2?"#9c7550":"#8a6644");for(let x=2;x<T;x+=5)t.p(x,(x*7)%30,"#5aa344");return t},
 madera(x0,y0){const t=new Px(T,T);for(let y=0;y<T;y++)for(let x=0;x<T;x++){const tabla=y>>3,of=(tabla*11+x0*5)%T;const junta=y%8===7||((x+of)%T===0);t.p(x,y,junta?"#5e3e24":ruido(x>>1,y,tabla+y0)<.15?"#a26c40":"#b47b4a")}return t},
 piedra_int(x0,y0){const t=new Px(T,T);for(let y=0;y<T;y++)for(let x=0;x<T;x++){const b=y%16===15||(x+(y>>4)*8)%16===15;t.p(x,y,b?"#6e6a62":ruido(x,y,x0+y0)<.2?"#8f8a80":"#9d988d")}return t},
 alfombra(x0,y0){const t=SUELO.madera(x0,y0);t.r(0,2,T,28,"#8f2f2a");t.r(0,4,T,24,"#a8362f");for(let x=0;x<T;x+=4)t.p(x,4,"#d9b04a");for(let x=2;x<T;x+=4)t.p(x,27,"#d9b04a");return t},
 puente(x0,y0){const t=new Px(T,T);for(let y=0;y<T;y++)for(let x=0;x<T;x++){const b=y%8===7;t.p(x,y,b?"#6e6a62":ruido(x,y,y0)<.2?"#a39b8a":"#b5ad9b")}t.r(0,0,T,3,"#7c776c");t.r(0,29,T,3,"#7c776c");return t},
 colina(x0,y0){const t=SUELO.pasto(x0,y0,0);for(let y=0;y<T;y++)for(let x=0;x<T;x++)if(ruido(x+x0*T,y+y0*T,6)<.5)t.p(x,y,os(t.g[y][x],.9));return t},
};
// Borde suave entre suelos distintos (el de al lado invade 3 px con flecos).
function franja(t,lado,col,x0,y0){for(let i=0;i<T;i++){const d=1+(ruido(i,x0*7+y0*3,lado.length)*3|0);for(let k=0;k<d;k++){const[x,y]=lado==="n"?[i,k]:lado==="s"?[i,T-1-k]:lado==="o"?[k,i]:[T-1-k,i];t.p(x,y,col)}}}

// ---------- OBJETOS ----------
// Cada objeto devuelve {px, ox, oy}: ox,oy = desplazamiento de la imagen respecto a la esquina del cuadro base.
function arbol(v){const t=new Px(64,96);const verdes=v?["#2c5e2a","#3a7a33","#4f9a40","#76bd57"]:["#2f6e2e","#3f8a36","#5aa344","#86c866"];
 t.r(28,62,8,24,"#6b4a2a");t.r(28,62,3,24,"#8a6238");t.r(24,84,16,4,"#5a3d22");
 const bolas=[[32,30,24,22],[18,44,16,14],[46,44,16,14],[32,52,22,14],[22,22,12,11],[42,22,12,11]];
 bolas.forEach(([cx,cy,rx,ry],i)=>t.el(cx,cy,rx,ry,null,(x,y)=>{const n=ruido(cx+x,cy+y,i);const luz=(x+y)<-rx*.4;return luz?(n<.5?verdes[3]:verdes[2]):(y>ry*.4?(n<.6?verdes[0]:verdes[1]):(n<.25?verdes[0]:verdes[1]))}));
 for(let i=0;i<14;i++)t.p(12+ruido(i,v)*40|0,14+ruido(v,i)*44|0,verdes[3]);
 if(v===2)for(let i=0;i<5;i++){const x=16+ruido(i,3)*32|0,y=24+ruido(3,i)*28|0;t.r(x,y,2,2,"#d8402e")}
 return{px:t.borde(),ox:-16,oy:-64}}
function pino(){const t=new Px(48,96);t.r(21,70,6,16,"#5a3d22");for(let k=0;k<5;k++){const y0=6+k*13,w=8+k*4;for(let y=0;y<16;y++){const ww=Math.round(w*y/16);for(let x=-ww;x<=ww;x++)t.p(24+x,y0+y,x<-ww/3?"#2a5a30":x>ww/3?"#1d4424":"#245030")}}return{px:t.borde(),ox:-8,oy:-64}}
function sauce(){const t=new Px(176,176);t.r(80,110,16,52,"#6b4a2a");t.r(80,110,5,52,"#8a6238");t.r(70,156,36,6,"#5a3d22");t.r(66,152,10,6,"#6b4a2a");t.r(100,152,10,6,"#6b4a2a");
 t.el(88,62,72,50,null,(x,y)=>{const n=ruido(x,y,77);return(x+y)<-40?(n<.5?"#8fd06a":"#76bd57"):n<.4?"#3f7f2f":"#5aa344"});
 for(let i=0;i<70;i++){const x=20+ruido(i,1)*136|0,y0=40+ruido(1,i)*40|0,l=30+ruido(i,2)*40|0;for(let y=0;y<l;y++){const xx=x+Math.round(Math.sin(y*.12+i)*1.5);if(y0+y<170)t.p(xx,y0+y,y>l-4?"#a6dc7a":(i%3?"#5aa344":"#3f7f2f"))}}
 return{px:t.borde(),ox:-72,oy:-144}}
function casa(w,h,e){// w,h en cuadros; e: {techo, pared, puerta(dx), ventanas, letrero, chimenea, campana}
 const W=w*T,H=h*T,t=new Px(W,H+8);const muro=Math.min(2,h-1)*T,techoH=H-muro;
 const P={yeso:["#e9dcbc","#c7b892","#7a5233"],piedra:["#b5ad9b","#8f887a","#6e6a62"],madera:["#b47b4a","#8a5a32","#5e3e24"]}[e.pared||"yeso"];
 const C={rojo:["#c0503a","#9a3a28","#6e2618"],azul:["#4f6f9a","#3b557a","#283b58"],paja:["#d9b25a","#b8913e","#8a6a2a"],gris:["#8a8f96","#6b7077","#4a4e54"],verde:["#4f8a4a","#3a6b38","#284a26"]}[e.techo||"rojo"];
 const top=techoH;
 // pared
 for(let y=top;y<H;y++)for(let x=0;x<W;x++){let c=P[0];
  if(e.pared==="piedra"){const f=(y-top)>>3,of=f%2?8:0;c=((y-top)%8===7||(x+of)%16===15)?P[2]:ruido((x+of)>>4,f,9)<.4?P[1]:P[0]}
  else if(e.pared==="madera"){c=x%8===7?P[2]:ruido(x>>3,y,5)<.2?P[1]:P[0]}
  else{c=ruido(x,y,4)<.06?P[1]:P[0];if(x<4||x>W-5||y<top+4||(x%(T*2)<4&&x>4))c=P[2]}
  t.p(x,y,c)}
 t.r(0,H-3,W,3,os(P[2],.8));
 // ventanas
 const pdx=(e.puerta??Math.floor(w/2))*T;
 for(let vx=T/2;vx<W-T/2;vx+=T*2){if(Math.abs(vx+12-(pdx+16))<36)continue;const vy=top+18;t.r(vx,vy,24,22,"#4a3220");t.r(vx+2,vy+2,20,18,"#7fb8e0");t.r(vx+2,vy+2,9,8,"#bfe0f5");t.r(vx+11,vy+2,2,18,"#4a3220");t.r(vx+2,vy+10,20,2,"#4a3220");t.r(vx-4,vy,4,22,C[1]);t.r(vx+24,vy,4,22,C[1]);t.r(vx-2,vy+22,28,3,"#6b4a2a")}
 // puerta
 t.r(pdx+4,H-40,24,40,"#3b2616");t.r(pdx+6,H-38,20,38,"#6e4524");for(let x=pdx+9;x<pdx+26;x+=5)t.r(x,H-38,1,38,"#5a3820");t.r(pdx+21,H-20,2,3,"#d9b04a");t.r(pdx+2,H-42,28,3,"#4a3220");
 // techo: tejas
 for(let y=0;y<top;y++){const f=y>>2,of=f%2?3:0;for(let x=0;x<W;x++){let c=(y%4===3)?C[2]:((x+of)%6===5?C[1]:C[0]);if(y<3)c=C[2];if(e.techo==="paja")c=(x*3+y*7)%11<2?C[2]:ruido(x,y,2)<.3?C[1]:C[0];t.p(x,y,c)}}
 t.r(0,top-2,W,5,C[2]);for(let x=0;x<W;x++)t.p(x,top+3,os(P[2],.7));
 for(let x=0;x<W;x+=1)if(ruido(x,1,1)<.3)t.p(x,1,C[1]);
 if(e.chimenea!=null){const cx=e.chimenea*T+8;t.r(cx,0,14,Math.min(top-6,26),"#8f887a");t.r(cx-2,0,18,4,"#6e6a62");for(let y=6;y<26;y+=6)t.r(cx,y,14,1,"#6e6a62")}
 if(e.campana){const cx=W/2-16;t.r(cx,0,32,top-4,"#b5ad9b");t.r(cx+8,8,16,18,"#3b2a1e");t.el(cx+16,18,5,6,"#d9b04a");t.r(cx-3,0,38,4,C[2])}
 // letrero colgante
 if(e.letrero){const lx=pdx+(e.letreroLado==="izq"?-30:34),ly=H-52;t.r(lx-2,ly-4,28,2,"#3b2616");t.r(lx,ly-2,1,4,"#3b2616");t.r(lx+22,ly-2,1,4,"#3b2616");t.r(lx-2,ly+2,28,22,"#3b2616");t.r(lx,ly+4,24,18,"#c9a873");icono(t,e.letrero,lx+4,ly+5)}
 return{px:t.borde(),ox:0,oy:-(h-1)*T}}
function icono(t,k,x,y){const I={
 jarra:()=>{t.r(x+3,y+2,10,12,"#e8d080");t.r(x+3,y+2,10,3,"#f8f4e8");t.r(x+13,y+5,3,6,"#6b4a2a");t.r(x+3,y+13,10,1,"#6b4a2a")},
 cama:()=>{t.r(x+1,y+8,14,5,"#a8362f");t.r(x+1,y+6,5,3,"#f4f1e6");t.r(x,y+4,2,11,"#6b4a2a");t.r(x+14,y+8,2,7,"#6b4a2a")},
 yunque:()=>{t.r(x+2,y+5,13,4,"#4a4e54");t.r(x,y+5,4,2,"#4a4e54");t.r(x+6,y+9,5,3,"#4a4e54");t.r(x+4,y+12,9,2,"#2a2c30")},
 espada:()=>{t.r(x+7,y,2,11,"#dfe6ec");t.r(x+4,y+10,8,2,"#c9a64a");t.r(x+7,y+12,2,3,"#6b4a2a")},
 pan:()=>{t.el(x+8,y+9,7,4,"#c98a3a");t.r(x+4,y+7,2,2,"#8a5a22");t.r(x+8,y+6,2,2,"#8a5a22");t.r(x+11,y+7,2,2,"#8a5a22")},
 saco:()=>{t.el(x+8,y+10,6,5,"#c9a873");t.r(x+6,y+3,4,3,"#a8864f");t.r(x+5,y+5,6,1,"#6b4a2a")},
 sol:()=>{t.el(x+8,y+8,4,4,"#f2c94c");for(let i=0;i<8;i++){const a=i*Math.PI/4;t.p(x+8+Math.cos(a)*7,y+8+Math.sin(a)*7,"#f2c94c")}}};
 (I[k]||(()=>{}))()}
const PROP={
 farol:()=>{const t=new Px(16,48);t.r(7,12,2,34,"#3b3b40");t.r(4,44,8,4,"#2a2a2e");t.r(3,2,10,11,"#2a2a2e");t.r(5,4,6,7,"#f6d77a");t.r(2,0,12,3,"#2a2a2e");return{px:t.borde(),ox:8,oy:-16,luz:[16,8]}},
 pozo:()=>{const t=new Px(32,56);t.r(2,18,28,4,"#6b4a2a");t.r(4,0,2,40,"#6b4a2a");t.r(26,0,2,40,"#6b4a2a");t.r(0,0,32,6,"#9a3a28");t.r(14,6,2,14,"#c9b080");t.el(16,44,14,10,null,(x,y)=>y<-4?"#2a3a50":((x+y)%7?"#9d988d":"#7c776c"));t.r(15,20,3,4,"#6b4a2a");return{px:t.borde(),ox:0,oy:-24}},
 barril:()=>{const t=new Px(22,26);t.el(11,13,10,12,null,(x,y)=>Math.abs(y)===6||Math.abs(y)===11?"#4a4e54":x<-4?"#8a5a32":"#a8703f");t.el(11,3,8,2,"#6e4524");return{px:t.borde(),ox:5,oy:6}},
 cajas:()=>{const t=new Px(30,28);[[0,10,18,18],[12,0,16,16]].forEach(([x,y,w,h])=>{t.r(x,y,w,h,"#b98a55");t.r(x,y,w,2,"#d9b07a");t.r(x,y,2,h,"#8a5a32");t.r(x+w-2,y,2,h,"#8a5a32");t.r(x,y+h-2,w,2,"#8a5a32");for(let i=0;i<w;i++)t.p(x+i,y+Math.round(i*h/w),"#8a5a32")});return{px:t.borde(),ox:1,oy:4}},
 heno:()=>{const t=new Px(30,22);t.r(0,2,30,20,"#d9b25a");for(let x=0;x<30;x+=3)t.r(x,2,1,20,"#b8913e");t.r(0,2,30,2,"#f0d080");t.r(9,2,2,20,"#8a6a2a");t.r(20,2,2,20,"#8a6a2a");return{px:t.borde(),ox:1,oy:8}},
 roca:()=>{const t=new Px(28,22);t.el(14,12,13,9,null,(x,y)=>(x+y)<-6?"#b5b0a6":y>3?"#6e6a62":"#8f8a80");t.r(6,4,3,2,"#d0ccc2");return{px:t.borde(),ox:2,oy:8}},
 arbusto:()=>{const t=new Px(30,24);t.el(15,13,14,10,null,(x,y)=>{const n=ruido(x,y,12);return(x+y)<-6?(n<.5?"#76bd57":"#5aa344"):n<.5?"#2f6e2e":"#3f8a36"});return{px:t.borde(),ox:1,oy:6}},
 flores:()=>{const t=new Px(32,32);for(let i=0;i<9;i++){const x=3+ruido(i,4)*26|0,y=6+ruido(4,i)*22|0,c=["#e0607a","#f2d04a","#f4f1e6","#9ab8f0"][i%4];t.r(x,y+2,1,4,"#3f7f2f");t.r(x-1,y,3,3,c);t.p(x,y+1,"#f6e39a")}return{px:t,ox:0,oy:0,plano:1}},
 valla_h:()=>{const t=new Px(32,22);t.r(0,6,32,3,"#a8703f");t.r(0,13,32,3,"#a8703f");t.r(2,2,4,20,"#8a5a32");t.r(26,2,4,20,"#8a5a32");t.r(2,2,4,2,"#c49060");t.r(26,2,4,2,"#c49060");return{px:t.borde(),ox:0,oy:8}},
 valla_v:()=>{const t=new Px(12,40);t.r(4,0,4,40,"#8a5a32");t.r(4,0,4,2,"#c49060");t.r(2,8,8,3,"#a8703f");t.r(2,24,8,3,"#a8703f");return{px:t.borde(),ox:10,oy:-8}},
 banco:()=>{const t=new Px(32,18);t.r(0,4,32,6,"#a8703f");t.r(0,4,32,2,"#c49060");t.r(3,10,4,8,"#6b4a2a");t.r(25,10,4,8,"#6b4a2a");return{px:t.borde(),ox:0,oy:10}},
 tablon:()=>{const t=new Px(40,48);t.r(4,14,4,34,"#6b4a2a");t.r(32,14,4,34,"#6b4a2a");t.r(0,0,40,30,"#8a5a32");t.r(3,3,34,24,"#c49a62");[[6,6],[19,5],[8,16],[22,15]].forEach(([x,y],i)=>{t.r(x,y,11,9,["#f4efe0","#efe6c8"][i%2]);t.r(x+2,y+3,7,1,"#8a8070");t.r(x+2,y+5,5,1,"#8a8070");t.p(x+5,y+1,"#a8362f")});return{px:t.borde(),ox:-4,oy:-16}},
 espantapajaros:()=>{const t=new Px(32,56);t.r(15,10,3,46,"#6b4a2a");t.r(4,22,24,3,"#6b4a2a");t.r(8,20,16,18,"#7a5a9a");t.r(8,36,16,3,"#c9a83a");t.el(16,12,7,7,"#e0c890");t.p(13,11,"#2a2120");t.p(19,11,"#2a2120");t.r(6,3,20,4,"#8a6a2a");t.r(11,0,10,4,"#8a6a2a");for(let i=0;i<5;i++)t.p(4+i,25+i%2,"#e0c890");return{px:t.borde(),ox:0,oy:-24}},
 carro:()=>{const t=new Px(56,36);t.r(2,6,48,16,"#a8703f");t.r(2,6,48,3,"#c49060");for(let x=8;x<50;x+=10)t.r(x,9,1,13,"#8a5a32");t.el(14,26,8,8,null,(x,y)=>Math.hypot(x,y)>6?"#3b2616":(x===0||y===0)?"#6b4a2a":"#8a6238");t.el(40,26,8,8,null,(x,y)=>Math.hypot(x,y)>6?"#3b2616":(x===0||y===0)?"#6b4a2a":"#8a6238");t.r(48,14,8,2,"#6b4a2a");t.r(6,0,40,7,"#d9b25a");return{px:t.borde(),ox:-12,oy:-4}},
 ruina:()=>{const t=new Px(160,150);const P=["#b5ad9b","#8f887a","#6e6a62"];
  for(let y=0;y<150;y++)for(let x=0;x<160;x++){const d=Math.hypot(x-80,(y-90)*1.3);const alto=60+Math.sin(x*.09)*22+ruido(x>>3,1,5)*25;if(d<70&&d>52&&y>150-alto-20-((x*7)%13)){const f=y>>3,of=f%2?6:0;t.p(x,y,(y%8===7||(x+of)%12===11)?P[2]:ruido((x+of)/12|0,f,3)<.3?P[1]:P[0])}}
  for(let i=0;i<8;i++){const x=20+ruido(i,2)*120|0,y=120+ruido(2,i)*26|0;t.el(x,y,5,3,P[1])}
  t.r(70,96,20,34,"#3b2616");return{px:t.borde(),ox:-64,oy:-118}},
 cartel:()=>{const t=new Px(32,40);t.r(14,10,4,30,"#6b4a2a");t.r(0,2,32,14,"#8a5a32");t.r(2,4,28,10,"#c49a62");t.r(26,4,4,10,"#8a5a32");t.p(30,9,"#8a5a32");t.r(6,7,14,1,"#5a3820");t.r(6,10,10,1,"#5a3820");return{px:t.borde(),ox:0,oy:-8}},
 // interiores
 mostrador:(w=3)=>{const t=new Px(w*T,40);t.r(0,0,w*T,10,"#c49060");t.r(0,10,w*T,30,"#8a5a32");for(let x=0;x<w*T;x+=16)t.r(x,12,1,26,"#6e4524");t.r(0,38,w*T,2,"#5e3e24");return{px:t.borde(),ox:0,oy:-8}},
 mesa:()=>{const t=new Px(48,36);t.el(24,14,22,12,null,(x,y)=>y>8?"#8a5a32":(x+y)<-10?"#d9a06a":"#b47b4a");t.r(20,24,8,12,"#6e4524");t.r(14,8,6,5,"#e8d080");t.r(14,8,6,2,"#f8f4e8");t.el(32,12,4,2,"#e0c890");return{px:t.borde(),ox:-8,oy:-4}},
 taburete:()=>{const t=new Px(18,22);t.el(9,5,8,4,"#b47b4a");t.r(3,8,2,14,"#6e4524");t.r(13,8,2,14,"#6e4524");return{px:t.borde(),ox:7,oy:10}},
 cama:()=>{const t=new Px(36,60);t.r(0,0,36,10,"#6e4524");t.r(2,8,32,50,"#8a5a32");t.r(4,10,28,46,"#e8e2d0");t.r(6,12,24,10,"#f8f6ee");t.r(4,24,28,32,"#4f63b8");for(let y=26;y<56;y+=4)t.r(4,y,28,1,"#3f52a0");return{px:t.borde(),ox:-2,oy:-28}},
 chimenea:()=>{const t=new Px(64,64);t.r(0,0,64,64,"#8f887a");for(let y=0;y<64;y+=8)t.r(0,y+7,64,1,"#6e6a62");t.r(12,24,40,40,"#2a1f17");t.r(8,20,48,5,"#6e6a62");return{px:t.borde(),ox:0,oy:-32,fuego:[32,52],luz:[32,46]}},
 yunque:()=>{const t=new Px(36,30);t.r(4,4,26,8,"#4a4e54");t.r(0,4,6,4,"#4a4e54");t.r(4,4,26,2,"#6b7077");t.r(12,12,10,8,"#3b3e44");t.r(8,20,18,4,"#2a2c30");t.r(6,24,22,6,"#6b4a2a");return{px:t.borde(),ox:-2,oy:2}},
 forja:()=>{const t=new Px(64,72);t.r(4,8,56,64,"#6e6a62");for(let y=8;y<72;y+=8)t.r(4,y+7,56,1,"#55524c");t.r(14,0,36,10,"#55524c");t.r(10,36,44,20,"#2a1f17");t.r(14,44,36,10,"#e0602a");t.r(18,46,28,6,"#f6b04a");return{px:t.borde(),ox:0,oy:-40,fuego:[32,46],luz:[32,46]}},
 altar:()=>{const t=new Px(64,44);t.r(0,12,64,32,"#e8e2d0");t.r(0,12,64,4,"#f8f6ee");t.r(0,40,64,4,"#b5ad9b");t.r(24,20,16,14,"#d9b04a");t.el(32,27,5,5,"#f2c94c");[8,52].forEach(x=>{t.r(x,0,4,13,"#f4f1e6");t.r(x+1,-2,2,3,"#f6b04a")});return{px:t.borde(),ox:0,oy:-12,luz:[32,8]}},
 banco_igl:()=>{const t=new Px(64,26);t.r(0,0,64,8,"#8a5a32");t.r(0,8,64,8,"#a8703f");t.r(0,8,64,2,"#c49060");t.r(4,16,4,10,"#6e4524");t.r(56,16,4,10,"#6e4524");return{px:t.borde(),ox:0,oy:6}},
 estante:()=>{const t=new Px(64,64);t.r(0,0,64,64,"#6e4524");for(let y=6;y<64;y+=20){t.r(4,y,56,14,"#3b2616");for(let x=6;x<58;x+=8){const c=["#a8362f","#4f63b8","#3e7a45","#d9b04a","#9a6fb0"][(x+y)%5];t.r(x,y+4,5,10,c);t.r(x+1,y+2,3,2,"#e8e2d0")}t.r(4,y+14,56,2,"#8a5a32")}return{px:t.borde(),ox:0,oy:-32}},
 horno_pan:()=>{const t=new Px(64,64);t.el(32,36,30,28,null,(x,y)=>(x+y)<-20?"#c9a873":"#a8864f");t.r(0,56,64,8,"#8f887a");t.el(32,44,12,10,"#2a1f17");t.r(20,46,24,8,"#e0602a");t.r(24,48,16,4,"#f6b04a");return{px:t.borde(),ox:0,oy:-32,fuego:[32,48],luz:[32,46]}},
 sacos:()=>{const t=new Px(36,30);[[10,18],[24,18],[17,8]].forEach(([x,y])=>{t.el(x,y,9,10,null,(a,b)=>(a+b)<-5?"#dcc08a":"#c9a873");t.r(x-3,y-10,6,3,"#a8864f")});return{px:t.borde(),ox:-2,oy:2}},
 ventana_int:()=>{const t=new Px(32,32);t.r(2,4,28,24,"#4a3220");t.r(4,6,24,20,"#9fd0f0");t.r(4,6,11,9,"#d0ecfa");t.r(15,6,2,20,"#4a3220");t.r(4,15,24,2,"#4a3220");return{px:t,ox:0,oy:0,plano:1,luz:[16,16]}},
};
// Pared interior (cuadro de 32x32): yeso con viga, o piedra.
function paredInt(x0,y0,tipo){const t=new Px(T,T);for(let y=0;y<T;y++)for(let x=0;x<T;x++){let c;if(tipo==="piedra"){const f=y>>3,of=f%2?8:0;c=(y%8===7||(x+of)%16===15)?"#6e6a62":ruido((x+of)>>4,f,x0+y0)<.4?"#8f887a":"#a39b8a"}else{c=ruido(x,y,x0*3+y0)<.06?"#d8c9a4":"#e9dcbc";if(x0%3===0&&x<5)c="#7a5233"}if(y<4)c="#5e3e24";if(y>27)c="#7a5233";t.p(x,y,c)}return t}

// ---------- MONSTRUOS (mirando a la derecha; 2 cuadros de animación) ----------
const MONSTRUO={
 rata(f){const t=new Px(32,32);const c=["#8a7a6a","#6e6052","#b0a090"];const b=f?1:0;
  for(let i=0;i<12;i++)t.p(2+i,22+Math.round(Math.sin(i*.5+f)*2),"#d8a0a0");
  t.el(14,22-b,9,6,null,(x,y)=>y<-2?c[2]:y>2?c[1]:c[0]);t.el(23,21-b,5,4,c[0]);t.r(27,21-b,2,2,"#d8a0a0");t.p(25,19-b,"#c02020");t.el(21,16-b,2,3,"#d8a0a0");
  t.r(9+(f?2:0),27,2,3,c[1]);t.r(18-(f?2:0),27,2,3,c[1]);t.p(28,23-b,"#f4f1e6");return t.borde()},
 chupasangre(f){const t=new Px(32,32);const a=f?-4:3;
  for(let i=0;i<10;i++){t.r(14-i,12+Math.round(a*i/10)-i/3,1,6-i/2,"#7a3a4a");t.r(18+i,12+Math.round(a*i/10)-i/3,1,6-i/2,"#7a3a4a")}
  t.el(16,16,5,6,null,(x,y)=>y<-2?"#c05a6a":"#9a3a4a");t.el(16,11,3,3,"#9a3a4a");t.r(19,11,8,1,"#3a2028");t.p(17,10,"#f6e39a");t.p(15,10,"#f6e39a");t.r(14,22,1,4,"#3a2028");t.r(18,22,1,4,"#3a2028");return t.borde()},
 jabali(f){const t=new Px(40,32);const b=f?1:0,D="#3a281a",M="#5e4029",L="#7c5a3a",H="#9a7650",S="#b48a7a",SD="#8a6458",Hf="#2a1c12";
  const tono=(x,y,ry)=>y<-ry*.45?H:y<0?L:y<ry*.5?M:D;
  // patas traseras (detrás)
  t.r(10-(f?1:0),23,3,6,D);t.r(26+(f?1:0),23,3,6,D);
  t.el(16,19-b,12,8,null,(x,y)=>tono(x,y,8));            // cuerpo
  t.el(25,16-b,7,7,null,(x,y)=>tono(x,y,7));             // lomo alto
  for(let x=27;x<38;x++){const top=Math.round(12+(x-27)*.75),bot=Math.round(25-(x-27)*.15);for(let y=top;y<=bot;y++)t.p(x,y-b,y<top+2?L:y>bot-2?D:M)} // cabeza en cuña
  t.r(38,20-b,2,4,S);t.p(39,21-b,SD);t.p(39,23-b,SD);t.p(38,20-b,"#c8a090");                // disco del hocico
  t.p(35,25-b,"#f2ead6");t.p(36,25-b,"#f2ead6");t.p(37,24-b,"#f2ead6");t.p(37,23-b,"#fffaf0");t.p(38,22-b,"#fffaf0"); // colmillo
  t.p(31,17-b,"#120a06");t.p(32,17-b,"#120a06");t.p(31,16-b,"#e8d8c0");t.r(30,15-b,3,1,D);  // ojo y ceja
  t.r(27,11-b,2,3,M);t.p(28,10-b,M);t.p(28,12-b,SD);                                       // oreja
  for(let x=8;x<30;x++){const h=2+Math.round(ruido(x,3,7)*2)+(x>18&&x<28?1:0);const top=(x<18?12:x<28?9:11)-b+(x>=28?x-28:0);t.r(x,top-h+2,1,h,x%2?Hf:D)} // crin
  t.r(4,15-b,1,4,D);t.p(3,18-b,Hf);t.p(5,15-b,D);                                          // cola
  // patas delanteras (delante) con pezuñas
  [[13,1],[29,-1]].forEach(([x,s])=>{const dx=f?s:-s;t.r(x+dx,24,3,5,M);t.r(x+dx,24,1,5,L);t.r(x+dx,29,3,2,Hf)});
  t.r(10-(f?1:0),29,3,2,Hf);t.r(26+(f?1:0),29,3,2,Hf);
  return t.borde()},
 lobo(f){const t=new Px(40,32);const b=f?1:0,D="#4e4e58",M="#7a7a86",L="#a2a2ae",C="#d6d6de",N="#16161a";
  [[9,1],[24,-1]].forEach(([x,s])=>{const dx=f?s:-s;t.r(x+dx,22,2,8,D);t.r(x+dx-1,29,3,1,N)});              // patas de atrás
  for(let i=0;i<9;i++){const y=16+Math.round(i*.9)-b,x=8-i*.6|0;t.r(x-1,y,4,3,i>6?C:i>3?M:D)}           // cola
  t.el(18,18-b,11,5,null,(x,y)=>y<-2?D:y<2?M:L);                                                 // cuerpo
  t.el(27,17-b,5,6,null,(x,y)=>y<-2?M:x>1?C:L);                                                  // pecho
  t.el(31,12-b,4,4,null,(x,y)=>y<-1?M:L);                                                        // cabeza
  t.r(34,12-b,5,3,L);t.r(34,14-b,4,1,C);t.p(39,12-b,N);t.r(35,15-b,3,1,M);t.p(36,15-b,"#f4f1e6");    // hocico y mandíbula
  t.p(32,11-b,"#f2c94c");t.p(33,11-b,N);t.r(31,10-b,3,1,D);                                        // ojo
  t.r(28,5-b,2,5,D);t.r(31,5-b,2,5,D);t.p(28,4-b,D);t.p(31,4-b,D);t.p(29,7-b,"#c08a8a");            // orejas
  for(let x=12;x<26;x+=2)t.p(x,13-b,D);                                                          // pelaje del lomo
  [[22,1],[27,-1]].forEach(([x,s])=>{const dx=f?s:-s;t.r(x+dx,22,2,8,M);t.p(x+dx,22,L);t.r(x+dx-1,29,3,1,N)}); // patas de delante
  return t.borde()},
 trasgo(f){const t=new Px(32,40);const piel="#7fa356",ps="#5e8040";const b=f?1:0;
  t.r(11,30,3,8-(f?1:0),"#4a3a2a");t.r(17,30,3,8-(f?0:1),"#4a3a2a");t.r(10,18-b,12,13,"#8a7a5a");for(let x=10;x<22;x+=3)t.p(x,30-b,"#6e5e40");t.r(10,26-b,12,1,"#4a3220");
  t.r(7,19-b,3,9,piel);t.r(22,19-b,3,9,piel);t.el(16,11-b,7,6,piel);t.r(4,8-b,5,2,piel);t.r(23,8-b,5,2,piel);t.p(3,7-b,piel);t.p(28,7-b,piel);
  t.r(13,10-b,2,2,"#f2d04a");t.r(18,10-b,2,2,"#f2d04a");t.p(14,11-b,"#1a1010");t.p(19,11-b,"#1a1010");t.r(14,14-b,5,1,ps);t.p(15,15-b,"#f4f1e6");t.p(17,15-b,"#f4f1e6");
  t.r(24,14-b,1,12,"#dfe6ec");t.r(23,25-b,3,1,"#6b4a2a");t.r(24,26-b,1,3,"#6b4a2a");return t.borde()},
 grukk(f){const t=new Px(40,48);const piel="#6f9446",ps="#527234";const b=f?1:0;
  t.r(11,37,5,10-(f?1:0),"#3b2a1e");t.r(22,37,5,10-(f?0:1),"#3b2a1e");t.r(8,20-b,22,18,"#6b5a3a");for(let y=22;y<36;y+=4)for(let x=9;x<29;x+=4)t.r(x,y-b,3,2,"#9aa3ad");t.r(8,32-b,22,2,"#3b2616");t.p(19,32-b,"#d9b04a");
  t.r(3,21-b,5,12,piel);t.r(30,21-b,5,12,piel);t.el(19,12-b,9,8,piel);t.r(4,9-b,6,3,piel);t.r(28,9-b,6,3,piel);
  t.r(13,10-b,5,3,"#1a1a1a");t.r(10,9-b,18,1,"#1a1a1a");t.r(22,10-b,3,3,"#f2d04a");t.p(23,11-b,"#1a1010");t.r(15,16-b,8,2,ps);t.r(15,15-b,1,2,"#f4f1e6");t.r(22,15-b,1,2,"#f4f1e6");
  t.r(34,6-b,2,30,"#6b4a2a");t.r(36,4-b,4,12,"#dfe6ec");t.r(36,4-b,1,12,"#8f99a3");t.r(30,4-b,4,8,"#8f99a3");return t.borde()},
};
if(typeof module!=="undefined")module.exports={Px,SUELO,arbol,pino,sauce,casa,PROP,MONSTRUO,paredInt,T,franja};

// ---------- ICONOS DE INVENTARIO (16x16) ----------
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
 moneda(t){t.el(8,8,6,6,oro);t.el(8,8,4,4,"#f0d27a");t.r(7,5,2,6,"#b8902e")}};
 const cache={};return k=>{if(!f[k])k="racion";if(!cache[k]){const t=new Px(16,16);f[k](t);t.borde();cache[k]=lienzoDe(t.g)}return cache[k]}})();
