import { clean, key, units } from './recipes.js';

const baseUnit = unit => ({kg:['g',1000],g:['g',1],L:['ml',1000],ml:['ml',1]})[unit] || [unit,1];
const same = (a,b) => a===b || (Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b)));
export function amount(quantity,unit) {
  if(!units.includes(unit)) throw new Error('Selecciona una unidad válida.');
  const [base,multiplier]=baseUnit(unit);
  if(base==='al gusto') return {quantity:null,unit:base};
  if(!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(quantity*multiplier)) throw new Error('La cantidad debe ser un número mayor que cero.');
  return {quantity:quantity*multiplier,unit:base};
}
export function aggregate(week) {
  const rows=new Map();
  for(const day of week.days) for(const meal of [day.lunch,day.dinner]) {
    if(meal.outside) continue;
    for(const dish of meal.dishes) for(const ingredient of dish.recipe.ingredients) {
      const name=key(ingredient.name),scaled=amount(ingredient.quantity===null?null:ingredient.quantity*dish.servings/dish.recipe.servings,ingredient.unit);
      const id=JSON.stringify([name,scaled.unit]);
      if(rows.has(id)) {
        if(scaled.quantity!==null) {rows.get(id).quantity+=scaled.quantity;if(!Number.isFinite(rows.get(id).quantity))throw new Error('La cantidad acumulada es demasiado grande.');}
      } else rows.set(id,{id,name,...scaled});
    }
  }
  return [...rows.values()].sort((a,b)=>a.name.localeCompare(b.name,'es')||a.unit.localeCompare(b.unit,'es'));
}
export const signature = week => JSON.stringify(aggregate(week));
export function generate(week, previous = null, selectedIds = null) {
  const required=aggregate(week);
  const items=required.filter(row=>selectedIds===null||selectedIds.has(row.id)).map(row=>{
    const old=previous?.items.find(item=>!item.manual&&item.id===row.id);
    return {...row,requiredQuantity:row.quantity,override:false,bought:!!old?.bought&&same(old.requiredQuantity,row.quantity)&&same(old.quantity,row.quantity),manual:false};
  });
  items.push(...structuredClone(previous?.items.filter(item=>item.manual)||[]));
  return {schemaVersion:1,signature:JSON.stringify(required),items};
}
const manualAmount = (quantity,unit) => amount(quantity,quantity===null?'al gusto':unit);
export function manualItem(name,quantity,unit,id) {
  name=clean(name);
  if(!name)throw new Error('Escribe el nombre del producto.');
  return {id,name,...manualAmount(quantity,unit),requiredQuantity:null,manual:true,override:false,bought:false};
}
export function editQuantity(item,quantity,unit) {
  const next=item.manual?manualAmount(quantity,unit):amount(quantity,unit);
  if(!item.manual && next.unit!==item.unit) throw new Error('Para un ingrediente del menú utiliza unidades compatibles.');
  if(!same(next.quantity,item.quantity)||next.unit!==item.unit) item.bought=false;
  Object.assign(item,next);
  if(!item.manual)item.override=!same(item.quantity,item.requiredQuantity);
}
export function restoreQuantity(item) {
  if(item.manual)return;
  if(!same(item.quantity,item.requiredQuantity))item.bought=false;
  item.quantity=item.requiredQuantity;item.override=false;
}
export function validateShopping(list) {
  if(list===null||list===undefined)return;
  if(list.schemaVersion!==1||typeof list.signature!=='string'||!Array.isArray(list.items))throw new Error('La lista de compra guardada no tiene un formato válido.');
  const ids=new Set();
  for(const item of list.items) {
    if(typeof item.id!=='string'||ids.has(item.id)||typeof item.name!=='string'||!clean(item.name)||typeof item.bought!=='boolean'||typeof item.manual!=='boolean'||typeof item.override!=='boolean')throw new Error('Producto de compra no válido.');
    ids.add(item.id);
    const normalized=amount(item.quantity,item.unit);
    if(normalized.quantity!==item.quantity||normalized.unit!==item.unit)throw new Error('Cantidad de compra guardada no válida.');
    if(!item.manual) {amount(item.requiredQuantity,item.unit);if(item.id!==JSON.stringify([key(item.name),item.unit]))throw new Error('Identificador de ingrediente no válido.');}
  }
}
export function formatAmount(quantity,unit) {
  if(quantity===null)return 'al gusto';
  if(unit==='g'&&quantity>=1000) {quantity/=1000;unit='kg';}
  if(unit==='ml'&&quantity>=1000) {quantity/=1000;unit='L';}
  const formatted=new Intl.NumberFormat('es-ES',{maximumFractionDigits:3}).format(quantity);
  if(quantity>0 && Number(formatted.replaceAll('.','').replace(',','.'))===0)return `<0,001 ${unit}`;
  return `${formatted} ${unit}`;
}
const alphabetically = (a,b) => a.name.localeCompare(b.name,'es')||a.unit.localeCompare(b.unit,'es');
export function sortedItems(list) {return [...(list?.items||[])].sort((a,b)=>Number(a.bought)-Number(b.bought)||alphabetically(a,b));}
export function shareText(list,weekLabel,all=false) {
  const rows=[...(list?.items||[])].filter(item=>all||!item.bought).sort(alphabetically);
  if(!rows.length)throw new Error(all?'La lista está vacía.':'No quedan productos pendientes.');
  const lines=rows.map(item=>{
    const quantity=item.manual&&item.quantity===null?'':` — ${formatAmount(item.quantity,item.unit)}`;
    return `${item.bought?'[x]':'[ ]'} ${item.name}${quantity}`;
  });
  return `Compra · ${weekLabel}\n${lines.join('\n')}`;
}
