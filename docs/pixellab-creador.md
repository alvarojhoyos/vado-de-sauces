# Creador de personaje con PixelLab (fase 1: humanos)

Estado al 18-12-2026: hecha 1 de 12 combinaciones (hombre, cara ovalada, pelo corto), ya animada. Se puede ver en el creador del prototipo.

## Qué hay que hacer

Crear en PixelLab (plan gratis, sin pagar) un personaje por combinación y entregar sus archivos. Faltan 11:

| # | Carpeta | Género | Cara | Pelo |
|---|---|---|---|---|
| 1 | m_ovalado_largo | hombre | ovalada | largo |
| 2 | m_ovalado_rapado | hombre | ovalada | rapado |
| 3 | m_cuadrado_corto | hombre | cuadrada | corto |
| 4 | m_cuadrado_largo | hombre | cuadrada | largo |
| 5 | m_cuadrado_rapado | hombre | cuadrada | rapado |
| 6 | f_ovalado_corto | mujer | ovalada | corto |
| 7 | f_ovalado_largo | mujer | ovalada | largo |
| 8 | f_ovalado_rapado | mujer | ovalada | rapado |
| 9 | f_cuadrado_corto | mujer | cuadrada | corto |
| 10 | f_cuadrado_largo | mujer | cuadrada | largo |
| 11 | f_cuadrado_rapado | mujer | cuadrada | rapado |

Haz primero los hombres (1-5), luego la carpeta 6 (la mujer base, con animaciones) y después el resto de mujeres.

## Paso 1: crear el personaje (2 generaciones)

En PixelLab: New Character, con estos ajustes:

- Generation Mode: **v3**
- Camera View: **Low Top-Down**
- Sprite Size: **64px** (ancho 64 y alto 64)
- Detail: **Highly detailed**. Outline: **Default**. Color palette: **None**
- Paperdoll base: **sin marcar**

En Character Description, copia este texto y cambia solo lo que está entre corchetes:

```
young adult [man | woman], [oval | square] face, [short messy | long loose shoulder-length | shaved buzz cut] GREEN hair, plain BLUE wool tunic, MAGENTA trousers, GRAY leather belt and GRAY boots, no straps, no bag, no weapon, 16-bit RPG
```

Ejemplo para la carpeta 4: `young adult man, square face, long loose shoulder-length GREEN hair, plain BLUE wool tunic, MAGENTA trousers, GRAY leather belt and GRAY boots, no straps, no bag, no weapon, 16-bit RPG`

Los colores raros son a propósito: son colores de marcador que el juego cambia por los que elija el jugador. No los cambies.

## Paso 2: revisar antes de animar

Mira las direcciones South, East y North. Si algo de esto falla, genera el personaje otra vez:

- Pelo verde, túnica azul, pantalón magenta, cinturón y botas grises, piel de color piel.
- Sin otras piezas grandes de otro color (bolsas, capas, correas rojas o marrones).
- De lado (East) se ve un solo ojo.
- El cuerpo y la ropa se parecen al personaje base de su género (misma túnica, cinturón y botas, misma postura), porque se usarán sus animaciones.
- Cara y peinado como pide la fila (ovalada o cuadrada; corto, largo o rapado).

## Paso 3: animar (6 generaciones), SOLO en la carpeta 6 (f_ovalado_corto)

Las animaciones se hacen una sola vez por cuerpo. El hombre ya está animado, y la mujer de la carpeta 6 será la base de todas las mujeres. Claude pone la cabeza de cada personaje nuevo sobre las animaciones de su base, así que en las demás carpetas te saltas este paso y no gastas esas 6 generaciones.

En el personaje de la carpeta 6, Free motion:

1. Busca **Walking** y pulsa Generate en **South**, luego en **East** y luego en **North**.
2. Busca **Running** y haz lo mismo en **South**, **East** y **North**.

West no hace falta: el juego lo saca en espejo de East.

## Paso 4: exportar y entregar

1. Descarga el **ZIP** del personaje (trae las rotaciones).
2. Solo en la carpeta 6: descarga también los **6 GIF** (walking south, east y north, y running south, east y north). No les cambies el nombre, porque el nombre dice qué animación y qué dirección es.
3. Pon el ZIP (y en la carpeta 6, los GIF) en una carpeta con el nombre de la tabla, por ejemplo `m_cuadrado_largo`, y pásasela a Alvaro.

Puedes entregar cada combinación cuando la termines, sin esperar a las demás.

## Generaciones

Cada combinación cuesta 2 (solo el personaje). La carpeta 6 cuesta 8, porque lleva también las animaciones. En total son unas 28, más lo que repitas, así que caben casi enteras en las 40 que da el plan gratis al empezar (luego da 5 al día). No pagues ningún plan.

## Cómo se comprueba

Cuando Claude lo integre, en el prototipo:

- En el creador, al elegir la combinación, se ve la figura de PixelLab en las 4 direcciones y con los colores elegidos.
- En el juego camina con 8 cuadros y corre con Shift.
- Con arma o escudo, la figura no desaparece.

## Para Claude: integración

- Combinaciones sin GIF: `python3 -I herramientas/cambiar_cabeza.py` con las rotaciones de la base (hombre: ovalado_corto; mujer: f_ovalado_corto) y los GIF de la base. Sale un PNG animado por GIF con la cabeza nueva. Revisar a ojo las melenas, porque el pelo que baja de la fila 21 no se copia.
- Descomprimir el ZIP. Escribir un config.json con prefijo `pj_<m|f>_mediano_<cara>_<pelo>`, salida `arte/personajes`, alto 71 y los GIF de walking (clave "a") y running (clave "c") por dirección: frente = south, lado = east, espalda = north.
- Ejecutar `python3 -I herramientas/pixellab.py config.json` y añadir los PNG nuevos a `arte/lista.js`.
- Si el juego carga el arte desde hojas (`arte/hojas/`), rehacerlas con `herramientas/hacer_atlas.py`.
- Validar con `python3 -I herramientas/validar_arte.py`, probar en el navegador y abrir un PR. No tocar index.html.
