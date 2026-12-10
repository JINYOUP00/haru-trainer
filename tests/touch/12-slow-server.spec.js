// 서버가 늦게 대답하거나 대답이 없을 때: 광장과 선물이 헷갈리게 굴지 않는지
// (실제 서버는 쉬다가 깨어날 때 몇 초씩 늦어요. 빠를 때만 점검하면 놓치는 오류가 여기서 잡혀요.)
const { test, expect, tap, swipe, settle, openApp } = require('./helpers');
const { fakeServer } = require('./fake-friends');

const ME = { fr: { id: 'anna', key: 'k'.repeat(36), list: [] } };
const called = (sv, op) => sv.calls.filter((c) => c.op === op);
async function openPlaza(page) {
  await swipe(page, 40, 420, 300, 420, { steps: 6, wait: 200, settle: 300 });
  await expect(page.locator('#frpanel .frp')).toBeVisible();
}

test('광장: 서버가 늦을 때 「수락」 을 두 번 눌러도 한 번만 보내고, 대답이 오면 친구가 돼요', async ({ page }) => {
  const errors = await openApp(page, { extra: ME });
  const sv = await fakeServer(page, { req: [{ id: 'bora' }] });
  await openPlaza(page);
  const panel = page.locator('#frpanel .frp');
  await expect(panel.locator('[data-frp-acc="bora"]')).toBeVisible();
  sv.slow = 1200; sv.slowOps = ['accept'];
  await tap(page, panel.locator('[data-frp-acc="bora"]'));
  if (await panel.locator('[data-frp-acc="bora"]').isEnabled().catch(() => false)) await tap(page, panel.locator('[data-frp-acc="bora"]'));
  await expect(panel.locator('[data-frp-row="bora"]'), '대답이 오면 친구 목록에 보여야 해요').toBeVisible({ timeout: 5000 });
  await page.waitForTimeout(1400);
  expect(called(sv, 'accept').length, '수락은 한 번만 보내야 해요').toBe(1);
  await expect(panel.locator('.frp-msg'), '잘 됐는데 「잠시 뒤에」 같은 말이 뜨면 안 돼요').toHaveCount(0);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

test('광장: 서버가 늦을 때 아이디 「정하기」 를 두 번 눌러도 한 번만 만들어요', async ({ page }) => {
  const errors = await openApp(page, {});
  const sv = await fakeServer(page, { slow: 1200, slowOps: ['register'] });
  await page.context().route(/\/api\/f\/register$/, async (r) => {
    sv.calls.push({ op: 'register', ...r.request().postDataJSON() });
    await new Promise((res) => setTimeout(res, 1200));
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });
  await openPlaza(page);
  const panel = page.locator('#frpanel .frp');
  await panel.locator('#frpid').fill('anna');
  await tap(page, panel.locator('[data-frp-make]'));
  if (await panel.locator('[data-frp-make]').isEnabled().catch(() => false)) await tap(page, panel.locator('[data-frp-make]'));
  await expect(panel.locator('.frp-me'), '대답이 오면 내 아이디가 보여야 해요').toContainText('anna', { timeout: 5000 });
  await page.waitForTimeout(1400);
  expect(called(sv, 'register').length, '아이디는 한 번만 만들어야 해요').toBe(1);
  await expect(panel.locator('.frp-msg')).toHaveCount(0);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

test('광장: 서버가 대답이 없으면 「수락」 뒤에 기다려 달라는 말이 나오고, 요청은 그대로 남아요', async ({ page }) => {
  const errors = await openApp(page, { extra: ME });
  const sv = await fakeServer(page, { req: [{ id: 'bora' }] });
  await openPlaza(page);
  const panel = page.locator('#frpanel .frp');
  await expect(panel.locator('[data-frp-acc="bora"]')).toBeVisible();
  sv.down = 'all';
  await page.context().route(/\/api\/f\/accept$/, (r) => r.abort());
  await tap(page, panel.locator('[data-frp-acc="bora"]'));
  await expect(panel.locator('.frp-msg'), '안 됐다고 알려 줘야 해요').toBeVisible();
  await expect(panel.locator('.frp-rq', { hasText: 'bora' }), '요청이 사라지면 안 돼요').toBeVisible();
  await expect(panel.locator('[data-frp-row]')).toHaveCount(0);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

test('광장: 서버가 대답이 없으면 찔러보기는 「못 보냈어요」 라고 알려 줘요', async ({ page }) => {
  const errors = await openApp(page, { extra: ME });
  const sv = await fakeServer(page, { friends: [{ id: 'bora', st: { s: '업무', c: 'work' } }] });
  await openPlaza(page);
  const panel = page.locator('#frpanel .frp');
  await expect(panel.locator('[data-poke="bora"]')).toBeVisible();
  await page.context().route(/\/api\/f\/(poke|cheer)$/, (r) => r.abort());
  await tap(page, panel.locator('[data-poke="bora"]'));
  await expect(page.locator('#frtoast')).toContainText('못 보냈어요');
  await expect(panel.locator('[data-frp-row="bora"]'), '친구는 그대로 보여야 해요').toBeVisible();
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

// ---- 선물 ----
// the 「선물 받기」 button is only in the iPhone app, so pretend to be it
const asApp = (page) => page.evaluate(() => { window.webkit = { messageHandlers: { haru: { postMessage: () => {} } } }; });
const peekOk = { ok: true, from: '진엽', msg: '', days: 365, used: false };
test('선물: 서버가 늦을 때 「받기」 를 여러 번 눌러도 한 번만 받아요', async ({ page }) => {
  const errors = await openApp(page, {});
  await page.context().route(/\/api\/g\/peek$/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(peekOk) }));
  const redeems = [];
  await page.context().route(/\/api\/g\/redeem$/, async (r) => { redeems.push(1); await new Promise((res) => setTimeout(res, 1200)); return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, from: '진엽', until: Date.now() + 365 * 864e5 }) }); });
  await asApp(page);
  await page.evaluate(() => window.haruGift('ABCD2345'));
  await settle(page);
  const sheet = page.locator('.gpsh');
  const get = sheet.locator('[data-gpget]');
  await expect(get).toBeVisible();
  await tap(page, get);
  for (let i = 0; i < 2; i++) if (await get.isVisible().catch(() => false) && await get.isEnabled().catch(() => false)) await tap(page, get);
  await expect(sheet).toContainText('선물을 받았어요!', { timeout: 5000 });
  expect(redeems.length, '한 번만 받아야 해요').toBe(1);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

test('선물: 서버가 대답이 없으면 받지 못했다고 알려 주고, 이용권은 들어가지 않아요', async ({ page }) => {
  const errors = await openApp(page, {});
  await page.context().route(/\/api\/g\/peek$/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(peekOk) }));
  await page.context().route(/\/api\/g\/redeem$/, (r) => r.abort());
  await asApp(page);
  await page.evaluate(() => window.haruGift('ABCD2345'));
  await settle(page);
  const sheet = page.locator('.gpsh');
  await tap(page, sheet.locator('[data-gpget]'));
  await expect(sheet, '받았다고 하면 안 돼요').not.toContainText('선물을 받았어요!');
  await expect(sheet.locator('[data-gpget]'), '다시 눌러 볼 수 있어야 해요').toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('ta-jelly-v1')).gpass || null)).toBe(null);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

test('선물: 링크를 열었는데 서버가 늦으면 기다리는 화면이 보이고, 대답이 오면 선물이 보여요', async ({ page }) => {
  const errors = await openApp(page, {});
  await page.context().route(/\/api\/g\/peek$/, async (r) => { await new Promise((res) => setTimeout(res, 1200)); return r.fulfill({ contentType: 'application/json', body: JSON.stringify(peekOk) }); });
  await asApp(page);
  await page.evaluate(() => window.haruGift('ABCD2345'));
  await settle(page, 200);
  const sheet = page.locator('.gpsh');
  await expect(sheet, '기다리는 동안에도 창이 보여야 해요').toBeVisible();
  await expect(sheet.locator('[data-gpget]'), '확인되기 전에는 받기 버튼이 없어야 해요').toHaveCount(0);
  await expect(sheet.locator('[data-gpget]')).toBeVisible({ timeout: 5000 });
  await expect(sheet).toContainText('진엽');
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});
