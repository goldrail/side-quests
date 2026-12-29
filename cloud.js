// Google login, friends, crews and photos, saved in Firebase:
//   users/<id>          your progress and settings, only you can see it
//   people/<id>         your profile: username, name, color, bio, what you wear, XP and stats
//   usernames/<name>    whose username that is
//   links/<id>_<id>     two people who are friends, or one asked the other
//   cards/<crew>        a crew's name and its rivals
//   crews/<crew>        members, invite key and quest picks, with these inside it:
//     done/<date>_<id>    that someone did a day's quest
//     photos/<date>_<id>  the photo and caption. Your crew sees it right away, rivals once the week closes
//     notes/<random>      comments
//     votes, likes, nudges
//   schoolkeys, passes  proof that you go to a school. Your school email itself is never saved
//   campuses/<school>   people (the leaderboard), posts shared there, fires, reports and what got taken down
// firebase/firestore.rules decides who can see what. Nothing in this file does.
import config, { practice } from './firebase-config.js';
import { blank, at, changed, now } from './state.js';
import { TZ, dayKey, monday, opensAt, weekNo, weekday } from './time.js';
import { crewSpot, questOn } from './quests.js';
import { xpOf, weekXp, streak } from './progress.js';
import { calendar } from './looks.js';
import { schoolOf } from './campus.js';

export const canLogin = !!config && !window.claude;
export let S = blank();
let fb, auth, db, user = null, stops = [], watching = new Map(), asked = new Map();

async function load() {
  fb = await import('./lib/firebase.js');
  const app = fb.initializeApp(config);
  auth = fb.initializeAuth(app, { persistence: [fb.indexedDBLocalPersistence, fb.browserLocalPersistence], popupRedirectResolver: fb.browserPopupRedirectResolver });
  db = fb.initializeFirestore(app, { localCache: fb.persistentLocalCache({ tabManager: fb.persistentMultipleTabManager() }) });
  if (practice) { fb.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); fb.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
  await auth.authStateReady(); user = auth.currentUser;
}
let loading;
export const ready = () => (loading ??= canLogin ? load() : Promise.resolve());
export const signedIn = () => !!user;
export async function signIn() {
  await ready();
  if (practice) { const who = localStorage.getItem('practice-user') || 'tester'; user = (await fb.signInWithCredential(auth, fb.GoogleAuthProvider.credential(JSON.stringify({ sub: who, email: `${who}@example.com`, email_verified: true, name: who })))).user; return; }
  const ask = new fb.GoogleAuthProvider(); ask.setCustomParameters({ prompt: 'select_account' });
  user = (await fb.signInWithPopup(auth, ask)).user;
}
export function whyNot(e) {
  const c = e?.code || '';
  if (/popup-closed|cancelled-popup|user-cancelled/.test(c)) return '';
  if (/popup-blocked/.test(c)) return 'Your browser blocked the Google window. Allow pop-ups here and try again.';
  if (/unauthorized-domain/.test(c)) return 'This website isn’t on the allowed list in Firebase yet.';
  if (/operation-not-allowed|configuration-not-found/.test(c)) return 'Google login isn’t turned on in Firebase yet.';
  if (/not-school/.test(c)) return 'That isn’t a school account. Use the one that ends in .edu';
  if (/network|unavailable/.test(c)) return 'Can’t connect. Check your internet and try again.';
  if (/resource-exhausted/.test(c)) return 'The app hit its free limit for today. Try again tomorrow.';
  return 'That didn’t work. Try again in a minute.';
}

const ref = (...p) => fb.doc(db, ...p), sub = (...p) => fb.collection(db, ...p), uid = () => user.uid;
const pair = (a, b) => (a < b ? [a, b] : [b, a]), linkTo = id => ref('links', pair(uid(), id).join('_'));
const read = async (...p) => { const d = await fb.getDoc(ref(...p)); return d.exists() ? d.data() : null; };
// Other people's browsers wrote this, so only keep the shapes we expect
const num = (n, most) => Math.max(0, Math.min(most, Math.round(Number(n)) || 0));
const clean = p => p && { username: String(p.username).slice(0, 15), name: String(p.name).slice(0, 24), color: num(p.color, 7), xp: num(p.xp, 1e7), streak: num(p.streak, 99999), last: String(p.last || ''), wk: String(p.wk || ''), wxp: num(p.wxp, 999), bio: String(p.bio || '').slice(0, 100), banner: String(p.banner || ''), ring: String(p.ring || ''), title: String(p.title || ''), total: num(p.total, 1e5), best: num(p.best, 1e5), wins: num(p.wins, 1e4), cal: String(p.cal || '').replace(/[^012]/g, '').slice(0, 130), day: String(p.day || ''), since: String(p.since || '') };
const stamp = ms => fb.Timestamp.fromMillis(ms);
const secret = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');

async function meet(id, again) {
  if (!id || (asked.has(id) && !again)) return asked.get(id);
  const p = read('people', id).then(d => { if (d) { S.people[id] = clean(d); changed(); } }).catch(() => asked.delete(id));
  asked.set(id, p); return p;
}
const known = async cid => { try { const c = await read('cards', cid); if (c) { S.cards[cid] = { name: String(c.name), tz: String(c.tz), rivals: (c.rivals || []).map(String) }; changed(); } return S.cards[cid]; } catch { return null; } };

export async function start() {
  S = blank(); S.kind = 'google'; S.me.uid = uid(); changed();
  const watch = (what, use) => new Promise((ok, no) => { let live = false; stops.push(fb.onSnapshot(what, d => { use(d); if (!live) { live = true; ok(); } changed(); }, e => { console.error(e); if (!live) no(e); })); });
  try {
    await Promise.all([
      watch(ref('users', uid()), d => { const u = d.data() || {}; Object.assign(S.me, { days: u.days || {}, used: num(u.used, 9999), sea: u.sea || 'tide', won: u.won || [], shared: u.shared || {}, solo: String(u.solo || ''), place: String(u.place || ''), was: u.was || [] }); }),
      watch(ref('passes', uid()), d => { const p = d.data(); if (!p) { shutCampus(); S.campus = null; } else if (S.campus?.id !== p.campus || S.campus.key !== p.key) { shutCampus(); S.campus = { id: p.campus, key: p.key, posts: null, people: null, fires: new Set(), moved: false }; } }),
      watch(ref('people', uid()), d => { if (d.exists()) { const p = clean(d.data()); Object.assign(S.me, p); S.people[uid()] = p; } else S.me.username = ''; }),
      watch(fb.query(sub('crews'), fb.where('members', 'array-contains', uid())), d => {
        S.crews = d.docs.map(x => ({ id: x.id, ...x.data() })).sort((a, b) => a.made.localeCompare(b.made) || a.id.localeCompare(b.id));
        for (const c of S.crews) { c.members.forEach(m => meet(m)); if (!S.cards[c.id]) known(c.id).then(k => k?.rivals.forEach(known)); }
      }),
      watch(fb.query(sub('crews'), fb.where('invited', 'array-contains', uid())), d => { S.invites = d.docs.map(x => ({ id: x.id, ...x.data() })).filter(c => !c.members.includes(uid())); S.invites.forEach(c => c.members.forEach(m => meet(m))); }),
      watch(fb.query(sub('links'), fb.where('members', 'array-contains', uid())), d => { S.links = d.docs.map(x => { const l = x.data(), id = l.members.find(m => m !== uid()); meet(id); return { uid: id, status: l.status, mine: l.from === uid() }; }); })
    ]);
    S.stage = S.me.username ? 'ready' : 'name';
  } catch (e) { S.stage = 'broken'; S.why = e.code === 'permission-denied' ? 'rules' : 'net'; }
  changed();
}
// Friends' streaks and names can change while the app sits open
export const refresh = () => { for (const id of asked.keys()) meet(id, true); for (const c of S.crews) known(c.id).then(k => k?.rivals.forEach(known)); };

// Follows one crew's week. Your crew's posts show up as they happen. Votes and rival crews join in once the week closes
export function watch(cid, week) {
  const crew = S.crews.find(c => c.id === cid), tz = crew?.tz || S.cards[cid]?.tz; if (!tz || !S.me.username) return;
  const key = at(cid, week), opens = opensAt(week, tz), open = now() >= opens, had = watching.get(key);
  if (had?.open || (had && !open)) return;
  const w = had || { stops: [] }; w.open = open; watching.set(key, w); w.live?.(); w.live = null;
  const on = (what, use) => w.stops[w.stops.push(fb.onSnapshot(what, d => { use(d.docs); changed(); }, e => { console.error(e); if (w.open) { w.open = false; setTimeout(changed, 15000); } })) - 1];
  const when = fb.where('opens', '==', stamp(opens));
  if (!had && crew) {
    on(fb.query(sub('crews', cid, 'done'), when), l => { S.done[key] = l.map(d => { const x = d.data(); return { uid: x.uid, date: x.date, late: x.late, at: x.at.toMillis() }; }); });
    on(fb.query(sub('crews', cid, 'hypes'), fb.where('week', '==', week)), l => { S.hypes[key] = l.map(d => d.data()); });
    on(fb.query(sub('crews', cid, 'notes'), fb.where('week', '==', week)), l => { S.notes[key] = l.map(d => { const x = d.data({ serverTimestamps: 'estimate' }); meet(x.uid); return { id: d.id, uid: x.uid, post: String(x.post), text: String(x.text).slice(0, 200), at: x.at.toMillis() }; }).sort((a, b) => a.at - b.at); });
    on(fb.query(sub('crews', cid, 'nudges'), fb.where('to', '==', uid()), fb.where('date', '==', dayKey(now(), tz))), l => { S.nudges = l.map(d => ({ id: d.id, cid, ...d.data() })); });
  }
  if (!open && !crew) return;
  // Posts from before this rule changed have no live mark, and stay locked until their Sunday like people were promised
  const photos = on(fb.query(sub('crews', cid, 'photos'), when, ...(open ? [] : [fb.where('live', '==', true)])), l => {
    const old = Object.fromEntries((S.photos[key] || []).map(p => [p.id, p]));
    S.photos[key] = l.map(d => { const x = d.data(); meet(x.uid); const was = old[d.id], at = x.at.toMillis(); return was && was.at === at && was.cap === x.cap ? was : { id: d.id, cid, uid: x.uid, date: x.date, cap: String(x.cap), at, vid: x.vid === true, src: was && was.at === at ? was.src : link(x.pic) }; });
  });
  if (!open) w.live = photos;
  if (!crew) return;
  const same = fb.where('week', '==', week);
  if (!had) on(fb.query(sub('crews', cid, 'likes'), same), l => { S.likes[key] = l.map(d => d.data()); });
  if (open) on(fb.query(sub('crews', cid, 'votes'), same), l => { S.votes[key] = l.map(d => d.data()); });
}
const link = b => URL.createObjectURL(new Blob([b.toUint8Array()], { type: 'image/jpeg' }));
function forget(cid) { for (const [k, w] of watching) if (k.startsWith(cid + '/')) { w.stops.forEach(f => f()); watching.delete(k); for (const l of ['done', 'photos', 'votes', 'likes', 'hypes', 'notes']) delete S[l][k]; } }

// ---- you ----
export const whoIs = async name => (await read('usernames', name))?.uid || null;
export async function saveProfile({ name, username, color }) {
  const b = fb.writeBatch(db), old = S.me.username;
  if (username !== old) { if (old) b.delete(ref('usernames', old)); b.set(ref('usernames', username), { uid: uid() }); }
  b.set(ref('people', uid()), { username, name, color, ...score(S.me.days) }, { merge: true });
  await b.commit(); S.stage = 'ready'; changed();
}
const score = days => { const s = streak(days, dayKey(now(), TZ)); const wk = monday(dayKey(now(), TZ)); return { xp: xpOf(days, uid()), streak: s.count, last: Object.keys(days).sort().pop() || '', wk, wxp: weekXp(days, uid(), wk), total: s.total, best: s.best, wins: (S.me.won || []).length, cal: calendar(days, dayKey(now(), TZ)), day: dayKey(now(), TZ), since: Object.keys(days).sort()[0] || '' }; };
export const wear = o => fb.updateDoc(ref('people', uid()), o);
// Counts a week you won, once it's over
export async function won(key) { const b = fb.writeBatch(db), k = key.replace('/', '_'); if (S.me.won.includes(k)) return; b.set(ref('users', uid()), { won: fb.arrayUnion(k) }, { merge: true }); b.update(ref('people', uid()), { wins: S.me.won.length + 1 }); await b.commit(); }
export const setSea = sea => fb.setDoc(ref('users', uid()), { sea }, { merge: true });
// Only you can read this. It just picks better hints
export const setPlace = place => fb.setDoc(ref('users', uid()), { place }, { merge: true });

// ---- friends ----
export const ask = id => fb.setDoc(linkTo(id), { members: pair(uid(), id), from: uid(), status: 'asked' });
export const accept = id => fb.updateDoc(linkTo(id), { status: 'friends' });
export const block = id => (S.links.some(l => l.uid === id) ? fb.updateDoc(linkTo(id), { status: 'blocked', from: uid() }) : fb.setDoc(linkTo(id), { members: pair(uid(), id), from: uid(), status: 'blocked' }));
export const drop = id => fb.deleteDoc(linkTo(id));

// ---- crews ----
const mineCrew = cid => S.crews.find(c => c.id === cid);
// Playing solo is a crew of one, so everything else works the same and friends can join later
export const makeSolo = () => makeCrew('Just me', true);
export async function makeCrew(name, solo = false) {
  const r = fb.doc(sub('crews')), b = fb.writeBatch(db);
  const made = dayKey(now(), TZ);
  b.set(r, { name, owner: uid(), members: [uid()], invited: [], out: [], key: secret(), picks: {}, ...(S.me.place ? { place: { [made]: solo ? S.me.place : crewSpot(S.me.place) } } : {}), tz: TZ, made });
  b.set(ref('cards', r.id), { name, tz: TZ, rivals: [] });
  b.set(ref('users', uid()), { was: fb.arrayUnion(r.id), ...(solo ? { solo: r.id } : {}) }, { merge: true });
  await b.commit(); return r.id;
}
export const cardOf = known;
export async function join(cid, key) {
  if (mineCrew(cid)) return;
  const b = fb.writeBatch(db);
  b.update(ref('crews', cid), { members: fb.arrayUnion(uid()), invited: fb.arrayRemove(uid()), ...(key ? { via: key } : {}) });
  b.set(ref('users', uid()), { was: fb.arrayUnion(cid) }, { merge: true });
  await b.commit();
}
export const decline = cid => fb.updateDoc(ref('crews', cid), { invited: fb.arrayRemove(uid()) });
export const invite = (cid, id) => fb.updateDoc(ref('crews', cid), { invited: fb.arrayUnion(id) });
// Where a crew is decides which quests it gets. Saved with the date it starts, so older days keep theirs
export const setSpot = (cid, date, spot) => { const p = { ...mineCrew(cid).place, [date]: spot }; return fb.updateDoc(ref('crews', cid), { place: Object.fromEntries(Object.entries(p).sort(([a], [b]) => a.localeCompare(b)).slice(-12)) }); };
export const newKey = cid => fb.updateDoc(ref('crews', cid), { key: secret() });
export async function rename(cid, name) { const b = fb.writeBatch(db); b.update(ref('crews', cid), { name }); b.update(ref('cards', cid), { name }); await b.commit(); await known(cid); }
export const kick = (cid, id) => fb.updateDoc(ref('crews', cid), { members: fb.arrayRemove(id), out: fb.arrayUnion(id) });
export async function leave(cid) {
  const c = mineCrew(cid), rest = c.members.filter(m => m !== uid()); forget(cid);
  if (rest.length) return fb.updateDoc(ref('crews', cid), { members: fb.arrayRemove(uid()), owner: c.owner === uid() ? rest[0] : c.owner });
  await fb.deleteDoc(ref('cards', cid)); return fb.deleteDoc(ref('crews', cid));
}
export async function addRival(cid, other) { await fb.updateDoc(ref('cards', cid), { rivals: fb.arrayUnion(other) }); await known(cid); return known(other); }
export async function dropRival(cid, other) { forget(other); await fb.updateDoc(ref('cards', cid), { rivals: fb.arrayRemove(other) }); await known(cid); }
export async function pick(cid, date, id) { const b = fb.writeBatch(db); b.update(ref('crews', cid), { [`picks.${date}`]: id }); b.set(ref('users', uid()), { used: fb.increment(1) }, { merge: true }); await b.commit(); }
// Swapping today's quest when you play solo. It doesn't use up a pick
export const swap = (cid, date, id) => fb.updateDoc(ref('crews', cid), { [`picks.${date}`]: id });

// ---- quests ----
// Goes to every crew of yours that has this same quest that day. A solo post stays solo
const alone = cid => cid === S.me.solo && mineCrew(cid)?.members.length === 1;
const sameQuest = (cid, date) => { if (alone(cid)) return [mineCrew(cid)]; const q = c => questOn(c, date).id, mine = q(mineCrew(cid)); return S.crews.filter(c => q(c) === mine && opensAt(monday(date), c.tz) > now() + 5000); };
export async function post({ cid, date, blob, cap, late, clip }) {
  const bytes = async b => fb.Bytes.fromUint8Array(new Uint8Array(await b.arrayBuffer())), pic = await bytes(blob), film = clip && await bytes(clip), id = `${date}_${uid()}`, b = fb.writeBatch(db), when = stamp(now());
  for (const c of sameQuest(cid, date)) {
    const opens = stamp(opensAt(monday(date), c.tz));
    b.set(ref('crews', c.id, 'done', id), { uid: uid(), date, opens, late, at: when });
    b.set(ref('crews', c.id, 'photos', id), { uid: uid(), date, opens, at: when, cap, pic, live: true, ...(film ? { vid: true } : {}) });
    if (film) b.set(ref('crews', c.id, 'clips', id), { uid: uid(), date, opens, live: true, type: clip.type, film }); else b.delete(ref('crews', c.id, 'clips', id));
  }
  const worth = S.me.days[date] === 1 ? 1 : late ? .5 : 1, days = { ...S.me.days, [date]: worth };
  b.set(ref('users', uid()), { days: { [date]: worth } }, { merge: true });
  b.update(ref('people', uid()), score(days));
  await b.commit(); rank(days);
}
export async function unpost(cid, date) {
  const id = `${date}_${uid()}`, b = fb.writeBatch(db), days = { ...S.me.days }, went = sameQuest(cid, date), left = S.crews.some(c => !went.includes(c) && (S.done[at(c.id, monday(date))] || []).some(d => d.uid === uid() && d.date === date)); if (!left) delete days[date];
  for (const c of went) { b.delete(ref('crews', c.id, 'done', id)); b.delete(ref('crews', c.id, 'photos', id)); b.delete(ref('crews', c.id, 'clips', id)); for (const n of S.notes[at(c.id, monday(date))] || []) if (n.post === id) b.delete(ref('crews', c.id, 'notes', n.id)); }
  if (!left) b.set(ref('users', uid()), { days: { [date]: fb.deleteField() } }, { merge: true }); b.update(ref('people', uid()), score(days));
  await b.commit(); rank(days); if (S.me.shared[date]) await campusDrop(date);
}
// Fixes the words on something you posted this week
export async function recap(cid, date, cap) { const b = fb.writeBatch(db), id = `${date}_${uid()}`; for (const c of sameQuest(cid, date)) if (await read('crews', c.id, 'photos', id).catch(() => null)) b.update(ref('crews', c.id, 'photos', id), { cap }); await b.commit(); if (S.me.shared[date]) await fb.updateDoc(ref('campuses', S.me.shared[date], 'posts', id), { cap, at: fb.serverTimestamp() }).catch(() => {}); }
export async function mine(cid, date) { const x = await read('crews', cid, 'photos', `${date}_${uid()}`); return x && { id: `${date}_${uid()}`, cid, uid: uid(), date, vid: x.vid === true, cap: String(x.cap), at: x.at.toMillis(), src: link(x.pic) }; }
export const removePhoto = async (cid, p) => { const b = fb.writeBatch(db); b.delete(ref('crews', cid, 'photos', p.id)); b.delete(ref('crews', cid, 'done', p.id)); b.delete(ref('crews', cid, 'clips', p.id)); await b.commit(); };
export const nudge = (cid, to, date) => fb.setDoc(ref('crews', cid, 'nudges', `${date}_${to}_${uid()}`), { from: uid(), to, date });
export const clearNudge = n => fb.deleteDoc(ref('crews', n.cid, 'nudges', n.id));
export const vote = (cid, week, wins) => fb.setDoc(ref('crews', cid, 'votes', `${week}_${uid()}`), { uid: uid(), week, wins });
export const like = (cid, week, photo, on) => { const r = ref('crews', cid, 'likes', `${photo}_${uid()}`); return on ? fb.setDoc(r, { uid: uid(), week, photo }) : fb.deleteDoc(r); };

export const hype = (cid, week, done, on) => { const r = ref('crews', cid, 'hypes', `${done}_${uid()}`); return on ? fb.setDoc(r, { uid: uid(), week, done }) : fb.deleteDoc(r); };
export const note = (cid, week, post, text) => fb.setDoc(fb.doc(sub('crews', cid, 'notes')), { uid: uid(), week, post, text, at: fb.serverTimestamp() });
export const dropNote = (cid, week, id) => fb.deleteDoc(ref('crews', cid, 'notes', id));
// Clips are bigger than photos, so one is only fetched when somebody presses play
const films = new Map();
export async function clip(p) {
  const k = `${p.cid}/${p.id}/${p.at}`; if (films.has(k)) return films.get(k);
  const x = await read('crews', p.cid, 'clips', p.id); if (!x) return null;
  const url = URL.createObjectURL(new Blob([x.film.toUint8Array()], { type: x.type === 'video/webm' ? 'video/webm' : 'video/mp4' })); films.set(k, url); return url;
}

// ---- campus ----
let side = null, campusStops = [], campusKey = '';
// Gets the school login ready before the tap, because Safari blocks a window that opens late
export async function campusReady() {
  if (side || practice || schoolOf(user.email)) return; const app = fb.initializeApp(config, 'school-' + Date.now());
  side = { app, auth: fb.initializeAuth(app, { persistence: fb.inMemoryPersistence, popupRedirectResolver: fb.browserPopupRedirectResolver }) };
}
const scramble = async s => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), b => b.toString(16).padStart(2, '0')).join('');
// Logs in to the school account on the side, just long enough to prove it's yours. Your main login doesn't change
export async function joinCampus() {
  let u = user, store = db, fresh = false;
  try {
    if (!schoolOf(user.email)) {
      let got;
      if (practice) {
        const app = fb.initializeApp(config, 'school-' + Date.now()), a = fb.initializeAuth(app, { persistence: fb.inMemoryPersistence }), email = localStorage.getItem('practice-school') || 'tester@umich.edu'; fb.connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true });
        side = { app, auth: a }; got = await fb.signInWithCredential(a, fb.GoogleAuthProvider.credential(JSON.stringify({ sub: 'school-' + email, email, email_verified: true, name: email })));
      } else {
        if (!side) await campusReady(); const ask = new fb.GoogleAuthProvider(); ask.setCustomParameters({ prompt: 'select_account', hd: '*' }); got = await fb.signInWithPopup(side.auth, ask);
      }
      u = got.user; fresh = !!fb.getAdditionalUserInfo(got)?.isNewUser; store = fb.initializeFirestore(side.app, {}); if (practice) fb.connectFirestoreEmulator(store, '127.0.0.1', 8080);
    }
    const p = u.providerData.find(x => x.providerId === 'google.com'), campus = schoolOf(u.email); if (!campus || !p) throw Object.assign(new Error('school'), { code: 'sq/not-school' });
    const key = await scramble(p.uid); await fb.setDoc(fb.doc(store, 'schoolkeys', key), { campus, who: uid() });
    await fb.setDoc(ref('passes', uid()), { campus, key }); S.campus = { id: campus, key, posts: null, people: null, fires: new Set(), moved: false }; shutCampus(); await rank(S.me.days); changed(); return campus;
  } finally {
    // Only ever removes the login this made a moment ago, never one somebody already had
    if (u !== user) { if (fresh) await fb.deleteUser(u).catch(console.error); }
    if (side && u !== user) { const s = side; side = null; if (store !== db) await fb.terminate(store).catch(() => {}); await fb.deleteApp(s.app).catch(() => {}); }
  }
}
const inside = (...p) => ref('campuses', S.campus.id, ...p);
const rank = async days => { if (S.campus && !S.campus.moved) { const s = score(days); await fb.setDoc(inside('people', uid()), { uid: uid(), rank: weekNo(s.wk) * 10000 + Math.min(1000, s.wxp) }).catch(console.error); } };
function shutCampus() { campusStops.forEach(f => f()); campusStops = []; campusKey = ''; }
// Follows the newest posts and the leaderboard while you have the page open
export function openCampus(most) {
  const c = S.campus, k = c && `${c.id}/${most}`; if (!c || c.moved || campusKey === k) return; shutCampus(); campusKey = k;
  const inn = what => sub('campuses', c.id, what), oops = e => { console.error(e); shutCampus(); if (e.code === 'permission-denied') c.moved = true; else setTimeout(changed, 15000); changed(); };
  campusStops.push(fb.onSnapshot(fb.query(inn('posts'), fb.orderBy('at', 'desc'), fb.limit(most)), l => {
    const old = Object.fromEntries((c.posts || []).map(p => [p.id, p])), need = new Set();
    c.posts = l.docs.map(d => { const x = d.data({ serverTimestamps: 'estimate' }), was = old[d.id], cap = String(x.cap); meet(x.uid); if (!c.dates?.has(x.date)) need.add(String(x.date)); return { id: d.id, uid: x.uid, date: String(x.date), cap, quest: String(x.quest), at: x.at.toMillis(), fires: num(x.fires, 1e6), size: x.pic.toUint8Array().length, src: was && was.size === x.pic.toUint8Array().length && was.cap === cap ? was.src : link(x.pic) }; });
    if (need.size) { c.dates = new Set([...(c.dates || []), ...need]); fb.getDocs(fb.query(inn('fires'), fb.where('uid', '==', uid()), fb.where('date', 'in', [...need].slice(0, 30)))).then(f => { f.forEach(d => c.fires.add(d.data().post)); changed(); }, console.error); }
    changed();
  }, oops), fb.onSnapshot(fb.query(inn('people'), fb.orderBy('rank', 'desc'), fb.limit(50)), l => { c.people = l.docs.map(d => { const x = d.data(); meet(d.id); return { uid: d.id, week: Math.floor(x.rank / 10000), xp: x.rank % 10000 }; }); changed(); }, oops));
}
export async function campusPost({ date, blob, cap, quest }) {
  const r = inside('posts', `${date}_${uid()}`), pic = fb.Bytes.fromUint8Array(new Uint8Array(await blob.arrayBuffer())), x = { uid: uid(), date, cap, quest: quest.slice(0, 160), pic, at: fb.serverTimestamp() };
  if (S.me.shared[date] === S.campus.id && (await fb.getDoc(r)).exists()) await fb.updateDoc(r, x); else await fb.setDoc(r, { ...x, fires: 0, flags: 0 });
  await fb.setDoc(ref('users', uid()), { shared: { [date]: S.campus.id } }, { merge: true });
}
// One that somebody reported can't be put back up
export async function campusDrop(date) {
  const at = S.me.shared[date]; if (!at) return; const id = `${date}_${uid()}`, r = ref('campuses', at, 'posts', id), b = fb.writeBatch(db), old = await fb.getDoc(r).catch(() => null);
  if (!old || old.exists()) { b.delete(r); if (old?.data().flags > 0) b.set(ref('campuses', at, 'hidden', id), { at: fb.serverTimestamp() }); await b.commit(); }
  await fb.setDoc(ref('users', uid()), { shared: { [date]: fb.deleteField() } }, { merge: true });
}
export async function campusLike(p, on) {
  const b = fb.writeBatch(db), r = inside('fires', `${p.id}_${uid()}`); b.update(inside('posts', p.id), { fires: fb.increment(on ? 1 : -1) }); if (on) b.set(r, { uid: uid(), post: p.id, date: p.date }); else b.delete(r);
  const f = S.campus.fires; f[on ? 'add' : 'delete'](p.id); try { await b.commit(); } catch (e) { f[on ? 'delete' : 'add'](p.id); throw e; }
}
// The third report takes it down
export async function report(p, why) {
  const old = await fb.getDoc(inside('posts', p.id)), b = fb.writeBatch(db); if (!old.exists() || (await fb.getDoc(inside('reports', `${p.id}_${uid()}`)).catch(() => null))?.exists()) return;
  b.set(inside('reports', `${p.id}_${uid()}`), { uid: uid(), post: p.id, why, at: fb.serverTimestamp() });
  if (old.data().flags >= 2) { b.delete(inside('posts', p.id)); b.set(inside('hidden', p.id), { at: fb.serverTimestamp() }); } else b.update(inside('posts', p.id), { flags: fb.increment(1) });
  await b.commit();
}
export async function leaveCampus() {
  const c = S.campus; if (!c) return; shutCampus(); for (const d of Object.keys(S.me.shared)) await campusDrop(d);
  const mineF = await fb.getDocs(fb.query(sub('campuses', c.id, 'fires'), fb.where('uid', '==', uid())));
  for (const f of mineF.docs) { const b = fb.writeBatch(db); b.update(inside('posts', f.data().post), { fires: fb.increment(-1) }); b.delete(f.ref); await b.commit().catch(() => fb.deleteDoc(f.ref)).catch(console.error); }
  await fb.deleteDoc(inside('people', uid())); if (!c.moved) await fb.deleteDoc(ref('schoolkeys', c.key)); await fb.deleteDoc(ref('passes', uid()));
}

// ---- leaving ----
async function close() { shutCampus(); stops.forEach(f => f()); watching.forEach(w => w.stops.forEach(f => f())); await fb.terminate(db); await fb.clearIndexedDbPersistence(db).catch(() => {}); }
// Also clears the copy on this device, in case it's shared
export async function signOut() { await Promise.race([fb.waitForPendingWrites(db), new Promise(r => setTimeout(r, 4000))]); await fb.signOut(auth); await close(); }
export async function deleteAccount() {
  if (!practice) await fb.reauthenticateWithPopup(user, new fb.GoogleAuthProvider(), fb.browserPopupRedirectResolver);
  const gone = [], dates = Object.keys(S.me.days), weeks = [...new Set(dates.map(monday))];
  for (const c of S.crews) for (const [name, field] of [['likes', 'uid'], ['hypes', 'uid'], ['notes', 'uid'], ['nudges', 'from']]) (await fb.getDocs(fb.query(sub('crews', c.id, name), fb.where(field, '==', uid())))).forEach(d => gone.push(d.ref));
  // Crews you left still have your photos, and you're allowed to delete those too
  for (const cid of new Set([...(S.me.was || []), ...S.crews.map(c => c.id)])) for (const [name, ids] of [['photos', dates], ['clips', dates], ['done', dates], ['votes', weeks]]) for (const d of ids) gone.push(ref('crews', cid, name, `${d}_${uid()}`));
  for (let i = 0; i < gone.length; i += 100) { const b = fb.writeBatch(db); gone.slice(i, i + 100).forEach(r => b.delete(r)); await b.commit(); }
  await leaveCampus();
  for (const c of S.crews) await leave(c.id);
  for (const c of S.invites) await decline(c.id);
  const b = fb.writeBatch(db);
  for (const l of S.links) if (l.status !== 'blocked' || l.mine) b.delete(linkTo(l.uid));
  if (S.me.username) { b.delete(ref('usernames', S.me.username)); b.delete(ref('people', uid())); }
  b.delete(ref('users', uid())); await b.commit();
  await fb.deleteUser(user); await close();
}
