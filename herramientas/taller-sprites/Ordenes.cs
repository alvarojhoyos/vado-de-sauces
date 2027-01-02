// Una sola ventana: si el taller ya está abierto, el que llega le deja la orden en «ordenes» y se cierra. Nadie tiene que cerrar nada.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;

static class Ordenes {
    [DllImport("user32.dll")] static extern bool AllowSetForegroundWindow(int pid);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int como);
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
    public static bool Abierto() { Mutex m; if (!Mutex.TryOpenExisting("TallerSpritesEredia", out m)) return false; m.Dispose(); return true; }
    static string Dir(string casa) { return Path.Combine(casa, "ordenes"); }

    /// Deja los argumentos en un archivo, uno por línea. Las rutas van completas.
    public static string Enviar(string casa, string[] a) {
        var l = a.ToArray(); for (int i = 0; i + 1 < l.Length; i++) if (l[i] == "--tanda") l[i + 1] = Path.GetFullPath(l[i + 1]);
        if (l.Length == 4 && l[0] == "--recortar") l[2] = Path.GetFullPath(l[2]);
        Directory.CreateDirectory(Dir(casa)); var f = Path.Combine(Dir(casa), DateTime.Now.ToString("yyyyMMdd-HHmmss-fff") + "-" + Guid.NewGuid().ToString("N").Substring(0, 4));
        File.WriteAllLines(f + ".nuevo", l, new UTF8Encoding(false)); File.Move(f + ".nuevo", f + ".txt"); return f + ".txt";
    }
    /// Lo que hace la segunda copia del programa. Con argumentos (un script) nunca abre avisos.
    public static void Pasar(string casa, string[] a) {
        if (Environment.OSVersion.Platform == PlatformID.Win32NT) AllowSetForegroundWindow(-1);
        var f = Enviar(casa, a); if (a.Length > 0) return;
        for (int i = 0; i < 40 && File.Exists(f); i++) Thread.Sleep(200);
        if (!File.Exists(f)) return;
        File.Delete(f); MessageBox.Show("El taller está abierto pero no contesta. Es la versión anterior o se ha quedado colgado: ciérralo y vuelve a abrirlo.", "Taller de sprites");
    }
    /// Hay una orden que cambia algo (las vacías solo enseñan la ventana).
    public static bool Hay(string casa) {
        try { return Directory.Exists(Dir(casa)) && Directory.GetFiles(Dir(casa), "*.txt").Any(f => new FileInfo(f).Length > 0); } catch (IOException) { return false; } catch (UnauthorizedAccessException) { return false; }
    }
    /// Órdenes pendientes, la más antigua primero. Cada una se borra al leerla. Con «todas» en falso, solo las de «enseña la ventana».
    public static List<string[]> Recoger(string casa, bool todas) {
        var r = new List<string[]>(); if (!Directory.Exists(Dir(casa))) return r;
        foreach (var f in Directory.GetFiles(Dir(casa), "*.txt").OrderBy(x => x)) {
            try { var l = File.ReadAllLines(f, Encoding.UTF8); if (!todas && l.Length > 0) continue; File.Delete(f); r.Add(l); } catch (IOException) { } catch (UnauthorizedAccessException) { }
        }
        return r;
    }
    public static void Vigilar(Form ventana, Func<int> mirar) {
        // no es un reloj de ventana: con la ventana escondida desde el arranque, Mono no lo hace andar
        int pendiente = 0;
        var reloj = new System.Threading.Timer(x => { if (Interlocked.Exchange(ref pendiente, 1) == 0) try { ventana.BeginInvoke((Action)(() => { try { mirar(); } finally { pendiente = 0; } })); } catch (InvalidOperationException) { } }, null, 1000, 1000);
        ventana.FormClosed += (s, e) => reloj.Dispose();
    }
}

partial class Ventana {
    /// Visible aunque lo haya lanzado un script con la ventana oculta.
    void Mostrar() {
        Show();
        if (Environment.OSVersion.Platform == PlatformID.Win32NT) { Ordenes.ShowWindow(Handle, WindowState == FormWindowState.Minimized ? 9 : 5); Ordenes.SetForegroundWindow(Handle); }
        if (WindowState == FormWindowState.Minimized) WindowState = FormWindowState.Normal; Activate();
    }
    /// entreDibujos: lo llama el hilo de trabajo cuando no hay nada a medias. El reloj de la ventana solo lo cambia todo si está parada.
    int Atender(bool entreDibujos) {
        foreach (var a in Ordenes.Recoger(ta.Casa, entreDibujos || hilo == null)) if (a.Length == 0) Mostrar(); else Ejecutar(a);
        return 0;
    }
    /// --aprobar <ids>, --recortar <id> <imagen>, --tanda <zip>, --dibujar <id,id…>, --todo, --prueba. Trabajando se suman a la cola; parado, empieza. --salir: acaba el dibujo y se cierra.
    void Ejecutar(string[] p) {
        if (p.Contains("--salir")) { salir = true; if (hilo == null) BeginInvoke((Action)Close); else if (!parar) Boton(); return; }
        Func<string, string> tras = k => { int i = Array.IndexOf(p, k); return i >= 0 && i + 1 < p.Length ? p[i + 1] : null; };
        // la carpeta que acompañe a estas dos se ignora: valen para la carpeta que tiene abierta la ventana
        var ap = tras("--aprobar"); if (ap != null) { foreach (var x in ta.Por.Values.Where(y => ap.Split(',').Contains(y.Id) && y.Est == "revisar")) { x.Est = "hecho"; Pintar(x); Anotar("Aprobado: " + x.T); } ta.Guardar(); }
        var re = tras("--recortar"); if (re != null) {
            try { var x = ta.Por[re]; var o = ta.Original(x); Directory.CreateDirectory(Path.GetDirectoryName(o)); if (Path.GetFullPath(p[2]) != Path.GetFullPath(o)) File.Copy(p[2], o, true); ta.Recortar(x); ta.Guardar(); Pintar(x); Anotar("Recortado (" + x.Est + "): " + x.T); }
            catch (Exception e) { Anotar("No pude recortar " + re + ": " + e.Message); }
        }
        bool empezar = false;
        var z = tras("--tanda"); if (z != null) { Anadir(z); empezar = true; }
        var d = tras("--dibujar"); if (d != null) {
            var ids = d.Split(','); foreach (var x in ta.Por.Values.Where(y => ids.Contains(y.Id))) { x.Est = ""; Pintar(x); }
            ta.Guardar(); Sumar(x => ids.Contains(x.Id), p.Contains("--tanda")); empezar = true;
        }
        if (p.Contains("--todo")) { Sumar(x => !x.Ya && Pendiente(x), true); empezar = true; }
        if (p.Contains("--prueba")) { Sumar(x => ta.Prueba.Contains(x.Id), false); empezar = true; }
        if (empezar && hilo == null && ta.Por.Values.Any(x => x.Nodo.Checked && Pendiente(x))) Boton();
    }
    /// Con la ventana trabajando nunca se quita nada de la cola.
    void Sumar(Func<Tarea, bool> f, bool conLoMarcado) { bool mas = conLoMarcado || hilo != null; var ya = new HashSet<Tarea>(ta.Por.Values.Where(x => x.Nodo.Checked)); Marcar(x => f(x) || mas && ya.Contains(x)); GuardarAj(); }
}
