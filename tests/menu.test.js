import test from 'node:test';
import assert from 'node:assert/strict';
import {dateKey,monday,weekKey,emptyWeek,planDish,selectedServings,setMeal,nutrition,pruneWeeks,openMenuStore,validateMenuState,normalizeMenuState} from '../src/menu.js';
const recipe=()=>({id:'r',name:'Lentejas',minutes:40,servings:4,kcal:400,macros:[20,50,30],macrosGrams:[20,50,40/3],categories:['Legumbres'],ingredients:[{name:'lentejas',quantity:400,unit:'g'}],steps:['Cocer.']});
const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
test('Semana local de lunes a domingo, también al cambiar de año',()=>{
 assert.equal(dateKey(monday(new Date(2027,0,3))),'2026-12-28');assert.equal(weekKey(1,new Date(2026,11,31)),'2027-01-04');
});
test('Acepta menús antiguos y nuevos sin exigir los campos retirados de personas',()=>{
 const oldWeek=emptyWeek();oldWeek.days[0].lunch.people=2;
 const old={schemaVersion:1,defaultPeople:2,weeks:{'2026-11-23':oldWeek}};
 const current={schemaVersion:1,weeks:{'2026-11-23':emptyWeek()}};
 assert.doesNotThrow(()=>validateMenuState(old));assert.doesNotThrow(()=>validateMenuState(current));
 assert.equal('people' in current.weeks['2026-11-23'].days[0].lunch,false);
 const migrated=normalizeMenuState(old);
 assert.equal('defaultPeople' in migrated,false);assert.equal('people' in migrated.weeks['2026-11-23'].days[0].lunch,false);
});
test('Snapshot independiente de receta editada o eliminada',()=>{
 const r=recipe();const dish=planDish(r,2,'d');r.name='Cambio';r.ingredients[0].quantity=999;
 assert.equal(dish.recipe.name,'Lentejas');assert.equal(dish.recipe.ingredients[0].quantity,400);assert.equal(dish.servings,2);
});
test('Añadir desde selector usa las raciones base, sin depender de un control eliminado',()=>{
 const r=recipe();assert.equal(selectedServings(r),4);assert.equal(selectedServings(r,'r',2),2);assert.equal(selectedServings(r,'otra',3),4);
});
test('Resumen por persona usa una ración por plato y promedia solo días planificados',()=>{
 const w=emptyWeek();w.days[0].lunch.dishes=[planDish(recipe(),2,'a')];w.days[0].dinner.outside=true;
 w.days[1].lunch.dishes=[planDish(recipe(),4,'b')];
 const n=nutrition(w);assert.equal(n.count,2);assert.equal(n.kcal,400);assert.equal(n.days[0].kcal,400);assert.equal(n.days[1].kcal,400);assert.equal(n.days[0].incomplete,false);assert.equal(n.days[1].incomplete,true);assert.deepEqual(n.macros,[20,50,40/3]);
 assert.equal(nutrition(emptyWeek()).kcal,null);assert.equal(nutrition(emptyWeek()).macros,null);
});
test('Resume una ración de cada plato por persona y excluye las comidas fuera de casa',()=>{
 const w=emptyWeek(),r=recipe();r.kcal=100;r.macrosGrams=[25,0,0];w.days[0].lunch.dishes=[planDish(r,3,'a')];
 r.kcal=300;r.macrosGrams=[0,75,0];w.days[0].dinner.dishes=[planDish(r,2,'b')];assert.deepEqual(nutrition(w).macros,[25,75,0]);assert.equal(nutrition(w).kcal,400);
 w.days[0].dinner.outside=true;assert.deepEqual(nutrition(w).macros,[25,0,0]);assert.equal(nutrition(w).kcal,100);
});
test('Fuera de casa impide pérdida silenciosa de platos',()=>{
 const w=emptyWeek();w.days[0].lunch.dishes=[planDish(recipe(),2,'d')];
 assert.throws(()=>setMeal(w,0,'lunch',{notes:'',outside:true}),/Quita primero/);assert.equal(w.days[0].lunch.dishes.length,1);
});
test('Retiene cinco semanas anteriores, actual y futuras y limpia compra asociada',()=>{
 const now=new Date(2026,10,28),data={weeks:{}};
 for(const offset of [-6,-5,0,8])data.weeks[weekKey(offset,now)]=emptyWeek();pruneWeeks(data,now);assert.equal(Object.keys(data.weeks).length,3);assert.equal(data.weeks[weekKey(-6,now)],undefined);
});
test('Persiste raciones y notas, elimina campos heredados y detecta otra pestaña',()=>{
 const storage=memory(),now=()=>new Date(2026,10,28),store=openMenuStore(storage,now),other=openMenuStore(storage,now),data=store.read(),key=weekKey(0,now());
 data.defaultPeople=3;data.weeks[key]=emptyWeek();data.weeks[key].days[0].lunch.people=3;data.weeks[key].days[0].lunch.dishes=[planDish(recipe(),2,'d')];data.weeks[key].days[0].lunch.notes='Remojar';store.write(data);
 const savedData=openMenuStore(storage,now).read(),saved=savedData.weeks[key].days[0].lunch;assert.equal(saved.dishes[0].servings,2);assert.equal('people' in saved,false);assert.equal('defaultPeople' in savedData,false);assert.equal(saved.notes,'Remojar');assert.throws(()=>other.write(other.read()),/Otra pestaña/);
});
test('Fallo de almacenamiento mantiene estado anterior; datos corruptos se conservan',()=>{
 const storage=memory(),store=openMenuStore(storage),key=weekKey();storage.setItem=()=>{throw new Error('Cuota');};const d=store.read();d.weeks[key]=emptyWeek();d.weeks[key].days[0].lunch.notes='Prueba';assert.throws(()=>store.write(d));assert.equal(store.read().weeks[key],undefined);
 assert.throws(()=>openMenuStore({getItem:()=>'{mal'}));
});
