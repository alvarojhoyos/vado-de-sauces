// Taller de sprites: manda a Codex los prompts marcados, tres a la vez, y guarda los dibujos ordenados.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;
using Dic = System.Collections.Generic.Dictionary<string, object>;

class Tarea {
    public string Id, T, Paquete, P; public List<string> Adj, Arch; public List<int[]> Tam; public bool Ya; public Dic R; public Grupo G;
    public string Est = "", Nota = ""; public int Veces; public TreeNode Nodo;
}
class Grupo { public string N, Quien, Dir; public List<Tarea> Ts = new List<Tarea>(); public TreeNode Nodo; }

partial class Taller {
    public readonly List<Grupo> Gs = new List<Grupo>(); public readonly HashSet<string> Prueba; public readonly Dictionary<string, Tarea> Por = new Dictionary<string, Tarea>();
    public string Carpeta; public readonly string Casa = AppDomain.CurrentDomain.BaseDirectory;
    static List<string> L(object o) { return ((System.Collections.IEnumerable)o).Cast<object>().Select(x => x.ToString()).ToList(); }
    const int Version = 3; // súbela cuando una tanda necesite un programa más nuevo («necesita» en tareas.json)
    static Dic Abrir(string texto) {
        var d = (Dic)Codex.J.DeserializeObject(texto); if (d == null || !d.ContainsKey("grupos")) throw new Exception("ese archivo no trae tareas para el taller");
        if (d.ContainsKey("necesita") && Convert.ToInt32(d["necesita"]) > Version) throw new Exception("esas tareas piden un programa más nuevo. Cierra el taller y descomprime el ZIP nuevo encima de esta carpeta"); return d;
    }
    string Tandas { get { return Path.Combine(Casa, "tandas"); } }
    public Taller() {
        var d = Abrir(File.ReadAllText(Path.Combine(Casa, "tareas.json"), Encoding.UTF8)); Prueba = new HashSet<string>(L(d["prueba"])); Sumar(d);
        if (Directory.Exists(Tandas)) foreach (var f in Directory.GetFiles(Tandas, "*.json").OrderBy(z => File.GetLastWriteTimeUtc(z))) Sumar(Abrir(File.ReadAllText(f, Encoding.UTF8)));
        Gs.RemoveAll(g => g.Ts.Count == 0);
    }
    /// Guarda en «tandas» las tareas de un ZIP (o .json) y copia sus referencias. No toca los dibujos hechos.
    public void Traer(string archivo) {
        string texto; var refs = new Dictionary<string, byte[]>();
        if (archivo.EndsWith(".json", StringComparison.OrdinalIgnoreCase)) texto = File.ReadAllText(archivo, Encoding.UTF8);
        else using (var z = new ZipArchive(File.OpenRead(archivo))) {
            var e = z.Entries.FirstOrDefault(x => x.Name == "tareas.json"); if (e == null) throw new Exception("ese ZIP no trae tareas para el taller");
            using (var l = new StreamReader(e.Open(), Encoding.UTF8)) texto = l.ReadToEnd();
            foreach (var x in z.Entries.Where(x => x.Name.EndsWith(".png") && x.FullName.Replace('\\', '/').EndsWith("referencias/" + x.Name))) using (var m = new MemoryStream()) using (var o = x.Open()) { o.CopyTo(m); refs[x.Name] = m.ToArray(); }
        }
        Abrir(texto); Directory.CreateDirectory(Tandas); Directory.CreateDirectory(Path.Combine(Casa, "referencias"));
        foreach (var x in refs) File.WriteAllBytes(Path.Combine(Casa, "referencias", x.Key), x.Value);
        File.WriteAllText(Path.Combine(Tandas, Path.GetFileNameWithoutExtension(archivo) + ".json"), texto, new UTF8Encoding(false));
    }
    void Sumar(Dic d) {
        foreach (Dic g in (System.Collections.IEnumerable)d["grupos"]) {
            var x = Gs.FirstOrDefault(z => z.N == (string)g["n"]); if (x == null) { x = new Grupo { N = (string)g["n"], Quien = (string)g["quien"] }; Gs.Add(x); } x.Dir = string.Join("", x.N.Replace(":", " -").Split(Path.GetInvalidFileNameChars().Concat(":*?\"<>|/\\").ToArray()));
            foreach (Dic t in (System.Collections.IEnumerable)g["tareas"]) {
                var y = new Tarea { Id = (string)t["id"], T = (string)t["t"], Paquete = (string)t["paquete"], P = (string)t["p"], Adj = L(t["adj"]), Arch = L(t["arch"]), Ya = (bool)t["ya"], R = (Dic)t["r"], G = x,
                    Tam = ((System.Collections.IEnumerable)t["tam"]).Cast<object>().Select(o => ((System.Collections.IEnumerable)o).Cast<object>().Select(Convert.ToInt32).ToArray()).ToList() };
                Tarea v; if (Por.TryGetValue(y.Id, out v)) v.G.Ts.Remove(v); x.Ts.Add(y); Por[y.Id] = y; // la tanda más nueva manda
            }
        }
    }
    public string Final(Tarea t, string arch) { return Path.Combine(Carpeta, t.G.Dir, arch.Replace('/', Path.DirectorySeparatorChar)); }
    public string Original(Tarea t) { return Path.Combine(Carpeta, t.G.Dir, "originales", t.Id + ".png"); }
    string Fich { get { return Path.Combine(Carpeta, "estado.json"); } }
    public void Leer() {
        foreach (var t in Por.Values) { t.Est = t.Nota = ""; t.Veces = 0; }
        if (!File.Exists(Fich)) return;
        foreach (var k in (Dic)Codex.J.DeserializeObject(File.ReadAllText(Fich, Encoding.UTF8))) { Tarea t; if (!Por.TryGetValue(k.Key, out t)) continue; var d = (Dic)k.Value; t.Est = (string)d["estado"]; t.Nota = (string)d["nota"]; t.Veces = Convert.ToInt32(d["veces"]); }
    }
    public void Guardar() {
        lock (this) {
            var s = Codex.J.Serialize(Por.Values.Where(t => t.Est != "" || t.Veces > 0).ToDictionary(t => t.Id, t => (object)new Dic { { "estado", t.Est }, { "nota", t.Nota }, { "veces", t.Veces } }));
            Directory.CreateDirectory(Carpeta); File.WriteAllText(Fich + ".nuevo", s, new UTF8Encoding(false));
            if (File.Exists(Fich)) File.Replace(Fich + ".nuevo", Fich, null); else File.Move(Fich + ".nuevo", Fich);
        }
    }
    /// Los archivos que hay que adjuntar; null si falta un retrato que aún no está bien.
    /// El prompt de la tarea, con el criterio de estética común y, al repetir, lo que falló la vez anterior.
    public string Encargo(Tarea t) {
        var p = t.P; var c = Path.Combine(Casa, "referencias", "criterio-estetica.txt");
        if (File.Exists(c)) p += "\nCriterio de estética del juego: " + File.ReadAllText(c, Encoding.UTF8).Trim();
        if (t.Veces > 0 && t.Nota != "") p += "\nYa dibujaste este encargo y no sirvió por esto: " + t.Nota + ". Corrígelo en este intento.";
        return p;
    }
    public List<string> Adjuntos(Tarea t, out string falta) {
        falta = null; var l = new List<string>();
        foreach (var a in t.Adj) {
            string f = Path.Combine(Casa, "referencias", a);
            // la hoja de estilo es la misma imagen que usa el revisor de estética, si está en este equipo
            if (a == "referencia-estilo.png") { var rev = Path.GetFullPath(Path.Combine(Casa, "..", "RevisorEstetica", "revision", "laminas", "referencia.png")); if (File.Exists(rev)) f = rev; }
            if (File.Exists(f)) { l.Add(f); continue; }
            var de = Por.Values.FirstOrDefault(x => x.Arch.Contains("arte/retratos/" + a) || x.Arch.Contains("arte/pintura/" + a)); f = de == null ? a : Final(de, de.Arch.First(z => z.EndsWith("/" + a)));
            bool pintura = de != null && de.Arch.Contains("arte/pintura/" + a); // un trozo vecino ya pintado vale aunque esté «para revisar»
            if (de == null || de.Est != "hecho" && !(pintura && de.Est == "revisar") || !File.Exists(f)) { falta = a; return null; }
            if (pintura) { l.Add(f); continue; }
            // el retrato final mide 96×96: se manda el dibujo grande, que se ve mejor
            l.Add(File.Exists(Original(de)) ? Original(de) : f);
        }
        return l;
    }
    /// El dibujo al doble de píxeles lleva el mismo nombre con _hd: el juego lo pinta en lugar del normal.
    public static string Doble(string a) { return a.Substring(0, a.Length - 4) + "_hd.png"; }
    public void Recortar(Tarea t) {
        string ne = null; if ((string)t.R["m"] == "expresiones") { var de = Por.Values.First(x => x.Arch.Contains("arte/retratos/" + t.Adj[0])); ne = Final(de, de.Arch[0]); if (!File.Exists(ne)) ne = null; }
        var av = new List<string>(); List<Img> s; var finos = t.Arch.All(a => Regex.IsMatch(a, "^arte/(monstruos|npcs|retratos|objetos)/")) ? new List<Img>() : null; // estos salen también al doble
        try { s = Recorte.Hacer(Img.Abrir(Original(t)), t.R, t.Tam, ne, av, finos); } catch (Exception e) { s = new List<Img>(); av.Add(e.Message); }
        if (ne != null && s.Count > 0) { var n0 = Img.Abrir(ne); if (s.Average(z => Recorte.OtrosColores(n0, z)) > 0.2 && s.Average(z => Recorte.Silueta(n0, z)) < 0.91) av.Add("no parece la misma persona que en el retrato neutral"); }
        foreach (var a in t.Arch.Concat(t.Arch.Select(Doble))) if (File.Exists(Final(t, a))) File.Delete(Final(t, a));
        for (int i = 0; i < Math.Min(s.Count, t.Arch.Count); i++) s[i].Guardar(Final(t, t.Arch[i]));
        if (finos != null) for (int i = 0; i < Math.Min(finos.Count, t.Arch.Count); i++) finos[i].Guardar(Final(t, Doble(t.Arch[i])));
        t.Est = av.Count == 0 && s.Count == t.Arch.Count ? "hecho" : "revisar"; t.Nota = string.Join("; ", av);
    }
}

partial class Ventana : Form {
    [DllImport("kernel32.dll")] static extern uint SetThreadExecutionState(uint f);
    Taller ta = new Taller(); readonly string fAj; Dic aj = new Dic(); Codex cx;
    readonly TextBox tCarpeta = new TextBox { ReadOnly = true, Dock = DockStyle.Fill }, tReg = new TextBox { Multiline = true, ReadOnly = true, ScrollBars = ScrollBars.Vertical, Dock = DockStyle.Fill, BackColor = Color.White };
    readonly TreeView arbol = new TreeView { CheckBoxes = true, Dock = DockStyle.Fill, HideSelection = false };
    readonly CheckBox cVer = new CheckBox { AutoSize = true, Dock = DockStyle.Top };
    readonly Label lCodex = new Label { AutoSize = true }, lEst = new Label { AutoSize = true }, lNota = new Label { Dock = DockStyle.Fill, AutoEllipsis = true }, lMarcados = new Label { AutoSize = true };
    readonly PictureBox foto = new PictureBox { Dock = DockStyle.Fill, SizeMode = PictureBoxSizeMode.Zoom, BackColor = Color.FromArgb(58, 90, 58) };
    readonly Button bIr = new Button { Text = "Empezar", AutoSize = true }, bRep = new Button { Text = "Repetir este dibujo", AutoSize = true, Enabled = false }, bBien = new Button { Text = "Está bien, dejarlo", AutoSize = true, Enabled = false };
    readonly ProgressBar barra = new ProgressBar { Dock = DockStyle.Fill };
    readonly ComboBox cModelo = new ComboBox { DropDownStyle = ComboBoxStyle.DropDownList, Width = 190 }; readonly NumericUpDown nRes = new NumericUpDown { Minimum = 0, Maximum = 90, Value = 5, Width = 50 };
    readonly AutoResetEvent despertar = new AutoResetEvent(false); Thread hilo; volatile bool parar, cerrando; bool marcando; string modelo = ""; int reserva;

    static Button B(string t, EventHandler h) { var b = new Button { Text = t, AutoSize = true }; b.Click += h; return b; }
    static FlowLayoutPanel Fila(params Control[] c) { var f = new FlowLayoutPanel { AutoSize = true, Dock = DockStyle.Fill, WrapContents = false }; foreach (var x in c) { x.Margin = new Padding(3, x is Label ? 8 : 3, 6, 3); f.Controls.Add(x); } return f; }

    public Ventana() {
        Text = "Taller de sprites · Los Sauces de Eredia"; Font = new Font("Segoe UI", 9f); ClientSize = new Size(1060, 700); MinimumSize = new Size(860, 560); StartPosition = FormStartPosition.CenterScreen;
        fAj = Path.Combine(ta.Casa, "ajustes.json"); try { aj = (Dic)Codex.J.DeserializeObject(File.ReadAllText(fAj)); } catch { }
        cModelo.Items.AddRange(new object[] { "El que menos gasta (Luna)", "El normal de Codex" }); cModelo.SelectedIndex = Aj("modelo", "0") == "1" ? 1 : 0; nRes.Value = Math.Min(90, int.Parse(Aj("reservaSemana", "5")));
        ta.Carpeta = Aj("carpeta", Path.Combine(ta.Casa, "dibujos")); tCarpeta.Text = ta.Carpeta;

        var t = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 1, RowCount = 6, Padding = new Padding(8) };
        var vivo = new Vivo(ta.Casa); var pAhora = new TabPage("En vivo"); var pMio = new TabPage("Mis dibujos"); var pLotes = new TabPage("Lotes aparte"); pAhora.Controls.Add(PanelAhora()); pMio.Controls.Add(t); pLotes.Controls.Add(vivo);
        var tabs = new TabControl { Dock = DockStyle.Fill }; tabs.TabPages.Add(pAhora); tabs.TabPages.Add(pMio); if (Lote.Hay(ta.Casa)) tabs.TabPages.Add(pLotes); Controls.Add(tabs);
        vivo.Cambio += s => { s = s.Replace("En vivo", "Lotes aparte"); if (pLotes.Text != s) pLotes.Text = s; }; AlArrancar += () => { if (pLotes.Parent != null && (vivo.Empezar() || Environment.GetCommandLineArgs().Contains("--ver"))) tabs.SelectedTab = pLotes; }; // --ver: abre en «Lotes aparte»
        for (int i = 0; i < 6; i++) t.RowStyles.Add(i == 3 ? new RowStyle(SizeType.Percent, 100) : i == 5 ? new RowStyle(SizeType.Absolute, 92) : new RowStyle(SizeType.AutoSize));
        t.Controls.Add(Fila(lCodex, B("Comprobar", (s, e) => Comprobar())), 0, 0);
        var fc = new TableLayoutPanel { ColumnCount = 5, AutoSize = true, Dock = DockStyle.Fill }; fc.ColumnStyles.Add(new ColumnStyle(SizeType.AutoSize)); fc.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100)); fc.ColumnStyles.Add(new ColumnStyle(SizeType.AutoSize)); fc.ColumnStyles.Add(new ColumnStyle(SizeType.AutoSize));
        fc.Controls.Add(new Label { Text = "Guardar en:", AutoSize = true, Margin = new Padding(3, 8, 3, 3) }); tCarpeta.Margin = new Padding(3, 5, 3, 3); fc.Controls.Add(tCarpeta); fc.Controls.Add(B("Elegir carpeta…", (s, e) => Elegir())); fc.Controls.Add(B("Abrir carpeta", (s, e) => { Directory.CreateDirectory(ta.Carpeta); Process.Start(ta.Carpeta); })); fc.Controls.Add(B("Añadir tareas nuevas…", (s, e) => Anadir())); t.Controls.Add(fc, 0, 1);
        t.Controls.Add(Fila(B("Marcar solo los 3 de prueba", (s, e) => { Marcar(x => ta.Prueba.Contains(x.Id)); }), B("Desmarcar todo", (s, e) => Marcar(x => false)), lMarcados, new Label { Text = "Dibuja con:", AutoSize = true }, cModelo, new Label { Text = "Reservar para mí:", AutoSize = true }, nRes, new Label { Text = "% de la semana", AutoSize = true }), 0, 2);
        var sp = new SplitContainer { Dock = DockStyle.Fill, Size = new Size(1000, 400) }; sp.SplitterDistance = 430; sp.Panel1.Controls.Add(arbol); sp.Panel1.Controls.Add(cVer); cVer.CheckedChanged += (s, e) => Ordenar();
        var der = new TableLayoutPanel { Dock = DockStyle.Fill, RowCount = 3, ColumnCount = 1 }; der.RowStyles.Add(new RowStyle(SizeType.Percent, 100)); der.RowStyles.Add(new RowStyle(SizeType.Absolute, 40)); der.RowStyles.Add(new RowStyle(SizeType.AutoSize)); der.Controls.Add(foto, 0, 0); der.Controls.Add(lNota, 0, 1); der.Controls.Add(Fila(bBien, bRep), 0, 2); sp.Panel2.Controls.Add(der); t.Controls.Add(sp, 0, 3);
        var ab = new TableLayoutPanel { ColumnCount = 4, AutoSize = true, Dock = DockStyle.Fill }; ab.ColumnStyles.Add(new ColumnStyle(SizeType.AutoSize)); ab.ColumnStyles.Add(new ColumnStyle(SizeType.AutoSize)); ab.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100)); ab.ColumnStyles.Add(new ColumnStyle(SizeType.AutoSize));
        bIr.Font = new Font(Font, FontStyle.Bold); lEst.Margin = new Padding(3, 8, 3, 3); ab.Controls.Add(bIr); ab.Controls.Add(lEst); ab.Controls.Add(barra); ab.Controls.Add(Fila(B("Abrir los ZIP para colaboradores", (s, e) => { var z = Path.Combine(ta.Carpeta, "para subir"); Directory.CreateDirectory(z); Process.Start(z); }), B("Preparar ZIP para subir", (s, e) => Zip()))); t.Controls.Add(ab, 0, 4); t.Controls.Add(tReg, 0, 5);

        Armar();
        Cargar(); var sel = Aj("marcados", null); Marcar(x => sel == null ? ta.Prueba.Contains(x.Id) : ("," + sel + ",").Contains("," + x.Id + ","));
        arbol.AfterCheck += (s, e) => { if (marcando) return; marcando = true; if (e.Node.Tag is Grupo) foreach (TreeNode n in e.Node.Nodes) n.Checked = e.Node.Checked && !((Tarea)n.Tag).Ya; else e.Node.Parent.Checked = e.Node.Parent.Nodes.Cast<TreeNode>().All(n => n.Checked); marcando = false; Contar(); };
        arbol.AfterSelect += (s, e) => Ensenar(); bIr.Click += (s, e) => Boton();
        bRep.Click += (s, e) => { var x = Elegida(); if (x == null || x.Est == "dibujando") return; x.Est = ""; ta.Guardar(); x.Nodo.Checked = true; Pintar(x); Ensenar(); Anotar("Se repetirá: " + x.T); };
        bBien.Click += (s, e) => { var x = Elegida(); if (x == null || x.Est != "revisar") return; x.Est = "hecho"; ta.Guardar(); Pintar(x); Ensenar(); };
        AlArrancar += () => { if (!fondo) Mostrar(); Comprobar(); Ejecutar(Environment.GetCommandLineArgs().Skip(1).ToArray()); Ordenes.Vigilar(this, () => Atender(false)); };
        FormClosing += Cerrar; barra.Minimum = 0; Icono(); Shown += (s, e) => Arrancar();
    }
    string Aj(string k, string por) { object o; return aj != null && aj.TryGetValue(k, out o) && o != null ? o.ToString() : por; }
    void GuardarAj() {
        aj["carpeta"] = ta.Carpeta; aj["modelo"] = cModelo.SelectedIndex.ToString(); aj["reservaSemana"] = ((int)nRes.Value).ToString(); aj["marcados"] = string.Join(",", ta.Por.Values.Where(x => x.Nodo.Checked).Select(x => x.Id));
        try { File.WriteAllText(fAj, Codex.J.Serialize(aj)); } catch (Exception e) { Anotar("No pude guardar los ajustes: " + e.Message); }
    }
    void Cargar() { try { ta.Leer(); } catch (Exception e) { Anotar("No pude leer estado.json: " + e.Message); } foreach (var x in ta.Por.Values) { if (x.Est == "dibujando") x.Est = ""; Pintar(x); } }
    Tarea Elegida() { return arbol.SelectedNode == null ? null : arbol.SelectedNode.Tag as Tarea; }
    void Marcar(Func<Tarea, bool> f) { marcando = true; foreach (var g in ta.Gs) { foreach (var x in g.Ts) x.Nodo.Checked = f(x); g.Nodo.Checked = g.Ts.All(x => x.Nodo.Checked); if (g.Ts.Any(x => x.Nodo.Checked)) g.Nodo.Expand(); } marcando = false; Ordenar(); Contar(); }
    void Contar() { var m = ta.Por.Values.Where(x => x.Nodo.Checked).ToList(); lMarcados.Text = m.Count + " marcados, " + m.Count(Pendiente) + " por hacer"; }
    static bool Pendiente(Tarea x) { return x.Est == "" || x.Est == "fallo" || x.Est == "dibujando"; }
    void Pintar(Tarea x) {
        x.Nodo.Text = (x.Est == "hecho" ? "✓ " : x.Est == "revisar" ? "¿? " : x.Est == "fallo" ? "✗ " : x.Est == "dibujando" ? "▶ " : "") + x.T + " (" + x.Arch.Count + ")" + (x.Ya ? " · ya está en el juego" : "");
        x.Nodo.ForeColor = x.Est == "hecho" ? Color.DarkGreen : x.Est == "revisar" ? Color.DarkOrange : x.Est == "fallo" ? Color.Firebrick : x.Ya ? Color.Gray : Color.Black;
        var g = x.G; g.Nodo.Text = g.N + (g.Quien != "" ? " · es de " + g.Quien : "") + " · " + g.Ts.Count(y => y.Est == "hecho") + "/" + g.Ts.Count; Ordenar(); Contar();
    }
    /// Una tanda terminada sale de la lista (los dibujos y los ZIP no se tocan). Vuelve si algo queda por hacer o con «Ver las terminadas».
    static bool Terminada(Grupo g) { return g.Ts.All(x => x.Est == "hecho" || x.Ya && x.Est == "" && !x.Nodo.Checked); }
    void Ordenar() {
        int i = 0, n = 0;
        foreach (var g in ta.Gs) {
            bool fin = Terminada(g), ver = !fin || cVer.Checked; if (fin) n++;
            if (ver && g.Nodo.TreeView == null) arbol.Nodes.Insert(i, g.Nodo); else if (!ver && g.Nodo.TreeView != null) g.Nodo.Remove();
            if (ver) i++;
        }
        cVer.Text = "Ver las tandas terminadas (" + n + ")";
    }
    void Ensenar() {
        var x = Elegida(); var v = foto.Image; foto.Image = null; if (v != null) v.Dispose(); bRep.Enabled = x != null && (x.Est == "hecho" || x.Est == "revisar" || x.Est == "fallo"); bBien.Enabled = x != null && x.Est == "revisar" && x.Arch.All(a => File.Exists(ta.Final(x, a))); lNota.Text = "";
        if (x == null) return;
        lNota.Text = x.Est == "revisar" ? "Míralo: " + x.Nota : x.Est == "fallo" ? "No salió: " + x.Nota : x.Est == "hecho" ? "Arriba, el dibujo original. Abajo, como queda en el juego." : string.Join(", ", x.Arch.Select(Path.GetFileName));
        try { foto.Image = Vista(x); } catch (Exception e) { lNota.Text = "No pude abrir la imagen: " + e.Message; }
    }
    Image Vista(Tarea x) {
        if (!File.Exists(ta.Original(x))) return null; const int W = 1000; var b = new Bitmap(W, 1000);
        using (var g = Graphics.FromImage(b)) using (var o = Img.Abrir(ta.Original(x)).Mapa()) {
            g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBilinear; int h = 500, w = o.Width * h / o.Height; g.DrawImage(o, (W - w) / 2, 0, w, h);
            var l = x.Arch.Select(a => ta.Final(x, a)).Where(File.Exists).Select(f => Img.Abrir(f)).ToList(); if (l.Count == 0) return b;
            int col = l.Count <= 4 ? l.Count : (l.Count + 1) / 2, fil = (l.Count + col - 1) / col, cw = l.Max(i => i.W) + 6, ch = l.Max(i => i.H) + 6; double k = Math.Min((double)W / (cw * col), 480.0 / (ch * fil)); if (k > 1) k = Math.Floor(k);
            g.InterpolationMode = k >= 1 ? System.Drawing.Drawing2D.InterpolationMode.NearestNeighbor : System.Drawing.Drawing2D.InterpolationMode.HighQualityBilinear; g.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.Half; int x0 = (int)(W - cw * col * k) / 2;
            for (int i = 0; i < l.Count; i++) using (var m = l[i].Mapa()) g.DrawImage(m, new Rectangle(x0 + (int)((i % col * cw + 3) * k), 515 + (int)((i / col * ch + 3) * k), (int)(l[i].W * k), (int)(l[i].H * k)), new Rectangle(0, 0, l[i].W, l[i].H), GraphicsUnit.Pixel);
        }
        return b;
    }
    void Anotar(string s) {
        tReg.AppendText(DateTime.Now.ToString("HH:mm") + "  " + s + Environment.NewLine);
        // copia en taller.log, para saber qué pasa sin mirar la ventana
        try { var f = Path.Combine(ta.Casa, "taller.log"); if (File.Exists(f) && new FileInfo(f).Length > 500000) File.Delete(f); File.AppendAllText(f, DateTime.Now.ToString("dd/MM HH:mm") + "  " + s + Environment.NewLine, new UTF8Encoding(false)); } catch (IOException) { } catch (UnauthorizedAccessException) { }
    }
    void UI(Action a) { if (cerrando || !IsHandleCreated) return; try { BeginInvoke(a); } catch (InvalidOperationException) { } }
    void Decir(string s, bool anotar) { UI(() => { lEst.Text = s; if (anotar) Anotar(s); }); }

    void Elegir() {
        if (hilo != null) { MessageBox.Show(this, "Pausa primero el trabajo."); return; }
        using (var d = new FolderBrowserDialog { Description = "¿Dónde guardo los dibujos?", SelectedPath = Directory.Exists(ta.Carpeta) ? ta.Carpeta : "" }) if (d.ShowDialog(this) == DialogResult.OK) { ta.Carpeta = tCarpeta.Text = d.SelectedPath; Cargar(); Ensenar(); GuardarAj(); }
    }
    void Armar() { arbol.Nodes.Clear(); foreach (var g in ta.Gs) { g.Nodo = arbol.Nodes.Add(g.N); g.Nodo.Tag = g; foreach (var x in g.Ts) { x.Nodo = g.Nodo.Nodes.Add(x.T); x.Nodo.Tag = x; } } }
    void Anadir() {
        using (var d = new OpenFileDialog { Title = "Elige el ZIP con las tareas nuevas", Filter = "Tareas del taller|*.zip;*.json" }) if (d.ShowDialog(this) == DialogResult.OK) { if (hilo == null) Anadir(d.FileName); else { Ordenes.Enviar(ta.Casa, new[] { "--tanda", d.FileName }); Anotar("Las añado al acabar este dibujo."); } }
    }
    void Anadir(string archivo) {
        try {
            var antes = new HashSet<string>(ta.Por.Keys); var sel = new HashSet<string>(ta.Por.Values.Where(x => x.Nodo.Checked).Select(x => x.Id));
            ta.Traer(archivo); ta = new Taller { Carpeta = ta.Carpeta }; Armar(); Cargar(); Marcar(x => sel.Contains(x.Id) || !antes.Contains(x.Id) && !x.Ya && Pendiente(x)); Ensenar(); GuardarAj();
            int n = ta.Por.Values.Count(x => !antes.Contains(x.Id) && !x.Ya && Pendiente(x)); Anotar(n == 0 ? "Ese archivo no trae tareas que no tuvieras." : n + " tareas nuevas añadidas y marcadas. Pulsa Empezar."); lEst.Text = n + " tareas nuevas";
        } catch (Exception e) { Anotar("No pude añadir las tareas de " + Path.GetFileName(archivo) + ": " + e.Message); lEst.Text = "No pude añadir las tareas nuevas (mira abajo, en «Mis dibujos»)"; }
    }
    void Zip() {
        try { int n = ta.Empaquetar(); if (n == 0) { MessageBox.Show(this, "No hay dibujos nuevos desde los últimos ZIP."); return; } Anotar(n + " dibujos montados en hojas, en «para subir». Cada ZIP lleva su mensaje para Claude."); Process.Start(Path.Combine(ta.Carpeta, "para subir")); } catch (Exception e) { MessageBox.Show(this, "No pude hacer el ZIP: " + e.Message); }
    }
    static string Hora(DateTime d) { return d.Date == DateTime.Today ? "a las " + d.ToString("HH:mm") : "el " + d.ToString("dd/MM") + " a las " + d.ToString("HH:mm"); }
    static string Cuanto(Estado e) { return string.Join(" · ", e.V.Select(v => (v.Minutos >= 10000 ? "semana" : v.Minutos > 0 && v.Minutos % 60 == 0 ? v.Minutos / 60 + " horas" : "límite") + ": " + v.Usado + "% usado, vuelve " + Hora(v.Vuelve))); }
    void Comprobar() {
        string r = Codex.Buscar(Aj("codex", null)); if (r == null) { cx = null; lCodex.ForeColor = Color.Firebrick; lCodex.Text = "No encuentro Codex. Instálalo con el comando de PowerShell y pulsa Comprobar."; return; }
        if (cx == null || cx.Ruta != r) cx = new Codex(r); lCodex.ForeColor = Color.Black; lCodex.Text = "Mirando tu cuenta de Codex…"; var c = cx;
        new Thread(() => { var e = c.Mirar(); UI(() => Cuenta(e)); }) { IsBackground = true }.Start();
    }
    void Cuenta(Estado e) {
        if (!e.Conectado) { lCodex.ForeColor = Color.Firebrick; lCodex.Text = e.Error ?? "Codex está instalado, pero sin tu cuenta. Abre PowerShell, escribe codex, entra con ChatGPT y pulsa Comprobar."; return; }
        lCodex.ForeColor = Color.DarkGreen; lCodex.Text = "Codex listo (" + (e.Plan == "" ? "ChatGPT" : e.Plan) + "). " + Cuanto(e);
    }
    void Boton() {
        if (hilo != null) { parar = true; despertar.Set(); bIr.Enabled = false; lEst.Text = "Termino los dibujos que van y paro…"; return; }
        if (cx == null) { Comprobar(); if (cx == null) return; }
        if (!ta.Por.Values.Any(x => x.Nodo.Checked && Pendiente(x))) { MessageBox.Show(this, "Marca a la izquierda lo que quieras dibujar."); return; }
        GuardarAj(); parar = false; modelo = Aj("modeloExacto", null) ?? (cModelo.SelectedIndex == 0 ? "gpt-6-luna" : ""); reserva = (int)nRes.Value; cModelo.Enabled = nRes.Enabled = false; bIr.Text = "Pausar";
        var saltar = new HashSet<string>(); hilo = new Thread(() => {
            string fin; try { fin = Trabajar(saltar); } catch (Exception e) { fin = "Me paré por un error: " + e.Message; }
            UI(() => { hilo = null; bIr.Text = "Empezar"; bIr.Enabled = cModelo.Enabled = nRes.Enabled = true; lEst.Text = fin; if (fin.StartsWith("Terminado")) barra.Value = barra.Maximum; Anotar(fin); if (salir) Close(); else { Avisar(fin); Comprobar(); } });
        }) { IsBackground = true }; hilo.Start();
    }
    static void Despierto(bool si) { try { SetThreadExecutionState(si ? 0x80000001u : 0x80000000u); } catch (Exception) { } }
    T Pedir<T>(Func<T> f) { return (T)Invoke(f); }

    const int VARIOS = 3; // dibujos a la vez, siempre del mismo grupo
    class Llegada { public Tarea T; public byte[] B; public Exception F; }
    readonly Dictionary<string, Codex> vuelo = new Dictionary<string, Codex>(); // los que Codex está dibujando ahora, por id
    void CortarVuelo() { lock (vuelo) foreach (var c in vuelo.Values) c.Cortar(); }

    /// El trabajo entero: hasta VARIOS dibujos a la vez de un mismo grupo, y a esperar cuando se acaba el límite.
    /// Solo este hilo toca estado.json, recorta y empaqueta; los demás únicamente esperan a Codex.
    string Trabajar(HashSet<string> saltar) {
        int malos = 0, hechos = 0; bool cedido = false; string grupo = null, fin = null, porque = null; DateTime? pausa = null;
        var llegadas = new Queue<Llegada>(); Despierto(true);
        try {
            while (true) {
                Llegada l = null; lock (llegadas) if (llegadas.Count > 0) l = llegadas.Dequeue();
                if (l != null) {
                    var x = l.T; lock (vuelo) vuelo.Remove(x.Id);
                    try {
                        if (l.F != null) throw l.F;
                        x.Veces++; string o = ta.Original(x); Directory.CreateDirectory(Path.GetDirectoryName(o));
                        if (File.Exists(o)) { int v = 1; while (File.Exists(o.Replace(".png", "_antes" + v + ".png"))) v++; File.Move(o, o.Replace(".png", "_antes" + v + ".png")); }
                        File.WriteAllBytes(o, l.B); ta.Recortar(x); hechos++; malos = 0; Decir((x.Est == "hecho" ? "Listo: " : "Hecho, pero míralo (" + x.Nota + "): ") + x.T, true);
                    } catch (OperationCanceledException) { x.Est = ""; }
                    catch (LimiteAgotado g) {
                        x.Est = ""; UI(() => Anotar(g.Message)); var d = cx.Mirar(); var ll = d.V.Where(v => v.Usado >= 95).ToList();
                        pausa = ll.Count > 0 ? ll.Max(v => v.Vuelve) : DateTime.Now.AddMinutes(30); porque = "Límite gastado. Sigo solo ";
                    } catch (SinRed s) { x.Est = ""; UI(() => Anotar(s.Message)); pausa = DateTime.Now.AddMinutes(4); porque = "Sin conexión con Codex. Lo intento otra vez "; }
                    catch (Exception f) { x.Est = "fallo"; x.Nota = f.Message; x.Veces++; saltar.Add(x.Id); malos++; Decir("No salió «" + x.T + "»: " + f.Message, true); }
                    ta.Guardar();
                    if (Pedir(() => x.G.Ts.All(y => !y.Nodo.Checked || !Pendiente(y) || saltar.Contains(y.Id)))) try { ta.Empaquetar(x.G); } catch (Exception f) { var m = f.Message; UI(() => Anotar("No pude hacer el ZIP de «" + x.G.N + "»: " + m)); } // grupo terminado: ya se puede pasar
                    UI(() => { Pintar(x); if (x.Nodo.TreeView != null && (Elegida() == null || Elegida() == x || arbol.Focused == false)) arbol.SelectedNode = x.Nodo; Ensenar(); });
                    if (malos >= 3) fin = "Paré: han fallado 3 seguidos. Mira el mensaje de abajo antes de seguir.";
                    continue;
                }
                if (vuelo.Count == 0) {
                    if (fin != null) return fin;
                    if (parar) break;
                    Pedir(() => Atender(true)); // sin nada a medias: aquí se puede cambiar la lista sin pisar nada
                    if (parar) break;
                    if (pausa != null) { Esperar(pausa.Value, porque); pausa = null; continue; }
                }
                // con una orden esperando no se lanza más: se atiende en cuanto acaben los que van
                if (parar || fin != null || pausa != null || vuelo.Count >= VARIOS || Ordenes.Hay(ta.Casa)) { despertar.WaitOne(2000); continue; }
                var cola = Pedir(() => ta.Por.Values.Where(z => z.Nodo.Checked && Pendiente(z) && !saltar.Contains(z.Id)).ToList());
                if (cola.Count == 0) { if (vuelo.Count == 0) break; despertar.WaitOne(2000); continue; }
                int van = hechos, quedan = cola.Count; UI(() => { barra.Maximum = van + quedan; barra.Value = van; });
                var libres = cola.Where(z => !vuelo.ContainsKey(z.Id)).ToList();
                // no se empieza otro grupo hasta acabar el actual
                var pueden = libres.Where(z => z.G.N == grupo).ToList(); if (vuelo.Count == 0) pueden.AddRange(libres.Where(z => z.G.N != grupo));
                Tarea n = null; List<string> adj = null; string falta = null;
                foreach (var y in pueden) { adj = ta.Adjuntos(y, out falta); if (adj != null) { n = y; break; } if (!cola.Any(z => z.Arch.Contains("arte/retratos/" + falta) || z.Arch.Contains("arte/pintura/" + falta))) { saltar.Add(y.Id); y.Nota = "falta " + falta + ": dibújalo antes, o dale a «Está bien»"; var y2 = y; Decir("Salto «" + y2.T + "»: falta tener bien " + falta, true); } }
                if (n == null) { if (vuelo.Count == 0 && cola.All(y => saltar.Contains(y.Id))) break; despertar.WaitOne(2000); continue; }
                var e = cx.Mirar(); UI(() => Cuenta(e)); if (!e.Conectado && e.Error == null) { fin = "Codex no tiene tu cuenta. Entra con ChatGPT y vuelve a empezar."; continue; }
                if (!e.Conectado && e.Error.Contains("clave de API")) { fin = e.Error; continue; }
                if (!e.Conectado) { pausa = DateTime.Now.AddMinutes(1); porque = "Codex no contesta. Lo intento otra vez "; continue; }
                if (e.Plan == "free") { fin = "Tu cuenta de Codex sale como gratuita, y esa no puede generar imágenes."; continue; }
                var llenas = e.V.Where(v => v.Usado >= (v.Minutos >= 10000 ? 100 - reserva : 100)).ToList(); // la reserva es solo de la semana; las 5 horas se gastan enteras
                if (llenas.Count > 0 || e.Permitido == false) { pausa = llenas.Count > 0 ? llenas.Max(v => v.Vuelve) : DateTime.Now.AddMinutes(30); porque = "Límite gastado. Sigo solo "; continue; }
                var otro = Lote.EnMarcha(ta.Casa); if (otro != null) { if (!cedido) Decir("Espero a que acabe el lote «" + otro.Nombre + "», que va primero (pestaña «En vivo»).", true); cedido = true; despertar.WaitOne(5000); continue; } cedido = false;
                grupo = n.G.N; n.Est = "dibujando"; UI(() => Pintar(n)); Decir("Dibujando «" + n.T + "»… quedan " + cola.Count, true);
                string tmp = Path.Combine(Path.GetTempPath(), "taller-sprites", n.Id), reg = Path.Combine(ta.Carpeta, "registro", n.Id + ".txt"); Directory.CreateDirectory(Path.GetDirectoryName(reg));
                var uno = new Codex(cx.Ruta); var pedido = ta.Encargo(n); var llega = new Llegada { T = n }; var con = adj; lock (vuelo) vuelo[n.Id] = uno;
                new Thread(() => {
                    try { llega.B = uno.Dibujar(pedido, con, modelo, tmp, reg); } catch (Exception f) { llega.F = f; }
                    lock (llegadas) llegadas.Enqueue(llega); despertar.Set();
                }) { IsBackground = true }.Start();
            }
            if (hechos > 0) try { ta.Empaquetar(); } catch (Exception f) { var m = f.Message; UI(() => Anotar("No pude hacer los ZIP: " + m)); }
            return parar ? "En pausa. " + hechos + " hechos esta vez." : "Terminado. " + hechos + " hechos esta vez; los ZIP están en «para subir».";
        } finally { CortarVuelo(); lock (vuelo) vuelo.Clear(); Despierto(false); }
    }
    /// Espera hasta esa hora; mira el límite cada media hora por si vuelve antes.
    void Esperar(DateTime hasta, string por) {
        hasta = hasta.AddMinutes(1); Decir(por + Hora(hasta) + ". Deja esta ventana abierta.", true); var tope = DateTime.Now.AddMinutes(30); if (hasta < tope) tope = hasta;
        while (!parar && DateTime.Now < tope) { despertar.WaitOne(5000); if (!parar) Pedir(() => Atender(true)); }
    }
    void Cerrar(object s, FormClosingEventArgs e) {
        if (Esconder(e)) return; // trabajando, la X solo esconde la ventana
        GuardarAj(); cerrando = parar = true; CortarVuelo();
    }

    [STAThread] static int Main(string[] a) {
        // Con la ventana abierta, lo que toca estado.json lo hace ella: si lo escribe otra copia, la ventana lo pisa con lo que tiene en memoria.
        if (a.Length > 0 && (a[0] == "--recortar" || a[0] == "--aprobar") && Ordenes.Abierto()) { Ordenes.Pasar(AppDomain.CurrentDomain.BaseDirectory, a); return 0; }
        if (a.Length == 4 && a[0] == "--recortar") { // --recortar <id> <imagen> <carpeta>: solo el recorte, para pruebas
            var t = new Taller { Carpeta = a[3] }; t.Leer(); var x = t.Por[a[1]]; Directory.CreateDirectory(Path.GetDirectoryName(t.Original(x))); if (Path.GetFullPath(a[2]) != Path.GetFullPath(t.Original(x))) File.Copy(a[2], t.Original(x), true); t.Recortar(x); t.Guardar(); Console.WriteLine(x.Est + ": " + x.Nota); return 0;
        }
        if (a.Length == 2 && a[0] == "--zip") { // --zip <carpeta>: rehace los ZIP sin abrir la ventana
            var t = new Taller { Carpeta = a[1] }; t.Leer(); Console.WriteLine(t.Empaquetar() + " dibujos en los ZIP"); return 0;
        }
        if (a.Length == 3 && a[0] == "--aprobar") { // --aprobar <id,id…> <carpeta>: da por buenos los que estaban en «revisar»
            var t = new Taller { Carpeta = a[2] }; t.Leer(); int n = 0; foreach (var id in a[1].Split(',')) if (t.Por[id].Est == "revisar") { t.Por[id].Est = "hecho"; n++; }
            t.Guardar(); Console.WriteLine(n + " aprobados"); return 0;
        }
        bool uno; using (new Mutex(true, "TallerSpritesEredia", out uno)) {
            Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false);
            if (!uno) { Ordenes.Pasar(AppDomain.CurrentDomain.BaseDirectory, a); return 0; } // ya abierto: esa ventana recibe la orden
            try { Application.Run(new Ventana()); } catch (Exception e) { MessageBox.Show("Error: " + e.Message); return 1; }
        }
        return 0;
    }
}
