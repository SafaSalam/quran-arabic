// Turns a session plan into a list of steps for the screen to show.
const ARABIC_CHOICES_FROM = 3; // strength at which questions flip to meaning -> Arabic
const GROUP = 5; // new words shown before they are asked about

export function shuffle(list, random = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const FILLER = new Set(['to', 'the', 'a', 'an', 'of', 'be', 'or', 'and', 'in', 'on', 'with', 'for', 'one', 'who', 'those', 'person', 'make', 'give', 'give', 'most', 'all']);
const stems = (meaning) => meaning.toLowerCase().split(/[^\p{L}]+/u).filter((w) => w && !FILLER.has(w)).map((w) => w.slice(0, 5));

// Two words are too close to appear as rival answers if their meanings share a
// word or they grow from the same root.
export function tooClose(a, b) {
  if (a.meaning === b.meaning || (a.root && a.root === b.root)) return true;
  const mine = stems(a.meaning);
  const theirs = stems(b.meaning);
  if (!mine.length || !theirs.length) return a.meaning.toLowerCase().split(/\W+/).some((w) => b.meaning.toLowerCase().split(/\W+/).includes(w));
  return mine.some((w) => theirs.includes(w));
}

export function wordQuestion(quran, key, { strength = 0, nearby = [], random = Math.random } = {}) {
  const word = quran.byKey.get(key);
  const verb = word.meaning.startsWith('to ');
  const id = quran.words.indexOf(word);
  const around = quran.words.slice(Math.max(0, id - 60), id + 60);
  const sameKind = around.filter((w) => w.meaning.startsWith('to ') === verb);
  const choices = [word];
  for (const other of [...shuffle(nearby, random).map((k) => quran.byKey.get(k)), ...shuffle(sameKind, random), ...shuffle(around, random)]) {
    if (choices.length === 4) break;
    if (choices.every((chosen) => !tooClose(chosen, other))) choices.push(other);
  }
  return { type: 'word', key, ask: strength >= ARABIC_CHOICES_FROM ? 'arabic' : 'meaning', choices: shuffle(choices.map((w) => w.key), random) };
}

export function buildSteps(quran, progress, plan, random = Math.random) {
  const steps = shuffle(plan.reviews, random).map((key) => wordQuestion(quran, key, { strength: progress.cards[key]?.strength, random }));
  for (let i = 0; i < plan.fresh.length; i += GROUP) {
    const group = plan.fresh.slice(i, i + GROUP);
    steps.push(...group.map((key) => ({ type: 'meet', key })));
    steps.push(...shuffle(group, random).map((key) => wordQuestion(quran, key, { nearby: group, random })));
  }
  if (plan.fresh.length) steps.push({ type: 'read', fresh: plan.fresh });
  return steps;
}
