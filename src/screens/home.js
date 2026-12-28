import { app, quran, update } from '../app-state.js';
import { toDay } from '../days.js';
import { folio } from '../folio.js';
import { loadGrammar, place } from '../quran.js';
import * as schedule from '../schedule.js';
import { habits } from '../store.js';
import { button, h, meter, percent, plural, show, topBar } from '../ui.js';
import { nextGrammar } from './grammar.js';
import { startSession } from './session.js';
import { habitFields, habitName, paceFields, sayFields } from './settings.js';

function setupScreen() {
  if (!app.state.habit) update({ habit: 'fajr', time: habits.fajr.time });
  show(h('main', { class: 'today setup' },
    folio(1, schedule.nextWords(app.state.progress, quran.words, 5)),
    h('div', { class: 'beside' }, h('h1', {}, 'Learn the words of the Quran, starting from Al-Fatihah'),
    h('p', {}, `A few new words a day, in the order the Quran uses them. The same words keep coming back, so each page gets easier. If you miss a day, nothing is lost.`),
    habitFields(), paceFields(), sayFields(),
    h('div', { class: 'actions' }, button('Learn my first words', () => startSession('full'), 'primary'),
      h('a', { class: 'button', href: '#quran/1' }, 'Look through the words first')))));
}

export function todayScreen() {
  const today = toDay();
  const { progress, perDay } = app.state;
  if (!app.state.habit || !Object.keys(progress.cards).length) return setupScreen();

  const plan = schedule.planSession(progress, quran.words, today, { perDay });
  const upcoming = schedule.nextWords(progress, quran.words, perDay).map((key) => quran.byKey.get(key));
  const done = progress.finishedDay === today;
  const minutes = Math.max(1, Math.round(plan.fresh.length * 0.8 + plan.reviews.length * 0.15));
  let title;
  let text;
  let actions;
  if (plan.kind === 'comeback') {
    title = 'Welcome back';
    text = `You’ve learned ${plural(schedule.learnedCount(progress), 'word')}, and they still count. Start with ${plan.reviews.length === 1 ? 'one' : 'a few'} you knew well.`;
    actions = [button('Ease back in, 1 minute', () => startSession('full'), 'primary')];
  } else if (done) {
    title = 'Done for today';
    text = upcoming.length ? `These are next, ${habitName()} tomorrow. They’re from ${place(quran, upcoming[0].at)}.` : 'You’ve met every word in the Quran. Come back tomorrow to keep them fresh.';
    actions = [button(upcoming.length ? 'Learn more now' : 'Practise again', () => startSession('full'))];
  } else {
    title = upcoming.length ? 'Today’s words' : 'Keep your words fresh';
    text = [upcoming.length > 0 && `${plural(upcoming.length, 'new word')} from ${place(quran, upcoming[0].at)}`, plan.reviews.length > 0 && `${plan.reviews.length} to review`].filter(Boolean).join(', and ') + '.';
    actions = [button(`Start, ${plural(minutes, 'minute')}`, () => startSession('full'), 'primary'), button('Just 2 minutes', () => startSession('short'))];
  }
  const surah = upcoming.length ? Number(upcoming[0].at.split(':')[0]) : 1;
  const share = schedule.learnedShare(progress, quran);
  const monthDays = schedule.daysInMonth(progress, today).length;
  const grammar = h('div', {});
  loadGrammar().then((parts) => {
    const lessons = parts.flatMap((part) => part.lessons);
    const i = nextGrammar(lessons);
    if (i >= 0) grammar.replaceChildren(h('a', { class: 'grammar-next', href: `#grammar/${i + 1}` }, h('span', { class: 'quiet' }, 'Next grammar lesson'), h('span', {}, lessons[i].title)));
  }).catch(() => {});

  return show(topBar('#today'), h('main', { class: 'today' },
    folio(surah, upcoming.map((w) => w.key)),
    h('div', { class: 'beside' }, h('h1', {}, title),
    h('p', {}, text),
    h('div', { class: 'actions reach' }, actions), grammar,
    h('div', { class: 'foot' }, meter(share, 'Share of the Quran’s words you know'), h('p', { class: 'quiet' }, `The words you know make up ${percent(share)} of the Quran. `,
      monthDays > 0 && `You’ve practised ${plural(monthDays, 'day')} this month.`)),
    !app.canSave && h('p', { role: 'alert' }, 'This browser isn’t saving your progress. Open the page in a normal, non-private window.'))));
}

function monthGrid(today) {
  const [year, month] = today.split('-').map(Number);
  const done = new Set(schedule.daysInMonth(app.state.progress, today));
  return h('ol', { class: 'month' }, Array.from({ length: new Date(year, month, 0).getDate() }, (_, i) => {
    const day = `${today.slice(0, 8)}${String(i + 1).padStart(2, '0')}`;
    return h('li', { class: [done.has(day) && 'done', day === today && 'today'].filter(Boolean).join(' '),
      'aria-label': done.has(day) ? `${i + 1}, practised` : null }, String(i + 1));
  }));
}

export function progressScreen() {
  const today = toDay();
  const { progress } = app.state;
  const count = schedule.daysInMonth(progress, today).length;
  const words = schedule.learnedCount(progress);
  const upcoming = schedule.nextWords(progress, quran.words, 1)[0];
  const surah = upcoming ? Number(quran.byKey.get(upcoming).at.split(':')[0]) : 114;
  show(topBar('#progress'), h('main', { class: 'today' },
    folio(surah, upcoming ? [upcoming] : []),
    h('div', { class: 'beside' }, h('h1', { class: 'share' }, percent(schedule.learnedShare(progress, quran))),
    h('p', {}, `of the words written in the Quran are ones you’ve learned, in some form. You know ${words.toLocaleString('en')} of its ${quran.words.length.toLocaleString('en')} different words.`),
    meter(schedule.learnedShare(progress, quran), 'Share of the Quran’s words you know'),
    h('section', {}, h('h2', {}, count ? `${plural(count, 'day')} this month` : 'This month'), monthGrid(today)),
    h('div', { class: 'actions' }, h('a', { class: 'button', href: '#settings' }, 'Settings, reminders and backup')))));
}
