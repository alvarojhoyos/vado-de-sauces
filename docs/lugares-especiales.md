# Lugares especiales: mazmorras y torres (24-12-2026, textos APROBADOS)

Son zonas aparte del sitio donde están, con interior, criaturas, tesoros, peces, saberes y códice propios. La base es `mazmorras.js`; cada lugar es un archivo `lugares/<id>.js` con una sola llamada a `lugar({...})`. Los campos están explicados en la cabecera de `mazmorras.js`. Modelos: `lugares/torre_calma.js` (torre, W2) y `lugares/oncellaves.js` (mazmorra, M10).

**El nivel nunca se enseña antes de entrar.** Solo hay pistas contadas: el cartel de la entrada y los rumores de la comarca.

## Hacer otro

1. Copiar el modelo más parecido a `lugares/<id>.js`. Prefijo propio en los mapas (`tv_`, `ol_`) y ningún nombre interno repetido: `prueba_mazmorras.js` avisa de los materiales repetidos.
2. Añadir el `<script>` detrás de los otros lugares en `index.html` y en `editor-mapas.html`. Tiene que ir antes de `encargos.js`, porque sus sucesos se leen al cargar.
3. Peces en `pesca.js`: un agua nueva en `AGUAS` y en `AGUA_OCULTA` (no sale en el libro hasta pescar allí). Cada agua necesita un pez de nivel de oficio 1.
4. Códice en `codice.js` (`CODICES` y `BOTIN_CODICE`, lo suelta el jefe).
5. Una habilidad `c:"saber"` en `HAB`: se aprende al leer todos los saberes del lugar.
6. Si el jefe queda flojo en grupo, su línea en `ESCALA_JUG` (`index.html`).
7. Pruebas: `node herramientas/prueba_mazmorras.js` y `node herramientas/simular_grupo.js 100 lugares`. Para jugarlo: Admin, pestaña «Mazmorras».

Orientación de dificultad, a su nivel y en solitario: normales 75-95 %, élites 70-80 %, jefes más del 65 % con la clase que peor va.

Los cofres de un lugar nuevo llevan guardián si su mapa está en `GUARDADOS` (`cofres.js`).

## En red y en la partida guardada

| Qué | De quién | Dónde |
|---|---|---|
| Llaves, palancas, puertas y secuencias resueltas | De todos | `E.hist.flags`, `mz_<lugar>_<id>` |
| Jefe vencido y decisión del suceso | De todos | `E.vencidos`, `suc_<id>` |
| Cofres, saberes y pasos a medias | De cada jugador | `E.mazm = {c, s, q}` |

Una partida sin `E.mazm` funciona igual: se crea al usar algo por primera vez.

## Dibujos que faltan

Mientras no estén, cada criatura usa el dibujo de otra (`como`) y los objetos se dibujan por código. Al subir el PNG no hay que tocar código.

- Criaturas (`arte/monstruos/<id>_frente_0.png` y `_1`, como las demás):
  - Torre: `rana_tejado`, `charquero`, `polilla_helada`, `escarchado`, `chispa_suelta`, `veleta_viva`, `cierzo` (jefe).
  - Oncellaves: `topo_candil`, `casco_hueco`, `deudor`, `ascuero`, `yunque_andante`, `llavero` (jefe).
- Peces (`arte/peces/pez_<id>.png`, 96×48, cabeza a la izquierda): `chubasquin`, `bagre_bajante`, `pez_nube`, `ciego_temple`, `barbo_hierro`, `anguila_brasa`.
- Objetos (`arte/objetos/obj_<id>.png`): `veleta` 64×96, `frasco_viento` 64×64, `cama_nieve` (como la cama), `cerradura_once` 128×112, `palanca_fuelle` 64×80.
- Fondos de combate (`arte/fondos/`, 640×360): `fondo_torre_calma.png`, `fondo_oncellaves.png`.
