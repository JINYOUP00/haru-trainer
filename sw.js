// 하루젤리 service worker (GitHub Pages): offline copy + hourly question as a notification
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
  e.waitUntil(caches.open('ta-state').then(c => c.match('last')).then(r => r ? r.json() : {}).catch(() => ({})).then(v => {
    const d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    const cont = v && v.act && v.day === day && Date.now() - v.t < 6 * 3600e3;
    return self.registration.showNotification(cont ? `아직 ${v.act} 중이에요?` : '지금 뭐 해요?', {
      body: cont ? '그대로면 「네, 계속」만 눌러요' : '눌러서 바로 답하기', tag: 'ask', renotify: true, icon: 'icon-192.png', badge: 'badge-96.png',
      actions: cont ? [{ action: 'same', title: '네, 계속' }, { action: 'open', title: '다른 거 해요' }] : [{ action: 'open', title: '답하기' }],
    }).then(() => self.clients.matchAll({ type: 'window' })).then(list => {
      // app already on screen: open the question sheet at the same time as the banner
      list.filter(c => c.visibilityState === 'visible').forEach(c => c.postMessage({ type: 'ask' }));
    });
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const kind = e.action === 'same' ? 'same' : 'ask';
  // remember the tap so the app opens the question even if the message below is lost
  const pend = caches.open('ta-state').then(c => c.put('pend', new Response(JSON.stringify({ kind, t: Date.now() }), { headers: { 'content-type': 'application/json' } }))).catch(() => {});
  e.waitUntil(pend.then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const c = list.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.postMessage({ type: kind }); return c.focus(); }
    return self.clients.openWindow(self.registration.scope + '?' + kind + '=1');
  })));
});
