const CACHE = 'retro-hub-v2.3';
const ASSETS = [
  './', './index.html', './style.css', './app.js', './icon.svg', './manifest.webmanifest',
  './estyJS.js','./processor.js','./keyboard.js','./mfp.js','./fdc.js','./io.js','./bug.js',
  './display.js','./memory.js','./snapshot.js','./sound.js','./files.js','./js-unzip.js','./rawinflate.js',
  './emutos.img','./jsnes.min.js','./chip8.js'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then((cached) => cached || fetch(e.request).then((res) => {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
    return res;
  }).catch(() => cached)));
});