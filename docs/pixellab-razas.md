# Creador de personaje con PixelLab: plan completo (razas, barbas y accesorios)

Estado al 18-12-2026. Fase 1 (humanos) está en `docs/pixellab-creador.md` (tarea T82, A).

## Decisiones (Alvaro, 18-12-2026)

- **Un solo cuerpo**: se quita la complexión (delgado, robusto) del creador. Cada raza tiene un cuerpo por género y nada más. Las partidas viejas con otra complexión usan el cuerpo único.
- **Todas las razas** entran en el plan: humano, elfo, semielfo, enano, mediano, gnomo, orco, dracónido y tiflin.
- El trabajo se reparte entre colaboradores: A sigue solo con T82 (humanos).

## Cómo se ahorra

- Las animaciones (caminar y correr, 3 direcciones) se hacen **una vez por cuerpo**: 6 generaciones.
- Cada cara o peinado nuevo es solo el personaje (2 generaciones). Claude pone su cabeza sobre las animaciones del cuerpo base con `herramientas/cambiar_cabeza.py`.
- Elfo y semielfo usan el **cuerpo humano** (las orejas están en la cabeza). El gnomo usa el **cuerpo del mediano**.
- Enano, mediano, orco, tiflin (cola) y dracónido (cola, sin pelo) tienen **cuerpo propio**: 2 + 6 = 8 generaciones por género.

## Alcance por raza (fase 2)

Cara ovalada y 3 peinados (corto, largo, rapado), hombre y mujer. Las otras caras y peinados siguen dibujados por código hasta que Alvaro decida ampliarlos.

| Raza | Cuerpo | Figuras | Generaciones | Tarea |
|---|---|---|---|---|
| Elfo | humano | 6 | 12 | T84 |
| Semielfo | humano | 6 | 12 | T84 |
| Enano | propio | 6 | 8 + 8 + 4 × 2 = 24 | T85 |
| Mediano | propio | 6 | 24 | T85 |
| Gnomo | del mediano | 6 | 12 | T85 |
| Orco | propio | 6 | 24 | T86 |
| Tiflin | propio | 6 | 24 | T86 |
| Dracónido | propio | 2 (sin pelo) | 16 | T86 |
| Barbas y accesorios | prueba | — | unas 4-8 | T87 |

El plan gratis da 40 generaciones al empezar y luego 5 al día (cada colaborador con su propia cuenta). No se paga ningún plan.

## Ajustes de PixelLab (iguales para todas)

New Character: Generation Mode **v3**, Camera View **Low Top-Down**, Sprite Size **64px**, Detail **Highly detailed**, Outline **Default**, Color palette **None**, Paperdoll base **sin marcar**.

Colores de marcador (no cambiarlos: el juego los repinta con los que elige el jugador): pelo y barba **GREEN**, túnica **BLUE**, pantalón **MAGENTA**, cinturón y botas **GRAY**. La piel, las escamas y los cuernos van en su color natural.

Descripción base (cambia lo que está entre corchetes):

```
young adult [RAZA] [man | woman], oval face, [short messy | long loose shoulder-length | shaved buzz cut] GREEN hair, plain BLUE wool tunic, MAGENTA trousers, GRAY leather belt and GRAY boots, no straps, no bag, no weapon, 16-bit RPG
```

Texto de raza:

- Elfo: `elf ... with long pointed elf ears`
- Semielfo: `half-elf ... with slightly pointed ears`
- Enano: `short stocky dwarf` (el hombre con `medium GREEN beard`)
- Mediano: `halfling, short and small, barefoot with big feet` (sin botas: quita `GRAY boots`)
- Gnomo: `gnome, very short, big nose, large ears`
- Orco: `orc, broad shoulders, green-gray skin, small lower tusks`
- Tiflin: `tiefling, red skin, two curved horns, long thin tail`
- Dracónido: `dragonborn, scaly reptile head, bronze scales, no hair, short tail` (sin la parte del pelo)

## Pasos

1. **Cuerpo base primero** (solo en razas con cuerpo propio): hombre con pelo corto. Revisa South, East y North: colores de marcador, sin bolsas ni correas, de lado un solo ojo. Anima Walking y Running en South, East y North (6 generaciones). Entrégalo y espera el visto bueno de Claude antes de seguir, por si hay que cambiar algo.
2. Mujer base de esa raza, igual (8 generaciones).
3. Las demás figuras: solo el personaje (2 generaciones). Que el cuerpo y la ropa se parezcan a su base, porque usará sus animaciones.

## Entrega

Una carpeta por figura con nombre `<m|f>_<raza>_ovalado_<pelo>` (por ejemplo `f_orco_ovalado_largo`). Dentro, el ZIP del personaje y, solo en las bases, los 6 GIF sin cambiarles el nombre. Se le pasan a Alvaro.

## Barbas y accesorios (T87, primero una prueba)

- **Barba** (corta y larga, solo hombres): se generan dos versiones del hombre humano base con barba `short GREEN beard` / `long GREEN beard`, mejor con la herramienta de editar o inpaint de PixelLab sobre el mismo personaje para que lo demás no cambie. Claude recorta la barba (los píxeles verdes bajo los ojos) y la pega sobre cualquier cabeza de hombre en cada cuadro. Así sirve para todas las caras, peinados y razas con barba, sin generar una figura por combinación.
- **Accesorios de cabeza** (PROPUESTO, lo decide Alvaro): casco, capucha, sombrero, cinta o diadema. Igual que la barba: una edición sobre el personaje base y Claude la pega como capa sobre la cabeza.
- **Accesorios de cuerpo** (capa, armaduras): se mueven con el cuerpo, así que cada uno necesitaría sus animaciones (8 generaciones por género). Se dejan para más adelante; mientras, el arma y el escudo se dibujan por código sobre la figura.

## Para Claude: integración

- Nombre de archivo: `pj_<m|f>_<hueco>_<rostro>_<pelo>_<frente|lado|espalda>_<0|1|a0-a7|c0-c7>.png`. El hueco es `mediano` en humanos y la raza en las demás; la raza mediano usa `halfling`.
- Bases: `herramientas/pixellab.py` con la altura de la raza (media 71; enano, mediano y gnomo más bajos, a decidir al integrar). Resto: `cambiar_cabeza.py` sobre los GIF de su base y luego `pixellab.py`.
- Después: líneas en `arte/lista.js`, `herramientas/hacer_atlas.py`, `herramientas/validar_arte.py`, PR.
- Código pendiente: pintar la barba como capa (hoy, con barba, la figura vuelve al dibujo por código) y tener en cuenta el color de escamas o cuernos si hace falta.
