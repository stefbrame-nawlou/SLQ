import { videoUrl, escapeHtml } from './catalog.js';

const app = document.querySelector('#app');
let state;
try { state = JSON.parse(localStorage.getItem('slq_state')); } catch { state = null; }
if (!state?.score || !state?.results) {
  app.innerHTML = '<div class="empty-state"><h1>Pas encore de résultats.</h1><a class="button primary" href="menu.html">Choisir un thème →</a></div>';
} else {
  const total = state.score.correct + state.score.wrong;
  const percent = count => total ? Math.round(count / total * 100) : 0;
  const list = (items, empty) => items.length ? items.map(item => `<li>${item.videos.map((video, index) => `<a href="${escapeHtml(videoUrl(video))}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.word)}${item.videos.length > 1 ? ` (${index + 1})` : ''} ↗</a>`).join(' ')}</li>`).join('') : `<li class="muted">${empty}</li>`;
  app.innerHTML = `<section class="page-heading compact"><div><p class="eyebrow">SÉANCE TERMINÉE</p><h1>Vos résultats<span class="accent">.</span></h1><p>${escapeHtml(state.theme || 'Quiz')} · ${total} mot${total > 1 ? 's' : ''}</p></div><div class="result-score"><strong>${percent(state.score.correct)}<small>%</small></strong><span>de bonnes réponses</span></div></section><div class="results-grid"><section class="result-column review"><div class="result-heading"><div><p class="eyebrow">À RETRAVAILLER</p><h2>À revoir</h2></div><strong>${state.score.wrong} <small>· ${percent(state.score.wrong)} %</small></strong></div><ul>${list(state.results.wrong, 'Aucun mot à revoir.')}</ul></section><section class="result-column success"><div class="result-heading"><div><p class="eyebrow">BIEN JOUÉ</p><h2>Corrects</h2></div><strong>${state.score.correct} <small>· ${percent(state.score.correct)} %</small></strong></div><ul>${list(state.results.correct, 'Aucune réponse correcte.')}</ul></section></div><div class="results-actions"><a class="button primary" href="menu.html">Nouvelle séance →</a><a class="button outline" href="inventory.html">Voir le dictionnaire</a></div>`;
}