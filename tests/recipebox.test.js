import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, prepareRecipes } from '../scripts/preparar-recipebox.mjs';
import { replaceRecipeBook, reassignRecipeCategories } from '../scripts/publicar-recetario-recipebox.mjs';
import { emptyShared } from '../src/shared-state.js';
import { emptyWeek, planDish } from '../src/menu.js';

const recipe=(id)=>({id,name:id,minutes:10,servings:2,kcal:200,macros:[20,50,30],categories:['Otros'],ingredients:[{name:'arroz',quantity:100,unit:'g'}],steps:['Cocer.']});
test('Reclasificar retira solo categorías antiguas y conserva recetas editadas, nutrición y menú',()=>{
 const old=emptyShared();
 old.recipes={schemaVersion:1,categories:['Primero','Segundo','Postre','Postres','Otros','Personal'],recipes:[{...recipe('sushi'),name:'Sushi',categories:['Segundo'],kcal:777},{...recipe('tarta'),name:'Tarta de queso',categories:['Postre']},{...recipe('personal'),categories:['Personal']}],seedBatches:['previo']};
 const saved=structuredClone(old),next=reassignRecipeCategories(old);
 assert.deepEqual(old,saved);assert.deepEqual(next.menu,old.menu);
 assert.ok(['Primero','Segundo','Postre'].every(c=>!next.recipes.categories.includes(c)));
 assert.ok(next.recipes.categories.includes('Postres'));assert.ok(next.recipes.categories.includes('Personal'));
 assert.deepEqual(next.recipes.recipes.map(r=>r.categories),[['Arroces','Pescados'],['Postres'],['Personal']]);
 for(let i=0;i<old.recipes.recipes.length;i++)assert.deepEqual({...next.recipes.recipes[i],categories:old.recipes.recipes[i].categories},old.recipes.recipes[i]);
 assert.deepEqual(reassignRecipeCategories(next),next);
});
test('RecipeBox conserva comas, saltos, comillas y campos vacíos del CSV',()=>{
 const rows=parseCsv('\uFEFFtitle,ingredients,instructions,notes\r\n"Receta, uno","- 1 tomate\n- \"\"sal\"\"","Cocer, servir",\r\n');
 assert.deepEqual(rows,[{title:'Receta, uno',ingredients:'- 1 tomate\n- "sal"',instructions:'Cocer, servir',notes:''}]);
 assert.throws(()=>parseCsv('title,ingredients,instructions\n"Sin cierre'),/comillas/);
 assert.throws(()=>parseCsv('title,ingredients,instructions\nUno,dos'),/incompleta/);
 assert.throws(()=>prepareRecipes('title,ingredients,instructions\nUno,dos,tres'),/ha cambiado/);
});
test('Sustituir el recetario conserva menú, snapshots, compra y metadatos; repetir no cambia nada',()=>{
 const old=emptyShared();old.recipes={schemaVersion:1,categories:['Otros','Personal'],recipes:[recipe('anterior')],seedBatches:['previo']};
 old.menu.weeks['2026-11-23']=emptyWeek(3);
 old.menu.weeks['2026-11-23'].days[0].lunch.dishes=[planDish(recipe('anterior'),2,'plato')];
 const replacement={schemaVersion:1,categories:['Otros'],recipes:[recipe('nueva')],seedBatches:['recetas-iniciales-v1','recipebox-2026-11-29']};
 const saved=structuredClone(old),next=replaceRecipeBook(old,replacement);
 assert.deepEqual(old,saved);assert.deepEqual(next.menu,saved.menu);
 assert.deepEqual(next.recipes.recipes.map(r=>r.id),['nueva']);
 assert.deepEqual(next.recipes.categories,['Otros','Personal']);assert.ok(next.recipes.seedBatches.includes('previo'));
 assert.equal(next.menu.weeks['2026-11-23'].days[0].lunch.dishes[0].recipe.id,'anterior');
 assert.deepEqual(replaceRecipeBook(next,replacement),next);
 assert.throws(()=>replaceRecipeBook(old,{...replacement,recipes:[{...recipe('mal'),kcal:0}]}),/kcal/);
 assert.deepEqual(old,saved);
});
