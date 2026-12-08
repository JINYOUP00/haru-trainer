// 「지금 뭐 해요?」 로 지금 하는 일을 넣을 때
const { test, expect, state, today, tap, settle, openApp, seedState, seedDays, TODAY, NOW_SLOT } = require('./helpers');

test('「지금 뭐 해요?」 를 눌러 답하면 지금 시간 칸에 채워져요 (가장 오래된 빈칸이 아니라)', async ({ app }) => {
  await tap(app, '[data-train-ask]');
  const card = app.locator('#notif .nt.open');
  await expect(card).toBeVisible();
  await tap(app, '#notif [data-ns="독서"]');
  const t = await today(app);
  expect(t[NOW_SLOT], '지금(15:00) 칸이 독서로 채워져야 해요').toBe('독서');
  expect(t[22], '오래된 빈칸(11:00)은 그대로 비어 있어야 해요').toBeUndefined();
  expect(t[23]).toBeUndefined();
  await expect(app.locator('#notif')).toContainText('독서');
  // the little "채웠어요" note goes away by itself
  await settle(app, 3000);
  expect((await state(app)).notif).toBeNull();
});

test('「네, 계속 ○○ 중」 을 누르면 하던 일이 지금 칸에 이어져요', async ({ app }) => {
  await tap(app, '[data-train-ask]');
  await expect(app.locator('#notif [data-nsame]')).toContainText('운동');
  await tap(app, '#notif [data-nsame]');
  expect((await today(app))[NOW_SLOT]).toBe('운동');
});

test('질문 카드는 ✕ 나 바깥을 누르면 아무것도 채우지 않고 닫혀요', async ({ app }) => {
  await tap(app, '[data-train-ask]');
  await expect(app.locator('#notif .nt.open')).toBeVisible();
  await tap(app, '#notif [data-nt="close"]');
  expect((await state(app)).notif).toBeNull();

  await tap(app, '[data-train-ask]');
  await expect(app.locator('#notif .nt.open')).toBeVisible();
  await tap(app, '[data-swp].on'); // outside the card
  expect((await state(app)).notif).toBeNull();
  expect(Object.keys(await today(app)).length).toBe(11);
});

test('물어볼 시간이 되면 질문 카드가 저절로 떠요', async ({ page }) => {
  const errors = await openApp(page, { state: seedState({ asked: {} }) });
  await settle(page, 3000);
  await expect(page.locator('#notif .nt.open')).toBeVisible();
  await expect(page.locator('#notif')).toContainText('아직 운동 중이에요?');
  expect(errors).toEqual([]);
});

test('「○분째」 숫자는 화면을 켜 둔 채로도 시간이 가는 만큼 올라가요', async ({ page }) => {
  // 독서를 15:00부터 하는 중, 지금은 15:10
  const days = seedDays();
  days[TODAY][NOW_SLOT] = { c: 'grow', s: '독서' };
  const errors = await openApp(page, { state: seedState({ days }) });
  const num = page.locator('.tr-hrs > b');
  await expect(page.locator('.tr-pill')).toContainText('독서 중 · 오후 3:00부터');
  await expect(num).toHaveText('10');
  await expect(page.locator('.tr-hrs > span')).toHaveText('분째');
  await settle(page, 15 * 60 * 1000); // 15분 뒤 (15:25)
  await expect(num, '15:25에는 25분째여야 해요').toHaveText('25');
  expect(errors).toEqual([]);
});
