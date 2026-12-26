// Decides what a person practises each day. The rules that keep it easy to
// come back to:
//   - reviews are capped, and nothing is ever shown as overdue
//   - answering one question counts as practising that day
//   - after a break, the first session is familiar words only
//   - words that have been learned stay counted as learned
import { addDays, daysBetween } from './days.js';

const INTERVALS = [1, 1, 2, 4, 8, 16, 32, 64]; // days until next review, by strength
const MAX_STRENGTH = INTERVALS.length - 1;
export const REVIEW_CAP = 8;
export const SHORT_CAP = 4;
export const COMEBACK_CAP = 5;
export const BREAK_DAYS = 3;

export const newProgress = () => ({ version: 1, nextLesson: 0, cards: {}, days: [], finishedDay: null });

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
  return {
    ...progress,
    cards: { ...progress.cards, [key]: { strength, due, learned: card.learned || right } },
    days: progress.days.includes(today) ? progress.days : [...progress.days, today],
  };
}

export function finishSession(progress, plan, today) {
  return {
    ...progress,
    nextLesson: plan.lesson === null ? progress.nextLesson : Math.max(progress.nextLesson, plan.lesson + 1),
    finishedDay: today,
  };
}

const byStrength = ([keyA, a], [keyB, b]) => a.strength - b.strength || a.due.localeCompare(b.due) || keyA.localeCompare(keyB);

export function isReturning(progress, today) {
  const last = progress.days.at(-1);
  return Boolean(last) && Object.keys(progress.cards).length > 0 && daysBetween(last, today) >= BREAK_DAYS;
}

// size: 'full' or 'short'
export function planSession(progress, lessonCount, today, size = 'full') {
  const cards = Object.entries(progress.cards).sort(byStrength);
  const keys = (list, cap) => list.slice(0, cap).map(([key]) => key);
  const next = progress.nextLesson < lessonCount ? progress.nextLesson : null;

  if (size === 'full' && isReturning(progress, today)) {
    return { kind: 'comeback', reviews: keys([...cards].reverse(), COMEBACK_CAP), lesson: null };
  }

  const due = cards.filter(([, card]) => card.due <= today);
  if (size === 'short' && cards.length) {
    return { kind: 'short', reviews: keys(due.length ? due : cards, SHORT_CAP), lesson: null };
  }
  const reviews = keys(due.length || next !== null ? due : cards, REVIEW_CAP);
  return { kind: 'full', reviews, lesson: next };
}

export function learnedShare(progress, course) {
  let count = 0;
  for (const [key, card] of Object.entries(progress.cards)) {
    if (card.learned) count += course.words[key]?.count ?? 0;
  }
  return count / course.totalWords;
}

export const learnedCount = (progress) => Object.values(progress.cards).filter((card) => card.learned).length;

export const daysInMonth = (progress, today) => progress.days.filter((day) => day.startsWith(today.slice(0, 7)));
