// Copia el juego (index.html, *.js y arte/ si existe) a dist/ para empaquetarlo.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
const raiz = join(import.meta.dirname, ".."), dist = join(import.meta.dirname, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
for (const f of readdirSync(raiz)) if (f === "index.html" || f.endsWith(".js")) cpSync(join(raiz, f), join(dist, f));
if (existsSync(join(raiz, "arte"))) cpSync(join(raiz, "arte"), join(dist, "arte"), { recursive: true });
