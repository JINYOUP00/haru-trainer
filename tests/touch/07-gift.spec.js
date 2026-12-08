// 이용권 선물하기: 한 번만 결제하는 선물이에요 (구독이 아니에요)
const { test, expect, tap, settle } = require('./helpers');

const GIFT_YEAR = 'io.github.jinyoup00.harujelly.gift.year';
const GIFT_MONTH = 'io.github.jinyoup00.harujelly.gift.month';
// pretend to be the iPhone app, which tells the screen which products the store has
async function asApp(app, list) {
  await app.evaluate((list) => {
    window.__posted = [];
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
  await expect(sheet).toContainText('한 번만 결제돼요');
  const text = await sheet.innerText();
  expect(text, '선물 창에 구독·갱신·자동 결제라는 말이 있으면 헷갈려요').not.toMatch(/구독|갱신|자동|해지|체험/);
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
