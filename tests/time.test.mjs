import { test } from 'node:test'; import assert from 'node:assert/strict';
import { opensAt, dayKey, monday, weekday, addDays, instant } from '../time.js'; import { streak, level, xpOf } from '../progress.js'; import { quest, questFor, choices, PER_DAY } from '../quests.js';
test('a week opens Sunday at 8 PM where the crew is, also when the clocks change', () => {
  assert.equal(new Date(opensAt('2026-12-28', 'America/New_York')).toISOString(), '2027-01-04T01:00:00.000Z');
  assert.equal(new Date(opensAt('2026-03-02', 'America/New_York')).toISOString(), '2026-03-09T00:00:00.000Z');
  assert.equal(new Date(opensAt('2026-10-26', 'America/New_York')).toISOString(), '2026-11-02T01:00:00.000Z');
  assert.equal(new Date(instant('2026-12-28', 0, 'Asia/Kolkata')).toISOString(), '2026-12-27T18:30:00.000Z');
});
test('weeks start on Monday', () => { assert.equal(monday('2026-12-28'), '2026-12-28'); assert.equal(monday('2027-01-03'), '2026-12-28'); assert.equal(weekday('2027-01-03'), 6); assert.equal(dayKey(Date.parse('2026-12-29T03:00:00Z'), 'America/New_York'), '2026-12-28'); });
test('a day off saves a streak once', () => { const d = {}; for (let i = 0; i < 7; i++) d[addDays('2026-12-01', i)] = 1; d['2026-12-09'] = 1; assert.equal(streak(d, '2026-12-10').count, 8); assert.equal(streak(d, '2026-12-11').count, 0); assert.equal(streak({}, '2026-12-11').count, 0); });
test('levels', () => { assert.equal(level(0).n, 1); assert.equal(level(79).n, 1); assert.equal(level(80).n, 2); assert.equal(level(560).n, 5); assert.equal(xpOf({ '2026-12-28': 1, '2026-12-29': .5 }, 'me'), 60); });
test('every quest has a hint and all are different', () => { const all = []; for (let d = 0; d < 7; d++) for (let n = 0; n < PER_DAY * 2; n++) { const q = quest(`${d}-${n}`); assert.equal(q.id, `${d}-${n}`); assert.ok(q.text && q.tip && q.easy && !/[-–—]/.test(q.text + q.tip + q.easy + Object.values(q.near).join('')) && q.text.length < 55, q.text); all.push(q.text); } assert.equal(new Set(all).size, 168);
  assert.equal(questFor(5, 2, '3-1').id, '2-5'); assert.equal(questFor(5, 3, '3-1').id, '3-1'); assert.equal(questFor(2973, 0).id, '0-9'); assert.equal(questFor(2973, 1).id, '1-21'); assert.equal(questFor(2980, 4).id, '4-16'); assert.equal(quest('9-99').id, '0-12'); for (const c of choices(2990, 1)) assert.notEqual(c.id, questFor(2990, 1).id); });
