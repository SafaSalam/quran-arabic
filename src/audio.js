// Plays recordings of the Quran's words. They sit in one large archive, so this
// fetches only the bytes of the words asked for. scripts/build-sounds.mjs
// writes the positions, and REVISION must match the one there.
const REVISION = '8577ea2d867ee70602c31c592bba5b17c5427830';
const BASE = `https://huggingface.co/datasets/quranhive/quran_word_by_word_audio/resolve/${REVISION}/`;
const HEAD = 103;
const TAIL = 16;
const KEEP = 60;
const AHEAD = 4;
// Phones only allow sound that starts with a tap. Playing this at once keeps
// the player allowed while the recording loads.
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';

const positions = new Map();
function positionsOf(surah) {
  if (!positions.has(surah)) {
    positions.set(surah, fetch(`data/sounds/${surah}.json`).then((r) => {
      if (!r.ok) throw new Error('Positions could not be loaded');
      return r.json();
    }).catch((error) => { positions.delete(surah); throw error; }));
  }
  return positions.get(surah);
}

// { file } for a recording with a file of its own, else { from, to } in the archive.
export function find({ from, spans }, at) {
  const [surah, verse, word] = at.split(':').map(Number);
  const span = spans[verse - 1][word - 1];
  const name = `${[surah, verse, word].map((n) => String(n).padStart(3, '0')).join('_')}.mp3`;
  if (span <= 0) return { file: span ? `fixes/${name}` : name };
  const before = [...spans.slice(0, verse - 1).flat(), ...spans[verse - 1].slice(0, word - 1)].reduce((sum, n) => sum + Math.abs(n), 0);
  return { from: from + before + HEAD, to: from + before + span - TAIL - 1 };
}

async function download(at) {
  const place = find(await positionsOf(at.split(':')[0]), at);
  const response = place.file ? await fetch(BASE + place.file)
    : await fetch(`${BASE}qh-quran-word-audio-files.zip`, { headers: { Range: `bytes=${place.from}-${place.to}` } });
  if (place.file ? !response.ok : response.status !== 206) {
    // Without this, a server that ignored the range would send the whole archive.
    response.body?.cancel();
    throw new Error('Recording could not be loaded');
  }
  const sound = place.file ? response : new Response(response.body.pipeThrough(new DecompressionStream('deflate-raw')));
  return URL.createObjectURL(new Blob([await sound.arrayBuffer()], { type: 'audio/mpeg' }));
}

const kept = new Map();
export function fetchSound(at) {
  let sound = kept.get(at);
  kept.delete(at);
  if (!sound) {
    sound = download(at);
    sound.catch(() => kept.delete(at));
  }
  kept.set(at, sound);
  if (kept.size > KEEP) {
    const [oldest, old] = kept.entries().next().value;
    kept.delete(oldest);
    old.then(URL.revokeObjectURL, () => {});
  }
  return sound;
}

const player = typeof Audio === 'undefined' ? null : new Audio();
let turn = 0;
let release = null;

export function stop() {
  turn += 1;
  player?.pause();
  release?.();
  release = null;
}

// Plays words one after another. onWord(i) runs as each begins. Resolves when
// finished or stopped, and rejects if a recording can't be played.
export async function play(places, { onWord = () => {}, tapped = true } = {}) {
  stop();
  const mine = turn;
  if (tapped) {
    player.src = SILENCE;
    player.play().catch(() => {});
  }
  for (const [i, at] of places.entries()) {
    const sound = fetchSound(at);
    places.slice(i + 1, i + 1 + AHEAD).forEach((next) => fetchSound(next).catch(() => {}));
    let url;
    try { url = await sound; } catch (error) {
      if (mine === turn) throw error;
    }
    if (mine !== turn) return;
    const ended = new Promise((resolve, reject) => {
      release = resolve;
      player.onended = resolve;
      player.onerror = () => reject(new Error('Recording could not be played'));
    });
    ended.catch(() => {});
    player.src = url;
    try { await player.play(); } catch (error) {
      if (mine === turn) throw error;
    }
    if (mine !== turn) return;
    onWord(i);
    await ended;
    if (mine !== turn) return;
  }
}
