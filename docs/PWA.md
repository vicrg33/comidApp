# Instalación, actualizaciones y revisión de la PWA

## Estado

La fase 6 está aprobada. El usuario confirma la subida y apertura de **https://vicrg33.github.io/comidApp/**; el plugin verifica el manifiesto, worker y workflow en GitHub. La fase 7 está en curso, pendiente de validar instalación y funcionamiento en los dos Android. Sigue [PUBLICAR.md](PUBLICAR.md) para conectar e instalar.

La aplicación mantiene el diseño claro, las tres pestañas y el mismo modelo de sincronización de GitHub. No se han añadido dependencias de producción.

## Instalar cuando esté publicada

1. Abre en Chrome de Android la dirección HTTPS que se confirme en la fase 7.
2. Entra en **Ajustes → Instalar aplicación**.
3. Si aparece **Instalar aplicación**, pulsa y completa la confirmación del navegador.
4. Si aparece **Cómo instalar**, sigue las instrucciones del menú de Chrome: **Instalar aplicación** o **Añadir a pantalla de inicio**, según lo que ofrezca ese navegador.
5. Abre desde el icono y comprueba que ves las tres pestañas y el menú compartido.

La oferta depende del navegador. La aplicación no muestra «instalada» por el mero hecho de aceptar una petición: espera el evento de instalación o detecta que ya se abre en modo aplicación. No solicita permisos de notificaciones, cámara, ubicación ni otros permisos nuevos.

La URL `127.0.0.1` del ordenador no permite instalar esta aplicación en los móviles. Tampoco se garantiza que un acceso directo tenga el mismo modo de apertura que una instalación PWA.

## Actualizar la aplicación

Al abrir o volver a la aplicación, el navegador puede detectar una nueva versión. Si hay una actualización preparada, aparece **Actualizar aplicación**.

- Termina y guarda o cierra los formularios antes de pulsarlo.
- Si queda un formulario abierto o un cambio sin guardar en personas por defecto, la aplicación explica que debes terminarlo y conserva la edición.
- Al actualizar, se activa la nueva versión y se recarga esa pestaña. Los datos guardados localmente se conservan.
- La activación desde otra pestaña no fuerza la recarga de un formulario que estés usando.
- Si no elegiste recordar el token, una recarga puede pedirlo de nuevo. Se introduce exclusivamente desde Ajustes.

El frontend se solicita a la red. Al publicar una nueva versión de código, actualiza también `VERSION` en `sw.js` para que se pueda ofrecer el aviso de actualización. La versión v3 de notas ya fue probada por el usuario en el móvil; v4 con VP está publicada y se prepara v5 con un gato, pendiente de subir. Los cambios exclusivos de recetas o menús en `data/shared.json` no necesitan cambiar esta versión ni volver a desplegar Pages.

El cambio de icono utiliza nuevas URL `icon-cat-*.png` en el manifiesto, además del favicon del gato. Las rutas antiguas de iconos también generan el gato para evitar entregar imágenes anteriores a clientes con referencias antiguas. Chrome puede pedir revisar y aceptar la actualización de identidad de la app instalada; es distinta del botón de actualización del código. No hace falta borrar datos ni reinstalar. El momento y la presentación dependen de la versión de Chrome. Véase la [documentación de Chrome sobre cambios de icono](https://developer.chrome.com/blog/improvements-to-web-app-updates).

### Si Android conserva el icono anterior

El usuario confirmó que el PNG VP directo se veía nuevo en el móvil, pero la instalación conservaba el icono viejo incluso después de reinstalar. No se ha determinado la causa exacta de esa instalación. No cambiar la URL del manifiesto, inicio ni alcance para forzar una aplicación distinta.

Después de subir el gato y confirmar el despliegue:

1. Abre `https://vicrg33.github.io/comidApp/icons/icon-cat-maskable-512.png` en Chrome y comprueba que ves el gato.
2. Abre la aplicación instalada y acepta **Revisar actualización de la aplicación**, si su menú ofrece el cambio de icono.
3. Si sigue antiguo, conecta el móvil a Wi-Fi y al cargador. Guarda las ediciones y comprueba **Guardado en GitHub** antes de cerrar la app.
4. En Ajustes de Android → Aplicaciones → Nuestro menú, pulsa **Forzar detención**, sin borrar almacenamiento ni caché.
5. En la barra de direcciones de Chrome escribe `chrome://webapks`. Busca **Nuestro menú** y verifica que corresponde a `https://vicrg33.github.io/comidApp/`. Si ofrece **Update**, púlsalo; el estado puede pasar a **Pending**.
6. Abre la app una vez, comprueba que carga y ciérrala; vuelve a forzar su detención. Espera unos minutos con Wi-Fi y cargador. Comprueba el resultado y acepta cualquier revisión de identidad ofrecida por Chrome.

Si no aparece Nuestro menú, no hay botón Update o falla, anota únicamente esos mensajes y la versión de Chrome para continuar el diagnóstico. No compartas la página completa ni datos del token. Este procedimiento de diagnóstico de WebAPK está descrito por el [equipo de Chrome](https://web.dev/articles/manifest-updates#test-manifest-updates); su disponibilidad depende del navegador y la instalación. Todavía no se ha probado en el móvil del usuario.

Resultado posterior del usuario: Update devuelve **Succeeded**, pero el icono sigue antiguo también en la ficha de Android. La ficha WebAPK apunta a URL, scope, inicio, identidad y manifiesto correctos; version code 1. No se considera resuelto. En el [código de Chromium](https://chromium.googlesource.com/chromium/src/+/main/chrome/android/java/src/org/chromium/chrome/browser/webapps/WebApkUpdateManager.java), una comprobación forzada sin cambios aplicables puede registrar SUCCESS sin instalar un paquete nuevo. Ese estado no confirma por sí solo que se haya sustituido el icono. Pendiente conocer la versión de Chrome del móvil; no se infiere a partir de Shell APK version.

## Qué se almacena en caché

El service worker conserva únicamente `offline.html`, una pantalla explicativa para cuando no puede abrir la aplicación por falta de red.

No almacena HTML de la aplicación, módulos, hojas de estilo, datos JSON, tokens, cabeceras de autorización ni respuestas de GitHub. Las peticiones a la API y los archivos de `data/` pasan directamente a la red. Los datos compartidos siguen leyéndose mediante la API y sus versiones, como en la fase 5.

Al activar una nueva versión se eliminan exclusivamente las cachés antiguas de este aviso dentro del mismo alcance. No se borran localStorage, el token guardado ni cachés de otras aplicaciones.

Si la aplicación ya estaba abierta cuando falla la red, siguen vigentes las reglas de fase 5: los cambios locales pendientes se conservan y no se presentan como guardados en GitHub. La PWA no añade un modo de edición offline ni precarga el recetario para abrirlo sin conexión.

## Rutas e iconos

- `manifest.webmanifest`: nombre, idioma español, modo `standalone`, colores e iconos PNG de 192 y 512 px, incluido uno `maskable`.
- `start_url` y `scope`: `./`, para funcionar en la raíz y bajo `/comidApp/`.
- Se omite un `id` explícito para que la identidad derive de `start_url`, conservando el subdirectorio. Un `id: "./"` se resolvería contra el origen y apuntaría a la raíz; se comprobó y corrigió durante la revisión real en Chrome.
- `src/pwa.js`: instalación, instrucciones y actualización voluntaria.
- `sw.js`: registro bajo la carpeta de la aplicación y aviso de navegación sin conexión.
- `icons/`: cara de gato en crema sobre verde oliva; SVG y PNG proceden de la misma geometría, dentro de la zona segura para máscaras.

Los PNG pueden regenerarse sin instalar herramientas adicionales:

```powershell
node scripts/generate-icons.mjs
```

## Revisar en el ordenador

La vista habitual es `http://127.0.0.1:4173/`. Si el servidor ya estaba iniciado antes de la fase 6, reinícialo para cargar los nuevos tipos de contenido del manifiesto: `Ctrl+C` en su terminal y después `npm.cmd run dev`.

Para comprobar el subdirectorio de Pages con un almacenamiento de prueba independiente, abre otra terminal:

```powershell
Set-Location D:\comidApp\nuestro_menu
$env:PORT = '4174'
$env:BASE_PATH = '/comidApp/'
npm.cmd run dev
```

Abre **http://127.0.0.1:4174/comidApp/**. Al usar otro puerto, su almacenamiento y su token son independientes de la vista habitual. Para probar el diseño no necesitas conectar GitHub: dispondrás de las recetas de ejemplo. La revisión de fase 6 dejó en esta vista un plato, una compra con un producto marcado y personas por defecto 3; esos datos de prueba no se enviaron al repositorio.

En Chrome puedes usar F12 y la emulación responsive para revisar 320, 390 y 768 px, además del escritorio. Comprueba pestañas, ventanas, desplazamiento vertical, foco visible, Tab y Escape.

En **Application → Manifest** deben aparecer el nombre, los iconos y una URL de inicio dentro de `/comidApp/`. En **Service workers** debe aparecer el worker activo con ese mismo alcance. En **Cache storage**, la caché `nuestro-menu-offline:/comidApp/:v2` debe contener únicamente `offline.html`.

Comprobaciones automáticas:

```powershell
npm.cmd run check
npm.cmd test
```

## Verificado y pendiente

Verificado en Chrome nativo, con la vista aislada bajo `/comidApp/`:

- Menú en escritorio, móvil de 390 px y móvil estrecho de 320 px; menú de tablet a 768 px.
- Recetario y formulario de receta a 320 px; foco inicial, avance con Tab y vuelta al botón de apertura con Escape.
- Ajustes a 320 y 768 px y oferta de instalación del navegador, sin instalar una aplicación de escritorio.
- Selección de una receta, guardado en menú, generación de siete productos, marcado de uno y compra a 320 px.
- Identidad y URL de inicio dentro del subdirectorio, worker activo y caché con una sola entrada: el aviso sin conexión.
- Caída real del servidor de prueba, aviso sin conexión y recuperación conservando menú y compra.
- Actualización real de worker v1 a v2: aviso, bloqueo con personas sin guardar, guardado y actualización conservando el valor.

Las pruebas automatizadas comprueban también la activación desde otra pestaña sin recarga forzada, la ausencia de intervención en API/datos/autorización y los tipos HTTP de la vista con subdirectorio. No sustituyen la instalación física ni una auditoría completa con lectores de pantalla.

Pendiente para fase 7: publicar HTTPS, instalar y abrir en los dos Android, comprobar icono y alcance, conectar el token desde la dirección definitiva y validar sincronización y una actualización tras el despliegue.

Referencias: [instalación de PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), [identidad del manifiesto](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/id), [actualización de PWA](https://web.dev/learn/pwa/update).
