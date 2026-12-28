// XP, levels, streaks and the sea colors you unlock.
import { addDays } from './time.js';
export const XP = 40, LATE_XP = 20;
export const xpOf = days => Object.values(days || {}).reduce((t, v) => t + (v === 1 ? XP : LATE_XP), 0);
// Level 2 takes 2 quests, then 3 more, then 4 more, and so on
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
// [quests done in total, key, name]
export const SEAS = [[0, 'sun', 'Sunny'], [3, 'lagoon', 'Lagoon'], [7, 'gum', 'Bubblegum'], [12, 'mint', 'Mint'], [20, 'clay', 'Clay'], [35, 'ice', 'Ice'], [60, 'lilac', 'Lilac'], [100, 'gold', 'Pure gold']];
