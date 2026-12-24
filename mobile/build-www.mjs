// بيجهّز mobile/www من ملفات سيو نفسها (index.html وapp.js وengine.js). شغّل python3 build.py الأول.
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..'), www = join(here, 'www');
const read = (f) => readFileSync(join(root, f), 'utf8');
const swap = (s, a, b, all) => { if (!s.includes(a)) throw new Error('مش لاقي: ' + a.slice(0, 70)); return all ? s.replaceAll(a, b) : s.replace(a, b); };
const cut = (s, re) => { if (!re.test(s)) throw new Error('مش لاقي: ' + re); return s.replace(re, ''); };

rmSync(www, { recursive: true, force: true }); mkdirSync(join(www, 'fonts'), { recursive: true });
cpSync(join(root, 'img'), join(www, 'img'), { recursive: true, filter: (f) => !/[\\/]splash/.test(f) });
for (const f of ['app.js', 'agpeya.json']) cpSync(join(root, f), join(www, f));
cpSync(join(here, 'src/start.js'), join(www, 'start.js'));

// الخطوط جوه التطبيق: نفس الخطوط والأوزان اللي على الموقع
const UNICODE = JSON.parse(readFileSync(join(here, 'node_modules/@fontsource/amiri/unicode.json'), 'utf8'));
let css = '';
for (const [pkg, name, weights, subsets] of [
  ['amiri', 'Amiri', [400, 700], ['arabic', 'latin']], ['ibm-plex-sans-arabic', 'IBM Plex Sans Arabic', [400, 500, 600, 700], ['arabic', 'latin']],
  ['reem-kufi', 'Reem Kufi', [500, 600, 700], ['arabic', 'latin']], ['marcellus', 'Marcellus', [400], ['latin']]]) {
  const ranges = JSON.parse(readFileSync(join(here, `node_modules/@fontsource/${pkg}/unicode.json`), 'utf8'));
  for (const w of weights) for (const sub of subsets) {
    const f = `${pkg}-${sub}-${w}-normal.woff2`;
    cpSync(join(here, `node_modules/@fontsource/${pkg}/files/${f}`), join(www, 'fonts', f));
    css += `@font-face{font-family:'${name}';font-weight:${w};font-style:normal;font-display:block;src:url(fonts/${f}) format('woff2');unicode-range:${ranges[sub] || UNICODE[sub]}}\n`;
  }
}

// المحرك + باب لإضافة شهور جديدة
writeFileSync(join(www, 'engine.js'), swap(read('engine.js'), 'g.SiouEngine = {', 'g.SiouEngine = { addMonths: (o) => { Object.assign(ANNUAL, o); },'));

let h = read('index.html');
h = cut(h, /<link rel="manifest"[^>]*>\n/); h = cut(h, /(<link rel="apple-touch-startup-image"[^>]*>\n)+/); h = cut(h, /(<meta (property|name)="(og|twitter):[^>]*>\n)+/);
h = cut(h, /<link rel="preconnect"[^>]*>\n<link rel="preconnect"[^>]*>\n<link rel="stylesheet"[^>]*>\n<noscript>.*?<\/noscript>\n/);
h = h.replace(/<link rel="(icon|apple-touch-icon)"[^>]*>\n/g, '');
h = h.replace(/env\(safe-area-inset-(top|bottom|left|right),0px\)/g, 'var(--safe-area-inset-$1,env(safe-area-inset-$1,0px))');
h = swap(h, '<style>', `<style>\n${css}`);
h = swap(h, '</style>', 'html{overscroll-behavior:none;-webkit-text-size-adjust:100%;text-size-adjust:100%}\nbody{-webkit-touch-callout:none}\nhtml.strip body::before{content:"";position:fixed;top:0;left:0;right:0;height:var(--safe-area-inset-top,env(safe-area-inset-top,0px));background:var(--strip);z-index:25}\nbutton,.nav,.hdr,img{-webkit-user-select:none;user-select:none}\n</style>');
h = swap(h, '<script src="engine.js"></script>\n<script src="app.js"></script>\n<script>if(window.siouIntroDone)siouIntroDone();</script>', '<script src="native.js"></script>\n<script src="start.js"></script>');
h = cut(h, /<script>if\("serviceWorker" in navigator\).*?<\/script>\n?/);
if (/googleapis|gstatic|sw\.js/.test(h)) throw new Error('لسه فيه حاجة بتتحمل من بره');
writeFileSync(join(www, 'index.html'), h);

const content = JSON.parse(read('content/v1.json'));
await build({ entryPoints: [join(here, 'src/native.js')], outfile: join(www, 'native.js'), bundle: true, minify: true, format: 'iife', target: ['es2020', 'safari15'], define: { 'window.SIOU_CONTENT_VERSION': String(content.version) }, logLevel: 'warning' });
console.log('www جاهز · محتوى v' + content.version);
