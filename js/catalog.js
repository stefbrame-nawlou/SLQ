export async function loadCatalog() {
  const response = await fetch('data/catalog.json');
  if (!response.ok) throw new Error('Impossible de charger le dictionnaire.');
  return response.json();
}

export function videoUrl(filename) {
  const encoded = encodeURIComponent(filename);
  if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    return `https://raw.githubusercontent.com/stefbrame-nawlou/SLQ/main/videos/${encoded}`;
  }
  return `videos/${encoded}`;
}

export function videoCard(filename, index) {
  const card = document.createElement('div');
  card.className = 'video-card';
  const video = document.createElement('video');
  video.src = videoUrl(filename);
  video.controls = true;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.addEventListener('error', () => {
    const message = document.createElement('p');
    message.className = 'video-error';
    message.textContent = `Vidéo indisponible : ${filename}`;
    video.after(message);
  }, { once: true });
  const label = document.createElement('label');
  label.className = 'speed';
  const text = document.createElement('span');
  text.textContent = `Signe ${index + 1} · Vitesse : 100 %`;
  const input = document.createElement('input');
  input.type = 'range';
  input.min = '25';
  input.max = '300';
  input.step = '5';
  input.value = '100';
  input.setAttribute('aria-label', `Vitesse du signe ${index + 1}`);
  input.addEventListener('input', () => {
    video.playbackRate = Number(input.value) / 100;
    text.textContent = `Signe ${index + 1} · Vitesse : ${input.value} %`;
  });
  label.append(text, input);
  card.append(video, label);
  return card;
}

export function escapeHtml(value) {
  const element = document.createElement('span');
  element.textContent = value;
  return element.innerHTML;
}