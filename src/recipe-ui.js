import { units, clean, key, validateRecipe, scaleRecipe, openRecipeStore } from './recipes.js';
import { addExampleRecipes } from './example-recipes.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = value => new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 }).format(value);
export function createRecipeBook({ content, dialog, openDialog, macroBar, onPlan }) {
  let store, startupError, seedError;
  try { store = openRecipeStore(localStorage); } catch (error) { startupError = error.message; }
  if (store) try { addExampleRecipes(store); } catch (error) { seedError = `No se pudieron guardar las recetas de ejemplo: ${error.message}`; }
  let query = '', category = '', editingId = null;
  const read = () => store.read();
  function message(error) {
    const target = dialog.open ? dialog.querySelector('[data-errors]') : content.querySelector('[data-errors]');
    if (target) { target.textContent = error.message; target.focus(); }
  }
  const errorBox = '<p class="form-error" data-errors role="alert" tabindex="-1"></p>';
  function render() {
    if (startupError) { content.innerHTML = `<h1>Recetario</h1><p class="form-error" role="alert">${esc(startupError)}</p><p>No se han modificado tus datos. Comprueba el almacenamiento del navegador antes de continuar.</p>`; return; }
    const data = read();
    content.innerHTML = `<div class="page-heading"><div><p class="eyebrow">Para cocinar y repetir</p><h1>Recetario</h1><p class="muted">${data.recipes.length} recetas · Guardado en este navegador</p></div><button class="primary-button" data-book-new>+ Nueva receta</button></div>${errorBox}<label class="search-label">Buscar receta<input type="search" data-book-search value="${esc(query)}" placeholder="Buscar por título"></label><div class="category-filters" role="group" aria-label="Categorías"><button class="chip" data-book-filter="" aria-pressed="${!category}">Todas</button>${data.categories.map(c => `<button class="chip" data-book-filter="${esc(c)}" aria-pressed="${category === c}">${esc(c)}</button>`).join('')}</div><div class="recipe-grid book-grid">${data.recipes.sort((a,b) => a.name.localeCompare(b.name,'es')).map(r => `<button class="recipe-card" data-book-id="${esc(r.id)}" data-book-name="${esc(r.name)}" data-book-categories="${esc(JSON.stringify(r.categories))}"><div class="recipe-card-top"><h2>${esc(r.name)}</h2><span>${fmt(r.kcal)}<small> kcal/ración</small></span></div><p class="muted small">${r.categories.map(esc).join(' · ')} · ${r.isPreparedMeal ? 'Comida preparada · sin elaboración' : `${fmt(r.minutes)} min`}</p>${macroBar(r)}</button>`).join('')}</div><p class="empty-state" data-book-empty>${data.recipes.length ? 'No hay recetas que coincidan con la búsqueda.' : 'Tu recetario está vacío. Añade vuestra primera receta.'}</p>`;
    filter();
    if (seedError) content.querySelector('[data-errors]').textContent = seedError;
  }
  function filter() {
    let count = 0;
    content.querySelectorAll('[data-book-id]').forEach(card => {
      card.hidden = !key(card.dataset.bookName).normalize('NFD').replace(/\p{Diacritic}/gu,'').includes(key(query).normalize('NFD').replace(/\p{Diacritic}/gu,'')) || (category && !JSON.parse(card.dataset.bookCategories).includes(category));
      if (!card.hidden) count++;
    });
    content.querySelector('[data-book-empty]').hidden = count > 0;
  }
  function detail(id, servings) {
    const r = read().recipes.find(r => r.id === id);
    if (!r) return;
    servings ??= r.servings;
    const scaled = scaleRecipe(r, servings);
    const metadata = `${r.categories.map(esc).join(' · ')} · ${r.isPreparedMeal ? 'Comida preparada' : `${fmt(r.minutes)} min`}`;
    const servingLabel = r.isPreparedMeal ? 'Raciones a servir' : 'Raciones a preparar';
    const servingHint = r.isPreparedMeal ? 'Ajusta las raciones que quieres servir. Este plato no requiere preparación ni añade productos a la compra.' : 'Solo cambia la consulta. Para guardar raciones distintas en esta receta, pulsa Editar receta. Las raciones del menú se guardan por separado.';
    const preparation = r.isPreparedMeal ? '<p class="small muted">Plato ya preparado: no tiene ingredientes ni pasos de elaboración y no genera productos de compra.</p>' : `<h3>Preparación</h3><ol class="steps">${r.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol>`;
    const editAction = r.isPreparedMeal ? '' : `<button class="primary-button" data-book-edit="${esc(id)}">Editar receta</button>`;
    openDialog(r.name, `${errorBox}${r.isExample ? '<p class="small muted">Receta de ejemplo para pruebas. Kcal y porcentajes orientativos.</p>' : ''}<p class="muted">${metadata}</p><label class="search-label">${servingLabel}<input data-book-scale="${esc(id)}" type="number" min="0.01" step="any" value="${servings}"></label><p class="small muted">${servingHint}</p><div data-scaled></div><div class="detail-nutrition"><strong>${fmt(r.kcal)} kcal / ración</strong>${macroBar(r)}</div>${preparation}<div class="dialog-actions">${editAction}<button class="danger-button" data-book-delete="${esc(id)}">Eliminar receta</button></div><button class="secondary-button full-width" data-plan-book="${esc(id)}">Añadir al menú semanal</button>`);
    paintScaled(r, scaled);
  }
  function paintScaled(r, scaled) {
    if (r.isPreparedMeal) {
      dialog.querySelector('[data-scaled]').innerHTML = `<p class="small muted">No se requieren ingredientes ni preparación.</p><p class="small">Total servido: ${fmt(scaled.kcal)} kcal</p>`;
      return;
    }
    dialog.querySelector('[data-scaled]').innerHTML = `<h3>Ingredientes</h3><ul class="ingredient-list">${scaled.ingredients.map(i => `<li><span>${esc(i.name)}</span><strong>${i.quantity === null ? '' : fmt(i.quantity)} ${esc(i.unit)}</strong></li>`).join('')}</ul><p class="small">Total preparado: ${fmt(scaled.kcal)} kcal</p>`;
  }
  function ingredientRow(i = { name:'', quantity:'', unit:'g' }) {
    return `<div class="ingredient-editor" data-ingredient><div class="ingredient-preview"><label>Ingrediente<input data-ingredient-name list="known-ingredients" value="${esc(i.name)}" required></label><label>Cantidad<input data-quantity type="number" min="0" step="any" value="${i.quantity ?? ''}" ${i.unit === 'al gusto' ? 'disabled' : 'required'}></label><label>Unidad<select data-unit>${units.map(u=>`<option ${u===i.unit?'selected':''}>${u}</option>`).join('')}</select></label></div><button type="button" class="text-button" data-remove-row>Quitar ingrediente</button></div>`;
  }
  const stepRow = (text = '') => `<div data-step class="step-editor"><label>Paso de preparación<textarea required rows="2">${esc(text)}</textarea></label><div><button type="button" class="text-button" data-step-move="-1" aria-label="Subir paso">↑ Subir</button><button type="button" class="text-button" data-step-move="1" aria-label="Bajar paso">↓ Bajar</button><button type="button" class="text-button" data-remove-row>Quitar paso</button></div></div>`;
  function syncPreparedMode(form) {
    const prepared=form.elements.preparedMeal.checked;
    form.querySelectorAll('[data-recipe-detail-fields]').forEach(section=>{section.hidden=prepared;section.querySelectorAll('input,select,textarea').forEach(control=>{control.disabled=prepared;});});
  }
  function edit(id = null) {
    if (!store) return;
    editingId = id;
    const data = read();
    const r = data.recipes.find(r => r.id === id) || {name:'',minutes:'',servings:2,kcal:'',macros:['','',''],categories:[],ingredients:[{name:'',quantity:'',unit:'g'}],steps:['']};
    openDialog(id ? 'Editar receta' : 'Nueva receta', `<form class="recipe-form" data-recipe-form>${errorBox}<label>Nombre<input name="name" required value="${esc(r.name)}"></label><label class="prepared-toggle"><input type="checkbox" name="preparedMeal" ${r.isPreparedMeal?'checked':''}> Comida SIN RECETA: ya preparada, sin ingredientes ni elaboración</label><div class="form-columns" data-recipe-detail-fields><label>Tiempo (min)<input name="minutes" type="number" min="0" step="any" required value="${r.minutes}"></label></div><label>Raciones originales<input name="servings" type="number" min="0.01" step="any" required value="${r.servings}"></label><fieldset><legend>Categorías (una o varias)</legend><div class="category-filters">${data.categories.map(c=>`<label class="category-choice"><input type="checkbox" name="category" value="${esc(c)}" ${r.categories.includes(c)?'checked':''}>${esc(c)}</label>`).join('')}</div></fieldset><section data-recipe-detail-fields><h3>Ingredientes</h3><datalist id="known-ingredients">${[...new Set(data.recipes.flatMap(r=>r.ingredients.map(i=>i.name)))].map(n=>`<option value="${esc(n)}"></option>`).join('')}</datalist><div data-ingredients>${r.ingredients.map(ingredientRow).join('')}</div><button class="text-button" type="button" data-add-ingredient>+ Añadir ingrediente</button><p class="small muted">Reutiliza los nombres sugeridos. Singular y plural no se fusionan automáticamente.</p><h3>Preparación</h3><div data-steps>${r.steps.map(stepRow).join('')}</div><button class="text-button" type="button" data-add-step>+ Añadir paso</button></section><h3>Macronutrientes</h3><label>kcal por ración<input name="kcal" type="number" min="0" step="any" required value="${r.kcal}"></label><div class="form-columns macros-fields">${['Proteínas','Hidratos','Grasas'].map((label,index)=>`<label>${label} (%)<input name="macro${index}" type="number" min="0" max="100" step="any" required value="${r.macros[index]}"></label>`).join('')}</div><p class="small" data-macro-total aria-live="polite">Los porcentajes deben sumar 100 % (tolerancia: 0,1 puntos). Se normalizan a 100 %.</p><div class="dialog-actions"><button class="primary-button" type="submit">Guardar receta</button><button class="secondary-button" type="button" data-close>Cancelar</button></div></form>`);
    syncPreparedMode(dialog.querySelector('[data-recipe-form]'));
  }
  function manage() {
    if (!store) return;
    openDialog('Categorías de recetas', `${errorBox}<div class="category-editor">${read().categories.map((c,index)=>`<form data-category-form="${index}"><label>Nombre de categoría<input name="categoryName" required value="${esc(c)}"></label><button class="secondary-button" type="submit">Guardar</button></form>`).join('')}<form data-category-form="new"><label>Nueva categoría<input name="categoryName" required></label><button class="primary-button" type="submit">Añadir</button></form></div>`);
  }
  document.addEventListener('click', event => {
    const b = event.target.closest('button');
    if (!b) return;
    try {
      if (b.dataset.planBook) { const r=read().recipes.find(r=>r.id===b.dataset.planBook); const servings=dialog.querySelector('[data-book-scale]').valueAsNumber; scaleRecipe(r,servings); onPlan(r,servings); }
      else if (b.hasAttribute('data-book-new')) edit();
      else if (b.dataset.bookId) detail(b.dataset.bookId);
      else if (b.dataset.bookEdit) { dialog.close(); edit(b.dataset.bookEdit); }
      else if (b.hasAttribute('data-book-filter')) { category=b.dataset.bookFilter; content.querySelectorAll('[data-book-filter]').forEach(c=>c.setAttribute('aria-pressed',c===b)); filter(); }
      else if (b.dataset.bookDelete) { const id=b.dataset.bookDelete; dialog.close(); openDialog('Eliminar receta', `${errorBox}<p>¿Eliminar «${esc(read().recipes.find(r=>r.id===id).name)}» del recetario? Los platos conservados en menús no se modificarán.</p><div class="dialog-actions"><button class="danger-button" data-confirm-delete="${esc(id)}">Eliminar receta</button><button class="secondary-button" data-cancel-delete="${esc(id)}">Cancelar</button></div>`); }
      else if (b.dataset.cancelDelete) { dialog.close(); detail(b.dataset.cancelDelete); }
      else if (b.dataset.confirmDelete) { const data=read(); data.recipes=data.recipes.filter(r=>r.id!==b.dataset.confirmDelete); store.write(data); dialog.close(); if (location.hash==='#recetario') render(); }
      else if (b.hasAttribute('data-add-ingredient')) dialog.querySelector('[data-ingredients]').insertAdjacentHTML('beforeend',ingredientRow());
      else if (b.hasAttribute('data-add-step')) dialog.querySelector('[data-steps]').insertAdjacentHTML('beforeend',stepRow());
      else if (b.hasAttribute('data-remove-row')) b.closest('[data-ingredient], [data-step]').remove();
      else if (b.dataset.stepMove) { const row=b.closest('[data-step]'); if(b.dataset.stepMove==='-1' && row.previousElementSibling) row.before(row.previousElementSibling); else if(row.nextElementSibling && b.dataset.stepMove==='1') row.nextElementSibling.after(row); }
    } catch(error) { message(error); }
  });
  document.addEventListener('input', event => {
    if(event.target.hasAttribute('data-book-search')) { query=event.target.value; filter(); }
    if(event.target.hasAttribute('data-book-scale')) {
      try { const r=read().recipes.find(r=>r.id===event.target.dataset.bookScale); paintScaled(r,scaleRecipe(r,event.target.valueAsNumber)); dialog.querySelector('[data-errors]').textContent=''; } catch(error) { message(error); }
    }
    if(event.target.name?.startsWith('macro')) { const form=event.target.form; const values=[0,1,2].map(i=>form.elements[`macro${i}`].valueAsNumber); form.querySelector('[data-macro-total]').textContent=`Total: ${fmt(values.reduce((a,b)=>a+(Number.isFinite(b)?b:0),0))} % · Debe sumar 100 %.`; }
  });
  document.addEventListener('change', event => {
    if(event.target.hasAttribute('data-unit')) { const q=event.target.closest('[data-ingredient]').querySelector('[data-quantity]'); q.disabled=event.target.value==='al gusto'; q.required=!q.disabled; }
    if(event.target.name==='preparedMeal') syncPreparedMode(event.target.form);
  });
  document.addEventListener('submit', event => {
    const form=event.target;
    if(!form.matches('[data-recipe-form], [data-category-form]')) return;
    event.preventDefault();
    try {
      const data=read();
      if(form.hasAttribute('data-recipe-form')) {
        const values=new FormData(form);
        const prepared=form.elements.preparedMeal.checked;
        const recipe=validateRecipe({id:editingId || crypto.randomUUID(),name:values.get('name'),isPreparedMeal:prepared,minutes:prepared?null:Number(values.get('minutes')),servings:Number(values.get('servings')),kcal:Number(values.get('kcal')),macros:[0,1,2].map(i=>Number(values.get(`macro${i}`))),categories:values.getAll('category'),ingredients:prepared?[]:[...form.querySelectorAll('[data-ingredient]')].map(row=>({name:row.querySelector('[data-ingredient-name]').value,quantity:row.querySelector('[data-quantity]').valueAsNumber,unit:row.querySelector('[data-unit]').value})),steps:prepared?[]:[...form.querySelectorAll('[data-step] textarea')].map(t=>t.value)},data.categories,data.recipes);
        const index=data.recipes.findIndex(r=>r.id===editingId);
        if(index>=0 && !prepared && data.recipes[index].nutritionEstimate) {
          recipe.nutritionEstimate=structuredClone(data.recipes[index].nutritionEstimate);
          recipe.importSource=structuredClone(data.recipes[index].importSource);
        }
        if(index<0) data.recipes.push(recipe); else data.recipes[index]=recipe;
        store.write(data); dialog.close(); if(location.hash==='#recetario') render(); detail(recipe.id);
      } else {
        const name=clean(form.elements.categoryName.value);
        const index=form.dataset.categoryForm;
        if(!name || data.categories.some((c,i)=>key(c)===key(name) && String(i)!==index) || key(name)==='todas') throw new Error('Escribe un nombre de categoría único (distinto de «Todas»).');
        if(index==='new') data.categories.push(name);
        else { const previous=data.categories[Number(index)]; data.categories[Number(index)]=name; data.recipes.forEach(r=>r.categories=r.categories.map(c=>c===previous?name:c)); if(category===previous) category=name; }
        store.write(data); dialog.close(); manage();
      }
    } catch(error) { message(error); }
  });
  return { render, edit, manage, reload:()=>{store=openRecipeStore(localStorage);startupError=null;}, read: () => { if (!store) throw new Error(startupError); return read(); } };
}
