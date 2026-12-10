// 하루젤리 매일 아침 실제 앱 점검. Run:  npx playwright test -c tests/live
const { devices } = require('playwright/test');
const { defaultBrowserType, ...iphone } = devices['iPhone 13'];
module.exports = {
  testDir: __dirname,
  testMatch: /.*\.spec\.js/,
  outputDir: 'test-results',
  timeout: 90000, // the real server can take a while to wake up
  expect: { timeout: 20000 },
  workers: 1,
  retries: 1,
  reporter: [['list'], [require.resolve('./report.js')]],
  use: {
    ...iphone,
    browserName: 'chromium',
    locale: 'ko-KR',
    timezoneId: 'Asia/Seoul',
    screenshot: 'only-on-failure',
    trace: 'off',
    serviceWorkers: 'block', // always the page as it is served now, never a remembered copy
    launchOptions: { args: ['--mute-audio'] },
  },
};
