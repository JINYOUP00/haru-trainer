// 색이 다른 젤리 사이를 꾹 누르고 밀어 5분 단위로 고치기
const { test, expect, state, today, filled, empty, pressDown, moveTo, lift, tap, settle, TODAY } = require('./helpers');

// the point between two neighbouring jellies, and how many pixels 5 minutes are
async function seam(page, left, right) {
  const a = await left.boundingBox(), b = await right.boundingBox();
  const row = await left.evaluate((el) => { const r = el.parentElement.getBoundingClientRect(); return { w: r.width, gap: parseFloat(getComputedStyle(el.parentElement).columnGap) || 0 }; });
  return { x: (a.x + a.width + b.x) / 2, y: a.y + a.height / 2, five: (row.w + row.gap) / 8 / 6, a, b };
}
const cuts = (page) => page.evaluate((k) => (S.cuts && S.cuts[k]) || {}, TODAY);
const bubble = (page) => page.locator('.cutB');

test('젤리 사이를 꾹 누르고 왼쪽으로 밀면 경계가 5분씩 당겨지고 시간이 보여요', async ({ app }) => {
  const s = await seam(app, filled(app, 14), filled(app, 20)); // 업무 7:00–10:00 | 식사 10:00–11:00
  await pressDown(app, s.x, s.y, 700);
  await expect(bubble(app), '꾹 누르면 시간 말풍선이 떠야 해요').toContainText('오전 10:00');
  expect(await app.evaluate(() => [...document.querySelectorAll('#app .j7.jfoc')].map((e) => e.dataset.b).sort()), '양옆 두 젤리만 밝게 남아요').toEqual(['14', '20']);
  await expect(app.locator('.cutH')).toBeVisible();
  const x1 = s.x - s.five * 3;
  await moveTo(app, s.x, s.y, x1, s.y);
  await expect(bubble(app)).toContainText('오전 9:45');
  await expect(bubble(app)).toContainText('2시간 45분');
  await expect(bubble(app)).toContainText('1시간 15분');
  await lift(app, x1, s.y);
  expect(await cuts(app), '10시 경계가 15분 당겨져 저장돼야 해요').toEqual({ 20: -15 });
  await expect(bubble(app)).toHaveCount(0);
  await expect(app.locator('.cutH')).toHaveCount(0);
  // nothing else happened: no card, no page change, the 30-min cells are as they were
  expect(await state(app)).toMatchObject({ sel: null, page: 0, scroll: 0, plaza: false });
  const t = await today(app);
  expect([t[19], t[20], t[21]]).toEqual(['업무', '식사', '식사']);
  // the jellies show it: 업무 is narrower, 식사 wider, and they still meet
  const a2 = await filled(app, 14).boundingBox(), b2 = await filled(app, 20).boundingBox();
  expect(Math.abs(s.a.width - a2.width - s.five * 3), '업무 젤리가 15분만큼 짧아져야 해요').toBeLessThan(1.5);
  expect(Math.abs(b2.width - s.b.width - s.five * 3), '식사 젤리가 15분만큼 길어져야 해요').toBeLessThan(1.5);
  // totals follow
  const mix = await app.evaluate(() => mixOf(today0()));
  expect(mix.work).toBeCloseTo(2.75, 5);
  expect(mix.life).toBeCloseTo(1.25, 5);
});

test('채운 젤리와 빈 젤리 사이도 밀 수 있고, 고치는 카드에 5분 단위 시간이 나와요', async ({ app }) => {
  const s = await seam(app, filled(app, 24), empty(app, 27)); // 운동 12:00–13:30 | 빈 13:30–15:00
  await pressDown(app, s.x, s.y, 700);
  await expect(bubble(app)).toContainText('오후 1:30');
  const x1 = s.x + s.five * 2;
  await moveTo(app, s.x, s.y, x1, s.y);
  await expect(bubble(app)).toContainText('오후 1:40');
  await lift(app, x1, s.y);
  expect(await cuts(app)).toEqual({ 27: 10 });
  expect((await state(app)).range, '빈칸 고르기가 시작되면 안 돼요').toBeNull();
  await settle(app, 600);
  // the last 30-min part of 운동 now ends at 13:40
  await tap(app, filled(app, 24), { fx: 0.85 });
  await expect(app.locator('.selsheet')).toContainText('13:00–13:40');
});

test('아무리 멀리 밀어도 옆 젤리가 5분은 남아요', async ({ app }) => {
  const s = await seam(app, filled(app, 14), filled(app, 20));
  await pressDown(app, s.x, s.y, 700);
  await moveTo(app, s.x, s.y, s.x + 150, s.y, 12);
  await expect(bubble(app)).toContainText('오전 10:55');
  await lift(app, s.x + 150, s.y);
  expect(await cuts(app)).toEqual({ 20: 55 });
});

test('젤리 사이를 짧게 누르기만 하면 아무것도 바뀌지 않아요', async ({ app }) => {
  const s = await seam(app, filled(app, 14), filled(app, 20));
  await pressDown(app, s.x, s.y, 120);
  await lift(app, s.x, s.y);
  expect(await cuts(app)).toEqual({});
  await expect(bubble(app)).toHaveCount(0);
});

test('옮긴 경계 옆 젤리의 활동을 바꾸면 경계는 30분 칸으로 돌아가요', async ({ app }) => {
  const s = await seam(app, filled(app, 14), filled(app, 20));
  await pressDown(app, s.x, s.y, 700);
  await moveTo(app, s.x, s.y, s.x - s.five * 2, s.y);
  await lift(app, s.x - s.five * 2, s.y);
  expect(await cuts(app)).toEqual({ 20: -10 });
  await app.evaluate(() => { setCell(today0(), 20, { c: 'grow', s: '독서' }); rerender(); });
  expect(await cuts(app)).toEqual({});
});
