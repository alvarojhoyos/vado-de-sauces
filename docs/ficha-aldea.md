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
- `sauce`: mapa del sauce del rito, su edad y `talentos`, la lista de los exclusivos de ese sauce (`nombre`, `desc`, `frase` y uno o más efectos). El rito da un solo talento: una de cada tres veces sale un exclusivo de la aldea (`SUERTE_EXCLUSIVO` en `datos.js`) y las otras dos, uno de los 25 comunes. Las 13 clases son iguales en todas. Se pueden añadir más filas sin tocar código con estos efectos: `alivio`, `corriente`, `pesca`, `atr` (`[atributo, puntos]`), `velIni`/`danoIni`, `manada`, `muro`, `cantera`, `inmune` (lista de estados), `cuenco`, `sal`, `regateo`, `rumbo`, `esquiva`, `eco`, `brasa`, `tercero`, `vidrio`, `deshielo`, `nevada`, `abrigo`. `desc` debe decir lo mismo que los números. Nunca cambiar un `nombre` ya publicado: es lo que se guarda en la partida. Prueba: `node herramientas/prueba_sauces.js`; equilibrio: `node herramientas/simular_grupo.js 30 talentos`.
- `lugares`: descripción por id de mapa.
- `npcs`: `{id: {nombre, papel, nacido, a, saludo, canon, secretos, regala}}`.
- `tiendas`: `{id: {npc, nombre, capital?, vende:[grupos]}}`. Un grupo es `{objetos:[ids]}` o `{piezas:[tipos], niveles:[n], rareza}`, y puede llevar `si:"<historia>"` para salir solo cuando esa historia del pueblo ya pasó.
- `mesas`: forja, alquimia, cocina (dueño, oficio, atributos, talento, minutos, verbo).
- `zonas` (para el mapa del valle, con `x`, `y` en %) y `caminos` `[a, b, horas]`.
- `trama` `[[día, texto]]` y `rumores`.
- `lista`: 1 cuando la aldea está terminada. `ritmo`: nivel al que se abre cada historia.
- `rito` (`oficia`, `intro`, `mano`, `otros`), `bienvenida` (`npc`, `lineas` con `{nombre}` y `{clase}`), `companeroHistoria`.
- `gremio` (`mapa`, `recepcion`, `maestro`, `senas`, `alta`, `consejo`), `tablon` (encargos del primer día), `posada` (`mapa`, `npc`, `nombre`, `cuida`, `despierta`), `comida` (quién sirve el guiso), `sello` (lo que añade su herrero a las piezas).
- `rutinas`, `companeros` (con `clase`), `escoltas`: mismas filas que `RUTINAS`, `COMPANEROS`/`COMP_CLASE` y `ESCOLTAS` de `index.html`. `pistas`: rumores sobre sus zonas.
  En `companeros`, el nivel sale de dos campos opcionales (reglas en `companeros.js`); el campo `poder` ya no existe:
  - Sin ninguno: es joven, crece del 1 al 100 cerca del nivel del jugador.
  - `crece:[mín,máx]`: crece solo entre esos niveles.
  - `nivel:N`: maestro o veterano, nivel y estadísticas fijos. No entra en un grupo que tenga un nivel muy por debajo del suyo.
- En `tiendas`, `tipo` (`herreria` o `almacen`) recibe el surtido común y `accion` cambia el texto del botón. En un mapa, `como:"<id de un mapa de Vado>"` le da el mismo sonido.

## Aldea nueva

1. Copiar `aldeas/vado_de_sauces.js` a `aldeas/<id>.js` y cambiar los datos. Los ids nuevos no pueden repetir los de otra aldea.
2. Hacer sus mapas con el editor (cuando el editor cree mapas desde cero; hoy edita los que existen).
3. Añadir `<script src="aldeas/<id>.js"></script>` en `index.html` y en `editor-mapas.html`, antes de `datos.js`.

4. El contenido que no es ficha (mapas, misiones, historias, charlas) va en `aldeas/<id>-*.js`, cargado después de `conversaciones.js`.
   Los favores de cada vecino (`pide` en su `DIALOGO`) salen al hablar, nunca porque se los pidas: cómo lo cuenta va en `pedidos.js`, por vecino y título del favor. Qué se puede decir en cada momento lo decide `hilo.js`; su prueba es `node herramientas/prueba_hilo.js`. El campo `ayuda` de `OPCIONES_NPC` ya no se muestra.
5. Probarla abriendo el juego con `?aldea=<id>` y pasar `node herramientas/prueba_aldeas.js` y `node herramientas/prueba_aldea.js <id>` (mapas e historias de esa aldea). Prado Hondo es el modelo: `aldeas/prado_hondo.js` (ficha), `-mapas.js` (criaturas, objetos y mapas, cargado tras `zonas.js` con las piezas de `UTIL_MAPA`) y `-historias.js` (encargos, hallazgos, historias y charlas, cargado antes de `explorar.js`). Una criatura sin dibujo propio usa el de otra con `como`.
6. Cuando esté terminada, poner `lista:1`: desde entonces entra en el sorteo de las partidas nuevas.

## Varias aldeas a la vez (22-12-2026)

- Todas las fichas cargadas forman un solo mundo: gente, tiendas, zonas y mapas existen a la vez, así que **ningún id se repite** (el juego avisa en la consola si pasa).
- `ALDEA` es la ficha del lugar donde está el jugador; la cambia `entrarMapa`. `E.aldea` es la aldea natal y no cambia. Las partidas sin ese dato son de Vado.
- Tablón, historias, trama, rumores, mapa de la comarca, posada, gremio, mesas y nombre de las piezas del herrero salen de la aldea donde estás.
- En red, la aldea inicial sale del código de la sala: todo el grupo empieza en la misma.
- El tablón también es de cada aldea (`tablonDeAqui`); los encargos aceptados van con el jugador.

## Caminos entre aldeas (22-12-2026, PROPUESTO, de prueba)

`continente.js` enlaza los alrededores de unas aldeas con los de otras: ocho caminos, según el mapa total aprobado (T42). `SITIOS` es el sitio de cada aldea en ese mapa y `RUTAS` los enlaces: cada fila tiene dos bocas (mapa, lado y casilla del borde, ancho, cartel y suelo que se pinta). El juego abre el cerco, pinta el camino, pone el cartel y la salida, también sobre los mapas guardados desde el editor.

- Hoy se cruza de una comarca a otra directamente y el viaje cuesta lo mismo que cambiar de zona; las distancias reales no se cobran.
- Para ampliar: al crear zonas intermedias, la fila `[A, B]` se cambia por `[A, zona]` y `[zona, B]`. Una aldea, pueblo o ciudad nuevos necesitan su ficha, su sitio en `SITIOS` y sus filas en `RUTAS`.
- Prueba: `node herramientas/prueba_caminos.js`.

## Explorar abre historias (22-12-2026)

Tres campos opcionales de la ficha, con su forma exacta al principio de `explorar.js`. Ejemplo completo: `aldeas/vado_de_sauces-mina.js`.

- `hallazgos`: algo que se encuentra una vez en un objeto del mapa (brilla en dorado). Es de cada jugador (lo que hay de valor se lo lleva el primero), sale en el diario y se puede hablar con los vecinos de `dicen`.
- `explora`: qué hallazgo, mapa visitado o marca abre cada historia sin esperar días ni pedir confianza.
- `cambios`: objetos que aparecen en un mapa cuando el pueblo cambia.
- Prueba: `node herramientas/prueba_explorar.js`. Ritmo con y sin explorar: `node herramientas/simular_ritmo.js [--sin-explorar] [--detalle]`.

## Sucesos de zona (22-12-2026)

Historias pequeñas de los alrededores con una elección que no se deshace y consecuencias posteriores: campo `sucesos` de la ficha. Forma exacta al principio de `explorar.js`; modelo: `aldeas/vado_de_sauces-sucesos.js`.

- Cada opción lleva su propia `flag`. Con ella se escriben las consecuencias: `despues` (días más tarde), `dicen` (temas de los vecinos), `NOVEDADES`, `SALUDOS`, `cambios` (objetos del mapa) y nuevas `HISTORIAS` que se abren con `explora:{historia:["flag"]}`.
- Prueba: `node herramientas/prueba_sucesos.js` (recorre todas las opciones de todas las aldeas).

## Eventos (22-12-2026)

Un evento es un suceso con el campo `cuando`: lo desata lo que hace el grupo (`si`), una hora (`horas`) o unos días del mes (`dias`). Van en `aldeas/<id>-eventos.js`; la forma exacta está al principio de `explorar.js`.

- `llegar:1`: en vez de fecha, empieza cuando un jugador llega a la región desde otra, o vuelve tras un día fuera. Uno por visita y cada uno, una vez por partida. Van en `aldeas/llegadas.js`, dos por lugar; un pueblo o ciudad nuevo añade los suyos (lo exige `prueba_eventos.js`). No deben depender de la trama: tienen que valer el día 2 y el 400.
- `window.alEmpezarEvento(suceso)`, si existe, se llama en cada jugador cuando empieza cualquier evento: es el enganche para mover vecinos.
- `prob`: de cada 100 partidas, en cuántas puede ocurrir. Sale de la semilla de la partida (en red, del código de la sala), así que no cambia al recargar.
- `dura`: días de juego que espera. Si nadie va, ocurre `pasa` (texto y, si hace falta, `rel` y `mundo`; nunca una `flag`). Todo evento lleva `anuncia` y `pasa`.
- `criaturas`: las que aparecen en una zona mientras dura, o después con `con` y `dias`.
- Uno a la vez por aldea, con 12 horas de juego entre uno y otro, desde el segundo día y con el gremio visitado. `nivel` pide un grupo de ese nivel o uno menos.
- `dicen` se ve también mientras dura: la última frase es la de «está pasando», y `suc_<id>_pasa` la de quien no fue.
- Prueba: `node herramientas/prueba_eventos.js`; las opciones las recorre `prueba_sucesos.js`.

## El mundo sigue tras el día 75 (23-12-2026, textos PROPUESTOS)

`cronica.js` completa la ficha de cada aldea; la forma exacta está al principio del archivo.

- `trama` sigue los días 110, 150 y 200 mientras nadie resuelva la historia del pueblo.
- `tras`: lo que pasa 10, 40 y 120 días después de cada final. Desde que se decide, la trama por días se calla.
- `temporadas`: seis por aldea, desde el día 76 y cada año. Días del año de 1 a 360, sin pisarse.
- Efectos: criaturas de más en una zona (`cria`) o precio de compra en una tienda (`precio`, entre 0,85 y 1,1). El diario los explica.
- No se manda nada por red: todo sale de la fecha y de lo decidido. `temporadaDe(aldea, día)` y `estadoPueblo(aldea, E, día)` sirven para atar otro contenido.
- Una aldea nueva necesita su entrada en `CRONICA`; sin ella, solo tiene la trama de su ficha.
- Prueba: `node herramientas/prueba_cronica.js`.

## Encargos ganados y avisos del tablón (23-12-2026)

La gente pide cosas por lo que has hecho, no solo si le preguntas: `aldeas/<id>-encargos.js`, con `ganados([...])` y `avisosTablon([...])`. Forma exacta al principio de `encargos.js`; ese archivo se carga en `index.html` después de los `-eventos.js`.

- `si` dice la hazaña con las funciones de `TRAS`: `mato(criatura,n)`, `lleva(objeto,n)`, `gremio(aviso)`, `cumplio(encargo)`, `fue(mapa)`, `favores(n)`, `peces(n)`; o `hallo(id)` de `UTIL_HIST`. Todo tiene que poder hacerse en la comarca de esa aldea.
- `pista` es lo que dice el vecino si le preguntas «¿Necesitas ayuda?» antes de haberlo abierto.
- Límites (`HIST` en `combate.js`): 5 encargos de la gente a la vez; los ganados dejan de salir con 3 en marcha o 2 sin escuchar, y esperan una hora de juego entre uno y otro. Las historias llevan su cuenta aparte.
- Medida de cada aldea: 45 historias, 45 avisos y 14 sucesos o más, y 2 encargos ganados por vecino como mínimo.
- Prueba: `node herramientas/prueba_encargos.js`.

## En red: qué es de cada jugador y qué es de todos (22-12-2026)

- De cada jugador: hallazgos, historias y sucesos vividos (`H.viv`), aprecio de los vecinos, saludos.
- De todos: lo decidido (`H.hechas`, `H.flags`), los cambios del pueblo (`H.mundo`) y los jefes.
- Decide el primero que llega. A los demás la historia se les abre cuando ellos la desbloquean: ven la escena y lo que ya se decidió, ganan su aprecio y siguen con el paso siguiente. Si el mundo cambió y esa escena ya no puede ocurrir, se la cuentan y no bloquea.
- En las condiciones, una marca nacida de una elección solo cuenta para quien ya vivió esa escena; su negación mira el mundo entero. No hay que escribir nada especial.

## Saludos (22-12-2026)

`saludos.js`: el saludo de cada vecino depende de lo que ese jugador ha vivido con él y de su confianza; en red, cada uno recibe el suyo. El primero es el `saludo` de la ficha. Un vecino nuevo añade su entrada en `aldeas/<id>-*.js`: `SALUDOS.<vecino>={conoce,amigo,mal,historia}` (forma exacta al principio de `saludos.js`). Prueba: `node herramientas/prueba_saludos.js`.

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

## Casas de los jugadores

Los interiores (`interior()`, `mapas.js`) se escriben sobre una plantilla de 12×9 y el juego los encoge a 10×8 (`achicar()`), salvo la Torre del Vigía. Las casillas que se escriban fuera de ahí (eventos, sucesos, `despierta`, `tarde.pos`) son las de 10×8. La puerta queda en (5,7), la alfombra de la entrada queda de 1 de ancho frente a ella y el mostrador, de 3 como mucho.

Cada aldea inicial tiene cuatro casas para jugadores (`casas.js`). En la ficha, `casas:[]` basta si la plaza ya tiene cuatro casas sin puerta (`edificio(m,null,…)`); si faltan, se añaden como `[x,y,ancho,alto,{estilo}]`. El interior, la cama y el baúl se crean solos. Prueba: `node herramientas/prueba_casas.js`.

## Pueblos y ciudades (no son aldea inicial)

`tipo:"pueblo"` o `"ciudad"` (ver `redeluna.js` y `aurelia.js`): la ficha es la misma, sin `rito`, `bienvenida`, `casas`, `lista` ni `sauce.talentos`. No se empieza en ellos ni salen en el selector del título. Los precios y la caja de las tiendas dependen del tipo.

Las etapas largas cuestan más tiempo: `min` en una salida son sus minutos de juego; en `continente.js`, el tercer dato de cada ruta. Sin él, lo de cambiar de zona.

Todos los mapas, zonas, vecinos, criaturas, materiales y marcas comparten nombres internos entre lugares: antes de poner uno nuevo, buscar que no exista ya.
