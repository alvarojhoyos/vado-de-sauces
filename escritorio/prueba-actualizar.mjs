// Prueba en Windows del botón «Actualizar»: un juego 0.0.1 baja de un servidor local el .exe que se entrega, se cambia solo y conserva las partidas.
// Uso: node prueba-actualizar.mjs <exe entregado> <versión entregada> <juego 0.0.1> [<otro juego 0.0.1>…]   (necesita playwright-core)
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { chromium } from "playwright-core";

const [entregado, version, ...juegos] = process.argv.slice(2), nuevo = readFileSync(entregado);
const huella = b => createHash("sha256").update(b).digest("hex"), espera = ms => new Promise(r => setTimeout(r, ms));
const exige = (ok, que) => { if (!ok) throw new Error("FALLA: " + que); console.log("bien:", que); };
let danado = false;
const servidor = createServer((q, r) => q.url === "/latest"
  ? r.end(JSON.stringify({ tag_name: "v" + version, assets: [{ name: "vado-de-sauces.exe", browser_download_url: "http://127.0.0.1:47700/exe", size: nuevo.length, digest: "sha256:" + (danado ? "0".repeat(64) : huella(nuevo)) }] }))
  : r.end(nuevo)).listen(47700, "127.0.0.1");
// Carpeta de datos real del juego, la misma que tendrá cualquier jugador.
const puertoTxt = join(process.env.LOCALAPPDATA, "io.github.alvarojhoyos.vadodesauces", "EBWebView", "DevToolsActivePort");
async function conectar() {
  for (let i = 0; i < 60; i++) {
    try {
      const b = await chromium.connectOverCDP("http://127.0.0.1:" + readFileSync(puertoTxt, "utf8").split("\n")[0].trim()), p = b.contexts()[0]?.pages()[0];
      if (p) { await p.waitForFunction(() => /Versión/.test(document.querySelector("#ttVer")?.textContent || ""), null, { timeout: 30000 }); return p; }
    } catch { /* aún no ha arrancado */ }
    await espera(1000);
  }
  throw new Error("el juego no abrió");
}
const cerrar = () => { try { execFileSync("taskkill", ["/F", "/T", "/IM", "vado-de-sauces.exe"]); } catch { /* ya cerrado */ } };
// «t» es la hora del último guardado automático y cambia sola cada pocos segundos; todo lo demás tiene que ser igual.
const partidas = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("vado_p")) o[k] = localStorage.getItem(k); } if (o.vado_partida_v1) o.vado_partida_v1 = JSON.stringify({ ...JSON.parse(o.vado_partida_v1), t: 0 }); return JSON.stringify(Object.entries(o).sort()); });
try {
  for (const juego of juegos) {
    console.log("==", juego);
    rmSync(puertoTxt, { force: true });
    spawn(juego, { stdio: "ignore" });
    let p = await conectar();
    exige(/0\.0\.1/.test(await p.textContent("#ttVer")), "abre la versión vieja");
    await p.waitForSelector("#ttAct");
    // Un personaje de verdad, creado en la versión vieja, y otro guardado aparte.
    const nombre = "Ana" + juegos.indexOf(juego);
    if (await p.evaluate(() => !_dbg.E)) {
      await p.click("#ttNueva"); await p.waitForSelector("#rito", { state: "visible" }); await p.click("[data-t=quien]"); await p.fill("#nombre", nombre); await p.click("#rito");
      await p.waitForFunction(() => _dbg.E?.pj?.nombre, null, { timeout: 30000 });
      await p.evaluate(() => { localStorage.setItem("vado_p_prueba", JSON.stringify({ id: "prueba", ...JSON.parse(JSON.stringify(_dbg.E)) })); });
      await espera(1000); await p.reload(); await p.waitForSelector("#ttAct");
    }
    const quien = await p.evaluate(() => _dbg.E.pj), antes = await partidas(p);
    exige(antes.length > 500, "hay partidas guardadas (" + quien.nombre + ")");
    await p.screenshot({ path: `aviso-${juegos.indexOf(juego)}.png` });
    danado = true; await p.click("#ttAct");
    await p.waitForFunction(() => /dañada/.test(document.querySelector("#ttErr").textContent), null, { timeout: 60000 });
    exige(huella(readFileSync(juego)) !== huella(nuevo) && await p.isEnabled("#ttAct"), "una descarga dañada no se instala y se puede reintentar");
    danado = false; rmSync(puertoTxt, { force: true }); await p.click("#ttAct");
    p = await conectar();
    exige((await p.textContent("#ttVer")).includes(version), "se reabre sola en la versión " + version);
    exige(huella(readFileSync(juego)) === huella(nuevo), "el programa es el que se entrega");
    exige(await partidas(p) === antes, "las partidas guardadas son idénticas (salvo la hora de guardado)");
    exige(JSON.stringify(await p.evaluate(() => _dbg.E.pj)) === JSON.stringify(quien), "el personaje sigue igual");
    await p.click("#ttCont"); await p.waitForSelector("#titulo", { state: "detached" });
    exige(true, "«Continuar» abre la partida");
    exige(!existsSync(juego + ".viejo") && !existsSync(juego + ".nuevo"), "no quedan archivos sobrantes");
    await p.screenshot({ path: `actualizado-${juegos.indexOf(juego)}.png` });
    cerrar(); await espera(3000);
  }
  console.log("PRUEBA CORRECTA");
} catch (e) { console.log(e); process.exitCode = 1; cerrar(); } finally { servidor.close(); setTimeout(() => process.exit(), 1000); }
