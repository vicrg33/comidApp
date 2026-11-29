export const units = ['g', 'kg', 'ml', 'L', 'unidades', 'cucharada', 'cucharadita', 'taza', 'al gusto'];
export const clean = value => String(value ?? '').trim().replace(/\s+/g, ' ');
export const key = value => clean(value).toLocaleLowerCase('es');
export const initialCategories = ['Carnes', 'Pescados', 'Legumbres', 'Verduras', 'Arroces', 'Pastas', 'Huevos', 'Sopas y cremas', 'Ensaladas', 'Postres', 'Otros'];
// Tolerancia aprobada: ±0,1 puntos porcentuales. Se normaliza antes de calcular.
export const macroTolerance = 0.1;

export function validateRecipe(input, categories, existing = []) {
  const recipe = structuredClone(input);
  recipe.name = clean(recipe.name);
  if (!recipe.name) throw new Error('Escribe el nombre de la receta.');
  if (recipe.isPreparedMeal !== undefined && typeof recipe.isPreparedMeal !== 'boolean') throw new Error('El tipo de plato no es válido.');
  const preparedMeal = recipe.isPreparedMeal === true;
  if (preparedMeal ? recipe.minutes !== null : (!Number.isFinite(recipe.minutes) || recipe.minutes <= 0)) throw new Error('El tiempo debe ser mayor que cero.');
  if (!Number.isFinite(recipe.servings) || recipe.servings <= 0) throw new Error('Las raciones originales deben ser mayores que cero.');
  if (!Number.isFinite(recipe.kcal) || recipe.kcal <= 0) throw new Error('Introduce las kcal por ración, mayores que cero.');
  if (!Array.isArray(recipe.macros) || recipe.macros.length !== 3 || recipe.macros.some(value => !Number.isFinite(value) || value < 0 || value > 100)) throw new Error('Cada porcentaje debe estar entre 0 y 100.');
  const total = recipe.macros.reduce((sum, value) => sum + value, 0);
  if (Math.abs(total - 100) > macroTolerance + 1e-8) throw new Error(`Los porcentajes deben sumar entre 99,9 % y 100,1 %. Ahora suman ${Number(total.toFixed(4))} %.`);
  recipe.macros = recipe.macros.map(value => value * 100 / total);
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

export function openRecipeStore(storage) {
  const storageKey = 'nuestro-menu.recetario.v1';
  let raw = storage.getItem(storageKey);
  let data = raw ? JSON.parse(raw) : { schemaVersion: 1, recipes: [], categories: initialCategories };
  validateRecipeState(data);
  return {
    read: () => structuredClone(data),
    write(next) {
      validateRecipeState(next);
      if (storage.getItem(storageKey) !== raw) throw new Error('Otra pestaña ha cambiado el recetario. Recarga antes de guardar para evitar perder cambios.');
      const serialized = JSON.stringify(next);
      storage.setItem(storageKey, serialized);
      raw = serialized;
      data = structuredClone(next);
      globalThis.dispatchEvent?.(new Event('nuestro-menu:change'));
    },
  };
}
