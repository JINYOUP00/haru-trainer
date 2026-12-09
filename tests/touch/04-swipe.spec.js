// 옆으로 넘기기: 하루 → 채운 시간 → 주 → 달 → 년, 그리고 광장
const { test, expect, state, today, filled, empty, center, swipe, swipePage, expectPage, pressDown, moveTo, lift, settle, tap, PAGES } = require('./helpers');

test('옆으로 밀면 하루 → 채운 시간 → 주 → 달 → 년 순서로 넘어가고, 되돌아와요', async ({ app }) => {
  await expectPage(app, 0);
  for (let i = 1; i <= 4; i++) {
    await swipePage(app, 1);
    await expectPage(app, i);
    expect((await state(app)).tab, '아래 점 표시도 같이 바뀌어야 해요').toBe(PAGES[i]);
    // and it stays there (it used to jump back to 하루)
    await settle(app, 1500);
    await expectPage(app, i);
  }
  for (let i = 3; i >= 0; i--) {
    await swipePage(app, -1);
    await expectPage(app, i);
  }
  expect((await state(app)).plaza, '하루로 돌아오는 것만으로 광장이 열리면 안 돼요').toBe(false);
});

test('빈 젤리 위에서 밀기 시작해도 다음 화면으로 넘어가요', async ({ app }) => {
  const c = await center(empty(app, 27));
  await swipe(app, c.x + 50, c.y, c.x - 220, c.y);
  await expectPage(app, 1);
  expect(await state(app), '넘기는 동안 빈젤리 카드가 열리면 안 돼요').toMatchObject({ askOpen: false, range: null });
  expect(Object.keys(await today(app)).length).toBe(11);
});

test('채운 젤리 위에서 밀기 시작해도 다음 화면으로 넘어가요', async ({ app }) => {
  const c = await center(filled(app, 14));
  await swipe(app, c.x + 100, c.y, c.x - 170, c.y);
  await expectPage(app, 1);
  expect((await state(app)).sel, '넘기는 동안 고치는 카드가 열리면 안 돼요').toBeNull();
});

test('아래 점을 눌러도 그 화면으로 가요', async ({ app }) => {
  await tap(app, '[data-swp="2"]');
  await app.waitForTimeout(600);
  await settle(app, 600);
  await expectPage(app, 2);
});

test('하루에서 오른쪽으로 밀면 광장이 열리고, 손가락을 따라 움직이다 닫혀요', async ({ app }) => {
  await swipe(app, 40, 420, 300, 420, { steps: 6 });
  const panel = app.locator('#frpanel .frp');
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('광장');
  expect((await state(app)).plaza).toBe(true);
  await app.waitForTimeout(500); // slide-in finished
  const w = (await panel.boundingBox()).width;

  // drag a little, slowly: the panel follows the finger, and springs back when let go
  await pressDown(app, 300, 300, 30);
  await moveTo(app, 300, 300, 240, 300, 6, 80);
  const mid = await panel.boundingBox();
  expect(Math.round(mid.x), '광장이 손가락을 따라 60만큼 왼쪽으로 와야 해요').toBe(-60);
  await lift(app, 240, 300);
  await app.waitForTimeout(400);
  await expect(panel, '조금만 밀고 놓으면 다시 제자리로').toBeVisible();
  expect(Math.round((await panel.boundingBox()).x)).toBe(0);

  // drag most of the way: it closes
  await pressDown(app, 300, 300, 30);
  await moveTo(app, 300, 300, 300 - w * 0.6, 300, 8, 60);
  await lift(app, 300 - w * 0.6, 300);
  await app.waitForTimeout(400);
  await settle(app, 400);
  await expect(panel).toHaveCount(0);
  expect(await state(app), '광장을 닫은 뒤에는 하루 화면 그대로').toMatchObject({ plaza: false, page: 0, scroll: 0 });
});

test('광장은 바깥(어두운 부분)을 눌러도 닫혀요', async ({ app }) => {
  await swipe(app, 40, 420, 300, 420, { steps: 6 });
  await expect(app.locator('#frpanel .frp')).toBeVisible();
  await app.waitForTimeout(500);
  const vw = app.viewportSize().width;
  const { tapAt } = require('./helpers');
  await tapAt(app, vw - 12, 400);
  await app.waitForTimeout(400);
  await settle(app, 400);
  await expect(app.locator('#frpanel .frp')).toHaveCount(0);
});

test('하루 왼쪽에 빼꼼 젤리와 「광장」 글씨가 보이고, 누르면 광장이 열려요', async ({ app }) => {
  const tab = app.locator('#app .frtab');
  await expect(tab).toBeVisible();
  await expect(tab).toContainText('광장');
  const box = await tab.boundingBox();
  expect(Math.round(box.x), '화면 왼쪽 끝에 붙어 있어야 해요').toBe(0);
  expect(box.height, '눌리는 범위 높이').toBeGreaterThanOrEqual(44);
  // it must really be on top there (not clipped away by the screen's side margin)
  const hit = await app.evaluate(() => { const e = document.elementFromPoint(8, document.querySelector('#app .frtab').getBoundingClientRect().top + 20); return !!(e && e.closest('.frtab')); });
  expect(hit, '빼꼼 젤리가 가려지면 안 돼요').toBe(true);
  await tap(app, tab);
  await expect(app.locator('#frpanel .frp')).toBeVisible();
  expect((await state(app)).plaza).toBe(true);
});

test('빼꼼 젤리는 하루 화면에서만 보여요: 다른 화면으로 넘기면 숨고, 돌아오면 다시 나와요', async ({ app }) => {
  const tab = app.locator('#app .frtab');
  const shown = () => tab.evaluate((e) => getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().right > 10);
  expect(await shown()).toBe(true);
  await swipePage(app, 1);
  await expectPage(app, 1);
  expect(await shown(), '채운 시간에서는 숨어야 해요').toBe(false);
  expect((await state(app)).plaza).toBe(false);
  await swipePage(app, -1);
  await expectPage(app, 0);
  expect(await shown(), '하루로 돌아오면 다시 보여야 해요').toBe(true);
  // a jelly's edit sheet is open → the tab steps aside
  await tap(app, filled(app, 14));
  await expect(tab).toHaveCount(0);
});
