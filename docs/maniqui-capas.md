# Creador por capas sobre un maniquí (PROPUESTO, 19-12-2026)

Idea de Alvaro: PixelLab hace el maniquí (cuerpo calvo) con sus animaciones una sola vez; ChatGPT dibuja las capas de cabeza (peinados, rostros, barbas) y el juego las monta encima, cuadro a cuadro, con los colores que elige el jugador.

## Por qué ahora sí encajan las capas

En la tanda 2 las capas fallaron porque ChatGPT dibujaba cada pieza a su escala. Ahora:

1. ChatGPT **no dibuja desde cero**: edita una plantilla con la cabeza real del maniquí (cada píxel = cuadrado de 11×11), así que el peinado ya nace en su sitio.
2. Claude reduce, alinea (busca el mejor encaje ±2 píxeles) y recorta solo lo que ChatGPT añadió: `herramientas/capas_chatgpt.py`.
3. Las capas se dibujan una vez por vista (frente, lado, espalda). En cada cuadro de caminar o correr el juego las mueve lo mismo que se movió la coronilla del maniquí. ChatGPT nunca tiene que animar.

## Paso 1 · Maniquí en PixelLab (Alvaro o un colaborador)

Piloto: hombre y mujer humanos. Después, un maniquí por cuerpo de raza (enano, mediano, orco, tiflin, dracónido; elfo y semielfo usan el humano, gnomo el del mediano).

New Character: Generation Mode **v3**, Camera View **Low Top-Down**, Sprite Size **64px**, Detail **Highly detailed**, Outline **Default**, Color palette **None**.

Descripción (cambia `man` por `woman` para la mujer):

```
young adult human man, completely bald smooth head, no hair, no beard, neutral calm face, plain BLUE wool tunic, MAGENTA trousers, GRAY leather belt and GRAY boots, arms relaxed at the sides, no straps, no bag, no weapon, 16-bit RPG
```

Revisa South, East y North: calvo de verdad (sin sombra de pelo), colores de marcador, de lado un solo ojo. Luego anima **Walking** y **Running** en South, East y North.

Coste: 2 + 6 = 8 generaciones por maniquí, 16 el piloto (el plan gratis da 40 al empezar y 5 al día).

Entrega: carpeta `maniqui_m_humano` (y `maniqui_f_humano`) con el ZIP del personaje y los 6 GIF sin cambiarles el nombre.

La ropa del maniquí es la básica en colores de marcador, así que el color de túnica y pantalón sigue cambiando en el creador. Otros cortes de ropa necesitan animación y quedan para más adelante (con PixelLab, no ChatGPT).

## Paso 2 · Plantilla para ChatGPT (Claude)

```
python3 -I herramientas/capas_chatgpt.py plantilla m mediano plantilla_m.png
```

Hoja de 1536×1024 con las tres vistas de la cabeza del maniquí dentro de marcos magenta.

## Paso 3 · Una capa en ChatGPT (Alvaro)

Un mensaje por peinado, rostro o barba, adjuntando la plantilla. Ejemplo para un peinado (Claude prepara cada mensaje ya listo para copiar):

```
Edita la imagen adjunta; no la redibujes desde cero. Son tres vistas de la cabeza calva de un personaje en pixel art, dentro de marcos magenta: de frente, de lado (mirando a la derecha) y de espaldas. Cada píxel del sprite es un cuadrado de 11×11 píxeles.

Dibuja sobre las tres cabezas el mismo peinado: pelo largo y suelto hasta los hombros, con raya al medio.

Reglas:
- Pelo en VERDE puro (#40b040), con dos sombras verdes más oscuras y un brillo verde claro; contorno casi negro de 1 píxel del sprite.
- Mismos cuadrados de 11×11, alineados con los de la imagen. Luz desde arriba a la izquierda.
- No muevas, no cambies de tamaño ni redibujes la cabeza, la cara, el cuello ni los hombros.
- No toques los marcos magenta ni el fondo gris. Imagen final de 1536×1024, sin texto.
- De lado el pelo no tapa el ojo. Las tres vistas son el mismo peinado.
```

- Rostro: «dibuja solo los rasgos de la cara (cejas, ojos, nariz, boca) de tipo …, en piel; la vista de espaldas no cambia».
- Barba: igual que el pelo, en VERDE, solo bajo la nariz, frente y lado.

Alvaro descarga la imagen tal cual y la sube al proyecto.

## Paso 4 · Integrar (Claude)

```
python3 -I herramientas/capas_chatgpt.py sacar m mediano pelo largo imagen_chatgpt.png
```

Escribe `arte/personajes/capa_pelo_largo_m_mediano_<frente|lado|espalda>.png` (y `_detras` si la melena cae por detrás del cuerpo) y una vista en `/tmp/vista_*.png` para revisarla. Luego líneas en `arte/lista.js`, `herramientas/hacer_atlas.py` y PR.

## Nombres en el juego

- Maniquí: `maniqui_<m|f>_<cuerpo>_<frente|lado|espalda>_<0|1|a0-a7|c0-c7>.png`, con `herramientas/pixellab.py` (prefijo `maniqui_m_mediano`; "alto" unos 2-3 píxeles menos que 71, porque sin pelo la figura es más baja: ajustarlo para que la cabeza mida lo mismo que en las figuras de hoy). El cuerpo es `mediano` en humanos y la raza en las demás (`halfling` para la raza mediano), igual que `pj_…`.
- Capas: `capa_<pelo|rostro|barba>_<id>_<m|f>_<cuerpo>_<dir>.png` (+ `capa_pelo_<id>_…_frente_detras.png`). El `id` es el valor del creador (`largo`, `coleta`, `ovalado`, `corta`…).
- Orden: pelo de detrás, maniquí, rostro, pelo, barba. Todo se tiñe con `tenirVarios` (piel, túnica, pantalón y pelo por matiz).
- Si hay maniquí pero falta la capa del peinado o la barba elegidos, el juego usa lo de siempre (figura entera o dibujo por código). Sin capa de rostro se ve la cara del maniquí. Las partidas guardadas no cambian.

## Otras razas y gestos con GPT (23-12-2026)

GPT no anima bien solo (repite las mismas piernas en los dos pasos), pero copia las posturas si dibuja encima de una animación de PixelLab. Pasos, con `herramientas/animacion_gpt.py`:

1. `ficha` del humano → GPT dibuja encima a la raza nueva: es su ficha fija en tres vistas.
2. `guia` de caminar y correr en cada vista → GPT dibuja encima, con la ficha como segunda imagen adjunta. Sin la ficha cambia la ropa entre hojas.
3. `quieto` → un gesto de combate por imagen, con una postura escrita por cuadro.
4. `maniqui`, `capa` y `gestos` los reducen; luego `gestos.py` (revisar a ojo la mano del arma), se añade el cuerpo a `CUERPOS_PJ` en `externos.js` y se lanza `hacer_atlas.py`. Los cuerpos van en sus propias hojas (`pj_<grupo>.png` y `gestos_pj_<grupo>.png`), sin líneas en `lista.js` ni en `atlas.js`.

Todas las razas usan los peinados y barbas del humano, movidos a su coronilla y sin tapar orejas ni cuernos. Elfos y semielfos son el cuerpo humano con sus orejas. El dracónido no lleva pelo.

Fondo amarillo, porque el magenta choca con el pantalón. Textos usados: `Archivos del proyecto/taller-sprites/prueba-personajes`.
