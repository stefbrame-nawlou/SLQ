import { loadCatalog, videoCard, escapeHtml } from './catalog.js';

const app = document.querySelector('#app');

loadCatalog().then(catalog => {
  const themes = new Map(catalog.themes.map(theme => [theme.file, theme.label]));
  const words = [...catalog.words].sort((first, second) => first.word.localeCompare(second.word, 'fr'));
  app.innerHTML = `<section class="page-heading compact"><div><p class="eyebrow">TOUS LES SIGNES, AU MÊME ENDROIT</p><h1>Le dictionnaire<span class="accent">.</span></h1><p>${words.length} mots à explorer</p></div></section><div class="filters"><label class="search"><span aria-hidden="true">⌕</span><input id="search" type="search" placeholder="Rechercher un mot" aria-label="Rechercher un mot"></label><label class="filter-label"><span class="sr-only">Filtrer par thème</span><select id="theme"><option value="">Tous les thèmes</option>${catalog.themes.map(theme => `<option value="${escapeHtml(theme.file)}">${escapeHtml(theme.label)}${theme.enabled ? '' : ' (désactivé)'}</option>`).join('')}</select></label></div><div class="section-line"><h2>Les mots</h2><span id="count"></span></div><div class="dictionary" id="words"></div>`;
  const list = app.querySelector('#words');
  const search = app.querySelector('#search');
  const theme = app.querySelector('#theme');
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
  function render() {
    const filtered = words.filter(word => normalize(word.word).includes(normalize(search.value.trim())) && (!theme.value || word.themes.includes(theme.value)));
    app.querySelector('#count').textContent = `${filtered.length} mot${filtered.length > 1 ? 's' : ''}`;
    list.replaceChildren();
    if (!filtered.length) { list.textContent = 'Aucun mot trouvé.'; return; }
    filtered.forEach(word => {
      const details = document.createElement('details');
      details.className = 'dictionary-item';
      details.innerHTML = `<summary><span class="dictionary-word">${escapeHtml(word.word)}<small>${word.videos.length} signe${word.videos.length > 1 ? 's' : ''}</small></span><span class="tags">${word.themes.map(id => `<span>${escapeHtml(themes.get(id) || id)}</span>`).join('')}</span><span class="expand" aria-hidden="true">+</span></summary><div class="dictionary-videos video-grid"></div>`;
      details.addEventListener('toggle', () => {
        const container = details.querySelector('.dictionary-videos');
        if (details.open && !container.childElementCount) word.videos.forEach((video, index) => container.append(videoCard(video, index)));
        if (!details.open) container.querySelectorAll('video').forEach(video => video.pause());
      });
      list.append(details);
    });
  }
  search.addEventListener('input', render);
  theme.addEventListener('change', render);
  render();
}).catch(() => { app.textContent = 'Impossible de charger le dictionnaire. Veuillez réessayer.'; });