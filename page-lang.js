// language tabs for the privacy and support pages: device language first, ?lang=xx to pick
(function () {
  var ok = ['ko', 'en', 'ja', 'zh', 'es', 'fr'], names = { ko: '하루젤리', en: 'Haru Jelly', ja: 'ハルゼリー', zh: '哈鲁果冻', es: 'Haru Jelly', fr: 'Haru Jelly' };
  function first() {
    var q = new URLSearchParams(location.search).get('lang'); if (ok.indexOf(q) >= 0) return q;
    var l = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < l.length; i++) { var k = String(l[i]).slice(0, 2).toLowerCase(); if (ok.indexOf(k) >= 0) return k; }
    return 'en';
  }
  function show(l) {
    document.querySelectorAll('section[data-l]').forEach(function (s) { s.hidden = s.dataset.l !== l; });
    document.querySelectorAll('nav button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === l); });
    document.documentElement.lang = l === 'zh' ? 'zh-Hans' : l;
    var n = document.getElementById('appname'); if (n) n.textContent = names[l];
    var h = document.querySelector('section[data-l="' + l + '"] h1'); if (h) document.title = names[l] + ' · ' + h.textContent;
  }
  document.querySelectorAll('nav button').forEach(function (b) { b.onclick = function () { show(b.dataset.l); history.replaceState(null, '', '?lang=' + b.dataset.l); }; });
  show(first());
})();
