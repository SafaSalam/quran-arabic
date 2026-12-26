import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildSteps, tooClose, wordQuestion } from '../src/exercises.js';
import { isFirst, prepare } from '../src/quran.js';
import { newProgress, planSession, recordAnswer } from '../src/schedule.js';
import { pronounce } from '../scripts/pronounce.mjs';

const read = (path) => JSON.parse(readFileSync(new URL(`../data/${path}`, import.meta.url)));
const quran = prepare(read('words.json'));
const surahs = Array.from({ length: 114 }, (_, i) => read(`surahs/${i + 1}.json`));

test('every verse and word of the Quran is there', () => {
  assert.equal(surahs.flat().length, 6236);
  assert.equal(surahs.flat(2).length, 77429);
  assert.equal(quran.words.reduce((sum, w) => sum + w.count, 0), 77429);
});

test('every written word has a meaning, a pronunciation and a dictionary word', () => {
  for (const [ar, say, meaning, id, grammar] of surahs.flat(2)) assert.ok(ar && say && meaning && quran.words[id] && quran.grammar[grammar], ar);
  for (const w of quran.words) assert.ok(w.ar && w.say && w.meaning, w.key);
});

test('words are listed in reading order and are new exactly once', () => {
  const firsts = [];
  surahs.forEach((verses, s) => verses.forEach((verse, v) => verse.forEach((w, i) => {
    if (isFirst(quran, w[3], `${s + 1}:${v + 1}:${i + 1}`)) firsts.push(w[3]);
  })));
  assert.deepEqual(firsts, quran.words.map((w) => w.id));
});

test('repeated words in Al-Fatihah are recognised', () => {
  const isNew = surahs[0].map((verse, v) => verse.map((w, i) => isFirst(quran, w[3], `1:${v + 1}:${i + 1}`)));
  assert.deepEqual(isNew[0], [true, true, true, true]);
  assert.deepEqual(isNew[1], [true, false, true, true]);
  assert.deepEqual(isNew[2], [false, false]);
});

test('questions never offer two answers that could both be right', () => {
  quran.words.forEach((word, i) => {
    if (i % 7) return;
    const { choices } = wordQuestion(quran, word.key);
    assert.equal(new Set(choices).size, 4, word.key);
    assert.ok(choices.includes(word.key));
    const picked = choices.map((k) => quran.byKey.get(k));
    picked.forEach((a, x) => picked.slice(x + 1).forEach((b) => assert.ok(!tooClose(a, b), `${a.meaning} / ${b.meaning}`)));
  });
});

test('a session shows a new word before asking about it', () => {
  let p = newProgress();
  p = recordAnswer(p, quran.words[0].key, true, '2027-01-01');
  const steps = buildSteps(quran, p, planSession(p, quran.words, '2027-01-02', { perDay: 10 }));
  for (const [i, step] of steps.entries()) {
    if (step.type === 'meet') assert.ok(steps.findIndex((s) => s.type === 'word' && s.key === step.key) > i);
  }
  assert.equal(steps.filter((s) => s.type === 'meet').length, 10);
  assert.equal(steps.at(-1).type, 'read');
});

test('grammar questions have one right answer among distinct choices', () => {
  const lessons = read('grammar.json').flatMap((part) => part.lessons);
  assert.equal(lessons.length, 20);
  for (const { title, questions, examples } of lessons) {
    assert.ok(questions.length >= 3 && examples.length >= 3, title);
    for (const q of questions) assert.equal(new Set([q.right, ...q.wrong]).size, q.wrong.length + 1, q.ask);
  }
});

test('pronunciation follows the marks on the word', () => {
  const cases = { 'ٱلرَّحْمَٰنِ': 'ar-raḥmāni', 'ٱللَّهِ': 'allāhi', 'ٱلْمُتَّقِينَ': 'al-muttaqīna', 'ٱلصَّلَوٰةَ': 'aṣ-ṣalāta', 'شَىْءٍ': 'shayʾin', 'ءَامَنُوا۟': 'āmanū', 'ٱعْبُدُوا۟': 'uʿbudū', 'ٱهْدِنَا': 'ihdinā', 'هُدًى': 'hudan', 'أُو۟لَٰٓئِكَ': 'ulāʾika' };
  for (const [ar, say] of Object.entries(cases)) assert.equal(pronounce(ar, true), say);
  assert.equal(pronounce('وَٱلنَّاسِ'), 'wan-nāsi');
});
