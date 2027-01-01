// ---------- Arte externo (lote 3): suelos, paredes, casas y árboles PNG sobre el dibujo por código ----------
// Cada PNG se usa solo si existe y mide lo mismo que la pieza de código; si no, sigue el dibujo por código.
{
const png=k=>{const c=arteDe(k);return c&&c.width===64&&c.height===64?pxDePNG(c):null};
const o={};for(const k of["pasto","tierra","adoquin","agua","arena","trigo","arado","madera","piedra_int","alfombra","puente","colina"])o[k]=SUELO[k];
for(const k of["tierra","adoquin","arena","trigo","arado","madera","piedra_int","alfombra","puente","colina"])SUELO[k]=(x0,y0,v)=>png("suelo_"+k)||o[k](x0,y0,v);
SUELO.agua=(x0,y0,v)=>png("suelo_agua_"+(v|0))||o.agua(x0,y0,v);
SUELO.pasto=(x0,y0,v)=>{const r=ruido(x0,y0,3);return png(v===1?"suelo_flores":"suelo_pasto_"+(r<.5?0:r<.8?1:2))||o.pasto(x0,y0,v)};
const pI=paredInt;paredInt=(x0,y0,tipo)=>png("suelo_pared_"+tipo)||pI(x0,y0,tipo);
const sustituir=(r,c)=>{if(c&&c.width===r.px.w&&c.height===r.px.h)r.px=pxDePNG(c);return r};
const _arbol=arbol;arbol=v=>sustituir(_arbol(v),arteDe("obj_arbol_"+(v|0)));
const _pino=pino;pino=()=>sustituir(_pino(),arteDe("obj_pino"));
const _sauce=sauce;sauce=()=>sustituir(_sauce(),arteDe("obj_sauce")); // cada aldea puede tener su propio sauce
const NOMBRE={espada:"gremio",sol:"templo",jarra:"taberna",yunque:"herreria",cama:"posada",saco:"almacen",pan:"horno"};
const claveCasa=e=>{if(e.letrero)return NOMBRE[e.letrero]||null;const t=e.techo==="rojo"?"roja":e.techo==="paja"?"paja":null,p=e.pared||"yeso";return t&&(p==="yeso"||p==="madera")?t+"_"+p:null};
const _casa=casa;casa=(w,h,e)=>{const r=_casa(w,h,e),k=claveCasa(e||{}),A="_"+ALDEA.id; // sin letrero: casa_vecinos_<aldea> (la de paja, casa_vecinos2_<aldea>)
 const az=(e||{}).techo==="azul"&&e.pared==="piedra"&&!e.letrero&&["azul_piedra"+A,"azul_piedra2"+A].find(q=>{const i=ARTE["casa_"+q];return i&&i.width===r.px.w&&i.height===r.px.h}); // casas de Aurelia: una por tamaño
 const s=!(e||{}).letrero&&((e||{}).techo==="paja"&&ARTE["casa_vecinos2"+A]?"vecinos2"+A:ARTE["casa_vecinos"+A]?"vecinos"+A:null),n=az||s||(k&&(ARTE["casa_"+k+A]?k+A:k)),c=n&&ARTE["casa_"+n];
 if(c&&c.width===r.px.w&&c.height===r.px.h)r.png=n; // ambiente.js: qué dibujo lleva, para saber dónde echa humo
 return sustituir(r,c)};
}
