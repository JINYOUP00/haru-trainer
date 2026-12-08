# 선물 링크 페이지 (gift link site)

A tiny Netlify site that gives gift links a friendly address and a preview with the 하루젤리 icon.

- `https://<site>/g/ABCD2345` shows the gift and sends the phone to the right store (iPhone: App Store, Android: Play Store).
- `/api/*` is passed on to the backend site, so the page can look the gift up.
- Before deploying, replace `__HOST__` in `g.html` with the site's address (the preview image needs a full address).
- When the Android app is on Play, set `PLAY_READY = true` in `g.html`.

The app's gift link is `gpLink` in `index.html`.
