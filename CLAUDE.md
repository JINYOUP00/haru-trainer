# 하루젤리 (haru-trainer)

Web app in `index.html` (+ `i18n.js`, `sw.js`), wrapped by the iOS app in `ios/`. The live app is served by GitHub Pages from the `gh-pages` branch.

## Before every deploy: run the touch check

```
tests/touch/run.sh
```

It taps, long-presses and swipes through the app on a phone-sized touch screen (about 30 seconds, no sound) and ends with a short Korean report.

- Run it after your last change to `index.html`, `i18n.js` or `sw.js`, and after rebasing onto `main`, before you push to `main` or `gh-pages`.
- If anything fails, do not deploy. Fix it, or tell the person what failed (the report text is in `tests/touch/test-results/report.md`, with screenshots next to it).
- If you changed how a touch works on purpose, update the matching check in `tests/touch/` in the same commit. Do not skip or delete a check to get a pass.
- If you add touch behaviour or fix a touch bug, add a check for it.

## Deploying

Push to `main` (the person's approval is needed). The GitHub Action 「손가락 동작 점검」 runs the same check and, only when it passes, moves `gh-pages` to that commit, which is what makes the change live. If the check fails there, the live app stays as it was. Do not push to `gh-pages` yourself unless the Action is unavailable and the check passed locally.

The Action also runs the same checks in Safari's engine (job 「사파리 방식 점검」, WebKit is not installed in cloud sessions, so read that job's result after pushing your branch); the deploy waits for both. Every morning at about 06:17 KST the Action 「실제 앱 아침 점검」 (`tests/live`) walks the live app and the real server.

Details of the checks: `tests/touch/README.md`.
