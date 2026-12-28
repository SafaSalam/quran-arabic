import { app, quran, update } from '../app-state.js';
import { calendarFile, googleCalendarLink } from '../calendar.js';
import { addDays, toDay } from '../days.js';
import * as schedule from '../schedule.js';
import { habits, PER_DAY, readState } from '../store.js';
import { button, h, plural, show, topBar } from '../ui.js';

const radio = (name, checked, label, onchange) => h('label', {}, h('input', { type: 'radio', name, checked, onchange }), h('span', {}, label));
const group = (legend, ...options) => h('fieldset', {}, h('legend', {}, legend), h('div', { class: 'options' }, options));

export const habitName = () => habits[app.state.habit].label.replace(/^\w/, (c) => c.toLowerCase()).replace(' my ', ' your ');

export function habitFields() {
  const time = h('input', { type: 'time', id: 'time', required: true, value: app.state.time, onchange: () => time.value && update({ time: time.value }) });
  const field = group('When will you practise?', Object.entries(habits).map(([id, habit]) => radio('habit', app.state.habit === id, habit.label, () => {
    time.value = habit.time;
    update({ habit: id, time: habit.time });
  })));
  field.append(h('div', { class: 'time' }, h('label', { for: 'time' }, 'Around'), time));
  return field;
}

export const paceFields = () => group('How many new words a day?', PER_DAY.map((n) =>
  radio('pace', app.state.perDay === n, `${n} words, ${n === 5 ? '5' : n === 10 ? '9' : '13'} minutes`, () => update({ perDay: n }))));

export const sayFields = () => group('Can you read Arabic letters?',
  radio('say', app.state.showSay, 'Not well, show pronunciation', () => update({ showSay: true })),
  radio('say', !app.state.showSay, 'Yes, Arabic only', () => update({ showSay: false })));

export const hearFields = () => group('Play each word aloud?',
  radio('hear', !app.state.hear, 'Only when I tap Listen', () => update({ hear: false })),
  radio('hear', app.state.hear, 'Automatically', () => update({ hear: true })));

function download(name, type, text) {
  const link = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

export function reminder(title) {
  const event = () => {
    const now = new Date();
    const passed = now.toTimeString().slice(0, 5) >= app.state.time;
    return { day: addDays(toDay(now), passed ? 1 : 0), time: app.state.time, url: location.href.split('#')[0], id: Date.now() };
  };
  return h('section', {}, h('h2', {}, title),
    h('p', {}, `Adds a daily event to your calendar at ${app.state.time}. To change it later, delete the event and add it again.`),
    h('div', { class: 'actions', style: 'margin-top:1rem' },
      button('Add to phone calendar', () => download('daily-words.ics', 'text/calendar', calendarFile(event()))),
      button('Add to Google Calendar', () => window.open(googleCalendarLink(event()), '_blank', 'noopener'))));
}

export function settingsScreen() {
  const status = h('p', { role: 'status' });
  const restore = async (e) => {
    const [file] = e.target.files;
    if (!file) return;
    const text = await file.text();
    e.target.value = '';
    let restored = null;
    try { restored = readState(JSON.parse(text), quran); } catch { /* handled below */ }
    if (!restored) { status.textContent = 'That file isn’t an Ayah by Ayah backup. Choose the file you saved from this page.'; return; }
    if (!confirm(`Replace the progress on this device with the backup (${plural(schedule.learnedCount(restored.progress), 'word')} learned)?`)) return;
    update(restored);
    settingsScreen();
    document.querySelector('[role=status]').textContent = 'Backup restored.';
  };
  const link = (href, label) => h('a', { href }, label);
  show(topBar('#progress'), h('main', {},
    h('a', { href: '#progress', class: 'back' }, 'Progress'),
    h('h1', {}, 'Settings'), habitFields(), paceFields(), sayFields(), hearFields(), reminder('Daily reminder'),
    h('section', {}, h('h2', {}, 'Move your progress'),
      h('p', {}, 'Progress is kept on this device only. Save a backup to move it to another phone or browser.'),
      h('div', { class: 'actions', style: 'margin-top:1rem' },
        button('Save backup', () => download(`ayah-by-ayah-${toDay()}.json`, 'application/json', JSON.stringify(app.state))),
        h('label', { class: 'button file' }, 'Restore backup', h('input', { type: 'file', accept: '.json,application/json', onchange: restore }))),
      status),
    h('section', { class: 'sources' }, h('h2', {}, 'Where the content comes from'),
      h('p', {}, 'Quran text: ', link('https://tanzil.info', 'Tanzil'), '. Word meanings and grammar labels: ', link('https://corpus.quran.com', 'Quranic Arabic Corpus'),
        '. Recordings: ', link('https://huggingface.co/datasets/quranhive/quran_word_by_word_audio', 'QuranHive'), ' (CC BY 4.0)',
        '. Roots: ', link('https://github.com/kwanite/quran-roots-dictionary', 'Quran Roots Dictionary'), ', which was written with AI from classical dictionaries.'),
      h('p', {}, 'The grammar lessons and some short meanings were drafted with AI and still need checking by a scholar. For interpretation, use a trusted translation and tafsir.'))));
}
