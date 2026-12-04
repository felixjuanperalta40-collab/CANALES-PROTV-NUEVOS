# TV ECUADOR PRO — reproductor interno HLS

## Publicar en GitHub Pages
1. Descomprime el ZIP.
2. Sube `index.html`, `styles.css` y `app.js` a la raíz del repositorio.
3. En GitHub: Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

## Funciones
- Reproductor HLS interno con HLS.js.
- Cambio automático a la siguiente URL cuando la fuente falla.
- Búsqueda en dos listas M3U públicas al pulsar “Buscar señales”.
- Importación local de archivos `.m3u` / `.m3u8`.
- Agregar fuentes manualmente.

## Estado y límites importantes
El paquete incluye URLs que aparecen publicadas en listas IPTV públicas. No se ha podido validar desde este entorno que todas sigan transmitiendo ni que todos los servidores permitan reproducción en navegadores (CORS, región, HTTPS, tokens, restricciones del emisor). La app comprueba cada señal cuando se selecciona, y cambia a la alternativa configurada si falla.

TC Televisión y RTS aparecen en el catálogo, pero sin una URL directa HLS confirmada; por eso no se presentan falsamente como canales activos. Añade una dirección M3U8 autorizada desde “Agregar señal” cuando la tengas.

Las listas externas pueden cambiar o desaparecer. Una web estática de GitHub Pages no puede eludir DRM, geobloqueo, autenticación, CORS del servidor ni restricciones de redistribución. El reproductor no abre páginas externas.
