// Spells a fully vowelled Uthmani word in Latin letters.
const CONSONANTS = {
  ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'ḥ', خ: 'kh', د: 'd', ذ: 'dh', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 'ṣ', ض: 'ḍ', ط: 'ṭ', ظ: 'ẓ',
  ع: 'ʿ', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w', ي: 'y', ى: 'y', ة: 't', ء: 'ʾ', أ: 'ʾ', إ: 'ʾ', ؤ: 'ʾ', ئ: 'ʾ',
};
const VOWELS = { '\u064E': 'a', '\u064F': 'u', '\u0650': 'i', '\u064B': 'an', '\u064C': 'un', '\u064D': 'in' };
const SHADDA = '\u0651';
const SUKUN = '\u0652';
const DAGGER = '\u0670';
const HAMZA_ABOVE = '\u0654';
const SILENT = /[\u06DF\u06E0]/;
const LONG = { a: 'ā', i: 'ī', u: 'ū' };

// alone: the word is said by itself, so a silent opening alif gets its vowel.
export function pronounce(word, alone = false) {
  if (word.includes(' ')) return word.split(' ').map((part) => pronounce(part, alone)).join(' ');
  const clusters = word.match(/[\p{Lo}\u0640\u06E5\u06E6\u06E8\u06E7][^\p{Lo}\u0640\u06E5\u06E6\u06E8\u06E7]*/gu) ?? [];
  let out = '';
  let tanween = false;
  const lengthen = () => {
    const last = out.at(-1);
    if (!tanween && LONG[last]) out = out.slice(0, -1) + LONG[last];
  };

  clusters.forEach((cluster, i) => {
    const letter = cluster[0];
    const marks = cluster.slice(1);
    const vowel = [...marks].map((m) => VOWELS[m]).find(Boolean) ?? '';
    const bare = !vowel && !marks.includes(SUKUN) && !marks.includes(SHADDA) && !marks.includes(HAMZA_ABOVE);
    const last = out.at(-1);
    if (SILENT.test(marks) && !vowel) return;

    if (letter === 'ٱ') {
      if (alone && i === 0) out += clusters[1]?.[0] === 'ل' ? 'a' : openingVowel(clusters);
      return;
    }
    if (letter === 'ا' || letter === '\u0640') {
      if (marks.includes(HAMZA_ABOVE)) out += `ʾ${vowel}`;
      else if (vowel) out += vowel;
      else if (last === 'a') lengthen();
      if (marks.includes(DAGGER) && out.at(-1) === 'a') lengthen();
      return;
    }
    if (letter === '\u06E5' || letter === '\u06E6') {
      if (last === (letter === '\u06E5' ? 'u' : 'i')) lengthen();
      else if (vowel) out += (letter === '\u06E5' ? 'w' : 'y') + vowel;
      return;
    }
    if (letter === '\u06E8') { out += 'n'; return; }
    if (letter === '\u06E7') { out += vowel ? `y${vowel}` : ''; return; }
    if (bare && (letter === 'و' || letter === 'ى' || letter === 'ي')) {
      if (marks.includes(DAGGER) || (letter === 'ى' && last === 'a')) { lengthen(); return; }
      if (last === (letter === 'و' ? 'u' : 'i')) { lengthen(); return; }
      if (tanween || LONG[last] === undefined && /[āīū]/.test(last ?? '')) return;
    }

    let sound = CONSONANTS[letter] ?? '';
    if (marks.includes(HAMZA_ABOVE) && letter !== 'ء') sound = 'ʾ';
    if (i === 0 && sound === 'ʾ') sound = '';
    // The l of al- blends into some letters: ar-raḥmān, not al-raḥmān.
    const next = clusters[i + 1];
    const article = letter === 'ل' && clusters[i - 1]?.[0] === 'ٱ' && next;
    if (article && bare && next.includes(SHADDA)) { out += `${CONSONANTS[next[0]]}-`; return; }
    if (article && marks.includes(SUKUN)) { out += 'l-'; return; }
    if (marks.includes(SHADDA) && i > 0 && !out.endsWith('-')) sound += sound;
    out += sound + vowel;
    tanween = vowel.length === 2;
    if (marks.includes(DAGGER)) { if (!vowel) out += 'a'; lengthen(); }
  });
  return /\u0644\u0650?\u0644[\u064E\u0651]{1,2}\u0647[\u064E\u064F\u0650]/.test(word) ? out.replace(/l-?lah/, 'llāh') : out;
}


// The first vowel after a silent alif decides the opening: u before u, else i.
// A few nouns and verbs always open with i.
const OPENS_WITH_I = /^\u0671(\u0628\u0652\u0646|\u0633\u0652\u0645|\u0645\u0652\u0631|\u0645\u0652\u0634|\u0642\u0652\u0636|\u0626\u0652\u062A)/;
function openingVowel(clusters) {
  if (OPENS_WITH_I.test(clusters.join(''))) return 'i';
  const first = clusters.slice(1).find((c) => /[\u064E\u064F\u0650]/.test(c));
  return first?.includes('\u064F') ? 'u' : 'i';
}
