import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, daysBetween, toDay } from '../src/days.js';
import * as s from '../src/schedule.js';

const D = '2027-01-10';
const answer = (progress, keys, day, right = true) => keys.reduce((p, k) => s.recordAnswer(p, k, right, day), progress);
const list = Array.from({ length: 60 }, (_, i) => ({ key: `w${i}`, count: 1 }));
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
  assert.equal(s.planSession(p, list, addDays(D, 1)).reviews.length, s.REVIEW_CAP);
  assert.equal(s.planSession(p, list, addDays(D, 1), { size: 'short' }).reviews.length, s.SHORT_CAP);
});

test('one or two missed days change nothing', () => {
  const p = answer(s.newProgress(), ['a'], D);
  assert.equal(s.planSession(p, list, addDays(D, 2)).kind, 'full');
});

test('after a break, a short session of the strongest words and no new words', () => {
  let p = answer(s.newProgress(), many, D);
  p = answer(p, ['w7'], addDays(D, 1));
  const back = addDays(D, 60);
  const plan = s.planSession(p, list, back);
  assert.equal(plan.kind, 'comeback');
  assert.deepEqual(plan.fresh, []);
  assert.equal(plan.reviews.length, s.COMEBACK_CAP);
  assert.equal(plan.reviews[0], 'w7');
  p = answer(p, plan.reviews, back);
  assert.equal(s.planSession(p, list, back).kind, 'full');
});

test('a new person starts with words, even on a short day', () => {
  for (const size of ['full', 'short']) {
    assert.deepEqual(s.planSession(s.newProgress(), list, D, { size }), { kind: 'full', reviews: [], fresh: ['w0', 'w1', 'w2', 'w3', 'w4'] });
  }
});

test('new words come in reading order, skipping ones already met', () => {
  const p = answer(s.newProgress(), ['w0', 'w2'], D);
  assert.deepEqual(s.nextWords(p, list, 3), ['w1', 'w3', 'w4']);
});

test('a word marked as known counts, and is checked later', () => {
  const p = s.markKnown(s.newProgress(), 'w0', D);
  assert.equal(p.cards.w0.learned, true);
  assert.equal(p.cards.w0.due, addDays(D, 16));
});

test('a grammar lesson counts as practising', () => {
  const p = s.finishGrammar(s.finishGrammar(s.newProgress(), 0, D), 0, D);
  assert.deepEqual([p.grammar, p.days], [[0], [D]]);
});

test('when every word has been met there is still something to practise', () => {
  const p = answer(s.newProgress(), list.map((w) => w.key), D);
  const plan = s.planSession(p, list, D);
  assert.deepEqual(plan.fresh, []);
  assert.equal(plan.reviews.length, s.REVIEW_CAP);
});
