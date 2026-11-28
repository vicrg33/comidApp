// Datos ilustrativos exclusivos de la fase 1. No son el modelo de persistencia.
export const recipes = [
  { id: 'crema', name: 'Crema de calabacín', categories: ['Verduras', 'Sopas y cremas'], minutes: 25, kcal: 180, macros: [15, 50, 35] },
  { id: 'ensalada', name: 'Ensalada mixta', categories: ['Ensaladas'], minutes: 10, kcal: 120, macros: [15, 40, 45] },
  { id: 'lentejas', name: 'Lentejas caseras', categories: ['Legumbres', 'Verduras'], minutes: 45, kcal: 390, macros: [25, 55, 20] },
  { id: 'pasta', name: 'Pasta boloñesa', categories: ['Pastas', 'Carnes'], minutes: 35, kcal: 585, macros: [20, 60, 20] },
  { id: 'pollo', name: 'Pollo al curry', categories: ['Carnes', 'Arroces'], minutes: 30, kcal: 520, macros: [35, 40, 25] },
  { id: 'salmon', name: 'Salmón al horno', categories: ['Pescados'], minutes: 25, kcal: 410, macros: [40, 5, 55] },
  { id: 'tortilla', name: 'Tortilla francesa', categories: ['Huevos'], minutes: 10, kcal: 230, macros: [35, 5, 60] },
];

export const categories = ['Carnes', 'Pescados', 'Legumbres', 'Verduras', 'Arroces', 'Pastas', 'Huevos', 'Sopas y cremas', 'Ensaladas', 'Postres', 'Otros'];
export const week = [
  { lunch: ['lentejas', 'ensalada'], dinner: ['tortilla'] },
  { lunch: ['pollo'], dinner: ['crema'] },
  { lunch: ['pasta'], dinner: ['salmon'] },
  { lunch: ['lentejas'], dinner: [] },
  { lunch: ['pollo'], dinner: ['tortilla'] },
  { lunch: [], dinner: [], out: true },
  { lunch: [], dinner: [] },
];
export const groceries = [
  ['Aceite de oliva', '100 ml', false], ['Arroz', '500 g', true],
  ['Calabacín', '600 g', false], ['Cebolla', '3 uds.', false],
  ['Huevos', '6 uds.', true], ['Leche', '1 L', false],
  ['Pechuga de pollo', '800 g', false], ['Tomates', '400 g', false],
];
export const chickenIngredients = [
  ['Pechuga de pollo', '300 g'], ['Arroz', '150 g'], ['Leche de coco', '100 ml'],
  ['Cebolla', '1 ud.'], ['Curry', '5 g'], ['Aceite de oliva', '10 ml'],
];
export const chickenSteps = ['Cortar el pollo y la cebolla.', 'Cocer el arroz aparte.', 'Saltear el pollo y la cebolla.', 'Añadir curry y leche de coco.', 'Cocinar 10 minutos y servir.'];
