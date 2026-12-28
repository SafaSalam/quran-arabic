// Fills the grammar lessons with exact words from the Quran text and writes
// data/grammar.json. Run after build-quran, with: npm run build:quran
import { readFile, writeFile } from 'node:fs/promises';
import { pronounce } from './pronounce.mjs';
import { parts } from '../content/grammar.mjs';

const surahs = new Map();
async function wordsAt(reference) {
  const [surah, verse, range] = reference.split(':');
  if (!surahs.has(surah)) surahs.set(surah, JSON.parse(await readFile(`data/surahs/${surah}.json`, 'utf8')));
  const [from, to = from] = range.split('-').map(Number);
  const words = surahs.get(surah)[verse - 1].slice(from - 1, to);
  if (words.length !== to - from + 1) throw new Error(`${reference} is not in the Quran text`);
  return { at: `${surah}:${verse}`, from, count: words.length, ar: words.map((w) => w[0]).join(' '), say: [pronounce(words[0][0], true), ...words.slice(1).map((w) => w[1])].join(' ') };
}

const built = [];
for (const part of parts) {
  const lessons = [];
  for (const lesson of part.lessons) {
    const examples = [];
    for (const [reference, meaning, note] of lesson.examples) examples.push({ ...await wordsAt(reference), meaning, note });
    const questions = [];
    for (const [ask, right, ...rest] of lesson.questions) {
      const extra = typeof rest.at(-1) === 'object' ? rest.pop() : null;
      questions.push({ ask, right, wrong: rest, ...(extra && { word: await wordsAt(extra.word) }) });
    }
    lessons.push({ title: lesson.title, text: lesson.text, ...(lesson.table && { table: lesson.table }), examples, questions });
  }
  built.push({ name: part.name, lessons });
}
await writeFile('data/grammar.json', JSON.stringify(built));
console.log(`${built.flatMap((p) => p.lessons).length} grammar lessons`);
