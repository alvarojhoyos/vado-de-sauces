// Personajes por capas, 32x40 px. dir: abajo | arriba | der | izq. paso: 0 quieto, 1 y 2 caminando.
const SW=32,SH=40;
const PIEL={clara:"#f2c9a0",media:"#d9a273",morena:"#9c6b45",oscura:"#6b4630",verde:"#7fa356",gris:"#8e9a8c",roja:"#c4524a",lila:"#9a6fb0",bronce:"#b8834a",azul:"#4f7fb3"};
const PELO={negro:"#2a2120",castano:"#6b4226",rubio:"#e0bf5a",pelirrojo:"#b5482a",blanco:"#e8e6e0",plata:"#b9c2cc"};
const PANT={marron:"#5a4632",negro:"#2e2a28",gris:"#5c636b",azul:"#36466e",verde:"#3a5a3a",ocre:"#8a6a2a",blanco:"#cfc8b4"};
const ROPA={azul:"#4f63b8",rojo:"#a8362f",verde:"#3e7a45",morado:"#6a4c9c",ocre:"#b88a2e",negro:"#33302e",gris:"#7a7f86",blanco:"#e8e2d0",marron:"#7a5233"};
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
// Arma vertical en la mano (hx,hy). Igual en todas las vistas.
function arma(r,p,tipo,hx,hy){
  if(tipo==="espada"){r(hx,hy-12,1,11,MET);r(hx+1,hy-12,1,11,METS);p(hx,hy-13,MET);r(hx-2,hy-1,6,1,ORO);r(hx,hy,2,2,MAD);p(hx,hy+2,ORO)}
  if(tipo==="hacha"){r(hx,hy-10,1,13,MAD);r(hx+1,hy-11,3,5,MET);r(hx+3,hy-12,1,7,METS);r(hx-2,hy-10,2,3,METS)}
  if(tipo==="maza"){r(hx,hy-7,1,10,MAD);r(hx-1,hy-11,4,4,METS);r(hx,hy-10,2,2,MET);p(hx-2,hy-9,METS);p(hx+3,hy-9,METS);p(hx,hy-12,METS)}
  if(tipo==="lanza"){r(hx,hy-17,1,24,MAD);p(hx,hy-18,MET);r(hx-1,hy-21,3,3,MET);p(hx,hy-22,MET);r(hx-1,hy-17,3,1,"#a8362f")}
  if(tipo==="arco"){for(let y=-10;y<=6;y++){const x=Math.round(3-Math.sqrt(Math.max(0,64-(y+2)*(y+2)))*.45);p(hx+x+2,hy+y,MAD)}for(let y=-9;y<=5;y++)p(hx-1,hy+y,"#e8e6e0")}
  if(tipo==="baculo"){r(hx,hy-15,1,22,MAD);r(hx-1,hy-18,3,3,"#7fd3ff");p(hx,hy-17,"#ffffff");p(hx-1,hy-15,MAD);p(hx+1,hy-15,MAD)}
  if(tipo==="daga"){r(hx,hy-5,1,4,MET);p(hx+1,hy-4,METS);r(hx-1,hy-1,3,1,ORO);r(hx,hy,1,2,MAD)}
}
function escudo(r,p,tipo,sx,sy,deCanto){
  if(deCanto){if(tipo!=="no"){r(sx,sy-1,2,tipo==="cometa"?10:8,tipo==="cometa"?"#cfd6dd":"#8a5a32");r(sx+2,sy-1,1,tipo==="cometa"?10:8,METS)}return}
  if(tipo==="redondo"){for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const d=Math.hypot(x,y);if(d<=4.4)p(sx+x,sy+y+2,d>3.4?"#9aa3ad":((x+y)%3?"#8a5a32":"#6e4524"))}p(sx,sy+2,"#d9d4c4")}
  if(tipo==="cometa"){for(let y=0;y<11;y++){const w=y<6?4:Math.max(0,10-y);for(let x=-w;x<=w;x++)p(sx+x,sy-2+y,Math.abs(x)===w?"#6b737b":(Math.abs(x)<2&&y<8?"#a8362f":"#cfd6dd"))}}
}
function dibujarPJ(o,dir="abajo",paso=0){
  if(dir==="izq")return dibujarPJ(o,"der",paso).map(f=>f.slice().reverse());
  const g=Array.from({length:SH},()=>Array(SW).fill(null));
  const R=RAZAS_ASPECTO[o.raza]||{},bajo=!!R.bajo;
  const alt={baja:-1,media:0,alta:1}[o.altura||"media"];
  const tw0={delgado:8,mediano:10,robusto:12}[o.complexion||"mediano"]+(R.ancho&&o.complexion!=="robusto"?2:0);
  const lado=dir==="der", tw=lado?Math.max(6,tw0-3):tw0;
  const tH=(bajo?6:8)+alt, lH=(bajo?5:7)+alt, hH=(o.rostro==="ovalado"||o.rostro==="alargado")?9:8;
  const bob=paso?1:0;
  const hT=36-(lH+tH+hH)+1-bob, tT=hT+hH+1, lT=tT+tH, cx=16, L=cx-Math.floor(tw/2), Rr=L+tw;
  const p=(x,y,c)=>{if(x>=0&&y>=0&&x<SW&&y<SH&&c)g[y][x]=c};
  const r=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)p(x+i,y+j,c)};
  const piel=PIEL[o.piel]||PIEL.media,pielS=oscurecer(piel,.8),pelo=PELO[o.peloColor]||PELO.negro,peloS=oscurecer(pelo,.75);
  const tela=ROPA[o.ropa]||ROPA.azul,telaS=oscurecer(tela,.7);
  const A={tela:[tela,telaS,tela,"#5a4632"],cuero:["#8a5a32","#6e4524","#8a5a32","#4a3a2a"],malla:["#9aa3ad","#7c858f","#9aa3ad","#5c636b"],placas:["#cfd6dd","#8f99a3","#b4bdc6","#6b737b"]}[o.armadura||"tela"];
  const capa=o.capa&&o.capa!=="no"?ROPA[o.capa]:null;
  const conPelo=!R.sinPelo&&o.pelo!=="rapado"&&o.pelo!=="cresta",fem=o.genero==="femenino";
  const barba=o.barba&&o.barba!=="no"?o.barba:(R.barba&&!fem?"larga":"no");
  const legC=PANT[o.pantalon]||A[3];
  const aw=tw0>=12?3:2;
  // --- detrás del cuerpo
  if(dir==="abajo"&&capa){r(L-1,tT,tw+2,tH+lH-1,oscurecer(capa,.8));r(L-2,tT+2,tw+4,tH+lH-3,oscurecer(capa,.7))}
  if(dir==="abajo"&&R.cola){for(let i=0;i<6;i++)p(Rr+i,lT+2+(i>3?-1:0),piel);p(Rr+6,lT,piel)}
  if(lado&&capa)r(L-2,tT,3,tH+lH-2,oscurecer(capa,.7));
  if(lado&&R.cola)for(let i=0;i<6;i++)p(L-1-i,lT+1+(i>3?-1:0),piel);
  if(lado)escudo(r,p,o.escudo||"no",L-3,tT+1,true);
  if(dir==="arriba")arma(r,p,o.arma,L-aw,tT+tH);
  // --- piernas (paso alterna cuál se levanta)
  if(lado){
    const a=paso===1?2:paso===2?-2:0;
    r(cx-2+a,lT,3,lH,oscurecer(legC,.85));r(cx-2-a,lT,3,lH,legC);if(o.piernas==="falda")r(cx-3,lT,6,Math.ceil(lH/2)+1,legC);
    r(cx-2-a,lT+lH-2,3,2,"#3b2616");r(cx-2-a,lT+lH-1,4,1,"#2a1b10");r(cx-2+a,lT+lH-2,3,2,"#2f1f12");r(cx-2+a,lT+lH-1,4,1,"#2a1b10");
  }else{
    const lw=tw>=12?4:3, lx1=cx-1-lw, lx2=cx+1;
    [[lx1,paso===1],[lx2,paso===2]].forEach(([lx,up])=>{const h=lH-(up?1:0);r(lx,lT,lw,h,o.piernas==="falda"?piel:legC);r(lx,lT+h-2,lw,2,"#3b2616");r(lx-(lx===lx1?1:0),lT+h-1,lw+1,1,"#2a1b10")});
    if(o.piernas==="falda"){r(L,lT,tw,Math.ceil(lH/2)+1,legC);r(L-1,lT+2,tw+2,2,legC);r(L-1,lT+3,tw+2,1,oscurecer(legC,.75))}
  }
  // --- torso
  r(L,tT,tw,tH,A[0]);r(L,tT+tH-1,tw,1,A[1]);
  const at=o.armadura;
  if(at==="tela"){if(dir!=="arriba"&&!lado)r(cx-1,tT,2,tH,oscurecer(tela,1.25));r(L,tT+tH-2,tw,1,ORO)}
  if(at==="cuero"){r(L,tT+tH-3,tw,1,"#3b2616");if(dir==="abajo"){p(cx,tT+tH-3,"#d9b04a");r(L+2,tT+1,2,3,"#9c6a3e")}}
  if(at==="malla")for(let y=tT;y<tT+tH-1;y++)for(let x=L;x<Rr;x++)if((x+y)%2)p(x,y,A[1]);
  if(at==="placas"){r(L,tT+tH-3,tw,1,A[1]);if(dir==="abajo")r(L+1,tT+1,3,3,"#eef3f7");if(!lado){r(L-2,tT-1,3,3,A[0]);r(Rr-1,tT-1,3,3,A[0])}}
  if(dir==="arriba"&&capa){r(L-1,tT,tw+2,tH+lH-2,oscurecer(capa,.85));r(L,tT+tH+lH-3,tw,1,oscurecer(capa,.65))}
  if(dir==="arriba"&&R.cola){for(let i=0;i<5;i++)p(cx+i,lT+lH-2-(i>2?1:0),piel)}
  // --- brazos y manos (se balancean al caminar)
  const sw=paso===1?1:paso===2?-1:0;
  if(lado){r(cx-1+sw,tT+1,3,tH-1,oscurecer(A[2],.9));r(cx-1+sw,tT+tH,3,2,piel)}
  else{r(L-aw,tT+1+sw,aw,tH-1,A[2]);r(Rr,tT+1-sw,aw,tH-1,A[2]);r(L-aw,tT+tH+sw,aw,2,piel);r(Rr,tT+tH-sw,aw,2,piel)}
  if(o.arma==="no"){if(lado)r(cx-1+sw,tT+tH,3,2,"#e8e2d0");else{r(L-aw,tT+tH+sw,aw,2,"#e8e2d0");r(Rr,tT+tH-sw,aw,2,"#e8e2d0")}}
  // --- cabeza
  const f=ROSTRO[o.rostro||"cuadrado"];
  if(lado){
    const hx=cx-3;
    for(let y=0;y<hH;y++)for(let x=0;x<7;x++)if(f(Math.min(7,x+(x>3?1:0)),y))p(hx+x,hT+y,y===hH-1?pielS:piel);
    p(hx+7,hT+4,piel);p(hx+7,hT+5,pielS); // nariz
    p(hx+5,hT+3,"#1c1a24");p(hx+5,hT+2,"#ffffff");
    if(!R.escamas)p(hx+6,hT+hH-2,oscurecer(piel,.6));
    if(R.escamas){r(hx+4,hT+5,4,3,oscurecer(piel,1.1));p(hx+7,hT+5,"#3a2a20");for(let y=hT;y<hT+hH;y+=2)p(hx+1+(y%4?1:0),y,pielS)}
    if(R.colmillos){p(hx+6,hT+hH-3,"#f5f0e0");p(hx+6,hT+hH-2,"#f5f0e0")}
    if(R.nariz){p(hx+7,hT+4,oscurecer(piel,.9));p(hx+8,hT+5,oscurecer(piel,.9))}
    // oreja
    if(R.orejas){for(let i=0;i<R.orejas;i++)p(hx+2-i,hT+3-i,piel);p(hx+2,hT+4,pielS)}else{p(hx+2,hT+3,pielS);p(hx+2,hT+4,pielS)}
    if(conPelo){
      r(hx,hT-1,7,2,pelo);r(hx-1,hT,3,4,pelo);r(hx+1,hT-2,5,1,pelo);r(hx,hT,1,hH-2,peloS);
      if(o.pelo==="largo"){r(hx-1,hT,2,hH+2,pelo);r(hx-2,hT+3,1,6,peloS)}
      if(o.pelo==="coleta"){r(hx-2,hT+1,2,2,peloS);r(hx-3,hT+3,2,6,pelo)}
      if(o.pelo==="rizado")for(let x=hx-1;x<hx+7;x+=2){p(x,hT-2,pelo);p(x+1,hT-1,peloS)}
      if(o.pelo==="melena")r(hx-1,hT,2,hH,pelo);
      if(o.pelo==="trenza")for(let i=0;i<8;i++)p(hx-2+(i%2),hT+3+i,i%2?peloS:pelo);
      if(o.pelo==="mono"){r(hx+1,hT-4,3,2,pelo);p(hx+2,hT-5,peloS)}
      if(o.pelo==="flequillo")r(hx+2,hT,4,2,pelo);
    }else if(R.sinPelo)r(hx+1,hT-1,4,1,pielS);
    if(o.pelo==="cresta"&&!R.sinPelo){r(hx,hT-3,6,2,pelo);r(hx+1,hT-1,4,1,peloS)}
    if(fem)p(hx+6,hT+2,"#1c1a24");
    if(barba==="corta")r(hx+3,hT+hH-3,4,2,pelo);
    if(barba==="larga"){const by=hT+hH-3;r(hx+3,by,5,3,pelo);r(hx+3,by+3,4,3,pelo);r(hx+4,by+6,2,2,peloS)}
    if(R.cuernos){p(hx+3,hT-1,"#3a2a2a");p(hx+2,hT-2,"#3a2a2a");p(hx+1,hT-3,"#5a4444")}
    if(R.escamas){p(hx+1,hT-1,"#e8dcc0");p(hx,hT-2,"#e8dcc0")}
    r(cx-1,hT+hH,2,1,pielS);
  }else{
    for(let y=0;y<hH;y++)for(let x=0;x<8;x++)if(f(x,y))p(cx-4+x,hT+y,(y===hH-1)?pielS:piel);
    r(cx-1,hT+hH,2,1,pielS);
    const ey=hT+3;
    if(dir==="abajo"){
      if(R.escamas){for(let y=hT;y<hT+hH;y+=2)for(let x=cx-4+(y%4?1:0);x<cx+4;x+=3)if(f(x-cx+4,y-hT))p(x,y,pielS);r(cx-3,hT+5,6,3,oscurecer(piel,1.1));p(cx-2,hT+6,"#3a2a20");p(cx+1,hT+6,"#3a2a20")}
      p(cx-2,ey,"#1c1a24");p(cx+1,ey,"#1c1a24");p(cx-2,ey-1,"#ffffff");p(cx+1,ey-1,"#ffffff");
      if(!R.escamas)r(cx-1,hT+hH-2,2,1,fem?"#a8444e":oscurecer(piel,.6));
      if(fem){p(cx-3,ey-1,"#1c1a24");p(cx+2,ey-1,"#1c1a24")}
      if(R.nariz)r(cx-1,ey+1,2,2,oscurecer(piel,.9));
      if(R.colmillos){const my=hT+hH-2;p(cx-2,my,"#f5f0e0");p(cx+1,my,"#f5f0e0");p(cx-2,my-1,"#f5f0e0");p(cx+1,my-1,"#f5f0e0")}
    }else if(R.escamas){for(let y=hT;y<hT+hH;y+=2)for(let x=cx-4+(y%4?1:0);x<cx+4;x+=3)p(x,y,pielS)}
    if(R.orejas){for(let i=0;i<R.orejas;i++){p(cx-5-i,ey-i,piel);p(cx+4+i,ey-i,piel)}p(cx-5,ey+1,pielS);p(cx+4,ey+1,pielS)}
    else{p(cx-5,ey,piel);p(cx+4,ey,piel);p(cx-5,ey+1,pielS);p(cx+4,ey+1,pielS)}
    if(conPelo){
      r(cx-4,hT-1,8,2,pelo);r(cx-5,hT,1,3,pelo);r(cx+4,hT,1,3,pelo);r(cx-3,hT-2,6,1,pelo);r(cx-4,hT+1,3,1,peloS);
      if(dir==="arriba"){r(cx-4,hT,8,hH-1,pelo);r(cx-4,hT+hH-2,8,1,peloS)}
      if(o.pelo==="largo"){r(cx-5,hT,1,hH+1,pelo);r(cx+4,hT,1,hH+1,pelo);r(cx-6,hT+3,1,6,peloS);r(cx+5,hT+3,1,6,peloS);if(dir==="arriba")r(cx-4,hT+hH-1,8,4,pelo)}
      if(o.pelo==="coleta"){if(dir==="arriba"){r(cx-1,hT+hH-1,2,6,peloS)}else{r(cx+4,hT+1,2,2,peloS);r(cx+5,hT+3,2,6,pelo)}}
      if(o.pelo==="rizado"){for(let x=cx-5;x<cx+5;x+=2){p(x,hT-2,pelo);p(x+1,hT-1,peloS)}p(cx-6,hT+1,pelo);p(cx+5,hT+1,pelo)}
      if(o.pelo==="melena"){r(cx-5,hT,1,hH-1,pelo);r(cx+4,hT,1,hH-1,pelo);r(cx-6,hT+3,1,3,peloS);r(cx+5,hT+3,1,3,peloS);if(dir==="arriba")r(cx-4,hT+hH-1,8,2,pelo)}
      if(o.pelo==="trenza"){if(dir==="arriba")for(let i=0;i<8;i++)p(cx-1+(i%2),hT+hH-1+i,i%2?peloS:pelo);else{r(cx+4,hT+1,1,4,pelo);for(let i=0;i<7;i++)p(cx+4+(i%2),hT+hH-1+i,i%2?peloS:pelo)}}
      if(o.pelo==="mono"){r(cx-2,hT-4,4,2,pelo);r(cx-1,hT-5,2,1,peloS)}
      if(o.pelo==="flequillo"&&dir!=="arriba"){r(cx-4,hT,8,2,pelo);r(cx-3,hT+2,2,1,peloS);r(cx+1,hT+2,2,1,peloS)}
    }
    if(o.pelo==="cresta"&&!R.sinPelo){r(cx-1,hT-3,2,4,pelo);if(dir==="arriba")r(cx-1,hT,2,hH-2,peloS)}
    if(R.sinPelo)r(cx-3,hT-1,6,1,pielS);
    if(barba==="corta"&&dir==="abajo"){r(cx-4,hT+hH-3,1,3,pelo);r(cx+3,hT+hH-3,1,3,pelo);r(cx-3,hT+hH-1,6,2,pelo);r(cx-1,hT+hH-2,2,1,oscurecer(piel,.6))}
    if(barba==="larga"&&dir==="abajo"){const by=hT+hH-3;r(cx-4,by,8,3,pelo);r(cx-3,by+3,6,3,pelo);r(cx-2,by+6,4,2,peloS);r(cx-1,by,2,1,oscurecer(piel,.6))}
    if(R.cuernos){p(cx-4,hT-1,"#3a2a2a");p(cx-5,hT-2,"#3a2a2a");p(cx-5,hT-3,"#5a4444");p(cx+3,hT-1,"#3a2a2a");p(cx+4,hT-2,"#3a2a2a");p(cx+4,hT-3,"#5a4444")}
    if(R.escamas){p(cx-4,hT-1,"#e8dcc0");p(cx+3,hT-1,"#e8dcc0");p(cx-5,hT-2,"#e8dcc0");p(cx+4,hT-2,"#e8dcc0")}
  }
  // --- equipo delante
  if(dir==="abajo"){escudo(r,p,o.escudo||"no",Math.max(6,L-aw-2),tT+2+sw);arma(r,p,o.arma,Rr+aw-1,tT+tH-sw)}
  if(dir==="arriba")escudo(r,p,o.escudo||"no",Math.min(25,Rr+aw+1),tT+2-sw);
  if(lado)arma(r,p,o.arma,cx+5+sw,tT+tH);
  // contorno oscuro
  const out=g.map(f=>f.slice());
  for(let y=0;y<SH;y++)for(let x=0;x<SW;x++)if(!g[y][x]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>g[y+b]&&g[y+b][x+a]))out[y][x]="#1a1410";
  return out;
}
function vestir(o){const[a,w,e]=EQUIPO_CLASE[o.clase]||["tela","no","no"];return{capa:"no",armadura:a,arma:w,escudo:e,...o}}
// Convierte la grilla en un lienzo (se guarda en caché).
const _cacheSpr=new Map();
// Pasa la grilla a lienzo con ImageData (mucho más rápido que un fillRect por píxel).
const _rgb={};function _col(c){let v=_rgb[c];if(v)return v;if(c[0]==="#"){const h=c.length===4?c.replace(/^#(.)(.)(.)$/,"#$1$1$2$2$3$3"):c;v=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),h.length>7?parseInt(h.slice(7,9),16):255]}else{const k=document.createElement("canvas").getContext("2d");k.fillStyle=c;k.fillRect(0,0,1,1);v=[...k.getImageData(0,0,1,1).data]}return _rgb[c]=v}
function lienzoDe(grid){const w=grid[0].length,h=grid.length,c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d"),im=x.createImageData(w,h),d=im.data;
 for(let y=0;y<h;y++){const f=grid[y];for(let i=0;i<w;i++){const col=f[i];if(!col)continue;const v=_col(col),o=(y*w+i)*4;d[o]=v[0];d[o+1]=v[1];d[o+2]=v[2];d[o+3]=v[3]}}
 x.putImageData(im,0,0);return c}
function spritePJ(o,dir,paso){const k=JSON.stringify(o)+dir+paso;let c=_cacheSpr.get(k);if(!c){c=lienzoDe(dibujarPJ(o,dir,paso));_cacheSpr.set(k,c)}return c}
if(typeof module!=="undefined")module.exports={dibujarPJ,vestir,PIEL,PELO,ROPA,PANT,RAZAS_ASPECTO,EQUIPO_CLASE,oscurecer};
