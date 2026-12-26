// El hilo de la charla: qué puedes decir en cada momento según lo ya hablado, cómo reaccionas y qué has hecho. Lo usa opcionesBase (index.html).
// Se empieza con un tema y la charla sigue por donde vaya (RAMAS): cada respuesta abre otras, sin volver a la lista del principio.
// Los encargos no se piden: el vecino deja ver que le pasa algo cuando ya habéis hablado un poco, o antes si le escuchas. Si le cortas, ese día se lo calla.
// El juego vive dentro de su bloque: window.hiloCharla recibe de él lo que usa (J) y devuelve las funciones de la charla.
// charla.hilo = {pasos: respuestas suyas, dichos: lo ya dicho en esta charla, gesto: el de su última respuesta, zona: la última por la que preguntaste, abierto, cerrado, asunto, vuelta}
const HILO={max:3,pasosHistoria:1,pasosFavor:2,esperaFavor:3};
// ---------- tus reacciones ----------
// Se ofrecen dos según el gesto de lo último que dijo. di: lo que dices. Por carácter: lo que responde y, si toca, abre (se anima a contarte lo suyo), cierra (hoy no te pedirá nada) o rel (una vez al día).
const REACCION={
 apoyo:{di:["Con calma. Escucho.","Eso pesa menos entre dos."],calido:{abre:1,rel:1,t:["No sabes lo bien que sienta que alguien pregunte.","Gracias. De verdad. Eso ya ayuda."],g:"sonrie"},sereno:{abre:1,rel:1,t:["Se agradece. Casi nadie se queda a escuchar.","Puede que tengas razón."],g:"asiente"},aspero:{abre:1,t:["No hace falta tanta ceremonia. …Pero gracias.","No suelo contar estas cosas."],g:"pensativo"}},
 franco:{di:["Quejarse no lo arregla.","Así andan las cosas para todo el mundo."],calido:{cierra:1,t:["Vaya. Podías decirlo de otra forma.","Ya. Pues nada, no he dicho nada."],g:"triste"},sereno:{t:["Es una manera de verlo.","Algo de razón llevas."],g:"pensativo"},aspero:{abre:1,rel:1,t:["Eso. Por fin alguien que no adorna.","Bien dicho. Así se habla."],g:"asiente"}},
 broma:{di:["¡Eso lo cuento yo en la próxima taberna!","Con eso se hace una canción."],calido:{rel:1,t:["¡Ja! Pero si la cuentas, que salga yo bien.","¡Qué cosas tienes! Me has alegrado el rato."],g:"rie"},sereno:{t:["Me has hecho sonreír. No lo cuentes.","Muy gracioso. Un poco, al menos."],g:"sonrie"},aspero:{cierra:1,t:["No le veo la gracia.","Guárdate los chistes."],g:"serio"}},
 amable:{di:["Da gusto hablar así.","Este sitio no sería igual sin gente así."],calido:{rel:1,t:["Vaya, gracias. Me alegras el día.","¿Sí? Pues me lo creo, que hoy me hace falta."],g:"sonrie"},sereno:{t:["Gracias. Lo digo en serio.","Eres amable. No lo olvido."],g:"asiente"},aspero:{cierra:1,rel:-1,t:["Ahórrate los halagos. Demuéstralo con hechos.","Con halagos no se paga nada."],g:"serio"}},
 pregunta:{di:["Cuéntame más.","¿Y cómo lo llevas?"],calido:{abre:1,t:["Ya que preguntas, a ratos regular. Se me nota, ¿no?","Voy bien. Y hablarlo con alguien ayuda."],g:"pensativo"},sereno:{abre:1,t:["Como se puede. Tampoco me quejo.","Con calma. Hay días y días."],g:"pensativo"},aspero:{abre:1,t:["Como siempre. Poco más hay que contar.","Tirando. …Bueno, no del todo."],g:"serio"}}};
const REACCION_A={triste:["apoyo","franco"],nervioso:["apoyo","franco"],enfadado:["apoyo","franco"],serio:["pregunta","franco"],pensativo:["pregunta","amable"],neutral:["pregunta","amable"],asiente:["pregunta","amable"],sorprendido:["pregunta","broma"],sonrie:["amable","broma"],rie:["broma","amable"]};
// ---------- lo que sigue ----------
// Cada cosa que dices abre sus propias respuestas; la lista del principio no vuelve. h.rama dice cuáles tocan ('' = no queda nada que añadir).
// Cada opción: [lo que dices, lo que contesta según su carácter, gesto, rama siguiente, cambio de relación (una vez al día)]. 'ti' en vez de texto: te cuenta algo suyo.
const c3=(calido,sereno,aspero)=>({calido,sereno,aspero});
const RAMAS={
 abre:[["¿Qué es lo que más te ocupa?","ti","pensativo","ti"],["Si puedo echar una mano, dímelo.",c3("Te tomo la palabra. Da gusto saber que alguien está ahí.","Lo tendré en cuenta. Gracias.","Ya veremos. Se agradece, de todos modos."),"sonrie","",1]],
 cierra:[["Perdona, no quería molestarte.",c3("No pasa nada, de verdad. Hoy tengo mal día.","Está bien. Ya se me ha pasado.","Bueno. Que no se repita."),"asiente",""],["Lo decía en serio.",c3("Pues me ha dolido un poco. Déjalo así.","Entonces no tenemos más que hablar.","Y yo en serio te digo que sigas tu camino."),"serio","",-1]],
 bien:[["Cuéntame algo de ti.","ti","sonrie","ti"],["Me alegro. Te dejo con lo tuyo.",c3("Vuelve pronto, ¿eh? Se te echa en falta.","Hasta otra. Ha estado bien.","Anda, ve. No ha estado mal."),"sonrie",""]],
 seco:[["¿Te molesta que pregunte?",c3("¡Qué va! Es que me pillas con la cabeza en otra cosa.","No. Solo que no hay mucho que contar.","Un poco. Pero peor es que no pregunten."),"neutral",""],["Otro día seguimos.",c3("Cuando quieras. Aquí me tienes.","Otro día, entonces.","Si no queda más remedio."),"asiente",""]],
 ti:[["¿Y te gusta esa vida?",c3("Casi siempre. Los días malos también pasan.","Es la que tengo, y la llevo bien.","Nadie me ha dado otra. Sirve."),"pensativo",""],["A mí me pasa algo parecido.",c3("¿Sí? Entonces ya somos dos. Me alegra saberlo.","No lo habría dicho. Es bueno saberlo.","Ya. Pues sabrás que no tiene arreglo fácil."),"asiente","",1]],
 secreto:[["No se lo contaré a nadie.",c3("Lo sé. Por eso te lo he contado.","Gracias. Contaba con ello.","Más te vale. …Gracias."),"asiente","",1],["¿Y qué piensas hacer?",c3("Todavía no lo sé. Hablarlo ya me ha ayudado.","Esperar y ver. No tengo prisa.","Lo que pueda. Como siempre."),"pensativo",""]],
 rumor:[["¿Tú crees que es verdad?",c3("Algo habrá. La gente no inventa tanto.","La mitad, como mucho.","Yo solo repito lo que oigo."),"pensativo",""],["Iré a mirarlo.",c3("Ten cuidado, y luego me cuentas cómo ha ido.","Si ves algo, avísame.","Allá tú. Luego no digas que no te avisé."),"asiente","",1]],
 zona:[["¿Algún consejo más?",c3("Sal de día, lleva comida y vuelve antes de que te pese el cansancio.","Ve con la bolsa preparada y no pelees sin fuerzas.","Sí: no vayas solo a hacerte el valiente."),"serio",""],["Tendré cuidado.",c3("Así me gusta. Quiero verte volver.","Bien. Con eso ya llevas media ventaja.","Eso dicen todos. Cumple."),"asiente","",1]]};
window.hiloCharla=J=>{const{fecha,linea,pasar,TIEMPO,charlaHoy,cambiarRel,aprecia,histEstado,confDe,tramoConf,abrirHist,encargosVivos,opcionesEscolta,opcionesCompania,enGrupo,histH,decir,guardar,pintarRel,delGremio,nivelMat,crearEncargo,notas,actualizarPanel,opciones,sigRumor,temasDe,primerNombre,histOpciones,charlaMenu}=J;
const hiloDe=()=>J.charla.hilo=J.charla.hilo||{pasos:0,dichos:{},vuelta:0};
const caracter=id=>{const h=(DIALOGO[id]||{}).halago;return h>0?"calido":h<0?"aspero":"sereno"};
const deTurno=l=>l[hiloDe().pasos%l.length];
function opcionesReaccion(id){const h=hiloDe(),O=OPCIONES_NPC[id]||{};
 return(REACCION_A[h.gesto]||[]).filter(k=>!h.dichos["r_"+k]).map(k=>{const di=k==="amable"&&O.halago?O.halago.replace(/([^!?.…])$/,"$1."):deTurno(REACCION[k].di);
  return[di,()=>{const r=REACCION[k][caracter(id)];h.dichos["r_"+k]=1;linea("yo",di);pasar(TIEMPO.charla);if(r.abre){h.abierto=1;h.cerrado=0}if(r.cierra&&!h.asunto)h.cerrado=1;
   const t=deTurno(r.t);if(r.rel&&charlaHoy(id,"halago")){const d=cambiarRel(id,r.rel,r.rel>0?"Supo qué decirle":"Le soltó un halago que no le gustó",1);if(d)linea("",aprecia(id,d))}
   responder(id,t,r.g,r.cierra&&!h.asunto?"cierra":r.abre?"abre":r.rel>0?"bien":"seco")}]})}
// ---------- el asunto que asoma ----------
// Como mucho uno por charla: su historia pendiente, un camino que no quiere hacer a solas, un favor o una pista de lo que podría pedirte.
const ASOMA={cue:["Se calla un momento, como si le quedara algo por decir.","Mira a otro lado antes de seguir.","Va a añadir algo y se lo piensa."],di:["Hay algo más, ¿verdad?","Eso no es todo, ¿no?","¿Qué ha pasado?"]};
function asuntoDe(id){const h=hiloDe(),S=histEstado(),c=confDe(id);
 const b=((J.E.hist||{}).pend||[]).map(p=>HISTORIAS.find(b=>b.id===p.id)).find(b=>b&&b.npc===id&&!b.busca);
 if(b)return h.pasos>=HILO.pasosHistoria?{abre:()=>abrirHist(b.id)||responder(id,"Luego te lo cuento. Ahora no es buen momento.","neutral","r")}:null;
 if(c<=-2||h.cerrado||!(h.abierto||h.pasos>=HILO.pasosFavor)||encargosVivos().some(x=>x.npc===id)||encargosVivos().length>=HIST.maxEnc)return null;
 const esc=J.E.escolta?null:opcionesEscolta(id)[0];if(esc)return{abre:esc[1]};
 const f=favorDe(id);if(f)return{favor:1,abre:antes=>contarFavor(id,f,antes)};
 const p=pistaEncargo(id,histH(),S);return p?{abre:()=>responder(id,p,"pensativo")}:null}
// Todo lo que responde pasa por aquí: suma un paso, guarda el gesto para ofrecerte reacciones y mira si asoma algo.
function responder(id,t,g,rama){const h=hiloDe();h.pasos++;h.gesto=g||"neutral";h.vuelta=0;h.rama=rama||"";const a=h.asunto?null:asuntoDe(id);let acc="";
 if(a){h.asunto=1;if(a.favor&&h.abierto){a.abre(t);return}
  acc=deTurno(ASOMA.cue);h.sigue=[deTurno(ASOMA.di),()=>{h.sigue=null;h.gesto="";linea("yo",deTurno(ASOMA.di));a.abre()}]}
 decir({dice:t,gesto:h.gesto,accion:acc});guardar();pintarRel(id);charlaMenu(id)}
// ---------- favores ----------
// D.pide (charlas.js y fichas): [meta, especie o material, cantidad, K, título, objetivo]. Lo que dice al contártelo está en pedidos.js, por título.
function favorDe(id){const pj=J.E.pj,r=((J.E.charlas||{})[id])||{},hoy=fecha(J.E.min).diaAbs,h=hiloDe();
 if(delGremio(id)&&!J.E.gremio||r.favor!==undefined&&hoy-r.favor<HILO.esperaFavor||r.noFavor===hoy)return null;
 const nm=nivelMat(),niv=f=>f[0]==="cazar"?(ESPECIES[f[1]]||{}).nivel:nm[f[1]];
 const enZona=f=>h.zona&&Object.values(MAPAS).some(m=>m.zona===h.zona&&(m.spawns||[]).some(s=>s.especie===f[1]||(FICHA[s.especie]&&[...(FICHA[s.especie].mat||[]),FICHA[s.especie].extra].some(q=>q&&q[0]===f[1]))));
 const peso=f=>Math.abs(niv(f)-pj.nivel)+(enZona(f)?-100:0)+(f[4]===r.ultFavor?50:0); // primero, lo de la zona por la que preguntaste; no repite el último si hay otro
 return(DIALOGO[id].pide||[]).filter(f=>niv(f)&&niv(f)<=pj.nivel+1).sort((a,b)=>peso(a)-peso(b))[0]||null}
function contarFavor(id,f,antes){const h=hiloDe(),C=J.E.charlas=J.E.charlas||{},r=C[id]=C[id]||{},k=caracter(id);h.sigue=null;h.gesto="";
 decir({dice:(antes?antes+" ":"")+((PEDIDOS[id]||{})[f[4]]||f[5]),gesto:"pensativo"});guardar();pintarRel(id);
 const si=()=>{linea("yo","Cuenta conmigo.");pasar(TIEMPO.charla);const out={lineas:[]},err=crearEncargo({meta:f[0],especie:f[0]==="cazar"?f[1]:undefined,material:f[0]==="entregar"?f[1]:undefined,cantidad:f[2],K:f[3],titulo:f[4],objetivo:f[5]},id,out);
   if(err)return responder(id,"Ahora mismo no puedo pedirte eso. Ya hablaremos.","neutral");
   r.favor=fecha(J.E.min).diaAbs;r.ultFavor=f[4];notas(out);actualizarPanel();responder(id,{calido:"¿Lo harías? ¡Qué peso me quitas de encima!",sereno:"Gracias. Aquí estaré cuando vuelvas.",aspero:"Bien. No tardes más de lo que haga falta."}[k],"asiente")},
  no=()=>{linea("yo","Ahora no puedo.");pasar(TIEMPO.charla);r.noFavor=fecha(J.E.min).diaAbs;responder(id,{calido:"No pasa nada. Ya me las arreglaré.",sereno:"Lo entiendo. Cada cual lleva lo suyo.",aspero:"Pues no se hable más."}[k],"neutral")},
  cuanto=()=>{linea("yo","¿Y qué hay para mí?");pasar(TIEMPO.charla);decir({dice:{calido:"Lo justo, faltaría más: ",sereno:"No te lo pediría gratis: ",aspero:"Directo al grano. Bien: "}[k]+dinero(premioMision({K:f[3],nivel:J.E.pj.nivel}).cobre)+", al terminar.",gesto:"asiente"});opciones([["Cuenta conmigo",si],["Ahora no puedo",no]])};
 opciones([["Cuenta conmigo",si],["¿Y qué hay para mí?",cuanto],["Ahora no puedo",no]])}
// ---------- de qué hablar ----------
// Lista completa, en orden, de lo que se puede sacar con ese vecino ahora mismo: [clave, botón, función]. Lo dicho no vuelve a salir hasta la próxima charla.
const ZONA_VADO={ribera:"la Ribera",bosque:"el Bosque Hondaverde",faldas:"las Faldas",mina:"la Mina Honda"};
// Con qué puedes empezar: cómo le va (una vez al día), su secreto, un tema nuevo, la compañía y, una vez tras cada suceso, lo suyo, un aviso o un rumor.
function temasCharla(id){const D=DIALOGO[id],O=OPCIONES_NPC[id]||{},sin=O.sin||[],S=histEstado(),c=confDe(id),h=hiloDe(),C=J.E.charlas=J.E.charlas||{},r=C[id]=C[id]||{},ya=r.ya=r.ya||{};
 const di=(k,txt,f)=>[k,txt,()=>{h.dichos[k]=1;linea("yo",txt);pasar(TIEMPO.charla);f()}],tema=x=>["t_"+x.t.id,"✦ "+(x.t.pregunta||x.t.tema),()=>{h.dichos["t_"+x.t.id]=1;hablarTema(id,x)}];
 const zona=z=>ALDEA.zonas.find(x=>x.id===z)||{},zonas=Object.keys(D.zona||{}).filter(z=>!ya["z_"+z]&&!S.vencido({ribera:"juncia",bosque:"corteza",mina:"engendro"}[z]||zona(z).jefe)); // a quien ya venció al jefe de la zona no hace falta advertirle
 // sello: cambia cuando pasa algo (una historia suya, un jefe caído); lo que ya le preguntaste vuelve entonces
 const sello=HISTORIAS.filter(b=>b.npc===id&&histH().hechas[b.id]).length+"."+(J.E.vencidos||[]).length,l=[];
 const hoy=fecha(J.E.min).diaAbs;
 if(ya.tal!==hoy)l.push(di("tal","¿Qué tal todo?",()=>{const t=tramoConf(c);ya.tal=hoy;if(t>=1&&charlaHoy(id,"charla")){const d=cambiarRel(id,1,"Charló un rato sin prisa",1);if(d)linea("",aprecia(id,d))}responder(id,D.tal[t],["serio","neutral","sonrie","sonrie"][t],"r")}));
 l.push(...temasDe(id).filter(x=>x.nuevo).map(tema));
 if(D.sec&&c>=D.sec[0]&&!r.sec)l.push(di("ti",O.ti||"Háblame de ti",()=>{const R=J.E.relaciones[id],antes=O.tras&&((R||{}).recuerdos||[]).includes("Le confió un secreto");r.sec=1;if(R&&!(R.recuerdos||[]).includes("Le confió un secreto"))R.recuerdos=[...(R.recuerdos||[]),"Le confió un secreto"].slice(-8);responder(id,antes?O.tras:D.sec[1],antes?"pensativo":"triste","secreto")}));
 if(c>-2&&O.propia&&ya.propia!==sello)l.push(di("propia",O.propia[0],()=>{ya.propia=sello;const f=fecha(J.E.min),[t,g]=O.propia[1]({E:J.E,S:J.histCharla(),pj:J.E.pj,dia:f.diaAbs,mes:Math.max(0,MESES.indexOf(f.mes)),h:f.h,rota:n=>{const v=(r.pro||0)%n;r.pro=(r.pro||0)+1;return v}});responder(id,t,g,"r")}));
 if(c>-2){zonas.forEach(z=>l.push(di("z_"+z,`¿Qué sabes de ${ZONA_VADO[z]||zona(z).nombre||z}?`,()=>{ya["z_"+z]=1;h.zona=z;responder(id,D.zona[z],"pensativo","zona")})));
  if(!sin.includes("rumores")&&ya.rumor!==sello)l.push(di("rumor",O.rumor||"¿Qué se cuenta por ahí?",()=>{ya.rumor=sello;responder(id,sigRumor(id),"pensativo","rumor")}))}
 const v=opcionesCompania(id);if(enGrupo(id))l.push(["viaje","Sobre nuestro viaje…",()=>opciones([...v,["Hablar de otra cosa",()=>charlaMenu(id)]])]);else if(h.pasos>=HILO.pasosFavor)v.forEach((x,i)=>l.push(["compa"+i,...x]));
 return l.filter(([k])=>!h.dichos[k])}
// Las que siguen a lo último que dijiste. "r": reaccionas a lo que te ha contado.
function opcionesRama(id){const h=hiloDe();if(h.rama==="r")return opcionesReaccion(id);
 return(RAMAS[h.rama]||[]).map(([di,resp,g,sig,rel])=>[di,()=>{linea("yo",di);pasar(TIEMPO.charla);
   const D=DIALOGO[id],t=resp==="ti"?(confDe(id)<=-2?"No te conozco tanto.":D.ti):resp[caracter(id)];
   if(rel&&charlaHoy(id,"cierre")){const d=cambiarRel(id,rel,rel>0?"Charló con interés":"Le habló de malas maneras",1);if(d)linea("",aprecia(id,d))}
   responder(id,t,g,resp==="ti"&&confDe(id)<=-2?"":sig)}])}
// Nunca más de HILO.max respuestas: primero lo pendiente. Al empezar, de qué hablar; después, solo lo que sigue a lo dicho.
function opcionesCharla(id,urgente){const h=hiloDe(),fijo=[...histOpciones(id),...(J.E.escolta&&J.E.escolta.id===id?opcionesEscolta(id):[]),...urgente,...(h.sigue?[h.sigue]:[])];
 const T=temasCharla(id),inicio=h.rama===undefined,compa=T.filter(([k])=>/^(viaje|compa)/.test(k));
 const l=[...fijo,...(inicio?T:[...opcionesRama(id),...compa]).map(x=>x.length>2?x.slice(1):x)];
 if(!inicio||l.length<=HILO.max)return l;
 const n=HILO.max-1,i=h.vuelta<l.length?h.vuelta:0;
 return[...l.slice(i,i+n),["Hablar de otra cosa…",()=>{h.vuelta=i+n;charlaMenu(id)}]]}
function hablarTema(id,x){const t=x.t;linea("yo",t.pregunta||`Cuéntame sobre ${t.tema.toLowerCase()}.`);pasar(TIEMPO.charla);
 const tr=tramoConf(confDe(id)),rec=(J.E.relaciones[id]||{}).recuerdos||[],C=J.E.charlas=J.E.charlas||{},r=C[id]=C[id]||{},T=r.temas=r.temas||{},antes=T[t.id];
 let txt=x.txt;const m=(t.mem||[]).find(([k])=>rec.some(r=>r.includes(k)));if(m)txt=m[1]+txt;
 if(!x.nuevo)txt=x.luego||(YA_DICHO[id]||"Ya te lo conté, pero va otra vez. ")+txt;
 T[t.id]=x.ver;if(t.cita)r.ult={id:t.id,dia:fecha(J.E.min).diaAbs};
 if(!antes&&tr>=2){const d=cambiarRel(id,1,"Le escuchó hablar de "+t.tema.toLowerCase(),1);if(d)linea("",aprecia(id,d))}
 responder(id,txt,x.g,"r")}
return{hiloDe,opcionesCharla,temasCharla,favorDe}};
