// Avisa si vuelve a entrar un emoji en lo que ve el jugador. Uso: node herramientas/prueba_emojis.js
const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process");
const raiz=path.join(__dirname,"..");
// Emojis de Unicode (incluidos los que por defecto salen como texto, como ⚔ o ▶) y el selector de color U+FE0F.
const EMOJI=/[\p{Emoji}\p{Extended_Pictographic}\uFE0F\u20E3]/gu;
// Signos que forman parte del juego y se ven como letra: cifras y # * © ®, las flechas, los botones de PlayStation.
const PERMITIDOS=new Set([..."0123456789#*©®™○□△✕✦♪★◆●➜✓"]);
const INTERNAS=/^(herramientas|docs)\/|^(admin|probador|editor-mapas)\.|lock/;
const archivos=execFileSync("git",["ls-files"],{cwd:raiz,encoding:"utf8"}).split("\n")
  .filter(f=>/\.(js|mjs|html|css|json|rs|toml)$/.test(f)&&!INTERNAS.test(f));
const fallos=[];
for(const f of archivos){
  fs.readFileSync(path.join(raiz,f),"utf8").split("\n").forEach((linea,i)=>{
    // Los comentarios de línea no se ven; las imágenes en base64 no son texto.
    const t=linea.replace(/data:[^"')]{200,}/g,"").replace(/^\s*(\/\/|\/\*|\*).*/,"").replace(/^\/\/ Sonido del juego.*/,"")
      .replace(/&#(x?)([0-9a-f]+);|\\u\{([0-9a-f]+)\}/gi,(m,x,n,u)=>String.fromCodePoint(parseInt(n||u,x||u?16:10)));
    for(const m of t.matchAll(EMOJI))if(!PERMITIDOS.has(m[0]))
      fallos.push(`${f}:${i+1}  ${m[0]} U+${m[0].codePointAt(0).toString(16).toUpperCase()}  …${t.slice(Math.max(0,m.index-40),m.index+20)}…`);
  });
}
fallos.forEach(x=>console.log(x));
console.log(fallos.length?`FALLA: ${fallos.length} emoji(s) en ${archivos.length} archivos. Usa un icono de arte/iconos o una palabra.`:`OK: sin emojis en ${archivos.length} archivos.`);
process.exit(fallos.length?1:0);
