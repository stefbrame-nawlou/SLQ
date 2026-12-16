import { loadCatalog, videoUrl } from './catalog.js';

const app = document.querySelector('#app');
const normalize = value => value.normalize('NFC').toLocaleLowerCase('fr');
let progress;
try {
  const saved = JSON.parse(localStorage.getItem('slq_progress'));
  progress = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
} catch {
  progress = {};
}

function render(words) {
  const search = normalize(app.querySelector('#progress-search').value.trim());
  const filter = app.querySelector('#progress-filter').value;
  const practiced = words.filter(item => progress[normalize(item.word)]);
  const review = practiced.filter(item => progress[normalize(item.word)].lastAnswer === 'wrong');
  const percent = words.length ? Math.round(practiced.length / words.length * 100) : 0;
  app.querySelector('#practiced-count').textContent = practiced.length;
  app.querySelector('#progress-summary').textContent = practiced.length + ' sur ' + words.length + ' signes pratiqués · ' + percent + ' % du dictionnaire · ' + review.length + ' à revoir';

  const rows = [];
  for (const item of words) {
    const entry = progress[normalize(item.word)];
    const isPracticed = Boolean(entry);
    if (filter === 'practiced' && !isPracticed) continue;
    if (filter === 'new' && isPracticed) continue;
    if (filter === 'review' && entry?.lastAnswer !== 'wrong') continue;
    if (search && !normalize(item.word).includes(search)) continue;

    const row = document.createElement('li');
    row.className = 'progress-item';
    const top = document.createElement('div');
    top.className = 'progress-item-top';
    const word = document.createElement('strong');
    word.className = 'progress-word';
    word.textContent = item.word;
    const status = document.createElement('span');
    status.className = 'progress-status ' + (entry?.lastAnswer === 'wrong' ? 'needs-review' : isPracticed ? 'practiced' : 'not-practiced');
    status.textContent = entry?.lastAnswer === 'wrong' ? 'À revoir' : isPracticed ? 'Pratiqué' : 'À découvrir';
    top.append(word, status);
    row.append(top);

    const bottom = document.createElement('div');
    bottom.className = 'progress-item-bottom';
    const details = document.createElement('span');
    if (entry) {
      const correct = Number(entry.correct) || 0;
      const wrong = Number(entry.wrong) || 0;
      const date = new Date(entry.lastPracticed);
      const dateLabel = Number.isNaN(date.valueOf()) ? '' : ' · dernière séance ' + new Intl.DateTimeFormat('fr-BE', { dateStyle: 'medium' }).format(date);
      details.textContent = correct + ' réussie' + (correct > 1 ? 's' : '') + ' · ' + wrong + ' à revoir' + dateLabel;
    } else {
      details.textContent = 'Pas encore travaillé';
    }
    bottom.append(details);

    if (item.videos?.length) {
      const link = document.createElement('a');
      link.href = videoUrl(item.videos[0]);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Voir le signe ↗';
      bottom.append(link);
    }
    row.append(bottom);
    rows.push(row);
  }

  const list = app.querySelector('#progress-list');
  list.replaceChildren(...rows);
  app.querySelector('#progress-empty').hidden = rows.length > 0;
  app.querySelector('#progress-empty').textContent = search || filter !== 'all' ? 'Aucun signe ne correspond à ces filtres.' : 'Le dictionnaire est vide.';
}

app.innerHTML = '<section class="page-heading"><div><p class="eyebrow">MON APPRENTISSAGE</p><h1>Ma progression<span class="accent">.</span></h1><p>Votre suivi reste sur cet appareil.</p></div><div class="heading-count"><strong id="practiced-count">0</strong><span>signes pratiqués</span></div></section><p class="progress-summary" id="progress-summary"></p><div class="section-line"><h2>Le dictionnaire</h2><button class="text-button" id="clear-progress">Effacer mon suivi</button></div><div class="filters progress-controls"><label class="search"><span aria-hidden="true">⌕</span><input id="progress-search" type="search" placeholder="Rechercher un signe" autocomplete="off"></label><label class="filter-label"><span class="sr-only">Filtrer les signes</span><select id="progress-filter"><option value="all">Tous les signes</option><option value="practiced">Pratiqués</option><option value="new">À découvrir</option><option value="review">À revoir</option></select></label></div><ul class="progress-list" id="progress-list"></ul><p class="muted progress-empty" id="progress-empty" hidden></p>';

loadCatalog().then(catalog => {
  const words = [...new Map(catalog.words.map(item => [normalize(item.word), item])).values()]
    .sort((first, second) => first.word.localeCompare(second.word, 'fr'));
  app.querySelector('#progress-search').addEventListener('input', () => render(words));
  app.querySelector('#progress-filter').addEventListener('change', () => render(words));
  app.querySelector('#clear-progress').addEventListener('click', () => {
    if (!window.confirm('Effacer tout le suivi enregistré sur cet appareil ?')) return;
    progress = {};
    localStorage.removeItem('slq_progress');
    render(words);
  });
  render(words);
}).catch(() => {
  app.textContent = 'Impossible de charger le dictionnaire. Veuillez réessayer.';
});
