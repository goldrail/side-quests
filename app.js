// Side quests prototype: state, screens and the flow between them.
{
  const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const QUESTS = ['Give a dog you meet a job title', 'Stack the tallest tower off one table', 'Find a face in something that isn\u2019t alive', 'Put a hat on something that\u2019s never worn one', 'Eat a meal where nobody eats meals', 'Catch the sky showing off', 'Make your shoe look famous'];
  const PEOPLE = [['You', '#ff3d2e'], ['Nia', '#1f49c8'], ['Kai', '#0f8a5f'], ['Theo', '#b8327a'], ['Juno', '#c25400']];
  const CREWS = ['The Basement', 'Dorm 4B', 'Left Shoe Club'];
  // [person, illustration, caption, time]; people missing from a day skipped it
  const WEEK = [
    [[0, 0, 'He approved my budget', '12:40 PM'], [1, 1, 'She has seen things on this shift', '9:12 PM'], [2, 2, 'No pay, great exposure', '4:05 PM'], [4, 3, 'I was not on the list', '6:31 PM']],
    [[0, 0, 'Load-bearing duck', '1:15 PM'], [1, 1, 'Held for 4 seconds', '8:02 PM'], [2, 2, 'Minimalist', '11:48 PM'], [3, 3, 'My mom needs that cup back', '5:20 PM']],
    [[1, 0, 'They saw what I did', '10:10 AM'], [2, 1, 'He is so happy to be parked', '3:33 PM'], [3, 2, 'Eating my hoodie', '7:47 PM'], [4, 3, 'This house just heard gossip', '2:26 PM']],
    [[0, 0, 'This plant ain\u2019t big enough', '5:55 PM'], [2, 1, 'Cold out here', '8:19 AM'], [3, 2, 'Sir Toasts-a-Lot', '9:00 AM'], [4, 3, 'It\u2019s his birthday', '4:44 PM']],
    [[0, 0, 'Table for one, floor 9', '7:58 PM'], [1, 1, 'Dinner and a spin cycle', '6:15 PM'], [3, 2, 'Soup in the soup', '10:22 PM'], [4, 3, 'Stairito', '1:07 PM']],
    [[0, 0, 'Straight off my phone, no edit', '4:52 PM'], [1, 1, 'I screamed right after this', '9:41 PM'], [2, 2, 'Looks like a snack', '11:30 PM'], [3, 3, 'Both ends of it', '3:18 PM']],
    [[1, 1, 'No photos please', '11:02 AM'], [2, 2, 'Oil on canvas on canvas', '1:36 PM'], [4, 3, 'He\u2019s a size 10 and a star', '3:09 PM']]
  ];
  const OTHERS = [
    [['Priya', 4, 'Rent is due'], ['Marco', 5, 'Runs a tight ship']], [['Lena', 4, 'Three potatoes, one dream'], ['Dev', 5, 'Structural cereal']], [['Priya', 4, 'Delivered itself'], ['Sol', 5, 'He knows what he did']],
    [['Dev', 4, 'Gourd to go'], ['Marco', 5, 'He would not give it back']], [['Lena', 4, 'Six floors, two slices'], ['Sol', 5, 'Missed three buses for this']], [['Dev', 4, 'That\u2019s a dog. Look again'], ['Marco', 5, 'They\u2019re loading']], [['Priya', 4, 'Album of the year'], ['Sol', 5, 'My own star, finally']]
  ];
  const NEXT = ['Recreate a painting using only your kitchen', 'Get a photo with something exactly your height', 'Make the worst sandwich that you\u2019d still eat'];
  const fresh = () => ({ v: 1, mine: null, cap: '', time: '', step: 'quest', next: -1, open: false, seen: {}, nudged: false, pairs: null, turn: 0, champ: null, tab: 'island', island: 0 });
  const KEY = 'side-quests-demo';
  let S = fresh(), draft = null, sheetFocus = false, isle = null, view = null, timers = [];
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) S = { ...S, ...o, tab: 'island', island: 0 }; } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  const mineShot = () => S.mine && { who: 0, v: 0, cap: S.cap || 'No caption, just fame', t: S.time, src: S.mine === 'sample' ? null : S.mine };
  const shots = q => { const l = WEEK[q].map(([who, v, cap, t]) => ({ q, who, v, cap, t })); if (q === 6 && S.mine) l.unshift({ q, ...mineShot() }); return l; };
  const pic = s => s.src ? `<img src="${esc(s.src)}" alt="Your photo">` : shot(s.q, s.v);
  const face = (i, x = '') => `<span class="av ${x}" style="background:${PEOPLE[i][1]}">${PEOPLE[i][0][0]}</span>`;
  const xp = () => 460 + (S.mine ? 40 : 0), level = () => S.mine ? 5 : 4;
  const ICON = { island: '<path d="M3 17c3-4 6-5 9-5s6 1 9 5M12 12V5m0 0c-2-2-4-2-6 0m6 0c2-2 4-2 6 0M3 21h18"/>', crew: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c0-4 3-6 6.5-6s6.500 2 6.500 6M16 5a3.400 3.400 0 0 1 0 6.500M18 14.500c2.400.8 3.500 2.800 3.500 5.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', crown: '<path d="M4 18h16l1.500-10-5 4L12 5 7.500 12l-5-4z" fill="currentColor"/>', cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>' };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  const btn = (a, t, c = '', x = '') => `<button type="button" id="b-${a}" data-a="${a}" class="${c}" ${x}>${t}</button>`;

  function sheet() {
    if (S.open) {
      if (S.island) return `<h2 tabindex="-1">${CREWS[S.island]}</h2><p>Same seven quests, different people. Tap anything on their island, or pick a day.</p><div class="row">${btn('home', 'Back to our island', 'main')}</div>`;
      const n = Object.keys(S.seen).length;
      if (S.champ) return `<h2 tabindex="-1">Week 3 is in the books</h2><p>Your winner is ${PEOPLE[S.champ.who][0]}\u2019s ${DAYS[S.champ.q]} shot. Tomorrow: ${esc(NEXT[Math.max(0, S.next)]).replace(/^./, c => c.toLowerCase())}.</p><div class="row">${btn('recap', 'See the recap', 'main')}${btn('others', 'Other crews', 'soft')}</div>`;
      return `<h2 tabindex="-1">It\u2019s all open</h2><p>${n ? `You\u2019ve seen ${n} of 7 quests.` : 'Tap anything on the island to see it from everyone\u2019s side.'}</p><div class="row">${btn('tour', n ? 'Keep looking' : 'Start with Monday', 'main')}${btn('vote', 'Go vote', 'soft')}</div>${btn('others', 'Visit other crews\u2019 islands', 'link')}`;
    }
    if (S.step === 'photo') return `<h2 tabindex="-1">Looking famous</h2><div class="proof"><div class="print">${pic({ q: 6, v: 0, src: draft === 'sample' ? null : draft })}</div><div><label for="cap">Caption</label><input id="cap" maxlength="60" autocomplete="off" placeholder="Say something about it" value="${esc(S.cap)}"><p class="small">Nobody sees this until 8 PM.</p></div></div><div class="row">${btn('seal', 'Seal it', 'main')}${btn('back', 'Retake', 'soft')}</div>`;
    if (S.step === 'level') return `<div class="lvl"><span class="big">5</span><div><h2 tabindex="-1">Level 5</h2><p>You get to pick tomorrow\u2019s quest for the crew.</p></div></div><div class="picks">${NEXT.map((t, i) => `<button type="button" id="b-next${i}" data-a="next" data-i="${i}">${t}</button>`).join('')}</div>`;
    if (S.step === 'wait') return `<h2 tabindex="-1">Sealed. Opens at 8 PM</h2><p>${S.nudged ? 'Theo got the nudge. Everyone else is in.' : 'Four of five are in. Theo\u2019s the only one left.'}</p><div class="row">${btn('skip', 'Skip to 8 PM', 'main')}${S.nudged ? '' : btn('nudge', 'Nudge Theo', 'soft')}</div><p class="small">Skipping is only in this demo.</p>`;
    return `<p class="small top">Today\u2019s quest, 40 XP</p><h2 tabindex="-1" class="q">${QUESTS[6]}</h2><p>Nia, Kai and Juno already did. You can\u2019t see how until tonight.</p><div class="row"><label class="btn main" for="file">${ic('cam')} Add your photo</label><input id="file" type="file" accept="image/*" class="vh">${btn('sample', 'Use a sample', 'soft')}</div>`;
  }

  function crew() {
    const sc = PEOPLE.map((p, i) => { const done = WEEK.map((_, q) => shots(q).some(s => s.who === i)); const n = done.filter(Boolean).length, won = S.champ && S.champ.who === i; return { i, done, n, won, pts: n * 40 + (won ? 50 : 0) }; }).sort((a, b) => b.pts - a.pts);
    return `<h1 tabindex="-1">The Basement</h1><p>Five people, three weeks, one island.</p>
      <div class="mine"><b>You\u2019re level ${level()}</b><span>${S.mine ? '0 of 600 XP to level 6' : '460 of 500 XP to level 5'}</span><i><em style="width:${S.mine ? 2 : 92}%"></em></i></div>
      <h2>This week</h2><ol class="board">${sc.map(r => `<li>${face(r.i)}<div><b>${PEOPLE[r.i][0]}${r.won ? ` <span class="cr">${ic('crown')} won the vote</span>` : ''}</b><span class="dots" role="img" aria-label="${r.n} of 7 quests done">${r.done.map(d => `<i class="${d ? 'on' : ''}"></i>`).join('')}</span></div><strong>${r.pts}<small> XP</small></strong></li>`).join('')}</ol>
      <p class="small">40 XP a quest, plus 50 if your shot wins the Sunday vote.</p>
      <div class="row">${btn('reset', 'Start the demo over', 'soft')}</div><p class="small">The friends, crews and pictures here are made up.</p>`;
  }

  function draw(focus) {
    const el = $('#phone'); el.classList.toggle('night', S.open); el.dataset.tab = S.tab;
    $('#title').textContent = CREWS[S.island]; $('#sub').textContent = S.open ? 'Week 3, opened tonight' : 'Week 3, opens tonight at 8';
    $('#lv').innerHTML = `<b>${level()}</b><span>${xp()} XP</span>`;
    const inToday = i => shots(6).some(s => s.who === i);
    $('#who').innerHTML = S.island ? '' : PEOPLE.map((p, i) => face(i, inToday(i) ? '' : 'out')).join('') ; $('#who').setAttribute('aria-label', PEOPLE.map((p, i) => `${p[0]} ${inToday(i) ? 'done' : 'not yet'}`).join(', '));
    $('#prev').hidden = $('#nxt').hidden = !S.open;
    $('#days').innerHTML = DAYS.map((d, q) => { const has = q < 6 || S.mine; return `<button type="button" id="d${q}" data-a="day" data-i="${q}" class="${S.open ? 'open' : has ? 'sealed' : 'today'} ${S.seen[q] && !S.island ? 'seen' : ''}" aria-label="${d}: ${QUESTS[q]}${S.open ? '' : has ? ', sealed' : ', today'}"><span>${S.open ? shot(q, S.island ? 3 + S.island : q === 6 ? 1 : WEEK[q][0][1]) : has ? ic('lock') : ''}</span>${d}</button>`; }).join('');
    $('#sheet').innerHTML = sheet(); $('#crew').innerHTML = crew(); $('#crew').hidden = S.tab !== 'crew'; $('#home').inert = S.tab === 'crew';
    for (const t of ['island', 'crew']) $('#t-' + t).setAttribute('aria-current', S.tab === t ? 'page' : 'false');
    isle?.set({ island: S.island, done: DAYS.map((_, q) => q < 6 || !!S.mine), night: S.open }); isle?.run(S.tab === 'island' && !view && $('#vote').hidden && $('#recap').hidden);
    if (focus) (S.tab === 'crew' ? $('#crew h1') : $('#sheet h2'))?.focus({ preventScroll: true });
    save();
  }
  const say = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), 2600); };

  function load(file) {
    if (!file) return; const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); draft = c.toDataURL('image/jpeg', .82); URL.revokeObjectURL(url); S.step = 'photo'; draw(true); };
    im.onerror = () => { URL.revokeObjectURL(url); say('That file didn\u2019t open as a photo. Try a JPEG or PNG.'); }; im.src = url;
  }
  function drop() {
    timers.forEach(clearTimeout); timers = []; S.open = true; S.island = 0; S.tab = 'island'; draw(); const el = $('#drop'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; el.style.height = `${$('#sheet').offsetHeight + $('nav').offsetHeight + 4}px`; el.hidden = false;
    for (let q = 0; q < 7; q++) timers.push(setTimeout(() => { isle?.reveal(q); $('#dropq').textContent = `${DAYS[q]}: ${QUESTS[q]}`; }, calm ? 0 : 900 + q * 620));
    timers.push(setTimeout(() => { el.hidden = true; draw(true); }, calm ? 900 : 5900));
  }

  // Everyone's perspective on one quest
  function openView(q, side = S.island ? 'others' : 'crew') { view = { q, side, i: 0 }; S.seen[q] = 1; drawView(); $('#view').hidden = false; $('#view h2').focus({ preventScroll: true }); isle?.run(false); save(); }
  function drawView() {
    const { q, side } = view, el = $('#view');
    const cards = side === 'crew'
      ? shots(q).map(s => `<figure><div class="print">${pic(s)}</div><figcaption>${face(s.who)}<div><b>${PEOPLE[s.who][0]}</b><span>${esc(s.t)}</span></div><p>${esc(s.cap)}</p></figcaption></figure>`).concat(PEOPLE.map((p, i) => shots(q).some(s => s.who === i) ? '' : `<figure class="miss"><div class="print" style="background:${p[1]}"><b>${p[0]} skipped this one</b></div><figcaption>${face(i)}<div><b>${p[0]}</b><span>0 XP</span></div><p>No excuse given</p></figcaption></figure>`))
      : OTHERS[q].map(([n, v, cap], i) => `<figure><div class="print">${shot(q, v)}</div><figcaption><span class="av" style="background:${['#d2452f', '#17789c'][i]}">${n[0]}</span><div><b>${n}</b><span>${CREWS[i + 1]}</span></div><p>${esc(cap)}</p></figcaption></figure>`);
    const n = cards.filter(Boolean).length;
    el.innerHTML = `<header>${btn('close', ic('x'), 'icon', 'aria-label="Close"')}<div class="seg">${btn('sidecrew', 'Our crew', '', `aria-pressed="${side === 'crew'}"`)}${btn('sideothers', 'Other crews', '', `aria-pressed="${side === 'others'}"`)}</div></header>
      <h2 tabindex="-1">${QUESTS[q]}</h2><div class="reel" id="reel" tabindex="0" role="group" aria-label="${n} photos, scroll sideways">${cards.join('')}</div>
      <footer>${btn('left', ic('l'), 'icon', 'aria-label="Previous photo"')}<span id="count">1 of ${n}</span>${btn('right', ic('r'), 'icon', 'aria-label="Next photo"')}${q < 6 ? btn('nextq', `${DAYS[q + 1]}\u2019s quest`, 'main') : btn('vote', 'Go vote', 'main')}</footer>`;
    const reel = $('#reel'); reel.onscroll = () => { const f = [...reel.children], m = reel.scrollLeft + reel.clientWidth / 2; view.i = f.reduce((b, c, i) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - m) < Math.abs(f[b].offsetLeft + f[b].offsetWidth / 2 - m) ? i : b, 0); $('#count').textContent = `${view.i + 1} of ${n}`; };
  }
  const slide = d => { const f = $('#reel').children, i = Math.max(0, Math.min(f.length - 1, view.i + d)); f[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); };
  const closeAll = () => { view = null; $('#view').hidden = $('#vote').hidden = $('#recap').hidden = true; draw(true); };

  // Which went harder: the winner stays on, friends' shots only
  function startVote() { const pool = WEEK.map((_, q) => { const l = shots(q).filter(s => s.who); return l[Math.random() * l.length | 0]; }); for (let i = pool.length - 1; i; i--) { const j = Math.random() * (i + 1) | 0; [pool[i], pool[j]] = [pool[j], pool[i]]; } S.pairs = pool; S.turn = 1; S.champ = null; view = null; $('#view').hidden = true; $('#recap').hidden = true; vote(pool[0], pool[1]); }
  let duel = [];
  function vote(a, b) {
    duel = [a, b]; const el = $('#vote'); el.hidden = false; isle?.run(false);
    el.innerHTML = `<header>${btn('close', ic('x'), 'icon', 'aria-label="Close"')}<div class="prog" role="img" aria-label="Round ${S.turn} of 6">${[1, 2, 3, 4, 5, 6].map(i => `<i class="${i <= S.turn ? 'on' : ''}"></i>`).join('')}</div></header><h2 tabindex="-1">Which went harder?</h2>
      <div class="duel">${duel.map((s, i) => `<button type="button" id="b-pick${i}" data-a="pick" data-i="${i}" aria-label="${PEOPLE[s.who][0]}: ${esc(s.cap)}"><span class="print">${pic(s)}</span><span class="who">${face(s.who)}<b>${PEOPLE[s.who][0]}</b></span><span class="c">${esc(s.cap)}</span></button>`).join('')}</div>${btn('tie', 'Too close, skip', 'link')}`;
    el.querySelector('h2').focus({ preventScroll: true });
  }
  function picked(i) { const win = duel[i]; S.turn++; if (S.turn > 6) { S.champ = win; S.pairs = null; $('#vote').hidden = true; recap(); return; } vote(win, S.pairs[S.turn]); }
  function recap() {
    const c = S.champ, all = WEEK.map((_, q) => shots(q)[0]), n = WEEK.reduce((t, _, q) => t + shots(q).length, 0); $('#recap').hidden = false; isle?.run(false);
    $('#recap').innerHTML = `<div class="card"><h2 tabindex="-1">The Basement, week 3</h2><div class="hero"><div class="print">${pic(c)}</div><div class="tag">${ic('crown')}<span><b>${PEOPLE[c.who][0]}</b> went hardest</span></div></div><p class="cap">${esc(c.cap)}</p><div class="strip">${all.map(s => `<span class="print">${pic(s)}</span>`).join('')}</div><div class="nums"><span><b>${n}</b> of 35 shots</span><span><b>7</b> quests</span><span><b>1</b> island</span></div></div><div class="row">${btn('close', 'Back to the island', 'main')}${btn('revote', 'Vote again', 'soft')}</div>`;
    save(); $('#recap h2').focus({ preventScroll: true });
  }

  const go = d => { S.island = (S.island + d + 3) % 3; draw(); };
  const act = {
    sample() { draft = 'sample'; S.step = 'photo'; draw(true); }, back() { draft = null; S.step = 'quest'; draw(true); },
    seal() { S.mine = draft || 'sample'; S.time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); S.step = 'level'; draw(true); if (S.mine !== 'sample') { try { if (!localStorage.getItem(KEY)?.includes('data:image')) say('Photo kept for this visit only.'); } catch {} } },
    next(e) { S.next = +e.dataset.i; S.step = 'wait'; draw(true); say('Locked in for tomorrow'); }, nudge() { S.nudged = true; draw(true); say('Nudge sent to Theo'); }, skip: drop,
    day(e) { tap(+e.dataset.i); }, tour() { const q = DAYS.findIndex((_, i) => !S.seen[i]); openView(q < 0 ? 0 : q); }, vote: startVote, revote: startVote, recap, others() { S.island = 1; draw(true); }, home() { S.island = 0; draw(true); },
    prev() { go(-1); }, nxt() { go(1); }, close: closeAll, sidecrew() { view.side = 'crew'; drawView(); $('#b-sidecrew').focus(); }, sideothers() { view.side = 'others'; drawView(); $('#b-sideothers').focus(); }, left() { slide(-1); }, right() { slide(1); }, nextq() { openView(view.q + 1, view.side); },
    pick(e) { picked(+e.dataset.i); }, tie() { picked(Math.random() * 2 | 0); }, tab(e) { S.tab = e.dataset.t; draw(true); },
    reset() { S = fresh(); draft = null; view = null; isle?.set({ island: 0, open: false }); draw(true); isle?.snap(); }
  };
  function tap(q) { if (S.open) return openView(q); if (q === 6 && !S.mine) return $('#sheet h2')?.focus(); say(`${DAYS[q]} is sealed until 8 PM`); }

  $('#phone').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && act[b.dataset.a]) act[b.dataset.a](b); });
  $('#phone').addEventListener('change', e => { if (e.target.id === 'file') load(e.target.files[0]); });
  $('#phone').addEventListener('input', e => { if (e.target.id === 'cap') S.cap = e.target.value; });
  addEventListener('keydown', e => { if (e.target.id === 'cap') { if (e.key === 'Enter') act.seal(); return; } if (e.key === 'Escape' && (view || !$('#vote').hidden || !$('#recap').hidden)) closeAll(); else if (view && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); slide(e.key === 'ArrowLeft' ? -1 : 1); } });

  if (S.step === 'photo') S.step = S.mine ? 'level' : 'quest';
  isle = createIsland($('#world'), tap); if (!isle) $('#stage').classList.add('flat');
  draw(); isle?.set({ open: S.open }); isle?.snap();
}
