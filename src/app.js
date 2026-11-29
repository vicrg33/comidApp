import { createSync } from './sync-ui.js';
import { createRecipeBook } from './recipe-ui.js';
import { createShopping } from './shopping-ui.js';
import { createPlanner } from './menu-ui.js';
import { createPwa } from './pwa.js';
import { macroGrams } from './recipes.js';

const content = document.querySelector('#content');
const dialog = document.querySelector('#preview-dialog');
const state = { offset: 0 };
const pages = { menu: renderMenu, recetario: renderRecipes, compra: renderShopping, ajustes: renderSettings };
const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const book = createRecipeBook({ content, dialog, openDialog, macroBar, onPlan: (recipe, servings) => planner.chooseTarget(recipe, servings) });
const planner = createPlanner({content, dialog, openDialog, macroBar, heading:weekHeading, state, book});
const shopping = createShopping({content, dialog, openDialog, heading:weekHeading, state, planner});
const sync = createSync({book,planner,dialog,openDialog,render});
const pwa = createPwa({openDialog,canReload:()=>{
  const people=document.querySelector('[data-default-people] input[name="people"]');
  return !dialog.open&&(!people||Number(people.value)===planner.people())&&!document.activeElement?.matches('input,textarea,select,[contenteditable="true"]');
}});
let dialogOpener=null;

function macroBar(recipe, compact = false) {
  const [protein, carbs, fat] = macroGrams(recipe);
  const format = value => new Intl.NumberFormat('es-ES', {maximumFractionDigits:1}).format(value);
  const total=protein+carbs+fat,grams=[protein,carbs,fat],length=Math.max(4,Math.min(100,recipe.kcal/8));
  return `<div class="macro-bar ${compact ? 'compact' : ''}" role="img" aria-label="${format(recipe.kcal)} kcal. Proteínas ${format(protein)} g, hidratos ${format(carbs)} g, grasas ${format(fat)} g" style="width:${length}%">${grams.map((value,index)=>`<span class="${['protein','carbs','fat'][index]}" style="width:${total?value/total*100:0}%"></span>`).join('')}</div>${compact ? '' : `<div class="macro-values"><span>P ${format(protein)} g</span><span>HC ${format(carbs)} g</span><span>G ${format(fat)} g</span></div>`}`;
}

function weekStart() {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - (date.getDay() + 6) % 7 + state.offset * 7);
  return date;
}

function weekHeading(title, description) {
  const start = weekStart();
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const format = date => date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  return `<div class="page-heading"><div><p class="eyebrow">Vuestra semana, a vuestro ritmo</p><h1>${title}</h1><p class="muted">${description}</p></div><div class="week-nav" aria-label="Cambiar semana"><button class="icon-button" data-week="-1" aria-label="Semana anterior" ${state.offset <= -5 ? 'disabled' : ''}>‹</button><span>${format(start)} – ${format(end)} ${end.getFullYear()}</span><button class="icon-button" data-week="1" aria-label="Semana siguiente">›</button></div></div>${state.offset ? '<button class="text-button return-week" data-week="today">Volver a esta semana</button>' : ''}`;
}

function renderMenu() { planner.render(); }

function renderRecipes() { book.render(); }

function renderShopping() { shopping.render(); }

function renderSettings() {
  content.innerHTML = `<div class="page-heading"><div><p class="eyebrow">A vuestra manera</p><h1>Ajustes</h1><p class="muted">Preferencias y conexión</p></div></div><div class="settings-grid"><section class="panel"><h2>Preferencias generales</h2><form data-default-people><div class="setting-row"><label for="people">Personas por defecto</label><input id="people" name="people" type="number" min="1" step="1" value="${planner.people()}" required></div><p data-menu-error class="form-error" role="status"></p><button type="submit" class="secondary-button">Guardar personas</button></form><div class="setting-row"><span>Categorías de recetas</span><button class="text-button" data-categories>Ver categorías ↗</button></div><p class="muted small">El número de personas se podrá ajustar para cada comida o cena.</p></section><section class="panel">${sync.settingsMarkup()}</section><section class="panel">${pwa.settingsMarkup()}</section></div>`;
}

function openDialog(title, body) {
  if(!dialog.open)dialogOpener=document.activeElement;
  document.querySelector('#dialog-title').textContent = title;
  document.querySelector('#dialog-body').innerHTML = body;
  if(!dialog.open)dialog.showModal();
  dialog.querySelector('#dialog-body input:not([disabled]), #dialog-body textarea, #dialog-body select, #dialog-body button')?.focus();
}
dialog.addEventListener('close',()=>{
  if(!dialog.open)(dialogOpener?.isConnected?dialogOpener:content).focus();
});

function render() {
  const page = location.hash.slice(1) || 'menu';
  if (!pages[page]) {
    location.replace('#menu');
    return;
  }
  if (dialog.open) dialog.close();
  document.querySelectorAll('[data-page]').forEach(link => {
    if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const settings = document.querySelector('.settings-link');
  if (page === 'ajustes') settings.setAttribute('aria-current', 'page');
  else settings.removeAttribute('aria-current');
  pages[page]();
  sync.paint();
  pwa.paint();
  document.title = `${{ menu: 'Menú', recetario: 'Recetario', compra: 'Compra', ajustes: 'Ajustes' }[page]} · Nuestro menú`;
}

document.addEventListener('click', event => {
  if (event.target.closest('.skip-link')) {
    event.preventDefault();
    content.focus();
    content.scrollIntoView();
    return;
  }
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-close')) dialog.close();
  else if (button.dataset.week !== undefined) {
    state.offset = button.dataset.week === 'today' ? 0 : Math.max(-5, state.offset + Number(button.dataset.week));
    render();
    document.querySelector('#announcement').textContent = document.querySelector('.week-nav').textContent;
    document.querySelector(`[data-week="${button.dataset.week}"]`)?.focus();
  } else if (button.dataset.info) openDialog('Vista previa', `<p>${escape(button.dataset.info)}</p><button class="primary-button full-width" data-close>Entendido</button>`);
  else if (button.hasAttribute('data-categories')) book.manage();
});

document.addEventListener('submit', event => event.preventDefault());
window.addEventListener('hashchange', () => { render(); content.focus(); window.scrollTo({ top: 0 }); });
render();
sync.resume();
void pwa.start();
