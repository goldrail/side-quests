// Opening photos and videos, recording short clips, and drawing the shareable week recap. The editor is in editor.js.
export const isPhone = matchMedia('(pointer: coarse)').matches;
const open = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export async function load(file) { const url = URL.createObjectURL(file); try { return await open(url); } finally { setTimeout(() => URL.revokeObjectURL(url), 5000); } }
// A copy no bigger than most on its long side, so huge camera photos stay quick to edit
export function shrink(img, most) { const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, most / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; }
// A smaller copy for campus, since a lot more people load those
export async function small(src) { const i = await open(src); for (const [w, q] of [[640, .74], [560, .66], [480, .55], [360, .5]]) { const b = await new Promise(r => { const c = shrink(i, w), f = document.createElement('canvas'); f.width = c.width; f.height = c.height; const x = f.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, f.width, f.height); x.drawImage(c, 0, 0); f.toBlob(r, 'image/jpeg', q); }); if (b.size < 115000) return b; } throw new Error('too big'); }
// ---- clips ----
// A clip is at most 6 seconds and under 900 KB, so it fits in the database's free plan next to the photos.
// Drawing it again also drops anything hidden in the original file, like where it was filmed.
export const CLIP = 6, CLIP_MAX = 900000;
const TYPES = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'];
export const canClip = () => typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream && TYPES.some(t => MediaRecorder.isTypeSupported(t));
const once = (el, name, ms = 15000) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('slow ' + name)), ms); el.addEventListener(name, () => { clearTimeout(t); ok(); }, { once: true }); el.addEventListener('error', () => { clearTimeout(t); no(new Error('video')); }, { once: true }); });
export const seek = async (v, t) => { const done = once(v, 'seeked', 5000).catch(() => {}); v.currentTime = t; await done; };
export async function loadVideo(file) {
  const v = document.createElement('video'), url = URL.createObjectURL(file); Object.assign(v, { playsInline: true, muted: true, preload: 'auto', src: url }); v.load();
  try { await once(v, 'loadeddata'); if (!isFinite(v.duration)) await seek(v, 1e6); if (!v.videoWidth || !(v.duration > .2)) throw new Error('video'); } catch (e) { URL.revokeObjectURL(url); throw e; }
  const len = v.duration; await seek(v, 0); return { v, url, len };
}
// Plays the part you kept once, and records it small. It has to run in real time
// paint draws one finished frame, edits and all. still makes the picture people see before they press play
export async function clip(it, start, tell, { paint: art, still: pose, mute }, bits = 850000) {
  const { v, len } = it, secs = Math.min(CLIP, len - start), c = document.createElement('canvas'); c.width = 480; c.height = 600;
  const x = c.getContext('2d'), paint = () => art(x, 480);
  v.pause(); await seek(v, start);
  const still = await pose(); paint(); const out = c.captureStream(30);
  if (mute) v.muted = true; else try { it.sound ??= (() => { const a = new AudioContext(), to = a.createMediaStreamDestination(); a.createMediaElementSource(v).connect(to); return { a, to }; })(); it.sound.a.resume(); it.sound.to.stream.getAudioTracks().forEach(t => out.addTrack(t)); v.muted = false; } catch { v.muted = true; }
  const type = TYPES.find(t => MediaRecorder.isTypeSupported(t)), rec = new MediaRecorder(out, { mimeType: type, videoBitsPerSecond: bits, audioBitsPerSecond: 48000 }), bitsOf = []; rec.ondataavailable = e => e.data.size && bitsOf.push(e.data);
  try { await v.play(); } catch { v.muted = true; await v.play(); }
  rec.start(); const t0 = performance.now();
  await new Promise(ok => { const step = () => { paint(); const at = v.currentTime - start; tell(Math.max(0, Math.min(1, at / secs))); if (at >= secs || v.ended || performance.now() - t0 > (secs + 6) * 1000) ok(); else setTimeout(step, 33); }; step(); });
  const stopped = new Promise(ok => { rec.onstop = ok; }); rec.stop(); v.pause(); await stopped; out.getVideoTracks().forEach(t => t.stop()); await seek(v, start);
  const blob = new Blob(bitsOf, { type: type.split(';')[0] }); if (blob.size < 500) throw new Error('empty clip');
  if (blob.size > CLIP_MAX) { if (bits < 200000) throw new Error('big clip'); return clip(it, start, tell, { paint: art, still: pose, mute }, bits * .5); }
  return { blob: still, clip: blob };
}
export async function recapImage({ title, hero, name, cap, strip, foot }) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d'), body = 'Figtree, sans-serif';
  await document.fonts.load(`800 40px ${body}`).catch(() => {});
  const fit = (t, size, weight, most) => { do x.font = `${weight} ${size}px ${body}`; while (x.measureText(t).width > most && (size -= 2) > 18); };
  const print = async (src, X, Y, w, h, r) => { const i = await open(src), k = Math.max(w / i.width, h / i.height), sw = w / k, sh = h / k; x.save(); x.beginPath(); x.roundRect(X, Y, w, h, r); x.clip(); x.drawImage(i, (i.width - sw) / 2, (i.height - sh) / 2, sw, sh, X, Y, w, h); x.restore(); };
  x.fillStyle = '#f5f6f4'; x.fillRect(0, 0, 1080, 1350); x.fillStyle = '#15191a'; x.textBaseline = 'alphabetic';
  fit(title, 64, 800, 960); x.fillText(title, 60, 112);
  await print(hero, 60, 156, 960, 880, 36);
  fit(`${name} went hardest`, 44, 800, 700); const w = x.measureText(`${name} went hardest`).width + 72; x.fillStyle = '#f0442e'; x.beginPath(); x.roundRect(92, 920, w, 84, 42); x.fill(); x.fillStyle = '#fff'; x.fillText(`${name} went hardest`, 128, 977);
  x.fillStyle = '#15191a'; fit(cap, 36, 700, 960); x.fillText(cap, 60, 1094);
  const n = strip.length, sw = 126; for (let i = 0; i < n; i++) await print(strip[i], 60 + i * (sw + 13), 1124, sw, 150, 14);
  x.fillStyle = '#5f6868'; x.font = `600 28px ${body}`; x.fillText(foot, 60, 1320); return new Promise(r => c.toBlob(r, 'image/png'));
}
