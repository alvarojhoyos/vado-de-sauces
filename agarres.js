// Agarres (2-1-2027): antebrazo y puño copiados de los dibujos aprobados por Alvaro. Van encima del arma y sus dedos tapan el mango.
// Cada capa: [x, y respecto al centro del puño colgando, filas]. Letras: o contorno, 1-4 piel, A-D manga, E-F puño de la camisa.
// Los colores se toman de la propia figura, así valen para cualquier raza, ropa o armadura.
const AGARRE_CAPAS={
 asta_frente:[-9,-14,"Boo......./CooE1oooo./DoFo11111o/ooAo24111o/ooAo421114/ooBAo2111o/oooAo3112o/...ooo11o."],
 asta_lado:[10,-16,"..o1oo../.EE1411o/FFo2411o/AAoo111o/.Bo3111o/..oo422./...oo13."],
 asta_espalda:[-3,-14,"...o1o..../.1111o..../.111EooB../o11EEEoCBB/o21EEECBAA/.22FFECCBA/..3FoFoCoD/....AAoooo/.....AAC.."],
 puno_frente:[-3,-4,"..322o../.o1111o./.111111./o111111./.211112./.3o1123o/..oo24o./...1oo.."],
 puno_espalda:[-3,-3,"...o../..113./.11112/o1111./o1111./.2122./.o423."]};
// Armas de asta y arco: lo que la capa levantada se aparta del cuerpo (x) y dónde queda el centro del puño respecto al puño colgando.
const AGARRE_ALTO={frente:{capa:4,puno:[1,-10]},lado:{capa:0,puno:[15,-13]},espalda:{capa:-2,puno:[-3,-10]}};
// Colores de la figura en el puño y en la manga, ordenados de claro a oscuro.
function tonosAgarre(im,px){const W=im.width,k=W/64,d=im.getContext("2d").getImageData(0,0,W,im.height).data;
 const en=(X,Y)=>{const i=(Math.floor((Y+.5)*k)*W+Math.floor((X+.5)*k))*4;return d[i+3]&&d[i]+d[i+1]+d[i+2]>=150?[d[i],d[i+1],d[i+2]]:null};
 const xs=px.map(j=>j%64),y0=Math.min(...px.map(j=>j>>6)),piel=px.map(j=>en(j%64,j>>6)).filter(Boolean),manga=[],vistos=new Set(piel.map(String));
 for(let Y=y0-12;Y<y0;Y++)for(let X=Math.min(...xs);X<=Math.max(...xs);X++){const c=en(X,Y);if(c&&!vistos.has(String(c)))manga.push(c)}
 const escala=(l,q)=>{l.sort((a,b)=>b[0]+b[1]+b[2]-a[0]-a[1]-a[2]);return q.map(v=>l[Math.min(l.length-1,l.length*v|0)])},t={o:[26,20,16]};
 escala(piel,[.15,.4,.65,.88]).forEach((c,i)=>t[i+1]=c||[217,164,119]);
 const m=manga.length?manga:piel.slice();escala(m,[.05,.15,.3,.5,.7,.9]).forEach((c,i)=>t["EFABCD"[i]]=c||[90,90,90]);return t}
function pintaAgarre(x,capa,hx,hy,t){const[dx,dy,filas]=AGARRE_CAPAS[capa];filas.split("/").forEach((f,j)=>[...f].forEach((l,i)=>{if(l===".")return;x.fillStyle=`rgb(${t[l]})`;x.fillRect(hx+dx+i,hy+dy+j,1,1)}))}
// Arma de asta derecha: el regatón en el suelo y la punta sobre la cabeza, alargando (o acortando) el asta. (cx,cy) es el centro del arma en s.
function pintaAsta(x,s,X,arriba,suelo){const d=s.getContext("2d").getImageData(0,0,s.width,s.height).data,W=s.width;let t=-1,b=-1;
 for(let i=3;i<d.length;i+=4)if(d[i]){const y=(i>>2)/W|0;if(t<0)t=y;b=y}if(t<0)return;
 const alto=b-t+1,quiero=suelo-arriba+1,extra=quiero-alto,fila=b-Math.round(alto*.3),ox=X-W/2,trozo=(sy,h,dy)=>{if(h>0)x.drawImage(s,0,sy,W,h,ox,dy,W,h)};
 if(extra<=0){trozo(t,fila-t+extra,arriba);trozo(fila,b-fila+1,suelo-(b-fila));return}
 trozo(t,fila-t,arriba);for(let i=0;i<extra;i++)trozo(fila,1,arriba+fila-t+i);trozo(fila,b-fila+1,arriba+fila-t+extra)}
