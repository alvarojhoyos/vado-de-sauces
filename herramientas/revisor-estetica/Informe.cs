// Pestaña «Informe»: lista de lo que no encaja, con su imagen, la recomendación y tu decisión.
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Linq;
using System.Text;
using System.Windows.Forms;
using Dic = System.Collections.Generic.Dictionary<string, object>;

class Hallazgo { public string Id, Lamina, Grupo, Cosa, Que, Gravedad, Problema, Recomendacion, Huella = ""; public Rectangle Celda; public double Juego; }

class PanelInforme : UserControl {
    const int ANCHO = 1560, ALTO = 1120;
    readonly string salida;
    readonly ListView lista = new ListView { Dock = DockStyle.Fill, View = View.Details, FullRowSelect = true, HideSelection = false, CheckBoxes = true };
    readonly Panel foto = new Panel { Dock = DockStyle.Fill, BackColor = Color.FromArgb(40, 32, 24) };
    readonly TextBox texto = new TextBox { Dock = DockStyle.Bottom, Height = 150, Multiline = true, ReadOnly = true, ScrollBars = ScrollBars.Vertical };
    readonly ComboBox ver = new ComboBox { Width = 150, DropDownStyle = ComboBoxStyle.DropDownList };
    readonly Label cuenta = new Label { AutoSize = true, Margin = new Padding(8, 9, 3, 3) };
    Dic decisiones = new Dic(); List<Hallazgo> todos = new List<Hallazgo>(); Bitmap imagen; Rectangle corte; double real;
    readonly HashSet<string> marcadas = new HashSet<string>(); bool llenando;
    public Action<int> Contado = n => { };

    public PanelInforme(string carpeta) {
        salida = carpeta; Dock = DockStyle.Fill;
        lista.Columns.Add("Importancia", 80); lista.Columns.Add("Cosa", 190); lista.Columns.Add("Dónde", 110); lista.Columns.Add("Decidí", 70);
        var botones = new FlowLayoutPanel { Dock = DockStyle.Bottom, Height = 38 };
        botones.Controls.AddRange(new Control[] { B("Aprobar (está bien)", () => Decidir("dejar")), B("Arreglar", () => Decidir("arreglar")), B("Marcar todas", MarcarTodas), B("Copiar mi decisión para Claude", Copiar), cuenta });
        var arriba = new FlowLayoutPanel { Dock = DockStyle.Top, Height = 32 };
        ver.Items.AddRange(new object[] { "Por revisar", "Por enviar", "Enviado", "Aprobado", "Todo" }); ver.SelectedIndex = 0; ver.SelectedIndexChanged += (s, e) => Llenar();
        arriba.Controls.Add(new Label { Text = "Ver:", AutoSize = true, Margin = new Padding(3, 6, 3, 3) }); arriba.Controls.Add(ver);
        var partes = new SplitContainer { Dock = DockStyle.Fill, Width = 960, SplitterDistance = 465 };
        partes.Panel1.Controls.Add(lista); partes.Panel1.Controls.Add(arriba);
        partes.Panel2.Controls.Add(foto); partes.Panel2.Controls.Add(texto);
        Controls.Add(partes); Controls.Add(botones);
        lista.SelectedIndexChanged += (s, e) => Mostrar();
        lista.ItemChecked += (s, e) => { if (llenando || e.Item.Tag == null) return; var id = ((Hallazgo)e.Item.Tag).Id; if (e.Item.Checked) marcadas.Add(id); else marcadas.Remove(id); };
        foto.Resize += (s, e) => foto.Invalidate();
        foto.Paint += (s, e) => {
            if (imagen == null) return;
            double k = Math.Min((double)foto.Width / corte.Width, (double)foto.Height / corte.Height);
            int w = (int)(corte.Width * k), h = (int)(corte.Height * k);
            e.Graphics.InterpolationMode = k >= 1 ? InterpolationMode.NearestNeighbor : InterpolationMode.HighQualityBicubic; e.Graphics.PixelOffsetMode = PixelOffsetMode.Half;
            e.Graphics.DrawImage(imagen, new Rectangle((foto.Width - w) / 2, (foto.Height - h) / 2, w, h), corte, GraphicsUnit.Pixel);
            if (real <= 0) return;
            // esquina: la misma cosa al tamaño con que se ve en el juego
            var trozo = new Rectangle(corte.X + 3, corte.Y + 30, corte.Width - 6, corte.Height - 33);
            var en = new Rectangle(foto.Width - (int)(trozo.Width * real) - 6, 6, (int)(trozo.Width * real), (int)(trozo.Height * real));
            e.Graphics.InterpolationMode = InterpolationMode.HighQualityBilinear; e.Graphics.DrawImage(imagen, en, trozo, GraphicsUnit.Pixel);
            e.Graphics.DrawRectangle(Pens.Gold, en);
            e.Graphics.DrawString("En el juego", Font, Brushes.White, en.X + 3, en.Y + 3);
        };
    }
    static Button B(string t, Action a) { var b = new Button { Text = t, AutoSize = true, Height = 30 }; b.Click += (s, e) => a(); return b; }
    static string Campo(Dic d, string k) { object v; return d.TryGetValue(k, out v) ? Convert.ToString(v) : ""; }
    static int Peso(string g) { return g == "alta" ? 0 : g == "media" ? 1 : g == "baja" ? 2 : 3; }

    /// Relee resultados.json (lo que ha ido guardando la revisión).
    public void Cargar() {
        var f = Path.Combine(salida, "resultados.json"); var fd = Path.Combine(salida, "decisiones.json");
        if (File.Exists(fd)) decisiones = (Dic)Codex.J.DeserializeObject(File.ReadAllText(fd, Encoding.UTF8));
        var l = new List<Hallazgo>(); var tam = Tamanos(); double zoom = Zoom();
        if (File.Exists(f)) foreach (var k in (Dic)Codex.J.DeserializeObject(File.ReadAllText(f, Encoding.UTF8))) {
            var d = (Dic)k.Value; int c = Convert.ToInt32(d["c"]), fi = Convert.ToInt32(d["f"]), lam = Convert.ToInt32(d["lamina"]);
            object hs; var huellas = d.TryGetValue("huellas", out hs) ? ((System.Collections.IEnumerable)hs).Cast<object>().ToArray() : null;
            var nombres = (object[])d["nombres"]; bool pantalla = (string)d["grupo"] == "pantallas";
            foreach (var h in ((object[])d["hallazgos"]).OfType<Dic>()) {
                int num; if (!int.TryParse(Campo(h, "n"), out num)) continue;
                int i = num - 1 - lam * c * fi; if (i < 0 || i >= nombres.Length) continue;
                string que = Campo(h, "que"), cosa = Convert.ToString(nombres[i]);
                l.Add(new Hallazgo { Id = d["titulo"] + " / " + cosa + (pantalla && que != "" ? " / " + que : ""), Lamina = k.Key, Grupo = Convert.ToString(d["titulo"]), Cosa = cosa, Que = que == "" ? cosa : que,
                    Huella = huellas != null && i < huellas.Length ? (d.ContainsKey("criterio") && "criaturas vecinos retratos".Contains((string)d["grupo"]) ? "2:" : "") + Convert.ToString(huellas[i]) : "", Gravedad = Campo(h, "gravedad"), Problema = Campo(h, "problema"), Recomendacion = Campo(h, "recomendacion"),
                    Celda = pantalla ? Rectangle.Empty : new Rectangle(i % c * (ANCHO / c), i / c * (ALTO / fi), ANCHO / c, ALTO / fi) });
            }
        }
        foreach (var h in l) { double v; if (tam.TryGetValue(h.Grupo + "|" + h.Cosa, out v)) h.Juego = v * zoom; }
        todos = l.OrderBy(x => Peso(x.Gravedad)).ThenBy(x => x.Grupo).ThenBy(x => x.Lamina).ToList();
        // las decisiones de antes se atan al dibujo que se vio
        bool nuevas = false;
        foreach (var h in todos) if (h.Huella != "" && decisiones.ContainsKey(h.Id) && !decisiones.ContainsKey("huella:" + h.Id)) { decisiones["huella:" + h.Id] = h.Huella; nuevas = true; }
        if (nuevas) Guardar();
        Llenar();
    }
    void Guardar() { Directory.CreateDirectory(salida); File.WriteAllText(Path.Combine(salida, "decisiones.json"), Codex.J.Serialize(decisiones), new UTF8Encoding(false)); }

    // una decisión vale mientras el dibujo no cambie
    // la escala del mapa que elige el juego para esta pantalla (juego.js, ajustarTamano)
    public static double Zoom() { var a = Screen.PrimaryScreen.WorkingArea; return Math.Max(1, Math.Min(4, Math.Floor(Math.Min(a.Width / 480.0, (a.Height - 100) / 260.0) * 2) / 2)); }
    Dictionary<string, double> Tamanos() {
        var t = new Dictionary<string, double>(); var f = Path.Combine(salida, "..", "juego", "revisor-indice.json"); if (!File.Exists(f)) return t;
        foreach (var k in (Dic)Codex.J.DeserializeObject(File.ReadAllText(f, Encoding.UTF8))) {
            var g = (Dic)k.Value; object j; if (!g.TryGetValue("juego", out j)) continue;
            var ids = (object[])g["ids"]; var v = (object[])j;
            for (int i = 0; i < ids.Length && i < v.Length; i++) t[g["titulo"] + "|" + ids[i]] = Convert.ToDouble(v[i]);
        }
        return t;
    }
    string Decision(Hallazgo h) {
        object v, w; if (!decisiones.TryGetValue(h.Id, out v)) return "";
        if (h.Huella != "" && decisiones.TryGetValue("huella:" + h.Id, out w) && Convert.ToString(w) != h.Huella) return "";
        return Convert.ToString(v);
    }
    static string Texto(string d) { return d == "arreglar" ? "Arreglar" : d == "enviado" ? "Enviado" : d == "dejar" ? "Aprobado" : ""; }

    bool EnVista(Hallazgo h) {
        var d = Decision(h);
        switch (ver.SelectedIndex) { case 0: return d == ""; case 1: return d == "arreglar"; case 2: return d == "enviado"; case 3: return d == "dejar"; default: return true; }
    }

    void Llenar() {
        var antes = lista.SelectedItems.Count > 0 ? ((Hallazgo)lista.SelectedItems[0].Tag).Id : null;
        llenando = true; lista.BeginUpdate(); lista.Items.Clear();
        var aqui = new HashSet<string>();
        foreach (var h in todos.Where(EnVista)) {
            var it = new ListViewItem(new[] { h.Gravedad, h.Que == h.Cosa ? h.Cosa : h.Cosa + " · " + h.Que, h.Grupo, Texto(Decision(h)) }) { Tag = h }; lista.Items.Add(it);
            aqui.Add(h.Id); it.Checked = marcadas.Contains(h.Id);
            if (h.Id == antes) it.Selected = true;
        }
        marcadas.IntersectWith(aqui);
        lista.EndUpdate(); llenando = false;
        if (lista.Items.Count > 0 && lista.SelectedItems.Count == 0) lista.Items[0].Selected = true;
        if (lista.Items.Count == 0) { real = 0; imagen = null; foto.Invalidate(); texto.Text = todos.Count == 0 ? "Todavía no hay nada que mirar." : "Nada en esta vista."; }
        int pendientes = todos.Count(h => Decision(h) == "");
        cuenta.Text = pendientes + " por revisar, " + todos.Count(h => Decision(h) == "arreglar") + " por enviar, " + todos.Count(h => Decision(h) == "enviado") + " enviadas";
        Contado(pendientes);
    }

    void Mostrar() {
        if (lista.SelectedItems.Count == 0) return;
        var h = (Hallazgo)lista.SelectedItems[0].Tag; var f = Path.Combine(salida, "laminas", h.Lamina + ".png");
        real = h.Juego;
        if (imagen != null) { imagen.Dispose(); imagen = null; }
        // se lee a memoria para no dejar el archivo bloqueado mientras la revisión lo rehace
        if (File.Exists(f)) using (var m = new MemoryStream(File.ReadAllBytes(f))) using (var b = new Bitmap(m)) imagen = new Bitmap(b);
        if (imagen != null) corte = h.Celda.IsEmpty ? new Rectangle(Point.Empty, imagen.Size) : h.Celda;
        texto.Text = h.Grupo + ": " + h.Cosa + "\r\n\r\nQué pasa: " + h.Problema + "\r\n\r\nRecomiendo: " + h.Recomendacion;
        foto.Invalidate();
    }

    void MarcarTodas() {
        bool poner = lista.Items.Cast<ListViewItem>().Any(x => !x.Checked);
        foreach (ListViewItem it in lista.Items) it.Checked = poner;
    }

    // actúa sobre las marcadas con casilla; si no hay ninguna, sobre la que se está viendo
    void Decidir(string v) {
        var cuales = lista.CheckedItems.Cast<ListViewItem>().ToList();
        if (cuales.Count == 0) cuales = lista.SelectedItems.Cast<ListViewItem>().ToList();
        if (cuales.Count == 0) return;
        int i = cuales[0].Index;
        bool quitar = cuales.All(x => Decision((Hallazgo)x.Tag) == v);
        foreach (var x in cuales) {
            var h = (Hallazgo)x.Tag;
            if (quitar) { decisiones.Remove(h.Id); decisiones.Remove("huella:" + h.Id); }
            else { decisiones[h.Id] = v; if (h.Huella != "") decisiones["huella:" + h.Id] = h.Huella; }
        }
        Guardar(); marcadas.Clear(); lista.SelectedItems.Clear();
        Llenar();
        // pasa al siguiente para ir decidiendo seguido
        if (lista.Items.Count > 0) {
            bool sigue = lista.Items.Count > i && cuales.Count == 1 && ((Hallazgo)lista.Items[i].Tag).Id == ((Hallazgo)cuales[0].Tag).Id;
            int n = Math.Min(sigue ? i + 1 : i, lista.Items.Count - 1);
            lista.SelectedItems.Clear(); lista.Items[n].Selected = true; lista.Items[n].EnsureVisible();
        }
    }

    void Copiar() {
        var marcados = todos.Where(h => Decision(h) == "arreglar").ToList();
        var l = marcados.Select(h => "- " + h.Id + ": " + h.Recomendacion).ToList();
        if (l.Count == 0) { MessageBox.Show(this, "No has marcado nada nuevo para arreglar."); return; }
        Clipboard.SetText("Arregla la estética de esto (y nada más):\r\n" + string.Join("\r\n", l.ToArray()));
        // lo copiado pasa a «Enviado»: no vuelve a salir en el próximo mensaje
        foreach (var h in marcados) decisiones[h.Id] = "enviado";
        Guardar(); Llenar();
        MessageBox.Show(this, "Copiado: " + l.Count + " cosas. Pégaselo a Claude. Quedan en «Ver: Enviado».");
    }
}
