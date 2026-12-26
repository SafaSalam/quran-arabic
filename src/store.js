// Progress lives only on this device.
import { newProgress } from './schedule.js';

const KEY = 'quran-arabic';

export const habits = {
  fajr: { label: 'After Fajr', time: '06:00' },
  tea: { label: 'With my morning tea', time: '08:00' },
  commute: { label: 'On my commute', time: '09:00' },
  isha: { label: 'After Isha', time: '20:30' },
  bed: { label: 'Before bed', time: '22:30' },
};

export const newState = () => ({ habit: null, time: '06:00', showSay: true, progress: newProgress() });

const isDay = (value) => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) && !Number.isNaN(Date.parse(value));

// Returns a clean state, or null if the data is not a usable backup.
export function readState(data, course) {
  const p = data?.progress;
  if (!p || p.version !== 1 || typeof p.cards !== 'object' || !p.cards || !Array.isArray(p.days)) return null;
  const cards = {};
  for (const [key, card] of Object.entries(p.cards)) {
    if (!Object.hasOwn(course.words, key) || !isDay(card?.due) || !Number.isInteger(card.strength)) continue;
    cards[key] = { strength: Math.min(7, Math.max(0, card.strength)), due: card.due, learned: card.learned === true };
  }
  const lesson = Number.isInteger(p.nextLesson) ? p.nextLesson : 0;
  return {
    habit: Object.hasOwn(habits, data.habit) ? data.habit : null,
    time: /^([01]\d|2[0-3]):[0-5]\d$/.test(data.time) ? data.time : '06:00',
    showSay: data.showSay !== false,
    progress: {
      version: 1,
      nextLesson: Math.min(course.lessons.length, Math.max(0, lesson)),
      cards,
      days: [...new Set(p.days.filter(isDay))].sort(),
      finishedDay: isDay(p.finishedDay) ? p.finishedDay : null,
    },
  };
}

export function load(course) {
  try { return readState(JSON.parse(localStorage.getItem(KEY)), course) ?? newState(); } catch { return newState(); }
}

// False when the browser refuses to store anything, such as in some private windows.
export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}
