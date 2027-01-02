// Icono junto al reloj: cerrar la ventana mientras trabaja solo la esconde. Para pararlo del todo, clic derecho en el icono.
using System;
using System.Linq;
using System.Windows.Forms;

partial class Ventana {
    NotifyIcon icono; bool salir, avisado;

    // Lanzado con argumentos (un script): arranca escondido, solo el icono; no salta sobre lo que se esté haciendo.
    bool fondo = Environment.GetCommandLineArgs().Length > 1 && !Environment.GetCommandLineArgs().Contains("--ver"), arrancado;
    event Action AlArrancar;
    void Arrancar() { if (arrancado) return; arrancado = true; AlArrancar(); }
    protected override void SetVisibleCore(bool ver) {
        if (ver && fondo) { fondo = false; if (!IsHandleCreated) CreateHandle(); BeginInvoke((Action)(() => { fondo = true; Arrancar(); fondo = false; })); return; }
        base.SetVisibleCore(ver);
    }

    void Icono() {
        var m = new ContextMenuStrip(); m.Items.Add("Abrir el Taller", null, (s, e) => Mostrar()); m.Items.Add("Parar y salir", null, (s, e) => Salir());
        icono = new NotifyIcon { Icon = System.Drawing.SystemIcons.Application, Text = "Taller de sprites", ContextMenuStrip = m, Visible = true };
        icono.DoubleClick += (s, e) => Mostrar(); FormClosed += (s, e) => icono.Dispose();
    }
    bool Esconder(FormClosingEventArgs e) {
        if (salir || hilo == null || e.CloseReason != CloseReason.UserClosing) return false;
        e.Cancel = true; Hide(); Anotar("Ventana cerrada; sigo dibujando.");
        if (!avisado) icono.ShowBalloonTip(5000, "Sigo dibujando", "Haz doble clic en este icono para verlo. Clic derecho para pararlo.", ToolTipIcon.Info);
        avisado = true; return true;
    }
    void Avisar(string fin) { if (!Visible) icono.ShowBalloonTip(5000, "Taller de sprites", fin, ToolTipIcon.Info); }
    void Salir() {
        if (hilo != null) { Mostrar(); if (MessageBox.Show(this, "Está trabajando. Si sales, se pierden solo los dibujos a medias; lo demás sigue guardado. ¿Salir?", Text, MessageBoxButtons.YesNo) != DialogResult.Yes) return; }
        salir = true; Close();
    }
}
