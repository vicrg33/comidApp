import { validateRecipe, macroGrams } from './recipes.js';
import { validateShopping } from './shopping.js';

export function monday(date = new Date(), offset = 0) {
  const value = new Date(date);
  value.setHours(12, 0, 0, 0);
  value.setDate(value.getDate() - (value.getDay() + 6) % 7 + offset * 7);
  return value;
}
export function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export const weekKey = (offset = 0, date = new Date()) => dateKey(monday(date, offset));
export function emptyWeek(people = 2) {
  return { days: Array.from({length:7}, () => ({ lunch: {people, notes:'', outside:false, dishes:[]}, dinner:{people, notes:'', outside:false, dishes:[]} })), shopping: null };
}
export function planDish(recipe, servings, id) {
  if (!Number.isFinite(servings) || servings <= 0) throw new Error('Las raciones deben ser mayores que cero.');
  return { id, recipeId:recipe.id, servings, recipe:structuredClone(recipe) };
}
export function selectedServings(recipe, targetRecipeId = null, targetServings = null) {
  return recipe.id === targetRecipeId && Number.isFinite(targetServings) ? targetServings : recipe.servings;
}
export function setMeal(week, day, type, {people, notes, outside}) {
  if (people !== undefined && (!Number.isInteger(people) || people < 1)) throw new Error('Introduce un número entero de personas mayor que cero.');
  const meal=week.days[day][type];
  if (outside && meal.dishes.length) throw new Error('Quita primero los platos antes de marcar fuera de casa.');
  Object.assign(meal,{notes,outside});
  if(people!==undefined)meal.people=people;
}
export function nutrition(week) {
  const plannedMacros=[0,0,0];
  const days=week.days.map(day => {
    const dayMacros=[0,0,0];
    let kcal=0, planned=0, covered=0;
    for(const meal of [day.lunch,day.dinner]) {
      if(meal.outside) { covered++; continue; }
      if(!meal.dishes.length) continue;
      planned++; covered++;
      for(const dish of meal.dishes) {
        const total=dish.recipe.kcal*dish.servings;
        // Cada ración planificada corresponde a una persona; se divide el lote entre sus raciones.
        kcal+=total/dish.servings;
        macroGrams(dish.recipe).forEach((grams,index)=>{const value=grams*dish.servings/dish.servings;plannedMacros[index]+=value;dayMacros[index]+=value;});
      }
    }
    return {kcal,planned:planned>0,incomplete:covered<2,macros:planned?dayMacros:null};
  });
  const plannedDays=days.filter(day=>day.planned);
  return { days, count:plannedDays.length, kcal:plannedDays.length ? plannedDays.reduce((sum,day)=>sum+day.kcal,0)/plannedDays.length : null, macros:plannedDays.length ? plannedMacros.map(value=>value/plannedDays.length) : null };
}
export function pruneWeeks(data, now = new Date()) {
  const oldest=weekKey(-5,now);
  for(const key of Object.keys(data.weeks)) if(key<oldest) delete data.weeks[key];
  return data;
}
export function validateMenuState(value) {
    if(!value || value.schemaVersion!==1 || !Number.isInteger(value.defaultPeople) || value.defaultPeople<1 || !value.weeks || typeof value.weeks!=='object' || Array.isArray(value.weeks)) throw new Error('El menú local tiene un formato no reconocido. No se ha sobrescrito.');
    for(const [key,week] of Object.entries(value.weeks)) {
      validateShopping(week.shopping);
      const date=new Date(`${key}T12:00:00`);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(key) || !Number.isFinite(date.getTime()) || weekKey(0,date)!==key || week.days?.length!==7) throw new Error('Semana local no válida.');
      const ids=new Set();
      for(const day of week.days) for(const type of ['lunch','dinner']) {
        const meal=day[type];
        if(!meal || !Number.isInteger(meal.people) || meal.people<1 || typeof meal.notes!=='string' || typeof meal.outside!=='boolean' || !Array.isArray(meal.dishes) || (meal.outside && meal.dishes.length)) throw new Error('Comida local no válida.');
        for(const dish of meal.dishes) {
          if(typeof dish.id!=='string' || ids.has(dish.id) || !Number.isFinite(dish.servings) || dish.servings<=0) throw new Error('Plato planificado no válido.');
          ids.add(dish.id); validateRecipe(dish.recipe,dish.recipe.categories);
        }
      }
    }
  }

export function normalizeMenuState(value) {
  const data=structuredClone(value);
  for(const week of Object.values(data.weeks))for(const day of week.days)for(const type of ['lunch','dinner'])for(const dish of day[type].dishes)dish.recipe=validateRecipe(dish.recipe,dish.recipe.categories);
  return data;
}

export function openMenuStore(storage, now = () => new Date()) {
  const key='nuestro-menu.menu.v1';
  let raw=storage.getItem(key);
  let data=raw ? JSON.parse(raw) : {schemaVersion:1, defaultPeople:2, weeks:{}};
  validateMenuState(data);
  data=normalizeMenuState(data);
  function write(next) {
    if(storage.getItem(key)!==raw) throw new Error('Otra pestaña ha cambiado el menú. Recarga antes de guardar.');
    const candidate=pruneWeeks(structuredClone(next),now());
    validateMenuState(candidate);
    const normalized=normalizeMenuState(candidate),serialized=JSON.stringify(normalized);
    storage.setItem(key,serialized); raw=serialized; data=normalized;globalThis.dispatchEvent?.(new Event('nuestro-menu:change'));
  }
  const cleaned=pruneWeeks(structuredClone(data),now());
  if(Object.keys(cleaned.weeks).length!==Object.keys(data.weeks).length) write(cleaned);
  return { read:()=>structuredClone(data), write };
}
