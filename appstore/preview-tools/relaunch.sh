#!/bin/zsh
# usage: relaunch.sh [lang] [fresh]
BID=io.github.jinyoup00.harujelly
L=${1:-ko}
xcrun simctl terminate booted $BID 2>/dev/null
if [[ "$2" == fresh ]]; then xcrun simctl uninstall booted $BID; xcrun simctl install booted ~/work/dd/Build/Products/Debug-iphonesimulator/HaruJelly.app; fi
xcrun simctl status_bar booted override --time "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" --batteryState discharging --batteryLevel 100 --wifiBars 3 --cellularMode active --cellularBars 4 --operatorName ''
case $L in ko) LOC=ko_KR;; en) LOC=en_US;; ja) LOC=ja_JP;; zh-Hans) LOC=zh_CN;; es) LOC=es_ES;; fr) LOC=fr_FR;; esac
SIMCTL_CHILD_HARU_URL=${HARU_URL:-} SIMCTL_CHILD_HARU_SEED=${SEED:-$HOME/work/seed.js} xcrun simctl launch booted $BID -AppleLanguages "($L)" -AppleLocale "$LOC" >/dev/null
