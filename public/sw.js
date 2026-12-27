const CACHE = 'hatchable-v2';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  const res = await fetch('./');
  const html = await res.clone().text();
  await c.put('./', res);
  await c.addAll([...new Set(html.match(/(?<=["'])[^"'\\ ]*\/_next\/static\/[^"'\\ )]+\.(js|css)/g) || [])]);
  await c.addAll(["./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./fonts/lexend-500.woff2", "./fonts/lexend-400.woff2", "./fonts/lexend-300.woff2", "./art/day/planet.jpg", "./art/day/goal.jpg", "./art/day/quote.jpg", "./art/day/cat.jpg", "./art/day/ring.jpg", "./art/day/calm.jpg", "./art/night/planet.jpg", "./art/night/goal.jpg", "./art/night/quote.jpg", "./art/night/cat.jpg", "./art/night/ring.jpg", "./art/night/calm.jpg", "./wallpapers/day.jpg", "./wallpapers/night.jpg"]);
  await self.skipWaiting();
})));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then(r => r || Response.error())));
});
