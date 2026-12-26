// Decides what a person practises each day. The rules that keep it easy to
// come back to:
//   - reviews are capped, and nothing is ever shown as overdue
//   - answering one question counts as practising that day
//   - after a break, the first session is familiar words only
//   - words that have been learned stay counted as learned
import { addDays, daysBetween } from './days.js';

const INTERVALS = [1, 1, 2, 4, 8, 16, 32, 64]; // days until next review, by strength
const MAX_STRENGTH = INTERVALS.length - 1;
const KNOWN_ALREADY = 5; // strength given to a word the person says they know
export const REVIEW_CAP = 10;
export const SHORT_CAP = 5;
export const COMEBACK_CAP = 5;
export const BREAK_DAYS = 3;

export const newProgress = () => ({ version: 2, cards: {}, days: [], grammar: [], finishedDay: null });

const practised = (progress, today) => (progress.days.includes(today) ? progress.days : [...progress.days, today]);
const withCard = (progress, key, card, today) => ({ ...progress, cards: { ...progress.cards, [key]: card }, days: practised(progress, today) });

export function recordAnswer(progress, key, right, today) {
  const card = progress.cards[key] ?? { strength: 0, due: today, learned: false };
  let { strength, due } = card;
  if (!right) {
    strength = Math.max(0, strength - 2);
    due = addDays(today, 1);
  } else if (due <= today) {
    // Extra practice before a word is due does not push it further away.
    strength = Math.min(MAX_STRENGTH, strength + 1);
    due = addDays(today, INTERVALS[strength]);
  }
  return withCard(progress, key, { strength, due, learned: card.learned || right }, today);
}

export const markKnown = (progress, key, today) =>
  withCard(progress, key, { strength: KNOWN_ALREADY, due: addDays(today, INTERVALS[KNOWN_ALREADY]), learned: true }, today);

export const finishSession = (progress, today) => ({ ...progress, finishedDay: today });

export const finishGrammar = (progress, lesson, today) => ({
  ...progress,
  grammar: progress.grammar.includes(lesson) ? progress.grammar : [...progress.grammar, lesson],
  days: practised(progress, today),
});

const byStrength = ([keyA, a], [keyB, b]) => a.strength - b.strength || a.due.localeCompare(b.due) || keyA.localeCompare(keyB);

export function isReturning(progress, today) {
  const last = progress.days.at(-1);
  return Boolean(last) && Object.keys(progress.cards).length > 0 && daysBetween(last, today) >= BREAK_DAYS;
}

// The next words nobody has taught this person yet, in the Quran's own order.
export function nextWords(progress, words, count) {
  const next = [];
  for (const word of words) {
    if (next.length === count) break;
    if (!Object.hasOwn(progress.cards, word.key)) next.push(word.key);
  }
  return next;
}

// size: 'full' or 'short'
export function planSession(progress, words, today, { size = 'full', perDay = 5 } = {}) {
  const cards = Object.entries(progress.cards).sort(byStrength);
  const keys = (list, cap) => list.slice(0, cap).map(([key]) => key);

  if (size === 'full' && isReturning(progress, today)) {
    return { kind: 'comeback', reviews: keys([...cards].reverse(), COMEBACK_CAP), fresh: [] };
  }
  const due = cards.filter(([, card]) => card.due <= today);
  if (size === 'short' && cards.length) {
    return { kind: 'short', reviews: keys(due.length ? due : cards, SHORT_CAP), fresh: [] };
  }
  const fresh = nextWords(progress, words, perDay);
  return { kind: 'full', reviews: keys(due.length || fresh.length ? due : cards, REVIEW_CAP), fresh };
}

export function learnedShare(progress, quran) {
  let count = 0;
  for (const [key, card] of Object.entries(progress.cards)) {
    if (card.learned) count += quran.byKey.get(key)?.count ?? 0;
  }
  return count / quran.totalWords;
}

export const learnedCount = (progress) => Object.values(progress.cards).filter((card) => card.learned).length;

export const daysInMonth = (progress, today) => progress.days.filter((day) => day.startsWith(today.slice(0, 7)));
