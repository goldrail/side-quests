// A made-up crew, so you can try everything without logging in. It has the same functions as cloud.js.
// It's always Sunday afternoon here, until you skip to 8 PM.
import { blank, at, changed, now, SKEW } from './state.js';
import { TZ, dayKey, addDays, monday, instant, opensAt } from './time.js';

const KEY = 'side-quests-demo-2', CID = 'basement';
const PEOPLE = { me: ['You', 'you', 0], nia: ['Nia', 'nia_b', 1, 640, 9], kai: ['Kai', 'kaiwashere', 2, 600, 6], theo: ['Theo', 'theo', 3, 480, 0], juno: ['Juno', 'junebug', 4, 560, 3], priya: ['Priya', 'priya_k', 5, 720, 12], marco: ['Marco', 'marcopolo', 6, 440, 2], lena: ['Lena', 'lena', 7, 520, 4], dev: ['Dev', 'devdevdev', 1, 480, 5], sol: ['Sol', 'soleil', 3, 800, 21], maya: ['Maya', 'maya', 5, 200, 2] };
// person, drawing, caption, hour, minute
const WEEK = [
  [['me', 0, 'He approved my budget', 12, 40], ['nia', 1, 'She has seen things on this shift', 21, 12], ['kai', 2, 'No pay, great exposure', 16, 5], ['juno', 3, 'I was not on the list', 18, 31]],
  [['me', 0, 'This duck holds it all up', 13, 15], ['nia', 1, 'Held for 4 seconds', 20, 2], ['kai', 2, 'Minimalist', 23, 48], ['theo', 3, 'My mom needs that cup back', 17, 20]],
  [['nia', 0, 'They saw what I did', 10, 10], ['kai', 1, 'So happy to be parked', 15, 33], ['theo', 2, 'Eating my hoodie', 19, 47], ['juno', 3, 'This house just heard gossip', 14, 26]],
  [['me', 0, 'This plant ain’t big enough', 17, 55], ['kai', 1, 'Cold out here', 8, 19], ['theo', 2, 'Sir Toasts a Lot', 9, 0], ['juno', 3, 'It’s his birthday', 16, 44]],
  [['me', 0, 'Table for one, floor 9', 19, 58], ['nia', 1, 'Dinner and a spin cycle', 18, 15], ['theo', 2, 'Soup in the soup', 22, 22], ['juno', 3, 'Stairito', 13, 7]],
  [['me', 0, 'Straight off my phone, no edit', 16, 52], ['nia', 1, 'I screamed right after this', 21, 41], ['kai', 2, 'Looks like a snack', 23, 30], ['theo', 3, 'Both ends of it', 15, 18]],
  [['nia', 1, 'No photos please', 11, 2], ['kai', 2, 'Oil on canvas on canvas', 13, 36], ['juno', 3, 'He’s a size 10 and a star', 14, 9]]
];
const RIVALS = { dorm4b: ['Dorm 4B', [['priya', 4, 'Rent is due'], ['lena', 4, 'Three potatoes, one dream'], ['priya', 4, 'Delivered itself'], ['dev', 4, 'Gourd to go'], ['lena', 4, 'Six floors, two slices'], ['dev', 4, 'That’s a dog. Look again'], ['priya', 4, 'Album of the year']]], leftshoe: ['Left Shoe Club', [['marco', 5, 'Runs a tight ship'], ['marco', 5, 'Structural cereal'], ['sol', 5, 'He knows what he did'], ['marco', 5, 'He would not give it back'], ['sol', 5, 'Missed three buses for this'], ['marco', 5, 'They’re loading'], ['sol', 5, 'My own star, finally']]] };

export let S = blank();
const mon = monday(dayKey(Date.now(), TZ)), day = i => addDays(mon, i), K = at(CID, mon);
let D; // what you've changed in the demo
const fresh = () => ({ mon, skipped: false, extra: {}, gone: [], links: { nia: 'friends', kai: 'friends', priya: 'friends', maya: 'asked' }, votes: [], likes: [], hypes: [], place: '', picks: {}, used: 3, sea: 'sun', profile: null, invited: [], name: 'The Basement', out: [], kept: null });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} build(); };
const photo = (cid, q, [who, v, cap, h = 15, m = 0]) => ({ id: `${day(q)}_${who}`, cid, uid: who, date: day(q), cap, at: instant(day(q), h, TZ) + m * 6e4, art: [q, v] });

function build() {
  const { profile } = D, clock = D.skipped ? opensAt(mon, TZ) + 1000 : instant(day(6), 14, TZ) + 26 * 6e4;
  SKEW.ms = clock - Date.now(); S.kind = 'demo'; S.stage = 'ready';
  S.people = Object.fromEntries(Object.entries(PEOPLE).map(([k, [name, username, color, xp = 0, streak = 0]]) => [k, { name, username, color, xp, streak, last: day(streak ? 6 : 3), wk: mon, wxp: Math.min(290, 90 + streak * 25) }]));
  // eight older days, then this week
  const days = Object.fromEntries([-9, -8, -7, -6, -5, -4, -2, -1].map(i => [day(i), 1]));
  const all = WEEK.flatMap((l, q) => l.map(x => photo(CID, q, x))).filter(p => !D.gone.includes(p.id)).concat(Object.values(D.extra));
  for (const p of all) if (p.uid === 'me') days[p.date] = p.late ? .5 : 1;
  S.me = { uid: 'me', name: 'You', username: 'you', color: 0, ...profile, days, used: D.used, sea: D.sea, place: D.place || '' }; Object.assign(S.people.me, profile);
  S.crews = D.kept === 'left' ? [] : [{ id: CID, name: D.name, owner: 'me', members: ['me', 'nia', 'kai', 'theo', 'juno'].filter(m => !D.out.includes(m)), invited: D.invited, key: 'demo', picks: { ...Object.fromEntries(WEEK.map((_, q) => [day(q), `${q}-0`])), ...D.picks }, tz: TZ, made: mon }];
  S.links = Object.entries(D.links).map(([uid, s]) => ({ uid, status: s === 'sent' ? 'asked' : s, mine: s === 'sent' || s === 'blocked' }));
  S.cards = { [CID]: { name: D.name, tz: TZ, rivals: Object.keys(RIVALS) }, ...Object.fromEntries(Object.entries(RIVALS).map(([k, [name]]) => [k, { name, tz: TZ, rivals: [CID] }])) };
  S.done = { [K]: all.map(p => ({ uid: p.uid, date: p.date, late: !!p.late, at: p.at })) }; S.photos = {};
  if (D.skipped) { S.photos[K] = all; for (const [k, [, l]] of Object.entries(RIVALS)) S.photos[at(k, mon)] = l.map((x, q) => photo(k, q, x)); }
  const id = (q, who) => `${day(q)}_${who}`;
  S.votes = { [K]: D.votes.length ? [{ uid: 'me', week: mon, wins: D.votes }, { uid: 'nia', week: mon, wins: [id(3, 'juno'), id(3, 'juno'), id(5, 'kai'), id(3, 'juno')] }, { uid: 'juno', week: mon, wins: [id(4, 'theo'), id(4, 'theo'), id(1, 'nia'), id(4, 'theo')] }] : [] };
  S.likes = { [K]: D.likes.map(p => ({ uid: 'me', photo: p })).concat([['nia', id(0, 'kai')], ['theo', id(0, 'kai')], ['kai', id(3, 'juno')], ['juno', id(4, 'theo')], ['nia', id(4, 'theo')]].map(([uid, photo]) => ({ uid, photo }))) };
  S.hypes = { [K]: (D.hypes || []).map(done => ({ uid: 'me', done })).concat([['nia', id(5, 'me')], ['juno', id(5, 'me')], ['kai', id(6, 'nia')]].map(([uid, done]) => ({ uid, done }))) };
  S.nudges = D.skipped || Object.values(D.extra).some(p => p.date === day(6)) ? [] : [{ id: 'n', cid: CID, from: 'nia', to: 'me', date: day(6) }];
  changed();
}
export const canLogin = false, signedIn = () => true, ready = async () => {}, watch = () => {}, refresh = () => {};
export async function start() { try { D = JSON.parse(localStorage.getItem(KEY)); } catch {} if (D?.mon !== mon) D = fresh(); S = blank(); build(); }
export function reset() { D = fresh(); save(); }
export function skip() { D.skipped = true; save(); }
export const whoIs = async n => Object.keys(PEOPLE).find(k => PEOPLE[k][1] === n) || null;
export const whyNot = () => 'That didn’t work. Try again.';
export async function saveProfile(p) { D.profile = p; save(); }
export async function setSea(k) { D.sea = k; save(); }
export async function setPlace(k) { D.place = k; save(); }
const link = async (id, s) => { if (s) D.links[id] = s; else delete D.links[id]; save(); };
export const ask = id => link(id, 'sent'), accept = id => link(id, 'friends'), block = id => link(id, 'blocked'), drop = id => link(id);
export async function makeCrew(name) { D.kept = null; D.name = name; save(); return CID; }
export const cardOf = async cid => S.cards[cid], join = async () => {}, decline = async () => {}, newKey = async () => {};
export async function invite(cid, id) { D.invited.push(id); save(); }
export async function rename(cid, name) { D.name = name; save(); }
export async function kick(cid, id) { D.out.push(id); save(); }
export async function leave() { D.kept = 'left'; save(); }
export const addRival = async (c, o) => S.cards[o], dropRival = async () => {};
export async function pick(cid, date, id) { D.picks[date] = id; D.used++; save(); }
const toUrl = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
export async function seal({ cid, date, blob, cap, late, clip: film }) { const id = `${date}_me`; D.gone = D.gone.concat(id); D.extra[id] = { id, cid, uid: 'me', date, cap, late, at: now(), ...(film ? { vid: true, film: await toUrl(film) } : {}), ...(blob ? { src: await toUrl(blob) } : { art: [6, 0] }) }; save(); }
export async function unseal(cid, date) { const id = `${date}_me`; delete D.extra[id]; D.gone.push(id); save(); }
export async function mine(cid, date) { const id = `${date}_me`, q = WEEK.findIndex((_, i) => day(i) === date), x = WEEK[q]?.find(p => p[0] === 'me'); return D.extra[id] || (x && photo(cid, q, x)); }
export const removePhoto = (cid, p) => unseal(cid, p.date);
export const nudge = async () => {}, clearNudge = async () => {};
export async function vote(cid, week, wins) { D.votes = wins; save(); }
export async function like(cid, week, p, on) { D.likes = on ? D.likes.concat(p) : D.likes.filter(x => x !== p); save(); }
export async function hype(cid, week, d, on) { const l = D.hypes || []; D.hypes = on ? l.concat(d) : l.filter(x => x !== d); save(); }
export const clip = async p => p.film || null;
export async function signOut() {}
export async function deleteAccount() {}
