// Every word of the Quran, verse by verse. Words met earlier in the Quran are
// gold and their meaning stays hidden until it is asked for.
import { app, isLearned, quran, update } from '../app-state.js';
import { isFirst, loadRoots, loadSurah } from '../quran.js';
import { arabic, button, h, listenButton, loadFailed, plural, show, star, topBar } from '../ui.js';
import { openWord } from './word.js';

const CHUNK = 15;
// Enough of a root's meaning for a list. The full text is in the word's panel.
const firstIdea = (text = '') => text.split(/; |(?<=\.) /)[0].replace(/[.;]*$/, '.');

export function surahListScreen() {
  const results = h('ul', { class: 'found' });
  const plainArabic = (text) => text.normalize('NFKD').replace(/[^\u0621-\u064A\u0671]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي');
  const plainLatin = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036fʿʾ'-]/g, '');
  const known = quran.surahs.map(() => [0, 0]);
  for (const word of quran.words) {
    const count = known[Number(word.at.split(':')[0]) - 1];
    count[1] += 1;
    if (isLearned(word.key)) count[0] += 1;
  }
  const progress = ([learned, all]) => {
    if (all === 0) return 'All repeats';
    if (learned === 0) return plural(all, 'new word');
    return learned === all ? `All ${all.toLocaleString('en')} learned` : `${learned.toLocaleString('en')} of ${all.toLocaleString('en')} new words learned`;
  };
  const list = h('ol', { class: 'surahs' }, quran.surahs.map((s, i) => h('li', { class: known[i][1] > 0 && known[i][0] === known[i][1] && 'learned' },
    h('a', { href: `#quran/${s.id}`, style: `--known:${known[i][1] ? (known[i][0] / known[i][1]) * 100 : 0}%` }, star(s.id),
      h('span', {}, s.name, h('span', { class: 'quiet' }, progress(known[i]))), arabic(s.ar)))));
  const search = (event) => {
    const text = event.target.value.trim();
    list.hidden = Boolean(text);
    if (!text) return results.replaceChildren();
    const inArabic = plainArabic(text);
    const inLatin = plainLatin(text);
    const score = (w) => {
      if (inArabic) return plainArabic(w.ar).includes(inArabic) || plainArabic(w.key).includes(inArabic) || w.root === inArabic ? 1 : 0;
      const meaning = plainLatin(w.meaning).replace(/^to /, '');
      if (meaning === inLatin) return 3;
      if (new RegExp(`(^|[^a-z])${inLatin.replace(/[^a-z ]/g, '')}`).test(meaning)) return 2;
      return plainLatin(w.say).includes(inLatin) ? 1 : 0;
    };
    const found = quran.words.map((w) => [score(w), w]).filter(([s]) => s).sort((a, b) => b[0] - a[0] || b[1].count - a[1].count).slice(0, 30);
    return results.replaceChildren(...(found.length ? found.map(([, w]) => h('li', {}, h('button', { type: 'button', onclick: () => openWord(w) },
      arabic(w.ar), h('span', {}, w.meaning), h('span', { class: 'quiet' }, plural(w.count, 'time')))))
      : [h('li', {}, 'No word matches. Try an English meaning, like “mercy”.')]));
  };
  show(topBar('#quran'), h('main', { class: 'wide' },
    h('h1', {}, 'Every word of the Quran'),
    h('p', {}, `${quran.totalWords.toLocaleString('en')} words are written in the Quran, but only ${quran.words.length.toLocaleString('en')} are different. Start at Al-Fatihah and the new words get fewer as you go.`),
    h('label', { class: 'search' }, h('span', {}, 'Find a word'), h('input', { type: 'search', autocomplete: 'off', oninput: search })),
    results, list));
}

export async function surahScreen(id, view = 'verses') {
  const surah = quran.surahs[id - 1];
  // #quran/2/150 opens at a verse.
  const verseWanted = Number(view) || 1;
  if (Number(view)) view = 'verses';
  if (!surah) return surahListScreen();
  const stay = location.hash;
  let verses;
  let roots;
  try { [verses, { roots }] = await Promise.all([loadSurah(id), loadRoots()]); } catch {
    if (location.hash === stay) show(topBar('#quran'), h('main', {}, h('h1', {}, surah.name), loadFailed(() => surahScreen(id, view))));
    return undefined;
  }
  if (location.hash !== stay) return undefined;

  const fresh = [];
  verses.forEach((verse, v) => verse.forEach((w, i) => { if (isFirst(quran, w[3], `${id}:${v + 1}:${i + 1}`)) fresh.push([w, v + 1]); }));
  const total = verses.reduce((sum, verse) => sum + verse.length, 0);
  const body = h('div', {});
  const tab = (name, label) => h('a', { href: `#quran/${id}${name === 'verses' ? '' : '/new'}`, 'aria-current': view === name ? 'page' : null }, label);

  show(topBar('#quran'), h('main', { class: 'wide' },
    h('a', { href: '#quran', class: 'back' }, 'All surahs'),
    h('header', { class: 'surah-title' }, h('h1', {}, surah.name), arabic(surah.ar)),
    h('p', {}, fresh.length === 0 ? `All ${total} words here were met in earlier surahs.`
      : `${plural(fresh.length, 'new word')}. The other ${plural(total - fresh.length, 'word')} here ${total - fresh.length === 1 ? 'is a repeat' : 'are repeats'} of ones you’ve met.`),
    h('div', { class: 'tabs' }, tab('verses', 'Verse by verse'), tab('new', 'New words only')),
    body,
    h('div', { class: 'actions' }, id > 1 && h('a', { class: 'button', href: `#quran/${id - 1}` }, `Back to ${quran.surahs[id - 2].name}`),
      id < 114 && h('a', { class: 'button', href: `#quran/${id + 1}` }, `Next: ${quran.surahs[id].name}`))));
  if (view === 'new') drawList(body, fresh, roots);
  else drawVerses(body, id, verses, verseWanted);
  return undefined;
}

function drawVerses(body, id, verses, verseWanted) {
  const wrap = h('div', { class: app.state.showMet ? 'verses show-met' : 'verses' });
  const toggle = h('input', { type: 'checkbox', checked: app.state.showMet, onchange: () => {
    update({ showMet: toggle.checked });
    wrap.classList.toggle('show-met', toggle.checked);
  } });
  body.append(h('div', { class: 'legend' }, h('p', {}, h('span', { class: 'key-new' }, 'White'), ' is a new word. ', h('span', { class: 'key-met' }, 'Gold'), ' is a word you’ve met, so try to remember it, then tap to check.'),
    h('label', { class: 'check' }, toggle, 'Show meanings of gold words too')), wrap);

  const wordButton = (w, at) => {
    const isNew = isFirst(quran, w[3], at);
    return h('button', { type: 'button', class: isNew ? 'w new' : 'w met', onclick: () => openWord(quran.words[w[3]], { at, ar: w[0], say: w[1], meaning: w[2], grammar: quran.grammar[w[4]] }) },
      arabic(w[0]), app.state.showSay && h('span', { class: 'say' }, w[1]),
      h('span', { class: 'm' }, w[2]), !isNew && h('span', { class: 'sr-only' }, ', met before'));
  };
  const section = (number) => {
    const verse = verses[number - 1];
    const places = verse.map((_, j) => `${id}:${number}:${j + 1}`);
    const tiles = verse.map((w, j) => wordButton(w, places[j]));
    return h('section', { class: 'ayah', 'aria-label': `Verse ${number}` }, h('h2', { class: 'sr-only' }, `Verse ${number}`),
      h('div', { class: 'words' }, tiles, star(number), listenButton(places, { label: `Listen to verse ${number}`, compact: true, words: tiles })));
  };
  const sections = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => section(from + i));

  // Opening at a verse starts there: drawing a long surah up to it takes seconds on a phone.
  let first = Math.min(verseWanted, verses.length);
  let last = first - 1;
  const earlier = button('Show earlier verses', () => {
    const from = Math.max(1, first - CHUNK);
    const added = sections(from, first - 1);
    earlier.after(...added);
    first = from;
    if (first === 1) earlier.remove();
    added.at(-1).scrollIntoView({ block: 'end' });
  });
  const end = h('div', { class: 'end' });
  const more = () => {
    const to = Math.min(verses.length, last + CHUNK);
    end.before(...sections(last + 1, to));
    last = to;
    if (last === verses.length) watcher.disconnect();
    else { watcher.unobserve(end); watcher.observe(end); }
  };
  const watcher = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && more(), { rootMargin: '1200px' });
  wrap.append(...(first > 1 ? [earlier] : []), end);
  more();
  if (first > 1) wrap.querySelector('.ayah').scrollIntoView();
}

function drawList(body, fresh, roots) {
  if (!fresh.length) return;
  let drawn = 0;
  const list = h('ol', { class: 'vocabulary' });
  const next = button('Show more words', () => draw());
  function draw() {
    list.append(...fresh.slice(drawn, drawn + 60).map(([w, verse]) => {
      const word = quran.words[w[3]];
      return h('li', { class: isLearned(word.key) && 'learned' },
        h('button', { type: 'button', onclick: () => openWord(word, { at: word.at, ar: w[0], say: w[1], meaning: w[2], grammar: quran.grammar[w[4]] }) },
          arabic(word.ar), h('span', { class: 'm' }, word.meaning, app.state.showSay && h('span', { class: 'say' }, word.say))),
        h('p', { class: 'from' }, word.root ? [arabic([...word.root].join(' ')), ` ${firstIdea(roots[word.root])}`] : 'No root', h('span', { class: 'quiet' }, ` Verse ${verse}`)));
    }));
    drawn += 60;
    if (drawn >= fresh.length) next.remove();
  }
  body.append(list, next);
  draw();
}
