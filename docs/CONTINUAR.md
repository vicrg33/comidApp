## Estado actual (2026-11-29): seguimiento del proyecto

La versión publicada conserva el resumen nutricional de una ración por plato y el icono de gato. El código compatible para eliminar personas llegó a `main` en `ab484a79efc396bb9d57a6f208497605c867be1d`; GitHub plugin confirmó que `data/shared.json` en `main` ya no contiene `people` ni `defaultPeople` (actualización de datos `f88b85fc9a26c6f74568743b4459181596dd8aab`). Falta confirmar que Pages termine esa publicación y que el usuario actualice/reinstale la PWA. La prueba en un segundo Android queda pendiente.

El número de personas ya no aparece en la interfaz ni interviene en el resumen: cada plato aporta una ración por persona y la compra conserva las raciones planificadas. La app purga los campos heredados de datos locales y remotos, deja de generarlos y todavía acepta el formato antiguo para facilitar la actualización. La limpieza del JSON ya está en `main`; la app instalada debe cargar la versión compatible antes de sincronizarlo.

Comprobaciones del cambio de compatibilidad: `npm.cmd run check`, `npm.cmd test` (70/70), `npm.cmd run build`, validación de `data/shared.json` con `validateShared` y búsqueda sin campos de personas. GitHub plugin confirmó el código y los datos limpios en `main`. Cambios de interfaz posteriores, pendientes de publicación: papelera arriba en el detalle del plato y papelera junto a cada plato en la vista semanal. La tarjeta blanca del plato ahora envuelve ambas acciones y llega hasta el icono. `npm.cmd run check` y `npm.cmd run build` pasan para estos cambios.

## Registro histórico: reconstrucción del recetario

Corrección posterior del merge real. update-index --refresh no resolvía siempre el rechazo de shared.json pese a git diff limpio. Reproducido en este repositorio. Restaurar temporalmente HEAD, ejecutar git add solo para shared.json y comprobar que el índice coincide con HEAD permitió el fast-forward de 38fb5cf a e9a7968. El publicador incluye ahora ese procedimiento y restaura los datos en finally. Después del diagnóstico se combinó explícitamente el JSON auditado con la versión anterior y HEAD remoto, sin conflictos. Resultado local con 111 recetas y menú idéntico al remoto e9a7968. Copia previa en .local/backup-antes-corregir-merge.json. La prueba de combinación incluye ahora core.autocrlf=true.

Corrección vigente del publicador. El comando normal combina shared.json mediante mergeShared usando HEAD como base común, el archivo local y origin/main recién descargado. Los cambios compatibles se validan y publican juntos. Solo las versiones incompatibles de una misma entidad detienen la subida con sus rutas. --comprobar calcula la combinación sin modificar archivos ni commits. --preferir-local sigue siendo una sustitución explícita opcional. Se comprobó la auditoría actual contra origin/main con cero conflictos, 111 recetas y menú remoto conservado. Seis pruebas del publicador pasan, incluido un cambio local de kcal junto a un cambio remoto de comensales. El acceso de red de esta terminal sigue fallando en git fetch. Pendiente ejecutar el comando normal desde PowerShell del usuario.

Auditoría posterior solicitada por el usuario. Se revisaron los 111 platos y se recalcularon las 98 recetas con ingredientes a partir de perfiles genéricos por 100 g y pesos unitarios, con kcal por ración y porcentajes energéticos P/HC/G. Las 13 comidas preparadas mantienen su estimación. La base fresca de GitHub tenía SHA 659b1b8bb8bbcb604fad07b7e1e1ce5f602a298f, con cambios de menú posteriores a la copia local. Se conserva íntegro ese menú, snapshots y compra. Datos previos remotos en .local/audit-current-from-github.json y copia previa local en .local/backup-antes-auditoria-20261129.json. Cambios aplicados solo a data/shared.json.

Se corrigieron errores sustanciales de nutrientes frente a cantidades en alubias verdes, huevos rellenos, pastel de atún y curris. Risotto de coliflor pasa a una ración para las cantidades proporcionadas por el usuario. Normalizados toppings/rellenos hacia nombres comunes, pimienta y jengibre, y aceite siempre en gramos (0,92 g/ml). Verduras enteras y fruta en unidades, espárragos y alcachofas de conserva también en unidades aproximadas. Hojas, setas variadas, judías verdes, cardo troceado, menestra y tomate procesado mantienen gramos porque no tienen una unidad práctica homogénea. Las equivalencias comestibles se documentan en nutritionEstimate de cada receta, sin cabecera nueva en la interfaz. Los perfiles son estimaciones genéricas, sin consulta de una base externa. Se conservan las variantes de platos existentes.

Validación individual de las 111 recetas, planificación y generación de compra para dos raciones correctas, incluidas las comidas preparadas con cero productos. Pruebas del proyecto 67/67 correctas. Auditoría pendiente de publicación. La prueba de altas simultáneas añadida en la revisión anterior también está pendiente de subir.

Incidencia móvil después de publicar db5b52a: conserva 31 recetas y muestra el error genérico de operación al conectar. Causa aún sin confirmar. Preparado empaquetado de Pages con nombres versionados por hash para todos los módulos y CSS, evitando mezclar módulos antiguos del navegador con datos nuevos. No cambia rutas de la PWA ni sus almacenes. Prueba de dependencias publicadas y build correctos. El formulario distingue ahora errores de validación remota/local y bloqueo/cuota del almacenamiento sin mostrar excepciones ni credenciales. Pendiente subir estos cambios y obtener el mensaje del móvil con la versión nueva. No borrar datos ni reinstalar.

El JSON completo perdido no se pudo recuperar; se conservan dos copias locales: la base de 31 recetas anterior a la reconstrucción (`.local/backup-shared-antes-reconstruccion-31-recetas.json`, SHA-256 `22ACE3204BA9615C7878B2C95788E06FB81C80B942393FD629B7D1A7CD70E35A`) y el JSON reconstruido de 111 recetas listo para subir (`.local/backup-shared-reconstruido-111-recetas.json`, SHA-256 `29779BF9AF441FE94D04478BA6044774AD5E9951A94D2373A13BFC4F98A9A2F1`). Se reconstruyó `data/shared.json` con la base, las 84 filas de `D:\comidApp\platos.csv`, sus anotaciones y este registro. Conserva el menú/snapshots/compra de la copia sin cambios. El resultado correcto es **111 recetas**: 31 existentes, 6 registros reutilizados/actualizados y 80 platos nuevos contando las dos variantes adicionales de «Carne a la plancha». Por ello se corrige el recuento previo de 112. La redacción y algunas cantidades son una reconstrucción, no una restauración byte a byte del archivo perdido.

La vista previa y `data/shared.json` pasan `validateShared`: 111 recetas, todas con nutrición y categoría; 13 comidas preparadas sin ingredientes, pasos ni tiempo; porcentajes P/HC/G válidos; kcal a menos del 15 % de la energía 4/4/9; nombres exactos únicos; menú idéntico a la copia. Las verduras enteras se expresan en unidades/fracciones cuando es práctico y se unificaron nombres de ingredientes habituales. «Ramen» y «Ramen SIN RECETA» se mantienen como opciones distintas (receta elaborada y comida preparada). Verificación completa: `npm.cmd run check`, `npm.cmd test` (66/66) y `npm.cmd run build` pasan.

La copia de 31 recetas se conserva. GitHub no se ha modificado. El usuario autorizó publicar el estado local en lugar del `shared.json` remoto; para subir los cambios desde la terminal PowerShell autenticada, seguir el comando al final de esta fase después de validar. El plugin GitHub se usará para confirmar el resultado remoto cuando esté publicado. No ejecutar `git push --force`.

Subida pendiente desde PowerShell (mantén intactos los datos locales y no ejecutes `git pull` antes):

Corregido el fallo real de `git merge`: después de restaurar temporalmente shared.json, Git conservaba estadísticas desactualizadas del índice. `git update-index --refresh` permitió el fast-forward local a `ae55dca`; el JSON reconstruido se restituyó mediante finally y mantiene SHA-256 `29779BF9AF441FE94D04478BA6044774AD5E9951A94D2373A13BFC4F98A9A2F1`. El publicador incluye ahora ese refresco y restaura el JSON en finally, incluso si falla la integración. No se ha hecho push durante este diagnóstico.

```powershell
Set-Location D:\comidApp\nuestro_menu
node scripts/subir-github.mjs --preferir-local
```

El script valida el JSON, incorpora `main` mediante fast-forward cuando es seguro, conserva el `shared.json` local autorizado y publica el código/documentación/datos sin force. Si vuelve a detenerse, copia el mensaje completo de Git; no ejecutes `git merge` manual ni uses `--force`.
# Continuación de comidApp

## Punto actual

**Petición vigente: unificar la publicación de código y recetas en un solo comando.** Implementado en scripts/subir-github.mjs. Uso normal: node scripts/subir-github.mjs; incluye cambios locales de data/shared.json junto al código, valida modelo y credenciales, recoge avances remotos mediante fast-forward cuando es seguro y sube sin force. Si local y remoto cambiaron shared.json, se detiene sin sobrescribir; si ramas divergen o Git ve solapamientos, también se detiene. No crea copias adicionales.

Opciones puntuales: --categorias para reclasificar; --recipebox para sustituir desde el CSV original exacto si se vuelve a proporcionar. Ninguna se ejecuta automáticamente. --comprobar combina con ellas y no modifica archivos/index/commits ni publica. Se ha retirado scripts/publicar-recetario-recipebox.mjs; sus funciones puras quedan en preparar-recipebox.mjs y sus efectos Git están unificados en subir-github. Este último sabe publicar eliminaciones de archivos rastreados, por lo que su propia subida retirará el publicador antiguo del remoto.

Git local mostraba categoría aplicada en 5cf6eab al empezar: las 31 recetas ya están importadas y reclasificadas. No volver a importar/reclasificar con el comando normal. Guías activas README, PUBLICAR, REEMPLAZAR_RECETARIO y EDITAR_RECETAS_JSON actualizadas. Los registros siguientes describen tareas anteriores y comandos retirados, no el próximo paso. Pendiente subir estos cambios desde la terminal del usuario con el comando normal y verificar con plugin. Sin cambios en frontend ni worker por esta unificación.

**Petición vigente: reclasificar las 31 recetas en las categorías originales y retirar Primero, Segundo y Postre del CSV.** Plugin confirma 31 recetas y categorías antiguas + CSV en data/shared.json, SHA 46ee7b131b7113bf7bceea1ccf541230908874d4. La sustitución anterior ya está publicada. Postres (plural) se conserva por ser categoría original; asignados bizcocho/tartas allí, salsas/pizza a Otros, sopas a Sopas y cremas, etc., con múltiples categorías cuando procede. Tabla completa en docs/ADAPTACION_RECIPEBOX.md.

Implementados recipeCategories/categoriesForRecipe en preparar-recipebox y modo --categorias en publicar-recetario-recipebox, para cambiar solo etiquetas y lista de categorías sin sustituir ingredientes, pasos, nutrición ni ediciones de las recetas. Retira solo las tres categorías antiguas (y alias 1o/2o); conserva Postres y personalizadas. Las recetas del CSV se reconocen por nombre o ID estable aunque se haya cambiado su nombre. Menú/snapshots/compra intactos. Sin copia adicional, conforme petición previa.

Vista previa comprobada contra shared.json local con 31 recetas; no cambia ningún otro campo de cada receta ni menu. Pendiente publicación desde PowerShell del usuario: Set-Location D:\comidApp\nuestro_menu y node scripts/publicar-recetario-recipebox.mjs --categorias --publicar. No hace falta reinstalar ni subir código de frontend para este cambio de datos. El CSV original ya no existe en la ruta original; el modo de categorías no lo necesita. No pedirlo ni reconstruirlo para esta tarea. No ejecutar sustitución completa otra vez.

Los siguientes registros son anteriores a esta reclasificación.

**Petición actual: reemplazar las 11 recetas compartidas por las 31 del CSV de RecipeBox.** El usuario confirma que el icono ya funciona; no seguir diagnosticándolo ni pedir versión de Chrome.

Archivo fuente `D:\comidApp\export_myrecipebox_csv_2026-11-29.csv`, 31 recetas, SHA-256 f72b519e98e32a16bceb2efffad881cb5387da339daddb52f97904f99a928475. Usuario autoriza expresamente eliminar recetas y adaptarlas, estimando kcal y macros por ingredientes. No reabrir autorización de esa sustitución. Se ha aplicado la habilidad de hojas de cálculo solo a la lectura/adaptación del CSV, sin modificar la fuente ni crear un workbook no solicitado.

Preparados scripts/preparar-recipebox.mjs (parser CSV, adaptación revisada y estimación genérica propia) y scripts/publicar-recetario-recipebox.mjs (sustitución y publicación desde terminal del usuario con Git normal). Informe docs/ADAPTACION_RECIPEBOX.md con valores y supuestos para cada receta; guía docs/REEMPLAZAR_RECETARIO.md. Payload validado en .local/recipebox-replacement.json y vista previa en .local/shared-recipebox-preview.json. Lectura del plugin de shared.json: SHA c232306ea7df7e6f99761c90ad2f6d30da410fbf, 11 recetas, 1 semana. Vista previa: 31 recetas y menu idéntico. El script toma datos remotos frescos al publicar, conserva menú/compra/snapshots, categorías previas y seedBatches, no hace copia adicional del recetario anterior y sube sin force, por solicitud expresa del usuario, y no cambia JSON hasta ejecutarse con --publicar. **Datos aún no sustituidos en GitHub.**

Se preparan aviso y supuestos de nutrición estimada en el detalle de Recetario (conservados al editar), worker v6, sintaxis y tests. 60 pruebas, check y build correctos. No hay recálculo nutricional automático ni importador en la interfaz. Perfiles P/HC/G estimados de forma genérica propia: no atribuir sus cifras a USDA; la descarga de su base falló por red. Kcal por ración desde 4/4/9 y alcohol residual aproximado; porcentajes normalizados sobre tres macros. Raciones de rangos: punto medio; aceite/pesos faltantes y alternativas documentados. Conservadas raciones grandes originales. Se corrige nota de congelación de sushi de 48 h a cinco días a −20 °C según AESAN, documentado.

Próximo paso para usuario: terminar cambios, Guardado en GitHub y cerrar app. En PowerShell: Set-Location D:\comidApp\nuestro_menu; git pull --ff-only origin main; si termina bien node scripts/subir-github.mjs; si termina bien node scripts/publicar-recetario-recipebox.mjs --publicar. Después verificar con plugin 31 recetas y menú conservado; pedir sincronizar app y revisar. No ejecutar scripts de publicación desde terminal del agente (red bloqueada); no repetir escrituras 403 del plugin sin cambios de acceso. No declarar completada sustitución hasta publicación verificada. Los registros del gato debajo son históricos.

**Fase 6 aprobada; fase 7 en curso, primer Android confirmado; segundo móvil no disponible.** El usuario confirma «Si funciona» a conexión/importación/instalación/apertura en el primer Android. No tiene el segundo de momento y pide continuar con cambios de la web. No bloquear esos cambios por la prueba pendiente. La subida y Pages están autorizados; no pedir de nuevo esa aprobación.

## Última petición — gato e instalación Android

Diagnóstico posterior a publicación: usuario ejecutó Update en chrome://webapks y actualización en la app; indica Succeeded, pero tanto inicio como ficha de Aplicaciones de Android conservan el primer icono. Aporta ficha WebAPK: package org.chromium.webapk.afc814c6af3b67640_v2, shell 195, version code 1, owning browser com.android.chrome, URI/scope/start/id todos https://vicrg33.github.io/comidApp/, manifiesto correcto sin query. Comprobación final coincide en segundo exacto con última consulta. No son direcciones equivocadas. Falta aún versión de Chrome solicitada antes; no inferirla de shell 195.

Revisión de código primario Chromium WebApkUpdateManager.java (main): si no hay razones de actualización, una solicitud forzada registra SUCCESS sin instalar APK (onGotManifestData, !needsUpgrade). También hay ramas que conservan icono anterior y filtros por diferencia de icono. Esto demuestra que Succeeded no acredita reemplazo de icono; no demuestra cuál rama ejecuta el Chrome del usuario. No afirmar causa exacta ni prometer otro ciclo Update. Obtener versión de Chrome para determinar compatibilidad; no cambiar identidad/manifiesto/inicio para crear otra instalación sin explicar esa alternativa. No se han cambiado archivos de aplicación en este diagnóstico.

El usuario responde que el PNG directo VP se ve nuevo en Chrome del móvil, aunque la app instalada mantiene el icono antiguo incluso tras reinstalar por su cuenta. Ahora pide cambiar VP por un gato y ayudarle a que aparezca. No insistir en reinstalar ni borrar datos.

Preparado localmente gato crema/oliva, SVG y PNG desde una misma geometría en scripts/generate-icons.mjs. Nuevos recursos `favicon-cat.svg`, `icon-cat-192.png`, `icon-cat-512.png` y `icon-cat-maskable-512.png`, enlazados desde index/manifiesto. También se regeneran las rutas antiguas con el gato para compatibilidad. Worker v5 y prueba de limpieza actualizada. Se conserva manifiesto en su URL, identidad, nombre, inicio y scope. PNG revisado visualmente. Pendiente de subir desde la terminal del usuario y comprobarlo en su móvil.

Procedimiento de ayuda completo en docs/PWA.md: tras publicar, abrir el PNG del gato para confirmar recurso; revisar actualización de identidad si Chrome la ofrece. Si sigue antiguo, Wi-Fi/cargador, guardar y cerrar, Forzar detención de Nuestro menú, abrir chrome://webapks en Chrome, localizar la app por su URL y solicitar Update si existe. Abrir/cerrar/forzar detención según documentación oficial, esperar y comprobar. Si no hay app o botón, pedir ese dato y versión de Chrome. No es una solución ya probada en el dispositivo. Instrucciones anteriores sobre VP conservadas debajo solo como historial.

Cambio de notas ya subido en `25da821`: plugin confirma notas y worker v3. El usuario inicialmente no veía el cambio en móvil y luego confirma «Ah ya funciona» tras las indicaciones de actualizar/volver a abrir. Se da por validada esa actualización sin reinstalar.

Cambio actual solicitado: icono con V y P. Implementado con líneas claras sobre fondo verde oliva en SVG, generador PNG y nuevos archivos `icon-vp-192.png`, `icon-vp-512.png`, `icon-vp-maskable-512.png`, `favicon-vp.svg`. Manifiesto e index enlazan las URL nuevas; se conservan identidad, nombre, start_url y scope. Worker v4 y prueba de limpieza actualizada. Los iconos anteriores quedan sin referencias activas para compatibilidad. PNG revisado visualmente. Falta subir y comprobar icono instalado. Chrome puede pedir aceptar la actualización de identidad; no es lo mismo que el botón Actualizar aplicación del código. No indicar borrar datos ni reinstalar. Referencia oficial en docs/PWA.md.

Actualización del diagnóstico de icono: código ya subido en `4575387`. El usuario ve VP en Chrome pero el icono instalado sigue antiguo incluso tras desinstalar/reinstalar por su cuenta. No recomendar repetir ese paso ni borrar datos. Plugin confirma el manifiesto con URL VP, index con favicon VP y ambos PNG 512 normales/maskable con SHA `f6c8222e5aa061d42d1f9fe1e3c31f8f4fc0cd9e`, idéntico al PNG local revisado. El endpoint GET de Actions mediante `github_fetch` confirma que la ejecución `46257281352` del commit `4575387` terminó con success. La herramienta web sigue sin acceder directamente a Pages. No atribuir el problema a caché como diagnóstico confirmado.

Pregunta asíncrona pendiente: pedir abrir en Chrome del móvil https://vicrg33.github.io/comidApp/icons/icon-vp-maskable-512.png e indicar si ve VP, icono antiguo o error. Esa respuesta distinguirá el recurso servido al móvil de la identidad que conserva la instalación. Luego investigar la instalación/WebAPK según resultado y versión de Chrome. Consultadas documentación oficial de actualizaciones Chrome 144 y manifest-updates; no se han hecho cambios de código para este diagnóstico.

Proyecto: `D:\comidApp\nuestro_menu`. Repositorio público único: `vicrg33/comidApp`, rama `main`, remoto HTTPS configurado. La fase 5 quedó validada por el usuario: lectura/escritura reales, segundo navegador, cambio recibido sin conflicto, conflicto deliberado y elección de versión, token inválido conservando la conexión previa y recuperación Offline → No throttling. Código final de fase 5 subido, commit `6b28690`; el plugin verifica `GitHubError.name`. Datos compartidos en `data/shared.json`, cuyo historial y contenido deben conservarse.

El usuario confirma «Si aparece, y la web abre desde ese enlace». Git local muestra el commit `bde28ed` y árbol limpio antes de este registro. El plugin verifica realmente en main `.github/workflows/pages.yml`, `manifest.webmanifest` y `sw.js` v2. También está incluido el tutorial `docs/EDITAR_RECETAS_JSON.md`. No borrar ese trabajo ni incluir tokens en archivos, comandos, capturas, URLs o chat. Esta actualización documental queda local hasta una próxima subida.

## Publicación preparada y petición pendiente

- `.github/workflows/pages.yml` comprueba sintaxis/pruebas y publica `dist` mediante acciones oficiales, sin PAT. Se activa por código/configuración, nunca por commits exclusivos de datos, o manualmente. Requiere elegir **GitHub Actions** en Settings → Pages.
- `scripts/build-pages.mjs` empaqueta solo HTML, módulos, estilos, iconos, manifiesto, worker y aviso. No copia datos ni documentación; rechaza recursos imprevistos y elimina residuos de dist. Este directorio está ignorado por Git.
- La herramienta de subida incluye el workflow y actualiza su mensaje de commit. `docs/PUBLICAR.md` describe publicación y primera conexión: en la URL nueva se deben importar los datos existentes de GitHub, sin publicar las muestras sobre ellos.
- Comprobación final de esta fase: **58 pruebas satisfactorias**, sintaxis y build. Las pruebas de subida usan un remoto temporal local, sin acreditar publicación real.
- El plugin confirma lectura; no repetir escrituras rechazadas sin cambio de acceso. Chrome nativo vuelve a fallar dos veces con «failed to activate captured window» tras refrescar selección; se abandona ese intento.

Se ha pedido al usuario por pregunta asíncrona activar GitHub Actions en https://github.com/vicrg33/comidApp/settings/pages y ejecutar desde su PowerShell:

```powershell
Set-Location D:\comidApp\nuestro_menu
git pull --ff-only origin main
if ($LASTEXITCODE -eq 0) { node scripts/subir-github.mjs }
```

La petición de subida ya está resuelta: el usuario confirma Código subido y apertura en https://vicrg33.github.io/comidApp/. El plugin confirma los archivos indicados arriba. La herramienta web no puede acceder directamente a esa URL (Internal Error); no se ha inspeccionado la ejecución de Actions ni el comportamiento HTTPS con navegador del agente. No interpretar esa limitación como fallo del sitio, cuya apertura confirma el usuario.

Petición del primer Android resuelta favorablemente por el usuario. El segundo móvil no está disponible. Continuar con la actualización de notas solicitada y su publicación; cuando haya segundo móvil, comprobar instalación y sincronización entre ambos. Falta además validar actualización en el sitio definitivo. Fase 7 sigue sin cerrar por esas pruebas físicas.

## Acuerdos vigentes

Leer las especificaciones y el prompt del proyecto; `docs/DECISIONES.md` prevalece sobre requisitos antiguos. Fases 0–5 aprobadas. Al terminar cada fase, resumir cambios, pruebas y límites, y esperar aprobación de la siguiente.

HTML/CSS/JavaScript modular sin dependencias de producción; único repositorio público para código y JSON y futuro Pages. Dos Android y un único PAT compartido con Contents lectura/escritura, limitado al repositorio, introducido exclusivamente en Ajustes y recordado solo con consentimiento.

Personas por comida/cena independientes de raciones; kcal por ración y macronutrientes solo en porcentajes, tolerancia ±0,1 puntos normalizada a 100 %. Snapshots conservados también en menús actuales y futuros. Las raciones de consulta del Recetario son temporales; las del Menú se guardan. Fuera de casa exige quitar antes los platos. Compra se actualiza al pulsar Generar: restablece cantidades automáticas, conserva manuales y desmarca cambios efectivos de cantidad. Borrar compra requiere confirmación y no toca el menú. Sin funciones descartadas.

## Implementación de fase 6

- `manifest.webmanifest`, PNG 192/512 y maskable, y generador `scripts/generate-icons.mjs` sin dependencias. `start_url` y `scope` relativos. Se omite `id` explícito: Chrome resolvía `id: ./` contra el origen; sin él la identidad conserva la URL de inicio bajo `/comidApp/`.
- `src/pwa.js`: instalación desde Ajustes si el navegador la ofrece, instrucciones alternativas, aviso de actualización y recarga voluntaria. Bloquea recarga con modal abierto o personas por defecto modificadas sin guardar; otra pestaña no fuerza recarga.
- `sw.js`, VERSION v2: navegación desde red, solo almacena `offline.html`; no guarda frontend, JSON, API ni autorización. Limpia solo cachés antiguas de su scope. No añade nuevo modo de edición offline.
- Foco inicial y retorno al cerrar ventanas, ajustes de textos largos y zonas seguras móviles, retirada de textos de fase/prototipo. Corregidos singular «1 día» y un aviso obsoleto de Compra.
- `scripts/dev.mjs`: MIME de manifiesto y `BASE_PATH` opcional para probar subruta. `scripts/subir-github.mjs` incluye los archivos PWA. No hay workflow Pages todavía.
- Documentación: `docs/PWA.md`, README, DECISIONES y FASES. En la fase 7 se añade `docs/PUBLICAR.md` y el workflow de Pages.

## Pruebas y vista de revisión

`npm.cmd run check` y `npm.cmd test`: **57 pruebas** (48 anteriores, 8 de PWA y 1 HTTP de subdirectorio). Revisar el resultado final de estos comandos si se realizan cambios nuevos. Pruebas con navegador simulado para algunas políticas PWA y servidor HTTP real temporal para rutas/tipos. Los detalles y límites están en FASES y PWA.

Revisión real en Chrome nativo: menú de escritorio, 390 y 320 px; recetario y formulario a 320; Ajustes 320/768; menú y compra a 768 y compra a 320. No se observó desbordamiento horizontal en esas vistas. Foco en Nombre, Tab y Escape con retorno al botón de apertura comprobados. Chrome ofrece instalación; no se instaló una PWA de escritorio.

Recorrido aislado: añadir Arroz con verduras y huevo al lunes, generar 7 productos, marcar aceite y ver progreso 1/7. DevTools confirma identidad/inicio/scope en `/comidApp/`, worker activo y caché v2 con solo offline.html. Caída real del servidor de prueba → aviso sin conexión → reinicio y reintento conserva menú/compra. Actualización real v1→v2: bloquea recarga con personas 3 sin guardar, permite tras guardar, recarga manteniendo 3 y retira aviso/caché vieja.

Vista de revisión activa: **http://127.0.0.1:4174/comidApp/**. Sesión de servidor de herramientas 59679 (puede no persistir tras reinicio de herramientas). Se arrancó con PORT=4174 y BASE_PATH=/comidApp/. Tiene almacenamiento separado, 10 recetas de ejemplo, un plato, compra y personas por defecto 3. No se configuró token ni se enviaron esos datos a GitHub. El servidor habitual de 4173 se conserva y su almacenamiento no se ha modificado. Chrome quedó en la vista de prueba de Ajustes, con DevTools y emulación cerrados.

Si hay que arrancar de nuevo:

```powershell
Set-Location D:\comidApp\nuestro_menu
$env:PORT = '4174'
$env:BASE_PATH = '/comidApp/'
npm.cmd run dev
```

Comprobar puerto antes de arrancar otro servidor. El servidor habitual de 4173 que venía de fase 5 necesita reiniciarse para cargar los MIME nuevos; los archivos JS/HTML nuevos sí se leen desde disco. No confundir los datos de prueba de 4174 con los compartidos de 4173 o de la futura URL HTTPS.

## GitHub y herramientas

El plugin GitHub lee la cuenta y el repositorio. Sus escrituras devolvieron 403 Resource not accessible by integration; no repetirlas sin un cambio de acceso. La terminal del agente no alcanza GitHub. El usuario ha subido código correctamente desde su PowerShell con la autenticación normal de Git, sin PAT en comandos.

Para la próxima subida desde su terminal, incorporar antes commits de datos con `git pull --ff-only origin main` y ejecutar `node scripts/subir-github.mjs`. Si algo falla, revisar sin forzar ni descartar trabajo. El script conserva JSON/historial y rechaza divergencias. Sus pruebas usan repositorios temporales locales. `git -c safe.directory=D:/comidApp/nuestro_menu ...` evita el distinto propietario del sandbox sin tocar la configuración global. Usar `npm.cmd`, no npm.ps1.

El host de automatización de navegador no está disponible. El control nativo con la habilidad computer-use y @oai/sky sí funcionó tras activar/restaurar la ventana minimizada. Seleccionar desde el inventario, activar y refrescar. Algunos clics por índice devuelven coordinate input geometry is unavailable; usar capturas nuevas y coordenadas. La propiedad de foco del árbol de accesibilidad podía quedarse en la barra de direcciones: comprobar foco visualmente antes de escribir. No leer ni revelar el token. Al envolver resultados de node_repl en functions, reenviar los bloques de imagen con image(), nunca serializar sus datos con text().

## Próximo paso

La fase 6 ya está aprobada. Continuar la publicación autorizada según la petición pendiente al principio de este documento. Falta verificar subida y despliegue real, HTTPS, instalación/icono/alcance en ambos Android y sincronización/actualización desde la URL definitiva. No se afirma una auditoría completa con lectores de pantalla ni instalación física realizada. Registrar resultados y esperar aprobación final al completar la fase 7.



## Actualización vigente: macros en gramos por ración

El usuario aprueba sustituir la visualización de porcentajes por gramos. Implementación local: modelo principal «macrosGrams» (P/HC/G por ración); migración de las 111 recetas de data/shared.json y sus snapshots guardados, conservando «macros» como porcentajes derivados para versiones anteriores. Conversión aplicada desde los porcentajes ya auditados mediante P=kcal*P%/400, HC=kcal*HC%/400 y G=kcal*G%/900; no se recalcularon las kcal ni ingredientes. Formulario y detalle de recetas muestran gramos. En menú, las barras segmentan según gramos y la longitud total escala con kcal (máximo visual 800 kcal); el resumen nutricional y la vista por día indican gramos por persona y día. Recetas antiguas de almacenamiento local se convierten al leerlas y mantienen compatibilidad.

Fase pendiente de revisión del usuario. Los cambios locales aún no están publicados. El usuario preguntó si los porcentajes se han pasado a gramos: sí, los datos compartidos locales ya incluyen «macrosGrams» para las recetas y snapshots. Después de entregar el resumen de cambios y comprobaciones, esperar aprobación antes de iniciar otra fase.

### Regresión corregida al añadir platos

El usuario reporta `Cannot read properties of null (reading 'valueAsNumber')`. Causa: el selector compacto ya no incluye el campo `data-for` de raciones, pero el submit aún lo consultaba. Ahora la selección normal usa las raciones base de la receta; la selección desde el recetario conserva las raciones elegidas. `selectedServings` tiene una prueba de regresión.

La primera suite detectó además que la validación estaba mutando snapshots para añadir gramos. Se separó normalización de validación, sin alterar datos al validar; el flujo de sincronización y el publicador normalizan explícitamente antes de combinar o guardar. Validación sintáctica y `npm.cmd test`: **69/69 pruebas pasan**. `npm.cmd run build` también pasó tras la corrección de selección. GitHub `main` aún contiene la versión anterior, confirmado con el plugin.

El usuario aprueba la publicación. Intento local de `node scripts/subir-github.mjs` se detuvo en `git fetch` por falta de acceso de red en el terminal del agente; no se modificó el remoto. El plugin GitHub sigue siendo de solo lectura (sus escrituras ya habían devuelto 403). La habilidad computer-use prohíbe automatizar terminales Windows. Pendiente que el usuario ejecute desde su PowerShell autenticado: `Set-Location D:\comidApp\nuestro_menu` y `node scripts/subir-github.mjs`. No usar `--force`; si falla, revisar su salida completa.

### Quitar número de personas

El usuario aclara: quitar el campo de personas y asumir una ración por persona. La interfaz del menú y Ajustes ya no solicita ni muestra personas; los datos `people`/`defaultPeople` quedan ocultos y se mantienen como legado compatible con versiones antiguas. El resumen nutricional divide los totales de cada plato entre las raciones planificadas y suma una ración de cada plato por persona; la compra conserva el escalado por las raciones que se preparan. El resumen semanal sigue mostrando promedio diario en los días con platos; el detalle muestra una ración de cada plato en ese día. `npm.cmd run check`, `npm.cmd test` (69/69) y `npm.cmd run build` pasan. Usuario aprueba subir; commit `1f33e8659edb34ace487b7b185de3c5ea3518274` verificado en `main`; Pages Actions #13 terminó en `success` (https://github.com/vicrg33/comidApp/actions/runs/46303152727). El cambio se publicó; los cambios de compatibilidad de la sección superior son posteriores y locales.
