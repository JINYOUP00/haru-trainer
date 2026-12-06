# 하루젤리 앱스토어 소개 v1.1 (다음 버전 제출용)

상태: 6개 언어 완성 (2026-12-06). 사용자 승인: 한국어 초안 OK, 나머지 언어도 진행.
App Store Connect 입력과 제출은 Mac 스레드에서 사용자 승인 후 진행.

## 파일
언어 폴더: ko, en-US, ja, zh-Hans, es-ES, fr-FR (App Store Connect 언어와 같은 이름)
- <언어>/screenshots/01_wall.png ~ 08_watch.png : 1320x2868 (iPhone 6.9형), 투명 없음
- <언어>/text/ : promotional_text.txt, description.txt, keywords.txt, release_notes.txt, name.txt, subtitle.txt
- <언어>/<언어>-overview.png : 8장 한눈에 보기
- 같은 내용이 저장소 appstore/metadata/<언어>/ 와 appstore/screenshots/6.9in/<언어>/ 에도 있음 (브랜치 claude/project-thread-eyyba2)

## App Store Connect에 넣을 값 (언어마다)
| ASC 칸 | 파일 |
|---|---|
| 프로모션 텍스트 | text/promotional_text.txt |
| 설명 | text/description.txt |
| 키워드 | text/keywords.txt |
| 이 버전의 새로운 기능 | text/release_notes.txt |
| 스크린샷 iPhone 6.9형 | screenshots/01 ~ 08 순서대로 (기존 것은 지우고 교체) |
이름, 부제, 지원 URL, 개인정보 URL은 1.0과 같음 (바꾸지 않음).

## 주의
- 08_watch.png 는 워치 앱이 들어간 빌드를 제출할 때만 올림. 아니면 01~07만.
- 05_cert 의 책상 사진은 그린 그림 (사용자 확인: 그대로 사용).
- 가격, 이용권 문구 없음 (Apple 이용권 승인 전). 이용권이 이 버전에 같이 나가면 설명 끝에 이용권 안내와 이용약관 링크를 추가해야 함.
- 마음 리셋 소리는 효과를 말하지 않음.
- 중국 본토는 판매 제외지만 zh-Hans 문구는 다른 지역용으로 유지.

## 다시 만들기
tools/ (저장소 appstore/screenshot-tools/ 와 같음): 저장소 폴더에서 `python3 -m http.server 8765` 실행 후 `node capture.js <ko|en|ja|zh|es|fr>` (앱 화면), `node compose.js <언어>` (문구 + 틀). 문구는 texts.js.
