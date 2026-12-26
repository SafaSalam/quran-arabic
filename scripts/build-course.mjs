// Joins the teaching content to published Quran text and word data, and writes
// data/course.json. Run with: npm run build:course
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { surahs } from '../content/course.mjs';

const CACHE = '.cache';
const MAX_NEW_WORDS = 5;
const TEXT_PACKAGE = 'quran-json@3.1.2';
const MORPHOLOGY_URL = 'https://raw.githubusercontent.com/mustafa0x/quran-morphology/master/quran-morphology.txt';

await mkdir(CACHE, { recursive: true });

async function cached(file, download) {
  try { return await readFile(`${CACHE}/${file}`, 'utf8'); } catch { await download(); }
  return readFile(`${CACHE}/${file}`, 'utf8');
}

const curl = (url, file) => execFileSync('curl', ['-sfL', url, '-o', `${CACHE}/${file}`]);

const quran = JSON.parse(await cached('package/dist/quran.json', () => {
  const [name, version] = TEXT_PACKAGE.split('@');
  curl(`https://registry.npmjs.org/${name}/-/${name}-${version}.tgz`, 'text.tgz');
  execFileSync('tar', ['xzf', `${CACHE}/text.tgz`, '-C', CACHE, 'package/dist/quran.json']);
}));
const morphology = await cached('morphology.txt', () => curl(MORPHOLOGY_URL, 'morphology.txt'));

// Group the corpus's segments into written words.
const wordSegments = new Map();
for (const line of morphology.split('\n')) {
  const [location, , type, features] = line.trim().split('\t');
  if (!features) continue;
  const at = location.split(':').slice(0, 3).join(':');
  if (!wordSegments.has(at)) wordSegments.set(at, []);
  wordSegments.get(at).push({ type, features: features.split('|') });
}

const feature = (segment, name) =>
  segment.features.find((f) => f.startsWith(`${name}:`))?.slice(name.length + 1);

// Names the dictionary word behind a written word, ignoring joined particles
// and endings, so that different forms of one word count as the same word.
function identify(segments) {
  const stem = segments.find((s) => !s.features.includes('PREF') && !s.features.includes('SUFF')) ?? segments.at(-1);
  const lemma = feature(stem, 'LEM');
  if (!lemma) {
    const joined = segments.filter((s) => s !== stem).map((s) => feature(s, 'LEM')).filter((l) => l === 'ل' || l === 'ب');
    return { key: [...joined, stem.features.join('.')].join('+') };
  }
  // Mā is several words spelled alike ("what", "not"...), so keep them apart.
  const sense = lemma === 'ما' ? `:${stem.features[0]}` : '';
  return { key: `${lemma}:${stem.type}${sense}`, root: feature(stem, 'ROOT') };
}

const counts = new Map();
for (const segments of wordSegments.values()) {
  const { key } = identify(segments);
  counts.set(key, (counts.get(key) ?? 0) + 1);
}

// Inside a verse the "a" of al- is dropped ("r-raḥmān"). On its own the word
// is said in full ("ar-raḥmān").
const sayAlone = (say) => (/^(l-|ll|(.)-\2)/u.test(say) ? `a${say}` : say);

const words = {};
const verses = [];
const lessons = [];

for (const surah of surahs) {
  const source = quran.find((s) => s.id === surah.number);
  if (source.verses.length !== surah.verses.length) throw new Error(`${surah.name}: wrong number of verses`);

  surah.verses.forEach((verse, index) => {
    const id = `${surah.number}:${index + 1}`;
    const text = source.verses[index].text.split(/\s+/);
    if (text.length !== verse.words.length) throw new Error(`${id}: ${text.length} words but ${verse.words.length} meanings`);

    const verseWords = text.map((ar, i) => {
      const segments = wordSegments.get(`${id}:${i + 1}`);
      if (!segments) throw new Error(`${id}: word ${i + 1} is missing from the corpus`);
      const [say, meaning] = verse.words[i];
      return { ar, say, meaning, ...identify(segments) };
    });
    if (wordSegments.has(`${id}:${text.length + 1}`)) throw new Error(`${id}: the corpus has more words than the text`);

    verses.push({ id, surah: surah.name, words: verseWords.map(({ ar, say, meaning, key }) => ({ ar, say, meaning, key })) });

    let from = 0;
    for (const part of verse.parts ?? [verse]) {
      const to = part.upTo ?? text.length;
      const fresh = [];
      for (const word of verseWords.slice(from, to)) {
        if (words[word.key]) continue;
        words[word.key] = { ar: word.ar, say: sayAlone(word.say), meaning: word.meaning, root: word.root, count: counts.get(word.key) };
        fresh.push(word.key);
      }
      if (fresh.length > MAX_NEW_WORDS) throw new Error(`${id}: ${fresh.length} new words in one lesson`);
      lessons.push({ verse: id, from, to, fresh, meaning: part.meaning, note: part.note });
      from = to;
    }
  });
}

await writeFile('data/course.json', `${JSON.stringify({ totalWords: wordSegments.size, words, verses, lessons }, null, 1)}\n`);
const covered = Object.values(words).reduce((sum, w) => sum + w.count, 0);
console.log(`${lessons.length} lessons, ${Object.keys(words).length} words, ${(100 * covered / wordSegments.size).toFixed(1)}% of ${wordSegments.size} words`);
