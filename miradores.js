// Miradores: sitios donde el jugador se asoma y ve un paisaje entero. Se entra usando un objeto con usar:"mirador:<id>" y se sale con cualquier tecla.
// MIRADORES[id]={titulo, texto:[líneas], pinta(x,W,H,luz,t)}. Si existe el PNG arte/fondos/vista_<id>.png (480x270), manda ese dibujo y pinta() no se usa.
// luz: {noche 0-1, tarde 0-1}, según la hora de la partida.
const MIRADORES={};
{const mezcla=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f),css=c=>`rgb(${c.map(Math.round).join()})`;
 // El volcán visto desde su corona: el mar, la costa y Hornalba muy abajo.
 let base=null,clave="";
 MIRADORES.corona={titulo:"La Corona",texto:["Hornalba cabe en una mano. Cuentas los techos dos veces y te salen dos números distintos.","A tu espalda, el volcán respira despacio. O eso prefieres pensar."],
  pinta(x,W,H,luz,t){const k=[luz.noche.toFixed(1),luz.tarde.toFixed(1)].join(),hz=104,al=(c,f=1)=>mezcla(mezcla(c,[250,140,80],luz.tarde*.3*f),[14,18,46],luz.noche*.72);
   if(clave!==k){clave=k;base=document.createElement("canvas");base.width=W;base.height=H;const b=base.getContext("2d"),im=b.createImageData(W,H),D=im.data;
    const costa=X=>150+(suave(X,3,70,21)-.5)*46+(suave(X,3,17,22)-.5)*14+Math.pow(Math.abs(X-W*.316)/W*2,2)*-18;
    for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){let c;const o=(Y*W+X)*4,q=(X+Y)%2*.5;
     if(Y<hz){const v=Math.floor(Y/hz*9+q)/9;c=al(mezcla([84,140,196],[206,222,226],v),1.6*v+.2);if(luz.noche>.75&&Y<hz-16&&rz(X,Y,23)<.0035)c=[230,232,250]}
     else if(Y<costa(X)){const v=(Y-hz)/60;c=al(mezcla([150,186,204],[46,96,132],Math.floor(Math.min(1,v)*6+q)/6));if(rz(X>>2,Y,24)<.05+.1*(1-v))c=mezcla(c,[255,255,255],.25);if(Y>costa(X)-3)c=al([222,230,226])}
     else{const p=(Y-costa(X))/(H-costa(X)),n=suave(X/(1+p),Y*1.6,26,25)*.65+suave(X,Y*1.5,7,26)*.35;c=n<.4?[52,46,52]:n<.56?[70,62,66]:[90,80,80];c=al(mezcla(c,[150,164,180],.38*(1-p)));
      const r=Math.abs(suave(X+Y*.7,Y*.8,38,27)-.5);if(r<.02&&X>W*.6&&p>.05)c=r<.009?[255,190,90]:[214,84,36]}
     D.set([...c.map(Math.round),255],o)}
    b.putImageData(im,0,0);
    // la aldea: techos de piedra y teja alrededor del sauce de hojas rojas
    const casas=Array.from({length:19},(_,i)=>[W*.31+(rz(i,1,31)-.5)*100,190+(rz(i,2,31)-.5)*32,i]).sort((a,c)=>a[1]-c[1]);
    casas.forEach(([a,c,i])=>{a|=0;c|=0;b.fillStyle=css(al([44,38,42]));b.fillRect(a,c,9,5);b.fillStyle=css(al(i%3?[152,70,56]:[104,102,114]));b.fillRect(a-1,c-3,11,2);b.fillRect(a,c-5,9,2);b.fillStyle=css(al(i%3?[190,96,74]:[140,138,150]));b.fillRect(a,c-5,9,1);if(luz.noche>.2||i%4===0){b.fillStyle="#ffd27a";b.fillRect(a+3,c+1,2,2)}});
    const sx=W*.31|0;b.fillStyle=css(al([40,28,30]));b.fillRect(sx,186,3,9);for(let i=0;i<60;i++){const a=rz(i,5,31)*6.3,r=rz(i,6,31)*9;b.fillStyle=css(al(i%2?[186,52,40]:[222,92,52]));b.fillRect(sx+Math.cos(a)*r|0,184+Math.sin(a)*r*.6|0,3,2)}}
   x.drawImage(base,0,0);
   if(luz.noche<.5){const y=26+luz.tarde*62;x.fillStyle=luz.tarde>.3?"#ffcf8a":"#fff6d8";x.beginPath();x.arc(W*.74,y,8,0,7);x.fill()}else{x.fillStyle="#e8ecf8";x.beginPath();x.arc(W*.74,30,7,0,7);x.fill();x.fillStyle=css(al([84,140,196]));x.beginPath();x.arc(W*.74+4,28,6,0,7);x.fill()}
   // humo de los baños y nubes que pasan por debajo
   for(let i=0;i<4;i++)for(let j=0;j<9;j++){const v=(j+t*.7)%9,a=W*.31-34+i*23+Math.sin(v*.7+i)*3+v*1.2;x.fillStyle=`rgba(230,230,236,${.34*(1-v/9)})`;x.fillRect(a|0,182+i%2*9-v*5|0,3+v*.7|0,3)}
   for(let i=0;i<7;i++){const g=60+ruido(i,3,41)*70,a=((ruido(i,1,41)*(W+260)+t*(3+i%3*2))%(W+260))-160,y=(i<3?26+i*17:122+i*15)|0;x.fillStyle=css(al([240,242,246]));x.globalAlpha=i<3?.75:.22;for(let q=0;q<4;q++)x.fillRect(a+q*g*.13|0,y-q*3,g*(1-q*.24)|0,4)}x.globalAlpha=1;
   // el borde donde estás
   for(let X=0;X<W;X+=2){const y=H-26-(suave(X,9,40,51)*16+suave(X,9,7,52)*5)-Math.pow(Math.abs(X/W-.5)*2,3)*46|0;x.fillStyle=css(al([98,86,86]));x.fillRect(X,y,2,3);x.fillStyle=css(al([48,42,48]));x.fillRect(X,y+3,2,H-y);if(rz(X,3,53)<.3){x.fillStyle=css(al([66,58,62]));x.fillRect(X,y+8+(rz(X,4,53)*14|0),4,2)}}}};

 window.abrirMirador=(id,c)=>{const M=MIRADORES[id];if(!M)return;JP.bloquear({});const W=480,H=270,d=document.createElement("div");
  d.className="mirador";d.innerHTML=`<canvas width="${W}" height="${H}"></canvas><div><h2>${M.titulo}</h2>${M.texto.map(p=>`<p>${p}</p>`).join("")}<button>Volver</button></div>`;document.body.append(d);
  const x=d.querySelector("canvas").getContext("2d"),t0=performance.now(),f=fecha(c.E.min),h=f.h+f.m/60,luz={noche:Math.min(1,oscuridad(f.h,f.m)/.6),tarde:Math.max(0,1-Math.abs(h-19)/2.2,1-Math.abs(h-6.5)/1.5)},yo=spritePJ(aspectoPJ(c.E.pj),"arriba",0),png=typeof ARTE!=="undefined"&&ARTE["vista_"+id];
  let vivo=true;x.imageSmoothingEnabled=false;
  const cerrar=()=>{if(!vivo)return;vivo=false;removeEventListener("keydown",tecla,true);JP.bloquear(null);d.classList.add("fuera");setTimeout(()=>d.remove(),500);c.pasar(c.TIEMPO.charla);c.refrescar&&c.refrescar()};
  // un momento sin hacer caso a las teclas, para que quien venía andando no lo cierre sin verlo
  const tecla=e=>{e.stopImmediatePropagation();e.preventDefault();if(!e.repeat&&performance.now()-t0>900)cerrar()};addEventListener("keydown",tecla,true);d.onclick=()=>{if(performance.now()-t0>900)cerrar()};d.querySelector("button").focus();
  const cuadro=n=>{if(!vivo)return;requestAnimationFrame(cuadro);const t=matchMedia("(prefers-reduced-motion: reduce)").matches?0:(n-t0)/1000;if(png)x.drawImage(png,0,0,W,H);else M.pinta(x,W,H,luz,t);x.fillStyle="rgba(0,0,0,.35)";x.beginPath();x.ellipse(W/2,H-15,14,3,0,0,7);x.fill();x.drawImage(yo,W/2-32,H-94,64,80)};requestAnimationFrame(cuadro)};
 const ue=window.usarExtra;window.usarExtra=(o,c)=>/^mirador:/.test(o.usar||"")?abrirMirador(o.usar.slice(8),c):ue?ue(o,c):undefined;
}
