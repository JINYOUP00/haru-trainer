// 젤리를 눌렀을 때: 고치는 카드, 빈젤리 카드
const { test, expect, state, today, filled, empty, partPoint, tap, tapAt, settle, pressDown, moveTo, lift } = require('./helpers');

test('채운 젤리를 누르면 고치는 카드가 열리고, 그대로 열려 있어요', async ({ app }) => {
  await tap(app, filled(app, 14), { fx: 0.6 }); // 업무 7:00–10:00, the part around 8:30
  const card = app.locator('.selsheet');
  await expect(card).toBeVisible();
  await expect(card).toContainText('업무');
  expect((await state(app)).sel, '누른 젤리가 골라져 있어야 해요').not.toBeNull();
  // it must still be there a few seconds later (it used to open and close at once)
  await settle(app, 3000);
  await expect(card, '카드가 저절로 닫히면 안 돼요').toBeVisible();
  expect((await state(app)).page, '하루 화면에 그대로 있어야 해요').toBe(0);
});

test('고치는 카드에서 다른 활동을 고르면 그 젤리만 바뀌어요', async ({ app }) => {
  const p = await partPoint(filled(app, 14), 3, 6); // 8:30–9:00
  await tapAt(app, p.x, p.y);
  await expect(app.locator('.selsheet')).toBeVisible();
  const before = await today(app);
  await tap(app, '.selsheet [data-chs="독서"]');
  const after = await today(app);
  const changed = Object.keys(after).filter((k) => after[k] !== before[k]);
  expect(changed.length, '적어도 한 칸은 독서로 바뀌어야 해요').toBeGreaterThan(0);
  for (const k of changed) expect(+k >= 14 && +k < 20, `업무 젤리 밖의 칸(${k})이 바뀌면 안 돼요`).toBe(true);
  expect(after[20], '옆의 식사 젤리는 그대로').toBe('식사');
});

test('고치는 카드는 ✕ 로 닫히고, 바깥을 눌러도 닫혀요', async ({ app }) => {
  await tap(app, filled(app, 14));
  await expect(app.locator('.selsheet')).toBeVisible();
  await tap(app, '.selsheet [data-selx]');
  await expect(app.locator('.selsheet')).toHaveCount(0);

  await tap(app, filled(app, 20));
  await expect(app.locator('.selsheet')).toBeVisible();
  await tap(app, '.tr-eyebrow, .tr-next, .jlegend, .leg7, [data-swp].on'); // somewhere that is not a jelly or the card
  await expect(app.locator('.selsheet')).toHaveCount(0);
  expect(await today(app), '바깥을 눌러 닫을 때 기록이 바뀌면 안 돼요').toMatchObject({ 14: '업무', 20: '식사', 24: '운동' });
});

test('빈 젤리를 누르면 「빈젤리」 카드가 열리고, 누른 30분 칸이 골라져요', async ({ app }) => {
  // empty jelly 13:30–15:00 = three 30-min parts (27, 28, 29); press the middle one
  const mid = await partPoint(empty(app, 27), 1, 3);
  await tapAt(app, mid.x, mid.y);
  const card = app.locator('.fillsheet');
  await expect(card).toBeVisible();
  await expect(card).toContainText('빈젤리');
  await expect(card).toContainText('14:00–14:30');
  expect((await state(app)).target).toBe(28);
  await settle(app, 3000);
  await expect(card, '빈젤리 카드가 저절로 닫히면 안 돼요').toBeVisible();

  // another 30-min part of the same empty jelly: the card stays and moves to that part
  const last = await partPoint(empty(app, 27), 2, 3);
  await tapAt(app, last.x, last.y);
  await expect(card).toBeVisible();
  await expect(card).toContainText('14:30–15:00');
  expect((await state(app)).target).toBe(29);
});

test('빈젤리 카드가 열린 채 다른 빈 젤리를 누르면 카드가 닫혀요', async ({ app }) => {
  await tap(app, empty(app, 27));
  await expect(app.locator('.fillsheet')).toBeVisible();
  await tap(app, empty(app, 22)); // the other empty jelly, 11:00–12:00
  await expect(app.locator('.fillsheet')).toHaveCount(0);
  expect(await state(app)).toMatchObject({ askOpen: false, target: null });
  expect(Object.keys(await today(app)).length, '닫기만 하고 아무것도 채우면 안 돼요').toBe(11);
});

test('빈젤리 카드에서 활동을 고르면 고른 칸에만 채워져요', async ({ app }) => {
  const mid = await partPoint(empty(app, 27), 1, 3);
  await tapAt(app, mid.x, mid.y);
  await tap(app, '.fillsheet [data-s="독서"]');
  const t = await today(app);
  expect(t[28], '누른 14:00 칸이 독서로').toBe('독서');
  expect(t[22], '가장 오래된 빈칸(11:00)에 채워지면 안 돼요').toBeUndefined();
  expect(t[27]).toBeUndefined();
});

test('지금 시간의 젤리를 눌러 채우면 지금 칸에 채워져요', async ({ app }) => {
  await tap(app, app.locator('#j7pager .pg:first-child .jar .j7.now'));
  const card = app.locator('.fillsheet');
  await expect(card).toBeVisible();
  await expect(card).toContainText('15:00–15:30');
  await tap(app, '.fillsheet [data-s="친구"]');
  const t = await today(app);
  expect(t[30], '지금(15:00) 칸이 채워져야 해요').toBe('친구');
  expect(t[22], '가장 오래된 빈칸에 채워지면 안 돼요').toBeUndefined();
});

test('손가락이 조금 미끄러진 가벼운 터치도 탭으로 쳐서 카드가 열려요', async ({ app }) => {
  // a quick touch that slides ~20px sends no click from the browser; the app must still treat it as a tap
  const p = await partPoint(filled(app, 14), 3, 6);
  await pressDown(app, p.x, p.y, 30);
  await moveTo(app, p.x, p.y, p.x - 20, p.y + 5, 4, 20);
  await lift(app, p.x - 20, p.y + 5);
  await settle(app, 600);
  await expect(app.locator('.selsheet'), '살짝 미끄러진 터치에도 카드가 떠야 해요').toBeVisible();
  expect((await state(app)).page, '화면이 옆으로 넘어가면 안 돼요').toBe(0);
});
