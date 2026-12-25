// Quién está en cada suceso de los que ponen su objeto en el mapa: si el texto habla de una persona o un animal, se ve, no solo unas cajas o una tienda.
// Persona: "h|m raza piel pelo ropa" (se dibuja como un personaje). Animal: nombre de su dibujo en arte/. Un PNG propio del suceso (obj_<id>) manda sobre esto.
{
const H="h humano ",M="m humano ",N="h mediano ",n="m mediano ";
const FIGURAS={
 carro_volcado:H+"media castano marron",peaje_puente:H+"clara negro ocre",
 ph_s_potro:"obj_yegua",ph_s_herido:H+"clara castano negro",ph_s_dientes:H+"morena negro morado",ph_s_dados:"esqueleto_jinete_frente_0",ph_g_encina:H+"media rubio marron",
 ph_g_relevo:"esqueleto_jinete_frente_0",ph_g_mozo:N+"clara rubio ocre",
 ps_s_cepo:"lobo_lado_0",ps_s_nieto:"h enano media castano gris",ps_g_boda:M+"clara rubio blanco",ps_g_gaitero:H+"clara pelirrojo verde",ps_g_ancla:"h enano media negro azul",ps_g_escalon:"h enano morena castano marron",
 os_s_cantaro:M+"morena negro ocre",os_s_odres:H+"oscura negro gris",os_s_criado:"ahogado_frente_0",os_g_hamaca:H+"morena castano blanco",os_g_vigia:H+"morena blanco gris",
 os_g_columpio:H+"morena negro morado",os_g_botella:H+"oscura negro rojo",os_g_puerta:M+"oscura blanco blanco",os_g_barquero:"ahogado_frente_0",os_g_mudanza:M+"morena castano azul",
 mq_s_eco:M+"morena negro rojo",mq_s_lacre:H+"media castano verde",mq_s_registro:"momia_frente_0",mq_g_apuesta:H+"morena negro ocre",mq_g_camello:M+"media castano blanco",
 mq_g_escuela:N+"morena negro azul",mq_g_sopa:"momia_frente_0",mq_g_carta:H+"media pelirrojo marron",
 ho_s_vale:H+"media negro gris",ho_s_barca:M+"clara blanco morado",ho_g_pala:H+"morena blanco marron",ho_g_carrera:n+"media pelirrojo rojo",ho_g_pareja:M+"clara plata verde",
 ho_g_herrero:H+"media castano negro",ho_g_pescador:H+"morena plata azul",ho_g_soplador:H+"media blanco ocre",
 al_s_zorra:"zorro_nieve_lado_0",al_s_ogo:"h orco verde negro marron",al_g_trineo:M+"clara negro rojo",al_g_canto:H+"clara plata negro",al_g_nudo:H+"clara blanco marron",
 al_g_nombre:M+"clara blanco gris",al_g_correo:M+"clara castano marron",al_g_eco:"oso_hielo_frente_0",
 rl_s_peaje:H+"media plata marron",rl_s_novia:M+"clara castano blanco",rl_g_cartero:H+"clara rubio azul",rl_g_verde:M+"clara blanco verde",rl_g_practicas:H+"media negro negro",
 rl_g_coro:M+"clara plata morado",rl_g_barril:H+"media rubio gris",rl_g_leccion:M+"clara castano azul",rl_g_mentiras:H+"morena blanco azul",
 au_s_pan:H+"clara blanco blanco",au_s_cola:H+"clara blanco gris",au_g_cola:H+"media castano gris",au_g_mapa:H+"clara plata marron",au_g_hermanas:M+"clara plata negro",
 au_g_gato:"mascota_gato_frente_0",au_g_barquitos:n+"media castano rojo",au_g_nombre:H+"media negro blanco",au_g_duelo:H+"clara negro morado",au_g_relevo:H+"media blanco azul",au_g_rejilla:M+"media pelirrojo ocre"};
const SOLA=new Set(["ho_g_pala"]); // la figura sustituye al objeto: el texto no menciona ninguno
const dibujo=spec=>{const[g,raza,piel,peloColor,ropa]=spec.split(" ");
 return raza?spritePJ({genero:g==="m"?"femenino":"masculino",raza,piel,peloColor,ropa},"abajo",0):ARTE[spec]||(ARTE[spec+"_lado_0"]||ARTE[spec])};
// Igual que hace el juego al preparar el mapa: el dibujo del objeto, siempre al doble de tamaño.
function base(tipo){const a=tipo==="pino"?pino():PROP[tipo](),k=a.px.esc===2?1:2,l=lienzoDe(a.px.g),img=document.createElement("canvas");img.width=l.width*k;img.height=l.height*k;
 const x=img.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(l,0,0,img.width,img.height);return{img,ox:a.ox,oy:a.oy,luz:a.luz}}
function componer(id,tipo,F){const b=SOLA.has(id)?null:base(tipo),fx=b?b.ox+b.img.width/2+6-F.width/4:16-F.width/4,fy=32-F.height/2;
 const x0=Math.min(fx,b?b.ox:fx),y0=Math.min(fy,b?b.oy:fy),x1=Math.max(fx+F.width/2,b?b.ox+b.img.width/2:0),y1=Math.max(32,b?b.oy+b.img.height/2:32);
 const c=document.createElement("canvas");c.width=Math.ceil(x1-x0)*2;c.height=Math.ceil(y1-y0)*2;const x=c.getContext("2d");
 if(b)x.drawImage(b.img,(b.ox-x0)*2,(b.oy-y0)*2);x.drawImage(F,(fx-x0)*2,(fy-y0)*2);
 if(id==="ho_g_pala"){const X=(fx-x0)*2,Y=(fy-y0)*2;x.fillStyle="#7a4b2a";for(let i=0;i<26;i++)x.fillRect(X+36+i/2,Y+44+i,3,2);x.fillStyle="#b88a2e";x.fillRect(X+44,Y+70,16,8)} // la escoba
 return{px:pxDePNG(c),ox:Math.round(x0),oy:Math.round(y0),luz:b&&b.luz}}
const ta=window.tipoArte;
window.tipoArte=o=>{const s=o.cambio,spec=s&&s.op&&FIGURAS[s.id];if(!spec||ARTE["obj_"+s.id])return ta(o);
 const F=dibujo(spec);if(!F)return ta(o); // su dibujo aún no ha cargado
 const k="fig_"+s.id;if(!PROP[k]){const a=componer(s.id,o.tipo,F);PROP[k]=()=>a}return k};
window.FIGURAS=FIGURAS;
}
