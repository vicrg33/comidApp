# Sustituir el recetario por el CSV de RecipeBox

Petición del usuario: eliminar las recetas actuales y sustituirlas por las del archivo `D:\comidApp\export_myrecipebox_csv_2026-11-29.csv`, adaptando el formato y estimando nutrición por ingredientes. No se añade una función de importación a la interfaz.

## Actualización de categorías tras la importación

Las 31 recetas ya están en GitHub, verificadas mediante el plugin. El usuario solicita retirar Primero, Segundo y Postre del CSV y usar las categorías originales. Postres (plural), la categoría original, se conserva para bizcocho y tartas. Asignaciones completas en [ADAPTACION_RECIPEBOX.md](ADAPTACION_RECIPEBOX.md).

Para aplicar **solo categorías**, sincronizar y cerrar la app y ejecutar:

```powershell
Set-Location D:\comidApp\nuestro_menu
node scripts/publicar-recetario-recipebox.mjs --categorias --publicar
```

El modo `--categorias` no necesita el CSV, no reimporta recetas y conserva identificadores, nombres editados, cantidades, pasos, nutrición, menú y compra. Descarga main antes de trabajar y hace push sin force. No crea copia adicional. El resultado esperado es **Categorías publicadas: 31 recetas conservadas, sin modificar ingredientes ni nutrición.** No ejecutar el modo de sustitución completo para este cambio.

El CSV original ya no está en la ruta anterior durante esta actualización; no se ha recreado ni se necesita para reclasificar. Para una importación futura sí habrá que proporcionar de nuevo el archivo revisado.

## Preparación realizada

Se han preparado y validado 31 recetas. El informe [ADAPTACION_RECIPEBOX.md](ADAPTACION_RECIPEBOX.md) describe kcal, porcentajes P/HC/G, raciones y supuestos de cantidades. Los perfiles nutricionales son estimaciones genéricas propias, sin analíticas ni etiquetas de las marcas. Se han conservado las raciones abundantes de origen; no reducir las kcal solo porque parezcan altas.

`scripts/preparar-recipebox.mjs` lee el CSV UTF-8 con campos entrecomillados, comas, saltos de línea y comillas escapadas. La adaptación está revisada para este archivo concreto: comprueba su SHA-256 y títulos; otro CSV requiere revisión. Conserva instrucciones, ingredientes originales y metadatos útiles dentro de cada receta, además de los ingredientes normalizados. La preparación está en `.local/recipebox-replacement.json` y no se publica como archivo independiente.

La vista previa validada pasa de 11 a 31 recetas y conserva íntegramente la semana compartida. **La vista previa no acredita publicación**. La sustitución real se realiza con la última versión remota al ejecutar el paso siguiente.

## Publicar desde PowerShell del usuario

Antes de ejecutar, terminar las ediciones de la app, esperar **Guardado en GitHub** y cerrarla durante la sustitución. No borrar datos ni desinstalar.

Desde otra terminal PowerShell:

```powershell
Set-Location D:\comidApp\nuestro_menu
git pull --ff-only origin main
if ($LASTEXITCODE -eq 0) { node scripts/subir-github.mjs }
if ($LASTEXITCODE -eq 0) { node scripts/publicar-recetario-recipebox.mjs --publicar }
```

La primera subida publica los cambios de interfaz y herramientas; no sustituye el JSON. La segunda herramienta hace la sustitución de datos y crea un commit separado. El resultado esperado es **Recetario publicado: 31 recetas. Menú y compra conservados.** Si un comando falla, detenerse y revisar su mensaje; no usar `--force` ni ejecutar los siguientes manualmente para saltar el error.

La integración GitHub sigue rechazando escrituras con 403 y la terminal del agente no accede a GitHub. Estos comandos usan la autenticación habitual de Git en la terminal del usuario. No poner el PAT de la aplicación en comandos ni chat.

## Protecciones de la herramienta

- Comprueba archivo revisado, modelo, repositorio y rama, índice vacío y ausencia de cambios locales previos en `data/shared.json`.
- Descarga main y solo permite incorporación fast-forward. Exige no tener commits locales pendientes antes del commit de datos.
- Conserva categorías previas y marcadores de ejemplos; sustituye solo la lista de recetas y añade las categorías y marcador de esta carga.
- Conserva todo `menu`, incluyendo personas, semanas, notas, snapshots y compra. Los platos planificados no se sustituyen por las recetas nuevas.
- Por petición expresa del usuario, no guarda ninguna copia adicional del recetario anterior. El historial ya existente de GitHub se conserva, sin reescribirlo.
- Valida el documento completo, prepara y crea un commit únicamente para `data/shared.json`, y hace push sin force. Si otro dispositivo avanza main, el push se rechaza; conservar todo y revisar el conflicto.
- Si ya está aplicada exactamente la adaptación, no crea otro commit. No ejecutar otra vez después de editar las recetas nuevas: volvería a sustituirlas por esta versión del CSV.

Para una comprobación sin publicar, ejecutar `node scripts/publicar-recetario-recipebox.mjs`. Genera únicamente una vista previa en `.local` tras leer GitHub.

## Verificar en la app

Cuando termine la subida, volver a abrir la aplicación. Pulsar **Actualizar aplicación** si se ofrece para cargar el aviso de nutrición estimada. Después cerrar formularios y pulsar **Sincronizar ahora**.

Comprobar 31 recetas, categorías Primero/Segundo/Postre/Otros, ingredientes, raciones y aviso de estimación en el detalle. Revisar las recetas con cantidades asumidas antes de planificar. Comprobar que menú, notas y compra siguen como estaban. Si aparece un conflicto, revisar ambas versiones sin elegir a ciegas.

Los cambios exclusivos de datos no requieren otro despliegue de Pages ni reinstalar la aplicación. El aviso de interfaz sí acompaña una versión de frontend (worker v6). La nutrición no se recalcula al editar ingredientes: conserva el funcionamiento manual acordado.
