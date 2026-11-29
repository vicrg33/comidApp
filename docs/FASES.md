# Plan y registro de fases

## Plan aprobado

| Fase | Alcance | Aceptación |
|---|---|---|
| 0 | Análisis, maquetas, herramientas y arquitectura | Plan y decisiones revisados por el usuario. Completada y aprobada. |
| 1 | Base y prototipo navegable, Git local | Revisar móvil, tablet, escritorio, pestañas y ventanas. Esperar aprobación. |
| 2 | Modelo y recetario funcional | CRUD, categorías múltiples, ingredientes, validaciones y macros comprobados. |
| 3 | Menú semanal | Raciones, notas, fuera de casa, snapshots, historial y nutrición comprobados. |
| 4 | Compra | Generación, borrado, agregación, edición, comprado, manuales y compartir comprobados. |
| 5 | GitHub y sincronización | Lectura/escritura real, dos navegadores, conflictos y errores comprobados. |
| 6 | PWA y validación integrada | Instalación preparada, actualización, accesibilidad y responsive. |
| 7 | Pages y puesta en marcha | HTTPS real, dos Android, sincronización e instrucciones definitivas. |

Cada fase requiere objetivo, alcance y criterios de aceptación antes de empezar; al terminar, resumen de cambios y pruebas, seguido de aprobación del usuario.

## Fase 1

Objetivo: disponer de una base visual revisable antes de construir la persistencia y el comportamiento de negocio.

Incluye navegación entre las tres pestañas y Ajustes, semana actual calculada con fecha local, datos de muestra, filtros y búsqueda de ejemplos, detalle de receta, selector visual y formulario de nueva receta. La compra muestra Generar y Borrar; las acciones de futuras fases no simulan guardados. No se reciben ni almacenan credenciales.

Archivos nuevos: `.gitignore`, `package.json`, `index.html`, `src/app.js`, `src/demo.js`, `src/styles.css`, `scripts/dev.mjs`, `icons/favicon.svg`, `README.md`, `docs/DECISIONES.md` y este registro. Git inicializado en rama `main`, sin remoto y sin commits todavía.

### Comprobaciones realizadas

- Sintaxis JavaScript con `npm.cmd run check`.
- Servidor local: HTTP 200 para documento, módulos, estilos e icono.
- Revisión real en Chrome de navegación, filtro Carnes y apertura del detalle de Pollo al curry.
- Revisión visual en Chrome con emulación responsive de 320, 390, 400 y 768 px y vista de escritorio; menú a 320 y 768 px, recetario a 320 y 400 px, compra y ajustes a 320 px, ajustes a 768 px.
- Detectado contador de compra partido a 320 px: corregido y verificado en Chrome para mantener «2 / 8» en una línea.
- Formulario revisado a 320 px, incluidos campos de macros mediante desplazamiento vertical y cierre con Escape. Selector de platos revisado a 390 px.
- Navegación a la semana siguiente y vuelta a la actual verificadas.
- Detectado conflicto entre enlace de salto al contenido y navegación por fragmento: corregido mediante foco directo en el contenido.

### Límites de verificación

Las muestras de nutrición y compra son ilustrativas. No se han probado operaciones de negocio, almacenamiento, sincronización, despliegue ni instalación PWA, que pertenecen a fases posteriores. No se ha probado en Android físico.

Chrome mostró mensajes sobre un listener asíncrono y un canal de mensajes cerrado. El prototipo no usa APIs de extensiones ni listeners asíncronos; parecen proceder de una extensión del perfil, pero no se ha confirmado su origen. No se declara una consola libre de errores.

El acceso al navegador integrado no estaba disponible; la revisión se realizó controlando la ventana nativa de Chrome. Git detecta distinto propietario al ejecutar desde el usuario de sandbox: las comprobaciones usan `git -c safe.directory=D:/comidApp/nuestro_menu ...` solo para esa ejecución, sin cambiar configuración global.

Estado: implementación visual lista para revisión; aprobación del usuario pendiente antes de la fase 2.

## Fase 2

Fase 1 aprobada por el usuario: «Está muy bien, seguimos».

Objetivo: recetario funcional, categorías múltiples, validaciones, macros y escalado. Persistencia provisional local, sin adelantar la sincronización ni modificar la lógica del menú o compra.

Implementado:

- Crear, consultar, editar y borrar recetas con confirmación. Recetario real inicialmente vacío, independiente de los ejemplos del menú.
- Búsqueda sin distinguir acentos/mayúsculas, filtro por categorías y orden alfabético español.
- Ingredientes dinámicos, autocompletado de nombres previos, normalización de espacios/mayúsculas, unidades predefinidas y «al gusto» sin cantidad numérica.
- Pasos dinámicos que se pueden subir y bajar.
- Categorías múltiples por receta; creación y renombrado desde Ajustes, actualizando asociaciones.
- kcal por ración y porcentajes obligatorios. Tolerancia aprobada de ±0,1 puntos, normalización a 100 %.
- Detalle con ingredientes, kcal totales y gramos aproximados escalables, manteniendo receta y macros por ración intactos.
- Almacenamiento local con control de cambios desde otra pestaña y errores explícitos ante cuota, bloqueo o datos corruptos. No hay guardados ficticios.

Archivos nuevos: `src/recipes.js`, `src/recipe-ui.js`, `tests/recipes.test.js`. Modificados: `src/app.js`, `src/styles.css`, `index.html`, `package.json`, `README.md` y documentación de decisiones/fases. Sin dependencias nuevas, remoto ni publicación.

Comprobaciones: `npm.cmd run check` satisfactorio; siete pruebas de lógica satisfactorias (tolerancia y normalización, escalado, nombres canónicos, entradas inválidas, persistencia/concurrencia entre pestañas, fallo de escritura y corrupción). Chrome carga el recetario vacío y sus controles, comprobado mediante su árbol de accesibilidad.

Límite: no se completó el recorrido interactivo de crear/editar/borrar ni la nueva revisión responsive de los formularios de esta fase. El control nativo de Chrome devolvió «coordinate input geometry is unavailable» en dos intentos; la alternativa por teclado falló con «failed to activate captured window». Esas pruebas de interfaz quedan pendientes, incluidas las de Android físico. No se declara la fase totalmente validada visualmente.

Estado: implementación disponible para revisión; pendiente de validación interactiva y aprobación antes de comenzar fase 3. Para revisar: abrir Recetario, crear receta con 4 raciones y 400 g, seleccionar dos categorías y macros que sumen 100 %; guardar, consultar con 2 raciones (200 g), recargar, editar y comprobar confirmación al borrar. Probar también suma de macros inválida y cantidades cero.

### Revisión del usuario y ajustes

El usuario probó la fase 2 y confirmó «Funciona». Solicitó el título «Macronutrientes» y porcentajes P/HC/G sin conversión a gramos, manteniendo las kcal. Se aplicó en formulario, detalle, cálculo de escalado y resumen ilustrativo del menú. Las cantidades de ingredientes se siguen escalando. Comprobación de sintaxis y siete pruebas satisfactorias tras el cambio. No se inició la fase 3.

## Fase 3

Inicio autorizado con «Continua, va muy bien». Objetivo: menú semanal funcional con snapshots, raciones persistentes, notas, personas, fuera de casa, historial y nutrición en kcal y porcentajes.

Implementación: selector de varias recetas con búsqueda/categorías y raciones, edición de raciones de cada plato, consulta de su copia histórica con ingredientes escalados y pasos, retirada directa de plato, personas/notas por comida, fuera de casa sin platos (comportamiento ratificado), confirmación al vaciar semana, navegación limitada a cinco anteriores y futuras, limpieza de semanas antiguas y estado de compra asociado, preferencia de personas en Ajustes. Añadir al menú desde Recetario inicia la elección de día y comida/cena para la semana abierta. Aclaración añadida sobre raciones de consulta frente a raciones guardadas.

Persistencia local provisional independiente del recetario, comprobación de formato, errores explícitos y detección de escrituras desde otra pestaña. El menú ya no utiliza ejemplos. Compra sigue siendo ilustrativa y no se presenta su progreso como real en Menú.

Archivos nuevos: `src/menu.js`, `src/menu-ui.js`, `tests/menu.test.js`. Modificados: `src/app.js`, `src/recipe-ui.js`, `src/styles.css`, `index.html`, `package.json`, `README.md` y documentos de decisiones/fases.

Pruebas: sintaxis correcta y 15 pruebas de lógica satisfactorias. Incluyen fechas locales/cambio de año, snapshot independiente, promedio diario/personas, ponderación por energía, exclusión fuera de casa, protección de platos, retención y persistencia/concurrencia/fallos de escritura, además de las siete pruebas de recetario.

En Chrome se comprobó: menú vacío, selector con receta del recetario, incorporación de plato, persistencia al recargar, cambio de 2 a 1 ración y persistencia posterior, detalle con ingrediente escalado, bloqueo de fuera de casa cuando existen platos y retirada directa del plato añadido exclusivamente para la prueba. El menú se dejó sin ese plato y el recetario se conservó. Se revisaron visualmente menú de escritorio y ventanas del selector, detalle y opciones. La herramienta no resolvía la geometría de algunos elementos; las coordenadas de capturas actualizadas permitieron completar las comprobaciones.

Pendiente: revisión de los nuevos controles en emulación móvil/tablet y Android físico; recorrido completo de selección múltiple con varias recetas, notas, ajustes y vaciado semanal mediante interfaz. Las reglas de cálculo y retención sí están cubiertas por pruebas de lógica. Sin publicación ni sincronización real hasta fases 5–7.

Estado: listo para revisión del usuario y aprobación antes de comenzar Compra (fase 4).

### Diez recetas iniciales solicitadas por el usuario

Añadidas diez recetas completas para trabajar y probar: lentejas con verduras, pollo al curry con arroz, crema de calabacín y patata, pasta con tomate y atún, salmón al horno con patata, tortilla de espinacas, garbanzos salteados con espinacas, arroz con verduras y huevo, merluza con tomate y guisantes y ensalada de alubias blancas.

Se cargan y guardan en localStorage al inicializar el recetario, preservando datos existentes. Un marcador persistente evita duplicaciones y que reaparezcan tras borrarlas. Los valores nutricionales se identifican en su detalle como orientativos para pruebas.

Archivos: nuevo `src/example-recipes.js` y `tests/example-recipes.test.js`; modificados `src/recipe-ui.js`, `package.json`, README y este registro. Sintaxis correcta y 17 pruebas satisfactorias, incluidas carga única, conservación de recetas previas y respeto a ediciones/borrados. El recurso responde HTTP 200.

No se ha verificado todavía la carga de estas diez recetas en el navegador real: dos intentos de recarga mediante el control de Chrome devolvieron «failed to activate captured window». Se requiere recargar la página para inicializar la carga; no se afirma que se haya escrito ya el almacenamiento real del usuario. No se ha comenzado la fase 4.

## Fase 4

Inicio autorizado con «COntinua vas DPM». Objetivo: compra funcional por semana, agregación, comprado, cantidades, productos manuales, generación/borrado y compartir texto. Durante la fase el usuario ratificó que al regenerar se restablezcan las cantidades del menú y se conserven los manuales.

Implementado:

- Generación desde snapshots y raciones del menú, excluyendo fuera de casa; aviso si los ingredientes del menú han cambiado respecto a la lista generada.
- Agrupación alfabética por nombre canónico y unidad compatible; conversiones g/kg y ml/L; otras unidades separadas; al gusto sin número; cálculos sin redondeo intermedio.
- Comprados visibles y tachados, guardados por semana. Cualquier cambio efectivo de cantidad desmarca. Un cambio de representación equivalente de 500 g a 0,5 kg conserva el estado.
- Edición de cantidades y restauración de la cantidad generada sin alterar recetas ni menú; al regenerar se restablece la cantidad del menú. Se conservan manuales y se retiran ingredientes automáticos que ya no aparecen.
- Productos manuales con nombre/cantidad/unidad. Borrado de toda la lista con confirmación, conservando el menú. Semana y resumen de progreso compartidos entre pestañas Menú y Compra de la misma aplicación.
- Texto para compartir, pendientes por defecto y opción de incluir comprados, compartir nativo, copiar al portapapeles y enlace WhatsApp con texto prellenado. No se envía automáticamente. Errores de permisos y alternativas de copia manual visibles.
- Guardado mediante el mismo almacén del menú, con validación de compra, sin pérdidas silenciosas ante errores de escritura o cambios desde otra pestaña.

Archivos nuevos: `src/shopping.js`, `src/shopping-ui.js`, `tests/shopping.test.js`. Modificados: `src/app.js`, `src/menu.js`, `src/menu-ui.js`, `src/styles.css`, `index.html`, `package.json`, README y documentos de fases/decisiones. Sin dependencias nuevas ni publicación.

Comprobaciones: sintaxis correcta y 25 pruebas de lógica satisfactorias. Las ocho nuevas cubren escalado, unidades compatibles/incompatibles, al gusto, exclusión fuera de casa, suma sin redondeo intermedio, regeneración, edición/restauración, altas manuales, estado comprado, texto compartido y persistencia/borrado sin tocar el menú. HTTP 200 para el módulo de la interfaz.

En Chrome se observan ahora las diez recetas de ejemplo junto a la receta previa (11 en total). La navegación a la fase 4 falló por «failed to activate captured window», también tras observar captura e intentar la barra de direcciones. No se completó el recorrido interactivo de los nuevos controles ni se verificó compartir nativo/portapapeles/WhatsApp o Android físico. No se afirma éxito de esas pruebas. Hace falta recargar para cargar la versión actual.

Estado: implementación de Compra lista para revisión del usuario; validación interactiva pendiente antes de aprobar la fase y comenzar sincronización GitHub (fase 5).

## Fase 5 — En curso

El usuario valida Compra con «Funciona!». Se inicia la conexión GitHub y confirma la cuenta `vicrg33` y el repositorio público `comidApp`.

Objetivo: conexión PAT, lectura/escritura por API, sincronización automática/manual, versiones y conflictos sin pérdida silenciosa. Criterio de aceptación: probar guardado real, recepción en otro navegador, conflicto real y errores; no basta con las pruebas simuladas.

Implementado:

- Cliente Contents API con cabecera Authorization, sin token en URL ni cuerpo compartido, JSON UTF-8/Base64, SHA esperado, lectura condicional ETag, timeout, control de tamaño y errores sin reflejar respuestas/secretos.
- Archivo único `data/shared.json` para actualizar recetas y semanas conjuntamente. Mantiene los modelos existentes y sus validaciones. El esquema inicial de archivos separados se ajusta para evitar escrituras parciales.
- Combinación de tres versiones por receta, comida/cena y producto de compra. Cambios independientes se combinan; cambios simultáneos o borrado frente a edición requieren resolución explícita. Las decisiones se invalidan si las versiones vuelven a cambiar.
- Cola de sincronización, relectura ante SHA concurrente, pausa ante límites y parada ante token inválido. No hay commits cuando los datos coinciden. Las ediciones nuevas que ocurran durante una petición no se pierden.
- Conexión desde Ajustes con usuario/repositorio/rama, campo de contraseña sin valor precargado, consentimiento opcional para recordar el token, olvido local, verificación de repositorio público y rama.
- Primera publicación de datos locales con aviso de visibilidad pública; importar desde GitHub o combinar con el dispositivo; copia local previa para recuperación técnica. Reanudación con la base confirmada al cambiar token.
- Estados visibles de guardado local, pendiente, sincronizando, confirmado, sin conexión y conflicto/error. Consulta al abrir, tras cambios, al volver a foco/visibilidad y cada 30 segundos visible. No aplica datos remotos sobre formularios abiertos.
- Remoto local `origin` configurado como `https://github.com/vicrg33/comidApp.git`; esto no verifica la existencia ni el acceso al repositorio.

Archivos nuevos: `src/github.js`, `src/sync.js`, `src/shared-state.js`, `src/sync-ui.js`, `tests/github.test.js`, `data/README.md`, `docs/GITHUB.md`. Modificados: almacenes de recetas/menú y vistas para recargar datos validados/notificar cambios, `src/app.js`, `src/styles.css`, `index.html`, `package.json`, `.gitignore`, README y documentos de decisiones/fases. Sin dependencias de producción nuevas.

Validación: sintaxis correcta; 40 pruebas automatizadas satisfactorias (25 previas y 15 nuevas de API simulada, combinación y sincronización). HTTP 200 para documento y módulos nuevos. No se ha probado todavía la configuración interactiva con token real, la escritura en la cuenta, la recepción en otro navegador, conflictos reales ni Android físico.

Acceso externo pendiente: `gh` no está disponible. Se intentó obtener la versión portátil oficial y verificar su checksum, pero la consulta inicial a api.github.com falló con «Unable to connect to the remote server», antes de descargar o ejecutar binarios. No se instaló nada. Se encontró y ofreció el plugin GitHub; todavía no se ha confirmado su instalación/conexión. Las consultas web al repositorio no permitieron verificarlo. No se ha creado el repositorio, subido código/datos, hecho commits ni publicado Pages.

Siguiente paso necesario: conectar la cuenta con el plugin GitHub o completar los pasos concretos de `docs/GITHUB.md` para crear el repositorio y configurar el token exclusivamente en la aplicación. Después se harán las pruebas reales antes de pedir aprobación para la fase 6. No se considera cerrada la fase 5.

Actualización: el usuario comunica «conectado»; el catálogo confirma GitHub instalado. Se vuelve a inspeccionar el inventario y no hay herramientas GitHub en esta conversación. La guía oficial (https://learn.chatgpt.com/docs/plugins) indica abrir un chat nuevo tras instalar. Se prepara `docs/CONTINUAR.md` con contexto, acuerdos, autorizaciones, estado, pruebas y siguientes acciones para reanudar sin reiniciar el proyecto. No pedir reinstalar ni reconectar salvo evidencia de un fallo real en la nueva sesión.

### Reanudación con el plugin — 28/11/2026

Leídos íntegramente CONTINUAR, prompt, especificaciones, acuerdos y las ocho maquetas. El plugin ya expone herramientas GitHub y confirma la cuenta `vicrg33`, el repositorio público `vicrg33/comidApp` y la rama `main`. El remoto contiene únicamente `README.md`, en el commit inicial `a9f413d442757bc201690712a118281dc84e316f`; se debe conservar ese historial.

La cuenta tiene permisos de escritura, pero ambos intentos de escritura de la integración (crear blob y crear `.gitignore` mediante Contents API) devolvieron `403 Resource not accessible by integration`. No se modificó el remoto. `git ls-remote origin` desde la terminal tampoco conecta por HTTPS. No se pide reinstalar el plugin: está conectado; la lectura funciona y el rechazo de escritura es un bloqueo distinto.

Comprobaciones repetidas: `npm.cmd run check` correcto, 40 pruebas satisfactorias y HTTP 200 de la vista local en el puerto 4173. Revisión de archivos del proyecto sin coincidencias de patrones de PAT/clave privada. Dos intentos de control de Chrome fallaron con `failed to activate captured window`; no se completó la revisión interactiva. No se ha leído ni solicitado el PAT por chat.

Documentación actualizada con el estado confirmado, la separación entre plugin y PAT de la aplicación, y comandos de subida desde una terminal del usuario que tenga acceso a GitHub. Pendiente participación del usuario para introducir su PAT en Ajustes y comprobar el resultado; después se verificarán el archivo real, dos navegadores y conflicto. La fase 5 sigue abierta; no se solicita aprobación de la 6 ni se implementan PWA/Pages.

Prueba del usuario en la aplicación: comunica «No se pudo conectar con GitHub. Los cambios siguen pendientes en este dispositivo.». Es el error genérico del `fetch` sin respuesta HTTP utilizable; todavía no se conoce la causa concreta ni permite concluir que el PAT sea inválido. Se solicita comprobar el acceso público al endpoint del repositorio en otra pestaña, sin token, para continuar el diagnóstico. La versión API `2026-03-10` utilizada está admitida según la [documentación oficial](https://docs.github.com/en/rest/about-the-rest-api/api-versions); no se cambia sin evidencia.

El usuario confirma que el endpoint público muestra JSON en una pestaña nueva. Se pide únicamente la línea roja de la Consola al repetir «Comprobar conexión», excluyendo token y cabeceras, para identificar el motivo del fallo desde la aplicación. Diagnóstico pendiente; no se cambia la implementación por una causa todavía desconocida.

### Corrección de la llamada a fetch

El usuario informa de un error de mensajería asíncrona en consola y de que no aparecen peticiones al filtrar Red por `api.github.com`. El proyecto no utiliza las APIs de mensajes de extensiones. Al revisar el cliente se detecta que el fetch nativo se asignaba como propiedad y se invocaba con el cliente como receptor. Se enlaza al contexto global mediante `globalThis.fetch.bind(globalThis)`, conservando la inyección de fetch de las pruebas.

Se añade una prueba de regresión con un fetch simulado que rechaza un receptor distinto del global: falla antes de la corrección con el mismo mensaje genérico de conexión y pasa después. `npm.cmd run check` y las **41 pruebas** pasan. El módulo corregido se sirve desde la vista local. No se han registrado errores originales, cabeceras ni tokens. La reproducción es simulada; falta confirmar el resultado real tras Ctrl+F5 y un nuevo intento desde Ajustes. La fase 5 continúa abierta.

El usuario confirma tras recargar: **«Se abre Primera sincronización»**. Se verifica así el avance real por la comprobación de repositorio/rama y lectura inicial. Se solicita publicar los datos del dispositivo tras revisar el recuento y aceptar el aviso de visibilidad pública, si el remoto sigue vacío de datos. Pendientes confirmación de escritura, intercambio entre navegadores y conflicto.

El usuario confirma **«Aparece Guardado en GitHub»** tras publicar. El plugin lee realmente `data/shared.json` en `main`, SHA `a0a8083d7e7e2febe7341d4ee43cc09cf0c36e6e`, con 11 recetas, semana `2026-11-23`, snapshot del plato planificado y su lista de compra. El esquema no incluye campos de token, contraseña o autorización. La escritura mediante el PAT de la aplicación funciona; la restricción de escritura del plugin es independiente y sigue pendiente para subir el frontend.

Se solicita abrir la misma URL local en otro navegador del ordenador, configurar el mismo repositorio y PAT desde Ajustes y elegir «Usar datos de GitHub». Pendiente confirmar coincidencia de recetas, menú y compra, probar intercambio de cambios y conflicto real. No se da por cerrada la fase 5.

El usuario confirma desde el segundo navegador: **«Sí, salen los mismos datos»**. Lectura inicial entre navegadores validada con su participación. Se pide una nueva nota de prueba en la cena del lunes de la semana `2026-11-23`, guardarla desde Chrome y comprobar su recepción con Sincronizar en el segundo navegador. Pendientes ese intercambio, conflicto real y recuperación ante errores. La fase 5 sigue abierta.

### Revisión del conflicto comunicado por el usuario

El usuario encuentra un conflicto al probar notas: semana `2026-11-23`, día 7, comida; «Este dispositivo» tiene `Prueba de sinc` y GitHub `Prueba`. Personas, fuera de casa y platos coinciden. El plugin confirma la nota remota `Prueba` y SHA `3bf88f1c1a6e7fe368581cebdd966f5b1d292452`. Sin conocer la base local ni si hubo edición en ambos navegadores no se atribuye definitivamente este caso a un fallo.

La revisión reproduce un defecto concreto: editar la misma entidad mientras su primera escritura está en curso puede enfrentar la nueva edición con la escritura propia usando una base antigua y producir un conflicto falso. Corregido en `src/sync.js`: una combinación confirmada deja registrado el snapshot local utilizado como base antes de esperar un formulario; los cambios posteriores se comparan con ese snapshot. Tras aplicar la combinación, la base vuelve a ser el estado remoto completo. Esto conserva también los cambios ajenos pendientes de aplicar y permite reanudar tras recargar, sin suprimir conflictos de ediciones independientes sobre la misma entidad.

Añadidas cinco pruebas: segunda edición de la misma receta durante una escritura (fallaba antes), recepción de nota sin edición local, formulario abierto durante guardado y reanudación desde la base persistida, conflicto auténtico de dos ediciones y recorrido de dos clientes con esquema completo y Contents API simulada. El recorrido comprueba notas sucesivas, comidas distintas, detección sin escritura, elección explícita y convergencia. Sintaxis correcta y **46 pruebas satisfactorias**. Estos casos siguen siendo automatizados con API simulada, no sustituyen la validación real pendiente.

Se pide conservar la nota más completa mediante «Este dispositivo» y confirmar si guarda, indicando si se editó en uno o ambos navegadores. Tras resolver el conflicto existente hay que cargar la corrección con Ctrl+F5 en ambos y repetir una edición desde un solo navegador. No se ha modificado el JSON remoto desde el agente. La fase 5 sigue abierta.

El usuario confirma **«Guarda; solo edité en un navegador»**. Esto refuerza el diagnóstico del conflicto falso. Se pide recargar ambos navegadores con Ctrl+F5 y repetir una sola edición (nota de la comida del domingo 29: `Prueba corregida`), esperando confirmación en GitHub antes de sincronizar el otro. Si se solicita el PAT tras recargar, reintroducirlo solo en Ajustes y reanudar sin perder cambios pendientes. Pendiente el resultado real con la corrección cargada.

El usuario confirma **«llega sin conflicto»**. El plugin verifica la nueva nota remota `Pruebacorregida`, SHA `1e28f52eab66a6b5ae83a86e96feb017a98afc84`. Intercambio de una edición real entre navegadores confirmado tras la corrección.

### Simplificación de los controles de sincronización

El usuario indica que hay demasiados botones y no se entienden. Se reorganiza `src/sync-ui.js` sin cambiar las reglas de publicación, combinación, consentimiento o conflictos: una acción principal según el estado («Conectar con GitHub», «Sincronizar ahora» o «Revisar cambios»). La gestión del token queda en «Opciones de conexión», con explicación de cada acción. Se desactiva la acción principal durante la petición. Una conexión detenida por autenticación abre la configuración al pulsar Conectar.

La primera conexión muestra una acción principal: publicar si aún no hay datos, cargar GitHub en un navegador nuevo o reanudar una conexión anterior conservando los cambios pendientes. Las alternativas de cargar/combinar quedan en «Otras opciones para conectar», con explicación de sus efectos. Se mantiene el consentimiento explícito de datos públicos y no se preselecciona recordar el token. Estilos de los desplegables en `src/styles.css` y guía de GitHub actualizados.

Sintaxis correcta y 46 pruebas satisfactorias. No se ha verificado visualmente esta reorganización en navegador real; se solicita recargar para revisarla. Siguen pendientes el conflicto deliberado entre dos ediciones, recuperación real ante errores y subida del frontend; no se cierra la fase 5 ni se inicia la 6.

### Conflicto deliberado y preparación de la subida

El usuario confirma que el conflicto deliberado se detecta correctamente. El plugin lee después la nota elegida `Prueba B`, SHA `5d21318307b2d5cd2b4960248e65cf4235e05e8e`. Solicita igualar el selector de «Este dispositivo» al de «GitHub»: los radios estaban incluidos por error en la regla de campos de texto. Se excluye `type=radio` de esa regla y se fija el mismo tamaño de 22 px para ambos selectores, manteniendo sus etiquetas táctiles de 44 px. Pendiente confirmar visualmente tras recargar; no se añaden pruebas que reproduzcan este ajuste de CSS.

Se consulta el catálogo mediante la habilidad de gestión de plugins: GitHub sigue instalado y conectado; no se solicitan cambios en ajustes generales ni se repiten escrituras rechazadas sin un cambio de acceso. Los permisos administrables por esa herramienta no son los alcances de integración que causan el 403.

Nueva herramienta `scripts/subir-github.mjs`: comprueba remoto/rama/identidad y archivos previstos, detecta patrones de credenciales sin imprimir su contenido, preserva los commits y el JSON remoto al incorporar la primera versión local y sube sin force. El modo `--comprobar` no crea commits ni prepara/sube archivos. El intento desde el agente vuelve a detenerse en fetch por falta de acceso HTTPS, sin preparar cambios. Se solicita al usuario ejecutar la herramienta desde su PowerShell con la autenticación normal de Git; no se requiere ni solicita el PAT de la aplicación.

Dos nuevas pruebas en `tests/upload.test.js` usan repositorios temporales locales sin red: verifican comprobación sin commit, conservación exacta de datos y ascendencia, publicación de código, rechazo de un avance remoto y rechazo de credenciales sin revelarlas. Sintaxis correcta y **48 pruebas satisfactorias**. La prueba local de subida no acredita que el código esté ya en GitHub. Pendientes resultado de la terminal del usuario y recuperación real ante errores antes del cierre de fase 5.

El usuario confirma **«Aparece Código subido»**. Git local muestra el commit `cdbbd99` («Incorporar comidApp hasta fase 5»), con los commits de datos anteriores conservados. El plugin verifica realmente en `main` los módulos `src/sync.js`, `src/sync-ui.js`, `src/styles.css` y la herramienta de subida. `data/shared.json` mantiene el SHA `5d21318307b2d5cd2b4960248e65cf4235e05e8e`, las 11 recetas y la nota elegida `Prueba B`. Frontend subido; Pages aún no configurado ni publicado. Los cambios posteriores del registro de fase están pendientes de incluir en una próxima subida de documentación.

Se solicitan las comprobaciones finales con participación del usuario: rechazo de un texto de token inválido sin reemplazar la conexión anterior y recuperación tras guardar una nota con Red/Network en Offline. No se revoca ni sustituye el PAT real en GitHub. Pendientes sus resultados para cerrar la fase 5 y pedir aprobación antes de la 6.

### Validación final de la fase 5 — 29/11/2026

El usuario confirma el rechazo del texto de token inválido y que la conexión anterior vuelve a sincronizar al cerrar la ventana. Confirma también el recorrido Offline → guardado local → No throttling → recuperación y sincronización. No se ha revocado ni cambiado el PAT real de GitHub.

Corregida la identificación de `GitHubError` (`name` explícito) para que la ventana de conexión muestre los mensajes seguros específicos de la API en vez de sustituirlos por un aviso genérico. La prueba de errores verifica ese nombre y la ausencia de secretos. El comando de comprobación incluye ahora la herramienta de subida. Revisión final: `npm.cmd run check` y **48 pruebas satisfactorias**.

Comprobado con participación del usuario y lecturas del plugin: publicación y lectura reales; importación en otro navegador; recepción de cambios sin conflicto; conflicto deliberado, elección y convergencia; rechazo de token inválido sin romper la conexión previa; conservación local ante falta de red y recuperación; código subido conservando historial y JSON. Los límites de API, respuestas 409 y otros casos de concurrencia están cubiertos con respuestas simuladas, no provocados contra GitHub.

Los últimos cambios de mensaje de error, comando de comprobación y documentación se preparan para una subida final desde la terminal del usuario. Tras verificarla con el plugin, la fase 5 queda lista para aprobación. No se ha empezado PWA ni configurado/publicado Pages; Android físico y revisión integrada corresponden a las fases 6–7. **Esperar aprobación expresa antes de iniciar la fase 6.**

## Fase 6 — PWA y revisión integrada

El usuario autoriza «Continua con la siguiente fase», aprobando la fase 5. Se comprueba además que Git local tiene el commit `6b28690` y que el plugin lee en GitHub la corrección final de `GitHubError.name`. Se conservan el tutorial de edición manual de recetas y su enlace en README, creados antes de esta fase.

Objetivo y aceptación: preparar instalación PWA compatible con raíz y `/comidApp/`, gestionar actualizaciones sin recargar ediciones pendientes, mantener la API y JSON fuera de caché, revisar accesibilidad/responsive y un recorrido integrado de menú/compra. No configurar Pages ni instalar en los Android antes de la fase 7 y su autorización.

Implementado:

- `manifest.webmanifest`, iconos PNG de 192/512 px y maskable basados en el favicon existente; generador `scripts/generate-icons.mjs` sin dependencias. `start_url` y `scope` relativos. Se omite `id` explícito: la inspección real detectó que `id: "./"` resolvía a la raíz del origen; se corrigió para que la identidad utilice la URL de inicio bajo el subdirectorio.
- `src/pwa.js`: instalación por petición del usuario cuando Chrome la ofrece, instrucciones alternativas, detección del modo instalado y aviso de actualización. El cambio de controlador desde otra pestaña no fuerza una recarga. Se protege el formulario modal y el valor de personas por defecto todavía sin guardar.
- `sw.js`: navegación siempre desde red; solo se almacena `offline.html`. Se excluyen API, archivos de datos, escrituras y peticiones autenticadas. Se limpian únicamente las versiones anteriores de esa caché dentro del mismo scope. Sin precarga del frontend ni del recetario y sin nuevo modo de edición offline.
- Integración en `index.html` y `src/app.js`, eliminación de etiquetas de prototipo/fase en la interfaz, foco al abrir ventanas y retorno al cerrar. Estilos de foco en desplegables, zonas seguras del móvil, cantidades y nombres largos y mejora de etiquetas pequeñas.
- Corregidos dos textos encontrados en la revisión: «1 día con platos» y el aviso de Compra que aún decía que la sincronización llegaría en otra fase.
- Servidor local con tipo de manifiesto correcto y opción `BASE_PATH` para revisar el subdirectorio; herramienta de subida ampliada para incluir manifiesto, worker y aviso. Sin dependencias de producción nuevas.

Comprobaciones automáticas: **57 pruebas** (48 anteriores + ocho de PWA y una de HTTP bajo subruta) y sintaxis. Las pruebas PWA verifican rutas/iconos, protección de actualización, instalación solo tras interacción/confirmación, fallo de registro seguro y política de caché; el worker se ejecuta con entorno simulado. La prueba HTTP levanta un servidor real temporal, comprueba tipos, redirección de subruta y bloqueo de `.git`. Las pruebas de subida verifican también que se incorporan los archivos PWA conservando JSON e historial.

Revisión real con Chrome nativo y una vista aislada en `http://127.0.0.1:4174/comidApp/`, sin configurar token:

- Menú de escritorio, 390 y 320 px; recetario, formulario de receta y Ajustes a 320 px; Menú/Ajustes/Compra a 768 px; compra generada a 320 px. No se observó desbordamiento horizontal en esas vistas. Foco inicial en Nombre, avance con Tab y vuelta a Nueva receta tras Escape comprobados visualmente.
- Se añade Arroz con verduras y huevo para dos raciones al lunes, se genera una compra de siete productos y se marca aceite de oliva. Resumen de un día, nutrición y progreso `1 / 7` correctos. Datos solo de prueba en ese puerto; el almacenamiento y el token del puerto habitual no se han modificado.
- Chrome ofrece instalación; no se instala una PWA de escritorio. DevTools confirma identidad y URL de inicio en `/comidApp/`, worker activado en ese scope y caché de versión v2 con una sola entrada, `offline.html`.
- Se detiene únicamente el servidor de prueba y se recarga: aparece el aviso sin conexión. Se reinicia y se pulsa Volver a intentarlo: se recuperan menú y compra marcada.
- Actualización real de worker v1 a v2: aparece el aviso; con personas de 2 a 3 sin guardar se bloquea la actualización sin perder el valor. Se guarda y se actualiza; la recarga conserva personas 3 y desaparece el aviso. Las cachés antiguas se retiran y queda solo el aviso v2.

Documentación en [PWA.md](PWA.md), README y CONTINUAR. No se afirma una auditoría completa con lectores de pantalla ni instalación física en Android. Esas pruebas, HTTPS, rutas y sincronización en el sitio publicado se comprobarán en fase 7.

Estado: fase 6 implementada y verificada localmente, lista para revisión y aprobación. Cambios aún sin subir. La vista de prueba sigue en 4174; servidor habitual 4173 conservado. **Esperar aprobación del usuario antes de publicar Pages o iniciar fase 7.**

## Fase 7 — Publicación y puesta en marcha

El usuario aprueba la fase 6 y solicita subirla para probar desde el móvil. Objetivo: URL HTTPS bajo `/comidApp/`, instalación y sincronización en ambos Android e instrucciones de mantenimiento. La aceptación requiere publicación real y pruebas con participación del usuario; las pruebas locales no las sustituyen.

Preparados `.github/workflows/pages.yml`, `scripts/build-pages.mjs` y `docs/PUBLICAR.md`. El workflow ejecuta sintaxis y pruebas y publica un artefacto con HTML, módulos, estilos, iconos, manifiesto y worker. No contiene datos compartidos, herramientas ni documentación. El filtro de rutas excluye commits exclusivos de datos; existe ejecución manual. Se usan acciones oficiales de GitHub y permisos de publicación/OIDC sin PAT en el workflow. La herramienta de subida incorpora también este workflow, conserva JSON e historial y actualiza su mensaje de commit para evitar la referencia obsoleta a fase 5.

Pruebas nuevas: empaquetado real con recursos enlazados e iconos, ausencia de datos/secretos y residuos anteriores, rechazo de datos introducidos accidentalmente en src. La prueba de subida verifica que el workflow llega al remoto temporal y se conserva el JSON.

El plugin confirma acceso de lectura al repositorio; las escrituras siguen documentadas con 403 y no se repiten sin cambios de acceso. El control nativo de Chrome falla dos veces con «failed to activate captured window» tras refrescar el inventario, por lo que no se configura Pages desde la interfaz. Se pide al usuario seleccionar GitHub Actions en Settings → Pages y ejecutar la subida desde su PowerShell habitual. No se modifica ninguna credencial ni se usa force. Estado: publicación remota e instalación física pendientes; no se da por cerrada la fase 7.

### Confirmación de publicación

El usuario confirma «Si aparece, y la web abre desde ese enlace». Git local muestra `bde28ed` (Actualizar comidApp y preparar publicación PWA), con árbol limpio antes de esta actualización documental. El plugin verifica en main el workflow Pages, el manifiesto y el worker v2. Apertura de https://vicrg33.github.io/comidApp/ acreditada por el usuario; el acceso directo desde la herramienta web devuelve Internal Error, por lo que no se afirma inspección propia de la página HTTPS ni de la ejecución de Actions.

Se pide comprobar la primera conexión en Android usando los datos ya compartidos en GitHub, instalación y apertura desde el icono. Pendientes respuesta, segundo dispositivo, sincronización entre móviles y actualización en el sitio definitivo. La fase 7 continúa abierta.

### Primer Android y notas visibles

El usuario responde «Si funciona» a la comprobación de conexión, importación, instalación y apertura en el primer Android. Indica que de momento no dispone del segundo móvil. Su validación queda pendiente hasta que esté disponible, sin bloquear los cambios solicitados en la web. La fase 7 no se declara completamente validada en ambos dispositivos.

Solicita mostrar las notas de cada comida directamente en el menú con «Nota: [texto]», y Opciones debajo. Se sustituye el indicador «Nota · Opciones» por el texto completo, escapado como contenido y respetando saltos de línea y palabras largas; Opciones conserva la edición. Se prepara worker v3 para ofrecer la actualización sin reinstalar ni borrar datos. Cambio local, pendiente de subida y revisión en el móvil. Comprobación de sintaxis, 58 pruebas y build satisfactorios.

El código de notas llega al commit `25da821`; el plugin confirma el texto y el worker v3 en main. El usuario inicialmente ve la versión anterior en móvil y, tras volver a abrir/actualizar, confirma «Ah ya funciona». Actualización móvil validada sin reinstalación.

### Icono VP solicitado

Sustituido el monograma por V y P en crema sobre verde oliva, manteniendo nombre, inicio y alcance de la aplicación. SVG y generador de PNG actualizados; iconos 192/512 y maskable con nombres nuevos `icon-vp-*` para que el cambio sea detectable en el manifiesto. Favicon VP con URL nueva y apple-touch-icon actualizado. Worker v4 preparado. Revisado visualmente el PNG generado. Los recursos anteriores se conservan sin referencias activas por compatibilidad con instalaciones previas. La actualización de identidad puede requerir aceptación del usuario en Chrome, separada de la actualización del código; documentado en PWA. Pendiente de subida y comprobación del icono en Android.

### Cambio a gato y diagnóstico de instalación

VP se publica en `4575387`; la ejecución Pages `46257281352` termina con success, confirmado por el plugin. Los PNG del repositorio coinciden con los locales. El usuario confirma que ve VP al abrir directamente el PNG en Chrome del móvil, pero la instalación conserva el icono antiguo incluso después de reinstalar por su cuenta. No se atribuye todavía a una causa concreta.

El usuario sustituye su petición por un icono de gato y pide ayuda para que aparezca en la instalación. Se diseña una cara sencilla en crema y verde oliva, generando SVG y PNG desde una misma geometría. Nuevas URL `icon-cat-*` y `favicon-cat.svg`; las rutas anteriores también se actualizan al gato como compatibilidad. Se mantienen URL del manifiesto e identidad, inicio y alcance. Se prepara worker v5 y la prueba de retirada de cachés anteriores. PNG revisado visualmente. Instrucciones en PWA para revisar la identidad o solicitar actualización mediante chrome://webapks cuando exista esa opción, sin borrar datos ni volver a reinstalar. Pendientes subida y validación física del gato.

### Gato confirmado y sustitución de recetas solicitada

El usuario confirma «yA funciona» respecto al icono y pide eliminar el recetario actual y añadir las recetas del CSV de RecipeBox, adaptando el formato y estimando nutrición desde ingredientes. Fuente: archivo del 29/11/2026 en D:\comidApp, 31 recetas. Se prepara adaptación revisada con cantidades/raciones explícitas o supuestos documentados, perfiles nutricionales genéricos propios, factores 4/4/9 y estimación de alcohol residual. No se afirman analíticas ni etiquetas reales. El intento de descargar USDA falla por red; no se atribuyen sus valores a esa base. Se corrige la indicación de sushi de 48 h a la recomendación doméstica AESAN de cinco días a −20 °C.

Nuevas herramientas puntuales de mantenimiento preparar-recipebox y publicar-recetario-recipebox, informe ADAPTACION_RECIPEBOX y guía REEMPLAZAR_RECETARIO. Recetario muestra aviso y supuestos de estimación; no se añade importador ni cálculo automático a la interfaz. Worker v6 preparado. Se valida una vista previa usando el JSON leído por el plugin: 11 → 31 recetas, conservando íntegro menu con una semana. Dos pruebas nuevas cubren parseo CSV multilineal/comillas/errores y sustitución idempotente con conservación de snapshots y metadatos, rechazo de datos inválidos sin alterar entrada. Check, 60 pruebas y build correctos. La publicación real queda pendiente de la terminal del usuario; no se da por aplicado el cambio remoto ni comprobado en móvil.

El usuario solicita no conservar copia del recetario anterior. Se retira la creación de backup del publicador y se elimina el archivo local de diagnóstico con los datos remotos anteriores. No existían archivos recipebox-before. La sustitución sigue conservando menú y compra, y no reescribe el historial Git existente. Pendiente de ejecución desde su terminal.

### Reclasificación en categorías originales

Plugin confirma sustitución publicada: 31 recetas, SHA de shared.json 46ee7b131b7113bf7bceea1ccf541230908874d4. El usuario pide eliminar las categorías Primero/Segundo/Postre y usar las originales. Se asignan individualmente las 31 recetas (tabla en ADAPTACION_RECIPEBOX), manteniendo Postres para las dulces y categorías múltiples según componentes principales. Pizza queda en Otros y las salsas también. Se añade --categorias al publicador para preservar todos los campos de las recetas y cualquier edición posterior, sin volver a importar ni necesitar el CSV. Vista previa conserva menu y todos los campos de cada receta salvo categories. Prueba de regresión para etiquetas retiradas, Postres/personalizadas conservadas, nutrición y menús intactos e idempotencia. Pendiente publicar el cambio desde la terminal del usuario y verificarlo por plugin/app.

### Publicador único

El usuario pide un solo MJS para actualizar código y recetas. Git local acredita reclasificación ya publicada en 5cf6eab. Se amplía subir-github.mjs para incluir data/shared.json validado y code/doc juntos, integrar avances remotos por fast-forward sin descartar cambios y detener coincidencias de cambios locales/remotos del JSON. Las operaciones puntuales --categorias y --recipebox están integradas y son explícitas; subir normalmente no las repite. --comprobar no prepara, escribe, crea commits ni publica. Se retira publicar-recetario-recipebox.mjs y se trasladan sus funciones puras al módulo de adaptación; el publicador admite las eliminaciones de archivos rastreados y bloquea borrar todo el JSON compartido. Sin copias adicionales.

Ampliadas pruebas con remotos temporales: un único commit para código + edición de receta + retirada de herramienta; actualización remota de datos conservada automáticamente; datos inválidos y cambios simultáneos detenidos sin pérdidas; reclasificación solo al pedirla y comprobación sin efectos. Guías de publicación y edición actualizadas. Sin cambios de interfaz, datos efectivos ni necesidad de reinstalación por esta tarea. Subida real de la herramienta pendiente de la terminal del usuario.
