import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, daysBetween, toDay } from '../src/days.js';
import * as s from '../src/schedule.js';

const D = '2027-01-10';
const answer = (progress, keys, day, right = true) => keys.reduce((p, k) => s.recordAnswer(p, k, right, day), progress);
const many = Array.from({ length: 40 }, (_, i) => `w${i}`);

test('days use the local date and cross month and leap boundaries', () => {
  assert.equal(toDay(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(daysBetween('2026-12-30', '2027-01-02'), 3);
});

test('one answer, even a wrong one, counts as practising', () => {
  assert.deepEqual(answer(s.newProgress(), ['a'], D, false).days, [D]);
  assert.deepEqual(answer(s.newProgress(), ['a', 'b'], D).days, [D]);
});

test('right answers space a word out and early practice does not', () => {
  let p = answer(s.newProgress(), ['a'], D);
  assert.equal(p.cards.a.due, addDays(D, 1));
  p = answer(p, ['a'], D);
  assert.equal(p.cards.a.strength, 1);
  p = answer(p, ['a'], addDays(D, 1));
  assert.equal(p.cards.a.due, addDays(D, 3));
});

test('a forgotten word returns tomorrow but stays learned', () => {
  let p = answer(s.newProgress(), ['a'], D);
  p = answer(p, ['a'], addDays(D, 1), false);
  assert.equal(p.cards.a.due, addDays(D, 2));
  assert.equal(p.cards.a.learned, true);
});

test('reviews are capped however many words are due', () => {
  const p = answer(s.newProgress(), many, D);
  assert.equal(s.planSession(p, 30, addDays(D, 1)).reviews.length, s.REVIEW_CAP);
  assert.equal(s.planSession(p, 30, addDays(D, 1), 'short').reviews.length, s.SHORT_CAP);
});

test('one or two missed days change nothing', () => {
  const p = answer(s.newProgress(), ['a'], D);
  assert.equal(s.planSession(p, 30, addDays(D, 2)).kind, 'full');
});

test('after a break, a short session of the strongest words and no new verse', () => {
  let p = answer(s.newProgress(), many, D);
  p = answer(p, ['w7'], addDays(D, 1));
  const back = addDays(D, 60);
  const plan = s.planSession(p, 30, back);
  assert.equal(plan.kind, 'comeback');
  assert.equal(plan.lesson, null);
  assert.equal(plan.reviews.length, s.COMEBACK_CAP);
  assert.equal(plan.reviews[0], 'w7');
  p = answer(p, plan.reviews, back);
  assert.equal(s.planSession(p, 30, back).kind, 'full');
});

test('a new person starts with a verse, even on a short day', () => {
  for (const size of ['full', 'short']) {
    assert.deepEqual(s.planSession(s.newProgress(), 30, D, size), { kind: 'full', reviews: [], lesson: 0 });
  }
});

test('finishing moves to the next verse only when there was one', () => {
  const p = s.newProgress();
  assert.equal(s.finishSession(p, { lesson: 0 }, D).nextLesson, 1);
  assert.equal(s.finishSession(p, { lesson: null }, D).nextLesson, 0);
});

test('when every verse is done there is still something to practise', () => {
  const p = { ...answer(s.newProgress(), many, D), nextLesson: 30 };
  const plan = s.planSession(p, 30, D);
  assert.equal(plan.lesson, null);
  assert.equal(plan.reviews.length, s.REVIEW_CAP);
});
