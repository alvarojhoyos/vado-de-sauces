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

class Grupo { public string Id, Titulo, Nota = ""; public int C, F; public string[] Nombres; public int Laminas { get { return (Nombres.Length + C * F - 1) / (C * F); } } }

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
        var pestanas = new TabControl { Dock = DockStyle.Fill }; pestanas.TabPages.Add(tRevisar); pestanas.TabPages.Add(tInforme);
        var tAntes = new TabPage("Antes y después"); var comparar = new PanelComparar(Base, Juego, Salida); tAntes.Controls.Add(comparar); pestanas.TabPages.Add(tAntes);
        pestanas.SelectedIndexChanged += (s, e) => { if (pestanas.SelectedTab == tAntes) comparar.Cargar(); };
        Controls.Add(pestanas);
        Ocupado(false);
        Shown += (s, e) => {
            informe.Cargar();
            // --comparar: rehace revision\aceptados.txt, apunta el recuento y cierra (no gasta)
            if (args.Contains("--comparar")) { comparar.Cargar(true); Directory.CreateDirectory(Salida); File.WriteAllText(Path.Combine(Salida, "comparar.txt"), comparar.Resumen()); Close(); return; }
            LeerIndice(); int r = Array.IndexOf(args, "--revisar"); var ids = r >= 0 && r + 1 < args.Length ? args[r + 1].Split(',') : null;
            if (args.Contains("--traer") || args.Contains("--preparar") || ids != null) EnHilo(() => { if (args.Contains("--traer")) Traer(); else if (args.Contains("--preparar")) Preparar(); if (ids != null) { var listos = new ManualResetEvent(false); List<Grupo> sel = null; Ui(() => { sel = grupos.Where(g => ids.Contains("todo") || ids.Contains(g.Id)).ToList(); listos.Set(); }); listos.WaitOne(); Revisar(sel, "gpt-6-luna"); } });
            // una lista hecha por una versión anterior no trae los tamaños del juego: se rehace (no gasta)
            else if (File.Exists(Path.Combine(Juego, "index.html")) && (grupos.Count == 0 || !File.ReadAllText(Path.Combine(Juego, "revisor-indice.json")).Contains("\"juego\""))) { Decir("El juego ya está descargado."); EnHilo(Preparar); }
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
        Invoke((Action)LeerIndice);
        Limpiar();
        Ui(informe.Cargar);
        Decir("Listo. Marca qué quieres revisar.");
    }

    /// Quita del informe lo que habla de un dibujo que ya cambió (arreglado) o que ya no existe. No gasta: solo vuelve a fotografiar.
    void Limpiar() {
        var hechoF = Path.Combine(Salida, "resultados.json"); if (!File.Exists(hechoF)) return;
        var hecho = (Dic)Codex.J.DeserializeObject(File.ReadAllText(hechoF, Encoding.UTF8));
        Directory.CreateDirectory(Path.Combine(Laminas, "_todo"));
        Decir("Quitando del informe lo que ya se arregló (esto no gasta)…"); int fuera = 0;
        var quitadosF = Path.Combine(Salida, "quitados.json");
        var quitados = File.Exists(quitadosF) ? Lista(Codex.J.DeserializeObject(File.ReadAllText(quitadosF, Encoding.UTF8))).ToList() : new List<object>();
        using (var nav = new Navegador())
        // las pantallas no tienen un dibujo que comparar: se quedan hasta que decidas
        foreach (var g in grupos.Where(x => x.Id != "pantallas")) {
            var suyas = hecho.Values.Cast<Dic>().Where(d => (string)d["grupo"] == g.Id && Lista(d["hallazgos"]).Length > 0).ToList();
            if (suyas.Count == 0) continue;
            var ahora = new HashSet<string>();
            for (int l = 0; l < g.Laminas; l++) {
                if (parar) throw new OperationCanceledException();
                var png = Foto(nav, g.Id + "." + l, Path.Combine("_todo", g.Id + "." + l), ANCHO, ALTO);
                using (var b = Leida(png)) for (int i = 0; i < g.C * g.F && l * g.C * g.F + i < g.Nombres.Length; i++) ahora.Add(HuellaCelda(b, i, g.C, g.F));
            }
            foreach (var k in hecho.Keys.ToList()) {
                var d = (Dic)hecho[k]; if (!suyas.Contains(d)) continue;
                var h = Huellas(k, d); if (h == null) continue;
                int c = Convert.ToInt32(d["c"]), f = Convert.ToInt32(d["f"]), lam = Convert.ToInt32(d["lamina"]);
                var antes = Lista(d["hallazgos"]);
                var quedan = antes.OfType<Dic>().Where(x => { int num; if (!int.TryParse(Convert.ToString(x["n"]), out num)) return false; int i = num - 1 - lam * c * f; return i >= 0 && i < h.Length && ahora.Contains(h[i]); }).ToArray();
                fuera += antes.Length - quedan.Length;
                // no se borra: queda guardado aparte
                foreach (var x in antes.Except(quedan).OfType<Dic>()) { int num; int.TryParse(Convert.ToString(x["n"]), out num); int i = num - 1 - lam * c * f; var nombres = Lista(d["nombres"]); quitados.Add(new Dic { { "fecha", DateTime.Now.ToString("s") }, { "grupo", g.Titulo }, { "cosa", i >= 0 && i < nombres.Length ? nombres[i] : "" }, { "hallazgo", x } }); }
                d["hallazgos"] = quedan; d["huellas"] = h;
            }
        }
        File.WriteAllText(quitadosF, Codex.J.Serialize(quitados), new UTF8Encoding(false));
        File.WriteAllText(hechoF, Codex.J.Serialize(hecho), new UTF8Encoding(false));
        Decir("Quitadas del informe: " + fuera + ".");
    }

    void LeerIndice() {
        var f = Path.Combine(Juego, "revisor-indice.json"); if (!File.Exists(f)) return;
        var d = (Dic)Codex.J.DeserializeObject(File.ReadAllText(f, Encoding.UTF8));
        grupos = d.Select(k => { var g = (Dic)k.Value; object nota; return new Grupo { Id = k.Key, Titulo = (string)g["titulo"], Nota = g.TryGetValue("nota", out nota) ? Convert.ToString(nota) : "", C = Convert.ToInt32(g["c"]), F = Convert.ToInt32(g["f"]), Nombres = ((object[])g["ids"]).Select(x => x.ToString()).ToArray() }; }).ToList();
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
    // Sin límite espera y sigue solo; devuelve false si no puede usar Codex.
    bool HayLimite() {
        while (true) {
            var e = codex.Mirar();
            if (e.Error != null || !e.Conectado) { Decir(e.Error ?? "Codex no tiene tu cuenta iniciada. Ábrelo y entra con ChatGPT."); return false; }
            Ui(() => limite.Text = "Límite de Codex usado: " + string.Join("  ·  ", e.V.Select(v => (v.Minutos > 1000 ? "semana " : "5 horas ") + v.Usado + " %").ToArray()));
            // se detiene al 90 % de la semana: lo que queda es para el Taller
            var llenas = e.V.Where(v => v.Usado >= (v.Minutos > 1000 ? 90 : 97)).ToArray();
            if (llenas.Length == 0) return true;
            Esperar(llenas.Max(v => v.Vuelve));
        }
    }
    void Esperar(DateTime vuelve) {
        Decir("Queda poco límite de Codex. Espero y sigo solo (vuelve " + vuelve.ToString("dddd HH:mm") + "). Deja esta ventana abierta.");
        // se vuelve a mirar cada 10 minutos por si el límite se renueva antes
        var hasta = DateTime.Now.AddMinutes(10); if (vuelve > DateTime.Now && vuelve < hasta) hasta = vuelve.AddSeconds(30);
        while (DateTime.Now < hasta) { if (parar) throw new OperationCanceledException(); Thread.Sleep(1000); }
    }

    // Cada cosa se recuerda por su dibujo (la casilla sin número ni nombre): solo se pregunta por lo nuevo o cambiado.
    static Rectangle Celda(int i, int c, int f) { int w = ANCHO / c, h = ALTO / f; return new Rectangle(i % c * w, i / c * h, w, h); }
    static string HuellaCelda(Bitmap b, int i, int c, int f) {
        var r = Celda(i, c, f); var m = new MemoryStream();
        for (int y = r.Y + 30; y < r.Bottom - 3; y++) for (int x = r.X + 3; x < r.Right - 3; x++) { var p = b.GetPixel(x, y); m.WriteByte(p.R); m.WriteByte(p.G); m.WriteByte(p.B); }
        using (var s = SHA1.Create()) return Convert.ToBase64String(s.ComputeHash(m.ToArray()));
    }
    static Bitmap Leida(string f) { using (var m = new MemoryStream(File.ReadAllBytes(f))) using (var b = new Bitmap(m)) return new Bitmap(b); }
    static object[] Lista(object o) { return ((System.Collections.IEnumerable)o).Cast<object>().ToArray(); }

    /// Huellas de las casillas de una lámina ya revisada (las de antes de este programa no las traen guardadas).
    static string[] Huellas(string clave, Dic d) {
        object h; if (d.TryGetValue("huellas", out h)) return Lista(h).Cast<string>().ToArray();
        var nombres = Lista(d["nombres"]);
        if ((string)d["grupo"] == "pantallas") return nombres.Select(n => "pantalla:" + n).ToArray();
        var f = Path.Combine(Laminas, clave + ".png"); if (!File.Exists(f)) return null;
        using (var b = Leida(f)) return Enumerable.Range(0, nombres.Length).Select(i => HuellaCelda(b, i, Convert.ToInt32(d["c"]), Convert.ToInt32(d["f"]))).ToArray();
    }

    static string Pedido(Grupo g, int primero, int cuantos) {
        var t = "Eres el director de arte de «Los Sauces de Eredia», un RPG de fantasía medieval en pixel art. " +
            "La PRIMERA imagen es la referencia aprobada: así se ve el juego (contorno oscuro, volumen con varios tonos, luz desde arriba a la izquierda, colores cálidos y detalle fino). " +
            "La SEGUNDA imagen es lo que debes revisar. No uses la terminal ni herramientas: solo mira. " +
            "Señala SOLO dos cosas: lo que desentona claramente (salta a la vista que es de otro juego: otro estilo, píxeles de otro tamaño, formas planas hechas por programa, recortes, fondos sin quitar o huecos) y lo que no se distingue (al tamaño pequeño en que se ve jugando no se entiende qué es, o una figura no tiene rostro legible). " +
            "Antes de señalar algo, pregúntate si un jugador lo notaría jugando: si la mejora apenas se vería (más tonos, más textura, un contorno algo distinto, un retoque de luz o de color), NO lo señales. Ante la duda, no lo señales. " +
            "Tener mucho detalle NUNCA es un defecto: el nivel que se quiere en todo el juego es el de la mesa de alquimia de la referencia (abajo a la derecha). " +
            "No recomiendes simplificar, quitar detalle ni agrandar los píxeles. Cuando algo no se distinga, recomienda conservar exactamente el mismo diseño y pedir solo más calidad (rostro legible y formas separadas por contorno y tonos). Lo normal es que casi todo encaje: si todo encaja, devuelve la lista vacía. ";
        if (g.Id == "pantallas") t += "Es una pantalla completa del juego («" + g.Nombres[primero] + "»). Revisa interfaz, fondos y objetos; en \"n\" pon siempre " + (primero + 1) + " y en \"que\" di qué parte es. Las pantallas cortadas por el borde de la foto no son un error. ";
        else t += "Es una lámina de «" + g.Titulo + "»: cada casilla tiene su número arriba a la izquierda (del " + (primero + 1) + " al " + (primero + cuantos) + "). El fondo verde grisáceo, los números y los nombres son de la lámina, no del juego: no los juzgues. Las cosas pueden verse ampliadas: eso no es un error. ";
        if (g.Nota != "") t += g.Nota + " Si el mismo fallo se repite en varias casillas, ponlo una sola vez y di en cuáles más pasa. ";
        return t + "Escribe en español sencillo, para alguien que no programa. Contesta SOLO con JSON, sin nada más: " +
            "{\"hallazgos\":[{\"n\":número de casilla,\"casilla\":\"el nombre escrito en esa casilla, copiado tal cual\",\"que\":\"nombre corto de la cosa\",\"gravedad\":\"alta|media|baja\",\"problema\":\"por qué no encaja, una frase\",\"recomendacion\":\"cómo cambiarlo para que se ajuste, una o dos frases\"}]}";
    }

    class Cosa { public string Nombre, Huella; public Bitmap Dibujo; public int Lamina; }

    // Las figuras se vuelven a mirar una vez desde que se les pide también rostro y formas legibles (criterio 2).
    static bool Figuras(string grupo) { return grupo == "criaturas" || grupo == "vecinos" || grupo == "retratos"; }
    static string Visto(string grupo, string huella) { return grupo + (Figuras(grupo) ? ":2:" : ":") + huella; }

    void Revisar(List<Grupo> sel, string mod) {
        if (sel.Count == 0) { Decir("Marca al menos un grupo de la lista."); return; }
        var ruta = Codex.Buscar(Environment.GetEnvironmentVariable("REVISOR_CODEX")); if (ruta == null) { Decir("No encuentro Codex en este equipo."); return; }
        codex = new Codex(ruta);
        var todo = Path.Combine(Laminas, "_todo"); Directory.CreateDirectory(todo); Directory.CreateDirectory(Path.Combine(Salida, "registro"));
        File.Copy(Path.Combine(Base, "captura.js"), Path.Combine(Juego, "revisor-captura.js"), true);
        var hechoF = Path.Combine(Salida, "resultados.json");
        var hecho = File.Exists(hechoF) ? (Dic)Codex.J.DeserializeObject(File.ReadAllText(hechoF, Encoding.UTF8)) : new Dic();
        var vistoF = Path.Combine(Salida, "vistos.json"); var vistos = new HashSet<string>();
        if (File.Exists(vistoF)) foreach (var v in Lista(Codex.J.DeserializeObject(File.ReadAllText(vistoF, Encoding.UTF8)))) vistos.Add((string)v);
        // lo revisado antes: se apunta para no volver a gastar en ello
        var viejas = new Dictionary<string, string[]>();
        foreach (var k in hecho) { var d = (Dic)k.Value; var h = Huellas(k.Key, d); if (h == null) continue; viejas[k.Key] = h; foreach (var x in h) vistos.Add(d.ContainsKey("criterio") ? Visto((string)d["grupo"], x) : (string)d["grupo"] + ":" + x); }
        Action guardar = () => { File.WriteAllText(hechoF, Codex.J.Serialize(hecho), new UTF8Encoding(false)); File.WriteAllText(vistoF, Codex.J.Serialize(vistos.ToArray()), new UTF8Encoding(false)); };
        guardar();
        if (!HayLimite()) return;
        var sello = DateTime.Now.ToString("MMddHHmmss"); int nuevos = 0;
        using (var nav = new Navegador()) {
        var referencia = Foto(nav, "referencia.0", "referencia", ANCHO, ALTO);
        foreach (var g in sel) {
            bool pantalla = g.Id == "pantallas"; int porLamina = g.C * g.F;
            Decir(g.Titulo + ": buscando lo nuevo o cambiado (esto no gasta)…");
            var pendientes = new List<Cosa>(); var ahora = new HashSet<string>();
            for (int l = 0; l < g.Laminas; l++) {
                if (parar) throw new OperationCanceledException();
                if (pantalla) {
                    if (!vistos.Contains(g.Id + ":pantalla:" + g.Nombres[l])) pendientes.Add(new Cosa { Nombre = g.Nombres[l], Huella = "pantalla:" + g.Nombres[l], Lamina = l });
                    continue;
                }
                var png = Foto(nav, g.Id + "." + l, "_todo\\".Replace('\\', Path.DirectorySeparatorChar) + g.Id + "." + l, ANCHO, ALTO);
                using (var b = Leida(png)) for (int i = 0; i < porLamina && l * porLamina + i < g.Nombres.Length; i++) {
                    var h = HuellaCelda(b, i, g.C, g.F); bool repetida = !ahora.Add(h);
                    if (repetida || vistos.Contains(Visto(g.Id, h))) continue;
                    pendientes.Add(new Cosa { Nombre = g.Nombres[l * porLamina + i], Huella = h, Dibujo = b.Clone(Celda(i, g.C, g.F), b.PixelFormat) });
                }
            }
            // fuera lo que se dijo de dibujos que ya no existen o que cambiaron
            if (!pantalla) foreach (var k in viejas.Keys.ToList()) {
                var d = (Dic)hecho[k]; if ((string)d["grupo"] != g.Id) continue;
                int c = Convert.ToInt32(d["c"]), f = Convert.ToInt32(d["f"]), lam = Convert.ToInt32(d["lamina"]); var h = viejas[k];
                d["hallazgos"] = Lista(d["hallazgos"]).OfType<Dic>().Where(x => { int num; if (!int.TryParse(Convert.ToString(x["n"]), out num)) return false; int i = num - 1 - lam * c * f; return i >= 0 && i < h.Length && ahora.Contains(h[i]); }).ToArray();
                d["huellas"] = h;
            }
            guardar(); Ui(informe.Cargar);
            if (pendientes.Count == 0) { Decir(g.Titulo + ": nada nuevo, no gasto."); continue; }
            int total = (pendientes.Count + porLamina - 1) / porLamina;
            Decir(g.Titulo + ": " + pendientes.Count + " nuevas o cambiadas, " + total + " láminas.");
            for (int n = 0; n < total; n++) {
                if (parar) throw new OperationCanceledException();
                var grupo = pendientes.Skip(n * porLamina).Take(porLamina).ToList();
                var clave = g.Id + "." + sello + "." + n; var cabeza = "[" + (n + 1) + "/" + total + "] " + g.Titulo;
                int lamina = pantalla ? grupo[0].Lamina : 0, primero = pantalla ? lamina : 0;
                string png = pantalla ? Foto(nav, g.Id + "." + lamina, clave, PANTALLA_ANCHO, PANTALLA_ALTO) : Montar(grupo, g.C, g.F, clave);
                if (nuevos % 5 == 0 && !HayLimite()) return;
                var nombres = grupo.Select(x => x.Nombre).ToArray();
                List<object> hallazgos = null;
                for (int intento = 0; intento < 2 && hallazgos == null; intento++) {
                    try { hallazgos = Leer(codex.Opinar(Pedido(g, primero, grupo.Count), new List<string> { referencia, png }, mod, Path.Combine(Path.GetTempPath(), "revisor-codex"), Path.Combine(Salida, "registro", clave + ".txt"))); }
                    catch (LimiteAgotado) { Esperar(DateTime.Now.AddMinutes(10)); if (!HayLimite()) return; intento--; }
                }
                nuevos++;
                if (hallazgos != null && !pantalla) Enderezar(hallazgos, nombres);
                if (hallazgos == null) { Decir(cabeza + ": Codex contestó raro, la salto."); continue; }
                hecho[clave] = new Dic { { "grupo", g.Id }, { "titulo", g.Titulo }, { "lamina", lamina }, { "c", g.C }, { "f", g.F }, { "nombres", nombres }, { "criterio", 2 }, { "huellas", grupo.Select(x => x.Huella).ToArray() }, { "hallazgos", hallazgos.ToArray() } };
                foreach (var x in grupo) vistos.Add(Visto(g.Id, x.Huella));
                // lo que se dijo antes de estos mismos dibujos lo sustituye la respuesta nueva
                if (!pantalla) Quitar(hecho, clave, g.Id, new HashSet<string>(grupo.Select(x => x.Huella)));
                guardar(); Ui(informe.Cargar);
                Decir(cabeza + ": " + (hallazgos.Count == 0 ? "todo encaja." : hallazgos.Count + " para mirar."));
            }
        }
        }
        HayLimite();
        Decir("Terminado. Mira la pestaña «Informe».");
    }

    static void Quitar(Dic hecho, string menos, string grupo, HashSet<string> huellas) {
        foreach (var k in hecho.Keys.ToList()) {
            var d = (Dic)hecho[k]; object o; if (k == menos || (string)d["grupo"] != grupo || !d.TryGetValue("huellas", out o)) continue;
            var h = Lista(o).Cast<string>().ToArray(); int c = Convert.ToInt32(d["c"]), f = Convert.ToInt32(d["f"]), lam = Convert.ToInt32(d["lamina"]);
            d["hallazgos"] = Lista(d["hallazgos"]).OfType<Dic>().Where(x => { int num; if (!int.TryParse(Convert.ToString(x["n"]), out num)) return false; int i = num - 1 - lam * c * f; return i < 0 || i >= h.Length || !huellas.Contains(h[i]); }).ToArray();
        }
    }

    /// Lámina nueva solo con lo que hay que preguntar, numerada desde 1.
    static string Montar(List<Cosa> cosas, int c, int f, string clave) {
        var fin = Path.Combine(Laminas, clave + ".png");
        using (var b = new Bitmap(ANCHO, ALTO)) {
            using (var g = Graphics.FromImage(b)) using (var fondo = new SolidBrush(Color.FromArgb(0x5b, 0x61, 0x50))) using (var grande = new Font("Arial", 14, FontStyle.Bold)) using (var chica = new Font("Arial", 10)) {
                g.Clear(fondo.Color);
                for (int i = 0; i < cosas.Count; i++) {
                    var r = Celda(i, c, f);
                    g.DrawImage(cosas[i].Dibujo, r, new Rectangle(0, 0, r.Width, r.Height), GraphicsUnit.Pixel);
                    g.FillRectangle(fondo, r.X + 3, r.Y + 3, r.Width - 6, 27);
                    g.DrawString((i + 1) + "   " + cosas[i].Nombre, cosas[i].Nombre.Length * 8 < r.Width - 60 ? grande : chica, Brushes.White, r.X + 5, r.Y + 5);
                }
            }
            b.Save(fin, System.Drawing.Imaging.ImageFormat.Png);
        }
        return fin;
    }

    /// Codex a veces se equivoca de número: manda el nombre que copió de la casilla.
    static void Enderezar(List<object> hallazgos, string[] nombres) {
        foreach (Dic h in hallazgos.OfType<Dic>()) {
            object c; if (!h.TryGetValue("casilla", out c)) continue;
            int i = Array.IndexOf(nombres, Convert.ToString(c).Trim()); if (i >= 0) h["n"] = i + 1;
        }
    }

    static List<object> Leer(string r) {
        int a = r.IndexOf('{'), b = r.LastIndexOf('}'); if (a < 0 || b < a) return null;
        try { var d = (Dic)Codex.J.DeserializeObject(r.Substring(a, b - a + 1)); return ((object[])d["hallazgos"]).Where(x => x is Dic).ToList(); } catch { return null; }
    }
}
