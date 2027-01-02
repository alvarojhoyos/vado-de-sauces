# Rendimiento: cómo carga el juego y cómo mantenerlo ligero

Revisión del 1 de enero de 2027, sobre la 0.7.1. Léelo antes de tocar la carga del arte, el pintado de los mapas o el bucle de dibujo.

## Medidas

Mismo equipo, Chromium sin tarjeta gráfica, ventana de 1920 × 1080. En el PC de un jugador los números serán otros; sirven para comparar versiones entre sí.

| | 0.7.1 | Ahora |
|---|---|---|
| Memoria en el título | 1500 MB | 431 MB |
| Memoria tras cuatro mapas | 2156 MB | 933 MB |
| Memoria en combate | 2186 MB | 972 MB |
| Tiempo hasta poder jugar | 2,2 s | 1,4 s |
| Se descarga para abrir | 92 MB | 35 MB |
| Preparar un exterior pintado (Bosque Hondaverde) | 1269 ms | 3 ms |
| Preparar una plaza sin pintura (Hornalba) | 2414 ms | 707 ms |
| Código por cuadro en el bosque | 19 % de un núcleo | 4 % |
| Archivos que empaqueta la versión de Windows | 154 MB | 131 MB |

Los 60 cuadros por segundo ya se alcanzaban antes y se mantienen. Los 173 mapas se compararon píxel a píxel con la versión anterior: son idénticos. Falta medirlo en Windows.

Para medir:

```bash
node herramientas/medir_rendimiento.js                     # esta copia
git worktree add /tmp/base origin/main                     # otra versión, para comparar
node herramientas/medir_rendimiento.js /tmp/base
git worktree remove /tmp/base
```

Presupuesto para no retroceder: 500 MB en el título, 1,1 GB jugando, 150 ms para preparar un mapa con pintura y 10 % de un núcleo para el código en cualquier mapa. Si un cambio se pasa, busca la causa antes de fusionarlo.

## Cómo funciona

**Hojas de dibujos.** `hacer_atlas.py` junta los PNG en hojas WebP sin pérdida: los píxeles son los mismos y pesan un 30 % menos. Las hojas miden como mucho 2048 × 1024 y van carpeta a carpeta, porque para recortar un dibujo el navegador abre su hoja entera. Las hojas PNG que traigan los paquetes del Taller o los colaboradores siguen valiendo.

**Dibujos normales (`ARTE`, en `externos.js`).** No se recortan al llegar la hoja, sino la primera vez que alguien lee `ARTE[nombre]`, junto con los demás cuadros de su animación.

- Para saber si un dibujo existe: `nombre in ARTE`. Así no se recorta.
- No recorras `ARTE` leyendo los valores (`Object.values`, `for … ARTE[k]`): cargaría todo en memoria. Recorre solo los nombres.

**Dibujos finos (`_hd`).** No están en `ARTE`. `im.hd` lo pide la primera vez y mientras llega se ve el normal. Se guardan los últimos usados hasta `TOPE_FINO`.

- Algo que se pinta en cada cuadro no tiene que hacer nada: usa `pintaFino` y el fino aparece solo.
- Algo que se pinta una sola vez (un retrato en una ventana) debe repetir el pintado con `esperaFino(nombre).then(…)` o `lienzo.esperaFino()`.
- `ARTE_FINO` carga todos los finos a la vez. Solo es para el revisor de estética; el juego no debe leerlo.

**Pinturas de los mapas (`arte/mapas/*.jpg`).** Se descargan al acercarse y se abren al entrar. Si una falla, queda en `SIN_PINTURA` y el mapa se dibuja por código.

**Mapas (`pintarMapa`, en `juego.js`).**

- Hay un solo fondo por mapa (`m.fondos[0]`). El agua que se mueve va aparte, en `m.olas`, y solo ocupa el rectángulo que cambia.
- `m.clave` reconoce que el suelo es el mismo y lo reutiliza. Si algo nuevo cambia el suelo, tiene que cambiar también lo que entra en esa clave.
- Se guardan los últimos mapas hasta 25 millones de píxeles, no un número fijo.
- Árboles, pinos, sauces y casas que tienen PNG ya no se dibujan antes por código. Si cambias el tamaño de uno por código, comprueba que su PNG sigue cayendo en el mismo sitio.

**Cada cuadro (`dibujar` y `ambiente.js`).** Lo que queda fuera de la pantalla no se pinta, y tampoco el mapa cuando lo tapan el título, una escena o la carga. El viento mueve los árboles por tiras; las que se desplazan lo mismo se pintan juntas.

## Reglas para lo que se añada

1. Arte nuevo: PNG en su carpeta, línea en `lista.js` y `hacer_atlas.py` (unos tres minutos). Hazlo una vez por tanda: cada vez que se rehacen las hojas, el repositorio crece unos 60 MB para siempre.
2. No crees lienzos, degradados ni listas grandes dentro de `dibujar`. Prepáralos antes y guárdalos.
3. Una memoria de cosas ya hechas siempre lleva tope.
4. Una ventana animada debe parar su bucle al cerrarse.
5. No cargues al abrir el juego nada que solo se use más tarde.

## Qué conviene hacer después

Por orden de provecho:

1. **Probar en Windows con la próxima versión**: memoria en el Administrador de tareas, entrada a una aldea y un combate largo. Es lo único que no se pudo medir aquí.
2. **Pintar las aldeas y los exteriores que aún se hacen por código.** Los que tienen pintura entran en unos 20 ms; los demás tardan entre 0,7 y 2,7 s en este equipo (los peores: Lago Alto, Vega y Camino Real). Si no se van a pintar, la alternativa es preparar el mapa vecino en los ratos libres.
3. **Encoger los JPG de los mapas sin tocar un píxel.** Una muestra con `mozjpeg-lossless-optimization` (gratis, de PyPI) bajó un 10 %, unos 6 MB. No se hizo porque reescribirlos todos suma 58 MB al repositorio. Aplícalo a cada mapa cuando haya que cambiarlo por otro motivo.
4. **Sacar las hojas de la historia del repositorio.** La carpeta `.git` ocupa unos 670 MB, casi todo hojas antiguas. Se podrían generar al compilar en vez de guardarlas; exige cambiar la compilación de Windows y cómo se sube al prototipo.
5. **Partir `juego.js`.** No afecta a la velocidad, sí al riesgo de cada cambio. Lo más separable son las ventanas (tienda, bolsa, perfil).

## Qué se quitó y qué se dejó

Se quitaron funciones, tablas y paletas que nadie leía, la paleta vieja del creador y `herramientas/manos-taller/` (6 MB de un encargo ya terminado; sigue en la historia, en el commit d52b61d).

Parece que sobra, pero no:

- **Unos 465 dibujos de criaturas, peces y animales**, 12 fondos y los objetos de lugares sin abrir (bocas del Serena, delta, espigal, torre del este, Vadopartido, abadía, cantil, castañar, cuevas de la sierra, Dedo Largo, Salvación, Valdeaspas, catacumbas). Son arte ya hecho para contenido previsto. Pesan 4,4 MB y ya no ocupan memoria si no se usan.
- **El dibujo por código de `arte.js`**: da la medida a los PNG y es lo que se ve si falta uno.
- **Los controles táctiles**: el móvil es un objetivo futuro.
- **`arreglos_figuras.py`, `reducir_hoja.py`, `pintar_mapa.py` y `unir_mapa.py`**: no los llama el juego, pero hacen falta si se rehacen figuras o pinturas.

Detalle de arte pendiente: `arte/fondos/fondo_bosque.png` tiene 48 píxeles de color magenta en las dos últimas filas, que se ven como puntitos en el borde inferior del combate. Hay que corregirlo en el original.
