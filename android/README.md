# 하루젤리 안드로이드 앱

GitHub Pages의 하루젤리 화면을 그대로 띄우는 안드로이드 앱이에요. 아이폰 앱(`ios/`)과 같은 방식으로, 앱이 직접 알림을 예약하고 알림의 버튼으로 앱을 열지 않고 답할 수 있어요.

## 들어 있는 것
- 화면: `https://jinyoup00.github.io/haru-trainer/` (웹 화면이 바뀌면 앱도 바로 바뀌어요)
- 알림: 묻는 간격·끝나는 시간·잠자는 시간을 따라 「아직 OO 중이에요?」를 보내요. 버튼은 안드로이드 제한으로 3개: 「네, 계속 OO」, 가장 자주 하는 다른 활동, 「다른 거 해요」.
- 알림에서 누른 답은 보관해 뒀다가 앱을 열면 그 시간 칸에 채워요.
- 길게 누를 때 진동, 6개 언어 알림 문구, 휴대폰을 껐다 켜도 알림 이어가기.

## 아직 없는 것
- 이용권 결제 (구글 플레이 결제), 화면을 꺼도 이어지는 집중 소리, 인증 사진 공유.

## 만드는 법
GitHub Action 「안드로이드 앱 만들기」가 `android/`가 바뀔 때마다 만들어요. 실행 페이지의 Artifacts에서 시험용 `apk`와 플레이용 `aab`를 받을 수 있어요. 직접 만들려면 Android Studio로 `android/` 폴더를 열거나 `./gradlew assembleDebug`.

## How it talks to the web screen
The web screen posts to `window.webkit.messageHandlers.haru` as in the iOS app. `MainActivity` injects a small script that forwards each message to `HaruAndroid.post(json)`; `Notifier` keeps the plan and the answer queue in SharedPreferences and chains one `AlarmManager` alarm per asking time.
