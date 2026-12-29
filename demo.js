// A made-up crew, so you can try everything without logging in. It has the same functions as cloud.js.
// It's always Sunday afternoon here, until you skip to 8 PM.
import { blank, at, changed, now, SKEW } from './state.js';
import { TZ, dayKey, addDays, monday, weekday, weekNo, instant, opensAt } from './time.js';
import { calendar } from './looks.js';
import { streak, weekXp } from './progress.js';
import { crewSpot, questFor } from './quests.js';

const KEY = 'side-quests-demo-3', CID = 'basement', SOLO = 'justme';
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

// bio, banner, ring, title, quests, best streak, weeks won
const WEAR = { nia: ['nurse, cat person, menace', 'koi', 'petal', 'seven', 34, 16, 2], kai: ['will do it for the bit', 'night', 'dash', 'ten', 21, 9, 1], theo: ['', 'plain', 'none', '', 12, 4, 0], juno: ['ask me about the cactus', 'hills', 'laurel', 'won', 18, 8, 3], priya: ['rent is due', 'storm', 'flame', 'two', 41, 22, 4], marco: ['captain of nothing', 'waves', 'band', 'three', 14, 7, 0], lena: ['', 'topo', 'dash', '', 19, 8, 1], dev: ['gourd to go', 'tiles', 'band', 'first', 9, 5, 0], sol: ['21 days and counting', 'stage', 'crown', 'two', 62, 21, 6], maya: ['new here', 'plain', 'band', 'first', 5, 2, 0] };
// Strangers at a made-up school: person, drawing, day, caption, likes, minutes ago
const CAMPUS = [['sol', [6, 5], 6, 'Statue of me, by me', 31, 24], ['lena', [6, 4], 6, 'The library let me do this', 12, 71], ['dev', [5, 4], 5, 'That’s a dog. Look again', 44, 1190], ['priya', [4, 4], 5, 'Six floors for this', 9, 1420], ['marco', [3, 5], 4, 'He would not give it back', 18, 2700]];
export let S = blank();
const mon = monday(dayKey(Date.now(), TZ)), day = i => addDays(mon, i), K = at(CID, mon);
let D; // what you've changed in the demo
const fresh = () => ({ mon, skipped: false, extra: {}, gone: [], links: { nia: 'friends', kai: 'friends', priya: 'friends', maya: 'asked' }, votes: [], likes: [], hypes: [], place: '', spot: {}, wear: {}, picks: {}, used: 3, sea: 'tide', profile: null, invited: [], name: 'The Basement', out: [], kept: null, campus: null, shared: {}, fires: [], hidden: [], notes: null, solo: false, swaps: {} });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} build(); };
const photo = (cid, q, [who, v, cap, h = 15, m = 0]) => ({ id: `${day(q)}_${who}`, cid, uid: who, date: day(q), cap, at: instant(day(q), h, TZ) + m * 6e4, art: [q, v] });

function worn(k, run) { if (k === 'me') return {}; const [bio, banner, ring, title, total, best, wins] = WEAR[k], cal = Array.from({ length: 126 }, (_, i) => (i >= 126 - run ? '1' : i < 126 - total * 1.7 ? '0' : (i * 7 + k.length * 3) % 5 < 3 ? '1' : (i * 3) % 7 === 0 ? '2' : '0')).join(''); return { bio, banner, ring, title, total, best, wins, cal, day: day(6), since: day(-Math.min(119, Math.round(total * 1.7))) }; }
function build() {
  const { profile } = D, clock = D.skipped ? opensAt(mon, TZ) + 1000 : instant(day(6), 14, TZ) + 26 * 6e4;
  SKEW.ms = clock - Date.now(); S.kind = 'demo'; S.stage = 'ready';
  S.people = Object.fromEntries(Object.entries(PEOPLE).map(([k, [name, username, color, xp = 0, streak = 0]]) => [k, { name, username, color, xp, streak, last: day(streak ? 6 : 3), wk: mon, wxp: Math.min(290, 90 + streak * 25), ...worn(k, streak) }]));
  // eight older days, then this week
  const days = Object.fromEntries([-31, -30, -28, -24, -23, -22, -20, -17, -16, -9, -8, -7, -6, -5, -4, -2, -1].map(i => [day(i), 1]));
  const all = WEEK.flatMap((l, q) => l.map(x => photo(CID, q, x))).filter(p => !D.gone.includes(p.id)).concat(Object.values(D.extra));
  for (const p of all) if (p.uid === 'me') days[p.date] = p.late ? .5 : 1;
  S.me = { uid: 'me', name: 'You', username: 'you', color: 0, ...profile, days, used: D.used, sea: D.sea, place: D.place || '', won: ['demo'] }; { const s = streak(days, day(6)); Object.assign(S.people.me, profile, { banner: 'hills', ring: 'laurel', title: 'three', bio: 'here for the quests' }, D.wear, { total: s.total, best: s.best, wins: 1, cal: calendar(days, day(6)), day: day(6), since: day(-31) }); }
  S.crews = D.kept === 'left' ? [] : [{ id: CID, name: D.name, owner: 'me', members: ['me', 'nia', 'kai', 'theo', 'juno'].filter(m => !D.out.includes(m)), invited: D.invited, key: 'demo', picks: { ...Object.fromEntries(WEEK.map((_, q) => [day(q), `${q}-12`])), ...D.picks }, place: D.spot?.[CID] || { [mon]: crewSpot(D.place) || 'mix' }, tz: TZ, made: mon }];
  if (D.solo) S.crews.push({ id: SOLO, name: 'Just me', owner: 'me', members: ['me'], invited: [], key: 'demo', picks: { ...Object.fromEntries(WEEK.map((_, q) => [day(q), `${q}-12`])), ...D.swaps }, place: D.spot?.[SOLO] || (D.place ? { [mon]: D.place } : {}), tz: TZ, made: mon });
  S.links = Object.entries(D.links).map(([uid, s]) => ({ uid, status: s === 'sent' ? 'asked' : s, mine: s === 'sent' || s === 'blocked' }));
  S.cards = { [CID]: { name: D.name, tz: TZ, rivals: Object.keys(RIVALS) }, ...Object.fromEntries(Object.entries(RIVALS).map(([k, [name]]) => [k, { name, tz: TZ, rivals: [CID] }])) };
  const group = all.filter(p => p.cid !== SOLO); S.done = { [K]: group.map(p => ({ uid: p.uid, date: p.date, late: !!p.late, at: p.at })) }; S.photos = { [K]: group };
  if (D.solo) { const k = at(SOLO, mon), mine = all.filter(p => p.uid === 'me').map(p => ({ ...p, cid: SOLO })); S.photos[k] = mine; S.done[k] = mine.map(p => ({ uid: 'me', date: p.date, late: !!p.late, at: p.at })); }
  if (D.skipped) { for (const [k, [, l]] of Object.entries(RIVALS)) S.photos[at(k, mon)] = l.map((x, q) => photo(k, q, x)); }
  const id = (q, who) => `${day(q)}_${who}`;
  S.votes = { [K]: D.votes.length ? [{ uid: 'me', week: mon, wins: D.votes }, { uid: 'nia', week: mon, wins: [id(3, 'juno'), id(3, 'juno'), id(5, 'kai'), id(3, 'juno')] }, { uid: 'juno', week: mon, wins: [id(4, 'theo'), id(4, 'theo'), id(1, 'nia'), id(4, 'theo')] }] : [] };
  if (D.best?.length) S.votes[at(SOLO, mon)] = [{ uid: 'me', week: mon, wins: D.best }];
  S.likes = { [K]: D.likes.map(p => ({ uid: 'me', photo: p })).concat([['nia', id(0, 'kai')], ['theo', id(0, 'kai')], ['kai', id(3, 'juno')], ['juno', id(4, 'theo')], ['nia', id(4, 'theo')], ['nia', id(5, 'me')], ['juno', id(5, 'me')], ['kai', id(6, 'nia')], ['theo', id(6, 'kai')], ['nia', id(6, 'kai')], ['juno', id(2, 'nia')]].map(([uid, photo]) => ({ uid, photo }))) };
  S.hypes = { [K]: (D.hypes || []).map(done => ({ uid: 'me', done })).concat([].map(([uid, done]) => ({ uid, done }))) };
  S.notes = { [K]: D.notes || [['kai', id(0, 'me'), 'He looks overpaid', 900], ['nia', id(0, 'me'), 'Tell him I said hi', 890], ['juno', id(5, 'me'), 'The lighting??', 400], ['theo', id(6, 'kai'), 'Frame it', 60]].map(([uid, post, text, m], i) => ({ id: 'n' + i, uid, post, text, at: now() - m * 6e4 })) };
  const cq = q => questFor(weekNo(mon), q, `${q}-12`).text, mineC = Object.keys(D.shared || {}).map(d => all.find(p => p.id === `${d}_me`)).filter(Boolean).map(p => ({ ...p, quest: cq(weekday(p.date)), fires: 0 }));
  S.me.shared = D.shared || {}; S.me.solo = D.solo ? SOLO : ''; S.campus = D.campus ? { id: D.campus, posts: CAMPUS.map(([uid, art, q, cap, fires, ago]) => ({ id: `${day(q)}_${uid}`, uid, date: day(q), art, cap, quest: cq(q), at: now() - ago * 6e4, fires: fires + ((D.fires || []).includes(`${day(q)}_${uid}`) ? 1 : 0) })).filter(p => !(D.hidden || []).includes(p.id)).concat(mineC).sort((a, b) => b.at - a.at), people: ['sol', 'priya', 'nia', 'lena', 'dev', 'marco', 'me'].map(uid => ({ uid, week: weekNo(mon), xp: uid === 'me' ? weekXp(days, 'me', mon) : S.people[uid].wxp })).sort((a, b) => b.xp - a.xp), fires: new Set(D.fires), moved: false } : null;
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
export async function wear(o) { D.wear = { ...D.wear, ...o }; save(); }
export const won = async () => {};
export async function recap(cid, date, cap) { const id = `${date}_me`, p = await mine(cid, date); D.gone = D.gone.concat(id); D.extra[id] = { ...p, cap }; save(); }
export async function setSea(k) { D.sea = k; save(); }
export async function setPlace(k) { D.place = k; save(); }
export async function setSpot(cid, date, spot) { D.spot = { ...D.spot, [cid]: { ...D.spot?.[cid], [date]: spot } }; save(); }
const link = async (id, s) => { if (s) D.links[id] = s; else delete D.links[id]; save(); };
export const ask = id => link(id, 'sent'), accept = id => link(id, 'friends'), block = id => link(id, 'blocked'), drop = id => link(id);
export async function makeSolo() { D.solo = true; save(); return SOLO; }
export async function swap(cid, date, id) { D.swaps = { ...D.swaps, [date]: id }; save(); }
export async function makeCrew(name) { D.kept = null; D.name = name; save(); return CID; }
export const cardOf = async cid => S.cards[cid], join = async () => {}, decline = async () => {}, newKey = async () => {};
export async function invite(cid, id) { D.invited.push(id); save(); }
export async function rename(cid, name) { D.name = name; save(); }
export async function kick(cid, id) { D.out.push(id); save(); }
export async function leave(cid) { if (cid === SOLO) D.solo = false; else D.kept = 'left'; save(); }
export const addRival = async (c, o) => S.cards[o], dropRival = async () => {};
export async function pick(cid, date, id) { D.picks[date] = id; D.used++; save(); }
const toUrl = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
export async function post({ cid, date, blob, cap, late, clip: film }) { const id = `${date}_me`; D.gone = D.gone.concat(id); D.extra[id] = { id, cid, uid: 'me', date, cap, late, at: now(), ...(film ? { vid: true, film: await toUrl(film) } : {}), ...(blob ? { src: await toUrl(blob) } : { art: [6, 0] }) }; save(); }
export async function unpost(cid, date) { const id = `${date}_me`; if (D.shared) delete D.shared[date]; delete D.extra[id]; D.gone.push(id); save(); }
export async function mine(cid, date) { const id = `${date}_me`, q = WEEK.findIndex((_, i) => day(i) === date), x = WEEK[q]?.find(p => p[0] === 'me'); return D.extra[id] || (x && photo(cid, q, x)); }
export const removePhoto = (cid, p) => unpost(cid, p.date);
export const nudge = async () => {}, clearNudge = async () => {};
export async function vote(cid, week, wins) { if (cid === SOLO) D.best = wins; else D.votes = wins; save(); }
export async function like(cid, week, p, on) { D.likes = on ? D.likes.concat(p) : D.likes.filter(x => x !== p); save(); }
export async function hype(cid, week, d, on) { const l = D.hypes || []; D.hypes = on ? l.concat(d) : l.filter(x => x !== d); save(); }
export async function note(cid, week, post, text) { D.notes = S.notes[K].concat({ id: 'm' + now(), uid: 'me', post, text, at: now() }); save(); }
export async function dropNote(cid, week, id) { D.notes = S.notes[K].filter(n => n.id !== id); save(); }
export const campusReady = async () => {}, openCampus = () => {};
export async function joinCampus() { D.campus = 'maplestate.edu'; save(); return D.campus; }
export async function leaveCampus() { D.campus = null; D.shared = {}; save(); }
export async function campusPost({ date }) { D.shared = { ...D.shared, [date]: D.campus }; save(); }
export async function campusDrop(date) { delete D.shared[date]; save(); }
export async function campusLike(p, on) { D.fires = on ? (D.fires || []).concat(p.id) : (D.fires || []).filter(x => x !== p.id); save(); }
export async function report(p) { D.hidden = (D.hidden || []).concat(p.id); save(); }
export const clip = async p => p.film || null;
export async function signOut() {}
export async function deleteAccount() {}
