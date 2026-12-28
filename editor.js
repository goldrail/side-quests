// The story editor: move, zoom and turn your photo or clip, then add text, stickers, drawings and filters.
// Everything is drawn by one function, compose(), so what you see is exactly what gets posted.
import { CLIP, clip, shrink } from './photo.js';
const W = 864, H = 1080, TAU = Math.PI * 2;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const INKS = ['#ffffff', '#121417', '#f0442e', '#f59331', '#f2cf4a', '#3fae6d', '#3d9be0', '#5b5bd6', '#c65fc0', '#f3a6b8', '#a57b57', '#8b949b'];
const FONTS = { clean: ['Clean', '800', 'Figtree', 1.12], bubble: ['Bubble', '400', '"Bagel Fat One"', 1.06], hand: ['Marker', '700', 'Caveat', .98], fancy: ['Fancy', 'italic 400', '"Instrument Serif"', 1.02], type: ['Typed', '500', '"DM Mono"', 1.25] };
const EMOJI = '😂 😭 💀 🔥 👑 💯 ✨ 🫡 🤡 😎 🥹 😈 👀 🧍 🙏 🫶 👍 👎 ❤️ 💔 ⭐ ⚡ 💥 💦 🎉 🏆 🥇 🎯 🚨 🧢 👟 🕶️ 🐐 🐸 🦆 🐶 🌵 🌈 🌙 🍜 🍕 🥔'.split(' ');
// bright, contrast, color, warm, fade, then a tint for the shadows and one for the highlights
const FILTERS = { none: ['Original'], crisp: ['Crisp', .06, 1.16, 1.1, 0, 0], golden: ['Golden', .08, 1.04, 1.06, .55, .12, [.02, 0, -.03], [.07, .03, -.05]], film: ['Film', .03, .94, .86, .12, .42, [-.02, .02, .05], [.05, .02, -.03]], cold: ['Cold', .02, 1.08, .84, -.5, .08, [-.03, 0, .05], [0, .02, .03]], night: ['Night', -.12, 1.24, .9, -.18, 0, [-.03, .01, .07], [.05, .03, -.02]], rose: ['Rose', .08, .96, .92, .16, .26, [.05, -.01, .04], [.06, 0, .02]], disposable: ['Disposable', .16, 1.26, 1.18, .22, .1, [0, .03, .02], [.06, .04, -.06]], mono: ['Mono', .02, 1.12, 0, 0, .1], ink: ['Ink', .04, 1.6, 0, 0, 0] };
const TUNE = [['bright', 'Light'], ['contrast', 'Contrast'], ['color', 'Color'], ['warm', 'Warmth'], ['fade', 'Fade'], ['vig', 'Vignette'], ['grain', 'Grain']];
const PEN = { pen: 'Pen', high: 'Highlighter', neon: 'Neon' };
const I = { x: 'M6 6l12 12M18 6L6 18', undo: 'M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12', redo: 'M15 7l5 5-5 5M20 12H10a6 6 0 0 0 0 12', save: 'M12 4v11M7 11l5 5 5-5M5 20h14', frame: 'M7 2v15h15M2 7h15v15', text: 'M5 6V4h14v2M12 4v16M9 20h6', sticker: 'M20 12a8 8 0 1 0-8 8l8-8zM12 20c0-5 3-8 8-8M9 9.500v.500M14 9.500v.500', draw: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', filter: 'M9 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM15 20a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', tune: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', trim: 'M7 4v16M17 4v16M7 8h10M7 16h10', snd: 'M4 10v4h4l5 4V6L8 10zM16 9c1.500 1.500 1.500 4.500 0 6', mute: 'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4', bin: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', turn: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6', flip: 'M12 3v18M9 7L3 17h6zM15 7l6 10h-6z' };
const ic = n => `<svg class="ic" viewBox="0 0 24 ${/undo|redo/.test(n) ? 26 : 24}" aria-hidden="true"><path d="${I[n]}"/></svg>`;

// ---- color: runs on the graphics chip, so filters move live even on clips ----
const FRAG = `precision mediump float;varying vec2 p;uniform sampler2D t;uniform float a[5],b[5],m;uniform vec3 s,h;
vec3 grade(vec3 c,float v[5],vec3 s,vec3 h){c*=pow(2.,v[0]*1.6);c=(c-.5)*v[1]+.5;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,v[2]);c.r+=v[3]*.09;c.g+=v[3]*.02;c.b-=v[3]*.1;l=clamp(l,0.,1.);c+=s*(1.-l)+h*l;return clamp(c*(1.-v[4]*.24)+v[4]*.13,0.,1.);}
void main(){vec3 c=texture2D(t,p).rgb;c=mix(c,grade(c,a,s,h),m);gl_FragColor=vec4(grade(c,b,vec3(0.),vec3(0.)),1.);}`;
function painter(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: false }); if (!g) return null;
  const pr = g.createProgram(); for (const [k, src] of [[g.VERTEX_SHADER, 'attribute vec2 q;varying vec2 p;void main(){p=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0.,1.);}'], [g.FRAGMENT_SHADER, FRAG]]) { const s = g.createShader(k); g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s); }
  g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null; g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); const q = g.getAttribLocation(pr, 'q'); g.enableVertexAttribArray(q); g.vertexAttribPointer(q, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
  const u = n => g.getUniformLocation(pr, n), [ua, ub, um, us, uh] = ['a', 'b', 'm', 's', 'h'].map(u);
  return { c, free: () => g.getExtension('WEBGL_lose_context')?.loseContext(), draw(src, st, fresh) {
    if (fresh) g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src);
    const f = FILTERS[st.filter], t = st.tune; g.uniform1fv(ua, f.length > 1 ? f.slice(1, 6) : [0, 1, 1, 0, 0]); g.uniform1fv(ub, [t.bright * .45, 1 + t.contrast * .45, 1 + t.color * .8, t.warm, Math.max(0, t.fade)]);
    g.uniform1f(um, st.filter === 'none' ? 0 : st.strong); g.uniform3fv(us, f[6] || [0, 0, 0]); g.uniform3fv(uh, f[7] || [0, 0, 0]); g.viewport(0, 0, w, h); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); return c;
  } };
}
let noise; const grain = () => { if (noise) return noise; noise = document.createElement('canvas'); noise.width = noise.height = 256; const x = noise.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return noise; };
const inkOn = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114 > 150 ? '#121417' : '#ffffff'; };

// ---- things you put on top ----
const pen = document.createElement('canvas').getContext('2d');
function wrap(text, font, most) { pen.font = font; const out = []; for (const line of text.split('\n')) { let cur = ''; for (let word of line.split(' ')) { while (pen.measureText(word).width > most && word.length > 1) { let n = word.length; while (n > 1 && pen.measureText(word.slice(0, n)).width > most) n--; if (cur) { out.push(cur); cur = ''; } out.push(word.slice(0, n)); word = word.slice(n); } const next = cur ? `${cur} ${word}` : word; if (pen.measureText(next).width > most && cur) { out.push(cur); cur = word; } else cur = next; } out.push(cur); } return out; }
const lay = it => { // size of an item before it's scaled
  if (it.t === 'emoji') return { w: 190, h: 190 };
  const text = it.t === 'text', [, weight, fam, lead] = FONTS[text ? it.font : 'clean'], size = text ? 84 : it.t === 'quest' ? 46 : 60, font = `${weight} ${size}px ${fam}, Figtree, sans-serif`, lines = wrap(it.text, font, text ? 740 : 460), w = Math.max(...lines.map(l => pen.measureText(l).width), 20);
  return { font, lines, step: size * lead, size, w: w + (it.t === 'text' ? 56 : 72), h: lines.length * size * lead + (it.t === 'quest' ? 96 : 36) };
};
function drawItem(x, it) {
  const m = lay(it); x.save(); x.translate(it.x, it.y); x.rotate(it.r); x.scale(it.k, it.k); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (it.t === 'emoji') { x.fillStyle = '#000'; x.font = '150px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.fillText(it.text, 0, 10); x.restore(); return; }
  x.font = m.font; const top = -m.h / 2 + 18;
  if (it.t !== 'text') { // a tag, like the quest or the time
    x.fillStyle = it.c; x.beginPath(); x.roundRect(-m.w / 2, -m.h / 2, m.w, m.h, 26); x.fill(); x.fillStyle = inkOn(it.c);
    if (it.t === 'quest') { x.save(); x.font = '600 25px Figtree, sans-serif'; x.globalAlpha = .65; x.fillText('Side quest', 0, -m.h / 2 + 40); x.restore(); }
    m.lines.forEach((l, i) => x.fillText(l, 0, (it.t === 'quest' ? -m.h / 2 + 68 : top) + m.step * (i + .5))); x.restore(); return;
  }
  const wide = m.lines.map(l => x.measureText(l).width);
  if (it.style === 'box') { x.fillStyle = it.c; x.beginPath(); m.lines.forEach((l, i) => l && x.roundRect(-wide[i] / 2 - 24, top + m.step * i - 5, wide[i] + 48, m.step + 10, 20)); x.fill(); }
  m.lines.forEach((l, i) => { const y = top + m.step * (i + .5);
    if (it.style === 'edge') { x.lineWidth = 15; x.lineJoin = 'round'; x.strokeStyle = inkOn(it.c); x.strokeText(l, 0, y); }
    if (it.style === 'plain') { x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 14; }
    x.fillStyle = it.style === 'box' ? inkOn(it.c) : it.c; x.fillText(l, 0, y); }); x.restore();
}
function drawStroke(x, s) {
  const p = s.p; x.save(); x.lineCap = x.lineJoin = 'round'; x.lineWidth = s.size; x.strokeStyle = x.fillStyle = s.c;
  const run = () => { x.beginPath(); if (p.length < 4) { x.arc(p[0], p[1], x.lineWidth / 2, 0, TAU); x.fill(); return; } x.moveTo(p[0], p[1]); for (let i = 2; i < p.length - 2; i += 2) x.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); x.lineTo(p[p.length - 2], p[p.length - 1]); x.stroke(); };
  if (s.kind === 'high') { x.globalAlpha = .42; x.lineWidth = s.size * 2.2; run(); } else if (s.kind === 'neon') { x.shadowColor = s.c; x.shadowBlur = s.size * 1.8; run(); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = s.size * .45; x.shadowBlur = 0; run(); } else run(); x.restore();
}

// it: { img } or { video }. Returns { close() }. onPost gets the finished photo or clip and resolves true once it's up
export function openEditor(root, { img, video, cap = '', quest = '', tags = [], note = '', canSave = true, share = null, quiet = false, buzz = () => {}, say = () => {}, onPost, onSave, onClose }) {
  const src = video ? video.v : shrink(img, 1500), sw = video ? src.videoWidth : src.width, sh = video ? src.videoHeight : src.height, gl = painter(...(video ? [Math.round(sw * Math.min(1, 960 / Math.max(sw, sh))), Math.round(sh * Math.min(1, 960 / Math.max(sw, sh)))] : [sw, sh]));
  const cover = Math.max(W / sw, H / sh), contain = Math.min(W / sw, H / sh) / cover;
  let st = { v: { x: 0, y: 0, k: 1, r: 0, f: 1 }, bg: 'blur', filter: 'none', strong: 1, tune: Object.fromEntries(TUNE.map(([k]) => [k, 0])), items: [], strokes: [] }, past = [], ahead = [], tool = '', sel = -1, brush = { kind: 'pen', c: INKS[0], size: 14 }, knob = 'bright', start = 0, mute = quiet, dirty = true, stale = true, alive = true, busy = false, snap = {}, thumbs = null, id = 0;
  const copy = () => JSON.stringify(st), mark = () => { past.push(copy()); if (past.length > 60) past.shift(); ahead = []; tools(); }, redraw = () => { dirty = true; };
  const jump = (a, b) => { if (!a.length || busy) return; b.push(copy()); st = JSON.parse(a.pop()); sel = -1; stale = dirty = true; tray(); tools(); };

  root.innerHTML = `<div class="ed"><header><button type="button" class="icon" data-e="quit" aria-label="Close the editor">${ic('x')}</button><h2 class="vh" tabindex="-1">Edit your post</h2><span class="gap"></span>${video ? `<button type="button" class="icon" data-e="mute"></button>` : ''}<button type="button" class="icon" data-e="undo" aria-label="Undo">${ic('undo')}</button><button type="button" class="icon" data-e="redo" aria-label="Redo">${ic('redo')}</button>${canSave && !video ? `<button type="button" class="icon" data-e="save" aria-label="Save a copy">${ic('save')}</button>` : ''}</header>
    <div class="ed-stage"><canvas id="ed-c" tabindex="0" aria-label="Your post. Drag to move it, pinch or scroll to zoom."></canvas><div class="ed-bin" aria-hidden="true">${ic('bin')}</div></div>
    <div class="ed-side"><p class="ed-q">${esc(quest)}</p><div class="ed-tray" id="ed-tray"></div><div class="ed-tools" role="group" aria-label="Tools">${[['frame', 'Frame'], ['text', 'Text'], ['sticker', 'Stickers'], ['draw', 'Draw'], ...(gl ? [['filter', 'Filters'], ['tune', 'Adjust']] : []), ...(video && video.len > CLIP + .3 ? [['trim', 'Trim']] : [])].map(([k, t]) => `<button type="button" data-e="tool" data-k="${k}" aria-pressed="false">${ic(k)}${t}</button>`).join('')}</div>
    <div class="ed-foot"><input id="ed-cap" maxlength="150" autocomplete="off" placeholder="Write a caption" aria-label="Caption" value="${esc(cap)}"><button type="button" class="main" data-e="post">Post</button></div>${share ? `<label class="ed-share"><span>${esc(share.label)}</span><input type="checkbox" role="switch" id="ed-share" ${share.on ? 'checked' : ''}></label>` : ''}<p class="ed-note">${esc(note)}</p></div>
    <div class="ed-type" hidden><button type="button" class="soft sm" data-e="typed">Done</button><textarea id="ed-text" rows="1" aria-label="Your text" maxlength="160"></textarea><div><div class="ed-row" id="ed-fonts"></div><div class="ed-inks" id="ed-inks"></div></div></div></div>`;
  const $ = s => root.querySelector(s), cv = $('#ed-c'), stage = $('.ed-stage'), bin = $('.ed-bin'), area = $('#ed-text'); let x = cv.getContext('2d'), px = 1;

  // ---- drawing ----
  function compose(x, w, plain) {
    const k = w / W, v = st.v, pic = gl ? gl.c : src, dw = sw * cover, dh = sh * cover; x.setTransform(k, 0, 0, k, 0, 0);
    if (st.bg === 'blur') { const s = compose.s ??= Object.assign(document.createElement('canvas'), { width: 16, height: 20 }), q = s.getContext('2d'); q.drawImage(pic, (16 - 20 * sw / sh * Math.max(1, .8 * sh / sw)) / 2, 0, Math.max(16, 20 * sw / sh), Math.max(20, 16 * sh / sw)); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(s, 1, 1, 14, 18, 0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, W, H); } else { x.fillStyle = st.bg; x.fillRect(0, 0, W, H); }
    x.save(); x.translate(W / 2 + v.x, H / 2 + v.y); x.rotate(v.r); x.scale(v.k * v.f, v.k); x.drawImage(pic, -dw / 2, -dh / 2, dw, dh); x.restore();
    if (st.tune.vig > 0) { const g = x.createRadialGradient(W / 2, H / 2, H * .32, W / 2, H / 2, H * .72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${st.tune.vig * .85})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    if (st.tune.grain > 0) { x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = st.tune.grain * .5; x.fillStyle = x.createPattern(grain(), 'repeat'); x.fillRect(0, 0, W, H); x.restore(); }
    st.strokes.forEach(s => drawStroke(x, s)); st.items.forEach((it, i) => { if (i !== editing) drawItem(x, it); });
    if (plain) return;
    x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2 / k; if (snap.x) { x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke(); } if (snap.y) { x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); }
    const it = st.items[sel]; if (it && !drag?.over) { const m = lay(it); x.save(); x.translate(it.x, it.y); x.rotate(it.r); const a = m.w * it.k / 2 + 8, b = m.h * it.k / 2 + 8; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 6; x.setLineDash([12 / k * .8, 8 / k * .8]); x.strokeRect(-a, -b, a * 2, b * 2); x.setLineDash([]); x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, 11 / k, 0, TAU); x.fill(); x.restore(); }
  }
  let next = 0; const feed = fresh => gl && gl.draw(src, st, fresh);
  function frame(t) {
    if (!alive) return; requestAnimationFrame(frame); if (busy) return;
    if (video) { if (src.currentTime > start + CLIP || src.ended) { src.currentTime = start; src.play().catch(() => {}); } if (t >= next && src.readyState > 1) { next = t + 30; stale = dirty = true; } }
    if (!dirty) return; dirty = false; if (stale) { feed(video || !frame.up); frame.up = true; stale = false; } compose(x, cv.width);
  }
  const fit = () => { const s = getComputedStyle(stage), w = Math.max(120, Math.min(stage.clientWidth - parseFloat(s.paddingLeft) * 2, (stage.clientHeight - parseFloat(s.paddingBottom)) * .8)); px = w / W; cv.style.width = `${w}px`; cv.style.height = `${w * 1.25}px`; cv.width = Math.min(W, Math.round(w * Math.min(3, devicePixelRatio || 1))); cv.height = cv.width * 1.25; redraw(); };
  const ro = new ResizeObserver(fit); ro.observe(stage); fit(); requestAnimationFrame(frame);
  Promise.all(Object.values(FONTS).map(([, w, f]) => document.fonts.load(`${w} 40px ${f}`))).then(redraw, redraw);

  // ---- fingers and mouse ----
  let drag = null, editing = -1; const fingers = new Map();
  const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / px, y: (e.clientY - r.top) / px }; };
  const local = (it, p) => { const dx = p.x - it.x, dy = p.y - it.y, c = Math.cos(-it.r), s = Math.sin(-it.r); return { x: dx * c - dy * s, y: dx * s + dy * c }; };
  const hit = p => { for (let i = st.items.length - 1; i >= 0; i--) { const it = st.items[i], m = lay(it), l = local(it, p), pad = 14 / px; if (Math.abs(l.x) < m.w * it.k / 2 + pad && Math.abs(l.y) < m.h * it.k / 2 + pad) return i; } return -1; };
  const corner = p => { const it = st.items[sel]; if (!it) return false; const m = lay(it), l = local(it, p); return Math.hypot(l.x - m.w * it.k / 2 - 8, l.y - m.h * it.k / 2 - 8) < 24 / px; };
  const what = () => (drag.i < 0 ? st.v : st.items[drag.i]), centre = o => (drag.i < 0 ? { x: W / 2 + o.x, y: H / 2 + o.y } : o);
  const limits = () => (drag.i < 0 ? [contain * .4, 6] : [.25, 6]);
  function begin(p) { const o = what(); drag.o = { ...o }; const f = [...fingers.values()]; drag.two = f.length > 1 ? { d: Math.hypot(f[0].x - f[1].x, f[0].y - f[1].y), a: Math.atan2(f[1].y - f[0].y, f[1].x - f[0].x), x: (f[0].x + f[1].x) / 2, y: (f[0].y + f[1].y) / 2 } : null; drag.p = p; }
  cv.addEventListener('pointerdown', e => {
    if (busy || e.button) return; e.preventDefault(); cv.focus({ preventScroll: true }); if (document.activeElement !== cv) document.activeElement?.blur(); try { cv.setPointerCapture(e.pointerId); } catch {} const p = at(e); fingers.set(e.pointerId, p);
    if (tool === 'draw') { if (fingers.size > 1) return; mark(); drag = { ink: true }; st.strokes.push({ kind: brush.kind, c: brush.c, size: brush.size, p: [p.x, p.y].map(n => Math.round(n)) }); return redraw(); }
    if (drag) return begin(p);
    const turn = corner(p), i = turn ? sel : hit(p); drag = { i, turn, was: copy(), again: i >= 0 && i === sel, t: performance.now() }; if (sel !== i) { sel = i; if (tool === 'text' || tool === 'sticker') tray(); } begin(p); redraw();
  });
  cv.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId) || !drag) return; const p = at(e); fingers.set(e.pointerId, p);
    if (drag.ink) { const s = st.strokes[st.strokes.length - 1].p; for (const q of e.getCoalescedEvents?.() || [e]) { const a = at(q.clientX ? q : e); if (Math.hypot(a.x - s[s.length - 2], a.y - s[s.length - 1]) > 4) s.push(Math.round(a.x), Math.round(a.y)); } return redraw(); }
    const o = what(), b = drag.o, [lo, hi] = limits(); if (!drag.moved && Math.hypot(p.x - drag.p.x, p.y - drag.p.y) * px < 5 && !drag.two) return; drag.moved = true;
    if (drag.two && fingers.size > 1) { const f = [...fingers.values()], t = drag.two, d = Math.hypot(f[0].x - f[1].x, f[0].y - f[1].y), a = Math.atan2(f[1].y - f[0].y, f[1].x - f[0].x), mx = (f[0].x + f[1].x) / 2, my = (f[0].y + f[1].y) / 2, k = clamp(b.k * d / t.d, lo, hi), z = k / b.k; let r = b.r + a - t.a; const q = Math.round(r / (Math.PI / 2)) * Math.PI / 2; if (Math.abs(r - q) < .07) r = q; const c0 = centre(b), rr = r - b.r, dx = (c0.x - t.x) * z, dy = (c0.y - t.y) * z; o.k = k; o.r = r; const nx = mx + dx * Math.cos(rr) - dy * Math.sin(rr), ny = my + dx * Math.sin(rr) + dy * Math.cos(rr); o.x = b.x + nx - c0.x; o.y = b.y + ny - c0.y; }
    else if (drag.turn) { const a0 = Math.atan2(drag.p.y - b.y, drag.p.x - b.x), a = Math.atan2(p.y - b.y, p.x - b.x); o.k = clamp(b.k * Math.hypot(p.x - b.x, p.y - b.y) / Math.max(20, Math.hypot(drag.p.x - b.x, drag.p.y - b.y)), lo, hi); let r = b.r + a - a0; const q = Math.round(r / (Math.PI / 2)) * Math.PI / 2; if (Math.abs(r - q) < .07) r = q; o.r = r; }
    else { o.x = b.x + p.x - drag.p.x; o.y = b.y + p.y - drag.p.y; const c = centre(o), near = 12 / px * .7, sx = Math.abs(c.x - W / 2) < near, sy = Math.abs(c.y - H / 2) < near; if (sx) o.x += W / 2 - c.x; if (sy) o.y += H / 2 - c.y; if ((sx && !snap.x) || (sy && !snap.y)) buzz(6); snap = { x: sx, y: sy };
      if (drag.i >= 0) { bin.classList.add('on'); const r = bin.getBoundingClientRect(), over = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < 44; if (over !== !!drag.over) { drag.over = over; bin.classList.toggle('hot', over); if (over) buzz(14); } } }
    redraw();
  });
  const up = e => {
    if (!fingers.delete(e.pointerId) || !drag) return; if (drag.ink) { if (!fingers.size) drag = null; return; }
    if (fingers.size) return begin([...fingers.values()][0]);
    const d = drag; drag = null; snap = {}; bin.classList.remove('on', 'hot');
    if (d.over) { st.items.splice(d.i, 1); sel = -1; buzz(20); }
    if (d.moved) { past.push(d.was); ahead = []; tools(); if (tool) tray(); } else if (d.i >= 0 && st.items[d.i]?.t === 'text' && d.again && e.type === 'pointerup') type(d.i);
    redraw();
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  let wheel = 0; cv.addEventListener('wheel', e => { e.preventDefault(); if (busy) return; if (!wheel) mark(); clearTimeout(wheel); wheel = setTimeout(() => { wheel = 0; tray(); }, 350); const p = at(e), i = sel, o = i < 0 ? st.v : st.items[i], k = clamp(o.k * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .002)), i < 0 ? contain * .4 : .25, 6), z = k / o.k; if (i < 0) { const cx = p.x - W / 2, cy = p.y - H / 2; o.x = cx + (o.x - cx) * z; o.y = cy + (o.y - cy) * z; } o.k = k; redraw(); }, { passive: false });
  cv.addEventListener('dblclick', () => { if (tool === 'draw' || sel >= 0) return; mark(); Object.assign(st.v, { x: 0, y: 0, k: 1, r: 0 }); tray(); redraw(); });
  const keys = e => {
    if (busy || !alive) return; const typing = /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range';
    if (e.target.id === 'ed-cap' && e.key === 'Enter') { e.preventDefault(); return post(); } if (typing) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return e.shiftKey ? jump(ahead, past) : jump(past, ahead); }
    if (e.target !== cv) return; const it = st.items[sel], o = it || st.v, step = e.shiftKey ? 40 : 8, m = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (m) { e.preventDefault(); mark(); o.x += m[0]; o.y += m[1]; } else if (it && /Delete|Backspace/.test(e.key)) { e.preventDefault(); mark(); st.items.splice(sel, 1); sel = -1; } else if (e.key === '+' || e.key === '=' || e.key === '-') { mark(); o.k = clamp(o.k * (e.key === '-' ? .92 : 1.08), .1, 6); } else if (e.key === 'Enter' && it?.t === 'text') { e.preventDefault(); type(sel); } else if (e.key === 'n' && st.items.length) sel = (sel + 1) % st.items.length; else return; redraw();
  };
  root.addEventListener('keydown', keys);

  // ---- the tools ----
  const inks = (now, e) => INKS.map(c => `<button type="button" data-e="${e}" data-k="${c}" aria-label="Color ${c}" aria-pressed="${now === c}" style="--c:${c}"></button>`).join('');
  const add = it => { mark(); st.items.push({ x: W / 2, y: H * [.5, .26, .74, .38, .62][st.items.length % 5], k: 1, r: 0, ...it }); sel = st.items.length - 1; buzz(10); redraw(); };
  const slide = (label, val, min, max, step, a) => `<label class="ed-slide"><span>${label}</span><input type="range" data-r="${a}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
  const say2 = '<p class="ed-tip">Drag to move it. Pinch or scroll to zoom.</p>';
  function tray() {
    const t = $('#ed-tray'), v = st.v, keepX = t.querySelector('.ed-row')?.scrollLeft || 0;
    t.innerHTML = tool === 'frame' ? `${slide('Zoom', Math.log2(v.k), Math.log2(contain * .4), 2.58, .01, 'zoom')}<div class="ed-row"><button type="button" data-e="fill">Fill</button><button type="button" data-e="whole">Fit</button><button type="button" data-e="turn">${ic('turn')}Turn</button><button type="button" data-e="flip">${ic('flip')}Flip</button><i class="sep"></i><button type="button" data-e="bg" data-k="blur" aria-pressed="${st.bg === 'blur'}">Blur</button><span class="ed-inks">${inks(st.bg, 'bg')}</span></div>`
      : tool === 'text' ? `<div class="ed-row"><button type="button" class="hot" data-e="newtext">Add text</button>${st.items[sel]?.t === 'text' ? '<button type="button" data-e="edittext">Edit it</button><button type="button" data-e="bin">Delete</button>' : ''}</div><p class="ed-tip">Tap text twice to change it. Drag it to the bin to remove it.</p>`
      : tool === 'sticker' ? `<div class="ed-row">${tags.map((g, i) => `<button type="button" data-e="tag" data-k="${i}">${esc(g.label)}</button>`).join('')}</div><div class="ed-row emoji">${EMOJI.map(m => `<button type="button" data-e="emoji" data-k="${m}">${m}</button>`).join('')}</div>`
      : tool === 'draw' ? `<div class="ed-row">${Object.entries(PEN).map(([k, n]) => `<button type="button" data-e="brush" data-k="${k}" aria-pressed="${brush.kind === k}">${n}</button>`).join('')}<label class="ed-slide mini"><span class="vh">Size</span><input type="range" data-r="size" min="5" max="60" value="${brush.size}"></label></div><div class="ed-inks">${inks(brush.c, 'ink')}</div>`
      : tool === 'filter' ? `<div class="ed-row films">${Object.entries(FILTERS).map(([k, [n]]) => `<button type="button" data-e="film" data-k="${k}" aria-pressed="${st.filter === k}"><img alt="" src="${thumbs?.[k] || ''}">${n}</button>`).join('')}</div>${st.filter === 'none' ? '' : slide('Strength', st.strong, 0, 1, .01, 'strong')}`
      : tool === 'tune' ? `<div class="ed-row">${TUNE.map(([k, n]) => `<button type="button" data-e="knob" data-k="${k}" aria-pressed="${knob === k}">${n}${st.tune[k] ? ` ${Math.round(st.tune[k] * 100)}` : ''}</button>`).join('')}</div>${slide(TUNE.find(([k]) => k === knob)[1], st.tune[knob], /vig|grain|fade/.test(knob) ? 0 : -1, 1, .01, 'tune')}`
      : tool === 'trim' ? `${slide(`Pick your ${CLIP} seconds`, start, 0, (video.len - CLIP).toFixed(1), .1, 'trim')}<p class="ed-tip" id="ed-when">${start.toFixed(1)} to ${(start + CLIP).toFixed(1)} of ${video.len.toFixed(1)} seconds</p>` : say2;
    const row = t.querySelector('.ed-row'); if (row) row.scrollLeft = keepX;
  }
  function tools() { root.querySelectorAll('[data-e=tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === tool)); $('[data-e=undo]').disabled = !past.length; $('[data-e=redo]').disabled = !ahead.length; const m = $('[data-e=mute]'); if (m) { m.innerHTML = ic(mute ? 'mute' : 'snd'); m.setAttribute('aria-label', mute ? 'Turn sound on' : 'Turn sound off'); m.setAttribute('aria-pressed', mute); } }
  function preview() { if (thumbs || !gl) return; thumbs = {}; const s = document.createElement('canvas'); s.width = 96; s.height = 120; const q = s.getContext('2d'), k = Math.max(96 / sw, 120 / sh); for (const f of Object.keys(FILTERS)) { gl.draw(src, { ...st, filter: f, strong: 1 }, video); q.drawImage(gl.c, (96 - sw * k) / 2, (120 - sh * k) / 2, sw * k, sh * k); thumbs[f] = s.toDataURL('image/jpeg', .7); } stale = dirty = true; }
  // Typing on top of the photo, like a story
  let words = { font: 'clean', style: 'plain', c: '#ffffff' };
  const face = () => { const [, w, f] = FONTS[words.font], box = words.style === 'box'; area.style.font = `${w} ${Math.round(84 * px)}px/1.2 ${f}, Figtree, sans-serif`; area.style.color = box ? inkOn(words.c) : words.c; area.style.background = box ? words.c : 'none'; area.style.webkitTextStroke = words.style === 'edge' ? `1px ${inkOn(words.c)}` : ''; area.style.height = '0'; area.style.height = `${area.scrollHeight}px`; $('#ed-fonts').innerHTML = Object.entries(FONTS).map(([k, [n, w2, f2]]) => `<button type="button" data-e="font" data-k="${k}" aria-pressed="${words.font === k}" style="font:${w2.replace(/"/g, '')} 17px ${f2.replace(/"/g, "'")}">${n}</button>`).join('') + `<i class="sep"></i><button type="button" data-e="style">${{ plain: 'Plain', box: 'Box', edge: 'Outline' }[words.style]}</button>`; $('#ed-inks').innerHTML = inks(words.c, 'tint'); };
  function type(i) { editing = i; const it = st.items[i]; if (it) words = { font: it.font, style: it.style, c: it.c }; area.value = it?.text || ''; $('.ed-type').hidden = false; face(); area.focus(); redraw(); }
  function typed() { if ($('.ed-type').hidden) return; const t = area.value.trim(), i = editing; $('.ed-type').hidden = true; editing = -1; area.blur(); if (i >= 0) { mark(); if (t) Object.assign(st.items[i], words, { text: t }); else { st.items.splice(i, 1); sel = -1; } } else if (t) add({ t: 'text', text: t, ...words }); if (tool === 'text') tray(); redraw(); }
  area.addEventListener('input', () => { area.style.height = '0'; area.style.height = `${area.scrollHeight}px`; }); $('.ed-type').addEventListener('pointerdown', e => { if (e.target === e.currentTarget) { e.preventDefault(); typed(); } });

  // ---- finishing ----
  const jpeg = async () => { const c = document.createElement('canvas'); c.width = W; c.height = H; feed(true); compose(c.getContext('2d', { willReadFrequently: true }), W, true); for (const q of [.86, .76, .64, .5, .38]) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (b.size < 260000 || q === .38) return b; } };
  async function post() {
    if (busy) return; typed(); sel = -1; busy = true; const b = $('[data-e=post]'), cap = $('#ed-cap').value.trim(); root.classList.add('sending'); b.textContent = 'Posting'; let ok = false;
    try { const made = video ? await clip(video, start, p => { b.textContent = `Making it ${Math.round(p * 100)}%`; }, { mute, paint: (x, w) => { feed(true); compose(x, w, true); }, still: jpeg }) : { blob: await jpeg() }; b.textContent = 'Posting'; ok = await onPost({ ...made, cap, share: !!root.querySelector('#ed-share')?.checked }); }
    catch (e) { console.error(e); say(video ? 'That clip didn’t work here. Try another one, or a photo.' : 'That photo didn’t work here. Try another one.'); }
    if (!alive) return; root.classList.remove('sending'); busy = false; if (ok) return close(); b.textContent = 'Post'; stale = dirty = true; if (video) { src.muted = mute; src.play().catch(() => {}); }
  }
  function close() { if (!alive) return; alive = false; ro.disconnect(); root.removeEventListener('keydown', keys); root.removeEventListener('click', click); root.removeEventListener('input', input); gl?.free(); if (video) { src.pause(); URL.revokeObjectURL(video.url); video.sound?.a.close(); src.removeAttribute('src'); src.load(); } onClose?.(); }
  const changedAny = () => past.length > 0 || $('#ed-cap').value.trim() !== cap;
  const E = {
    tool(b) { typed(); tool = tool === b.dataset.k ? '' : b.dataset.k; if (tool === 'filter') preview(); if (tool === 'draw') sel = -1; tray(); tools(); redraw(); if (tool === 'text' && !st.items.some(i => i.t === 'text')) type(-1); },
    undo: () => jump(past, ahead), redo: () => jump(ahead, past), post, typed, newtext: () => type(-1), edittext: () => type(sel), bin() { mark(); st.items.splice(sel, 1); sel = -1; tray(); redraw(); },
    mute() { mute = !mute; src.muted = mute; tools(); }, async save() { if (busy) return; typed(); onSave?.(await jpeg()); stale = dirty = true; },
    fill() { mark(); Object.assign(st.v, { x: 0, y: 0, k: 1, r: 0 }); tray(); }, whole() { mark(); Object.assign(st.v, { x: 0, y: 0, k: contain, r: 0 }); tray(); }, turn() { mark(); st.v.r += Math.PI / 2; }, flip() { mark(); st.v.f *= -1; }, bg(b) { mark(); st.bg = b.dataset.k; tray(); },
    tag(b) { const g = tags[+b.dataset.k]; add({ t: g.t, text: g.text, c: g.c || '#ffffff' }); }, emoji(b) { add({ t: 'emoji', text: b.dataset.k }); },
    brush(b) { brush.kind = b.dataset.k; tray(); }, ink(b) { brush.c = b.dataset.k; tray(); }, film(b) { mark(); st.filter = b.dataset.k; st.strong = 1; stale = true; tray(); }, knob(b) { knob = b.dataset.k; tray(); },
    font(b) { words.font = b.dataset.k; face(); area.focus(); }, style() { words.style = { plain: 'box', box: 'edge', edge: 'plain' }[words.style]; face(); area.focus(); }, tint(b) { words.c = b.dataset.k; face(); area.focus(); }, quit: () => ask()
  };
  function ask() { if (busy) return; if (!$('.ed-type').hidden) return typed(); if (!changedAny() || root.querySelector('.ed-sure')) return close(); const d = document.createElement('div'); d.className = 'ed-sure'; d.innerHTML = '<div role="alertdialog" aria-label="Throw this away?"><h2>Throw this away?</h2><p>Your edits won’t be saved.</p><div class="row"><button type="button" class="main" data-x="0">Keep editing</button><button type="button" class="soft" data-x="1">Throw away</button></div></div>'; d.onclick = e => { const k = e.target.dataset.x; if (k === '1') close(); else if (k === '0' || e.target === d) d.remove(); }; root.querySelector('.ed').append(d); d.querySelector('button').focus(); }
  const click = e => { const b = e.target.closest('[data-e]'); if (b && !b.disabled && !(busy && b.dataset.e !== 'quit')) { E[b.dataset.e]?.(b); redraw(); } };
  let moving = 0; const input = e => { const k = e.target.dataset.r; if (!k) return; const n = +e.target.value; if (k !== 'size' && k !== 'trim') { if (!moving) mark(); clearTimeout(moving); moving = setTimeout(() => { moving = 0; }, 500); }
    if (k === 'zoom') st.v.k = 2 ** n; if (k === 'size') brush.size = n; if (k === 'strong') { st.strong = n; stale = true; } if (k === 'tune') { st.tune[knob] = Math.abs(n) < .03 ? 0 : n; stale = true; const b = root.querySelector(`[data-e=knob][data-k=${knob}]`); b.textContent = `${TUNE.find(([q]) => q === knob)[1]}${st.tune[knob] ? ` ${Math.round(st.tune[knob] * 100)}` : ''}`; }
    if (k === 'trim') { start = n; src.currentTime = n; $('#ed-when').textContent = `${n.toFixed(1)} to ${(n + CLIP).toFixed(1)} of ${video.len.toFixed(1)} seconds`; } redraw(); };
  root.addEventListener('click', click); root.addEventListener('input', input);
  tray(); tools(); if (video) { src.muted = mute; src.play().catch(() => { src.muted = mute = true; tools(); src.play().catch(() => {}); }); } $('h2').focus({ preventScroll: true });
  return { ask, close, get dirty() { return changedAny(); } };
}
