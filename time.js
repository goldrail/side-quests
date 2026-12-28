// Dates in a crew's own time zone. A date is a string like 2026-12-28 and weeks start on Monday.
export const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const makers = {};
function parts(ms, tz) {
  let f = makers[tz];
  if (!f) { try { f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }); } catch { return parts(ms, 'UTC'); } makers[tz] = f; }
  return Object.fromEntries(f.formatToParts(ms).map(p => [p.type, +p.value]));
}
const pad = n => String(n).padStart(2, '0'), utc = key => Date.parse(key + 'T00:00:00Z'), DAY = 864e5;
export const dayKey = (ms, tz) => { const p = parts(ms, tz); return `${p.year}-${pad(p.month)}-${pad(p.day)}`; };
export const addDays = (key, n) => new Date(utc(key) + n * DAY).toISOString().slice(0, 10);
export const weekday = key => (new Date(utc(key)).getUTCDay() + 6) % 7;
export const monday = key => addDays(key, -weekday(key));
export const weekNo = mon => Math.round((utc(mon) - Date.UTC(1970, 0, 5)) / (7 * DAY));
// The moment it's this hour on this date in that time zone
export function instant(key, hour, tz) {
  const want = utc(key) + hour * 36e5; let ms = want;
  for (let i = 0; i < 2; i++) { const p = parts(ms, tz); ms += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second); }
  return ms;
}
export const OPENS_AT = 20;
export const opensAt = (mon, tz) => instant(addDays(mon, 6), OPENS_AT, tz);
export const clock = ms => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
export const niceDate = (key, o = { month: 'short', day: 'numeric' }) => new Date(utc(key)).toLocaleDateString([], { ...o, timeZone: 'UTC' });
export function left(ms) { const m = Math.max(0, Math.ceil(ms / 6e4)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); return d ? `${d}d ${h}h` : h ? `${h}h ${m % 60}m` : `${m}m`; }
