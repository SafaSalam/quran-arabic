// Turns a session plan into a list of steps for the screen to show.
const ARABIC_CHOICES_FROM = 3; // strength at which questions flip to meaning -> Arabic

export function shuffle(list, random = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function wordQuestion(course, key, { strength = 0, nearby = [], random = Math.random } = {}) {
  const others = Object.keys(course.words).filter((k) => k !== key);
  const close = shuffle(nearby.filter((k) => k !== key), random);
  const pool = [...new Set([...close, ...shuffle(others, random)])];
  return {
    type: 'word',
    key,
    ask: strength >= ARABIC_CHOICES_FROM ? 'arabic' : 'meaning',
    choices: shuffle([key, ...pool.slice(0, 3)], random),
  };
}

export function buildSteps(course, progress, plan, random = Math.random) {
  const known = Object.keys(progress.cards);
  const steps = shuffle(plan.reviews, random).map((key) =>
    wordQuestion(course, key, { strength: progress.cards[key]?.strength, nearby: shuffle(known, random).slice(0, 6), random }));

  if (plan.lesson !== null) {
    const lesson = course.lessons[plan.lesson];
    const verse = course.verses.find((v) => v.id === lesson.verse);
    const inLesson = [...new Set(verse.words.slice(lesson.from, lesson.to).map((w) => w.key))];
    const quizzed = lesson.fresh.length ? lesson.fresh : inLesson;
    steps.push({ type: 'verse', lesson: plan.lesson });
    for (const key of shuffle(quizzed, random)) steps.push(wordQuestion(course, key, { nearby: inLesson, random }));
    steps.push({ type: 'order', lesson: plan.lesson, pieces: mixed(lesson.meaning, random) });
  }
  return steps;
}

// A shuffle that never hands over the answer already in order.
function mixed(pieces, random) {
  const result = shuffle(pieces, random);
  return result.every((piece, i) => piece === pieces[i]) ? [...result.slice(1), result[0]] : result;
}
