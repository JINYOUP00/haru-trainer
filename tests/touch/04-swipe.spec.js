// 옆으로 넘기기: 하루 → 채운 시간 → 주 → 달 → 년, 그리고 광장
const { test, expect, state, today, filled, empty, center, swipe, swipePage, expectPage, pressDown, moveTo, lift, settle, tap, PAGES } = require('./helpers');

test('옆으로 밀면 하루 → 채운 시간 → 주 → 달 → 년 순서로 넘어가고, 되돌아와요', { tag: '@native-scroll' }, async ({ app }) => {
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

test('빈 젤리 위에서 밀기 시작해도 다음 화면으로 넘어가요', { tag: '@native-scroll' }, async ({ app }) => {
  const c = await center(empty(app, 27));
  await swipe(app, c.x + 50, c.y, c.x - 220, c.y);
  await expectPage(app, 1);
  expect(await state(app), '넘기는 동안 빈젤리 카드가 열리면 안 돼요').toMatchObject({ askOpen: false, range: null });
  expect(Object.keys(await today(app)).length).toBe(11);
});

test('채운 젤리 위에서 밀기 시작해도 다음 화면으로 넘어가요', { tag: '@native-scroll' }, async ({ app }) => {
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

// ---- 광장이 손가락을 따라 나와요 ----
// starts a slow drag to the right at (x, y): after this the panel is out by exactly `out`
async function dragOut(page, x, y, out) {
  await pressDown(page, x, y, 30);
  await moveTo(page, x, y, x + 30, y, 3, 30); // the first little move only tells the app which way the finger goes
  const b0 = await page.locator('#frpanel .frp').boundingBox();
  const base = Math.round(b0.x + b0.width);
  if (base > 30) throw new Error('광장이 손가락보다 앞서 나왔어요: ' + base);
  await moveTo(page, x + 30, y, x + 30 + (out - base), y, 6, 80);
  return x + 30 + (out - base);
}
const rightEdge = async (page) => { const b = await page.locator('#frpanel .frp').boundingBox(); return Math.round(b.x + b.width); };

test('하루에서 오른쪽으로 천천히 밀면 광장이 손가락이 움직인 만큼만 따라 나와요', async ({ app }) => {
  const x = await dragOut(app, 40, 420, 60);
  const panel = app.locator('#frpanel .frp');
  await expect(panel).toBeVisible();
  expect(await rightEdge(app), '손가락이 60 움직였으면 광장도 60만큼').toBe(60);
  await moveTo(app, x, 420, x + 50, 420, 5, 80);
  expect(await rightEdge(app), '더 밀면 그만큼 더').toBe(110);
  await moveTo(app, x + 50, 420, x - 20, 420, 5, 80);
  expect(await rightEdge(app), '되돌리면 광장도 같이 들어가요').toBe(40);
  // let go while it is only a little out: it slides back and 하루 is as it was
  await lift(app, x - 20, 420);
  await app.waitForTimeout(300);
  await settle(app, 400);
  await expect(panel, '조금만 끌고 놓으면 다시 들어가요').toHaveCount(0);
  expect(await state(app)).toMatchObject({ plaza: false, page: 0, scroll: 0, sel: null, askOpen: false });
});

test('광장을 반쯤 끌어내고 놓으면 끝까지 열리고, 친구 목록도 그대로 보여요', async ({ app }) => {
  const x = await dragOut(app, 40, 420, 180);
  const panel = app.locator('#frpanel .frp');
  expect(await rightEdge(app)).toBe(180);
  await lift(app, x, 420);
  await app.waitForTimeout(400);
  await settle(app, 400);
  await expect(panel).toBeVisible();
  expect(Math.round((await panel.boundingBox()).x), '끝까지 열려야 해요').toBe(0);
  expect((await state(app)).plaza).toBe(true);
  await expect(panel).toContainText('광장');
  // and the opened panel can be dragged shut again as before
  const w = (await panel.boundingBox()).width;
  await pressDown(app, 300, 300, 30);
  await moveTo(app, 300, 300, 300 - w * 0.6, 300, 8, 60);
  await lift(app, 300 - w * 0.6, 300);
  await app.waitForTimeout(400);
  await settle(app, 400);
  await expect(panel).toHaveCount(0);
});

test('짧게 휙 밀어도 광장이 열리고, 끌어내다 왼쪽으로 휙 되돌리면 닫혀요', async ({ app }) => {
  await swipe(app, 40, 420, 200, 420, { steps: 4 });
  await expect(app.locator('#frpanel .frp')).toBeVisible();
  expect((await state(app)).plaza).toBe(true);
  await swipe(app, 300, 420, 40, 420, { steps: 6 });
  expect((await state(app)).plaza).toBe(false);
  // far out, then a quick flick back to the left
  const x = await dragOut(app, 40, 420, 280);
  await moveTo(app, x, 420, x - 120, 420, 3, 16);
  expect(await rightEdge(app), '아직 절반 넘게 나와 있는 상태에서').toBe(160);
  await lift(app, x - 120, 420);
  await app.waitForTimeout(300);
  await settle(app, 400);
  await expect(app.locator('#frpanel .frp')).toHaveCount(0);
  expect((await state(app)).plaza).toBe(false);
});

test('위아래로 움직이거나 젤리를 꾹 누른 채 움직일 때는 광장이 따라 나오지 않아요', async ({ app }) => {
  await pressDown(app, 200, 300, 30);
  await moveTo(app, 200, 300, 230, 460, 6, 40);
  await expect(app.locator('#frpanel .frp')).toHaveCount(0);
  await lift(app, 230, 460);
  expect((await state(app)).plaza).toBe(false);
  const c = await center(filled(app, 14));
  await pressDown(app, c.x, c.y, 700);
  await moveTo(app, c.x, c.y, c.x + 120, c.y, 6, 40);
  await expect(app.locator('#frpanel .frp'), '꾹 누른 뒤 움직이는 건 광장 동작이 아니에요').toHaveCount(0);
  await lift(app, c.x + 120, c.y);
  expect((await state(app)).plaza).toBe(false);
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

test('빼꼼 젤리는 하루 화면에서만 보여요: 다른 화면으로 넘기면 숨고, 돌아오면 다시 나와요', { tag: '@native-scroll' }, async ({ app }) => {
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

// ---- 켜기 전 홈 화면 (시작화면) ----
const { openApp, seedState } = require('./helpers');
async function openStart(page, viewport) {
  if (viewport) await page.setViewportSize(viewport);
  const errors = await openApp(page, { state: seedState({ train: null }) });
  await expect(page.locator('.tr-start .tr-big')).toBeVisible();
  return errors;
}

test('켜기 전 홈 화면에서도 오른쪽으로 밀면 광장이 열리고, 왼쪽으로 밀면 닫혀요', async ({ page }) => {
  const errors = await openStart(page);
  await swipe(page, 40, 420, 300, 420, { steps: 6 });
  await expect(page.locator('#frpanel .frp')).toBeVisible();
  expect((await state(page)).plaza).toBe(true);
  await swipe(page, 300, 420, 40, 420, { steps: 6 });
  expect((await state(page)).plaza, '왼쪽으로 밀면 닫혀야 해요').toBe(false);
  await expect(page.locator('.tr-start .tr-big'), '닫은 뒤에는 홈 화면 그대로').toBeVisible();
  expect(await page.evaluate(() => !!S.train), '미는 것만으로 켜지면 안 돼요').toBe(false);
  // slowly: 광장 follows the finger here too
  const x = await dragOut(page, 40, 420, 90);
  expect(await rightEdge(page), '홈 화면에서도 손가락만큼 따라 나와요').toBe(90);
  await lift(page, x, 420);
  await page.waitForTimeout(300);
  await settle(page, 400);
  expect((await state(page)).plaza, '조금만 끌고 놓으면 다시 들어가요').toBe(false);
  expect(await page.evaluate(() => !!S.train)).toBe(false);
  // a swipe to the left or straight down opens nothing
  await swipe(page, 300, 300, 40, 300, { steps: 6 });
  await swipe(page, 200, 200, 210, 500, { steps: 6 });
  expect((await state(page)).plaza).toBe(false);
  expect(errors).toEqual([]);
});

test('켜기 전 홈 화면에도 빼꼼 젤리가 보이고, 누르면 광장이 열려요. 켜기 버튼은 그대로 눌려요', async ({ page }) => {
  const errors = await openStart(page);
  const tab = page.locator('#app .tr-start .frtab');
  await expect(tab).toBeVisible();
  const box = await tab.boundingBox();
  expect(Math.round(box.x), '화면 왼쪽 끝에 붙어 있어야 해요').toBe(0);
  const big = await page.locator('.tr-start .tr-big').boundingBox();
  expect(box.x + box.width, '켜기 버튼을 가리면 안 돼요').toBeLessThanOrEqual(big.x);
  await tap(page, tab);
  await expect(page.locator('#frpanel .frp')).toBeVisible();
  await swipe(page, 300, 420, 40, 420, { steps: 6 });
  expect((await state(page)).plaza).toBe(false);
  await tap(page, '.tr-start .tr-big');
  expect(await page.evaluate(() => !!S.train), '켜기를 누르면 하루가 시작돼요').toBe(true);
  expect(errors).toEqual([]);
});

for (const vp of [{ width: 320, height: 568 }, { width: 344, height: 700 }, { width: 360, height: 740 }, { width: 390, height: 844 }]) {
  test(`홈 화면 안내 문구는 어절 중간에서 끊기지 않고, 마지막 줄에 한두 글자만 남지 않아요 (폭 ${vp.width})`, async ({ page }) => {
    await openStart(page, vp);
    const lines = await page.evaluate(() => {
      const el = document.querySelector('.tr-start .tr-sub'), r = document.createRange(), out = [];
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) for (let i = 0; i < n.length; i++) {
        r.setStart(n, i); r.setEnd(n, i + 1);
        const q = r.getBoundingClientRect(); if (!q.width && n.data[i] !== ' ') continue;
        const y = Math.round(q.top); let L = out.find((l) => Math.abs(l.y - y) < 4);
        if (!L) { L = { y, t: '' }; out.push(L); } L.t += n.data[i];
      }
      return out.map((l) => l.t.trim());
    });
    for (const l of lines) expect(l.length, `「${l}」 줄이 너무 짧아요`).toBeGreaterThanOrEqual(6);
    // every line ends at a word end: joined back with spaces it reads as the original sentences
    expect(lines.join(' ')).toBe('켜면 끝나는 시간까지 가끔 살짝 물어볼게요. 잠자는 시간엔 조용히 있어요.');
  });
}
