// Uses the network when there is one, so updates arrive straight away, and the
// saved copy when there is not.
const CACHE = 'ayah-by-ayah-v5';
const FILES = [
  './', 'styles.css', 'manifest.webmanifest', 'data/words.json', 'data/roots.json', 'data/grammar.json', 'data/surahs/1.json', 'data/surahs/2.json', 'data/sounds/1.json', 'data/sounds/2.json',
  'src/app.js', 'src/app-state.js', 'src/audio.js', 'src/calendar.js', 'src/days.js', 'src/exercises.js', 'src/folio.js', 'src/quran.js', 'src/schedule.js', 'src/store.js', 'src/ui.js',
  'src/screens/grammar.js', 'src/screens/home.js', 'src/screens/quran.js', 'src/screens/session.js', 'src/screens/settings.js', 'src/screens/word.js',
  'fonts/amiri-quran.woff2', 'fonts/readex-pro-latin.woff2', 'fonts/readex-pro-latin-ext.woff2',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n.startsWith('ayah-by-ayah-') && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith(fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
    }
    return response;
  }).catch(async () => (await caches.match(request, { ignoreSearch: true })) ?? Response.error()));
});
