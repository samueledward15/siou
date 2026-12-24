# سيو على أندرويد وآيفون

نفس كود سيو (`app-src/app.src.js`) جوه تطبيق Capacitor 8. كل الملفات والخطوط والصور جوه التطبيق، وبيشتغل من غير نت.

| الحاجة | القيمة |
|---|---|
| App ID (أندرويد وآيفون) | `com.sirajcoptic.siou` (مابيتغيرش بعد أول رفع) |
| النسخة | 1.0.0 (1) |
| أندرويد | minSdk 24 (أندرويد ٧)، targetSdk 36 |
| آيفون | iOS 15 وأحدث، آيفون بس، Xcode 26 |

## البناء
```bash
python3 build.py                 # من فولدر الريبو
cd mobile && npm ci && npm test && npm run sync
```
- **أندرويد:** `cd android && ./gradlew bundleRelease` ← `app/build/outputs/bundle/release/app-release.aab`. التوقيع محتاج فولدر `mobile/keys` (مش في الريبو).
- **آيفون (Mac):** افتح `ios/App/App.xcodeproj` في Xcode، اختار الـ Team من Signing & Capabilities، وبعدين Product ← Archive ← Distribute App.
- قبل كل رفع زوّد `versionCode` في `android/app/build.gradle` و`CURRENT_PROJECT_VERSION` في مشروع Xcode.

## شهر جديد من غير تحديث من الستور
`build.py` بيطلّع `content/v1.json` (القطمارس والآيات والسنكسار). لما ينزل على الموقع، التطبيق بيحمّله في الخلفية ويظهر من الفتحة اللي بعدها. داتا بس، من غير كود.

## الفرق عن الويب
`src/native.js` (على الويب `NATIVE` = null ومفيش حاجة بتتغير):
- التذكيرات بتتجدول على الموبايل (`src/reminders.js`)، من غير سيرفر. على أندرويد ١٤ وأحدث، الميعاد بالظبط محتاج إذن «Alarms & reminders» (زرار في «أنا»)، ومن غيره التذكير ممكن يتأخر.
- التسميع بمحرك الكلام بتاع الموبايل، والمشاركة بقايمة الموبايل.
- نسخة احتياطية من النجوم في تخزين التطبيق.
