// Shared helpers for the 하루젤리 touch checks: a fixed clock, a seeded day, and real finger gestures.
const path = require('path');
const http = require('http');
const fs = require('fs');

const ROOT = process.env.APP_ROOT ? path.resolve(process.env.APP_ROOT) : path.resolve(__dirname, '..', '..');
const NOW = '2026-12-06T15:10:00+09:00'; // Sunday 15:10 → the "now" cell is slot 30 (15:00)
const TODAY = '2026-12-06';
const NOW_SLOT = 30;

// today: 업무 7:00–10:00 (slots 14–19), 식사 10:00–11:00 (20–21), 운동 12:00–13:30 (24–26)
// empty: 22, 23 (11:00–12:00) and 27, 28, 29 (13:30–15:00); now cell 30 is empty too
function seedDays() {
  const days = {};
  const t = {};
  for (let i = 14; i < 20; i++) t[i] = { c: 'work', s: '업무' };
  t[20] = { c: 'life', s: '식사' };
  t[21] = { c: 'life', s: '식사' };
  for (let i = 24; i < 27; i++) t[i] = { c: 'health', s: '운동' };
  days[TODAY] = t;
  // earlier days so 주 / 달 / 년 have something to show
  const fill = (key, from, to, c, s) => {
    days[key] = days[key] || {};
    for (let i = from; i < to; i++) days[key][i] = { c, s };
  };
  for (let d = 1; d <= 5; d++) {
    const key = `2026-12-0${d}`;
    fill(key, 18, 30, 'work', '업무');
    fill(key, 30, 34, 'grow', '독서');
    fill(key, 36, 40, 'fun', 'SNS');
  }
  for (let d = 20; d <= 30; d++) {
    const key = `2026-11-${d}`;
    fill(key, 18, 28, 'work', '업무');
    fill(key, 30, 33, 'health', '운동');
  }
  return days;
}

// the hourly 「아직 ○○ 중이에요?」 card has already been answered for this hour, so it does not pop up mid-test
const ASKED = { [`${TODAY}@15`]: 1, [`${TODAY}@p1-30`]: 1, [`${TODAY}@p4-7`]: 1 };
// the day was started at 7:00 and runs until 23:00 → the app opens on the 하루 (jelly wall) screen
const TRAIN = { date: TODAY, start: 14, startMs: new Date('2026-12-06T07:00:00+09:00').getTime(), until: 46 };
// someone who has already seen every first-time 말풍선 (the bubbles have their own checks in 13-guide.spec.js)
const TIPS_SEEN = { jelly: 1, plaza: 1, noise: 1, unit: 1, stop: 1, cam: 1 };
function seedState(extra) {
  return Object.assign(
    { v: 1, since: '2026-11-20', days: seedDays(), bed: 46, wake: 14, hourly: true, custom: [], asked: ASKED, setup: true, moodV: 2, history: [], train: TRAIN, gifts: { 7: 1, 14: 1, 21: 1 }, tips: TIPS_SEEN },
    extra || {}
  );
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.css': 'text/css' };
function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/') p = '/index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

// Opens the app as a phone would: touch screen, Korean, fixed time, no network to the backend, no sound.
async function openApp(page, opts = {}) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.context().route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.clock.install({ time: new Date(NOW) });
  await page.addInitScript(({ state, wk }) => {
    // Safari's engine refuses a stand-in answer from another site, so there the app talks to "the server" at its own address (the stand-ins answer there)
    if (wk) Object.defineProperty(window, 'API_BASE', { get: () => '', set() {}, configurable: true });
    if (!sessionStorage.getItem('seeded')) {
      localStorage.clear();
      if (state) localStorage.setItem('ta-jelly-v1', JSON.stringify(state));
      sessionStorage.setItem('seeded', '1');
    }
    // record that sound was asked for, without ever making any
    window.__audio = { play: 0, ctx: 0, osc: 0 };
    const mp = HTMLMediaElement.prototype;
    mp.play = function () { window.__audio.play++; return Promise.resolve(); };
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      const Wrapped = function (...a) { window.__audio.ctx++; const c = new AC(...a); try { c.suspend(); } catch (_) {} c.resume = () => Promise.resolve(); return c; };
      Wrapped.prototype = AC.prototype;
      window.AudioContext = Wrapped; window.webkitAudioContext = Wrapped;
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...a) { window.__audio.osc++; return start.apply(this, a); };
    }
  }, { state: opts.state === undefined ? seedState(opts.extra) : opts.state, wk: isWK(page) });
  if (opts.before) await opts.before(page); // e.g. a stand-in server that must be there before the app's very first call
  await page.goto(opts.url || '/index.html');
  await page.waitForSelector('#v7in > *');
  await page.clock.runFor(600);
  return errors;
}

// ---- real finger gestures (same events a phone screen sends) ----
async function cdp(page) {
  if (!page.__cdp) page.__cdp = await page.context().newCDPSession(page);
  return page.__cdp;
}
// Safari's engine (WebKit) takes no raw touch input from outside, so there the same touch events are made inside the page:
// the app's own touch handling runs as on a phone, but the browser does not scroll by itself (checks that need that are tagged @native-scroll).
const isWK = (page) => page.context().browser().browserType().name() === 'webkit';
async function wkTouch(page, type, x, y) {
  await page.evaluate(({ type, x, y }) => {
    const name = { touchStart: 'touchstart', touchMove: 'touchmove', touchEnd: 'touchend' }[type];
    const st = window.__wk || (window.__wk = {});
    if (name === 'touchstart') Object.assign(st, { target: document.elementFromPoint(x, y) || document.body, x0: x, y0: y, x, y, moved: false, t: Date.now() });
    else if (name === 'touchmove') { if (Math.hypot(x - st.x0, y - st.y0) > 8) st.moved = true; st.x = x; st.y = y; }
    const tg = st.target && st.target.isConnected ? st.target : document.body;
    // WebKit on a computer will not build a Touch itself, so a plain event carries the same fields the app reads
    const mk = () => ({ identifier: 1, target: tg, clientX: st.x, clientY: st.y, pageX: st.x + scrollX, pageY: st.y + scrollY, screenX: st.x, screenY: st.y });
    const list = name === 'touchend' ? [] : [mk()];
    const ev = new Event(name, { bubbles: true, cancelable: true, composed: true });
    for (const [k, v] of [['touches', list], ['targetTouches', list], ['changedTouches', [mk()]]]) Object.defineProperty(ev, k, { value: v });
    // a phone sends pointer events next to the touch events; the app listens to both
    const pe = { touchstart: 'pointerdown', touchmove: 'pointermove', touchend: 'pointerup' }[name];
    tg.dispatchEvent(new PointerEvent(pe, { bubbles: true, cancelable: true, composed: true, view: window, pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: st.x, clientY: st.y, button: name === 'touchmove' ? -1 : 0, buttons: name === 'touchend' ? 0 : 1 }));
    const go = tg.dispatchEvent(ev);
    // a short touch that did not move is a tap: the browser would follow it with a click
    if (name === 'touchend' && go && !st.moved && Date.now() - st.t < 400) {
      const el = document.elementFromPoint(st.x, st.y);
      if (el) el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, clientX: st.x, clientY: st.y }));
    }
  }, { type, x, y });
}
async function touch(page, type, x, y) {
  if (isWK(page)) return wkTouch(page, type, x, y);
  const c = await cdp(page);
  await c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y), id: 1 }] });
}
// let the app's own timers and animations move on
async function settle(page, ms = 400) { await page.clock.runFor(ms); await page.waitForTimeout(40); }

async function tapAt(page, x, y) {
  // in Safari's engine a tap is a real one from the browser, so its own hit-testing and click are what is checked
  if (isWK(page)) { await page.touchscreen.tap(x, y); await settle(page, 440); return; }
  await touch(page, 'touchStart', x, y);
  await page.clock.runFor(40);
  await touch(page, 'touchEnd', x, y);
  await settle(page);
}
async function center(loc) {
  const b = await loc.boundingBox();
  if (!b) throw new Error('화면에 없어서 누를 수 없어요: ' + loc);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, box: b };
}
async function tap(page, loc, at) {
  loc = typeof loc === 'string' ? page.locator(loc).first() : loc;
  await loc.waitFor({ state: 'visible', timeout: 5000 });
  await loc.evaluate((el) => el.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  // cards slide in with an animation; a finger waits until the thing has stopped moving
  // (a few buttons never stop wobbling; those are pressed where they are)
  await (await loc.elementHandle()).waitForElementState('stable', { timeout: 1200 }).catch(() => {});
  const c = await center(loc);
  const x = at && at.fx != null ? c.box.x + c.box.width * at.fx : c.x;
  const y = at && at.fy != null ? c.box.y + c.box.height * at.fy : c.y;
  await tapAt(page, x, y);
}
async function pressDown(page, x, y, holdMs) {
  await touch(page, 'touchStart', x, y);
  await page.clock.runFor(holdMs);
  await page.waitForTimeout(40);
}
async function moveTo(page, x0, y0, x1, y1, steps = 8, stepMs = 16) {
  for (let i = 1; i <= steps; i++) {
    await touch(page, 'touchMove', x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps);
    await page.clock.runFor(stepMs);
  }
}
async function lift(page, x, y) { await touch(page, 'touchEnd', x, y); await settle(page); }
async function swipe(page, x0, y0, x1, y1, opts = {}) {
  await touch(page, 'touchStart', x0, y0);
  await page.clock.runFor(20);
  await moveTo(page, x0, y0, x1, y1, opts.steps || 10, opts.stepMs || 16);
  await touch(page, 'touchEnd', x1, y1);
  // native scrolling settles in real time, the app's timers in clock time
  await page.waitForTimeout(opts.wait || 500);
  await settle(page, opts.settle || 600);
}

module.exports = { ROOT, NOW, TODAY, NOW_SLOT, seedState, seedDays, startServer, openApp, tap, tapAt, pressDown, moveTo, lift, swipe, settle, center };

// ---- what the test looks at ----
const { test: base, expect } = require('playwright/test');
const test = base.extend({
  server: [async ({}, use) => { const s = await startServer(); await use('http://127.0.0.1:' + s.address().port); s.close(); }, { scope: 'worker' }],
  baseURL: async ({ server }, use) => { await use(server); },
  // every test: the app opened on the 하루 screen with the seeded day; any script error in the app fails the test
  app: async ({ page }, use) => {
    const errors = await openApp(page);
    await use(page);
    expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
  },
});
const state = (page) => page.evaluate(() => {
  const pg = document.getElementById('j7pager');
  return {
    sel: J7.sel ? { i: J7.sel.i, n: J7.sel.n } : null, askOpen: !!J7.askOpen, target: J7.target == null ? null : J7.target, range: J7.range || null,
    sheet: J7.sheet || false, notif: J7.notif || null, view: J7.view || null, scope: J7.scope, off: J7.off, page: J7.page, plaza: !!J7.frOpen,
    scroll: pg ? pg.scrollLeft : null, width: pg ? pg.clientWidth : null,
    tab: (document.querySelector('[data-swp].on') || {}).innerText || null,
  };
});
const today = (page) => page.evaluate((k) => { const o = {}; for (const [i, v] of Object.entries(S.days[k] || {})) if (v) o[i] = v.s; return o; }, TODAY);
const filled = (page, b) => page.locator(`#j7pager .pg:first-child .jar [data-b="${b}"]`);
const empty = (page, e) => page.locator(`#j7pager .pg:first-child .jar [data-e="${e}"]`);
// the point over the k-th 30-min part of a jelly that spans n parts
async function partPoint(loc, k, n) { const c = await center(loc); return { x: c.box.x + (c.box.width * (k + 0.5)) / n, y: c.y }; }
const PAGES = ['하루', '채운 시간', '주', '월', '년'];
async function expectPage(page, ix) {
  await expect.poll(async () => { const s = await state(page); return [Math.round(s.scroll / s.width), s.page]; }, { message: `${PAGES[ix]} 화면이어야 해요` }).toEqual([ix, ix]);
}
// swipe the pages: dir 1 = finger moves left (next page), -1 = finger moves right (previous page)
async function swipePage(page, dir, y = 300) { await swipe(page, dir > 0 ? 330 : 60, y, dir > 0 ? 60 : 330, y); }

Object.assign(module.exports, { test, expect, state, today, filled, empty, partPoint, expectPage, swipePage, PAGES });
