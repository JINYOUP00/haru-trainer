// 아이폰 앱 알림: 알림이 꺼져 있으면 알려 주고, 앱으로 돌아오면 알림 예약을 다시 넘겨요
const { test, expect, tap, settle, openApp } = require('./helpers');

// pretend to be the iPhone app from the very start (the screen decides this while loading)
async function openAsApp(page) {
  await page.addInitScript(() => {
    window.__posted = [];
    window.webkit = { messageHandlers: { haru: { postMessage: (m) => window.__posted.push(m) } } };
  });
  const errors = await openApp(page);
  await settle(page, 400);
  return errors;
}
const posted = (page, type) => page.evaluate((type) => window.__posted.filter((m) => m.type === type), type);

test('아이폰 알림이 꺼져 있으면 「알림이 꺼져 있어요」 가 보이고, 누르면 휴대폰 설정을 열어요', async ({ page }) => {
  const errors = await openAsApp(page);
  await expect(page.locator('[data-notifset]'), '알림이 켜져 있을 때는 안 보여야 해요').toHaveCount(0);
  await page.evaluate(() => window.haruNotifState('denied'));
  await settle(page);
  const off = page.locator('.tr-on-head [data-notifset]');
  await expect(off).toBeVisible();
  await expect(off).toHaveText('알림이 꺼져 있어요');
  await tap(page, off);
  expect((await posted(page, 'openSettings')).length, '설정을 열어 달라고 앱에 알려야 해요').toBe(1);
  // 설정에도 같은 안내가 있어요
  await tap(page, '[data-set]');
  await expect(page.locator('.sheet .natoff [data-notifset]')).toBeVisible();
  // 설정에서 알림을 켜고 돌아오면 안내가 사라지고 알림을 다시 예약해요
  const before = (await posted(page, 'schedule')).length;
  await page.evaluate(() => window.haruNotifState('ok'));
  await settle(page);
  await expect(page.locator('[data-notifset]')).toHaveCount(0);
  expect((await posted(page, 'schedule')).length, '알림을 다시 예약해야 해요').toBe(before + 1);
  expect(errors, '오류 없이 열려야 해요').toEqual([]);
});

test('앱으로 돌아올 때마다 알림 예약을 다시 넘겨요 (예약이 빠진 날도 다시 잡혀요)', async ({ page }) => {
  await openAsApp(page);
  const first = await posted(page, 'schedule');
  expect(first.length, '앱을 열면 알림 예약을 넘겨야 해요').toBeGreaterThan(0);
  expect(first[first.length - 1].on, '하루를 켠 날이니 알림이 켜져 있어야 해요').toBe(true);
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await settle(page);
  expect((await posted(page, 'schedule')).length).toBe(first.length + 1);
});
