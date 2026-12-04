# TV ECUADOR PRO

Aplicación web estática para GitHub Pages. Incluye catálogo de canales ecuatorianos, prioridad para TC Televisión, RTS y GamaTV, reproductor HLS/MP4, iframe para páginas que permitan inserción, almacenamiento local de fuentes e importación M3U.

## Publicar en GitHub Pages
1. Crea un repositorio público en GitHub.
2. Sube `index.html`, `styles.css` y `app.js` a la raíz.
3. En Settings → Pages selecciona Deploy from a branch, `main` y `/(root)`.
4. Guarda. GitHub Pages mostrará la dirección de tu aplicación.

## Agregar fuentes
En la aplicación pulsa **Agregar fuente**. Puedes registrar una URL HLS `.m3u8`, MP4 o una página que permita iframe. También puedes importar un archivo M3U.

## Limitaciones reales
- El catálogo inicial es un directorio: no inventa URLs de señal. Para reproducir un canal debe agregarse una fuente real que el titular o proveedor permita usar.
- Un enlace que abre en un navegador no necesariamente permite reproducción embebida. El servidor de vídeo debe permitir CORS para HLS y el sitio debe permitir iframe para páginas.
- GitHub Pages es alojamiento estático. No es un proxy, no puede cambiar cabeceras del servidor de origen ni retransmitir señales.
- La app no evita DRM, geobloqueos, autenticación, restricciones de inserción o derechos de retransmisión.
- Las fuentes guardadas en localStorage quedan en el navegador/dispositivo donde se agregaron. Para compartir fuentes entre usuarios hace falta un backend o publicar una lista propia autorizada.
- La biblioteca HLS.js se carga desde jsDelivr, por lo que la reproducción HLS con Hls.js requiere conexión a internet.

## Canales incluidos
TC Televisión, RTS, GamaTV, Ecuavisa, Teleamazonas, Ecuador TV, TVC/Televicentro, Oromar TV, RTU, Telerama, Canal Uno, Canela TV, Educa TV, ECDF y estaciones regionales.


## Fuentes preconfiguradas (revisión web, diciembre de 2026)
La app incorpora páginas/reproductores de los proveedores para:
- TC Televisión: reproductor Dailymotion enlazado desde la página oficial de TC.
- RTS: página oficial En Vivo.
- GamaTV: página oficial GamaTV en Vivo (la existencia de la página no confirma que mantenga señal continua).
- Ecuavisa, Teleamazonas, Oromar, Ecuador TV y Telerama: páginas oficiales de señal o canal.

**Importante:** son reproductores/páginas oficiales embebidos, no enlaces directos HLS verificados. El proveedor puede impedir iframe, pedir cookies/registro, cambiar la URL o no ofrecer señal en ese momento. Teleamazonas indica que su señal en vivo requiere registro gratuito. No se han agregado listas IPTV de terceros no verificadas ni fuentes de retransmisión sin autorización.


Nota técnica: en HLS/MP4 los errores fatales avanzan a la siguiente fuente configurada. En iframe, los navegadores ocultan a la app los errores internos de páginas externas por seguridad; por ello no es posible garantizar detección automática de reproducción ni fallback fiable si el sitio bloquea la inserción.


## Corrección de pantalla negra / placeholder
Se corrigió el CSS para que `[hidden]` siempre oculte el mensaje de espera y no quede superpuesto al iframe o video. El reproductor ocupa toda el área de pantalla.
