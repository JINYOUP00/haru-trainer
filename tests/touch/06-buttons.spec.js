// 아래 줄 버튼, 설정, 메모, 처음 시작
const { test, expect, state, today, filled, tap, tapAt, swipe, settle, openApp, seedState } = require('./helpers');

test('마음 리셋 버튼은 누르면 켜지고 다시 누르면 꺼져요 (점검 중에는 소리를 내지 않아요)', async ({ app }) => {
  const btn = app.locator('[data-noise]');
  await expect(btn).toBeVisible();
  await tap(app, btn);
  await expect(btn).toHaveClass(/\bon\b/);
  const a = await app.evaluate(() => window.__audio);
  expect(a.ctx + a.play, '켜면 소리를 준비해야 해요').toBeGreaterThan(0);
  await settle(app, 2000);
  await expect(btn, '켜 둔 동안 저절로 꺼지면 안 돼요').toHaveClass(/\bon\b/);
  await tap(app, btn);
  await expect(btn).not.toHaveClass(/\bon\b/);
});

test('단위 버튼은 누를 때마다 30분 → 1시간 → 2시간으로 바뀌어요', async ({ app }) => {
  const btn = app.locator('[data-train-cycle]');
  const seen = [await btn.innerText()];
  for (let i = 0; i < 3; i++) { await tap(app, btn); seen.push(await btn.innerText()); }
  expect(new Set(seen.slice(0, 3)), '세 가지 단위가 차례로 나와야 해요').toEqual(new Set(['30분 단위', '1시간 단위', '2시간 단위']));
  expect(seen[3], '세 번 누르면 처음으로').toBe(seen[0]);
});

test('「오늘은 그만」 을 누르면 마무리 화면이 나오고, 저장하면 처음 화면으로 가요', async ({ app }) => {
  await tap(app, '[data-train-end]');
  await expect(app.locator('[data-train-save]')).toBeVisible();
  await tap(app, '[data-train-save]');
  await expect(app.locator('[data-train-on]')).toBeVisible();
  expect(Object.keys(await today(app)).length, '기록은 그대로 남아야 해요').toBe(11);
  // and it can be turned on again
  await tap(app, '[data-train-on]');
  await expect(app.locator('[data-train-ask]')).toBeVisible();
});

test('인증하기(카메라) 버튼을 눌러도 오류가 나지 않아요', async ({ app }) => {
  await app.evaluate(() => { HTMLInputElement.prototype.click = function () {}; }); // no real file picker
  await tap(app, '[data-cert]');
  await settle(app, 500);
  await expect(app.locator('#app')).toBeVisible();
});

test('설정은 열리고, ✕ / 바깥 누르기 / 왼쪽으로 밀기로 닫혀요', async ({ app }) => {
  const sheet = app.locator('#sheet .sheet');
  await tap(app, '[data-set]');
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('설정');
  await app.waitForTimeout(400);
  await tap(app, '#sheet [data-shdone]');
  await expect(sheet).toHaveCount(0);

  await tap(app, '[data-set]');
  await expect(sheet).toBeVisible();
  await app.waitForTimeout(400);
  await tapAt(app, 195, 20); // the dark part above the sheet
  await expect(sheet).toHaveCount(0);

  await tap(app, '[data-set]');
  await expect(sheet).toBeVisible();
  await app.waitForTimeout(400);
  const h = await sheet.locator('h3, h2').first().boundingBox();
  await swipe(app, 330, h.y + h.height / 2, 60, h.y + h.height / 2);
  await expect(sheet, '왼쪽으로 밀면 닫혀야 해요').toHaveCount(0);
  expect((await state(app)).page, '설정을 닫을 때 뒤 화면이 넘어가면 안 돼요').toBe(0);
});

test('설정에서 「낙서」 디자인을 누르면 바뀌고, 그 상태에서도 젤리가 눌려요', async ({ app }) => {
  await tap(app, '[data-set]');
  const pick = app.locator('#sheet [data-theme="D"]');
  await expect(pick).toBeVisible();
  await app.waitForTimeout(400);
  await tap(app, pick);
  await expect(app.locator('#app'), '낙서 디자인으로 바뀌어야 해요').toHaveClass(/\bthD\b/);
  await expect(app.locator('#sheet [data-theme="D"]'), '고른 버튼이 표시돼야 해요').toHaveClass(/\bon\b/);
  await tap(app, '#sheet [data-shdone]');
  await expect(app.locator('#sheet .sheet')).toHaveCount(0);
  await tap(app, filled(app, 14));
  await expect(app.locator('.selsheet'), '낙서 디자인에서도 젤리를 누르면 정보가 떠야 해요').toBeVisible();
  await tap(app, app.locator('.selsheet .nx'));
  await tap(app, '[data-set]');
  await app.waitForTimeout(400);
  await tap(app, app.locator('#sheet [data-theme="B"]'));
  await expect(app.locator('#app'), '크림으로 되돌아가야 해요').toHaveClass(/\bthB\b/);
});

test('감정을 넣으면 줄 끝에 ✕ 가 생기고, ✕ 를 누르면 감정이 지워져요', async ({ app }) => {
  const moods = () => app.evaluate((k) => Object.values(S.days[k] || {}).filter((v) => v && v.f).length, '2026-12-06');
  await tap(app, filled(app, 14));
  await tap(app, filled(app, 14));
  const x = app.locator('.selsheet .moods [data-moodx]');
  await expect(app.locator('.selsheet .moods [data-mood="5"]')).toBeVisible();
  await expect(x, '감정이 없을 때는 ✕ 가 보이지 않아요').toBeHidden();
  await tap(app, app.locator('.selsheet .moods [data-mood="5"]'));
  expect(await moods(), '감정이 기록돼야 해요').toBeGreaterThan(0);
  await expect(x, '감정을 넣으면 ✕ 가 보여야 해요').toBeVisible();
  await tap(app, x);
  expect(await moods(), '✕ 를 누르면 감정이 지워져야 해요').toBe(0);
  await expect(app.locator('.selsheet'), '감정을 지워도 창은 그대로 있어야 해요').toBeVisible();
});

test('설정이 열려 있는 동안 뒤의 젤리는 눌리지 않아요', async ({ app }) => {
  await tap(app, '[data-set]');
  await expect(app.locator('#sheet .sheet')).toBeVisible();
  await settle(app, 3000);
  await expect(app.locator('#sheet .sheet'), '설정이 저절로 닫히면 안 돼요').toBeVisible();
  expect(await state(app)).toMatchObject({ sel: null, askOpen: false });
});

test('메모 목록이 열리고 닫혀요', async ({ app }) => {
  await tap(app, '[data-memos]');
  const sheet = app.locator('#sheet .sheet');
  await expect(sheet).toBeVisible();
  await app.waitForTimeout(400);
  await tapAt(app, 195, 20);
  await expect(sheet).toHaveCount(0);
});

test('처음 켠 사람: 질문 카드에 답하고 잠자는 시간을 정하면 하루 화면이 나와요', async ({ page }) => {
  // the first-time steps are checked one by one in 13-guide.spec.js; this is the whole way through
  const errors = await openApp(page, { state: null });
  await page.clock.runFor(1500);
  await tap(page, page.locator('#notif .nchips button').first());
  await page.clock.runFor(1200);
  await tapAt(page, 200, 500);
  await page.clock.runFor(800);
  const sheet = page.locator('#sheet .sheet');
  await expect(sheet).toContainText('잠드는 시간');
  await page.waitForTimeout(400);
  await tap(page, page.locator('#sheet button', { hasText: '다음' }));
  await expect(sheet).toHaveCount(0);
  await expect(page.locator('[data-train-ask]')).toBeVisible();
  await expect(page.locator('#j7pager .jar [data-b]').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('켜기 전 화면에서 「기록 보기」 가 열리고 돌아와요', async ({ page }) => {
  const errors = await openApp(page, { state: seedState({ train: null }) });
  await tap(page, '[data-train-log]');
  await expect(page.locator('[data-train-back]')).toBeVisible();
  await tap(page, '[data-train-back]');
  await expect(page.locator('[data-train-on]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('광장에서 「찔러보기」 를 누르면 글 없이 친구 젤리가 띠용 하고 ! 가 붙어요', async ({ page }) => {
  const errors = await openApp(page, { extra: { fr: { id: 'me', key: 'k', list: [] }, frDemo: true } });
  await swipe(page, 40, 420, 300, 420, { steps: 6 });
  const row = page.locator('#frpanel .frp-row', { hasText: '젤리친구' });
  await expect(row).toBeVisible();
  await page.waitForTimeout(500);
  await tap(page, row.locator('[data-poke]'));
  await expect(row, '젤리가 띠용 해야 해요').toHaveClass(/\bpoking\b/);
  await expect(row.locator('.frp-bean .frp-bang'), '젤리 위에 ! 가 붙어야 해요').toHaveText('!');
  const name = await row.locator('.frp-bean b').evaluate((el) => getComputedStyle(el).animationName);
  expect(name).toBe('beanDdiyong');
  const toast = page.locator('#frtoast.show');
  await expect(toast, '「툭 찔러봤어요」 글은 나오지 않아야 해요').toHaveCount(0);
  await expect(row.locator('.frp-bang'), '! 는 잠깐 뒤에 사라져요').toHaveCount(0, { timeout: 3000 });
  await expect(row).not.toHaveClass(/\bpoking\b/);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

test('꾹 눌러도 글자가 선택되지 않아요 (글 쓰는 칸만 빼고)', async ({ page }) => {
  await openApp(page);
  const sel = (q) => page.evaluate((q) => { const e = document.querySelector(q); const c = getComputedStyle(e); return c.webkitUserSelect || c.userSelect; }, q);
  for (const q of ['body', '#app', '.tr-run', '.j7', '.legend, .lg, .sdots']) expect(await sel(q), q).toBe('none');
  await page.evaluate(() => { const i = document.createElement('input'); i.id = 'selprobe'; document.getElementById('app').appendChild(i); });
  expect(await sel('#selprobe')).toBe('text');
});
