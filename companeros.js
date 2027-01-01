// Compañeros del grupo: nivel, atributos, habilidades, equipo y cómo deciden en combate. Solo reglas (las ventanas y la partida, en juego.js).
// Un compañero es un personaje como el del jugador (crearPersonaje), con todo decidido de antemano: con la misma clase y el mismo nivel siempre sale igual, así que de él solo se guarda el nivel, la experiencia y lo que le regalaron.
// En su ficha: «nivel» = ya llegó a su límite (maestros de gremio y veteranos), no sube más; «crece:[desde, hasta]» = adulto que aún mejora; sin ninguno de los dos = joven, que puede llegar tan lejos como tú.
const COMPA={
 joven:[1,100],
 margen:4,      // niveles por encima del tuyo a los que alguien acepta ir contigo; si ya iba en el grupo, pelea como mucho con esa ventaja
 atras:2,       // quien entrena por su cuenta no se queda a más niveles de ti
 pesa:.15,     // cuánto cambia, por nivel de diferencia, lo que hace crecer a los enemigos
 dias:2,        // días de juego por nivel, entrenando por su cuenta
 alcanza:1.5};  // experiencia de quien va por detrás de tu nivel
const crecimiento=C0=>C0.nivel?[C0.nivel,C0.nivel]:C0.crece||COMPA.joven;
// s = {n, xp, d}: nivel, experiencia y día en que dejó el grupo; sin él, nunca ha ido contigo o viene de una partida anterior.
function nivelCompa(C0,s,N,dia,dentro){const[ini,tope]=crecimiento(C0);if(dentro)return s?s.n:clamp(N,ini,tope);
 return clamp(Math.max(N-COMPA.atras,s?Math.max(s.n,Math.min(N,s.n+Math.floor((dia-s.d)/COMPA.dias))):0),ini,tope)}
// Experiencia de un combate (la misma parte que te toca a ti). Devuelve los niveles que sube.
function entrenarCompa(C0,s,x,N){const tope=crecimiento(C0)[1],n0=s.n;if(s.n>=tope){s.xp=0;return 0}
 s.xp+=Math.round(x*(s.n<N?COMPA.alcanza:1));while(s.n<tope&&s.xp>=xpSubir(s.n)){s.xp-=xpSubir(s.n);s.n++}if(s.n>=tope)s.xp=0;return s.n-n0}

// ---------- su ficha a cada nivel ----------
const compaSub=(id,q)=>q.sub||(l=>l[[...id].reduce((n,c)=>n+c.charCodeAt(0),0)%l.length][0])(SUBCLASES[q.c]);
// Lo suyo: ropa y arma que va cambiando al subir. Los veteranos la llevan mejor.
const TRAMO_EQ=[1,3,5,8,11,14,17,20,23,26,29,32,35,38,41,44,47,50];
function equipoPropio(q,n,fijo,de){const nv=TRAMO_EQ.filter(x=>x<=n).pop(),r=fijo?"Poco común":"Común",hace=(t,nom)=>({...pieza(t,nv,r,CLASES[q.c].ataca),nombre:`${nom} de ${de}`}),
 e={arma:hace(q.arma,ARMA_NOMBRE[q.arma]||"Arma"),cuerpo:hace(q.arm,ARMADURA_NOMBRE[q.arm]||"Ropa")},esc=EQUIPO_CLASE[q.c][2];
 if(esc!=="no"&&!e.arma.dosManos)e.secundaria=hace(esc,"Escudo");if(n>=3)e.cuello=hace("amuleto","Amuleto");return e}
const ORDEN_COMPA=q=>{const A=CLASES[q.c].ataca;return[A,"vit",A,q.c==="custodio"?"dff":"vit","des"]};
// Lo que gana en cada nivel, siempre en el mismo orden: 5 puntos de atributo y, con los de habilidad, aprende lo nuevo, después sus pasivas y al final sube de rango lo más avanzado.
function fichaCompa(id,q,n,raza,nombre,fijo){const pj=migrarPJ(crearPersonaje({nombre,raza:RAZAS[raza]?raza:"humano",clase:q.c,talento:"",aspecto:{},personalidad:"",rasgos:[],azar:["vit","vel","vol"]})),orden=ORDEN_COMPA(q),
  mias=Object.keys(HAB).filter(h=>HAB[h].c===q.c&&!HAB[h].sub).sort((a,b)=>HAB[a].n-HAB[b].n);let k=0;
 const gasta=()=>{for(const h of mias)if(!pj.hab[h]&&pj.nivel>=HAB[h].n)gastarHab(pj,h);if(mias.some(h=>!pj.hab[h]&&pj.nivel>=HAB[h].n))return;
  (PASIVAS[q.c]||[]).forEach(x=>{if(!(pj.pas||{})[x[0]])gastarPasiva(pj,x[0])});
  const sub=pj.subclase&&SUBRASGO[pj.subclase].hab;[sub,...[...mias].reverse()].filter(Boolean).forEach(h=>gastarHab(pj,h));if(pj.nivel>20){gastarPasiva(pj,AFIANZA.id);(PASIVAS[q.c]||[]).forEach(x=>gastarPasiva(pj,x[0]))}};
 gasta();while(pj.nivel<n){ganarXP(pj,xpSubir(pj.nivel)-pj.xp);while(pj.libres)ponerLibre(pj,orden[k++%5]);if(pj.nivel===10)asignarSubclase(pj,compaSub(id,q));gasta()}
 pj.equipo=equipoPropio(q,n,fijo,nombre.split(" ")[0]);pj.inventario=[];return pj}

// ---------- equipo regalado ----------
// Cómo quedaría con esa pieza puesta (sin tocar su ficha).
function conPieza(pj,it){const e={...pj.equipo},r=it.ranura==="anillo"?"anillo1":it.ranura;if(it.dosManos)delete e.secundaria;if(r==="secundaria"&&e.arma&&e.arma.dosManos)delete e.arma;e[r]=it;const con={...pj,equipo:e,inventario:[]};soltarSinReq(con,conReqCumplido(pj).filter(k=>k!==r&&e[k]));return con}
const fuerzaCompa=pj=>ATR.reduce((s,k)=>s+atrFinal(pj,k),0)+4*ataquePJ(pj,MAGICOS.has(CLASES[pj.clase].ataca)?"hechizo":"arma")
 -8*habilidadesDe(pj).filter(h=>armaFalta(h,{armaEq:(pj.equipo.arma||{tipo:"no"}).tipo,escudoEq:["redondo","cometa"].includes((pj.equipo.secundaria||{}).tipo)})).length;
// Por qué no se lo pondría ("" = le sirve).
function rechazaPieza(pj,it){if(armaVetada(pj,it))return"No usa armas ni escudos.";if((it.nivel||1)>pj.nivel)return`Le queda grande: pide nivel ${it.nivel}.`;const q=reqDe(it);if(q&&faltaReq(pj,it))return`Pesa demasiado para quien lo llevaría: pide ${q.n} de ${ATR_NOMBRE[q.atr]} y tiene ${Math.floor(atrParaPieza(pj,it,q.atr)+1e-9)}.`;
 return fuerzaCompa(conPieza(pj,it))>fuerzaCompa(pj)+.01?"":"Lo que lleva ahora le va mejor."}
// Se pone cada regalo mientras le sirva más que lo suyo; el resto lo guarda.
const vestirCompa=(pj,regalos)=>Object.values(regalos||{}).filter(Boolean).reduce((p,it)=>rechazaPieza(p,it)?p:conPieza(p,it),pj);

// ---------- en combate ----------
// Como el de un jugador, pero decide solo (npc). id y nombre, para dibujarlo.
// dif = niveles por encima (o por debajo) del jugador: cuanto más fuerte es quien te acompaña, más crecen los enemigos (escalarGrupo).
function combatienteCompa(pj,id,dif=0){const r=recursos(pj),c=combatientePJ({...pj,vida:r.vida,mana:r.mana,energia:r.energia});
 return Object.assign(c,{aliado:1,npc:1,id,pesa:clamp(1+COMPA.pesa*dif,.3,1.8),rangos:pj.hab,clase:pj.clase,pjBase:pj.atr,habs:habilidadesDe(pj),inv:[]})}
// Elige como lo haría alguien de su clase: cura a quien va mal, apoya o debilita de vez en cuando y, si no, usa el ataque que más daño haga y pueda pagar.
function eligeCompa(C,yo,rnd){const en=C.enem.map((m,i)=>[m,i]).filter(([m])=>m.vida>0&&!m.fuera),grupo=[C.pj,...C.alis].filter(a=>a.vida>0),otros=grupo.filter(a=>a!==yo),parte=a=>a.vida/a.vidaMax;
 const herido=[...grupo].sort((a,b)=>parte(a)-parte(b))[0],para=T=>T===yo?{}:{dest:T===C.pj?{k:"h"}:{k:"a",i:C.alis.indexOf(T)}},tiene=(c,id)=>c.mods.some(m=>m.id===id);
 const hs=yo.habs.filter(id=>!armaFalta(id,yo)).map(id=>[id,habRango(HAB[id],yo.rangos[id])]).filter(([,h])=>(h.g==="mana"?yo.mana:yo.ene)>=costoHab(h,yo.N)),usa=(id,mas={})=>({tipo:"hab",id,obj:0,...mas});
 if(C.enem.some(m=>m.carga&&m.vida>0&&!m.fuera)&&parte(yo)<.75)return{tipo:"defender",obj:0};
 if(parte(herido)<.5){const mal=grupo.filter(x=>parte(x)<.7).length,h=hs.filter(([,h])=>h.cura).sort((a,b)=>b[1].cura*(b[1].grupo?mal:1)-a[1].cura*(a[1].grupo?mal:1))[0];if(h)return usa(h[0],h[1].grupo?{}:para(herido));
  const g=hs.find(([,h])=>(h.escudo||h.regen)&&!(h.escudo?herido.escudo:tiene(herido,"Regeneración")));if(g)return usa(g[0],g[1].grupo?{}:para(herido));
  if(parte(yo)<.4&&!yo.usado.aliento){const a=hs.find(([,h])=>h.esp==="aliento");if(a)return usa(a[0])}}
 const fuerte=C.enem.some(m=>m.jefe||m.elite),meta=[...en].sort((a,b)=>a[0].vida-b[0].vida)[0],queda=en.reduce((s,[m])=>s+m.vida/m.vidaMax,0)/C.enem.length;
 if((fuerte||queda>.6)&&rnd()<(fuerte?.5:.3)){
  const ayuda=hs.filter(([id,h])=>!h.p&&(h.anima&&!grupo.every(c=>tiene(c,"Ánimo"))||h.protege&&!grupo.every(c=>tiene(c,"Protección"))||h.mej&&!tiene(yo,h.mej.id)||h.esp==="forma"&&!tiene(yo,"Piel de bestia"))).map(([id,h])=>{const T=otros.find(x=>!tiene(x,h.anima?"Ánimo":"Protección"))||yo;return usa(id,(h.anima||h.protege)&&!h.grupo?para(T):{})});
  const mal=hs.flatMap(([id,h])=>{if(!h.est||h.p||probEstado(yo,meta[0],h.est[0],h.est[1],atrHab(h,yo,yo.clase))<25)return[];const o=en.find(([m])=>!m.estados[h.est[0]]);return o?[usa(id,{obj:o[1]})]:[]}),l=[...ayuda,...mal];
  if(l.length)return l[rnd()*l.length|0]}
 const pacto=hs.find(([,h])=>h.esp==="pacto");if(pacto&&parte(yo)>.6&&yo.mana<yo.manaMax*.25)return usa(pacto[0]);
 const da=(m,p,atr,t,h)=>Math.min(m.vida,danioBase(yo,m,p,atr,t)*.92*probAcierto(yo,m,h)/100);let mejor={v:da(meta[0],10,yo.ataca,yo.base),a:{tipo:"atacar",obj:meta[1]}};
 for(const[id,h]of hs)if(h.p){const atr=atrHab(h,yo,yo.clase),v=(h.todos?en:[meta]).reduce((s,[m])=>s+Math.min(m.vida,da(m,h.p,atr,h.t||yo.base,h)*(h.golpes||1)),0);if(v>mejor.v)mejor={v,a:usa(id,{obj:meta[1]})}}
 return mejor.a}
// El motor habla de tú a quien actúa; de un compañero se cuenta en tercera persona. «Para X: …» = el apoyo va a X.
const COMPA_TXT=[[/^Te pones en guardia(?: y recuperas)?/,t=>t.replace("Te pones","se pone").replace("recuperas","recupera")],[/^Te transformas/,t=>t.replace("Te transformas","se transforma")],[/^Usas/,t=>t.replace("Usas","usa")],[/^Confundido, te golpeas a ti mismo/,()=>"se golpea por la confusión."]];
function textoCompa(t,A){if(!t)return t;const m=/^Para ([^:]+): (.*)/.exec(t);if(m)return textoCompa(m[2],{nombre:m[1]});for(const[re,f]of COMPA_TXT)if(re.test(t))return A.nombre+" "+f(t);
 return t.replace(/ te protege\./,` protege a ${A.nombre}.`).replace(/: te regeneras\./,`: ${A.nombre} recupera Vida poco a poco.`).replace(/: pierdes (\d+) de Vida y recuperas/,`: ${A.nombre} pierde $1 de Vida y recupera`).replace(/: recuperas/,`: ${A.nombre} recupera`).replace(/: quedas/,`: ${A.nombre} queda`)}
