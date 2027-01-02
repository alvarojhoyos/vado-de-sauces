// Pestaña «Antes y después»: el dibujo que tiene el juego frente al nuevo del Taller, y con un clic se elige.
// Guarda revision\elecciones.json (todo) y revision\aceptados.txt (solo los «después» elegidos, para los paquetes del Taller).
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;
using Dic = System.Collections.Generic.Dictionary<string, object>;

class Par {
    public string Grupo, Nombre, Antes, Despues, Huella, Rel; public DateTime Fecha; public double Escala;
    public List<string> Archivos = new List<string>(), Rutas = new List<string>();   // relativas a «dibujos» del Taller, y completas
    public bool CasiIgual = true;   // el cambio no se nota al tamaño del juego: no se pide elegir y se queda el «antes»
    public string Clave { get { return Grupo + "/" + Nombre; } }
}

class PanelComparar : UserControl {
    readonly string taller, juego, salida;
    readonly ComboBox grupos = new ComboBox { Width = 260, DropDownStyle = ComboBoxStyle.DropDownList };
    readonly ListView lista = new ListView { Dock = DockStyle.Fill, View = View.Details, FullRowSelect = true, HideSelection = false, MultiSelect = false };
    readonly Panel antes = new Panel { Dock = DockStyle.Fill, Cursor = Cursors.Hand }, despues = new Panel { Dock = DockStyle.Fill, Cursor = Cursors.Hand };
    readonly Label cuenta = new Label { AutoSize = true, Margin = new Padding(12, 7, 3, 3) };
    readonly CheckBox casi = new CheckBox { AutoSize = true, Margin = new Padding(12, 6, 3, 3) };
    List<Par> todos = new List<Par>(); Dic elegido = new Dic(); Dictionary<string, double> tam = new Dictionary<string, double>();
    Bitmap imgA, imgD; bool llenando;

    public PanelComparar(string carpeta, string carpetaJuego, string carpetaSalida) {
        // el Taller está en la carpeta de al lado
        taller = Environment.GetEnvironmentVariable("REVISOR_TALLER") ?? Path.GetFullPath(Path.Combine(carpeta, "..", "TallerSprites", "dibujos"));
        juego = carpetaJuego; salida = carpetaSalida; Dock = DockStyle.Fill;
        lista.Columns.Add("Dibujo", 190); lista.Columns.Add("Elegí", 70);
        var arriba = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 32 };
        arriba.Controls.Add(new Label { Text = "Tanda del Taller:", AutoSize = true, Margin = new Padding(3, 7, 3, 3) });
        arriba.Controls.Add(grupos); arriba.Controls.Add(casi); arriba.Controls.Add(cuenta);
        var dos = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 2, RowCount = 2 };
        dos.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50)); dos.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));
        dos.RowStyles.Add(new RowStyle(SizeType.Absolute, 26)); dos.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        dos.Controls.Add(Titulo("ANTES"), 0, 0); dos.Controls.Add(Titulo("DESPUÉS"), 1, 0);
        dos.Controls.Add(antes, 0, 1); dos.Controls.Add(despues, 1, 1);
        var partes = new SplitContainer { Dock = DockStyle.Fill, Width = 960, SplitterDistance = 270 };
        partes.Panel1.Controls.Add(lista); partes.Panel2.Controls.Add(dos);
        Controls.Add(partes); Controls.Add(arriba);
        grupos.SelectedIndexChanged += (s, e) => Llenar(0);
        casi.CheckedChanged += (s, e) => LlenarGrupos();
        lista.SelectedIndexChanged += (s, e) => { if (!llenando) Mostrar(); };
        antes.Paint += (s, e) => Pintar(e.Graphics, antes, imgA, "antes"); despues.Paint += (s, e) => Pintar(e.Graphics, despues, imgD, "despues");
        antes.Resize += (s, e) => antes.Invalidate(); despues.Resize += (s, e) => despues.Invalidate();
        antes.Click += (s, e) => Elegir("antes"); despues.Click += (s, e) => Elegir("despues");
    }
    static Label Titulo(string t) { return new Label { Text = t, Dock = DockStyle.Fill, TextAlign = ContentAlignment.MiddleCenter, Font = new Font("Arial", 11, FontStyle.Bold) }; }

    static string Huella(byte[] b) { using (var s = SHA1.Create()) return Convert.ToBase64String(s.ComputeHash(b)); }

    bool cargando;
    // comparar cientos de dibujos tarda: se hace aparte para que la ventana siga respondiendo. Con «esperar», de una vez (--comparar).
    public void Cargar(bool esperar = false) {
        if (cargando) return;
        cargando = true; Activar(false); cuenta.Text = "Cargando…";
        var ventana = SynchronizationContext.Current;
        Action<Exception> listo = fallo => {
            cargando = false; if (IsDisposed) return; Activar(true);
            if (fallo != null) { cuenta.Text = "ERROR: " + fallo.Message; return; }
            casi.Text = "Ver también los casi iguales (" + todos.Count(p => p.CasiIgual) + ")";
            LlenarGrupos();
        };
        Action preparar = () => {
            var f = Path.Combine(salida, "elecciones.json");
            if (File.Exists(f)) elegido = (Dic)Codex.J.DeserializeObject(File.ReadAllText(f, Encoding.UTF8));
            LeerTamanos(); todos = Buscar();
            if (todos.Count > 0) { Heredar(); Guardar(); }
        };
        Action hacer = () => { Exception fallo = null; try { preparar(); } catch (Exception x) { fallo = x; } if (esperar) listo(fallo); else ventana.Post(_ => listo(fallo), null); };
        if (esperar) hacer(); else new Thread(() => hacer()) { IsBackground = true }.Start();
    }
    void Activar(bool si) { grupos.Enabled = si; casi.Enabled = si; lista.Enabled = si; antes.Enabled = si; despues.Enabled = si; }

    // lo comparado se recuerda por ruta, fecha y tamaño de los dos archivos: solo se vuelve a mirar lo que cambió
    Dic sabidos = new Dic(); bool hayNuevos;
    static string Marca(string f) { var i = new FileInfo(f); return f + "|" + i.LastWriteTimeUtc.Ticks + "|" + i.Length; }
    int CambioRecordado(string antes, string despues) {
        var k = Marca(antes) + ">" + Marca(despues); object v;
        if (sabidos.TryGetValue(k, out v)) return Convert.ToInt32(v);
        int r = Cambio(antes, despues); sabidos[k] = r; hayNuevos = true; return r;
    }

    public string Resumen() {
        return todos.Count + " dibujos distintos; " + todos.Count(p => p.CasiIgual) + " casi iguales; " + todos.Count(p => Eleccion(p) == "despues") + " Después; " + todos.Count(p => Eleccion(p) == "antes") + " Antes; "
            + todos.Count(p => !p.CasiIgual && Eleccion(p) == "") + " por elegir\r\n" + string.Join("", todos.Where(p => !p.CasiIgual).Select(p => p.Clave + " = " + Eleccion(p) + "\r\n"));
    }
    IEnumerable<Par> Visibles() { return todos.Where(p => casi.Checked || !p.CasiIgual); }

    void LlenarGrupos() {
        var antesG = grupos.SelectedItem as string;
        grupos.Items.Clear();
        // primero las correcciones de una versión («0.7.1 - …», la de comparar delante); después, lo más reciente
        foreach (var g in Visibles().GroupBy(p => p.Grupo).OrderByDescending(g => Regex.IsMatch(g.Key, @"^\d+\.\d+")).ThenByDescending(g => g.Key.Contains("para comparar")).ThenByDescending(g => g.Max(p => p.Fecha))) grupos.Items.Add(g.Key);
        if (grupos.Items.Count == 0) { Llenar(0); cuenta.Text = "No hay dibujos del Taller que cambien a la vista respecto a los del juego."; return; }
        grupos.SelectedIndex = antesG != null && grupos.Items.Contains(antesG) ? grupos.Items.IndexOf(antesG) : 0;
    }

    /// Lo que eligió antes sigue valiendo aunque el dibujo salga ahora agrupado de otra forma. Si sus elecciones se contradicen, no se decide por él.
    void Heredar() {
        var raiz = taller.TrimEnd('\\', '/'); var porArchivo = new Dictionary<string, string>();
        foreach (Dic d in elegido.Values.Cast<Dic>()) {
            var archivos = ((System.Collections.IEnumerable)d["archivos"]).Cast<object>().Select(Convert.ToString).ToList();
            var rutas = archivos.Select(a => Path.Combine(raiz, a.Replace('/', Path.DirectorySeparatorChar))).ToList();
            if (!rutas.All(File.Exists) || Huella(rutas.SelectMany(File.ReadAllBytes).ToArray()) != Convert.ToString(d["huella"])) continue;
            foreach (var a in archivos) porArchivo[a] = Convert.ToString(d["elijo"]);
        }
        foreach (var p in todos) {
            if (Eleccion(p) != "") continue;
            var previas = p.Archivos.Where(porArchivo.ContainsKey).Select(a => porArchivo[a]).Distinct().ToList();
            if (previas.Count == 1) elegido[p.Clave] = Entrada(p, previas[0]);
        }
    }
    static Dic Entrada(Par p, string cual) { return new Dic { { "elijo", cual }, { "grupo", p.Grupo }, { "nombre", p.Nombre }, { "huella", p.Huella }, { "archivos", p.Archivos.ToArray() } }; }

    void LeerTamanos() {
        tam.Clear(); var f = Path.Combine(juego, "revisor-indice.json"); if (!File.Exists(f)) return;
        var d = (Dic)Codex.J.DeserializeObject(File.ReadAllText(f, Encoding.UTF8)); object c, t;
        if (d.TryGetValue("criaturas", out c) && ((Dic)c).TryGetValue("tam", out t)) foreach (var k in (Dic)t) tam[k.Key] = Convert.ToDouble(k.Value);
    }

    /// Un par por cosa: si está en varias tandas, cuenta su versión más reciente. Sus cuadros y su versión fina van juntos.
    List<Par> Buscar() {
        var pares = new Dictionary<string, Par>(); if (!Directory.Exists(taller)) return new List<Par>();
        var raiz = taller.TrimEnd('\\', '/');
        var memoria = Path.Combine(salida, "comparados.json"); hayNuevos = false;
        if (sabidos.Count == 0 && File.Exists(memoria)) try { sabidos = (Dic)Codex.J.DeserializeObject(File.ReadAllText(memoria, Encoding.UTF8)); } catch (ArgumentException) { }
        var nuevos = new Dictionary<string, Tuple<string, string, DateTime>>();   // dibujo -> tanda, archivo, fecha
        foreach (var carpeta in Directory.GetDirectories(raiz)) {
            // «antes-<versión>» no es una tanda: guarda cómo estaban los dibujos que corrigen las tandas «<versión> - …»
            var grupo = Path.GetFileName(carpeta); if (grupo.StartsWith("antes", StringComparison.OrdinalIgnoreCase)) continue;
            var arte = Path.Combine(carpeta, "arte"); if (!Directory.Exists(arte)) continue;
            foreach (var png in Directory.GetFiles(arte, "*.png", SearchOption.AllDirectories)) {
                var rel = png.Substring(carpeta.Length + 1).Replace('\\', '/');
                var fecha = File.GetLastWriteTime(png); Tuple<string, string, DateTime> v;
                if (!nuevos.TryGetValue(rel, out v) || fecha > v.Item3) nuevos[rel] = Tuple.Create(grupo, png, fecha);
            }
        }
        // los cuadros de una misma cosa van a la tanda del más reciente
        var cosas = nuevos.GroupBy(x => Path.GetDirectoryName(x.Key) + "/" + Regex.Replace(Path.GetFileNameWithoutExtension(x.Key), @"(_hd)$|(_(frente|lado|espalda))?_\d+(_hd)?$", ""));
        foreach (var cosa in cosas) {
            var nombre = cosa.Key.Substring(cosa.Key.LastIndexOf('/') + 1);
            var tanda = cosa.OrderByDescending(x => x.Value.Item3).First().Value.Item1;
            Par p = null;
            foreach (var x in cosa.OrderBy(x => x.Key, StringComparer.Ordinal)) {
                string rel = x.Key, grupo = x.Value.Item1, png = x.Value.Item2;
                var version = Regex.Match(grupo, @"^\d+(\.\d+)+").Value;
                var actual = Path.Combine(juego, rel.Replace('/', Path.DirectorySeparatorChar));
                if (version != "") { var copia = Path.Combine(raiz, "antes-" + version, rel.Substring(5).Replace('/', Path.DirectorySeparatorChar)); if (File.Exists(copia)) actual = copia; }
                if (!File.Exists(actual)) continue;
                var cambio = CambioRecordado(actual, png); if (cambio == 0) continue;   // mismos píxeles: no hay nada que elegir
                if (p == null) p = new Par { Grupo = tanda, Nombre = nombre };
                if (cambio == 2) p.CasiIgual = false;
                p.Archivos.Add(grupo + "/" + rel); p.Rutas.Add(png);
                if (x.Value.Item3 > p.Fecha) p.Fecha = x.Value.Item3;
                // se enseña el cuadro 0 y, si lo hay, su dibujo fino
                if (p.Despues == null || rel.EndsWith("_0_hd.png")) { p.Rel = rel; p.Antes = actual; p.Despues = png; }
            }
            if (p != null) pares[cosa.Key] = p;
        }
        foreach (var p in pares.Values) p.Huella = Huella(p.Rutas.SelectMany(File.ReadAllBytes).ToArray());
        if (hayNuevos) { Directory.CreateDirectory(salida); File.WriteAllText(memoria, Codex.J.Serialize(sabidos), new UTF8Encoding(false)); }
        return pares.Values.OrderBy(p => p.Nombre).ToList();
    }

    /// 0: mismos píxeles. 1: casi igual al tamaño del juego. 2: el cambio se ve.
    static int Cambio(string antes, string despues) {
        using (var a = Leida(antes)) using (var d = Leida(despues)) {
            bool mismoTamano = a.Size == d.Size;
            using (var pa = Plano(a, a.Width, a.Height)) using (var pd = Plano(d, a.Width, a.Height)) {
                int[] x = Pixeles(pa), y = Pixeles(pd);
                if (mismoTamano && x.SequenceEqual(y)) return 0;
                // el dibujo fino se ve en el mismo hueco que el normal: se mira en bloques de 2x2 (4x4 si es fino)
                int k = antes.EndsWith("_hd.png") ? 4 : 2, w = Math.Max(1, a.Width / k), h = Math.Max(1, a.Height / k);
                int n = 0, m = 0; double sa = 0, sa2 = 0, sd = 0, sd2 = 0;
                for (int by = 0; by < h; by++) for (int bx = 0; bx < w; bx++) {
                    var u = Bloque(x, a.Width, a.Height, bx * k, by * k, k); var v = Bloque(y, a.Width, a.Height, bx * k, by * k, k);
                    double la = .299 * u[0] + .587 * u[1] + .114 * u[2], ld = .299 * v[0] + .587 * v[1] + .114 * v[2];
                    sa += la; sa2 += la * la; sd += ld; sd2 += ld * ld;
                    if (Lejos(u, Fondo) < 8 && Lejos(v, Fondo) < 8) continue;
                    n++; if (Lejos(u, v) > 48) m++;
                }
                // además de cuánto cambia, cuenta si cambia el contraste (un suelo plano que gana relieve)
                double ca = Math.Sqrt(Math.Max(0, sa2 / (w * h) - Math.Pow(sa / (w * h), 2))), cd = Math.Sqrt(Math.Max(0, sd2 / (w * h) - Math.Pow(sd / (w * h), 2)));
                double contraste = (cd + 1) / (ca + 1);
                return m < .18 * Math.Max(n, 1) && contraste > .85 && contraste < 1.18 ? 1 : 2;
            }
        }
    }
    static readonly int[] Fondo = { 91, 97, 80 };
    static int Lejos(int[] a, int[] b) { return Math.Max(Math.Abs(a[0] - b[0]), Math.Max(Math.Abs(a[1] - b[1]), Math.Abs(a[2] - b[2]))); }
    static int[] Bloque(int[] px, int ancho, int alto, int x0, int y0, int k) {
        int r = 0, g = 0, b = 0, n = 0;
        for (int y = y0; y < Math.Min(alto, y0 + k); y++) for (int x = x0; x < Math.Min(ancho, x0 + k); x++) { int c = px[y * ancho + x]; r += (c >> 16) & 255; g += (c >> 8) & 255; b += c & 255; n++; }
        return new[] { r / n, g / n, b / n };
    }
    static Bitmap Plano(Bitmap img, int w, int h) {
        var r = new Bitmap(w, h, PixelFormat.Format32bppArgb);
        using (var g = Graphics.FromImage(r)) {
            g.Clear(Color.FromArgb(Fondo[0], Fondo[1], Fondo[2])); g.PixelOffsetMode = PixelOffsetMode.Half;
            g.InterpolationMode = img.Width > w ? InterpolationMode.HighQualityBilinear : InterpolationMode.NearestNeighbor;
            g.DrawImage(img, new Rectangle(0, 0, w, h), new Rectangle(0, 0, img.Width, img.Height), GraphicsUnit.Pixel);
        }
        return r;
    }
    static int[] Pixeles(Bitmap b) {
        var d = b.LockBits(new Rectangle(0, 0, b.Width, b.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        var px = new int[b.Width * b.Height]; Marshal.Copy(d.Scan0, px, 0, px.Length); b.UnlockBits(d); return px;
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
        foreach (var p in Visibles().Where(p => p.Grupo == g)) lista.Items.Add(new ListViewItem(new[] { p.Nombre, Eleccion(p) == "" && p.CasiIgual ? "(casi igual)" : Texto(Eleccion(p)) }) { Tag = p });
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
        if (Eleccion(p) == cual)   // quitar la marca: también las de otras tandas con estos mismos archivos, para que no vuelva
            foreach (var k in elegido.Where(x => ((System.Collections.IEnumerable)((Dic)x.Value)["archivos"]).Cast<object>().Select(Convert.ToString).Intersect(p.Archivos).Any()).Select(x => x.Key).Concat(new[] { p.Clave }).ToList()) elegido.Remove(k);
        else elegido[p.Clave] = Entrada(p, cual);
        Guardar();
        bool marcada = Eleccion(p) != "";
        Llenar(marcada ? i + 1 : i);
    }

    void Guardar() {
        Directory.CreateDirectory(salida);
        File.WriteAllText(Path.Combine(salida, "elecciones.json"), Codex.J.Serialize(elegido), new UTF8Encoding(false));
        // solo la versión vigente de cada dibujo: lo de tandas superadas o ya igual al juego no se empaqueta
        var l = todos.Where(p => Eleccion(p) == "despues").SelectMany(p => p.Archivos).OrderBy(x => x, StringComparer.Ordinal).ToArray();
        File.WriteAllText(Path.Combine(salida, "aceptados.txt"), string.Join("\r\n", l) + (l.Length > 0 ? "\r\n" : ""), new UTF8Encoding(false));
    }
}
