// Clima de los exteriores. Sale de la hora del juego y de la semilla del mundo: no se guarda nada y en red todos ven lo mismo.
// Los interiores y lo que está bajo tierra no tienen clima. Los lugares especiales con tiempo propio (mapa.clima) mandan sobre esto.
const Clima=(()=>{
 const NOMBRE={despejado:"Despejado",niebla:"Niebla",lluvia:"Lluvia",tormenta:"Tormenta",nieve:"Nieve",ventisca:"Ventisca",ceniza:"Lluvia de ceniza",arena:"Tormenta de arena",ascuas:"Ascuas",trueno:"Truenos",viento:"Viento"};
 // Cada perfil reparte 100 partes. Despejado es lo normal en todas las regiones; lo demás llega a ratos.
 // El orden (despejado, niebla, lluvia, tormenta…) hace que zonas vecinas cambien a la vez.
 const PERFILES={
  valle:{despejado:76,niebla:7,lluvia:13,tormenta:4},
  bosque:{despejado:70,niebla:13,lluvia:13,tormenta:4},
  sierra:{despejado:72,niebla:9,lluvia:11,tormenta:4,nieve:4},
  desierto:{despejado:86,arena:14},
  costa:{despejado:76,niebla:12,tormenta:8,arena:4},
  volcan:{despejado:82,ceniza:18},
  volcan_agua:{despejado:72,niebla:11,lluvia:7,ceniza:10},
  nieve:{despejado:70,niebla:7,nieve:17,ventisca:6}};
 const ALDEA_PERFIL={vado_de_sauces:"valle",prado_hondo:"valle",redeluna:"valle",aurelia:"valle",pena_del_sauce:"sierra",oasis_salobre:"desierto",mesa_quebrada:"desierto",hornalba:"volcan",albanieve:"nieve"};
 const BAJO_TIERRA=/^(mina|catacumba|gruta|cisternas|galerias|tubos|tumbas|cripta)_|^cantera_2$|^tv_[1-4]$|^ol_[1-3]$/;
 // Mapas cuyo terreno pide otra cosa que el resto de su comarca.
 const PROPIO=[[/^(bosque_|pinar_1$)/,"bosque"],[/^(faldas_|pinar_2$)/,"sierra"],[/^palmeral_2$/,"costa"],[/^(vidrio_|banos_)/,"volcan_agua"]];
 const DURA=180; // minutos de juego entre un tiempo y el siguiente (unos 7 minutos reales)
 const azar=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/4294967296};
 const perfil=(id,aldea)=>BAJO_TIERRA.test(id)?null:(PROPIO.find(([r])=>r.test(id))||[])[1]||ALDEA_PERFIL[aldea]||"valle";
 // id del mapa, su aldea, minuto del juego y semilla del mundo. Devuelve null donde no hay clima.
 function de(id,aldea,min,semilla){const p=perfil(id,aldea);if(!p)return null;
  let r=azar(`${semilla}:${aldea}:${Math.floor((min+30)/DURA)}`)*100;
  for(const[k,n]of Object.entries(PERFILES[p]))if((r-=n)<0)return k;return"despejado"}
 return{NOMBRE,PERFILES,perfil,de,DURA}})();

if(typeof window!=="undefined"){
 // El clima que hace ahora en el mapa del jugador (null bajo techo o bajo tierra). La semilla es la misma que la de los eventos.
 window.climaAqui=E=>{const m=MAPAS[E.mapa];if(!m)return null;if(m.clima)return m.clima;if(m.interior)return null;
  const s=E.multi?String(E.multi.codigo):E.semilla=E.semilla||Math.random().toString(36).slice(2,10);return Clima.de(E.mapa,aldeaDeMapa(E.mapa),E.min,s)};
 // ---- dibujo: todo va clavado al mapa. Cada gota o copo cae sobre un punto del suelo, y allí salpica o se queda. ----
 const quieto=matchMedia("(prefers-reduced-motion: reduce)");
 const az=(a,b,c=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};
 const PIEDRA=/^(adoquin|roca|grava|piedra_int|vias|hielo|risco|mina|lava)/;
 const superficie=(m,px,py)=>{const k=(m.suelo[Math.floor(py/T)]||[])[Math.floor(px/T)];return!k||k==="vacio"||k.startsWith("pared")?null:k==="agua"?"agua":PIEDRA.test(k)?"piedra":"tierra"};
 // Recorre los impactos de las casillas a la vista (y «alto» píxeles más abajo, donde caerán las gotas que ya se ven en el aire).
 // f(x,y,p,suelo,r): punto del suelo, parte del ciclo cumplida (0 a 1), tipo de suelo y un azar propio de esa caída.
 const CANTIDAD=.65; // parte de las gotas y copos que se pintan: sube o baja la intensidad de todos los climas
 function caidas(m,W,H,cam,t,n,periodo,alto,margen,f){
  for(let ty=Math.floor(cam.y/T)-1;ty<=(cam.y+H+alto)/T;ty++)for(let tx=Math.floor((cam.x-margen)/T)-1;tx<=(cam.x+W+margen)/T;tx++)for(let i=0;i<n;i++){
   const fase=t/periodo+az(tx,ty,i),v=Math.floor(fase),s=az(tx*8+i,ty,v+7),px=tx*T+az(tx*8+i,ty,v+1)*T,py=ty*T+az(tx*8+i,ty,v+2)*T,su=superficie(m,px,py);
   if(su&&az(tx,ty,i+97)<CANTIDAD)f(Math.round(px),Math.round(py),fase-v,su,s)}}
 const punto=(x,c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 const aro=(x,a,b,r,alfa,color="220,238,255")=>{x.strokeStyle=`rgba(${color},${alfa})`;x.lineWidth=1;x.beginPath();x.ellipse(a,b,r,r*.45,0,0,7);x.stroke()};
 // Suelo teñido (mojado, escarcha, arena): todo el terreno por igual, antes de dibujar casas y gente; así no quedan cuadros en las orillas.
 function tenir(x,W,H,color){x.fillStyle=color;x.fillRect(0,0,W,H)}
 // Manchas fijas en el suelo: charcos, nieve o ceniza posada, rizos de arena.
 function manchas(m,W,H,cam,cada,semilla,f){for(let ty=Math.floor(cam.y/T)-1;ty<=(cam.y+H)/T;ty++)for(let tx=Math.floor(cam.x/T)-1;tx<=(cam.x+W)/T;tx++){
   if(az(tx,ty,semilla)>cada)continue;const px=tx*T+4+az(tx,ty,semilla+1)*(T-8),py=ty*T+4+az(tx,ty,semilla+2)*(T-8),su=superficie(m,px,py);
   if(su&&su!=="agua")f(Math.round(px-cam.x),Math.round(py-cam.y),az(tx,ty,semilla+3),su,tx)}}
 const lluvia=(m,x,W,H,cam,t,n)=>{tenir(x,W,H,"rgba(20,34,66,.10)");
  manchas(m,W,H,cam,.09,31,(a,b,r)=>{x.fillStyle="rgba(120,160,215,.30)";x.beginPath();x.ellipse(a,b,6+r*7,2+r*3,0,0,7);x.fill();punto(x,"rgba(225,240,255,.55)",a-3,b-1,3)});
  caidas(m,W,H,cam,t,n,.75,150,40,(px,py,p,su,r)=>{if(p<.62)return;const q=(p-.62)/.38,a=px-cam.x,b=py-cam.y,al=1-q;
   if(su==="agua"){aro(x,a,b,1+q*8,al*.9);if(q>.3)aro(x,a,b,1+(q-.3)*7,al*.6)}
   else if(su==="piedra"){for(let k=-1;k<=1;k+=2){const d=q*(4+r*3);punto(x,`rgba(230,242,255,${al})`,Math.round(a+k*d),Math.round(b-Math.sin(q*Math.PI)*5),1,2);punto(x,`rgba(230,242,255,${al*.7})`,Math.round(a+k*d*.5),Math.round(b-Math.sin(q*Math.PI)*7))}
    if(q<.3)punto(x,"rgba(255,255,255,.9)",a-1,b,3)}
   else{punto(x,`rgba(20,24,40,${al*.45})`,a-2,b,5,2);punto(x,`rgba(190,215,245,${al*.85})`,Math.round(a-2-q*2),Math.round(b-Math.sin(q*Math.PI)*3));punto(x,`rgba(190,215,245,${al*.85})`,Math.round(a+2+q*2),Math.round(b-Math.sin(q*Math.PI)*3))}})};
 const lluviaAire=(m,x,W,H,cam,t,n)=>{caidas(m,W,H,cam,t,n,.75,150,40,(px,py,p)=>{if(p>=.62)return;const h=(1-p/.62)*150,a=Math.round(px-cam.x+h*.16),b=Math.round(py-cam.y-h);
   punto(x,"rgba(190,215,250,.62)",a,b-7,1,4);punto(x,"rgba(215,232,255,.8)",a-1,b-3,1,4)})};
 // Copos y ceniza: bajan meciéndose, se posan donde caen y se deshacen poco a poco (en el agua, enseguida).
 const COPO={nieve:{c:"248,252,255",c2:"222,236,252",s:"96,128,170"},ceniza:{c:"66,58,56",c2:"186,176,170",s:"30,24,22"}};
 const posado=(m,x,W,H,cam,t,tipo,n,periodo)=>{const k=COPO[tipo];
  manchas(m,W,H,cam,tipo==="nieve"?.35:.25,tipo==="nieve"?41:43,(a,b,r)=>{x.fillStyle=`rgba(${tipo==="nieve"?k.c:k.c2},${tipo==="nieve"?.5:.3})`;const w=4+Math.round(r*8);x.fillRect(a,b,w,2);x.fillRect(a+2,b-1,w-4,1);x.fillRect(a+1,b+2,w-3,1)});
  caidas(m,W,H,cam,t,n,periodo,100,60,(px,py,p,su,r)=>{if(p<.5)return;const q=(p-.5)/.5,a=px-cam.x,b=py-cam.y;
   if(su==="agua"){if(q<.3)aro(x,a,b,1+q*9,.6-q*2,k.c2);return}
   punto(x,`rgba(${k.s},${(1-q)*.45})`,a-1,b+2,r>.6?3:2,1);punto(x,`rgba(${k.c},${(1-q)*.95})`,a-1,b,r>.6?3:2,2)})};
 const posadoAire=(m,x,W,H,cam,t,tipo,n,periodo,viento)=>{const k=COPO[tipo];caidas(m,W,H,cam,t,n,periodo,100,60+viento,(px,py,p,su,r)=>{if(p>=.5)return;const q=1-p/.5,s=r>.7?3:2;
   const a=Math.round(px-cam.x+Math.sin(t*2+r*20)*7*q+viento*q),b=Math.round(py-cam.y-q*100);punto(x,`rgba(${k.s},.4)`,a,b+s,s,1);punto(x,`rgba(${r>.45?k.c:k.c2},.92)`,a,b,s,s)})};
 // Arena y viento: rachas rasantes que cruzan cada trozo de mapa y levantan polvo donde terminan.
 const rachas=(m,x,W,H,cam,t,color,n,periodo,largo,alto,polvo)=>{caidas(m,W,H,cam,t,n,periodo,alto+8,largo+20,(px,py,p,su,r)=>{const q=Math.min(1,p/.75),h=(1-q)*alto*(.4+r*.6),a=Math.round(px-cam.x-(1-q)*largo),b=Math.round(py-cam.y-h+Math.sin(q*9+r*7)*2);
   if(p<.75)punto(x,color,a,b,4+Math.round(r*9),1);
   else if(polvo){const u=(p-.75)/.25;if(su==="agua")aro(x,px-cam.x,py-cam.y,1+u*5,(1-u)*.5,polvo);else{x.fillStyle=`rgba(${polvo},${(1-u)*.45})`;x.beginPath();x.ellipse(px-cam.x+u*6,py-cam.y-u*4,2+u*5,1+u*3,0,0,7);x.fill()}}})};
 // Bancos de niebla quietos en su sitio, que solo respiran; sobre el agua son más espesos.
 function niebla(m,x,W,H,cam,t){const G=128;for(let j=Math.floor((cam.y-140)/G);j<=(cam.y+H+140)/G;j++)for(let i=Math.floor((cam.x-170)/G);i<=(cam.x+W+170)/G;i++){
   const bx=(i+az(i,j,51))*G,by=(j+az(i,j,52))*G,r=75+az(i,j,53)*70,a=bx+Math.sin(t*.12+az(i,j,54)*7)*40-cam.x,b=by+Math.sin(t*.17+az(i,j,55)*7)*10-cam.y,f=superficie(m,bx,by)==="agua"?.3:.18;
   x.save();x.translate(a,b);x.scale(1,.6);const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(226,233,238,${f})`);g.addColorStop(1,"rgba(226,233,238,0)");x.fillStyle=g;x.fillRect(-r,-r,r*2,r*2);x.restore()}}
 // Ascuas: brotan del suelo, suben y se apagan.
 const ascuas=(m,x,W,H,cam,t)=>caidas(m,W,H,cam,t,1,2.4,0,30,(px,py,p,su,r)=>{if(r>.5||su==="agua")return;const a=px-cam.x,b=py-cam.y;
   if(p<.15){punto(x,`rgba(255,150,50,${p*5})`,a-1,b,3,2);return}
   punto(x,`rgba(255,${120+Math.round(100*(1-p))},60,${(1-p)*.95})`,Math.round(a+Math.sin(t*2+r*30)*6*p),Math.round(b-p*55),p<.5?2:1,p<.5?2:1)});
 // Lo que toca el suelo: se pinta sobre el terreno y debajo de casas, árboles y gente.
 window.climaSuelo=(x,m,clima,W,H,cam,t)=>{if(!clima||clima==="despejado")return;x.save();
  if(clima==="lluvia")lluvia(m,x,W,H,cam,t,1);
  else if(clima==="tormenta"){tenir(x,W,H,"rgba(14,20,44,.11)");lluvia(m,x,W,H,cam,t,2)}
  else if(clima==="nieve")posado(m,x,W,H,cam,t,"nieve",1,3.2);
  else if(clima==="ventisca"){tenir(x,W,H,"rgba(225,238,250,.10)");posado(m,x,W,H,cam,t,"nieve",2,1.5)}
  else if(clima==="ceniza"){tenir(x,W,H,"rgba(60,48,44,.10)");posado(m,x,W,H,cam,t,"ceniza",2,3.4)}
  else if(clima==="arena"){tenir(x,W,H,"rgba(214,168,92,.13)");
   manchas(m,W,H,cam,.2,61,(a,b,r)=>{punto(x,"rgba(236,205,140,.55)",a-6,b,9+Math.round(r*8),1);punto(x,"rgba(150,112,58,.4)",a-3,b+2,7+Math.round(r*6),1)})}
  x.restore()};
 // Lo que va por el aire: se pinta encima de todo, pero cada cosa sigue atada a su punto del mapa.
 window.climaAire=(x,m,clima,W,H,cam,t)=>{if(!clima||clima==="despejado")return;const q=quieto.matches;x.save();
  if(clima==="lluvia")lluviaAire(m,x,W,H,cam,t,1);
  else if(clima==="tormenta")lluviaAire(m,x,W,H,cam,t,2);
  else if(clima==="nieve")posadoAire(m,x,W,H,cam,t,"nieve",1,3.2,0);
  else if(clima==="ventisca"){posadoAire(m,x,W,H,cam,t,"nieve",2,1.5,110);rachas(m,x,W,H,cam,t,"rgba(232,242,250,.45)",1,1.3,150,30,"235,244,252")}
  else if(clima==="ceniza")posadoAire(m,x,W,H,cam,t,"ceniza",2,3.4,24);
  else if(clima==="arena"){rachas(m,x,W,H,cam,t,"rgba(244,214,150,.8)",2,.9,170,26,"222,184,118");rachas(m,x,W,H,{x:cam.x,y:cam.y},t*1.3+7,"rgba(160,118,62,.6)",1,1.1,210,50,null)}
  else if(clima==="viento")rachas(m,x,W,H,cam,t,"rgba(232,242,248,.4)",1,1.4,160,34,"225,232,236");
  else if(clima==="niebla")niebla(m,x,W,H,cam,t);
  else if(clima==="ascuas")ascuas(m,x,W,H,cam,t);
  // El relámpago es luz: ese sí alumbra la pantalla entera un instante. Es lo único que se quita con las animaciones de Windows desactivadas.
  if((clima==="trueno"||clima==="tormenta")&&!q){const c=t%9,luz=c<.12?.15:c>.22&&c<.3?.08:0;if(luz){x.fillStyle=`rgba(225,235,255,${luz})`;x.fillRect(0,0,W,H)}}
  x.restore()}}
if(typeof module!=="undefined")module.exports=Clima;
