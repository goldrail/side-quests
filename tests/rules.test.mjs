// Checks firestore.rules against a practice database. README.md says how to run it.
import { test, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails as no, assertSucceeds as yes } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, writeBatch, getDocs, query, collection, where, arrayUnion, arrayRemove, Timestamp, Bytes, serverTimestamp, increment, orderBy, limit } from 'firebase/firestore';
let env; const as = u => env.authenticatedContext(u).firestore(), out = () => env.unauthenticatedContext().firestore();
const admin = f => env.withSecurityRulesDisabled(c => f(c.firestore()));
const crew = (members, x = {}) => ({ name: 'Crew', owner: members[0], members, invited: [], out: [], key: 'secretkey123', picks: {}, tz: 'UTC', made: '2026-12-21', ...x });
const HOUR = 36e5, soon = () => Timestamp.fromMillis(Date.now() + 5 * HOUR), past = Timestamp.fromMillis(Date.now() - HOUR), pic = Bytes.fromUint8Array(new Uint8Array(100));
const photo = (uid, opens) => ({ uid, date: '2026-12-28', opens, at: past, cap: 'hi', pic }), done = (uid, opens) => ({ uid, date: '2026-12-28', opens, at: past, late: false }), ID = u => `2026-12-28_${u}`;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-rules', firestore: { rules: readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 } }); });
after(() => env.cleanup());
beforeEach(async () => { await env.clearFirestore(); await admin(async d => {
  await setDoc(doc(d, 'crews/c'), crew(['ann', 'bob'])); await setDoc(doc(d, 'cards/c'), { name: 'Crew', tz: 'UTC', rivals: [] });
  await setDoc(doc(d, 'crews/r'), crew(['rae'])); await setDoc(doc(d, 'cards/r'), { name: 'Rivals', tz: 'UTC', rivals: [] });
  for (const u of ['ann', 'bob', 'rae', 'zed']) { await setDoc(doc(d, 'people', u), { username: u, name: u, color: 0 }); await setDoc(doc(d, 'usernames', u), { uid: u }); }
}); });

test('nobody logged out can read anything', async () => { for (const p of ['crews/c', 'cards/c', 'people/ann', 'usernames/ann']) await no(getDoc(doc(out(), p))); });
test('only you can see your progress', async () => { await yes(setDoc(doc(as('ann'), 'users/ann'), { days: {} })); await no(getDoc(doc(as('bob'), 'users/ann'))); });
test('posts from before live posting stay sealed until their Sunday', async () => {
  const opens = soon(); await yes(setDoc(doc(as('ann'), 'crews/c/photos', ID('ann')), photo('ann', opens))); await yes(setDoc(doc(as('ann'), 'crews/c/done', ID('ann')), done('ann', opens)));
  await yes(getDoc(doc(as('ann'), 'crews/c/photos', ID('ann')))); await no(getDoc(doc(as('bob'), 'crews/c/photos', ID('ann'))));
  await no(getDocs(query(collection(as('bob'), 'crews/c/photos'), where('opens', '==', opens)))); await yes(getDocs(query(collection(as('bob'), 'crews/c/done'), where('opens', '==', opens))));
  await no(getDocs(collection(as('bob'), 'crews/c/photos')));
});
test('a live post reaches the crew right away, and rivals only once the week closes', async () => {
  const opens = soon(), live = u => ({ ...photo(u, opens), live: true }), q = u => getDocs(query(collection(as(u), 'crews/c/photos'), where('opens', '==', opens), where('live', '==', true)));
  await yes(setDoc(doc(as('ann'), 'crews/c/photos', ID('ann')), live('ann'))); await yes(getDoc(doc(as('bob'), 'crews/c/photos', ID('ann')))); await yes(q('bob'));
  await no(q('zed')); await no(q('rae')); await no(getDoc(doc(as('rae'), 'crews/c/photos', ID('ann')))); await no(getDoc(doc(as('zed'), 'crews/c/photos', ID('ann'))));
  await yes(updateDoc(doc(as('ann'), 'crews/c/photos', ID('ann')), { cap: 'fixed' })); await no(updateDoc(doc(as('bob'), 'crews/c/photos', ID('ann')), { cap: 'hacked' })); await no(setDoc(doc(as('ann'), 'crews/c/photos', ID('ann')), { ...live('ann'), live: 'yes' }));
  const film = { uid: 'ann', date: '2026-12-28', opens, live: true, type: 'video/mp4', film: Bytes.fromUint8Array(new Uint8Array(2000)) }; await yes(setDoc(doc(as('ann'), 'crews/c/clips', ID('ann')), film)); await yes(getDoc(doc(as('bob'), 'crews/c/clips', ID('ann')))); await no(getDoc(doc(as('rae'), 'crews/c/clips', ID('ann'))));
});
test('after it opens the crew can see photos and strangers can’t', async () => {
  await admin(d => setDoc(doc(d, 'crews/c/photos', ID('ann')), photo('ann', past))); const q = u => query(collection(as(u), 'crews/c/photos'), where('opens', '==', past));
  await yes(getDocs(q('bob'))); await no(getDocs(q('zed'))); await no(getDocs(q('rae')));
});
test('rivals need to add each other first', async () => {
  await admin(d => setDoc(doc(d, 'crews/c/photos', ID('ann')), photo('ann', past))); const q = () => getDocs(query(collection(as('rae'), 'crews/c/photos'), where('opens', '==', past)));
  await yes(updateDoc(doc(as('rae'), 'cards/r'), { rivals: ['c'] })); await no(q()); await yes(updateDoc(doc(as('bob'), 'cards/c'), { rivals: ['r'] })); await yes(q());
  await no(updateDoc(doc(as('rae'), 'cards/c'), { rivals: [] })); await no(getDoc(doc(as('rae'), 'crews/c')));
  await admin(d => setDoc(doc(d, 'crews/c/photos', ID('bob')), photo('bob', soon()))); await no(getDoc(doc(as('rae'), 'crews/c/photos', ID('bob'))));
});
test('you can’t post as someone else, for a crew you’re not in, or after it opened', async () => {
  await no(setDoc(doc(as('bob'), 'crews/c/photos', ID('ann')), photo('ann', soon()))); await no(setDoc(doc(as('zed'), 'crews/c/photos', ID('zed')), photo('zed', soon())));
  await no(setDoc(doc(as('ann'), 'crews/c/photos', ID('ann')), photo('ann', past))); await admin(d => setDoc(doc(d, 'crews/c/photos', ID('ann')), photo('ann', past)));
  await no(setDoc(doc(as('ann'), 'crews/c/photos', ID('ann')), photo('ann', soon()))); await no(deleteDoc(doc(as('bob'), 'crews/c/photos', ID('ann')))); await yes(deleteDoc(doc(as('ann'), 'crews/c/photos', ID('ann'))));
});
test('joining takes the link’s key or an invite', async () => {
  const join = (u, x = {}) => updateDoc(doc(as(u), 'crews/c'), { members: arrayUnion(u), invited: arrayRemove(u), ...x });
  await no(getDoc(doc(as('zed'), 'crews/c'))); await no(join('zed')); await no(join('zed', { via: 'wrongkey1234' })); await no(updateDoc(doc(as('zed'), 'crews/c'), { members: arrayUnion('zed', 'rae'), via: 'secretkey123' })); await yes(join('zed', { via: 'secretkey123' }));
  await yes(updateDoc(doc(as('bob'), 'crews/c'), { invited: arrayUnion('rae') })); await yes(getDoc(doc(as('rae'), 'crews/c'))); await yes(join('rae'));
});
test('a crew stops at 12 people', async () => { await admin(d => updateDoc(doc(d, 'crews/c'), { members: Array.from({ length: 12 }, (_, i) => 'u' + i) })); await no(updateDoc(doc(as('zed'), 'crews/c'), { members: arrayUnion('zed'), invited: arrayRemove('zed'), via: 'secretkey123' })); });
test('only the owner removes people, and they can’t come back', async () => {
  await no(updateDoc(doc(as('bob'), 'crews/c'), { members: arrayRemove('ann'), out: arrayUnion('ann') })); await yes(updateDoc(doc(as('ann'), 'crews/c'), { members: arrayRemove('bob'), out: arrayUnion('bob') }));
  await no(updateDoc(doc(as('bob'), 'crews/c'), { members: arrayUnion('bob'), invited: arrayRemove('bob'), via: 'secretkey123' }));
});
test('leaving hands the crew over, and can’t steal it', async () => { await no(updateDoc(doc(as('bob'), 'crews/c'), { owner: 'bob' })); await no(updateDoc(doc(as('bob'), 'crews/c'), { members: ['ann'], owner: 'bob' })); await yes(updateDoc(doc(as('ann'), 'crews/c'), { members: arrayRemove('ann'), owner: 'bob' })); });
test('usernames belong to one person', async () => {
  const take = (u, name) => { const d = as(u), b = writeBatch(d); b.set(doc(d, 'usernames', name), { uid: u }); b.set(doc(d, 'people', u), { username: name, name: 'N', color: 1 }); return b.commit(); };
  await yes(take('new', 'fresh_name')); await no(take('other', 'fresh_name')); await no(take('other', 'BAD NAME')); await no(setDoc(doc(as('zed'), 'people/zed'), { username: 'ann', name: 'x', color: 0 })); await no(getDocs(collection(as('zed'), 'people')));
});
test('friends: ask, accept, block', async () => {
  const l = u => doc(as(u), 'links/ann_zed'); await no(setDoc(l('ann'), { members: ['ann', 'zed'], from: 'ann', status: 'friends' })); await yes(setDoc(l('ann'), { members: ['ann', 'zed'], from: 'ann', status: 'asked' }));
  await no(updateDoc(l('ann'), { status: 'friends' })); await yes(updateDoc(l('zed'), { status: 'friends' })); await no(getDoc(l('bob'))); await yes(updateDoc(l('zed'), { status: 'blocked', from: 'zed' })); await no(deleteDoc(l('ann'))); await yes(deleteDoc(l('zed')));
});
test('votes, likes and nudges are only yours to make', async () => {
  const d = as('ann'); await yes(setDoc(doc(d, 'crews/c/votes/2026-12-28_ann'), { uid: 'ann', week: '2026-12-28', wins: ['x'] })); await no(setDoc(doc(d, 'crews/c/votes/2026-12-28_bob'), { uid: 'bob', week: '2026-12-28', wins: ['x'] })); await no(setDoc(doc(as('zed'), 'crews/c/likes/p_zed'), { uid: 'zed', week: 'w', photo: 'p' }));
  await yes(setDoc(doc(d, 'crews/c/nudges/d_bob_ann'), { from: 'ann', to: 'bob', date: 'd' })); await no(setDoc(doc(d, 'crews/c/nudges/d_zed_ann'), { from: 'ann', to: 'zed', date: 'd' }));
  await yes(getDocs(query(collection(as('bob'), 'crews/c/nudges'), where('to', '==', 'bob'), where('date', '==', 'd'))));
});

test('clips stay sealed like photos, and only small real ones get in', async () => {
  const opens = soon(), film = (o = {}) => ({ uid: 'ann', date: photo('ann', opens).date, opens, type: 'video/mp4', film: Bytes.fromUint8Array(new Uint8Array(2000)), ...o }), at = u => doc(as(u), 'crews/c/clips', ID('ann'));
  await yes(setDoc(at('ann'), film())); await no(getDoc(at('bob'))); await yes(getDoc(at('ann'))); await no(setDoc(at('ann'), film({ type: 'text/html' }))); await no(setDoc(at('ann'), film({ film: Bytes.fromUint8Array(new Uint8Array(960000)) })));
  await no(setDoc(at('bob'), film())); await no(deleteDoc(at('bob')));
  await admin(d => setDoc(doc(d, 'crews/c/clips', ID('ann')), film({ opens: past }))); await yes(getDoc(at('bob'))); await no(getDoc(at('zed'))); await no(setDoc(at('ann'), film())); await yes(deleteDoc(at('ann')));
});
test('hypes are only yours to give', async () => {
  const id = u => `${ID('bob')}_${u}`, h = u => ({ uid: u, week: '2026-12-28', done: ID('bob') });
  await yes(setDoc(doc(as('ann'), 'crews/c/hypes', id('ann')), h('ann'))); await no(setDoc(doc(as('ann'), 'crews/c/hypes', id('bob')), h('bob'))); await no(setDoc(doc(as('zed'), 'crews/c/hypes', id('zed')), h('zed')));
  await yes(getDoc(doc(as('bob'), 'crews/c/hypes', id('ann')))); await no(deleteDoc(doc(as('bob'), 'crews/c/hypes', id('ann')))); await yes(deleteDoc(doc(as('ann'), 'crews/c/hypes', id('ann'))));
});

// ---- campuses ----
const HEX = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const school = (u, email, x = {}) => env.authenticatedContext('school-' + u, { email, email_verified: true, firebase: { sign_in_provider: 'google.com', identities: { 'google.com': ['g-' + u] } }, ...x }).firestore();
const enroll = async (u, email = `${u}@umich.edu`, campus = 'umich.edu') => { const key = await HEX('g-' + u); await yes(setDoc(doc(school(u, email), 'schoolkeys', key), { campus, who: u })); await yes(setDoc(doc(as(u), 'passes', u), { campus, key })); return key; };
const TODAY = new Date().toISOString().slice(0, 10), PID = u => `${TODAY}_${u}`, P = 'campuses/umich.edu/posts', shared = u => ({ uid: u, date: TODAY, at: serverTimestamp(), cap: 'hi', quest: 'Do it', pic, fires: 0, flags: 0 });
const fire = (u, id, n) => { const d = as(u), b = writeBatch(d), r = doc(d, 'campuses/umich.edu/fires', `${id}_${u}`); b.update(doc(d, P, id), { fires: increment(n) }); n > 0 ? b.set(r, { uid: u, post: id, date: TODAY }) : b.delete(r); return b.commit(); };
const report = (u, id, last) => { const d = as(u), b = writeBatch(d); b.set(doc(d, 'campuses/umich.edu/reports', `${id}_${u}`), { uid: u, post: id, why: 'spam', at: serverTimestamp() }); if (last) { b.delete(doc(d, P, id)); b.set(doc(d, 'campuses/umich.edu/hidden', id), { at: serverTimestamp() }); } else b.update(doc(d, P, id), { flags: increment(1) }); return b.commit(); };
test('only a real school Google account gets you into its campus', async () => {
  const k = await HEX('g-ann'), put = (d, campus = 'umich.edu', key = k) => setDoc(doc(d, 'schoolkeys', key), { campus, who: 'ann' });
  await no(put(school('ann', 'ann@gmail.com'), 'gmail.com')); await no(put(school('ann', 'ann@gmail.com'))); await no(put(school('ann', 'ann@msu.edu'))); await no(put(school('ann', 'ann@umich.edu.evil.com'))); await no(put(school('ann', 'ann@umich.edu', { email_verified: false })));
  await no(put(school('ann', 'ann@umich.edu', { firebase: { sign_in_provider: 'password', identities: { 'google.com': ['g-ann'] } } }))); await no(put(school('ann', 'ann@umich.edu'), 'umich.edu', await HEX('g-bob'))); await no(put(as('ann')));
  await no(setDoc(doc(as('ann'), 'passes/ann'), { campus: 'umich.edu', key: k })); await yes(put(school('ann', 'Ann@med.umich.edu'))); await no(setDoc(doc(as('bob'), 'passes/bob'), { campus: 'umich.edu', key: k })); await no(setDoc(doc(as('ann'), 'passes/ann'), { campus: 'msu.edu', key: k }));
  await yes(setDoc(doc(as('ann'), 'passes/ann'), { campus: 'umich.edu', key: k })); await no(getDoc(doc(as('bob'), 'passes/ann'))); await no(getDoc(doc(as('bob'), 'schoolkeys', k)));
  await yes(setDoc(doc(school('uk', 'x@student.ox.ac.uk'), 'schoolkeys', await HEX('g-uk')), { campus: 'ox.ac.uk', who: 'uk' }));
});
test('a campus is only for its own students, and one school account can’t cover two people', async () => {
  const key = await enroll('ann'); await enroll('zed', 'zed@msu.edu', 'msu.edu'); const see = u => getDocs(query(collection(as(u), P), orderBy('at', 'desc'), limit(20)));
  await yes(setDoc(doc(as('ann'), P, PID('ann')), shared('ann'))); await yes(see('ann')); await no(see('zed')); await no(see('bob')); await no(getDoc(doc(as('zed'), P, PID('ann')))); await no(setDoc(doc(as('zed'), P, PID('zed')), shared('zed')));
  await yes(setDoc(doc(as('ann'), 'campuses/umich.edu/people/ann'), { uid: 'ann', rank: 29000120 })); await no(setDoc(doc(as('ann'), 'campuses/umich.edu/people/ann'), { uid: 'ann', rank: 29009999 })); await no(getDocs(collection(as('zed'), 'campuses/umich.edu/people')));
  await yes(setDoc(doc(school('ann', 'ann@umich.edu'), 'schoolkeys', key), { campus: 'umich.edu', who: 'bob' })); await no(see('ann')); await yes(setDoc(doc(as('bob'), 'passes/bob'), { campus: 'umich.edu', key })); await yes(see('bob')); await yes(deleteDoc(doc(as('ann'), P, PID('ann'))));
});
test('campus posts are your own, dated about now, and start at zero', async () => {
  await enroll('ann'); await enroll('bob'); const put = (u, id, x) => setDoc(doc(as(u), P, id), { ...shared('ann'), ...x });
  await no(put('bob', PID('ann'))); await no(put('ann', PID('ann'), { fires: 50 })); await no(put('ann', '2020-01-01_ann', { date: '2020-01-01' })); await no(put('ann', PID('ann'), { at: past })); await no(put('ann', PID('ann'), { pic: Bytes.fromUint8Array(new Uint8Array(140000)) })); await yes(put('ann', PID('ann')));
  await no(updateDoc(doc(as('ann'), P, PID('ann')), { fires: 9 })); await yes(updateDoc(doc(as('ann'), P, PID('ann')), { cap: 'better', at: serverTimestamp() })); await no(updateDoc(doc(as('bob'), P, PID('ann')), { cap: 'hacked' })); await no(deleteDoc(doc(as('bob'), P, PID('ann'))));
});
test('one like each on campus', async () => {
  await enroll('ann'); await enroll('bob'); const id = PID('ann'); await yes(setDoc(doc(as('ann'), P, id), shared('ann'))); await no(updateDoc(doc(as('bob'), P, id), { fires: 1 })); await yes(fire('bob', id, 1)); await no(fire('bob', id, 1)); await no(fire('ann', id, 1));
  await no(deleteDoc(doc(as('bob'), 'campuses/umich.edu/fires', `${id}_bob`))); await yes(fire('bob', id, -1)); await no(fire('bob', id, -1)); await no(fire('zed', id, 1)); await yes(getDocs(query(collection(as('bob'), 'campuses/umich.edu/fires'), where('uid', '==', 'bob'), where('date', 'in', [TODAY]))));
});
test('three reports take a post down for good, and nobody can do it alone', async () => {
  for (const u of ['ann', 'bob', 'rae', 'zed']) await enroll(u); const id = PID('ann'); await yes(setDoc(doc(as('ann'), P, id), shared('ann')));
  await no(report('bob', id, true)); await yes(report('bob', id)); await no(report('bob', id)); await no(report('ann', id)); await no(updateDoc(doc(as('rae'), P, id), { flags: increment(1) })); await no(deleteDoc(doc(as('ann'), P, id))); await yes(report('rae', id)); await no(report('zed', id));
  await no(setDoc(doc(as('zed'), 'campuses/umich.edu/hidden', id), { at: serverTimestamp() })); await yes(report('zed', id, true)); await no(setDoc(doc(as('ann'), P, id), shared('ann'))); await no(getDoc(doc(as('ann'), 'campuses/umich.edu/reports', `${id}_bob`)));
});
test('you can block somebody you never added', async () => { await yes(setDoc(doc(as('ann'), 'links/ann_zed'), { members: ['ann', 'zed'], from: 'ann', status: 'blocked' })); await no(deleteDoc(doc(as('zed'), 'links/ann_zed'))); await no(setDoc(doc(as('bob'), 'links/bob_zed'), { members: ['bob', 'zed'], from: 'zed', status: 'blocked' })); });
test('comments stay in the crew, and the poster can remove them', async () => {
  const n = (u, x = {}) => ({ uid: u, week: '2026-12-28', post: ID('ann'), text: 'lol', at: serverTimestamp(), ...x }), at = (u, i) => doc(as(u), 'crews/c/notes', i);
  await yes(setDoc(at('bob', 'n1'), n('bob'))); await no(setDoc(at('zed', 'n2'), n('zed'))); await no(setDoc(at('bob', 'n2'), n('ann'))); await no(setDoc(at('bob', 'n2'), n('bob', { text: 'x'.repeat(201) }))); await no(setDoc(at('bob', 'n1'), n('bob', { text: 'edited' })));
  await yes(getDocs(query(collection(as('ann'), 'crews/c/notes'), where('week', '==', '2026-12-28')))); await no(getDocs(query(collection(as('zed'), 'crews/c/notes'), where('week', '==', '2026-12-28')))); await yes(deleteDoc(at('ann', 'n1')));
  await yes(setDoc(at('ann', 'n3'), n('ann'))); await no(deleteDoc(at('bob', 'n3')));
});
test('a crew can say where it is', async () => {
  const c = u => doc(as(u), 'crews/c'); await yes(updateDoc(c('bob'), { place: { '2026-12-30': 'campus' } })); await no(updateDoc(c('zed'), { place: { '2026-12-30': 'city' } })); await no(updateDoc(c('bob'), { place: 'campus' }));
  await no(updateDoc(c('bob'), { place: Object.fromEntries(Array.from({ length: 13 }, (_, i) => ['d' + i, 'city'])) }));
  await yes(setDoc(doc(as('zed'), 'crews/n'), crew(['zed'], { place: { '2026-12-30': 'umich' } }))); await yes(setDoc(doc(as('zed'), 'crews/m'), crew(['zed']))); await no(setDoc(doc(as('zed'), 'crews/o'), crew(['zed'], { place: 'x' })));
});
