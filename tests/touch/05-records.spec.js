// 주 / 달 / 년 에서 막대 그래프 열기, 날짜 넘기기, 아래로 끌어 닫기
const { test, expect, state, swipe, swipePage, expectPage, tap, settle } = require('./helpers');

const head = (page) => page.locator('#v7in').innerText();
async function go(app, ix) { for (let i = 0; i < ix; i++) await swipePage(app, 1); await expectPage(app, ix); }
async function pullDown(app) { await swipe(app, 200, 300, 200, 560, { stepMs: 20, settle: 900 }); await app.waitForTimeout(300); await settle(app, 400); }

test('주에서 하루를 누르면 그 날의 막대 그래프가 열리고, 옆으로 밀면 날짜가 바뀌어요', { tag: '@native-scroll' }, async ({ app }) => {
  await go(app, 2);
  await tap(app, app.locator('.jar.week [data-day="-1"]'));
  expect(await state(app)).toMatchObject({ view: 'log', scope: 'day', off: -1 });
  await expect(app.locator('[data-train-back]')).toBeVisible();
  expect(await head(app)).toContain('12월 5일');
  await expect(app.locator('#j7pager .rank .bar7').first(), '막대 그래프가 보여야 해요').toBeInViewport();

  await swipe(app, 80, 400, 300, 400); // finger to the right = the day before
  expect((await state(app)).off).toBe(-2);
  expect(await head(app)).toContain('12월 4일');
  await swipe(app, 300, 400, 80, 400); // back
  expect((await state(app)).off).toBe(-1);
  expect(await head(app)).toContain('12월 5일');
  expect((await state(app)).view, '넘기는 동안 그래프 화면이 닫히면 안 돼요').toBe('log');
});

test('달에서 주를, 년에서 달을 눌러도 막대 그래프가 열려요', { tag: '@native-scroll' }, async ({ app }) => {
  await go(app, 3);
  await tap(app, app.locator('.jar.month [data-wk]').first());
  expect(await state(app)).toMatchObject({ view: 'log', scope: 'week' });
  await expect(app.locator('[data-train-back]')).toBeVisible();
  await tap(app, '[data-train-back]');
  expect((await state(app)).view).toBeNull();

  await swipePage(app, 1); // 달 → 년
  await expectPage(app, 4);
  await tap(app, app.locator('.jar.year [data-mon="0"]'));
  expect(await state(app)).toMatchObject({ view: 'log', scope: 'month' });
  expect(await head(app)).toContain('12월');
});

test('막대 그래프 화면은 아래로 끌어내리면 닫혀요', { tag: '@native-scroll' }, async ({ app }) => {
  await go(app, 2);
  await tap(app, app.locator('.jar.week [data-day="-1"]'));
  expect((await state(app)).view).toBe('log');
  await pullDown(app);
  expect((await state(app)).view, '아래로 끌면 돌아가야 해요').toBeNull();
  await expect(app.locator('[data-train-back]')).toHaveCount(0);
  await expect(app.locator('.tr-on-head .tr-hrs > b'), '하루젤리 주 화면으로 돌아와야 해요').toHaveText('이번 주'); // the 주 page now shows its period, not today's status
});

test('조금만 끌어내리면 닫히지 않고 제자리로 돌아와요', { tag: '@native-scroll' }, async ({ app }) => {
  await go(app, 2);
  await tap(app, app.locator('.jar.week [data-day="-1"]'));
  await swipe(app, 200, 300, 200, 360, { stepMs: 20 });
  expect((await state(app)).view).toBe('log');
  await app.waitForTimeout(400);
  expect(await app.evaluate(() => document.getElementById('v7in').style.transform), '화면이 끌려 내려간 채 남으면 안 돼요').toBe('');
});
