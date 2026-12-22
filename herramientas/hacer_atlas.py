"""Junta los PNG de arte/lista.js en pocas hojas grandes (arte/hojas/) para que el juego abra con ~6 descargas y no 400.
Uso (desde la raíz del repo): python3 herramientas/hacer_atlas.py
Volver a ejecutarlo cada vez que se añade o cambia un PNG. Si se olvida, el juego carga ese PNG suelto (sigue funcionando).
Las hojas "tarde" (retratos, monstruos, fondos de combate) se descargan después de abrir el juego: solo se usan en charla y combate.
También escribe arte/hojas/archivos_web.txt: los únicos archivos que hay que subir a la web/artefacto (código + hojas).
Los PNG sueltos NO se suben (ya van dentro de las hojas): así el artefacto queda muy lejos de su tope de 512 archivos."""
import json, re
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ARTE = RAIZ / "arte"
HOJAS = ARTE / "hojas"
TARDE = {"retratos", "monstruos", "fondos", "gestos"}  # se buscan al dibujar, así que pueden llegar después
es_tarde = lambda r: r.split("/")[0] in TARDE or bool(re.search(r"^fx/fx_.+_[0-5]\.png$", r))  # fx_<id>_<0-5>: efectos de combate
ANCHO, ALTO = 2048, 2048  # tamaño máximo de hoja (seguro en cualquier navegador)
HUECO = 1  # 1 px transparente entre dibujos
TOPE_WEB = 512  # máximo de archivos del artefacto de Claude


def empaquetar(rutas):
    """Estantes: de más alto a más bajo, de izquierda a derecha. Devuelve [(lienzo, {ruta: [x, y, w, h]})]."""
    ims = sorted(((r, Image.open(ARTE / r).convert("RGBA")) for r in rutas), key=lambda t: (-t[1].height, -t[1].width, t[0]))
    hojas, sitio = [], {}
    x = y = alto_estante = 0
    def nueva():
        hojas.append({})
        return 0, 0, 0
    x, y, alto_estante = nueva()
    for r, im in ims:
        w, h = im.size
        if x + w > ANCHO:
            x, y, alto_estante = 0, y + alto_estante + HUECO, 0
        if y + h > ALTO:
            x, y, alto_estante = nueva()
        hojas[-1][r] = (im, x, y)
        x += w + HUECO
        alto_estante = max(alto_estante, h)
    salida = []
    for h in hojas:
        W = max(x + im.width for im, x, y in h.values())
        H = max(y + im.height for im, x, y in h.values())
        lienzo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        for im, x, y in h.values():
            lienzo.paste(im, (x, y))
        salida.append((lienzo, {r: [x, y, im.width, im.height] for r, (im, x, y) in h.items()}))
    return salida


def rescatar(lista):
    """Un dibujo de la lista que solo está dentro de una hoja (subida por un colaborador) se recorta a su PNG: así no se pierde al rehacerlas."""
    if not (HOJAS / "atlas.js").exists():
        return
    for h in json.loads(re.search(r"ARTE_HOJAS=(\[.*\]);", (HOJAS / "atlas.js").read_text(encoding="utf-8"), re.S)[1]):
        if fuera := sorted(set(h["p"]) - set(lista)):
            print(f"AVISO: estaban en {h['f']} y no en lista.js, dejan de usarse:", fuera)
        for r in set(h["p"]) & set(lista):
            if not (ARTE / r).exists():
                x, y, w, a = h["p"][r]
                (ARTE / r).parent.mkdir(parents=True, exist_ok=True)
                Image.open(ARTE / h["f"]).convert("RGBA").crop((x, y, x + w, y + a)).save(ARTE / r)


def main():
    lista = re.findall(r'"([^"]+\.png)"', (ARTE / "lista.js").read_text(encoding="utf-8"))
    rescatar(lista)
    faltan = [r for r in lista if not (ARTE / r).exists()]
    lista = [r for r in lista if (ARTE / r).exists()]
    HOJAS.mkdir(exist_ok=True)
    for viejo in HOJAS.glob("*.png"):
        viejo.unlink()
    grupos = {"base": [r for r in lista if not es_tarde(r)], "tarde": [r for r in lista if es_tarde(r)]}
    datos = []
    for grupo, rutas in grupos.items():
        for i, (lienzo, partes) in enumerate(empaquetar(rutas)):
            nombre = f"hojas/{grupo}_{i}.png"
            lienzo.save(ARTE / nombre)
            datos.append({"f": nombre, "tarde": grupo == "tarde", "p": partes})
            print(f"{nombre}: {lienzo.width}×{lienzo.height}, {len(partes)} dibujos, {(ARTE / nombre).stat().st_size // 1024} KB")
    js = ("// HECHO POR herramientas/hacer_atlas.py: no editar a mano. Hojas con los PNG de lista.js (ruta: [x, y, ancho, alto]).\n"
          "const ARTE_HOJAS=" + json.dumps(datos, ensure_ascii=False, separators=(",", ":")).replace('{"f"', '\n{"f"') + ";\n")
    (HOJAS / "atlas.js").write_text(js, encoding="utf-8")
    print(f"{len(lista)} dibujos en {len(datos)} hojas.", f"Faltan en arte/: {faltan}" if faltan else "")
    web = sorted(p.name for p in RAIZ.iterdir() if p.is_file() and (p.name == "index.html" or p.suffix == ".js"))
    web += ["arte/lista.js", "arte/gestos.js", "arte/hojas/atlas.js"] + ["arte/" + d["f"] for d in datos]
    (HOJAS / "archivos_web.txt").write_text("\n".join(web) + "\n", encoding="utf-8")
    print(f"Archivos para la web: {len(web)} de {TOPE_WEB} (lista en arte/hojas/archivos_web.txt). Los PNG sueltos no se suben.")


if __name__ == "__main__":
    main()
