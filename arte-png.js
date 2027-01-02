// ---------- Arte externo (lote 3): suelos, paredes, casas y árboles PNG sobre el dibujo por código ----------
// Cada PNG se usa solo si existe y mide lo mismo que la pieza de código; si no, sigue el dibujo por código.
{
const png=k=>{const c=arteDe(k);return c&&c.width===64&&c.height===64?pxDePNG(c):null};
const o={};for(const k of["pasto","tierra","adoquin","agua","arena","trigo","arado","madera","piedra_int","alfombra","puente","colina"])o[k]=SUELO[k];
for(const k of["tierra","adoquin","arena","trigo","arado","madera","piedra_int","alfombra","puente","colina"])SUELO[k]=(x0,y0,v)=>png("suelo_"+k)||o[k](x0,y0,v);
SUELO.agua=(x0,y0,v)=>png("suelo_agua_"+(v|0))||o.agua(x0,y0,v);
SUELO.pasto=(x0,y0,v)=>{const r=ruido(x0,y0,3);return png(v===1?"suelo_flores":"suelo_pasto_"+(r<.5?0:r<.8?1:2))||o.pasto(x0,y0,v)};
const pI=paredInt;
// Interiores de cada lugar (suelo_<pieza>_<aldea>.png). Estos archivos son solo para dentro de las casas:
// fuera, la misma aldea sigue con el suelo de siempre (las cornisas y cuevas usan piedra_int y pared_piedra).
const SOLO_DENTRO=/^suelo_((felpudo|madera|piedra_int|pared_yeso)_.+|pared_piedra_(aurelia|hornalba|pena_del_sauce|prado_hondo|redeluna))$/;
const de=(k,a)=>{const c=a&&ARTE["suelo_"+k+"_"+a];return c&&c.width===64&&c.height===64?pxDePNG(c):null};
const propio=k=>de(k,window.dentroDe)||(SOLO_DENTRO.test("suelo_"+k+"_"+ALDEA.id)?de(k,null):de(k,ALDEA.id))||(ARTE["suelo_"+k]&&ARTE["suelo_"+k].width===64&&ARTE["suelo_"+k].height===64?pxDePNG(ARTE["suelo_"+k]):null);
for(const k of["madera","piedra_int"])SUELO[k]=(x0,y0,v)=>propio(k)||o[k](x0,y0,v);
// Dentro, el suelo de adoquín usa la piedra de interior del lugar (hoy solo las casas del Oasis).
SUELO.adoquin=(x0,y0,v)=>de("piedra_int",window.dentroDe)||png("suelo_adoquin")||o.adoquin(x0,y0,v);
const pC=SUELO.pared_piedra;SUELO.pared_piedra=(x0,y0,v)=>propio("pared_piedra")||pC(x0,y0,v);
paredInt=(x0,y0,tipo)=>propio("pared_"+tipo)||pI(x0,y0,tipo);
// Del PNG del felpudo solo se copia la alfombrilla, para que vaya sobre el suelo real de la sala (madera o piedra).
window.ponFelpudo=t=>{const f=propio("felpudo");if(f)for(let j=12;j<53;j++)for(let i=3;i<61;i++)t.p(i,j,f.g[j][i]);return !!f};
// Árboles y casas: dibujarlos por código es lo más lento de preparar un pueblo, así que con un PNG de la misma medida ni se empieza.
const directo=(c,w,h,ox,oy)=>c&&c.width===w&&c.height===h?{px:pxDePNG(c),ox,oy}:null;
const _arbol=arbol;arbol=v=>directo(arteDe("obj_arbol_"+(v|0)),128,192,-16,-64)||_arbol(v);
const _pino=pino;pino=()=>directo(arteDe("obj_pino"),96,192,-8,-64)||_pino();
const _sauce=sauce;sauce=()=>directo(arteDe("obj_sauce"),352,352,-72,-144)||_sauce(); // cada aldea puede tener su propio sauce
const NOMBRE={espada:"gremio",sol:"templo",jarra:"taberna",yunque:"herreria",cama:"posada",saco:"almacen",pan:"horno"};
const claveCasa=e=>{if(e.letrero)return NOMBRE[e.letrero]||null;const t=e.techo==="rojo"?"roja":e.techo==="paja"?"paja":null,p=e.pared||"yeso";return t&&(p==="yeso"||p==="madera")?t+"_"+p:null};
const _casa=casa;casa=(w,h,e)=>{const W=w*64,H=h*64+16,k=claveCasa(e||{}),A="_"+ALDEA.id; // sin letrero: casa_vecinos_<aldea> (la de paja, casa_vecinos2_<aldea>)
 const az=(e||{}).techo==="azul"&&e.pared==="piedra"&&!e.letrero&&["azul_piedra"+A,"azul_piedra2"+A].find(q=>{const i=ARTE["casa_"+q];return i&&i.width===W&&i.height===H}); // casas de Aurelia: una por tamaño
 const s=!(e||{}).letrero&&((e||{}).techo==="paja"&&ARTE["casa_vecinos2"+A]?"vecinos2"+A:ARTE["casa_vecinos"+A]?"vecinos"+A:null),n=az||s||(k&&(ARTE["casa_"+k+A]?k+A:k)),c=n&&ARTE["casa_"+n];
 const r=directo(c,W,H,0,-(h-1)*32);if(!r)return _casa(w,h,e);
 r.png=n;return r}; // ambiente.js: qué dibujo lleva, para saber dónde echa humo
}
