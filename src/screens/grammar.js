import { app, update } from '../app-state.js';
import { toDay } from '../days.js';
import { shuffle } from '../exercises.js';
import { loadGrammar } from '../quran.js';
import * as schedule from '../schedule.js';
import { arabic, button, choices, feedback, h, listenButton, loadFailed, sessionBar, show, star, topBar } from '../ui.js';

// The places of an example's words in the Quran.
const placesOf = ({ at, from, count }) => Array.from({ length: count }, (_, i) => `${at}:${from + i}`);

const flat = (parts) => parts.flatMap((part) => part.lessons);

async function withLessons(draw) {
  const stay = location.hash;
  try {
    const parts = await loadGrammar();
    if (location.hash === stay) draw(parts);
  } catch {
    if (location.hash === stay) show(topBar('#grammar'), h('main', {}, h('h1', {}, 'Grammar'), loadFailed(() => withLessons(draw))));
  }
}

export const nextGrammar = (lessons) => lessons.findIndex((_, i) => !app.state.progress.grammar.includes(i));

export const grammarListScreen = () => withLessons((parts) => {
  let number = 0;
  const next = nextGrammar(flat(parts));
  show(topBar('#grammar'), h('main', { class: 'wide' },
    h('h1', {}, 'Grammar'),
    h('p', {}, 'Twenty short lessons, each using phrases from the Quran. They build on each other, so take them in order. Two a week is plenty.'),
    h('div', { class: 'parts' }, parts.map((part) => h('section', {}, h('h2', {}, part.name), h('ol', { class: 'lessons', start: number + 1 }, part.lessons.map((lesson) => {
      const i = number++;
      const done = app.state.progress.grammar.includes(i);
      return h('li', { class: done ? 'learned' : i === next && 'next' }, h('a', { href: `#grammar/${i + 1}` }, star(i + 1), h('span', {}, lesson.title),
        (done || i === next) && h('span', { class: 'quiet' }, done ? 'Done' : 'Next')));
    })))))));
});

export const grammarScreen = (number) => withLessons((parts) => {
  const lesson = flat(parts)[number - 1];
  if (!lesson) return grammarListScreen();
  return show(topBar('#grammar'), h('main', {},
    h('a', { href: '#grammar', class: 'back' }, 'All lessons'),
    h('h1', {}, lesson.title),
    lesson.text.map((line) => h('p', { class: 'body' }, line)),
    lesson.table && h('table', {}, h('tbody', {}, lesson.table.map(([ar, say, meaning]) =>
      h('tr', {}, h('td', {}, arabic(ar)), h('td', { class: 'say' }, say), h('td', {}, meaning))))),
    h('h2', { style: 'margin-top:2rem' }, 'In the Quran'),
    h('ul', { class: 'examples' }, lesson.examples.map((e) => h('li', {}, h('div', { class: 'heading' }, arabic(e.ar), listenButton(placesOf(e), { label: `Listen: ${e.meaning}`, compact: true })),
      app.state.showSay && h('span', { class: 'say' }, e.say), h('span', { class: 'meaning' }, e.meaning), h('span', { class: 'quiet' }, [e.note, `(${e.at})`].filter(Boolean).join(' '))))),
    h('div', { class: 'actions' }, button(`Answer ${lesson.questions.length} questions`, () => ask(lesson, number, flat(parts).length), 'primary'))));
});

function ask(lesson, number, count) {
  const queue = lesson.questions.map((q) => ({ ...q }));
  let at = 0;
  let missed = 0;
  const step = () => {
    if (at === queue.length) return done();
    const q = queue[at];
    const options = shuffle([q.right, ...q.wrong]);
    const result = feedback(() => { at += 1; step(); });
    return show(sessionBar(at / queue.length, () => grammarScreen(number)), h('main', { class: 'focus' }, h('div', { class: 'stage' },
      h('h1', { class: q.word && 'ask' }, q.ask),
      q.word && [h('p', { lang: 'ar', class: 'word' }, q.word.ar), app.state.showSay && h('p', { class: 'say' }, q.word.say), listenButton(placesOf(q.word))]),
      choices(options, options.indexOf(q.right), (right) => {
        if (!right) { missed += 1; queue.push(q); }
        result.say(right ? 'Yes.' : `It’s “${q.right}”. This one will come back at the end.`);
      }), result.box));
  };
  const done = () => {
    update({ progress: schedule.finishGrammar(app.state.progress, number - 1, toDay()) });
    show(topBar('#grammar'), h('main', {},
      h('h1', {}, 'Lesson done'),
      h('p', {}, missed ? 'You got there. Read the examples again whenever you like.' : 'All right first time.', ' Look for this pattern next time you read a verse.'),
      h('div', { class: 'actions' }, h('a', { class: 'button primary', href: '#today' }, 'Finish'),
        number < count && h('a', { class: 'button', href: `#grammar/${number + 1}` }, 'Next lesson'))));
  };
  step();
}
