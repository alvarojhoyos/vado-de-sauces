// El ZIP de cada grupo, listo para dárselo a un colaborador: las hojas ya montadas y «MENSAJE PARA CLAUDE.txt».
// Las hojas se montan igual que en herramientas/hacer_atlas.py.
using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using Dic = System.Collections.Generic.Dictionary<string, object>;

partial class Taller {
    const int LADO = 2048;
    class Puesto { public string R; public Img Im; public int X, Y; }

    /// Los dibujos de un grupo que están bien: todo lo que hay en su carpeta «arte», también lo de tandas anteriores,
    /// menos lo que está sin terminar o en «revisar».
    SortedDictionary<string, string> Buenos(Grupo g) {
        var r = new SortedDictionary<string, string>(StringComparer.Ordinal);
        string raiz = Path.Combine(Carpeta, g.Dir, "arte"); if (!Directory.Exists(raiz)) return r;
        var malos = new HashSet<string>(Por.Values.Where(t => t.Est != "hecho").SelectMany(t => t.Arch.Concat(t.Arch.Select(Doble)).Select(a => Path.GetFullPath(Final(t, a)))), StringComparer.OrdinalIgnoreCase);
        foreach (var f in Directory.GetFiles(raiz, "*.png", SearchOption.AllDirectories))
            if (!malos.Contains(Path.GetFullPath(f))) r[f.Substring(raiz.Length + 1).Replace('\\', '/')] = f;
        return r;
    }

    // hojas «tarde»: el juego las descarga después de abrir (solo se ven en charla y combate)
    static bool Tarde(string r) { var c = r.Split('/')[0]; return c == "retratos" || c == "monstruos" || c == "fondos" || c == "gestos" || Regex.IsMatch(r, @"^fx/fx_.+_[0-5]\.png$"); }

    static List<List<Puesto>> Empaquetado(IEnumerable<Puesto> ps) {
        var hojas = new List<List<Puesto>> { new List<Puesto>() }; int x = 0, y = 0, estante = 0;
        foreach (var p in ps.OrderByDescending(z => z.Im.H).ThenByDescending(z => z.Im.W).ThenBy(z => z.R, StringComparer.Ordinal)) {
            if (x + p.Im.W > LADO) { x = 0; y += estante + 1; estante = 0; }
            if (y + p.Im.H > LADO && hojas.Last().Count > 0) { hojas.Add(new List<Puesto>()); x = y = estante = 0; }
            p.X = x; p.Y = y; hojas.Last().Add(p); x += p.Im.W + 1; estante = Math.Max(estante, p.Im.H);
        }
        return hojas;
    }

    static string Nombre(string s) {
        var t = new string(s.Normalize(NormalizationForm.FormD).ToLowerInvariant().Where(c => c < 128).ToArray());
        return Regex.Replace(t, "[^a-z0-9]+", "_").Trim('_');
    }
    // el nombre de cada hoja sale de su contenido: una tanda nueva nunca pisa una hoja que ya esté en el juego
    static string Huella(Img h, string lineas) {
        var b = new byte[h.P.Length * 4]; Buffer.BlockCopy(h.P, 0, b, 0, b.Length);
        using (var m = MD5.Create()) return BitConverter.ToString(m.ComputeHash(b.Concat(Encoding.UTF8.GetBytes(lineas)).ToArray()), 0, 3).Replace("-", "").ToLowerInvariant();
    }

    void Zip(Grupo g, SortedDictionary<string, string> fs, string destino) {
        if (fs.Keys.All(k => k.StartsWith("pintura/"))) { // mapas repintados: van sueltos, sin montar hojas
            using (var o = new FileStream(destino + ".nuevo", FileMode.Create)) using (var a = new ZipArchive(o, ZipArchiveMode.Create))
                foreach (var k in fs) { var b = File.ReadAllBytes(k.Value); using (var s = a.CreateEntry(k.Key).Open()) s.Write(b, 0, b.Length); }
            if (File.Exists(destino)) File.Delete(destino);
            File.Move(destino + ".nuevo", destino); return;
        }
        var todos = fs.Select(k => new Puesto { R = k.Key, Im = Img.Abrir(k.Value) }).ToList();
        var medidas = new StringBuilder(); var lineas = new List<string>(); var hojas = new List<KeyValuePair<string, byte[]>>();
        foreach (var clase in new[] { 0, 1, 2 }) { // 2: dibujos al doble, en hojas «fino_…» que el juego baja las últimas
            bool tarde = clase > 0; var de = todos.Where(p => (p.R.EndsWith("_hd.png") ? 2 : Tarde(p.R) ? 1 : 0) == clase).ToList(); if (de.Count == 0) continue;
            foreach (var h in Empaquetado(de)) {
                var lienzo = new Img(h.Max(p => p.X + p.Im.W), h.Max(p => p.Y + p.Im.H));
                foreach (var p in h) for (int y = 0; y < p.Im.H; y++) Array.Copy(p.Im.P, y * p.Im.W, lienzo.P, (p.Y + y) * lienzo.W + p.X, p.Im.W);
                var partes = h.ToDictionary(p => p.R, p => (object)new[] { p.X, p.Y, p.Im.W, p.Im.H });
                string f = (clase == 2 ? "fino_" : "") + Nombre(g.N) + "_" + Huella(lienzo, Codex.J.Serialize(partes)) + (tarde ? "_tarde" : "") + ".png";
                using (var m = new MemoryStream()) using (var b = lienzo.Mapa()) { b.Save(m, System.Drawing.Imaging.ImageFormat.Png); hojas.Add(new KeyValuePair<string, byte[]>(f, m.ToArray())); }
                medidas.Append("   - " + f + ": " + lienzo.W + "×" + lienzo.H + " píxeles\n");
                lineas.Add(Codex.J.Serialize(new Dic { { "f", "hojas/" + f }, { "tarde", tarde }, { "p", partes } }));
            }
        }
        var msg = "Sube al prototipo web del juego (https://claude.ai/artifact/UJjvJpdUMQixUCPj5HSS8d) los dibujos de «" + g.N + "». Te adjunto un ZIP con " + hojas.Count + (hojas.Count == 1 ? " hoja ya montada" : " hojas ya montadas") + ", con " + todos.Count + " dibujos. No las cambies ni revises dibujo por dibujo.\n"
            + "1. Comprueba que cada hoja es un PNG RGBA de 32 bits con este tamaño exacto. Si no coincide, se guardó mal: para y dímelo.\n" + medidas
            + "2. Parte de la versión actual del prototipo y no toques lo que hayan subido los demás. Si alguien publica mientras trabajas, vuelve a leerla y repite tus cambios encima.\n"
            + "3. Sube las hojas a arte/hojas/ con esos mismos nombres. No subas dibujos sueltos ni los incrustes en index.html.\n"
            + "4. En arte/hojas/atlas.js añade al final de ARTE_HOJAS, antes de «];», las líneas que van abajo, tal cual (pon una coma detrás de la entrada que era la última). Si ya hay una línea con el mismo \"f\", esa hoja ya está subida: no la repitas. Si un dibujo ya estaba en otra hoja, vale el de la última: no borres la línea vieja.\n"
            + "5. En arte/lista.js añade a ARTE_LISTA todas las rutas .png que aparecen dentro de «p» en esas líneas (por ejemplo \"" + todos[0].R + "\"), sin repetir las que ya estén.\n"
            + "6. Abre el juego y comprueba que los dibujos nuevos se ven (en el título, «Admin» enseña mapas, combates y sprites). Haz una captura y dime qué quedó subido.\n\nLíneas para atlas.js:\n" + string.Join(",\n", lineas) + "\n";
        using (var o = new FileStream(destino + ".nuevo", FileMode.Create)) using (var a = new ZipArchive(o, ZipArchiveMode.Create)) {
            foreach (var h in hojas) using (var s = a.CreateEntry(h.Key).Open()) s.Write(h.Value, 0, h.Value.Length);
            using (var s = a.CreateEntry("MENSAJE PARA CLAUDE.txt").Open()) { var b = new UTF8Encoding(true).GetPreamble().Concat(Encoding.UTF8.GetBytes(msg)).ToArray(); s.Write(b, 0, b.Length); }
        }
        if (File.Exists(destino)) File.Delete(destino);
        File.Move(destino + ".nuevo", destino);
    }

    static string Sello(SortedDictionary<string, string> fs) {
        using (var m = MD5.Create()) return BitConverter.ToString(m.ComputeHash(Encoding.UTF8.GetBytes(string.Join("\n", fs.Select(k => k.Key + " " + BitConverter.ToString(m.ComputeHash(File.ReadAllBytes(k.Value)))))))).Replace("-", "");
    }

    /// Un ZIP por grupo en «para subir», solo si el grupo tiene dibujos nuevos o cambiados desde su último ZIP: uno que ya se
    /// movió a otra carpeta no vuelve a salir. Devuelve cuántos dibujos llevan los ZIP que hizo. Con «solo», mira solo ese grupo.
    public int Empaquetar(Grupo solo = null) {
        lock (this) {
            string d = Path.Combine(Carpeta, "para subir"); Directory.CreateDirectory(d); int n = 0;
            // lo que ya llevaba cada ZIP se apunta en zips.json (borrarlo obliga a rehacerlos todos)
            string reg = Path.Combine(Carpeta, "zips.json"); var hechos = File.Exists(reg) ? (Dic)Codex.J.DeserializeObject(File.ReadAllText(reg, Encoding.UTF8)) : new Dic();
            foreach (var g in solo == null ? Gs : new List<Grupo> { solo }) {
                var fs = Buenos(g); string z = Path.Combine(d, g.Dir + ".zip");
                if (fs.Count == 0) { if (File.Exists(z)) File.Delete(z); continue; }
                string sello = Sello(fs); object antes; bool apuntado = hechos.TryGetValue(g.Dir, out antes);
                if (apuntado && (string)antes == sello) continue;
                // sin apunte (ZIP hechos con una versión anterior): vale uno, aunque esté movido, posterior a todos sus dibujos
                var ultimo = fs.Values.Max(f => File.GetLastWriteTimeUtc(f));
                if (apuntado || !Directory.GetFiles(d, g.Dir + ".zip", SearchOption.AllDirectories).Any(f => File.GetLastWriteTimeUtc(f) >= ultimo)) { Zip(g, fs, z); n += fs.Count; }
                hechos[g.Dir] = sello; File.WriteAllText(reg, Codex.J.Serialize(hechos), new UTF8Encoding(false));
            }
            return n;
        }
    }
}
