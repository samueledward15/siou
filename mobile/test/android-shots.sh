#!/usr/bin/env bash
# بيفتح سيو على جهاز أندرويد وهمي وياخد صور ويتأكد إنه ما وقعش
set -e
mkdir -p shots
adb install -r mobile/android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n com.sirajcoptic.siou/.MainActivity
for i in 1 2 3; do sleep 8; adb exec-out screencap -p > shots/android-$i.png; done
adb logcat -d > shots/log.txt
adb shell pidof com.sirajcoptic.siou
! grep -E "Capacitor/Console.*(Uncaught|TypeError|ReferenceError)|FATAL EXCEPTION" shots/log.txt
