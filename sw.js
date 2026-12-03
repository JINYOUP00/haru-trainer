// 하루 트레이너 service worker (GitHub Pages): offline copy + hourly question as a notification
const CACHE = 'ta-v2';
const FILES = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
self.addEventListener('push', e => {
  e.waitUntil(self.registration.showNotification('지금 뭐 해요?', {
    body: '눌러서 바로 답하기', tag: 'ask', renotify: true, icon: 'icon-192.png', badge: 'badge-96.png',
    actions: [{ action: 'same', title: '같은 거 계속' }, { action: 'open', title: '답하기' }],
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const kind = e.action === 'same' ? 'same' : 'ask';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const c = list.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.postMessage({ type: kind }); return c.focus(); }
    return self.clients.openWindow(self.registration.scope + '?' + kind + '=1');
  }));
});
