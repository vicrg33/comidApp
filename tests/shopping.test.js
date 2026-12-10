import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregate,generate,manualItem,editQuantity,restoreQuantity,formatAmount,shareText,signature } from '../src/shopping.js';
import { emptyWeek,planDish,openMenuStore,weekKey,validateMenuState } from '../src/menu.js';
function recipe(ingredients) {return {id:'r',name:'Plato',minutes:10,servings:4,kcal:400,macros:[20,50,30],categories:['Otros'],steps:['Preparar.'],ingredients};}
function planned(ingredients) {const w=emptyWeek();w.days[0].lunch.dishes=[planDish(recipe(ingredients),2,'d')];return w;}
const ingredient=(name,quantity,unit)=>({name,quantity,unit});
test('Escala, agrupa nombres normalizados y suma masa y volumen compatibles',()=>{
 const w=planned([ingredient(' Arroz ',1000,'g'),ingredient('ARROZ',2,'kg'),ingredient('Leche',500,'ml'),ingredient('leche',1,'L')]);
 const rows=aggregate(w);assert.equal(rows[0].quantity,1500);assert.equal(formatAmount(rows[0].quantity,rows[0].unit),'1,5 kg');assert.equal(rows[1].quantity,750);assert.equal(formatAmount(1000,'ml'),'1 L');
});
test('Separa unidades incompatibles y agrupa al gusto sin número',()=>{
 const rows=aggregate(planned([ingredient('sal',null,'al gusto'),ingredient('sal',null,'al gusto'),ingredient('sal',10,'g'),ingredient('aceite',10,'ml'),ingredient('aceite',1,'cucharada')]));
 assert.equal(rows.length,4);assert.equal(rows.filter(r=>r.unit==='al gusto').length,1);assert.equal(rows.find(r=>r.unit==='al gusto').quantity,null);
});
test('Fuera de casa no genera compra y no se redondea antes de sumar',()=>{
 const w=planned([ingredient('arroz',1,'g'),ingredient('arroz',1,'g'),ingredient('arroz',1,'g')]);w.days[0].lunch.dishes[0].servings=1/3;
 assert.equal(aggregate(w)[0].quantity,.25);w.days[0].lunch.outside=true;assert.deepEqual(aggregate(w),[]);
});
test('Comidas preparadas se pueden planificar y no generan ingredientes de compra',()=>{
 const ready={id:'ready',name:'Croquetas SIN RECETA',isPreparedMeal:true,minutes:null,servings:1,kcal:450,macros:[11.7,37.8,50.5],categories:['Otros'],ingredients:[],steps:[]};
 const w=emptyWeek();w.days[0].lunch.dishes=[planDish(ready,2,'ready-dish')];
 validateMenuState({schemaVersion:1,defaultPeople:2,weeks:{'2026-11-23':w}});
 assert.deepEqual(aggregate(w),[]);assert.deepEqual(generate(w).items,[]);
});
test('Regenerar conserva manuales, restablece cantidades y desmarca aumentos y disminuciones',()=>{
 const w=planned([ingredient('arroz',1000,'g')]);let list=generate(w);list.items[0].bought=true;assert.equal(generate(w,list).items[0].bought,true);
 list.items.push(manualItem('Pan',2,'unidades','m'));editQuantity(list.items[0],700,'g');list.items[0].bought=true;
 let next=generate(w,list);assert.equal(next.items[0].quantity,500);assert.equal(next.items[0].bought,false);assert.equal(next.items[0].override,false);assert.equal(next.items.find(i=>i.manual).name,'Pan');
 for(const quantity of [800,1200]) {list=generate(w);list.items[0].bought=true;w.days[0].lunch.dishes[0].recipe.ingredients[0].quantity=quantity;assert.equal(generate(w,list).items[0].bought,false);}
});
test('Editar y restablecer no modifican menú ni receta; unidades equivalentes mantienen marca',()=>{
 const w=planned([ingredient('arroz',1000,'g')]),before=structuredClone(w),list=generate(w),item=list.items[0];item.bought=true;
 editQuantity(item,.5,'kg');assert.equal(item.bought,true);editQuantity(item,400,'g');assert.equal(item.bought,false);item.bought=true;restoreQuantity(item);assert.equal(item.quantity,500);assert.equal(item.bought,false);assert.deepEqual(w,before);assert.throws(()=>editQuantity(item,10,'ml'));
});
test('Desaparecen ingredientes retirados del menú, se conservan manuales y detecta cambios',()=>{
 const w=planned([ingredient('arroz',1000,'g')]),list=generate(w);list.items.push(manualItem('Pan',1,'unidades','m'));w.days[0].lunch.dishes=[];assert.notEqual(list.signature,signature(w));const next=generate(w,list);assert.equal(next.items.length,1);assert.equal(next.items[0].manual,true);
});
test('Compartir pendientes o todos en orden alfabético; valida vacío y cantidades',()=>{
 const w=emptyWeek(),list=generate(w);list.items=[manualItem('Zanahoria',1,'kg','a'),manualItem('Arroz',500,'g','b')];list.items[0].bought=true;
 assert.ok(!shareText(list,'Semana').includes('Zanahoria'));assert.ok(shareText(list,'Semana',true).indexOf('Arroz')<shareText(list,'Semana',true).indexOf('Zanahoria'));assert.throws(()=>shareText(generate(w),'Semana'));assert.throws(()=>manualItem('Pan',0,'g','c'));assert.throws(()=>manualItem(' ',2,'g','c'));
});
test('Compra y marcas persisten y borrar lista no modifica el menú',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},store=openMenuStore(storage),data=store.read(),key=weekKey();
 data.weeks[key]=planned([ingredient('arroz',1000,'g')]);data.weeks[key].shopping=generate(data.weeks[key]);data.weeks[key].shopping.items[0].bought=true;store.write(data);
 const saved=openMenuStore(storage).read();assert.equal(saved.weeks[key].shopping.items[0].bought,true);saved.weeks[key].shopping=null;store.write(saved);assert.equal(store.read().weeks[key].days[0].lunch.dishes.length,1);
});
