import { validateRecipeState, normalizeRecipeState } from './recipes.js';
import { validateMenuState, normalizeMenuState } from './menu.js';

export const emptyShared = () => ({schemaVersion:1,recipes:{schemaVersion:1,categories:[],recipes:[],seedBatches:[]},menu:{schemaVersion:1,defaultPeople:2,weeks:{}}});
export function validateShared(value) {
  if(!value||value.schemaVersion!==1)throw new Error('Versión del archivo compartido no admitida.');
  validateRecipeState(value.recipes);validateMenuState(value.menu);
  return value;
}

export function normalizeShared(value) {
  validateShared(value);
  return {...structuredClone(value),recipes:normalizeRecipeState(value.recipes),menu:normalizeMenuState(value.menu)};
}
