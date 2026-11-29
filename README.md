# Nuestro menú

Aplicación particular para dos personas: planificación de comidas y cenas, recetas, macros y lista de la compra. Destino de publicación: GitHub Pages, con datos JSON en el mismo repositorio público.

## Estado actual

La sincronización es automática. Para comprobar los cambios en ese momento, usa **Sincronizar ahora**. Si hace falta conectar o resolver un conflicto, ese mismo botón cambia a **Conectar con GitHub** o **Revisar cambios**. Cambiar u olvidar el token está dentro de **Opciones de conexión** en Ajustes.

Fase 5 en curso: controles de conexión GitHub, token recordado solo con consentimiento, sincronización manual/automática y resolución de conflictos implementados. Los datos compartidos se guardan mediante API en `data/shared.json`, dentro de **vicrg33/comidApp**, con una escritura conjunta y SHA esperado. Los estados distinguen guardado local, pendiente, sincronizando, confirmado en GitHub y conflicto/error.

Para ponerlo en marcha y verificarlo en dos navegadores sigue [docs/GITHUB.md](docs/GITHUB.md). Se ha confirmado mediante el plugin GitHub la cuenta `vicrg33`, el repositorio público y su rama `main`. La aplicación ya ha publicado `data/shared.json` con su PAT y el plugin ha verificado su lectura real: 11 recetas, menú y compra. El usuario confirma la importación en otro navegador. Corregidos la llamada al fetch nativo y un conflicto falso contra una escritura propia; pasan 48 pruebas automatizadas. El usuario confirma recepción sin conflicto y resolución de un conflicto deliberado; el rechazo de token inválido y la recuperación tras pérdida de conexión también están comprobados. La fase 5 espera aprobación del usuario tras verificar su subida final. La integración rechaza sus propias escrituras con `403 Resource not accessible by integration`; el frontend se ha subido desde la terminal del usuario y se ha verificado con el plugin. El PAT de la aplicación se introduce exclusivamente en Ajustes. No se ha publicado Pages.

### Compra

Fase 4: compra funcional con guardado local. Pulsa **Generar lista** para obtener los ingredientes de la semana abierta, escalados según las raciones planificadas y excluyendo fuera de casa. La lista es alfabética, agrupa nombres y suma g/kg y ml/L; mantiene otras unidades separadas. No se recalcula automáticamente al modificar el menú: aparece un aviso para volver a generar.

Puedes marcar comprado, editar cantidades sin cambiar recetas ni menú y añadir productos manuales. Generar restablece las cantidades del menú y conserva los productos manuales; cualquier cambio de cantidad al editar o regenerar desmarca el producto, tanto al subir como al bajar. Los ingredientes que desaparecen del menú se retiran al regenerar. Los comprados siguen visibles y tachados.

**Borrar lista** pide confirmación y vacía todos los productos de esa semana, incluidos los manuales, conservando el menú. Puedes volver a generar sus ingredientes. Compartir incluye pendientes por defecto, con opción de incluir comprados: compartir nativo cuando esté disponible, copiar texto o abrir WhatsApp con un borrador que el usuario envía. No envía mensajes automáticamente. La disponibilidad real de compartir y portapapeles depende del navegador; siempre se muestra el texto para copia manual.

El resumen de compra de Menú refleja la lista guardada de esa misma semana. La compra se conserva localmente junto al menú en `nuestro-menu.menu.v1` y se incluye en la sincronización al configurar GitHub.

### Menú semanal

Fase 3: menú semanal funcional con guardado local. Permite seleccionar varias recetas, ajustar y guardar las raciones de cada plato, consultar su receta conservada, quitar platos directamente, guardar notas y personas por comida/cena, marcar fuera de casa y vaciar semana con confirmación. Para marcar fuera de casa hay que quitar primero sus platos.

Los menús conservan una copia de cada receta. Editarla o borrarla del recetario no modifica lo planificado, tampoco en semanas actuales o futuras. La consulta de raciones en el Recetario sigue siendo temporal; las raciones guardadas en el Menú persisten al recargar. Desde una receta se puede iniciar la selección de día y comida/cena de la semana que esté abierta en Menú.

El resumen muestra kcal promedio por persona en los días con platos y distribución porcentual ponderada por energía de los platos preparados, con desglose por día y aviso de cobertura incompleta. No muestra gramos de macronutrientes. Personas por defecto se guarda desde Ajustes y afecta a nuevas semanas; las comidas de semanas ya creadas se ajustan individualmente.

El menú usa `nuestro-menu.menu.v1` en localStorage. Se retienen las cinco semanas anteriores, la actual y todas las futuras planificadas; las más antiguas se limpian al abrir y guardar. Los datos aún no se sincronizan entre navegadores. No hay publicación ni PWA todavía.

### Recetario

Fase 2: recetario funcional con guardado local en este navegador. Permite crear, editar y eliminar recetas con confirmación, gestionar varias categorías por receta, añadir ingredientes y pasos ordenados, introducir kcal/ración y porcentajes P/HC/G, y consultar ingredientes y nutrientes escalados por raciones. Las categorías se crean y renombran desde Ajustes; renombrarlas actualiza las recetas asociadas.

El recetario incorpora diez recetas iniciales de ejemplo en la siguiente carga de la aplicación, conservando las recetas existentes. Se guardan una sola vez en el navegador; las ediciones y borrados posteriores se respetan. Sus kcal y porcentajes son orientativos para pruebas. El menú utiliza exclusivamente las recetas guardadas. Los controles de futuras fases lo indican al pulsarlos.

Las recetas se conservan al recargar usando localStorage (`nuestro-menu.recetario.v1`), solo en este navegador y origen. Borrar los datos del sitio, usar otro puerto o abrir otro navegador no conserva ese recetario. No se utiliza modo privado para pruebas de persistencia. Un fallo de escritura mantiene el formulario y muestra el error; si otra pestaña modifica el almacenamiento, se impide sobrescribir sus cambios y se pide recargar. La sincronización GitHub sustituirá esta persistencia provisional.

Macros: suma admitida de 99,9 % a 100,1 % (±0,1 puntos), normalizada a 100 % antes de calcular. Los ingredientes «al gusto» no tienen cantidad numérica. Se normalizan espacios y mayúsculas de ingredientes, sin fusionar singular y plural.

La sección se llama «Macronutrientes»: proteínas, hidratos y grasas se muestran únicamente como porcentajes de energía, sin conversión a gramos. Las kcal por ración y totales se mantienen, y las cantidades de ingredientes se escalan por separado.

## Ejecutar en Windows

Requisitos: Node.js 22 o posterior y Git. No hay dependencias que instalar.

En PowerShell:

```powershell
Set-Location D:\comidApp\nuestro_menu
npm.cmd run dev
```

Abrir **http://127.0.0.1:4173/** en el navegador. Detener el servidor con `Ctrl+C` en esa terminal. Se utiliza `npm.cmd` para evitar el bloqueo de `npm.ps1` por la política actual de PowerShell.

Si el puerto está ocupado:

```powershell
$env:PORT = '4174'
npm.cmd run dev
```

El servidor escucha solo en el equipo local. Esta URL no es accesible desde los móviles Android. La puesta en marcha en los dos dispositivos se hará sobre la URL HTTPS publicada.

## Comprobaciones

```powershell
npm.cmd run check
npm.cmd test
```

El primer comando comprueba sintaxis; el segundo ejecuta las pruebas del modelo, escalado y almacenamiento. El registro de comprobaciones y sus límites está en [docs/FASES.md](docs/FASES.md).

Para revisar el diseño, recorrer las tres pestañas y Ajustes. En las herramientas de desarrollo del navegador se pueden probar anchos de 320, 390, 768 y 1280 px. Abrir las ventanas de receta, selector y nueva receta; comprobar desplazamiento vertical, cierre con Escape y navegación con Tab.

## Organización

- `index.html`: documento base y navegación.
- `src/app.js`: navegación y vistas del prototipo.
- `src/demo.js`: datos ilustrativos, separados de la futura persistencia.
- `src/recipes.js`: validación, normalización, escalado y almacenamiento del recetario.
- `src/recipe-ui.js`: formularios, detalle y gestión del recetario y sus categorías.
- `src/example-recipes.js`: diez recetas iniciales de prueba y carga única sin sobrescribir las existentes.
- `src/menu.js`: semanas locales, snapshots, cálculo nutricional, retención y persistencia del menú.
- `src/menu-ui.js`: planificación semanal, selector y edición de comidas y platos.
- `src/shopping.js`: agregación, cantidades, regeneración, validación y formato de compra.
- `src/shopping-ui.js`: lista, formularios, marcas y opciones para compartir.
- `src/github.js`: cliente Contents API, codificación y combinación de versiones.
- `src/sync.js`: cola de sincronización, reintentos y conflictos.
- `src/sync-ui.js`: conexión, consentimiento, estado y resolución de conflictos.
- `src/shared-state.js`: validación del archivo compartido.
- `tests/github.test.js`: pruebas con respuestas simuladas de GitHub.
- `docs/GITHUB.md`: puesta en marcha de la conexión y token compartido.
- `tests/shopping.test.js`: pruebas de compra y persistencia.
- `tests/menu.test.js`: pruebas de planificación y nutrición.
- `tests/recipes.test.js`: pruebas del recetario.
- `src/styles.css`: paleta, componentes y adaptación responsive.
- `scripts/dev.mjs`: servidor local sin dependencias.
- `icons/favicon.svg`: icono de la vista previa.
- `docs/DECISIONES.md`: acuerdos posteriores a las especificaciones.
- `docs/FASES.md`: plan, alcance y comprobaciones por fase.
- `maquetas/`, `PROMPT_CODEX.md`, `ESPECIFICACIONES.md`: referencias originales, conservadas.

## Publicación y mantenimiento pendientes

El remoto `origin` apunta a `https://github.com/vicrg33/comidApp.git`. El código ya está subido; la integración sigue rechazando sus propias escrituras y [docs/GITHUB.md](docs/GITHUB.md) incluye la alternativa desde una terminal con acceso a GitHub. El workflow de Pages y las instrucciones definitivas se incorporarán en las fases 6–7, tras aprobar las fases previas. No se ha publicado la aplicación.

Se utilizará un único fine-grained PAT compartido, restringido al repositorio y con Contents lectura/escritura. Se configurará desde la aplicación en cada dispositivo, con consentimiento para recordarlo. Nunca debe guardarse en archivos, commits, capturas, logs o mensajes de chat.

Antes de la entrega se documentarán la publicación, actualizaciones, caducidad y sustitución del token, conflictos, errores y recuperación de datos mediante el historial Git. Los datos y su historial serán públicos: no deben contener información sensible.
