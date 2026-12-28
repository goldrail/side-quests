// Turning what you picked into a small 4:5 photo or a short clip, and drawing the shareable week recap.
const W = 864, H = 1080;
export const isPhone = matchMedia('(pointer: coarse)').matches;
const open = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export async function load(file) { const url = URL.createObjectURL(file); try { return await open(url); } finally { setTimeout(() => URL.revokeObjectURL(url), 5000); } }
// whole: show the entire picture with a border. Otherwise fill the frame; pos (0 to 1) says which part to keep
export async function prepare(img, { whole = false, pos = .5 } = {}) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), iw = img.videoWidth || img.width, ih = img.videoHeight || img.height, k = Math[whole ? 'min' : 'max'](W / iw, H / ih), w = iw * k, h = ih * k;
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(img, (W - w) * (whole ? .5 : pos), (H - h) * (whole ? .5 : pos), w, h);
  for (const q of [.82, .7, .55, .4]) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (b.size < 240000 || q === .4) return b; }
}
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
export async function clip(it, start, tell = () => {}, bits = 850000) {
  const { v, len } = it, secs = Math.min(CLIP, len - start), c = document.createElement('canvas'); c.width = 480; c.height = 600;
  const x = c.getContext('2d'), k = Math.max(480 / v.videoWidth, 600 / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k, paint = () => x.drawImage(v, (480 - w) / 2, (600 - h) / 2, w, h);
  if (Math.abs(v.currentTime - start) > .15) await seek(v, start);
  paint(); const still = prepare(v), out = c.captureStream(30);
  try { it.sound ??= (() => { const a = new AudioContext(), to = a.createMediaStreamDestination(); a.createMediaElementSource(v).connect(to); return { a, to }; })(); it.sound.a.resume(); it.sound.to.stream.getAudioTracks().forEach(t => out.addTrack(t)); v.muted = false; } catch { v.muted = true; }
  const type = TYPES.find(t => MediaRecorder.isTypeSupported(t)), rec = new MediaRecorder(out, { mimeType: type, videoBitsPerSecond: bits, audioBitsPerSecond: 48000 }), bitsOf = []; rec.ondataavailable = e => e.data.size && bitsOf.push(e.data);
  try { await v.play(); } catch { v.muted = true; await v.play(); }
  rec.start(); const t0 = performance.now();
  await new Promise(ok => { const step = () => { paint(); const at = v.currentTime - start; tell(Math.max(0, Math.min(1, at / secs))); if (at >= secs || v.ended || performance.now() - t0 > (secs + 6) * 1000) ok(); else setTimeout(step, 33); }; step(); });
  const stopped = new Promise(ok => { rec.onstop = ok; }); rec.stop(); v.pause(); await stopped; out.getVideoTracks().forEach(t => t.stop()); await seek(v, start);
  const blob = new Blob(bitsOf, { type: type.split(';')[0] }); if (blob.size < 500) throw new Error('empty clip');
  if (blob.size > CLIP_MAX) { if (bits < 200000) throw new Error('big clip'); return clip(it, start, tell, bits * .5); }
  return { blob: await still, clip: blob };
}
export async function recapImage({ title, hero, name, cap, strip, foot }) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d'), big = '"Bagel Fat One", sans-serif', body = 'Figtree, sans-serif';
  await Promise.all([document.fonts.load(`40px ${big}`), document.fonts.load(`700 40px ${body}`)]).catch(() => {});
  const fit = (t, size, font, most, weight = '') => { do x.font = `${weight} ${size}px ${font}`; while (x.measureText(t).width > most && (size -= 2) > 18); };
  const print = async (src, X, Y, w, h, b, r = 0) => { const i = await open(src), k = Math.max((w - 2 * b) / i.width, (h - 2 * b) / i.height), sw = (w - 2 * b) / k, sh = (h - 2 * b) / k; x.save(); x.translate(X + w / 2, Y + h / 2); x.rotate(r); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.22)'; x.shadowOffsetY = 8; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = 'transparent'; x.drawImage(i, (i.width - sw) / 2, (i.height - sh) / 2, sw, sh, -w / 2 + b, -h / 2 + b, w - 2 * b, h - 2 * b); x.restore(); };
  x.fillStyle = '#ff3d2e'; x.fillRect(0, 0, 1080, 1350); x.fillStyle = '#1c0300'; x.textBaseline = 'alphabetic';
  fit(title, 84, big, 960); x.fillText(title, 60, 126);
  await print(hero, 230, 180, 620, 775, 22, -.03);
  fit(`${name} went hardest`, 46, body, 700, 800); const w = x.measureText(`${name} went hardest`).width + 70; x.save(); x.translate(540, 925); x.rotate(.03); x.fillStyle = '#ffcf1f'; x.beginPath(); x.roundRect(-w / 2, -44, w, 88, 22); x.fill(); x.fillStyle = '#17190f'; x.textAlign = 'center'; x.fillText(`${name} went hardest`, 0, 16); x.restore();
  x.textAlign = 'center'; x.fillStyle = '#1c0300'; fit(cap, 40, body, 940, 700); x.fillText(cap, 540, 1045);
  const n = strip.length, sw = 126; for (let i = 0; i < n; i++) await print(strip[i], 540 - (n * (sw + 10) - 10) / 2 + i * (sw + 10), 1090, sw, 158, 5);
  x.font = `700 30px ${body}`; x.fillText(foot, 540, 1312); return new Promise(r => c.toBlob(r, 'image/png'));
}
