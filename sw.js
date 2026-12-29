// Lets the app open with no wifi. It always tries the internet first and only uses the saved copy if that fails.
const SAVED = 'side-quests-10';
const FILES = ['./', 'style.css', 'app.js', 'state.js', 'cloud.js', 'demo.js', 'quests.js', 'old-quests.js', 'campuses.js', 'time.js', 'progress.js', 'island.js', 'shots.js', 'photo.js', 'editor.js', 'looks.js', 'campus.js', 'firebase-config.js', 'lib/firebase.js', 'lib/three.min.js', 'fonts/bagel.woff2', 'fonts/figtree.woff2', 'fonts/caveat.woff2', 'fonts/serif.woff2', 'fonts/mono.woff2', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(SAVED).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith('side-quests-') && k !== SAVED).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(SAVED).then(c => c.put(e.request, copy)); } return r; }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
