#!/bin/zsh
# rec.sh start NAME | rec.sh stop
cd ~/work/raw
if [[ $1 == start ]]; then rm -f $2.mov; (nohup xcrun simctl io booted recordVideo --codec=h264 --force $2.mov > rec.log 2>&1 & echo $! > rec.pid); sleep 2; cat rec.log
else kill -INT $(cat rec.pid); sleep 2; fi
