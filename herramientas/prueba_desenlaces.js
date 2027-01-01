// Los desenlaces de una charla llegan con el tiempo (H.verde). Uso, desde la raíz del repo: node herramientas/prueba_desenlaces.js
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage(),errs=[],A=[],ok=(c,t)=>A.push((c?'OK  ':'FALLA ')+t);
p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>sessionStorage.setItem('vado_sin_titulo','1'));
await p.goto('file://'+path.join(__dirname,'..','index.html')+'?aldea=hornalba');await p.waitForFunction(()=>window._dbg&&window.empezarPartida,null,{timeout:30000});
const r=await p.evaluate(()=>{
 empezarPartida(crearPersonaje({nombre:"Prueba",raza:Object.keys(RAZAS)[0],clase:"guerrero",talento:"",aspecto:{genero:"femenino"},personalidad:"",rasgos:[]}));
 const E=_dbg.E,{histEstado,histDecidir,histCharla,dejarVerde,verde,temasDe,revisarHistorias}=_dbg,histH=()=>_dbg.H;usarAldea("hornalba");E.hist=undefined;E.min=600;E.relaciones={elvira:{confianza:6}};
 const b=HISTORIAS.find(x=>x.id==="ho_elvira_arena"),n=b.esc.inicio,[t,ef,sig]=n.op[1],H=histH(),out={lineas:[]},r={};
 H.hechas[b.id]={dia:histEstado().dia,eleccion:t};histDecidir("h:"+b.id,ef,b,out);
 const tema=()=>temasDe("elvira").some(x=>x.t.id==="v_elvira_contrato");
 r.ya={tema:tema(),mundo:!!H.mundo.ho_buena_ceniza,marca:H.flags.ho_elvira_faltan===1,charla:!!histCharla().flags.ho_elvira_faltan,linea:out.lineas.some(l=>/En el pueblo/.test(l[0]))};
 E.min+=1440*2;revisarHistorias(1);r.dos={tema:tema()};
 // guardar y cargar no pierde la espera
 E.hist=JSON.parse(JSON.stringify(E.hist));
 E.min+=1440*2;revisarHistorias(1);r.cuatro={tema:tema(),mundo:!!histH().mundo.ho_buena_ceniza,resto:Object.keys(histH().verde).length};
 // una historia sin plazo propio: al día siguiente
 dejarVerde("f:x");const antes=verde("f:x");E.min+=1440;r.dia=[antes,verde("f:x")];
 // partida antigua: sin H.verde todo está disponible
 delete histH().verde;r.vieja={tema:tema()};
 return r});
ok(!r.ya.tema,'el contrato no se puede preguntar nada más decidir');ok(!r.ya.mundo&&!r.ya.linea,'el pueblo no cambia ni se anuncia al momento');
ok(r.ya.marca&&!r.ya.charla,'la marca queda guardada, pero la gente aún no habla de ella');ok(!r.dos.tema,'a los dos días aún no ha contestado Prado Hondo');
ok(r.cuatro.tema&&r.cuatro.mundo&&!r.cuatro.resto,'pasados los días salen el tema y el cambio del pueblo');ok(r.dia[0]&&!r.dia[1],'lo normal madura al día siguiente');
ok(r.vieja.tema,'una partida anterior no esconde nada');ok(!errs.length,'sin errores '+errs.slice(0,3).join(' | '));
console.log(A.join('\n'));await b.close();process.exit(A.some(x=>x[0]==='F')?1:0)})();
