# Vado de Sauces

RPG web en JavaScript sin módulos ni paso de compilación: `index.html` carga los scripts en orden y todos comparten el ámbito global. La versión de Windows (`escritorio/`, Tauri) empaqueta los mismos archivos.

## Leer poco

Lo que se lee se queda en el contexto y se vuelve a pagar en cada paso.

- Busca primero y abre después solo el tramo necesario (`offset` y `limit`, unas 100 líneas). No leas enteros los archivos de más de 30 KB: `index.html`, `juego.js`, `combate.js`, `conversaciones.js`, `arte.js`, `zonas.js`, `misiones.js`, `fragua.js`, `pesca.js`, `editor-mapas.js`, `arte/lista.js`, `aldeas/*-historias.js`, `aldeas/vado_de_sauces-sucesos.js`.
- `index.html` tiene líneas de hasta 93 KB con imágenes y fuentes en base64. Recorta siempre la salida:

```bash
grep -nE '^// -{5,}' juego.js | cut -c1-140            # índice de secciones
grep -nE 'function guardar\b' juego.js | cut -c1-200   # una función
```

- Para saber dónde está una función o quién la usa, pregunta al grafo antes de abrir archivos. Ya tiene en cuenta el código incrustado que queda en `index.html`. No cubre `aldeas/`, `mapas/` ni `arte/`: ahí usa `grep`.

```bash
python3 herramientas/grafo.py "guardar partida"
python3 herramientas/grafo.py explica "guardar()"
```

- No abras `arte/hojas/atlas.js` (generado), `escritorio/src-tauri/Cargo.lock` ni `escritorio/package-lock.json`.
- Para añadir contenido a una aldea, mira una sola entrada parecida como modelo, no el archivo entero ni las otras aldeas.
- No vuelvas a leer un archivo que ya está en el contexto y no ha cambiado.
- En pruebas y simulaciones, muestra solo los fallos y el resumen final.
- Para una búsqueda amplia o una lectura grande (muchos archivos o tramos largos), lanza el agente `Explore` pasando siempre `model: "haiku"` en la llamada; queda autorizado sin que nadie lo pida. Para lo pequeño, como localizar una función, busca tú con el grafo o `grep`: repartirlo gasta más. Comprueba en el archivo lo que vayas a editar.

## Respuestas cortas

Al empezar un hilo, activa la skill `caveman` y responde en español. Vale solo para tus mensajes en el chat: los textos del juego, los documentos, los commits y los PR se escriben con normalidad.

## Dónde está cada cosa

| Tema | Archivos |
|---|---|
| Bucle, ventanas, guardado, multijugador, título | `juego.js` |
| Motor: reglas y números | `motor.js` |
| Página, estilos, orden de los scripts, sonido | `index.html` |
| Combate, habilidades, botín, niveles | `combate.js`, `arreglos-combate.js`, `evoluciones.js`, `equipo-altos.js` |
| Estilos de armas y armaduras | `estilos.js` |
| Árbol de habilidades y subclases | `arbol.js` |
| Códices y glosario | `codice.js`, `glosario.js` |
| Forja, alquimia y cocina; forja a mano | `forja.js`; `fragua.js` |
| Pesca; concurso, encargo, récords y trofeos | `pesca.js`; `pesca-retos.js` |
| Clima de los exteriores (también el de dentro de las torres) | `clima.js` |
| Mapas y zonas; caminos entre aldeas; casas | `mapas.js`, `zonas.js`; `continente.js`; `casas.js` |
| Mapa de la comarca para orientarse (pestaña Mapa) | `explora-mapa.js` |
| Tiempo límite de la aventura (Tirón que crece, final malo) | `plazo.js`; frases de los vecinos e indicios del norte: `senales.js` |
| Desniveles (acantilados, cuestas, escalones) | `relieve.js` |
| Montañas redondas, agujeros, escaleras y vacío; miradores | `formas.js`; `miradores.js` |
| Movimiento del mapa: humo, viento, chispas (medidas del humo de cada casa en `HUMO`) | `ambiente.js` |
| Lagos, ríos y bordes sin esquinas (lista `CONTORNO`) | `formas-mapas.js` |
| Misiones, oficios, cripta | `misiones.js` |
| Compañeros del grupo: nivel, habilidades, decisiones en combate y regalos | `companeros.js` (reglas); ventanas en `juego.js` |
| Comerciantes ambulantes en los caminos | `ambulantes.js` |
| Aviso de seguir camino hacia el nivel 16 y 21; criaturas 16-18 de cuatro aldeas | `rumbos.js` |
| Mazmorras y torres | `mazmorras.js` (base), `lugares/<id>.js` |
| Cofres (abrir, dibujo abierto) y guardianes que cierran el paso al tesoro | `cofres.js` |
| Jefes de zona (especies, ficha y sitio) | `jefes.js` |
| Hallazgos, sucesos y eventos | `explorar.js`; turnos y pausas entre novedades: `ritmo.js` |
| Quién viene andando a hablarte | `visitas.js` (motivos); `visitaTick` en `juego.js` (paseo) |
| Segunda parte de las historias principales (respuestas ✦ de otros lugares y ecos) | `profundo.js` |
| Diálogos | `hilo.js` (qué se puede decir), `pedidos.js` (favores), `charlas.js`, `conversaciones.js`, `saludos.js`, `biblioteca.js` |
| Canon | `canon.js`, `datos.js` |
| Dibujo por código; personajes; PNG externos | `arte.js`; `sprite.js`; `externos.js`, `arte-png.js`, `arte/lista.js` |
| Dibujos al doble de detalle (`<nombre>_hd.png`) | `pintaFino` en `externos.js`, `herramientas/dibujo_fino.py` |
| Gestos de combate | `gestos.js`, `arte/gestos.js` |
| Piezas con nombre propio y su dibujo sobre el personaje | `prendas.js`, `arte/equipo/` |
| Presentación del mundo (antes del rito) | `presentacion.js`, `arte/intro/` |
| Control con mando | `mando.js` |
| Red (sin DOM) | `red.js` |
| Medir memoria, carga y cuadros | `herramientas/medir_rendimiento.js` |
| Herramientas solo web | `admin.js`, `probador.js`, `editor-mapas.html`, `editor-mapas.js` |

Cada aldea tiene su ficha en `aldeas/<id>.js`. Seis tienen además `-mapas`, `-historias` y `-eventos`; `vado_de_sauces` tiene `-mina`, `-sucesos` y `-eventos`. Los eventos de llegada de todos los lugares están en `aldeas/llegadas.js`.

Lee el documento solo si la tarea lo toca: `docs/ficha-aldea.md` (aldeas), `docs/lugares-especiales.md` (mazmorras y torres), `docs/formato-partida.md` (guardar e importar), `docs/rendimiento.md` (carga del arte, pintado de mapas y bucle de dibujo), `docs/pixellab-*.md` y `docs/maniqui-capas.md` (sprites).

## Reglas del código

- No cambies ni borres un `id` ya publicado, ni el `nombre` de un talento: las partidas guardadas los recuerdan.
- El orden de los `<script>` de `index.html` importa, y `editor-mapas.html` tiene su propia lista. Un archivo nuevo va después de los que usa.
- No leas `ARTE[nombre]` para saber si un dibujo existe ni recorras sus valores: usa `nombre in ARTE`. Leerlo lo carga en memoria.
- `escritorio/copiar-web.mjs` busca el texto exacto `<script src="zonas.js">`: no lo cambies.

## Pruebas

Están en `herramientas/`, se lanzan desde la raíz y usan Node con Playwright. Ejecuta primero la del módulo que tocaste, por ejemplo:

```bash
node herramientas/prueba_forja.js
node herramientas/prueba_aldea.js hornalba
```

`ls herramientas/prueba_*` da la lista. `simular_grupo.js` mide el equilibrio y `simular_ritmo.js`, el ritmo de las historias.
