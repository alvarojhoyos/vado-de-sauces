"""Arreglos de montaje de las figuras del creador (25-12-2026). Se aplica UNA vez sobre los PNG recién montados, desde la raíz del repo:
  python3 -I herramientas/arreglos_figuras.py [escala] [boca] [cabeza] [orcos] [tiflin]     sin argumentos, todos. Después, hacer_atlas.py.
escala: los cuadros de caminar de frente y de espaldas salían más grandes que la figura quieta (la cara «se estiraba» al andar).
cabeza: aun así la cara salía alargada: esos cuadros llevan la cabeza de la figura quieta.
orcos:  los peinados tenían tajos (se recortaban orejas de más) y la barba no caía en la boca y el mentón del orco.
tiflin: los peinados tenían huecos alrededor de cuernos y orejas.
boca:   el dibujo de varias mujeres no la trae; se añaden dos píxeles de labio."""
import sys, glob, numpy as np
from PIL import Image

P, G = 'arte/personajes/', 'arte/gestos/'
D = ('frente', 'lado', 'espalda')
CUERPOS = 'mediano enano halfling gnomo orco tiflin draconido elfo semielfo'.split()
A = lambda f: np.array(Image.open(f).convert('RGBA')).astype(int)
S = lambda a, f: Image.fromarray(a.astype(np.uint8)).save(f)
op = lambda a: a[..., 3] > 0
techo = lambda a: np.nonzero(op(a).any(1))[0][0]
suelo = lambda a: np.nonzero(op(a).any(1))[0][-1] + 1

def mover(a, dx, dy):
    o = np.zeros_like(a); H, W = a.shape[:2]
    o[max(0, dy):H + min(0, dy), max(0, dx):W + min(0, dx)] = a[max(0, -dy):H - max(0, dy), max(0, -dx):W - max(0, dx)]
    return o

# ---------- escala ----------
def quitar(coste, desde, hasta, n):
    """Las n líneas de [desde, hasta) más parecidas a su vecina, sin que queden juntas."""
    sal = []
    for i in sorted(range(desde, hasta), key=lambda i: coste[i]):
        if len(sal) < n and all(abs(i - j) > 1 for j in sal): sal.append(i)
    return sal

def escala():
    for g in 'mf':
        for c in CUERPOS:
            for d in ('frente', 'espalda'):
                base = f'{P}maniqui_{g}_{c}_{d}'
                q = A(base + '_0.png'); fs = [f'{base}_a{i}.png' for i in range(8)]; ims = [A(f) for f in fs]
                alto = suelo(q) - techo(q)
                n = int(np.median([suelo(a) - techo(a) for a in ims])) - alto
                if n < 3: continue
                # filas contadas desde la coronilla de cada cuadro, para que todos pierdan las mismas y no bailen
                rec = [np.where(op(a)[..., None], a, 0)[techo(a):techo(a) + alto - 4] for a in ims]
                m = min(len(r) for r in rec)
                coste = sum(np.abs(np.diff(r[:m], axis=0)).sum((1, 2)) for r in rec)
                filas = quitar(coste, 3, 17, n - n // 2) + quitar(coste, 22, m - 4, n // 2)
                col = sum(np.abs(np.diff(r[:18], axis=1)).sum((0, 2)) for r in rec)
                cols = quitar(col, 24, 31, 1) + quitar(col, 33, 40, 1)
                for f, a in zip(fs + [base + '_1.png'], ims + [A(base + '_1.png')]):
                    t, s = techo(a), suelo(a)
                    b = np.delete(a, [t + r for r in filas], 0)
                    b = np.pad(b, ((len(filas), 0), (0, 0), (0, 0)))[:, :, :]
                    b = mover(b, 0, s - suelo(b))
                    izq = np.delete(b[:, :32], [x for x in cols if x < 32], 1); der = np.delete(b[:, 32:], [x - 32 for x in cols if x >= 32], 1)
                    o = np.zeros_like(a); o[:, 32 - izq.shape[1]:32] = izq; o[:, 32:32 + der.shape[1]] = der
                    S(o, f)
                print('escala', g, c, d, n, filas, cols)

# ---------- cabeza ----------
def primera_ropa(a):
    """Primera fila con túnica: hasta ahí solo hay cabeza."""
    r, b = a[..., 0], a[..., 2]
    return np.nonzero((op(a) & (b > r + 25) & (b > 90)).sum(1) >= 4)[0][0]

def cabeza():
    """Al caminar de frente y de espaldas se usa la cabeza de la figura quieta: la de esos cuadros salía alargada."""
    for g in 'mf':
        for c in CUERPOS:
            for d in ('frente', 'espalda'):
                base = f'{P}maniqui_{g}_{c}_{d}'; q = A(base + '_0.png')
                h = q[techo(q):primera_ropa(q)]
                for f in [f'{base}_a{i}.png' for i in range(8)] + [base + '_1.png']:
                    a = A(f); y = primera_ropa(a)
                    assert y >= len(h), f
                    a[:y] = 0; a[y - len(h):y] = h
                    S(a, f)

# ---------- orcos ----------
def casar(h, a, filas=14):
    """(dx, dy) que lleva la cabeza h a la figura a."""
    t = techo(h); hh = h[t:t + filas]; mh = op(hh); mejor = None; H = a.shape[0]; T = techo(a)
    for y in range(T, min(H - filas, T + 34)):
        for x in range(-12, 13):
            s = mover(a, -x, 0)[y:y + filas]; m = mh & op(s)
            if m.sum() < mh.sum() * .6: continue
            e = np.abs(s[..., :3] - hh[..., :3]).sum(2)[m].mean() + 250 * (mh & ~op(s)).sum() / mh.sum()
            if mejor is None or e < mejor[0]: mejor = (e, x, y - t)
    return mejor[1], mejor[2]

def sin_motas(a, menos=7):
    m = op(a).copy()
    while m.any():
        p = [tuple(np.argwhere(m)[0])]; m[p[0]] = False; g = []
        while p:
            y, x = p.pop(); g.append((y, x))
            for j in range(max(0, y - 1), min(m.shape[0], y + 2)):
                for i in range(max(0, x - 1), min(m.shape[1], x + 2)):
                    if m[j, i]: m[j, i] = False; p.append((j, i))
        if len(g) < menos:
            for q in g: a[q] = 0
    return a

# barba: cuánto se mueve respecto a donde cae la cabeza humana, para que el hueco quede en la boca y llegue al mentón del orco
BARBA = {'frente': (0, -3), 'lado': (3, 0), 'espalda': (0, 0)}

def orcos():
    for g in 'mf':
        for d in D:
            h = A(f'{P}maniqui_{g}_mediano_{d}_0.png'); r = A(f'{P}maniqui_{g}_orco_{d}_0.png'); dx, dy = casar(h, r)
            hs = mover(h, dx, dy); top = techo(hs)
            # solo las orejas que sobresalen de la cabeza humana por los lados; de perfil el pelo las tapa
            oreja = op(r) & ~op(hs) & ~(r[..., 2] > r[..., 0] + 25)
            oreja[:top + 7] = False; oreja[top + 17:] = False
            if d == 'lado': oreja[:] = False
            cara = np.zeros(oreja.shape, bool)
            if d == 'frente':   # colmillos (blancos bajo los ojos) y boca quedan a la vista
                t = techo(r); blanco = (r[..., :3].min(2) > 190) & op(r)
                cara[t + 11:t + 14] = blanco[t + 11:t + 14]; cara[t + 13, 30:34] = True
            for f in glob.glob(f'{P}capa_*_{g}_mediano_{d}.png'):
                barba = '_barba_' in f
                a = mover(A(f), dx + (BARBA[d][0] if barba else 0), dy + (BARBA[d][1] if barba else 0))
                a[oreja] = 0
                if barba: a[cara] = 0
                S(sin_motas(a), f.replace('_mediano_', '_orco_'))
            print('orcos', g, d, dx, dy)

# ---------- tiflin ----------
def vecinos(m):
    r = m.copy(); r[1:] |= m[:-1]; r[:-1] |= m[1:]; r[:, 1:] |= m[:, :-1]; r[:, :-1] |= m[:, 1:]; return r

def tiflin():
    """Los peinados del tiflin tenían huecos: al recortar cuernos y orejas se quitaba también el pelo de alrededor.
    Se rehacen desde los del humano y solo se recorta justo donde hay cuerno (u oreja que sobresale de la cabeza)."""
    for g in 'mf':
        for d in D:
            r = A(f'{P}maniqui_{g}_tiflin_{d}_0.png'); hs = A(f'{P}maniqui_{g}_mediano_{d}_0.png'); top = techo(hs)
            claro, oscuro = r[..., :3].max(2), r[..., :3].min(2)
            cuerno = op(r) & (claro - oscuro < 35) & (claro > 30) & (claro < 215)
            cuerno[techo(r) + 14:] = False
            cuerno |= vecinos(cuerno) & op(r) & (claro <= 30)      # su contorno
            oreja = op(r) & ~op(hs) & ~(r[..., 2] > r[..., 0] + 25)
            oreja[:top + 7] = False; oreja[top + 17:] = False
            if d == 'lado': oreja[:] = False
            for f in glob.glob(f'{P}capa_*_{g}_mediano_{d}.png'):
                a = A(f); a[cuerno | oreja] = 0
                S(sin_motas(a), f.replace('_mediano_', '_tiflin_'))
            print('tiflin', g, d)

# ---------- boca de las mujeres ----------
LABIO = (176, 72, 70, 255)

def boca():
    for c in ('mediano', 'elfo', 'semielfo', 'tiflin'):
        for f in glob.glob(f'{P}maniqui_f_{c}_frente_*.png'):
            a = A(f); t = techo(a)
            if c == 'tiflin': t = next(y for y in range(t, t + 20) if op(a)[y, 29:35].all())   # los cuernos no cuentan
            r, gr, b = a[..., 0], a[..., 1], a[..., 2]
            iris = op(a) & (gr > r + 12) & (b < gr + 25)
            iris[:t + 5] = False; iris[t + 17:] = False; iris[:, :24] = False; iris[:, 40:] = False
            if iris.sum() < 2: print('boca: sin ojos', f); continue
            ys, xs = np.nonzero(iris); y = int(round(ys.mean())) + 4; x = int(round((xs.min() + xs.max()) / 2 - .5))
            a[y, x:x + 2] = LABIO; S(a, f)

if __name__ == '__main__':
    for n in sys.argv[1:] or ('escala', 'boca', 'cabeza', 'orcos', 'tiflin'): globals()[n]()
