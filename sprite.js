// Personajes por capas, 64x80 px. dir: abajo | arriba | der | izq. paso: 0 quieto, 1 y 2 caminando.
const SW=32,SH=40;
const PIEL={clara:"#f2c9a0",media:"#d9a273",morena:"#9c6b45",oscura:"#6b4630",verde:"#7fa356",gris:"#8e9a8c",roja:"#c4524a",lila:"#9a6fb0",bronce:"#b8834a",azul:"#4f7fb3",palida:"#f8ddc4",rosada:"#e8a994",dorada:"#c99356",ebano:"#48302a",turquesa:"#5fa39c",ceniza:"#636873"};
const PELO={negro:"#2a2120",castano:"#6b4226",rubio:"#e0bf5a",pelirrojo:"#b5482a",blanco:"#e8e6e0",plata:"#b9c2cc",trigo:"#a8763f",caoba:"#73301f",gris:"#7d7f84",azul:"#41609f",verde:"#4d7c46",morado:"#6d4b8f",rosa:"#c66f8c"};
const PANT={marron:"#5a4632",negro:"#2e2a28",gris:"#5c636b",azul:"#36466e",verde:"#3a5a3a",ocre:"#8a6a2a",blanco:"#cfc8b4",rojo:"#7a322c",vino:"#5a2232",morado:"#4c3863",marino:"#242f4f",bosque:"#27422e",arena:"#a89069"};
const ROPA={azul:"#4f63b8",rojo:"#a8362f",verde:"#3e7a45",morado:"#6a4c9c",ocre:"#b88a2e",negro:"#33302e",gris:"#7a7f86",blanco:"#e8e2d0",marron:"#7a5233",celeste:"#5b9cc4",marino:"#2e3d6b",turquesa:"#2f8882",bosque:"#2d5138",amarillo:"#d2b23c",naranja:"#c2692c",vino:"#72263a",rosa:"#b96282"};
const RAZAS_ASPECTO={humano:{},elfo:{orejas:3},semielfo:{orejas:2},enano:{bajo:1,barba:1,ancho:2},mediano:{bajo:1},gnomo:{bajo:1,nariz:1},orco:{colmillos:1,ancho:2},draconido:{escamas:1,sinPelo:1},tiflin:{cuernos:1,cola:1}};
// Equipo inicial común según la clase (lo da el rito, no se elige): armadura, arma, escudo.
const EQUIPO_CLASE={barbaro:["cuero","hacha","no"],bardo:["tela","daga","no"],brujo:["tela","baculo","no"],clerigo:["malla","maza","redondo"],druida:["cuero","baculo","no"],explorador:["cuero","arco","no"],guerrero:["malla","espada","redondo"],hechicero:["tela","baculo","no"],mago:["tela","baculo","no"],monje:["tela","no","no"],paladin:["malla","espada","cometa"],picaro:["cuero","daga","no"],custodio:["malla","maza","cometa"]};
function oscurecer(h,f){const n=parseInt(h.slice(1),16);const c=[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*f))));return"#"+c.map(v=>v.toString(16).padStart(2,"0")).join("")}
const ROSTRO={
 cuadrado:(x,y)=>y<8,
 redondo:(x,y)=>y<8&&!((x===0||x===7)&&(y===0||y===7)),
 ovalado:(x,y)=>y<9&&!((x===0||x===7)&&(y<2||y>5))&&!(y===8&&(x<2||x>5)),
 alargado:(x,y)=>y<9&&!((x===0||x===7)&&(y===0||y>6))&&!(y===8&&(x<3||x>4))};
const MET="#dfe6ec",METS="#8f99a3",MAD="#7a4b2a",ORO="#c9a64a";
// ---------- Base del arte al doble (64 px): formas sombreadas con luz arriba a la izquierda ----------
// Rampas de 5 tonos: [contorno, sombra honda, sombra, base, luz]. Las sombras tiran a azul y las luces a amarillo.
const LUZ=(()=>{const v=[-.45,-.62,.64],n=Math.hypot(...v);return v.map(a=>a/n)})();
function rz(x,y,s=0){let h=Math.imul(x|0,0x27d4eb2d)^Math.imul((y|0)+0x5bd1,0x165667b1)^Math.imul((s|0)+77,0x9e3779b1);h=Math.imul(h^(h>>>15),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);h^=h>>>16;return(h>>>0)/4294967296}
function suave(x,y,esc,s=0){const X=x/esc,Y=y/esc,x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const a=rz(x0,y0,s),b=rz(x0+1,y0,s),c=rz(x0,y0+1,s),d=rz(x0+1,y0+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const _rampas={};
function rampa(hex){if(_rampas[hex])return _rampas[hex];
 const n=parseInt(hex.slice(1),16);let r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;
 if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}
 const hacia=(h,obj,m)=>{const d=((obj-h+540)%360)-180;return h+Math.sign(d)*Math.min(Math.abs(d),m)};
 const aHex=(h,s,l)=>{s=Math.max(0,Math.min(1,s));l=Math.max(.03,Math.min(.97,l));const k=t=>(t+h/30)%12,a=s*Math.min(l,1-l),f=t=>l-a*Math.max(-1,Math.min(k(t)-3,9-k(t),1));return"#"+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,"0")).join("")};
 const sat=s<.06?0:(h<50||h>320)?.3:1; // grises sin cambio de matiz; pieles y tonos cálidos con poco
 return _rampas[hex]=[aHex(hacia(h,235,18*sat),s+.04*sat,l*.4),aHex(hacia(h,235,12*sat),s+.03*sat,l*.68),aHex(hacia(h,235,6*sat),s+.02*sat,l*.84),hex,aHex(hacia(h,55,8*sat),s-.02,l+(1-l)*.32)]}
function tonoLuz(l){return l>.86?4:l>.5?3:l>.12?2:1}
function Lienzo(w,h){this.w=w;this.h=h;this.esc=2;this.R=new Array(w*h).fill(null);this.k=new Uint8Array(w*h);this.z=new Int16Array(w*h).fill(-1);this.c=new Array(w*h).fill(null)}
Lienzo.prototype.pon=function(x,y,ramp,k,z){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;if(z<this.z[i])return;this.R[i]=ramp;this.k[i]=k;this.z[i]=z;this.c[i]=null};
Lienzo.prototype.col=function(x,y,c,z=99){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;if(z<this.z[i])return;this.c[i]=c;this.z[i]=z;this.R[i]=null};
Lienzo.prototype.forma=function(f,ramp,z,extra,x0=0,y0=0,x1=this.w,y1=this.h){for(let y=Math.max(0,y0|0);y<Math.min(this.h,y1);y++)for(let x=Math.max(0,x0|0);x<Math.min(this.w,x1);x++){const n=f(x+.5,y+.5);if(!n)continue;let l=n[0]*LUZ[0]+n[1]*LUZ[1]+n[2]*LUZ[2];if(extra)l+=extra(x,y,n);this.pon(x,y,ramp,tonoLuz(l),z)}};
Lienzo.prototype.tonoEn=function(x,y){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return-1;const i=y*this.w+x;return this.R[i]?this.k[i]:-1};
Lienzo.prototype.oscurece=function(x,y,d=1){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;if(this.R[i])this.k[i]=Math.max(0,this.k[i]-d)};
Lienzo.prototype.aclara=function(x,y,d=1){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;if(this.R[i])this.k[i]=Math.min(4,this.k[i]+d)};
// Copia otro lienzo encima (desplazado), respetando la profundidad.
Lienzo.prototype.pega=function(o,dx,dy,dz=0){for(let y=0;y<o.h;y++)for(let x=0;x<o.w;x++){const i=y*o.w+x;if(o.z[i]<0)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=this.w||Y>=this.h)continue;const j=Y*this.w+X,z=o.z[i]+dz;if(z<this.z[j])continue;this.R[j]=o.R[i];this.k[j]=o.k[i];this.c[j]=o.c[i];this.z[j]=z}};
// Contorno de afuera con el tono 0 del material; por dentro, línea donde una forma de delante tapa a otra.
Lienzo.prototype.contorno=function(){const{w,h}=this,R=this.R.slice(),K=this.k.slice(),Z=this.z.slice(),C=this.c;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;
  if(!R[i]&&!C[i]){let best=null,bz=-1;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(R[j]&&Z[j]>bz){best=R[j];bz=Z[j]}}
   if(best){this.R[i]=best;this.k[i]=0;this.z[i]=bz}continue}
  if(R[i])for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(R[j]&&R[j]!==R[i]&&Z[j]>Z[i]){this.k[i]=Math.min(this.k[i],K[i]>=3?2:K[i]>1?1:0);break}}}
 return this};
// A rejilla de colores (lo que usa lienzoDe).
Object.defineProperty(Lienzo.prototype,"g",{get(){const g=[];for(let y=0;y<this.h;y++){const f=[];for(let x=0;x<this.w;x++){const i=y*this.w+x;f.push(this.c[i]||(this.R[i]?this.R[i][this.k[i]]:null))}g.push(f)}return g}});
function elip(cx,cy,rx,ry){return(x,y)=>{const u=(x-cx)/rx,v=(y-cy)/ry,d=u*u+v*v;return d>1?null:[u,v*.9,Math.sqrt(1-d)]}}
function caps(ax,ay,bx,by,ra,rb=ra){const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1;return(x,y)=>{let t=((x-ax)*dx+(y-ay)*dy)/L2;t=Math.max(0,Math.min(1,t));const qx=ax+dx*t,qy=ay+dy*t,r=ra+(rb-ra)*t,ex=x-qx,ey=y-qy,d=Math.hypot(ex,ey)/r;return d>1?null:[ex/r,ey/r*.9,Math.sqrt(1-d*d)]}}
function tronco(cx,y0,y1,w0,w1,inclina=-.12){return(x,y)=>{if(y<y0||y>y1)return null;const t=(y-y0)/(y1-y0||1),hw=(w0+(w1-w0)*t)/2,u=(x-cx)/hw;return Math.abs(u)>1?null:[u*.92,inclina,Math.sqrt(1-u*u*.85)]}}
const si=(f,c)=>(x,y)=>c(x,y)?f(x,y):null;
const plano=(f,k=.45)=>(x,y)=>{const n=f(x,y);return n&&[n[0]*k,n[1]*k,Math.sqrt(Math.max(0,1-(n[0]*k)**2-(n[1]*k)**2))]};
// ---------- PERSONAJE 64x80 ----------
// dir: abajo | arriba | der | izq (izq = der en espejo). paso: 0 quieto, 1 y 2 caminando. Pies en y=76.
const ACERO=rampa("#aeb8c2"),ACERO2=rampa("#c9d2da"),MADERA=rampa("#8a5a32"),ORO_R=rampa("#d8b048"),CUERO=rampa("#8a5a32"),CINTO=rampa("#6a4024"),BOTA=rampa("#5e3a24"),GEMA=rampa("#7fd3ff");
const IRIS=["#2a160c","#5a3418","#8e5a26"];
// Contorno de cada tipo de cara: [pómulos, mandíbula, barbilla, alto] (mitades de ancho en px).
const CARAS={ovalado:[8.6,6.2,2.4,20],redondo:[9.4,8.2,4.2,19],cuadrado:[8.8,8.3,4.6,19.5],alargado:[7.9,6,2.6,21.5]};
function anchoCara(tipo,y,top=10.2){const[pom,mand,barb,alto]=CARAS[tipo]||CARAS.ovalado,t=(y-top)/alto,cuad=tipo==="cuadrado";if(t<0||t>1)return 0;
 if(t<.45)return pom*Math.sqrt(1-((.45-t)/.45)**2*.85);
 if(t<.8){const k=(t-.45)/.35,s=k*k*(3-2*k);return pom+(mand-pom)*s}
 const k=(t-.8)/.2;return barb+(mand-barb)*Math.pow(1-k**(cuad?3:2),cuad?.33:.5)}

// Arma vertical con la empuñadura en (hx,hy).
function arma64(t,tipo,hx,hy,z){
 const hoja=(x0,y0,y1,w)=>{for(let y=y0;y<=y1;y++)for(let i=0;i<w;i++)t.pon(hx+x0+i,y,ACERO,i===0?4:i===w-1?2:3,z)};
 if(tipo==="espada"){hoja(0,hy-26,hy-5,3);t.pon(hx+1,hy-27,ACERO,3,z);for(let i=-3;i<=5;i++)t.pon(hx+i,hy-4,ORO_R,i<1?4:2,z+1);for(let y=hy-3;y<=hy+5;y++){t.pon(hx,y,MADERA,3,z);t.pon(hx+1,y,MADERA,3,z);t.pon(hx+2,y,MADERA,2,z)}for(let i=0;i<3;i++)t.pon(hx+i,hy+6,ORO_R,i?2:4,z+1);for(let y=hy-24;y<hy-6;y+=2)t.oscurece(hx+1,y,1)}
 if(tipo==="hacha"){for(let y=hy-20;y<=hy+7;y++){t.pon(hx,y,MADERA,3,z);t.pon(hx+1,y,MADERA,2,z)}t.forma(si(elip(hx+3,hy-15,6,6),(x,y)=>x>hx+1.5),ACERO,z+1);for(let y=hy-20;y<=hy-10;y++)t.aclara(hx+8-Math.abs(y-hy+15)*.4,y,1);t.forma(elip(hx-1.5,hy-16,2.5,3),ACERO,z+1)}
 if(tipo==="maza"){for(let y=hy-14;y<=hy+7;y++){t.pon(hx,y,MADERA,3,z);t.pon(hx+1,y,MADERA,2,z)}t.forma(elip(hx+1,hy-18,4.6,4.6),ACERO,z+1);for(const[a,b]of[[0,-6],[5,0],[-4,0],[0,5]])t.forma(elip(hx+1+a,hy-18+b,1.4,1.4),ACERO,z+2)}
 if(tipo==="lanza"){for(let y=hy-36;y<=hy+10;y++){t.pon(hx,y,MADERA,3,z);t.pon(hx+1,y,MADERA,2,z)}t.forma((x,y)=>{const d=hy-37-y;if(d<0||d>9)return null;const w=d<3?d*.8+1:(9-d)*.4+.5;return Math.abs(x-hx-1)<=w?[(x-hx-1)/(w+.1)*.6,-.3,.8]:null},ACERO,z+1);for(let i=-1;i<=2;i++)t.pon(hx+i,hy-36,rampa("#a8362f"),3,z+1)}
 // arco: la mano en el centro de la madera, la panza hacia delante y la cuerda detrás, de punta a punta; «arco_tenso» va sin cuerda (la pone gestoPJ)
 if(tipo==="arco"||tipo==="arco_tenso"){const x=y=>hx+Math.round(Math.sqrt(256-y*y)*.42-7);for(let y=-15;y<=15;y++){t.pon(x(y),hy+y,MADERA,3,z);t.pon(x(y)+1,hy+y,MADERA,1,z)}if(tipo==="arco")for(let y=-14;y<=14;y++)t.col(hx-5,hy+y,"#ece6d6",z);for(const y of[-1,0,1])t.pon(hx,hy+y,CINTO,y<1?3:2,z+2)}
 if(tipo==="baculo"){for(let y=hy-30;y<=hy+14;y++){t.pon(hx,y,MADERA,y%7?3:1,z);t.pon(hx+1,y,MADERA,2,z)}t.forma(elip(hx+.5,hy-34,3.6,4),GEMA,z+1,()=>.2);t.col(hx-1,hy-36,"#ffffff",z+2);t.pon(hx-2,hy-30,MADERA,2,z+1);t.pon(hx+3,hy-30,MADERA,2,z+1)}
 if(tipo==="daga"){hoja(0,hy-12,hy-5,2);t.pon(hx,hy-13,ACERO,3,z);for(let i=-2;i<=3;i++)t.pon(hx+i,hy-4,ORO_R,3,z+1);for(let y=hy-3;y<=hy+4;y++){t.pon(hx,y,MADERA,3,z);t.pon(hx+1,y,MADERA,2,z)}t.pon(hx,hy+5,ORO_R,4,z+1);t.pon(hx+1,hy+5,ORO_R,2,z+1)}
}
function escudo64(t,tipo,sx,sy,z,deCanto,reves){
 if(reves){const red=tipo==="redondo";if(!red&&tipo!=="cometa")return;
  const forma=red?elip(sx,sy+2,9.5,9.5):(x,y)=>{const d=y-(sy-8);if(d<0||d>24)return null;const w=d<10?9:9*(24-d)/14;return Math.abs(x-sx)<=w?[(x-sx)/10,-.2,.9]:null};
  t.forma(forma,red?ACERO:ACERO2,z);const dentro=(x,y)=>forma(x-1.6,y)&&forma(x+1.6,y)&&forma(x,y-1.6)&&forma(x,y+1.6)?[0,0,1]:null;
  t.forma(dentro,MADERA,z+1,(x,y)=>x%4===0?-.55:-.25);t.forma((x,y)=>(y===sy-2||y===sy-1||y===sy+5||y===sy+6)&&dentro(x,y)?[0,0,1]:null,CINTO,z+2);return}
 if(tipo==="redondo"){if(deCanto){t.forma(tronco(sx,sy-8,sy+10,4,4),MADERA,z);return}
  t.forma(elip(sx,sy+2,9.5,9.5),ACERO,z);t.forma(elip(sx,sy+2,8,8),MADERA,z+1,(x,y)=>((x+y)%6<1?-.4:0));t.forma(elip(sx,sy+2,2.4,2.4),ACERO2,z+2)}
 if(tipo==="cometa"){if(deCanto){t.forma(tronco(sx,sy-8,sy+14,4,3),ACERO2,z);return}
  const forma=(x,y)=>{const d=y-(sy-8);if(d<0||d>24)return null;const w=d<10?9:9*(24-d)/14;return Math.abs(x-sx)<=w?[(x-sx)/10,-.2,.9]:null};
  t.forma(forma,ACERO2,z);t.forma((x,y)=>{const n=forma(x,y);const d=y-(sy-8);if(!n||d<1||Math.abs(x-sx)>(d<10?7.5:9*(24-d)/14-1.5))return null;return n},rampa("#3d5f9a"),z+1);
  for(let y=sy-6;y<sy+12;y++){t.pon(sx,y,ORO_R,3,z+2);t.pon(sx+1,y,ORO_R,2,z+2)}for(let x=sx-6;x<=sx+6;x++){t.pon(x,sy,ORO_R,3,z+2);t.pon(x,sy+1,ORO_R,2,z+2)}}
}

// Cabeza en coordenadas fijas (frente arriba en y≈10). Se pega luego sobre el cuerpo.
function cabeza64(o,dir,P){const t=new Lienzo(64,48),cx=31.5,R=RAZAS_ASPECTO[o.raza]||{};
 const tipo=CARAS[o.rostro]?o.rostro:"ovalado",[pom,,,alto]=CARAS[tipo],top=10.2,cy=top+alto*.45,fondo=top+alto,fem=o.genero==="femenino";
 const conPelo=!R.sinPelo&&o.pelo!=="rapado"&&o.pelo!=="cresta",pelo=o.pelo||"corto";
 const barba=o.barba&&o.barba!=="no"?o.barba:(R.barba&&!fem?"larga":"no");
 const PI=P.piel,PE=P.pelo;
 const cara=(x,y)=>{const w=anchoCara(tipo,y);return w&&Math.abs(x-cx)<=w?[0,0,1]:null};
 const lado=dir==="der";
 // ---- orejas
 const orejaF=(s)=>{const ex=cx+s*(pom+.1);if(R.orejas){t.forma((x,y)=>{const d=(x-ex)*s;if(d<-1||d>R.orejas*2+1)return null;const yy=21.5-d*1.1;return Math.abs(y-yy)<=2.4-d*.35?[s*.4,-.2,.8]:null},PI,11)}else t.forma(plano(elip(ex,21.5,1.6,2.3),.6),PI,11);t.oscurece(ex,22,1)};
 if(dir!=="arriba"&&!lado){orejaF(-1);orejaF(1)}
 if(dir==="arriba"){orejaF(-1);orejaF(1)}
 // ---- cuernos (tiflin) detrás del pelo
 const CUERNO=rampa("#4a3434");
 if(R.cuernos){if(lado){t.forma(caps(30,12,25,5,2.4,1),CUERNO,17)}else for(const s of[-1,1])t.forma(caps(cx+s*5,11,cx+s*8,4,2.4,1),CUERNO,17)}
 if(dir==="arriba"){
  // nuca: pelo o piel
  t.forma(elip(cx,18,pom+1.6,11),conPelo?PE:PI,12,()=>0);
  if(conPelo){for(let k=-3;k<=3;k++)for(let y=10;y<27;y++)t.oscurece(cx+k*3.2+(y-10)*k*.05,y,(y%3)?0:1);
   if(pelo==="largo"||pelo==="melena")t.forma(tronco(cx,20,pelo==="largo"?40:32,pom*2+3,pom*2+1),PE,13);
   if(pelo==="coleta"){t.forma(caps(cx,26,cx,40,3.6,1.6),PE,14);t.pon(cx-1,27,ORO_R,3,15);t.pon(cx,27,ORO_R,3,15);t.pon(cx+1,27,ORO_R,2,15)}
   if(pelo==="trenza")for(let i=0;i<6;i++)t.forma(elip(cx,28+i*2.6,2.6-i*.15,1.6),PE,14+i);
   if(pelo==="mono")t.forma(elip(cx,9,4,3.4),PE,14);
   if(pelo==="rizado")for(let a=0;a<14;a++){const an=a/14*Math.PI*2;t.forma(elip(cx+Math.cos(an)*(pom+1),18+Math.sin(an)*10,2.4,2.4),PE,11)}}
  if(R.sinPelo||pelo==="rapado")for(let y=10;y<26;y+=2)for(let x=24;x<40;x+=3)t.oscurece(x+(y%4?1:0),y,R.escamas?1:0);
  if(pelo==="cresta"&&!R.sinPelo)t.forma(tronco(cx,6,26,4,4),PE,14);
  if(R.cola){}
  return t}
 if(lado){
  // perfil mirando a la derecha: cráneo + cara adelante
  const nx=cx+1;
  t.forma(plano(elip(nx-1,19.5,pom+.6,10.4),.6),PI,12);
  // mandíbula y mentón
  t.forma((x,y)=>{if(y<cy||y>fondo)return null;const k=(y-cy)/(fondo-cy),xd=nx+pom-.5-k*k*2.5,xi=nx-pom+2+k*5;return x>=xi&&x<=xd?[0,0,1]:null},PI,12);
  for(let y=8;y<34;y++)for(let x=16;x<48;x++){if(t.tonoEn(x,y)<0)continue;t.pon(x,y,PI,x<nx-pom+3||y>fondo-2?2:3,12)}
  if(R.escamas){t.forma(caps(nx+3,24,nx+pom+4,25,4.4,3.2),PI,13);t.col(nx+pom+3,23,"#3a2a20",14)}
  else{t.col(nx+pom+.4,24,PI[3],13);t.col(nx+pom+.4,25,PI[2],13);t.col(nx+pom+.4,26,PI[1],13);if(R.nariz){t.forma(elip(nx+pom+1.5,24.5,2,1.8),PI,14)}}
  // ojo
  const ex=nx+4;t.col(ex,20,"#2a160e",15);t.col(ex+1,20,"#2a160e",15);t.col(ex-1,20,"#2a160e",15);t.col(ex,21,IRIS[0],15);t.col(ex+1,21,"#ffffff",15);t.col(ex,22,IRIS[2],15);t.col(ex+1,22,IRIS[1],15);
  if(fem)t.col(ex+2,20,"#2a160e",15);
  for(let k=-1;k<2;k++)t.col(ex+k,18,k<0?"#5e3219":"#7a4422",15);
  // boca
  const my=Math.round(fondo-3.6);if(!R.escamas){t.col(nx+pom-1.4,my,"#8a3a32",15);t.col(nx+pom-2.4,my,"#b0584a",15)}
  if(R.colmillos){t.col(nx+pom-1.4,my-1,"#f5f0e0",16);t.col(nx+pom-1.4,my-2,"#f5f0e0",16)}
  // oreja
  if(R.orejas){t.forma((x,y)=>{const d=nx-2-x;if(d<-1||d>R.orejas*2+2)return null;const yy=21.5-d*1.1;return Math.abs(y-yy)<=2.4-d*.3?[-.3,-.2,.8]:null},PI,14)}else{t.forma(plano(elip(nx-3,22,2,2.8),.6),PI,14);t.oscurece(nx-3,22,1);t.oscurece(nx-3,23,1)}
  // pelo
  if(conPelo){
   const cap=elip(nx-1.5,17.5,pom+2,10.2);
   t.forma(si(plano(cap,.7),(x,y)=>y<14.5-Math.max(0,x-nx-2)*.6||x<nx-3.5-(y>18?(y-18)*.25:0)&&y<27),PE,16);
   for(let k=0;k<5;k++)for(let y=9;y<24;y++){const x=Math.round(nx-9+k*3.2+(y-9)*.12),i=y*64+x;if(t.R[i]===PE&&(y+k)%4===0)t.oscurece(x,y,1)}
   for(let x=nx-5;x<nx+3;x++)t.pon(x,10+Math.round(((x-nx+1)**2)*.05),PE,4,17);
   if(pelo==="largo")t.forma(tronco(nx-6,18,40,8,7),PE,15);
   if(pelo==="melena")t.forma(tronco(nx-5,18,31,8,7),PE,15);
   if(pelo==="coleta"){t.forma(caps(nx-10,20,nx-13,36,3.6,1.6),PE,11);t.pon(nx-10,22,ORO_R,3,12);t.pon(nx-11,22,ORO_R,3,12)}
   if(pelo==="trenza")for(let i=0;i<6;i++)t.forma(elip(nx-9-i*.3,24+i*2.6,2.4-i*.15,1.6),PE,11+i);
   if(pelo==="mono")t.forma(elip(nx-6,8,4,3.4),PE,17);
   if(pelo==="rizado")for(let a=0;a<9;a++){const an=Math.PI*(.55+a/9*1.1);t.forma(elip(nx-1.5+Math.cos(an)*(pom+2),17.5+Math.sin(an)*-10*-1,2.4,2.4),PE,15)}
   if(pelo==="flequillo")t.forma(si(cap,(x,y)=>y<17&&x>nx-2),PE,17);
  }
  if(pelo==="cresta"&&!R.sinPelo)t.forma(tronco(nx-2,5,15,9,7),PE,17);
  if(R.sinPelo&&R.escamas)for(let y=10;y<26;y+=2)for(let x=nx-8;x<nx+5;x+=3)t.oscurece(x+(y%4?1:0),y,1);
  if(barba==="corta")t.forma((x,y)=>y>cy+3&&y<fondo+1&&x>nx-1&&x<nx+pom-.5&&t.tonoEn(x,y)>=0&&!(y>my-1.5&&x>nx+pom-3)?[0,0,1]:null,PE,16);
  if(barba==="larga")t.forma((x,y)=>y>cy+3&&y<fondo+9&&!(y>my-1.5&&y<my+1.5&&x>nx+pom-3)&&x>nx-1+(y>fondo?(y-fondo)*.5:0)&&x<nx+pom-(y>fondo?(y-fondo)*.6:0)?[.3,0,.9]:null,PE,16);
  if(R.cuernos)t.forma(caps(nx-2,11,nx-7,4,2.4,1),CUERNO,18);
  return t}
 // ---- de frente
 t.forma(cara,PI,12);
 for(let y=8;y<34;y++)for(let x=18;x<46;x++){if(!cara(x+.5,y+.5))continue;const u=(x+.5-cx)/pom;let k=3;if(!cara(x+2.5,y+.5)||(y>cy&&!cara(x+.5,y+2.5)&&u>-.3))k=2;if(u<-.45&&u>-.8&&y>cy-3&&y<cy+3)k=4;t.pon(x,y,PI,k,12)}
 if(R.escamas){for(let y=11;y<fondo;y+=2)for(let x=22+(y%4?1:0);x<42;x+=3)t.oscurece(x,y,1);t.forma(elip(cx,fondo-5,5,4),PI,13,()=>.3);t.col(cx-2,fondo-6,"#3a2a20",14);t.col(cx+2,fondo-6,"#3a2a20",14)}
 // ojos
 for(const[e0,s]of[[26,1],[37,-1]]){const X=k=>e0+k*s;
  for(let k=0;k<3;k++)t.col(X(k),20,"#2a160e",13);t.col(X(-1),21,"#2a160e",13);if(fem)t.col(X(-1),20,"#2a160e",13);
  t.col(X(0),21,"#f4eee2",13);t.col(X(1),21,"#3a2414",13);t.col(X(2),21,"#ffffff",14);
  t.col(X(0),22,"#e4dacb",13);t.col(X(1),22,IRIS[1],13);t.col(X(2),22,IRIS[2],13);
  for(let k=-1;k<3;k++)t.col(X(k),18,k<1?"#5e3219":"#7a4422",13)}
 // nariz, boca, rubor
 const my=Math.round(fondo-3.6);
 if(!R.escamas){t.oscurece(32,my-3,1);t.oscurece(32,my-2,1);t.oscurece(31,my-2,1);
  if(R.nariz){t.forma(elip(cx,my-2.5,2.2,1.8),PI,13);t.oscurece(33,my-2,1)}
  const lab=fem?["#b8504a","#8a2e2e","#e08a80"]:["#b0584a","#8a3a32","#d8867a"];
  t.col(30,my,lab[0],13);t.col(31,my,lab[1],13);t.col(32,my,lab[1],13);t.col(33,my,lab[0],13);t.col(31,my+1,lab[2],13);t.col(32,my+1,lab[2],13);
  for(const bx of[24,38]){t.col(bx,my-2,"#f0a48c80"===0?"":"#eba08a",13);t.col(bx+1,my-2,"#eba08a",13)}}
 if(R.colmillos){for(const x of[29,34]){t.col(x,my,"#f5f0e0",14);t.col(x,my-1,"#f5f0e0",14)}}
 // pelo
 if(conPelo){
  const casq=elip(cx,17,pom+1.9,10.3),punta=u=>{const m=((u+20)%4.5)/4.5;return 2.8*(1-Math.abs(m-.5)*2)};
  const fl=pelo==="flequillo"?3:0;
  const corte=(x,y)=>{const u=x-cx,au=Math.abs(u);if(au>pom-1.2)return y<24-(au>pom?0:2);return y<13.2+fl+punta(u)+(u<-2?1:0)};
  t.forma(si(plano(casq,.7),corte),PE,15);
  for(let x=21;x<43;x++)for(let y=12;y<22;y++){const i=y*64+x;if(t.R[i]===PE&&t.R[i+64]===PI){t.oscurece(x,y+1,1);break}}
  for(let k=-3;k<=3;k++){const bx=cx+k*4.5-((cx+20)%4.5)+2.25;for(let y=9;y<17+fl;y++){const x=bx+(bx-cx)*(y-9)*.03;if(t.tonoEn(x,y)>=2)t.oscurece(x,y,1)}}
  for(let y=17;y<24;y++){t.oscurece(cx-pom+1,y,1);t.oscurece(cx+pom-1,y,1)}
  for(let x=23;x<33;x++){const y=10+Math.round(((x-28)**2)*.06);if(t.tonoEn(x,y)>=2&&(x%5))t.pon(x,y,PE,4,16)}
  if(pelo==="largo")for(const s of[-1,1])t.forma(tronco(cx+s*(pom+.5),18,42,5,4),PE,11);
  if(pelo==="melena")for(const s of[-1,1])t.forma(tronco(cx+s*(pom+.3),18,32,4.5,4),PE,11);
  if(pelo==="coleta"){t.forma(plano(caps(cx+pom+1.5,22,cx+pom+4.5,38,4.2,1.8),.8),PE,1);t.pon(cx+pom+2,28,ORO_R,3,2);t.pon(cx+pom+3,28,ORO_R,3,2);t.pon(cx+pom+4,28,ORO_R,2,2)}
  if(pelo==="trenza"){for(let i=0;i<6;i++)t.forma(elip(cx+pom+1.5-i*.1,24+i*2.6,2.4-i*.15,1.6),PE,16+i)}
  if(pelo==="mono")t.forma(elip(cx,7.5,4.2,3.4),PE,14);
  if(pelo==="rizado")for(let a=0;a<12;a++){const an=Math.PI*(1+a/11);t.forma(elip(cx+Math.cos(an)*(pom+1.5),16+Math.sin(an)*9.5,2.6,2.6),PE,14)}
 }
 if(pelo==="cresta"&&!R.sinPelo){t.forma(tronco(cx,4,15,5,5),PE,16);for(let y=10;y<22;y+=2)for(let x=24;x<40;x+=3)t.oscurece(x+(y%4?1:0),y,0)}
 if(pelo==="rapado"&&!R.sinPelo)for(let x=23;x<41;x++)for(let y=10;y<15;y++)if(t.tonoEn(x,y)>=0&&(x+y)%2)t.pon(x,y,PE,2,13);
 if(barba==="corta"){t.forma((x,y)=>{const w=anchoCara(tipo,y);return y>cy+2&&y<=fondo+.6&&w&&Math.abs(x-cx)<=w&&!(y>my-1.5&&y<my+1.5&&Math.abs(x-cx)<2.6)&&!(Math.abs(x-cx)<pom-2.5&&y<my-1.5)?[(x-cx)/12,.2,.9]:null},PE,15)}
 if(barba==="larga"){t.forma((x,y)=>{const w=y<=fondo?anchoCara(tipo,y):Math.max(0,anchoCara(tipo,fondo-1)+4-(y-fondo)*.7);return y>cy+2&&y<fondo+10&&w&&Math.abs(x-cx)<=w&&!(y>my-1.5&&y<my+1.5&&Math.abs(x-cx)<2.6)&&!(Math.abs(x-cx)<pom-2.5&&y<my-1.5)?[(x-cx)/12,.2,.9]:null},PE,15);for(let y=my+2;y<fondo+9;y+=2)for(const s of[-3,0,3])t.oscurece(cx+s+(y%4?1:0),y,1)}
 if(R.cuernos)for(const s of[-1,1])t.forma(caps(cx+s*5,11,cx+s*8,4,2.4,1),CUERNO,17);
 return t}

function dibujarPJ64(o,dir="abajo",paso=0){
 if(dir==="izq"){const d=dibujarPJ64(o,"der",paso);return{g:d.g.map(f=>f.slice().reverse())}}
 const t=new Lienzo(64,80),cx=31.5,R=RAZAS_ASPECTO[o.raza]||{},bajo=!!R.bajo,alt={baja:-1,media:0,alta:1}[o.altura||"media"]||0,lado=dir==="der",fem=o.genero==="femenino";
 const P={piel:rampa(PIEL[o.piel]||PIEL.media),pelo:rampa(PELO[o.peloColor]||PELO.negro),ropa:rampa(ROPA[o.ropa]||ROPA.azul)};
 const cuello=rampa(oscurecer(PIEL[o.piel]||PIEL.media,.9));
 const at=o.armadura||"tela",MAT={tela:P.ropa,cuero:CUERO,malla:ACERO,placas:ACERO2}[at]||P.ropa,manga=at==="cuero"?P.ropa:MAT;
 const pant=rampa(PANT[o.pantalon]||{tela:"#5a4632",cuero:"#4a3a2a",malla:"#5c636b",placas:"#6b737b"}[at]||"#5a4632");
 const capa=o.capa&&o.capa!=="no"?rampa(oscurecer(ROPA[o.capa]||ROPA.verde,.85)):null;
 const tw0={delgado:17,mediano:20,robusto:24}[o.complexion||"mediano"]+(R.ancho&&o.complexion!=="robusto"?4:0),tw=lado?Math.max(12,tw0-7):tw0;
 const bob=paso?1:0,suela=76,L=(bajo?15:21)+alt*2,Tt=(bajo?15:18)+alt*2,cad=suela-L-bob,hom=cad-Tt;
 const sw=paso===1?2:paso===2?-2:0, falda=o.piernas==="falda";
 const tipo=CARAS[o.rostro]?o.rostro:"ovalado",alto=CARAS[tipo][3];
 // ---- capa detrás
 if(capa&&dir==="abajo")t.forma(tronco(cx,hom+1,suela-6,tw+5,tw+9,0),capa,0,()=>-.3);
 if(capa&&lado)t.forma(tronco(cx-tw/2-1,hom+1,suela-7,6,9,0),capa,0,()=>-.3);
 // ---- cola (tiflin)
 if(R.cola){const PI=P.piel;if(dir==="abajo")t.forma(caps(cx+6,cad+2,cx+15,cad+5,1.6,1.2),PI,0);else if(lado)t.forma(caps(cx-4,cad+1,cx-14,cad+4,1.6,1.2),PI,0);t.forma(elip(dir==="abajo"?cx+16:lado?cx-15:cx+1,dir==="arriba"?cad+12:cad+4,2,1.6),PI,0)}
 // ---- escudo de canto (lado) o atrás
 if(lado)escudo64(t,o.escudo||"no",cx-tw/2-2,hom+8,1,true);
 // ---- arma a la espalda... en la vista de espaldas va en la mano izquierda (detrás del cuerpo)
 const hxL=cx-tw/2-2.5,hxR=cx+tw/2+2.5,hy=hom+19;
 if(dir==="arriba")arma64(t,o.arma,Math.round(hxL-1),Math.round(hy+sw),1);
 // ---- piernas y botas
 const pierna=(lx,arriba,piso,z,tono=0)=>{const ex=tono?()=>tono:null;
  t.forma(tronco(lx,cad,piso-9,7.5,6.5),falda?P.piel:pant,z,ex);
  t.forma(tronco(lx,piso-11,piso-1,8,8.5,-.05),BOTA,z+1,ex);t.forma(elip(lx+(lado?1.2:0),piso-1.5,lado?5:4.6,2.2),BOTA,z+1,ex);
  for(let x=lx-4;x<=lx+4+(lado?2:0);x++)t.pon(x,piso,BOTA,0,z+2);
  for(let x=lx-4;x<=lx+3;x++){t.aclara(x,piso-11,1);t.oscurece(x,piso-9,1)}
  if(dir!=="arriba"){t.oscurece(lx,piso-6,2);t.oscurece(lx-1,piso-5,1);t.oscurece(lx+1,piso-5,1);t.oscurece(lx,piso-4,2)}};
 if(lado){const a=paso===1?4:paso===2?-4:0;pierna(cx+a,0,suela-(a>0?1:0),2,-.35);pierna(cx-a,0,suela,3)}
 else{const sep=Math.max(4,tw*.22);pierna(cx-sep,0,suela-(paso===1?2:0),3);pierna(cx+sep,0,suela-(paso===2?2:0),3)}
 // ---- torso
 const largo={tela:5,cuero:3,malla:6,placas:2}[at]??4;
 const torso=(x,y)=>{if(y<hom||y>cad+largo)return null;let hw;const tt=y-hom;hw=tt<3?tw/2-(3-tt)*1.1:y<cad-6?tw/2-(tt-3)*.08:tw/2-1+(y-(cad-6))*.28;const u=(x-cx-(lado?1:0))/hw;if(Math.abs(u)>1)return null;return[u*.95,tt<3?-.5:-.08,Math.sqrt(1-u*u*.9)]};
 t.forma(torso,MAT,5,at==="malla"?(x,y)=>((x+y)%2?-.25:0):null);
 // faldón y pliegues
 if(at==="tela"||at==="malla")for(const f of[-6,-2,2,6])for(let y=cad-2;y<cad+largo;y++){if(lado&&Math.abs(f)>3)continue;const x=cx+f*(tw/20)+((y-cad+2)>>2)*Math.sign(f);t.oscurece(x,y,1);if(y<cad+largo-2)t.aclara(x-1,y,1)}
 if(at==="tela"){for(let x=cx-tw/2-3;x<cx+tw/2+3;x++){const y=cad+largo-1+(Math.abs(x-cx)>tw/2-2?1:0);if(t.tonoEn(x,y)>=0)t.pon(x,y,ORO_R,t.tonoEn(x,y)>=3?3:2,5)}}
 if(at==="malla"&&dir!=="arriba"&&!lado)t.forma((x,y)=>y>=hom+3&&y<=cad+largo-1&&Math.abs(x-cx)<=4?[ (x-cx)/6,0,.9]:null,P.ropa,6);  // sobreveste
 if(at==="malla"&&lado)t.forma((x,y)=>y>=hom+3&&y<=cad+largo-1&&Math.abs(x-cx-1)<=3?[0,0,1]:null,P.ropa,6);
 if(at==="cuero"&&dir!=="arriba"){for(let y=hom+3;y<cad-2;y+=2){t.oscurece(cx-3+(lado?2:0),y,1);if(!lado)t.oscurece(cx+3,y,1)}}
 if(at==="placas"){for(const yy of[cad-6,cad-2])for(let x=cx-tw/2;x<cx+tw/2+1;x++)t.oscurece(x,yy,1);if(dir==="abajo")t.forma(elip(cx-4,hom+6,3,2.4),ACERO2,6,()=>.6)}
 // cinturón
 if(at!=="placas"){const by=cad-7;t.forma((x,y)=>y>=by&&y<=by+2?torso(x,y):null,CINTO,9);
  if(dir==="abajo"){for(let x=cx-2.5;x<=cx+2.5;x++)for(let y=by-1;y<=by+3;y++){const b=x<cx-2||x>cx+2||y===by-1||y===by+3;t.pon(x,y,ORO_R,b?(x<cx||y<by+1?4:2):0,10)}t.pon(cx-.5,by+1,CINTO,1,10);t.pon(cx+.5,by+1,ORO_R,3,10)}}
 // cuello y escote
 if(dir!=="arriba"){t.forma(tronco(cx+(lado?1:0),hom-5,hom+1,6,7),cuello,4);
  if(dir==="abajo"&&at!=="placas"){for(let y=hom;y<hom+6;y++){const hw=Math.max(0,3-(y-hom)*.6);for(let x=Math.round(cx-hw);x<=Math.round(cx+hw);x++)t.pon(x,y,P.piel,y>hom+3?2:3,8)}
   const rib=at==="tela"?ORO_R:at==="cuero"?P.ropa:P.ropa;for(let y=hom;y<hom+6;y++){const hw=Math.max(0,3-(y-hom)*.6)+1;t.pon(Math.round(cx-hw),y,rib,3,8);t.pon(Math.round(cx+hw),y,rib,2,8)}}}
 else t.forma(tronco(cx,hom-5,hom+1,6,7),cuello,4);
 // ---- brazos y manos
 const mano=(x,y,z)=>{t.forma(plano(elip(x,y,3.2,3.3),.7),o.arma==="no"?rampa("#e8e2d0"):P.piel,z);t.oscurece(x-1,y+1.5,1)};
 if(lado){t.forma(caps(cx+1,hom+4,cx+1+sw*1.5,hom+15,3.4,3),manga,7);mano(cx+1+sw*1.7,hom+18.5,8)}
 else{for(const[s,d]of[[-1,sw],[1,-sw]]){const ax=cx+s*(tw/2+1);t.forma(caps(ax,hom+4,ax+s*.5,hom+15+d*.5,3.4,3.2),manga,6);if(at==="tela")for(let x=ax-4;x<=ax+4;x++)if(t.tonoEn(x,hom+15+d*.5)>=0)t.pon(x,hom+16+d*.5,ORO_R,2,7);mano(ax+s*1.5,hom+19.5+d*.5,7)}
  if(at==="placas")for(const s of[-1,1])t.forma(elip(cx+s*(tw/2+.5),hom+3,5,4),ACERO2,8)}
 // ---- cabeza (pegada encima)
 const oy=Math.round(hom-13.5-alto);
 t.pega(cabeza64(o,dir,P),0,oy,0);
 // ---- equipo delante
 if(dir==="abajo"){escudo64(t,o.escudo||"no",Math.round(hxL-2),hom+11-sw,20);arma64(t,o.arma,Math.round(hxR),Math.round(hy-sw),19)}
 if(dir==="arriba")escudo64(t,o.escudo||"no",Math.round(hxR-3),hom+9+sw,0,false,true); // detrás del cuerpo, enseñando el reverso
 if(lado)arma64(t,o.arma,Math.round(cx+sw*1.7),Math.round(hom+18.5),9);
 // el puño se cierra por encima del mango
 if(o.arma!=="no"){if(dir==="abajo")mano(cx+(tw/2+1)-1.5*1,hom+19.5-sw*.5,30);else if(lado)mano(cx+1+sw*1.7,hom+18.5,30)}
 return t.contorno()}
function vestir(o){const[a,w,e]=EQUIPO_CLASE[o.clase]||["tela","no","no"];return{capa:"no",armadura:a,arma:w,escudo:e,...o}}
// Convierte la grilla en un lienzo (se guarda en caché).
const _cacheSpr=new Map();
// Pasa la grilla a lienzo con ImageData (mucho más rápido que un fillRect por píxel).
const _rgb={};function _col(c){let v=_rgb[c];if(v)return v;if(c[0]==="#"){const h=c.length===4?c.replace(/^#(.)(.)(.)$/,"#$1$1$2$2$3$3"):c;v=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),h.length>7?parseInt(h.slice(7,9),16):255]}else{const k=document.createElement("canvas").getContext("2d");k.fillStyle=c;k.fillRect(0,0,1,1);v=[...k.getImageData(0,0,1,1).data]}return _rgb[c]=v}
function lienzoDe(grid){const w=grid[0].length,h=grid.length,c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d"),im=x.createImageData(w,h),d=im.data;
 for(let y=0;y<h;y++){const f=grid[y];for(let i=0;i<w;i++){const col=f[i];if(!col)continue;const v=_col(col),o=(y*w+i)*4;d[o]=v[0];d[o+1]=v[1];d[o+2]=v[2];d[o+3]=v[3]}}
 x.putImageData(im,0,0);return c}
// Amplía x2 sin suavizar (arte viejo de 32 px mientras se redibuja).
function doble(src){const c=document.createElement("canvas");c.width=src.width*2;c.height=src.height*2;const x=c.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(src,0,0,c.width,c.height);return c}
// El jugador nunca se ve dibujado por código: si a su aspecto le falta algo, se completa con lo más parecido que tenga dibujo; si los dibujos aún están bajando, no se ve nada hasta que llegan.
let _sinFigura=null;
const PELOS_PNG=["corto","largo","melena","coleta","trenza","mono","rizado","flequillo","cresta","rapado"];
const aspectoCompleto=o=>({...o,raza:RAZAS_ASPECTO[o.raza]?o.raza:"humano",rostro:"ovalado",pelo:PELOS_PNG.includes(o.pelo)?o.pelo:"corto",barba:["corta","larga"].includes(o.barba)&&o.genero!=="femenino"?o.barba:"no"});
function spritePJ(o,dir,paso,anim){const hayPNG=typeof spriteExt==="function",ext=hayPNG&&spriteExt(o,dir,paso,anim);if(ext)return ext;
 if(hayPNG&&o&&!o.arte){const e=spriteExt(aspectoCompleto(o),dir,paso,anim);if(e)return e;if(!_sinFigura){_sinFigura=document.createElement("canvas");_sinFigura.width=64;_sinFigura.height=80}return _sinFigura}
 const k=JSON.stringify(o)+dir+paso;let c=_cacheSpr.get(k);if(!c){c=lienzoDe(dibujarPJ64(o,dir,paso).g);_cacheSpr.set(k,c)}return c}
if(typeof module!=="undefined")module.exports={dibujarPJ64,vestir,PIEL,PELO,ROPA,PANT,RAZAS_ASPECTO,EQUIPO_CLASE,oscurecer};
