# Nuestro menú — Especificaciones funcionales, técnicas y visuales

**Estado:** definición previa al desarrollo. **Idioma:** español. **Usuarios:** dos personas que comparten un único espacio. **Nombre:** provisional, utilizado en las maquetas.

Este documento consolida la conversación de diseño. Los requisitos confirmados prevalecen sobre las propuestas iniciales posteriormente descartadas. Las imágenes son reconstrucciones de las maquetas conceptuales, no capturas de una aplicación existente; sus datos son ilustrativos y sus controles no son funcionales.

## 1. Objetivo y alcance

Aplicación web para planificar comidas y cenas de cada semana, con varios platos por comida; gestionar un recetario; consultar macros; y generar una lista de compra compartida. Ambos usuarios ven y modifican los mismos datos desde sus móviles u ordenadores. Debe ser rápida, cómoda y sencilla, con coste previsto de 0 €/año dentro de los límites gratuitos de GitHub.

## 2. Arquitectura y publicación

- Un único repositorio público de GitHub: frontend y archivos JSON. GitHub Pages aloja la web estática. Sin Firebase, Supabase, servidor propio ni base de datos externa.
- La API REST de GitHub (Contents API u otra API oficial adecuada) lee/escribe los JSON. El repositorio público y su historial son visibles: no almacenar información sensible. La contraseña de interfaz por sí sola no protege la API.
- Fine-grained PAT limitado a ese repositorio y permisos mínimos para leer/escribir contenido. Se introduce una vez por dispositivo y se recuerda localmente con consentimiento (p. ej. localStorage). Nunca incrustar credenciales en código, JSON, URLs, commits, logs o assets. El usuario acepta que ambos puedan usar el mismo token; se recomienda explicar la ventaja de tokens individuales. El token permite modificar más archivos del repositorio que los JSON; su almacenamiento en navegador implica riesgo ante XSS o dispositivo comprometido. Evitar scripts de terceros innecesarios y renderizar contenido introducido como texto seguro.
- Sincronización automática al abrir, tras guardar, al recuperar foco/visibilidad y mediante consultas periódicas mientras está abierta (30 s como propuesta inicial). Botón manual y estado visible: sincronizando, guardado, error o sin conexión. No prometer tiempo real ni guardar si la API falla. Leer datos frescos desde API, no confiar en la versión desplegada/caché de Pages. Manejar caducidad del token, límites de API y errores.
- Evitar sobreescrituras silenciosas: usar SHA/versiones esperadas de archivos y releer/combinar cambios no conflictivos; si la misma entidad se modifica simultáneamente, mostrar conflicto y pedir resolución. Evitar commits automáticos innecesarios y bucles de despliegue.
- Frontend ligero: HTML/CSS/JavaScript modular sin framework como opción preferente, no decisión irreversible; Codex debe justificar arquitectura antes de implementar. No incorporar dependencias sin necesidad. PWA con manifest, iconos y service worker que no sirva JSON obsoleto; instalación móvil, sin requisito de funcionamiento offline. Gestionar errores de red sin fingir guardados.
- Propuesta de organización, ajustable por Codex: `index.html`, `src/` (UI, lógica, API, estilos), `data/` (recetas, categorías/ajustes, menús por semana, estado de compra por semana), `icons/`, `manifest.webmanifest`, `sw.js`, `README.md`, pruebas. No es necesario un archivo de catálogo nutricional. La división concreta de JSON debe minimizar conflictos y facilitar lectura/actualización.
- GitHub Pages bajo la ruta del repositorio: usar URLs compatibles con subruta, HTTPS y alcance correcto del service worker. Documentar pasos de creación, publicación, credenciales y mantenimiento.

## 3. Navegación y diseño global

Tres pestañas: **Menú**, **Recetario**, **Compra**. Ajustes desde engranaje superior. Al abrir, mostrar la semana actual (lunes a domingo). Navegación inferior fija en móvil; en escritorio puede ser superior. Interfaz responsive real: sin desplazamiento horizontal, botones táctiles, textos legibles, modales adaptados, contraste y foco accesibles. En móvil los días se distribuyen verticalmente; en escritorio se puede usar una cuadrícula semanal de siete columnas. Tablet adaptable. Sin fotos, sin modo oscuro, sin decoración innecesaria.

Paleta sugerida: fondo crema `#F7F7F0`, tarjetas blancas, verde oliva `#526B45`, texto `#33462D`; comidas verde suave `#E8EFDF`, cenas crema cálida `#F3EBDD`. Colores de macros consistentes: proteínas `#719667`, hidratos `#D5A14D`, grasas `#C68170`. No depender exclusivamente del color: leyenda y etiquetas/valores accesibles. Ejemplos visuales:

![Menú móvil](maquetas/01-menu-movil.png)

![Menú escritorio](maquetas/02-menu-escritorio.png)

## 4. Menú semanal

- Navegar semanas anteriores/siguientes. Retener las 5 semanas anteriores, la actual y futuras planificadas; eliminar automáticamente del estado activo las semanas más antiguas (menú y compra asociados). El historial Git puede conservar versiones anteriores: no equivale a borrado irreversible.
- Cada día tiene comida y cena, cada una con cero o varios platos provenientes del recetario. No platos libres. Mostrar fecha, estado y botón añadir. Seleccionar varias recetas en un selector con buscador y categorías; ajustar raciones de cada plato antes o después de añadir. Comensales por defecto configurables, inicialmente 2.
- Pulsar plato para consultar receta, ajustar raciones o eliminar. Eliminación de plato directa, sin confirmación; posibilidad de deshacer no confirmada. No arrastrar y soltar; mover/sustituir como operación específica no confirmado (se puede eliminar y añadir). Vaciar toda una semana sí requiere confirmación como protección contra pérdida masiva.
- Notas por comida/cena. Marcar fuera de casa: excluir esa comida de compra y macros; definir si al activarlo se conservan temporalmente los platos o se eliminan (preferir no destruir datos y confirmar con usuario). Mostrar visualmente el estado.
- Resumen de macros bajo la planificación, después resumen de compra (progreso y acceso a pestaña Compra, no lista completa).
- Consultar menús históricos con datos de recetas conservados tal como estaban planificados; editar/eliminar una receta del recetario no altera menús anteriores. Propuesta de snapshots/versiones para ingredientes, macros y pasos; Codex debe consultar cómo actualizar platos ya planificados en semana actual/futura.
- No duplicar semanas ni gestionar sobras entre días. Cada plato planificado cuenta sus raciones completas para compra y nutrición.

![Selector de platos y edición de comida](maquetas/03-planificacion.png)

### Raciones y comensales

Distinguir raciones originales (cantidades de receta base), comensales por defecto y raciones planificadas. Ejemplo: receta original para 4 con 400 g de lentejas; al añadirla para 2, se necesitan 200 g. Factor de escalado = raciones planificadas / raciones originales. Los macros por ración y los porcentajes no cambian; energía y gramos totales se multiplican por raciones planificadas. No alterar la receta base al cambiar raciones del menú. Aclarar si el número de comensales de cada comida es independiente de las raciones preparadas para calcular macros por persona cuando no coinciden (véase §10).

## 5. Recetario

- Crear, editar y eliminar recetas; buscar por nombre, filtrar por categorías, ordenar alfabéticamente (ordenaciones por tiempo o kcal pueden ofrecerse si se confirma que se desean). Sin fotos, favoritos ni importación de texto/JSON.
- Campos: nombre, una o varias categorías personalizables, tiempo de preparación, número de raciones originales, ingredientes (nombre, cantidad y unidad), pasos de preparación ordenados, calorías y porcentajes de energía de proteínas/hidratos/grasas obligatorios.
- Ingredientes: autocompletado con nombres usados en recetas anteriores, sin base nutricional. Normalizar espacios y mayúsculas, reutilizar nombres canónicos y ayudar a evitar variantes como patata/patatas sin fusionar automáticamente ingredientes distintos. No secciones de supermercado ni categoría de compra.
- Unidades predefinidas: g, kg, ml, L, unidades, cucharada, cucharadita, taza, al gusto (lista propuesta, ajustar si usuario pide). Cantidades positivas, raciones válidas. No convertir volumen en peso ni cucharadas a gramos sin equivalencia fiable. 'Al gusto' sin cantidad numérica, según diseño.
- Categorías iniciales sugeridas: Carnes, Pescados, Legumbres, Verduras, Arroces, Pastas, Huevos, Sopas y cremas, Ensaladas, Postres, Otros. Crear/editar categorías; una receta puede pertenecer a varias y aparecer en cada filtro. Aclarar comportamiento de eliminación de categorías si se plantea.
- Vista de detalle con ingredientes escalables por raciones, preparación, macros y acceso a añadir al menú. Formulario de edición/creación similar.

![Recetario](maquetas/04-recetario.png)

![Detalle de receta y formulario](maquetas/05-receta.png)

## 6. Macros y representación visual

Introducción manual obligatoria de tres porcentajes de distribución energética (P, HC, G) y calorías de referencia. Validar que porcentajes estén entre 0 y 100 y sumen 100 (tolerancia de redondeo explícita); calorías y raciones válidas. No calcular macros desde ingredientes ni consultar API nutricional. Queda pendiente confirmar si las kcal se introducen por ración o por receta completa; la maqueta usa por ración como propuesta. Guardar una referencia inequívoca y normalizar a kcal/ración.

Si K son kcal por ración, gramos aproximados P = K × P% / 400; HC = K × HC% / 400; G = K × G% / 900 (factores 4, 4, 9 kcal/g). Son estimaciones coherentes con porcentajes energéticos, no valores analíticos. Los gramos y kcal pueden escalarse; los porcentajes permanecen constantes.

Resumen: calorías, proteínas, hidratos y grasas en gramos y distribución porcentual; promedio diario por persona de días con al menos un plato planificado, no de siete días fijos. Desglose por día. Un día parcialmente planificado cuenta como día planificado, indicando cobertura incompleta; fuera de casa sin platos no aporta datos. Si no hay días, mostrar estado vacío, no división por cero ni falsa estimación. No objetivos nutricionales ni fibra u otros nutrientes. Los datos son solo comidas y cenas planificadas, no ingesta diaria completa.

Distribución semanal ponderada por energía: sumar energía de cada macro y dividir por energía total del conjunto, no promediar porcentajes sin ponderación. Definir reparto por persona de forma consistente con los comensales (pendiente §10). No sumar macros por persona de manera engañosa cuando las raciones difieran.

**Indicador rápido propuesto al final de la conversación:** barra horizontal segmentada (proteínas verde, hidratos ocre, grasas terracota) con P/HC/G y porcentajes en las tarjetas del recetario; versión muy compacta de la misma barra debajo del nombre de cada plato en el menú; leyenda común. Reutilizar colores en el resumen y selector de platos. Otras opciones valoradas: puntos coloreados con porcentajes y anillo circular; no hace falta implementar las tres. La combinación de barras fue recomendada, queda por ratificar si el usuario desea otra variante.

![Variantes de indicadores de macros](maquetas/06-macros.png)

## 7. Lista de la compra

- Una lista única alfabética por semana, sin secciones ni filtros por supermercado. Generación automática a partir de ingredientes y raciones planificadas (comida y cena), excluyendo comidas fuera de casa.
- Agrupar nombres canónicos e ingredientes repetidos y sumar unidades compatibles (g/kg; ml/L). Mantener unidades incompatibles separadas; no convertir masa a volumen sin dato fiable. Mostrar cantidades legibles, sin redondeo acumulativo.
- Casillas de comprado, sincronizadas entre dispositivos; productos comprados visibles y tachados. Si ya se tiene un ingrediente en casa, basta marcarlo comprado. No gestión de despensa, ni opción de ocultar comprados.
- Añadir productos manualmente, incluidos los que no proceden de recetas. Modificar cantidades de compra sin alterar receta ni menú. Mantener productos manuales al recalcular; definir persistencia de overrides y tratamiento de cambios de cantidades (propuesta: conservar estado comprado si cantidad requerida no cambia; si aumenta, desmarcar o indicar diferencia; consultar decisión).
- Compartir como texto por WhatsApp (preferir API de compartir del dispositivo cuando disponible y opción de copiar/WhatsApp como alternativa). Aclarar si compartir todos o pendientes; no enviar automáticamente sin interacción.
- En pantalla Menú solo resumen de progreso y acceso a Compra. Pestaña Compra con lista completa y navegación semanal.

![Lista de compra](maquetas/07-compra.png)

## 8. Ajustes

Comensales por defecto, gestión de categorías del recetario, conexión GitHub (estado, última sincronización, cambiar/olvidar token, sincronizar manualmente), e instalación PWA o instrucciones si navegador no ofrece evento de instalación. Sin secciones de supermercado ni temas. No exportación/importación de copias de seguridad como función de interfaz; historial Git disponible como herramienta de mantenimiento.

![Ajustes](maquetas/08-ajustes.png)

## 9. Inventario íntegro de funcionalidades

Los identificadores conservan los números de los selectores de la conversación. Se ha actualizado el estado de la 27, inicialmente aceptada pero posteriormente descartada de forma explícita.

| ID | Funcionalidad | Estado |
|---|---|---|
| 01 | Navegar entre semanas | Sí |
| 02 | Varios platos por comida y cena | Sí |
| 03 | Comensales por defecto | Sí |
| 04 | Ajustar raciones de cada plato | Sí |
| 05 | Arrastrar platos entre días | No |
| 06 | Consultar menús anteriores | Sí, últimas 5 semanas |
| 07 | Platos libres sin crear recetas | No |
| 08 | Crear, editar y eliminar recetas | Sí |
| 09 | Buscador de recetas | Sí |
| 10 | Categorías y filtros | Sí, varias categorías por receta |
| 11 | Tiempo de preparación | Sí |
| 12 | Ingredientes con cantidades y unidades | Sí, unidades predefinidas |
| 13 | Pasos de preparación | Sí |
| 14 | Cálculo automático de macros desde ingredientes | No |
| 15 | Base de datos propia nutricional de ingredientes | No |
| 16 | Introducción manual de macros | Sí, porcentajes y energía obligatorios |
| 17 | Importar recetas desde texto o JSON | No |
| 18 | Favoritos | No |
| 19 | Calorías, proteínas, hidratos y grasas | Sí |
| 20 | Promedio diario semanal | Sí, días planificados |
| 21 | Desglose nutricional por día | Sí |
| 22 | Gráfico de distribución de macros | Sí |
| 23 | Objetivos nutricionales personalizados | No |
| 24 | Información nutricional adicional | No |
| 25 | Generación automática de compra | Sí |
| 26 | Agrupar ingredientes y sumar cantidades | Sí |
| 27 | Clasificar por secciones del supermercado | No, descartada después |
| 28 | Marcar productos comprados | Sí |
| 29 | Ocultar comprados | No |
| 30 | Añadir productos manualmente | Sí |
| 31 | Modificar cantidades manualmente | Sí |
| 32 | Compartir lista como texto por WhatsApp | Sí |
| 33 | Sincronización automática entre móviles | Sí |
| 34 | Recordar token GitHub | Sí |
| 35 | Diseño completamente responsive | Sí, prioritario |
| 36 | Instalar como aplicación PWA | Sí |
| 37 | Exportar/importar copias de seguridad | No |
| 38 | Funcionamiento sin conexión | No |
| 39 | Gestión de sobras entre días | No |
| 40 | Autocompletado de ingredientes | Sí |
| 41 | Categorías de recetas personalizables | Sí |
| 42 | Secciones de supermercado personalizables | No |
| 43 | Conservar menús históricos | Sí, límite de 5 semanas anteriores |
| 44 | Marcar comida fuera de casa | Sí |
| 45 | Notas en comidas y cenas | Sí |
| 46 | Ordenar recetas alfabéticamente | Sí |
| 47 | Sincronización manual | Sí |
| 48 | Vaciar menú semanal | Sí |

Además descartado expresamente: fotografías, duplicar semana, despensa, modo oscuro. Confirmado: resumen de compra (no lista completa) en menú; apertura en semana actual; borrado directo de un plato; macros obligatorios; varias categorías por receta. Total: 34 de los 48 identificadores aprobados y 14 descartados, más decisiones complementarias.

## 10. Dudas a resolver por Codex antes de la fase correspondiente

No reabrir decisiones confirmadas. Preguntar al usuario de forma concreta cuando sea necesario:

- Calorías de entrada: por ración (propuesta visual) o receta completa.
- Indicadores de macros: ratificar barra segmentada propuesta, con versión compacta en menú.
- Reparto nutricional si se preparan distintas raciones de distintos platos y el número real de comensales varía: ¿se ajustan comensales por comida o se usa el valor por defecto? Propuesta de cálculo: total de nutrientes de la comida / comensales de esa comida; sumar por día y promediar días planificados. Si no se confirma, no inventar que raciones = comensales en todos los casos.
- Efecto de editar receta sobre menús actuales/futuros ya planificados; conservación de históricos confirmada.
- Qué pasa con platos existentes al marcar fuera de casa; propuesta no destructiva.
- Recalcular compra: comportamiento de cantidades manuales y marcas de comprado si el menú cambia; qué productos se incluyen al compartir.
- Confirmación al borrar receta completa y vaciar semana (propuesta proteger acciones masivas, borrado directo confirmado solo para platos del menú).

## 11. Plan de desarrollo propuesto (revisar con usuario)

1. Inspección del repositorio, arquitectura, decisiones pendientes y prototipo visual responsive sin backend. Validar tres pestañas y ajustes.
2. Modelo de datos y recetario funcional: CRUD, categorías múltiples, ingredientes, validaciones, macros y visualización. Pruebas de escalado y formatos.
3. Menú semanal: selector, raciones, navegación, notas, fuera de casa, historial, vaciado y cálculos nutricionales.
4. Compra: generación, agregación, cantidades, productos manuales, comprado y compartir.
5. Persistencia/sincronización GitHub: conexión PAT, lectura/escritura, conflictos, errores, retención de historial; probar con repositorio controlado. Puede validarse la viabilidad de API antes de las fases funcionales sin construir todo el backend de golpe.
6. PWA, responsive final, accesibilidad y pruebas integradas.
7. Publicación en GitHub Pages y puesta en marcha real en los dos dispositivos. README de mantenimiento.

El usuario aprueba cada fase antes de continuar. Codex puede proponer otro orden justificándolo; no implementar todo a la vez.

## 12. Criterios de aceptación y entrega

- Una receta con 4 raciones y 400 g de un ingrediente planificada para 2 genera 200 g; macros por ración invariantes. Validación de porcentajes y energía; media correcta con días vacíos y fuera de casa.
- Añadir varios platos, editar raciones, eliminar uno directamente, consultar histórico de 5 semanas, conservar recetas históricas y limpiar semanas antiguas sin eliminar recetario.
- Compra suma 500 g y 1 kg como 1,5 kg; no mezcla unidades incompatibles. Marca y edita cantidades, añade manuales y comparte. La interfaz no contiene ninguna función descartada.
- Dos navegadores/dispositivos con mismo repositorio ven cambios de recetas, menú y compra; edición concurrente no pierde cambios silenciosamente. Token nunca expuesto en repositorio o logs. Probar token inválido, expirado, fallo de red y recuperación.
- Pruebas de móvil estrecho (~320 px), móvil habitual, tablet y escritorio, sin scroll horizontal ni desbordamiento. Verificar navegación táctil, legibilidad y etiquetas de macros; probar Android/iOS según disponibilidad. PWA instalable cuando el navegador lo soporte.
- URL HTTPS real de GitHub Pages operativa. README con comandos de desarrollo, pruebas, despliegue, actualización, token y solución de problemas. Identificar pruebas que necesitan intervención del usuario. Entrega no equivale solo a generar archivos.
