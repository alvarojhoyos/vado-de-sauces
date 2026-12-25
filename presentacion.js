// Presentación del mundo: se ve al empezar una partida nueva, antes del rito. Guion de Alvaro (25-12-2026).
// Usa las clases de la cinemática del rito (.cine, .cine-saltar, .cine-ok), así el mando la maneja igual: A avanza y B la salta.
const PRESENTACION={
 textos:[
  "Este es el mundo de <b>Eredia</b>.",
  "Y este es <b>Ardenvar</b>, el continente donde empieza tu vida.",
  "Aquí cada aldea, cada pueblo y cada ciudad se levantó alrededor de un sauce.",
  "A lo largo de la historia, los sauces han dado a los seres vivos rasgos y habilidades especiales.",
  "El continente, con todo lo que ofrece, está a tu disposición para vivir aventuras.",
  "El mundo espera a que escribas tu historia.",
  "Pero no te va a esperar para siempre..."],
 // Aldeas, ciudades y pueblos del mapa global aprobado (T42), en píxeles del mapa de 1536x1024.
 sauces:[[700,655],[1000,830],[200,560],[120,740],[330,860],[1380,720],[620,485],[835,600],[118,600],[1085,605],[255,770],[790,535],[1350,432],[860,858],[560,600],[870,620],[760,760],[950,560],[1150,850],[920,730],[420,610],[140,665],[330,700],[500,875],[660,890],[1240,790],[280,480],[1445,610]],
 // Encuadres del mapa [x, y, ancho, alto] de cada texto; el último es la silueta.
 vistas:[[0,0,1536,1024],[30,330,1480,660],[250,400,1050,560],[560,550,320,230],[30,330,1480,660],[0,0,1536,1024]]
};

// Quien la llama detiene el juego (bloqueo) antes; el rito, que viene en fin(), lo suelta.
function presentacion(sauce,fin){
 const P=PRESENTACION,ult=P.textos.length-1;
 const cap=document.createElement("div");cap.className="cine presenta";cap.innerHTML=`<canvas></canvas><div class="cine-txt"></div><button class="sec cine-saltar">Saltar</button><button class="cine-sig">Siguiente ▸</button>`;document.body.append(cap);
 const cv2=cap.querySelector("canvas"),x=cv2.getContext("2d"),txt=cap.querySelector(".cine-txt"),sig=cap.querySelector(".cine-sig");
 const img=src=>{const i=new Image();i.src=src;return i},lista=i=>i.complete&&i.naturalWidth>0;
 const mapaM=img("arte/intro/mapamundi.jpg"),criatura=img("arte/intro/criatura.png");
 let paso=0,t=0,antes=performance.now(),vivo=true,vista=P.vistas[0].slice();
 const poner=()=>{txt.innerHTML=`<p class="cine-f">${P.textos[paso]}</p>${paso===ult?`<button class="cine-ok">Ir al rito</button>`:""}`;sig.hidden=paso===ult;t=0;txt.classList.remove("ver");void txt.offsetWidth;txt.classList.add("ver")};
 const soltar=()=>{vivo=false;removeEventListener("keydown",tecla,true)};
 // Se quita de golpe: el rito aparece en el mismo instante y no se ve el mapa del juego entre los dos.
 const cerrar=()=>{if(!vivo)return;soltar();cap.remove();fin()};
 const avanzar=()=>{if(paso<ult&&t>.4){paso++;poner()}};
 const tecla=e=>{if(!cap.isConnected)return soltar();if(!["ArrowRight","Enter"," ","Escape"].includes(e.key))return;e.preventDefault();e.stopPropagation();if(e.repeat)return;
  if(e.key==="Escape"||(paso===ult&&t>.4))cerrar();else avanzar()};
 addEventListener("keydown",tecla,true);
 cap.querySelector(".cine-saltar").onclick=e=>{e.stopPropagation();cerrar()};
 cap.addEventListener("click",e=>{if(e.target.classList.contains("cine-ok"))cerrar();else if(!e.target.closest(".cine-saltar"))avanzar()});

 function dibujarMapa(W,H,dt){
  const meta=P.vistas[paso],k=Math.min(1,dt*2.2);vista=vista.map((v,i)=>v+(meta[i]-v)*k);
  const[vx,vy,vw,vh]=vista,alto=H*.76,s=Math.min(W/vw,alto/vh),ox=W/2-(vx+vw/2)*s,oy=alto/2-(vy+vh/2)*s;
  if(lista(mapaM)){x.imageSmoothingEnabled=true;x.drawImage(mapaM,ox,oy,1536*s,1024*s);x.imageSmoothingEnabled=false}
  if(paso===2||paso===3){const n=paso===2?Math.floor(t*14):P.sauces.length;
   P.sauces.slice(0,n).forEach(([px,py],i)=>{const cx=ox+px*s,cy=oy+py*s,r=(9+2*Math.sin(t*3+i))*Math.max(1,s),g=x.createRadialGradient(cx,cy,0,cx,cy,r*2);
    g.addColorStop(0,"#eaffb0");g.addColorStop(.35,"#8ad860aa");g.addColorStop(1,"transparent");x.fillStyle=g;x.fillRect(cx-r*2,cy-r*2,r*4,r*4)})}
  if(paso===3){const l=Math.min(W*.5,H*.55),cx=W/2,cy=alto/2,a=Math.min(1,t/1.2);x.globalAlpha=a*.75;x.fillStyle="#05070d";x.fillRect(0,0,W,H);x.globalAlpha=a;
   x.drawImage(sauce,cx-l/2,cy-l/2,l,l);
   for(let i=0;i<40;i++){const f=(t*.18+i*.137)%1,an=i*2.4;x.fillStyle="#d8ff9a";x.globalAlpha=a*(1-f);x.fillRect(cx+Math.cos(an)*f*l*.75,cy+Math.sin(an)*f*l*.55,3,3)}
   x.globalAlpha=1}
 }

 // Silueta de la criatura: una masa sin rasgos (el canon no define su aspecto) que bebe la luz de la tierra.
 // Si existe arte/intro/criatura.png, se usa ese dibujo en lugar de la masa.
 function dibujarCriatura(W,H){
  const suelo=H*.66,cx=W/2,a=Math.min(1,t/2.5),R=Math.min(W*.3,H*.3);
  const g=x.createLinearGradient(0,0,0,suelo);g.addColorStop(0,"#0a0610");g.addColorStop(1,"#4a1830");x.fillStyle=g;x.fillRect(0,0,W,H);
  x.globalAlpha=a;x.fillStyle="#000";
  if(lista(criatura)){const w=Math.min(W*.9,suelo*.95*criatura.naturalWidth/criatura.naturalHeight),h=w*criatura.naturalHeight/criatura.naturalWidth;x.drawImage(criatura,cx-w/2,suelo-h+R*.25,w,h)}
  else{const cy=suelo-R*1.05;
   x.beginPath();for(let i=0;i<=48;i++){const an=i/48*Math.PI*2,r=R*(1+.13*Math.sin(an*5+t*.7)+.08*Math.sin(an*9-t));x[i?"lineTo":"moveTo"](cx+Math.cos(an)*r*1.15,cy+Math.sin(an)*r*.8)}x.fill();
   x.strokeStyle="#000";x.lineCap="round";
   for(let i=0;i<7;i++){const d=(i-3)/3,x0=cx+d*R*.8,x1=cx+d*R*1.7+Math.sin(t+i)*8;x.lineWidth=R*(.14-.07*Math.abs(d));x.beginPath();x.moveTo(x0,cy+R*.3);x.quadraticCurveTo(x0+d*R*.9,suelo-R*.55,x1,suelo+8);x.stroke()}}
  x.fillStyle="#0c0a0e";x.beginPath();x.moveTo(0,H);x.lineTo(0,suelo+H*.04);x.quadraticCurveTo(cx,suelo-H*.04,W,suelo+H*.04);x.lineTo(W,H);x.fill();
  for(let i=0;i<90;i++){const f=(t*(.16+(i%5)*.03)+i*.0731)%1,d=((i*37)%90)/45-1,px=cx+d*W*.46*(1-f*f*.85),py=suelo+H*.03-f*f*R*1.05;
   x.fillStyle=i%3?"#8ae07a":"#e8ffb0";x.globalAlpha=a*Math.sin(f*Math.PI);x.fillRect(px,py,3,6)}
  x.globalAlpha=1
 }

 function cuadro(now){if(!vivo)return;if(!cap.isConnected)return soltar();requestAnimationFrame(cuadro);
  const dt=Math.min(.1,(now-antes)/1000);antes=now;t+=dt;
  const W=cv2.width=innerWidth,H=cv2.height=innerHeight;x.imageSmoothingEnabled=false;x.fillStyle="#05070d";x.fillRect(0,0,W,H);
  if(paso===ult)dibujarCriatura(W,H);else dibujarMapa(W,H,dt)}
 poner();requestAnimationFrame(cuadro)}
