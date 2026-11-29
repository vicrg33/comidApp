import { monday, weekKey, emptyWeek, planDish, setMeal, nutrition, openMenuStore } from './menu.js';
import { scaleRecipe } from './recipes.js';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const fmt=value=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:1}).format(value);
const errorBox='<p data-menu-error class="form-error" role="alert" tabindex="-1"></p>';
export function createPlanner({content,dialog,openDialog,macroBar,heading,state,book}) {
  let store,startupError,target=null;
  try {store=openMenuStore(localStorage);} catch(error) {startupError=error.message;}
  const data=()=>store.read();
  const current=()=>data().weeks[weekKey(state.offset)] || emptyWeek(data().defaultPeople);
  function fail(error) {
    const box=(dialog.open ? dialog : content).querySelector('[data-menu-error]');
    if(box) {box.textContent=error.message;box.focus();}
  }
  function change(action) {
    const next=data(); const key=weekKey(state.offset);
    next.weeks[key] ??= emptyWeek(next.defaultPeople);
    action(next.weeks[key]); store.write(next);
  }
  function render() {
    if(startupError) {content.innerHTML=`<h1>Menú semanal</h1><p class="form-error" role="alert">${esc(startupError)}</p>`;return;}
    const week=current(), summary=nutrition(week), start=monday(new Date(),state.offset);
    const cards=week.days.map((day,index)=>{
      const date=new Date(start);date.setDate(date.getDate()+index);
      const name=date.toLocaleDateString('es-ES',{weekday:'short'}).replace('.','');
      return `<article class="day ${date.toDateString()===new Date().toDateString()?'is-today':''}"><h2 class="day-label"><span>${name}</span><strong>${date.getDate()}</strong></h2>${['lunch','dinner'].map(type=>{
        const meal=day[type];
        return `<section class="meal ${type}"><h3>${type==='lunch'?'Comida':'Cena'}<span>${meal.people} personas</span></h3>${meal.outside?'<p class="out-of-home">Fuera de casa</p>':meal.dishes.map(dish=>`<button class="dish" data-planned="${esc(dish.id)}" data-day="${index}" data-meal="${type}"><span>${esc(dish.recipe.name)}</span>${macroBar(dish.recipe,true)}<small>${fmt(dish.servings)} rac.</small></button>`).join('')}${!meal.outside?`<button class="add-dish" data-menu-add data-day="${index}" data-meal="${type}" aria-label="Añadir platos: ${name}, ${type==='lunch'?'comida':'cena'}">+ Añadir</button>`:''}${meal.notes?`<p class="meal-note"><strong>Nota:</strong> ${esc(meal.notes)}</p>`:''}<button class="text-button meal-options" data-meal-edit data-day="${index}" data-meal="${type}" aria-label="Opciones: ${name}, ${type==='lunch'?'comida':'cena'}">Opciones</button></section>`;
      }).join('')}</article>`;
    }).join('');
    content.innerHTML=`${heading('Menú semanal','Comidas y cenas, a vuestra manera.')}${errorBox}<section class="panel planner"><div class="section-heading"><h2>De lunes a domingo</h2><button class="text-button" data-menu-clear>Vaciar semana</button></div><div class="week-grid">${cards}</div><div class="macro-legend"><span><i class="protein"></i>P · Proteínas</span><span><i class="carbs"></i>HC · Hidratos</span><span><i class="fat"></i>G · Grasas</span></div></section><div class="summary-grid"><section class="panel"><div class="section-heading"><h2>Resumen nutricional</h2><button class="text-button" data-menu-daily>Por día ↗</button></div><p class="muted small">Promedio diario por persona · ${summary.count} ${summary.count===1?'día':'días'} con platos</p>${summary.count?`<div class="nutrition-stats"><div><span>Energía</span><strong>${fmt(summary.kcal)} <small>kcal</small></strong></div>${['Proteínas','Hidratos','Grasas'].map((label,index)=>`<div><span>${label}</span><strong>${fmt(summary.macros[index])} <small>%</small></strong></div>`).join('')}</div>${macroBar({macros:summary.macros})}`:'<p class="empty-state">Añade platos para ver el resumen.</p>'}<p class="muted small footnote">Solo comidas y cenas. Porcentajes ponderados por la energía de los platos preparados.${summary.days.some(day=>day.planned&&day.incomplete)?' Hay días con planificación incompleta.':''}</p></section><section class="panel"><div class="section-heading"><h2>Lista de la compra</h2><a href="#compra" class="text-link">Ver compra ↗</a></div><p class="muted small">${week.shopping ? `${week.shopping.items.filter(i=>i.bought).length} de ${week.shopping.items.length} productos comprados` : 'Aún no hay lista para esta semana.'}</p>${week.shopping ? `<progress max="${week.shopping.items.length||1}" value="${week.shopping.items.filter(i=>i.bought).length}" aria-label="Progreso de compra"></progress>` : ''}</section></div>`;
  }
  function select(day,type,onlyRecipe=null,servings=null) {
    const meal=current().days[day][type];
    if(meal.outside) throw new Error('Esta comida está marcada fuera de casa. Desmárcala en Opciones antes de añadir platos.');
    const source=book.read();
    target={day,type};
    openDialog('Añadir platos',`${errorBox}<p class="muted">${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'][day]} · ${type==='lunch'?'Comida':'Cena'}</p><label class="search-label">Buscar receta<input type="search" data-menu-search placeholder="Buscar por título"></label><label class="search-label">Categoría<select data-menu-category><option value="">Todas</option>${source.categories.map(c=>`<option>${esc(c)}</option>`).join('')}</select></label><form data-menu-select><div class="selector-list">${source.recipes.sort((a,b)=>a.name.localeCompare(b.name,'es')).map(r=>`<div class="selector-item" data-menu-option data-name="${esc(r.name)}" data-categories="${esc(JSON.stringify(r.categories))}"><label><input name="recipe" type="checkbox" value="${esc(r.id)}" ${r.id===onlyRecipe?'checked':''}><span>${esc(r.name)}</span></label><label class="servings">Raciones<input data-for="${esc(r.id)}" type="number" min="0.01" step="any" value="${r.id===onlyRecipe&&servings?servings:meal.people}" aria-label="Raciones de ${esc(r.name)}"></label></div>`).join('')}</div>${!source.recipes.length?'<p class="empty-state">Crea primero una receta en el Recetario.</p>':''}<button type="submit" class="primary-button full-width" ${!source.recipes.length?'disabled':''}>Añadir al menú</button></form>`);
  }
  function editMeal(day,type) {
    target={day,type};const meal=current().days[day][type];
    openDialog('Opciones de la comida',`<form data-menu-meal>${errorBox}<label>Personas<input name="people" type="number" min="1" step="1" required value="${meal.people}"></label><label>Notas<textarea name="notes" rows="3">${esc(meal.notes)}</textarea></label><label class="category-choice"><input name="outside" type="checkbox" ${meal.outside?'checked':''}> Fuera de casa</label><p class="muted small">Para marcar fuera de casa, quita primero los platos de esta comida.</p><button type="submit" class="primary-button full-width">Guardar cambios</button></form>`);
  }
  function dishDetail(day,type,id) {
    target={day,type,id};const dish=current().days[day][type].dishes.find(d=>d.id===id),r=dish.recipe,scaled=scaleRecipe(r,dish.servings);
    const details=r.isPreparedMeal?'<p class="small muted">Comida ya preparada; no requiere elaboración ni añade productos a la compra.</p>':`<h3>Ingredientes para ${fmt(dish.servings)} raciones</h3><ul class="ingredient-list">${scaled.ingredients.map(i=>`<li><span>${esc(i.name)}</span><strong>${i.quantity===null?'':fmt(i.quantity)} ${esc(i.unit)}</strong></li>`).join('')}</ul><h3>Preparación</h3><ol class="steps">${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`;
    openDialog(r.name,`${errorBox}<p class="muted small">Plato conservado al planificar. Los cambios en el recetario no modifican este plato.</p><form data-menu-dish><label>${r.isPreparedMeal?'Raciones a servir':'Raciones planificadas'}<input name="servings" type="number" min="0.01" step="any" value="${dish.servings}" required></label><button class="primary-button full-width" type="submit">Guardar raciones</button></form><div class="detail-nutrition"><strong>${fmt(r.kcal)} kcal / ración · ${fmt(scaled.kcal)} kcal ${r.isPreparedMeal?'servidas':'preparadas'}</strong>${macroBar(r)}</div>${details}<button class="danger-button full-width" data-menu-remove>Quitar plato</button>`);
  }
  function chooseTarget(recipe,servings) {
    if(startupError) {openDialog('Menú no disponible',`<p class="form-error">${esc(startupError)}</p>`);return;}
    openDialog('Añadir al menú',`${errorBox}<p>Selecciona un día de esta semana. Podrás cambiar de semana desde Menú.</p><form data-menu-target data-recipe-id="${esc(recipe.id)}" data-servings="${servings}"><label>Día<select name="day">${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'].map((d,i)=>`<option value="${i}">${d}</option>`).join('')}</select></label><label>Comida o cena<select name="type"><option value="lunch">Comida</option><option value="dinner">Cena</option></select></label><button class="primary-button full-width" type="submit">Seleccionar platos</button></form>`);
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b)return;
    try {
      const day=Number(b.dataset.day),type=b.dataset.meal;
      if(b.hasAttribute('data-menu-add'))select(day,type);
      else if(b.hasAttribute('data-meal-edit'))editMeal(day,type);
      else if(b.dataset.planned)dishDetail(day,type,b.dataset.planned);
      else if(b.hasAttribute('data-menu-remove')) {change(w=>{const m=w.days[target.day][target.type];m.dishes=m.dishes.filter(d=>d.id!==target.id);});dialog.close();if(location.hash==='#menu'||!location.hash)render();}
      else if(b.hasAttribute('data-menu-clear'))openDialog('Vaciar semana',`${errorBox}<p>Se quitarán todos los platos, notas y marcas de fuera de casa de esta semana. El recetario se conserva.</p><div class="dialog-actions"><button class="danger-button" data-menu-confirm-clear>Vaciar semana</button><button class="secondary-button" data-close>Cancelar</button></div>`);
      else if(b.hasAttribute('data-menu-confirm-clear')) {change(w=>{w.days=emptyWeek(data().defaultPeople).days;});dialog.close();render();}
      else if(b.hasAttribute('data-menu-daily')) {const n=nutrition(current());openDialog('Nutrición por día',`<p class="muted small">Kcal por persona · Solo comidas y cenas</p><ul class="ingredient-list daily-nutrition">${n.days.map((d,i)=>`<li><span>${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'][i]}${d.planned&&d.incomplete?' · Incompleto':''}</span><strong>${d.planned?`${fmt(d.kcal)} kcal<br><small>P ${fmt(d.macros[0])}% / HC ${fmt(d.macros[1])}% / G ${fmt(d.macros[2])}%</small>`:'Sin platos'}</strong></li>`).join('')}</ul>`);}
    } catch(error) {fail(error);}
  });
  function filter() {
    const query=dialog.querySelector('[data-menu-search]')?.value.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu,'')||'',category=dialog.querySelector('[data-menu-category]')?.value||'';
    dialog.querySelectorAll('[data-menu-option]').forEach(row=>row.hidden=!row.dataset.name.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu,'').includes(query)||(category&&!JSON.parse(row.dataset.categories).includes(category)));
  }
  document.addEventListener('input',e=>{if(e.target.hasAttribute('data-menu-search'))filter();});
  document.addEventListener('change',e=>{if(e.target.hasAttribute('data-menu-category'))filter();});
  document.addEventListener('submit',event=>{
    const f=event.target;if(!f.matches('[data-menu-select],[data-menu-meal],[data-menu-dish],[data-menu-target],[data-default-people]'))return;
    event.preventDefault();
    try {
      if(f.hasAttribute('data-menu-target')) {const v=new FormData(f);select(Number(v.get('day')),v.get('type'),f.dataset.recipeId,Number(f.dataset.servings));return;}
      if(f.hasAttribute('data-default-people')) {const next=data(),people=Number(new FormData(f).get('people'));if(!Number.isInteger(people)||people<1)throw new Error('Introduce un número entero de personas mayor que cero.');next.defaultPeople=people;store.write(next);f.querySelector('[data-menu-error]').textContent='Preferencia guardada en este navegador.';return;}
      if(f.hasAttribute('data-menu-select')) {
        const source=book.read(),selected=[...f.querySelectorAll('input[name="recipe"]:checked')];
        if(!selected.length)throw new Error('Selecciona al menos una receta.');
        const dishes=selected.map(input=>{const row=input.closest('[data-menu-option]');const recipe=source.recipes.find(r=>r.id===input.value);if(!recipe)throw new Error('La receta ya no está disponible.');return planDish(recipe,row.querySelector('[data-for]').valueAsNumber,crypto.randomUUID());});
        change(w=>{const meal=w.days[target.day][target.type];if(meal.outside)throw new Error('Desmarca fuera de casa antes de añadir platos.');meal.dishes.push(...dishes);});
      } else if(f.hasAttribute('data-menu-meal')) {const v=new FormData(f);change(w=>setMeal(w,target.day,target.type,{people:Number(v.get('people')),notes:String(v.get('notes')),outside:v.has('outside')}));}
      else {const servings=Number(new FormData(f).get('servings'));if(!Number.isFinite(servings)||servings<=0)throw new Error('Las raciones deben ser mayores que cero.');change(w=>{w.days[target.day][target.type].dishes.find(d=>d.id===target.id).servings=servings;});}
      dialog.close(); if(location.hash==='#menu'||!location.hash)render();else location.hash='menu';
      document.querySelector('#announcement').textContent='Menú guardado en este navegador.';
    } catch(error) {fail(error);}
  });
  return {render,chooseTarget,reload:()=>{store=openMenuStore(localStorage);startupError=null;}, read:()=>{if(startupError)throw new Error(startupError);return data();}, people:()=>store?data().defaultPeople:2, week:()=>{if(startupError)throw new Error(startupError);return current();}, change};
}
