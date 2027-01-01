// Revisor de estética de «Los Sauces de Eredia»: fotografía lo que enseña el juego, pregunta a Codex qué no parece
// del mismo juego y escribe un informe con imágenes. No cambia nada del juego: solo mira.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Management;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;
using Dic = System.Collections.Generic.Dictionary<string, object>;

class Grupo { public string Id, Titulo; public int C, F; public string[] Nombres; public int Laminas { get { return (Nombres.Length + C * F - 1) / (C * F); } } }

partial class Codex {
    /// Pregunta algo sobre unas imágenes y devuelve el texto de la respuesta.
    public string Opinar(string pedido, List<string> imagenes, string modelo, string dir, string registro) {
        Directory.CreateDirectory(dir); cortado = false;
        var a = new List<string> { "exec", "--json", "--skip-git-repo-check", "--ignore-user-config", "--sandbox", "read-only", "--effort", "medium", "-c", "approval_policy=\"never\"", "--no-subagents", "--cd", dir };
        if (!string.IsNullOrEmpty(modelo)) { a.Add("--model"); a.Add(modelo); }
        foreach (var f in imagenes) { a.Add("--image"); a.Add(f); }
        a.Add("--color"); a.Add("never"); a.Add("-");
        var err = new StringBuilder(); var reg = new StringBuilder(); string error = null, dicho = null;
        using (var p = Lanzar(a, dir)) {
            actual = p;
            p.ErrorDataReceived += (s, x) => { if (x.Data != null) lock (err) err.AppendLine(x.Data); }; p.BeginErrorReadLine();
            var fin = new ManualResetEvent(false);
            p.OutputDataReceived += (s, x) => {
                if (x.Data == null) { fin.Set(); return; }
                reg.AppendLine(x.Data.Length > 6000 ? x.Data.Substring(0, 6000) : x.Data);
                Dic d; try { d = J.DeserializeObject(x.Data) as Dic; } catch { return; }
                var t = Ver(d, "type") as string;
                if (t == "turn.failed") error = Ver(d, "error", "message") as string ?? "error";
                else if (t == "item.completed" && Ver(d, "item", "type") as string == "agent_message") dicho = Ver(d, "item", "text") as string;
            };
            p.BeginOutputReadLine();
            try { Escribir(p, pedido); p.StandardInput.Close(); } catch (IOException) { }
            bool aTiempo = p.WaitForExit(10 * 60000); if (!aTiempo) Matar(p); fin.WaitOne(5000);
            actual = null;
            lock (err) File.WriteAllText(registro, reg + "\n--- mensajes ---\n" + err, new UTF8Encoding(false));
            if (cortado) throw new OperationCanceledException();
            if (!aTiempo) throw new Exception("Codex tardó más de 10 minutos");
        }
        if (error == null && dicho != null) return dicho;
        string todo; lock (err) todo = error ?? err.ToString().Trim().Split('\n').Last();
        if (Regex.IsMatch(todo, "usage limit|out of credits|rate limit", RegexOptions.IgnoreCase)) throw new LimiteAgotado(todo);
        throw new Exception(todo.Length > 400 ? todo.Substring(0, 400) : todo);
    }
}

class Revisor : Form {
    const int ANCHO = 1560, ALTO = 1120, PANTALLA_ANCHO = 1280, PANTALLA_ALTO = 800;
    const string REPO = "https://codeload.github.com/alvarojhoyos/vado-de-sauces/zip/refs/heads/main";
    static readonly string Base = AppDomain.CurrentDomain.BaseDirectory;
    static string Juego { get { return Path.Combine(Base, "juego"); } }
    static string Salida { get { return Path.Combine(Base, "revision"); } }
    static string Laminas { get { return Path.Combine(Salida, "laminas"); } }

    CheckedListBox lista; TextBox registro; Button bTraer, bRevisar, bParar, bInforme; Label limite; ComboBox modelo; CheckBox esperar;
    List<Grupo> grupos = new List<Grupo>(); volatile bool parar; Codex codex; Thread trabajo;

    [STAThread] static void Main(string[] args) {
        ServicePointManager.SecurityProtocol |= (SecurityProtocolType)3072; // TLS 1.2
        Application.EnableVisualStyles(); Application.Run(new Revisor(args));
    }

    // para probar sin tocar botones: --preparar (rehace la lista con la carpeta «juego») y --revisar objetos,pantallas
    Revisor(string[] args) {
        Text = "Revisor de estética — Los Sauces de Eredia"; ClientSize = new Size(760, 560); StartPosition = FormStartPosition.CenterScreen; Font = new Font("Segoe UI", 9.5f);
        var intro = new Label { Text = "Mira el juego y te dice qué no parece del mismo juego. No cambia nada: tú decides.", Left = 12, Top = 10, Width = 730, Height = 22 };
        bTraer = B("1. Traer el juego actual", 12, 36, 200, (s, e) => EnHilo(Traer));
        var ayuda = new Label { Text = "2. Marca qué revisar (cada lámina es una pregunta a Codex):", Left = 12, Top = 78, Width = 330, Height = 20 };
        lista = new CheckedListBox { Left = 12, Top = 100, Width = 330, Height = 300, CheckOnClick = true };
        bRevisar = B("3. Revisar lo marcado", 12, 410, 200, (s, e) => { var sel = lista.CheckedIndices.Cast<int>().Select(i => grupos[i]).ToList(); string m = modelo.Text.Trim(); bool es = esperar.Checked; EnHilo(() => Revisar(sel, m, es)); });
        bParar = B("Parar", 220, 410, 122, (s, e) => { parar = true; if (codex != null) codex.Cortar(); });
        bInforme = B("Abrir el informe", 12, 446, 200, (s, e) => { var f = Path.Combine(Salida, "informe.html"); if (File.Exists(f)) Process.Start(f); else Decir("Todavía no hay informe."); });
        var lm = new Label { Text = "Modelo:", Left = 12, Top = 488, Width = 60, Height = 22 };
        modelo = new ComboBox { Left = 74, Top = 484, Width = 138, Text = "gpt-6-luna" }; modelo.Items.AddRange(new object[] { "gpt-6-luna", "gpt-6-terra", "gpt-6-sol" });
        esperar = new CheckBox { Text = "Esperar si el Taller está dibujando", Left = 12, Top = 514, Width = 330, Checked = true };
        limite = new Label { Left = 12, Top = 540, Width = 730, Height = 18 };
        registro = new TextBox { Left = 354, Top = 36, Width = 394, Height = 496, Multiline = true, ReadOnly = true, ScrollBars = ScrollBars.Vertical };
        Controls.AddRange(new Control[] { intro, bTraer, ayuda, lista, bRevisar, bParar, bInforme, lm, modelo, esperar, limite, registro });
        Ocupado(false);
        Shown += (s, e) => {
            LeerIndice(); int r = Array.IndexOf(args, "--revisar"); var ids = r >= 0 && r + 1 < args.Length ? args[r + 1].Split(',') : null;
            if (args.Contains("--preparar") || ids != null) EnHilo(() => { if (args.Contains("--preparar")) Preparar(); if (ids != null) { var listos = new ManualResetEvent(false); List<Grupo> sel = null; Ui(() => { sel = grupos.Where(g => ids.Contains(g.Id)).ToList(); listos.Set(); }); listos.WaitOne(); Revisar(sel, "gpt-6-luna", true); } });
            else if (grupos.Count == 0) Decir("Empieza por «Traer el juego actual».");
        };
        FormClosing += (s, e) => { parar = true; if (codex != null) codex.Cortar(); };
    }
    Button B(string t, int x, int y, int w, EventHandler h) { var b = new Button { Text = t, Left = x, Top = y, Width = w, Height = 30 }; b.Click += h; return b; }
    void Ui(Action a) { if (IsDisposed) return; try { BeginInvoke(a); } catch (InvalidOperationException) { } }
    void Decir(string t) { Console.WriteLine(t); Ui(() => registro.AppendText(DateTime.Now.ToString("HH:mm") + "  " + t + "\r\n")); }
    void Ocupado(bool si) { bTraer.Enabled = !si; bRevisar.Enabled = !si && grupos.Count > 0; bParar.Enabled = si; }
    void EnHilo(Action a) {
        parar = false; Ocupado(true);
        trabajo = new Thread(() => { try { a(); } catch (OperationCanceledException) { Decir("Parado."); } catch (Exception x) { Decir("ERROR: " + x.Message); } finally { Ui(() => Ocupado(false)); } }) { IsBackground = true };
        trabajo.Start();
    }

    // ---------- traer el juego y hacer la lista de láminas ----------
    void Traer() {
        var zip = Path.Combine(Base, "juego.zip"); var otra = Juego + "-nuevo";
        Decir("Descargando el juego (unos cientos de MB, tarda unos minutos)…");
        using (var w = new WebClient()) {
            w.Headers.Add("User-Agent", "revisor-estetica");
            var fin = new ManualResetEvent(false); Exception fallo = null; long avisado = 0;
            w.DownloadProgressChanged += (s, e) => { if (e.BytesReceived - avisado > 40 << 20) { avisado = e.BytesReceived; Decir("  " + (e.BytesReceived >> 20) + " MB"); } };
            w.DownloadFileCompleted += (s, e) => { fallo = e.Error; fin.Set(); };
            w.DownloadFileAsync(new Uri(REPO), zip);
            while (!fin.WaitOne(300)) if (parar) { w.CancelAsync(); fin.WaitOne(5000); throw new OperationCanceledException(); }
            if (fallo != null) throw fallo;
        }
        Decir("Descomprimiendo…");
        if (Directory.Exists(otra)) Directory.Delete(otra, true);
        ZipFile.ExtractToDirectory(zip, otra);
        if (Directory.Exists(Juego)) Directory.Delete(Juego, true);
        Directory.Move(Directory.GetDirectories(otra)[0], Juego);
        Directory.Delete(otra, true); File.Delete(zip);
        Preparar();
    }

    /// Copia del index con el capturador al final, y pregunta al juego qué hay para revisar.
    void Preparar() {
        File.Copy(Path.Combine(Base, "captura.js"), Path.Combine(Juego, "revisor-captura.js"), true);
        var arte = File.ReadAllText(Path.Combine(Juego, "arte.js"), Encoding.UTF8);
        int a = arte.IndexOf("const ICONO=", StringComparison.Ordinal), b = arte.IndexOf("const cache={};return k=>", StringComparison.Ordinal);
        var iconos = a < 0 || b < a ? new List<string>() : Regex.Matches(arte.Substring(a, b - a), @"(?:^|[,{\n])\s*([a-z][a-z0-9_]*)\s*(?:\(t\)\s*\{|:\s*\(?t\)?\s*=>)").Cast<Match>().Select(m => m.Groups[1].Value).Distinct().ToList();
        var html = File.ReadAllText(Path.Combine(Juego, "index.html"), Encoding.UTF8);
        var extra = "<script>window.REV_ICONOS=" + Codex.J.Serialize(iconos) + "</script><script src=\"revisor-captura.js\"></script>";
        int i = html.LastIndexOf("</body>", StringComparison.Ordinal);
        File.WriteAllText(Path.Combine(Juego, "index_revisor.html"), i < 0 ? html + extra : html.Insert(i, extra), new UTF8Encoding(false));
        Decir("Preguntando al juego qué tiene…");
        var dom = Navegador("indice", null, 1600, 1200, 30000);
        var m2 = Regex.Match(dom, "<pre id=\"revIndice\">([A-Za-z0-9+/=]+)</pre>");
        if (!m2.Success) throw new Exception("El juego no contestó. Vuelve a pulsar «Traer el juego actual».");
        File.WriteAllText(Path.Combine(Juego, "revisor-indice.json"), Encoding.UTF8.GetString(Convert.FromBase64String(m2.Groups[1].Value)), new UTF8Encoding(false));
        Ui(LeerIndice);
        Decir("Listo. Marca qué quieres revisar.");
    }

    void LeerIndice() {
        var f = Path.Combine(Juego, "revisor-indice.json"); if (!File.Exists(f)) return;
        var d = (Dic)Codex.J.DeserializeObject(File.ReadAllText(f, Encoding.UTF8));
        grupos = d.Select(k => { var g = (Dic)k.Value; return new Grupo { Id = k.Key, Titulo = (string)g["titulo"], C = Convert.ToInt32(g["c"]), F = Convert.ToInt32(g["f"]), Nombres = ((object[])g["ids"]).Select(x => x.ToString()).ToArray() }; }).ToList();
        lista.Items.Clear();
        foreach (var g in grupos) lista.Items.Add(g.Titulo + " (" + g.Nombres.Length + " cosas, " + g.Laminas + " láminas)", g.Id == "objetos");
        bRevisar.Enabled = bTraer.Enabled && grupos.Count > 0;
    }

    static string BuscarNavegador() {
        var l = new List<string>(); var fijo = Environment.GetEnvironmentVariable("REVISOR_NAVEGADOR"); if (!string.IsNullOrEmpty(fijo)) l.Add(fijo);
        foreach (var r in new[] { Environment.GetEnvironmentVariable("ProgramFiles(x86)"), Environment.GetEnvironmentVariable("ProgramFiles"), Environment.GetEnvironmentVariable("LocalAppData") }) {
            if (string.IsNullOrEmpty(r)) continue;
            l.Add(Path.Combine(r, @"Microsoft\Edge\Application\msedge.exe")); l.Add(Path.Combine(r, @"Google\Chrome\Application\chrome.exe"));
        }
        var n = l.FirstOrDefault(File.Exists); if (n == null) throw new Exception("No encuentro Microsoft Edge ni Chrome."); return n;
    }

    /// Abre el juego sin ventana. Con png hace la foto; sin png devuelve el contenido de la página.
    string Navegador(string ancla, string png, int ancho, int alto, int espera) {
        var perfil = Path.Combine(Path.GetTempPath(), "revisor-navegador");
        var url = new Uri(Path.Combine(Juego, "index_revisor.html")).AbsoluteUri + "?aldea=vado_de_sauces#" + ancla;
        var args = "--headless=new --disable-gpu --no-first-run --no-default-browser-check --hide-scrollbars --mute-audio --allow-file-access-from-files --user-data-dir=\"" + perfil + "\" --window-size=" + ancho + "," + alto + " --virtual-time-budget=" + espera + " "
            + (png == null ? "--dump-dom " : "--screenshot=\"" + png + "\" ") + "\"" + url + "\"";
        var extra = Environment.GetEnvironmentVariable("REVISOR_NAVEGADOR_ARGS"); if (!string.IsNullOrEmpty(extra)) args = extra + " " + args;
        var i = new ProcessStartInfo(BuscarNavegador(), args) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true, RedirectStandardError = true, StandardOutputEncoding = Encoding.UTF8 };
        var sal = new StringBuilder();
        using (var p = Process.Start(i)) {
            p.OutputDataReceived += (s, e) => { if (e.Data != null && png == null) lock (sal) sal.AppendLine(e.Data.Length > 2000000 ? "" : e.Data); };
            p.ErrorDataReceived += (s, e) => { }; p.BeginOutputReadLine(); p.BeginErrorReadLine();
            if (!p.WaitForExit(180000)) { try { p.Kill(); } catch { } throw new Exception("El navegador no terminó la foto (" + ancla + ")."); }
            p.WaitForExit();
        }
        lock (sal) return sal.ToString();
    }

    /// Foto de una lámina, recortada a su tamaño (el navegador a veces deja margen abajo).
    string Foto(string ancla, string nombre, int ancho, int alto, int espera) {
        var tmp = Path.Combine(Laminas, "_tmp.png"); var fin = Path.Combine(Laminas, nombre + ".png");
        if (File.Exists(tmp)) File.Delete(tmp);
        Navegador(ancla, tmp, ancho, alto + 160, espera);
        if (!File.Exists(tmp)) throw new Exception("No salió la foto de " + nombre);
        using (var img = new Bitmap(tmp)) using (var c = new Bitmap(ancho, alto)) {
            using (var g = Graphics.FromImage(c)) { g.Clear(Color.Black); g.DrawImageUnscaled(img, 0, 0); }
            c.Save(fin, System.Drawing.Imaging.ImageFormat.Png);
        }
        File.Delete(tmp); return fin;
    }

    // ---------- preguntar a Codex ----------
    static bool TallerDibujando() {
        try { using (var q = new ManagementObjectSearcher("SELECT CommandLine FROM Win32_Process WHERE Name='codex.exe' OR Name='node.exe'")) foreach (ManagementObject o in q.Get()) { var c = o["CommandLine"] as string; if (c != null && c.Contains("codex") && Regex.IsMatch(c, @"(^|[\s""])exec([\s""]|$)")) return true; } }
        catch { }
        return false;
    }

    bool HayLimite() {
        var e = codex.Mirar();
        if (e.Error != null || !e.Conectado) { Decir(e.Error ?? "Codex no tiene tu cuenta iniciada. Ábrelo y entra con ChatGPT."); return false; }
        Ui(() => limite.Text = "Límite de Codex usado: " + string.Join("  ·  ", e.V.Select(v => (v.Minutos > 1000 ? "semana " : "5 horas ") + v.Usado + " %").ToArray()));
        // se para al 90 % de la semana: lo que queda es para el Taller
        foreach (var v in e.V) if (v.Usado >= (v.Minutos > 1000 ? 90 : 97)) { Decir("Paro: queda poco límite de Codex. Vuelve " + v.Vuelve.ToString("dddd HH:mm") + ". Lo ya revisado está en el informe."); return false; }
        return true;
    }

    static string Huella(string f) { using (var s = SHA1.Create()) return Convert.ToBase64String(s.ComputeHash(File.ReadAllBytes(f))); }

    static string Pedido(Grupo g, int primero, int cuantos) {
        var t = "Eres el director de arte de «Los Sauces de Eredia», un RPG de fantasía medieval en pixel art. " +
            "La PRIMERA imagen es la referencia aprobada: así se ve el juego (contorno oscuro, volumen con varios tonos, luz desde arriba a la izquierda, colores cálidos y detalle fino). " +
            "La SEGUNDA imagen es lo que debes revisar. No uses la terminal ni herramientas: solo mira. " +
            "Señala únicamente lo que de verdad NO parece del mismo juego que la referencia: otro estilo, otro nivel de detalle, píxeles de otro tamaño, formas planas o geométricas hechas por programa, contorno o luz distintos, colores fuera de la paleta, errores visibles (recortes, fondos que no se quitaron, huecos). " +
            "No señales gustos menores. Si todo encaja, devuelve la lista vacía. ";
        if (g.Id == "pantallas") t += "Es una pantalla completa del juego («" + g.Nombres[primero] + "»). Revisa interfaz, fondos y objetos; en \"n\" pon siempre " + (primero + 1) + " y en \"que\" di qué parte es. Las pantallas cortadas por el borde de la foto no son un error. ";
        else t += "Es una lámina de «" + g.Titulo + "»: cada casilla tiene su número arriba a la izquierda (del " + (primero + 1) + " al " + (primero + cuantos) + "). El fondo verde grisáceo, los números y los nombres son de la lámina, no del juego: no los juzgues. Las cosas pueden verse ampliadas: eso no es un error. ";
        return t + "Escribe en español sencillo, para alguien que no programa. Contesta SOLO con JSON, sin nada más: " +
            "{\"hallazgos\":[{\"n\":número de casilla,\"que\":\"nombre corto de la cosa\",\"gravedad\":\"alta|media|baja\",\"problema\":\"por qué no encaja, una frase\",\"recomendacion\":\"cómo cambiarlo para que se ajuste, una o dos frases\"}]}";
    }

    void Revisar(List<Grupo> sel, string mod, bool espera) {
        if (sel.Count == 0) { Decir("Marca al menos un grupo de la lista."); return; }
        var ruta = Codex.Buscar(Environment.GetEnvironmentVariable("REVISOR_CODEX")); if (ruta == null) { Decir("No encuentro Codex en este equipo."); return; }
        codex = new Codex(ruta);
        Directory.CreateDirectory(Laminas); Directory.CreateDirectory(Path.Combine(Salida, "registro"));
        File.Copy(Path.Combine(Base, "captura.js"), Path.Combine(Juego, "revisor-captura.js"), true);
        var hechoF = Path.Combine(Salida, "resultados.json");
        var hecho = File.Exists(hechoF) ? (Dic)Codex.J.DeserializeObject(File.ReadAllText(hechoF, Encoding.UTF8)) : new Dic();
        if (!HayLimite()) return;
        var referencia = Foto("referencia.0", "referencia", ANCHO, ALTO, 20000);
        int total = sel.Sum(g => g.Laminas), n = 0, nuevos = 0;
        foreach (var g in sel) for (int l = 0; l < g.Laminas; l++) {
            if (parar) throw new OperationCanceledException();
            n++; string clave = g.Id + "." + l, cabeza = "[" + n + "/" + total + "] " + g.Titulo + " " + (l + 1);
            bool pantalla = g.Id == "pantallas"; int primero = l * g.C * g.F, cuantos = Math.Min(g.C * g.F, g.Nombres.Length - primero);
            var png = pantalla ? Foto(clave, clave, PANTALLA_ANCHO, PANTALLA_ALTO, 45000) : Foto(clave, clave, ANCHO, ALTO, g.Id == "mapas" ? 30000 : 20000);
            var huella = Huella(png);
            object antes; if (hecho.TryGetValue(clave, out antes) && (string)((Dic)antes)["huella"] == huella) { Decir(cabeza + ": sin cambios, no gasto."); continue; }
            if (espera && TallerDibujando()) { Decir("El Taller está dibujando. Espero a que termine…"); while (TallerDibujando()) { if (parar) throw new OperationCanceledException(); Thread.Sleep(15000); } }
            if (nuevos % 5 == 0 && !HayLimite()) break;
            List<object> hallazgos = null;
            for (int intento = 0; intento < 2 && hallazgos == null; intento++) {
                var r = codex.Opinar(Pedido(g, primero, cuantos), new List<string> { referencia, png }, mod, Path.Combine(Path.GetTempPath(), "revisor-codex"), Path.Combine(Salida, "registro", clave + ".txt"));
                hallazgos = Leer(r);
            }
            nuevos++;
            if (hallazgos == null) { Decir(cabeza + ": Codex contestó raro, la salto."); continue; }
            hecho[clave] = new Dic { { "huella", huella }, { "grupo", g.Id }, { "titulo", g.Titulo }, { "lamina", l }, { "c", g.C }, { "f", g.F }, { "nombres", g.Nombres.Skip(primero).Take(cuantos).ToArray() }, { "hallazgos", hallazgos.ToArray() } };
            File.WriteAllText(hechoF, Codex.J.Serialize(hecho), new UTF8Encoding(false));
            Informe(hecho);
            Decir(cabeza + ": " + (hallazgos.Count == 0 ? "todo encaja." : hallazgos.Count + " para mirar."));
        }
        Informe(hecho); HayLimite();
        Decir("Terminado. Pulsa «Abrir el informe».");
    }

    static List<object> Leer(string r) {
        int a = r.IndexOf('{'), b = r.LastIndexOf('}'); if (a < 0 || b < a) return null;
        try { var d = (Dic)Codex.J.DeserializeObject(r.Substring(a, b - a + 1)); return ((object[])d["hallazgos"]).Where(x => x is Dic).ToList(); } catch { return null; }
    }

    // ---------- informe ----------
    static string H(object o) { return WebUtility.HtmlEncode(Convert.ToString(o ?? "")); }
    static string Campo(Dic d, string k) { object v; return d.TryGetValue(k, out v) ? Convert.ToString(v) : ""; }

    static void Informe(Dic hecho) {
        var tarjetas = new StringBuilder(); int total = 0;
        var peso = new Dictionary<string, int> { { "alta", 0 }, { "media", 1 }, { "baja", 2 } };
        var laminas = hecho.Select(k => new { Clave = k.Key, D = (Dic)k.Value }).OrderBy(x => (string)x.D["titulo"]).ThenBy(x => Convert.ToInt32(x.D["lamina"])).ToList();
        foreach (var x in laminas) {
            var d = x.D; int c = Convert.ToInt32(d["c"]), f = Convert.ToInt32(d["f"]), l = Convert.ToInt32(d["lamina"]);
            var nombres = ((System.Collections.IEnumerable)d["nombres"]).Cast<object>().Select(o => o.ToString()).ToArray();
            bool pantalla = (string)d["grupo"] == "pantallas";
            foreach (Dic h in ((System.Collections.IEnumerable)d["hallazgos"]).Cast<object>().OfType<Dic>().OrderBy(h => peso.ContainsKey(Campo(h, "gravedad")) ? peso[Campo(h, "gravedad")] : 3)) {
                int num; if (!int.TryParse(Campo(h, "n"), out num)) continue;
                int i = num - 1 - l * c * f; if (i < 0 || i >= nombres.Length) continue;
                total++;
                string recorte;
                if (pantalla) recorte = "<img class=pantalla src=\"laminas/" + x.Clave + ".png\">";
                else {
                    int w = ANCHO / c, al = ALTO / f; double k = Math.Min(1.0, 260.0 / w);
                    recorte = string.Format(System.Globalization.CultureInfo.InvariantCulture, "<div class=recorte style=\"width:{0}px;height:{1}px;background:url(laminas/{2}.png) -{3}px -{4}px/{5}px {6}px\"></div>",
                        (int)(w * k), (int)(al * k), x.Clave, (int)(i % c * w * k), (int)(i / c * al * k), (int)(ANCHO * k), (int)(ALTO * k));
                }
                string que = Campo(h, "que"), id = (string)d["titulo"] + " / " + nombres[i] + (pantalla && que != "" ? " / " + que : "");
                tarjetas.Append("<article data-id=\"" + H(id) + "\" data-que=\"" + H(Campo(h, "recomendacion")) + "\"><a href=\"laminas/" + x.Clave + ".png\" target=_blank>" + recorte + "</a><div><small>" + H(d["titulo"]) + " · " + H(nombres[i]) + "</small><h3>" + H(que == "" ? nombres[i] : que) +
                    " <span class=\"g " + H(Campo(h, "gravedad")) + "\">" + H(Campo(h, "gravedad")) + "</span></h3><p>" + H(Campo(h, "problema")) + "</p><p class=rec><b>Recomiendo:</b> " + H(Campo(h, "recomendacion")) + "</p><p class=voto><button data-v=arreglar>Arreglar</button><button data-v=dejar>Dejar así</button></p></div></article>\n");
            }
        }
        var html = "<!doctype html><meta charset=utf-8><title>Revisión de estética</title><style>body{background:#1e1710;color:#f3e2b8;font:15px Segoe UI,sans-serif;max-width:900px;margin:0 auto;padding:16px}" +
            "article{display:flex;gap:16px;background:#2e2318;border:2px solid #6a5230;border-radius:8px;padding:12px;margin:12px 0}.recorte,img{image-rendering:pixelated;border-radius:4px}.pantalla{width:320px}h3{margin:4px 0}small{color:#b9a47a}" +
            ".g{font-size:12px;border-radius:9px;padding:2px 8px;background:#555}.alta{background:#9c2f2f}.media{background:#a06a1e}.rec{color:#d8e6b0}button{margin-right:8px;padding:6px 14px;border-radius:6px;border:1px solid #8a6a3a;background:#3d2e1e;color:inherit;cursor:pointer}" +
            "button.si{background:#d8b45a;color:#1e1710;font-weight:bold}#copiar{font-size:16px}textarea{width:100%;height:140px;margin-top:8px;display:none}</style>" +
            "<h1>Revisión de estética</h1><p>" + total + " cosas para mirar en " + laminas.Count + " láminas. Nada se cambia solo: marca lo que quieras arreglar, pulsa el botón y pégale el texto a Claude.</p>" +
            "<p><button id=copiar>Copiar mi decisión para Claude</button><textarea id=texto></textarea></p>\n" + tarjetas +
            "<script>const K='revisor-estetica';let v={};try{v=JSON.parse(localStorage.getItem(K))||{}}catch(e){}" +
            "document.querySelectorAll('article').forEach(a=>{const id=a.dataset.id,pon=()=>a.querySelectorAll('[data-v]').forEach(b=>b.className=v[id]===b.dataset.v?'si':'');a.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{v[id]=v[id]===b.dataset.v?'':b.dataset.v;try{localStorage.setItem(K,JSON.stringify(v))}catch(e){}pon()});pon()});" +
            "document.getElementById('copiar').onclick=()=>{const l=[...document.querySelectorAll('article')].filter(a=>v[a.dataset.id]==='arreglar').map(a=>'- '+a.dataset.id+': '+a.dataset.que);const t=document.getElementById('texto');t.value=l.length?'Arregla la estética de esto (y nada más):\\n'+l.join('\\n'):'No marqué nada para arreglar.';t.style.display='block';t.select();document.execCommand('copy')};</script>";
        File.WriteAllText(Path.Combine(Salida, "informe.html"), html, new UTF8Encoding(false));
    }
}
