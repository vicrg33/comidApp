import { validateRecipe, key } from './recipes.js';

const ingredient = (name, quantity, unit = 'g') => ({ name, quantity, unit });
const taste = name => ingredient(name, null, 'al gusto');
const recipe = (id, name, categories, minutes, servings, kcal, macros, ingredients, steps) => ({
  id: `ejemplo-inicial-v1-${id}`, name, categories, minutes, servings, kcal, macros,
  macrosGrams: macros.map((percent,index)=>kcal*percent/(index===2?9:4)/100), ingredients, steps, isExample: true,
});

// Datos orientativos para probar planificación y escalado; no calculados desde ingredientes.
export const exampleRecipes = [
  recipe('lentejas', 'Lentejas con verduras', ['Legumbres', 'Verduras'], 50, 4, 430, [24, 56, 20], [
    ingredient('lentejas', 400), ingredient('zanahoria', 200), ingredient('cebolla', 150), ingredient('pimiento rojo', 150), ingredient('tomate triturado', 200), ingredient('aceite de oliva', 20, 'ml'), ingredient('agua', 1200, 'ml'), taste('sal'), taste('pimentón'),
  ], ['Lavar las lentejas y cortar las verduras en trozos pequeños.', 'Calentar el aceite en una olla y rehogar cebolla, zanahoria y pimiento.', 'Añadir tomate y pimentón; remover unos minutos.', 'Incorporar lentejas y agua. Cocer a fuego suave hasta que estén tiernas, añadiendo agua si hace falta.', 'Ajustar de sal y repartir en cuatro raciones.']),
  recipe('pollo', 'Pollo al curry con arroz', ['Carnes', 'Arroces'], 30, 2, 590, [32, 43, 25], [
    ingredient('pechuga de pollo', 300), ingredient('arroz', 150), ingredient('leche de coco', 150, 'ml'), ingredient('cebolla', 100), ingredient('aceite de oliva', 10, 'ml'), ingredient('curry', 5), taste('sal'),
  ], ['Cocer el arroz en agua siguiendo las indicaciones del envase y escurrir.', 'Cortar el pollo en dados y picar la cebolla.', 'Rehogar la cebolla con aceite, añadir el pollo y dorar.', 'Agregar curry y leche de coco; cocinar hasta que el pollo esté completamente hecho.', 'Servir con el arroz y repartir en dos raciones.']),
  recipe('crema', 'Crema de calabacín y patata', ['Verduras', 'Sopas y cremas'], 35, 4, 220, [12, 53, 35], [
    ingredient('calabacín', 800), ingredient('patata', 400), ingredient('cebolla', 150), ingredient('aceite de oliva', 30, 'ml'), ingredient('agua', 700, 'ml'), taste('sal'), taste('pimienta'),
  ], ['Lavar el calabacín, pelar la patata y trocear junto con la cebolla.', 'Rehogar la cebolla en el aceite y añadir el resto de verduras.', 'Cubrir con el agua y cocer hasta que la patata esté tierna.', 'Triturar, ajustar de sal y pimienta y añadir agua si se desea más ligera.']),
  recipe('pasta', 'Pasta con tomate y atún', ['Pastas', 'Pescados'], 25, 2, 560, [27, 54, 19], [
    ingredient('pasta', 180), ingredient('atún al natural escurrido', 160), ingredient('tomate triturado', 300), ingredient('cebolla', 100), ingredient('aceite de oliva', 15, 'ml'), taste('orégano'), taste('sal'),
  ], ['Picar la cebolla y rehogarla en el aceite.', 'Añadir el tomate y cocinar a fuego suave durante unos 15 minutos.', 'Cocer la pasta según el envase y reservar un poco del agua de cocción.', 'Mezclar la salsa con el atún escurrido y el orégano.', 'Incorporar la pasta y, si hace falta, un poco del agua reservada.']),
  recipe('salmon', 'Salmón al horno con patata', ['Pescados', 'Verduras'], 45, 2, 610, [30, 28, 42], [
    ingredient('salmón', 350), ingredient('patata', 400), ingredient('calabacín', 300), ingredient('aceite de oliva', 15, 'ml'), ingredient('limón', 1, 'unidades'), taste('sal'), taste('pimienta'),
  ], ['Precalentar el horno a 200 °C y cortar patata y calabacín en rodajas finas.', 'Colocar las verduras en una fuente con el aceite, sal y pimienta. Hornear unos 25 minutos.', 'Añadir el salmón y zumo de limón.', 'Hornear hasta que el pescado esté hecho y las patatas tiernas; el tiempo depende del grosor.']),
  recipe('tortilla', 'Tortilla de espinacas', ['Huevos', 'Verduras'], 20, 2, 290, [30, 10, 60], [
    ingredient('huevo', 4, 'unidades'), ingredient('espinacas', 250), ingredient('cebolla', 80), ingredient('aceite de oliva', 15, 'ml'), taste('sal'), taste('pimienta'),
  ], ['Picar la cebolla y rehogar con el aceite.', 'Añadir las espinacas y cocinar hasta que pierdan volumen y se evapore el exceso de agua.', 'Batir los huevos y mezclar con las verduras, sal y pimienta.', 'Cuajar la tortilla por ambos lados hasta que el huevo esté hecho.']),
  recipe('garbanzos', 'Garbanzos salteados con espinacas', ['Legumbres', 'Verduras'], 20, 2, 420, [23, 49, 28], [
    ingredient('garbanzos cocidos escurridos', 400), ingredient('espinacas', 250), ingredient('cebolla', 100), ingredient('ajo', 2, 'unidades'), ingredient('aceite de oliva', 20, 'ml'), taste('pimentón'), taste('comino'), taste('sal'),
  ], ['Enjuagar y escurrir los garbanzos cocidos.', 'Picar cebolla y ajo y rehogar en el aceite.', 'Añadir espinacas y cocinar hasta que estén tiernas.', 'Incorporar los garbanzos, pimentón y comino; saltear unos minutos y ajustar de sal.']),
  recipe('arroz', 'Arroz con verduras y huevo', ['Arroces', 'Verduras', 'Huevos'], 30, 2, 510, [18, 57, 25], [
    ingredient('arroz', 160), ingredient('huevo', 2, 'unidades'), ingredient('zanahoria', 150), ingredient('guisantes', 150), ingredient('pimiento rojo', 100), ingredient('aceite de oliva', 20, 'ml'), taste('sal'),
  ], ['Cocer el arroz según el envase y escurrir.', 'Cortar zanahoria y pimiento en dados y saltear con el aceite.', 'Añadir guisantes y cocinar hasta que todas las verduras estén tiernas.', 'Agregar los huevos batidos y remover hasta que estén cuajados.', 'Incorporar el arroz, mezclar bien y ajustar de sal.']),
  recipe('merluza', 'Merluza con tomate y guisantes', ['Pescados', 'Verduras'], 30, 2, 330, [42, 25, 33], [
    ingredient('merluza', 350), ingredient('tomate triturado', 300), ingredient('guisantes', 150), ingredient('cebolla', 100), ingredient('aceite de oliva', 20, 'ml'), ingredient('agua', 100, 'ml'), taste('sal'), taste('perejil'),
  ], ['Picar la cebolla y rehogar en el aceite.', 'Añadir tomate, agua y guisantes. Cocinar a fuego suave unos 15 minutos.', 'Colocar la merluza sobre la salsa y tapar.', 'Cocinar hasta que el pescado esté hecho; ajustar de sal y terminar con perejil.']),
  recipe('ensalada', 'Ensalada de alubias blancas', ['Legumbres', 'Ensaladas'], 15, 2, 400, [21, 48, 31], [
    ingredient('alubias blancas cocidas escurridas', 400), ingredient('tomate', 250), ingredient('pepino', 150), ingredient('cebolla', 60), ingredient('aceite de oliva', 20, 'ml'), ingredient('vinagre', 15, 'ml'), taste('sal'), taste('perejil'),
  ], ['Enjuagar y escurrir bien las alubias cocidas.', 'Lavar tomate y pepino, y cortar en dados junto con la cebolla.', 'Mezclar aceite, vinagre y sal para el aliño.', 'Juntar alubias y verduras, aliñar y terminar con perejil picado.']),
];

export function addExampleRecipes(store) {
  const batch = 'recetas-iniciales-v1';
  const data = store.read();
  if (data.seedBatches?.includes(batch)) return 0;
  let count = 0;
  for (const example of exampleRecipes) {
    if (data.recipes.some(r => r.id === example.id)) continue;
    const candidate = structuredClone(example);
    for (const category of candidate.categories) {
      const existing = data.categories.find(c => key(c) === key(category));
      if (!existing) data.categories.push(category);
    }
    candidate.categories = candidate.categories.map(c => data.categories.find(existing => key(existing) === key(c)));
    const originalName = candidate.name;
    let suffix = 1;
    while (data.recipes.some(r => key(r.name) === key(candidate.name))) candidate.name = `${originalName} (ejemplo ${suffix++})`;
    data.recipes.push(validateRecipe(candidate, data.categories, data.recipes));
    count++;
  }
  data.seedBatches = [...(data.seedBatches || []), batch];
  store.write(data);
  return count;
}
