import { test } from 'node:test'; import assert from 'node:assert/strict';
import { opensAt, dayKey, monday, weekday, addDays, instant } from '../time.js'; import { streak, level, xpOf } from '../progress.js'; import { ALL, SCHOOLS, findSchools, schoolAt, quest, questFor, questOn, placeOn, choices } from '../quests.js';
test('a week opens Sunday at 8 PM where the crew is, also when the clocks change', () => {
  assert.equal(new Date(opensAt('2026-12-28', 'America/New_York')).toISOString(), '2027-01-04T01:00:00.000Z');
  assert.equal(new Date(opensAt('2026-03-02', 'America/New_York')).toISOString(), '2026-03-09T00:00:00.000Z');
  assert.equal(new Date(opensAt('2026-10-26', 'America/New_York')).toISOString(), '2026-11-02T01:00:00.000Z');
  assert.equal(new Date(instant('2026-12-28', 0, 'Asia/Kolkata')).toISOString(), '2026-12-27T18:30:00.000Z');
});
test('weeks start on Monday', () => { assert.equal(monday('2026-12-28'), '2026-12-28'); assert.equal(monday('2027-01-03'), '2026-12-28'); assert.equal(weekday('2027-01-03'), 6); assert.equal(dayKey(Date.parse('2026-12-29T03:00:00Z'), 'America/New_York'), '2026-12-28'); });
test('a day off saves a streak once', () => { const d = {}; for (let i = 0; i < 7; i++) d[addDays('2026-12-01', i)] = 1; d['2026-12-09'] = 1; assert.equal(streak(d, '2026-12-10').count, 8); assert.equal(streak(d, '2026-12-11').count, 0); assert.equal(streak({}, '2026-12-11').count, 0); });
test('levels', () => { assert.equal(level(0).n, 1); assert.equal(level(79).n, 1); assert.equal(level(80).n, 2); assert.equal(level(560).n, 5); assert.equal(xpOf({ '2026-12-28': 1, '2026-12-29': .5 }, 'me'), 60); });
const plain = q => assert.ok(q.text && q.tip && q.easy && !/[-–—]/.test(q.text + q.tip + q.easy) && q.text.length < 64, q.text);
test('every quest has a hint and all are different', () => {
  const all = []; for (const k in ALL) ALL[k].list.forEach((_, i) => { const q = quest(k + i); assert.equal(q.id, k + i); plain(q); all.push(q.text); });
  assert.equal(new Set(all).size, all.length); for (let d = 0; d < 7; d++) for (let n = 0; n < 24; n++) plain(quest(`${d}-${n}`));
  for (const bad of ['a999', 'z1', '9-1', '1-99', '']) assert.equal(quest(bad), null);
});
test('days that already happened keep their quest', () => {
  assert.equal(questFor(2972, 1).id, '1-8'); assert.equal(questFor(2973, 0, '', 'campus').id, '0-9'); assert.equal(questFor(2973, 1, '', 'umich').id, '1-21'); assert.equal(questFor(2973, 0, '3-1').id, '0-9'); assert.equal(questFor(2973, 1, 't20').id, 't20');
});
test('quests fit where a crew is and take weeks to repeat', () => {
  for (const [place, sets, weeks] of [['campus', 'ca', 5], ['city', 'ta', 5], ['suburb', 'sa', 5], ['country', 'ra', 5], ['mix', 'a', 5], ['', 'a', 5]]) {
    const ids = Array.from({ length: weeks * 7 }, (_, k) => questFor(2974 + (k / 7 | 0), k % 7, '', place).id);
    assert.equal(new Set(ids).size, ids.length, place); assert.deepEqual(new Set(ids.map(i => i[0])), new Set(sets), place);
  }
  for (const c of choices('2027-01-05', 'campus', questFor(2974, 1, '', 'campus').id)) assert.notEqual(c.id, questFor(2974, 1, '', 'campus').id);
});
test('every school has its own quests', () => {
  const all = []; for (const s of Object.values(SCHOOLS)) {
    assert.ok(/^[a-z]+$/.test(s.key) && s.name && /, [A-Z]{2}$/.test(s.town) && /\.edu$/.test(s.domain) && s.list.length >= 11, s.key); s.list.forEach((_, i) => { const q = quest(`${s.key}-${i}`); assert.equal(q.from, s.name); plain(q); all.push(q.text); });
    const ids = Array.from({ length: 21 }, (_, k) => questFor(2974 + (k / 7 | 0), k % 7, '', s.key).id); assert.equal(new Set(ids).size, 21, s.key); assert.ok(ids.filter(i => i.startsWith(s.key + '-')).length >= 10);
  }
  assert.equal(new Set(all.filter(t => !/^(Say one nice|Give .* a one star|Do your best impression)/.test(t))).size, all.filter(t => !/^(Say one nice|Give .* a one star|Do your best impression)/.test(t)).length);
  assert.equal(new Set(Object.values(SCHOOLS).map(s => s.domain)).size, Object.keys(SCHOOLS).length); assert.equal(findSchools('mich')[0].key, 'umich'); assert.equal(findSchools('ann arbor')[0].key, 'umich'); assert.equal(schoolAt('osu.edu').name, 'Ohio State');
});
test('moving only changes quests from that day on', () => {
  const c = { picks: { '2027-01-08': '~Do a flip', '2027-01-09': 'umich-0' }, place: { '2027-01-01': 'city', '2027-01-06': 'campus' } };
  assert.equal(placeOn(c, '2026-12-31'), ''); assert.equal(placeOn(c, '2027-01-05'), 'city'); assert.equal(placeOn(c, '2027-01-06'), 'campus');
  assert.equal(questOn(c, '2027-01-08').text, 'Do a flip'); assert.equal(questOn(c, '2027-01-09').text, 'Spin the Cube'); assert.equal(questOn(c, '2027-01-05').id, questFor(2974, 1, '', 'city').id);
});
