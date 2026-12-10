#!/usr/bin/env bash
# 하루젤리 배포 전 점검. 저장소 어디서든:  tests/touch/run.sh
# 통과하면 0, 하나라도 이상하면 0이 아닌 값으로 끝나요 (그러면 배포하지 마세요).
# ENGINE=safari tests/touch/run.sh  → 아이폰 사파리 방식으로 (브라우저가 따로 깔려 있어야 해요: npx playwright install webkit)
set -euo pipefail
cd "$(dirname "$0")"
if command -v playwright >/dev/null 2>&1 && node -e "require('playwright/test')" >/dev/null 2>&1; then
  exec playwright test -c . --project="${ENGINE:-chromium}" "$@"          # Claude cloud sessions: Playwright and its browser are already installed
fi
if [ ! -d node_modules/playwright ]; then
  npm install --no-audit --no-fund
  npx playwright install chromium
fi
exec npx playwright test -c . --project="${ENGINE:-chromium}" "$@"
