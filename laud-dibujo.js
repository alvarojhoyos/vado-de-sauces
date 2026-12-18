// Instrumento del bardo (1/2): el laúd se dibuja junto al resto de armas y es el arma inicial del bardo en vez de la daga.
{const _arma64=arma64;
 arma64=function(t,tipo,hx,hy,z){
  if(tipo==="laud"){
   for(let y=hy-26;y<=hy-6;y++){t.pon(hx,y,MADERA,3,z);t.pon(hx+1,y,MADERA,2,z)}                       // mástil
   t.forma(elip(hx+.5,hy-29,2.6,3.6),MADERA,z+1,()=>-.1);                                                // clavijero
   for(const[a,b]of[[-2,-30],[3,-30],[-2,-27],[3,-27]])t.pon(hx+a,hy+b,ORO_R,3,z+2);                    // clavijas
   t.forma(elip(hx+.5,hy-1,7.2,9),MADERA,z+1,(x,y)=>((x+y)%7<1?-.3:.15));                                // caja de resonancia
   t.forma(elip(hx+.5,hy-3,2.4,2.6),rampa("#2a160c"),z+2);                                               // boca
   for(let i=-3;i<=4;i++)t.pon(hx+i,hy+5,ORO_R,3,z+2);                                                   // puente
   for(let y=hy-26;y<=hy+5;y++)t.col(hx+1,y,"#ece6d6",z+3);                                              // cuerdas
   return}
  return _arma64.apply(this,arguments)};
 EQUIPO_CLASE.bardo[1]="laud"}
