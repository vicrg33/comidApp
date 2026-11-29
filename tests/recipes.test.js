import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRecipe, scaleRecipe, openRecipeStore } from '../src/recipes.js';
const recipe = () => ({ id:'a',name:' Lentejas  caseras ',minutes:45,servings:4,kcal:400,macros:[30,40,30],categories:['Legumbres','Verduras'],ingredients:[{name:' LENTEJAS ',quantity:400,unit:'g'},{name:'Sal',quantity:null,unit:'al gusto'}],steps:[' Cocer. '] });
const categories=['Legumbres','Verduras'];
test('Normaliza porcentajes redondeados y rechaza los que exceden la tolerancia',()=>{
 const r=validateRecipe({...recipe(),macros:[33.3,33.3,33.3]},categories);
 assert.ok(Math.abs(r.macros.reduce((a,b)=>a+b,0)-100)<1e-9);
 assert.throws(()=>validateRecipe({...recipe(),macros:[33.2,33.3,33.3]},categories));
 assert.doesNotThrow(()=>validateRecipe({...recipe(),macros:[30,40,30.1]},categories));
});
test('Escala de 4 a 2 sin mutar la receta y mantiene macros por ración',()=>{
 const r=validateRecipe(recipe(),categories); const before=structuredClone(r); const scaled=scaleRecipe(r,2);
 assert.equal(scaled.ingredients[0].quantity,200); assert.equal(scaled.ingredients[1].quantity,null); assert.equal(scaled.kcal,800); assert.deepEqual(r,before);
});
test('Valida, escala y sirve comidas preparadas sin tiempo, ingredientes ni pasos',()=>{
 const ready=validateRecipe({...recipe(),name:'Croquetas SIN RECETA',isPreparedMeal:true,minutes:null,servings:1,ingredients:[],steps:[],kcal:450,macros:[11.7,37.8,50.5]},categories);
 assert.equal(ready.minutes,null);assert.deepEqual(ready.ingredients,[]);assert.deepEqual(ready.steps,[]);
 assert.deepEqual(scaleRecipe(ready,2),{ingredients:[],kcal:900});
 assert.throws(()=>validateRecipe({...ready,minutes:10},categories));
 assert.throws(()=>validateRecipe({...ready,ingredients:[{name:'pan',quantity:10,unit:'g'}]},categories));
 assert.throws(()=>validateRecipe({...ready,steps:['Calentar.']},categories));
});
test('Reutiliza nombres canónicos sin fusionar singular y plural',()=>{
 const r=validateRecipe(recipe(),categories,[{ingredients:[{name:'lentejas'}]}]); assert.equal(r.ingredients[0].name,'lentejas'); assert.equal(r.name,'Lentejas caseras');
 const different=recipe(); different.ingredients[0].name='lenteja';assert.equal(validateRecipe(different,categories,[r]).ingredients[0].name,'lenteja');
});
test('Rechaza macros incompletos, valores no finitos, cantidades cero y pasos vacíos',()=>{
 for (const patch of [{macros:[30,40,20]},{macros:[NaN,50,50]},{kcal:0},{servings:0},{minutes:Infinity},{categories:[]},{steps:[' ']},{ingredients:[{name:'lentejas',quantity:0,unit:'g'}]},{ingredients:[]}]) assert.throws(()=>validateRecipe({...recipe(),...patch},categories));
 assert.throws(()=>scaleRecipe(recipe(),0));
});
function memory() { const items=new Map(); return { getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v) }; }
test('Persistencia tras reabrir y detección de edición desde otra pestaña',()=>{
 const storage=memory(); const first=openRecipeStore(storage); const second=openRecipeStore(storage);const data=first.read();data.recipes.push(validateRecipe(recipe(),data.categories));first.write(data); assert.equal(openRecipeStore(storage).read().recipes[0].name,'Lentejas caseras');assert.throws(()=>second.write(second.read()),/Otra pestaña/);
});
test('Fallo de escritura no comunica un guardado ni modifica estado en memoria',()=>{
 const storage=memory(); const store=openRecipeStore(storage); storage.setItem=()=>{throw new Error('Cuota agotada');}; const next=store.read();next.recipes.push(recipe());assert.throws(()=>store.write(next),/Cuota/);assert.equal(store.read().recipes.length,0);
});
test('Datos corruptos no se reemplazan',()=>{const storage=memory();storage.setItem('nuestro-menu.recetario.v1','invalido');assert.throws(()=>openRecipeStore(storage));assert.equal(storage.getItem('nuestro-menu.recetario.v1'),'invalido');});
