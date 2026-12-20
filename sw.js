// Funciona sin internet: primero intenta la red (para recibir actualizaciones) y si falla usa la copia guardada.
const CACHE = 'mafe-v16';
const ASR = 'mafe-asr-v1'; // modelo de voz: se guarda una vez y no se vuelve a bajar
const CORE = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/engine.js', 'js/store.js', 'js/speech.js', 'js/art.js', 'content/course.json', 'content/songs.json', 'content/teacher.json', 'content/units/u1.json', 'content/units/u2.json', 'manifest.webmanifest', 'icons/icon.svg'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== ASR).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const path = new URL(e.request.url).pathname;
  if (/\/audio\/.+\.mp3$/.test(path)) return; // los audios van directo (Safari pide rangos)
  if (/\/(models|vendor)\//.test(path) || e.request.url.startsWith('https://cdn.jsdelivr.net/npm/@huggingface/transformers@')) {
    e.respondWith(caches.open(ASR).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && (new URL(e.request.url).origin === location.origin || e.request.url.includes('fonts.g'))) {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
