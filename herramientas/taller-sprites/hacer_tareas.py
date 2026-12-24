"""Convierte los prompts.json de las dos páginas en tareas.json, lo que lee TallerSprites.exe.
Uso: python3 hacer_tareas.py <carpeta arte-guia> <carpeta del programa> [persona]
Con persona (F, D…) lleva solo lo suyo, para darle a esa persona su propia copia del programa.
Antes, poner al día tanda5-aldeas/generador/subido.txt (rutas del arte/lista.js del prototipo)."""
import json, re, shutil, sys
from pathlib import Path

GUIA, SAL = Path(sys.argv[1]), Path(sys.argv[2])
QUIEN = sys.argv[3] if len(sys.argv) > 3 else None
sub = set(l.strip() for l in (GUIA / "tanda5-aldeas/generador/subido.txt").read_text().splitlines())
PRUEBA = ["obj_pino_albanieve", "liebre_cornuda_lado_0", "retrato_sigrid_34_neutral"]


def n(rx, s, por=None):
    m = re.search(rx, s)
    return tuple(int(v) for v in m.groups()) if m else por


def receta(x, tanda):
    t, p, tam, q = x.get("tipo"), x["p"], x["tam"], len(x["arch"])
    if tanda == 6:
        return dict(m="celdas", filas=[3, 3])
    if t == "suelos":
        return dict(m="suelos", filas=[3, q - 3] if q > 3 else [q])
    if "redúcelo a EXACTAMENTE 320×180" in p:
        return dict(m="fondo", w=320, h=180)
    if t == "edificios":
        w, h = n(r"redúcelo a EXACTAMENTE (\d+)×(\d+)", p)
        return dict(m="edificio", filas=[1], w=w, h=h)
    if t == "vecinos" and q == 1:
        return dict(m="retrato", filas=[1])
    if t == "vecinos" and q == 4:
        return dict(m="expresiones", filas=[2, 2])
    if t in ("vecinos", "animales") and q == 6:
        m = re.search(r"EXACTAMENTE (\d+) píxeles de arte de alto|mide (\d+) píxeles de arte de alto en las seis", p)
        alto = int(m.group(1) or m.group(2))
        cx, by = n(r"centrada en x=(\d+) y (?:la fila más baja de los pies|con la fila más baja) en y=(\d+)", p)
        return dict(m="figuras", filas=[3, 3], h=alto, cx=cx, by=by, cabeza=t == "vecinos")
    if t == "criaturas":
        w, h = n(r"como mucho (\d+) píxeles de arte de ancho y (\d+) de alto", p)
        cx, by = n(r"centrada en x=(\d+) y con la fila más baja en y=(\d+)", p)
        return dict(m="figuras", filas=[q], w=w, h=h, cx=cx, by=by, cabeza=False)
    if tam[0] == [32, 32] and "/iconos/" in x["arch"][0]:
        return dict(m="centradas", filas=[4, q - 4] if q > 4 else [q], w=28, h=28)
    if "/peces/" in x["arch"][0]:
        w, h = n(r"como mucho (\d+)×(\d+) píxeles de arte", p, (90, 42))
        largos = [int(v) for v in re.findall(r"Largo (\d+) píxeles de arte", p)]
        assert len(largos) in (0, q), x["t"]
        return dict(m="centradas", filas=[3, q - 3] if q > 3 else [q], w=w, h=h, **(dict(anchos=largos) if largos else {}))
    med = [(int(a), int(b)) for a, b in re.findall(r"Mide (\d+)×(\d+) píxeles de arte", p)]
    assert len(med) == q, x["t"]
    filas = [len(f.split(",")) for f in re.findall(r"fila \d+: ([^;)]+)", p.split("Tamaño, muy")[0])] or [q]
    assert sum(filas) == q, (x["t"], filas)
    return dict(m="piezas", filas=filas, medidas=med)


grupos, ids = [], set()
for tanda, f in ((5, GUIA / "tanda5-aldeas/generador/prompts.json"), (6, GUIA / "tanda6-habilidades/prompts.json")):
    for g in json.loads(f.read_text()):
        quien = g.get("quien") or ""
        ts = []
        for x in g["m"]:
            i = Path(x["arch"][0]).stem
            assert i not in ids, i
            ids.add(i)
            cuerpo = x["p"].split("\n\nEn este pedido SÍ usa Python")[0]
            assert len(cuerpo) < len(x["p"]), x["t"]
            z = re.search(r"ZIP llamado ([\w-]+)\.zip", x["p"])
            ts.append(dict(id=i, t=x["t"], paquete=z.group(1) if z else i, adj=[a.split(" (")[0] for a in x["adj"]],
                           arch=x["arch"], tam=x["tam"], ya=all(a[5:] in sub for a in x["arch"]), r=receta(x, tanda), p=cuerpo))
        nombre = ("Efectos: " if tanda == 6 else "") + g["n"]
        grupos.append(dict(id=g["id"], n=nombre, quien="" if quien == "todos" else quien, tanda=tanda, tareas=ts))
grupos.sort(key=lambda g: ["albanieve", "faltantes"].index(g["id"]) if g["id"] in ("albanieve", "faltantes") else 9)
if QUIEN:
    grupos = [dict(g, quien="") for g in grupos if g["quien"] == QUIEN]
    PRUEBA = [t["id"] for g in grupos[1:4] for t in g["tareas"][:1]]
    ids = {t["id"] for g in grupos for t in g["tareas"]}
else:  # los efectos de habilidades los hacen D y F, cada uno con su copia (Alvaro, 23-12)
    grupos = [g for g in grupos if g["tanda"] == 5]
assert all(p in ids for p in PRUEBA)
SAL.mkdir(parents=True, exist_ok=True)
(SAL / "referencias").mkdir(exist_ok=True)
for r in ("referencia-estilo", "referencia-monstruos", "referencia-objetos-casas"):
    shutil.copy(GUIA / f"tanda5-aldeas/{r}.png", SAL / "referencias")
(SAL / "tareas.json").write_text(json.dumps(dict(prueba=PRUEBA, grupos=grupos), ensure_ascii=False))
fal = {a for g in grupos for t in g["tareas"] if not t["ya"] for a in t["adj"] if a.startswith("retrato_")
       if any(f"arte/retratos/{a}" in u["arch"] and u["ya"] for h in grupos for u in h["tareas"])}
print(len(ids), "tareas;", sum(t["ya"] for g in grupos for t in g["tareas"]), "ya subidas; neutrales que habría que traer:", sorted(fal))
