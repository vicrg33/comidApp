# Adaptación de RecipeBox — 29/11/2026

31 recetas adaptadas. Se sustituye únicamente el recetario; menús, snapshots, compra y preferencias de personas se conservan.

## Método y límites

Los perfiles P/HC/G por 100 g son estimaciones genéricas propias incluidas en scripts/preparar-recipebox.mjs. No se han obtenido analíticas, etiquetas de las marcas ni valores exactos de una base de datos. Se intentó descargar USDA SR Legacy, pero la red de la terminal no lo permitió; no se atribuyen a USDA los números empleados.
Se suman gramos comestibles × perfil/100; kcal = 4P + 4HC + 9G + 7 × alcohol residual estimado. Se divide entre raciones originales y se redondea a 5 kcal. Los porcentajes P/HC/G se normalizan sobre esos tres macronutrientes, excluyendo alcohol; suman 100. No se cuenta energía independiente de fibra ni ácidos orgánicos.
Factores generales: [FAO](https://www.fao.org/4/y5022e/y5022e04.htm). Información sobre variación y tipos de datos: [USDA FoodData Central](https://fdc.nal.usda.gov/data-documentation/). Las cantidades de aceite, pesos domésticos, marcas, escurrido y alternativas producen incertidumbre importante.
Se conservan raciones explícitas aunque sean grandes; rangos se convierten en su punto medio. Las alternativas no se suman todas: se documenta el escenario elegido. Las cantidades asumidas se usan también para que la lista de compra pueda escalar; el texto original se conserva en importSource.originalIngredients.
Se ha corregido únicamente la nota de sushi de 48 horas a la recomendación doméstica AESAN de cinco días a −20 °C o inferior: [AESAN](https://www.aesan.gob.es/AECOSAN/docs/documentos/publicaciones/seguridad_alimentaria/Triptico_anisakis_18.pdf).

## Resultado por receta

| Receta | Raciones base | Minutos | kcal/ración aprox. | P / HC / G (%) |
|---|---:|---:|---:|---|
| Alubias con setas | 2 | 30 | 335 | 22.6 / 46.4 / 31 |
| Alubias verdes en salsa | 2 | 20 | 470 | 10 / 52.3 / 37.7 |
| Arroz con tofu | 4 | 90 | 465 | 17.6 / 59.9 / 22.5 |
| Arroz meloso de verduras | 2 | 25 | 450 | 11 / 69.9 / 19.1 |
| Bizcocho de cacao | 6 | 55 | 345 | 9.9 / 53 / 37.1 |
| Carne guisada | 2 | 40 | 1290 | 31.3 / 6.7 / 62 |
| Champiñones en salsa | 2 | 30 | 155 | 18.2 / 32 / 49.8 |
| Chorizos al vino | 1.5 | 30 | 795 | 19 / 3.5 / 77.5 |
| Ensaladilla rusa | 4 | 90 | 185 | 19.6 / 62.6 / 17.8 |
| Garbanzos con callos | 2 | 10 | 430 | 26.9 / 40.8 / 32.3 |
| Mejillones a la marinera | 4 | 25 | 170 | 24.6 / 31.5 / 43.9 |
| Noodles con verduras | 4 | 30 | 490 | 11.1 / 47.2 / 41.7 |
| Pizza Burrata | 2 | 30 | 765 | 16.6 / 34.4 / 49 |
| Pollo asado al romero | 3 | 780 | 405 | 40.9 / 1.3 / 57.8 |
| Porrusalda | 2.5 | 20 | 300 | 8.5 / 65.5 / 26 |
| Pulled pork | 4.5 | 140 | 595 | 30 / 14.7 / 55.3 |
| Quiche vegetal | 2.5 | 45 | 840 | 14.9 / 22.7 / 62.4 |
| Ramen | 4 | 40 | 425 | 16.4 / 59 / 24.6 |
| Red velvet | 6 | 90 | 1300 | 4.4 / 50.4 / 45.2 |
| Salmorejo | 4 | 10 | 410 | 11.8 / 21.1 / 67.1 |
| Salsa chimichurri | 10 | 10 | 110 | 1.2 / 4.6 / 94.2 |
| Salsa Tzatziki | 8 | 45 | 60 | 11.5 / 17.9 / 70.6 |
| Sepia al ajillo | 1.5 | 15 | 365 | 47.3 / 4.7 / 48 |
| Solomillo Wellington | 3.5 | 40 | 705 | 32.8 / 18.3 / 48.9 |
| Sopa de cebolla | 6 | 45 | 245 | 13.8 / 35.6 / 50.6 |
| Sopa de fideos china | 2.5 | 20 | 500 | 9.3 / 45.9 / 44.8 |
| Sopas de Ajo Diego | 2 | 30 | 200 | 25 / 22.9 / 52.1 |
| Sushi | 2.5 | 20 | 505 | 15.7 / 48.6 / 35.7 |
| Tarta de queso | 8 | 220 | 485 | 7.8 / 23.7 / 68.5 |
| Tartaleta de espinacas | 2 | 40 | 1050 | 13.2 / 25.6 / 61.2 |
| Tortilla de patatas | 3.5 | 50 | 425 | 12 / 36.7 / 51.3 |

## Supuestos específicos

### Alubias con setas

Bote: 400 g escurridos; cebolla 150 g; ajo 3 g/diente; setas 250 g y AOVE 20 g asumidos.

### Alubias verdes en salsa

Patata 180 g/unidad; zanahoria 80 g/unidad; AOVE 20 g. Se estima panceta 40 g como alternativa al hueso retirado: con hueso solo, la energía real puede ser menor.

### Arroz con tofu

Faltan raciones/tiempo: 4 raciones y 90 min incluyendo 1 h de marinado. Pimientos 150 g cada uno, tofu 2 packs de 200 g, arroz seco 300 g, soja 40 ml. AOVE 15 g añadido por el salteado; agua/vinagre de marinado al gusto.

### Arroz meloso de verduras

Medida de arroz: 160 g secos. Caldo 400 ml; media cebolla 75 g; medio pimiento 75 g; zanahoria pequeña 60 g; calabacín pequeño 200 g; espárragos 100 g; champiñones 150 g; tomate 3 cucharadas de 15 g. AOVE 15 g del sofrito añadido.

### Bizcocho de cacao

Yogur/vaso de 125 ml: yogur 125 g; aceite medio vaso 57.5 g; azúcar un vaso 100 g; harina tres vasos 225 g sin compactar; cacao puro 25 g. Levadura 16 g sin aporte significativo; limón opcional excluido.

### Carne guisada

Se respetan 1 kg de cerdo y 2 raciones aunque resulten abundantes. Media bandeja de champiñones 125 g; cerveza 330 ml; caldo retenido 250 ml; AOVE 15 g del sofrito añadido. Alcohol retenido aproximado de cerveza: 0.8 g/100 g.

### Champiñones en salsa

Champiñones 400 g; vasito 100 ml: se calcula la alternativa vino blanco, con alcohol residual aproximado. Harina cucharada 10 g; AOVE 15 g por sofrito. Vinagre/limón quedan como alternativa escrita.

### Chorizos al vino

Se respetan 1.5 raciones. Vaso de vino 200 ml; AOVE 10 g; alcohol residual del vino 2 g/100 g, aproximado.

### Ensaladilla rusa

Patatas 180 g/unidad, zanahorias 80 g; lata de atún 60 g escurridos; tomate 150 g; aceitunas y encurtidos 50 g cada uno. Mayonesa/aliño opcional no incluidos.

### Garbanzos con callos

Bote de garbanzos 400 g escurridos; bloque de callos precocinados 300 g. Composición de callos genérica: cambia bastante por marca.

### Mejillones a la marinera

1 kg de mejillones con concha: 250 g comestibles estimados; se conserva 1 kg en compra. Harina 10 g, pimentón 2 g, perejil 10 g, vaso de caldo 200 ml, AOVE 20 g. Vino: alcohol residual 4 g/100 g por cocción breve.

### Noodles con verduras

Chalotas 30 g/unidad; ajo 3 g; repollo: 25 % de una pieza de 800 g = 200 g. Cucharada: 15 ml líquidos, 16 g crema de cacahuete, 21 g miel; cucharadita azúcar 4 g, aceite 4.6 g. Lima: 30 g de zumo.

### Pizza Burrata

Masa de pizza espelta 250 g; champiñones 100 g, tomate 100 g, rallado 80 g, burrata 125 g y nueces 30 g. Productos genéricos, no etiqueta de Carrefour.

### Pollo asado al romero

Se conserva el tiempo total 780 min, incluido macerado. Pollo 1 kg bruto con hueso/piel: 650 g comestibles estimados; vinagre 100 ml. No se añade aceite no indicado.

### Porrusalda

2–3 raciones se convierte en base de 2.5. Puerro grande 200 g; patatas 180 g/unidad; zanahorias 80 g/unidad; AOVE 20 g.

### Pulled pork

4–5 raciones: base 4.5. Cucharada mostaza/tomate 15 g; Bovril 2 cucharaditas = 10 g. Se cuenta toda la salsa reducida; el agua evaporada no cambia energía. Pan de servicio no incluido.

### Quiche vegetal

2–3 raciones: 2.5. Gouda 2 lonchas de 20 g; mozzarella 125 g; medio calabacín 150 g; 6 champiñones 120 g; nata 50 ml; masa 230 g. AOVE 10 g y mantequilla 5 g indicados en preparación.

### Ramen

Sin raciones: 4 por el volumen de caldo. Miso sobre 20 g; fideos secos 240 g; cebolleta 50 g; AOVE 15 g para sofrito. Toppings son alternativas: escenario tofu 200 g, puerro 100 g, zanahoria 80 g y espinacas 100 g; otros excluidos.

### Red velvet

Se respetan 6 raciones grandes. Leche entera; aceite 0.92 g/ml; colorante 1.5 cucharadas; Filipinos blancos 100 g asumidos. Incluye todo el frosting y decoración. Valores altos esperables por tamaño y azúcar.

### Salmorejo

Guarnición estimada: 2 huevos y 60 g de jamón para el total. Se conserva el aceite indicado: 100 g.

### Salsa chimichurri

Sin raciones: 10 raciones de salsa, unas 28 g cada una. AOVE 125 ml = 115 g. Hierbas/especias secas aproximadas: cayena 6 g, orégano 6 g, tomillo 1 g, comino 2 g, perejil 4 g, pimentón 6 g.

### Salsa Tzatziki

Sin raciones: 8 de salsa, unas 70 g antes de escurrir pepino. Yogur natural entero, pepino 250 g, ajo 1–3 = 2 dientes; vinagre 45 ml; AOVE 30 ml = 27.6 g.

### Sepia al ajillo

1–2 raciones: 1.5. Sepia limpia 400 g; limón 20 g de zumo; vinagre 15 ml y AOVE 25 g retenido para todos los usos de la preparación.

### Solomillo Wellington

3–4 raciones: 3.5. Solomillo 600 g, hojaldre 250 g, queso 100 g, york 100 g. Se añaden de la preparación champiñones 200 g, 1 huevo para pintar y AOVE 10 g para sellar.

### Sopa de cebolla

Sin raciones: 6, una por rebanada. Rebanada de pan 30 g; pastillas de caldo 10 g/unidad; Jerez 5 ml. Tiempo 15 min del CSV contradice los 35 min de cocción: se adopta 45 min con gratinado.

### Sopa de fideos china

2–3 raciones: 2.5. Fideos de arroz secos 150 g; coco 200 ml; cacahuetes 25 g; crema cacahuete 5 g; curry 5 g; jengibre 5 g; verduras 100 g cada una de judía, champiñón y brócoli. AOVE 10 g del sofrito. Pollo/huevo opcionales excluidos.

### Sopas de Ajo Diego

Rebanada de pan 40 g; tacos de jamón 50 g; pimentón 2 g y AOVE 10 g para el sofrito indicado en pasos.

### Sushi

2–3 raciones: 2.5. Vaso de arroz seco 180 g; vinagre 30 ml; azúcar 6 g de media cucharada; nori 5 g. Rellenos alternativos, escenario elegido: salmón 150 g, aguacate 100 g y queso crema 60 g. No se suman todos los rellenos posibles.

### Tarta de queso

Queso fresco genérico; nata 35 %. Base sin cantidades: Oreo 150 g y mantequilla 60 g. Se mantienen 8 raciones y 220 min incluidos reposos.

### Tartaleta de espinacas

Hojaldre 250 g; bandeja champiñones 250 g. Alternativas: se estima 1 ajo de 3 g y 100 g feta. AOVE 3 cucharadas = 41.4 g. Se conservan 2 raciones grandes.

### Tortilla de patatas

3–4 raciones: 3.5. Patatas 180 g/unidad; 4/5 huevos se interpreta como 4–5, base 4.5. AOVE retenido tras freír/escurrir 60 g, no todo el aceite de fritura. Queso/york opcionales excluidos.


## Categorías asignadas

Se usan las categorías originales. Postres (plural) se conserva; Primero, Segundo y Postre se retiran. Pizza Burrata queda en Otros porque no hay categoría de pizzas o masas.

| Receta | Categorías |
|---|---|
| Alubias con setas | Legumbres, Verduras |
| Alubias verdes en salsa | Verduras |
| Arroz con tofu | Arroces, Legumbres, Verduras |
| Arroz meloso de verduras | Arroces, Verduras |
| Bizcocho de cacao | Postres |
| Carne guisada | Carnes |
| Champiñones en salsa | Verduras |
| Chorizos al vino | Carnes |
| Ensaladilla rusa | Ensaladas, Verduras, Pescados |
| Garbanzos con callos | Legumbres, Carnes |
| Mejillones a la marinera | Pescados |
| Noodles con verduras | Pastas, Verduras |
| Pizza Burrata | Otros |
| Pollo asado al romero | Carnes |
| Porrusalda | Sopas y cremas, Verduras |
| Pulled pork | Carnes |
| Quiche vegetal | Huevos, Verduras |
| Ramen | Sopas y cremas, Pastas, Verduras |
| Red velvet | Postres |
| Salmorejo | Sopas y cremas, Verduras |
| Salsa chimichurri | Otros |
| Salsa Tzatziki | Otros |
| Sepia al ajillo | Pescados |
| Solomillo Wellington | Carnes |
| Sopa de cebolla | Sopas y cremas |
| Sopa de fideos china | Sopas y cremas, Pastas, Verduras |
| Sopas de Ajo Diego | Sopas y cremas |
| Sushi | Arroces, Pescados |
| Tarta de queso | Postres |
| Tartaleta de espinacas | Verduras |
| Tortilla de patatas | Huevos, Verduras |
