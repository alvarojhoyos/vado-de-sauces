"""Junta los PNG de arte/lista.js en pocas hojas grandes (arte/hojas/) para que el juego abra con ~6 descargas y no 400.
Uso (desde la raíz del repo): python3 herramientas/hacer_atlas.py
Volver a ejecutarlo cada vez que se añade o cambia un PNG. Si se olvida, el juego carga ese PNG suelto (sigue funcionando).
Las hojas "tarde" (retratos, monstruos, fondos de combate) se descargan después de abrir el juego: solo se usan en charla y combate.
También escribe arte/hojas/archivos_web.txt: los únicos archivos que hay que subir a la web/artefacto (código + hojas).
Los PNG sueltos NO se suben (ya van dentro de las hojas): así el artefacto queda muy lejos de su tope de 512 archivos."""
import hashlib, json, re
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ARTE = RAIZ / "arte"
HOJAS = ARTE / "hojas"
TARDE = {"retratos", "monstruos", "fondos", "gestos"}  # se buscan al dibujar, así que pueden llegar después
es_tarde = lambda r: r.split("/")[0] in TARDE or bool(re.search(r"^fx/fx_.+_[0-5]\.png$", r))  # fx_<id>_<0-5>: efectos de combate
es_fino = lambda r: r.endswith("_hd.png")  # dibujos finos (herramientas/dibujo_fino.py): hojas aparte, las últimas en bajar; mientras, se ve el normal
ANCHO, ALTO = 2048, 1024  # tamaño máximo de hoja: al recortar un dibujo se abre su hoja entera, así que no conviene más grande
HUECO = 1  # 1 px transparente entre dibujos
TOPE_WEB = 512  # máximo de archivos del artefacto de Claude


def guardar_hoja(lienzo, nombre):
    """WebP sin pérdida: los mismos píxeles que en PNG con una cuarta parte menos de peso. El color de lo transparente se pone a cero."""
    limpio = Image.new("RGBA", lienzo.size, (0, 0, 0, 0))
    limpio.paste(lienzo, (0, 0), lienzo.getchannel("A").point(lambda a: 255 if a else 0))
    limpio.save(ARTE / nombre, "WEBP", lossless=True, quality=100, method=4, exact=False)


def empaquetar(rutas):
    """Estantes: carpeta a carpeta (lo que se usa junto va junto), de más alto a más bajo y de izquierda a derecha. Devuelve [(lienzo, {ruta: [x, y, w, h]})]."""
    ims = sorted(((r, Image.open(ARTE / r).convert("RGBA")) for r in rutas), key=lambda t: (t[0].split("/")[0], -t[1].height, -t[1].width, t[0]))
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


def cuerpos():
    """Hojas en rejilla de los cuerpos del creador, con el mismo orden que CUERPOS_PJ en externos.js. Devuelve los dibujos que llevan y los nombres de las hojas."""
    dentro, nombres = set(), []
    N = [str(n) for n in range(8)]; D = ["frente", "lado", "espalda"]
    for i, g in enumerate(json.loads(re.search(r"CUERPOS_PJ=(\[.*?\]);", (RAIZ / "externos.js").read_text(encoding="utf-8"))[1]), 1):
        pj, ge = [], []
        for c in g.split():
            pj += [f"personajes/maniqui_{c}_{d}_{f}.png" for d in D for f in ["0", "1"] + ["a" + n for n in N] + ["c" + n for n in N]]
            if not c.endswith("draconido"):
                capas = ["pelo_" + p for p in "corto largo melena coleta trenza mono rizado flequillo cresta".split()] + (["barba_corta", "barba_larga"] if c[0] == "m" else [])
                pj += [f"personajes/capa_{k}_{c}_{d}.png" for k in capas for d in D]
            ge += [f"gestos/gesto_{c}_{m}_{n}.png" for m in "tajo mazazo estocada punetazo patada embate disparo conjuro".split() for n in N]
        for nombre, rutas, n, w, h in ((f"hojas/pj_{i}.webp", pj, 32, 64, 80), (f"hojas/gestos_pj_{i}.webp", ge, 16, 128, 96)):
            hoja = Image.new("RGBA", (n * w, (len(rutas) + n - 1) // n * h))
            for j, r in enumerate(rutas):
                hoja.paste(Image.open(ARTE / r).convert("RGBA"), (j % n * w, j // n * h))
            guardar_hoja(hoja, nombre)
            print(f"{nombre}: {hoja.width}×{hoja.height}, {len(rutas)} dibujos, {(ARTE / nombre).stat().st_size // 1024} KB")
            dentro |= set(rutas); nombres.append(nombre)
    return dentro, nombres


def retirar_viejos(finos):
    """Quita (archivo y línea de lista.js) los dibujos finos cuyo PNG normal ya es otro: si no, el juego enseñaría el viejo.
    Con la huella que pone dibujo_fino.py se sabe seguro; sin ella (llegó en una hoja del Taller), por el parecido."""
    viejos = []
    for r in finos:
        n = Image.open(ARTE / r.replace("_hd.png", ".png")).convert("RGBA"); im = Image.open(ARTE / r); marca = im.info.get("normal")
        if marca:
            if marca != hashlib.md5(n.tobytes()).hexdigest(): viejos.append(r)
            continue
        f = im.convert("RGBA").resize(n.size, Image.BOX); u = y = dif = 0
        for p, q in zip(n.getdata(), f.getdata()):
            a, b = p[3] > 127, q[3] > 127; u += a or b
            if a and b: y += 1; dif += sum(abs(p[i] - q[i]) for i in range(3)) / 3
        if y < u * 0.8 or dif > y * 40: viejos.append(r)
    if viejos:
        t = (ARTE / "lista.js").read_text(encoding="utf-8")
        for r in viejos:
            (ARTE / r).unlink(); t = re.sub(r'[ \t]*"' + re.escape(r) + r'",?\n?', "", t)
        (ARTE / "lista.js").write_text(t, encoding="utf-8")
        print("AVISO: cambió su PNG normal, se retira el dibujo fino (rehazlo con dibujo_fino.py):", viejos)
    return viejos


def main():
    lista = re.findall(r'"([^"]+\.png)"', (ARTE / "lista.js").read_text(encoding="utf-8"))
    rescatar(lista)
    faltan = [r for r in lista if not (ARTE / r).exists()]
    lista = [r for r in lista if (ARTE / r).exists()]
    viejos = retirar_viejos([r for r in lista if es_fino(r)])
    lista = [r for r in lista if r not in viejos]
    HOJAS.mkdir(exist_ok=True)
    for viejo in [*HOJAS.glob("*.png"), *HOJAS.glob("*.webp")]:
        viejo.unlink()
    dentro, hojas_pj = cuerpos()
    lista = [r for r in lista if r not in dentro]
    grupos = {"base": [r for r in lista if not es_tarde(r) and not es_fino(r)], "tarde": [r for r in lista if es_tarde(r) and not es_fino(r)], "fino": [r for r in lista if es_fino(r)]}
    datos = []
    for grupo, rutas in grupos.items():
        for i, (lienzo, partes) in enumerate(empaquetar(rutas)):
            nombre = f"hojas/{grupo}_{i}.webp"
            guardar_hoja(lienzo, nombre)
            datos.append({"f": nombre, "tarde": grupo != "base", "p": partes})
            print(f"{nombre}: {lienzo.width}×{lienzo.height}, {len(partes)} dibujos, {(ARTE / nombre).stat().st_size // 1024} KB")
    js = ("// HECHO POR herramientas/hacer_atlas.py: no editar a mano. Hojas con los PNG de lista.js (ruta: [x, y, ancho, alto]).\n"
          "const ARTE_HOJAS=" + json.dumps(datos, ensure_ascii=False, separators=(",", ":")).replace('{"f"', '\n{"f"') + ";\n")
    (HOJAS / "atlas.js").write_text(js, encoding="utf-8")
    print(f"{len(lista)} dibujos en {len(datos)} hojas.", f"Faltan en arte/: {faltan}" if faltan else "")
    web = sorted(p.name for p in RAIZ.iterdir() if p.is_file() and (p.name == "index.html" or p.suffix == ".js"))
    web += ["arte/lista.js", "arte/gestos.js", "arte/hojas/atlas.js"] + ["arte/" + d["f"] for d in datos] + ["arte/" + n for n in hojas_pj]
    (HOJAS / "archivos_web.txt").write_text("\n".join(web) + "\n", encoding="utf-8")
    print(f"Archivos para la web: {len(web)} de {TOPE_WEB} (lista en arte/hojas/archivos_web.txt). Los PNG sueltos no se suben.")


if __name__ == "__main__":
    main()
