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
export function emptyWeek() {
  const meal=()=>({notes:'',outside:false,dishes:[]});
  return { days: Array.from({length:7}, () => ({ lunch: meal(), dinner:meal() })), shopping: null };
}
export function planDish(recipe, servings, id) {
  if (!Number.isFinite(servings) || servings <= 0) throw new Error('Las raciones deben ser mayores que cero.');
  return { id, recipeId:recipe.id, servings, recipe:structuredClone(recipe) };
}
export function selectedServings(recipe, targetRecipeId = null, targetServings = null) {
  return recipe.id === targetRecipeId && Number.isFinite(targetServings) ? targetServings : recipe.servings;
}
export function setMeal(week, day, type, {notes, outside}) {
  const meal=week.days[day][type];
  if (outside && meal.dishes.length) throw new Error('Quita primero los platos antes de marcar fuera de casa.');
  Object.assign(meal,{notes,outside});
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

function carryPendingShopping(data, currentKey) {
  const earlierWeeks = Object.keys(data.weeks).filter(key => key < currentKey).sort().reverse();
  const currentShopping = data.weeks[currentKey]?.shopping;
  const seen = new Set(currentShopping?.items.map(item => item.id));
  const pending = [];
  let changed = false;

  for (const key of earlierWeeks) {
    const shopping = data.weeks[key].shopping;
    if (!shopping) continue;

    // Keep the latest version of each product and remove items once carried over.
    shopping.items = shopping.items.filter(item => {
      if (!item.manual) return true;
      const alreadySeen = seen.has(item.id);
      seen.add(item.id);
      if (item.bought) return true;
      if (!alreadySeen) pending.push(item);
      changed = true;
      return false;
    });
  }

  if (pending.length) {
    const currentWeek = data.weeks[currentKey] ??= emptyWeek();
    currentWeek.shopping ??= { schemaVersion: 1, signature: '', items: [] };
    currentWeek.shopping.items.push(...pending);
  }
  return changed;
}

export function validateMenuState(value) {
    if(!value || value.schemaVersion!==1 || (value.defaultPeople!==undefined&&(!Number.isInteger(value.defaultPeople)||value.defaultPeople<1)) || !value.weeks || typeof value.weeks!=='object' || Array.isArray(value.weeks)) throw new Error('El menú local tiene un formato no reconocido. No se ha sobrescrito.');
    for(const [key,week] of Object.entries(value.weeks)) {
      validateShopping(week.shopping);
      const date=new Date(`${key}T12:00:00`);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(key) || !Number.isFinite(date.getTime()) || weekKey(0,date)!==key || week.days?.length!==7) throw new Error('Semana local no válida.');
      const ids=new Set();
      for(const day of week.days) for(const type of ['lunch','dinner']) {
        const meal=day[type];
        if(!meal || (meal.people!==undefined&&(!Number.isInteger(meal.people)||meal.people<1)) || typeof meal.notes!=='string' || typeof meal.outside!=='boolean' || !Array.isArray(meal.dishes) || (meal.outside && meal.dishes.length)) throw new Error('Comida local no válida.');
        for(const dish of meal.dishes) {
          if(typeof dish.id!=='string' || ids.has(dish.id) || !Number.isFinite(dish.servings) || dish.servings<=0) throw new Error('Plato planificado no válido.');
          ids.add(dish.id); validateRecipe(dish.recipe,dish.recipe.categories);
        }
      }
    }
  }

export function normalizeMenuState(value) {
  const data=structuredClone(value);
  delete data.defaultPeople;
  for(const week of Object.values(data.weeks))for(const day of week.days)for(const type of ['lunch','dinner'])delete day[type].people;
  for(const week of Object.values(data.weeks))for(const day of week.days)for(const type of ['lunch','dinner'])for(const dish of day[type].dishes)dish.recipe=validateRecipe(dish.recipe,dish.recipe.categories);
  return data;
}

export function openMenuStore(storage, now = () => new Date()) {
  const key='nuestro-menu.menu.v1';
  let raw=storage.getItem(key);
  let data=raw ? JSON.parse(raw) : {schemaVersion:1, weeks:{}};
  validateMenuState(data);
  data=normalizeMenuState(data);
  let refreshedWeek;
  function save(candidate) {
    if(storage.getItem(key)!==raw) throw new Error('Otra pestaña ha cambiado el menú. Recarga antes de guardar.');
    validateMenuState(candidate);
    const normalized=normalizeMenuState(candidate),serialized=JSON.stringify(normalized);
    storage.setItem(key,serialized); raw=serialized; data=normalized;globalThis.dispatchEvent?.(new Event('nuestro-menu:change'));
  }
  function write(next) {
    const date=now();
    const candidate=structuredClone(next);
    carryPendingShopping(candidate,weekKey(0,date));
    save(pruneWeeks(candidate,date));
  }
  function refreshWeeks() {
    const date=now();
    const currentKey=weekKey(0,date);
    if(refreshedWeek===currentKey) return;
    const candidate=structuredClone(data);
    const carried=carryPendingShopping(candidate,currentKey);
    pruneWeeks(candidate,date);
    if(carried||Object.keys(candidate.weeks).length!==Object.keys(data.weeks).length) save(candidate);
    refreshedWeek=currentKey;
  }
  refreshWeeks();
  return { read:()=>{refreshWeeks();return structuredClone(data);}, write };
}
