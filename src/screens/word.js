// The panel that opens when a word is tapped, and the word's root.
import { app, cardOf, isLearned, quran, update } from '../app-state.js';
import { toDay } from '../days.js';
import { stop } from '../audio.js';
import { loadRoots, place, soundOf } from '../quran.js';
import * as schedule from '../schedule.js';
import { arabic, button, h, listenButton, plural } from '../ui.js';

const spaced = (root) => [...root].join(' ');
const RELATIVES = 10;

export async function rootDetails(word) {
  if (!word.root) return h('p', { class: 'quiet' }, 'This word has no root. Most small words don’t.');
  const { roots } = await loadRoots();
  const relatives = quran.byRoot.get(word.root).filter((w) => w !== word).sort((a, b) => b.count - a.count);
  return h('div', { class: 'root' },
    h('p', {}, arabic(spaced(word.root), { class: 'letters' }), ' ', roots[word.root] ?? 'The meaning of this root isn’t listed.'),
    relatives.length > 0 && h('h3', {}, 'Other words from this root'),
    relatives.length > 0 && h('ul', { class: 'relatives' }, relatives.slice(0, RELATIVES).map((w) =>
      h('li', { class: isLearned(w.key) && 'learned' }, arabic(w.ar), h('span', {}, w.meaning)))),
    relatives.length > RELATIVES && h('p', { class: 'quiet' }, `And ${relatives.length - RELATIVES} more.`));
}

// here: { at, ar, say, meaning, grammar } when opened from a verse
export async function openWord(word, here = null) {
  const root = h('div', {}, h('p', { class: 'quiet' }, 'Loading the root…'));
  const status = h('p', { role: 'status', class: 'quiet' });
  const actions = h('div', { class: 'actions' });
  const dialog = h('dialog', { 'aria-label': `${word.say}: ${word.meaning}`, onclose: () => { stop(); dialog.remove(); }, onclick: (e) => e.target === dialog && dialog.close() },
    h('div', { class: 'panel' },
      h('p', { lang: 'ar', class: 'word' }, here?.ar ?? word.ar),
      app.state.showSay && h('p', { class: 'say' }, here?.say ?? word.say),
      listenButton([here?.at ?? soundOf(word)]),
      here && h('dl', {},
        h('div', {}, h('dt', {}, 'In this verse'), h('dd', {}, here.meaning)),
        h('div', {}, h('dt', {}, 'Form'), h('dd', {}, here.grammar))),
      h('dl', {}, h('div', {}, h('dt', {}, 'Basic word'), h('dd', {}, arabic(word.ar), ` ${word.meaning}`)),
        h('div', {}, h('dt', {}, 'In the Quran'), h('dd', {}, `${plural(word.count, 'time')}, first in ${place(quran, word.at)}`))),
      h('h2', {}, 'Root'), root, status, actions,
      button('Close', () => dialog.close(), 'primary')));

  const drawActions = () => actions.replaceChildren(...(isLearned(word.key) ? [] : [button('I know this word', () => {
    update({ progress: schedule.markKnown(app.state.progress, word.key, toDay()) });
    status.textContent = 'Marked as known. It will come back for a check in a couple of weeks.';
    drawActions();
  })]));
  drawActions();
  if (cardOf(word.key) && isLearned(word.key)) status.textContent = 'You’ve learned this word.';
  document.body.append(dialog);
  dialog.showModal();

  try {
    const { definitions } = await loadRoots();
    root.replaceChildren(await rootDetails(word));
    const more = definitions[word.id];
    if (more) root.before(h('div', { class: 'fuller' }, more.map((line) => h('p', {}, line))));
    const heading = dialog.querySelector('h2');
    if (more) heading.parentNode.insertBefore(dialog.querySelector('.fuller'), heading);
  } catch {
    root.replaceChildren(h('p', {}, 'The root couldn’t be loaded. Connect, then open the word again.'));
  }
}
