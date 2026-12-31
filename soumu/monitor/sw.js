// 受付モニター：いつも新しい画面を取りに行き、通信できないときだけ前回の画面を出す
const C = 'soumu-monitor-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // データの通信には関わらない
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(x => x.put(e.request, c))); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || Response.error())));
});
