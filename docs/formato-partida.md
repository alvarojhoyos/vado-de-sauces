# Formato de intercambio de partidas (`vado-partida`, versión 1)

Estado: IMPLEMENTADO en la versión web (rama `claude/project-thread-fyxo79`, pendiente de revisión). Fecha: 13-12-2026.

Sirve para exportar una partida a un archivo `.json` e importarla en otro navegador o, más adelante, en la app de Windows.

## 1. Archivo

- Nombre sugerido: `vado-<nombre>-nivel<N>-<AAAA-MM-DD>.json`.
- Codificación UTF-8. Tamaño máximo aceptado al importar: 2 MB.

```json
{
  "formato": "vado-partida",
  "version": 1,
  "exportado": "2026-12-13T18:00:00.000Z",
  "huella": "fnv1a32:1a2b3c4d",
  "partida": { "...": "el mismo objeto que el juego guarda en localStorage" }
}
```

| Campo | Obligatorio | Significado |
|---|---|---|
| `formato` | Sí | Siempre `"vado-partida"`. |
| `version` | Sí | Entero. Versión del formato de intercambio (no del juego). Hoy `1`. |
| `exportado` | No | Fecha y hora de exportación (ISO 8601, UTC). Solo informativo. |
| `huella` | Sí | `fnv1a32:` + 8 cifras hexadecimales. Ver sección 3. |
| `partida` | Sí | La partida tal como la guarda el juego (`localStorage["vado_partida_v1"]` o `"vado_p_<id>"`). |

## 2. Contenido mínimo de `partida`

El importador exige: `pj` (objeto) con `nombre` (texto), `clase` (una de `CLASES`), `nivel` (número ≥ 1), `inventario` (lista) y `equipo` (objeto); `mapa` (un mapa existente en `MAPAS`); `x` e `y` (números). El resto de campos se conserva tal cual y lo completan las migraciones.

`id` identifica la partida. Si falta, se crea uno al importar.

## 3. Huella (integridad, no autenticación)

- Algoritmo: FNV-1a de 32 bits sobre el texto `JSON.stringify(partida)`, calculado por unidades UTF-16 (`charCodeAt`). Implementado en `juego.js` (`huella`), sin bibliotecas.
- Sirve para detectar archivos dañados, cortados o editados por accidente.
- **No es una firma ni una protección:** cualquiera puede editar la partida y recalcular la huella. No sirve para impedir trampas ni para saber quién creó el archivo.

## 4. Versiones y compatibilidad

- `version` mayor que la que conoce el juego: se rechaza con el aviso de actualizar el juego.
- Partida sin envoltorio (el objeto de partida "pelado", como en partidas antiguas o copiadas a mano): se acepta si cumple el contenido mínimo; el juego avisa de que no pudo comprobar la huella.
- Todas las partidas pasan por `prepararPartida()` en `juego.js`, la misma función que usa `cargar()`: `migrarEquipo` (ranuras antiguas arma/armadura/escudo/accesorio), `migrarPJ` (habilidades y puntos), `normalizar` (apariencia v2) y campos `bestiario`, `relaciones` y `memoria` vacíos si faltan.
- Si en el futuro cambia la estructura de la partida de forma incompatible, se sube `version` a 2 y el importador convierte la 1 antes de las migraciones.

## 5. Reglas al importar (protección de partidas)

1. Se lee y valida todo sin escribir nada.
2. Las migraciones se hacen sobre una copia.
3. La partida importada entra en la lista de partidas guardadas (`vado_p_<id>` y `vado_lista`). Nunca reemplaza la partida activa.
4. Si el `id` es el de la partida activa, solo se puede guardar como copia (nuevo `id`).
5. Si el `id` ya existe entre las guardadas: "Reemplazar la guardada" (pide una segunda confirmación) o "Guardar como copia".
6. Si el navegador no tiene espacio, se deshace lo escrito y no cambia nada.

## 6. Uso futuro en la app de Windows

La app leerá y escribirá este mismo archivo. Las partidas del navegador pasan a la app exportándolas aquí e importándolas allá, porque la app no puede leer el `localStorage` de un sitio web.
