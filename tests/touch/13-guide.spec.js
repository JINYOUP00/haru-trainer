// 처음 쓰는 사람 안내: 주 · 월 · 년 화면 표시, 아래 이름줄, 광장 빼꼼 젤리, 한 번만 나오는 말풍선, 첫 1분
const { test, expect, state, expectPage } = require('./helpers');
const H = require('./helpers');
const { tap, tapAt, settle, seedState, openApp } = H;

const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('ta-jelly-v1')));
const tip = (page) => page.locator('#app .cm');
async function goPage(page, ix) { await tap(page, `[data-swp="${ix}"]`); await page.waitForTimeout(500); await settle(page, 600); await expectPage(page, ix); }

test.describe('주 · 월 · 년 화면 표시', () => {
  test('주, 월, 년 화면에서는 「N시간째」 대신 그 기간이 보여요', async ({ app }) => {
    await expect(app.locator('.tr-hrs > span')).toContainText('째');
    await goPage(app, 2);
    await expect(app.locator('.tr-hrs > b')).toHaveText('이번 주');
    await expect(app.locator('.tr-on-head')).not.toContainText('째');
    await expect(app.locator('.tr-on-head .tr-sub')).toContainText('11월 30일 – 12월 6일');
    await expect(app.locator('.tr-on-head .tr-sub')).toContainText('62시간');
    await expect(app.locator('.tr-on-head .tr-fill')).toHaveCount(0);
    await goPage(app, 3);
    await expect(app.locator('.tr-hrs > b')).toHaveText('12월');
    await expect(app.locator('.tr-on-head .tr-sub')).toContainText('2026년');
    await goPage(app, 4);
    await expect(app.locator('.tr-hrs > b')).toHaveText('2026년');
    await goPage(app, 0);
    await expect(app.locator('.tr-hrs > span')).toContainText('째');
    await expect(app.locator('.tr-pill')).toBeVisible();
  });

  test('이름을 눌러 여러 화면을 건너갈 때, 지나가는 화면에서 멈추지 않아요', async ({ app }) => {
    await goPage(app, 4);
    await tap(app, '[data-swp="0"]');
    // a stalled frame half way (on 주) used to count as arriving there
    const mid = await app.evaluate(() => { const pg = document.getElementById('j7pager'); pg.scrollTo({ left: 2 * pg.clientWidth, behavior: 'instant' }); pg._commit(); return J7.page; });
    expect(mid, '지나가는 「주」 화면이 도착한 화면이 되면 안 돼요').toBe(4);
    await app.evaluate(() => { const pg = document.getElementById('j7pager'); pg.scrollTo({ left: 0, behavior: 'instant' }); pg._commit(); });
    await settle(app, 300);
    await expectPage(app, 0);
    await expect(app.locator('.tr-pill')).toBeVisible();
  });

  test('아래 이름줄에 다섯 화면 이름이 다 보이고, 지금 화면만 표시돼요', async ({ app }) => {
    await expect(app.locator('.sdots button')).toHaveText(['하루', '채운 시간', '주', '월', '년']);
    await expect(app.locator('.sdots button.on')).toHaveText('하루');
    await goPage(app, 2); // by tapping the name (swiping between pages is checked in 04-swipe; Safari's engine cannot scroll by itself here)
    await expect(app.locator('.sdots button.on')).toHaveText('주');
    await expect(app.locator('.tr-hrs > b')).toHaveText('이번 주');
    // the strip fits on a phone screen
    const box = await app.locator('.sdots').evaluate((e) => [e.scrollWidth, e.clientWidth, e.firstElementChild.getBoundingClientRect().left, e.lastElementChild.getBoundingClientRect().right, innerWidth]);
    expect(box[0], '이름줄이 화면 밖으로 넘치면 안 돼요').toBeLessThanOrEqual(box[1] + 1);
    expect(box[2]).toBeGreaterThanOrEqual(0);
    expect(box[3]).toBeLessThanOrEqual(box[4]);
  });

  test('화면을 다시 그린 직후에도 「하루」 이름 표시가 남아 있어요', async ({ app }) => {
    // on an iPhone a scroll event of the pager that was just replaced can arrive late; it used to clear every name's mark, and 하루 (no scroll of its own) never got it back
    const marks = await app.evaluate(() => {
      const old = document.getElementById('j7pager');
      old._commit && clearTimeout(old._t);
      old.remove();
      old.onscroll();
      return [...document.querySelectorAll('.sdots button')].map((b) => b.classList.contains('on'));
    });
    expect(marks, '「하루」에 표시가 있어야 해요').toEqual([true, false, false, false, false]);
  });

  for (const lang of ['en', 'ja', 'zh', 'es', 'fr']) {
    test(`이름줄과 기간 표시가 ${lang}에서도 화면 안에 들어가요`, async ({ page }) => {
      const errors = await openApp(page, { url: '/index.html?lang=' + lang });
      await goPage(page, 3);
      const month = { en: 'Month', ja: '月', zh: '月', es: 'Mes', fr: 'Mois' }[lang];
      await expect(page.locator('.sdots button.on')).toHaveText(month); // not 「Mon」day
      const fit = await page.evaluate(() => {
        const s = document.querySelector('.sdots'), b = document.querySelector('.tr-hrs > b'), j = document.querySelector('.tr-hrs .tr-run');
        return { strip: s.lastElementChild.getBoundingClientRect().right <= innerWidth && s.firstElementChild.getBoundingClientRect().left >= 0, title: !j || b.getBoundingClientRect().right <= j.getBoundingClientRect().left + 2, hangul: /[가-힣]/.test(document.querySelector('.tr-on-head').innerText + s.innerText) };
      });
      expect(fit).toEqual({ strip: true, title: true, hangul: false });
      await goPage(page, 2);
      expect(await page.evaluate(() => { const b = document.querySelector('.tr-hrs > b'), j = document.querySelector('.tr-hrs .tr-run'); return !j || b.getBoundingClientRect().right <= j.getBoundingClientRect().left + 2; }), '「이번 주」 제목이 젤리와 겹치면 안 돼요').toBe(true);
      expect(errors).toEqual([]);
    });
  }
});

test.describe('광장 빼꼼 젤리', () => {
  test('광장을 끌어서 열면 빼꼼 젤리가 광장 끝에 붙어서 같이 나와요', async ({ app }) => {
    const y = 420;
    await H.pressDown(app, 30, y, 20);
    await H.moveTo(app, 30, y, 190, y, 10, 16);
    await app.waitForTimeout(80);
    const mid = await app.evaluate(() => { const p = document.querySelector('#frpanel .frp').getBoundingClientRect(), t = document.querySelector('#frpanel .frpt').getBoundingClientRect(), o = document.querySelector('#v7in .frtab'); return { edge: p.right, tab: t.left, top: t.top, orig: getComputedStyle(o).visibility }; });
    expect(mid.edge, '광장이 손가락만큼 나와 있어야 해요').toBeGreaterThan(100);
    expect(Math.abs(mid.tab - mid.edge), '빼꼼 젤리가 광장 오른쪽 끝에 붙어 있어야 해요').toBeLessThan(3);
    expect(mid.orig, '원래 자리의 빼꼼 젤리는 숨어야 해요 (둘로 보이면 안 돼요)').toBe('hidden');
    await H.moveTo(app, 190, y, 260, y, 4, 16);
    await H.lift(app, 260, y);
    await app.waitForTimeout(350); await settle(app, 400);
    expect((await state(app)).plaza).toBe(true);
    const open = await app.evaluate(() => { const p = document.querySelector('#frpanel .frp').getBoundingClientRect(), t = document.querySelector('#frpanel .frpt').getBoundingClientRect(); return [p.right, t.left]; });
    expect(Math.abs(open[0] - open[1])).toBeLessThan(3);
    // the jelly on the edge closes 광장 again, and the one on the wall comes back
    await tapAt(app, open[1] + 6, mid.top + 16);
    await app.waitForTimeout(300); await settle(app, 400);
    expect((await state(app)).plaza).toBe(false);
    await expect(app.locator('#v7in .frtab')).toBeVisible();
  });

  test('빼꼼 젤리는 원래 있던 높이 그대로 딸려 나와요', async ({ app }) => {
    const y0 = await app.locator('#v7in .frtab').evaluate((e) => e.getBoundingClientRect().top);
    await tap(app, '#v7in .frtab');
    await app.waitForTimeout(400); await settle(app, 400);
    const y1 = await app.locator('#frpanel .frpt').evaluate((e) => e.getBoundingClientRect().top);
    expect(Math.abs(y1 - y0)).toBeLessThan(2);
  });
});

test.describe('한 번만 나오는 말풍선', () => {
  const fresh = { extra: { tips: {} } };
  test('말풍선은 한 번에 하나만 나오고, 화면을 누르면 사라져서 다시 안 나와요', async ({ page }) => {
    const errors = await openApp(page, fresh);
    await page.clock.runFor(4000); await page.waitForTimeout(100);
    await expect(tip(page)).toHaveCount(1);
    await expect(tip(page)).toHaveText('젤리를 누르면 고칠 수 있어요');
    await page.clock.runFor(700); // a bubble that has only just appeared stays, so it is not closed before it can be read
    await tap(page, '[data-swp].on');
    await page.waitForTimeout(300);
    await expect(tip(page)).toHaveCount(0);
    expect((await saved(page)).tips).toEqual({ jelly: 1 });
    // not straight away: the next one waits
    await page.clock.runFor(8000); await page.waitForTimeout(100);
    await expect(tip(page)).toHaveCount(0);
    await page.clock.runFor(30000); await page.waitForTimeout(100);
    await expect(tip(page)).toHaveText('친구 젤리가 지금 뭐 하는지 보여요');
    expect(errors).toEqual([]);
  });

  test('말풍선이 떠 있어도 버튼은 그대로 눌려요', async ({ page }) => {
    await openApp(page, { extra: { tips: { jelly: 1, plaza: 1, noise: 1 } } });
    await page.clock.runFor(4000); await page.waitForTimeout(100);
    await expect(tip(page)).toHaveText('몇 분마다 물어볼지 바꿔요');
    const box = await tip(page).boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(390);
    await page.clock.runFor(700);
    await tap(page, '[data-train-cycle]');
    await page.waitForTimeout(300);
    expect((await saved(page)).every).toBe(120);
    await expect(tip(page)).toHaveCount(0);
    expect((await saved(page)).tips.unit).toBe(1);
  });

  test('카드나 설정이 열려 있을 때는 말풍선이 안 나와요', async ({ page }) => {
    await openApp(page, fresh);
    await tap(page, '[data-train-ask]');
    await page.clock.runFor(6000); await page.waitForTimeout(100);
    await expect(tip(page)).toHaveCount(0);
  });

  test('다 본 사람에게는 말풍선이 안 나와요', async ({ app }) => {
    await app.clock.runFor(40000); await app.waitForTimeout(100);
    await expect(tip(app)).toHaveCount(0);
  });

  test('설정의 「안내 다시 보기」를 누르면 말풍선이 처음부터 다시 나와요', async ({ app }) => {
    await tap(app, app.locator('.gear').last());
    await tap(app, '[data-tipsagain]');
    await app.clock.runFor(2500); await app.waitForTimeout(100);
    await expect(tip(app)).toHaveText('젤리를 누르면 고칠 수 있어요');
  });

  test('말풍선도 영어로 나와요', async ({ page }) => {
    await openApp(page, { ...fresh, url: '/index.html?lang=en' });
    await page.clock.runFor(4000); await page.waitForTimeout(100);
    await expect(tip(page)).toHaveText('Tap a jelly to change it');
  });
});

test.describe('처음 설치한 사람의 첫 1분', () => {
  test('설정 화면 대신 질문 카드가 먼저 나오고, 답하면 첫 젤리가 쌓여요', async ({ page }) => {
    const errors = await openApp(page, { state: null });
    await page.clock.runFor(1500); await page.waitForTimeout(100);
    await expect(page.locator('#sheet .sheet')).toHaveCount(0);
    await expect(page.locator('#notif .nt.open')).toContainText('지금 뭐 해요?');
    await expect(tip(page)).toHaveText('지금 하는 걸 하나 눌러 보세요');
    await tap(page, page.locator('#notif .nchips button', { hasText: '독서' }));
    await page.clock.runFor(1200); await page.waitForTimeout(100);
    await expect(page.locator('#j7pager .pg:first-child .jar [data-b]').first()).toBeVisible();
    await expect(tip(page)).toHaveText('첫 젤리! 이렇게 하루가 쌓여요');
    // the next tap only moves the guide on: it must not open a jelly underneath
    const e = await H.center(page.locator('#j7pager .pg:first-child .jar [data-e]').first());
    await tapAt(page, e.x, e.y);
    await page.clock.runFor(800); await page.waitForTimeout(100);
    expect((await state(page)).askOpen).toBe(false);
    const sheet = page.locator('#sheet .sheet');
    await expect(sheet).toContainText('언제 자고 일어나요?');
    await expect(sheet.locator('.srow')).toHaveCount(2); // only sleep and wake: the other settings stay in 설정
    await page.waitForTimeout(400);
    await page.selectOption('#bed', '44');
    await tap(page, '[data-ob-next]');
    await expect(sheet).toHaveCount(0);
    const s = await saved(page);
    expect(s.setup).toBe(true);
    expect(s.ob).toBeUndefined();
    expect(s.train.until, '끝나는 시간은 잠드는 시간이에요').toBe(44);
    await expect(page.locator('[data-train-ask]')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('질문 카드를 그냥 닫아도 다음 단계로 넘어가요', async ({ page }) => {
    await openApp(page, { state: null });
    await page.clock.runFor(1500); await page.waitForTimeout(100);
    await tap(page, '#notif [data-nt="close"]');
    await page.waitForTimeout(400);
    await expect(page.locator('#sheet .sheet')).toContainText('언제 자고 일어나요?');
    await expect(tip(page)).toHaveCount(0);
  });

  test('도중에 앱을 닫았다 열어도 하던 단계부터 이어져요', async ({ page }) => {
    await openApp(page, { state: null });
    await page.clock.runFor(1500); await page.waitForTimeout(100);
    await tap(page, '#notif [data-nt="close"]');
    await page.waitForTimeout(400);
    await page.reload();
    await page.waitForSelector('#v7in > *');
    await page.clock.runFor(800); await page.waitForTimeout(100);
    await expect(page.locator('#sheet .sheet')).toContainText('언제 자고 일어나요?');
  });

  test('아이폰 앱: 알림은 이유를 먼저 보여준 뒤, 「알림 켜기」를 눌러야 물어봐요', async ({ page }) => {
    await page.addInitScript(() => { window.__msgs = []; window.webkit = { messageHandlers: { haru: { postMessage: (m) => window.__msgs.push(m) } } }; });
    const errors = await openApp(page, { state: null });
    await page.clock.runFor(1500); await page.waitForTimeout(100);
    await tap(page, page.locator('#notif .nchips button', { hasText: '독서' }));
    await page.clock.runFor(1200); await page.waitForTimeout(100);
    await tapAt(page, 200, 500);
    await page.clock.runFor(800); await page.waitForTimeout(500);
    await tap(page, '[data-ob-next]');
    await page.waitForTimeout(500);
    const sheet = page.locator('#sheet .sheet');
    await expect(sheet).toContainText('가끔 살짝 물어봐도 될까요?');
    await expect(sheet).toContainText('아직 독서 중이에요?');
    const before = await page.evaluate(() => window.__msgs.filter((m) => m.type === 'schedule' && m.on).length);
    expect(before, '「알림 켜기」를 누르기 전에는 휴대폰이 알림을 물으면 안 돼요').toBe(0);
    await tap(page, '[data-ob-done]');
    await page.clock.runFor(800); await page.waitForTimeout(100);
    await expect(sheet).toHaveCount(0);
    const after = await page.evaluate(() => window.__msgs.filter((m) => m.type === 'schedule' && m.on).length);
    expect(after).toBeGreaterThan(0);
    expect((await saved(page)).setup).toBe(true);
    expect(errors).toEqual([]);
  });
});
