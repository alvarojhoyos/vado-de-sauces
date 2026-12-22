# Ficha de aldea (T40)

Estado: IMPLEMENTADO (20-12-2026), pendiente de prueba de Alvaro.

Cada aldea es un archivo `aldeas/<id>.js`. Vado de Sauces está en `aldeas/vado_de_sauces.js`.

## Qué va en la ficha y qué va en el mapa

| Dónde está cada cosa | Qué es cada cosa |
|---|---|
| Mapas (`mapas.js`, `zonas.js`) y el **Editor de mapas** | La ficha de la aldea |
| Casas, puertas, NPC, sauce, objetos, salidas, monstruos, punto de inicio | Gente (nombre, papel, año de nacimiento, aspecto, saludo, canon, secretos, regalos), tiendas y su surtido, mesas de trabajo, zonas del valle y caminos, trama del pueblo, rumores, descripción de los lugares |

La ficha nombra los mapas solo por su id (`centro`, `mapas`, `sauce.mapa`). El editor exporta `mapas/mapa_<id>.js`, que reemplaza un mapa entero **con el mismo id**, así que mover, borrar u organizar con el editor nunca rompe la ficha.

## Campos

- `id`, `nombre`, `tipo` (aldea_inicial, pueblo, ciudad, tribu…), `region`, `habitantes`.
- `centro`: mapa donde empieza la partida y adonde se vuelve por defecto. El punto exacto es el `inicio` de ese mapa (se cambia en el editor).
- `mapas`: ids de los mapas de la aldea (`aldea`, `edificios`, `alrededores`).
- `sauce`: mapa del sauce del rito y su edad. Qué da cada sauce se decidirá en T51-T56.
- `lugares`: descripción por id de mapa.
- `npcs`: `{id: {nombre, papel, nacido, a, saludo, canon, secretos, regala}}`.
- `tiendas`: `{id: {npc, nombre, capital?, vende:[grupos]}}`. Un grupo es `{objetos:[ids]}` o `{piezas:[tipos], niveles:[n], rareza}`, y puede llevar `si:"<historia>"` para salir solo cuando esa historia del pueblo ya pasó.
- `mesas`: forja, alquimia, cocina (dueño, oficio, atributos, talento, minutos, verbo).
- `zonas` (para el mapa del valle, con `x`, `y` en %) y `caminos` `[a, b, horas]`.
- `trama` `[[día, texto]]` y `rumores`.

## Aldea nueva

1. Copiar `aldeas/vado_de_sauces.js` a `aldeas/<id>.js` y cambiar los datos. Los ids nuevos no pueden repetir los de otra aldea.
2. Hacer sus mapas con el editor (cuando el editor cree mapas desde cero; hoy edita los que existen).
3. Añadir `<script src="aldeas/<id>.js"></script>` en `index.html` y en `editor-mapas.html`, antes de `datos.js`.

Hoy el juego usa una sola aldea (`ALDEA_ID` en `datos.js`). Elegir la aldea al azar al empezar (aparición) es trabajo aparte, cuando haya una segunda ficha.

## Partidas guardadas

No cambia nada en la partida: sigue guardando `aldea: "vado_de_sauces"` y los mismos ids de mapas, NPC y tiendas. Probado con una partida del código anterior y con una sin aldea en el mapa viejo de los Llanos.

## Editor de mapas en el repositorio

`editor-mapas.html` + `editor-mapas.js` son el editor de A (T91) sin cambios en su código, con una sola línea añadida (la ficha antes de `datos.js`). Usa los archivos vivos del juego, así que no se queda desfasado.

## Guardar en el juego desde el editor (T92)

- En `editor-mapas.html`, el botón **«Guardar esta zona en el juego»** guarda el mapa completo de la zona en la base de datos del prototipo (`mapas/<id>`, campo `texto` = el mismo contenido que `mapa_<id>.js`). Al abrir el juego, `zonas.js` lee esos mapas y `juego.js` los aplica antes de empezar, así que todos juegan la zona nueva.
- **«Volver esta zona al mapa original»** borra lo guardado (pide pulsar dos veces).
- Solo escriben quienes tienen permiso de edición (regla de la base de datos: `mapas` lee `view`, escribe `admin`). El editor se abre ya con lo guardado, para seguir desde ahí.
- `misiones.js` vuelve a poner textos y usos (zarzas, rocas, barcas…) sobre los mapas guardados, porque el editor no los conoce.
- Si un mapa encoge y una partida estaba fuera, el jugador aparece en el inicio de ese mapa.
- Los archivos `mapas/mapa_<id>.js` con `ZONAS_EDITADAS` siguen funcionando; lo guardado en el juego va encima.
