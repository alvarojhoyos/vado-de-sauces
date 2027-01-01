// Quién está en los sucesos que ponen su objeto en el mapa. No se dibujan personas por código (Alvaro, 26-12-2026):
// - Con un animal o criatura que ya tiene dibujo en arte/, se ve ese dibujo junto al objeto.
// - Con una persona, el suceso espera: no aparece ni se rumorea hasta que exista su dibujo, obj_<id>.png (lista y tamaño en docs/dibujos-que-faltan.md).
// Un PNG propio del suceso (obj_<id>) manda siempre.
{
const ANIMALES={
 ph_s_potro:"obj_yegua",ph_s_dados:"esqueleto_jinete_frente_0",ph_g_relevo:"esqueleto_jinete_frente_0",ps_s_cepo:"lobo_lado_0",
 os_s_criado:"ahogado_frente_0",os_g_barquero:"ahogado_frente_0",mq_s_registro:"momia_frente_0",mq_g_sopa:"momia_frente_0",
 al_s_zorra:"zorro_nieve_lado_0",al_g_eco:"oso_hielo_frente_0",au_g_gato:"mascota_gato_frente_0"};
const ESPERAN=[
 "carro_volcado","peaje_puente","ph_s_herido","ph_s_dientes","ph_g_encina","ph_g_mozo","ps_s_nieto","ps_g_boda",
 "ps_g_gaitero","ps_g_ancla","ps_g_escalon","os_s_cantaro","os_s_odres","os_g_hamaca","os_g_vigia","os_g_columpio",
 "os_g_botella","os_g_puerta","os_g_mudanza","mq_s_eco","mq_s_lacre","mq_g_apuesta","mq_g_camello","mq_g_escuela",
 "mq_g_carta","ho_s_vale","ho_s_barca","ho_g_pala","ho_g_carrera","ho_g_pareja","ho_g_herrero","ho_g_pescador",
 "ho_g_soplador","al_s_ogo","al_g_trineo","al_g_canto","al_g_nudo","al_g_nombre","al_g_correo","rl_s_peaje",
 "rl_s_novia","rl_g_cartero","rl_g_verde","rl_g_practicas","rl_g_coro","rl_g_barril","rl_g_leccion","rl_g_mentiras",
 "au_s_pan","au_s_cola","au_g_cola","au_g_mapa","au_g_hermanas","au_g_barquitos","au_g_nombre","au_g_duelo",
 "au_g_relevo","au_g_rejilla"];
for(const id of ESPERAN){const s=SUCESOS.find(s=>s.id===id);if(!s){console.warn("figuras: no existe "+id);continue}
 const si=s.si;s.si=S=>!!ARTE["obj_"+id]&&(!si||!!si(S))}
const dibujo=n=>ARTE[n]||ARTE[n+"_lado_0"];
// Igual que hace el juego al preparar el mapa: el dibujo del objeto, siempre al doble de tamaño.
function base(tipo){const a=tipo==="pino"?pino():PROP[tipo](),k=a.px.esc===2?1:2,l=lienzoDe(a.px.g),img=document.createElement("canvas");img.width=l.width*k;img.height=l.height*k;
 const x=img.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(l,0,0,img.width,img.height);return{img,ox:a.ox,oy:a.oy,luz:a.luz}}
function componer(tipo,F){const b=base(tipo),fx=b.ox+b.img.width/2+6-F.width/4,fy=32-F.height/2;
 const x0=Math.min(fx,b.ox),y0=Math.min(fy,b.oy),x1=Math.max(fx+F.width/2,b.ox+b.img.width/2),y1=Math.max(32,b.oy+b.img.height/2);
 const c=document.createElement("canvas");c.width=Math.ceil(x1-x0)*2;c.height=Math.ceil(y1-y0)*2;const x=c.getContext("2d");
 x.drawImage(b.img,(b.ox-x0)*2,(b.oy-y0)*2);x.drawImage(F,(fx-x0)*2,(fy-y0)*2);
 return{px:pxDePNG(c),ox:Math.round(x0),oy:Math.round(y0),luz:b.luz}}
const ta=window.tipoArte;
window.tipoArte=o=>{const s=o.cambio,n=s&&s.op&&ANIMALES[s.id];if(!n||ARTE["obj_"+s.id])return ta(o);
 const F=dibujo(n);if(!F)return ta(o); // su dibujo aún no ha cargado
 const k="fig_"+s.id;if(!PROP[k]){const a=componer(o.tipo,F);PROP[k]=()=>a}return k};
window.ESPERAN_DIBUJO=ESPERAN;
}
