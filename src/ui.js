// Small helpers for building screens.
import { play, stop } from './audio.js';

const app = document.getElementById('app');

export function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === false || value === null || value === '') continue;
    if (name.startsWith('on')) element.addEventListener(name.slice(2), value);
    else element.setAttribute(name, value === true ? '' : value);
  }
  element.append(...children.flat(2).filter((child) => child !== null && child !== undefined && child !== false));
  return element;
}

export const button = (label, onclick, kind = '') => h('button', { type: 'button', class: kind, onclick }, label);
export const arabic = (text, props = {}) => h('span', { lang: 'ar', ...props }, text);
export const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
export const percent = (share) => `${(share * 100).toFixed(1).replace(/\.0$/, '')}%`;

export function show(...content) {
  stop();
  app.replaceChildren(...content);
  scrollTo(0, 0);
  const heading = app.querySelector('h1');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

// The eight-pointed star that marks verses in many printed Qurans.
export const star = (number) => h('span', { class: 'star', 'aria-hidden': 'true' }, h('span', {}, String(number)));

export const meter = (share, label) => h('div', { class: 'track', role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(share * 100) },
  h('div', { style: `width:${share * 100}%` }));

const TABS = [
  ['#today', 'Today', '<circle cx="12" cy="12" r="4"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4"/>'],
  ['#quran', 'Words', '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.500V5C17 4.5 14 5 12 6.500Zm0 0v13"/>'],
  ['#grammar', 'Grammar', '<path d="M12 21v-9m0 0C12 8 9 6 5 6c0 4 3 6 7 6Zm0 2c0-4 3-6 7-6 0 4-3 6-7 6Z"/>'],
  ['#progress', 'Progress', '<path d="M5 20v-6m7 6V9m7 11V4"/>'],
];
function icon(paths) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = paths;
  return svg;
}
export const topBar = (current) => h('nav', { class: 'menu', 'aria-label': 'Main' },
  TABS.map(([hash, label, paths]) => h('a', { href: hash, 'aria-current': current === hash ? 'page' : null }, icon(paths), h('span', {}, label))));

export const loadFailed = (retry) => h('div', { role: 'alert' },
  h('p', {}, 'This page needs a connection the first time you open it. Connect, then try again.'),
  h('div', { class: 'actions' }, button('Try again', retry)));

const SPEAKER = '<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4H4Zm11.5-.5c1.6 1.7 1.6 4.3 0 6m2.5-8.5c3 3.1 3 7.9 0 11"/>';
const STOP = '<path d="M7 7h10v10H7z"/>';

// Plays the words at these places, and turns into a stop button meanwhile.
// words: the elements to light up as each one is heard.
export function listenButton(places, { label = 'Listen', compact = false, words = [] } = {}) {
  let playing = false;
  const light = (i) => words.forEach((element, j) => element.classList.toggle('heard', i === j));
  const draw = (text = label) => {
    element.replaceChildren(icon(playing ? STOP : SPEAKER), h('span', { class: compact && text === label && 'sr-only' }, playing && !compact ? 'Stop' : text));
  };
  const listen = async (event) => {
    if (playing) return stop();
    playing = true;
    draw();
    let failed = false;
    // A browser may refuse sound that no tap asked for. That needs no message.
    try { await play(places, { onWord: light, tapped: event !== null }); } catch (error) { failed = event !== null || error.name !== 'NotAllowedError'; }
    playing = false;
    light(-1);
    return draw(failed ? 'No sound. Check your connection.' : label);
  };
  const element = h('button', { type: 'button', class: compact ? 'listen compact' : 'listen', onclick: listen });
  element.listen = () => listen(null);
  draw();
  return element;
}

// The bottom of a question: says how it went, then moves on.
export function feedback(onNext) {
  const box = h('div', { class: 'feedback', 'aria-live': 'polite' });
  return { box, say(...content) {
    const next = button('Continue', onNext, 'primary');
    box.replaceChildren(h('p', {}, content), next);
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  } };
}

// A set of answers of which one is right. onAnswer(right) runs once.
export function choices(options, rightIndex, onAnswer, kind = '') {
  const buttons = options.map((label, i) => button(label, () => {
    buttons.forEach((b, j) => {
      b.disabled = true;
      if (j === rightIndex) b.classList.add('right');
      else if (j === i) b.classList.add('wrong');
    });
    onAnswer(i === rightIndex);
  }));
  return h('div', { class: `choices ${kind}`.trim() }, buttons);
}

export function sessionBar(done, onStop) {
  return h('div', { class: 'bar' },
    meter(done, 'Session progress'),
    button('Stop here', onStop, 'link'));
}
