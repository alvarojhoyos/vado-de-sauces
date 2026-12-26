// Caminos entre aldeas y su sitio en el mapa total. PROPUESTO (22-12-2026): enlaces directos de prueba, mientras no exista el territorio que hay en medio.
// Para ampliar el mapa: cuando haya zonas nuevas entre dos aldeas, su fila [A, B] se cambia por [A, zona] y [zona, B]. No hay que tocar nada más.
{
// Sitio en el mapa total aprobado (T42, imagen de 1536×1024; 1 px = 1,04 km). Un pueblo o ciudad nuevos se añaden aquí con el id de su ficha.
const SITIOS={vado_de_sauces:[700,655],prado_hondo:[1000,830],pena_del_sauce:[200,560],oasis_salobre:[120,740],mesa_quebrada:[330,860],hornalba:[1380,720],albanieve:[620,485],redeluna:[870,620],aurelia:[835,600]};
// Dónde se escribe el nombre respecto a su punto (sin esto, debajo): Redeluna y Aurelia están muy juntas. Los sitios que no son aldea inicial llevan el punto más pequeño.
const ROTULO={redeluna:[2.8,2,"start"],aurelia:[-1.5,-2.6,"middle"]};
// Una boca es por donde el camino sale de un mapa: lado del borde, casilla del borde (en), ancho, suelo que se pinta [tipo,x,y,ancho,alto] y casilla del cartel.
const boca=(mapa,lado,en,ancho,cartel,...suelo)=>({mapa,lado,en,ancho,cartel,suelo});
const RUTAS=[
 [boca("ribera_1","abajo",30,2,[33,27],["tierra",30,16,2,14]),boca("ph_plaza","arriba",13,2,[12,2],["tierra",13,0,2,5])],
 [boca("llanos_3","arriba",8,2,[10,3],["tierra",8,0,2,13]),boca("trampas_2","abajo",19,2,[22,27],["tierra",19,15,2,15])],
 [boca("bosque_1","abajo",20,2,[23,27],["sendero_bosque",20,16,2,14]),boca("caravanas_2","arriba",28,2,[30,3],["tierra",28,0,2,16])],
 [boca("bosque_3","izq",14,1,[2,13],["sendero_bosque",0,14,11,1]),boca("terrazas_1","der",18,1,[37,17],["tierra",22,18,18,1])],
 [boca("terrazas_2","abajo",20,2,[23,27],["tierra",20,16,2,14]),boca("palmeral_1","arriba",20,2,[23,3])],
 [boca("salinas_2","abajo",18,2,[21,27],["tierra",18,16,2,14]),boca("mq_plaza","arriba",5,2,[7,2],["tierra",5,0,2,4])],
 [boca("carrizo_1","arriba",28,2,[30,3],["tierra",28,0,2,16]),boca("laderas_1","abajo",19,2,[22,27],["tierra",19,16,2,14])],
 [boca("cantera_1","der",19,1,[37,20],["tierra",22,19,18,1]),boca("trampas_1","izq",17,1,[2,16],["tierra",0,17,19,1])],
 // Primer tramo del continente (23-12-2026): del Vado a Aurelia por Redeluna. El tercer dato son los minutos de juego que cuesta la etapa.
 [boca("ribera_2","der",21,1,[37,20],["grava",25,21,15,1]),boca("camino_1","izq",15,2,[2,13]),180],
 [boca("rl_plaza","der",20,2,[37,22]),boca("vega_1","izq",20,2,[2,18]),120],
 [boca("alto_2","der",22,1,[37,21]),boca("vega_2","izq",15,2,[2,13]),90]];
const RUMBO={arriba:"Norte",abajo:"Sur",izq:"Oeste",der:"Este"},CONTRA={arriba:"abajo",abajo:"arriba",izq:"der",der:"izq"};
const aldeaDe=b=>aldeaDeMapa(b.mapa);
// Casillas del borde que ocupa la boca, y la casilla de dentro donde se aparece al llegar.
const borde=b=>{const M=MAPAS[b.mapa],v=b.lado==="arriba"||b.lado==="abajo";return v?{x:b.en,y:b.lado==="arriba"?0:M.h-1,w:b.ancho,h:1}:{x:b.lado==="izq"?0:M.w-1,y:b.en,w:1,h:b.ancho}};
const llegada=b=>{const s=borde(b);return{arriba:[s.x,1],abajo:[s.x,s.y-1],izq:[1,s.y],der:[s.x-1,s.y]}[b.lado]};
const leguas=(a,b)=>Math.round(Math.hypot(SITIOS[a][0]-SITIOS[b][0],SITIOS[a][1]-SITIOS[b][1])*1.04/5.5/5)*5;
function abrir(b,otra,min){const m=MAPAS[b.mapa],s=borde(b),dentro=(x,y,[X,Y,w,h])=>x>=X&&x<X+w&&y>=Y&&y<Y+h,A=aldeaDe(b),B=aldeaDe(otra),[lx,ly]=llegada(b);
 const tramos=[[s.x,s.y,s.w,s.h],[lx,ly,s.w,s.h],...b.suelo.map(r=>r.slice(1))],[cx,cy]=b.cartel;
 b.suelo.forEach(([k,x,y,w,h])=>rect(m,k,x,y,w,h));
 // Quita lo que tape el camino (árboles del cerco, vallas, matas) y el cartel puesto antes: así se puede repetir sobre un mapa guardado desde el editor.
 m.objs=m.objs.filter(o=>o.tipo==="casa"||!(o.x===cx&&o.y===cy)&&!tramos.some(t=>dentro(o.x,o.y,t)||(o.solido||[]).some(([x,y])=>dentro(x,y,t))));
 obj(m,"cartel",cx,cy,{texto:`${RUMBO[b.lado]}: camino de ${ALDEAS[B].nombre} (${ALDEAS[B].region}), a unas ${leguas(A,B)} leguas.`});
 m.salidas=m.salidas.filter(q=>!(q.x<s.x+s.w&&s.x<q.x+(q.w||1)&&q.y<s.y+s.h&&s.y<q.y+(q.h||1)));
 m.salidas.push({...s,destino:otra.mapa,horas:0,llegada:llegada(otra),dir:CONTRA[otra.lado],ruta:1,...(min?{min}:{})})}
window.abrirCaminos=()=>RUTAS.forEach(([a,b,min])=>{abrir(a,b,min);abrir(b,a,min)});
abrirCaminos();{const dm=window.decorarMapas;window.decorarMapas=()=>{if(dm)dm();abrirCaminos()}} // también sobre los mapas guardados desde el editor
if(window.puntosAlAgua)puntosAlAgua(); // las mazmorras cargan después de pesca.js
const VECINAS=[...new Map(RUTAS.map(([a,b])=>[aldeaDe(a),aldeaDe(b)]).map(p=>[p.join(),p])).values()];
// Mapa del continente en la pestaña Mapa: las aldeas donde ya estuviste y las que anuncian los carteles de sus caminos.
window.continenteHTML=(zonas,aqui,E,sinClic)=>{const vistas=Object.keys(SITIOS).filter(id=>ALDEAS[id].zonas.some(z=>zonas.includes(z.id))),caminos=VECINAS.filter(p=>p.some(id=>vistas.includes(id))),salen=[...new Set([...vistas,...caminos.flat()])];
 const P=id=>[SITIOS[id][0]/15.36,SITIOS[id][1]/15.36]; // el mapa de la presentación mide 1536×1024
 return`<h2>Eredia</h2><svg viewBox="0 0 100 66.67" class="valle eredia"><image href="arte/intro/mapamundi.png" width="100" height="66.67"/>${caminos.map(([a,b])=>{const[x1,y1]=P(a),[x2,y2]=P(b);return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`}).join("")}${salen.map(id=>{const[x,y]=P(id),[rx,ry,an]=ROTULO[id]||[0,3.8,"middle"];return`<g class="${[id===aqui?"aqui":"",vistas.includes(id)?sinClic?"":"zona":"oidas"].join(" ").trim()}" data-aldea="${id}">${indicioPend(E,id)?`<circle class="indicio" cx="${x}" cy="${y}" r="4"/>`:""}<circle cx="${x}" cy="${y}" ${ALDEAS[id].tipo==="aldea_inicial"?`r="1.4"`:`style="r:1"`}/><text x="${x+rx}" y="${y+ry}" style="text-anchor:${an}">${ALDEAS[id].nombre}</text></g>`}).join("")}${window.mazmorraSitios?mazmorraSitios(zonas,([x,y])=>[x/15.36,y/15.36]):""}${norteHTML(E)}</svg>${norteTexto(E)}<p>Los puntos huecos son aldeas de las que solo has leído el nombre en un cartel.</p>`};
// Cada aldea guarda su tablón. Al cambiar de aldea se deja el de antes y se saca el de aquí; los encargos aceptados van contigo.
window.tablonDeAqui=(M,natal,dia)=>{const de=M.aldea||natal,a=ALDEA.id;M.aldea=a;if(de===a)return;const T=M.tablones=M.tablones||{};
 if(M.tablon)T[de]={tablon:M.tablon,dia:M.dia};const g=T[a];delete T[a];
 if(!g){delete M.tablon;return} // primera visita: avanzarTablon pone los avisos del primer día
 M.tablon=g.tablon.filter(p=>{const m=MISIONES.find(x=>x.id===p.id);return M.activas[p.id]!==undefined||m&&deAqui(m)&&(M.enfria[p.id]||0)<=dia});M.dia=g.dia;
 Object.keys(M.activas).forEach(id=>{if(!M.tablon.some(p=>p.id===id))M.tablon.push({id,desde:dia,hasta:dia+TABLON.minDur})})};
window.RUTAS_CAMINO={RUTAS,VECINAS,SITIOS,borde,llegada}; // para las pruebas
}
