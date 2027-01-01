// Corta cada imagen de Codex, la reduce al tamaño del juego y le quita el fondo magenta.
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;

class Img {
    public int W, H; public int[] P;
    public Img(int w, int h) { W = w; H = h; P = new int[w * h]; }
    public static Img Abrir(string ruta) {
        using (var ms = new MemoryStream(File.ReadAllBytes(ruta))) using (var o = new Bitmap(ms)) using (var b = new Bitmap(o.Width, o.Height, PixelFormat.Format32bppArgb)) {
            using (var g = Graphics.FromImage(b)) { g.CompositingMode = System.Drawing.Drawing2D.CompositingMode.SourceCopy; g.DrawImage(o, new Rectangle(0, 0, o.Width, o.Height), 0, 0, o.Width, o.Height, GraphicsUnit.Pixel); }
            var r = new Img(b.Width, b.Height);
            var d = b.LockBits(new Rectangle(0, 0, b.Width, b.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            for (int y = 0; y < b.Height; y++) Marshal.Copy(IntPtr.Add(d.Scan0, y * d.Stride), r.P, y * b.Width, b.Width);
            b.UnlockBits(d); return r;
        }
    }
    public Bitmap Mapa() {
        var b = new Bitmap(W, H, PixelFormat.Format32bppArgb);
        var d = b.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        for (int y = 0; y < H; y++) Marshal.Copy(P, y * W, IntPtr.Add(d.Scan0, y * d.Stride), W);
        b.UnlockBits(d); return b;
    }
    public void Guardar(string ruta) {
        Directory.CreateDirectory(Path.GetDirectoryName(ruta));
        using (var b = Mapa()) b.Save(ruta, ImageFormat.Png);
    }
    public Img Doble() { var r = new Img(W * 2, H * 2); for (int y = 0; y < r.H; y++) for (int x = 0; x < r.W; x++) r.P[y * r.W + x] = P[y / 2 * W + x / 2]; return r; }
    public Img En(int w, int h, int dx, int dy) {
        var r = new Img(w, h);
        for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) r.P[Y * w + X] = P[y * W + x]; }
        return r;
    }
    public Rectangle Caja() {
        int x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) if (P[y * W + x] != 0) { x0 = Math.Min(x0, x); x1 = Math.Max(x1, x); y0 = Math.Min(y0, y); y1 = y; }
        return x1 < 0 ? Rectangle.Empty : Rectangle.FromLTRB(x0, y0, x1 + 1, y1 + 1);
    }
}

class Pieza { public Rectangle C; public HashSet<int> Et = new HashSet<int>(); public int Area; }

class Recorte {
    const int TINTA = unchecked((int)0xFF1A1410);
    Img o; bool[] fondo; int[] et; public List<string> Avisos = new List<string>();
    readonly Dictionary<string, object> r; readonly List<int[]> tam; readonly string neutral; List<Img> finos;

    /// Un repintado de mapa: la imagen entera al tamaño pedido, sin recortar ni quitar fondo.
    static Img Entero(Img o, int w, int h, List<string> avisos) {
        if (Math.Abs((double)o.W / o.H / ((double)w / h) - 1) > 0.02) avisos.Add("salió con otra proporción y quedó estirado: repítelo");
        using (var de = o.Mapa()) using (var a = new Bitmap(w, h, System.Drawing.Imaging.PixelFormat.Format32bppArgb)) {
            using (var g = Graphics.FromImage(a)) using (var at = new System.Drawing.Imaging.ImageAttributes()) {
                at.SetWrapMode(System.Drawing.Drawing2D.WrapMode.TileFlipXY);
                g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic; g.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.HighQuality;
                g.DrawImage(de, new Rectangle(0, 0, w, h), 0, 0, o.W, o.H, GraphicsUnit.Pixel, at);
            }
            var t = Path.GetTempFileName(); a.Save(t, System.Drawing.Imaging.ImageFormat.Png); var r = Img.Abrir(t); File.Delete(t); return r;
        }
    }

    /// Con «finos» guarda además cada figura al doble de píxeles, en el mismo sitio, para que el juego no pierda la cara.
    public static List<Img> Hacer(Img o, Dictionary<string, object> receta, List<int[]> tam, string neutral, List<string> avisos, List<Img> finos = null) {
        if ((string)receta["m"] == "entero") return new List<Img> { Entero(o, Convert.ToInt32(receta["w"]), Convert.ToInt32(receta["h"]), avisos) };
        var c = new Recorte(o, receta, tam, neutral) { finos = finos }; var s = c.Todo(); avisos.AddRange(c.Avisos.Distinct()); return s;
    }
    Recorte(Img o, Dictionary<string, object> r, List<int[]> tam, string neutral) { this.o = o; this.r = r; this.tam = tam; this.neutral = neutral; }
    int N(string k) { return Convert.ToInt32(r[k]); }
    int[] Filas { get { return ((System.Collections.IEnumerable)r["filas"]).Cast<object>().Select(Convert.ToInt32).ToArray(); } }

    static bool Magenta(int c, int tol) { int R = c >> 16 & 255, G = c >> 8 & 255, B = c & 255; return R > 255 - tol && B > 255 - tol && G < tol; }
    static bool Rosado(int c) { int R = c >> 16 & 255, G = c >> 8 & 255, B = c & 255; return R - G > 60 && B - G > 60 && Math.Abs(R - B) < 70; }

    void Mascara(int tol) {
        int n = o.P.Length; fondo = new bool[n];
        // el fondo real es el color de las esquinas, si se parece al magenta pedido
        for (int i = 0; i < n; i++) { int c = o.P[i]; fondo[i] = (c >> 24 & 255) < 128 || Magenta(c, tol); }
        // lo que toca el fondo por fuera puede ser un magenta algo distinto
        var q = new Queue<int>();
        var visto = new bool[n];
        for (int x = 0; x < o.W; x++) { q.Enqueue(x); q.Enqueue((o.H - 1) * o.W + x); }
        for (int y = 0; y < o.H; y++) { q.Enqueue(y * o.W); q.Enqueue(y * o.W + o.W - 1); }
        while (q.Count > 0) {
            int i = q.Dequeue(); if (visto[i]) continue; visto[i] = true;
            int c = o.P[i], R = c >> 16 & 255, G = c >> 8 & 255, B = c & 255;
            if (!fondo[i] && !(R > 170 && B > 170 && G < 110 && Math.Abs(R - B) < 60)) continue;
            fondo[i] = true; int x = i % o.W, y = i / o.W;
            if (x > 0) q.Enqueue(i - 1); if (x < o.W - 1) q.Enqueue(i + 1); if (y > 0) q.Enqueue(i - o.W); if (y < o.H - 1) q.Enqueue(i + o.W);
        }
    }
    bool FondoBien(bool soloArriba) { // un busto llega a los lados y abajo: solo se mira arriba
        int m = 0, t = 0;
        for (int x = 0; x < o.W; x += 4) { t++; if (fondo[x]) m++; if (soloArriba) continue; t++; if (fondo[(o.H - 1) * o.W + x]) m++; }
        if (!soloArriba) for (int y = 0; y < o.H; y += 4) { t += 2; if (fondo[y * o.W]) m++; if (fondo[y * o.W + o.W - 1]) m++; }
        return m > t * 0.7;
    }

    static List<Pieza> Manchas(bool[] vacio, int W, int H, out int[] et) {
        et = new int[W * H]; var l = new List<Pieza>(); var pila = new Stack<int>(); int k = 0;
        for (int i = 0; i < et.Length; i++) {
            if (vacio[i] || et[i] != 0) continue;
            k++; int x0 = W, y0 = H, x1 = 0, y1 = 0, a = 0; pila.Push(i); et[i] = k;
            while (pila.Count > 0) {
                int j = pila.Pop(), x = j % W, y = j / W; a++;
                x0 = Math.Min(x0, x); x1 = Math.Max(x1, x); y0 = Math.Min(y0, y); y1 = Math.Max(y1, y);
                for (int dy = -1; dy < 2; dy++) for (int dx = -1; dx < 2; dx++) {
                    int X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
                    int m = Y * W + X; if (!vacio[m] && et[m] == 0) { et[m] = k; pila.Push(m); }
                }
            }
            var p = new Pieza { C = Rectangle.FromLTRB(x0, y0, x1 + 1, y1 + 1), Area = a }; p.Et.Add(k); l.Add(p);
        }
        return l;
    }
    static int Hueco(Rectangle a, Rectangle b) {
        int dx = Math.Max(0, Math.Max(a.Left, b.Left) - Math.Min(a.Right, b.Right)), dy = Math.Max(0, Math.Max(a.Top, b.Top) - Math.Min(a.Bottom, b.Bottom));
        return dx + dy;
    }
    static void Unir(Pieza a, Pieza b) { a.C = Rectangle.Union(a.C, b.C); a.Area += b.Area; a.Et.UnionWith(b.Et); }

    /// Devuelve las piezas en orden de lectura; avisa si no salen las que se pidieron.
    List<Pieza> Separar() {
        var filas = Filas; int n = filas.Sum();
        var l = Manchas(fondo, o.W, o.H, out et).Where(p => p.Area > o.P.Length / 40000).OrderByDescending(p => p.Area).ToList();
        if (l.Count == 0) throw new Exception("la imagen está vacía");
        // si se pide un solo dibujo y salen varios parecidos, vale el primero (arriba a la izquierda), como dice el pedido
        if (n == 1) { var g = l.Where(p => p.Area > l[0].Area / 3).ToList(); if (g.Count > 3) { var p1 = g.OrderBy(p => p.C.Left + p.C.Top).First(); l = l.Where(p => p == p1 || Hueco(p.C, p1.C) <= o.W / 60).ToList(); } }
        // trozos sueltos: se unen a la pieza de al lado si están muy cerca; si no, se quitan
        while (l.Count > n) {
            var c = l[l.Count - 1]; l.RemoveAt(l.Count - 1);
            var d = l.OrderBy(p => Hueco(p.C, c.C)).First(); int h = Hueco(d.C, c.C);
            if (h <= o.W / 60) Unir(d, c);
            else if (c.Area > l[0].Area / 6) Avisos.Add("hay más dibujos de los pedidos");
        }
        if (l.Count < n) Avisos.Add("salieron " + l.Count + " dibujos y se pidieron " + n);
        l = l.OrderBy(p => p.C.Top + p.C.Bottom).ToList();
        var s = new List<Pieza>(); int k = 0;
        foreach (var f in filas) { s.AddRange(l.Skip(k).Take(f).OrderBy(p => p.C.Left + p.C.Right)); k += f; }
        return s;
    }

    /// Reduce la zona C a w×h: cada píxel toma el color más repetido del centro de su bloque.
    Img Reducir(RectangleF C, int w, int h, HashSet<int> solo) {
        var s = new Img(w, h); double bw = C.Width / (double)w, bh = C.Height / (double)h;
        var cu = new Dictionary<int, int[]>();
        for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
            int x0 = (int)Math.Floor(C.X + (x + 0.15) * bw), x1 = Math.Max(x0 + 1, (int)Math.Ceiling(C.X + (x + 0.85) * bw));
            int y0 = (int)Math.Floor(C.Y + (y + 0.15) * bh), y1 = Math.Max(y0 + 1, (int)Math.Ceiling(C.Y + (y + 0.85) * bh));
            cu.Clear(); int vac = 0, tot = 0; int[] mejor = null;
            for (int Y = y0; Y < y1; Y++) for (int X = x0; X < x1; X++) {
                tot++;
                if (X < 0 || Y < 0 || X >= o.W || Y >= o.H) { vac++; continue; }
                int i = Y * o.W + X; if (fondo[i] || solo != null && !solo.Contains(et[i])) { vac++; continue; }
                int c = o.P[i], k = (c >> 20 & 15) << 8 | (c >> 12 & 15) << 4 | (c >> 4 & 15); int[] v;
                if (!cu.TryGetValue(k, out v)) cu[k] = v = new int[4];
                v[0]++; v[1] += c >> 16 & 255; v[2] += c >> 8 & 255; v[3] += c & 255; if (mejor == null || v[0] > mejor[0]) mejor = v;
            }
            if (vac * 2 < tot || vac * 2 == tot && mejor != null && vac < tot) s.P[y * w + x] = unchecked((int)0xFF000000) | mejor[1] / mejor[0] << 16 | mejor[2] / mejor[0] << 8 | mejor[3] / mejor[0];
        }
        return s;
    }
    /// Para el dibujo al doble: mitad el color más repetido de cada bloque (conserva líneas y ojos) y mitad el promedio con
    /// algo más de contraste (suaviza el ruido). Es la misma cuenta de herramientas/dibujo_fino.py.
    Img Fino(RectangleF C, int w, int h, HashSet<int> solo) {
        var s = Reducir(C, w, h, solo); double bw = C.Width / (double)w, bh = C.Height / (double)h; var med = new double[w * h][];
        for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
            if (s.P[y * w + x] == 0) continue;
            int x0 = (int)(C.X + x * bw), x1 = Math.Max(x0 + 1, (int)Math.Ceiling(C.X + (x + 1) * bw)), y0 = (int)(C.Y + y * bh), y1 = Math.Max(y0 + 1, (int)Math.Ceiling(C.Y + (y + 1) * bh));
            var v = new double[3]; double t = 0;
            for (int Y = y0; Y < Math.Min(y1, o.H); Y++) for (int X = x0; X < Math.Min(x1, o.W); X++) {
                int i = Y * o.W + X; if (fondo[i] || solo != null && !solo.Contains(et[i])) continue;
                double p = (Math.Min(X + 1, C.X + (x + 1) * bw) - Math.Max(X, C.X + x * bw)) * (Math.Min(Y + 1, C.Y + (y + 1) * bh) - Math.Max(Y, C.Y + y * bh)); if (p <= 0) continue;
                for (int e = 0; e < 3; e++) { double q = (o.P[i] >> (16 - 8 * e) & 255) / 255.0; v[e] += q * q * p; } t += p;
            }
            for (int e = 0; e < 3; e++) v[e] = t > 0 ? Math.Sqrt(v[e] / t) * 255 : s.P[y * w + x] >> (16 - 8 * e) & 255;
            med[y * w + x] = v;
        }
        var r = new Img(w, h); var tinta = new[] { 26, 15, 12 };
        for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
            int i = y * w + x; if (s.P[i] == 0) continue;
            var su = new double[3]; int n = 0;
            for (int dy = -1; dy < 2; dy++) for (int dx = -1; dx < 2; dx++) { int X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h || med[Y * w + X] == null) continue; n++; for (int e = 0; e < 3; e++) su[e] += med[Y * w + X][e]; }
            bool filo = x == 0 || y == 0 || x == w - 1 || y == h - 1 || s.P[i - 1] == 0 || s.P[i + 1] == 0 || s.P[i - w] == 0 || s.P[i + w] == 0; int c = 255;
            for (int e = 0; e < 3; e++) {
                double v = Math.Max(0, Math.Min(255, med[i][e] + 0.5 * (med[i][e] - su[e] / n))); if (filo) v = v * 0.6 + tinta[e] * 0.4;
                c = c << 8 | (int)((v + (s.P[i] >> (16 - 8 * e) & 255)) / 2);
            }
            r.P[i] = filo && Rosado(c) ? TINTA : c;
        }
        return r;
    }
    /// Apunta la figura «i» al doble, justo donde quedó en su lienzo la normal (dx, dy; «f»: si la normal ya va con cada píxel repetido).
    void Doble(RectangleF c, int w, int h, HashSet<int> solo, double parte, int i, int dx, int dy, int f = 1) {
        if (finos != null) finos.Add(SinMotas(Fino(c, w * 2 * f, h * 2 * f, solo), parte).En(tam[i][0] * 2, tam[i][1] * 2, dx * 2, dy * 2));
    }
    static Img Borde(Img s) {
        var q = (int[])s.P.Clone();
        for (int y = 0; y < s.H; y++) for (int x = 0; x < s.W; x++) {
            int i = y * s.W + x; if (q[i] == 0 || !Rosado(q[i])) continue;
            if (x == 0 || y == 0 || x == s.W - 1 || y == s.H - 1 || q[i - 1] == 0 || q[i + 1] == 0 || q[i - s.W] == 0 || q[i + s.W] == 0) s.P[i] = TINTA;
        }
        return s;
    }
    /// Quita las motas sueltas: deja la mancha mayor y las que lleguen a «parte» de su tamaño.
    static Img SinMotas(Img s, double parte) {
        int[] e; var l = Manchas(s.P.Select(c => c == 0).ToArray(), s.W, s.H, out e); if (l.Count < 2) return s;
        int m = l.Max(p => p.Area); var fuera = new HashSet<int>(l.Where(p => p.Area < m * parte).SelectMany(p => p.Et));
        for (int i = 0; i < e.Length; i++) if (fuera.Contains(e[i])) s.P[i] = 0;
        return s;
    }
    static int Huecos(Img s) {
        var lleno = s.P.Select(c => c != 0).ToArray(); int[] e;
        return Manchas(lleno, s.W, s.H, out e).Where(p => p.C.Left > 0 && p.C.Top > 0 && p.C.Right < s.W && p.C.Bottom < s.H).Sum(p => p.Area);
    }
    /// Ningún píxel vacío ni magenta: toma el color del vecino.
    static Img Opaca(Img s) {
        for (int v = 0; v < s.W + s.H; v++) {
            bool falta = false; var q = (int[])s.P.Clone();
            for (int y = 0; y < s.H; y++) for (int x = 0; x < s.W; x++) {
                int i = y * s.W + x; if (q[i] != 0) continue; falta = true;
                if (x > 0 && q[i - 1] != 0) s.P[i] = q[i - 1]; else if (x < s.W - 1 && q[i + 1] != 0) s.P[i] = q[i + 1];
                else if (y > 0 && q[i - s.W] != 0) s.P[i] = q[i - s.W]; else if (y < s.H - 1 && q[i + s.W] != 0) s.P[i] = q[i + s.W];
            }
            if (!falta) break;
        }
        return s;
    }
    /// Cuánto cambian los colores entre dos dibujos: 0 iguales, 1 nada en común.
    public static double OtrosColores(Img a, Img b) {
        var x = Colores(a); var y = Colores(b); return x.Zip(y, (p, q) => Math.Abs(p - q)).Sum() / 2;
    }
    /// Cuánto coincide la silueta de dos dibujos del mismo tamaño, probando a correr uno unos píxeles: 1 = igual.
    public static double Silueta(Img a, Img b) {
        double mejor = 0;
        for (int dy = -6; dy <= 6; dy += 2) for (int dx = -6; dx <= 6; dx += 2) {
            int y = 0, o = 0;
            for (int j = 0; j < a.H; j++) for (int i = 0; i < a.W; i++) {
                int u = i - dx, v = j - dy; bool p = a.P[j * a.W + i] != 0, q = u >= 0 && v >= 0 && u < b.W && v < b.H && b.P[v * b.W + u] != 0;
                if (p && q) y++; if (p || q) o++;
            }
            mejor = Math.Max(mejor, (double)y / Math.Max(1, o));
        }
        return mejor;
    }
    static double[] Colores(Img a) {
        var c = new double[64]; double n = 0;
        foreach (int p in a.P) if (p != 0) { c[(p >> 22 & 3) * 16 + (p >> 14 & 3) * 4 + (p >> 6 & 3)]++; n++; }
        return c.Select(v => v / Math.Max(1, n)).ToArray();
    }
    static int CentroArriba(Img s, int filas) {
        var c = s.Caja(); int x0 = s.W, x1 = 0;
        for (int y = c.Top; y < Math.Min(c.Bottom, c.Top + filas); y++) for (int x = 0; x < s.W; x++) if (s.P[y * s.W + x] != 0) { x0 = Math.Min(x0, x); x1 = Math.Max(x1, x); }
        return (x0 + x1 + 1) / 2;
    }
    Img Lienzo(Img s, int i, int dx, int dy) {
        var c = s.Caja(); int W = tam[i][0], H = tam[i][1];
        if (c.Left + dx < 0 || c.Top + dy < 0 || c.Right + dx > W || c.Bottom + dy > H) Avisos.Add("el dibujo " + (i + 1) + " no cabe en su lienzo");
        return s.En(W, H, dx, dy);
    }

    List<Img> Todo() {
        string m = (string)r["m"]; var s = new List<Img>();
        Mascara(m == "celdas" ? 90 : 60);
        if (m != "fondo" && !FondoBien(m == "retrato")) Avisos.Add("el fondo no salió magenta");
        if (m == "fondo") {
            int[] e; var g = Manchas(fondo, o.W, o.H, out e).OrderByDescending(p => p.Area).FirstOrDefault(); if (g == null) throw new Exception("la imagen está vacía");
            var c = (RectangleF)g.C; float a = (float)N("w") / N("h");
            c.Inflate(-4, -4); // el filo viene mezclado con el magenta
            if (Math.Abs(c.Width / c.Height / a - 1) > 0.06) {
                if (Math.Abs(c.Width / c.Height / a - 1) > 0.25) Avisos.Add("el rectángulo tiene otra proporción y se recortó");
                if (c.Width / c.Height > a) { float w = c.Height * a; c = new RectangleF(c.X + (c.Width - w) / 2, c.Y, w, c.Height); } else { float h = c.Width / a; c = new RectangleF(c.X, c.Y + (c.Height - h) / 2, c.Width, h); }
            }
            s.Add(Opaca(Reducir(c, N("w"), N("h"), null)).Doble()); return s;
        }
        if (m == "celdas") {
            float w = o.W / 3f, h = o.H / 2f;
            for (int i = 0; i < 6; i++) {
                var z = Borde(Reducir(new RectangleF(i % 3 * w, i / 3 * h, w, h), 64, 64, null)); var c = z.Caja();
                if (c.IsEmpty) Avisos.Add("el cuadro " + (i + 1) + " está vacío");
                else if (c.Left == 0 || c.Top == 0 || c.Right == 64 || c.Bottom == 64) Avisos.Add("el cuadro " + (i + 1) + " toca el borde de su celda");
                s.Add(z);
            }
            return s;
        }
        if (m == "retrato") {
            float k = Math.Min(o.W, o.H) / 1024f, L = 960 * k;
            var z = SinMotas(Borde(Reducir(new RectangleF((o.W - L) / 2, (o.H - L) / 2, L, L), 96, 96, null)), 1); var c = z.Caja();
            if (c.IsEmpty) throw new Exception("la imagen está vacía");
            Doble(new RectangleF((o.W - L) / 2, (o.H - L) / 2, L, L), 96, 96, null, 1, 0, 0, 96 - c.Bottom);
            if (c.Bottom < 96) z = z.En(96, 96, 0, 96 - c.Bottom);
            if (c.Height < 70) Avisos.Add("el busto no tiene el tamaño pedido");
            s.Add(z); return s;
        }
        var l = Separar();
        if (l.Count < tam.Count) return s;
        if (m == "suelos") {
            for (int i = 0; i < l.Count; i++) {
                var c = (RectangleF)l[i].C; c.Inflate(-c.Width * 0.02f, -c.Height * 0.02f);
                if (Math.Abs(c.Width / c.Height - 1) > 0.08) Avisos.Add("la casilla " + (i + 1) + " no es cuadrada");
                var z = Opaca(Reducir(c, 64, 64, l[i].Et)); s.Add(z);
                if (Marco(z)) Avisos.Add("la casilla " + (i + 1) + " salió con un borde oscuro alrededor, como enmarcada");
                else if (Costura(z) > 5) Avisos.Add("a la casilla " + (i + 1) + " se le puede notar la costura");
            }
        } else if (m == "edificio") {
            int w = N("w"), h = N("h"); var c = l[0].C; double d = (double)c.Width / c.Height / ((double)w / h);
            if (d < 0.85 || d > 1.18) Avisos.Add("el edificio tiene otra proporción y se estiró");
            var z = SinMotas(Borde(Reducir(c, w, h, l[0].Et)), 0.02); if (Huecos(z) > 2) Avisos.Add("hay huecos transparentes dentro del edificio");
            s.Add(z.Doble().En(tam[0][0], tam[0][1], 0, 0)); Doble(c, w, h, l[0].Et, 0.02, 0, 0, 0, 2);
        } else if (m == "piezas") {
            var med = ((System.Collections.IEnumerable)r["medidas"]).Cast<object>().Select(x => ((System.Collections.IEnumerable)x).Cast<object>().Select(Convert.ToInt32).ToArray()).ToList();
            for (int i = 0; i < l.Count; i++) {
                int w = med[i][0], h = med[i][1]; var c = l[i].C; double d = (double)c.Width / c.Height / ((double)w / h);
                if (d < 0.6 || d > 1.67) Avisos.Add("el dibujo " + (i + 1) + " tiene otra proporción");
                // si se parece a la medida pedida se ajusta exacta; si no, se conserva su forma
                if (d < 0.87) w = Math.Max(1, (int)Math.Round((double)h * c.Width / c.Height)); else if (d > 1.15) h = Math.Max(1, (int)Math.Round((double)w * c.Height / c.Width));
                var z = SinMotas(Borde(Reducir(c, w, h, l[i].Et)), 0.004); int f = tam[i][0] / med[i][0]; if (f == 2) z = z.Doble();
                var b = z.Caja(); s.Add(z.En(tam[i][0], tam[i][1], (tam[i][0] - z.W) / 2, tam[i][1] - b.Bottom)); Doble(c, w, h, l[i].Et, 0.004, i, (tam[i][0] - z.W) / 2, tam[i][1] - b.Bottom, f == 2 ? 2 : 1);
            }
        } else if (m == "centradas") {
            for (int i = 0; i < l.Count; i++) {
                var c = l[i].C; double k = Math.Max((double)c.Width / (r.ContainsKey("anchos") ? Convert.ToInt32(((System.Collections.IEnumerable)r["anchos"]).Cast<object>().ElementAt(i)) : N("w")), (double)c.Height / N("h"));
                int w = Math.Max(1, (int)Math.Round(c.Width / k)), h = Math.Max(1, (int)Math.Round(c.Height / k));
                s.Add(SinMotas(Borde(Reducir(c, w, h, l[i].Et)), 0.02).En(tam[i][0], tam[i][1], (tam[i][0] - w) / 2, (tam[i][1] - h) / 2)); Doble(c, w, h, l[i].Et, 0.02, i, (tam[i][0] - w) / 2, (tam[i][1] - h) / 2);
            }
        } else if (m == "figuras") {
            // una sola escala para todas: la que da a la primera figura la medida pedida
            double k = (double)l[0].C.Height / N("h"); if (r.ContainsKey("w")) k = Math.Max(k, (double)l[0].C.Width / N("w"));
            // si otra figura (un salto, unas alas abiertas) no cabe en el lienzo, encogen todas igual
            if (r.ContainsKey("w")) for (int i = 0; i < l.Count; i++) k = Math.Max(k, Math.Max((double)l[i].C.Width / (tam[i][0] - 4), (double)l[i].C.Height / N("by")));
            for (int i = 0; i < l.Count; i++) {
                var c = l[i].C; int w = Math.Max(1, (int)Math.Round(c.Width / k)), h = Math.Max(1, (int)Math.Round(c.Height / k));
                if (!r.ContainsKey("w") && Math.Abs(h - N("h")) > 3) Avisos.Add("la figura " + (i + 1) + " mide " + h + " de alto y se pidieron " + N("h"));
                var z = SinMotas(Borde(Reducir(c, w, h, l[i].Et)), 0.02); int cx = (bool)r["cabeza"] ? CentroArriba(z, 15) : w / 2;
                int dx = N("cx") - cx, dy = N("by") + 1 - z.Caja().Bottom; s.Add(Lienzo(z, i, dx, dy));
                Doble(c, w, h, l[i].Et, 0.02, i, dx, dy);
            }
        } else if (m == "expresiones") {
            if (neutral == null) throw new Exception("falta el retrato neutral");
            var ne = Img.Abrir(neutral); var cn = ne.Caja(); int cab = CentroArriba(ne, 30);
            for (int i = 0; i < l.Count; i++) {
                var c = l[i].C; int h = cn.Height, w = Math.Max(1, (int)Math.Round((double)c.Width * h / c.Height));
                if (Math.Abs((double)w / cn.Width - 1) > 0.12) Avisos.Add("la expresión " + (i + 1) + " no encuadra igual que el neutral");
                var z = SinMotas(Borde(Reducir(c, w, h, l[i].Et)), 1);
                int dx = cab - CentroArriba(z, 30); s.Add(z.En(96, 96, dx, cn.Top)); Doble(c, w, h, l[i].Et, 1, i, dx, cn.Top);
            }
        } else throw new Exception("receta desconocida: " + m);
        return s;
    }
    static double Dif(int a, int b) { return Math.Abs((a >> 16 & 255) - (b >> 16 & 255)) + Math.Abs((a >> 8 & 255) - (b >> 8 & 255)) + Math.Abs((a & 255) - (b & 255)); }
    /// Tres o más lados mucho más oscuros que el resto: la casilla trae contorno o marco y no encaja en mosaico.
    static bool Marco(Img s) {
        int n = s.W; Func<int, double> luz = p => 0.3 * (p >> 16 & 255) + 0.59 * (p >> 8 & 255) + 0.11 * (p & 255);
        double media = s.P.Average(luz); int oscuros = 0;
        for (int lado = 0; lado < 4; lado++) { double t = 0; for (int a = 0; a < n; a++) t += luz(s.P[lado == 0 ? a * n : lado == 1 ? a * n + n - 1 : lado == 2 ? a : (n - 1) * n + a]); if (t / n < media * 0.55) oscuros++; }
        return oscuros >= 3;
    }
    static double Costura(Img s) {
        double peor = 0; int n = s.W;
        for (int e = 0; e < 2; e++) {
            double dentro = 0, union = 0;
            for (int a = 0; a < n; a++) { for (int b = 1; b < n; b++) dentro += e == 0 ? Dif(s.P[a * n + b], s.P[a * n + b - 1]) : Dif(s.P[b * n + a], s.P[(b - 1) * n + a]); union += e == 0 ? Dif(s.P[a * n], s.P[a * n + n - 1]) : Dif(s.P[a], s.P[(n - 1) * n + a]); }
            peor = Math.Max(peor, (union / n + 1) / (dentro / n / (n - 1) + 1));
        }
        return peor;
    }
}
