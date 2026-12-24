// Copia el juego (index.html, *.js, aldeas/, lugares/, mapas/ y arte/) a dist/ para empaquetarlo. Admin (admin.js, probador.js y el editor de mapas) es solo del prototipo web.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
const raiz = join(import.meta.dirname, ".."), dist = join(import.meta.dirname, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
const SOLO_WEB = ["admin.js", "probador.js", "editor-mapas.js"];
for (const f of readdirSync(raiz)) if (f.endsWith(".js") && !SOLO_WEB.includes(f)) cpSync(join(raiz, f), join(dist, f));
for (const d of ["aldeas", "lugares", "mapas"]) cpSync(join(raiz, d), join(dist, d), { recursive: true });
// Los PNG que ya van dentro de las hojas no se copian sueltos (el juego no los pide): el .exe pesa la mitad.
const enHojas = new Set(readFileSync(join(raiz, "arte/hojas/atlas.js"), "utf8").match(/[\w-]+\/[\w-]+\.png/g));
const suelto = ruta => { const r = relative(join(raiz, "arte"), ruta).replaceAll("\\", "/"); return r.startsWith("hojas") || !/^(personajes|gestos)\/.*\.png$/.test(r) && !enHojas.has(r); };
cpSync(join(raiz, "arte"), join(dist, "arte"), { recursive: true, filter: suelto });
// Los mapas editados viven en la base de datos del prototipo; aquí se carga su copia antes que zonas.js.
const html = readFileSync(join(raiz, "index.html"), "utf8"), antes = '<script src="zonas.js">';
if (!html.includes(antes)) throw new Error("index.html ya no carga zonas.js: revisar dónde va mapas/nube.js");
writeFileSync(join(dist, "index.html"), SOLO_WEB.reduce((h, f) => h.replace(`<script src="${f}"></script>`, ""), html).replace(antes, '<script src="mapas/nube.js"></script>\n' + antes));
