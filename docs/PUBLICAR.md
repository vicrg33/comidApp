# Publicar y poner en marcha en Android

## Estado

La fase 6 está aprobada. El usuario confirma la subida y apertura de **https://vicrg33.github.io/comidApp/**. El plugin verifica el workflow, manifiesto y worker publicados en main; el código corresponde al commit `bde28ed`. La fase 7 sigue pendiente de pruebas físicas en ambos Android. La herramienta web del agente no ha podido inspeccionar directamente el sitio HTTPS.

## Primera publicación

1. En [Settings → Pages del repositorio](https://github.com/vicrg33/comidApp/settings/pages), elige **GitHub Actions** en **Build and deployment → Source**. No selecciones despliegue desde una rama ni hace falta crear otro repositorio.
2. Abre PowerShell en el ordenador, manteniendo abierta la terminal del servidor si la necesitas. Ejecuta:

   ```powershell
   Set-Location D:\comidApp\nuestro_menu
   node scripts/subir-github.mjs
   ```

   El mismo comando publica código y cambios locales del JSON. Combina automáticamente las recetas, el menú y la compra mediante la versión común y valida el resultado antes de integrar el avance remoto mediante fast-forward. Si dos versiones de la misma receta, comida o producto son incompatibles, se detiene e indica cuáles requieren resolución. Usa la autenticación habitual de Git. Mantén el PAT de la aplicación exclusivamente en Ajustes. Detalles en [REEMPLAZAR_RECETARIO.md](REEMPLAZAR_RECETARIO.md).
3. Abre [Actions](https://github.com/vicrg33/comidApp/actions) y espera a que **Publicar web en Pages** termine en verde. Si la primera ejecución ocurrió antes de activar Pages y falló, entra en ese workflow y usa **Run workflow → main → Run workflow** después del paso 1.
4. Abre **https://vicrg33.github.io/comidApp/** y comprueba las tres pestañas y Ajustes. Si muestra 404 mientras se está publicando, espera a que termine la ejecución y vuelve a cargar.

El plugin GitHub permite leer y verificar archivos, pero sus escrituras devolvieron 403. La terminal del agente tampoco accede a GitHub. Por eso la subida se hace desde PowerShell del usuario. No se necesita cambiar el PAT compartido ni ampliar sus permisos para esta publicación.

## Qué publica el workflow

`.github/workflows/pages.yml` ejecuta sintaxis, pruebas y `npm run build`, y publica únicamente `dist`. El script `scripts/build-pages.mjs` copia HTML, manifiesto, worker, módulos, estilos e iconos. No copia JSON compartido, documentación, pruebas, herramientas ni `.git` o `.env`. Los datos siguen leyéndose de la API, con independencia del despliegue.

El workflow se activa al cambiar código o su configuración en `main`, o manualmente. Un commit que solo cambia `data/shared.json` no provoca un despliegue; una edición de recetas no requiere publicar de nuevo la web. El trabajo de publicación usa los permisos de Pages y OIDC de GitHub Actions, sin secretos ni PAT añadidos al repositorio.

Configuración basada en la [documentación oficial de workflows de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Conectar e instalar en cada Android

1. Abre la URL HTTPS definitiva en Chrome, sin modo incógnito.
2. En **Ajustes → Conectar con GitHub**, introduce el PAT solo en el campo de la aplicación. Elige recordarlo únicamente si quieres. No lo envíes por chat.
3. Pulsa **Comprobar conexión**. En la primera sincronización de esta dirección, elige **usar/importar los datos de GitHub** para recuperar lo compartido. El origen HTTPS tiene almacenamiento independiente de `127.0.0.1`; puede mostrar las recetas de ejemplo inicialmente. No publiques esas muestras encima de los datos existentes. Si aparecen opciones o conflictos que no reconoces, detente antes de elegir.
4. Espera **Guardado en GitHub** y comprueba recetas, menú y compra.
5. En **Ajustes**, pulsa **Instalar aplicación** o sigue **Cómo instalar** desde el menú de Chrome. Acepta la instalación y abre desde el icono.
6. Repite en el segundo móvil. Si pide conectar de nuevo, introduce el mismo PAT únicamente en Ajustes.

Detalles sobre instalación, actualización y caché en [PWA.md](PWA.md).

## Validación antes de cerrar la fase 7

- En ambos Android, abrir desde el icono y comprobar nombre, icono, tres pestañas, Ajustes y ausencia de desbordamiento.
- Cambiar una nota de una comida y esperar **Guardado en GitHub**; comprobar que llega al otro móvil. Repetir con una marca de comprado, usando la misma semana.
- Cerrar y volver a abrir la aplicación instalada: comprobar conservación de datos y conexión según la elección de recordar token.
- Revisar compartir compra mediante el selector nativo del móvil, sin enviar nada si solo se está comprobando.
- Verificar una actualización posterior de código mediante **Actualizar aplicación**, conservando datos y protegiendo formularios abiertos.

Estas pruebas requieren participación del usuario y no se consideran hechas por pasar las pruebas locales. Al completarlas, registrar sus resultados en FASES y esperar la aprobación final.

## Publicaciones posteriores

Para modificar recetas, sigue [EDITAR_RECETAS_JSON.md](EDITAR_RECETAS_JSON.md): actualizar el JSON y subirlo basta; la web lo recoge por sincronización. Para cambios de código, comprueba sintaxis/pruebas, cambia `VERSION` en `sw.js` si corresponde una actualización de la aplicación y repite la subida. El workflow vuelve a publicar el frontend. No borres datos del sitio ni reinstales para actualizar.
