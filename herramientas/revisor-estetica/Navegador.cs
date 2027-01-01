// Maneja Edge (o Chrome) sin ventana por su puerto de depuración. No se usa --dump-dom ni --screenshot:
// en Windows Edge no devuelve nada por esa vía.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.WebSockets;
using System.Text;
using System.Threading;
using Dic = System.Collections.Generic.Dictionary<string, object>;

class Navegador : IDisposable {
    readonly ClientWebSocket ws = new ClientWebSocket(); int numero;

    static string Ruta() {
        var l = new List<string>(); var fijo = Environment.GetEnvironmentVariable("REVISOR_NAVEGADOR"); if (!string.IsNullOrEmpty(fijo)) l.Add(fijo);
        foreach (var r in new[] { Environment.GetEnvironmentVariable("ProgramFiles(x86)"), Environment.GetEnvironmentVariable("ProgramFiles"), Environment.GetEnvironmentVariable("LocalAppData") }) {
            if (string.IsNullOrEmpty(r)) continue;
            l.Add(Path.Combine(r, @"Microsoft\Edge\Application\msedge.exe")); l.Add(Path.Combine(r, @"Google\Chrome\Application\chrome.exe"));
        }
        var n = l.FirstOrDefault(File.Exists); if (n == null) throw new Exception("No encuentro Microsoft Edge ni Chrome."); return n;
    }

    public Navegador() {
        var perfil = Path.Combine(Path.GetTempPath(), "revisor-navegador-" + Process.GetCurrentProcess().Id);
        var puerto = Path.Combine(perfil, "DevToolsActivePort"); if (File.Exists(puerto)) File.Delete(puerto);
        var args = "--headless=new --disable-gpu --no-first-run --no-default-browser-check --hide-scrollbars --mute-audio --allow-file-access-from-files --remote-debugging-port=0 --remote-allow-origins=* --user-data-dir=\"" + perfil + "\" about:blank";
        var extra = Environment.GetEnvironmentVariable("REVISOR_NAVEGADOR_ARGS"); if (!string.IsNullOrEmpty(extra)) args = extra + " " + args;
        var ruta = Ruta(); Process.Start(new ProcessStartInfo(ruta, args) { UseShellExecute = false, CreateNoWindow = true });
        string direccion = null;
        // el proceso que arrancamos puede cerrarse y dejar otro: solo se mira el puerto que escribe en su perfil
        for (int i = 0; i < 200 && direccion == null; i++, Thread.Sleep(300)) {
            try {
                if (!File.Exists(puerto)) continue;
                string num = File.ReadAllLines(puerto)[0].Trim(), lista;
                using (var w = new WebClient { Proxy = null }) lista = w.DownloadString("http://127.0.0.1:" + num + "/json/list");
                var pagina = ((object[])Codex.J.DeserializeObject(lista)).Cast<Dic>().FirstOrDefault(p => (string)p["type"] == "page");
                if (pagina != null) direccion = (string)pagina["webSocketDebuggerUrl"];
            } catch (IOException) { } catch (WebException) { }
        }
        if (direccion == null) throw new Exception("No pude abrir el navegador (" + ruta + ").");
        if (!ws.ConnectAsync(new Uri(direccion), CancellationToken.None).Wait(20000)) throw new Exception("El navegador no contesta.");
    }

    Dic Orden(string metodo, Dic datos) {
        int id = ++numero;
        var b = Encoding.UTF8.GetBytes(Codex.J.Serialize(new Dic { { "id", id }, { "method", metodo }, { "params", datos ?? new Dic() } }));
        using (var corte = new CancellationTokenSource(90000)) {
            try {
                ws.SendAsync(new ArraySegment<byte>(b), WebSocketMessageType.Text, true, corte.Token).Wait();
                var trozo = new byte[1 << 16];
                while (true) {
                    var m = new MemoryStream(); WebSocketReceiveResult r;
                    do { var t = ws.ReceiveAsync(new ArraySegment<byte>(trozo), corte.Token); t.Wait(); r = t.Result; if (r.MessageType == WebSocketMessageType.Close) throw new Exception("El navegador se cerró."); m.Write(trozo, 0, r.Count); } while (!r.EndOfMessage);
                    var d = (Dic)Codex.J.DeserializeObject(Encoding.UTF8.GetString(m.ToArray()));
                    object n; if (!d.TryGetValue("id", out n) || Convert.ToInt32(n) != id) continue;
                    if (d.ContainsKey("error")) throw new Exception("Navegador: " + ((Dic)d["error"])["message"]);
                    return (Dic)d["result"];
                }
            } catch (AggregateException x) { throw new Exception("Navegador: " + x.GetBaseException().Message); }
        }
    }

    public string Valor(string js) {
        var r = (Dic)Orden("Runtime.evaluate", new Dic { { "expression", js }, { "returnByValue", true } })["result"];
        object v; return r.TryGetValue("value", out v) ? Convert.ToString(v) : "";
    }

    /// Abre la página y espera a que el capturador diga que terminó.
    public void Abrir(string url, int ancho, int alto, Func<bool> parar) {
        Orden("Emulation.setDeviceMetricsOverride", new Dic { { "width", ancho }, { "height", alto }, { "deviceScaleFactor", 1 }, { "mobile", false } });
        Orden("Page.navigate", new Dic { { "url", "about:blank" } });
        Orden("Page.navigate", new Dic { { "url", url } });
        var limite = DateTime.Now.AddMinutes(3);
        while (DateTime.Now < limite) {
            if (parar()) throw new OperationCanceledException();
            Thread.Sleep(500);
            string e;
            // mientras la página cambia, preguntar falla: se vuelve a preguntar
            try { e = Valor("window.REV_ERROR||(window.REV_LISTO?'listo':'')"); } catch (Exception x) { if (x.Message.Contains("navigated")) continue; throw; }
            if (e == "listo") return;
            if (e != "") throw new Exception("El juego dio un error: " + e);
        }
        throw new Exception("El juego no contestó en 3 minutos.");
    }

    public void Foto(string fichero) {
        File.WriteAllBytes(fichero, Convert.FromBase64String((string)Orden("Page.captureScreenshot", new Dic { { "format", "png" } })["data"]));
    }

    public void Dispose() {
        try { Orden("Browser.close", null); } catch { }
        ws.Dispose();
    }
}
