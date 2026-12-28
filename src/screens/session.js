import { app, quran, update } from '../app-state.js';
import { toDay } from '../days.js';
import { buildSteps } from '../exercises.js';
import { loadRoots, loadSurah, place, soundOf } from '../quran.js';
import * as schedule from '../schedule.js';
import { folio } from '../folio.js';
import { arabic, button, choices, feedback, h, listenButton, loadFailed, percent, plural, sessionBar, show, star, topBar } from '../ui.js';
import { reminder } from './settings.js';
import { rootDetails } from './word.js';

let session = null;
export const inSession = () => session !== null;
export const endSession = () => { session = null; };
const surahOf = (key) => Number(quran.byKey.get(key).at.split(':')[0]);

export async function startSession(size) {
  const plan = schedule.planSession(app.state.progress, quran.words, toDay(), { size, perDay: app.state.perDay });
  const mine = { plan, steps: buildSteps(quran, app.state.progress, plan), at: 0, before: schedule.learnedShare(app.state.progress, quran), surahs: new Map() };
  session = mine;
  if (location.hash !== '#session') history.pushState(null, '', '#session');
  if (plan.fresh.length) {
    // Fetched together up front, so the rest of the session works without a connection.
    const ids = [...new Set(plan.fresh.map(surahOf))];
    try {
      const [, ...loaded] = await Promise.all([loadRoots(), ...ids.map(loadSurah)]);
      ids.forEach((id, i) => mine.surahs.set(id, loaded[i]));
    } catch {
      if (session === mine) show(topBar('#today'), h('main', {}, h('h1', {}, 'New words couldn’t load'), loadFailed(() => startSession(size))));
      return;
    }
  }
  if (session !== mine) return;
  navigator.storage?.persist?.().catch(() => {});
  draw();
}

const bar = () => sessionBar(session.at / session.steps.length, () => { session = null; location.hash = '#today'; });

function next() {
  session.at += 1;
  if (session.at < session.steps.length) draw();
  else {
    update({ progress: schedule.finishSession(app.state.progress, toDay()) });
    doneScreen();
  }
}

export function draw() {
  const step = session.steps[session.at];
  ({ meet: meetStep, word: wordStep, read: readStep })[step.type](step);
}

function meetStep({ key }) {
  const word = quran.byKey.get(key);
  const [surah, verse, position] = word.at.split(':').map(Number);
  const row = session.surahs.get(surah)[verse - 1];
  const root = h('div', {});
  rootDetails(word).then((details) => root.replaceChildren(details), () => {});
  const known = () => {
    update({ progress: schedule.markKnown(app.state.progress, key, toDay()) });
    session.steps = session.steps.filter((s, i) => i <= session.at || s.key !== key);
    next();
  };
  const listen = listenButton([soundOf(word)]);
  show(bar(), h('main', { class: 'focus' },
    h('h1', { class: 'ask' }, 'New word'),
    h('p', { lang: 'ar', class: 'word' }, word.ar),
    app.state.showSay && h('p', { class: 'say' }, word.say),
    h('p', { class: 'prompt' }, word.meaning), listen,
    h('div', { class: 'context' },
      h('p', { lang: 'ar' }, row.flatMap((w, i) => [h('span', { class: i === position - 1 && 'here' }, w[0]), ' '])),
      h('p', { class: 'quiet' }, `${place(quran, word.at)}. Here it means “${row[position - 1][2].replace(/[.,;]+$/, '')}”.`)),
    root,
    h('div', { class: 'actions stick' }, button('Got it', next, 'primary'), button('I know this already', known))));
  if (app.state.hear) listen.listen();
}

function wordStep(step) {
  const word = quran.byKey.get(step.key);
  const toArabic = step.ask === 'arabic';
  const result = feedback(next);
  const listen = listenButton([soundOf(word)], { compact: toArabic });
  const options = step.choices.map((key) => {
    const option = quran.byKey.get(key);
    return toArabic ? [arabic(option.ar), app.state.showSay && h('span', { class: 'say' }, option.say)] : option.meaning;
  });
  const answer = (right) => {
    if (!step.again || right) update({ progress: schedule.recordAnswer(app.state.progress, step.key, right, toDay()) });
    if (!right) {
      // Ask again a little later in this session.
      session.steps.splice(Math.min(session.steps.length, session.at + 3), 0, { ...step, choices: [...step.choices].reverse(), again: true });
    }
    result.say(toArabic && listen, right ? (word.count === 1 ? 'Yes. This word appears once in the Quran.' : `Yes. This word appears ${word.count.toLocaleString('en')} times in the Quran.`)
      : [arabic(word.ar), ` means “${word.meaning}”. You’ll see it again in a moment.`]);
    if (toArabic && app.state.hear) listen.listen();
  };
  show(bar(), h('main', { class: 'focus' }, h('div', { class: 'stage' },
    h('h1', { class: 'ask' }, toArabic ? 'Which word means this?' : 'What does this mean?'),
    toArabic ? h('p', { class: 'prompt' }, word.meaning) : [h('p', { lang: 'ar', class: 'word' }, word.ar), app.state.showSay && h('p', { class: 'say' }, word.say), listen]),
    choices(options, step.choices.indexOf(step.key), answer, toArabic ? 'arabic' : ''), result.box));
  if (!toArabic && app.state.hear) listen.listen();
}

// Verses that became fully known with today's words.
function finishedVerses(fresh) {
  const ids = new Set(fresh.map((key) => quran.byKey.get(key).id));
  const learned = (id) => app.state.progress.cards[quran.words[id].key]?.learned;
  const found = [];
  for (const [surah, verses] of session.surahs) {
    verses.forEach((words, i) => {
      if (words.some((w) => ids.has(w[3])) && words.every((w) => learned(w[3]))) found.push({ surah, verse: i + 1, words });
    });
  }
  return found.slice(0, 3);
}

function readStep({ fresh }) {
  const verses = finishedVerses(fresh);
  if (!verses.length) return next();
  return show(bar(), h('main', {},
    h('h1', {}, verses.length === 1 ? 'You know every word of this verse' : `You know every word of these ${verses.length} verses`),
    h('p', {}, 'Work out the meaning yourself. Tap any word to check it.'),
    verses.map(({ surah, verse, words }) => {
      const tiles = words.map((w) => {
        const reveal = h('button', { type: 'button', class: 'w met', 'aria-expanded': 'false', onclick: () => { reveal.classList.add('open'); reveal.setAttribute('aria-expanded', 'true'); } },
          arabic(w[0]), app.state.showSay && h('span', { class: 'say' }, w[1]), h('span', { class: 'm' }, w[2]));
        return reveal;
      });
      return h('section', { class: 'ayah' },
        h('h2', { class: 'quiet' }, `${quran.surahs[surah - 1].name}, verse ${verse}`),
        h('div', { class: 'words' }, tiles, star(verse),
          listenButton(words.map((_, i) => `${surah}:${verse}:${i + 1}`), { label: 'Listen to this verse', compact: true, words: tiles })));
    }),
    h('div', { class: 'actions' }, button('I’ve read it', next, 'primary'))));
}

function doneScreen() {
  const { plan, before } = session;
  const share = schedule.learnedShare(app.state.progress, quran);
  const comeback = plan.kind === 'comeback';
  const firstTime = app.state.progress.days.length === 1 && !app.state.reminded;
  session = null;
  history.replaceState(null, '', '#today');
  show(topBar('#today'), h('main', { class: 'today' },
    plan.fresh.length > 0 && folio(surahOf(plan.fresh[0]), plan.fresh, { gild: true }),
    h('div', { class: 'beside' }, h('h1', {}, plan.fresh.length ? `${plural(plan.fresh.length, 'new word')} learned` : comeback ? 'You’re back' : 'That counts'),
    plan.fresh.length > 0 && h('ul', { class: 'relatives' }, plan.fresh.map((key) => {
      const w = quran.byKey.get(key);
      return h('li', { class: 'learned' }, arabic(w.ar), h('span', {}, w.meaning));
    })),
    h('p', { style: 'margin-top:1rem' }, share > before
      ? `The words you know now make up ${percent(share)} of the Quran, up from ${percent(before)}.`
      : 'Today’s practice is saved. Your words will come back just before you’d forget them.'),
    firstTime && reminder('Want a reminder tomorrow?'),
    h('div', { class: 'actions reach' },
      comeback && button('Learn new words', () => startSession('full'), 'primary'),
      h('a', { class: comeback ? 'button' : 'button primary', href: '#today', onclick: () => dispatchEvent(new Event('hashchange')) }, 'Finish')))));
  if (firstTime) update({ reminded: true });
}
