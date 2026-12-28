// XP, bonuses, levels, streaks, badges and the sea colors you unlock. All of it is worked out from the days you did.
import { addDays, monday, weekday } from './time.js';
export const XP = 40, LATE_XP = 20;
// Some days hide a bonus. It depends only on who and when, so redoing a quest can't change it
export function bonus(uid, date) {
  if (uid === 'me') return weekday(date) === 6 ? 10 : 0; // the demo, where today is always Sunday
  let h = 2166136261; for (const c of `${uid}/${date}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = ((h ^ h >>> 13) >>> 0) % 20;
  return h === 0 ? 40 : h < 3 ? 20 : h < 7 ? 10 : 0;
}
export const worth = (uid, date, v) => (!v ? 0 : v === 1 ? XP + bonus(uid, date) : LATE_XP);
export const xpOf = (days, uid) => Object.entries(days || {}).reduce((t, [d, v]) => t + worth(uid, d, v), 0);
export const weekXp = (days, uid, mon) => xpOf(Object.fromEntries(Object.entries(days || {}).filter(([d]) => d >= mon && d < addDays(mon, 7))), uid);
// Level 2 takes about 2 quests, then 3 more, then 4 more, and so on
const startOf = l => XP * ((l - 1) * (l + 2) / 2);
export function level(xp) { let l = 1; while (xp >= startOf(l + 1)) l++; return { n: l, into: xp - startOf(l), need: startOf(l + 1) - startOf(l) }; }
// Every 7 days in a row banks a day off (2 at most), which gets used if you miss one
export function streak(days, today) {
  const keys = Object.keys(days || {}).sort(); let count = 0, off = 0, best = 0;
  for (let d = keys[0]; d && d <= today; d = addDays(d, 1)) {
    if (days[d]) { count++; best = Math.max(best, count); if (count % 7 === 0) off = Math.min(2, off + 1); }
    else if (d === today) break; else if (count && off) off--; else count = off = 0;
  }
  return { count, off, best, total: keys.length, today: !!days?.[today] };
}
// key, picture, name, how to get it, test
const inWeek = (days, n) => Object.values(Object.keys(days).reduce((w, d) => { const m = monday(d); w[m] = (w[m] || 0) + 1; return w; }, {})).some(x => x >= n);
const BADGES = [
  ['first', '1', 'First one', 'Do a quest', s => s.total >= 1],
  ['three', '3', 'Warmed up', '3 days in a row', s => s.best >= 3],
  ['seven', '7', 'Whole week', '7 days in a row', s => s.best >= 7],
  ['full', 'M/S', 'Full island', 'Every quest from Monday to Sunday', (s, d) => inWeek(d, 7)],
  ['lucky', '+40', 'Jackpot', 'Hit the biggest bonus', (s, d, u) => Object.keys(d).some(x => d[x] === 1 && bonus(u, x) === 40)],
  ['back', '!', 'Comeback', 'Return after 3 days away', (s, d) => { const k = Object.keys(d).sort(); return k.some((x, i) => i && addDays(k[i - 1], 4) <= x); }],
  ['ten', '10', 'Double digits', '10 quests', s => s.total >= 10],
  ['two', '14', 'Two weeks', '14 days in a row', s => s.best >= 14],
  ['quarter', '25', 'Regular', '25 quests', s => s.total >= 25],
  ['month', '30', 'Unstoppable', '30 days in a row', s => s.best >= 30],
  ['fifty', '50', 'Main character', '50 quests', s => s.total >= 50],
  ['hundred', '100', 'Legend', '100 quests', s => s.total >= 100]
];
export function badges(days, uid, today) { const s = streak(days, today); return BADGES.map(([key, mark, name, how, test]) => ({ key, mark, name, how, got: test(s, days || {}, uid) })); }
// [quests done in total, key, name]
export const SEAS = [[0, 'tide', 'Tide'], [0, 'sun', 'Sand'], [3, 'lagoon', 'Lagoon'], [7, 'gum', 'Rose'], [12, 'mint', 'Sage'], [20, 'clay', 'Clay'], [35, 'ice', 'Ice'], [60, 'lilac', 'Lilac'], [100, 'gold', 'Midnight']];
