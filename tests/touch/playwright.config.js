// 하루젤리 touch checks. Run:  npx playwright test -c tests/touch
const { devices } = require('playwright/test');
const { defaultBrowserType, ...iphone } = devices['iPhone 13'];
module.exports = {
  testDir: __dirname,
  testMatch: /.*\.spec\.js/,
  outputDir: 'test-results',
  timeout: 30000,
  expect: { timeout: 4000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 1, // a check that fails once and passes on the second try is reported as 가끔 생기는 문제, not as a stop
  reporter: [['list'], [require.resolve('./report.js')]],
  use: {
    ...iphone, // phone-sized screen with a touch screen
    browserName: 'chromium',
    locale: 'ko-KR',
    timezoneId: 'Asia/Seoul',
    screenshot: 'only-on-failure',
    trace: 'off',
    // never make sound on the computer that runs the checks
    launchOptions: { args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] },
  },
};
