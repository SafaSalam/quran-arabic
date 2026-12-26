import { addDays, toDay } from './days.js';
import * as schedule from './schedule.js';
import { buildSteps } from './exercises.js';
import { habits, load, readState, save } from './store.js';
import { calendarFile, googleCalendarLink } from './calendar.js';

const app = document.getElementById('app');
const course = await fetch('data/course.json').then((r) => {
  if (!r.ok) throw new Error(r.status);
  return r.json();
}).catch(() => null);
if (!course) {
  app.textContent = 'The verses could not be loaded. Check your connection, then reload the page.';
  throw new Error('course data missing');
}

let state = load(course);
let session = null;
let canSave = true;

function update(changes) {
  state = { ...state, ...changes };
  canSave = save(state);
}

// ---- building elements ----

function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === false || value === null) continue;
    if (name.startsWith('on')) element.addEventListener(name.slice(2), value);
    else element.setAttribute(name, value === true ? '' : value);
  }
  element.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return element;
}

const button = (label, onclick, kind = '') => h('button', { type: 'button', class: kind, onclick }, label);
const arabic = (text, props = {}) => h('span', { lang: 'ar', ...props }, text);
const isLearned = (key) => state.progress.cards[key]?.learned;
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const percent = (share) => `${(share * 100).toFixed(1).replace(/\.0$/, '')}%`;
const habitName = () => habits[state.habit].label.replace(/^\w/, (c) => c.toLowerCase());
const verseOf = (lesson) => course.verses.find((v) => v.id === lesson.verse);
const verseName = (verse) => `${verse.surah}, verse ${verse.id.split(':')[1]}`;

function show(...content) {
  app.replaceChildren(...content);
  scrollTo(0, 0);
  const heading = app.querySelector('h1');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function topBar(current) {
  const link = (hash, label) => h('a', { href: hash, 'aria-current': current === hash ? 'page' : null }, label);
  return h('nav', { class: 'bar', 'aria-label': 'Main' },
    h('span', { class: 'name' }, 'Ayah by Ayah'), link('#today', 'Today'), link('#progress', 'Progress'), link('#settings', 'Settings'));
}

function verseText(verse, props = {}) {
  const number = Number(verse.id.split(':')[1]).toLocaleString('ar-EG');
  return h('p', { lang: 'ar', class: 'verse', ...props },
    verse.words.flatMap((w, i) => [h('span', { class: isLearned(w.key) ? 'learned' : null }, w.ar), i < verse.words.length - 1 ? ' ' : '\u00a0']),
    h('span', { class: 'end', 'aria-hidden': 'true' }, `\u06dd${number}`));
}

// ---- setup and settings ----

function habitFields() {
  const time = h('input', { type: 'time', id: 'time', required: true, value: state.time, onchange: () => time.value && update({ time: time.value }) });
  const radios = Object.entries(habits).map(([id, habit]) => h('label', {},
    h('input', { type: 'radio', name: 'habit', value: id, checked: state.habit === id, onchange: () => {
      time.value = habit.time;
      update({ habit: id, time: habit.time });
    } }), h('span', {}, habit.label)));
  return h('fieldset', {}, h('legend', {}, 'When will you practise?'),
    h('div', { class: 'options' }, radios),
    h('div', { class: 'time' }, h('label', { for: 'time' }, 'Around'), time));
}

function sayFields() {
  const option = (value, label) => h('label', {},
    h('input', { type: 'radio', name: 'say', checked: state.showSay === value, onchange: () => update({ showSay: value }) }),
    h('span', {}, label));
  return h('fieldset', {}, h('legend', {}, 'Can you read Arabic letters?'),
    h('div', { class: 'options' }, option(true, 'Not well, show pronunciation'), option(false, 'Yes, Arabic only')));
}

function setupScreen() {
  if (!state.habit) update({ habit: 'fajr', time: habits.fajr.time });
  show(h('main', {},
    verseText(course.verses[0]),
    h('h1', {}, 'Understand the Quran, one verse at a time'),
    h('p', { style: 'margin-top:.75rem' }, 'About five minutes a day, or two when you’re busy. If you miss a day, you pick up where you left off.'),
    habitFields(),
    h('p', { class: 'quiet', style: 'margin-top:.75rem' }, 'It’s easier to keep going when it follows something you already do.'),
    sayFields(),
    h('div', { class: 'actions' }, button('Start with the first verse', () => startSession('full'), 'primary'))));
}

function download(name, type, text) {
  const link = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

function reminderButtons() {
  const event = () => {
    const now = new Date();
    const passed = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}` >= state.time;
    return { day: addDays(toDay(now), passed ? 1 : 0), time: state.time, url: location.href.split('#')[0], id: Date.now() };
  };
  return h('div', { class: 'actions', style: 'margin-top:1rem' },
    button('Add to phone calendar', () => download('daily-verse.ics', 'text/calendar', calendarFile(event()))),
    button('Add to Google Calendar', () => window.open(googleCalendarLink(event()), '_blank', 'noopener')));
}

function settingsScreen() {
  const status = h('p', { role: 'status' });
  const restore = async (e) => {
    const [file] = e.target.files;
    if (!file) return;
    const text = await file.text();
    e.target.value = '';
    let restored = null;
    try { restored = readState(JSON.parse(text), course); } catch { /* handled below */ }
    if (!restored) { status.textContent = 'That file isn’t an Ayah by Ayah backup. Choose the file you saved from this page.'; return; }
    const words = schedule.learnedCount(restored.progress);
    if (!confirm(`Replace the progress on this device with the backup (${plural(words, 'word')} learned)?`)) return;
    update(restored);
    settingsScreen();
    app.querySelector('[role=status]').textContent = 'Backup restored.';
  };
  show(topBar('#settings'), h('main', {},
    h('h1', {}, 'Settings'), habitFields(), sayFields(),
    h('section', {}, h('h2', {}, 'Daily reminder'),
      h('p', {}, 'Adds a repeating event to your calendar at the time above. To change it later, delete the event and add it again.'), reminderButtons()),
    h('section', {}, h('h2', {}, 'Your progress'),
      h('p', {}, 'Progress is kept on this device only. Save a backup to move it to another phone or browser.'),
      h('div', { class: 'actions', style: 'margin-top:1rem' },
        button('Save backup', () => download(`ayah-by-ayah-${toDay()}.json`, 'application/json', JSON.stringify(state))),
        h('label', { class: 'button file' }, 'Restore backup', h('input', { type: 'file', accept: '.json,application/json', onchange: restore }))),
      status),
    h('section', { class: 'sources' }, h('h2', {}, 'About the text'),
      h('p', {}, 'Verse text is from the ', h('a', { href: 'https://quranenc.com' }, 'Noble Quran Encyclopedia'),
        '. Word counts are from the ', h('a', { href: 'https://corpus.quran.com' }, 'Quranic Arabic Corpus'),
        '. Word meanings, verse meanings and notes were drafted with AI and still need checking by a scholar. For interpretation, use a trusted translation and tafsir.'))));
}

// ---- today ----

function todayScreen() {
  const today = toDay();
  const { progress } = state;
  if (!state.habit || (!Object.keys(progress.cards).length && !progress.nextLesson)) return setupScreen();

  const plan = schedule.planSession(progress, course.lessons.length, today);
  const next = course.lessons[progress.nextLesson];
  const doneToday = progress.finishedDay === today;
  const last = course.lessons[Math.max(0, progress.nextLesson - 1)];
  const verse = verseOf(doneToday || !next ? last : next);

  let title;
  let text;
  let actions;
  if (plan.kind === 'comeback') {
    title = 'Welcome back';
    text = `You’ve learned ${plural(schedule.learnedCount(progress), 'word')}, and they still count. Start with ${plan.reviews.length === 1 ? 'one' : 'a few'} you knew well.`;
    actions = [button('Ease back in, 1 minute', () => startSession('full'), 'primary')];
  } else if (doneToday) {
    title = 'Done for today';
    text = next ? `Next is ${verseName(verseOf(next))}, ${habitName().replace(' my ', ' your ')} tomorrow.` : 'You’ve finished every verse here. Come back tomorrow to keep them fresh.';
    actions = [button(next ? 'Do another verse' : 'Practise again', () => startSession('full'))];
  } else {
    title = next ? verseName(verse) : 'Keep your verses fresh';
    text = !next ? 'You’ve finished every verse here. A short review keeps the words with you.'
      : next.fresh.length ? `${plural(next.fresh.length, 'new word')} today. Gold words are ones you already know.` : 'You already know every word in this verse.';
    actions = [button(next ? 'Start, about 5 minutes' : 'Review, about 2 minutes', () => startSession('full'), 'primary')];
    if (next) actions.push(button('Just 2 minutes today', () => startSession('short')));
  }

  const monthDays = schedule.daysInMonth(progress, today).length;
  show(topBar('#today'), h('main', {},
    h('h1', {}, title), verseText(verse), h('p', {}, text),
    h('div', { class: 'actions' }, actions),
    h('p', { class: 'quiet', style: 'margin-top:auto;padding-top:2.5rem' },
      `You know the words behind ${percent(schedule.learnedShare(progress, course))} of the Quran. `,
      monthDays ? `You’ve practised ${plural(monthDays, 'day')} this month.` : ''),
    canSave ? null : h('p', { role: 'alert' }, 'This browser isn’t saving your progress. Open the page in a normal, non-private window.')));
}

// ---- session ----

function startSession(size) {
  const plan = schedule.planSession(state.progress, course.lessons.length, toDay(), size);
  const steps = buildSteps(course, state.progress, plan);
  session = { plan, steps, at: 0, before: schedule.learnedShare(state.progress, course) };
  navigator.storage?.persist?.().catch(() => {});
  if (location.hash !== '#session') history.pushState(null, '', '#session');
  sessionScreen();
}

function nextStep() {
  session.at += 1;
  if (session.at < session.steps.length) sessionScreen();
  else {
    update({ progress: schedule.finishSession(state.progress, session.plan, toDay()) });
    doneScreen();
  }
}

function sessionBar() {
  const done = session.at / session.steps.length;
  return h('div', { class: 'bar' },
    h('div', { class: 'track', role: 'progressbar', 'aria-label': 'Session progress', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(done * 100) },
      h('div', { style: `width:${done * 100}%` })),
    button('Stop here', () => { session = null; location.hash = '#today'; }, 'link'));
}

function sessionScreen() {
  const step = session.steps[session.at];
  ({ verse: verseStep, word: wordStep, order: orderStep })[step.type](step);
}

function verseStep(step) {
  const lesson = course.lessons[step.lesson];
  const verse = verseOf(lesson);
  const inPart = (i) => i >= lesson.from && i < lesson.to;
  show(sessionBar(), h('main', {},
    h('h1', {}, verseName(verse)),
    h('p', { class: 'quiet' }, lesson.fresh.length ? 'Read each word with its meaning, right to left.' : 'Every word here is one you’ve met. See if you can read it before looking at the meanings.'),
    h('ul', { class: 'gloss' }, verse.words.map((w, i) =>
      h('li', { class: [isLearned(w.key) && 'learned', !inPart(i) && 'elsewhere'].filter(Boolean).join(' ') || null },
        arabic(w.ar), state.showSay && h('span', { class: 'say' }, w.say), h('span', { lang: 'en' }, w.meaning)))),
    h('p', { class: 'meaning' }, `${lesson.from > 0 ? '… ' : ''}${lesson.meaning.join(' ')}`),
    h('p', { class: 'note' }, lesson.note),
    h('div', { class: 'actions' }, button('I’ve read it', nextStep, 'primary'))));
}

function feedback() {
  const box = h('div', { class: 'feedback', 'aria-live': 'polite' });
  return { box, say(text) {
    const next = button('Continue', nextStep, 'primary');
    box.replaceChildren(h('p', {}, text), next);
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  } };
}

function wordStep(step) {
  const word = course.words[step.key];
  const toArabic = step.ask === 'arabic';
  const result = feedback();
  const buttons = step.choices.map((key) => {
    const option = course.words[key];
    return button(toArabic ? [arabic(option.ar), state.showSay && h('span', { class: 'say' }, option.say)] : option.meaning, () => choose(key));
  });

  function choose(key) {
    const right = key === step.key;
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (step.choices[i] === step.key) b.classList.add('right');
      else if (step.choices[i] === key) b.classList.add('wrong');
    });
    if (!step.again || right) update({ progress: schedule.recordAnswer(state.progress, step.key, right, toDay()) });
    if (!right) {
      // Ask again a little later in this session.
      const at = Math.min(session.steps.length, session.at + 3);
      session.steps.splice(at, 0, { ...step, choices: [...step.choices].reverse(), again: true });
    }
    result.say(right ? `Yes. It appears ${word.count === 1 ? 'once' : `${word.count.toLocaleString('en')} times`} in the Quran.`
      : `${word.say} means “${word.meaning}”. You’ll see it again in a moment.`);
  }

  show(sessionBar(), h('main', {},
    h('h1', {}, toArabic ? 'Which word means this?' : 'What does this mean?'),
    toArabic ? h('p', { class: 'prompt' }, word.meaning) : [h('p', { lang: 'ar', class: 'word' }, word.ar), state.showSay && h('p', { class: 'say' }, word.say)],
    h('div', { class: `choices${toArabic ? ' arabic' : ''}` }, buttons), result.box));
}

function orderStep(step) {
  const lesson = course.lessons[step.lesson];
  const verse = verseOf(lesson);
  const picked = [];
  const answer = h('div', { class: 'answer', role: 'group', 'aria-label': 'Your meaning so far' });
  const pieces = h('div', { class: 'pieces', role: 'group', 'aria-label': 'Pieces to choose from' });
  const result = feedback();

  function draw(focusLast = false) {
    answer.replaceChildren(...picked.map((i, place) => button(step.pieces[i], () => { picked.splice(place, 1); draw(true); })));
    pieces.replaceChildren(...step.pieces.map((text, i) => (picked.includes(i) ? null : button(text, () => { picked.push(i); draw(true); }))).filter(Boolean));
    if (picked.length === step.pieces.length) return check();
    if (focusLast) pieces.querySelector('button')?.focus({ preventScroll: true });
  }
  function check() {
    const right = picked.every((i, place) => step.pieces[i] === lesson.meaning[place]);
    answer.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    result.say(right ? 'That’s the verse, and you worked it out.' : `The order is: “${lesson.meaning.join(' ')}”.`);
  }
  draw();
  show(sessionBar(), h('main', {},
    h('h1', {}, 'Put the meaning in order'),
    h('p', { lang: 'ar', class: 'verse' }, verse.words.slice(lesson.from, lesson.to).map((w) => w.ar).join(' ')),
    answer, pieces, result.box));
}

function doneScreen() {
  const { plan, before } = session;
  const share = schedule.learnedShare(state.progress, course);
  const verse = plan.lesson === null ? null : verseOf(course.lessons[plan.lesson]);
  const title = verse ? 'You understand this verse' : plan.kind === 'comeback' ? 'You’re back' : 'That counts';
  const firstTime = state.progress.nextLesson === 1 && plan.lesson === 0;
  const verseIsWhole = !verse || course.lessons[plan.lesson].to === verse.words.length;
  session = null;
  history.replaceState(null, '', '#today');
  show(topBar('#today'), h('main', {},
    h('h1', {}, verseIsWhole ? title : 'You understand half this verse'),
    verse && verseText(verse, { class: 'verse gild' }),
    h('p', { style: 'margin-top:.75rem' }, share > before
      ? `You now know the words behind ${percent(share)} of the Quran, up from ${percent(before)}.`
      : 'Today’s practice is saved. Your words will come back just before you’d forget them.'),
    firstTime
      ? h('section', {}, h('h2', {}, 'Want a reminder tomorrow?'),
        h('p', {}, `Add a daily event to your calendar, ${habitName().replace(' my ', ' your ')}, at ${state.time}.`), reminderButtons())
      : null,
    h('div', { class: 'actions' },
      plan.kind === 'comeback' ? button('Go on to a verse', () => startSession('full'), 'primary') : null,
      button('Finish', todayScreen, plan.kind === 'comeback' ? '' : 'primary'))));
}

// ---- progress ----

function monthGrid(today) {
  const [year, month] = today.split('-').map(Number);
  const done = new Set(schedule.daysInMonth(state.progress, today));
  return h('ol', { class: 'month' }, Array.from({ length: new Date(year, month, 0).getDate() }, (_, i) => {
    const day = `${today.slice(0, 8)}${String(i + 1).padStart(2, '0')}`;
    return h('li', { class: [done.has(day) && 'done', day === today && 'today'].filter(Boolean).join(' ') || null,
      'aria-label': done.has(day) ? `${i + 1}, practised` : null }, String(i + 1));
  }));
}

function progressScreen() {
  const today = toDay();
  const count = schedule.daysInMonth(state.progress, today).length;
  const words = schedule.learnedCount(state.progress);
  const names = [...new Set(course.verses.map((v) => v.surah))];
  show(topBar('#progress'), h('main', {},
    h('h1', { class: 'share' }, percent(schedule.learnedShare(state.progress, course))),
    h('p', {}, `of the words in the Quran are ones you’ve learned, in some form. That comes from ${plural(words, 'word')}, because common words repeat so often.`),
    h('section', {}, h('h2', {}, count ? `${plural(count, 'day')} this month` : 'This month'), monthGrid(today)),
    names.map((name) => h('section', {}, h('h2', {}, name),
      h('p', { lang: 'ar', class: 'page' }, course.verses.filter((v) => v.surah === name).flatMap((v) => [
        ...v.words.flatMap((w) => [h('span', { class: isLearned(w.key) ? 'learned' : null }, w.ar), ' ']),
        h('span', { class: 'end', 'aria-hidden': 'true' }, `\u06dd${Number(v.id.split(':')[1]).toLocaleString('ar-EG')} `)]))))));
}

// ---- moving between screens ----

function route() {
  if (location.hash === '#session' && session) return sessionScreen();
  session = null;
  if (location.hash === '#progress') return progressScreen();
  if (location.hash === '#settings') return settingsScreen();
  return todayScreen();
}

let shownDay = toDay();
addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => {
  // A phone can keep the page open overnight.
  if (document.visibilityState === 'visible' && toDay() !== shownDay && !session) route();
  shownDay = toDay();
});
route();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
