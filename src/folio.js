// A framed piece of the Quran page: learned words in gold, today's words in
// white, words still to come in faded ink.
import { isLearned, quran } from './app-state.js';
import { loadSurah } from './quran.js';
import { arabic, h, star } from './ui.js';

const LONGEST = 42;

// now: keys of the words to pick out. gild: turn them to gold instead.
export function folio(surahId, now, { gild = false } = {}) {
  const surah = quran.surahs[surahId - 1];
  const ids = new Set(now.map((key) => quran.byKey.get(key).id));
  const page = h('p', { lang: 'ar', class: 'page' });
  const link = h('a', { href: `#quran/${surahId}` }, `Read ${surah.name} word by word`);
  const frame = h('figure', { class: `folio${gild ? ' gild' : ''}` },
    h('div', { class: 'leaf' }, h('p', { class: 'title' }, arabic(surah.ar), h('span', { class: 'sr-only' }, surah.name)), page),
    h('figcaption', {}, link));

  loadSurah(surahId).then((verses) => {
    const words = verses.flatMap((verse, v) => verse.map((w, i) => ({ w, verse: v + 1, i, last: i === verse.length - 1 })));
    const target = Math.max(0, words.findIndex(({ w, verse, i }) => ids.has(w[3]) && quran.words[w[3]].at === `${surahId}:${verse}:${i + 1}`));
    // Start at the verse, unless today's word is deep inside a long one.
    const start = target - words[target].i > 0 && words[target].i > 25 ? target - 10 : target - words[target].i;
    let end = Math.min(words.length, start + LONGEST);
    // Prefer to finish on a whole verse.
    for (let i = end; i > Math.max(target + 8, start + 14); i -= 1) if (words[i - 1].last) { end = i; break; }
    const from = words.length <= LONGEST ? 0 : start;
    const to = words.length <= LONGEST ? words.length : end;
    const shown = words.slice(from, to);
    page.append(shown[0].i > 0 ? '… ' : '', ...shown.flatMap(({ w, verse, last }) => [
      h('span', { class: ids.has(w[3]) ? (gild ? 'learned just' : 'now') : isLearned(quran.words[w[3]].key) && 'learned' }, w[0]),
      last ? star(verse) : ' ']), shown.at(-1).last ? '' : '…');
    link.href = `#quran/${surahId}${words[target].verse > 1 ? `/${words[target].verse}` : ''}`;
  }).catch(() => frame.remove());
  return frame;
}
