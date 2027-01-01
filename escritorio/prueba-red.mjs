// Prueba en Windows: abre dos copias del juego ya construido, una crea el mundo y la otra entra con la dirección de red.
// Uso: node prueba-red.mjs <exe anfitrión> <exe que se une>   (necesita playwright-core)
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const espera = ms => new Promise(r => setTimeout(r, ms)), hijos = [];
// El juego ya fija sus opciones de WebView2, así que el puerto de depuración se pide por directiva (la pone windows.yml) y se lee de la carpeta de datos.
async function abrir(exe) {
  const datos = mkdtempSync(join(tmpdir(), "sauces-"));
  hijos.push(spawn(exe, { stdio: "inherit", env: { ...process.env, WEBVIEW2_USER_DATA_FOLDER: datos } }));
  let ultimo;
  for (let i = 0; i < 40; i++) {
    try {
      const puerto = readFileSync(join(datos, "EBWebView", "DevToolsActivePort"), "utf8").split("\n")[0].trim();
      const b = await chromium.connectOverCDP(`http://127.0.0.1:${puerto}`), p = b.contexts()[0]?.pages()[0];
      if (p) { p.on("pageerror", e => { console.log("ERROR EN EL JUEGO", e.stack); process.exitCode = 1; }); await p.waitForSelector("#ttMulti", { timeout: 20000 }); return p; }
    } catch (e) { ultimo = e; /* aún no ha arrancado */ }
    await espera(1000);
  }
  throw new Error("no abrió " + exe, { cause: ultimo });
}
const rito = async (p, nombre) => { await p.waitForSelector("#rito", { state: "visible" }); await p.click("[data-t=quien]"); await p.fill("#nombre", nombre); await p.click("#rito"); };
// Pasa las ventanas del rito y de Pip hasta quedar en el pueblo.
// La partida nueva empieza frente a tu casa: se camina hasta el sauce, donde empieza el rito.
const alPueblo = async p => { for (let i = 0; i < 200; i++) { if (await p.evaluate(() => { const c = document.querySelector(".cine-ok") || document.querySelector(".cine-saltar"); if (c) { c.click(); return false; } const b = document.querySelector("#modal button"); if (!document.querySelector("#capa").hidden && b) { b.click(); return false; } if (_dbg.E?.antesDelRito) { const s = _dbg.mapa.objs.find(o => o.tipo === "sauce"); if (s && !_dbg.ruta?.length) _dbg.ruta = _dbg.bfs(s.x, s.y); return false; } return !!_dbg.E?.guia; /* el mapa del gremio cambia con la aldea */ })) return; await espera(300); } throw new Error("no llegó al pueblo"); };
try {
  const [exeA, exeB] = process.argv.slice(2), A = await abrir(exeA), B = await abrir(exeB);
  console.log("título:", await A.textContent("#titulo h1"), "· origen:", await A.evaluate(() => location.origin));
  await A.click("#ttMulti"); await A.selectOption("#mjN", "2"); await A.click("#mjCrear");
  await A.waitForFunction(() => /dirección \d/.test(document.querySelector("#bannerMulti")?.textContent || ""), null, { timeout: 20000 });
  const [, codigo, ip] = /sala ([A-Z]{4}).*dirección ([\d.:]+\d)/.exec(await A.textContent("#bannerMulti"));
  console.log("sala", codigo, "en", ip);
  await B.click("#ttMulti"); await B.fill("#mjHost", ip); await B.fill("#mjCod", codigo); await B.click("#mjUnir");
  await rito(B, "Beto"); await rito(A, "Ana");
  await A.waitForSelector("#lobbyIni:not([disabled])"); await A.screenshot({ path: "sala.png" }); await A.click("#lobbyIni");
  await Promise.all([alPueblo(A), alPueblo(B)]);
  for (const p of [A, B]) await p.waitForFunction(() => _dbg.ents.some(e => e.tipo === "jugador"), null, { timeout: 15000 });
  await espera(1500); await B.screenshot({ path: "pueblo.png" });
  // un combate juntos
  for (const p of [A, B]) { await p.evaluate(() => _dbg.entrarMapa("llanos_1", 23, 27)); await espera(700); }
  await espera(1500); await A.evaluate(() => { const e = _dbg.ents.find(e => e.tipo === "monstruo" && !e.oculto); _dbg.jugador.x = e.x; _dbg.jugador.y = e.y; });
  await B.click("#cbBar [data-u]", { timeout: 20000 }); // la opción automática viene apagada: entra desde la barra de abajo
  for (const p of [A, B]) await p.waitForFunction(() => _dbg.CB && !_dbg.CB.ocupado, null, { timeout: 20000 });
  await B.screenshot({ path: "combate.png" });
  for (let t = 0; t < 400; t++) { let n = 0; for (const p of [A, B]) n += await p.evaluate(() => { const C = _dbg.CB; if (!C) return 0; if (!C.ocupado && !C.fin) document.querySelector("#cbMenu [data-a=atacar]")?.click(); return 1; }); if (!n) break; await espera(150); }
  for (const p of [A, B]) { const t = (await p.textContent("#modal")).replace(/\s+/g, " ").trim(); console.log(t.slice(0, 120)); if (!/Victoria|Caes/.test(t)) throw new Error("el combate no terminó"); }
  console.log("PRUEBA CORRECTA");
} catch (e) {
  console.log(e); process.exitCode = 1;
  console.log(execFileSync("powershell", ["-Command", "Get-CimInstance Win32_Process | Where-Object { $_.Name -match 'vado|sauces|webview2' } | ForEach-Object { $_.Name + ' ' + $_.CommandLine + \"`n\" }"]).toString().slice(0, 6000));
} finally { hijos.forEach(h => h.kill()); setTimeout(() => process.exit(), 1000); }
