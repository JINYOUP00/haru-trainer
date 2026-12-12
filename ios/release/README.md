# 앱스토어용 빌드 올리기

유료 계정(팀 SUL56J78CZ)의 배포용 인증서(Apple Distribution)와 프로필 「HaruJelly AppStore」, 「HaruJellyNotify AppStore」가 이 Mac에 설치되어 있어야 해요.

```bash
cd ios
xcodebuild -project HaruJelly.xcodeproj -scheme HaruJelly -configuration Release -destination 'generic/platform=iOS' -archivePath ../build/HaruJelly.xcarchive -xcconfig release/release.xcconfig archive
xcodebuild -exportArchive -archivePath ../build/HaruJelly.xcarchive -exportOptionsPlist release/ExportOptions.plist -exportPath ../build/export -allowProvisioningUpdates
```

새 빌드를 올릴 때는 `CURRENT_PROJECT_VERSION`(빌드 번호)을 1씩 올려 주세요.
