const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto('file:///home/user/vado-de-sauces/index.html');await p.waitForTimeout(3500);
console.log(await p.evaluate(()=>[!!ARTE.eq_u_casco_vigia_frente,Object.keys(ARTE).filter(k=>k.startsWith("eq_")).join()]));const r=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=4*256;c.height=3*320;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#456';x.fillRect(0,0,c.width,c.height);
 ["humano","enano","elfo","orco"].forEach((raza,i)=>["abajo","der","arriba"].forEach((d,j)=>{const pj=crearPersonaje({nombre:"a",raza,clase:"guerrero",talento:"",aspecto:{raza,genero:"masculino",pelo:"corto",peloColor:"castano",piel:"media",rostro:"ovalado"},personalidad:"",rasgos:[]});pj.equipo.cabeza=piezaUnica("u_casco_vigia");
  x.drawImage(spritePJ(aspectoPJ(pj),d,0),i*256,j*320,256,320)}));return{u:c.toDataURL(),cl:Object.keys(CLASES),rz:Object.keys(RAZAS)}});
require('fs').writeFileSync('/tmp/w/cab.png',Buffer.from(r.u.split(',')[1],'base64'));console.log(r.cl.join(),r.rz.join(),err.slice(0,3));await b.close()})();
