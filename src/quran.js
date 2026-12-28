// Loads the word list, and each surah when it is needed.

async function json(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

export function prepare(data) {
  const byRoot = new Map();
  data.words.forEach((word, id) => {
    word.id = id;
    if (!word.root) return;
    if (!byRoot.has(word.root)) byRoot.set(word.root, []);
    byRoot.get(word.root).push(word);
  });
  return { ...data, byKey: new Map(data.words.map((word) => [word.key, word])), byRoot };
}

export const loadQuran = async () => prepare(await json('data/words.json'));

const once = new Map();
function remember(path) {
  if (!once.has(path)) once.set(path, json(path).catch((error) => { once.delete(path); throw error; }));
  return once.get(path);
}
export const loadSurah = (id) => remember(`data/surahs/${id}.json`);
export const loadRoots = () => remember('data/roots.json');

export const place = (quran, at) => {
  const [surah, verse] = at.split(':').map(Number);
  return `${quran.surahs[surah - 1].name}, verse ${verse}`;
};

// Where to hear a word exactly as its card shows it.
export const soundOf = (word) => word.sound ?? word.at;

// A written word is new where its dictionary word first appears in the Quran.
export const isFirst = (quran, wordId, at) => quran.words[wordId].at === at;

export const loadGrammar = () => remember('data/grammar.json');
