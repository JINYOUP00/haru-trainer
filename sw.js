// 하루젤리 service worker (GitHub Pages): offline copy + hourly question as a notification
// notification text in the phone's language (ko, en, ja, zh, es, fr)
const LG = (() => { const l = String((self.navigator && self.navigator.language) || 'ko').slice(0, 2).toLowerCase(); return ['ko', 'en', 'ja', 'zh', 'es', 'fr'].includes(l) ? l : 'en'; })();
const NT = {
  ko: { ask: '지금 뭐 해요?', still: a => `아직 ${a} 중이에요?`, bodyCont: '그대로면 「네, 계속」만 눌러요', bodyAsk: '눌러서 바로 답하기', same: '네, 계속', other: '다른 거 해요', answer: '답하기' },
  en: { ask: 'What are you up to?', still: (a, ko) => `Still ${ING[ko] || 'on ' + a}?`, bodyCont: 'Same as before? Just tap “Yes, still”', bodyAsk: 'Tap to answer', same: 'Yes, still', other: 'Something else', answer: 'Answer' },
  ja: { ask: '今なにしてる？', still: a => `まだ${a}中？`, bodyCont: '同じなら「はい、続けてる」を押すだけ', bodyAsk: 'タップして答える', same: 'はい、続けてる', other: '別のこと', answer: '答える' },
  zh: { ask: '现在在做什么？', still: a => `还在${a}吗？`, bodyCont: '没变的话点「是的，还在」就好', bodyAsk: '点一下回答', same: '是的，还在', other: '在做别的', answer: '回答' },
  es: { ask: '¿Qué haces ahora?', still: a => `¿Sigues con ${a}?`, bodyCont: '¿Lo mismo? Toca «Sí, sigo»', bodyAsk: 'Toca para responder', same: 'Sí, sigo', other: 'Otra cosa', answer: 'Responder' },
  fr: { ask: 'Tu fais quoi, là ?', still: a => `Toujours : ${a} ?`, bodyCont: 'Pareil ? Touchez « Oui, toujours »', bodyAsk: 'Touchez pour répondre', same: 'Oui, toujours', other: 'Autre chose', answer: 'Répondre' }
}[LG];
const ACTS = { '업무': ['Work', '仕事', '工作', 'Trabajo', 'Travail'], '운동': ['Exercise', '運動', '运动', 'Ejercicio', 'Sport'], '독서': ['Reading', '読書', '阅读', 'Lectura', 'Lecture'], '식사': ['Meal', '食事', '吃饭', 'Comida', 'Repas'], '집안일': ['Chores', '家事', '家务', 'Tareas', 'Ménage'], '친구': ['Friends', '友だち', '朋友', 'Amigos', 'Amis'], '사교': ['Socializing', '交流', '社交', 'Socializar', 'Entre amis'], 'SNS': ['Social media', 'SNS', '社交媒体', 'Redes', 'Réseaux'] };
const ING = { '업무': 'working', '운동': 'exercising', '독서': 'reading', '식사': 'eating', '집안일': 'doing chores', '친구': 'with friends', '사교': 'with friends', 'SNS': 'on social media', '공부': 'studying', '수면': 'sleeping' };
const actName = a => (LG === 'ko' || !ACTS[a]) ? a : ACTS[a][['en', 'ja', 'zh', 'es', 'fr'].indexOf(LG)];
const CACHE = 'ta-v4';
const FILES = ['./', './i18n.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // always ask the server first (a quick 304 when nothing changed), so a new version shows right away
  const req = e.request.mode === 'navigate' ? new Request(u.href, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(e.request, { cache: 'no-cache' });
  e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
self.addEventListener('push', e => {
  e.waitUntil(caches.open('ta-state').then(c => c.match('last')).then(r => r ? r.json() : {}).catch(() => ({})).then(v => {
    const d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    const cont = v && v.act && v.day === day && Date.now() - v.t < 6 * 3600e3;
    return self.registration.showNotification(cont ? NT.still(actName(v.act), v.act) : NT.ask, {
      body: cont ? NT.bodyCont : NT.bodyAsk, tag: 'ask', renotify: true, silent: !!(v && v.quiet), icon: 'icon-192.png', badge: 'badge-96.png',
      actions: cont ? [{ action: 'same', title: NT.same }, { action: 'open', title: NT.other }] : [{ action: 'open', title: NT.answer }],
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
