// 길게 누르기와 끌어서 고르기
const { test, expect, state, today, filled, empty, partPoint, pressDown, moveTo, lift, tap } = require('./helpers');

const look = (page) => page.evaluate(() => [...document.querySelectorAll('#j7pager .pg:first-child .jar .j7.f')].map((e) => ({ id: e.dataset.b || 'e' + e.dataset.e, pressed: e.classList.contains('jfoc'), filter: getComputedStyle(e).filter, opacity: getComputedStyle(e).opacity })));

test('젤리를 길게 누르면 다른 젤리는 흐려지고, 누른 젤리는 제 색 그대로예요', async ({ app }) => {
  const p = await partPoint(filled(app, 14), 1, 6);
  await pressDown(app, p.x, p.y, 700);
  await app.waitForTimeout(400); // the dimming fades in
  const all = await look(app);
  const me = all.find((j) => j.id === '14');
  expect(me.pressed, '누른 젤리가 강조돼야 해요').toBe(true);
  expect(me.filter, '누른 젤리 색이 흐려지면 안 돼요').toBe('none');
  expect(me.opacity).toBe('1');
  for (const j of all.filter((x) => x.id !== '14')) expect(j.filter !== 'none' || +j.opacity < 1, `다른 젤리(${j.id})는 흐려져야 해요`).toBe(true);
  await lift(app, p.x, p.y);
  // letting go opens the edit card and the dimming is gone
  await expect(app.locator('.selsheet')).toBeVisible();
  expect((await look(app)).every((j) => j.filter === 'none'), '손을 떼면 흐림이 풀려야 해요').toBe(true);
});

test('채운 젤리를 길게 눌러 옆으로 끌면 30분 칸을 여러 개 골라요', async ({ app }) => {
  const a = await partPoint(filled(app, 14), 1, 6); // 7:30
  const b = await partPoint(filled(app, 14), 3, 6); // 8:30
  await pressDown(app, a.x, a.y, 700);
  await moveTo(app, a.x, a.y, b.x, b.y);
  await lift(app, b.x, b.y);
  expect((await state(app)).sel, '7:30–9:00 세 칸이 골라져야 해요').toEqual({ i: 15, n: 3 });
  await expect(app.locator('.selsheet')).toContainText('7:30–9:00');
  // change just those three
  await tap(app, '.selsheet [data-chs="독서"]');
  const t = await today(app);
  expect([t[14], t[15], t[16], t[17], t[18], t[19]]).toEqual(['업무', '독서', '독서', '독서', '업무', '업무']);
});

test('빈 젤리를 길게 눌러 끌면 빈칸을 여러 개 골라 한 번에 채워요', async ({ app }) => {
  const a = await partPoint(empty(app, 27), 0, 3);
  const b = await partPoint(empty(app, 27), 2, 3);
  await pressDown(app, a.x, a.y, 700);
  await moveTo(app, a.x, a.y, b.x, b.y);
  await lift(app, b.x, b.y);
  expect((await state(app)).range).toEqual([27, 28, 29]);
  const card = app.locator('.fillsheet');
  await expect(card).toBeVisible();
  await expect(card).toContainText('13:30–15:00');
  await tap(app, '.fillsheet [data-s="독서"]');
  const t = await today(app);
  expect([t[27], t[28], t[29]]).toEqual(['독서', '독서', '독서']);
  expect(t[22], '고르지 않은 빈칸은 그대로').toBeUndefined();
});

test('길게 누르다 손을 떼도 화면이 옆으로 넘어가지 않아요', async ({ app }) => {
  const p = await partPoint(filled(app, 24), 1, 3);
  await pressDown(app, p.x, p.y, 700);
  await lift(app, p.x, p.y);
  expect(await state(app)).toMatchObject({ page: 0, scroll: 0, plaza: false });
});
