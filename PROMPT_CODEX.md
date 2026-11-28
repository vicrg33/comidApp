# Prompt inicial para Codex — Nuestro menú

Quiero que actúes como desarrollador responsable de llevar este proyecto desde un repositorio vacío (o su estado actual) hasta una aplicación publicada, usable y mantenible. Es una webapp de uso particular para dos personas para planificar menús semanales, gestionar recetas, consultar macros y generar la lista de la compra.

Lee íntegramente `ESPECIFICACIONES.md` y las imágenes de `maquetas/` antes de trabajar. Constituyen la referencia funcional y visual. Distingue los requisitos confirmados de las propuestas pendientes: no decidas por mí cuestiones que cambien el comportamiento de la aplicación.

## Forma de trabajar

- Ve poco a poco. No intentes construir toda la aplicación de golpe. Divide el trabajo en fases pequeñas, verificables e incrementales.
- En tu primera respuesta, revisa el estado del repositorio y las herramientas disponibles. Presenta arquitectura propuesta, estructura de archivos, plan de fases y dudas concretas. No implementes todavía y espera mi aprobación.
- Si tienes dudas relevantes sobre diseño, funcionalidad, seguridad, despliegue o comportamiento, pregúntame antes de continuar. No preguntes por decisiones ya resueltas en las especificaciones.
- Antes de cada fase, indica objetivo, alcance y criterios de aceptación. Al acabar, prueba lo implementado, resume archivos modificados, decisiones y resultados; pide aprobación antes de pasar a la siguiente fase.
- Prioriza sencillez, modularidad, legibilidad, mantenibilidad y documentación. Evita sobreingeniería, dependencias superfluas, abstracciones prematuras y fragmentación excesiva de funciones o archivos. No añadas funcionalidades descartadas.
- Usa español en la interfaz y documentación de usuario; mantén convenciones de código consistentes. No cambies partes ajenas a la fase sin justificación.
- No simules que una prueba, publicación o sincronización ha tenido éxito: compruébala y comunica qué no has podido verificar.

## Restricciones esenciales

GitHub Pages gratuito, un único repositorio público para frontend y JSON, sin servidor propio ni base de datos externa. Sincronización mediante API de GitHub; token de acceso restringido al repositorio, recordado localmente con consentimiento y nunca incluido en código, commits, URL, logs o configuración pública. Interfaz clara, sin fotografías ni modo oscuro, totalmente responsive y especialmente cuidada para móvil. PWA instalable, sin exigir edición offline. Respeta los requisitos de `ESPECIFICACIONES.md`.

## Responsabilidad de publicación y puesta en marcha

No te limites a programar. Debes guiarme y, cuando dispongas de acceso, herramientas y autorización, ejecutar las acciones necesarias para que la aplicación quede publicada y funcionando. En particular:

1. Comprueba Git, GitHub CLI (`gh`) si está disponible y el estado del repositorio. Si falta algo, explícame cómo instalarlo o configurarlo según mi sistema operativo. No pidas credenciales por chat.
2. Ayúdame a crear el repositorio público único, configurar el remoto, las ramas y `.gitignore`, e inicializar y subir el código y los JSON. Ejecuta los comandos si puedes y tengo autorización; si no, dame los comandos exactos y explica dónde ejecutarlos. No sobrescribas trabajo existente.
3. Configura GitHub Pages y, si procede, el flujo de compilación/despliegue. Comprueba rutas relativas al subdirectorio del repositorio, permisos del workflow, publicación HTTPS, manifiesto y service worker. Explica los pasos de la interfaz de GitHub que yo deba realizar.
4. Guíame para generar un fine-grained PAT con acceso únicamente a ese repositorio y permisos mínimos de Contents lectura/escritura (sin permisos adicionales salvo necesidad justificada), y configurar el token desde la propia aplicación en cada móvil. Explica caducidad, revocación y sustitución. No incluyas el token en los archivos ni me pidas enviártelo.
5. Comprueba la URL real de Pages, la carga inicial, el guardado en la API de GitHub, la lectura de cambios desde otro navegador/dispositivo y la resolución de conflictos. Distingue las pruebas que ejecutes de las que necesiten nuestra participación física.
6. Guíame paso a paso para instalar la PWA desde Android/iOS según nuestros dispositivos; verifica, en lo posible, icono, alcance, apertura y actualización. No prometas instalación remota ni funciones no soportadas por el navegador.
7. Deja un `README.md` con instrucciones de instalación local, ejecución de pruebas, publicación, actualización, token, resolución de errores y mantenimiento. Explica cómo volver a publicar cambios y cómo recuperar datos mediante el historial Git si fuera necesario.

Cuando una acción requiera mi participación, dime exactamente qué hacer, dónde hacerlo y qué resultado comprobar. No solicites permisos más amplios de los necesarios. No consideres el proyecto terminado hasta que esté desplegado y se hayan completado las pruebas de aceptación o se hayan identificado claramente las pendientes.

## Primera respuesta esperada

Sin escribir código todavía: analiza los documentos, inspecciona el repositorio, propón arquitectura y fases (incluida publicación y validación real), identifica dudas pendientes y solicita mi aprobación para la primera fase.
