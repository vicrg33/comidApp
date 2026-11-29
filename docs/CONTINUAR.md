# Continuación de comidApp

## Punto de reanudación

La fase 5 está en curso. En el nuevo chat el plugin GitHub ya funciona para lectura autenticada: cuenta `vicrg33` y repositorio público `vicrg33/comidApp` confirmados. **Bloqueo real de escritura:** crear un blob y crear `.gitignore` mediante Contents API devolvieron `403 Resource not accessible by integration`, aunque la cuenta tiene permisos de escritura. No pedir reinstalar ni reconectar por defecto; distinguir permisos de la integración del PAT independiente de la aplicación.

Proyecto: `D:\comidApp\nuestro_menu`, dentro del espacio de trabajo `D:\comidApp`. Repositorio público único acordado: **vicrg33/comidApp**, remoto local `origin` configurado a `https://github.com/vicrg33/comidApp.git`. El remoto tiene rama `main`, el README inicial y ahora `data/shared.json` publicado por la aplicación. Conservar tanto el historial inicial (commit `a9f413d442757bc201690712a118281dc84e316f`) como los nuevos commits/datos de la aplicación. El frontend ya está subido desde la terminal del usuario, commit `cdbbd99`, con historial y JSON conservados; Pages aún no está configurado. Git local está en main y contiene los commits remotos previos más el código; la documentación de resultados posteriores tiene cambios locales.

**Última interacción del usuario:** confirma que un token de prueba inválido se rechaza sin romper la conexión anterior y que funciona la recuperación Offline → No throttling con guardado y sincronización. Con ello están completas las pruebas funcionales reales de fase 5, incluidos intercambio y conflicto deliberado. Pasan 48 pruebas y `npm.cmd run check`. El código principal ya está subido (`cdbbd99`), verificado por el plugin, con datos e historial conservados. **Trabajo inmediato pendiente:** subir el ajuste final de `GitHubError.name`, su prueba, la inclusión de la herramienta de subida en check y documentación final; usar la terminal del usuario porque la del agente no alcanza GitHub y el plugin rechaza escrituras. Primero `git pull --ff-only origin main` para incorporar los nuevos commits de datos y después `node scripts/subir-github.mjs`. Verificar con el plugin la versión final y el JSON. A continuación presentar resumen de fase 5 y esperar aprobación expresa antes de iniciar fase 6. No se ha iniciado PWA ni Pages. Nunca solicitar token, cabeceras Authorization ni exportaciones de red.

## Instrucciones del usuario que siguen vigentes

Leer `PROMPT_CODEX.md`, `ESPECIFICACIONES.md` y las ocho imágenes `maquetas/`; los acuerdos posteriores de `docs/DECISIONES.md` prevalecen. Llevar el proyecto completo hasta GitHub Pages y puesta en marcha, de forma incremental. Al terminar cada fase, resumir pruebas/cambios y esperar aprobación antes de la siguiente. No avanzar a fases 6–7 sin terminar y aprobar la 5.

Fases 0–4 aprobadas. Menú, recetario y compra funcionan y el usuario los ha probado. Hay diez recetas iniciales completas de ejemplo que se guardan una vez sin sobrescribir las previas (se observaron 11 recetas en Chrome).

Decisiones principales: personas por comida/cena independientes de raciones preparadas; snapshots de recetas conservados en menú actual/futuro/histórico; kcal por ración y macronutrientes solo en porcentajes, sin gramos; tolerancia ±0,1 puntos normalizada a 100 %. El selector de raciones del detalle de Recetario es temporal; las raciones del Menú se guardan. Fuera de casa exige quitar primero los platos. Compra se actualiza al pulsar Generar, restablece cantidades del menú y conserva manuales; cualquier cambio efectivo de cantidad desmarca comprado. Borrar vacía la compra completa con confirmación, sin tocar el menú. Dos móviles Android y **un único PAT compartido**, limitado al repositorio, recordado solo con consentimiento. Nunca pedir ni recibir el token por chat.

## Estado técnico

HTML/CSS/JavaScript modular sin dependencias de producción. `npm.cmd run check` y `npm.cmd test` pasan; **48 pruebas**: 25 de funcionalidades previas, 21 de GitHub/sincronización con respuestas simuladas y 2 de subida contra repositorios temporales locales.

- `src/recipes.js`, `src/recipe-ui.js`: recetario y almacenamiento local `nuestro-menu.recetario.v1`.
- `src/menu.js`, `src/menu-ui.js`: menú, snapshots, retención de cinco semanas anteriores + actual + futuras y almacenamiento `nuestro-menu.menu.v1` (incluye compra).
- `src/shopping.js`, `src/shopping-ui.js`: compra funcional.
- `src/github.js`: Contents API con SHA, ETag, UTF-8/Base64, errores sin secretos y combinación de tres versiones.
- `src/sync.js`: cola, reintentos, conflictos y conservación de cambios durante peticiones.
- `src/shared-state.js`, `src/sync-ui.js`: esquema compartido y controles de conexión, consentimiento, primera publicación/importación/combinación, sustitución/olvido de token y resolución de conflictos.
- `data/README.md`: `data/shared.json` es el documento conjunto para evitar escrituras parciales de recetas/menú/compra. Ya existe en GitHub, creado por la aplicación mediante la API. La herramienta de subida recuperó la copia del JSON desde el remoto para no preparar su borrado; la aplicación sigue leyendo y escribiendo datos frescos mediante la API, no ese archivo estático.
- `docs/GITHUB.md`: pasos concretos para crear repositorio, generar PAT limitado a Contents lectura/escritura e introducirlo desde la aplicación. Describe pruebas reales y mantenimiento del token.
- `docs/FASES.md`: registro completo y límites de verificación.

Comandos desde la carpeta del proyecto: `npm.cmd run dev`, abrir `http://127.0.0.1:4173/`. Ya había un servidor local activo en 4173; comprobar antes de iniciar otro. PowerShell bloquea npm.ps1: usar npm.cmd. La URL local no es accesible desde Android; se probarán los móviles con la futura URL HTTPS de Pages.

Git requiere `git -c safe.directory=D:/comidApp/nuestro_menu ...` desde el usuario de sandbox por distinto propietario. No se modificó safe.directory global. `gh` no estaba instalado; un intento de obtener el binario oficial portátil falló por falta de acceso de red de la terminal, antes de descargar nada. `.local/` está ignorado. En este chat se repitió `git ls-remote origin`: tampoco conecta con GitHub por HTTPS. El plugin sí lee, pero rechaza escrituras. `docs/GITHUB.md` incluye una alternativa de subida desde PowerShell del usuario, solo para el estado inicial comprobado, conservando el commit remoto y sin forzar el push.

## Trabajo inmediato autorizado

1. Cuenta, repositorio y rama verificados mediante el plugin. Lectura, escritura, intercambio y conflicto deliberado ya comprobados; terminar las pruebas de errores pendientes.
2. Conectar el repositorio público único sin sobrescribir contenido existente; subir código cuando haya un canal con escritura efectiva. La creación y publicación están solicitadas desde el inicio, pero deben respetarse las fases y requisitos de aprobación. No repetir escrituras de prueba sin un cambio de permisos o conexión que lo justifique.
3. Revisar la implementación de fase 5, probar su interfaz y completar lectura/escritura real en la API. El PAT para la aplicación lo genera e introduce el usuario en Ajustes, nunca se copia al chat, código, URL, commits o logs. Acceder a campos de token o capturas sin revelarlos.
4. Probar intercambio de cambios en dos navegadores y un conflicto real. No llamar terminada la fase por las pruebas simuladas. Si necesita participación del usuario, indicar exactamente qué hacer y qué comprobar.
5. Tras validación real, resumir fase 5 y pedir aprobación para fase 6 (PWA/accesibilidad/revisión integrada). Fase 7: Pages HTTPS y puesta en marcha en Android.

No hay PWA ni workflow de Pages todavía. El futuro despliegue debe funcionar bajo `/comidApp/` y excluir cambios solo de `data/` para evitar despliegues por cada edición. No añadir funcionalidades descartadas.

## Herramientas de interfaz y verificación previa

El navegador integrado no estaba disponible en la conversación anterior. Se pudo controlar Chrome nativo con `cua_repl`, aunque varias veces falló «failed to activate captured window» o la geometría de elementos. En este chat se leyó la habilidad computer-use y sus guías; dos intentos con `node_repl` y `@oai/sky` fallaron también con `failed to activate captured window`, tras refrescar la selección. No se completó la revisión interactiva de fase 5 ni se probaron Android físico o sincronización real. Leer las guías de herramientas vigentes antes de continuar; no usar métodos de UI alternativos no autorizados. La vista local sí responde HTTP 200; sintaxis y las 40 pruebas se han vuelto a comprobar satisfactoriamente.
