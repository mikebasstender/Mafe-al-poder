// Funciona sin internet: primero intenta la red (para recibir actualizaciones) y si falla usa la copia guardada.
const CACHE = 'mafe-v12';
const CORE = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/engine.js', 'js/store.js', 'js/speech.js', 'js/art.js', 'content/course.json', 'content/songs.json', 'content/teacher.json', 'content/units/u1.json', 'content/units/u2.json', 'manifest.webmanifest', 'icons/icon.svg'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (/\/audio\/.+\.mp3$/.test(new URL(e.request.url).pathname)) return; // los audios van directo (Safari pide rangos)
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && (new URL(e.request.url).origin === location.origin || e.request.url.includes('fonts.g'))) {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
