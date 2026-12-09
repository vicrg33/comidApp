export const units = ['g', 'kg', 'ml', 'L', 'unidades', 'cucharada', 'cucharadita', 'taza', 'al gusto'];
export const clean = value => String(value ?? '').trim().replace(/\s+/g, ' ');
export const key = value => clean(value).toLocaleLowerCase('es');
export const initialCategories = ['Carnes', 'Pescados', 'Legumbres', 'Verduras', 'Arroces', 'Pastas', 'Huevos', 'Sopas y cremas', 'Ensaladas', 'Postres', 'Otros'];
export const macroFactors = [4, 4, 9];

// Convierte recetas antiguas sin modificar su significado: porcentaje energético -> g/ración.
export function macroGrams(recipe) {
  if (Array.isArray(recipe.macrosGrams)) return [...recipe.macrosGrams];
  if (!Array.isArray(recipe.macros) || recipe.macros.length !== 3) return [0, 0, 0];
  return recipe.macros.map((percent, index) => recipe.kcal * percent / macroFactors[index] / 100);
}

function macroPercentages(grams) {
  const energy = grams.map((value, index) => value * macroFactors[index]);
  const total = energy.reduce((sum, value) => sum + value, 0);
  if (total <= 0) throw new Error('Los macronutrientes deben sumar una cantidad mayor que cero.');
  const result = energy.map(value => Math.round(value / total * 1000) / 10);
  result[2] = Math.round((100 - result[0] - result[1]) * 10) / 10;
  return result;
}

export function validateRecipe(input, categories, existing = []) {
  const recipe = structuredClone(input);
  recipe.name = clean(recipe.name);
  if (!recipe.name) throw new Error('Escribe el nombre de la receta.');
  if (recipe.isPreparedMeal !== undefined && typeof recipe.isPreparedMeal !== 'boolean') throw new Error('El tipo de plato no es válido.');
  const preparedMeal = recipe.isPreparedMeal === true;
  if (preparedMeal ? recipe.minutes !== null : (!Number.isFinite(recipe.minutes) || recipe.minutes <= 0)) throw new Error('El tiempo debe ser mayor que cero.');
  if (!Number.isFinite(recipe.servings) || recipe.servings <= 0) throw new Error('Las raciones originales deben ser mayores que cero.');
  if (!Number.isFinite(recipe.kcal) || recipe.kcal <= 0) throw new Error('Introduce las kcal por ración, mayores que cero.');
  const legacy=Array.isArray(recipe.macros)?recipe.macros:null;
  if(!Array.isArray(recipe.macrosGrams)&&legacy?.length===3) {
    const total=legacy.reduce((sum,value)=>sum+value,0);
    if(legacy.some(value=>!Number.isFinite(value)||value<0||value>100)||Math.abs(total-100)>0.1)throw new Error('Los porcentajes antiguos de macros deben sumar 100 %.');
    recipe.macrosGrams=macroGrams(recipe);
  }
  if(!Array.isArray(recipe.macrosGrams)||recipe.macrosGrams.length!==3||recipe.macrosGrams.some(value=>!Number.isFinite(value)||value<0))throw new Error('Introduce gramos válidos de proteínas, hidratos y grasas por ración.');
  recipe.macrosGrams=[...recipe.macrosGrams];
  // Mantener el campo porcentual para que versiones anteriores de la app sigan leyendo recetas.
  recipe.macros=macroPercentages(recipe.macrosGrams);
  if (!Array.isArray(recipe.categories) || !recipe.categories.length || recipe.categories.some(category => !categories.includes(category))) throw new Error('Selecciona al menos una categoría válida.');
  recipe.categories = [...new Set(recipe.categories)];
  if (!Array.isArray(recipe.ingredients) || (preparedMeal ? recipe.ingredients.length !== 0 : !recipe.ingredients.length)) throw new Error(preparedMeal ? 'Una comida preparada no puede tener ingredientes.' : 'Añade al menos un ingrediente.');
  const canonical = new Map(existing.flatMap(item => item.ingredients).map(item => [key(item.name), item.name]));
  recipe.ingredients = recipe.ingredients.map(item => {
    const name = clean(item.name);
    if (!name || !units.includes(item.unit)) throw new Error('Cada ingrediente necesita nombre y unidad válidos.');
    if (item.unit !== 'al gusto' && (!Number.isFinite(item.quantity) || item.quantity <= 0)) throw new Error(`La cantidad de ${name} debe ser mayor que cero.`);
    const normalized = canonical.get(key(name)) || name.toLocaleLowerCase('es');
    canonical.set(key(name), normalized);
    return { name: normalized, quantity: item.unit === 'al gusto' ? null : item.quantity, unit: item.unit };
  });
  recipe.steps = recipe.steps.map(clean);
  if (preparedMeal ? recipe.steps.length !== 0 : (!recipe.steps.length || recipe.steps.some(step => !step))) throw new Error(preparedMeal ? 'Una comida preparada no puede tener pasos de preparación.' : 'Escribe todos los pasos de preparación.');
  return recipe;
}

export function scaleRecipe(recipe, servings) {
  if (!Number.isFinite(servings) || servings <= 0) throw new Error('Las raciones deben ser mayores que cero.');
  const factor = servings / recipe.servings;
  return {
    ingredients: recipe.ingredients.map(item => ({ ...item, quantity: item.quantity === null ? null : item.quantity * factor })),
    kcal: recipe.kcal * servings,
  };
}

export function validateRecipeState(data) {
  if (!data || data.schemaVersion !== 1 || !Array.isArray(data.categories) || data.categories.some(c => typeof c !== 'string' || !clean(c)) || new Set(data.categories.map(key)).size !== data.categories.length || !Array.isArray(data.recipes)) throw new Error('El recetario local tiene un formato no reconocido. No se ha sobrescrito.');
  data.recipes.forEach(recipe => {
    if (!recipe || typeof recipe.id !== 'string' || typeof recipe.name !== 'string') throw new Error('Recetario local no válido.');
    validateRecipe(recipe, data.categories);
  });
  const ids = data.recipes.map(recipe => recipe.id);
  if (new Set(ids).size !== ids.length) throw new Error('El recetario contiene identificadores duplicados.');
}

export function normalizeRecipeState(value) {
  const data=structuredClone(value);
  data.recipes=data.recipes.map(recipe=>validateRecipe(recipe,data.categories,data.recipes));
  return data;
}

export function openRecipeStore(storage) {
  const storageKey = 'nuestro-menu.recetario.v1';
  let raw = storage.getItem(storageKey);
  let data = raw ? JSON.parse(raw) : { schemaVersion: 1, recipes: [], categories: initialCategories };
  validateRecipeState(data);
  data=normalizeRecipeState(data);
  return {
    read: () => structuredClone(data),
    write(next) {
      validateRecipeState(next);
      if (storage.getItem(storageKey) !== raw) throw new Error('Otra pestaña ha cambiado el recetario. Recarga antes de guardar para evitar perder cambios.');
      const normalized=normalizeRecipeState(next);
      const serialized = JSON.stringify(normalized);
      storage.setItem(storageKey, serialized);
      raw = serialized;
      data = normalized;
      globalThis.dispatchEvent?.(new Event('nuestro-menu:change'));
    },
  };
}
