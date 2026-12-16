import { loadCatalog } from './catalog.js';
const app = document.querySelector('#app');
const normalize = value => value.normalize('NFC').toLocaleLowerCase('fr');
let progress = {};
try { const saved = JSON.parse(localStorage.getItem('slq_progress')); if (saved && typeof saved === 'object' && !Array.isArray(saved)) progress = saved; } catch {}
function migrate(catalog) {
  const legacy = Object.values(progress).some(entry => entry && typeof entry === 'object' && 'word' in entry);
  if (!legacy) return;
  const old = progress;
  const migrated = {};
  for (const [theme, entries] of Object.entries(old)) if (entries && typeof entries === 'object' && !Array.isArray(entries) && !('word' in entries)) migrated[theme] = entries;
  for (const word of catalog.words) {
    const entry = old[normalize(word.word)];
    if (!entry || !word.themes?.length) continue;
    for (const theme of word.themes) {
      migrated[theme] ||= {};
      const key = normalize(word.word);
      migrated[theme][key] = { word: word.word, correct: Number(entry.correct) || 0, wrong: Number(entry.wrong) || 0, lastAnswer: entry.lastAnswer, lastPracticed: entry.lastPracticed || '' };
    }
  }
  progress = migrated;
  localStorage.setItem('slq_progress', JSON.stringify(progress));
}
function render(catalog) {
  migrate(catalog);
  const topics = catalog.themes.filter(theme => theme.enabled).map(theme => {
    const words = [...new Map(catalog.words.filter(word => word.themes.includes(theme.file)).map(word => [normalize(word.word), word])).values()];
    const practiced = words.filter(word => progress[theme.file]?.[normalize(word.word)]).length;
    return { ...theme, words, total: words.length, practiced, percent: words.length ? Math.round(practiced / words.length * 100) : 0 };
  }).filter(topic => topic.total).sort((a, b) => a.label.localeCompare(b.label, 'fr'));
  const total = topics.reduce((sum, topic) => sum + topic.total, 0);
  const practiced = topics.reduce((sum, topic) => sum + topic.practiced, 0);
  app.innerHTML = '<section class="page-heading"><div><p class="eyebrow">MON APPRENTISSAGE</p><h1>Ma progression<span class="accent">.</span></h1><p>Votre suivi reste sur cet appareil.</p></div><div class="heading-count"><strong id="overall-percent"></strong><span>du dictionnaire travaillé</span></div></section><p class="progress-summary" id="progress-summary"></p><div class="section-line"><h2>Progression par thème</h2></div><div class="topic-list" id="topic-list"></div>';
  app.querySelector('#overall-percent').textContent = (total ? Math.round(practiced / total * 100) : 0) + '%';
  app.querySelector('#progress-summary').textContent = practiced + ' sur ' + total + ' signes pratiqués, tous thèmes confondus.';
  const list = app.querySelector('#topic-list');
  for (const topic of topics) {
    const row = document.createElement('section'); row.className = 'topic-progress';
    const heading = document.createElement('div'); heading.className = 'topic-progress-heading';
    const title = document.createElement('h3'); title.textContent = topic.label;
    const percentage = document.createElement('strong'); percentage.textContent = topic.percent + '%';
    heading.append(title, percentage);
    const track = document.createElement('div'); track.className = 'progress-track topic-track';
    const fill = document.createElement('span'); fill.style.width = topic.percent + '%'; track.append(fill);
    const footer = document.createElement('div'); footer.className = 'topic-progress-footer';
    const count = document.createElement('span'); count.textContent = topic.practiced + ' / ' + topic.total + ' signes pratiqués';
    const status = document.createElement('span'); status.textContent = topic.practiced ? 'En cours' : 'Pas encore commencé';
    const reset = document.createElement('button'); reset.className = 'text-button'; reset.type = 'button'; reset.textContent = 'Réinitialiser'; reset.disabled = !topic.practiced;
    reset.setAttribute('aria-label', 'Réinitialiser la progression : ' + topic.label);
    reset.addEventListener('click', () => {
      if (!window.confirm('Réinitialiser uniquement la progression du thème « ' + topic.label + ' » ?')) return;
      delete progress[topic.file];
      localStorage.setItem('slq_progress', JSON.stringify(progress));
      render(catalog);
    });
    footer.append(count, status, reset); row.append(heading, track, footer); list.append(row);
  }
}
loadCatalog().then(render).catch(() => { app.textContent = 'Impossible de charger le dictionnaire. Veuillez réessayer.'; });
