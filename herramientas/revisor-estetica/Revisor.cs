// Revisor de estética de «Los Sauces de Eredia»: fotografía lo que enseña el juego, pregunta a Codex qué no parece
// del mismo juego y escribe un informe con imágenes. No cambia nada del juego: solo mira.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Linq;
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

    CheckedListBox lista; TextBox registro; Button bTraer, bRevisar, bParar;
    PanelInforme informe; TabPage tInforme; Label limite; ComboBox modelo;
    List<Grupo> grupos = new List<Grupo>(); volatile bool parar; Codex codex; Thread trabajo;

    [STAThread] static void Main(string[] args) {
        ServicePointManager.SecurityProtocol |= (SecurityProtocolType)3072; // TLS 1.2
        Application.EnableVisualStyles(); Application.Run(new Revisor(args));
    }

    // sin tocar botones: --traer (baja el juego), --preparar (rehace la lista) y --revisar objetos,pantallas (o «todo»)
    Revisor(string[] args) {
        Text = "Revisor de estética — Los Sauces de Eredia"; ClientSize = new Size(1000, 660); StartPosition = FormStartPosition.CenterScreen; Font = new Font("Segoe UI", 9.5f);
        var intro = new Label { Text = "Mira el juego y te dice qué no parece del mismo juego. No cambia nada: tú decides.", Left = 12, Top = 10, Width = 730, Height = 22 };
        bTraer = B("1. Traer el juego actual", 12, 36, 200, (s, e) => EnHilo(Traer));
        var ayuda = new Label { Text = "2. Marca qué revisar (cada lámina es una pregunta a Codex):", Left = 12, Top = 78, Width = 330, Height = 20 };
        lista = new CheckedListBox { Left = 12, Top = 100, Width = 330, Height = 300, CheckOnClick = true };
        bRevisar = B("3. Revisar lo marcado", 12, 410, 200, (s, e) => { var sel = lista.CheckedIndices.Cast<int>().Select(i => grupos[i]).ToList(); string m = modelo.Text.Trim(); EnHilo(() => Revisar(sel, m)); });
        bParar = B("Parar", 220, 410, 122, (s, e) => { parar = true; if (codex != null) codex.Cortar(); });
        var lm = new Label { Text = "Modelo:", Left = 12, Top = 452, Width = 60, Height = 22 };
        modelo = new ComboBox { Left = 74, Top = 448, Width = 138, Text = "gpt-6-luna" }; modelo.Items.AddRange(new object[] { "gpt-6-luna", "gpt-6-terra", "gpt-6-sol" });
        limite = new Label { Left = 12, Top = 540, Width = 730, Height = 18 };
        registro = new TextBox { Left = 354, Top = 36, Width = 620, Height = 496, Multiline = true, ReadOnly = true, ScrollBars = ScrollBars.Vertical };
        var tRevisar = new TabPage("Revisar"); tRevisar.Controls.AddRange(new Control[] { intro, bTraer, ayuda, lista, bRevisar, bParar, lm, modelo, limite, registro });
        tInforme = new TabPage("Informe"); informe = new PanelInforme(Salida);
        informe.Contado = n => tInforme.Text = "Informe (" + n + ")"; tInforme.Controls.Add(informe);
        var pestanas = new TabControl { Dock = DockStyle.Fill }; pestanas.TabPages.Add(tRevisar); pestanas.TabPages.Add(tInforme); Controls.Add(pestanas);
        Ocupado(false);
        Shown += (s, e) => {
            informe.Cargar();
            LeerIndice(); int r = Array.IndexOf(args, "--revisar"); var ids = r >= 0 && r + 1 < args.Length ? args[r + 1].Split(',') : null;
            if (args.Contains("--traer") || args.Contains("--preparar") || ids != null) EnHilo(() => { if (args.Contains("--traer")) Traer(); else if (args.Contains("--preparar")) Preparar(); if (ids != null) { var listos = new ManualResetEvent(false); List<Grupo> sel = null; Ui(() => { sel = grupos.Where(g => ids.Contains("todo") || ids.Contains(g.Id)).ToList(); listos.Set(); }); listos.WaitOne(); Revisar(sel, "gpt-6-luna"); } });
            else if (grupos.Count == 0 && File.Exists(Path.Combine(Juego, "index.html"))) { Decir("El juego ya está descargado."); EnHilo(Preparar); }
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
        string indice;
        using (var nav = new Navegador()) { nav.Abrir(Url("indice"), 1600, 1200, () => parar); indice = nav.Valor("window.REV_INDICE||''"); }
        if (indice == "") throw new Exception("El juego no contestó. Vuelve a pulsar «Traer el juego actual».");
        File.WriteAllText(Path.Combine(Juego, "revisor-indice.json"), indice, new UTF8Encoding(false));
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

    static string Url(string ancla) { return new Uri(Path.Combine(Juego, "index_revisor.html")).AbsoluteUri + "?aldea=vado_de_sauces#" + ancla; }

    string Foto(Navegador nav, string ancla, string nombre, int ancho, int alto) {
        var fin = Path.Combine(Laminas, nombre + ".png");
        nav.Abrir(Url(ancla), ancho, alto, () => parar);
        nav.Foto(fin); return fin;
    }

    // ---------- preguntar a Codex ----------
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

    void Revisar(List<Grupo> sel, string mod) {
        if (sel.Count == 0) { Decir("Marca al menos un grupo de la lista."); return; }
        var ruta = Codex.Buscar(Environment.GetEnvironmentVariable("REVISOR_CODEX")); if (ruta == null) { Decir("No encuentro Codex en este equipo."); return; }
        codex = new Codex(ruta);
        Directory.CreateDirectory(Laminas); Directory.CreateDirectory(Path.Combine(Salida, "registro"));
        File.Copy(Path.Combine(Base, "captura.js"), Path.Combine(Juego, "revisor-captura.js"), true);
        var hechoF = Path.Combine(Salida, "resultados.json");
        var hecho = File.Exists(hechoF) ? (Dic)Codex.J.DeserializeObject(File.ReadAllText(hechoF, Encoding.UTF8)) : new Dic();
        // fuera las láminas que ya no existen (el juego ahora tiene menos cosas en ese grupo)
        foreach (var k in hecho.Keys.ToList()) { var d = (Dic)hecho[k]; var g = sel.FirstOrDefault(x => x.Id == (string)d["grupo"]); if (g != null && Convert.ToInt32(d["lamina"]) >= g.Laminas) hecho.Remove(k); }
        if (!HayLimite()) return;
        using (var nav = new Navegador()) {
        var referencia = Foto(nav, "referencia.0", "referencia", ANCHO, ALTO);
        int total = sel.Sum(g => g.Laminas), n = 0, nuevos = 0;
        foreach (var g in sel) for (int l = 0; l < g.Laminas; l++) {
            if (parar) throw new OperationCanceledException();
            n++; string clave = g.Id + "." + l, cabeza = "[" + n + "/" + total + "] " + g.Titulo + " " + (l + 1);
            bool pantalla = g.Id == "pantallas"; int primero = l * g.C * g.F, cuantos = Math.Min(g.C * g.F, g.Nombres.Length - primero);
            var png = pantalla ? Foto(nav, clave, clave, PANTALLA_ANCHO, PANTALLA_ALTO) : Foto(nav, clave, clave, ANCHO, ALTO);
            var huella = Huella(png);
            object antes; if (hecho.TryGetValue(clave, out antes) && (string)((Dic)antes)["huella"] == huella) { Decir(cabeza + ": sin cambios, no gasto."); continue; }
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
            Ui(informe.Cargar);
            Decir(cabeza + ": " + (hallazgos.Count == 0 ? "todo encaja." : hallazgos.Count + " para mirar."));
        }
        }
        File.WriteAllText(hechoF, Codex.J.Serialize(hecho), new UTF8Encoding(false));
        Ui(informe.Cargar); HayLimite();
        Decir("Terminado. Mira la pestaña «Informe».");
    }

    static List<object> Leer(string r) {
        int a = r.IndexOf('{'), b = r.LastIndexOf('}'); if (a < 0 || b < a) return null;
        try { var d = (Dic)Codex.J.DeserializeObject(r.Substring(a, b - a + 1)); return ((object[])d["hallazgos"]).Where(x => x is Dic).ToList(); } catch { return null; }
    }
}
