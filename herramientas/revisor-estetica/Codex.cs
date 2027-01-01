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

partial class Codex {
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
            Escribir(p, "\n{\"id\":1,\"method\":\"initialize\",\"params\":{\"clientInfo\":{\"name\":\"revisor-estetica\",\"title\":\"Revisor de estetica\",\"version\":\"1.0\"}}}\n{\"method\":\"initialized\"}\n{\"id\":2,\"method\":\"account/read\",\"params\":{}}\n{\"id\":3,\"method\":\"account/rateLimits/read\"}\n");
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
}
