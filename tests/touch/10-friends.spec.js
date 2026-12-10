// 광장: 친구 요청(수락·거절·취소), 친구 삭제, 닉네임, 한 명용 초대 링크
const { test, expect, tap, swipe, settle, openApp } = require('./helpers');

// a small stand-in for the friends server: it keeps what the phone sends and answers like the real one
async function fakeServer(page, start) {
  const sv = Object.assign({ friends: [], req: [], out: [], nick: '', calls: [], taken: ['젤리왕'], users: ['bora', 'chan', 'dami', 'haru'] }, start);
  await page.context().route(/\/api\/f\/[a-z]+$/, async (r) => {
    const op = r.request().url().split('/').pop(), b = r.request().postDataJSON() || {};
    sv.calls.push({ op, ...b });
    const send = (o, status = 200) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
    const ids = () => sv.friends.map((x) => x.id);
    if (op === 'sync' && sv.slow) await new Promise((res) => setTimeout(res, sv.slow)); // a sleepy server, like the real one waking up
    if (op === 'sync' && sv.down) return r.abort();
    if (op === 'sync') return send({ ok: true, friends: sv.friends, cheers: [], req: sv.req, out: sv.out, nick: sv.nick });
    if (op === 'check') return send({ ok: true, exists: sv.users.includes(b.q) });
    if (op === 'add') {
      if (!sv.users.includes(b.friend)) return send({ error: 'nouser' }, 404);
      if (b.token === 'goodgoodgoodgood') { sv.friends.push({ id: b.friend, st: null }); return send({ ok: true, state: 'friends', friends: ids() }); }
      sv.out.push({ id: b.friend }); return send({ ok: true, state: 'pending', friends: ids() });
    }
    if (op === 'accept') { const x = sv.req.find((y) => y.id === b.friend); sv.req = sv.req.filter((y) => y !== x); sv.friends.push({ ...x, st: null }); return send({ ok: true, friends: ids() }); }
    if (op === 'decline') { sv.req = sv.req.filter((y) => y.id !== b.friend); return send({ ok: true, friends: ids() }); }
    if (op === 'cancel') { sv.out = sv.out.filter((y) => y.id !== b.friend); return send({ ok: true, friends: ids() }); }
    if (op === 'remove') { sv.friends = sv.friends.filter((y) => y.id !== b.friend); return send({ ok: true, friends: ids() }); }
    if (op === 'nick') { if (sv.taken.includes(b.nick)) return send({ error: 'taken' }, 409); sv.nick = b.nick; return send({ ok: true, nick: b.nick }); }
    if (op === 'invite') return send({ ok: true, token: 'goodgoodgoodgood', days: 7 });
    return send({ error: 'not found' }, 404);
  });
  return sv;
}
const ME = { fr: { id: 'anna', key: 'k'.repeat(36), list: [] } };
async function openPlaza(page) {
  await swipe(page, 40, 420, 300, 420, { steps: 6 });
  await expect(page.locator('#frpanel .frp')).toBeVisible();
  await page.waitForTimeout(400); await settle(page);
}
const called = (sv, op) => sv.calls.filter((c) => c.op === op);

test('친구 요청이 오면 광장에 보이고, 「수락」 을 눌러야 친구가 돼요', async ({ page }) => {
  const errors = await openApp(page, { extra: ME });
  const sv = await fakeServer(page, { req: [{ id: 'bora', nick: '보라돌이' }, { id: 'chan' }] });
  await openPlaza(page);
  const panel = page.locator('#frpanel .frp');
  await expect(panel.locator('.frp-sec').first()).toHaveText('친구 요청');
  const bora = panel.locator('.frp-rq', { hasText: '보라돌이' });
  await expect(bora, '닉네임이 있으면 아이디도 같이 보여요').toContainText('bora');
  await expect(panel.locator('[data-frp-row]'), '수락 전에는 친구 목록에 없어야 해요').toHaveCount(0);
  await expect(panel.locator('[data-poke]'), '수락 전에는 찔러볼 수 없어요').toHaveCount(0);
  await tap(page, bora.locator('[data-frp-acc]'));
  await expect(panel.locator('[data-frp-row="bora"]'), '수락하면 친구 목록으로 가요').toBeVisible();
  await expect(panel.locator('[data-frp-row="bora"]')).toContainText('보라돌이');
  expect(called(sv, 'accept').map((c) => c.friend)).toEqual(['bora']);
  // the other request: decline makes it go away without making a friend
  await tap(page, panel.locator('.frp-rq', { hasText: 'chan' }).locator('[data-frp-dec]'));
  await expect(panel.locator('.frp-rq')).toHaveCount(0);
  await expect(panel.locator('[data-frp-row]')).toHaveCount(1);
  expect(called(sv, 'decline').map((c) => c.friend)).toEqual(['chan']);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

test('친구 찾기에서 「친구 요청」 을 누르면 바로 친구가 되지 않고 보낸 요청에 남고, 취소할 수 있어요', async ({ page }) => {
  const errors = await openApp(page, { extra: ME });
  const sv = await fakeServer(page);
  await openPlaza(page);
  const panel = page.locator('#frpanel .frp');
  await tap(page, panel.locator('[data-frp-findopen]'));
  await page.locator('#frpq').fill('dami');
  await tap(page, panel.locator('[data-frp-find]'));
  await tap(page, panel.locator('[data-frp-add="dami"]'));
  await expect(page.locator('#frtoast.show')).toContainText('친구 요청을 보냈어요');
  await expect(panel.locator('[data-frp-row]'), '상대가 수락하기 전에는 친구가 아니에요').toHaveCount(0);
  const sent = panel.locator('.frp-rq', { hasText: 'dami' });
  await expect(sent).toBeVisible();
  await expect(panel.locator('.frp-sec')).toHaveText(['보낸 요청']);
  await tap(page, sent.locator('[data-frp-can]'));
  await expect(panel.locator('.frp-rq')).toHaveCount(0);
  expect(called(sv, 'cancel').map((c) => c.friend)).toEqual(['dami']);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

test('친구 줄을 누르면 「친구 삭제」 가 나오고, 한 번 더 물어본 뒤에 지워요', async ({ page }) => {
  const errors = await openApp(page, { extra: ME });
  const sv = await fakeServer(page, { friends: [{ id: 'bora', nick: '보라돌이', ed: 1, st: null }, { id: 'chan', st: null }] });
  await openPlaza(page);
  const panel = page.locator('#frpanel .frp');
  const row = panel.locator('[data-frp-row="bora"]');
  await expect(row.locator('.frp-ed'), '닉네임을 바꾼 친구에게는 「수정」 이 붙어요').toHaveText('수정');
  await expect(panel.locator('[data-frp-row="chan"] .frp-ed')).toHaveCount(0);
  await expect(panel.locator('[data-frp-del]'), '누르기 전에는 삭제 버튼이 없어요').toHaveCount(0);
  await tap(page, row.locator('.frp-tx'));
  await tap(page, panel.locator('[data-frp-del="bora"]'));
  await expect(panel.locator('.frp-del')).toContainText('친구를 삭제할까요?');
  expect(called(sv, 'remove').length, '한 번 더 묻기 전에는 지우면 안 돼요').toBe(0);
  await tap(page, panel.locator('[data-frp-delno]'));
  await expect(row, '취소하면 그대로 있어요').toBeVisible();
  await tap(page, row.locator('.frp-tx'));
  await tap(page, panel.locator('[data-frp-del="bora"]'));
  await tap(page, panel.locator('[data-frp-delyes="bora"]'));
  await expect(row).toHaveCount(0);
  await expect(panel.locator('[data-frp-row="chan"]')).toBeVisible();
  expect(called(sv, 'remove').map((c) => c.friend)).toEqual(['bora']);
  // 찔러보기 on a row must not open the delete button
  await tap(page, panel.locator('[data-frp-row="chan"] [data-poke]'));
  await expect(panel.locator('[data-frp-del]')).toHaveCount(0);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

test('닉네임은 겹치면 안 되고, 정하면 아이디는 그대로인 채 닉네임이 크게 보여요', async ({ page }) => {
  const errors = await openApp(page, { extra: ME });
  const sv = await fakeServer(page);
  await openPlaza(page);
  const panel = page.locator('#frpanel .frp');
  await tap(page, panel.locator('[data-frp-nick]'));
  await page.locator('#frpnick').fill('젤리왕');
  await tap(page, panel.locator('[data-frp-nicksave]'));
  await expect(panel.locator('.frp-no')).toHaveText('이미 누가 쓰고 있어요');
  await expect(page.locator('#frpnick'), '쓰던 글자는 남아 있어요').toHaveValue('젤리왕');
  await page.locator('#frpnick').fill('말 랑');
  await tap(page, panel.locator('[data-frp-nicksave]'));
  await expect(panel.locator('.frp-no')).toContainText('2~12자');
  await page.locator('#frpnick').fill('말랑이');
  await tap(page, panel.locator('[data-frp-nicksave]'));
  await expect(panel.locator('.frp-me .frp-tx b')).toHaveText('말랑이');
  await expect(panel.locator('.frp-me'), '아이디는 바뀌지 않고 작게 보여요').toContainText('anna');
  await expect(page.locator('#frpnick')).toHaveCount(0);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ta-jelly-v1')).fr);
  expect(saved.id, '아이디와 복구 코드는 그대로').toBe('anna');
  expect(saved.key).toBe('k'.repeat(36));
  expect(saved.nick).toBe('말랑이');
  expect(called(sv, 'nick').map((c) => c.nick)).toEqual(['젤리왕', '말랑이']);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

test('초대 링크는 비밀 코드가 있을 때만 바로 친구가 되고, 없으면 요청이 돼요', async ({ page }) => {
  // a link made by 초대하기 (with its code)
  const errors = await openApp(page, { extra: ME, url: '/index.html?f=bora&k=goodgoodgoodgood' });
  const sv = await fakeServer(page);
  await settle(page, 1200);
  await expect(page.locator('#frtoast')).toContainText('bora님과 친구가 됐어요');
  expect(called(sv, 'add')[0]).toMatchObject({ friend: 'bora', token: 'goodgoodgoodgood' });
  expect(await page.evaluate(() => location.search), '주소에서 코드는 지워져요').toBe('');
  // an old link (ID only) is just a request
  await page.evaluate(() => { history.replaceState(null, '', '/index.html?f=chan'); });
  await page.reload(); await page.waitForSelector('#v7in > *'); await settle(page, 1800);
  await expect(page.locator('#frtoast')).toContainText('chan님에게 친구 요청을 보냈어요');
  expect(called(sv, 'add')[1].token, '코드 없는 링크').toBeUndefined();
  // 초대하기 asks the server for a fresh one-person link
  await page.evaluate(() => { window.__shared = null; navigator.share = (o) => { window.__shared = o; return Promise.resolve(); }; });
  await openPlaza(page);
  await tap(page, page.locator('#frpanel [data-frp-invite]'));
  await expect.poll(() => page.evaluate(() => window.__shared && window.__shared.url)).toMatch(/\?f=anna&k=goodgoodgoodgood$/);
  expect(called(sv, 'invite').length).toBe(1);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});

// ---- 처음 열 때도 친구가 보여야 해요 (앱을 켜자마자 광장으로 가면 비어 보이던 문제) ----
for (const where of ['하루', '켜기 전 홈']) {
  test(`${where} 화면: 앱을 켜자마자 광장을 처음 열어도 친구가 보여요 (서버 대답이 늦어도)`, async ({ page }) => {
    const errors = await openApp(page, { extra: where === '하루' ? ME : { ...ME, train: null } });
    const sv = await fakeServer(page, { slow: 2000, friends: [{ id: 'bora', nick: '보라돌이', st: { s: '업무', c: 'work' } }, { id: 'chan', st: null }] });
    await page.clock.runFor(1100); // the app's own first check-in with the server has just left and is still waiting
    await expect.poll(() => called(sv, 'sync').length, { message: '앱이 켜지며 보낸 첫 확인이 아직 대답을 기다리는 중이어야 해요', timeout: 800 }).toBe(1);
    await swipe(page, 40, 420, 300, 420, { steps: 6, wait: 200, settle: 300 });
    const panel = page.locator('#frpanel .frp');
    await expect(panel).toBeVisible();
    await expect(panel.locator('[data-frp-row]'), '대답이 오면 닫았다 다시 열지 않아도 친구가 보여야 해요').toHaveCount(2, { timeout: 4000 });
    await expect(panel.locator('[data-frp-row="bora"]')).toContainText('업무 중');
    await expect(panel.locator('.frp-empty')).toHaveCount(0);
    expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
  });
}

test('한 번 본 친구는 앱을 다시 켜면 서버 대답을 기다리지 않고 바로 보여요', async ({ page }) => {
  const errors = await openApp(page, { extra: { ...ME, train: null } });
  const sv = await fakeServer(page, { friends: [{ id: 'bora', nick: '보라돌이', st: { s: '업무', c: 'work' } }], req: [{ id: 'chan' }] });
  await openPlaza(page);
  await expect(page.locator('#frpanel [data-frp-row="bora"]')).toBeVisible();
  sv.down = true; // from here the server does not answer at all
  await page.reload();
  await page.waitForSelector('#v7in > *');
  await page.clock.runFor(300);
  await swipe(page, 40, 420, 300, 420, { steps: 6, wait: 200, settle: 300 });
  const panel = page.locator('#frpanel .frp');
  await expect(panel.locator('[data-frp-row="bora"]'), '지난번에 본 친구가 바로 보여야 해요').toContainText('보라돌이');
  await expect(panel.locator('.frp-rq', { hasText: 'chan' }), '받은 요청도 그대로 보여요').toBeVisible();
  await expect(panel.locator('.frp-empty'), '「아직 친구가 없어요」 가 잠깐이라도 나오면 안 돼요').toHaveCount(0);
  expect(errors, '앱에서 스크립트 오류가 났어요').toEqual([]);
});
