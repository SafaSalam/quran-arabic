// Small helpers for building screens.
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
  app.replaceChildren(...content);
  scrollTo(0, 0);
  const heading = app.querySelector('h1');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

const TABS = [['#today', 'Today'], ['#quran', 'Words'], ['#grammar', 'Grammar'], ['#progress', 'Progress']];
export const topBar = (current) => h('nav', { class: 'bar', 'aria-label': 'Main' },
  TABS.map(([hash, label]) => h('a', { href: hash, 'aria-current': current === hash ? 'page' : null }, label)));

export const loadFailed = (retry) => h('div', { role: 'alert' },
  h('p', {}, 'This page needs a connection the first time you open it. Connect, then try again.'),
  h('div', { class: 'actions' }, button('Try again', retry)));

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
    h('div', { class: 'track', role: 'progressbar', 'aria-label': 'Session progress', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(done * 100) },
      h('div', { style: `width:${done * 100}%` })),
    button('Stop here', onStop, 'link'));
}
