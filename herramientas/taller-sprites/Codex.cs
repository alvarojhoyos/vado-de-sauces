// Habla con Codex (el programa de OpenAI de este equipo): cuenta, límite y dibujos. No usa la página de ChatGPT.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using Dic = System.Collections.Generic.Dictionary<string, object>;

class Ventanita { public int Usado, Minutos; public DateTime Vuelve; }
class Estado { public bool Conectado; public string Plan = "", Error; public bool? Permitido; public List<Ventanita> V = new List<Ventanita>(); }
class LimiteAgotado : Exception { public LimiteAgotado(string m) : base(m) { } }
class SinRed : Exception { public SinRed(string m) : base(m) { } }

class Codex {
    public readonly string Ruta;
    public static readonly JavaScriptSerializer J = new JavaScriptSerializer { MaxJsonLength = int.MaxValue, RecursionLimit = 500 };
    Process actual; volatile bool cortado;
    public Codex(string ruta) { Ruta = ruta; }

    public static string Buscar(string fija) {
        var l = new List<string>(); if (!string.IsNullOrEmpty(fija)) l.Add(fija);
        string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), casa = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        l.Add(Path.Combine(local, "Programs", "OpenAI", "Codex", "bin", "codex.exe"));
        // el PATH se lee también del registro: puede ser más nuevo que el de esta ventana
        foreach (var t in new[] { EnvironmentVariableTarget.Process, EnvironmentVariableTarget.User, EnvironmentVariableTarget.Machine }) {
            string v = null; try { v = Environment.GetEnvironmentVariable("PATH", t); } catch { }
            foreach (var d in (v ?? "").Split(Path.PathSeparator)) foreach (var n in new[] { "codex.exe", "codex.cmd" })
                try { if (d.Trim() != "") l.Add(Path.Combine(Environment.ExpandEnvironmentVariables(d.Trim()), n)); } catch { }
        }
        l.Add(Path.Combine(casa, ".local", "bin", "codex.exe")); l.Add(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "npm", "codex.cmd"));
        return l.FirstOrDefault(File.Exists);
    }
    public static string Casa { get { var c = Environment.GetEnvironmentVariable("CODEX_HOME"); return string.IsNullOrEmpty(c) ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), ".codex") : c; } }

    static string Q(string s) { return "\"" + Regex.Replace(s, "(\\\\*)(\"|$)", m => m.Groups[1].Value + m.Groups[1].Value + (m.Groups[2].Value == "\"" ? "\\\"" : "")) + "\""; }
    Process Lanzar(IEnumerable<string> args, string dir) {
        string a = string.Join(" ", args.Select(Q)), f = Ruta;
        if (f.EndsWith(".cmd", StringComparison.OrdinalIgnoreCase)) { a = "/d /s /c \"" + Q(f) + " " + a + "\""; f = "cmd.exe"; }
        var i = new ProcessStartInfo(f, a) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true, StandardOutputEncoding = Encoding.UTF8, StandardErrorEncoding = Encoding.UTF8, WorkingDirectory = dir };
        // sin claves de API: así solo puede usar el límite incluido en la cuenta, nunca cobrar por imagen
        i.EnvironmentVariables.Remove("OPENAI_API_KEY"); i.EnvironmentVariables.Remove("CODEX_API_KEY");
        return Process.Start(i);
    }
    static void Escribir(Process p, string t) { var b = new UTF8Encoding(false).GetBytes(t); p.StandardInput.BaseStream.Write(b, 0, b.Length); p.StandardInput.BaseStream.Flush(); }
    static void Matar(Process p) {
        try {
            if (p.HasExited) return;
            if (Environment.OSVersion.Platform == PlatformID.Win32NT) using (var k = Process.Start(new ProcessStartInfo("taskkill", "/T /F /PID " + p.Id) { UseShellExecute = false, CreateNoWindow = true })) k.WaitForExit(5000);
            if (!p.HasExited) p.Kill();
        } catch { }
    }
    public void Cortar() { cortado = true; var p = actual; if (p != null) Matar(p); }

    static object Ver(object o, params string[] k) { foreach (var x in k) { var d = o as Dic; if (d == null || !d.TryGetValue(x, out o)) return null; } return o; }

    /// Cuenta y límite. No gasta nada.
    public Estado Mirar() {
        var e = new Estado(); Process p = null;
        try {
            p = Lanzar(new[] { "app-server" }, Path.GetTempPath()); var listo = new ManualResetEvent(false); object cuenta = null, lim = null;
            p.ErrorDataReceived += (s, a) => { }; p.BeginErrorReadLine();
            p.OutputDataReceived += (s, a) => {
                if (a.Data == null) { listo.Set(); return; }
                Dic d; try { d = J.DeserializeObject(a.Data) as Dic; } catch { return; }
                if (d == null || !d.ContainsKey("id")) return;
                if (Equals(d["id"], 2)) cuenta = d; else if (Equals(d["id"], 3)) lim = d;
                if (cuenta != null && lim != null) listo.Set(); // llegan en cualquier orden
            };
            p.BeginOutputReadLine();
            // la línea en blanco: si Windows antepone la marca UTF-8, se la lleva ella y no el primer mensaje
            Escribir(p, "\n{\"id\":1,\"method\":\"initialize\",\"params\":{\"clientInfo\":{\"name\":\"taller-sprites\",\"title\":\"Taller de sprites\",\"version\":\"1.0\"}}}\n{\"method\":\"initialized\"}\n{\"id\":2,\"method\":\"account/read\",\"params\":{}}\n{\"id\":3,\"method\":\"account/rateLimits/read\"}\n");
            listo.WaitOne(30000);
            if (cuenta == null) { e.Error = "Codex no contestó. Pulsa Comprobar otra vez."; return e; }
            var fallo = Ver(cuenta, "error", "message") as string; if (fallo != null) { e.Error = "Codex contestó con un error: " + fallo; return e; }
            e.Conectado = Ver(cuenta, "result", "account") != null; e.Plan = Ver(cuenta, "result", "account", "planType") as string ?? "";
            if (Ver(cuenta, "result", "account", "type") as string == "apiKey") { e.Conectado = false; e.Error = "Codex está usando una clave de API, que cobra por imagen. Entra con tu cuenta de ChatGPT."; }
            e.Permitido = Ver(lim, "result", "ordinaryUsageAllowed") as bool?;
            foreach (var k in new[] { "primary", "secondary" }) {
                var v = Ver(lim, "result", "rateLimits", k) as Dic; if (v == null) continue;
                object r = Ver(v, "resetsAt"), mi = Ver(v, "windowDurationMins");
                e.V.Add(new Ventanita { Usado = Convert.ToInt32(v["usedPercent"]), Minutos = mi == null ? 0 : Convert.ToInt32(mi), Vuelve = r == null ? DateTime.Now.AddMinutes(30) : new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc).AddSeconds(Convert.ToInt64(r)).ToLocalTime() });
            }
        } catch (Exception x) { e.Error = x.Message; } finally { if (p != null) { Matar(p); p.Dispose(); } }
        return e;
    }

    /// Pide un dibujo y devuelve los bytes de la imagen.
    public byte[] Dibujar(string prompt, List<string> adjuntos, string modelo, string dir, string registro) {
        Directory.CreateDirectory(dir); cortado = false;
        var a = new List<string> { "exec", "--json", "--skip-git-repo-check", "--ignore-user-config", "--sandbox", "read-only", "--effort", "low", "-c", "approval_policy=\"never\"", "--no-subagents", "--cd", dir };
        if (!string.IsNullOrEmpty(modelo)) { a.Add("--model"); a.Add(modelo); }
        // Codex parte --image por las comas: una ruta con coma (un grupo como «Redeluna, Lago Alto») se manda como copia en otra carpeta
        for (int i = 0; i < adjuntos.Count; i++) {
            string f = adjuntos[i];
            if (f.Contains(",")) { var d = Path.Combine(Path.GetTempPath(), "taller-adjuntos", Path.GetFileName(dir)); Directory.CreateDirectory(d); var c = Path.Combine(d, i + "-" + Path.GetFileName(f).Replace(",", "")); File.Copy(f, c, true); f = c; }
            a.Add("--image"); a.Add(f);
        }
        a.Add("--color"); a.Add("never"); a.Add("-");
        string texto = prompt.StartsWith("Edita la PRIMERA") ? "$imagegen Genera UNA sola imagen con tu herramienta de generación de imágenes, pasándole TODAS las imágenes adjuntas, en el mismo orden, como imágenes de entrada para editar. No uses Python ni dibujes por código, ni la terminal, ni claves de API. Pásale el pedido de abajo entero, tal cual. Cuando salga la imagen, contesta solo «listo».\n\nPEDIDO:\n" + prompt : "$imagegen Usa UNA sola vez la herramienta integrada de generar imágenes, con las imágenes adjuntas como referencia de estilo o de personaje. " +
            "Pásale el pedido de abajo entero, tal cual, sin resumirlo ni añadir nada. Las imágenes adjuntas tienen que ir en la llamada como imágenes de referencia: si no van, el personaje sale distinto. No uses la terminal, no uses claves de API, no edites, copies ni muevas archivos y no repitas el dibujo. Cuando salga la imagen, contesta solo «listo».\n\nPEDIDO:\n" + prompt;
        var inicio = DateTime.UtcNow.AddSeconds(-2); var err = new StringBuilder(); string hilo = null, error = null, dicho = null; var reg = new StringBuilder();
        using (var p = Lanzar(a, dir)) {
            actual = p;
            p.ErrorDataReceived += (s, x) => { if (x.Data != null) lock (err) err.AppendLine(x.Data); }; p.BeginErrorReadLine();
            var fin = new ManualResetEvent(false);
            p.OutputDataReceived += (s, x) => {
                if (x.Data == null) { fin.Set(); return; }
                reg.AppendLine(x.Data.Length > 3000 ? x.Data.Substring(0, 3000) : x.Data);
                Dic d; try { d = J.DeserializeObject(x.Data) as Dic; } catch { return; }
                var t = Ver(d, "type") as string;
                if (t == "thread.started") hilo = Ver(d, "thread_id") as string;
                else if (t == "turn.failed") error = Ver(d, "error", "message") as string ?? "error";
                else if (t == "item.completed" && Ver(d, "item", "type") as string == "agent_message") dicho = Ver(d, "item", "text") as string;
            };
            p.BeginOutputReadLine();
            try { Escribir(p, texto); p.StandardInput.Close(); } catch (IOException) { }
            bool a_tiempo = p.WaitForExit(12 * 60000); if (!a_tiempo) Matar(p); fin.WaitOne(5000);
            actual = null;
            lock (err) File.WriteAllText(registro, reg + "\n--- mensajes ---\n" + err, new UTF8Encoding(false));
            if (cortado) throw new OperationCanceledException();
            var img = Recoger(hilo, dir, inicio); if (img != null) return img;
            if (!a_tiempo) throw new Exception("Codex tardó más de 12 minutos");
        }
        string e2; lock (err) e2 = err.ToString(); string todo = error ?? (dicho != null ? "Codex contestó sin imagen: " + dicho : e2.Trim().Split('\n').Last());
        if (Regex.IsMatch(todo, "usage limit|out of credits|rate limit", RegexOptions.IgnoreCase)) throw new LimiteAgotado(todo);
        if (error != null && Regex.IsMatch(error, "stream disconnected|error sending request|connection|timed out|network|high load|unexpected status 5", RegexOptions.IgnoreCase)) throw new SinRed(error);
        throw new Exception(todo.Length > 400 ? todo.Substring(0, 400) : todo);
    }

    /// Codex guarda la imagen en su carpeta, dentro de la del hilo; si no está ahí, viene dentro del registro del hilo.
    static byte[] Recoger(string hilo, string dir, DateTime desde) {
        if (hilo == null) return null;
        string g = Path.Combine(Casa, "generated_images");
        for (int v = 0; v < 6; v++) {
            foreach (var d in new[] { Path.Combine(g, hilo), dir }) if (Directory.Exists(d)) {
                var f = Directory.GetFiles(d, "*.*", SearchOption.AllDirectories).Where(x => Regex.IsMatch(x, @"\.(png|webp|jpe?g)$", RegexOptions.IgnoreCase) && File.GetLastWriteTimeUtc(x) >= desde).OrderByDescending(File.GetLastWriteTimeUtc).FirstOrDefault();
                if (f != null) return File.ReadAllBytes(f);
            }
            string s = Path.Combine(Casa, "sessions");
            if (Directory.Exists(s)) foreach (var f in Directory.GetFiles(s, "*" + hilo + "*.jsonl", SearchOption.AllDirectories)) {
                string t; using (var x = new StreamReader(new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete))) t = x.ReadToEnd();
                foreach (var l in t.Split('\n').Reverse()) {
                    if (l.IndexOf("image_generation", StringComparison.Ordinal) < 0 && l.IndexOf("image_gen", StringComparison.Ordinal) < 0 && l.IndexOf("_call_output", StringComparison.Ordinal) < 0) continue;
                    int i = l.IndexOf("iVBORw0KGgo", StringComparison.Ordinal); if (i < 0) continue;
                    int j = i; while (j < l.Length && (char.IsLetterOrDigit(l[j]) || l[j] == '+' || l[j] == '/' || l[j] == '=')) j++;
                    try { return Convert.FromBase64String(l.Substring(i, j - i)); } catch (FormatException) { }
                }
            }
            Thread.Sleep(500);
        }
        return null;
    }
}
