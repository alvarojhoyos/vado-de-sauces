# Copia del prototipo con IA (18-12-2026)

Copia de seguridad del artefacto prototipo tal como estaba antes de retirar la IA
(versión 1797564886-8649 del artefacto). Alvaro aprobó el 18-12-2026 borrar la IA
del juego y guardar aquí su código.

- `ia.js`: conectores de modelos (Claude, Gemini, Groq, OpenAI, Anthropic, local), menú de clave, llamada y validación.
- `master.js`: instrucciones del máster (contrato v1.2).
- `index.html`: la página entera, con las partes que llamaban a la IA (rito, charlas con texto libre, narración de combate, crónica, subclase).
- Los PNG no se copian: siguen en el artefacto y en `arte/`.

Para recuperar la IA: volver a cargar `master.js` e `ia.js` y las funciones del `index.html` de esta copia
(`donIA`, `enviar`, `aplicarSalida`, `narrarCombate`, `cronica`, `revisarSubclase`).
