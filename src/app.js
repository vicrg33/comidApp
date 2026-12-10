import { createSync } from './sync-ui.js';
import { createRecipeBook } from './recipe-ui.js';
import { createShopping } from './shopping-ui.js';
import { createPlanner } from './menu-ui.js';
import { createPwa } from './pwa.js';
import { macroFactors, macroGrams } from './recipes.js';

const content = document.querySelector('#content');
const dialog = document.querySelector('#preview-dialog');
const state = { offset: 0 };
const macroUnitKey = 'nuestro-menu.macro-unit';
let macroUnit = 'g';
try {
  if (localStorage.getItem(macroUnitKey) === 'kcal') macroUnit = 'kcal';
} catch { /* La preferencia puede usarse durante la sesión. */ }
const macroLabels = ['Proteínas', 'Hidratos', 'Grasas'];
const macroShort = ['P', 'HC', 'G'];
const macroColors = ['protein', 'carbs', 'fat'];
const macroRanges = [[10, 35], [45, 65], [20, 35]];
// Extremos de la proporción en peso al convertir repartos que suman 100 %
// de la energía y cumplen los tres AMDR simultáneamente (factores 4/4/9).
const macroWeightRanges = [[11.6, 39.4], [50.6, 75.5], [10, 19.3]];
const formatMacro = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
const pages = { menu: renderMenu, recetario: renderRecipes, compra: renderShopping, ajustes: renderSettings };
const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const book = createRecipeBook({ content, dialog, openDialog, macroBar, onPlan: (recipe, servings) => planner.chooseTarget(recipe, servings) });
const planner = createPlanner({content, dialog, openDialog, macroBar, macroAmounts, macroReference, macroReferenceGuide, heading:weekHeading, state, book});
const shopping = createShopping({content, dialog, openDialog, heading:weekHeading, state, planner});
const sync = createSync({book,planner,dialog,openDialog,render});
const pwa = createPwa({openDialog,canReload:()=>{
  return !dialog.open&&!document.activeElement?.matches('input,textarea,select,[contenteditable="true"]');
}});
let dialogOpener=null;

function macroAmounts(grams) {
  const values = grams.map((value, index) => macroUnit === 'kcal' ? value * macroFactors[index] : value);
  return { values, unit: macroUnit };
}

function macroBar(recipe, compact = false) {
  const { values, unit } = macroAmounts(macroGrams(recipe));
  const total = values.reduce((sum, value) => sum + value, 0);
  const length = Math.max(4, Math.min(100, recipe.kcal / 8));
  const amount = value => `${formatMacro.format(value)} ${unit}`;
  const description = values.map((value, index) => `${macroLabels[index]} ${amount(value)}`).join(', ');
  const segments = values.map((value, index) => `<span class="${macroColors[index]}" style="width:${total ? value / total * 100 : 0}%"></span>`).join('');
  const labels = values.map((value, index) => `<span>${macroShort[index]} ${amount(value)}</span>`).join('');
  return `<div class="macro-bar ${compact ? 'compact' : ''}" role="img" aria-label="${description}" style="width:${length}%">${segments}</div>${compact ? '' : `<div class="macro-values">${labels}</div>`}`;
}

function macroReferenceRanges(kcal, unit) {
  return macroRanges.map(([low, high], index) => {
    const basis = unit === 'kcal' ? kcal : kcal / macroFactors[index];
    return [basis * low / 100, basis * high / 100];
  });
}

function formatMacroRange([low, high]) {
  return `${formatMacro.format(low)}–${formatMacro.format(high)}`;
}

function macroReferenceGuide() {
  const basis = macroUnit === 'kcal' ? 'de la energía del menú' : 'del total de gramos de macros';
  const amounts = macroRanges.map((range, index) =>
    `${macroLabels[index]} ${formatMacroRange(range)} % de la energía (${formatMacroRange(macroWeightRanges[index])} % en gramos)`);
  return `<p class="small muted">Porcentajes ${basis}. Las franjas muestran la referencia y los marcadores, el menú planificado.</p>
    <p class="small muted"><a href="https://www.ncbi.nlm.nih.gov/books/NBK610333/">AMDR para adultos</a>: ${amounts.join(' · ')}.</p>`;
}

function macroReference(grams, kcal, { showGuide = true } = {}) {
  if (!(kcal > 0)) return '<p class="muted small">Faltan datos de energía para comparar los macros.</p>';
  const { values, unit } = macroAmounts(grams);
  const total = unit === 'kcal' ? kcal : grams.reduce((sum, value) => sum + value, 0);
  const ranges = macroReferenceRanges(kcal, unit);
  const scale = Math.max(total, ...values, ...ranges.map(([, high]) => high));
  const rows = values.map((value, index) => {
    const [low, high] = ranges[index];
    const energyPercent = grams[index] * macroFactors[index] / kcal * 100;
    const [lowPercent, highPercent] = macroRanges[index];
    const status = energyPercent < lowPercent - 1e-9 ? 'Por debajo' : energyPercent > highPercent + 1e-9 ? 'Por encima' : 'Dentro del rango';
    const percent = total > 0 ? ` · ${formatMacro.format(value / total * 100)} %` : '';
    return `<li><div class="macro-reference-row"><strong>${macroLabels[index]}</strong><span>${formatMacro.format(value)} ${unit}${percent}</span></div>
      <div class="macro-reference-track ${macroColors[index]}" aria-hidden="true">
        <span class="macro-reference-band" style="left:${low / scale * 100}%;width:${(high - low) / scale * 100}%"></span>
        <span class="macro-reference-marker" style="left:${value / scale * 100}%"></span>
      </div>
      <div class="macro-reference-row small muted"><span>Referencia ${formatMacroRange(ranges[index])} ${unit}</span><span>${status}</span></div></li>`;
  }).join('');
  const guide = showGuide ? `<h3>Distribución de macronutrientes</h3>${macroReferenceGuide()}` : '';
  return `<div class="macro-reference">${guide}<ul>${rows}</ul></div>`;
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
  content.innerHTML = `<div class="page-heading"><div><p class="eyebrow">A vuestra manera</p><h1>Ajustes</h1><p class="muted">Preferencias y conexión</p></div></div><div class="settings-grid"><section class="panel"><h2>Preferencias generales</h2><div class="setting-row"><span>Categorías de recetas</span><button class="text-button" data-categories>Ver categorías ↗</button></div><div class="setting-row"><span>Unidad de los macros</span><button type="button" class="secondary-button" role="switch" aria-label="Mostrar macros en kilocalorías" aria-checked="${macroUnit === 'kcal'}" data-macro-unit>${macroUnit === 'kcal' ? 'Kilocalorías (kcal)' : 'Gramos (g)'}</button></div></section><section class="panel">${sync.settingsMarkup()}</section><section class="panel">${pwa.settingsMarkup()}</section></div>`;
}

function openDialog(title, body, headerActions = '') {
  if(!dialog.open)dialogOpener=document.activeElement;
  document.querySelector('#dialog-title').textContent = title;
  document.querySelector('#dialog-header-actions').innerHTML = headerActions;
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
  else if (button.hasAttribute('data-macro-unit')) {
    macroUnit = macroUnit === 'g' ? 'kcal' : 'g';
    try { localStorage.setItem(macroUnitKey, macroUnit); } catch { /* Conservar en memoria. */ }
    render();
    content.querySelector('[data-macro-unit]')?.focus();
  }
});

document.addEventListener('submit', event => event.preventDefault());
window.addEventListener('hashchange', () => { render(); content.focus(); window.scrollTo({ top: 0 }); });
render();
sync.resume();
void pwa.start();
