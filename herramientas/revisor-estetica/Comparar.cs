// Pestaña «Antes y después»: el dibujo que tiene el juego frente al nuevo del Taller, y con un clic se elige.
// Guarda revision\elecciones.json (todo) y revision\aceptados.txt (solo los «después» elegidos, para los paquetes del Taller).
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Windows.Forms;
using Dic = System.Collections.Generic.Dictionary<string, object>;

class Par {
    public string Grupo, Nombre, Antes, Despues, Huella, Rel; public DateTime Fecha; public double Escala;
    public List<string> Archivos = new List<string>(), Rutas = new List<string>();   // relativas a «dibujos» del Taller, y completas
    public string Clave { get { return Grupo + "/" + Nombre; } }
}

class PanelComparar : UserControl {
    readonly string taller, juego, salida;
    readonly ComboBox grupos = new ComboBox { Width = 260, DropDownStyle = ComboBoxStyle.DropDownList };
    readonly ListView lista = new ListView { Dock = DockStyle.Fill, View = View.Details, FullRowSelect = true, HideSelection = false, MultiSelect = false };
    readonly Panel antes = new Panel { Dock = DockStyle.Fill, Cursor = Cursors.Hand }, despues = new Panel { Dock = DockStyle.Fill, Cursor = Cursors.Hand };
    readonly Label cuenta = new Label { AutoSize = true, Margin = new Padding(12, 7, 3, 3) };
    List<Par> todos = new List<Par>(); Dic elegido = new Dic(); Dictionary<string, double> tam = new Dictionary<string, double>();
    Bitmap imgA, imgD; bool llenando;

    public PanelComparar(string carpeta, string carpetaJuego, string carpetaSalida) {
        // el Taller está en la carpeta de al lado
        taller = Environment.GetEnvironmentVariable("REVISOR_TALLER") ?? Path.GetFullPath(Path.Combine(carpeta, "..", "TallerSprites", "dibujos"));
        juego = carpetaJuego; salida = carpetaSalida; Dock = DockStyle.Fill;
        lista.Columns.Add("Dibujo", 190); lista.Columns.Add("Elegí", 70);
        var arriba = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 32 };
        arriba.Controls.Add(new Label { Text = "Tanda del Taller:", AutoSize = true, Margin = new Padding(3, 7, 3, 3) });
        arriba.Controls.Add(grupos); arriba.Controls.Add(cuenta);
        var dos = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 2, RowCount = 2 };
        dos.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50)); dos.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));
        dos.RowStyles.Add(new RowStyle(SizeType.Absolute, 26)); dos.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        dos.Controls.Add(Titulo("ANTES"), 0, 0); dos.Controls.Add(Titulo("DESPUÉS"), 1, 0);
        dos.Controls.Add(antes, 0, 1); dos.Controls.Add(despues, 1, 1);
        var partes = new SplitContainer { Dock = DockStyle.Fill, Width = 960, SplitterDistance = 270 };
        partes.Panel1.Controls.Add(lista); partes.Panel2.Controls.Add(dos);
        Controls.Add(partes); Controls.Add(arriba);
        grupos.SelectedIndexChanged += (s, e) => Llenar(0);
        lista.SelectedIndexChanged += (s, e) => { if (!llenando) Mostrar(); };
        antes.Paint += (s, e) => Pintar(e.Graphics, antes, imgA, "antes"); despues.Paint += (s, e) => Pintar(e.Graphics, despues, imgD, "despues");
        antes.Resize += (s, e) => antes.Invalidate(); despues.Resize += (s, e) => despues.Invalidate();
        antes.Click += (s, e) => Elegir("antes"); despues.Click += (s, e) => Elegir("despues");
    }
    static Label Titulo(string t) { return new Label { Text = t, Dock = DockStyle.Fill, TextAlign = ContentAlignment.MiddleCenter, Font = new Font("Arial", 11, FontStyle.Bold) }; }

    static string Huella(byte[] b) { using (var s = SHA1.Create()) return Convert.ToBase64String(s.ComputeHash(b)); }

    public void Cargar() {
        try {
            var f = Path.Combine(salida, "elecciones.json");
            if (File.Exists(f)) elegido = (Dic)Codex.J.DeserializeObject(File.ReadAllText(f, Encoding.UTF8));
            LeerTamanos(); todos = Buscar();
            var antesG = grupos.SelectedItem as string;
            grupos.Items.Clear();
            // primero las correcciones de una versión («0.7.1 - …», la de comparar delante); después, lo más reciente
            foreach (var g in todos.GroupBy(p => p.Grupo).OrderByDescending(g => Regex.IsMatch(g.Key, @"^\d+\.\d+")).ThenByDescending(g => g.Key.Contains("para comparar")).ThenByDescending(g => g.Max(p => p.Fecha))) grupos.Items.Add(g.Key);
            if (grupos.Items.Count == 0) { cuenta.Text = "No hay dibujos nuevos del Taller distintos de los del juego."; Llenar(0); return; }
            grupos.SelectedIndex = antesG != null && grupos.Items.Contains(antesG) ? grupos.Items.IndexOf(antesG) : 0;
        } catch (Exception x) { cuenta.Text = "ERROR: " + x.Message; }
    }

    void LeerTamanos() {
        tam.Clear(); var f = Path.Combine(juego, "revisor-indice.json"); if (!File.Exists(f)) return;
        var d = (Dic)Codex.J.DeserializeObject(File.ReadAllText(f, Encoding.UTF8)); object c, t;
        if (d.TryGetValue("criaturas", out c) && ((Dic)c).TryGetValue("tam", out t)) foreach (var k in (Dic)t) tam[k.Key] = Convert.ToDouble(k.Value);
    }

    /// Un par por cosa y tanda: sus cuadros y su versión fina van juntos; se enseña lo que pintaría el juego.
    List<Par> Buscar() {
        var pares = new Dictionary<string, Par>(); if (!Directory.Exists(taller)) return new List<Par>();
        var raiz = taller.TrimEnd('\\', '/');
        foreach (var carpeta in Directory.GetDirectories(raiz)) {
            // «antes-<versión>» no es una tanda: guarda cómo estaban los dibujos que corrigen las tandas «<versión> - …»
            var grupo = Path.GetFileName(carpeta); if (grupo.StartsWith("antes", StringComparison.OrdinalIgnoreCase)) continue;
            var version = Regex.Match(grupo, @"^\d+(\.\d+)+").Value;
            var arte = Path.Combine(carpeta, "arte"); if (!Directory.Exists(arte)) continue;
            foreach (var png in Directory.GetFiles(arte, "*.png", SearchOption.AllDirectories).OrderBy(x => x, StringComparer.Ordinal)) {
                var rel = png.Substring(carpeta.Length + 1).Replace('\\', '/');
                var actual = Path.Combine(juego, rel.Replace('/', Path.DirectorySeparatorChar));
                if (version != "") { var copia = Path.Combine(raiz, "antes-" + version, rel.Substring(5).Replace('/', Path.DirectorySeparatorChar)); if (File.Exists(copia)) actual = copia; }
                if (!File.Exists(actual)) continue;
                byte[] a = File.ReadAllBytes(actual), d = File.ReadAllBytes(png); if (a.SequenceEqual(d)) continue;
                var nombre = Regex.Replace(Path.GetFileNameWithoutExtension(png), @"(_hd)$|(_(frente|lado|espalda))?_\d+(_hd)?$", "");
                Par p; if (!pares.TryGetValue(grupo + "/" + nombre, out p)) pares[grupo + "/" + nombre] = p = new Par { Grupo = grupo, Nombre = nombre };
                p.Archivos.Add(grupo + "/" + rel); p.Rutas.Add(png);
                var fecha = File.GetLastWriteTime(png); if (fecha > p.Fecha) p.Fecha = fecha;
                // se enseña el cuadro 0 y, si lo hay, su dibujo fino
                if (p.Despues == null || rel.EndsWith("_0_hd.png")) { p.Rel = rel; p.Antes = actual; p.Despues = png; }
            }
        }
        foreach (var p in pares.Values) p.Huella = Huella(p.Rutas.SelectMany(File.ReadAllBytes).ToArray());
        return pares.Values.OrderBy(p => p.Nombre).ToList();
    }

    /// Lo elegido vale mientras el dibujo nuevo no cambie.
    string Eleccion(Par p) {
        object o; if (!elegido.TryGetValue(p.Clave, out o)) return ""; var d = (Dic)o;
        return Convert.ToString(d["huella"]) == p.Huella ? Convert.ToString(d["elijo"]) : "";
    }
    static string Texto(string e) { return e == "antes" ? "Antes" : e == "despues" ? "Después" : ""; }

    void Llenar(int elegir) {
        llenando = true; lista.Items.Clear();
        var g = grupos.SelectedItem as string;
        foreach (var p in todos.Where(p => p.Grupo == g)) lista.Items.Add(new ListViewItem(new[] { p.Nombre, Texto(Eleccion(p)) }) { Tag = p });
        if (lista.Items.Count > 0) { int n = Math.Max(0, Math.Min(elegir, lista.Items.Count - 1)); lista.Items[n].Selected = true; lista.Items[n].EnsureVisible(); cuenta.Text = lista.Items.Cast<ListViewItem>().Count(x => Eleccion((Par)x.Tag) == "") + " sin elegir de " + lista.Items.Count; }
        llenando = false; Mostrar();
    }

    static Bitmap Leida(string f) { using (var m = new MemoryStream(File.ReadAllBytes(f))) using (var b = new Bitmap(m)) return new Bitmap(b); }

    void Mostrar() {
        if (imgA != null) { imgA.Dispose(); imgA = null; } if (imgD != null) { imgD.Dispose(); imgD = null; }
        if (lista.SelectedItems.Count > 0) {
            var p = (Par)lista.SelectedItems[0].Tag;
            try { imgA = Leida(p.Antes); imgD = Leida(p.Despues); p.Escala = Escala(p); } catch (Exception x) { cuenta.Text = "ERROR: " + x.Message; }
        }
        antes.Invalidate(); despues.Invalidate();
    }

    /// Píxeles de pantalla por cada píxel del dibujo normal, como lo pinta el juego.
    double Escala(Par p) {
        double z = PanelInforme.Zoom(), t;
        if (p.Rel.StartsWith("arte/monstruos/")) { if (!tam.TryGetValue(p.Nombre, out t)) t = 3; return Math.Max(t / 3, .7) / 2 * z; }
        return z / 2;
    }

    void Pintar(Graphics g, Panel panel, Bitmap img, string cual) {
        g.Clear(Color.FromArgb(0x5b, 0x61, 0x50));
        if (img == null || lista.SelectedItems.Count == 0) return;
        var p = (Par)lista.SelectedItems[0].Tag;
        // el tamaño en el juego lo manda el dibujo normal; el fino solo tiene más píxeles
        int w0 = img.Width, h0 = img.Height;
        if (p.Rel.EndsWith("_hd.png")) {
            var base0 = Path.Combine(juego, Regex.Replace(p.Rel, @"_hd\.png$", ".png").Replace('/', Path.DirectorySeparatorChar));
            if (File.Exists(base0)) using (var b = Leida(base0)) { w0 = b.Width; h0 = b.Height; } else { w0 /= 2; h0 /= 2; }
        }
        g.PixelOffsetMode = PixelOffsetMode.Half;
        // arriba, ampliado para ver el detalle; abajo, como se ve jugando
        int chico = (int)(h0 * p.Escala) + 40;
        double k = Math.Min((panel.Width - 20.0) / w0, Math.Max(40, panel.Height - chico - 20.0) / h0);
        Dibujar(g, img, panel, 10, k, w0, h0);
        Dibujar(g, img, panel, panel.Height - (int)(h0 * p.Escala) - 14, p.Escala, w0, h0);
        g.DrawString("en el juego", Font, Brushes.White, 6, panel.Height - (int)(h0 * p.Escala) - 30);
        if (Eleccion(p) == cual) { using (var pluma = new Pen(Color.Gold, 6)) g.DrawRectangle(pluma, 3, 3, panel.Width - 7, panel.Height - 7); }
    }
    static void Dibujar(Graphics g, Bitmap img, Panel panel, int y, double k, int w0, int h0) {
        int w = (int)(w0 * k), h = (int)(h0 * k);
        g.InterpolationMode = img.Width > w0 || k < 1 ? InterpolationMode.HighQualityBilinear : InterpolationMode.NearestNeighbor;
        g.DrawImage(img, new Rectangle((panel.Width - w) / 2, y, w, h), new Rectangle(0, 0, img.Width, img.Height), GraphicsUnit.Pixel);
    }

    void Elegir(string cual) {
        if (lista.SelectedItems.Count == 0) return;
        int i = lista.SelectedIndices[0]; var p = (Par)lista.SelectedItems[0].Tag;
        if (Eleccion(p) == cual) elegido.Remove(p.Clave);
        else elegido[p.Clave] = new Dic { { "elijo", cual }, { "grupo", p.Grupo }, { "nombre", p.Nombre }, { "huella", p.Huella }, { "archivos", p.Archivos.ToArray() } };
        Guardar();
        bool marcada = Eleccion(p) != "";
        Llenar(marcada ? i + 1 : i);
    }

    void Guardar() {
        Directory.CreateDirectory(salida);
        File.WriteAllText(Path.Combine(salida, "elecciones.json"), Codex.J.Serialize(elegido), new UTF8Encoding(false));
        var l = elegido.Values.Cast<Dic>().Where(d => Convert.ToString(d["elijo"]) == "despues")
            .SelectMany(d => ((System.Collections.IEnumerable)d["archivos"]).Cast<object>().Select(Convert.ToString)).OrderBy(x => x, StringComparer.Ordinal).ToArray();
        File.WriteAllText(Path.Combine(salida, "aceptados.txt"), string.Join("\r\n", l) + (l.Length > 0 ? "\r\n" : ""), new UTF8Encoding(false));
    }
}
