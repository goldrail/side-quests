// Draws every screen and handles every tap. What's true lives in state.js, filled by cloud.js or demo.js.
import * as cloud from './cloud.js';
import * as demo from './demo.js';
import { onChange, changed, at, now } from './state.js';
import { TZ, dayKey, addDays, weekday, monday, weekNo, opensAt, instant, clock, niceDate, left } from './time.js';
import { DAYS, PLACES, SPOTS, SCHOOLS, schoolAt, findSchools, OWN, crewSpot, placeName, placeOn, questOn, choices } from './quests.js';
import { XP, LATE_XP, SEAS, bonus, worth, xpOf, weekXp, badges, level, streak } from './progress.js';
import { shot } from './shots.js';
import { createIsland } from './island.js';
import { load, recapImage, isPhone, CLIP, canClip, loadVideo, small } from './photo.js';
import { openEditor } from './editor.js';
import { campusName, WHY } from './campus.js';
import { banner, halo, titleOf, closet, WEEKS } from './looks.js';

const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const COLORS = ['#e02a1b', '#1f49c8', '#0f7d57', '#b8327a', '#b54d00', '#6b43b5', '#17708f', '#4c5560'];
const mq = matchMedia('(prefers-reduced-motion: reduce)'), SITE = location.origin + location.pathname;
const keep = { get: k => { try { return localStorage.getItem('sq-' + k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem('sq-' + k) : localStorage.setItem('sq-' + k, v); } catch {} } };
// Settings that belong to this device: on unless you turned them off
const likes = k => keep.get('off-' + k) !== '1', calm = { get matches() { return mq.matches || keep.get('motion') === 'less'; } }, buzz = p => { if (likes('buzz')) navigator.vibrate?.(p); };
let api = null, editor = null, rack = 'banner', tab = 'island', crewId = keep.get('crew'), place = null, week = null, draft = null, view = null, game = null, isle = null, busy = false, timers = [], easier = '', board = 'week', feedMax = 25, side = 'crew', campusTab = 'posts', campusMax = 20, talk = null, swapped = false, askedPlace = false, askedSpot = false;
const S = () => (api || demo).S;

// ---- small pieces ----
const PATHS = { feed: '<path d="M13 3L5 13.500h6L10 21l9-11h-6.500z"/>', play: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>', island: '<path d="M3 18c3-4 6-5 9-5s6 1 9 5M12 13V6m0 0c-2-2-4-2-6 0m6 0c2-2 4-2 6 0"/>', crew: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.400 3.400 0 0 1 0 6.500M18 14.500c2.4 .8 3.500 2.800 3.500 5.500"/>', friends: '<path d="M12 20S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11-8.500 11z"/>', you: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', crown: '<path d="M4 18h16l1.500-10-5 4L12 5 7.500 12l-5-4z" fill="currentColor" stroke="none"/>', cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>', pic: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 16l5-5 4 4 3-3 4 4"/>', plus: '<path d="M12 5v14M5 12h14"/>', flame: '<path d="M12 21c-4 0-6.500-2.700-6.500-6 0-4 3.500-5.500 4-10 3 1.500 4.500 4 4.500 6.500 1-.5 1.500-1.500 1.500-2.500 2 1.500 3 3.700 3 6 0 3.300-2.500 6-6.500 6z"/>', chat: '<path d="M5 5h14a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 19 16h-7l-4.500 4v-4H5a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 5 5z"/>', dots: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', fire: '<path d="M7 11v9H4v-9zM7 19c3 1.500 6 1.500 9 1 2 0 3-6 3.500-9H14l1-5c0-2-2-2.500-2.500-1L10 10l-3 1.500"/>', down: '<path d="M6 9l6 6 6-6"/>' };
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;
const btn = (a, t, c = '', x = '') => `<button type="button" data-a="${a}" class="${c}" ${x}>${t}</button>`;
const who = id => S().people[id] || { name: 'Someone', username: '', color: 7, xp: 0, streak: 0, last: '' };
const called = id => (id === S().me.uid ? 'You' : who(id).name);
const face = (id, x = '') => { const p = who(id); return `<span class="av ${x}" style="--c:${COLORS[p.color] || COLORS[7]}">${esc([...p.name][0]?.toUpperCase() || '?')}${halo(p.ring)}</span>`; };
// A face you can tap to see their profile
const facing = (id, x = '') => btn('who', face(id, x), 'avb', `data-id="${esc(id)}" aria-label="${esc(called(id))}, profile"`);
const pic = p => (p.src ? `<img src="${esc(p.src)}" alt="">` : p.art ? shot(...p.art) : '');
// A photo you can press play on, if it's a clip
const film = p => pic(p) + (p.vid ? btn('play', ic('play'), 'play', `data-id="${esc(p.id)}" data-cid="${esc(p.cid)}" aria-label="Play ${esc(called(p.uid))}’s clip"`) : '');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const say = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), 3200); };
// Runs something online once at a time, and says so if it fails
async function run(work, done, oops) { if (busy) return false; busy = true; document.body.classList.add('busy'); try { if (await work() === false) return false; if (done) say(done); return true; } catch (e) { console.error(e); const w = e?.code === 'permission-denied' && oops ? oops : api.whyNot(e); if (w) say(w); return false; } finally { busy = false; document.body.classList.remove('busy'); } }

// ---- which crew and week we're looking at ----
const crew = () => S().crews.find(c => c.id === crewId) || S().crews[0] || null;
const rivals = c => (S().cards[c.id]?.rivals || []).filter(r => S().cards[r]?.rivals.includes(c.id));
// Playing on your own. It stops being solo as soon as a friend joins
const solo = c => !!c && c.id === S().me.solo && c.members.length < 2;
const today = c => dayKey(now(), c.tz);
const thisWeek = c => monday(today(c));
// Everything about one crew's week, worked out from the raw lists
function weekOf(c, mon) {
  const st = S(), k = at(c.id, mon), no = weekNo(mon), opens = opensAt(mon, c.tz), t = today(c), done = st.done[k] || [];
  return { mon, k, no, opens, open: now() >= opens, n: no - weekNo(monday(c.made)) + 1, photos: st.photos[k], votes: st.votes[k] || [], likes: st.likes[k] || [], hypes: st.hypes[k] || [], notes: st.notes[k] || [],
    days: DAYS.map((_, i) => { const date = addDays(mon, i), by = done.filter(d => d.date === date); return { i, date, q: questOn(c, date), by: by.map(d => d.uid), late: by.filter(d => d.late).map(d => d.uid), mine: by.some(d => d.uid === st.me.uid), when: date < t ? 'past' : date === t ? 'today' : 'later' }; }) };
}
const shown = () => { const c = crew(); if (!c) return null; const first = monday(c.made); if (!week || week < first || week > thisWeek(c)) week = thisWeek(c); return weekOf(c, week); };
const lastOpened = c => { const t = thisWeek(c), w = weekOf(c, t); if (w.open) return w; const p = addDays(t, -7); return p >= monday(c.made) ? weekOf(c, p) : null; };
const picksLeft = () => Math.max(0, lvl().n - 1 - S().me.used);
const xpNow = () => xpOf(S().me.days, S().me.uid);
const hint = q => (easier === q.id ? `Easy version: ${q.easy}` : S().me.place === 'home' ? `${q.tip} At home: ${q.easy.replace(/^[^?.]{0,40}\? (.)/, (_, a) => a.toUpperCase())}` : q.tip);
const lvl = () => level(xpNow());
function tally(w) { const wins = {}; for (const v of w.votes) for (const id of v.wins) wins[id] = (wins[id] || 0) + 1; for (const l of w.likes) wins[l.photo] = (wins[l.photo] || 0) + .1; return (w.photos || []).filter(p => wins[p.id] >= 1).sort((a, b) => wins[b.id] - wins[a.id]); }

// ---- the panel next to the island ----
function quests(c, w) {
  const d = w.days.find(x => x.when === 'today'), miss = w.days.filter(x => x.when === 'past' && !x.mine), st = S();
  if (draft) return draftPanel(w);
  const nudged = st.nudges.filter(n => n.cid === c.id && n.date === d?.date && !d.mine), others = d.by.filter(u => u !== st.me.uid);
  const extra = miss.length ? `<div class="line"><span>Missed ${miss.length > 2 ? `${miss.length} days` : miss.map(m => DAYS[m.i]).join(' and ')}? ${LATE_XP} XP if you do it late</span>${btn('late', miss.length > 1 ? `Do ${DAYS[miss[0].i]}` : 'Do it', 'soft sm', `data-i="${miss[0].i}"`)}</div>` : '';
  if (d.mine && solo(c)) return `<p class="small top"><span>${niceDate(d.date, { weekday: 'long' })}</span><span>${left(w.opens - now())} until your best of the week</span></p><h2 tabindex="-1">Done for today</h2><p>${w.days.filter(x => x.mine).length} of 7 this week. A new quest lands at midnight.</p><div class="row">${btn('tocampus', st.campus ? 'See your campus' : 'Join a campus', 'main')}${btn('day', 'Look at mine', 'soft', `data-id="${d.i}"`)}</div>${extra}${st.kind === 'demo' ? `<div class="line"><span>Demo only: jump to Sunday night</span>${btn('skip', 'Skip to 8 PM', 'soft sm')}</div>` : ''}`;
  if (d.mine) {
    const waiting = c.members.filter(m => !d.by.includes(m)), can = pickable(c), see = btn('day', others.length ? 'See everyone’s' : 'Look at mine', waiting.length || c.members.length < 2 ? 'soft' : 'main', `data-id="${d.i}"`);
    return `<p class="small top"><span>${niceDate(d.date, { weekday: 'long' })}</span><span>${left(w.opens - now())} until the vote</span></p><h2 tabindex="-1">You posted today</h2><p>${waiting.length ? `${d.by.length} of ${c.members.length} are in. Waiting on ${esc(waiting.slice(0, 3).map(called).join(', '))}${waiting.length > 3 ? ` and ${waiting.length - 3} more` : ''}.` : c.members.length > 1 ? 'Everyone’s in today.' : 'It’s just you so far. Quests are better with people.'}</p>
      <div class="row">${c.members.length < 2 ? btn('invite', 'Invite your friends', 'main') : waiting.length ? btn('nudgeall', waiting.length === 1 ? `Nudge ${esc(called(waiting[0]))}` : 'Nudge them', 'main') : ''}${see}</div>
      ${can ? `<div class="line"><span>You earned a pick. Choose tomorrow’s quest for everyone</span>${btn('picker', 'Pick', 'soft sm')}</div>` : ''}${extra}${st.kind === 'demo' ? `<div class="line"><span>Demo only: jump to the Sunday vote</span>${btn('skip', 'Skip to 8 PM', 'soft sm')}</div>` : ''}`;
  }
  const end = Math.min(w.opens, instant(addDays(d.date, 1), 0, c.tz));
  return `${nudged.length ? `<p class="nudge">${esc([...new Set(nudged.map(n => called(n.from)))].join(' and '))} nudged you</p>` : ''}<p class="small top"><span>${niceDate(d.date, { weekday: 'long' })}, ${d.q.from ? `${esc(d.q.from)} quest, ` : ''}${XP} XP</span><span>${left(end - now())} left</span></p><h2 tabindex="-1" class="q">${esc(d.q.text)}</h2><p>${esc(hint(d.q))}</p>
    ${adders(d.i)}<p class="small">${solo(c) ? 'Just you, no pressure.' : others.length ? `${esc(others.slice(0, 3).map(called).join(', '))}${others.length > 3 ? ` and ${others.length - 3} more` : ''} already posted.` : 'Nobody’s posted yet. Go first.'}${others.length && (w.photos || []).some(p => p.date === d.date) ? ` ${btn('day', 'See what they did', 'link in', `data-id="${d.i}"`)}` : ''}</p>${btn('easier', easier === d.q.id ? 'Show the full version' : 'Can’t do this one? Make it easier', 'link')}${solo(c) && (st.kind === 'demo' ? !swapped : !c.picks?.[d.date]) ? btn('swapask', 'Swap for a different quest', 'link') : ''}${extra}`;
}
const any = () => (canClip() ? 'image/*,video/*' : 'image/*'), pickFile = (i, icon, text, c, x) => `<label class="btn ${c}">${ic(icon)}${text}<input type="file" ${x} data-file="${i}" class="vh"></label>`;
const adders = i => `<div class="row add3 ${isPhone ? 'tall' : ''}">${isPhone ? pickFile(i, 'cam', 'Take photo', 'main', 'accept="image/*" capture="environment"') + (canClip() ? pickFile(i, 'play', 'Film it', 'soft', 'accept="video/*" capture="environment"') : '') + pickFile(i, 'pic', 'From library', 'soft', `accept="${any()}"`) : pickFile(i, 'cam', canClip() ? 'Add a photo or video' : 'Add your photo', 'main', `accept="${any()}"`)}${S().kind === 'demo' && i === 6 ? btn('sample', isPhone ? 'Sample' : 'Use a sample', 'soft') : ''}</div>`;
function draftPanel(w) {
  const d = w.days[draft.i];
  return `<p class="small top"><span>${DAYS[d.i]}${d.when === 'past' ? `, late, ${LATE_XP} XP` : ''}</span></p><h2 tabindex="-1">${esc(d.q.text)}</h2><p>${esc(hint(d.q))}</p>${adders(d.i)}${btn('cancel', d.when === 'past' ? 'Back to today' : 'Never mind', 'link')}`;
}
function opened(c, w) {
  if (place) { const r = S().cards[place], n = (S().photos[at(place, rivalWeek(place))] || []).length; return `<h2 tabindex="-1">${esc(r.name)}</h2><p>${n ? `Their quests can be different from yours. They got ${plural(n, 'photo')} in this week.` : 'Nothing from them this week.'}</p><div class="row">${btn('home', 'Back to our island', 'main')}</div>`; }
  const ph = w.photos, top = tally(w)[0], voted = w.votes.some(v => v.uid === S().me.uid), others = (ph || []).filter(p => p.uid !== S().me.uid).length, cur = w.mon === thisWeek(c);
  if (solo(c) && ph?.length) return `<h2 tabindex="-1">${voted && top ? 'Your best of the week' : `Week ${w.n} is done`}</h2><p>${voted && top ? `${esc(top.cap || w.days.find(d => d.date === top.date).q.text)}. ` : ''}You did ${plural(ph.length, 'quest')}. ${voted ? 'New ones start Monday.' : ph.length > 1 ? 'Tap the island to look back, then pick your favorite.' : 'Tap the island to look back.'}</p><div class="row">${voted ? btn('recap', 'See the recap', 'main') : ph.length > 1 ? btn('vote', 'Pick your best', 'main') : ''}${btn('tour', 'Look back', 'soft')}</div>${cur ? '' : btn('now', 'Go to this week', 'link')}`;
  const nextUp = cur ? `Monday’s quest: ${questOn(c, addDays(w.mon, 7)).text}.` : '';
  if (!ph) return `<h2 tabindex="-1">Week ${w.n}</h2><p>Getting everyone’s photos…</p>`;
  if (!ph.length) return `<h2 tabindex="-1">Week ${w.n} was quiet</h2><p>Nobody did a quest that week. ${esc(nextUp)}</p>${cur ? '' : `<div class="row">${btn('now', 'Go to this week', 'main')}</div>`}`;
  return `<h2 tabindex="-1">${voted && top ? `${esc(called(top.uid))} went hardest` : `Week ${w.n} is done`}</h2><p>${voted ? `${plural(w.votes.length, 'person')}`.replace('persons', 'people') + ` voted so far. ${esc(nextUp)}` : `${plural(ph.length, 'photo')} from ${plural(new Set(ph.map(p => p.uid)).size, 'person').replace('persons', 'people')}. Tap anything on the island to see everyone’s version, then vote.`}</p>
    <div class="row">${voted ? btn('recap', 'See the recap', 'main') + btn('tour', 'Look again', 'soft') : (others > 1 ? btn('vote', 'Go vote', 'main') + btn('tour', 'See everyone’s', 'soft') : btn('tour', 'See everyone’s', 'main'))}</div>${rivals(c).length ? btn('nxt', 'Visit rival islands', 'link') : cur ? '' : btn('now', 'Go to this week', 'link')}`;
}
const pickable = c => { if (solo(c)) return false; const t = addDays(today(c), 1); return picksLeft() > 0 && !c.picks?.[t]; };
const rivalWeek = () => week;

// ---- the other pages ----
function crewPage(c, w) {
  if (solo(c)) return soloPage(c, w);
  if (!c) return `<h1 tabindex="-1">No crew yet</h1><p>Start one, then send your friends the link. Or play on your own.</p><div class="row">${btn('newcrew', 'Start a crew', 'main')}${btn('joinask', 'I have a link', 'soft')}</div>${btn('playsolo', 'Play solo', 'link')}`;
  const st = S(), won = tally(w)[0]?.uid, voted = w.votes.length > 0;
  const rows = c.members.map(id => { const days = w.days.map(d => (d.by.includes(id) ? (d.late.includes(id) ? 'half' : 'on') : '')); return { id, days, xp: days.reduce((t, x, i) => t + worth(id, w.days[i].date, x === 'on' ? 1 : x ? .5 : 0), 0) }; }).sort((a, b) => b.xp - a.xp || a.id.localeCompare(b.id));
  const first = monday(c.made), past = []; for (let m = addDays(thisWeek(c), -7); m >= first && past.length < 30; m = addDays(m, -7)) past.push(m);
  const mine = c.owner === st.me.uid, rv = S().cards[c.id]?.rivals || [];
  return `<h1 tabindex="-1">${esc(c.name)}</h1><p>${plural(c.members.length, 'person').replace('persons', 'people')}, week ${w.n}${st.crews.length > 1 ? `, one of your ${st.crews.length} crews` : ''}</p>
    <div class="row">${btn('invite', 'Invite people', 'main')}${btn('crews', 'Switch crew', 'soft')}</div>
    <h2>${w.mon === thisWeek(c) ? 'This week' : `Week ${w.n}`}</h2><ul class="list board">${rows.map(r => `<li>${facing(r.id)}<div><b>${esc(called(r.id))}${voted && won === r.id ? ` <span class="cr">${ic('crown')}went hardest</span>` : ''}</b><span class="dots" role="img" aria-label="${r.days.filter(Boolean).length} of 7 quests">${r.days.map(x => `<i class="${x}"></i>`).join('')}</span></div><strong>${r.xp}<small> XP</small></strong>${mine && r.id !== st.me.uid ? btn('kickask', ic('x'), 'icon', `data-id="${esc(r.id)}" aria-label="Remove ${esc(called(r.id))}"`) : ''}</li>`).join('')}</ul>
    ${past.length ? `<h2>Past islands</h2><div class="chips">${past.map(m => btn('go', `Week ${weekNo(m) - weekNo(first) + 1}<small>${niceDate(m)}</small>`, '', `data-week="${m}"`)).join('')}</div>` : ''}
    <h2>Rival crews</h2><p>Once the week ends on Sunday you can visit each other’s islands. Both crews have to add each other.</p>${rv.length ? `<ul class="list">${rv.map(r => { const k = st.cards[r], ok = k?.rivals.includes(c.id); return `<li><div><b>${esc(k?.name || 'A crew')}</b><small>${ok ? 'You can see each other’s islands' : 'Waiting for them to add you back'}</small></div>${btn('unrival', ic('x'), 'icon', `data-id="${esc(r)}" aria-label="Remove ${esc(k?.name || 'crew')}"`)}</li>`; }).join('')}</ul>` : ''}<div class="row">${btn('rivallink', 'Copy our rival link', 'soft')}${rv.length < 3 ? btn('rivalask', 'Add a rival', 'soft') : ''}</div>
    <h2>Crew settings</h2><div class="sets">${spotRow(c)}</div><div class="row wrap">${btn('renameask', 'Rename', 'soft')}${btn('newkey', 'Reset invite link', 'soft')}${btn('leaveask', 'Leave crew', 'soft')}</div>`;
}
const spotRow = c => { const k = placeOn(c, '9999'); return rowOf('spotask', solo(c) ? 'Where you are' : 'Where your crew is', k === 'campus' ? 'On a campus. Pick your school to get its own quests' : k ? `${placeName(k)}. Quests are picked to match` : 'Get quests made for where you live'); };
function soloPage(c, w) {
  const st = S(), past = [], first = monday(c.made); for (let m = addDays(thisWeek(c), -7); m >= first && past.length < 30; m = addDays(m, -7)) past.push(m);
  return `<h1 tabindex="-1">Playing solo</h1><p>Your own island and your own streak. Only you see what you post, unless you share it with your campus.</p>
    <h2>${w.mon === thisWeek(c) ? 'This week' : `Week ${w.n}`}</h2><ul class="list board"><li>${facing(st.me.uid)}<div><b>${plural(w.days.filter(d => d.mine).length, 'quest')}</b><span class="dots" role="img" aria-label="${w.days.filter(d => d.mine).length} of 7 quests">${w.days.map(d => `<i class="${d.mine ? (d.late.length ? 'half' : 'on') : ''}"></i>`).join('')}</span></div></li></ul>
    ${past.length ? `<h2>Past islands</h2><div class="chips">${past.map(m => btn('go', `Week ${weekNo(m) - weekNo(first) + 1}<small>${niceDate(m)}</small>`, '', `data-week="${m}"`)).join('')}</div>` : ''}
    <h2>Your quests</h2><div class="sets">${spotRow(c)}</div>
    <h2>Find people</h2><div class="sets">${rowOf('tocampus', st.campus ? `See ${esc(campusName(st.campus.id))}` : 'Join your campus', 'See what everyone there is posting')}${rowOf('newcrew', 'Start a crew', 'Do quests with friends. You can keep your solo island too')}${rowOf('joinask', 'I have a link', 'Join somebody’s crew')}${st.crews.length > 1 ? rowOf('crews', 'Switch crew', '') : ''}</div>
    <div class="row wrap">${btn('leaveask', 'Stop playing solo', 'soft')}</div>`;
}
function friendsPage() {
  const st = S(), l = st.links, pal = l.filter(x => x.status === 'friends'), asks = l.filter(x => x.status === 'asked' && !x.mine), sent = l.filter(x => x.status === 'asked' && x.mine), c = crew();
  const row = (x, more, sub) => `<li>${facing(x.uid)}<div><b>${esc(who(x.uid).name)}</b><small>${sub || '@' + esc(who(x.uid).username)}</small></div>${more}</li>`;
  const run2 = id => { const p = who(id), ok = p.last >= addDays(dayKey(now(), TZ), -3); return `Level ${level(p.xp).n}${ok && p.streak ? `, ${plural(p.streak, 'day')} in a row` : ''}`; };
  const mon = monday(dayKey(now(), TZ)), pts = id => (id === st.me.uid ? (board === 'week' ? weekXp(st.me.days, id, mon) : xpNow()) : board === 'week' ? (who(id).wk === mon ? who(id).wxp || 0 : 0) : who(id).xp);
  const ranks = pal.map(x => x.uid).concat(st.me.uid).map(id => ({ id, n: pts(id) })).sort((a, b) => b.n - a.n || a.id.localeCompare(b.id));
  const mineRun = streak(st.me.days, dayKey(now(), TZ)).count;
  return `<h1 tabindex="-1">Friends</h1><form id="add" class="add"><label for="find">Add by username</label><div><i>@</i><input id="find" maxlength="16" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${st.kind === 'demo' ? 'try sol or lena' : 'theirname'}"><button class="main">Add</button></div></form><div class="row">${btn('friendlink', 'Send your friend link', 'soft')}</div>
    ${asks.length ? `<h2>Wants to be friends</h2><ul class="list">${asks.map(x => row(x, btn('accept', 'Accept', 'main sm', `data-id="${esc(x.uid)}"`) + btn('drop', ic('x'), 'icon', `data-id="${esc(x.uid)}" aria-label="No thanks"`))).join('')}</ul>` : ''}
    <h2>Leaderboard</h2>${pal.length ? `<div class="seg" role="group" aria-label="Which scores">${[['week', 'This week'], ['all', 'All time']].map(([k, t]) => btn('board', t, '', `data-k="${k}" aria-pressed="${board === k}"`)).join('')}</div><ol class="list ranks">${ranks.map(({ id, n }) => `<li class="${id === st.me.uid ? 'me2' : ''}"><i>${1 + ranks.filter(r => r.n > n).length}</i>${facing(id)}<div><b>${esc(called(id))}</b><small>${id === st.me.uid ? `Level ${lvl().n}${mineRun ? `, ${plural(mineRun, 'day')} in a row` : ''}` : run2(id) + (c?.members.includes(id) ? ', in your crew' : '')}</small></div><strong>${n}<small> XP</small></strong>${id === st.me.uid ? '<span class="icon"></span>' : btn('who', ic('r'), 'icon', `data-id="${esc(id)}" aria-label="More about ${esc(who(id).name)}"`)}</li>`).join('')}</ol>` : '<p>Nobody yet. Add someone by username, or send them your link.</p>'}
    ${sent.length ? `<h2>Waiting for them</h2><ul class="list">${sent.map(x => row(x, btn('drop', 'Cancel', 'soft sm', `data-id="${esc(x.uid)}"`))).join('')}</ul>` : ''}
    ${l.some(x => x.status === 'blocked' && x.mine) ? `<h2>Blocked</h2><ul class="list">${l.filter(x => x.status === 'blocked' && x.mine).map(x => row(x, btn('drop', 'Unblock', 'soft sm', `data-id="${esc(x.uid)}"`))).join('')}</ul>` : ''}`;
}
// The switch between your crews and your campus
const feedTop = () => `<h1 tabindex="-1">Feed</h1><div class="seg wide" role="group" aria-label="Whose posts">${[['crew', 'Friends'], ['campus', S().campus ? esc(campusName(S().campus.id)) : 'Campus']].map(([k, t]) => btn('feedside', t, '', `data-k="${k}" aria-pressed="${side === k}"`)).join('')}</div>`;
const shut = id => S().links.some(l => l.uid === id && l.status === 'blocked');
function campusPage() {
  const st = S(), c = st.campus, me = st.me.uid, t = dayKey(now(), TZ), wk = weekNo(monday(t));
  if (!c || c.moved) return `${feedTop()}<div class="empty"><h2>${c ? 'That school account moved' : 'See what your whole school is doing'}</h2><p>${c ? 'It’s being used on a different Side quests account now. Join again to bring it back here.' : 'See what people at your school are posting, climb the campus leaderboard and find new friends.'}</p><div class="row">${btn('campusask', 'Join my campus', 'main')}</div></div>`;
  const name = esc(campusName(c.id)), posts = (c.posts || []).filter(p => !shut(p.uid) && !keep.get('hid-' + p.id)), ppl = (c.people || []).filter(p => !shut(p.uid)), pts = p => (p.week === wk ? p.xp : 0), on = ppl.filter(p => pts(p) > 0), rest = ppl.filter(p => !pts(p));
  const add = id => { const l = st.links.find(x => x.uid === id); return id === me ? '' : !l ? btn('befriend', 'Add', 'soft sm', `data-id="${esc(id)}" aria-label="Add ${esc(who(id).name)}"`) : l.status === 'friends' ? '<small>Friends</small>' : l.mine ? '<small>Asked</small>' : btn('accept', 'Accept', 'main sm', `data-id="${esc(id)}"`); };
  const row = (p, n) => `<li class="${p.uid === me ? 'me2' : ''}">${n ? `<i>${n}</i>` : ''}${facing(p.uid)}<div><b>${esc(called(p.uid))}</b><small>${n ? `${pts(p)} XP` : `Level ${level(who(p.uid).xp).n}`}</small></div>${add(p.uid)}</li>`; let day = '';
  const post = p => { const mine = p.uid === me, lit = c.fires.has(p.id); return `<li class="post shown" data-key="c${esc(p.id)}"><header>${facing(p.uid)}<div><b>${esc(called(p.uid))}</b><small>${clock(p.at)}, level ${mine ? lvl().n : level(who(p.uid).xp).n}</small></div>${mine ? btn('offcampus', ic('dots'), 'icon', `data-date="${esc(p.date)}" aria-label="Your campus post"`) : btn('campusmore', ic('dots'), 'icon', `data-id="${esc(p.id)}" aria-label="Report or block"`)}</header><div class="print">${pic(p)}</div><div class="under"><div>${p.cap ? `<p class="said">${esc(p.cap)}</p>` : ''}<p class="asked">${esc(p.quest)}</p></div>${mine ? `<span class="like still">${ic('fire')}<span>${p.fires || ''}</span></span>` : btn('campuslike', `${ic('fire')}<span>${p.fires || ''}</span>`, `like ${lit ? 'on' : ''}`, `data-id="${esc(p.id)}" aria-pressed="${lit}" aria-label="Goes hard, ${p.fires}"`)}</div></li>`; };
  const tabs = `<div class="chips two" role="group" aria-label="Posts or leaderboard">${[['posts', 'Posts'], ['board', 'Leaderboard']].map(([k, x]) => btn('campustab', x, '', `data-k="${k}" aria-pressed="${campusTab === k}"`)).join('')}</div>`;
  if (campusTab === 'board') return `${feedTop()}${tabs}${!c.people ? '<p>Getting the leaderboard…</p>' : `<h2>This week</h2>${on.length ? `<ol class="list ranks">${on.map(p => row(p, 1 + on.filter(x => pts(x) > pts(p)).length)).join('')}</ol>` : '<p>Nobody’s on the board yet this week. One quest puts you first.</p>'}${rest.length ? `<h2>Also here</h2><ul class="list">${rest.map(p => row(p)).join('')}</ul>` : ''}<div class="row">${btn('campuslink', 'Invite people from school', 'soft')}</div>`}`;
  return `${feedTop()}${tabs}${!c.posts ? '<p>Getting posts…</p>' : posts.length ? posts.map(p => { const k = dayKey(p.at, TZ), h = k !== day ? `${day ? '</ul>' : ''}<h2>${k === t ? 'Today' : k === addDays(t, -1) ? 'Yesterday' : niceDate(k, { weekday: 'long', month: 'short', day: 'numeric' })}</h2><ul class="list feed">` : ''; day = k; return h + post(p); }).join('') + '</ul>' + (c.posts.length >= campusMax ? `<div class="row">${btn('campusolder', 'Show more', 'soft')}</div>` : '') : `<div class="empty"><h2>You could be first</h2><p>Nobody at ${name} has shared a quest yet. When you post one, turn on “Also share to ${name}”.</p><div class="row">${btn('campuslink', 'Invite people from school', 'soft')}</div></div>`}`;
}
// ---- comments ----
const notesOn = (cid, mon, id) => (S().notes[at(cid, mon)] || []).filter(n => n.post === id);
const noteRows = () => { const l = notesOn(talk.cid, talk.week, talk.id), me = S().me.uid; return l.length ? l.map(n => `<li data-key="${esc(n.id)}">${facing(n.uid)}<div><b>${esc(called(n.uid))}</b><p>${esc(n.text)}</p></div>${n.uid === me || talk.id.endsWith(`_${me}`) ? btn('dropnote', ic('x'), 'icon', `data-id="${esc(n.id)}" aria-label="Delete this comment"`) : ''}</li>`).join('') : '<li class="none">No comments yet.</li>'; };
const redoNotes = () => { const el = $('#notes'); if (el && talk) { const n = el.children.length; put(el, noteRows()); if (el.children.length > n) el.lastElementChild.scrollIntoView({ block: 'nearest' }); } };
const chatBtn = (cid, week, id) => { const n = notesOn(cid, week, id).length; return btn('notes', `${ic('chat')}<span>${n || ''}</span>`, 'like', `data-id="${esc(id)}" data-cid="${esc(cid)}" data-week="${week}" aria-label="Comments, ${n}"`); };
// Everyone's posts, newest first
function feedPage() {
  const st = S(), items = [], seen = new Set(), t = dayKey(now(), TZ);
  for (const c of st.crews) for (const m of [thisWeek(c), addDays(thisWeek(c), -7)]) {
    if (m < monday(c.made)) continue; const w = weekOf(c, m), days = Object.fromEntries(w.days.map(d => [d.date, d]));
    for (const d of st.done[w.k] || []) { const key = `${d.date}_${d.uid}`; if (!days[d.date] || seen.has(key)) continue; seen.add(key); items.push({ at: d.at, d, c, w, key, q: days[d.date].q, p: w.photos?.find(p => p.id === key) }); }
    for (const d of w.days) if (c.members.length > 1 && c.members.every(x => d.by.includes(x))) items.push({ all: d, c, at: Math.max(...st.done[w.k].filter(x => x.date === d.date).map(x => x.at)) + 1 });
  }
  for (const l of st.links) { const p = who(l.uid); if (l.status === 'friends' && p.last && p.last >= addDays(t, -1) && !seen.has(`${p.last}_${l.uid}`)) items.push({ pal: l.uid, date: p.last, at: instant(p.last, 0, TZ) }); }
  items.sort((a, b) => b.at - a.at); let day = '';
  const cheer = (a, icon, list, on, x, label) => btn(a, `${ic(icon)}<span>${list.length || ''}</span>`, `like ${on ? 'on' : ''}`, `${x} aria-pressed="${on}" aria-label="${label}, ${list.length}"`);
  const run = (id, date) => { const s = id === st.me.uid ? streak(st.me.days, t).count : who(id).streak, last = id === st.me.uid ? Object.keys(st.me.days).sort().pop() : who(id).last; return last === date && s > 1 ? `, ${s} days in a row` : ''; };
  const lastNote = (c, w, id) => { const l = notesOn(c.id, w.mon, id), n = l.at(-1); return n ? btn('notes', `<b>${esc(called(n.uid))}</b> ${esc(n.text)}`, 'talk', `data-id="${esc(id)}" data-cid="${esc(c.id)}" data-week="${w.mon}"`) : ''; };
  const one = it => {
    if (it.all) return `<li class="full">${ic('check')}<div><b>${esc(it.c.name)} is all in</b><small>Everyone did ${DAYS[it.all.i]}’s quest</small></div></li>`;
    if (it.pal) return `<li>${facing(it.pal)}<div><b>${esc(called(it.pal))} did a quest</b><small>With another crew${run(it.pal, it.date)}</small></div></li>`;
    const { d, w, c, p, key, q } = it, mine = d.uid === st.me.uid, x = `data-id="${esc(p ? p.id : key)}" data-cid="${esc(c.id)}" data-week="${w.mon}"`, fans = (p ? w.likes.filter(l => l.photo === p.id) : w.hypes.filter(h => h.done === key)), on = fans.some(f => f.uid === st.me.uid);
    const names = fans.map(f => called(f.uid)).slice(0, 2).join(' and '), more = fans.length > 2 ? ` and ${fans.length - 2} more` : '';
    return `<li class="post ${p ? 'shown' : ''}" data-key="${esc(c.id + key)}"><header>${facing(d.uid)}<div><b>${esc(called(d.uid))}</b><small>${clock(d.at)}${st.crews.length > 1 ? `, ${esc(c.name)}` : ''}${d.late ? ', late' : ''}${run(d.uid, d.date)}</small></div>${mine ? btn('manage', ic('dots'), 'icon', `data-date="${d.date}" data-cid="${esc(c.id)}" aria-label="Edit your post"`) : ''}</header>
      ${p ? `<div class="print" data-a="zoom" data-id="${esc(p.id)}" data-cid="${esc(c.id)}" data-week="${w.mon}">${film(p)}</div>` : ''}<div class="under"><div>${p?.cap ? `<p class="said">${esc(p.cap)}</p>` : ''}<p class="asked">${esc(q.text)}</p>${p || w.open || !w.photos ? '' : `<span class="shut2">${ic('lock')}Posted before the update, so it opens Sunday at 8</span>`}${fans.length ? `<small>${esc(names)}${more} ${p ? 'said it goes hard' : 'hyped it'}</small>` : ''}${p ? lastNote(c, w, key) : ''}</div><div class="acts">${p ? chatBtn(c.id, w.mon, key) : ''}${mine ? '' : p ? cheer('like', 'fire', fans, on, x, 'Goes hard') : cheer('hype', 'flame', fans, on, x, 'Hype them up')}</div></div></li>`;
  };
  return `${feedTop()}${items.length ? items.slice(0, feedMax).map(it => { const k = dayKey(it.at, TZ), head = k !== day ? `${day ? '</ul>' : ''}<h2>${k === t ? 'Today' : k === addDays(t, -1) ? 'Yesterday' : niceDate(k, { weekday: 'long', month: 'short', day: 'numeric' })}</h2><ul class="list feed">` : ''; day = k; return head + one(it); }).join('') + '</ul>' + (items.length > feedMax ? `<div class="row">${btn('more', 'Show more', 'soft')}</div>` : '') : `<p>Nothing yet. When you or your friends post a quest, it shows up here.</p><div class="row">${crew() ? btn('invite', 'Invite your friends', 'main') : btn('newcrew', 'Start a crew', 'main')}</div>`}`;
}
// ---- profiles ----
const EASY = { first: ['total', 1], ten: ['total', 10], quarter: ['total', 25], fifty: ['total', 50], hundred: ['total', 100], three: ['best', 3], seven: ['best', 7], two: ['best', 14], month: ['best', 30] };
const dayOf = () => dayKey(now(), TZ), closetNow = () => closet(S().me.days, S().me.uid, dayOf(), S().me.won.length);
const head = (id, p = who(id)) => `<div class="cover">${banner(p.banner, COLORS[p.color])}</div><div class="idc">${face(id, 'xl')}<h1 tabindex="-1">${esc(p.name)}</h1><p class="handle">@${esc(p.username)}${titleOf(p.title) ? `<span class="title">${titleOf(p.title)}</span>` : ''}</p>${p.bio ? `<p class="bio">${esc(p.bio)}</p>` : ''}</div>`;
function profile(id) {
  const st = S(), me = id === st.me.uid, p = who(id), t = dayOf(), v = me ? lvl() : level(p.xp), s = me ? streak(st.me.days, t) : { count: p.last >= addDays(t, -3) ? p.streak : 0, best: p.best, total: p.total }, cal = p.cal || '', did = [...cal].filter(x => x !== '0').length;
  const from = addDays(monday(p.day || t), -7 * (WEEKS - 1)), since = p.since && p.since > from ? p.since : from, span = p.since ? Math.max(1, Math.round((Date.parse(p.day || t) - Date.parse(since)) / 864e5) + 1) : 0;
  const by = DAYS.map((_, i) => [...cal].filter((x, k) => k % 7 === i && x !== '0').length), fav = did > 3 ? by.indexOf(Math.max(...by)) : -1, posts = st.crews.flatMap(c => Object.entries(st.photos).filter(([k]) => k.startsWith(c.id + '/')).flatMap(([, l]) => l)).filter((x, i, l) => x.uid === id && l.findIndex(y => y.id === x.id) === i).sort((a, b) => b.at - a.at);
  const fires = Object.entries(st.likes).flatMap(([, l]) => l).filter(l => l.photo.endsWith(`_${id}`)).length, both = me ? 0 : [...cal].filter((x, i) => x !== '0' && st.me.days[addDays(from, i)]).length;
  const got = me ? badges(st.me.days, id, t) : badges({}, id, t).filter(b => EASY[b.key] && p[EASY[b.key][0]] >= EASY[b.key][1]).map(b => ({ ...b, got: true }));
  const facts = [['Shows up', span ? `${Math.min(100, Math.round(did / span * 100))}% of days` : 'Just started'], fav >= 0 && ['Best day', ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'][fav]], ['Fires lately', String(fires)], both ? ['Days you both posted', String(both)] : ['Total XP', String(me ? xpNow() : p.xp)]].filter(Boolean);
  const cells = Array.from({ length: WEEKS * 7 }, (_, i) => `<i class="${['', 'on', 'half'][cal[i] || 0]}${i >= cal.length ? ' off' : ''}"></i>`).join('');
  return `${head(id)}<div class="body">${me ? `<div class="row">${btn('dress', 'Customize', 'main')}${btn('editme', 'Edit profile', 'soft')}</div>` : relation(id)}
    <dl class="nums">${[[s.total, 'Quests'], [s.count, 'Streak'], [s.best, 'Best streak'], [me ? st.me.won.length : p.wins, 'Weeks won']].map(([n, l]) => `<div><dd>${n || 0}</dd><dt>${l}</dt></div>`).join('')}</dl>
    <div class="lvbar"><b>Level ${v.n}</b><span>${v.need - v.into} XP to level ${v.n + 1}</span><i><em style="width:${Math.max(3, v.into / v.need * 100)}%"></em></i></div>
    <h2>Last ${WEEKS} weeks</h2><div class="cal" role="img" aria-label="${plural(did, 'quest')} in the last ${WEEKS} weeks">${cells}</div>
    <dl class="facts">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    ${posts.length ? `<h2>Recent posts</h2><div class="grid3">${posts.slice(0, 12).map(x => `<button type="button" data-a="zoom" data-id="${esc(x.id)}" data-cid="${esc(x.cid)}" data-week="${monday(x.date)}" aria-label="${esc(x.cap || 'Post')}">${pic(x)}${x.vid ? ic('play') : ''}</button>`).join('')}</div>` : ''}
    ${got.length ? `<h2>Badges</h2><div class="badges">${got.map(b => `<div class="${b.got ? 'got' : ''}"><i aria-hidden="true">${b.got ? b.mark : ic('lock')}</i><b>${b.name}</b><small>${b.how}</small></div>`).join('')}</div>` : ''}</div>`;
}
// What you can do from someone's profile, depending on how you know them
function relation(id) {
  const c = crew(), l = S().links.find(x => x.uid === id), x = `data-id="${esc(id)}"`, ask = c && !c.members.includes(id) && l?.status === 'friends' && !c.invited.includes(id);
  const main = !l ? btn('befriend', 'Add friend', 'main', x) : l.status === 'asked' ? (l.mine ? btn('drop', 'Cancel request', 'soft', x) : btn('accept', 'Accept', 'main', x)) : l.status === 'blocked' ? (l.mine ? btn('drop', 'Unblock', 'soft', x) : '') : ask ? btn('askin', `Invite to ${esc(c.name)}`, 'main', x) : '<span class="btn soft still">Friends</span>';
  return `<div class="row">${main}${l?.status === 'blocked' ? '' : btn('unfriend', 'More', 'soft', x)}</div>`;
}
const youPage = () => `<div class="tools2">${btn('settings', ic('gear'), 'icon', 'aria-label="Settings"')}</div>${profile(S().me.uid)}`;
const swap = (k, title, text, on) => `<label class="set"><div><b>${title}</b>${text ? `<small>${text}</small>` : ''}</div><input type="checkbox" role="switch" data-set="${k}" ${on ? 'checked' : ''}></label>`;
const rowOf = (a, title, text, end = ic('r')) => `<button type="button" class="set" data-a="${a}"><div><b>${title}</b>${text ? `<small>${text}</small>` : ''}</div>${end}</button>`;
function settingsPage() {
  const st = S(), look = keep.get('look') || 'auto', total = Object.keys(st.me.days).length, blocked = st.links.filter(x => x.status === 'blocked' && x.mine), demoing = st.kind === 'demo';
  return `<div class="back">${btn('tab', ic('l'), 'icon', 'data-k="you" aria-label="Back to your profile"')}<h1 tabindex="-1">Settings</h1></div>
    <h2>Look</h2><div class="seg" role="group" aria-label="Light or dark">${[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([k, t]) => btn('look', t, '', `data-k="${k}" aria-pressed="${look === k}"`)).join('')}</div>
    <p class="lab">Sea color</p><div class="seas">${SEAS.map(([n, k, name]) => `<button type="button" data-a="sea" data-k="${k}" data-need="${total < n ? n : ''}" aria-pressed="${(st.me.sea || 'tide') === k}"><i data-sea="${k}">${total < n ? ic('lock') : (st.me.sea || 'tide') === k ? ic('check') : ''}</i><span>${name}</span></button>`).join('')}</div>
    <h2>Posting</h2><div class="sets">${swap('copy', 'Save a copy of my photos', 'Downloads the finished version when you post', keep.get('copy') === '1')}${swap('quiet', 'Start videos muted', '', keep.get('quiet') === '1')}${rowOf('whereask', 'Where you are', S().me.place ? `${placeName(S().me.place)}. Picks quests for your own crews` : 'Get quests that fit where you live')}</div>
    <h2>Feel</h2><div class="sets">${swap('party', 'Confetti', 'When you finish a quest', likes('party'))}${'vibrate' in navigator && isPhone ? swap('buzz', 'Vibration', '', likes('buzz')) : ''}${swap('motion', 'Less movement', 'Stops the island spinning and most animations', calm.matches)}</div>
    <h2>Campus</h2><div class="sets">${st.campus ? rowOf('campusout', `Leave ${esc(campusName(st.campus.id))}`, 'Takes down what you shared there') : rowOf('campusask', 'Join your campus', 'With your school Google account')}</div>
    <h2>Reminders</h2><div class="sets">${rowOf('remind', 'Daily reminder', 'Adds it to your calendar')}${rowOf('install', 'Put it on your home screen', 'Opens like an app')}</div>
    <h2>Privacy</h2><p class="small">Your crew sees a post as soon as you share it. Rival crews see it after Sunday at 8. Your campus only sees posts you choose to share there. Anyone logged in who finds you can see your profile and stats. Whoever runs the app can see what’s saved.</p>${blocked.length ? `<ul class="list">${blocked.map(x => `<li>${face(x.uid)}<div><b>${esc(who(x.uid).name)}</b><small>Blocked</small></div>${btn('drop', 'Unblock', 'soft sm', `data-id="${esc(x.uid)}"`)}</li>`).join('')}</ul>` : ''}
    <h2>${demoing ? 'Demo' : 'Account'}</h2><div class="sets">${rowOf('how', 'How it works', '')}${demoing ? rowOf('exit', 'Log in for real', 'The people and pictures here are made up') + rowOf('reset', 'Start the demo over', '') : rowOf('editme', 'Name and username', `@${esc(st.me.username)}`) + rowOf('out', 'Log out', '') + rowOf('deleteask', 'Delete my account', 'Removes your posts, friends and username')}</div>`;
}
// Banners, rings and titles to put on
function dressing() {
  const p = who(S().me.uid), all = closetNow(), left = [...all.banner, ...all.ring].filter(x => !x.got).length, on = p[rack] || { banner: 'plain', ring: 'none', title: '' }[rack];
  const card = x => `<button type="button" data-a="puton" data-kind="${rack}" data-k="${x.key}" data-how="${x.got ? '' : esc(x.how)}" aria-pressed="${on === x.key}" class="${x.got ? '' : 'locked'}">${rack === 'banner' ? banner(x.key, COLORS[p.color]) : rack === 'ring' ? `<span class="av xl" style="--c:${COLORS[p.color]}">${halo(x.key)}</span>` : ''}<b>${x.name}</b><small>${x.got ? (on === x.key ? 'Wearing it' : '') : `${ic('lock')}${x.how}`}</small></button>`;
  return `<div class="try">${head(S().me.uid)}</div><div class="body"><div class="seg" role="group" aria-label="What to change">${[['banner', 'Banners'], ['ring', 'Rings'], ['title', 'Titles']].map(([k, t]) => btn('rack', t, '', `data-k="${k}" aria-pressed="${rack === k}"`)).join('')}</div><div class="rack rk-${rack}">${all[rack].map(card).join('')}</div><p class="small">${left ? `${left} more banners and rings to unlock by doing quests, keeping streaks and winning weeks.` : 'You have every banner and ring.'}</p></div>`;
}
const dress = () => { pop(dressing(), 'prof'); }, redress = () => { const b = $('#pop .rack'); if (!b) return; const y = $('#pop').scrollTop, d = $('#pop').querySelector('.inner'); morph(d, dressing()); $('#pop').scrollTop = y; };
const GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true" width="20" height="20"><path fill="#EA4335" d="M24 9.5c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.150-3.090-.380-4.550H24v9.020h12.940c-.580 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.480-1.450-.760-2.990-.760-4.590s.270-3.140.760-4.590l-7.980-6.190C.920 16.460 0 20.120 0 24c0 3.880.920 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
const pending = () => { const m = /^#(add|join|rival)\/([\w-]+)(?:\/([\w-]+))?$/.exec(location.hash) || JSON.parse(sessionStorage.getItem('sq-link') || 'null'); return m; };
function welcome() {
  const st = S(), link = pending();
  if (st.stage === 'name') return `<h1 tabindex="-1">Who are you?</h1><p>Your username is how friends find you.</p>${profileForm()}`;
  if (st.stage === 'broken') return `<h1 tabindex="-1">${st.why === 'rules' ? 'Almost switched on' : 'Can’t connect'}</h1><p>${st.why === 'rules' ? 'Login works, but the database rules still need to go into Firebase.' : 'Check your internet and try again.'}</p><div class="row">${btn('retry', 'Try again', 'main')}${btn('out', 'Log out', 'soft')}</div>`;
  return `<h1 tabindex="-1">Side quests</h1><p>${link ? { add: `@${esc(link[2])} wants you on Side quests.`, join: 'You’re invited to a crew.', rival: 'Another crew wants to be rivals.' }[link[1]] + ' Log in to say yes.' : 'One dumb real life quest a day with your friends. Post a photo or a clip, see how everyone else did it, and vote on Sunday.'}</p><div class="stack"><button type="button" data-a="google" class="google">${GOOGLE}Continue with Google</button>${btn('demo', 'Try the demo', 'soft')}</div><p class="small">The demo is made up and stays on this device.</p>`;
}
const newColor = Math.random() * COLORS.length | 0;
const profileForm = () => { const m = S().me, mine = m.username ? m.color : newColor; return `<form id="profile"><label for="p-name">Name</label><input id="p-name" maxlength="24" autocomplete="given-name" required value="${esc(m.name === 'You' ? '' : m.name)}"><label for="p-user">Username</label><input id="p-user" maxlength="15" autocomplete="off" autocapitalize="none" spellcheck="false" required value="${esc(m.username)}" placeholder="3 to 15 letters, numbers or _"><p id="p-no" class="small" role="status"></p>${m.username ? `<label for="p-bio">Bio</label><input id="p-bio" maxlength="80" autocomplete="off" value="${esc(who(m.uid).bio)}" placeholder="Something short">` : ''}<fieldset><legend>Color</legend>${COLORS.map((c, i) => `<label class="dot" style="--c:${c}"><input type="radio" name="color" value="${i}" ${i === mine ? 'checked' : ''} class="vh"><span></span><b class="vh">Color ${i + 1}</b></label>`).join('')}</fieldset><button class="main">Save</button></form>`; };
const hello = () => `<h2 tabindex="-1">Who’s playing?</h2><p>One quest a day, picked for where you live. Do it with a crew of friends, or on your own.</p><div class="row">${btn('newcrew', 'Start a crew', 'main')}${btn('playsolo', 'Play solo', 'soft')}</div>${btn('joinask', 'I have a link', 'link')}`;

// ---- drawing ----
const typing = el => el && el.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && document.activeElement.type !== 'file';
// Changes only what's different, so photos don't flash, clips keep playing and scrolling stays put
function morph(el, html) {
  const t = document.createElement('template'); t.innerHTML = html; const same = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && (a.id || '') === (b.id || '') && (a.dataset?.key || '') === (b.dataset?.key || '');
  const walk = (a, b) => {
    if (a.dataset?.live) return; const next = [...b.childNodes], keyed = new Map([...a.children].filter(c => c.dataset.key).map(c => [c.dataset.key, c])); let at = a.firstChild;
    for (const n of next) {
      const k = n.dataset?.key, hit = k && keyed.get(k); if (hit) { if (hit !== at) a.insertBefore(hit, at); at = hit; } else if (at && at.dataset?.key && !k) { a.insertBefore(n, at); continue; }
      if (at && same(at, n)) { const old = at; at = at.nextSibling; if (old.isEqualNode(n)) continue; if (old.nodeType !== 1) { old.nodeValue = n.nodeValue; continue; }
        for (const x of [...old.attributes]) if (!n.hasAttribute(x.name)) old.removeAttribute(x.name); for (const x of n.attributes) if (old.getAttribute(x.name) !== x.value) old.setAttribute(x.name, x.value); if (old.type === 'checkbox') old.checked = n.checked; walk(old, n); }
      else a.insertBefore(n, at);
    }
    while (at) { const x = at.nextSibling; at.remove(); at = x; }
  };
  walk(el, t.content);
}
const put = (el, html) => { if (put.last.get(el) === html) return; put.last.set(el, html); morph(el, html); };
put.last = new WeakMap();
const show = (el, html) => { if (!typing(el)) put(el, html); };
function draw(focus) {
  const st = S(), app = $('#phone'), inside = api && st.stage === 'ready', c = inside ? crew() : null;
  app.dataset.sea = st.me.sea || 'sun'; app.classList.toggle('out', !inside);
  $('#door').hidden = inside || (api && st.stage === 'loading'); $('#load').hidden = !(api && st.stage === 'loading'); $('#home').hidden = $('nav').hidden = !inside;
  if (!inside) { if (!$('#door').hidden) show($('#door'), welcome()); app.classList.remove('night'); $('#page').hidden = true; isle?.set({ id: 'door', sizes: [1, 1, 1, 1, 1, 1, 1], color: true }); isle?.run(true); if (focus) $('#door h1')?.focus({ preventScroll: true }); hookProfile(); return; }
  put($('#door'), ''); // so its form can't get mixed up with the one for editing your profile
  if (c) { crewId = c.id; for (const x of st.crews) for (const m of [thisWeek(x), addDays(thisWeek(x), -7), x === c && week]) if (m && m >= monday(x.made)) api.watch(x.id, m); }
  const w = c && shown(), rs = c ? rivals(c) : []; if (place && !(w?.open && rs.includes(place))) place = null;
  if (w?.open) rs.forEach(r => api.watch(r, w.mon));
  const spot = place ? at(place, w.mon) : w?.k, photos = place ? st.photos[spot] || [] : w?.photos || [];
  const night = !!w?.open; app.classList.toggle('night', night && tab === 'island');
  const cur = c && w.mon === thisWeek(c), prev = c && !w.open && lastOpened(c);
  put($('#title'), c ? `${esc(place ? st.cards[place].name : c.name)}${place ? '' : ic('down')}` : 'Side quests');
  $('#sub').textContent = !c ? `Hey ${st.me.name}` : place ? 'Rival crew' : w.open ? `Week ${w.n}${solo(c) ? ' is done' : ', time to vote'}` : `Week ${w.n}, ${left(w.opens - now())} ${solo(c) ? 'left' : 'until the vote'}`;
  if (tab === 'feed' && side === 'campus') api.openCampus(campusMax); redoNotes();
  const v = lvl(), s = streak(st.me.days, dayKey(now(), TZ)); put($('#lv'), `<b>${v.n}</b><span>${s.count ? `${ic('flame')}${s.count}` : `${xpNow()} XP`}</span>`); $('#lv').setAttribute('aria-label', `Level ${v.n}, ${plural(s.count, 'day')} in a row`);
  const t = c && !w.open && w.days.find(d => d.when === 'today');
  put($('#who'), t ? c.members.slice(0, 8).map(m => face(m, t.by.includes(m) ? '' : 'wait')).join('') + (c.members.length > 8 ? `<b>+${c.members.length - 8}</b>` : '') + btn(solo(c) ? 'newcrew' : 'invite', ic('plus'), 'plus', 'aria-label="Add people"') : '');
  $('#prev').hidden = $('#nxt').hidden = !night || !rs.length;
  $('#days').hidden = !c;
  if (c) put($('#days'), w.days.map(d => { const ps = photos.filter(p => p.date === d.date), state = ps.length ? 'open' : w.open ? 'none' : d.mine ? 'sealed' : d.when === 'today' ? 'today' : d.when === 'past' ? 'missed' : 'later';
    return `<button type="button" data-a="day" data-id="${d.i}" class="${state} ${w.open && keep.get(`seen-${spot}-${d.i}`) ? 'seen' : ''} ${d.when === 'today' && !w.open ? 'is-today' : ''}" ${state === 'later' || state === 'none' ? 'disabled' : ''} aria-label="${DAYS[d.i]}, ${{ open: d.q.text, none: 'nobody did it', sealed: 'done', today: 'today', missed: 'missed, add it late', later: 'not yet' }[state].replace(/[<>"&]/g, '')}"><span>${ps.length ? pic(ps.find(p => p.uid === st.me.uid) || ps[0]) : state === 'sealed' ? ic('check') : state === 'missed' ? ic('plus') : state === 'today' ? ic('cam') : ''}${!w.open && ps.length && !d.mine ? `<u>${ic('plus')}</u>` : ''}</span>${DAYS[d.i]}</button>`; }).join(''));
  const banner = prev && prev.photos?.length && !keep.get(`drop-${prev.k}`) ? `<button type="button" class="ban" data-a="go" data-week="${prev.mon}"><b>Week ${prev.n} is done</b><span>${solo(c) ? 'Pick your best one' : 'Vote for who went hardest'}</span>${ic('r')}</button>` : '';
  const inv = st.invites.map(i => `<div class="ban"><b>${esc(i.name)}</b><span>${esc(called(i.members[0]))} invited you</span>${btn('joincrew', 'Join', 'main sm', `data-id="${esc(i.id)}"`)}${btn('decline', ic('x'), 'icon', `data-id="${esc(i.id)}" aria-label="No thanks"`)}</div>`).join('');
  show($('#sheet'), inv + banner + (!c ? hello() : w.open ? opened(c, w) : quests(c, w)));
  $('#page').hidden = tab === 'island'; if (tab !== 'island') show($('#page'), { feed: side === 'campus' ? campusPage : feedPage, crew: () => crewPage(c, w), friends: friendsPage, you: youPage, settings: settingsPage }[tab]()); $('#page').dataset.tab = tab;
  for (const k of ['island', 'feed', 'crew', 'friends', 'you']) $(`#t-${k}`).setAttribute('aria-current', (tab === 'settings' ? 'you' : tab) === k ? 'page' : 'false');
  { const seen = +keep.get('fed') || 0, fresh = st.crews.some(x => (st.done[at(x.id, thisWeek(x))] || []).some(d => d.uid !== st.me.uid && d.at > seen) || (st.notes[at(x.id, thisWeek(x))] || []).some(n => n.uid !== st.me.uid && n.at > seen && n.post.endsWith(`_${st.me.uid}`))); const there = tab === 'feed' && side === 'crew'; if (there) keep.set('fed', now()); put($('#n-feed'), fresh && !there ? '<em class="dot2"><span class="vh">New posts</span></em>' : ''); }
  if (prev && prev.votes.length && prev.mon < thisWeek(c)) { const k = `${prev.k}`; if (tally(prev)[0]?.uid === st.me.uid && prev.photos?.some(p => p.uid !== st.me.uid) && !st.me.won.includes(k.replace('/', '_')) && !draw.won?.has(k)) { (draw.won ??= new Set()).add(k); api.won(k).catch(console.error); } }
  const asks = st.links.filter(l => l.status === 'asked' && !l.mine).length; put($('#n-friends'), asks ? `<em>${asks}</em>` : '');
  const seed = c ? [...(place || c.id)].reduce((a, x) => a + x.charCodeAt(0), 0) : 0, revealed = w?.open && (place || keep.get(`drop-${w.k}`));
  isle?.set({ id: spot || 'none', seed: place ? seed : c ? w.n - 1 : 0, land: place ? seed % 4 + 1 : c ? w.n - 1 : 0, today: t ? t.i : -1, color: !!revealed || (w?.open && dropping), sizes: DAYS.map((_, i) => { if (!c) return 0; const n = w.open || place ? photos.filter(p => p.date === w.days[i].date).length : w.days[i].by.length; return n ? .62 + .38 * Math.min(1, n / (place ? 1 : c.members.length)) : 0; }) });
  isle?.run(!editor && (tab === 'island' || innerWidth >= 900));
  if (w?.open && !place && w.photos && !keep.get(`drop-${w.k}`) && !dropping && tab === 'island') { if (w.photos.length) drop(w); else keep.set(`drop-${w.k}`, 1); }
  if (focus) (tab === 'island' ? $('#sheet h2') : $('#page h1'))?.focus({ preventScroll: true });
}
let dropping = false;
function drop(w) {
  dropping = true; isle?.white(); const el = $('#drop'); el.hidden = false; $('#droph').textContent = w.mon === thisWeek(crew()) ? 'It’s 8 PM' : `Week ${w.n}`; $('#dropq').textContent = 'The week is over';
  const step = calm.matches ? 0 : 620; w.days.forEach((d, i) => { isle?.paint(i, 0); timers.push(setTimeout(() => { isle?.paint(i, 1); $('#dropq').textContent = `${DAYS[i]}: ${d.q.text}`; }, step ? 900 + i * step : 0)); });
  timers.push(setTimeout(() => endDrop(w), step ? 5800 : 1200)); el.onclick = () => endDrop(w);
}
function endDrop(w) { timers.forEach(clearTimeout); timers = []; if (!dropping) return; keep.set(`drop-${w.k}`, 1); $('#drop').hidden = true; dropping = false; draw(true); }

// ---- everyone's photos of one quest ----
const layer = (id, html) => { const d = $('#over'), again = d.open && d.dataset.kind === id && id === 'view'; d.dataset.kind = id; if (again) return morph(d, html); d.innerHTML = html; if (!d.open) d.showModal(); d.querySelector('h2')?.focus({ preventScroll: true }); };
function openView(i, side, uid) { const c = crew(), w = shown(), spot = place ? at(place, w.mon) : w.k; keep.set(`seen-${spot}-${i}`, 1); const w0 = weekOf(c, shown().mon), n = uid ? Math.max(0, (w0.photos || []).filter(p => p.date === w0.days[i].date).findIndex(p => p.uid === uid)) : 0; view = { i, side: side || (place ? 'rivals' : 'crew'), n, jump: 1 }; drawView(); draw(); }
function drawView() {
  const c = crew(), w = shown(), st = S(), d = w.days[view.i], rs = rivals(c), ours = view.side === 'crew';
  const list = ours ? (w.photos || []).filter(p => p.date === d.date) : rs.flatMap(r => (st.photos[at(r, w.mon)] || []).filter(p => p.date === d.date)), miss = ours ? c.members.filter(m => !list.some(p => p.uid === m)) : [];
  const cards = list.map(p => { const fans = w.likes.filter(l => l.photo === p.id), on = fans.some(l => l.uid === st.me.uid); return `<figure><div class="print">${film(p)}</div><figcaption>${facing(p.uid)}<div><b>${esc(called(p.uid))}</b><span>${ours ? clock(p.at) : esc(st.cards[p.cid]?.name)}</span></div>${ours ? (p.uid === st.me.uid ? btn('manage', ic('dots'), 'icon', `data-date="${p.date}" data-cid="${esc(p.cid)}" aria-label="Edit your post"`) : '') + chatBtn(p.cid, w.mon, p.id) + btn('like', `${ic('fire')}<span>${fans.length || ''}</span>`, `like ${on ? 'on' : ''}`, `data-id="${esc(p.id)}" aria-pressed="${on}" aria-label="Goes hard, ${fans.length}"`) : ''}<p>${esc(p.cap) || '&nbsp;'}</p></figcaption></figure>`; })
    .concat(miss.map(m => `<figure class="miss"><div class="print" style="--c:${COLORS[who(m).color]}"><b>${esc(called(m))} ${d.when === 'past' || w.open ? 'skipped this one' : 'hasn’t posted yet'}</b></div><figcaption>${face(m)}<div><b>${esc(called(m))}</b><span>${d.when === 'past' || w.open ? '0 XP' : 'Still time'}</span></div><p>&nbsp;</p></figcaption></figure>`));
  const nextDay = w.days.slice(view.i + 1).find(x => (ours ? w.photos : rs.flatMap(r => st.photos[at(r, w.mon)] || [])).some(p => p.date === x.date)), can = w.open && !w.votes.some(v => v.uid === st.me.uid) && pool(w).length > 1, alone = solo(c);
  layer('view', `<header>${btn('close', ic('x'), 'icon', 'aria-label="Close"')}${rs.length && w.open ? `<div class="seg">${btn('side', 'Our crew', '', `data-k="crew" aria-pressed="${ours}"`)}${btn('side', 'Rivals', '', `data-k="rivals" aria-pressed="${!ours}"`)}</div>` : `<b>${niceDate(d.date, { weekday: 'long' })}</b>`}</header><h2 tabindex="-1">${ours ? esc(d.q.text) : `Rivals on ${niceDate(d.date, { weekday: 'long' })}`}</h2>${cards.length ? `<div class="reel" id="reel" tabindex="0" role="group" aria-label="${plural(cards.length, 'photo')}, scroll sideways">${cards.join('')}</div>` : '<div class="reel"><p>Nobody did this one.</p></div>'}
    <footer>${btn('slide', ic('l'), 'icon', 'data-k="-1" aria-label="Previous photo"')}<span id="count">1 of ${cards.length}</span>${btn('slide', ic('r'), 'icon', 'data-k="1" aria-label="Next photo"')}${!w.open && !d.mine && d.when !== 'later' ? btn('addyours', 'Add yours', 'main', `data-id="${d.i}"`) : nextDay ? btn('viewday', `${DAYS[nextDay.i]}’s quest`, 'main', `data-id="${nextDay.i}"`) : can ? btn('vote', alone ? 'Pick your best' : 'Go vote', 'main') : btn('close', 'Done', 'main')}</footer>`);
  const reel = $('#reel'); if (!reel) return; const mid = f => f.offsetLeft + f.offsetWidth / 2;
  reel.onscroll = () => { const m = reel.scrollLeft + reel.offsetLeft + reel.clientWidth / 2, f = [...reel.children]; view.n = f.reduce((b, x, i) => (Math.abs(mid(x) - m) < Math.abs(mid(f[b]) - m) ? i : b), 0); $('#count').textContent = `${view.n + 1} of ${f.length}`; };
  if (view.jump) { view.jump = 0; const f = reel.children[view.n]; if (f) reel.scrollLeft = mid(f) - reel.offsetLeft - reel.clientWidth / 2; }
}
const slide = k => { const f = $('#reel')?.children; f?.[Math.max(0, Math.min(f.length - 1, view.n + k))]?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); };

// ---- which went harder? The winner stays on. You never see your own ----
const mix = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const pool = w => (w.photos || []).filter(p => solo(crew()) || p.uid !== S().me.uid);
function startVote() { const w = shown(), days = {}; for (const p of mix(pool(w))) (days[p.date] ??= []).push(p); let l = mix(Object.values(days).map(x => x.pop())); for (const x of mix(Object.values(days).flat())) if (l.length < Math.min(7, 7)) l.push(x); if (l.length < 2) return say('There need to be two photos from friends to vote'); game = { w, l, turn: 1, champ: l[0], wins: [] }; drawVote(); }
function drawVote() {
  const { l, turn, champ } = game, two = [champ, l[turn]], n = l.length - 1; view = null;
  layer('vote', `<header>${btn('close', ic('x'), 'icon', 'aria-label="Close"')}<div class="prog" role="img" aria-label="Round ${turn} of ${n}">${l.slice(1).map((_, i) => `<i class="${i < turn ? 'on' : ''}"></i>`).join('')}</div></header><h2 tabindex="-1">${solo(crew()) ? 'Which one was better?' : 'Which went harder?'}</h2><div class="duel">${two.map((p, i) => `<button type="button" data-a="pickone" data-k="${i}" aria-label="${esc(called(p.uid))}: ${esc(p.cap)}"><span class="print">${pic(p)}</span><span class="by">${face(p.uid)}<b>${esc(called(p.uid))}</b></span><span class="c">${esc(p.cap)}</span></button>`).join('')}</div>${btn('tie', 'Too close, skip', 'link')}`);
}
async function choose(i, counts = true) { const g = game; if (!g || busy) return;
  if (g.turn < g.l.length) { const win = [g.champ, g.l[g.turn]][i]; if (counts) g.wins.push(win.id); g.champ = win; if (++g.turn < g.l.length) return drawVote(); if (!g.wins.length) g.wins.push(win.id); } // a tap after the last pair tries the save again
  if (await run(() => api.vote(crew().id, g.w.mon, g.wins))) { game = null; recap(); } }
const artUrl = p => p.src || URL.createObjectURL(new Blob([shot(...p.art)], { type: 'image/svg+xml' }));
const recapBits = () => { const c = crew(), w = shown(), top = tally(w)[0] || pool(w)[0] || w.photos[0], strip = w.days.map(d => { const l = w.photos.filter(p => p.date === d.date); return l.find(p => p.uid === S().me.uid) || l[0]; }).filter(Boolean); return { c, w, top, strip, foot: solo(c) ? `${plural(w.photos.length, 'quest')} done solo` : `${plural(w.photos.length, 'photo')}, ${plural(c.members.length, 'person').replace('persons', 'people')}, one island` }; };
function recap() { const { c, w, top, strip, foot } = recapBits(); layer('recap', `<div class="card"><h2 tabindex="-1">${solo(c) ? 'My' : `${esc(c.name)},`} week ${w.n}</h2><div class="hero"><div class="print">${pic(top)}</div><div class="tag">${ic('crown')}<span>${solo(c) ? '<b>Best of the week</b>' : `<b>${esc(called(top.uid))}</b> went hardest`}</span></div></div><p class="cap">${esc(top.cap)}</p><div class="strip">${strip.map(p => `<span class="print">${pic(p)}</span>`).join('')}</div><p class="foot">${foot}</p></div><div class="row">${btn('share', 'Share it', 'main')}${btn('close', 'Done', 'soft')}</div>`); changed(); }
async function shareRecap() {
  const { c, w, top, strip, foot } = recapBits(), blob = await recapImage({ title: solo(c) ? `My week ${w.n}` : `${c.name}, week ${w.n}`, ...(solo(c) ? { tag: 'Best of the week' } : {}), hero: artUrl(top), name: called(top.uid), cap: top.cap, strip: strip.map(artUrl), foot }), file = new File([blob], `side-quests-week-${w.n}.png`, { type: 'image/png' });
  if (isPhone && navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') throw e; });
  save(blob, file.name); say(window.claude ? 'Saving works on the real site, not in this preview' : 'Saved to your downloads');
}
const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
async function send(url, text) { if (isPhone && navigator.share && !window.claude) { try { await navigator.share({ url, text }); } catch (e) { if (e.name !== 'AbortError') pop(`<h2 tabindex="-1">Copy this link</h2><input readonly value="${esc(url)}" aria-label="Link">`); } return; } try { await navigator.clipboard.writeText(url); say('Link copied'); } catch { pop(`<h2 tabindex="-1">Copy this link</h2><input readonly value="${esc(url)}" aria-label="Link">`); } }

// ---- little pop-ups ----
function pop(html, kind = '') { const d = $('#pop'); d.dataset.kind = kind; d.classList.remove('bye'); d.innerHTML = `${btn('unpop', ic('x'), 'icon shut', 'aria-label="Close"')}<div class="inner">${html}</div>`; d.scrollTop = 0; if (!d.open) d.showModal(); (d.querySelector('input:not([type=radio])') || d.querySelector('h2'))?.focus(); hookProfile(); }
// Slides away instead of vanishing
const unpop = () => { const d = $('#pop'); if (!d.open) return; if (calm.matches) return d.close(); d.classList.add('bye'); clearTimeout(unpop.t); unpop.t = setTimeout(() => { if (d.classList.contains('bye')) { d.classList.remove('bye'); d.close(); } }, 170); };
const asking = (title, text, a, yes, x = '') => pop(`<h2 tabindex="-1">${title}</h2><p>${text}</p><div class="row">${btn(a, yes, 'main', x)}${btn('unpop', 'Never mind', 'soft')}</div>`);
const form = (id, title, label, go, value = '', max = 24, hint = '') => pop(`<h2 tabindex="-1">${title}</h2><form id="${id}"><label for="f-in">${label}</label><input id="f-in" maxlength="${max}" required autocomplete="off" value="${esc(value)}" placeholder="${esc(hint)}"><button class="main">${go}</button></form>`);
function hookProfile() {
  const u = $('#p-user'); if (!u || u.oninput) return; let t; const no = $('#p-no');
  u.oninput = () => { u.value = u.value.toLowerCase().replace(/[^a-z0-9_]/g, ''); clearTimeout(t); const n = u.value; no.textContent = ''; if (n.length < 3 || n === S().me.username) return; t = setTimeout(async () => { const taken = await api.whoIs(n).catch(() => null); if (u.value === n) no.textContent = taken ? `@${n} is taken` : `@${n} is yours if you want it`; }, 350); };
}
const FORMS = {
  async fown(f) { const c = crew(), v = f.querySelector('input').value.replace(/\s+/g, ' ').trim(); if (v && f.dataset.now) { if (await run(() => api.swap(c.id, today(c), '~' + v), 'Swapped')) { swapped = true; unpop(); draw(true); } return; } if (v && await run(() => api.pick(c.id, addDays(today(c), 1), '~' + v), 'Locked in for tomorrow')) unpop(); },
  async fnote(f) { const i = f.querySelector('input'), v = i.value.trim(); if (!v || !talk) return; i.value = ''; if (!await run(() => api.note(talk.cid, talk.week, talk.id, v))) i.value = v; else if (view) drawView(); },
  clockin(f) { const v = f.querySelector('input').value; keep.set('at', v); unpop(); reminder(v); },
  async profile(f) { const name = f.querySelector('#p-name').value.trim(), username = f.querySelector('#p-user').value, no = f.querySelector('#p-no'); if (!name || !/^[a-z0-9_]{3,15}$/.test(username)) { no.textContent = 'Usernames are 3 to 15 letters, numbers or underscores.'; return; }
    if (await run(async () => { if (username !== S().me.username && await api.whoIs(username)) { no.textContent = `@${username} is taken`; return false; } await api.saveProfile({ name, username, color: +f.querySelector('[name=color]:checked')?.value || 0 }); const bio = f.querySelector('#p-bio'); if (bio) await api.wear({ bio: bio.value.trim() }); }, '', 'Someone may have just taken that name. Try another.')) { unpop(); document.activeElement?.blur(); draw(true); follow() || askPlace(); } },
  async add(f) { await befriend(f.querySelector('#find').value.trim().toLowerCase().replace(/^@/, '')); const i = $('#find'); if (i) { i.value = ''; } },
  async fcrew(f) { const name = f.querySelector('input').value.trim(); if (name && await run(async () => { crewId = await api.makeCrew(name); }, 'Crew made. Now invite people')) { keep.set('crew', crewId); week = null; tab = 'island'; unpop(); draw(true); } },
  async fcap(f) { const v = f.querySelector('input').value.trim(); if (await run(() => api.recap(f.dataset.cid, f.dataset.date, v), 'Saved')) unpop(); },
  async frename(f) { const n = f.querySelector('input').value.trim(); if (n && await run(() => api.rename(crew().id, n), 'Renamed')) unpop(); },
  async flink(f) { const m = /#(join|rival)\/([\w-]+)(?:\/([\w-]+))?/.exec(f.querySelector('input').value); if (!m) return say('That doesn’t look like a Side quests link'); unpop(); await use(m); }
};
async function befriend(name) {
  const st = S(); if (!name) return; if (name === st.me.username) return say('That’s you');
  await run(async () => { const id = /^[a-z0-9_]{3,15}$/.test(name) && await api.whoIs(name); if (!id) { say(`Nobody has the username @${name}`); return false; } const l = st.links.find(x => x.uid === id);
    if (l?.status === 'friends') { say(`You’re already friends with @${name}`); return false; } if (l && !l.mine && l.status === 'asked') { await api.accept(id); say(`You and @${name} are friends`); return; } if (l?.status === 'asked') { say(`You already asked @${name}`); return false; } if (l) await api.drop(id); await api.ask(id); say(`Asked @${name}`); }, '', `Couldn’t add @${name}`);
}
// Opens a friend, crew or rival link, after login if that's needed
async function use(m) {
  sessionStorage.removeItem('sq-link'); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (m[1] === 'add') { tab = 'friends'; draw(); return befriend(m[2]); }
  if (m[1] === 'join') { if (S().crews.some(c => c.id === m[2])) { crewId = m[2]; return draw(true); } const card = await api.cardOf(m[2]); if (!card) return say('That crew doesn’t exist any more'); return asking(`Join ${esc(card.name)}?`, 'You’ll get the same quests and build the island together.', 'dojoin', 'Join', `data-id="${esc(m[2])}" data-k="${esc(m[3])}"`); }
  const c = crew(), card = await api.cardOf(m[2]); if (!c) return say('Join or start a crew first'); if (!card || m[2] === c.id) return say('That link is for your own crew, or it’s gone');
  asking(`Be rivals with ${esc(card.name)}?`, `${esc(c.name)} and ${esc(card.name)} will see each other’s photos after each week opens, once both crews add each other.`, 'dorival', 'Add them', `data-id="${esc(m[2])}"`);
}
function follow() { const m = pending(); if (m && api === cloud && S().stage === 'ready' && S().me.username) { use(m).finally(askPlace); return true; } else if (m && api !== cloud) sessionStorage.setItem('sq-link', JSON.stringify([...m])); }
const reminder = time => { const t = new Date(Date.now() + 864e5), d = t.toISOString().slice(0, 10).replace(/-/g, ''); save(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Side quests//EN', 'BEGIN:VEVENT', `UID:side-quests-daily-${d}@sidequests`, `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T${time.replace(':', '')}00`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:Do today’s side quest', `URL:${SITE}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Do today’s side quest', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' }), 'side-quests.ics'); say(window.claude ? 'This works on the real site, not in this preview' : 'Open the file to add it to your calendar'); };
let installer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; });

// ---- photos you're adding ----
async function chosen(file, i, cid = crew()?.id) {
  if (!file || editor) return; const clipped = file.type.startsWith('video/') || /\.(mov|mp4|webm|m4v)$/i.test(file.name); say(clipped ? 'Opening your clip' : 'Opening your photo');
  try { await edit(i, clipped ? { video: await loadVideo(file) } : { img: await load(file) }); } catch (e) { console.error(e); say(clipped ? 'That video didn’t open here. Try a shorter MP4, or use a photo.' : 'That file didn’t open as a photo. Try a JPEG or PNG.'); }
}
async function edit(i, media) {
  const c = crew(), w = shown(), d = w.days[i], st = S(), run = streak(st.me.days, today(c)).count + (st.me.days[d.date] ? 0 : 1), had = await api.mine(c.id, d.date).catch(() => null), box = $('#over'); unpop(); view = null;
  const tags = [{ label: 'The quest', t: 'quest', text: d.q.text }, { label: 'Time', t: 'tag', text: clock(now()) }, { label: 'Day', t: 'tag', text: niceDate(d.date, { weekday: 'long' }), c: '#f2cf4a' }, ...(run > 1 ? [{ label: 'Streak', t: 'tag', text: `${run} days in a row`, c: '#f0442e' }] : []), { label: 'Your name', t: 'tag', text: `@${st.me.username}`, c: '#121417' }, { label: 'Crew', t: 'tag', text: c.name, c: '#3fae6d' }];
  box.dataset.kind = 'edit'; box.innerHTML = ''; if (!box.open) box.showModal(); isle?.run(false);
  editor = openEditor(box, { ...media, quest: d.q.text, tags, cap: had?.cap || '', quiet: keep.get('quiet') === '1', note: solo(c) ? 'Only you can see it' : `${esc(c.name)} sees it right away`, canSave: !window.claude, share: st.campus && !st.campus.moved ? { label: `Also share to ${campusName(st.campus.id)}`, on: st.me.shared[d.date] === st.campus.id } : null, buzz, say, onSave: b => save(b, `side-quest-${d.date}.jpg`), onPost: made => postIt(d, c, made), onClose: () => { editor = null; if (box.open && box.dataset.kind === 'edit') box.close(); else draw(true); } });
}
async function postIt(d, c, made) {
  const st = S(), was = lvl().n, had = badges(st.me.days, st.me.uid, today(c)).filter(b => b.got).map(b => b.key), worn = closetNow(), seas = Object.keys(st.me.days).length, before = xpNow(), first = !st.me.days[d.date];
  if (now() >= opensAt(monday(d.date), c.tz)) { say('That week just ended, so it’s too late'); return false; }
  if (!await run(() => api.post({ cid: c.id, date: d.date, ...made, late: d.when === 'past' }), first ? '' : 'Updated', 'Couldn’t post that. Check that the clock on your device is right.')) return false;
  if (st.campus) { try { if (made.share) await toCampus({ date: d.date, src: made.blob, cap: made.cap, quest: d.q.text }); else if (S().me.shared[d.date]) await api.campusDrop(d.date); } catch (e) { console.error(e); say(e?.code === 'permission-denied' ? 'Your crew has it, but your campus can’t take this one' : 'Your crew has it, but it didn’t reach your campus'); } }
  if (keep.get('copy') === '1' && !window.claude) save(made.clip || made.blob, `side-quest-${d.date}.${made.clip ? made.clip.type.split('/')[1] : 'jpg'}`);
  draft = null; tab = 'island'; if (first) setTimeout(() => cheerFor({ d, was, had, seas, before, worn }), 260); return true;
}
async function toCampus({ date, src, cap, quest }) { const url = typeof src === 'string' ? src : URL.createObjectURL(src); try { await api.campusPost({ date, blob: S().kind === 'demo' ? null : await small(url), cap, quest }); } finally { if (url !== src) URL.revokeObjectURL(url); } }
// The payoff for finishing: XP, any surprise bonus, your streak, new badges and colors, and a level up
function cheerFor({ d, was, had, seas, before, worn }) {
  const st = S(), c = crew(), t = today(c), got = Math.max(0, xpNow() - before), extra = d.when === 'past' ? 0 : bonus(st.me.uid, d.date), s = streak(st.me.days, t), v = lvl(), up = v.n > was, fresh = badges(st.me.days, st.me.uid, t).filter(b => b.got && !had.includes(b.key)), color = SEAS.find(([n]) => n > seas && n <= s.total);
  const fresher = closetNow(), won = ['banner', 'ring'].flatMap(k => fresher[k].filter((x, i) => x.got && !worn[k][i].got).map(x => ({ ...x, kind: k })));
  const by = weekOf(c, monday(d.date)).days[d.i].by, full = c.members.length > 1 && c.members.every(m => by.includes(m) || m === st.me.uid);
  pop(`<div class="won"><strong id="gain" aria-label="${got} XP">+${got}</strong><span>XP</span></div><h2 tabindex="-1">${up ? `Level ${v.n}` : extra ? 'Surprise bonus' : d.when === 'past' ? 'Better late' : 'Quest done'}</h2>${extra ? `<p>${XP} for the quest and a hidden ${extra} XP bonus.</p>` : ''}
    <div class="lvbar"><b>Level ${v.n}</b><span>${v.need - v.into} XP to level ${v.n + 1}</span><i><em style="width:${Math.max(3, v.into / v.need * 100)}%"></em></i></div>
    <ul class="wins">${s.count > 1 ? `<li>${ic('flame')}${s.count} days in a row${s.count % 7 === 0 ? '. You saved a day off' : ''}</li>` : ''}${full ? `<li>${ic('check')}That’s everyone. ${esc(c.name)} is all in</li>` : ''}${fresh.map(b => `<li><i class="mark">${b.mark}</i>New badge: ${b.name}</li>`).join('')}${color ? `<li><i class="mark" data-sea="${color[1]}"></i>New sea color: ${color[2]}</li>` : ''}${won.map(x => `<li class="gift"><span>${x.kind === 'banner' ? banner(x.key) : `<span class="av" style="--c:${COLORS[who(st.me.uid).color]}">${halo(x.key)}</span>`}</span><div>New ${x.kind}: ${x.name}</div>${btn('puton', 'Wear it', 'soft sm', `data-kind="${x.kind}" data-k="${x.key}"`)}</li>`).join('')}</ul>
    ${up && pickable(c) ? `<p>You get to pick tomorrow’s quest for the whole crew.</p>${pickList()}${btn('unpop', 'Save my pick for later', 'link')}` : `${up ? '<p>You earned a quest pick. Use it any day tomorrow’s quest isn’t taken.</p>' : ''}<div class="row">${btn('unpop', 'Nice', 'main')}</div>`}`);
  $('#pop h2').focus(); buzz([18, 40, 30]); if (calm.matches) return; if (likes('party')) confetti(up || extra >= 20 ? 150 : 80);
  const el = $('#gain'), t0 = performance.now(), tick = n => { const k = Math.min(1, (n - t0) / 700); el.textContent = `+${Math.round(got * (1 - (1 - k) ** 3))}`; if (k < 1 && el.isConnected) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
function confetti(n) {
  const c = document.createElement('canvas'), W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d'); c.className = 'confetti'; c.setAttribute('aria-hidden', 'true'); c.popover = 'manual'; document.body.append(c); c.showPopover?.();
  const bits = Array.from({ length: n }, (_, i) => ({ x: W / 2 + (Math.random() - .5) * 120, y: H * .55, vx: (Math.random() - .5) * Math.min(W, 900) * 1.5, vy: -H * (.7 + Math.random() * .8), r: Math.random() * 6, s: 6 + Math.random() * 7, c: ['#f0442e', '#f2cf4a', '#3d9be0', '#3fae6d', '#f3a6b8', '#fff'][i % 6] })); let last = performance.now(), age = 0;
  const step = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; age += dt; x.clearRect(0, 0, W, H); for (const b of bits) { b.vy += H * 1.9 * dt; b.vx *= 1 - dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * 7; x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.scale(1, Math.cos(b.r * 1.3)); x.fillStyle = b.c; x.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * .66); x.restore(); } if (age < 2.4) requestAnimationFrame(step); else c.remove(); }; requestAnimationFrame(step);
}
// Asked once at the start: first where you are, then where your crew is if it has more people in it
const spots = (list, a, x = '') => `<div class="picks">${list.map(([k, t]) => btn(a, t, '', `data-k="${k}" ${x}`)).join('')}</div>`;
const askSpot = c => pop(`<h2 tabindex="-1">Where’s ${esc(c.name)}?</h2><p>Everyone in the crew gets the same quests, picked for where most of you are.</p>${spots(SPOTS, 'spot', `data-id="${esc(c.id)}"`)}`);
// Your own school shows first if the app already knows it
let asking4 = { a: 'where', x: '' };
function schoolRows(q) {
  const { a, x } = asking4, mine = schoolAt(S().campus?.id) || SCHOOLS[S().me.place], all = Object.values(SCHOOLS), hits = q.trim() ? findSchools(q) : mine ? [mine, ...all.filter(s => s !== mine)] : all;
  return hits.map(s => btn(a, `<span>${esc(s.name)}</span><small>${esc(s.town)}</small>`, '', `data-k="${s.key}" ${x}`)).join('') + btn(a, 'My school isn’t here', 'none', `data-k="campus" data-sure="1" ${x}`);
}
const askSchool = (a, x = '') => { asking4 = { a, x }; pop(`<h2 tabindex="-1">Which school?</h2><p>Each one has its own quests.</p><label for="f-school" class="vh">Search schools</label><input id="f-school" type="search" autocomplete="off" placeholder="Search by name or town"><div class="picks schools" id="schools">${schoolRows('')}</div>`); };
function askPlace(anyway) {
  if (!api || S().stage !== 'ready' || pending() || $('#pop').open || $('#over').open) return;
  if (!S().me.place || anyway === true) { if (askedPlace && anyway !== true) return; askedPlace = true; return pop(`<h2 tabindex="-1">Where are you most days?</h2><p>Your quests get picked to match. Nobody else can see it.</p>${spots(PLACES, 'where')}`); }
  // Said campus before there was a list of schools
  if (S().me.place === 'campus' && !keep.get('school-me')) { keep.set('school-me', 1); return askSchool('where'); }
  const c = crew(), at = c && placeOn(c, '9999'); if (!c || askedSpot || (at && at !== 'campus') || (at && keep.get('school-' + c.id))) return; askedSpot = true;
  if (at) { keep.set('school-' + c.id, 1); return askSchool('spot', `data-id="${esc(c.id)}"`); }
  if (c.members.length < 2) return moveTo(c, crewSpot(S().me.place)); askSpot(c);
}
// Starts today, or tomorrow if somebody already did today's quest
const moveTo = (c, k) => { const t = today(c), begun = (S().done[at(c.id, monday(t))] || []).some(d => d.date === t); return api.setSpot(c.id, begun ? addDays(t, 1) : t, k); };
const pickList = now2 => { const c = crew(), t = addDays(today(c), now2 ? 0 : 1), was = questOn(c, t).id, opts = choices(t, placeOn(c, t), was); return `<div class="picks">${opts.map(q => btn('pickq', esc(q.text), '', `data-id="${q.id}"${now2 ? ' data-now="1"' : ''}`)).join('')}</div><form id="fown" ${now2 ? 'data-now="1"' : ''}><label for="f-own">Or write your own</label><div class="mix"><input id="f-own" maxlength="${OWN}" autocomplete="off" required placeholder="Something anyone could do"><button class="main">Use it</button></div></form>`; };

// ---- taps ----
const go = k => { const l = [null, ...rivals(crew())]; place = l[(l.indexOf(place) + k + l.length) % l.length]; draw(true); };
const enter = async () => { api = signedInFor(); draw(); await api.start(); draw(true); follow() || askPlace(); };
const signedInFor = () => (cloud.signedIn() ? cloud : demo);
const A = {
  async google() { if (!cloud.canLogin) return say(window.claude ? 'Google login only works on the real site, not in this preview' : 'Google login isn’t connected yet. The demo works, though'); try { await cloud.signIn(); await enter(); } catch (e) { console.error(e); const w = cloud.whyNot(e); if (w) say(w); } },
  async demo() { api = demo; keep.set('demo', 1); await demo.start(); week = null; draw(true); askPlace(); }, async retry() { await api.start(); draw(true); }, exit() { keep.set('demo'); api = null; tab = 'island'; draw(true); },
  reset() { for (const k of Object.keys(localStorage)) if (/^sq-(drop|seen)-basement|^sq-seen-(dorm4b|leftshoe)/.test(k)) localStorage.removeItem(k); draft = null; place = null; tab = 'island'; sessionStorage.removeItem('sq-tab'); demo.reset(); draw(true); }, skip() { draft = null; demo.skip(); },
  tab(b) { tab = b.dataset.k; sessionStorage.setItem('sq-tab', tab); if (tab === 'feed' || tab === 'friends') api.refresh(); const page = $('#page'); page.classList.remove('in'); draw(true); page.scrollTop = 0; void page.offsetWidth; page.classList.add('in'); }, lv() { tab = 'you'; draw(true); },
  day(b) { tap(+b.dataset.id); }, late(b) { draft = { i: +b.dataset.i }; draw(true); }, async sample() { const i = new Image(); i.src = artUrl({ art: [6, 0] }); await i.decode(); await edit(6, { img: i }); }, cancel() { draft = null; document.activeElement?.blur(); draw(true); },
  // Your own post: change the words, redo it, keep a copy or delete it
  async manage(b) { const c = S().crews.find(x => x.id === b.dataset.cid) || crew(), date = b.dataset.date; await run(async () => { const p = await api.mine(c.id, date); if (!p) return false; showMine(c, p); }); },
  redo(b) { const mon = monday(b.dataset.date); crewId = b.dataset.cid; week = mon; tab = 'island'; unpop(); $('#over').close(); const d = shown().days.find(x => x.date === b.dataset.date); draft = { i: d.i }; draw(true); },
  async unpost(b) { const c = S().crews.find(x => x.id === b.dataset.cid), p = mineNow, live = now() < opensAt(monday(p.date), c.tz); if (await run(() => (live ? api.unpost(c.id, p.date) : api.removePhoto(c.id, p)), 'Deleted')) { unpop(); if ($('#over').open) $('#over').close(); } },
  unpostask(b) { asking('Delete this post?', 'It goes away for everyone, and you lose the XP if the week is still going.', 'unpost', 'Delete it', `data-cid="${esc(b.dataset.cid)}"`); },
  async keepit() { const p = mineNow; if (p.vid) { const u = await api.clip(p); return u ? save(await (await fetch(u)).blob(), `side-quest-${p.date}.mp4`) : say('That clip didn’t load. Try again.'); } save(await (await fetch(artUrl(p))).blob(), `side-quest-${p.date}.${p.art ? 'svg' : 'jpg'}`); },
  zoom(b) { const mon = b.dataset.week, id = b.dataset.id; crewId = b.dataset.cid; week = mon; place = null; const w = shown(), i = w.days.findIndex(d => id.startsWith(d.date)); unpop(); openView(i, 'crew', id.slice(11)); },
  addyours(b) { $('#over').close(); const d = shown().days[+b.dataset.id]; tab = 'island'; draft = d.when === 'past' ? { i: d.i } : null; draw(true); },
  async nudgeall() { const c = crew(), d = shown().days.find(x => x.when === 'today'), l = c.members.filter(m => !d.by.includes(m)); await run(() => Promise.all(l.map(m => api.nudge(c.id, m, d.date))), `Nudged ${l.length === 1 ? called(l[0]) : `${l.length} people`}. They’ll see it when they open the app`); },
  picker() { pop(`<h2 tabindex="-1">Tomorrow’s quest</h2><p>The whole crew does the one you pick.</p>${pickList()}`); }, async pickq(b) { const c = crew(); if (b.dataset.now) { if (await run(() => api.swap(c.id, today(c), b.dataset.id), 'Swapped')) { swapped = true; unpop(); draw(true); } return; } if (await run(() => api.pick(c.id, addDays(today(c), 1), b.dataset.id), 'Locked in for tomorrow')) unpop(); },
  async playsolo(b) { if (b.closest('#pop')) unpop(); const had = S().crews.find(solo); let id = had?.id; if (had || await run(async () => { id = await api.makeSolo(); }, 'You’re in. Here’s today’s quest')) { crewId = id; keep.set('crew', id); week = null; place = null; draft = null; tab = 'island'; draw(!$('#pop').open); } },
  swapask() { pop(`<h2 tabindex="-1">Swap today’s quest</h2><p>You get one swap a day.</p>${pickList(true)}`); },
  tocampus() { side = 'campus'; A.tab($('#t-feed')); },
  tour() { const w = shown(), has = i => w.photos.some(p => p.date === w.days[i].date), l = [0, 1, 2, 3, 4, 5, 6].filter(has); openView(l.find(i => !keep.get(`seen-${w.k}-${i}`)) ?? l[0]); }, viewday(b) { openView(+b.dataset.id, view.side); }, side(b) { view.side = b.dataset.k; view.n = 0; drawView(); }, slide(b) { slide(+b.dataset.k); },
  like(b) { const on = b.getAttribute('aria-pressed') !== 'true'; if (on) buzz(12); quick(b, on, api.like(b.dataset.cid || crew().id, b.dataset.week || shown().mon, b.dataset.id, on)); },
  hype(b) { const on = b.getAttribute('aria-pressed') !== 'true'; if (on) buzz(12); quick(b, on, api.hype(b.dataset.cid, b.dataset.week, b.dataset.id, on)); },
  async play(b) { const p = Object.values(S().photos).flat().find(x => x.id === b.dataset.id && x.cid === b.dataset.cid) || mineNow, box = b.closest('.print'); if (!p) return; b.classList.add('wait'); const url = await api.clip(p).catch(() => null); if (!url) { b.classList.remove('wait'); return say('That clip didn’t load. Try again.'); } if (!box.isConnected) return; const v = document.createElement('video'); Object.assign(v, { src: url, controls: true, playsInline: true, loop: true, autoplay: true, muted: keep.get('quiet') === '1' }); v.onerror = () => say('This browser can’t play that clip.'); box.dataset.live = 1; box.replaceChildren(v); v.play().catch(() => {}); },
  feedside(b) { side = b.dataset.k; draw(true); $('#page').scrollTop = 0; }, campustab(b) { campusTab = b.dataset.k; draw(); }, campusolder() { campusMax += 20; draw(); }, campuslink() { send(SITE, `I’m on Side quests at ${campusName(S().campus.id)}. Join me`); },
  campusask() { if (!S().me.username) return; api.campusReady().catch(console.error); pop(`<h2 tabindex="-1">Join your campus</h2><p>${S().kind === 'demo' ? 'On the real site you log in once with your school Google account. In this demo you go to a made-up school.' : 'Log in once with your school Google account to show you go there. You stay logged in to Side quests like normal.'}</p><ul class="steps plain"><li>People there can see your name, profile and XP, and add you as a friend.</li><li>Your posts only go there when you choose to share one.</li><li>It keeps your school’s name, never your school email.</li></ul><div class="stack"><button type="button" data-a="campusjoin" class="google">${GOOGLE}Use my school account</button></div>`); },
  async campusjoin() { let id; if (await run(async () => { id = await api.joinCampus(); })) { side = 'campus'; tab = 'feed'; unpop(); draw(true); say(`You’re in ${campusName(id)}`); } else api.campusReady().catch(console.error); },
  campusout() { asking(`Leave ${esc(campusName(S().campus.id))}?`, 'Everything you shared there comes down. You can join again later.', 'campusleave', 'Leave'); }, async campusleave() { if (await run(() => api.leaveCampus(), 'You left')) { side = 'crew'; unpop(); draw(); } },
  campuslike(b) { const on = b.getAttribute('aria-pressed') !== 'true', p = S().campus.posts.find(x => x.id === b.dataset.id); if (on) buzz(12); if (p) quick(b, on, api.campusLike(p, on)); },
  campusmore(b) { const p = S().campus.posts.find(x => x.id === b.dataset.id); if (!p) return; pop(`<h2 tabindex="-1">${esc(who(p.uid).name)}’s post</h2><div class="stack">${btn('reportask', 'Report it', 'soft', `data-id="${esc(p.id)}"`)}${btn('block', `Block ${esc(who(p.uid).name)}`, 'soft', `data-id="${esc(p.uid)}"`)}</div>`); },
  reportask(b) { pop(`<h2 tabindex="-1">What’s wrong with it?</h2><p>They won’t know it was you. Three reports take a post down.</p><div class="picks">${WHY.map(([k, t]) => btn('report', t, '', `data-id="${esc(b.dataset.id)}" data-k="${k}"`)).join('')}</div>`); },
  async report(b) { const p = S().campus.posts.find(x => x.id === b.dataset.id); if (p && await run(() => api.report(p, b.dataset.k), 'Reported. Thanks')) { keep.set('hid-' + p.id, 1); unpop(); draw(); } },
  async oncampus() { const p = mineNow, c = S().crews.find(x => x.id === p.cid); if (await run(() => toCampus({ date: p.date, src: p.src || '', cap: p.cap, quest: questOn(c, p.date).text }), 'Shared', 'Your campus can’t take this one')) unpop(); },
  async offcampus(b) { if (b.closest('#pop')) { if (await run(() => api.campusDrop(b.dataset.date), 'Taken down. Your crew still has it')) unpop(); } else pop(`<h2 tabindex="-1">Your campus post</h2><div class="stack">${btn('offcampus', `Take it off ${esc(campusName(S().campus.id))}`, 'soft', `data-date="${esc(b.dataset.date)}"`)}</div>`); },
  notes(b) { talk = { id: b.dataset.id, cid: b.dataset.cid, week: b.dataset.week }; pop(`<h2 tabindex="-1">Comments</h2><ul class="list notes" id="notes"></ul><form id="fnote"><label for="f-note" class="vh">Your comment</label><div class="mix"><input id="f-note" maxlength="200" autocomplete="off" required placeholder="Say something"><button class="main">Send</button></div></form>`); redoNotes(); $('#pop').scrollTop = 1e6; if (!isPhone) $('#f-note').focus(); },
  async dropnote(b) { await run(() => api.dropNote(talk.cid, talk.week, b.dataset.id)); if (view) drawView(); },
  board(b) { board = b.dataset.k; draw(); }, more() { feedMax += 25; draw(); }, easier() { const q = shown().days.find(x => x.when === 'today').q; easier = easier === q.id ? '' : q.id; draw(); },
  async where(b) {
    const k = b.dataset.k; if (k === 'campus' && !b.dataset.sure) return askSchool('where'); keep.set('school-me', 1);
    const mine = S().crews.filter(c => solo(c) || (c.members.length < 2 && ['', 'campus'].includes(placeOn(c, '9999'))));
    if (await run(async () => { await api.setPlace(k); for (const c of mine) await moveTo(c, solo(c) ? k : crewSpot(k)); }, 'Got it. Your quests will fit')) { unpop(); draw(); setTimeout(askPlace, 350); }
  },
  spotask() { const c = crew(); solo(c) ? (askedPlace = false, askPlace(true)) : askSpot(c); },
  async spot(b) { const k = b.dataset.k, c = S().crews.find(x => x.id === b.dataset.id); if (k === 'campus' && !b.dataset.sure) return askSchool('spot', `data-id="${esc(c.id)}"`); keep.set('school-' + c.id, 1); if (await run(() => moveTo(c, k), 'Got it. New quests are picked to match')) { unpop(); draw(); } },
  vote: startVote, pickone(b) { choose(+b.dataset.k); }, tie() { choose(Math.random() * 2 | 0, false); }, recap, async share() { await run(shareRecap); },
  close() { $('#over').close(); }, settings() { tab = 'settings'; draw(true); $('#page').scrollTop = 0; }, who(b) { const id = b.dataset.id; if (id === S().me.uid) { unpop(); $('#over').close(); return A.tab($('#t-you')); } pop(profile(id), 'prof'); if (api.refresh) api.refresh(); }, dress, rack(b) { rack = b.dataset.k; redress(); },
  async puton(b) { if (b.dataset.how) return say(`Unlocks with ${b.dataset.how[0].toLowerCase()}${b.dataset.how.slice(1)}`); if (await run(() => api.wear({ [b.dataset.kind]: b.dataset.k }))) { buzz(12); if (b.closest('.gift')) { b.textContent = 'On'; b.disabled = true; } setTimeout(redress, 40); } },
  befriend(b) { befriend(who(b.dataset.id).username).then(() => $('#pop').open && $('#pop').dataset.kind === 'prof' && setTimeout(() => pop(profile(b.dataset.id), 'prof'), 60)); }, whereask() { askedPlace = false; askPlace(true); }, how() { pop(`<h2 tabindex="-1">How it works</h2><ol class="steps"><li><b>One quest a day.</b> Your whole crew gets the same one, or play solo. Every quest has an easy version.</li><li><b>Post it.</b> Take a photo or a clip, edit it how you like, and your crew sees it right away.</li><li><b>Build the island.</b> Each quest somebody does adds something. On Sunday at 8 it fills with color.</li><li><b>Vote.</b> Pick who went harder, two at a time, until the week has a winner.</li><li><b>Meet your campus.</b> Join with a school account to see how everyone at your school did it.</li><li><b>Level up.</b> XP, streaks and wins unlock banners, rings, titles and quest picks.</li></ol><div class="row">${btn('unpop', 'Got it', 'main')}</div>`); }, unpop, home() { place = null; draw(true); }, now() { week = null; draw(true); }, prev() { go(-1); }, nxt() { go(1); }, go(b) { week = b.dataset.week; place = null; tab = 'island'; draw(true); },
  crews() { const st = S(); pop(`<h2 tabindex="-1">Your crews</h2><div class="picks">${st.crews.map(c => btn('usecrew', `${esc(c.name)}${c.id === crewId ? ic('check') : ''}`, '', `data-id="${esc(c.id)}"`)).join('')}</div><div class="row">${st.crews.length < 5 ? btn('newcrew', 'New crew', 'soft') + (st.me.solo && st.crews.some(solo) ? '' : btn('playsolo', 'Play solo', 'soft')) : ''}${btn('joinask', 'I have a link', 'soft')}</div>`); }, usecrew(b) { crewId = b.dataset.id; keep.set('crew', crewId); week = null; place = null; draft = null; unpop(); draw(true); },
  newcrew() { form('fcrew', 'Name your crew', 'Crew name', 'Make it', '', 24, 'The Basement'); }, joinask() { form('flink', 'Got a link?', 'Paste it here', 'Go', '', 300); }, renameask() { form('frename', 'Rename the crew', 'Crew name', 'Save', crew().name); },
  invite() { const c = crew(), st = S(); if (!c) return A.newcrew(); const l = st.links.filter(x => x.status === 'friends' && !c.members.includes(x.uid)); pop(`<h2 tabindex="-1">Invite people</h2><p>Anyone with the link can join, up to 12 people.</p><div class="row">${btn('crewlink', isPhone ? 'Send the link' : 'Copy the link', 'main')}</div>${l.length ? `<h3>Or pick a friend</h3><ul class="list">${l.map(x => `<li>${face(x.uid)}<div><b>${esc(who(x.uid).name)}</b><small>@${esc(who(x.uid).username)}</small></div>${c.invited.includes(x.uid) ? '<small>Invited</small>' : btn('askin', 'Invite', 'soft sm', `data-id="${esc(x.uid)}"`)}</li>`).join('')}</ul>` : ''}`); },
  crewlink() { const c = crew(); send(`${SITE}#join/${c.id}/${c.key}`, `Join ${c.name} on Side quests`); }, async askin(b) { if (await run(() => api.invite(crew().id, b.dataset.id), `Invited ${called(b.dataset.id)}`)) setTimeout(() => $('#pop').open && A.invite(), 80); },
  friendlink() { send(`${SITE}#add/${S().me.username}`, 'Add me on Side quests'); }, rivallink() { send(`${SITE}#rival/${crew().id}`, `${crew().name} wants to be rivals`); }, rivalask() { form('flink', 'Add a rival crew', 'Paste their rival link', 'Go', '', 300); },
  async dojoin(b) { const id = b.dataset.id; if (await run(() => api.join(id, b.dataset.k), 'You’re in', 'That link doesn’t work any more, or the crew is full')) { crewId = id; keep.set('crew', id); week = null; tab = 'island'; unpop(); draw(true); } }, async dorival(b) { const k = await run(() => api.addRival(crew().id, b.dataset.id), 'Added. They need to add you back too'); if (k) unpop(); }, async unrival(b) { await run(() => api.dropRival(crew().id, b.dataset.id), 'Removed'); },
  async joincrew(b) { const id = b.dataset.id; if (await run(() => api.join(id), 'You’re in')) { crewId = id; keep.set('crew', id); week = null; draw(true); } }, async decline(b) { await run(() => api.decline(b.dataset.id)); },
  newkey() { run(() => api.newKey(crew().id), 'Old invite links don’t work any more'); }, leaveask() { solo(crew()) ? asking('Stop playing solo?', 'Your solo island goes away. You keep your XP, streak and badges.', 'leave', 'Stop') : asking('Leave this crew?', 'Your posts stay with them. You can delete those from the posts themselves first.', 'leave', 'Leave'); }, async leave() { const id = crew().id; if (await run(() => api.leave(id), 'You left')) { crewId = null; week = null; unpop(); tab = 'island'; draw(true); } },
  kickask(b) { asking(`Remove ${esc(called(b.dataset.id))}?`, 'They won’t be able to come back with the invite link.', 'kick', 'Remove', `data-id="${esc(b.dataset.id)}"`); }, async kick(b) { if (await run(() => api.kick(crew().id, b.dataset.id), 'Removed')) unpop(); },
  async accept(b) { await run(() => api.accept(b.dataset.id), `You and ${called(b.dataset.id)} are friends`); }, async drop(b) { if (await run(() => api.drop(b.dataset.id))) unpop(); }, async block(b) { if (await run(() => api.block(b.dataset.id), 'Blocked. You won’t see each other on campus, and they can’t add you')) unpop(); },
  unfriend(b) { const id = b.dataset.id, x = `data-id="${esc(id)}"`; pop(`<h2 tabindex="-1">${esc(who(id).name)}</h2><div class="stack">${S().links.some(l => l.uid === id && l.status === 'friends') ? btn('drop', 'Remove friend', 'soft', x) : ''}${btn('block', 'Block', 'soft', x)}${btn('who', 'Back', 'link', x)}</div>`); },
  editme() { pop(`<h2 tabindex="-1">Edit your profile</h2>${profileForm()}`); }, async sea(b) { if (b.dataset.need) return say(`Unlocks after ${b.dataset.need} quests`); await run(() => api.setSea(b.dataset.k)); }, look(b) { keep.set('look', b.dataset.k); useLook(); draw(); }, remind() { pop(`<h2 tabindex="-1">Daily reminder</h2><p>This makes a calendar event that repeats every day.</p><form id="clockin"><label for="f-at">Remind me at</label><input id="f-at" type="time" value="${keep.get('at') || '17:00'}" required><button class="main">Add to my calendar</button></form>`); },
  async install() { if (installer) { installer.prompt(); installer = null; return; } const ios = /iPhone|iPad/.test(navigator.userAgent); pop(`<h2 tabindex="-1">Put it on your home screen</h2><p>${ios ? 'In Safari, tap the Share button, then Add to Home Screen.' : isPhone ? 'Open your browser’s menu, then tap Install or Add to Home screen.' : 'On a Mac in Safari, choose File, then Add to Dock. In Chrome, use the install button in the address bar.'}</p>`); },
  async out() { await run(async () => { await cloud.signOut(); location.reload(); }); }, deleteask() { asking('Delete your account?', 'This deletes your photos, streak, friends and username everywhere. You can’t undo it. Google will ask you to log in once more first.', 'delete', 'Delete everything'); }, async delete() { await run(async () => { await cloud.deleteAccount(); location.reload(); }); }
};
let mineNow = null;
function showMine(c, p) { mineNow = p; const live = now() < opensAt(monday(p.date), c.tz), x = `data-cid="${esc(c.id)}" data-date="${p.date}"`; pop(`<h2 tabindex="-1">Your post</h2><div class="print one">${film(p)}</div>${live ? `<form id="fcap" ${x}><label for="f-cap">Caption</label><input id="f-cap" maxlength="150" autocomplete="off" value="${esc(p.cap)}"><button class="main">Save caption</button></form>` : `<p>${esc(p.cap)}</p>`}<div class="row">${live ? btn('redo', 'Redo it', 'soft', x) : ''}${S().campus && !S().campus.moved ? (S().me.shared[p.date] ? btn('offcampus', `Take it off ${esc(campusName(S().campus.id))}`, 'soft', x) : now() - Date.parse(p.date) < 7 * 864e5 ? btn('oncampus', `Share to ${esc(campusName(S().campus.id))}`, 'soft', x) : '') : ''}${window.claude ? '' : btn('keepit', 'Save a copy', 'soft')}${btn('unpostask', 'Delete', 'soft', x)}</div>`); $('#pop h2').focus(); }
// Likes show at once and settle in the background
function quick(b, on, work) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (on) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } work.then(() => { if (view) setTimeout(() => view && drawView(), 30); }, e => { console.error(e); say(api.whyNot(e)); draw(); }); }
function tap(i) { const c = crew(); if (!c || dropping) return; const w = shown(), d = w.days[i], l = place ? S().photos[at(place, w.mon)] : w.photos; if (l?.some(p => p.date === d.date)) return openView(i); if (w.open) return; if (d.mine) return A.manage({ dataset: { cid: c.id, date: d.date } }); if (d.when === 'today') { draft = null; return draw(true); } if (d.when === 'past') { draft = { i }; return draw(true); } }
function useLook() { const l = keep.get('look') || 'auto', r = document.documentElement; if (l === 'auto') { if (!r.dataset.host) delete r.dataset.theme; } else r.dataset.theme = l; r.dataset.motion = keep.get('motion') === 'less' ? 'less' : ''; const m = $('meta[name=theme-color]'); if (m) requestAnimationFrame(() => { m.content = getComputedStyle($('#phone')).backgroundColor; }); }

document.addEventListener('input', e => { if (e.target.id === 'f-school') { $('#schools').innerHTML = schoolRows(e.target.value); $('#schools').scrollTop = 0; } });
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a]?.(b); else if (e.target.matches('dialog#pop')) unpop(); });
document.addEventListener('change', e => { const k = e.target.dataset?.set, on = e.target.checked; if (!k) return; if (k === 'motion') { keep.set('motion', on ? 'less' : null); useLook(); } else if (k === 'copy' || k === 'quiet') keep.set(k, on ? '1' : null); else keep.set('off-' + k, on ? null : '1'); if (k === 'party' && on && !calm.matches) confetti(60); draw(); });
document.addEventListener('submit', e => { e.preventDefault(); FORMS[e.target.id]?.(e.target); });
document.addEventListener('change', e => { if (e.target.dataset?.file) { chosen(e.target.files[0], +e.target.dataset.file); e.target.value = ''; } });
document.addEventListener('keydown', e => {
  if (editor || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (view && $('#over').open && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); return slide(e.key === 'ArrowLeft' ? -1 : 1); }
  if (game && $('#over').open && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); return choose(e.key === 'ArrowLeft' ? 0 : 1); }
  if (api && S().stage === 'ready' && !$('#over').open && !$('#pop').open && /^[1-5]$/.test(e.key)) A.tab($(`#t-${['island', 'feed', 'crew', 'friends', 'you'][e.key - 1]}`));
});
// Escape in the editor asks first if you'd lose something. On pop-ups it slides away
$('#over').addEventListener('cancel', e => { if (editor) { e.preventDefault(); editor.ask(); } }); $('#pop').addEventListener('cancel', e => { e.preventDefault(); unpop(); });
addEventListener('beforeunload', e => { if (editor?.dirty) e.preventDefault(); });
$('#pop').addEventListener('close', () => { $('#pop').innerHTML = ''; setTimeout(askPlace, 400); });
$('#over').addEventListener('close', () => { if (editor) editor.close(); view = game = null; draw(true); });
// Paste or drop a picture anywhere to start today's post
const bring = l => { const f = [...(l || [])].find(x => /^(image|video)\//.test(x.type)), c = api && S().stage === 'ready' && crew(); if (!f || !c || editor) return false; week = null; place = null; if (shown().open) return false; chosen(f, draft?.i ?? shown().days.find(x => x.when === 'today').i); return true; };
addEventListener('paste', e => bring(e.clipboardData?.files)); addEventListener('dragover', e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); document.body.classList.add('dropping'); } }); addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('dropping'); }); addEventListener('drop', e => { document.body.classList.remove('dropping'); if (e.dataTransfer?.files.length) { e.preventDefault(); bring(e.dataTransfer.files); } });
addEventListener('hashchange', follow);
document.addEventListener('visibilitychange', () => { if (!document.hidden && api) { api.refresh(); draw(); } });
setInterval(() => { if (api && !document.hidden && !dropping) draw(); }, 20000);
onChange(() => { if (!dropping) draw(); if (view && $('#over').open && $('#over').dataset.kind === 'view') drawView(); if ($('#pop').dataset.kind === 'prof' && $('#pop .rack')) redress(); });

{ const t = sessionStorage.getItem('sq-tab'); if (['feed', 'crew', 'friends', 'you'].includes(t)) tab = t; }
useLook(); isle = createIsland($('#world'), tap); if (!isle) $('#stage').classList.add('flat');
if ('serviceWorker' in navigator && !window.claude && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
draw();
(async () => {
  if (cloud.canLogin) { try { await cloud.ready(); } catch (e) { console.error(e); } }
  if (cloud.signedIn()) return enter();
  if (keep.get('demo') && !pending()) return A.demo();
  follow(); draw();
})();
