// Pestaña «En vivo»: el grupo y el dibujo de ahora, lo que sigue y lo que va saliendo del propio taller. Solo lee.
using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;

partial class Ventana {
    readonly Label aTit = new Label { AutoSize = true, Margin = new Padding(3, 3, 3, 2) }, aSub = new Label { AutoSize = true, Margin = new Padding(3, 0, 3, 4) }, aPie = new Label { Dock = DockStyle.Fill, AutoEllipsis = true }, aCola = new Label { AutoSize = true, Text = "Lo que sigue" };
    readonly ProgressBar aBarra = new ProgressBar { Dock = DockStyle.Fill };
    readonly ListBox aSigue = new ListBox { Dock = DockStyle.Fill, IntegralHeight = false, HorizontalScrollbar = true, SelectionMode = SelectionMode.None };
    readonly ListView aHechos = new ListView { Dock = DockStyle.Fill, View = View.LargeIcon, MultiSelect = false, HideSelection = false, ShowGroups = false };
    readonly PictureBox aFoto = new PictureBox { Dock = DockStyle.Fill, SizeMode = PictureBoxSizeMode.Zoom, BackColor = Color.FromArgb(58, 90, 58) };
    readonly CheckBox aSeguir = new CheckBox { Text = "Enseñar siempre el último", Checked = true, AutoSize = true };
    readonly Dictionary<string, Bitmap> aMinis = new Dictionary<string, Bitmap>();
    Tarea aActual; DateTime aDesde, aLeido; int aVan = -1; bool aMio; string aVista, aClave;

    Control PanelAhora() {
        var t = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 1, RowCount = 4, Padding = new Padding(8) };
        t.RowStyles.Add(new RowStyle(SizeType.AutoSize)); t.RowStyles.Add(new RowStyle(SizeType.AutoSize)); t.RowStyles.Add(new RowStyle(SizeType.Absolute, 24)); t.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        aTit.Font = new Font("Segoe UI", 12f, FontStyle.Bold); t.Controls.Add(aTit, 0, 0); t.Controls.Add(aSub, 0, 1); t.Controls.Add(aBarra, 0, 2);
        var col = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 3, RowCount = 1 }; foreach (var w in new[] { 27f, 33f, 40f }) col.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, w));
        Func<Control, Control, Control, TableLayoutPanel> caja = (arriba, centro, abajo) => {
            var c = new TableLayoutPanel { Dock = DockStyle.Fill, ColumnCount = 1, RowCount = 3 }; c.RowStyles.Add(new RowStyle(SizeType.AutoSize)); c.RowStyles.Add(new RowStyle(SizeType.Percent, 100)); c.RowStyles.Add(new RowStyle(SizeType.Absolute, 34));
            c.Controls.Add(arriba, 0, 0); c.Controls.Add(centro, 0, 1); c.Controls.Add(abajo, 0, 2); return c;
        };
        aHechos.LargeImageList = new ImageList { ImageSize = new Size(96, 96), ColorDepth = ColorDepth.Depth32Bit };
        col.Controls.Add(caja(aCola, aSigue, new Label()), 0, 0); col.Controls.Add(caja(new Label { Text = "Lo que va saliendo (lo último primero)", AutoSize = true }, aHechos, aSeguir), 1, 0); col.Controls.Add(caja(new Label { Text = "Arriba como salió, abajo como queda en el juego", AutoSize = true }, aFoto, aPie), 2, 0); t.Controls.Add(col, 0, 3);
        aHechos.SelectedIndexChanged += (s, e) => { if (aMio || aHechos.SelectedItems.Count == 0) return; aSeguir.Checked = false; AhoraEnsenar(aHechos.SelectedItems[0].Name); };
        aSeguir.CheckedChanged += (s, e) => { if (aSeguir.Checked && aHechos.Items.Count > 0) AhoraEnsenar(aHechos.Items[0].Name); };
        var reloj = new System.Windows.Forms.Timer { Interval = 1000 }; reloj.Tick += (s, e) => AhoraMirar(); AlArrancar += () => { AhoraMirar(); reloj.Start(); }; FormClosed += (s, e) => reloj.Dispose();
        return t;
    }
    void AhoraMirar() {
        var ahora = ta.Por.Values.Where(z => z.Est == "dibujando").ToList(); var x = ahora.Count > 0 ? ahora[0] : null;
        if (x != aActual) { aActual = x; aDesde = DateTime.Now; }
        var cola = ta.Por.Values.Where(z => z.Est != "dibujando" && z.Nodo.Checked && Pendiente(z)).ToList();
        if (x != null) {
            var g = x.G.Ts.Where(z => z.Nodo.Checked || z.Est != "").ToList(); int hechos = g.Count(z => z.Est == "hecho" || z.Est == "revisar"); var lleva = DateTime.Now - aDesde;
            aTit.Text = "Dibujando" + (ahora.Count > 1 ? " " + ahora.Count + " a la vez" : "") + ": " + string.Join("  ·  ", ahora.Select(z => z.T)); aTit.ForeColor = Color.DarkGreen; aSub.Text = "Grupo: " + x.G.N + " · " + hechos + " de " + g.Count + " hechos · lleva " + (int)lleva.TotalMinutes + ":" + lleva.Seconds.ToString("00") + (parar ? " · pausará al acabar" : "");
            aBarra.Maximum = Math.Max(1, g.Count); aBarra.Value = Math.Min(hechos, aBarra.Maximum);
        } else {
            aTit.ForeColor = Color.DimGray; aTit.Text = hilo != null ? "En espera" : cola.Count > 0 ? "Parado" : "Nada por dibujar"; aSub.Text = lEst.Text != "" ? lEst.Text : cola.Count > 0 ? "Pulsa Empezar en «Mis dibujos»." : ""; aBarra.Value = 0;
        }
        aCola.Text = "Lo que sigue (" + cola.Count + ")";
        var clave = string.Join("|", cola.Take(100).Select(z => z.Id)) + "#" + cola.Count;
        if (clave != aClave) { aClave = clave; aSigue.BeginUpdate(); aSigue.Items.Clear(); foreach (var z in cola.Take(100)) aSigue.Items.Add(z.T + "  —  " + z.G.N); aSigue.EndUpdate(); }
        // los archivos solo se miran cuando cambia la cuenta, y de vez en cuando
        int van = ta.Por.Values.Sum(z => z.Est == "hecho" || z.Est == "revisar" ? 1 + z.Veces : 0);
        if (van != aVan || (DateTime.Now - aLeido).TotalSeconds > 20) { aVan = van; aLeido = DateTime.Now; AhoraSalidos(); }
    }
    void AhoraSalidos() {
        var l = ta.Por.Values.Where(z => (z.Est == "hecho" || z.Est == "revisar") && z.Veces > 0).Select(z => new { z, f = ta.Original(z) }).Where(p => File.Exists(p.f))
            .Select(p => new { p.z, p.f, d = File.GetLastWriteTime(p.f) }).OrderByDescending(p => p.d).Take(30).ToList();
        var claves = l.Select(p => p.z.Id + "*" + p.d.Ticks + p.z.Est).ToList();
        if (claves.SequenceEqual(aHechos.Items.Cast<ListViewItem>().Select(i => (string)i.Tag))) return;
        var sel = aHechos.SelectedItems.Count > 0 ? aHechos.SelectedItems[0].Name : null;
        aMio = true; aHechos.BeginUpdate(); aHechos.Items.Clear(); var imgs = aHechos.LargeImageList.Images; imgs.Clear(); var ya = aHechos.LargeImageList.Handle; // así copia cada imagen al añadirla
        for (int i = 0; i < l.Count; i++) {
            Bitmap b; if (!aMinis.TryGetValue(claves[i], out b)) { var f = l[i].z.Arch.Select(a => ta.Final(l[i].z, a)).FirstOrDefault(File.Exists) ?? l[i].f; try { aMinis[claves[i]] = b = Lote.Foto(f, 96); } catch (IOException) { } catch (ArgumentException) { } }
            imgs.Add(b ?? new Bitmap(96, 96)); aHechos.Items.Add(new ListViewItem((l[i].z.Est == "revisar" ? "¿? " : "") + l[i].z.T, i) { Name = l[i].z.Id, Tag = claves[i] });
        }
        if (sel != null && !aSeguir.Checked && aHechos.Items.ContainsKey(sel)) aHechos.Items[sel].Selected = true;
        aHechos.EndUpdate(); aMio = false; aVista = null;
        if (l.Count > 0) AhoraEnsenar(aSeguir.Checked || sel == null ? l[0].z.Id : sel);
    }
    void AhoraEnsenar(string id) {
        Tarea x; if (id == aVista || !ta.Por.TryGetValue(id, out x)) return;
        Image b; try { b = Vista(x); } catch (Exception e) { aPie.Text = "No pude abrir la imagen: " + e.Message; return; }
        var v = aFoto.Image; aFoto.Image = b; if (v != null) v.Dispose(); aVista = id; aPie.Text = x.T + " — " + x.G.N + (x.Est == "revisar" ? ". Para revisar: " + x.Nota : "");
    }
}
