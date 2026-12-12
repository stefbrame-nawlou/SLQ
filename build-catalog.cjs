const fs = require('node:fs');
const path = require('node:path');

const dataDirectory = path.join(__dirname, 'data');
const categories = JSON.parse(fs.readFileSync(path.join(dataDirectory, 'categories.json'), 'utf8'));
const words = new Map();
const missing = [];
const invalidDisabled = [];

for (const category of categories) {
  const file = path.join(dataDirectory, category.file);
  if (!fs.existsSync(file)) {
    missing.push(category.file);
    continue;
  }
  let source;
  try {
    source = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    if (category.enabled) throw new Error(`Invalid JSON in ${category.file}`, { cause: error });
    invalidDisabled.push(category.file);
    continue;
  }
  if (!Array.isArray(source.words)) throw new Error(`Invalid word list: ${category.file}`);
  for (const entry of source.words) {
    if (typeof entry.word !== 'string' || !Array.isArray(entry.videos)) {
      throw new Error(`Invalid word entry in ${category.file}`);
    }
    const word = entry.word.trim().normalize('NFC');
    const key = word.toLocaleLowerCase('fr');
    if (!words.has(key)) words.set(key, { word, themes: [], videos: [] });
    const item = words.get(key);
    if (!item.themes.includes(category.file)) item.themes.push(category.file);
    for (const video of entry.videos) {
      if (typeof video !== 'string') throw new Error(`Invalid video for ${word}`);
      if (!item.videos.includes(video)) item.videos.push(video);
    }
  }
}

const catalog = { themes: categories.filter(category => !missing.includes(category.file) && !invalidDisabled.includes(category.file)), words: [...words.values()] };
fs.writeFileSync(path.join(dataDirectory, 'catalog.json'), `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Created catalog: ${catalog.words.length} words, ${catalog.themes.length} themes.`);
if (missing.length) console.warn(`Missing theme files: ${missing.join(', ')}`);
if (invalidDisabled.length) console.warn(`Invalid disabled theme files: ${invalidDisabled.join(', ')}`);