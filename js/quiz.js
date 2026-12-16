import { videoCard, escapeHtml } from './catalog.js';

function recordPractice(item, correct) {   let progress;   try { progress = JSON.parse(localStorage.getItem('slq_progress')) || {}; } catch { progress = {}; }   const key = item.word.normalize('NFC').toLocaleLowerCase('fr');   for (const theme of item.themes || []) {     const bucket = progress[theme] && typeof progress[theme] === 'object' ? progress[theme] : {};     const entry = bucket[key] || { word: item.word, correct: 0, wrong: 0 };     entry[correct ? 'correct' : 'wrong']++;     entry.lastAnswer = correct ? 'correct' : 'wrong';     entry.lastPracticed = new Date().toISOString();     bucket[key] = entry;     progress[theme] = bucket;   }   localStorage.setItem('slq_progress', JSON.stringify(progress)); }

const app = document.querySelector('#app');
let state;
try { state = JSON.parse(localStorage.getItem('slq_state')); } catch { state = null; }
if (!state || !Array.isArray(state.items) || !state.items.length) {
    app.innerHTML = '<div class="empty-state"><h1>Aucun quiz en cours.</h1><a class="button primary" href="menu.html">Choisir un thème →</a></div>';
} else {
    const items = Array.isArray(state.quizItems) ? state.quizItems : [...state.items];
    if (!Array.isArray(state.quizItems)) {
          for (let index = items.length - 1; index > 0; index--) {
                  const random = Math.floor(Math.random() * (index + 1));
                  [items[index], items[random]] = [items[random], items[index]];
          }
          state.quizItems = items;
          state.current = 0;
          localStorage.setItem('slq_state', JSON.stringify(state));
    }
    let current = Number.isInteger(state.current) ? state.current : 0;
    function showQuestion() {
          if (current >= items.length) { location.href = 'results.html'; return; }
          const item = items[current];
          app.innerHTML = `<div class="quiz-meta"><span>${escapeHtml(state.theme || 'Quiz')}</span><strong>${current + 1} / ${items.length}</strong></div><div class="progress-track"><span style="width:${(current / items.length) * 100}%"></span></div><section class="question"><p class="eyebrow">QUEL EST LE SIGNE POUR…</p><h1>${escapeHtml(item.word)}<span class="accent">?</span></h1><p>${item.videos.length} signe${item.videos.length > 1 ? 's' : ''}</p></section><div class="quiz-actions"><button class="button outline" id="verify">Voir ${item.videos.length > 1 ? 'les signes' : 'le signe'}</button><div class="answer-buttons"><button class="button wrong-button" id="wrong">À revoir</button><button class="button correct-button" id="correct">Je savais <span aria-hidden="true">✓</span></button></div></div><section id="video-section" hidden><div class="section-line"><h2>Les signes</h2><span>${item.videos.length} vidéo${item.videos.length > 1 ? 's' : ''}</span></div><div class="video-grid" id="videos"></div></section>`;
          app.querySelector('#verify').addEventListener('click', event => {
                  const section = app.querySelector('#video-section');
                  section.hidden = false;
                  item.videos.forEach((video, index) => app.querySelector('#videos').append(videoCard(video, index)));
                  app.querySelectorAll('video').forEach(video => video.play().catch(() => {}));
                  event.currentTarget.disabled = true;
                  event.currentTarget.textContent = 'Signes affichés';
          });
          const answer = correct => {
                  const key = correct ? 'correct' : 'wrong';
                  state.score[key]++;
                  state.results[key].push(item);
                  recordPractice(item, correct);
                  current++;
                  state.current = current;
                  localStorage.setItem('slq_state', JSON.stringify(state));
                  window.scrollTo(0, 0);
                  showQuestion();
          };
          app.querySelector('#correct').addEventListener('click', () => answer(true));
          app.querySelector('#wrong').addEventListener('click', () => answer(false));
    }
    document.addEventListener('keydown', event => {
          if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
          const key = event.key.toUpperCase();
          if (key === 'V') app.querySelector('#verify')?.click();
          if (key === 'C') app.querySelector('#correct')?.click();
          if (key === 'F') app.querySelector('#wrong')?.click();
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                  const direction = event.key === 'ArrowUp' ? 20 : -20;
                  app.querySelectorAll('.speed input').forEach(input => {
                            input.value = Math.max(Number(input.min), Math.min(Number(input.max), Number(input.value) + direction));
                            input.dispatchEvent(new Event('input'));
                  });
          }
    });
    showQuestion();
}
