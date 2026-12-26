// Days are plain local "YYYY-MM-DD" strings, so practice at 11pm counts for
// the day the person is living in.
const pad = (n) => String(n).padStart(2, '0');

export const toDay = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const utc = (day) => Date.parse(`${day}T00:00:00Z`);

export const addDays = (day, count) => new Date(utc(day) + count * 864e5).toISOString().slice(0, 10);

export const daysBetween = (from, to) => Math.round((utc(to) - utc(from)) / 864e5);
