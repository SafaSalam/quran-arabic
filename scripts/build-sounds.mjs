// Writes data/sounds/N.json, which says where each word's recording sits inside
// QuranHive's archive, so the app can fetch one word at a time from it.
// Run with: npm run build:sounds
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const OWNER = 'https://huggingface.co/datasets/quranhive';
// A fixed version of the dataset, because the positions depend on it.
const REVISION = '8577ea2d867ee70602c31c592bba5b17c5427830';
const base = `${OWNER}/quran_word_by_word_audio/resolve/${REVISION}/`;
const archive = `${base}qh-quran-word-audio-files.zip`;
const curl = (...args) => execFileSync('curl', ['-sfL', ...args], { maxBuffer: 1e8 });

// Every recording has the same wrapping: a header before it and a check after it.
// src/audio.js strips the same amounts.
const HEAD = 103;
const TAIL = 16;

// The archive's own list of files is at its end.
const tail = curl('-r', '-65536', archive);
const at64 = tail.lastIndexOf('PK\x06\x06', undefined, 'latin1');
const size = Number(tail.readBigUInt64LE(at64 + 40));
const start = Number(tail.readBigUInt64LE(at64 + 48));
const list = curl('-r', `${start}-${start + size - 1}`, archive);
const files = [];
for (let p = 0; p < list.length && list.readUInt32LE(p) === 0x02014b50;) {
  const name = list.toString('utf8', p + 46, p + 46 + list.readUInt16LE(p + 28));
  files.push({ name: name.split('/').at(-1).replace('.mp3', ''), from: list.readUInt32LE(p + 42), packed: list.readUInt32LE(p + 20), method: list.readUInt16LE(p + 10) });
  p += 46 + list.readUInt16LE(p + 28) + list.readUInt16LE(p + 30) + list.readUInt16LE(p + 32);
}
const sounds = new Map(files.map((f, i) => [f.name, { ...f, span: (files[i + 1]?.from ?? start) - f.from }]));
const fixed = new Set(curl(`${base}fixes/metadata.csv`).toString().match(/^\d{3}_\d{3}_\d{3}(?=\.mp3)/gm));

// The mapping file spells out every word, so check that both sides count alike.
const letters = (text) => text.replace(/[^\u0621-\u064A]/g, '').replace(/[أإآءؤئىيوا]/g, '');
const theirs = new Map(curl(`${OWNER}/quran_word_by_word_audio_mapping/resolve/main/qh_wbw_audio_mapping.txt`).toString().trim().split(/\r?\n/).slice(1).map((line) => {
  const [surah, verse, word, ar, , file] = line.split('\t');
  return [`${surah}:${verse}:${Number(word)}`, { ar, file }];
}));

await mkdir('data/sounds', { recursive: true });
let count = 0;
const odd = [];
for (let surah = 1; surah <= 114; surah += 1) {
  const verses = JSON.parse(await readFile(`data/surahs/${surah}.json`, 'utf8'));
  let from = null;
  const spans = verses.map((verse, v) => verse.map(([ar], i) => {
    const name = [surah, v + 1, i + 1].map((n) => String(n).padStart(3, '0')).join('_');
    const sound = sounds.get(name);
    count += 1;
    // 0: a file of its own. Negative: a corrected recording replaces this one.
    if (!sound) { if (surah === 1 && v === 0) return 0; throw new Error(`No recording for ${name}`); }
    if (sound.method !== 8 || sound.span - sound.packed !== HEAD + TAIL) throw new Error(`${name} is packed in an unexpected way`);
    from ??= sound.from;
    const other = theirs.get(`${surah}:${v + 1}:${i + 1}`);
    if (!other || other.file !== name || letters(other.ar) !== letters(ar)) odd.push(`${name} ${ar} / ${other?.ar} ${other?.file}`);
    sound.used = true;
    return fixed.has(name) ? -sound.span : sound.span;
  }));
  await writeFile(`data/sounds/${surah}.json`, JSON.stringify({ from, spans }));
}
// The app adds spans up, so the recordings must be in reading order.
const used = [...sounds.values()].filter((s) => s.used);
if (used.some((s, i) => i && s.from !== used[i - 1].from + used[i - 1].span)) throw new Error('Recordings are not in order');
console.log(`${count} words with recordings, ${sounds.size - 1 - used.length} recordings unused, ${odd.length} spelled differently`);
if (odd.length) console.log(odd.slice(0, 40).join('\n'));
