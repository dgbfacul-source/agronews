const CACHE = 'agronews-v3';
const SHELL = ['./','./manifest.json','./icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks =>
    Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  // Dados sempre frescos da rede
  if (e.request.url.includes('finance.yahoo') ||
      e.request.url.includes('allorigins') ||
      e.request.url.includes('corsproxy') ||
      e.request.url.includes('hgbrasil') ||
      e.request.url.includes('brapi') ||
      e.request.url.includes('news.google') ||
      e.request.url.includes('bcb.gov')) return;
  // Shell em cache
  e.respondWith(
    caches.match(e.request).then(cached =>
      cached || fetch(e.request).then(res => {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return res;
      })
    )
  );
});
