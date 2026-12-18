# Fase 2 del mapa del prototipo (T59 + T60, 18-12-2026)

El prototipo del artefacto de Claude va por delante de este repo desde el 14-12. Esta carpeta guarda lo que se añadió en la fase 2, para que la tarea de traer el prototipo al repo (T26) lo incorpore.

- `zonas.js`: zonas nuevas con varias partes (Ribera 3 mapas, Bosque 3, Faldas 2, Mina Honda 2), 19 criaturas nuevas, objetos de mapa, salidas desde el Pueblo (este y oeste) y los Llanos (norte). Pueblo y Llanos no cambian por dentro.
- `aplicar.py`: mete `zonas.js` en el `index.html` del prototipo y hace 6 reemplazos pequeños en el bucle del juego (salidas entre partes, mapa del valle con sus partes, criaturas por parte, fondo de combate por zona). Uso: `python3 aplicar.py index_del_prototipo.html salida.html`.
- `arte/`: 57 PNG de Alvaro (tanda 4): criaturas, fondos de combate y objetos. `lista-fase2.js`: sus líneas para `arte/lista.js`.

Dificultad (18-12, pedido de Alvaro): todo lo abierto va de nivel 1 a 20. Llanos 1-4, Ribera 4-9 (Juncia 9), Bosque 8-13 (Corteza 13), Faldas 12-16, Mina 16-20 (Engendro 20, tope). `AJUSTE_FASE2` corrige vida y daño de jefes, Escarbador y Los Catorce. La herrería y el almacén venden piezas Poco común de nivel 8, 11, 14, 17 y 20.

Faltan Espinoso y Hongo andante (sin arte).

Arreglos tras la prueba de Alvaro (T61-T63, 18-12): `arreglos_mapa.py` + `arreglos_mapa.js`. Vías en vertical (`vias_v`, el mismo suelo girado), torre del Vigía con `arte/objetos/ruina.png` y camino hasta su puerta, y bloqueos calculados con el dibujo (`huellaObj`: casas, casillas cubiertas al 50 %; objetos, su fila de apoyo al 40 %; setas y juncos se pisan).
