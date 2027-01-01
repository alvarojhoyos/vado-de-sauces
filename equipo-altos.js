// Niveles 21 a 50: materiales, recetas, remedios y botín de las criaturas que suben con el jugador (zonas.js, crearMonstruoNivel).
// Va después de codice.js. El equipo de tienda de estos niveles sale de los tramos de zonas.js. Nada de esto aparece antes del nivel 23.
// Tramos: [hasta qué nivel de criatura, valor de referencia (nivel), piel, filo, gema]. piel = Poco común; filo y gema = Raro.
const TRAMOS_ALTOS=[[30,25,["piel_recia","Piel recia"],["colmillo_mellado","Colmillo mellado"],["ambar_turbio","Ámbar turbio"]],
 [40,35,["piel_cicatriz","Piel de cicatrices"],["esquirla_obsidiana","Esquirla de obsidiana"],["opalo_tormenta","Ópalo de tormenta"]],
 [100,45,["piel_coloso","Piel de coloso"],["pepita_mitrilo","Pepita de mitrilo"],["rubi_dormido","Rubí dormido"]]];
TRAMOS_ALTOS.forEach(([,n,piel,filo,gema],i)=>[[piel,"piel",1,"Poco común"],[filo,i===2?"lingote":"colmillo",2,"Raro"],[gema,"gema",2,"Raro"]].forEach(([[id,nombre],tipo,k,rareza])=>
 BIB.materiales[id]={nombre,tipo,rareza,valor:Math.round(MAT_F[k]*V(n)),d:"Lo sueltan las criaturas de las zonas altas"}));
// Botín: solo de criaturas por encima del nivel 20 que no sean jefes. Probabilidad de [piel, filo, gema]; las élites pueden dar 2 pieles.
const BOTIN_ALTO={esbirro:[.35,.05,.02],normal:[1,.15,.07],elite:[1,.35,.18]};
{const _b=botin;botin=function(m,rnd=Math.random){const r=_b(m,rnd),rg=ESPECIES[m.esp].rango,p=BOTIN_ALTO[rg];if(!p||!(m.N>20))return r;
 const t=TRAMOS_ALTOS.find(x=>m.N<=x[0])||TRAMOS_ALTOS[2];
 p.forEach((x,k)=>{if(rnd()<x*(k?1+BONO_BOTIN:1))r.items.push(itemBib(t[2+k][0],!k&&rg==="elite"&&rnd()<.5?2:1))});return r}}
// Remedios mayores.
Object.assign(OBJ,{
 pocion_mayor:{nombre:"Elixir mayor de Sauce",icono:"pocion",precio:80,vida:150,d:"Cura 150 de Vida"},
 pocion_vieja:{nombre:"Elixir viejo de Sauce",icono:"pocion",precio:170,vida:300,d:"Cura 300 de Vida"},
 tonico_mana_mayor:{nombre:"Rocío del Don mayor",icono:"tonico_mana",precio:110,mana:90,d:"Recupera 90 de Maná"},
 tonico_ene_mayor:{nombre:"Caldo de Fragua mayor",icono:"tonico_ene",precio:110,ene:90,d:"Recupera 90 de Energía"}});
const REMEDIO_NIVEL={pocion_mayor:23,tonico_mana_mayor:23,tonico_ene_mayor:23,pocion_vieja:38};
ampliarTiendas("almacen",(l,pj)=>[...Object.keys(REMEDIO_NIVEL).filter(id=>pj.nivel>=REMEDIO_NIVEL[id]).map(id=>consumible(id)),...l]);
// Recetas de forja: piezas Raras de nivel 25, 30, 35, 40, 45 y 50. La segunda de cada tramo lleva también su gema (y así cada mezcla es distinta).
// desde = nivel del personaje a partir del que se enseñan. El relleno lo calcula la regla de precios de forja.js.
if(NOMBRE_PIEZA.laud)SUST.laud=["Laúd","m"];
TRAMOS_ALTOS.forEach(([,ref,piel,filo,gema])=>[0,1].forEach(k=>{const N=ref+5*k,add=(id,nombre,pieza,clave,atr,fijos,relleno)=>{
  const r={mesa:"forja",nombre:`${nombre} de ${clave[1].toLowerCase()}`,da:{pieza,rareza:"Raro",nivel:N,clave:clave[0],...(atr?{atr}:{})},nivel:N,desde:N-2,gen:1};r.pide=rellenar(r,fijos,relleno);RECETAS[id+"_"+N]=r},g=k?[[gema[0],1]]:[];
 add("f_alta_arma","Armas",[...ARMAS_F,...(SUST.laud?["laud"]:[])],filo,null,[[filo[0],4+k],["lingote_hierro",2],...g],piel[0]);
 add("f_alta_arm","Ropa y escudos",["tela","cuero","malla","redondo","cometa"],piel,null,[["lingote_hierro",2],[piel[0],1],...(k?[[gema[0],3]]:[])],piel[0]);
 add("f_alta_joya","Joyas",["amuleto","anillo"],gema,{amuleto:"dfm",anillo:"vel"},[[gema[0],3+k],[filo[0],2],...(k?[[piel[0],1]]:[])],k?piel[0]:filo[0])}));
[["a_elixir_mayor","pocion_mayor",3,25,"ambar_turbio"],["a_rocio_mayor","tonico_mana_mayor",2,25,"piel_recia"],["a_caldo_mayor","tonico_ene_mayor",3,25,"piel_recia",["colmillo_mellado",1]],["a_elixir_viejo","pocion_vieja",3,40,"opalo_tormenta"]].forEach(([id,obj,n,nivel,rel,mas])=>{
 const r={mesa:"alquimia",nombre:OBJ[obj].nombre,da:{objeto:obj,n},nivel,desde:nivel-2};r.pide=rellenar(r,[["frasco",1],...(mas?[mas]:[])],rel);RECETAS[id]=r});
