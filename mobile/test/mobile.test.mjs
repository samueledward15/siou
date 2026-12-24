import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { plan, LIMIT } from '../src/reminders.js';
import { valid, newer } from '../src/content.js';
const at = (h) => new Date(2026, 11, 24, h, 30);
const HOURS = ['prime', 'terce', 'sext', 'none', 'vespers', 'compline', 'veil', 'midnight'];

test('تذكير عادي بيتكرر كل يوم', () => {
  const p = plan([{ kind: 'verse', hour: 20, done: false }], at(10));
  assert.equal(p.length, 1); assert.deepEqual(p[0].schedule.on, { hour: 20, minute: 0 });
});
test('لو خلص قبل ميعاده، مفيش تذكير النهارده والأول بكرة', () => {
  const p = plan([{ kind: 'verse', hour: 20, done: true }], at(10));
  assert.equal(p.length, 30); assert.equal(+p[0].schedule.at, +new Date(2026, 11, 25, 20)); assert.ok(p.every((n) => n.schedule.at));
});
test('لو خلص بعد ميعاده يفضل يومي', () => assert.ok(plan([{ kind: 'verse', hour: 20, done: true }], at(21))[0].schedule.on));
test('كل التذكيرات مع بعض تحت حد آيفون وأرقامها مختلفة', () => {
  for (const done of [true, false]) {
    const p = plan([{ kind: 'verse', hour: 20, done }, { kind: 'big', hour: 21, done }, ...HOURS.map((kind, i) => ({ kind, hour: 10 + i, done: done || i % 2 === 0 }))], at(6));
    assert.ok(p.length <= LIMIT, String(p.length)); assert.equal(new Set(p.map((n) => n.id)).size, p.length);
    assert.equal(new Set(p.map((n) => Math.floor(n.id / 100))).size, 10);
  }
});
test('الميعاد بالظبط بس لما الإذن موجود', () => {
  const i = [{ kind: 'verse', hour: 20, done: false }];
  assert.equal(plan(i, at(10))[0].isExactNotification, false); assert.equal(plan(i, at(10), true)[0].isExactNotification, true);
});
test('قيم غلط بتتشال', () => assert.equal(plan([{ kind: 'x', hour: 3 }, { kind: 'verse', hour: 40 }], at(1)).length, 0));
const real = JSON.parse(readFileSync(new URL('../../content/v1.json', import.meta.url), 'utf8'));
test('محتوى الموقع سليم', () => assert.ok(valid(real)));
test('محتوى ناقص أو فيه HTML بيترفض', () => {
  assert.ok(!valid({})); assert.ok(!valid({ ...real, annual: null })); assert.ok(!valid(null));
  const bad = structuredClone(real); Object.values(bad.verses[0].days)[0].reflection = '<img src=x onerror=alert(1)>'; assert.ok(!valid(bad));
});
test('الأحدث بس اللي بيتاخد', () => { assert.equal(newer(real, real.version), null); assert.ok(newer({ ...real, version: real.version + 1 }, real.version)); });
