# 하루젤리 배포 전 손가락 동작 점검

Why: 손으로 눌러 보며 찾기 어려운 터치 오류(카드가 열리자마자 닫힘, 옆으로 넘기다 하루로 튕김 등)가 실제 앱에 나가지 않게, 배포 전에 자동으로 눌러 보고 이상하면 멈춥니다.

Out of scope: 앱 코드를 고치지 않습니다(찾은 문제는 보고만). iOS 앱 껍데기(알림, 워치, 결제)와 서버(광장 친구, 푸시)는 보지 않습니다. 화면이 예쁜지도 보지 않습니다.

## 돌리는 법

```
tests/touch/run.sh                 # 전부 (30초쯤)
tests/touch/run.sh 04-swipe        # 한 묶음만
APP_ROOT=/다른/폴더 tests/touch/run.sh   # 다른 폴더에 있는 앱을 점검
```

끝에 한글로 결과가 나오고 `tests/touch/test-results/report.md` 에도 남습니다. 실패하면 그때의 화면 그림이 같은 폴더에 저장됩니다.

## 무엇을 보나

| 파일 | 내용 |
| --- | --- |
| `01-jelly-tap` | 채운 젤리 → 고치는 카드가 열리고 그대로 있음. 빈 젤리 → 「빈젤리」 카드, 30분 칸 고르기, 다른 빈 젤리를 누르면 닫힘 |
| `02-status` | 「지금 뭐 해요?」 답이 지금 시간 칸에 들어감(가장 오래된 빈칸이 아님) |
| `03-long-press` | 길게 누르면 다른 젤리만 흐려짐, 끌어서 30분 칸 여러 개 고르기 |
| `04-swipe` | 하루 → 채운 시간 → 주 → 달 → 년 (빈 젤리 위에서 시작해도), 광장이 손가락을 따라오고 닫힘 |
| `05-records` | 주/달/년에서 눌러 막대 그래프, 밀어서 날짜 바꾸기, 아래로 끌어 닫기, 위쪽 기간 이름을 옆으로 밀어 지난 주·달·해 보기 |
| `06-buttons` | 아래 줄 버튼(마음 리셋 포함), 설정, 메모, 처음 시작 |
| `07-gift` | 이용권 선물하기 창 (한 번 결제, 구독 말 없음) |
| `09-boundary` | 색이 다른 젤리 사이를 꾹 누르고 밀면 경계가 5분씩 움직이고 시간 말풍선이 뜸, 채운 젤리와 빈 젤리 사이도 됨, 옆 젤리는 5분 이상 남음, 짧게 누르면 그대로 |
| `10-friends` | 광장: 친구 요청·수락·삭제·닉네임·초대 링크, 앱을 켜자마자 열어도 친구가 보임 |
| `12-slow-server` | 서버가 늦게 대답하거나 대답이 없을 때 광장과 선물이 헷갈리게 굴지 않음 (두 번 눌러도 한 번만 보냄) |
| `13-guide` | 주·월·년 화면의 기간 표시와 아래 이름줄, 광장 빼꼼 젤리가 광장에 붙어 나오는지, 한 번만 나오는 말풍선, 처음 설치한 사람의 첫 1분 (질문 카드 → 첫 젤리 → 잠자는 시간 → 알림) |
| `14-cheer` | 응원 메시지 (활동 10시간, 3일 연속, 오늘의 젤리; 예전 기록으로는 안 나옴, SNS는 응원 안 함), 마무리 한마디, 내일의 젤리 고르기, 7일째 선물의 「지난번보다」 한 줄, 설정의 「친구에게 추천하기」 |

## How it works (for whoever edits these)

- Playwright, Chromium with an iPhone-sized touch screen. Gestures are sent as real touch input (`Input.dispatchTouchEvent`), so the browser itself produces the pointer events, clicks and native scroll-snap swipes, as on a phone. It is not Safari: an iPhone-only quirk can still slip through, so new touch behaviour still deserves one look on a real phone.
- The clock is fixed at Sunday 2026-12-06 15:10 KST and the day is seeded in `helpers.js` (`seedState`). The app's timers move only when a helper calls `settle()`; CSS animations and native scrolling run in real time.
- No sound is ever played: the browser is muted and the audio objects are stubbed; the test only checks that sound was asked for. Calls to the backend are blocked.
- When app behaviour changes on purpose, change the matching check in the same commit. Never delete or skip a check just to get a pass.
- New touch behaviour or a fixed touch bug → add a check for it here.

## 사파리 방식 점검, 매일 아침 실제 앱 점검

- **사파리 방식 (WebKit)**: 같은 점검을 아이폰 사파리 엔진으로 한 번 더 돌려요. GitHub 에서 `사파리 방식 점검` 으로 돌고, 이것도 통과해야 실제 앱으로 나가요. 직접 돌리려면 `ENGINE=safari tests/touch/run.sh` (먼저 `npx playwright install webkit`).
  WebKit takes no raw touch input, so `helpers.js` makes the touch and pointer events inside the page there. The browser then does not scroll by itself, so checks that need that carry `{ tag: '@native-scroll' }` and run in Chrome's engine only. Server stand-ins answer at the app's own address in this run (WebKit refuses a stand-in answer from another site).
- **매일 아침 실제 앱 점검** (`tests/live`, GitHub 의 `실제 앱 아침 점검`, 매일 한국 시간 아침 6시 17분쯤): 실제 앱을 열어 보고, 마지막으로 올린 내용과 같은지 보고, 광장·선물·알림 서버가 대답하는지 보고, 시험용 아이디 두 개(`zz…`)로 친구 요청 → 수락 → 삭제까지 해 본 뒤 아이디를 지워요. 앱은 고치지 않아요.
- A stand-in server that the app calls in its first second must be registered with `openApp(page, { before })`, not after `openApp`.
