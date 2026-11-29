# Decisiones acordadas

Los acuerdos del usuario posteriores a las especificaciones prevalecen cuando las modifican. Se conservan los documentos originales para mantener la referencia.

## Confirmadas durante análisis y planificación

- Raíz del proyecto: `D:\comidApp\nuestro_menu`.
- HTML, CSS y JavaScript modular, sin framework inicialmente.
- Desarrollo incremental: detenerse al acabar cada fase y esperar aprobación antes de continuar.
- Calorías y porcentajes de energía P/HC/G obligatorios. Referencia propuesta aprobada: kcal por ración. Los porcentajes solos no determinan la energía.
- Gramos aproximados por ración: kcal × P% / 400; kcal × HC% / 400; kcal × G% / 900. Cambiar raciones escala cantidades y energía, no porcentajes.
- Barra segmentada de macros, compacta en menú.
- En la interfaz usar «personas» en lugar de «comensales». Personas por comida/cena, inicialmente 2, independientes de las raciones preparadas. Reparto por persona: nutrientes de la comida divididos entre sus personas.
- Conservar copias de las recetas al planificar también para semana actual y futuras; editar el recetario no actualiza automáticamente platos ya añadidos.
- Fuera de casa corresponde a una comida/cena sin platos. El usuario indica que no añadirá platos en esa comida.
- Compra con botones «Generar lista» y «Borrar lista». Generar obtiene ingredientes del menú; borrar la compra no vacía el menú y permite generarla de nuevo.
- Cualquier cambio en un ingrediente de compra debe desmarcarlo, tanto si la cantidad sube como si baja. También se aplicará a cambios de unidad o identidad del producto.
- Mantener productos manuales al recalcular, según el requisito original; concretar las reglas de regeneración antes de la fase 4.
- Compartir pendientes por defecto, con elección de incluir todos.
- Confirmar al borrar receta completa y vaciar semana. Quitar un plato del menú es directo.
- Sincronización propuesta de 30 segundos mientras la aplicación esté visible, adaptada a límites y errores.
- Dos móviles Android.
- Un único token compartido para las dos personas, limitado al mismo repositorio. Nunca se solicitará por chat.

## Pendientes antes de su fase

Actualización tras probar la fase 2: el usuario confirma que funciona y solicita llamar a la sección «Macronutrientes» y mostrar P/HC/G únicamente en porcentajes de energía, sin conversión a gramos. Se mantienen las kcal por ración y totales tal como estaban. Este acuerdo sustituye los requisitos anteriores sobre gramos de macronutrientes, también para el futuro resumen del menú. Las cantidades de ingredientes conservan sus unidades y su escalado.

- Fase 2 resuelta: tolerancia aprobada de ±0,1 puntos porcentuales (99,9–100,1 %); normalizar a 100 % para cálculo y representación.
- Fase 3 resuelta: el usuario aprueba impedir marcar fuera de casa mientras haya platos y pedir que los quite primero. No borrarlos automáticamente.
- Fase 4 resuelta: el usuario elige «Al regenerar, restablecer cantidades del menú y conservar productos manuales». Cambiar el menú requiere pulsar Generar para actualizar la lista. Generar restablece los ajustes de cantidades automáticas y retira ingredientes que ya no estén en el menú; conserva productos manuales. Cualquier cambio de cantidad desmarca comprado. Borrar vacía la lista de la semana completa, incluidos manuales, con confirmación y sin modificar el menú.
- Fase 5: usuario confirmado `vicrg33`; repositorio público acordado `comidApp`. La aplicación publica `data/shared.json` mediante su PAT; el usuario confirma intercambio entre navegadores y conflicto deliberado, y el plugin verifica sus datos. El frontend se ha subido desde la terminal del usuario (`cdbbd99`), conservando historial y JSON, y el plugin confirma los archivos. La integración sigue rechazando sus propias escrituras con `403 Resource not accessible by integration`, independientemente de la escritura funcional del PAT y de Git en la terminal del usuario. Recuperación real ante errores confirmada por el usuario; pendiente verificar la subida de ajustes finales y aprobación para la fase 6. Pages corresponde a la 7.

Decisión técnica de fase 5: usar inicialmente `data/shared.json` con recetas, preferencias y semanas en un único documento para que la escritura en Contents API sea conjunta. Las entidades se combinan por identificador y comida/cena; conflictos simultáneos requieren resolución. Sustituye la separación inicial propuesta de JSON para evitar actualizaciones parciales entre archivos en una misma operación. No cambia las reglas funcionales ni la retención de semanas.

No se añaden funciones descartadas ni eliminación de categorías, otras ordenaciones, mover platos o deshacer sin aprobación.

## Inicio de fase 6

El usuario aprueba pasar de la fase 5 a la 6 con «Continua con la siguiente fase». Se mantiene la publicación de Pages y la instalación física en dos Android para la fase 7, pendiente de aprobación al cerrar la 6.

La PWA conserva únicamente una pantalla de aviso sin conexión. El frontend se solicita a la red; API, JSON y autorización quedan fuera de Cache Storage. Las actualizaciones se ofrecen para aplicar voluntariamente, protegiendo formularios y cambios pendientes de personas por defecto. No se añade un nuevo modo de edición offline ni se cambian las reglas de sincronización, snapshots o nutrición.

## Inicio de fase 7

El usuario aprueba la fase 6 y autoriza publicar: «Si, subelo porque hasta que no esté subida no puedo comprobar el PWA con el movil». Se prepara un workflow de GitHub Actions para publicar únicamente el frontend en Pages, sin dispararlo por cambios exclusivos de `data/`. Los datos se siguen leyendo y escribiendo mediante Contents API. No se cambian los permisos del PAT ni se añade ningún secreto al workflow.

## Sustitución puntual por RecipeBox

El usuario confirma que ya funciona el icono y solicita sustituir todas las recetas por las del CSV export_myrecipebox_csv_2026-11-29.csv. Autoriza estimar kcal y macros desde ingredientes. Se adapta el archivo como mantenimiento, sin añadir importador ni cálculo nutricional automático a la interfaz. Se conservan menú, snapshots, compra, preferencias y marcas de carga de ejemplos. Estimaciones, cantidades supuestas, raciones y alternativas se documentan por receta y se identifican en su detalle.

El usuario pide expresamente no guardar copia de las recetas anteriores. Se elimina la copia adicional del proceso de sustitución y el archivo local de diagnóstico que contenía la versión remota anterior. Se conserva el historial Git ya existente y los snapshots del menú conforme a los acuerdos.

El usuario solicita retirar Primero, Segundo y Postre del CSV y asignar las recetas a las categorías originales según criterio del agente. Se conserva Postres (plural), se permiten categorías múltiples y no se crean categorías nuevas. Se prepara una actualización exclusiva de categorías, conservando cualquier edición posterior de ingredientes o nutrición.

El usuario solicita un único MJS para publicar código y recetas si tiene sentido. Se unifica la entrada en subir-github.mjs, que admite el JSON local validado y avances remotos seguros. Importación del CSV y reclasificación quedan como opciones explícitas del mismo comando, nunca como efectos de una subida normal. Se elimina el publicador separado; preparar-recipebox queda como módulo interno de adaptación. No se añade sincronización destructiva ni copias adicionales.

## Platos listos SIN RECETA desde platos.csv

Los platos con la marca SIN RECETA conservan esa expresión al final del nombre y usan `isPreparedMeal: true`, `minutes: null`, `ingredients: []` y `steps: []`. Deben tener categoría y estimación nutricional por ración. El recetario y el detalle del menú indican que ya están preparados; se pueden añadir al planificador y sus ingredientes vacíos no generan compra. El modelo y las vistas distinguen explícitamente este caso de una receta incompleta.



## Actualización solicitada: macronutrientes en gramos

Esta decisión sustituye el acuerdo anterior de mostrar porcentajes. La receta guarda y la interfaz muestra gramos de proteínas, hidratos y grasas por ración en el orden P/HC/G. Las recetas existentes se convierten usando la fórmula ya acordada: P = kcal * P% / 400; HC = kcal * HC% / 400; G = kcal * G% / 900. No se recalculan ingredientes ni kcal. El campo antiguo «macros» se conserva como porcentajes derivados para compatibilidad temporal con versiones anteriores; el campo principal es «macrosGrams». Los resúmenes del menú agregan gramos consumidos por persona y día, contando una ración de cada plato. Las barras representan proporciones de gramos y su longitud escala con las kcal (tope visual de 800 kcal).

## Actualización solicitada: quitar el número de personas

Se elimina el número de personas de la interfaz del menú y de Ajustes. Para el resumen nutricional se asume una ración por persona: se divide kcal y macros totales del plato entre sus raciones planificadas. Si hay varios platos en una comida, se suma una ración de cada uno por persona. Las raciones planificadas siguen determinando la lista de la compra. Tras la petición de retirar los campos heredados, `people` y `defaultPeople` se eliminan de los datos compartidos y se purgan también de los datos locales al normalizarlos. El validador aún admite la forma antigua durante la actualización.


## Compatibilidad al retirar personas

La versión nueva lee documentos antiguos y actuales, pero normaliza eliminando ambos campos y no los vuelve a generar. `data/shared.json` ya está limpio en el cambio local. Publicar código y datos juntos antes de reinstalar: una copia antigua podría rechazar el JSON limpio. El recuento nutricional usa una ración por plato y persona; la lista de compra sigue usando las raciones planificadas.
