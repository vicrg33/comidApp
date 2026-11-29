# Progreso de incorporación de platos

Fuente: `D:\comidApp\platos.csv`, 84 filas. Se procesan en orden y en bloques aprobados por el usuario. No se modifica ni copia el CSV.

## Estado

- Bloques 1–5 (filas 1–70): aprobados por el usuario.
- Bloque 6 (filas 71–84): incorporado; el usuario autorizó procesar todo lo restante y subirlo.
- Reconstrucción local: **84 de 84** filas procesadas; la fila «Carne a la plancha» se divide en tres platos, para 86 platos de esta lista.
- Recetario total reconstruido: **111** (31 de base, 6 reutilizados/actualizados, 78 añadidos y 2 variantes adicionales). La cifra anterior de 112 era incorrecta porque también se reutilizó «Alubias verdes en salsa».
- Pendientes de esta lista: **0**. Publicación en GitHub pendiente.
- No quedan más filas en platos.csv.
- Conservar menú, snapshots, compra y recetas previas. No duplicar nombres exactos.
- La copia anterior disponible contiene 31 recetas, no las 112 que había antes del fallo. El JSON actual se reconstruyó con este CSV, las anotaciones y este registro; algunos detalles pueden diferir de la versión perdida. El menú se conserva idéntico.

## Bloque 1 — filas 1–5 (aprobado)

| Plato | Categoría | Ingredientes | Tiempo | kcal/ración | Proteínas/ración | HC/ración | Grasas/ración | Nota |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Puerros con patatas | Verduras | 4 | 35 min | 320 | 6,2 g | 55,4 g | 8,2 g | Sofrito de puerro y zanahoria; 12 min en olla exprés. |
| Raviolis de calabacín y requesón | Verduras | 4 | 20 min | 200 | 10,5 g | 11,9 g | 12,3 g | Hummus y requesón; airfryer. |
| Pimientos a la airfryer | Verduras | 1 | 20 min | 45 | 1,5 g | 9,0 g | 0,5 g | SENCILLA; solo pimiento. |
| Lentejas | Legumbres | 5 | 40 min | 450 | 22,6 g | 75,9 g | 6,1 g | Lentejas y verduras. |
| Risotto de coliflor | Verduras | 7 | 35 min | 415 | 21,2 g | 20,1 g | 27,8 g | La coliflor sustituye al arroz; receta y cantidades corregidas por el usuario. Mantequilla opcional excluida de la estimación base. |

## Bloque 2 — filas 6–15 (aprobado)

| Plato | Categoría | Ingredientes | Tiempo | kcal/ración | Proteínas/ración | HC/ración | Grasas/ración | Nota |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Coliflor o brócoli en la airfryer | Verduras | 1 | 25 min | 60 | 3,8 g | 10,0 g | 0,6 g | SENCILLA; se usa coliflor, sustituible por brócoli. |
| Verduras con pollo al curry | Carnes, Verduras | 12 | 35 min | 700 | 54,9 g | 59,7 g | 27,0 g | Basada en el curry de tofu; 50 g de arroz basmati seco por persona. |
| Berenjena a la plancha | Verduras | 2 | 15 min | 65 | 1,5 g | 8,8 g | 2,8 g | SENCILLA. |
| Arroz con verduras y tofu | Arroces, Legumbres, Verduras | 12 | 40 min | 690 | 31,9 g | 62,5 g | 34,6 g | Receta del CSV; 50 g de basmati seco por persona. |
| Pisto | Verduras | 5 | 35 min | 145 | 3,4 g | 14,8 g | 8,2 g | Versión sencilla de verduras. |
| Patatas a la riojana | Carnes, Verduras | 6 | 40 min | 415 | 16,6 g | 39,8 g | 21,3 g | Patata y chorizo. |
| Risotto de setas | Arroces, Verduras | 6 | 35 min | 410 | 13,6 g | 68,5 g | 9,3 g | Con caldo y parmesano. |
| Alubias verdes | Verduras | 4 | 30 min | 180 | 4,7 g | 27,7 g | 5,4 g | Se conserva “Alubias verdes en salsa”. |
| Pasta al pesto | Pastas | 3 | 20 min | 405 | 11,7 g | 59,1 g | 13,7 g | Pasta, pesto y sal. |
| Noodles con verduras | Pastas, Verduras | 8 | 25 min | 390 | 11,9 g | 69,6 g | 7,0 g | Receta existente simplificada; sin duplicado. |

## Bloque 3 — filas 16–30 (aprobado)

| Plato | Categoría | Ingredientes | Tiempo | kcal/ración | Proteínas/ración | HC/ración | Grasas/ración | Nota |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Arroz con verduras | Arroces, Verduras | 7 | 35 min | 390 | 8,6 g | 74,8 g | 6,4 g | Verduras salteadas y arroz en caldo. |
| Alcachofas con jamón | Carnes, Verduras | 4 | 20 min | 220 | 14,1 g | 20,5 g | 9,3 g | Alcachofas cocidas, sin elaboración larga. |
| Hummus con crudités | Legumbres, Verduras | 4 | 10 min | 245 | 7,6 g | 23,6 g | 13,2 g | SENCILLA; hummus preparado con verduras crudas. |
| Couscous con verduras | Pastas, Verduras | 7 | 25 min | 365 | 11,3 g | 65,7 g | 6,1 g | Cuscús hidratado y verduras salteadas. |
| Cardo con jamón | Carnes, Verduras | 2 | 10 min | 115 | 11,6 g | 7,8 g | 4,3 g | SENCILLA; cardo cocido y jamón, sin sofrito. |
| Pasta carbonara | Pastas | 6 | 25 min | 570 | 28,5 g | 58,8 g | 24,4 g | Sin nata. |
| Revuelto de espinacas | Huevos, Verduras | 4 | 15 min | 215 | 15,6 g | 4,8 g | 14,9 g | Huevos y espinacas. |
| Crema de calabacín | Sopas y cremas, Verduras | 5 | 30 min | 170 | 5,3 g | 23,7 g | 6,1 g | Triturada hasta quedar lisa. |
| Pasta con verduras | Pastas, Verduras | 5 | 25 min | 375 | 12,2 g | 66,8 g | 6,7 g | Salsa de verduras sencilla. |
| Arroz con hummus y pollo | Arroces, Carnes, Legumbres | 4 | 30 min | 605 | 47,2 g | 65,7 g | 16,9 g | Pollo salteado mezclado con arroz y hummus. |
| Puré | Sopas y cremas, Verduras | 5 | 35 min | 275 | 7,4 g | 46,1 g | 7,0 g | Con leche y mantequilla para que quede cremoso. |
| Croquetas SIN RECETA | Otros | 0 | — | 480 | 14 g | 50 g | 25 g | Lista para servir; porción estimada de 6 croquetas. Sin ingredientes, tiempo ni pasos. |
| Lasagna SIN RECETA | Pastas | 0 | — | 555 | 30 g | 55 g | 24 g | Lista para servir; porción estimada de 350 g. Sin ingredientes, tiempo ni pasos. |
| Patatas a la importancia SIN RECETA | Verduras | 0 | — | 345 | 10 g | 45 g | 14 g | Lista para servir; porción estimada de 300 g. Sin ingredientes, tiempo ni pasos. |
| Ramen SIN RECETA | Pastas, Sopas y cremas | 0 | — | 480 | 24 g | 60 g | 16 g | Lista para servir; bol estimado de 450–500 g. Sin ingredientes, tiempo ni pasos. |

## Bloque 4 — filas 31–50 (aprobado)

| Plato | Categoría | Ingredientes | Tiempo | kcal/ración | Proteínas/ración | HC/ración | Grasas/ración | Nota |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Arroz o pasta negro con calamares SIN RECETA | Arroces, Pastas, Pescados | 0 | — | 544 | 25 g | 75 g | 16 g | Comida ya preparada; ración estimada de unos 350 g, sin compra ni elaboración. |
| Sopa de sobre SIN RECETA | Sopas y cremas | 0 | — | 123 | 4 g | 20 g | 3 g | Comida ya preparada; bol de unos 300 ml, sin compra ni elaboración. |
| Ensalada de tomate | Ensaladas, Verduras | 3 | 10 min | 71 | 1,1 g | 4,9 g | 5,2 g | Tomate y aliño sencillo. |
| Pastel de atún y puré de patata | Pescados, Verduras | 4 | 30 min | 287 | 32,1 g | 13,0 g | 11,8 g | Respeta la anotación; puré de bolsa y gratinado a 200 °C. |
| Tomates cherry con requesón | Ensaladas, Verduras | 3 | 10 min | 140 | 12,9 g | 6,9 g | 6,7 g | Aliño mínimo. |
| Quinoa con pollo | Arroces, Carnes | 4 | 30 min | 408 | 37,2 g | 38,4 g | 11,7 g | Quinoa seca; pollo a la sartén. |
| Quinoa con verduras | Arroces, Verduras | 6 | 30 min | 315 | 10,1 g | 48,5 g | 9,0 g | Quinoa cocida con verduras y caldo. |
| Ensalada de arroz | Ensaladas, Arroces, Pescados | 5 | 30 min | 364 | 18,7 g | 57,3 g | 6,7 g | Arroz, atún, maíz y tomate. |
| Ensalada de pasta | Ensaladas, Pastas, Pescados | 5 | 25 min | 404 | 23,6 g | 60,9 g | 7,3 g | Pasta, atún, tomate y maíz. |
| Ensalada | Ensaladas, Verduras | 5 | 10 min | 84 | 2,1 g | 6,9 g | 5,4 g | Lechuga, tomate y pepino. |
| Ensalada de legumbres | Legumbres, Ensaladas, Verduras | 6 | 10 min | 418 | 19,1 g | 61,9 g | 10,4 g | Garbanzos cocidos y hortalizas. |
| Ensaladilla rusa | Ensaladas, Verduras, Pescados | 6 | 45 min | 373 | 17,3 g | 40,2 g | 15,9 g | Receta previa simplificada en su sitio; porciones de dos. |
| Salmorejo | Sopas y cremas, Verduras | 6 | 10 min | 410 | 12,2 g | 21,7 g | 30,8 g | Se reutiliza la receta que ya existía, sin duplicarla. |
| Huevos rellenos | Huevos, Pescados | 4 | 25 min | 150 | 10,4 g | 0,5 g | 11,8 g | Relleno de yema, atún, pepinillo y mayonesa según anotación. |
| Cardo rebozado | Verduras | 4 | 25 min | 171 | 4,3 g | 20,4 g | 8,0 g | SENCILLA; rebozado básico. |
| Ensalada Caprese | Ensaladas, Verduras | 4 | 10 min | 230 | 12,3 g | 5,3 g | 17,7 g | Tomate, mozzarella, albahaca y aceite. |
| Espárragos | Verduras | 1 | 5 min | 23 | 2,8 g | 2,5 g | 0,2 g | SENCILLA; abrir, escurrir y servir conserva. |
| Boniato a la airfryer | Verduras | 1 | 25 min | 131 | 2,4 g | 30 g | 0,2 g | SENCILLA; sin aceite añadido. |
| Filetes empanados SIN RECETA | Carnes | 0 | — | 436 | 30 g | 25 g | 24 g | Comida ya preparada; ración estimada de 200 g, sin compra ni elaboración. |
| Pechugas de pollo | Carnes | 1 | 15 min | 172 | 34,5 g | 0 g | 3,8 g | SENCILLA; solo pollo a la plancha, sin aceite ni guarnición. |

El bloque añadió 18 platos nuevos, actualizó la Ensaladilla rusa existente y reutilizó Salmorejo. Se conserva el ID de la Ensaladilla; el Salmorejo no se duplica. Valores estimados por ración a partir de cantidades para dos, excepto el Salmorejo existente y las comidas SIN RECETA, que conservan sus porciones originales/estimadas.

## Bloque 5 — filas 51–70 (aprobado)

| Plato | Categoría | Ingredientes | Tiempo | kcal/ración | Proteínas/ración | HC/ración | Grasas/ración | Nota |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Tofu adobado | Legumbres | 5 | 30 min | 242 | 20,6 g | 4,3 g | 15,9 g | Tofu marinado brevemente con soja, ajo y pimentón; macro estimación corregida con diente de ajo de 3 g. |
| Tortilla con queso y jamón york | Huevos | 4 | 15 min | 283 | 24,8 g | 2 g | 19,5 g | Sigue la anotación de mezclar huevo, jamón york y queso. |
| Chorizo al vino | Carnes | 2 | 25 min | 438 | 22 g | 2 g | 38 g | Se cuece el chorizo en vino tinto hasta reducir. |
| Picadillo | Carnes | 0 | — | 438 | 30 g | 3 g | 34 g | Aclaración del usuario: es zorza/picadillo comprado ya preparado; sin elaboración ni compra. |
| San Jacobos | Carnes | 6 | 25 min | 357 | 23,3 g | 23,8 g | 18,7 g | Sigue la anotación: jamón york y queso, empanados. |
| Huevos rotos con patatas y chorizo | Huevos, Carnes, Verduras | 4 | 30 min | 468 | 19,1 g | 35,2 g | 27,9 g | SENCILLA; patata, huevo y chorizo. |
| Tortilla de patata | Huevos, Verduras | 5 | 40 min | 409 | 17,1 g | 39,5 g | 20,3 g | Con cebolla, según anotación. |
| Huevos fritos | Huevos | 2 | 10 min | 117 | 6,3 g | 0,4 g | 10 g | SENCILLA. |
| Guarnición de patatas fritas | Verduras | 2 | 25 min | 183 | 3 g | 25,5 g | 7,7 g | SENCILLA; guarnición sin extras. |
| Hamburguesa | Carnes | 4 | 20 min | 497 | 34,8 g | 29,8 g | 26,6 g | Con pan y queso, según anotación. |
| Revuelto de setas | Huevos, Verduras | 4 | 15 min | 181 | 12,6 g | 3,9 g | 12,8 g | Huevos y setas. |
| Tortilla de berenjena o calabacín | Huevos, Verduras | 4 | 25 min | 218 | 14,4 g | 5,5 g | 15,4 g | SENCILLA; se elige calabacín para la variante base. |
| Carne guisada | Carnes, Verduras | 7 | 50 min | 519 | 41 g | 10 g | 35 g | Se simplifica receta existente conservando aguja de cerdo e ID. |
| Calabacín a la plancha | Verduras | 3 | 15 min | 52 | 1,8 g | 4,7 g | 3 g | SENCILLA. |
| Guarnición de verduras | Verduras | 1 | 15 min | 67 | 4,5 g | 10,5 g | 0,8 g | SENCILLA; menestra congelada cocida. |
| Huevos revueltos con atún, champiñones y calabacín | Huevos, Pescados, Verduras | 5 | 20 min | 198 | 21,6 g | 3,8 g | 10,7 g | SENCILLA; solo los ingredientes indicados y aceite mínimo para cocinar. |
| Pollo a la plancha | Carnes | 1 | 15 min | 172 | 34,5 g | 0 g | 3,8 g | Variante solicitada por el usuario; sin aceite ni guarnición. |
| Lomo de cerdo a la plancha | Carnes | 1 | 15 min | 227 | 33 g | 0 g | 10,5 g | Variante solicitada por el usuario; sin aceite ni guarnición. |
| Ternera a la plancha | Carnes | 1 | 15 min | 285 | 37,5 g | 0 g | 15 g | Variante solicitada por el usuario; sin aceite ni guarnición. |
| Gnocchi con salsa o queso | Pastas | 2 | 15 min | 262 | 8,6 g | 53,3 g | 1,6 g | SENCILLA; gnocchi con salsa de tomate. |
| Sandwich | Carnes | 3 | 10 min | 284 | 19,4 g | 30,8 g | 9,2 g | SENCILLA; versión básica de jamón york y queso. |
| Pizza SIN RECETA | Pastas | 0 | — | 683 | 30 g | 85 g | 27 g | Comida preparada; no genera ingredientes ni tarea. |

El CSV aporta 20 filas; la fila «Carne a la plancha» se desglosa por petición del usuario en pollo, lomo de cerdo y ternera, por lo que se incorporan 22 platos. «Picadillo» es comida preparada conforme a la aclaración del usuario. Carne guisada ya existía y se simplificó conservando su ID y el corte de cerdo original. El recetario local pasa a 99 platos.

## Bloque 6 — filas 71–84 (procesado)

| Plato | Categoría | Ingredientes | Tiempo | kcal/ración | Proteínas/ración | HC/ración | Grasas/ración | Nota |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Poke SIN RECETA | Arroces, Pescados, Verduras | 0 | — | 647 | 35 g | 75 g | 23 g | Bol preparado de 450–500 g estimado; sin compra ni preparación. |
| Albóndigas SIN RECETA | Carnes | 0 | — | 473 | 25 g | 28 g | 29 g | Ración preparada estimada de 300 g; sin compra ni preparación. |
| Patatas con callos SIN RECETA | Carnes, Verduras | 0 | — | 503 | 25 g | 40 g | 27 g | Plato preparado; ración aproximada de 350 g. |
| Empanada SIN RECETA | Pastas | 0 | — | 628 | 20 g | 65 g | 32 g | Porción preparada estimada de 250 g. |
| Lubina a la plancha | Pescados | 3 | 15 min | 234 | 36 g | 0 g | 10 g | SENCILLA; pescado a la plancha. |
| Pulpo a la plancha | Pescados | 3 | 15 min | 258 | 45 g | 1,5 g | 8 g | Se usa pulpo cocido, se seca y se dora en plancha muy caliente. |
| Mejillones al vapor | Pescados | 2 | 20 min | 160 | 24 g | 7 g | 4 g | Mejillones con concha; rendimiento comestible estimado para macros. |
| Mejillones a la marinera | Pescados | 7 | 30 min | 264 | 26 g | 19,3 g | 9,2 g | Receta anterior simplificada en su sitio y sin duplicado; diente de ajo estimado en 3 g. |
| Sepia a la plancha | Pescados | 3 | 15 min | 155 | 24 g | 0 g | 6,5 g | Sepia limpia y cocinada brevemente en plancha muy caliente. |
| Bacalao al horno con mayonesa | Pescados | 2 | 25 min | 368 | 37,8 g | 0,3 g | 24 g | Sigue la anotación: gratinado final hasta dorar la mayonesa. |
| Salmón a la plancha | Pescados | 3 | 15 min | 318 | 30 g | 0 g | 22 g | Sin guarnición añadida. |
| Pescado al horno | Pescados | 3 | 25 min | 180 | 27 g | 0 g | 8 g | Se usa merluza como pescado blanco habitual; 200 °C. |
| Fruta | Postres | 1 | 5 min | 92 | 1,1 g | 21 g | 0,5 g | SENCILLA; fruta variada fresca. |
| Yogurt | Postres | 1 | 2 min | 69 | 3,8 g | 5,5 g | 3,5 g | SENCILLA; un yogur natural por persona. |

Las cuatro filas SIN RECETA quedan como comidas preparadas con datos nutricionales estimados, sin ingredientes ni pasos. Se reutiliza y simplifica «Mejillones a la marinera», que ya existía. Esta lista aporta 13 comidas preparadas.

Cantidades base para dos raciones, excepto platos SIN RECETA, estimados por una ración habitual. Los valores son estimaciones genéricas, no análisis de laboratorio. La aplicación conserva kcal por ración y porcentajes de energía P/HC/G; los gramos de esta tabla se derivan de los gramos estimados en `nutritionEstimate`.

## Comidas SIN RECETA y verificación

`isPreparedMeal: true` identifica comidas que llegan ya preparadas. Guardan `minutes: null`, `ingredients: []` y `steps: []`, pero sí categoría, kcal y macronutrientes estimados. El recetario y el planificador las muestran como comida preparada; se pueden planificar y escalar por raciones. El detalle informa que no hay elaboración ni compra. La lista de la compra recibe cero ingredientes. No se generan tareas de preparación.

Se probó la validación de recetas, planificación y agregación de compra, incluidas **13 comidas preparadas**, todas planificables y con cero productos de compra. La versión local conserva el menú y snapshots que el usuario identificó como los buenos. `npm.cmd run check`, `npm.cmd test` (**66 pruebas**) y `npm.cmd run build` pasan. El intento de publicación desde este entorno se detuvo en `git fetch` por falta de acceso de red; no se creó commit ni se cambió GitHub. El plugin permite lectura pero sus escrituras fueron rechazadas con 403. Subida pendiente desde el PowerShell autenticado del usuario con `node scripts/subir-github.mjs`.
