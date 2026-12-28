// Joins published Quran text, word meanings, grammar and roots into the files
// the app reads. Run with: npm run build:quran
//
//   data/words.json    every dictionary word, in the order the Quran uses it
//   data/roots.json    every root's core meaning, and fuller definitions of words
//   data/surahs/N.json every written word of a surah
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { pronounce } from './pronounce.mjs';
import { shortMeanings } from '../content/short-meanings.mjs';

const CACHE = '.cache';
const CORPUS = 'https://raw.githubusercontent.com/kaisdukes/quranic-corpus-api/HEAD';
await mkdir(`${CACHE}/roots`, { recursive: true });
await mkdir('data/surahs', { recursive: true });

const curl = (url, file) => execFileSync('curl', ['-sfL', url, '-o', `${CACHE}/${file}`]);
async function cached(file, download) {
  try { return await readFile(`${CACHE}/${file}`, 'utf8'); } catch { await download(); }
  return readFile(`${CACHE}/${file}`, 'utf8');
}
const lines = (text) => text.replace(/\n$/, '').split('\n').map((l) => l.trim());

// ---- sources ----

const quran = JSON.parse(await cached('package/dist/quran.json', () => {
  curl('https://registry.npmjs.org/quran-json/-/quran-json-3.1.2.tgz', 'text.tgz');
  execFileSync('tar', ['xzf', `${CACHE}/text.tgz`, '-C', CACHE, 'package/dist/quran.json']);
}));
// The text itself is Tanzil's verified Uthmani edition; the package above only
// supplies surah names.
const tanzil = await cached('quran-uthmani.xml', () => curl(`${CORPUS}/src/main/resources/data/quran-uthmani.xml`, 'quran-uthmani.xml'));
const textOf = new Map();
{
  let surahId = 0;
  for (const [, surah, verse, text] of tanzil.matchAll(/<sura index="(\d+)"|<aya index="(\d+)" text="([^"]*)"/g)) {
    if (surah) surahId = surah;
    else textOf.set(`${surahId}:${verse}`, text);
  }
}
const morphology = await cached('morphology.txt', () =>
  curl('https://raw.githubusercontent.com/mustafa0x/quran-morphology/master/quran-morphology.txt', 'morphology.txt'));
const glosses = lines(await cached('wbw.txt', () => curl(`${CORPUS}/src/main/resources/data/translation/word-by-word.txt`, 'wbw.txt')));
const sounds = lines(await cached('phonetic.txt', () => curl(`${CORPUS}/regression/phonetic.txt`, 'phonetic.txt')));
const verbMeanings = new Map(lines(await cached('lemmas.txt', () => curl(`${CORPUS}/src/main/resources/data/lemmas.txt`, 'lemmas.txt'))).map((l) => l.split('\t')));
await cached('roots/data/root-index.json', () => {
  curl('https://codeload.github.com/kwanite/quran-roots-dictionary/tar.gz/HEAD', 'roots.tgz');
  execFileSync('tar', ['xzf', `${CACHE}/roots.tgz`, '-C', `${CACHE}/roots`, '--strip-components=1']);
});

// ---- words of the corpus, in order ----

const segmentsAt = new Map();
for (const line of lines(morphology)) {
  const [location, , type, features] = line.split('\t');
  if (!features) continue;
  const at = location.split(':').slice(0, 3).join(':');
  if (!segmentsAt.has(at)) segmentsAt.set(at, []);
  segmentsAt.get(at).push({ type, features: features.split('|') });
}
const locations = [...segmentsAt.keys()];
if (glosses.length !== locations.length || sounds.length !== locations.length) {
  throw new Error(`Sources disagree: ${locations.length} words, ${glosses.length} meanings, ${sounds.length} pronunciations`);
}

const feature = (segment, name) => segment.features.find((f) => f.startsWith(`${name}:`))?.slice(name.length + 1);
const has = (segment, name) => segment.features.includes(name);
const stemOf = (segments) => segments.find((s) => !has(s, 'PREF') && !has(s, 'SUFF')) ?? segments.at(-1);

// Names the dictionary word behind a written word, ignoring joined particles
// and endings, so that different forms of one word count as the same word.
function identify(segments) {
  const stem = stemOf(segments);
  const lemma = feature(stem, 'LEM');
  if (!lemma) {
    if (has(stem, 'INL')) return 'letters';
    const joined = segments.filter((s) => s !== stem).map((s) => feature(s, 'LEM')).filter((l) => l === 'ل' || l === 'ب');
    return [...joined, stem.features.join('.')].join('+');
  }
  // Mā is several words spelled alike ("what", "not"...), so keep them apart.
  return `${lemma}:${stem.type}${lemma === 'ما' ? `:${stem.features[0]}` : ''}`;
}

// ---- grammar in plain words ----

const PEOPLE = {
  '1S': 'I', '1P': 'we', '2MS': 'you (singular)', '2FS': 'you (singular, a woman)', '2MD': 'you two', '2FD': 'you two', '2D': 'you two',
  '2MP': 'you all', '2FP': 'you all (women)', '3MS': 'he or it', '3FS': 'she or it', '3MD': 'they two', '3FD': 'they two', '3D': 'they two', '3MP': 'they', '3FP': 'they (women)',
};
const OWNERS = {
  '1S': 'me, my', '1P': 'us, our', '2MS': 'you, your', '2FS': 'you, your (to a woman)', '2MD': 'you two', '2FD': 'you two', '2D': 'you two',
  '2MP': 'you all, your', '2FP': 'you all, your (to women)', '3MS': 'him, his', '3FS': 'her, its', '3MD': 'them two', '3FD': 'them two', '3D': 'them two', '3MP': 'them, their', '3FP': 'them, their (women)',
};
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const personOf = (segment) => segment.features.find((f) => PEOPLE[f]);

function describe(segments) {
  const stem = stemOf(segments);
  const parts = [];
  const family = Number(feature(stem, 'VF') ?? 0);
  if (stem.type === 'V') {
    const tense = has(stem, 'IMPV') ? 'command' : has(stem, 'PERF') ? 'past' : 'present or future';
    parts.push(`${has(stem, 'PASS') ? 'passive ' : ''}verb, ${tense}`);
    if (PEOPLE[personOf(stem)]) parts.push(`“${PEOPLE[personOf(stem)]}”`);
    if (family > 1) parts.push(`family ${ROMAN[family]}`);
  } else if (has(stem, 'PRON')) parts.push('pronoun');
  else if (stem.type === 'N') {
    let name = 'noun';
    if (has(stem, 'PN')) name = 'name';
    else if (has(stem, 'ACT_PCPL')) name = 'noun, the doer';
    else if (has(stem, 'PASS_PCPL')) name = 'noun, the one it is done to';
    else if (has(stem, 'VN')) name = 'noun, the action itself';
    else if (has(stem, 'ADJ')) name = 'describing word';
    else if (has(stem, 'REL')) name = 'linking word';
    else if (has(stem, 'DEM')) name = 'pointing word';
    parts.push(name);
    if (stem.features.some((f) => /^(M|F)?P$/.test(f))) parts.push('plural');
    if (stem.features.some((f) => /^(M|F)?D$/.test(f))) parts.push('two of them');
  } else parts.push(has(stem, 'INL') ? 'separate letters' : 'particle');
  const endings = segments.filter((s) => s !== stem && has(s, 'SUFF') && has(s, 'PRON'));
  // A verb's first ending repeats who did it, unless it is an object.
  const attached = stem.type === 'V' ? endings.filter((s) => personOf(s) !== personOf(stem)) : endings;
  for (const s of attached) if (OWNERS[personOf(s)]) parts.push(`+ “${OWNERS[personOf(s)]}”`);
  return parts.join(', ').replaceAll(', +', ' +');
}

// ---- meanings ----

// Separate letters are named one by one, and three words have marks that are
// used nowhere else. The corpus spells these out.
const tidySound = (say) => say.replaceAll("'", '');
const say = (at, i, alone) => {
  const ar = textAt.get(at);
  const spelled = segmentsAt.get(at).some((s) => has(s, 'INL')) || /\u06EA|\u0644\u0650\u06E6\u0651|\u0646\u0650\u06E6\u064E/.test(ar);
  return spelled ? tidySound(sounds[i]) : pronounce(ar, alone);
};

const LITTLE = /^(and|or|then|so|but|indeed|surely|verily|certainly|the|a|an|of|to|is|are|was|were|be|by|with|for|in|from|on|will|that|his|her|their|your|my|our|its|they|he|she|we|you|i|it|who|which)$/i;

// "(of) the Lord," -> "Lord"
function core(gloss) {
  let text = gloss.replace(/\([^)]*\)/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/[.,;:!?"“”]/g, ' ').replace(/\s+/g, ' ').trim();
  const parts = text.split(' ');
  while (parts.length > 1 && LITTLE.test(parts[0])) parts.shift();
  while (parts.length > 1 && LITTLE.test(parts.at(-1))) parts.pop();
  text = parts.join(' ').toLowerCase();
  return text;
}

// ---- the written words ----

const textAt = new Map();
for (const [verse, whole] of textOf) {
  // Marks can stand alone in the text but belong to a word.
  const text = [];
  for (const piece of whole.trim().split(/\s+/)) {
    if (/\p{L}/u.test(piece) || !text.length) text.push(piece);
    else text[text.length - 1] += ` ${piece}`;
  }
  // The corpus counts the name in 37:130 as one word, though it is written as two.
  if (verse === '37:130') text.splice(2, 2, text.slice(2).join(' '));
  if (segmentsAt.has(`${verse}:${text.length + 1}`) || !segmentsAt.has(`${verse}:${text.length}`)) throw new Error(`${verse}: text and corpus have different word counts`);
  text.forEach((ar, i) => textAt.set(`${verse}:${i + 1}`, ar));
}

// A form for a word card: without pause marks.
const plain = (ar) => ar.replace(/[\u06D6-\u06DC\u06DE\u06E9]/g, '').trim();

// Cards show a form that really occurs, preferring one with nothing joined on
// and, for verbs, the simple past ("he did") that dictionaries use.
function messiness(segments, ar) {
  const stem = stemOf(segments);
  let score = segments.filter((s) => s !== stem).reduce((sum, s) => sum + (has(s, 'DET') ? 1 : 4), 0);
  if (has(stem, 'INL')) return 0;
  if (stem.type === 'V' && !(has(stem, 'PERF') && has(stem, '3MS') && !has(stem, 'PASS'))) score += 3;
  if (stem.type === 'N' && stem.features.some((f) => /^(M|F)?[PD]$/.test(f))) score += 1;
  if (/^\p{L}\u0651|[\u06E2\u06E5\u06E6\u06ED\u06E8]/u.test(ar)) score += 0.5;
  return score;
}

const words = new Map();
const keyAt = new Map();
locations.forEach((at, i) => {
  const segments = segmentsAt.get(at);
  const key = identify(segments);
  keyAt.set(at, key);
  if (!words.has(key)) {
    const stem = stemOf(segments);
    words.set(key, { key, at, type: stem.type, root: feature(stem, 'ROOT'), name: has(stem, 'PN'), count: 0, forms: new Map() });
  }
  const word = words.get(key);
  word.count += 1;
  const ar = plain(textAt.get(at));
  if (!word.forms.has(ar)) word.forms.set(ar, { ar, say: say(at, i, true), rank: messiness(segments, ar), count: 0, at, tally: new Map() });
  const form = word.forms.get(ar);
  form.count += 1;
  const short = core(glosses[i]);
  if (short) form.tally.set(short, (form.tally.get(short) ?? 0) + 1);
});

// ---- roots ----

// The dictionary's summaries open with scholarly phrasing. Keep the idea itself:
// "The root has two principal semantic orientations: X, and Y" -> "Two ideas: X, and Y"
function plainIdea(summary) {
  if (/(does not|do not) (establish|support|provide)|provides no|^No (independent|root|single|general)/.test(summary)) return 'The sources give no single meaning for this root.';
  const several = summary.match(/^[^:]{0,110}\b(two|three|four|several)\b[^:]{0,80}: /i);
  if (several) return `${several[1][0].toUpperCase()}${several[1].slice(1).toLowerCase()} ideas: ${summary.slice(several[0].length)}`;
  const opening = /^(?:(?:The|A|An|This|Its|Classical|supplied|lexical|semantic|Quranic|central|basic|core|principal|general|single|broad|main|root(?:'s|’s)?|evidence|orientation|principle|field|sense|meaning|idea|image|of|for|this|the|is|has|a)\s+)*?(?:cent(?:er|re)(?:s|ed)(?: (?:the|this) root(?:(?:'s|’s) [\w\s-]*?field)?)? on|oriented (?:toward|towards|around|to)|orientation (?:is )?(?:toward|towards|of|around)|principle (?:is|of)|sense of|idea of|chiefly conveys|principally concerns|denotes|concerns|expresses|conveys|signifies|relates to|refers to|indicates|associated with|develops (?:from|around)|orientation is|(?:A|The) root of)\s+/i;
  return summary.replace(opening, '').replace(/^\p{Ll}/u, (c) => c.toUpperCase());
}

const RENAMED = { لألأ: 'لؤلؤ', طمن: 'طمأن', مءي: 'مأي', هأت: 'هات', ندو: 'ندي', 'ر ف ق': 'رفق' };
const roots = {};
for (const file of (await readdir(`${CACHE}/roots/data/roots`)).sort()) {
  const entry = JSON.parse(await readFile(`${CACHE}/roots/data/roots/${file}`, 'utf8'));
  const name = RENAMED[entry.arabic] ?? entry.arabic;
  roots[name] = plainIdea(entry.root_idea.summary);
  for (const form of entry.quranic_forms) {
    for (const example of form.quran_examples) {
      const word = words.get(keyAt.get(example.word_location));
      if (!word || word.root !== name || word.definition) continue;
      word.definition = form.senses.map((s) => s.definition.replace(/^./, (c) => c.toUpperCase())).slice(0, 2);
      word.buckwalter = form.form_group_ids[0].split(':').slice(2, -2).join(':');
    }
  }
}

function shortMeaning(word) {
  if (shortMeanings[word.key]) return shortMeanings[word.key];
  const verb = word.type === 'V' && verbMeanings.get(word.buckwalter);
  if (verb) return verb.split(', ').slice(0, 2).join(', ');
  if (word.type === 'V' && word.definition) {
    const first = word.definition[0].replace(/\.$/, '').split(/[;:(]|, (?=especially|or|and|either)/)[0].split(', ').slice(0, 2).join(', ').trim();
    if (first.length <= 45) return first.replace(/^To /, 'to ');
  }
  const best = [...word.form.tally].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0]?.[0] ?? '';
  return word.name || best === 'allah' ? best.replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase()) : best;
}

// ---- output ----

const index = [...words.values()];
for (const word of index) word.form = [...word.forms.values()].sort((a, b) => a.rank - b.rank || (word.key === 'letters' ? 0 : b.count - a.count))[0];
const idOf = new Map(index.map((word, id) => [word.key, id]));
const grammar = [];
const grammarIds = new Map();
let at = 0;
const chapters = [];

for (const surah of quran) {
  const verses = surah.verses.map((verse) => {
    const prefix = `${surah.id}:${verse.id}:`;
    const text = [];
    while (textAt.has(`${prefix}${text.length + 1}`)) text.push(textAt.get(`${prefix}${text.length + 1}`));
    return text.map((ar, i) => {
      const location = `${prefix}${i + 1}`;
      const id = idOf.get(keyAt.get(location));
      const note = describe(segmentsAt.get(location));
      if (!grammarIds.has(note)) { grammarIds.set(note, grammar.length); grammar.push(note); }
      const row = [ar, say(location, at, i === 0), glosses[at].replaceAll('"', ''), id, grammarIds.get(note)];
      at += 1;
      return row;
    });
  });
  chapters.push({ id: surah.id, ar: surah.name, name: surah.transliteration, verses: verses.length });
  await writeFile(`data/surahs/${surah.id}.json`, JSON.stringify(verses));
}

const list = index.map((word) => {
  const { ar, say, at } = word.form;
  return { key: word.key, ar, say, meaning: shortMeaning(word), ...(word.root && { root: word.root }), count: word.count, at: word.at, ...(at !== word.at && { sound: at }) };
});
await writeFile('data/words.json', JSON.stringify({ totalWords: locations.length, surahs: chapters, grammar, words: list }));
await writeFile('data/roots.json', JSON.stringify({ roots, definitions: index.map((word) => word.definition ?? null) }));
console.log(`${list.length} words, ${Object.keys(roots).length} roots, ${grammar.length} grammar notes, ${list.filter((w) => !w.meaning).length} without a meaning`);
