"""Valida los PNG de arte/_nuevos (o las rutas dadas) sin modificarlos.
Uso: python3 herramientas/validar_arte.py [archivo.png ...]
Reglas: PNG RGBA de 8 bits por canal, alfa solo 0 o 255, sin perfil ICC, tamaño según el tipo."""
import re, sys
from pathlib import Path
from PIL import Image

TAM = {"retrato_": (96, 96), "icono_": (32, 32), "suelo_": (64, 64),
       "rata_": (64, 64), "chupasangre_": (64, 64), "jabali_": (80, 64), "lobo_": (80, 64), "trasgo_": (64, 80), "grukk_": (80, 96)}
PERSONA = re.compile(r"^[a-z0-9]+_(frente|lado|espalda)_[01]\.png$")

def revisar(p):
    fallos = []
    if not re.fullmatch(r"[a-z0-9_]+\.png", p.name):
        fallos.append("nombre: solo minúsculas, números y guion bajo, sin tildes ni espacios")
    with open(p, "rb") as f:
        if f.read(8) != b"\x89PNG\r\n\x1a\n":
            return [f"no es PNG"]
    im = Image.open(p)
    if im.mode != "RGBA":
        fallos.append(f"modo {im.mode}, debe ser RGBA")
    if "icc_profile" in im.info:
        fallos.append("trae perfil de color ICC")
    if im.mode == "RGBA":
        alfas = set(im.getchannel("A").tobytes())
        if alfas - {0, 255}:
            fallos.append(f"alfa con valores intermedios ({len(alfas - {0, 255})} distintos)")
    esperado = next((t for k, t in TAM.items() if p.name.startswith(k)), (64, 80) if PERSONA.match(p.name) else None)
    if esperado and im.size != esperado:
        fallos.append(f"tamaño {im.size[0]}×{im.size[1]}, se esperaba {esperado[0]}×{esperado[1]}")
    return fallos

rutas = [Path(a) for a in sys.argv[1:]] or sorted(Path(__file__).parent.parent.joinpath("arte/_nuevos").glob("*.png"))
for p in rutas:
    f = revisar(p)
    print(("OK    " if not f else "FALLA ") + p.name + ("" if not f else ": " + "; ".join(f)))
