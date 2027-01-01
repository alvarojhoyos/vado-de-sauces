// Equipo propio de cada lugar (equipo-lugares.js): hechuras, piezas de jefe, legendarias de forja y tesoros. Uso: node herramientas/prueba_equipo_lugares.js
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage(),err=[];
 p.on('pageerror',e=>err.push(e.message));p.on('console',m=>['error','warning','assert'].includes(m.type())&&!/ERR_FILE_NOT_FOUND/.test(m.text())&&err.push(m.text().slice(0,200)));
 await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(3000);
 const r=await p.evaluate(()=>{const f=[],ok=(c,t)=>c||f.push(t),R={};
  const pj={nombre:"Prueba",raza:"humano",clase:"guerrero",nivel:30,cobre:1e9,pj:1,atr:{fue:30,des:20,int:20,per:20,sue:30,vit:20,agu:20,mag:10,vel:20,dff:20,dfm:20,car:10},inventario:[],equipo:{},oficios:{Herrería:100},recetas:[]};
  // hechuras
  for(const[aid,A]of Object.entries(ALDEAS))for(const id in A.tiendas||{}){const T=TIENDAS[id];if(!["herreria","almacen"].includes(T.tipo))continue;const l=T.vende(pj).filter(i=>i.ranura&&["Común","Poco común"].includes(i.rareza));
   ok(l.length&&l.every(i=>i.hechura===aid&&i.nombre.includes(HECHURAS[aid].etiqueta)),"hechura en "+id);ok(l.every(i=>valor(i)>0),"precio "+id)}
  // recetas
  const rec=Object.entries(RECETAS).filter(([k,r])=>r.da.unica);R.recetas=rec.length;
  for(const[id,r]of rec){ok(r.pide.every(([m,n])=>n>0&&itemBib(m)&&itemBib(m).nombre),"materiales "+id);ok(FICHA[r.da.esp].mat[2][0]===r.pide[0][0],"material raro "+id);
   const q={...pj,inventario:[],recetas:[id],legendarias:{},unicas:{}};
   for(const azar of[0,.999]){q.inventario=r.pide.map(([m,n])=>itemBib(m,n));r.pide.forEach(([m,n],i)=>q.inventario[i].n=n);
    const h=hacerReceta(q,id,{tipo:r.da.pieza[0],mano:15},()=>azar);ok(!h.error,id+" "+h.error);if(h.error)continue;const it=h.item;ok(it.unica&&it.nivel===r.nivel&&it.rasgos.length>0,"pieza "+id+" "+JSON.stringify(it))}}
  // una victoria da todo lo del jefe que pide cada una de sus dos piezas, con la peor y la mejor suerte
  R.jefes=JEFES_EQUIPO.length;for(const[j]of JEFES_EQUIPO)for(const azar of[0,.999]){const cae={};botin(crearMonstruoNivel(j,0,ESPECIES[j].nivel),()=>azar).items.forEach(i=>cae[i.id]=(cae[i.id]||0)+(i.n||1));
   const suyos=(FICHA[j].mat||[]).filter(Boolean).map(x=>x[0]);
   for(const k of["a","d"])RECETAS[`f_mj_${j}_${k}`].pide.forEach(([m,n])=>suyos.includes(m)&&ok((cae[m]||0)>=n,`${j}_${k}: pide ${n} de ${m} y caen ${cae[m]||0} (azar ${azar})`))}
  // frecuencia de una legendaria de forja
  let n=0;const N=20000;for(let i=0;i<N;i++){const it=acabarUnica(RECETAS.f_lf_metal,{...pj,legendarias:{}},"logrado",15);if(it.rareza==="Legendario")n++}R.legendaria=Math.round(1000*n/N)/10;
  ok(R.legendaria<=23.8,"legendaria demasiado probable");ok(acabarUnica(RECETAS.f_lf_metal,pj,"normal",0).rareza==="Raro","normal no sube");
  // cada intento sin legendaria sube el siguiente, se guarda en el personaje y se ve en la receta
  {const q={...pj,intentosLeg:{},legendarias:{}},R2=RECETAS.f_lf_metal,base=probLegendaria(q,"lf_metal",15);acabarUnica(R2,q,"normal",0);acabarUnica(R2,q,"defectuoso",0);acabarUnica(R2,q,"logrado",15,()=>.999);
   ok(q.intentosLeg.lf_metal===3&&probLegendaria(q,"lf_metal",15)===base+45,"no sube "+JSON.stringify(q.intentosLeg));ok(textoLegendaria(q,"lf_metal").includes("45 puntos"),"no se ve");
   const g=JSON.parse(JSON.stringify(q));ok(g.intentosLeg.lf_metal===3,"no se guarda");
   ok(acabarUnica(R2,q,"logrado",15,()=>0).rareza==="Legendario"&&!q.intentosLeg.lf_metal,"no se borra al salir");acabarUnica(R2,q,"logrado",15,()=>0);ok(!q.intentosLeg.lf_metal&&textoLegendaria(q,"lf_metal").startsWith("Ya la"),"ya hecha");
   ok(!acabarUnica(R2,{...pj,intentosLeg:{lf_metal:5}},"normal",0,()=>0).rareza.startsWith("Leg"),"sin obra lograda no hay legendaria")}
  // una partida de la 0.7.1 (sin intentosLeg) abre la mesa con el texto
  {const q={...pj,inventario:[],recetas:["f_lf_metal"],legendarias:{}};delete q.intentosLeg;ok(textoLegendaria(q,"lf_metal").includes("sube 15 puntos"),"texto en partida vieja");
   let html="";abrirMesa("forja",{E:{pj:q,bestiario:{}},esc:s=>String(s),conf:()=>3,resumen:()=>"",comparar:()=>"",abrirModal:h=>{html=h;document.getElementById("modal").innerHTML=h},cerrarModal:()=>{}});ok(html.includes("probabilidad"),"la receta no lo muestra")}
  // todas las piezas con nombre se pueden crear y puntuar
  R.piezas=Object.keys(UNICAS).length;for(const id in UNICAS){const it=UNICAS[id].venta?piezaUnica(id):piezaNombrada(id);ok(it.ranura&&valor(it)>0&&it.nivel>0,"pieza "+id);efectosPieza(it)}
  // tesoros: mapa, sitio y jefe
  for(const t of TESOROS){const M=MAPAS[t[2]];ok(M&&M.spawns.some(s=>s.especie===t[1]),"jefe de "+t[0]);ok(!M.objs.some(o=>o.x===t[3]&&o.y===t[4]&&o.tipo!=="cofre"),"sitio ocupado "+t[0])}
  for(const l of["torre_calma","oncellaves"])ok(Object.values(LUGARES[l].usos).some(u=>u.legendaria),"cofre de "+l);
  // aventuras: cada paso aparece solo cuando toca, se recorre con el mapa real y entrega una legendaria
  {const av=HALLAZGOS.filter(h=>h.propio);R.pasos=av.length;const fin={candil:"veta_sellada",nuno:"ph_final_callar",pertiga:"au_final_verdad"};
   for(const[id,flag]of Object.entries(fin)){const E={hist:{flags:{}},pj:{inventario:[],equipo:{}},min:12*60,plazo:0},ps=av.filter(h=>h.id.startsWith("av_"+id+"_"));
    ok(!hallazgoToca(E,ps[0]),id+" aparece antes de tiempo");E.hist.flags[flag]=1;
    ps.forEach((h,i)=>{ok(MAPAS[h.mapa]&&hallazgoToca(E,h),id+" paso "+i+" no toca");if(ps[i+1])ok(!hallazgoToca(E,ps[i+1]),id+" se salta un paso");
     E.min=h.noche?12*60:E.min;const c={E,aviso:()=>"aviso",pasar:()=>{},TIEMPO:{charla:5},contarZona:l=>l,darZona:it=>(E.pj.inventario.push(it),it.nombre),refrescar:()=>{}},o={usar:"hallo_"+h.id};
     if(h.noche){window.usarExtra(o,c);ok(!hallado(E,h),id+" se hace de día");E.min=23*60}window.usarExtra(o,c);ok(hallado(E,h),id+" paso "+i+" no queda hecho")});
    ok(E.pj.inventario.length===1&&E.pj.inventario[0].rareza==="Legendario",id+" no da su legendaria")}}
  ok(esMaterialDeJefe(itemBib(FICHA.corteza.mat[2][0])),"material raro no reconocido");
  return{f,R}});
 console.log(r.R,r.f.slice(0,15),err.slice(0,8));await b.close();process.exit(r.f.length||err.length?1:0)})();
