// 매일 아침, 사람들이 실제로 쓰는 앱과 실제 서버를 한 바퀴 돌려 봐요.
// 시험용 아이디 두 개(zz로 시작)를 만들어 친구 요청 → 수락 → 삭제까지 해 보고, 끝나면 아이디를 지워요.
const { test, expect } = require('playwright/test');
const fs = require('fs');

const APP = (process.env.LIVE_URL || 'https://jinyoup00.github.io/haru-trainer/').replace(/\/?$/, '/');
const API = (process.env.LIVE_API || 'https://time-account-jelly-a1ac61.netlify.app').replace(/\/$/, '');
const KEY = 'ta-jelly-v1';
const rid = () => 'zz' + Math.random().toString(36).slice(2, 10).padEnd(8, '0');

// a phone that has used the app before (so the first-time setup does not open), not started today
async function phone(browser, errors) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript((KEY) => {
    if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify({ v: 1, since: '2026-01-01', days: {}, bed: 46, wake: 14, hourly: true, custom: [], asked: {}, setup: true, moodV: 2, history: [], tips: { jelly: 1, plaza: 1, noise: 1, unit: 1, stop: 1, cam: 1 } }));
  }, KEY);
  if (process.env.LIVE_API_TO) { // dry run on a developer's computer: send server calls to a local stand-in
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await ctx.route(API + '/**', async (r) => r.fulfill({ response: await r.fetch({ url: r.request().url().replace(API, process.env.LIVE_API_TO) }) }));
  }
  await open(page);
  return page;
}
async function open(page) {
  await page.goto(APP, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#v7in > *');
}
// a finger does not wait for a wobbling jelly button to hold still: touch where it is now
async function tap(loc, at) {
  await loc.waitFor({ state: 'visible' });
  await loc.evaluate((el) => el.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  const b = await loc.boundingBox();
  await loc.page().touchscreen.tap(b.x + (at ? at.x : b.width / 2), b.y + (at ? at.y : b.height / 2));
}
const me = (page) => page.evaluate((KEY) => (JSON.parse(localStorage.getItem(KEY)) || {}).fr || null, KEY);
async function plaza(page) {
  await tap(page.locator('#app [data-frtab]').first());
  const panel = page.locator('#frpanel .frp');
  await expect(panel, '광장이 열려야 해요').toBeVisible();
  return panel;
}

test('실제 앱이 열리고, 올린 내용 그대로예요', async ({ browser, request }) => {
  const errors = [];
  const page = await phone(browser, errors);
  await expect(page.locator('.tr-start .tr-big'), '「켜기」 버튼이 보여야 해요').toBeVisible();
  await tap(page.locator('.tr-start .tr-big'));
  await expect(page.locator('#j7pager'), '켜면 하루 화면이 나와야 해요').toBeVisible();
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
  if (process.env.EXPECTED_HTML) {
    const served = await (await request.get(APP + 'index.html?t=' + Date.now())).text();
    expect(served === fs.readFileSync(process.env.EXPECTED_HTML, 'utf8'), '실제 앱이 마지막으로 올린 내용과 달라요 (올린 것이 아직 반영되지 않았을 수 있어요)').toBe(true);
  }
  await page.context().close();
});

test('서버가 살아 있어요 (광장, 선물, 알림)', async ({ request }) => {
  const post = (p, data) => request.post((process.env.LIVE_API_TO || API) + p, { data, timeout: 30000 });
  const f = await post('/api/f/check', { q: 'zz-no-such-id' });
  expect(f.status(), '광장 서버가 대답해야 해요').toBe(200);
  expect((await f.json()).exists, '없는 아이디는 없다고 해야 해요').toBe(false);
  const g = await post('/api/g/peek', { code: 'ZZZZZZZZ', dev: 'live-check' });
  expect(g.status(), '선물 서버가 고장 나면 안 돼요 (없는 코드라고만 하면 돼요)').toBeLessThan(500);
  const v = await request.get((process.env.LIVE_API_TO || API) + '/api/vapid', { timeout: 30000 });
  expect(v.status(), '알림 서버가 대답해야 해요').toBe(200);
});

test('광장 한 바퀴: 아이디 만들기 → 친구 요청 → 앱을 다시 켜자마자 보임 → 수락 → 삭제', async ({ browser, request }) => {
  const errors = [];
  const a = await phone(browser, errors), b = await phone(browser, errors);
  const idA = rid(), idB = rid();
  try {
    for (const [page, id] of [[a, idA], [b, idB]]) {
      const panel = await plaza(page);
      await panel.locator('#frpid').fill(id);
      await tap(panel.locator('[data-frp-make]'));
      await expect(panel.locator('.frp-me'), '아이디를 만들면 내 아이디가 보여야 해요').toContainText(id);
    }
    // B asks A
    const pb = b.locator('#frpanel .frp');
    await tap(pb.locator('[data-frp-findopen]'));
    await pb.locator('#frpq').fill(idA);
    await tap(pb.locator('[data-frp-find]'));
    await tap(pb.locator(`[data-frp-add="${idA}"]`));
    await expect(pb.locator('.frp-rq', { hasText: idA }), '보낸 요청에 남아야 해요').toBeVisible();
    // A closes the app, opens it again and goes straight to 광장: the request must be there without a second try
    await open(a);
    const pa = await plaza(a);
    await expect(pa.locator('.frp-rq', { hasText: idB }), '앱을 켜자마자 광장을 열어도 친구 요청이 보여야 해요').toBeVisible();
    await tap(pa.locator(`[data-frp-acc="${idB}"]`));
    await expect(pa.locator(`[data-frp-row="${idB}"]`), '수락하면 친구로 보여야 해요').toBeVisible();
    // B opens the app again: A is there on the first look
    await open(b);
    const pb2 = await plaza(b);
    await expect(pb2.locator(`[data-frp-row="${idA}"]`), '상대 쪽에도 처음 열 때부터 친구가 보여야 해요').toBeVisible();
    // A removes B
    await tap(pa.locator(`[data-frp-row="${idB}"]`), { x: 60, y: 20 });
    await tap(pa.locator(`[data-frp-del="${idB}"]`));
    await tap(pa.locator(`[data-frp-delyes="${idB}"]`));
    await expect(pa.locator(`[data-frp-row="${idB}"]`), '삭제하면 목록에서 사라져야 해요').toHaveCount(0);
    expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
  } finally {
    // always take the trial IDs away again, whatever happened above
    for (const page of [a, b]) {
      const f = await me(page).catch(() => null);
      if (f && f.id && /^zz/.test(f.id)) await request.post((process.env.LIVE_API_TO || API) + '/api/f/delete', { data: { id: f.id, key: f.key }, timeout: 30000 }).catch(() => {});
      await page.context().close().catch(() => {});
    }
  }
});
