"""Consulta el código del juego con graphify, sin leer archivos enteros.

Uso, desde la raíz del repo:
  python3 herramientas/grafo.py "guardar"             busca funciones y sus relaciones
  python3 herramientas/grafo.py explica "guardar()"   quién llama a una función y a quién llama ella

index.html lleva incrustado el código que de verdad se ejecuta y graphify no lo ve, así que aquí se
le pasa como un .js con las mismas líneas. juego.js y motor.js sueltos (copias viejas) se dejan fuera.
El grafo se guarda en la carpeta temporal y se rehace solo si el código cambia. No gasta tokens.
"""
import hashlib, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

VERSION = "0.9.91"
RAIZ = Path(__file__).resolve().parent.parent
FUERA = {"juego.js", "motor.js"}
INCRUSTADO = "index_html.js"


def incrustado(html):
    """Solo el código de los <script> sin src; lo demás queda en blanco para no mover las líneas."""
    salida, dentro = [], False
    for linea in html.split("\n"):
        if not dentro:
            m = re.match(r"\s*<script>(.*)", linea)
            if not m:
                salida.append("")
                continue
            dentro, linea = True, m.group(1)
        if "</script>" in linea:
            dentro, linea = False, linea.split("</script>")[0]
        salida.append("" if "base64," in linea else linea)
    return "\n".join(salida)


def graphify():
    if shutil.which("graphify"):
        return ["graphify"]
    if shutil.which("uvx"):
        return ["uvx", "--from", f"graphifyy=={VERSION}", "graphify"]
    sys.exit(f"Falta graphify: pip install graphifyy=={VERSION}")


def lanzar(args, carpeta):
    r = subprocess.run(graphify() + args, cwd=carpeta, capture_output=True, text=True, encoding="utf-8",
                       errors="replace", env={**os.environ, "PYTHONUTF8": "1"})
    return r.returncode, r.stdout + (r.stderr if r.returncode else "")


def preparar():
    fuentes = {f.name: f.read_text(encoding="utf-8") for f in sorted(RAIZ.glob("*.js")) if f.name not in FUERA}
    fuentes[INCRUSTADO] = incrustado((RAIZ / "index.html").read_text(encoding="utf-8"))
    huella = hashlib.sha256("\0".join(k + "\0" + v for k, v in fuentes.items()).encode()).hexdigest()[:16]
    carpeta = Path(tempfile.gettempdir()) / f"vado-grafo-{huella}"
    if not (carpeta / "listo").exists():
        carpeta.mkdir(exist_ok=True)
        for nombre, texto in fuentes.items():
            (carpeta / nombre).write_text(texto, encoding="utf-8", newline="\n")
        codigo, salida = lanzar(["update", "."], carpeta)
        if codigo or not (carpeta / "graphify-out" / "graph.json").exists():
            sys.exit("No se pudo crear el grafo:\n" + salida[-1500:])
        (carpeta / "listo").touch()
    return carpeta


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    orden = ["explain", " ".join(args[1:])] if args[0] == "explica" and args[1:] else \
            ["query", " ".join(args), "--budget", "1000"]
    codigo, salida = lanzar(orden, preparar())
    print(re.sub(r" community=[^\]\n]*", "", salida).replace(INCRUSTADO, "index.html").strip())
    sys.exit(codigo)


if __name__ == "__main__":
    main()
