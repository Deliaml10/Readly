# Readly

Estantería personal de libros para Android, con estética de librería romántica nocturna. Todo se guarda en el móvil; la app no pide permisos ni usa internet.

- `web/`: la aplicación (pantallas, lomos y portadas). Abre `web/index.html` en un navegador para la vista previa.
- `web/art.js`: dibujos y colores de las portadas, y palabras del título que eligen cada dibujo.
- `web/decor.js`: adornos de los estantes y del letrero. Para añadir uno, basta con otra entrada.
- `android/`: envoltorio de Android (WebView) y guardado en un archivo privado.
- `build.sh`: genera y firma `dist/readly.apk`. Los requisitos están en su cabecera.
- `tools/icon.js`: vuelve a dibujar el icono (necesita `npm i playwright-core` en `tools/` y Chrome).

Para publicar una actualización, sube `versionCode` y `versionName` en `android/AndroidManifest.xml` y firma siempre con la misma clave, o Android no la instalará encima de la anterior.

Fuentes: IM Fell English, Alegreya Sans, Cinzel y Berkshire Swash (licencia SIL OFL).
