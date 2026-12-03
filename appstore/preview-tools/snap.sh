#!/bin/zsh
# snap.sh LANG NAME  -> ~/work/shots/LANG/NAME.png (full res)
mkdir -p ~/work/shots/$1; sleep ${3:-1.8}; xcrun simctl io booted screenshot --type=png ~/work/shots/$1/$2.png >/dev/null 2>&1
