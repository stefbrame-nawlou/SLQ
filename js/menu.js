import { loadCatalog, escapeHtml } from './catalog.js';

const app = document.querySelector('#app');
let catalog;
let basket = [];
try { basket = JSON.parse(sessionStorage.getItem('slq_basket')) || []; } catch { basket = []; }
if (!Array.isArray(basket)) basket = [];
const uniqueWords = items => [...new Map(items.map(item => [item.word.normalize('NFC').toLocaleLowerCase('fr'), item])).values()];
if (!['localhost', '127.0.0.1'].includes(location.hostname)) {
  fetch('https://api.counterapi.dev/v1/stefano-brs-team/slq-counter/up').catch(() => {});
}

function showThemes() {
  const themes = catalog.themes.filter(theme => theme.enabled).map(theme => ({
    ...theme,
    count: catalog.words.filter(word => word.themes.includes(theme.file)).length,
  })).filter(theme => theme.count);
  app.innerHTML = `<section class="page-heading"><div><p class="eyebrow">PRÊT À PRATIQUER ?</p><h1>Choisissez un thème<span class="accent">.</span></h1><p>Un peu de pratique, à votre rythme.</p></div><div class="heading-count"><strong>${themes.length}</strong><span>thèmes à explorer</span></div></section>${basket.length ? `<div class="basket-notice"><span>${basket.length} mot${basket.length > 1 ? 's' : ''} dans votre séance</span><button class="text-button" id="clear-basket">Vider la sélection</button></div>` : ''}<div class="section-line"><h2>Les thèmes</h2><span>${themes.length} thèmes</span></div><div class="theme-grid">${themes.map((theme, index) => `<button class="theme-card" data-theme="${escapeHtml(theme.file)}"><span class="theme-number">${String(index + 1).padStart(2, '0')}</span><span class="theme-title">${escapeHtml(theme.label)}</span><span class="theme-bottom"><span>${theme.count} mot${theme.count > 1 ? 's' : ''}</span><span class="arrow" aria-hidden="true">↗</span></span></button>`).join('')}</div>`;
  app.querySelector('#clear-basket')?.addEventListener('click', () => { basket = []; sessionStorage.removeItem('slq_basket'); showThemes(); });
  app.querySelectorAll('[data-theme]').forEach(button => button.addEventListener('click', () => {
    location.hash = encodeURIComponent(button.dataset.theme);
  }));
}

function showSeries(theme) {
  const words = catalog.words.filter(word => word.themes.includes(theme.file)).sort((first, second) => first.word.localeCompare(second.word, 'fr'));
  app.innerHTML = `<a class="back-link" href="menu.html">← Tous les thèmes</a><section class="page-heading compact"><div><p class="eyebrow">PRÉPARER MA SÉANCE</p><h1>${escapeHtml(theme.label)}<span class="accent">.</span></h1><p>${words.length} mots dans ce thème</p></div></section><div class="series-heading"><div><h2>Choisissez vos séries</h2><p>Les mots sont classés par ordre alphabétique.</p></div><label class="size-control">Mots par série <input id="series-size" type="number" min="1" max="${words.length}" value="${Math.min(10, words.length)}" inputmode="numeric"></label></div><div class="series-tools"><button class="text-button" id="select-all">Tout sélectionner</button><span id="selection-count"></span></div><div class="series-grid" id="series-list"></div><div class="action-bar"><span id="selected-summary">Aucune série sélectionnée</span><div class="bar-buttons"><button class="button outline" id="add-theme" disabled>Ajouter un thème</button><button class="button primary" id="start" disabled>Commencer <span aria-hidden="true">→</span></button></div></div>`;
  const sizeInput = app.querySelector('#series-size');
  const list = app.querySelector('#series-list');
  const start = app.querySelector('#start');
  const updateSelection = () => {
    const checked = [...list.querySelectorAll('input:checked')];
    const selected = checked.flatMap(input => words.slice(Number(input.dataset.offset), Number(input.dataset.offset) + Number(input.dataset.count)));
    const count = uniqueWords([...basket, ...selected]).length;
    app.querySelector('#selection-count').textContent = `${checked.length} série${checked.length > 1 ? 's' : ''} sélectionnée${checked.length > 1 ? 's' : ''}`;
    app.querySelector('#selected-summary').textContent = count ? `${count} mot${count > 1 ? 's' : ''} sélectionné${count > 1 ? 's' : ''}` : 'Aucune série sélectionnée';
    start.disabled = !count;
    app.querySelector('#add-theme').disabled = !checked.length;
    app.querySelector('#select-all').textContent = checked.length && checked.length === list.children.length ? 'Tout désélectionner' : 'Tout sélectionner';
  };
  const drawSeries = () => {
    const size = Number(sizeInput.value);
    list.replaceChildren();
    if (!Number.isInteger(size) || size < 1 || size > words.length) {
      app.querySelector('#selection-count').textContent = `Choisissez un nombre entre 1 et ${words.length}.`;
      app.querySelector('#selected-summary').textContent = 'Taille de série invalide';
      start.disabled = true;
      app.querySelector('#add-theme').disabled = true;
      return;
    }
    for (let offset = 0; offset < words.length; offset += size) {
      const slice = words.slice(offset, offset + size);
      const label = document.createElement('label');
      label.className = 'series-item';
      label.innerHTML = `<input type="checkbox" data-offset="${offset}" data-count="${slice.length}"><span class="series-copy"><strong>${offset + 1}–${offset + slice.length}</strong><small>${escapeHtml(slice[0].word)} · ${escapeHtml(slice[slice.length - 1].word)}</small></span><span class="checkmark" aria-hidden="true">✓</span>`;
      label.querySelector('input').addEventListener('change', updateSelection);
      list.append(label);
    }
    updateSelection();
  };
  sizeInput.addEventListener('input', drawSeries);
  app.querySelector('#select-all').addEventListener('click', () => {
    const checkboxes = [...list.querySelectorAll('input')];
    const select = checkboxes.some(input => !input.checked);
    checkboxes.forEach(input => { input.checked = select; });
    updateSelection();
  });
  const selectedItems = () => [...list.querySelectorAll('input:checked')].flatMap(input => words.slice(Number(input.dataset.offset), Number(input.dataset.offset) + Number(input.dataset.count)));
  app.querySelector('#add-theme').addEventListener('click', () => {
    basket = uniqueWords([...basket, ...selectedItems()]);
    sessionStorage.setItem('slq_basket', JSON.stringify(basket));
    location.hash = '';
  });
  start.addEventListener('click', () => {
    const items = uniqueWords([...basket, ...selectedItems()]);
    if (!items.length) return;
    localStorage.setItem('slq_state', JSON.stringify({ theme: basket.length ? 'Plusieurs thèmes' : theme.label, items, score: { correct: 0, wrong: 0 }, results: { correct: [], wrong: [] } }));
    sessionStorage.removeItem('slq_basket');
    location.href = 'quiz.html';
  });
  drawSeries();
}

function render() {
  let selected = '';
  try { selected = decodeURIComponent(location.hash.slice(1)); } catch { location.hash = ''; }
  const theme = catalog.themes.find(item => item.enabled && item.file === selected);
  if (theme) showSeries(theme); else showThemes();
  window.scrollTo(0, 0);
}

loadCatalog().then(data => { catalog = data; render(); }).catch(() => { app.textContent = 'Impossible de charger les thèmes. Veuillez réessayer.'; });
window.addEventListener('hashchange', () => { if (catalog) render(); });