// أيقونات وشاشة بداية أندرويد وآيفون، من لوجو سراج الفيكتور نفسه (app-src/parts.json)
import sharp from 'sharp';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const { lamp } = JSON.parse(readFileSync(new URL('../app-src/parts.json', import.meta.url), 'utf8'));
const RES = new URL('./android/app/src/main/res/', import.meta.url).pathname, IOS = new URL('./ios/App/App/Assets.xcassets/', import.meta.url).pathname;
const STAR = 'M0 -1 L0.29 -0.4 L0.95 -0.31 L0.47 0.15 L0.59 0.81 L0 0.5 L-0.59 0.81 L-0.47 0.15 L-0.95 -0.31 L-0.29 -0.4 Z';
const LAPIS = '#1f3a75', NIGHT = '#121726';
// القرص الدهبي حوالين السراج، بنفس نسب أيقونة الموقع
const disc = (size, scale) => { const k = size * scale / 120, o = (size - 120 * k) / 2; return `<g transform="translate(${o} ${o}) scale(${k})"><circle cx="60" cy="60" r="58" fill="${LAPIS}" stroke="#d4952a" stroke-width="2.4"/>${lamp}</g>`; };
const svg = (s, inner, bg) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">${bg ? `<rect width="${s}" height="${s}" fill="${bg}"/>` : ''}${inner}</svg>`);
const star = (s, r, fill, extra = '') => `<path transform="translate(${s / 2} ${s / 2}) scale(${r})" d="${STAR}" fill="${fill}" ${extra}/>`;
const png = (buf, f, flat) => { const i = sharp(buf); return (flat ? i.flatten({ background: flat }).removeAlpha() : i).png().toFile(f); };

for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const s = 48 * k, f = 108 * k;
  await png(svg(s, disc(s, 0.86), LAPIS), `${RES}mipmap-${d}/ic_launcher.png`);
  await png(svg(s, disc(s, 0.98)), `${RES}mipmap-${d}/ic_launcher_round.png`);
  await png(svg(f, disc(f, 0.58)), `${RES}mipmap-${d}/ic_launcher_foreground.png`);
}
const vector = (w, vp, body) => `<?xml version="1.0" encoding="utf-8"?>\n<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="${w}dp" android:height="${w}dp" android:viewportWidth="${vp}" android:viewportHeight="${vp}">\n${body}\n</vector>\n`;
const path = (r, c, attrs) => `  <group android:translateX="${c}" android:translateY="${c}" android:scaleX="${r}" android:scaleY="${r}"><path android:pathData="${STAR}" ${attrs}/></group>`;
writeFileSync(`${RES}drawable/ic_stat_siou.xml`, vector(24, 24, path(10.5, 12, 'android:fillColor="#FFFFFFFF"')));
// أندرويد ١٢+: النجمة في نص شاشة البداية، نفس نجمة الانترو
writeFileSync(`${RES}drawable/splash_star.xml`, vector(288, 288, path(44, 144, 'android:fillColor="#D4952A" android:strokeColor="#2B1D14" android:strokeWidth="0.08" android:strokeLineJoin="round"')));
writeFileSync(`${RES}drawable/ic_launcher_mono.xml`, vector(108, 108, path(25, 54, 'android:fillColor="#FFFFFFFF"')));
writeFileSync(`${RES}values/ic_launcher_background.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${LAPIS.toUpperCase()}</color>\n    <color name="siou_night">${NIGHT}</color>\n</resources>\n`);
for (const n of ['ic_launcher', 'ic_launcher_round']) writeFileSync(`${RES}mipmap-anydpi-v26/${n}.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@color/ic_launcher_background"/>\n    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n    <monochrome android:drawable="@drawable/ic_launcher_mono"/>\n</adaptive-icon>\n`);
for (const d of readdirSync(RES)) if (/^drawable-(land|port)/.test(d) || d === 'drawable-v24') rmSync(RES + d, { recursive: true });
for (const f of ['splash.png', 'ic_launcher_background.xml']) rmSync(`${RES}drawable/${f}`, { force: true });

await png(svg(1024, disc(1024, 0.86), LAPIS), `${IOS}AppIcon.appiconset/AppIcon-512@2x.png`, LAPIS);
for (const x of ['', '-1', '-2']) await png(svg(2732, star(2732, 120, '#d4952a', 'stroke="#2b1d14" stroke-width=".08" stroke-linejoin="round"'), NIGHT), `${IOS}Splash.imageset/splash-2732x2732${x}.png`, NIGHT);
mkdirSync(new URL('./store/', import.meta.url), { recursive: true });
await png(svg(512, disc(512, 0.86), LAPIS), new URL('./store/play-icon-512.png', import.meta.url).pathname);
