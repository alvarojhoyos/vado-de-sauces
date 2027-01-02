"""Pasa los gestos de combate de PixelLab (un GIF, tira o carpeta de PNG por gesto, solo East) a los PNG de 128x96 del juego.
Uso, desde la raíz del repo: python3 -I herramientas/gestos.py <m|f> <cuerpo> east.png tajo=tajo.gif mazazo=mazazo.gif …
  east.png = la figura quieta de lado de ese mismo personaje de PixelLab (la que dio maniqui_<g>_<cuerpo>_lado_0.png).
Escribe arte/gestos/gesto_<g>_<cuerpo>_<gesto>_<n>.png y sus puntos en arte/gestos.js: cabeza, mano del arma y ángulo del arma.
La cabeza se busca comparando con la del maniquí quieto y la mano por el color de la piel; el ángulo sale de ANGULO. Hoja para revisar
a ojo: /tmp/gestos_<g>_<cuerpo>.png (cruz roja = cabeza, línea amarilla = arma). Si algo queda mal, se corrige a mano en arte/gestos.js.
No redibuja nada: escala con vecino más cercano y coloca.
También los deja listos para la web: hoja arte/hojas/gestos_<g>_<cuerpo>.png y sus líneas en arte/hojas/atlas.js y arte/lista.js.
En una copia del prototipo web solo hacen falta esos tres .js (arte/gestos.js incluido) y arte/hojas/base_*.webp, y se suben esos mismos
.js y la hoja nueva, no los PNG sueltos."""
import sys, re, json, os, numpy as np
from PIL import Image, ImageDraw, ImageSequence

AN, AL, PIES, CX = 128, 96, 92, 64   # el sprite normal de 64x80 cae en (32, 16)
# Ángulo del arma (0 arriba, 90 hacia delante) en el inicio, a mitad de la carga, en el golpe y al final
ANGULO = {"tajo": (0, -50, 100, 20), "mazazo": (0, -60, 110, 20), "estocada": (20, 60, 90, 20), "punetazo": (0, 10, 20, 0),
          "patada": (0, 10, 20, 0), "embate": (0, 10, 20, 0), "disparo": (0, 0, 0, 0), "conjuro": (0, -10, 15, 0)}
arr = lambda im: np.asarray(im.convert("RGBA")).astype(np.int16)
caja = lambda a: (np.nonzero((a[..., 3] > 128).any(0))[0], np.nonzero((a[..., 3] > 128).any(1))[0])

def cuadros(r):
    if os.path.isdir(r):
        return [Image.open(f"{r}/{f}").convert("RGBA") for f in sorted((f for f in os.listdir(r) if f.endswith(".png")), key=lambda f: [int(n) for n in re.findall(r"\d+", f)])]
    im = Image.open(r)
    return [f.convert("RGBA").copy() for f in ImageSequence.Iterator(im)]

def poner(im, k, ox, oy):
    c = Image.new("RGBA", (AN, AL)); g = im.resize((round(im.width * k), round(im.height * k)), Image.NEAREST); c.paste(g, (ox, oy), g); return c

def cabeza(a, mo, y0, x0):
    """Desplazamiento de la cabeza del maniquí quieto que mejor encaja en este cuadro, y el error medio por píxel."""
    h, w = mo.shape[:2]; op = mo[..., 3] > 128; mejor = (1e9, 0, 0)
    for dy in range(-24, 41):
        for dx in range(-40, 41):
            y, x = y0 + dy, x0 + dx
            if y < 0 or x < 0 or y + h > AL or x + w > AN: continue
            r = a[y:y + h, x:x + w]; e = np.abs(r[..., :3] - mo[..., :3]).sum(2); e[r[..., 3] <= 128] = 500
            v = e[op].mean() + .05 * (abs(dx) + abs(dy))
            if v < mejor[0]: mejor = (v, dx, dy)
    return mejor[1], mejor[2], mejor[0]

def manos(a, piel, cab):
    """Centros de las manchas de color piel fuera de la cabeza."""
    m = (a[..., 3] > 128) & (np.abs(a[..., None, :3] - piel).sum(3).min(2) < 24); x0, y0, x1, y1 = cab; m[max(0, y0 - 2):y1 + 3, max(0, x0 - 1):x1 + 2] = False
    out = []
    while m.any():
        pila = [tuple(np.argwhere(m)[0])]; m[pila[0]] = False; g = []
        while pila:
            y, x = pila.pop(); g.append((x, y))
            for j in range(max(0, y - 1), min(AL, y + 2)):
                for i in range(max(0, x - 1), min(AN, x + 2)):
                    if m[j, i]: m[j, i] = False; pila.append((j, i))
        if len(g) >= 5: out.append(tuple(np.mean(g, 0).round().astype(int).tolist()))
    return out

RE_HOJAS = re.compile(r"(ARTE_HOJAS=)(\[.*\])(;)", re.S)

def de_hoja(ruta):
    """Un dibujo del juego: su PNG o, si solo está dentro de una hoja, recortado de ella."""
    if os.path.exists(f"arte/{ruta}"): return Image.open(f"arte/{ruta}").convert("RGBA")
    for h in json.loads(RE_HOJAS.search(open("arte/hojas/atlas.js", encoding="utf-8").read())[2]):
        if ruta in h["p"]:
            x, y, w, a = h["p"][ruta]; return Image.open(f"arte/{h['f']}").convert("RGBA").crop((x, y, x + w, y + a))
    sys.exit(f"falta arte/{ruta}: primero hay que subir ese maniquí al juego")

def publicar(pre, hechos):
    """Hoja con todos los gestos del maniquí (los de ahora y los que ya estuvieran) y sus líneas en atlas.js y lista.js."""
    t = open("arte/hojas/atlas.js", encoding="utf-8").read(); H = json.loads(RE_HOJAS.search(t)[2]); mio = re.compile(rf"gestos/gesto_{pre}_([a-z]+)_\d+\.png")
    for r in [r for h in H for r in h["p"] if (m := mio.fullmatch(r)) and m[1] not in hechos]: de_hoja(r).save(f"arte/{r}")
    for h in H: h["p"] = {r: v for r, v in h["p"].items() if not mio.fullmatch(r)}
    L = sorted((r for f in os.listdir("arte/gestos") if mio.fullmatch(r := f"gestos/{f}")), key=lambda r: (mio.fullmatch(r)[1], int(re.findall(r"\d+", r)[-1])))
    f = f"hojas/gestos_{pre}.png"; hoja = Image.new("RGBA", (15 * (AN + 1), (len(L) + 14) // 15 * (AL + 1))); P = {}
    for i, r in enumerate(L): P[r] = [i % 15 * (AN + 1), i // 15 * (AL + 1), AN, AL]; hoja.paste(Image.open(f"arte/{r}"), P[r][:2])
    hoja.save(f"arte/{f}"); H = [h for h in H if h["p"] and h["f"] != f] + [{"f": f, "tarde": True, "p": P}]
    js = json.dumps(H, ensure_ascii=False, separators=(",", ":")).replace('{"f"', '\n{"f"')
    open("arte/hojas/atlas.js", "w", encoding="utf-8").write(RE_HOJAS.sub(lambda m: m[1] + js + m[3], t))
    t = re.sub(rf'^ "gestos/gesto_{pre}_[a-z]+_\d+\.png",?\n', "", open("arte/lista.js", encoding="utf-8").read(), flags=re.M); i = t.rindex('.png"') + 5
    open("arte/lista.js", "w", encoding="utf-8").write(t[:i] + "".join(f',\n "{r}"' for r in L) + "\n];\n")
    print(f"Para subir al prototipo: arte/{f}, arte/hojas/atlas.js, arte/lista.js y arte/gestos.js")

def main(g, c, este, pares):
    pre = f"{g}_{c}"; quieto = Image.new("RGBA", (AN, AL)); quieto.paste(de_hoja(f"personajes/maniqui_{pre}_lado_0.png"), (32, 16))
    q = arr(quieto); qx, qy = caja(q); e = Image.open(este).convert("RGBA"); ex, ey = caja(arr(e))
    k = (qy[-1] - qy[0] + 1) / (ey[-1] - ey[0] + 1); oy = qy[-1] + 1 - round((ey[-1] + 1) * k); ox = round((qx[0] + qx[-1] + 1) / 2 - (ex[0] + ex[-1] + 1) / 2 * k)
    top = qy[0]; hx = np.nonzero((q[top:top + 12, :, 3] > 128).any(0))[0]; x0, x1, y1 = hx[0], hx[-1], top + 15; mo = q[top:y1 + 1, x0:x1 + 1]
    v, n = np.unique(mo[mo[..., 3] > 128][:, :3], axis=0, return_counts=True); n[:] = n if n.max() >= 3 else 3; piel = v[(n >= 3) & (v.max(1) > 90) & (v.min(1) < 225)]  # sin contorno ni blanco de los ojos; vale para cualquier color de piel
    os.makedirs("arte/gestos", exist_ok=True); datos = {}; filas = []
    for ges, ruta in pares:
        assert ges in ANGULO, f"gesto desconocido: {ges}"
        ims = cuadros(ruta); d = [((i.width - e.width) / 2, (i.height - e.height) / 2) for i in ims]
        fr = [poner(i, k, round(ox - dx * k), round(oy - dy * k)) for i, (dx, dy) in zip(ims, d)]
        for viejo in os.listdir("arte/gestos"):
            if re.fullmatch(rf"gesto_{pre}_{ges}_\d+\.png", viejo): os.remove(f"arte/gestos/{viejo}")
        A = [arr(f) for f in fr]; cab = [cabeza(a, mo, top, x0) for a in A]
        ade = [caja(a)[0][-1] for a in A]; golpe = max(1, min(int(np.argmax(ade[1:-1])) + 1, len(A) - 2))  # el cuadro que más se adelanta
        M = [manos(a, piel, (x0 + dx, top + dy, x1 + dx, y1 + dy)) for a, (dx, dy, _) in zip(A, cab)]
        mano = [None] * len(A); mano[golpe] = max(M[golpe], default=(ade[golpe], 60), key=lambda p: p[0])  # la mano adelantada, y desde ahí la más cercana cuadro a cuadro
        for orden in (range(golpe - 1, -1, -1), range(golpe + 1, len(A))):
            ant = mano[golpe]
            for i in orden: ant = mano[i] = min(M[i], default=ant, key=lambda p: (p[0] - ant[0]) ** 2 + (p[1] - ant[1]) ** 2)
        ang = np.interp(range(len(A)), (0, golpe / 2, golpe, len(A) - 1), ANGULO[ges]).round().astype(int).tolist()
        datos[ges] = {"golpe": golpe, "c": [[int(cab[i][0]), int(cab[i][1]), int(mano[i][0]), int(mano[i][1]), ang[i]] for i in range(len(A))]}
        dudas = [i for i in range(len(A)) if cab[i][2] > 90 or not M[i]]
        print(f"{ges}: {len(A)} cuadros, golpe en el {golpe}" + (f", REVISAR a ojo los cuadros {dudas}" if dudas else ""))
        for i, a in enumerate(A):
            xs, ys = caja(a)
            if xs[0] == 0 or xs[-1] == AN - 1 or ys[0] == 0: print(f"  ojo: el cuadro {i} toca el borde del lienzo y puede salir cortado")
            fr[i].save(f"arte/gestos/gesto_{pre}_{ges}_{i}.png")
        fila = Image.new("RGBA", (AN * 2 * len(fr), AL * 2), "#4a6a3a"); D = ImageDraw.Draw(fila)
        for i, f in enumerate(fr):
            b = f.resize((AN * 2, AL * 2), Image.NEAREST); fila.alpha_composite(b, (i * AN * 2, 0)); dx, dy, mx, my, an = datos[ges]["c"][i]
            X, Y = i * AN * 2 + (CX + dx) * 2, (top + dy) * 2; D.line((X - 6, Y, X + 6, Y), "red", 2); D.line((X, Y - 6, X, Y + 6), "red", 2)
            r = np.radians(an); X, Y = i * AN * 2 + mx * 2, my * 2; D.line((X, Y, X + np.sin(r) * 44, Y - np.cos(r) * 44), "yellow", 3)
        filas.append(fila)
    s = open("arte/gestos.js", encoding="utf-8").read(); i = s.index("const GESTOS="); T = json.loads(s[i + 13:].strip().rstrip(";")); T.setdefault(pre, {}).update(datos)
    open("arte/gestos.js", "w", encoding="utf-8").write(s[:i] + "const GESTOS={" + ",".join(f"\n{json.dumps(m)}:" + json.dumps(v, separators=(",", ":")) for m, v in T.items()) + "};\n")
    publicar(pre, datos)
    hoja = Image.new("RGBA", (max(f.width for f in filas), sum(f.height for f in filas)), "#4a6a3a"); y = 0
    for f in filas: hoja.paste(f, (0, y)); y += f.height
    hoja.save(f"/tmp/gestos_{pre}.png"); print(f"escala {k:.3f}. Para revisar: /tmp/gestos_{pre}.png")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3], [p.split("=", 1) for p in sys.argv[4:]])
