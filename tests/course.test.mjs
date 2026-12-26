import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildSteps } from '../src/exercises.js';
import { newProgress, recordAnswer, learnedShare, planSession } from '../src/schedule.js';

const course = JSON.parse(readFileSync(new URL('../data/course.json', import.meta.url)));

test('lessons cover every word of every verse once', () => {
  for (const verse of course.verses) {
    const parts = course.lessons.filter((l) => l.verse === verse.id);
    assert.equal(parts[0].from, 0);
    assert.equal(parts.at(-1).to, verse.words.length);
    parts.slice(1).forEach((part, i) => assert.equal(part.from, parts[i].to));
  }
});

test('each word is introduced once, five at most per lesson', () => {
  const fresh = course.lessons.flatMap((l) => l.fresh);
  assert.equal(new Set(fresh).size, fresh.length);
  assert.deepEqual([...fresh].sort(), Object.keys(course.words).sort());
  assert.ok(course.lessons.every((l) => l.fresh.length <= 5));
});

test('meanings are distinct, so a question has one right answer', () => {
  const meanings = Object.values(course.words).map((w) => w.meaning);
  assert.equal(new Set(meanings).size, meanings.length);
});

test('every lesson builds questions containing the right answer', () => {
  course.lessons.forEach((lesson, i) => {
    const steps = buildSteps(course, newProgress(), { reviews: [], lesson: i });
    assert.equal(steps[0].type, 'verse');
    assert.equal(steps.at(-1).type, 'order');
    assert.notDeepEqual(steps.at(-1).pieces, lesson.meaning);
    assert.deepEqual([...steps.at(-1).pieces].sort(), [...lesson.meaning].sort());
    for (const step of steps.filter((x) => x.type === 'word')) {
      assert.ok(step.choices.includes(step.key));
      assert.equal(new Set(step.choices).size, 4);
    }
  });
});

test('the whole course fits the share of the Quran it claims', () => {
  let p = newProgress();
  assert.equal(learnedShare(p, course), 0);
  for (const key of Object.keys(course.words)) p = recordAnswer(p, key, true, '2027-01-01');
  const share = learnedShare(p, course);
  assert.ok(share > 0.3 && share < 0.35, String(share));
  assert.ok(buildSteps(course, p, planSession(p, 30, '2027-01-02')).length > 8);
});
