import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prepare } from '../src/quran.js';
import { newState, readState } from '../src/store.js';
import { recordAnswer } from '../src/schedule.js';
import { calendarFile, googleCalendarLink } from '../src/calendar.js';

const quran = prepare(JSON.parse(readFileSync(new URL('../data/words.json', import.meta.url))));

test('a backup restores exactly', () => {
  const state = { ...newState(), habit: 'isha', time: '20:45', showSay: false, perDay: 10 };
  state.progress = recordAnswer(state.progress, quran.words[0].key, true, '2027-01-01');
  assert.deepEqual(readState(JSON.parse(JSON.stringify(state)), quran), state);
});

test('files that are not backups are refused, and bad values dropped', () => {
  for (const bad of [null, [], 'x', {}, { progress: {} }, { progress: { version: 1, cards: null, days: [] } }]) {
    assert.equal(readState(bad, quran), null);
  }
  const clean = readState({ habit: 'toString', time: '99:99', progress: { version: 1, grammar: [1, 1, 'x'], cards: { nope: {}, 'رَبّ:N': { due: 'x' } }, days: ['bad', '2027-01-02', '2027-01-02'] } }, quran);
  assert.equal(clean.habit, null);
  assert.equal(clean.time, '06:00');
  assert.equal(clean.progress.version, 2);
  assert.deepEqual(clean.progress.cards, {});
  assert.deepEqual(clean.progress.grammar, [1]);
  assert.deepEqual(clean.progress.days, ['2027-01-02']);
});

test('the reminder repeats daily and may run past midnight', () => {
  const event = { day: '2027-01-31', time: '23:55', url: 'https://example.com/', id: 'x' };
  const file = calendarFile(event);
  assert.match(file, /DTSTART:20270131T235500\r\nDTEND:20270201T000500\r\nRRULE:FREQ=DAILY/);
  assert.match(googleCalendarLink(event), /recur=RRULE%3AFREQ%3DDAILY/);
});
