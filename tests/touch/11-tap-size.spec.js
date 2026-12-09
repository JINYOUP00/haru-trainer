// 작은 버튼도 손가락으로 누르기 쉬워야 해요 (눌리는 범위 44 이상)
const { test, expect, tapAt, settle, openApp } = require('./helpers');

test('설정 버튼은 가장자리 바로 바깥을 눌러도 열려요', async ({ app }) => {
  const b = await app.locator('.gear[data-set]').last().boundingBox();
  await tapAt(app, b.x + b.width + 4, b.y + b.height / 2);
  await expect(app.locator('#sheet [role="dialog"]')).toBeVisible();
});

test('질문 카드의 활동 버튼과 아래 두 버튼은 높이가 44 이상이에요', async ({ page }) => {
  await openApp(page, { extra: { asked: {} } });
  await settle(page, 1500);
  const hs = await page.evaluate(() => [...document.querySelectorAll('#notif .nchips button, #notif .nfoot button')].map((e) => e.offsetHeight));
  expect(hs.length, '버튼이 보여야 해요').toBeGreaterThan(3);
  expect(Math.min(...hs), '가장 작은 버튼 높이').toBeGreaterThanOrEqual(44);
});
