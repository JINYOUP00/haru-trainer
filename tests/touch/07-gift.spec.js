// 이용권 선물하기: 한 번만 결제하는 선물이에요 (구독이 아니에요)
const { test, expect, tap, settle } = require('./helpers');
const saved = (app) => app.evaluate(() => JSON.parse(localStorage.getItem('ta-jelly-v1')));

const GIFT_YEAR = 'io.github.jinyoup00.harujelly.gift.year';
const GIFT_MONTH = 'io.github.jinyoup00.harujelly.gift.month';
// pretend to be the iPhone app, which tells the screen which products the store has
async function asApp(app, list) {
  await app.evaluate((list) => {
    window.__posted = [];
    window.HARU_GIFT = 1;
    window.webkit = { messageHandlers: { haru: { postMessage: (m) => window.__posted.push(m) } } };
    window.haruStore.on({ event: 'products', ok: true, list });
    window.gpOpen();
  }, list);
  await settle(app);
}

test('선물 창에는 「구독」 이나 자동 결제 이야기가 없고, 한 번만 결제한다고 알려 줘요', async ({ app }) => {
  await asApp(app, [
    { id: GIFT_YEAR, price: '₩19,000', kind: 'once' },
    { id: GIFT_MONTH, price: '₩1,900', kind: 'once' },
  ]);
  const sheet = app.locator('.gpsh');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-gpbuy]')).toHaveText('₩19,000 구매하기');
  const text = await sheet.innerText();
  expect(text, '선물 창에 구독·갱신·자동 결제라는 말이 있으면 헷갈려요').not.toMatch(/구독|갱신|자동|해지|체험|결제/);
  await tap(app, sheet.locator('[data-gpbuy]'));
  const posted = await app.evaluate(() => window.__posted);
  expect(posted.filter((m) => m.op === 'buy').map((m) => m.id), '1년 선물 상품으로 결제를 시작해야 해요').toEqual([GIFT_YEAR]);
});

test('선물 상품이 구독(자동 결제)으로 등록돼 있으면 선물 결제를 열지 않아요', async ({ app }) => {
  await asApp(app, [
    { id: GIFT_YEAR, price: '₩19,000', unit: 'year' },
    { id: GIFT_MONTH, price: '₩1,900', kind: 'sub' },
  ]);
  const sheet = app.locator('.gpsh');
  await expect(sheet.locator('[data-gpbuy]')).toBeDisabled();
  await expect(sheet.locator('[data-gpk="year"]')).toBeDisabled();
  await expect(sheet.locator('[data-gpk="month"]')).toBeDisabled();
  expect(await app.evaluate(() => window.giftCan()), '광장의 선물하기 버튼도 숨겨야 해요').toBe(false);
});

// the gift server, as the app sees it
async function fakeServer(app, make) {
  const calls = [];
  await app.context().route(/\/api\/g\/make$/, async (r) => { calls.push(r.request().postDataJSON()); const a = make(calls.length); await r.fulfill({ status: a.status || 200, contentType: 'application/json', body: JSON.stringify(a.body) }); });
  return calls;
}
const BOUGHT = { event: 'buy', id: GIFT_YEAR, ok: true, tx: '2000000123', jws: 'aaa.bbb.ccc' };
const ONCE = [{ id: GIFT_YEAR, price: '₩19,000', kind: 'once' }];

test('구매하면 바로 「카톡·문자로 보내기」 가 나오고, 선물 링크를 보내요', async ({ app }) => {
  const calls = await fakeServer(app, () => ({ body: { ok: true, code: 'ABCD2345' } }));
  await asApp(app, ONCE);
  await app.evaluate(() => { window.__shared = []; navigator.share = (o) => { window.__shared.push(o); return Promise.resolve(); }; });
  await app.evaluate((m) => window.haruStore.on(m), BOUGHT);
  const send = app.locator('.gpsh [data-gpshare]');
  await expect(send).toBeVisible();
  expect(calls[0].jws, '애플이 서명한 구매 기록을 서버에 보내야 해요').toBe('aaa.bbb.ccc');
  await tap(app, send);
  const shared = await app.evaluate(() => window.__shared);
  expect(shared[0].url).toBe('https://jinyoup00.github.io/haru-trainer/?gift=ABCD2345');
  // closed without sending? the link is still there under 「보낸 선물」
  await app.evaluate(() => window.gpOpen());
  await settle(app);
  await tap(app, app.locator('.gpsh [data-gpresend="ABCD2345"]'));
  await expect(app.locator('.gpsh [data-gpshare]')).toBeVisible();
});

test('구매는 됐는데 선물 링크를 못 만들면, 구매한 선물을 기억했다가 다시 만들어요', async ({ app }) => {
  let up = false;
  const calls = await fakeServer(app, () => (up ? { body: { ok: true, code: 'WXYZ6789' } } : { status: 500, body: { error: 'down' } }));
  await asApp(app, ONCE);
  await app.evaluate((m) => { window.haruStore.on(m); }, BOUGHT);
  await settle(app, 4000);
  const retry = app.locator('.gpsh [data-gpretry]');
  await expect(retry).toBeVisible();
  await expect(app.locator('.gpsh')).toContainText('구매한 선물은 그대로 있어요');
  expect((await saved(app)).gpPend, '구매 기록을 저장해 둬야 해요').toBeTruthy();
  // the sheet is closed and opened again later: it picks the purchase up by itself
  up = true;
  await app.evaluate(() => window.gpOpen());
  await expect(app.locator('.gpsh [data-gpshare]')).toBeVisible();
  expect(calls[calls.length - 1].jws).toBe('aaa.bbb.ccc');
  expect((await saved(app)).gpPend).toBeFalsy();
});

test('선물 상품만 스토어에 있을 때는 기록을 잠그지 않아요 (이용권을 살 수 없으니까요)', async ({ app }) => {
  const locked = (list) => app.evaluate((list) => {
    window.webkit = { messageHandlers: { haru: { postMessage() {} } } };
    S.since = '2027-01-01'; S.early = 0; // a new user who started with 1.1
    window.haruStore.on({ event: 'products', ok: true, list });
    return window.plLocked();
  }, list);
  expect(await locked(ONCE), '선물 상품만 있으면 잠그면 안 돼요').toBe(false);
  const PLUS = [{ id: 'io.github.jinyoup00.harujelly.plus.yearly', price: '₩19,000', unit: 'year' }, { id: 'io.github.jinyoup00.harujelly.plus.monthly', price: '₩1,900', unit: 'month' }];
  expect(await locked(ONCE.concat(PLUS)), '이용권 상품이 있고 이용권이 없으면 잠겨요').toBe(true);
});

test('1.1 전부터 쓰던 사람은 이용권 상품이 있어도 잠그지 않아요', async ({ app }) => {
  const PLUS = [{ id: 'io.github.jinyoup00.harujelly.plus.yearly', price: '₩19,000', unit: 'year' }, { id: 'io.github.jinyoup00.harujelly.plus.monthly', price: '₩1,900', unit: 'month' }];
  const r = await app.evaluate((list) => {
    window.webkit = { messageHandlers: { haru: { postMessage() {} } } };
    window.haruStore.on({ event: 'products', ok: true, list });
    const old = window.plLocked();
    S.since = '2027-01-01'; S.early = 1; // opened once in the 1.0 app
    const opened10 = window.plLocked();
    S.early = 0;
    return { old, opened10, fresh: window.plLocked() };
  }, PLUS);
  expect(r.old, '12월 10일 전에 시작한 사람은 무료예요').toBe(false);
  expect(r.opened10, '1.0 앱에서 연 적이 있으면 무료예요').toBe(false);
  expect(r.fresh, '1.1로 새로 시작한 사람은 잠겨요').toBe(true);
});

test('선물 링크로 와서 앱을 처음 연 사람에게만 「선물 받기」 가 뜨고, 한 번 누르면 바로 받아요', async ({ app }) => {
  // someone already using the app never sees it
  expect(await app.evaluate(() => window.haruGiftHint()), '쓰던 사람에게는 뜨면 안 돼요').toBe(0);
  await expect(app.locator('.gpsh')).toHaveCount(0);
});

test('처음 연 사람: 「선물 받기」 한 번으로 이용권이 들어가요', async ({ page }) => {
  const { openApp } = require('./helpers');
  await openApp(page, { state: null });
  await page.context().route(/\/api\/g\/peek$/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, from: '진엽', msg: '', days: 365, used: false }) }));
  const redeems = [];
  await page.context().route(/\/api\/g\/redeem$/, (r) => { redeems.push(r.request().postDataJSON()); return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, from: '진엽', until: Date.now() + 365 * 864e5 }) }); });
  await page.evaluate(() => {
    // the iPhone app answers 「선물 받기」 with the code from the copied link
    window.webkit = { messageHandlers: { haru: { postMessage: (m) => { if (m.type === 'giftPaste') window.haruGift('ABCD2345', true); } } } };
  });
  await page.evaluate(() => { S.since = '2027-01-01'; }); // someone who starts with 1.1 (earlier users stay free)
  expect(await page.evaluate(() => window.haruGiftHint())).toBe(1);
  await tap(page, page.locator('.gpsh [data-gphint]'));
  await expect(page.locator('.gpsh')).toContainText('선물을 받았어요!');
  expect(redeems.length, '한 번만 받아야 해요').toBe(1);
  expect(redeems[0].code).toBe('ABCD2345');
  expect((await saved(page)).gpass.code).toBe('ABCD2345');
  // then the first-time setup continues
  await tap(page, page.locator('.gpsh [data-shdone]').last());
  await expect(page.locator('.sheet').first()).toBeVisible();
  await expect(page.locator('.gpsh')).toHaveCount(0);
});
