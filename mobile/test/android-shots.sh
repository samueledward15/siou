#!/usr/bin/env bash
# بيفتح سيو على جهاز أندرويد وهمي، يلف على الشاشات، ويشغّل التذكير ويتأكد إنه وصل فعلًا
set -e
mkdir -p shots; P=com.sirajcoptic.siou
shot() { sleep 3; adb exec-out screencap -p > "shots/$1.png"; }
# يدوس على زرار بالكلام اللي عليه
tap() {
  for i in 1 2 3 4 5 6 7 8; do
    adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1 || true; adb pull /sdcard/u.xml u.xml >/dev/null 2>&1 || true
    # نافذة «مش بيستجيب» بتاعة الـ launcher في الجهاز الوهمي: اقفلها وكمّل. لو كانت على سيو نفسه يبقى فشل
    if grep -q "سيو isn't responding" u.xml; then echo "سيو علّق"; return 1; fi
    want="$1"; if grep -q "isn&apos;t responding\|isn't responding" u.xml; then want="Wait"; fi
    xy=$(python3 - "$want" <<'PY'
import re,sys,html
s=html.unescape(open('u.xml',encoding='utf8').read())
for m in re.finditer(r'<node [^>]*?>',s):
    n=m.group(0); t=re.search(r' text="([^"]*)"',n); d=re.search(r'content-desc="([^"]*)"',n); b=re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',n)
    if b and sys.argv[1] in ((t and t.group(1) or '').strip(),(d and d.group(1) or '').strip()):
        x0,y0,x1,y1=map(int,b.groups())
        if x1>x0 and y1>y0: print((x0+x1)//2,(y0+y1)//2); break
PY
)
    if [ -n "$xy" ]; then adb shell input tap $xy; echo "tap $want $xy"; if [ "$want" = "$1" ]; then return 0; fi; fi
    sleep 2
  done
  echo "NOT FOUND: $1"; cp u.xml shots/missing.xml; return 1
}
adb root; adb wait-for-device; adb shell settings put global auto_time 0; adb shell settings put global hide_error_dialogs 1; adb shell setprop persist.sys.timezone Africa/Cairo
adb install -r mobile/android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c
adb shell am start -W -n $P/.MainActivity; sleep 8; shot 1-home
tap "حاسس بإيه"; shot 2-feeling
tap "السما"; shot 3-sky
tap "أنا"; shot 4-me
tap "شغّل التذكير"; sleep 3; shot 5-permission
tap "Allow"; shot 6-on
tap "ظبّط الميعاد"; shot 6b-exact-setting; adb shell appops set $P SCHEDULE_EXACT_ALARM allow; adb shell input keyevent BACK; sleep 4; shot 6c-exact-on
adb shell dumpsys alarm | grep -A6 "$P" | head -40 > shots/alarms.txt; grep -q "$P" shots/alarms.txt; grep -A3 "$P" shots/alarms.txt | grep -q "window=0" # بالظبط
# نقفله ونعدّي الميعاد (٨ بالليل) ونستنى الإشعار
adb shell input keyevent HOME
adb shell "date $(date +%m%d)2030$(date +%Y).00" || true; adb shell am broadcast -a android.intent.action.TIME_SET >/dev/null 2>&1 || true
for i in $(seq 1 20); do sleep 6; adb shell dumpsys notification --noredact | grep -A25 "pkg=$P" > shots/notification.txt || true; grep -q "آية النهارده" shots/notification.txt && break; done
adb shell cmd statusbar expand-notifications; shot 7-notification
adb logcat -d > shots/log.txt
grep -q "آية النهارده" shots/notification.txt || { echo "الإشعار ما وصلش"; exit 1; }
if grep -v "injecting safe area" shots/log.txt | grep -E "Capacitor/Console.*(Uncaught|TypeError|ReferenceError)|FATAL EXCEPTION.*$P"; then exit 1; fi
adb shell am force-stop $P
