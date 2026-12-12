// 응원 메시지, 마무리 한마디, 내일의 젤리, 친구에게 추천하기
const { test, expect, today, empty, partPoint, tap, tapAt, settle, openApp, seedState, seedDays, TODAY } = require('./helpers');

// 식사가 지금까지 9시간 30분: 30분만 더 채우면 10시간
function almostTen() {
  const days = seedDays();
  days['2026-11-19'] = {};
  for (let i = 16; i < 33; i++) days['2026-11-19'][i] = { c: 'life', s: '식사' };
  return days;
}
async function fillOne(page, act) {
  const p = await partPoint(empty(page, 27), 1, 3);
  await tapAt(page, p.x, p.y);
  await tap(page, `.fillsheet [data-s="${act}"]`);
}
const cheer = (page) => page.locator('#cheer');

test.describe('응원 메시지', () => {
  test('예전에 이미 넘긴 기록으로는 응원이 한꺼번에 나오지 않아요', async ({ app }) => {
    await settle(app, 6000);
    await expect(cheer(app)).toHaveCount(0);
    expect(await app.evaluate(() => Object.keys(S.cheer || {}).length), '이미 넘긴 것은 본 것으로 적어 둬요').toBeGreaterThan(0);
  });

  test('한 활동이 10시간을 채우면 응원이 나오고, 누르면 사라져서 다시 안 나와요', async ({ page }) => {
    const errors = await openApp(page, { extra: { days: almostTen() } });
    await settle(page, 3000);
    await expect(cheer(page)).toHaveCount(0);
    await fillOne(page, '식사');
    await settle(page, 2500);
    await expect(cheer(page)).toBeVisible();
    await expect(cheer(page)).toContainText('식사');
    await expect(cheer(page)).toContainText('10시간');
    await settle(page, 600);
    await tap(page, cheer(page));
    await settle(page, 600);
    await expect(cheer(page)).toHaveCount(0);
    await settle(page, 5000);
    await expect(cheer(page), '같은 응원은 한 번만').toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('응원은 가만히 둬도 잠시 뒤에 저절로 사라져요', async ({ page }) => {
    await openApp(page, { extra: { days: almostTen() } });
    await settle(page, 3000);
    await fillOne(page, '식사');
    await settle(page, 2500);
    await expect(cheer(page)).toBeVisible();
    await settle(page, 8000);
    await expect(cheer(page)).toHaveCount(0);
  });

  test('응원이 떠 있어도 아래 버튼은 그대로 눌려요', async ({ page }) => {
    await openApp(page, { extra: { days: almostTen() } });
    await settle(page, 3000);
    await tap(page, '[data-train-ask]');
    await tap(page, '#notif .nchips [data-ns="식사"]');
    await settle(page, 4000);
    await expect(cheer(page)).toBeVisible();
    const btn = page.locator('[data-train-cycle]');
    const before = await btn.innerText();
    await tap(page, btn);
    expect(await btn.innerText()).not.toBe(before);
  });

  test('사흘째 이어서 기록하면 「3일 연속」 응원이 나와요', async ({ page }) => {
    const all = seedDays();
    const days = { '2026-12-04': all['2026-12-04'], '2026-12-05': all['2026-12-05'], [TODAY]: {} };
    await openApp(page, { extra: { days } });
    await settle(page, 3000);
    await expect(cheer(page)).toHaveCount(0);
    await tap(page, '[data-train-ask]');
    await tap(page, '#notif .nchips [data-ns="독서"]');
    await settle(page, 4000);
    await expect(cheer(page)).toBeVisible();
    await expect(cheer(page)).toContainText('3일 연속');
  });

  test('SNS 시간으로는 응원하지 않아요', async ({ page }) => {
    const days = seedDays();
    days['2026-11-19'] = {};
    for (let i = 16; i < 95 - 60; i++) days['2026-11-19'][i] = { c: 'fun', s: 'SNS' }; // SNS 10h (seed) + 9.5h
    await openApp(page, { extra: { days, cheer: {} } });
    await settle(page, 3000);
    const key = await page.evaluate(() => Object.keys(S.cheer).filter((k) => /SNS/.test(k)));
    expect(key).toEqual([]);
  });

  test('응원도 영어로 나와요', async ({ page }) => {
    await openApp(page, { extra: { days: almostTen() }, url: '/index.html?lang=en' });
    await settle(page, 3000);
    await fillOne(page, '식사');
    await settle(page, 2500);
    await expect(cheer(page)).toContainText('Meal');
    await expect(cheer(page)).toContainText('10 h');
    expect(await cheer(page).innerText(), '한글이 남아 있으면 안 돼요').not.toMatch(/[가-힣]/);
  });
});

test.describe('내일의 젤리', () => {
  test('마무리 화면에서 하나 고르면 표시되고, 다시 누르면 풀려요', async ({ app }) => {
    await tap(app, '[data-train-end]');
    const chip = app.locator('[data-aim="grow|독서"]');
    await expect(chip).toBeVisible();
    await tap(app, chip);
    await expect(chip).toHaveClass(/\bon\b/);
    expect(await app.evaluate(() => S.aimNext && S.aimNext.s)).toBe('독서');
    await tap(app, chip);
    await expect(chip).not.toHaveClass(/\bon\b/);
    expect(await app.evaluate(() => S.aimNext || null)).toBeNull();
    await expect(app.locator('[data-train-save]'), '마무리 화면은 그대로').toBeVisible();
  });

  test('고르지 않아도 그대로 저장할 수 있어요', async ({ app }) => {
    await tap(app, '[data-train-end]');
    await tap(app, '[data-train-save]');
    await expect(app.locator('[data-train-on]')).toBeVisible();
    await expect(app.locator('.tr-aiml')).toHaveCount(0);
  });

  test('고른 젤리는 시작 화면에 보이고, 켜고 나서 채우면 응원이 나와요', async ({ app }) => {
    await tap(app, '[data-train-end]');
    await tap(app, '[data-aim="grow|독서"]');
    await tap(app, '[data-train-save]');
    await expect(app.locator('.tr-aiml')).toContainText('독서');
    await tap(app, '[data-train-on]');
    await settle(app, 1500);
    expect(await app.evaluate(() => S.aim && S.aim.s)).toBe('독서');
    // the question card opens after 켜기: answer it with the picked activity
    await tap(app, '#notif .nchips [data-ns="독서"]');
    await settle(app, 4000);
    await expect(cheer(app)).toBeVisible();
    await expect(cheer(app)).toContainText('오늘의 젤리');
    await expect(cheer(app)).toContainText('독서');
    // and the day's summary says so
    await tap(app, cheer(app));
    await settle(app, 600);
    await tap(app, '[data-train-end]');
    await expect(app.locator('.tr-note')).toContainText('고른 젤리');
  });

  test('평소보다 많이 한 날은 마무리 한마디가 그 얘기를 해요', async ({ page }) => {
    const days = seedDays();
    for (let i = 27; i < 30; i++) days[TODAY][i] = { c: 'health', s: '운동' }; // 운동 3h today, none on the five days before
    await openApp(page, { extra: { days } });
    await tap(page, '[data-train-end]');
    await expect(page.locator('.tr-note')).toContainText('평소보다 「운동」을 2.5시간 더 했어요');
  });

  for (const theme of ['D', undefined]) test(`오늘 마무리 큰 제목이 두 줄이 돼도 글씨가 겹치지 않고, 한마디 속 시간은 줄이 바뀌어도 쪼개지지 않아요 (${theme ? '낙서' : '기본'})`, async ({ page }) => {
    {
      await openApp(page, { extra: theme ? { theme } : {} });
      await tap(page, '[data-train-end]');
      const r = await page.evaluate(() => {
        const h = document.querySelector('.tr-sum .tr-h1');
        h.style.maxWidth = '200px'; // narrow enough that the title takes two lines or more
        const rg = document.createRange(); rg.selectNodeContents(h);
        const rs = [...rg.getClientRects()].filter((x) => x.width > 0);
        const tops = [...new Set(rs.map((x) => Math.round(x.top)))].sort((a, b) => a - b);
        const tall = Math.max(...rs.map((x) => x.height));
        // the coach line: squeeze it through many widths and see that no time is ever split over two lines
        const p = document.querySelector('.tr-note p'), split = [];
        const times = [];
        const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) { const re = /\d+:\u2060?\d\d/g; let m; while ((m = re.exec(n.nodeValue))) times.push([n, m.index, m.index + m[0].length, m[0]]); }
        for (let wd = 40; wd <= 300; wd += 3) {
          p.style.width = wd + 'px';
          for (const [node, a, b, tx] of times) {
            const g = document.createRange(); g.setStart(node, a); g.setEnd(node, b);
            const ys = new Set([...g.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top)));
            if (ys.size > 1) split.push(tx.replace('\u2060', '') + ' @' + wd);
          }
        }
        return { fs: parseFloat(getComputedStyle(h).fontSize), lines: tops.length, step: tops.length > 1 ? tops[1] - tops[0] : 0, tall, times: times.length, split };
      });
      expect(r.lines, '제목이 두 줄 이상이어야 점검할 수 있어요').toBeGreaterThan(1);
      expect(r.step + 1, `제목 줄 간격(${r.step})이 글씨 높이(${r.tall})보다 좁아서 두 줄이 겹쳐요 (${theme || '기본'})`).toBeGreaterThanOrEqual(r.tall);
      // the handwriting font (Gaegu) is not loaded in this check; on a phone it is drawn 47px tall at 32px, so the lines need 1.47 times the size
      if (theme === 'D') expect(r.step + 1, `낙서 글씨는 크기의 1.47배 높이로 그려지는데 줄 간격이 ${r.step}px뿐이라 두 줄이 겹쳐요`).toBeGreaterThanOrEqual(r.fs * 1.47);
      expect(r.times, '한마디에 시간이 있어야 점검할 수 있어요').toBeGreaterThan(0);
      expect(r.split, '시간이 두 줄로 쪼개졌어요').toEqual([]);
    }
  });

  test('마무리 한마디도 영어로 나와요', async ({ page }) => {
    const days = seedDays();
    for (let i = 27; i < 30; i++) days[TODAY][i] = { c: 'health', s: '운동' };
    await openApp(page, { extra: { days }, url: '/index.html?lang=en' });
    await tap(page, '[data-train-end]');
    await expect(page.locator('.tr-note')).toContainText('2.5 h more Exercise than usual');
    expect(await page.locator('.tr-aim').innerText(), '한글이 남아 있으면 안 돼요').not.toMatch(/[가-힣]/);
  });
});

test('7일째 선물 카드는 지난번보다 늘어난 활동을 한 줄로 알려줘요', async ({ page }) => {
  // 14 logged days: the first seven without 독서, the last seven with 2 hours of it a day
  const days = {};
  for (let d = 0; d < 14; d++) {
    const key = `2026-11-${String(10 + d).padStart(2, '0')}`;
    days[key] = {};
    for (let i = 18; i < 28; i++) days[key][i] = { c: 'work', s: '업무' };
    if (d >= 7) for (let i = 30; i < 34; i++) days[key][i] = { c: 'grow', s: '독서' };
  }
  await openApp(page, { extra: { days, gifts: { 7: 1 }, train: null } });
  await settle(page, 6000);
  await tap(page, '[data-gift-open]');
  await settle(page, 3000);
  await expect(page.locator('.g-up')).toContainText('지난번보다 「독서」가 14시간 늘었어요');
});

test('설정의 「친구에게 추천하기」를 누르면 휴대폰의 공유 창으로 앱 주소를 보내요', async ({ app }) => {
  await app.evaluate(() => { window.__shared = null; navigator.share = (o) => { window.__shared = o; return Promise.resolve(); }; });
  await tap(app, '.gear[data-set]');
  await tap(app, '[data-reco]');
  await settle(app, 300);
  const o = await app.evaluate(() => window.__shared);
  expect(o && o.url).toContain('apps.apple.com');
  expect(o.text).toContain('하루젤리');
  await expect(app.locator('[data-tipsagain]'), '옆의 「안내 다시 보기」도 그대로 있어요').toBeVisible();
});
