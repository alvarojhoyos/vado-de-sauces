// Pestaña «En vivo»: enseña los lotes que se dibujan fuera del taller (scripts en carpetas vecinas). Solo lee, nunca escribe ni lanza nada.
// Un lote es <carpeta vecina>\<lote>\ con un .txt por dibujo («salida__adjunto.txt») y salidas\ con _lote.log, <salida>.log y <salida>.png. Título opcional: salidas\_nombre.txt
using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Windows.Forms;

class Lote {
    public string Dir, Nombre, Limite = "", Parada = ""; public DateTime Movido; public bool Activo;
    public List<string> Todos = new List<string>(), Hechos = new List<string>(), Ahora = new List<string>(), Mal = new List<string>();
    public string Sal { get { return Path.Combine(Dir, "salidas"); } }
    public string Png(string s) { return Path.Combine(Sal, s + ".png"); }

    /// Los archivos se abren sin bloquear al script que los está escribiendo.
    static byte[] Bytes(string f) { using (var s = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete)) using (var m = new MemoryStream()) { s.CopyTo(m); return m.ToArray(); } }
    static string Texto(string f) { return Encoding.UTF8.GetString(Bytes(f)).TrimStart('\uFEFF'); }
    public static Bitmap Foto(string f, int lado) {
        using (var m = new MemoryStream(Bytes(f))) using (var o = Image.FromStream(m)) {
            double k = Math.Min(1, (double)lado / Math.Max(o.Width, o.Height)); int w = Math.Max(1, (int)(o.Width * k)), h = Math.Max(1, (int)(o.Height * k)), W = lado < 300 ? lado : w, H = lado < 300 ? lado : h;
            var b = new Bitmap(W, H); using (var g = Graphics.FromImage(b)) { g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic; g.DrawImage(o, (W - w) / 2, (H - h) / 2, w, h); } return b;
        }
    }
    public static string Titulo(string s) { var t = s.Replace('-', ' '); return s.StartsWith("f-") ? "Mujer: " + t.Substring(2) : s.StartsWith("m-") ? "Hombre: " + t.Substring(2) : t; }

    /// Carpetas de lotes al lado de la del taller, la más reciente primero.
    public static bool Hay(string casa) { try { return Buscar(casa).Count > 0; } catch (IOException) { return false; } catch (UnauthorizedAccessException) { return false; } }
    public static List<string> Buscar(string casa) {
        var r = new List<string>(); var padre = Directory.GetParent(casa.TrimEnd('\\', '/')); if (padre == null) return r;
        foreach (var d in padre.GetDirectories("TallerSprites*")) foreach (var l in d.GetDirectories()) if (File.Exists(Path.Combine(l.FullName, "salidas", "_lote.log"))) r.Add(l.FullName);
        return r.OrderByDescending(d => File.GetLastWriteTime(Path.Combine(d, "salidas", "_lote.log"))).ToList();
    }
    /// El lote que se dibuja ahora mismo, o null.
    public static Lote EnMarcha(string casa) {
        try { foreach (var d in Buscar(casa)) { var l = Leer(d); if (l.Activo) return l; } } catch (IOException) { } catch (UnauthorizedAccessException) { }
        return null;
    }
    public static Lote Leer(string dir) {
        var l = new Lote { Dir = dir }; string f = Path.Combine(l.Sal, "_lote.log"), n = Path.Combine(l.Sal, "_nombre.txt");
        l.Nombre = File.Exists(n) ? Texto(n).Trim() : Path.GetFileName(dir) + " (" + Path.GetFileName(Path.GetDirectoryName(dir)).Replace("TallerSprites-", "").Replace("prueba-", "") + ")";
        var lin = Texto(f).Split(new[] { '\n' }, StringSplitOptions.RemoveEmptyEntries).Select(x => x.Trim()).ToList(); int i = lin.FindLastIndex(x => x.Contains(" INICIO ")); if (i > 0) lin = lin.Skip(i).ToList();
        DateTime ini; if (i < 0 || !DateTime.TryParse(lin[0].Split(' ')[0], out ini)) ini = DateTime.MinValue; ini = ini == DateTime.MinValue ? ini : ini.AddSeconds(-2);
        var fin = lin.LastOrDefault(x => x.Contains(" FIN ")); if (fin != null) { var p = Regex.Match(fin, @"parada=\[(.*)\]"); l.Parada = p.Success ? p.Groups[1].Value : ""; }
        var lim = lin.Select(x => Regex.Match(x, @" 5h=([\d.,]+) semana=([\d.,]+)")).LastOrDefault(x => x.Success); if (lim != null) l.Limite = "Límite de Codex: 5 horas " + lim.Groups[1].Value + " %, semana " + lim.Groups[2].Value + " %";
        l.Movido = File.GetLastWriteTime(f);
        foreach (var t in Directory.GetFiles(dir, "*.txt").Select(x => Regex.Split(Path.GetFileNameWithoutExtension(x), "__")[0]).Distinct().OrderBy(x => x)) {
            l.Todos.Add(t); if (File.Exists(l.Png(t))) { l.Hechos.Add(t); continue; }
            var g = new FileInfo(Path.Combine(l.Sal, t + ".log")); if (!g.Exists) continue;
            var m = g.LastWriteTime > g.CreationTime ? g.LastWriteTime : g.CreationTime; if (m > l.Movido) l.Movido = m;
            if (fin == null && m >= ini && lin.Count(x => x.Contains(" " + t + " ok=False")) < 3) l.Ahora.Add(t); else l.Mal.Add(t);
        }
        // Un dibujo tarda como mucho 8 minutos: si nada se mueve en más tiempo, el script se cerró.
        l.Activo = fin == null && DateTime.Now - l.Movido < TimeSpan.FromMinutes(12); if (!l.Activo) { l.Mal.AddRange(l.Ahora); l.Ahora.Clear(); }
        l.Hechos = l.Hechos.OrderBy(t => File.GetLastWriteTime(l.Png(t))).ToList(); return l;
    }
}

class Vivo : TableLayoutPanel {
    readonly string casa; readonly Font negrita;
    readonly ComboBox cual = new ComboBox { DropDownStyle = ComboBoxStyle.DropDownList, Width = 330 };
    readonly Label lEst = new Label { AutoSize = true, Margin = new Padding(3, 8, 3, 3) }, lAhora = new Label { AutoSize = true, Margin = new Padding(3, 3, 3, 6) }, lFoto = new Label { Dock = DockStyle.Fill, AutoEllipsis = true };
    readonly ProgressBar barra = new ProgressBar { Dock = DockStyle.Fill };
    readonly ListView lista = new ListView { Dock = DockStyle.Fill, View = View.LargeIcon, MultiSelect = false, HideSelection = false, ShowGroups = false };
    readonly PictureBox foto = new PictureBox { Dock = DockStyle.Fill, SizeMode = PictureBoxSizeMode.Zoom, BackColor = Color.FromArgb(58, 90, 58) };
    readonly CheckBox seguir = new CheckBox { Text = "Enseñar siempre el último", Checked = true, AutoSize = true };
    readonly Timer reloj = new Timer { Interval = 2000 }; readonly Dictionary<string, DateTime> puestas = new Dictionary<string, DateTime>();
    List<string> dirs = new List<string>(); readonly Dictionary<string, int> fotos = new Dictionary<string, int>(); string dir, vista, puesto; DateTime vistaDe; bool mio, elegido;
    /// Texto para la pestaña: «En vivo · 5 de 48».
    public event Action<string> Cambio;

    public Vivo(string carpeta) {
        casa = carpeta; Dock = DockStyle.Fill; ColumnCount = 1; RowCount = 4; Padding = new Padding(4); negrita = new Font("Segoe UI", 9f, FontStyle.Bold); lAhora.Font = negrita;
        RowStyles.Add(new RowStyle(SizeType.AutoSize)); RowStyles.Add(new RowStyle(SizeType.Absolute, 24)); RowStyles.Add(new RowStyle(SizeType.AutoSize)); RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        var fila = new FlowLayoutPanel { AutoSize = true, Dock = DockStyle.Fill, WrapContents = false }; fila.Controls.Add(cual); fila.Controls.Add(lEst); Controls.Add(fila, 0, 0); Controls.Add(barra, 0, 1); Controls.Add(lAhora, 0, 2);
        lista.LargeImageList = new ImageList { ImageSize = new Size(112, 112), ColorDepth = ColorDepth.Depth32Bit };
        var sp = new SplitContainer { Dock = DockStyle.Fill, Size = new Size(1000, 400) }; sp.SplitterDistance = 560; sp.Panel1.Controls.Add(lista);
        var der = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 1, RowCount = 3 }; der.RowStyles.Add(new RowStyle(SizeType.Percent, 100)); der.RowStyles.Add(new RowStyle(SizeType.Absolute, 22)); der.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        der.Controls.Add(foto, 0, 0); der.Controls.Add(lFoto, 0, 1); der.Controls.Add(seguir, 0, 2); sp.Panel2.Controls.Add(der); Controls.Add(sp, 0, 3);
        cual.SelectedIndexChanged += (s, e) => { if (mio || cual.SelectedIndex < 0) return; elegido = cual.SelectedIndex > 0; Poner(dirs[cual.SelectedIndex]); Mirar(); };
        lista.SelectedIndexChanged += (s, e) => { if (mio || lista.SelectedItems.Count == 0) return; seguir.Checked = false; Ensenar(lista.SelectedItems[0].Name); };
        seguir.CheckedChanged += (s, e) => { if (seguir.Checked) Mirar(); };
        reloj.Tick += (s, e) => Mirar();
    }
    /// Empieza a mirar; dice si hay un lote dibujándose ahora.
    public bool Empezar() { bool a = Mirar(); reloj.Start(); return a; }
    protected override void Dispose(bool d) { if (d) reloj.Dispose(); base.Dispose(d); }

    void Poner(string d) { dir = d; vista = null; puestas.Clear(); fotos.Clear(); puesto = null; lista.Items.Clear(); lista.LargeImageList.Images.Clear(); var ya = lista.LargeImageList.Handle; /* así copia cada imagen al añadirla */ foreach (var c in new[] { Color.Gainsboro, Color.Gold, Color.IndianRed }) using (var b = new Bitmap(112, 112)) { using (var g = Graphics.FromImage(b)) g.Clear(c); lista.LargeImageList.Images.Add((Bitmap)b.Clone()); } var v = foto.Image; foto.Image = null; if (v != null) v.Dispose(); lFoto.Text = ""; }
    bool Mirar() {
        try {
            var n = Lote.Buscar(casa);
            if (n.Count == 0) { lEst.Text = "No hay ningún lote todavía."; return false; }
            if (dir == null || !n.Contains(dir) || !elegido && dir != n[0]) { elegido = false; Poner(n[0]); }
            if (!n.SequenceEqual(dirs)) { mio = true; dirs = n; cual.Items.Clear(); foreach (var d in n) cual.Items.Add(Lote.Leer(d).Nombre); cual.SelectedIndex = n.IndexOf(dir); mio = false; }
            var l = Lote.Leer(dir); Pintar(l); return l.Activo;
        } catch (IOException) { return false; } catch (UnauthorizedAccessException) { return false; } finally { mio = false; } // se está escribiendo ahora: a la próxima
    }
    void Pintar(Lote l) {
        int h = l.Hechos.Count, t = l.Todos.Count; barra.Maximum = Math.Max(1, t); barra.Value = h;
        lEst.Text = h + " de " + t + " hechos" + (l.Activo ? ", faltan " + (t - h) : h == t ? ". Terminado" : ". Parado") + (l.Mal.Count > 0 ? ". No salieron: " + l.Mal.Count : "") + (l.Limite != "" ? ".   " + l.Limite : "");
        lAhora.Text = l.Activo ? "Dibujando ahora: " + (l.Ahora.Count > 0 ? string.Join("  ·  ", l.Ahora.Select(Lote.Titulo)) : "preparando el siguiente…") : l.Parada != "" ? "Se paró: " + l.Parada : "Ahora no está dibujando.";
        lAhora.ForeColor = l.Activo ? Color.DarkGreen : Color.DimGray;
        var tope = DateTime.Now.AddMilliseconds(400); mio = true;
        // Arriba lo que se dibuja ahora, luego lo hecho (lo último primero) y al final lo que falta.
        var orden = l.Ahora.Concat(Enumerable.Reverse(l.Hechos)).Concat(l.Mal).Concat(l.Todos).Distinct().ToList(); var clave = string.Join("|", orden) + "#" + l.Ahora.Count + "#" + h + "#" + l.Mal.Count;
        if (clave != puesto) {
            puesto = clave; lista.BeginUpdate(); lista.Items.Clear();
            foreach (var x in orden) { int c = l.Ahora.Contains(x) ? 1 : l.Mal.Contains(x) ? 2 : 0, k; bool hay = l.Hechos.Contains(x); lista.Items.Add(x, (hay ? "✓ " : c == 1 ? "▶ " : c == 2 ? "✗ " : "") + Lote.Titulo(x), hay && fotos.TryGetValue(x, out k) ? k : c); }
            lista.EndUpdate();
        }
        foreach (var x in Enumerable.Reverse(l.Hechos)) {
            var f = File.GetLastWriteTime(l.Png(x)); DateTime p; if (puestas.TryGetValue(x, out p) && p == f) continue; if (DateTime.Now > tope) break;
            try { using (var b = Lote.Foto(l.Png(x), 112)) { lista.LargeImageList.Images.Add(b); lista.Items[x].ImageIndex = fotos[x] = lista.LargeImageList.Images.Count - 1; } puestas[x] = f; }
            catch (IOException) { } catch (ArgumentException) { } // a medio copiar: se intenta en 2 segundos
        }
        mio = false;
        if (seguir.Checked && h > 0 && puestas.ContainsKey(l.Hechos[h - 1])) Ensenar(l.Hechos[h - 1]);
        if (Cambio != null) Cambio(l.Activo ? "En vivo · " + h + " de " + t : "En vivo");
    }
    void Ensenar(string s) {
        var f = Path.Combine(dir, "salidas", s + ".png"); var de = File.Exists(f) ? File.GetLastWriteTime(f) : DateTime.MinValue; if (s == vista && de == vistaDe) return;
        Bitmap b = null; try { if (de != DateTime.MinValue) b = Lote.Foto(f, 1100); } catch (IOException) { return; } catch (ArgumentException) { return; }
        var v = foto.Image; foto.Image = b; if (v != null) v.Dispose(); vista = s; vistaDe = de; lFoto.Text = Lote.Titulo(s) + (b == null ? ": todavía sin dibujo" : ", terminado a las " + de.ToString("HH:mm") + ". Así salió, sin recortar todavía.");
    }
}
