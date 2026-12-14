import { units } from './recipes.js';
import { aggregate, generate, manualItem, editQuantity, restoreQuantity, formatAmount, sortedItems, signature, shareText } from './shopping.js';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const errorBox='<p data-shopping-error class="form-error" role="alert" tabindex="-1"></p>';
export function createShopping({content,dialog,openDialog,heading,state,planner}) {
  const pendingPositions=new Map(),positionTimers=new Map();
  const week=()=>planner.week();
  const label=()=>{const date=new Date();date.setHours(12,0,0,0);date.setDate(date.getDate()-(date.getDay()+6)%7+state.offset*7);return date.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});};
  function fail(error) {const box=(dialog.open?dialog:content).querySelector('[data-shopping-error]');if(box){box.textContent=error.message;box.focus();}}
  function change(action) {planner.change(w=>{action(w);});document.querySelector('#announcement').textContent='Compra guardada en este navegador.';}
  function render() {
    try {
      const w=week(),list=w.shopping,items=sortedItems(list).sort((a,b)=>Number(pendingPositions.get(a.id)??a.bought)-Number(pendingPositions.get(b.id)??b.bought)||a.name.localeCompare(b.name,'es')||a.unit.localeCompare(b.unit,'es')),bought=items.filter(i=>i.bought).length;
      const stale=list&&list.signature!==signature(w);
      content.innerHTML=`${heading('Lista de la compra','Ingredientes del menú y productos que quieras añadir.')}${errorBox}<div class="purchase-toolbar"><button class="primary-button" data-shopping-generate>Generar lista</button><button class="danger-button" data-shopping-clear ${!items.length?'disabled':''}>Borrar lista</button></div>${stale?'<p class="purchase-notice">El menú ha cambiado o aún no has generado sus ingredientes. Pulsa Generar para actualizar la lista.</p>':''}<div class="shopping-layout"><section class="panel shopping-panel"><div class="shopping-progress"><strong>${bought} / ${items.length}</strong><span class="muted">productos comprados</span></div><progress max="${items.length||1}" value="${bought}" aria-label="Productos comprados"></progress>${items.length?`<ul class="shopping-list">${items.map(item=>`<li><label class="shopping-item ${item.bought?'bought':''}"><input type="checkbox" data-shopping-check="${esc(item.id)}" ${item.bought?'checked':''}><span>${esc(item.name)}${item.manual?'<small class="item-kind">Añadido manualmente</small>':item.override?'<small class="item-kind">Cantidad editada</small>':''}</span></label><button class="quantity-button" data-shopping-edit="${esc(item.id)}" aria-label="Editar cantidad de ${esc(item.name)}">${esc(item.manual&&item.quantity===null?'Sin cantidad':formatAmount(item.quantity,item.unit))}<span aria-hidden="true">›</span></button></li>`).join('')}</ul>`:'<p class="empty-state">La lista está vacía. Genera los ingredientes del menú o añade un producto.</p>'}<button class="text-button add-product" data-shopping-add>+ Añadir producto manualmente</button></section><aside class="panel shopping-actions"><h2>Compartir la compra</h2><p class="muted">Comparte los pendientes o la lista completa.</p><button class="secondary-button" data-shopping-share ${!items.length?'disabled':''}>Compartir lista</button><p class="muted small">Generar vuelve a calcular las cantidades del menú. Conserva los productos manuales y desmarca las cantidades que cambien.</p><p class="muted small">Los cambios se guardan primero en este navegador. El estado superior indica cuándo están guardados también en GitHub.</p></aside></div>`;
    } catch(error) {content.innerHTML=`<h1>Compra</h1>${errorBox}`;fail(error);}
  }
  function edit(id=null) {
    const item=week().shopping?.items.find(i=>i.id===id);
    const allowed=!item||item.manual?units:item.unit==='g'?['g','kg']:item.unit==='ml'?['ml','L']:[item.unit];
    const optionalQuantity=!item||item.manual;
    const selectedUnit=optionalQuantity&&item?.quantity==null?'g':item.unit;
    openDialog(item?'Editar cantidad':'Añadir producto',`<form data-shopping-form ${optionalQuantity?'data-optional-quantity':''} data-id="${esc(id||'')}">${errorBox}${!item?'<label>Producto<input name="name" required autocomplete="off"></label>':`<p><strong>${esc(item.name)}</strong></p>`}<div class="form-columns"><label>Cantidad${optionalQuantity?' (opcional)':''}<input name="quantity" type="number" min="0" step="any" value="${item?.quantity??''}" ${selectedUnit==='al gusto'?'disabled':optionalQuantity?'':'required'}></label><label>Unidad<select name="unit" data-shopping-unit data-previous="${esc(selectedUnit)}">${allowed.map(u=>`<option ${u===selectedUnit?'selected':''}>${esc(u)}</option>`).join('')}</select></label></div>${item&&!item.manual?`<p class="muted small">Cantidad generada: ${esc(formatAmount(item.requiredQuantity,item.unit))}. Editarla no cambia la receta ni el menú.</p>`:''}<button class="primary-button full-width" type="submit">Guardar producto</button>${item?.override?`<button class="text-button" type="button" data-shopping-restore="${esc(id)}">Restablecer cantidad generada</button>`:''}</form>`);
  }
  function shareDialog() {
    openDialog('Compartir la compra',`${errorBox}<label class="category-choice"><input type="checkbox" data-share-all> Incluir también los comprados</label><label class="search-label">Texto para compartir<textarea data-share-text rows="10" readonly></textarea></label><div class="dialog-actions"><button class="primary-button" data-native-share>Compartir</button><button class="secondary-button" data-copy-share>Copiar texto</button><a class="secondary-button" data-whatsapp target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a></div><p class="muted small">Si copiar no está disponible, selecciona el texto y cópialo manualmente.</p>`);
    updateShare();
  }
  function chooseProducts() {
    const products=aggregate(week());
    const rows=products.map(item=>`<label class="selector-item"><input type="checkbox" name="product" value="${esc(item.id)}"><span>${esc(item.name)} · ${esc(formatAmount(item.quantity,item.unit))}</span></label>`).join('');
    openDialog('Generar lista',`<form data-shopping-selection>${errorBox}<p class="muted small">Elige qué ingredientes del menú quieres añadir.</p><div class="selector-list shopping-selector">${rows||'<p class="empty-state">El menú no tiene ingredientes para añadir.</p>'}</div><div class="dialog-actions"><button class="primary-button" type="submit">Añadir seleccionados</button><button class="secondary-button" type="button" data-close>Cancelar</button></div></form>`);
  }
  function updateShare() {
    try {
      const text=shareText(week().shopping,`Semana del ${label()}`,dialog.querySelector('[data-share-all]').checked);
      dialog.querySelector('[data-share-text]').value=text;
      dialog.querySelector('[data-whatsapp]').href=`https://wa.me/?text=${encodeURIComponent(text)}`;
      dialog.querySelectorAll('[data-native-share],[data-copy-share]').forEach(b=>b.disabled=false);
      dialog.querySelector('[data-shopping-error]').textContent='';
    } catch(error) {
      dialog.querySelector('[data-share-text]').value='';dialog.querySelector('[data-whatsapp]').removeAttribute('href');dialog.querySelectorAll('[data-native-share],[data-copy-share]').forEach(b=>b.disabled=true);fail(error);
    }
  }
  document.addEventListener('click',async event=>{
    const b=event.target.closest('button');if(!b)return;
    try {
      if(b.hasAttribute('data-shopping-generate')) chooseProducts();
      else if(b.hasAttribute('data-shopping-clear'))openDialog('Borrar lista de la compra',`${errorBox}<p>¿Borrar todos los productos de esta semana, incluidos los añadidos manualmente? El menú se conserva y podrás volver a generar sus ingredientes.</p><div class="dialog-actions"><button class="danger-button" data-shopping-confirm-clear>Borrar lista</button><button class="secondary-button" data-close>Cancelar</button></div>`);
      else if(b.hasAttribute('data-shopping-confirm-clear')) {change(w=>w.shopping=null);dialog.close();render();}
      else if(b.hasAttribute('data-shopping-add'))edit();
      else if(b.dataset.shoppingEdit)edit(b.dataset.shoppingEdit);
      else if(b.dataset.shoppingRestore) {change(w=>restoreQuantity(w.shopping.items.find(i=>i.id===b.dataset.shoppingRestore)));dialog.close();render();}
      else if(b.hasAttribute('data-shopping-share'))shareDialog();
      else if(b.hasAttribute('data-native-share')) {
        const text=dialog.querySelector('[data-share-text]').value;
        if(!navigator.share)throw new Error('Este navegador no ofrece compartir. Utiliza Copiar texto o Abrir WhatsApp.');
        await navigator.share({title:'Lista de la compra',text});
      } else if(b.hasAttribute('data-copy-share')) {
        const field=dialog.querySelector('[data-share-text]');
        if(!navigator.clipboard?.writeText) {field.focus();field.select();throw new Error('Copia el texto seleccionado con el menú del navegador o Ctrl+C.');}
        await navigator.clipboard.writeText(field.value);dialog.querySelector('[data-shopping-error]').textContent='Texto copiado.';
      }
    } catch(error) {if(error.name!=='AbortError')fail(error);}
  });
  document.addEventListener('change',event=>{
    const input=event.target;
    if(input.hasAttribute('data-share-all'))updateShare();
    if(input.hasAttribute('data-shopping-unit')) {
      const q=input.form.elements.quantity,base={g:1,kg:1000,ml:1,L:1000};
      const compatible=[['g','kg'],['ml','L']].some(group=>group.includes(input.value)&&group.includes(input.dataset.previous));
      if(compatible&&Number.isFinite(q.valueAsNumber))q.value=q.valueAsNumber*base[input.dataset.previous]/base[input.value];
      q.disabled=input.value==='al gusto';
      q.required=!q.disabled&&!input.form.hasAttribute('data-optional-quantity');
      input.dataset.previous=input.value;
    }
    if(input.dataset.shoppingCheck) {
      const id=input.dataset.shoppingCheck;
      try {
        const previousPosition=pendingPositions.get(id)??!input.checked;
        change(w=>{w.shopping.items.find(i=>i.id===id).bought=input.checked;});
        clearTimeout(positionTimers.get(id));
        pendingPositions.set(id,previousPosition);
        positionTimers.set(id,setTimeout(()=>{
          pendingPositions.delete(id);positionTimers.delete(id);
          const checkbox=()=>[...content.querySelectorAll('[data-shopping-check]')].find(item=>item.dataset.shoppingCheck===id);
          const focused=checkbox()===document.activeElement;
          render();if(focused)checkbox()?.focus();
        },input.checked?1500:500));
        render();[...content.querySelectorAll('[data-shopping-check]')].find(item=>item.dataset.shoppingCheck===id)?.focus();
      }
      catch(error){input.checked=!input.checked;pendingPositions.delete(id);clearTimeout(positionTimers.get(id));positionTimers.delete(id);fail(error);}
    }
  });
  document.addEventListener('submit',event=>{
    const selection=event.target;
    if(selection.matches('[data-shopping-selection]')) {
      event.preventDefault();
      try {
        const selectedIds=new Set(new FormData(selection).getAll('product'));
        change(w=>w.shopping=generate(w,w.shopping,selectedIds));dialog.close();render();
      } catch(error){fail(error);}
      return;
    }
    const form=event.target;if(!form.matches('[data-shopping-form]'))return;event.preventDefault();
    try {
      const v=new FormData(form),field=form.elements.quantity,unit=v.get('unit');
      const quantity=field.value===''?null:field.valueAsNumber;
      change(w=>{
        if(form.dataset.id)editQuantity(w.shopping.items.find(i=>i.id===form.dataset.id),quantity,unit);
        else {w.shopping??={schemaVersion:1,signature:'',items:[]};w.shopping.items.push(manualItem(v.get('name'),quantity,unit,crypto.randomUUID()));}
      });dialog.close();render();
    } catch(error){fail(error);}
  });
  return {render};
}
