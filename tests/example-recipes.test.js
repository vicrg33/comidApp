import test from 'node:test';
import assert from 'node:assert/strict';
import { addExampleRecipes, exampleRecipes } from '../src/example-recipes.js';
import { openRecipeStore } from '../src/recipes.js';
const memory = () => { const values = new Map(); return { getItem:k=>values.get(k)??null, setItem:(k,v)=>values.set(k,v) }; };
test('Diez recetas completas se guardan una sola vez sin reemplazar datos previos', () => {
  const storage=memory(),store=openRecipeStore(storage),data=store.read();
  data.recipes.push({...structuredClone(exampleRecipes[0]),id:'personal',name:'Mi receta personal'});
  store.write(data);
  assert.equal(addExampleRecipes(store),10);
  const reopened=openRecipeStore(storage);
  assert.equal(reopened.read().recipes.length,11);
  assert.equal(addExampleRecipes(reopened),0);
  assert.equal(reopened.read().recipes.find(r=>r.id==='personal').name,'Mi receta personal');
  for (const r of reopened.read().recipes) { assert.ok(r.steps.length>=4); assert.ok(r.ingredients.length>=6); assert.equal(r.macrosGrams.length,3);assert.ok(r.macrosGrams.every(n=>n>0));assert.ok(Math.abs(r.macros.reduce((a,b)=>a+b,0)-100)<1e-8); }
});
test('No reaparecen recetas borradas ni se pierden ediciones al abrir de nuevo', () => {
  const storage=memory(),store=openRecipeStore(storage);addExampleRecipes(store);
  const data=store.read();data.recipes.shift();data.recipes[0].name='Mi versión editada';store.write(data);
  const reopened=openRecipeStore(storage);assert.equal(addExampleRecipes(reopened),0);assert.equal(reopened.read().recipes.length,9);assert.equal(reopened.read().recipes[0].name,'Mi versión editada');
});
