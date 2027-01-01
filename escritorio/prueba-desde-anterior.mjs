// Prueba en Windows al poner el juego nuevo en el sitio de la versión publicada anterior. Si la anterior es de antes de la 0.7.1,
// su partida se borra y una creada con el juego nuevo se conserva al volver a abrir. Si es de la 0.7.1 o posterior, se conserva.
// Uso: node prueba-desde-anterior.mjs <exe publicado anterior> <exe nuevo>   (necesita playwright-core)
import { execFileSync, spawn } from "node:child_process";
import { copyFileSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";

const [anterior, nuevo] = process.argv.slice(2), espera = ms => new Promise(r => setTimeout(r, ms)), errores = [];
const DISCO = 90000;
const exige = (ok, que) => { if (!ok) throw new Error("FALLA: " + que); console.log("bien:", que); };
const datos = join(process.env.LOCALAPPDATA, "io.github.alvarojhoyos.vadodesauces"), puertoTxt = join(datos, "EBWebView", "DevToolsActivePort");
const cerrar = () => { try { execFileSync("taskkill", ["/F", "/T", "/IM", "vado-de-sauces.exe"]); } catch { /* ya cerrado */ } };
async function abrir(exe) {
  rmSync(puertoTxt, { force: true });
  spawn(exe, { stdio: "ignore" });
  for (let i = 0; i < 60; i++) {
    try {
      const b = await chromium.connectOverCDP("http://127.0.0.1:" + readFileSync(puertoTxt, "utf8").split("\n")[0].trim()), p = b.contexts()[0]?.pages()[0];
      if (p) { p.on("pageerror", e => errores.push(e.stack)); await p.waitForFunction(() => /Versión/.test(document.querySelector("#ttVer")?.textContent || ""), null, { timeout: 30000 }); return p; }
    } catch { /* aún no ha arrancado */ }
    await espera(1000);
  }
  throw new Error("el juego no abrió");
}
async function crear(p, nombre) {
  await p.click("#ttNueva"); await p.waitForSelector("#rito", { state: "visible" }); await p.click("[data-t=quien]"); await p.fill("#nombre", nombre); await p.click("#rito");
  await p.waitForFunction(() => _dbg.E?.pj?.nombre, null, { timeout: 30000 });
  await espera(8000); await p.reload(); await p.waitForSelector("#ttCont");
}
const leer = p => p.evaluate(() => ({ pj: _dbg.E?.pj, claves: Object.keys(localStorage).filter(k => k.startsWith("vado_p")).sort() }));
try {
  cerrar(); await espera(2000); rmSync(datos, { recursive: true, force: true });
  const juego = join(process.cwd(), "juego-anterior", "vado-de-sauces.exe");
  if (anterior !== juego) copyFileSync(anterior, juego);
  let p = await abrir(juego);
  console.log("anterior:", await p.textContent("#ttVer"));
  await crear(p, "Vera");
  const antes = await leer(p), borra = await p.evaluate(() => !localStorage.getItem("vado_epoca"));
  exige(antes.claves.length > 0, "hay una partida creada con la versión anterior (" + antes.pj.nombre + ")");
  await p.evaluate(() => localStorage.setItem("vado_opciones", JSON.stringify({ mando: "tap" })));
  // WebView2 puede tardar más de un minuto en pasar al disco lo escrito después del primer guardado: se espera antes de cerrar de golpe.
  await espera(DISCO); cerrar(); await espera(3000);
  copyFileSync(nuevo, juego); errores.length = 0;
  p = await abrir(juego);
  console.log("nueva:", await p.textContent("#ttVer"));
  let esperada = antes;
  if (borra) {
    exige((await leer(p)).claves.length === 0, "las partidas de la versión anterior se han borrado");
    const opciones = await p.evaluate(() => localStorage.getItem("vado_opciones"));
    exige(JSON.parse(opciones || "{}").mando === "tap", "los ajustes se conservan " + opciones);
    await crear(p, "Nora");
    esperada = await leer(p);
    await espera(DISCO); cerrar(); await espera(3000);
    p = await abrir(juego);
  }
  const despues = await leer(p);
  exige(esperada.claves.every(k => despues.claves.includes(k)), "la partida sigue guardada");
  exige(despues.pj?.nombre === esperada.pj.nombre && despues.pj.raza === esperada.pj.raza && despues.pj.clase === esperada.pj.clase, "el personaje es el mismo");
  await p.click("#ttCont"); await p.waitForSelector("#titulo", { state: "detached" });
  await espera(5000); await p.screenshot({ path: "desde-anterior.png" });
  exige(errores.length === 0, "«Continuar» abre la partida sin errores " + errores.join("\n"));
  console.log("PRUEBA CORRECTA");
} catch (e) { console.log(e); process.exitCode = 1; } finally { cerrar(); setTimeout(() => process.exit(), 1000); }
