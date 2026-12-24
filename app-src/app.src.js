// Siou · سيو — نسخة الموبايل الأولى
// صفحة واحدة: كل شاشة دالة بترجّع HTML، والأزرار بتشتغل بـ data-act.
// البيانات (النجوم والنتايج) متخزّنة على الموبايل بس، مفيش حسابات ولا سيرفر.
(function () {
'use strict';
var E = window.SiouEngine;
// نسخة أندرويد وآيفون (mobile/src/native.js). على الويب بتبقى null وكل حاجة زي ما هي
var NATIVE = window.SiouNative || null;
var PARTS = /*PARTS*/null;

// ---------- أدوات صغيرة ----------
var DIG = '٠١٢٣٤٥٦٧٨٩';
function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return DIG[d]; }); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function norm(s) {
  s = String(s || ''); if (s.normalize) s = s.normalize('NFKC');   // بيلم الهمزة المفكوكة وحروف «لا» المدموجة
  return s.replace(/[\u200B-\u200F\u061C\uFEFF]/g, '')           // علامات اتجاه مخفية
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')                    // التشكيل والهمزة الفوقية والتطويل
    .replace(/[أإآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '')
    .replace(/[ىی]/g, 'ي').replace(/ک/g, 'ك').replace(/[ةۃ]/g, 'ه')
    .replace(/[،,.؛;:!؟?«»"()]/g, ' ').replace(/\s+/g, ' ').trim();
}
// كلمتين «زي بعض»: نفس الحروف، أو غلطة واحدة في كلمة طويلة (٥ حروف أو أكتر): حرف زيادة أو ناقص أو غلط، أو حرفين جنب بعض متبدلين
function lev1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) { var d = []; for (var k = 0; k < a.length; k++) if (a[k] !== b[k]) d.push(k); if (d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]]) return true; }   // حرفين جنب بعض متبدلين
  var i = 0, j = 0, miss = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++miss > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return miss + (a.length - i) + (b.length - j) <= 1;
}
function same(a, b) { return a === b || (Math.max(a.length, b.length) >= 5 && lev1(a, b)); }
var STAR_D = 'M0 -1 L0.29 -0.4 L0.95 -0.31 L0.47 0.15 L0.59 0.81 L0 0.5 L-0.59 0.81 L-0.47 0.15 L-0.95 -0.31 L-0.29 -0.4 Z';
function star(size, fill, stroke) { return '<svg width="' + size + '" height="' + size + '" viewBox="-1.2 -1.2 2.4 2.4" aria-hidden="true"><path d="' + starD() + '" fill="' + (fill || 'var(--gold)') + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="0.08" stroke-linejoin="round"' : '') + '></path></svg>'; }
// نجمة المزمور الكبير: شكلها مختلف عن نجمة الآية (٨ أطراف، قرمزي وحرف دهبي)
// كل شهر ليه شكل نجمة. كيهك: نجمة الميلاد بتمن أشعة، والشعاع اللي تحت أطول بيشاور على المذود
var KSTAR_D = 'M0.00 -1.12 L0.11 -0.40 L0.51 -0.63 L0.28 -0.23 L1.00 -0.12 L0.28 -0.01 L0.51 0.39 L0.11 0.16 L0.00 1.43 L-0.11 0.16 L-0.51 0.39 L-0.28 -0.01 L-1.00 -0.12 L-0.28 -0.23 L-0.51 -0.63 L-0.11 -0.40 Z';
function monthStarD(m) { return m === 4 || (m === 5 && xmasOn()) ? KSTAR_D : STAR_D; }
function starD() { return xmasOn() ? KSTAR_D : STAR_D; }
var BSTAR_D = 'M0.00 -1.00 L0.19 -0.46 L0.71 -0.71 L0.46 -0.19 L1.00 0.00 L0.46 0.19 L0.71 0.71 L0.19 0.46 L0.00 1.00 L-0.19 0.46 L-0.71 0.71 L-0.46 0.19 L-1.00 0.00 L-0.46 -0.19 L-0.71 -0.71 L-0.19 -0.46 Z';
function bstar(size) { return '<svg width="' + size + '" height="' + size + '" viewBox="-1.2 -1.2 2.4 2.4" aria-hidden="true"><path d="' + BSTAR_D + '" fill="var(--cinnabar)" stroke="var(--gold)" stroke-width="0.1" stroke-linejoin="round"></path><circle r="0.22" fill="var(--gold)"></circle></svg>'; }
function lamp(size) { return '<svg viewBox="0 0 120 120" width="' + size + '" height="' + size + '" aria-hidden="true">' + PARTS.lamp + '</svg>'; }
function icon(name, size) {
  return '<svg viewBox="0 0 48 48" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (PARTS.icons[name] || []).map(function (d) { return '<path d="' + d + '"></path>'; }).join('') + '</svg>';
}
function wordmark(w, h, color) { return '<svg role="img" aria-label="ⲤⲒⲞⲨ" viewBox="42 -723 3129 902" width="' + w + '" height="' + h + '" style="display:block;color:' + (color || 'currentColor') + '"><path d="' + PARTS.wordmark + '" fill="currentColor"></path></svg>'; }

// ---------- التخزين على الجهاز ----------
var KEY = 'siou.v1';
var store = { stars: {}, scores: {}, demo: null, installHidden: false };
try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) store = Object.assign(store, saved); } catch (e) {}
function save() { var j = JSON.stringify(store); try { localStorage.setItem(KEY, j); } catch (e) {} if (NATIVE) NATIVE.backup(j); }

// ---------- التاريخ ----------
var DEMO_DATE = [2026, 11, 10];   // ١ هاتور ١٧٤٣: أول يوم في الشهر اللي اتراجع
var picked = null;   // يوم اختاره المستخدم. مش بيتحفظ، فأول ما يفتح التطبيق تاني يرجع للنهارده
store.demo = null;
function todayDate() { var n = new Date(); return [n.getFullYear(), n.getMonth() + 1, n.getDate()]; }
function appDate() { return picked || todayDate(); }
function dayNum(d) { return Math.round(Date.UTC(d[0], d[1] - 1, d[2]) / 864e5); }
function isFuture() { return dayNum(appDate()) > dayNum(todayDate()); }
function shiftDate(d, n) { var t = new Date(Date.UTC(d[0], d[1] - 1, d[2] + n)); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function setPicked(d) { picked = d && dayNum(d) !== dayNum(todayDate()) ? d : null; G = null; ui.picker = false; }
function day() {
  var d = appDate(), r = E.readingsFor(d[0], d[1], d[2]);
  r.key = r.coptic.year + '-' + r.coptic.month + '-' + r.coptic.day;
  r.g = d;
  return r;
}
var WEEKDAYS = ['الحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
var GMONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
function gLabel(r) { return WEEKDAYS[r.weekday] + ' ' + ar(r.g[2]) + ' ' + GMONTHS[r.g[1] - 1] + ' ' + ar(r.g[0]); }
function cLabel(r) { return ar(r.coptic.day) + ' ' + r.coptic.monthName + ' ' + ar(r.coptic.year); }
function inNativityFast(c) { return (c.month === 3 && c.day >= 16) || (c.month === 4 && c.day < 29); }

// ---------- محتوى الأيام ----------
// آية لكل يوم في هاتور وكيهك (نص فاندايك بالتشكيل). التأمل والسؤال بيظهروا بس لما الخادم يراجعهم (reflectionReviewed).
var VERSES = /*VERSES*/null;
if (NATIVE && NATIVE.content) VERSES = NATIVE.content.verses;   // شهور اتحمّلت بعد نزول التطبيق
var SLOT_NAME = { LG: 'إنجيل القداس', PA: 'البولس', CA: 'الكاثوليكون', AC: 'الإبركسيس', VG: 'إنجيل العشية', MG: 'إنجيل باكر' };
// الفراغات في المرحلة الأولى: أطول ٤ كلمات مختلفة (٣ لو الآية قصيرة)، بترتيبها في الآية
function bare(w) { return w.replace(/[\u064B-\u0652\u0670]/g, '').replace(/[^\u0621-\u064A]/g, ''); }
function autoGaps(words) {
  var n = words.length < 9 ? 3 : 4, seen = {}, pick = [];
  words.map(function (w, i) { return { i: i, b: bare(w) }; })
    .sort(function (x, y) { return y.b.length - x.b.length || x.i - y.i; })
    .forEach(function (o) { if (pick.length < n && o.b.length > 2 && !seen[o.b]) { seen[o.b] = 1; pick.push(o.i); } });
  return pick.sort(function (x, y) { return x - y; });
}
var CONTENT = {};
VERSES.forEach(function (VM) { Object.keys(VM.days).forEach(function (d) {
  var v = VM.days[d], words = v.text.split(' '), ok = !!v.reflectionReviewed;
  CONTENT[VM.year + '-' + VM.month + '-' + d] = {
    verse: { ref: v.ref, words: words, gaps: v.gaps || autoGaps(words) }, from: SLOT_NAME[v.from] || '',
    theme: ok ? v.title : null, reflection: ok ? v.reflection : null, question: ok ? v.question : null
  };
}); });
// يوم ٦ هاتور: اليوم الكامل الأول (فاتحة الإنجيل، والخطوات، والسنكسار)
// السنكسار: عناوين تذكارات كل يوم من فهرس موقع الأنبا تكلا (هاتور وكيهك)
var SYNAX = /*SYNAX*/null;
if (NATIVE && NATIVE.content) SYNAX = NATIVE.content.synax;
SYNAX.forEach(function (SM) { Object.keys(SM.days).forEach(function (d) { var c = CONTENT['1743-' + SM.month + '-' + d]; if (c) c.synaxarium = SM.days[d]; }); });
// مزامير «حاسس بإيه» (فاندايك بالتشكيل)
var PSALMS = /*PSALMS*/null;
var C6 = CONTENT['1743-3-6'];
C6.gospel = 'لو ٨: ٤–١٥';
C6.opening = 'قفوا بخوف أمام الله، وانصتوا لسماع الإنجيل المقدس. فصل شريف من بشارة معلمنا لوقا الإنجيلي. بركته تكون مع جميعنا، آمين.';
C6.verse.gaps = [6, 8, 11, 13];
C6.steps = ['تسمع', 'تحفظ', 'تثمر'];
C6.synaxarium = ['تذكار تكريس كنيسة السيدة العذراء بدير المحرق بجبل قسقام', 'نياحة القديس فيلكس بابا روما'];

// ---------- الصور وصورة كل مناسبة ----------
var IMAGES = {
  'virgin-tapestry': { focus: '50% 44%', title: 'أيقونة العذراء والطفل', meta: 'نسيج صوف · مصر، القرن السادس', body: 'العذراء قاعدة على عرش وشايلة المسيح، وجنبها ملاكين. مكتوب فوقهم باليوناني: القديس ميخائيل، القديسة مريم، القديس غبريال. وحوالين الأيقونة إطار فيه وشوش الاتناشر رسول، كل واحد باسمه. طولها حوالي ١٧٩ سم.', source: 'متحف كليفلاند للفنون، رقم ١٩٦٧.١٤٤ · ملكية عامة' },
  'mena': { focus: '50% 16%', title: 'أيقونة المسيح والأنبا مينا', meta: 'رسم بالشمع على خشب · دير باويط، النص التاني من القرن السادس', body: 'المسيح شايل الإنجيل وحاطط إيده على كتف الأنبا مينا، رئيس دير الأنبا أبوللو في باويط. ده مش مارمينا العجايبي الشهيد. مكتوب فوق المسيح «المخلّص»، وفوق الأنبا مينا «أبا مينا الرئيس». موجودة دلوقتي في متحف اللوفر.', source: 'متحف اللوفر، رقم E11565 · الصورة ملكية عامة على ويكيميديا' },
  'codex-cross': { focus: '50% 42%', title: 'صليب من مخطوط ليتورجي قبطي', meta: 'حبر أسود وملوّن على ورق من فينيسيا · القرن ١٧–١٨', body: 'كتاب صلوات صغير، طوله حوالي ١٥ سم، يعني كان بيتشال في الإيد. الصفحة دي فيها صليب كبير مزخرف، والصفحة اللي جنبه مزوّقة بنفس الحبر.', source: 'متحف المتروبوليتان، رقم ١٩.١٩٦.٥ · ملكية عامة' },
  'saint-ostracon': { focus: '30% 52%', title: 'رسم قديس قبطي', meta: 'حجر جيري ملوّن · البر الغربي بالأقصر، القرن ٦–٧', body: 'رسم بسيط لوش قديس، اتلقى على حيطة مقبرة مصرية قديمة في الدير البحري. في القرون دي سكن رهبان ونسّاك في مقابر كتير في البر الغربي.', source: 'متحف المتروبوليتان، رقم ٢٣.٣.٧٦١ · ملكية عامة' },
  'three-saints': { focus: '50% 30%', title: 'نسيج عليه تلات قديسين', meta: 'قطن متطرّز بخيط دهب وحرير · مصر، القرن ١٢', body: 'تلات قديسين واقفين تحت تلات عقود، متطرزين بخيوط ملفوفة بالدهب. المتحف ما ذكرش أساميهم.', source: 'متحف المتروبوليتان، رقم ٢٩.١٠٦ · ملكية عامة' },
  'nativity-ivory': { focus: '50% 40%', title: 'لوح عاج عليه الميلاد', meta: 'عاج محفور · بيزنطي، القرن العاشر', body: 'العدرا مسنودة جنب المذود، والطفل ملفوف فيه، وفوقه التور والحمار. ورا الجبل تلات ملايكة، واحد منهم بيبشّر الراعي الواقف على اليمين. وتحت: يوسف قاعد بيفكّر، وجنبه اتنين بيحمّوا الطفل في طشت.', source: 'متحف والترز للفنون، رقم ٧١.٣٠٥ · ملكية عامة' },
  'magi-ivory': { focus: '50% 30%', title: 'لوح عاج عليه الميلاد وسجود المجوس', meta: 'عاج محفور · بيزنطي، القرن ١١ بحسب المتحف', body: 'المسيح قاعد على حِجر العدرا وبيبارك، والمجوس جايين بهداياهم وعلى راسهم طواقي فارسي. فوقهم ملاكين، وتحت يوسف والرعاة والغنم. ومكتوب فوق باليوناني «الميلاد».', source: 'متحف والترز للفنون، رقم ٧١.٢٩٢ · ملكية عامة' },
  'lamp': { focus: '50% 50%', title: 'سراج من فخار', meta: 'فخار معمول بقالب · مصر، القرن ٥–٦', body: 'سراج زيت صغير، عرضه ١١ سم. كان بيتحط فيه زيت وفتيلة وينوّر. ومن هنا جه اسم «سراج».', source: 'متحف المتروبوليتان، رقم ٢٧.٩٤.٢٤ · ملكية عامة' }
};
// أول مناسبة تنطبق بتكسب (نفس جدول img/occasions.json)
function occasion(r) {
  var o = occasionBase(r);
  if (!store.xmasOff && o.img !== 'magi-ivory' && (dayNum(r.g) >= dayNum(XMAS_FROM) && dayNum(r.g) <= dayNum(XMAS_TO) || (xmasPreview() && !picked)) && (o.img === 'mena' || o.img === 'lamp' || o.img === 'codex-cross' || o.img === 'virgin-tapestry'))
    return { img: 'nativity-ivory', line: o.line, why: 'إحنا في أيام عيد الميلاد، فالصورة لوح عاج قديم عليه الميلاد.' };
  return o;
}
function occasionBase(r) {
  var c = r.coptic, sun = r.weekday === 0;
  var sundayN = Math.floor((c.day - 1) / 7) + 1;
  var ORD = ['الأول', 'التاني', 'التالت', 'الرابع', 'الخامس'];
  if (c.month === 3 && c.day === 6) return { img: 'virgin-tapestry', line: 'تذكار تكريس كنيسة العذراء بالمحرق', why: 'النهارده تذكار تكريس كنيسة السيدة العذراء بدير المحرق.' };
  if (c.day === 21) return { img: 'virgin-tapestry', line: 'تذكار السيدة العذراء', why: 'يوم ٢١ من كل شهر قبطي تذكار للسيدة العذراء.' };
  if (c.month === 3 && c.day === 12) return { img: null, line: 'عيد رئيس الملائكة ميخائيل', why: '' };
  if (c.month === 3 && c.day === 15) return { img: 'saint-ostracon', line: 'استشهاد مارمينا العجايبي', why: 'النهارده تذكار قديس، والصورة دي لقديس قبطي من نفس الزمن تقريبًا، مش لمارمينا نفسه.' };
  // كيهك: شهر العدرا. أيقونة النسيج فيها العدرا والمسيح وغبريال وميخائيل
  if (c.month === 4 && c.day === 3) return { img: 'virgin-tapestry', line: 'تذكار تقديم العدرا للهيكل', why: 'النهارده تذكار تقديم العدرا للهيكل في أورشليم وهي عندها ٣ سنين.' };
  if (c.month === 4 && c.day === 22) return { img: 'virgin-tapestry', line: 'تذكار الملاك غبريال المبشّر', why: 'النهارده تذكار غبريال اللي بشّر العدرا، واسمه مكتوب جنبها في الأيقونة دي.' };
  if (c.month === 4 && c.day === 28) return { img: 'nativity-ivory', line: 'برامون عيد الميلاد', why: 'النهارده برامون الميلاد، يوم الاستعداد للعيد، فالصورة أيقونة الميلاد.' };
  if (c.month === 4 && c.day === 29) return { img: 'nativity-ivory', line: 'عيد الميلاد المجيد', why: 'النهارده عيد الميلاد المجيد.' };
  if (c.month === 4 && c.day === 30) return { img: 'magi-ivory', line: 'سجود المجوس للطفل يسوع', why: 'النهارده تذكار سجود المجوس للمسيح، وهم ظاهرين في اللوح ده بهداياهم.' };
  if (c.month === 4 && c.day < 28) return { img: 'virgin-tapestry', line: sun ? 'الأحد ' + ORD[sundayN - 1] + ' من كيهك' : 'صوم الميلاد · شهر كيهك', why: 'كيهك هو شهر العدرا: التسبحة الكيهكي كلها مديح ليها، فالصورة أيقونة العدرا والمسيح.' };
  if (inNativityFast(c)) return { img: 'codex-cross', line: sun ? 'الأحد ' + ORD[sundayN - 1] + ' من ' + c.monthName : 'صوم الميلاد', why: 'إحنا في صوم الميلاد، فالصورة صليب.' };
  if (sun) return { img: 'mena', line: 'الأحد ' + ORD[sundayN - 1] + ' من ' + c.monthName, why: 'النهارده الأحد، يوم الرب، فالصورة أيقونة المسيح.' };
  return { img: 'lamp', line: '', why: 'يوم عادي. السراج هو رمز سراج.' };
}

// ---------- كيهك في البيت (كيهك ١٧٤٣) ----------
// نجمة لكل يوم من ١ لـ ٢٩ كيهك. اللحن من تسبحة الليلة دي (التسبحة بتتصلّى نص الليل)، والقايمة اتراجعت من خادم.
// التسجيل والنص على موقع كنيسة مارجرجس بنزلة السمان (stgeorgesaman.com). mean = سطرين المعنى بالمصري.
var KIAHK_BASE = 'https://stgeorgesaman.com/libraries/hymns-library/';
var KIAHK = [
  {"night": "الجمعة", "name": "إبصالية واطس على ثيؤطوكية الجمعة", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/watos-psali-friday-theotokia/", "mean": "«أنا المسكين الخاطئ» بنقف قدام العدرا زي ما احنا، من غير ما نتجمّل، ونقولها «السلام لكِ» مع غبريال. هي مش بعيدة عن ضعفنا، دي أم بتسمع صرخة كل خاطي وبتشاور له على ثمرتها المباركة، يسوع."},
  {"night": "السبت", "name": "إبصالية واطس على ثيؤطوكية السبت", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/watos-psali-on-saturday-theotokia/", "mean": "الدعوة الليلة لكل واحد فينا، كبير أو صغير، فاهم أو بسيط: تعالى بفرح. ربنا ما بيستناش منك تبقى جاهز، بيستناك تيجي، وجوه حضنه هتفهم سر الميلاد."},
  {"night": "الأحد", "name": "أبصالية آدام على ثيؤطوكية يوم الأحد", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/adam-psali-on-sunday-theotokia/", "mean": "لو حاسس إنك لوحدك في حربك، التسبحة بتفكّرك إن عونك قريب. العدرا اللي حملت المسيح شايلاك في صلاتها، وبتوديك ليه هو، مصدر كل معونة."},
  {"night": "الاتنين", "name": "أبصالية آدام قبل ثيؤطوكية الاثنين", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/adam-psali-monday-theotokia/", "mean": "العدرا بقت أسمى من الملايكة مش بقوتها، لكن لأن قلبها اتفتح لله بالكامل. ونفس الباب ده مفتوح قدامك: كل ما تفضّي قلبك له، يسكن فيه أكتر."},
  {"night": "التلات", "name": "أبصالية آدام على ثيؤطوكية الثلاثاء", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/adam-psali-tuesday-theotokia/", "mean": "قبل ما نمدح بنطلب: «احفظني يا إلهي، أعطني توبة». التوبة هنا هدية بنطلبها من ربنا، مش حِمل بنشيله لوحدنا. خلّي صلاتك الليلة تبتدي بالجملة دي."},
  {"night": "الأربع", "name": "إبصالية واطس قبل ثيؤطوكية الأربعاء", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/adam-psali-wednesday-theotokia/", "mean": "«توكلت عليك يا إلهي» جملة صغيرة تقدر تقولها على أي هم شايله. واللي يتكل على ربنا يلاقي نفسه بيسبّح مع الأرض كلها بدل ما يشتكي."},
  {"night": "الخميس", "name": "إبصالية واطس على ثيؤطوكية الخميس", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/watos-psali-thursday-theotokia-kiahk/", "mean": "العليقة كانت موالعة وما اتحرقتش، وبطن العدرا شال الله وما اتحرقش. ربنا لما يقرّب منك ما بيحرقكش، بيملاك نور ودفا."},
  {"night": "الجمعة", "name": "نتبعك بكل قلوبنا (الكيهكي)", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/ten-oweh-ensok-kiahk/", "mean": "التلات فتية قالوا الكلمة دي وهم جوه النار: «نتبعك بكل قلوبنا». الإيمان الحقيقي بيبان وقت الضيقة، ومش بيبقى بنص قلب. قولها لربنا الليلة حتى لو انت في نار."},
  {"night": "السبت", "name": "القطعة الأولى من ثيؤطوكية السبت (الكيهكي)", "url": "occasionsandfeasts/kiahk/vespers-praise-kiahk/kiahk-saturday-theotokia-1/", "mean": "الخليقة كلها فرحانة بالعدرا لأن منها جه خلاص الكل. افرح الليلة معاهم: الفرح ده مش بعيد عنك، ده بتاعك انت كمان."},
  {"night": "الأحد", "name": "ثيؤطوكية الأحد، القطعة الأولى (الكيهكي)", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/sunday-theotokia-kiahk/", "mean": "التابوت كان شايل وصايا ربنا مكتوبة على حجر، والعدرا شالت الكلمة نفسه في أحشاها. وانت كمان تقدر تبقى بيت لكلمة ربنا لما تشيلها في قلبك وتعيشها."},
  {"night": "الاتنين", "name": "ثيؤطوكية يوم الاثنين", "url": "praise/midnight-praise/theotokia/monday-theotokia/", "mean": "آدم كان حزين بعد ما خسر، وربنا ما سابهوش في حزنه: جه بنفسه من العدرا يرجّعه. مهما كانت خطيتك كبيرة، النعمة أكبر."},
  {"night": "التلات", "name": "ثيؤطوكية يوم الثلاثاء", "url": "praise/midnight-praise/theotokia/tuesday-theotokia/", "mean": "العدرا فخرنا لأنها ولدت لنا الله الكلمة. وفخرك الحقيقي مش في اللي انت عملته، فخرك إن الله صار إنسان علشانك."},
  {"night": "الأربع", "name": "إبصالية واطس تانية على ثيؤطوكية الأربعاء", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/adam-psali-wednesday-theotokia-2/", "mean": "التسبحة مش واجب تقيل، دي فرحة. لما تسبّح الملك المسيح بفرح، قلبك بيتعلّم يشوف حياتك كلها هدية منه."},
  {"night": "الخميس", "name": "مديح العليقة: إبصالية واطس عربي على ثيؤطوكية الخميس", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/the-burning-bush-madeeh/", "mean": "بالرب يسوع بقينا أحرار بعد العبودية. فيه حاجة في حياتك لسه حاسس إنك عبد ليها؟ المسيح جه يفكّها، قدّمها له الليلة."},
  {"night": "الجمعة", "name": "ثيؤطوكية يوم الجمعة", "url": "praise/midnight-praise/theotokia/friday-theotokia/", "mean": "المسيح أخد اللي لينا، ضعفنا وجسدنا، وإدّانا اللي ليه. ده أحلى تبادل حصل في التاريخ، وانت طرف فيه."},
  {"night": "السبت", "name": "أمدح في عذراء وبتول (مديح كيهكي على الإبصالية الواطس)", "url": "occasionsandfeasts/kiahk/vespers-praise-kiahk/kiahk-madih-on-watos-psali/", "mean": "المديح «عشية وباكر» يعني إن التسبحة تبقى جزء من يومك كله، مش ساعة الصلاة بس. خلّي أول كلمة الصبح وآخر كلمة بالليل تسبحة."},
  {"night": "الأحد", "name": "ذكصولوجية لشهر كيهك (١)", "url": "occasionsandfeasts/kiahk/raising-incense-of-vespers-matins-kiahk/kiahk-doxology-1/", "mean": "العدرا بقت مركبة لله زي الشاروبيم، شايلة اللي السما ما تساعهوش. ولما تفكّر قد إيه ربنا اتواضع علشان ييجي لينا، قلبك يسجد قبل ركبتك."},
  {"night": "الاتنين", "name": "مديح أفرحي يا مريم", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/madeha-rashi-o-maria/", "mean": "كل الآباء من آدم لداود كانوا مستنيين الفرح ده، وانت عايش في زمن تحقيقه. افرح الليلة: اللي آباءنا شافوه من بعيد، احنا بنلمسه."},
  {"night": "التلات", "name": "يا ابنة داود", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/oh-daughter-of-david/", "mean": "أجيال كتير قبلك حبّت العدرا وسبّحتها في السهر. انت دلوقتي حلقة في السلسلة دي، وصوتك الليلة بينضم لصوتهم."},
  {"night": "الأربع", "name": "ثيؤطوكية يوم الأربعاء", "url": "praise/midnight-praise/theotokia/wednesday-theotokia/", "mean": "الآب بص من السما وما لقاش حد يشبه العدرا في قبولها له. وربنا لسه بيبص على قلوبنا، مستني يلاقي قلب مفتوح زي قلبها."},
  {"night": "الخميس", "name": "ثيؤطوكية يوم الخميس", "url": "praise/midnight-praise/theotokia/thursday-theotokia/", "mean": "المسيح صار إنسان من غير ما يبطّل يبقى إله، وده سر بنسجد له. ادخل التسبحة الليلة بقلب بيتعجّب لمحبة ربنا وحكمته."},
  {"night": "الجمعة", "name": "لبش يوم الجمعة", "url": "praise/midnight-praise/theotokia/friday-lobsh/", "mean": "التسبحة بتسمّي العدرا «الصنارة» اللي بتصطاد الناس للمسيح. فيه اوقات ربنا ممكن يستخدمك تخلي حد تقرّب لربنا بكلمة أو بمحبة صغيرة منك."},
  {"night": "السبت", "name": "الشيرات: لبش ثيؤطوكية السبت (الكيهكي)", "url": "occasionsandfeasts/kiahk/vespers-praise-kiahk/kiahk-lobsh-saturday-sherat/", "mean": "العدرا «المصباح اللي ما بينطفيش»، ونورها جاي من ابنها. اطلب منها الليلة تصلي علشانك، علشان نورك انت كمان ما يطفاش."},
  {"night": "الأحد", "name": "مديح كيهكي على القطعة التامنة من ثيؤطوكية الأحد", "url": "occasionsandfeasts/kiahk/midnight-praise-kiahk-month/hymn-on-eighth-sunday-theotokia-kiahk/", "mean": "لو قلبك تقيل الليلة، المديح بيقولك إن التسبيح بيريّح كل حزين. جرّب تسبّح وانت تعبان، هتلاقي ربنا شايل معاك."},
  {"night": "الاتنين", "name": "لبش يوم الاثنين", "url": "praise/midnight-praise/theotokia/monday-lobsh/", "mean": "«لساني الضعيف» بيعترف إنه مش قادر يسبّح لوحده. ربنا مش محتاج كلام قوي، محتاج قلب صادق، وهو اللي بيكمّل الباقي."},
  {"night": "التلات", "name": "لبش يوم الثلاثاء", "url": "praise/midnight-praise/theotokia/tuesday-lobsh/", "mean": "مفيش لسان يقدر يوصف العدرا بالكامل، علشان كده التسبحة بتفضل تكرر وتزيد. ساعات أجمل صلاة هي إنك تقف مبهور بعمل ربنا."},
  {"night": "الأربع", "name": "لبش يوم الأربعاء", "url": "praise/midnight-praise/theotokia/wednesday-lobsh/", "mean": "الباب المقفول اللي ما دخلهوش غير رب القوات صورة لقلب مكرّس لله وحده. اسأل نفسك الليلة: مين داخل قلبي غير ربنا؟"},
  {"night": "ليلة العيد", "name": "قانون ختام الصلوات في صوم الميلاد", "url": "occasionsandfeasts/kiahk/raising-incense-of-vespers-matins-kiahk/kiahk-conclusion/", "mean": "الليلة دي ليلة العيد وآخر ليلة في الصوم. اللي مولود من الآب قبل كل الدهور اتولد في مزود علشانك، فاستقبله بقلب مستعد."},
  {"night": "العيد", "name": "إبارثينوس", "url": "occasionsandfeasts/nativity/liturgy-nativity/hparthenos/", "mean": "النهارده السما والأرض بيحتفلوا مع بعض: ملايكة ورعاة ومجوس ونجم. وانت كمان جزء من العيد، فتعالى زي الرعاة واسجد للطفل اللي اتولد علشانك. كل سنة وانت طيب."}
];
function kiahkDay(r) { var c = r.coptic; return c.year === 1743 && c.month === 4 && c.day <= 29 ? c.day : 0; }
function kiahkCard(r) {
  var n = kiahkDay(r); if (!n) return '';
  var K = KIAHK[n - 1], S = store.kiahk || {}, lit = !!S[n], sat = r.weekday === 6;
  var dots = '';
  for (var i = 1; i <= 29; i++) dots += '<span title="' + ar(i) + ' كيهك" style="width:7px;height:7px;border-radius:999px;flex-shrink:0;' + (S[i] ? 'background:var(--gold)' : i === n ? 'box-shadow:0 0 0 1.5px var(--gold)' : 'background:rgba(255,250,240,.22)') + '"></span>';
  var night = n === 29 ? 'عيد الميلاد المجيد' : n === 28 ? 'ليلة العيد · البرامون' : 'تسبحة ليلة ' + K.night;
  return '<section aria-labelledby="kiahk-t" style="background:var(--vigil);color:var(--on-lapis);border-radius:22px;padding:20px;display:flex;flex-direction:column;gap:14px;box-shadow:0 0 0 2px var(--ink),0 0 0 4px var(--gold)">' +
    '<div class="row"><h2 id="kiahk-t" style="color:var(--gold-soft);display:flex;align-items:center;gap:8px">' + star(22) + 'كيهك في البيت</h2><span style="font-size:13px;opacity:.85">النجمة ' + ar(n) + ' من ٢٩</span></div>' +
    '<div style="display:flex;justify-content:space-between;gap:2px" aria-label="' + ar(Object.keys(S).length) + ' نجوم كيهك منوّرة">' + dots + '</div>' +
    '<p style="margin:0;font-size:13px;opacity:.85">' + night + '</p>' +
    '<p style="margin:-8px 0 0;font-family:var(--display);font-size:22px;line-height:34px;font-weight:700">' + K.name + '</p>' +
    (K.mean ? '<p style="margin:0;font-size:15px;line-height:26px">' + K.mean + '</p>' : '') +
    (sat ? '<p style="margin:0;background:rgba(255,250,240,.1);border-radius:10px;padding:10px 14px;font-size:14px;line-height:22px">الليلة دي سهرة كيهك. لو كنيستك فيها سهرة، انزل سبّح مع الشعب، وارجع افتح النجمة دي وانت في البيت.</p>' : '') +
    '<a class="btn" data-act="kiahkOpen" data-n="' + n + '" href="' + KIAHK_BASE + K.url + '" target="_blank" rel="noopener" style="background:var(--gold);color:var(--ink)">' + (lit ? 'اسمعه تاني' : 'اسمع اللحن واقرا كلامه') + '</a>' +
    (lit ? '<p style="margin:-4px 0 0;font-size:13px;opacity:.85;text-align:center">' + star(14) + ' نجمة كيهك النهارده نوّرت.</p>' : '') + '</section>';
}

// ---------- الراوتر ----------
var route = (location.hash || '#home').slice(1);
var ui = { info: false, story: null, storyBlob: null, picker: false, install: false };
window.addEventListener('hashchange', function () { if (rec) stopMic(); route = (location.hash || '#home').slice(1); ui.view = null; ui.info = false; ui.install = false; ui.prayHours = false; ui.prayType = false; render(); window.scrollTo(0, 0); });
function go(r) { if (('#' + r) === location.hash) render(); else location.hash = r; }
var app = document.getElementById('app');
function toast(msg) {
  var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
}

// ---------- أجزاء مشتركة ----------
function header(title, sub, opts) {
  opts = opts || {};
  return '<header class="hdr' + (opts.cls ? ' ' + opts.cls : '') + '"><span class="pat"></span>' +
    '<button class="ring" data-act="nav" data-to="home" aria-label="سراج · الرئيسية" style="width:40px;height:40px">' + lamp(40) + '</button>' +
    '<div style="position:relative;display:flex;flex-direction:column;flex:1;min-width:0"><span class="hdr-title">' + title + '</span>' + (sub ? '<span class="hdr-sub">' + sub + '</span>' : '') + '</div>' +
    (opts.end || '') + '</header>';
}
function nav(cur) {
  var items = [['home', 'النهارده', icon('siraj-lamp', 22)], ['feeling', 'حاسس بإيه', icon('candle', 22)], ['sky', 'السما', star(22, 'none', 'currentColor').replace('fill="none"', 'fill="none" stroke-width="0.12"')], ['me', 'أنا', ME_ICON]];
  return '<nav class="nav" aria-label="التنقل">' + items.map(function (it) {
    return '<button data-act="nav" data-to="' + it[0] + '"' + (cur === it[0] ? ' aria-current="page"' : '') + '><span class="ic">' + it[2] + '</span>' + it[1] + '</button>';
  }).join('') + '</nav>';
}
// أيقونة «أنا»: شخص واقف في محراب بقوس، من نفس لغة الأيقونات
var ME_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 21V10.5a7.5 7.5 0 0 1 15 0V21"/><circle cx="12" cy="10" r="2.6"/><path d="M7.8 21c.6-3.2 2.2-5 4.2-5s3.6 1.8 4.2 5"/></svg>';
function monthStars(r) {
  var n = 0; for (var d = 1; d <= 30; d++) if (store.stars[r.coptic.year + '-' + r.coptic.month + '-' + d]) n++; return n;
}
// «وأنا؟»: سؤال التأمل في محراب بقوس وهالة دهبي، عشان يبقى أوضح حاجة بعد التأمل
function andMe(q) {
  return '<section aria-label="وأنا؟" style="position:relative;margin-top:8px;padding:30px 22px 24px;border-radius:140px 140px 18px 18px;background:var(--cinnabar);color:var(--on-lapis);text-align:center;box-shadow:0 0 0 2px var(--ink),0 0 0 5px var(--cinnabar),0 0 0 7px var(--gold);display:flex;flex-direction:column;align-items:center;gap:10px">' +
    '<span style="width:48px;height:48px;border-radius:999px;background:var(--gold-soft);box-shadow:inset 0 0 0 2px var(--gold),0 0 0 1.5px var(--ink);display:flex;align-items:center;justify-content:center;color:var(--ink)">' + icon('candle', 26) + '</span>' +
    '<h2 style="margin:0;color:var(--gold-soft);font-size:28px;line-height:38px">وأنا؟</h2>' +
    '<p style="margin:0;font-size:18px;line-height:30px;font-weight:600">' + q + '</p>' +
    '<span style="font-size:13px;opacity:.85">خد دقيقة وفكّر فيها، أو اكتبها في نوتة.</span></section>';
}
function chev(dir) { return '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (dir > 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"></path></svg>'; }
// على الرئيسية الشريط ظاهر دايمًا، وفي باقي الشاشات بيظهر بس لو فيه يوم متختار
// متصفحات التطبيقات (إنستجرام وفيسبوك وتيك توك وسناب) بتمسح التخزين أو بتفصله عن Safari وChrome
var IN_APP = !NATIVE && /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|Snapchat|Line\//i.test(navigator.userAgent || '');
function inAppNote() {
  if (!IN_APP) return '';
  return '<div class="note" role="status" style="display:flex;flex-direction:column;gap:6px;background:var(--cinnabar-soft)"><b style="font-family:var(--display)">افتح سيو في Safari أو Chrome</b><span>انت فاتحه من جوه تطبيق تاني، ونجومك وآياتك المحفوظة ممكن ماتتحفظش هنا. دوس على «…» فوق واختار «افتح في المتصفح»، وبعدين ثبّته على الشاشة الرئيسية.</span></div>';
}
// ---------- شارك سيو ----------
// Web Share على الموبايل (واتساب وإنستجرام وغيرهم). من غيره: ننسخ اللينك.
var SHARE_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3"/></svg>';
var SHARE_TEXT = 'سيو: آية كل يوم من قراءات الكنيسة. تحفظها في دقايق، وكل يوم تحفظ فيه بتنوّر نجمة في سماك. جرّبه:';
function shareCard() {
  return '<section class="card-soft" style="display:flex;flex-direction:column;gap:10px;text-align:center;align-items:center">' +
    '<span class="ring" style="width:52px;height:52px;background:var(--gold-soft);color:var(--ink);box-shadow:inset 0 0 0 2px var(--gold),0 0 0 1.5px var(--ink)">' + SHARE_ICON + '</span>' +
    '<h2 style="margin:0">شارك سيو</h2>' +
    '<p style="margin:0;font-size:15px;line-height:26px">ابعته لصاحبك أو لجروب الخدمة، وتحفظوا آية اليوم مع بعض.</p>' +
    '<button class="btn" data-act="shareApp">' + SHARE_ICON + 'ابعت سيو لحد</button></section>';
}
function doShare() {
  var url = NATIVE ? NATIVE.site : location.origin + '/';
  if (NATIVE) { NATIVE.share.link(SHARE_TEXT).catch(function () { toast(url); }); return; }
  if (navigator.share) { navigator.share({ title: 'سيو', text: SHARE_TEXT, url: url }).catch(function () {}); return; }
  (navigator.clipboard ? navigator.clipboard.writeText(SHARE_TEXT + ' ' + url) : Promise.reject()).then(function () { toast('اللينك اتنسخ. الزقه في أي شات.'); }, function () { toast(url); });
}
// ---------- تثبيت سيو ----------
// أندرويد/كروم: بنمسك نافذة التثبيت الرسمية ونفتحها من الزرار. آيفون: مفيش تثبيت برمجي، فبنوري الخطوات.
// جوه إنستجرام/تيك توك: التثبيت مستحيل، فبنطلب يفتحه في المتصفح الأول.
var installEvt = null, installed = !!NATIVE;
var IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
var ANDROID = /Android/i.test(navigator.userAgent || '');
function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true || installed; }
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; });
window.addEventListener('appinstalled', function () { installed = true; installEvt = null; ui.install = false; render(); toast('سيو اتثبّت. هتلاقيه على الشاشة الرئيسية.'); });
var DL_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>';
function installBtn() {
  if (standalone()) return '';
  return '<button data-act="install" aria-haspopup="dialog" style="min-height:44px;padding:0 14px;border:none;border-radius:999px;background:var(--gold);color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink);display:inline-flex;align-items:center;gap:6px;font-family:var(--display);font-size:15px;font-weight:700;cursor:pointer;flex-shrink:0">' + DL_ICON + 'ثبّت سيو</button>';
}
function doInstall() {
  if (!IN_APP && installEvt) {
    var ev = installEvt; installEvt = null; ev.prompt();
    ev.userChoice.then(function (c) { if (c && c.outcome === 'accepted') { installed = true; render(); } }).catch(function () {});
    return;
  }
  ui.install = true; render();
}
function stepRow(n, txt, ico) {
  return '<li style="display:flex;align-items:center;gap:12px"><span style="width:36px;height:36px;border-radius:999px;background:var(--lapis);color:var(--on-lapis);display:inline-flex;align-items:center;justify-content:center;font-family:var(--display);font-weight:700;flex-shrink:0">' + ar(n) + '</span><span style="flex:1;font-size:16px;line-height:26px">' + txt + '</span>' + (ico ? '<span style="color:var(--lapis);flex-shrink:0">' + ico + '</span>' : '') + '</li>';
}
var SHARE_ICON = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2"/></svg>';
var ADD_ICON = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>';
var DOTS_ICON = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
function installSheet() {
  if (!ui.install) return '';
  var body;
  if (IN_APP) {
    body = '<h2 id="inst-t">افتح سيو في المتصفح الأول</h2>' +
      '<p class="muted" style="margin:0;font-size:15px;line-height:24px">انت فاتح سيو من جوه تطبيق تاني، ومن هنا مينفعش يتثبّت. افتحه في ' + (IOS ? 'Safari' : 'Chrome') + ' وبعدين دوس «ثبّت سيو» تاني.</p>' +
      '<ol style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px">' +
      stepRow(1, 'دوس على «…» اللي فوق في الشاشة', DOTS_ICON) + stepRow(2, 'اختار «افتح في المتصفح»', '') + '</ol>' +
      (ANDROID ? '<a class="btn" href="intent://' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;end" style="text-decoration:none">افتح في Chrome</a>' : '') +
      '<button class="btn" data-act="copyLink" style="' + (ANDROID ? 'background:none;color:var(--lapis);box-shadow:inset 0 0 0 2px var(--lapis)' : '') + '">انسخ لينك سيو</button>';
  } else if (IOS) {
    body = '<h2 id="inst-t">ثبّت سيو على الآيفون</h2>' +
      '<p class="muted" style="margin:0;font-size:15px;line-height:24px">٣ خطوات، وهيبقى ليه أيقونة على الشاشة الرئيسية ويفتح من غير نت.</p>' +
      '<ol style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px">' +
      stepRow(1, 'دوس زرار المشاركة تحت في Safari', SHARE_ICON) + stepRow(2, 'انزل واختار «إضافة إلى الشاشة الرئيسية»', ADD_ICON) + stepRow(3, 'دوس «إضافة» فوق', '') + '</ol>';
  } else {
    body = '<h2 id="inst-t">ثبّت سيو على موبايلك</h2>' +
      '<p class="muted" style="margin:0;font-size:15px;line-height:24px">هيبقى ليه أيقونة على الشاشة الرئيسية ويفتح من غير نت.</p>' +
      '<ol style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px">' +
      stepRow(1, 'افتح قايمة Chrome من فوق', DOTS_ICON) + stepRow(2, 'اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»', ADD_ICON) + '</ol>';
  }
  return '<div class="sheet-wrap" data-act="closeInstall"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="inst-t" data-stop="1">' +
    '<span class="grab" aria-hidden="true"></span>' + body +
    '<button class="btn" data-act="closeInstall" style="background:none;color:var(--lapis);box-shadow:none">بعدين</button></section></div>';
}
function demoBar(r, always) {
  if (!picked && !always) return '';
  var arrow = 'width:44px;height:44px;padding:0;justify-content:center;flex-shrink:0';
  return '<div style="display:flex;align-items:center;gap:8px">' +
    '<button class="pill" data-act="dayShift" data-n="-1" aria-label="اليوم اللي قبله" style="' + arrow + '">' + chev(-1) + '</button>' +
    '<button class="pill' + (picked ? ' on' : '') + '" data-act="pickOpen" aria-haspopup="dialog" style="flex:1;justify-content:center;min-height:44px">' + icon('calendar', 18) + (picked ? gLabel(r) : 'اختار يوم') + '</button>' +
    '<button class="pill" data-act="dayShift" data-n="1" aria-label="اليوم اللي بعده" style="' + arrow + '">' + chev(1) + '</button></div>' +
    (picked ? '<div class="note" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 8px 8px 16px"><span>بتشوف ' + cLabel(r) + (isFuture() ? '. ده يوم جاي، فالنجمة مش هتنوّر غير في يومها.' : '') + '</span><button class="pill" data-act="real" style="flex-shrink:0">ارجع للنهارده</button></div>' : '');
}
function pickerSheet() {
  if (!ui.picker) return '';
  var d = appDate(), v = d[0] + '-' + pad(d[1]) + '-' + pad(d[2]);
  return '<div class="sheet-wrap" data-act="pickClose"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="pick-t" data-stop="1">' +
    '<span class="grab" aria-hidden="true"></span><h2 id="pick-t">اختار يوم</h2>' +
    '<p class="muted" style="margin:0;font-size:14px;line-height:22px">هتشوف قراءات اليوم ده وآيته وسنكساره. القطمارس المراجَع لحد دلوقتي هو شهر هاتور (١٠ نوفمبر – ٩ ديسمبر).</p>' +
    '<input id="pick-date" type="date" value="' + v + '" aria-label="التاريخ" style="width:100%;min-height:52px;border:none;border-radius:12px;padding:0 14px;background:var(--page);box-shadow:inset 0 0 0 2px var(--rule);font:inherit;font-size:17px;color:var(--ink)">' +
    '<button class="btn" data-act="pickGo">روح لليوم ده</button>' +
    (picked ? '<button class="btn" data-act="real" style="background:none;color:var(--lapis)">ارجع للنهارده</button>' : '') + '</section></div>';
}
function infoSheet(r) {
  var o = occasion(r); if (!ui.info || !o.img) return '';
  var I = IMAGES[o.img];
  return '<div class="sheet-wrap" data-act="closeInfo"><section class="sheet" role="dialog" aria-modal="true" aria-labelledby="info-t" data-stop="1">' +
    '<span class="grab" aria-hidden="true"></span>' +
    '<div style="display:flex;gap:14px;align-items:center"><img src="img/' + o.img + '.jpg" alt="' + esc(I.title) + '" data-act="imgView" data-img="' + o.img + '" style="cursor:zoom-in;width:72px;height:88px;object-fit:cover;object-position:' + I.focus + ';border-radius:999px 999px 8px 8px;box-shadow:0 0 0 1.5px var(--ink),0 0 0 4px var(--page-raised),0 0 0 5.5px var(--gold);flex-shrink:0">' +
    '<div><h2 id="info-t" style="font-size:20px">' + I.title + '</h2><p class="muted" style="margin:0;font-size:13px;line-height:20px">' + I.meta + '</p></div></div>' +
    '<p style="margin:0;font-size:15px;line-height:26px">' + I.body + '</p>' +
    (o.why ? '<p class="note" style="margin:0"><b style="font-family:var(--display)">ليه النهارده؟ </b>' + o.why + '</p>' : '') +
    '<p class="muted" style="margin:0;font-size:12px;line-height:18px">' + I.source + '</p>' +
    '<button class="btn" data-act="closeInfo">تمام</button></section></div>';
}
// الصورة كاملة: لما تدوس على أي صورة بتفتح على الشاشة كلها من غير قص، وتقدر تكبّرها بصباعين
function imgViewer() {
  if (!ui.view || !IMAGES[ui.view]) return '';
  var I = IMAGES[ui.view];
  return '<div class="viewer" data-act="imgClose" role="dialog" aria-modal="true" aria-label="' + esc(I.title) + '">' +
    '<button class="viewer-x" data-act="imgClose" aria-label="قفل"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>' +
    '<img src="img/' + ui.view + '.jpg" alt="' + esc(I.title) + '" data-stop="1">' +
    '<div class="viewer-cap" data-stop="1"><b>' + I.title + '</b><span>' + I.meta + '</span></div></div>';
}
function seasonCard(r) {
  var o = occasion(r);
  var pic = o.img
    ? '<img src="img/' + o.img + '.jpg" alt="' + esc(IMAGES[o.img].title) + '" data-act="imgView" data-img="' + o.img + '" style="cursor:zoom-in;object-position:' + IMAGES[o.img].focus + '"><button class="info-chip" data-act="info" aria-haspopup="dialog"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"></circle><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"></path></svg>عن الصورة</button>'
    : '<div class="pic-fallback">' + lamp(120) + '</div>';
  var season = r.season !== 'annual' ? 'زمن الكنيسة' : inNativityFast(r.coptic) ? 'صوم الميلاد' : 'زمن الكنيسة · القطمارس السنوي';
  return '<section class="season"><div class="pic">' + pic + '</div><div style="display:flex;flex-direction:column;gap:2px;padding:0 8px">' +
    '<p style="margin:0;font-size:12px;line-height:16px;letter-spacing:.04em;opacity:.85">' + season + '</p>' +
    '<div class="row" style="align-items:baseline"><p style="margin:0;font-family:var(--display);font-size:28px;line-height:40px;font-weight:700">' + cLabel(r) + '</p><p style="margin:0;font-size:13px">' + gLabel(r).split(' ').slice(1).join(' ') + '</p></div>' +
    (o.line ? '<p style="margin:2px 0 0;font-size:13px;line-height:18px;opacity:.85">' + o.line + '</p>' : '') + '</div></section>';
}

// ---------- الشاشة الرئيسية ----------
// كارت «احفظ آية النهارده»: أهم حاجة في الرئيسية
function levelPips(key, onDark) {
  var out = '';
  for (var i = 1; i <= 4; i++) {
    var done = store.scores[key + ':' + i] !== undefined;
    out += '<span title="المرحلة ' + ar(i) + '" style="width:26px;height:30px;border-radius:999px 999px 4px 4px;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;' +
      (done ? 'background:var(--gold);color:var(--ink);box-shadow:0 0 0 1.5px var(--ink)' : onDark ? 'box-shadow:inset 0 0 0 1.5px rgba(255,250,240,.45);color:rgba(255,250,240,.7)' : 'box-shadow:inset 0 0 0 1.5px var(--rule);color:var(--ink-muted)') + '">' + ar(i) + '</span>';
  }
  return '<span style="display:inline-flex;gap:4px" aria-label="المراحل اللي خلصتها">' + out + '</span>';
}
function memorizeCard(r, C) {
  var lit = !!store.stars[r.key], u = unlocked(), all4 = store.scores[r.key + ':4'] !== undefined;
  var cta = all4 ? '<button class="btn" data-act="nav" data-to="verses" style="background:var(--gold);color:var(--ink)">' + star(20, 'var(--on-lapis)', 'var(--ink)') + 'حفظتها كاملة. شوف آياتك</button>'
    : '<button class="btn" data-act="game" style="background:var(--gold);color:var(--ink);font-size:18px;min-height:56px">' + star(22, 'var(--on-lapis)', 'var(--ink)') +
      (isFuture() ? 'اتمرّن على الآية' : lit ? 'كمّل التحدي: المرحلة ' + ar(u) : store.scores[r.key + ':1'] !== undefined ? 'كمّل: المرحلة ' + ar(u) : 'يلا نحفظها') + '</button>';
  return '<section aria-labelledby="mem-t" style="background:var(--lapis);color:var(--on-lapis);border-radius:22px;padding:20px;display:flex;flex-direction:column;gap:14px;box-shadow:0 0 0 2px var(--ink),0 0 0 4px var(--gold)">' +
    '<div class="row"><h2 id="mem-t" style="color:var(--gold-soft)">احفظ آية النهارده</h2>' + levelPips(r.key, true) + '</div>' +
    '<p class="verse" style="color:var(--on-lapis)">' + C.verse.words.join(' ') + '</p>' +
    '<div class="row" style="flex-wrap:wrap;gap:8px"><span class="ref" style="color:var(--ink)">' + C.verse.ref + '</span>' + (C.from ? '<span style="font-size:13px;opacity:.8">من ' + C.from + '</span>' : '') + '</div>' +
    cta + (lit && !all4 ? '<p style="margin:-4px 0 0;font-size:13px;opacity:.85;text-align:center">' + star(14) + ' نجمة النهارده نوّرت.</p>' : '') +
    '<button data-act="nav" data-to="readings" style="align-self:center;background:none;border:none;color:var(--gold-soft);font-weight:600;font-size:14px;min-height:44px;cursor:pointer;padding:0">' + (C.reflection ? 'اقرا التأمل و«وأنا؟» ←' : 'كل قراءات اليوم ←') + '</button></section>';
}
// كارت «حاسس بإيه؟»: الحاجة التانية المميزة
function feelingCard() {
  return '<button data-act="nav" data-to="feeling" style="border:none;cursor:pointer;text-align:start;background:var(--page-raised);color:var(--ink);border-radius:22px;padding:14px 16px 14px 14px;display:flex;align-items:center;gap:14px;box-shadow:inset 0 0 0 2px var(--ink)">' +
    '<span style="flex-shrink:0;width:72px;height:84px;border-radius:999px 999px 12px 12px;overflow:hidden;background:' + MOODS[5].bg + ';box-shadow:0 0 0 2px var(--gold)"><svg viewBox="0 0 390 440" preserveAspectRatio="xMidYMax slice" width="72" height="84" aria-hidden="true">' + PARTS.flames[5] + '</svg></span>' +
    '<span style="display:flex;flex-direction:column;gap:4px;flex:1"><b style="font-family:var(--display);font-size:20px;line-height:28px;color:var(--lapis)">حاسس بإيه النهارده؟</b><span class="muted" style="font-size:14px;line-height:22px">حرّك الشعلة لحد ما تبقى شبهك، ونقرالك مزمور يناسبك.</span></span>' +
    '<span aria-hidden="true" style="font-size:22px;color:var(--lapis)">←</span></button>';
}
// كل الآيات اللي حفظها (نجمتها نوّرت)، الأحدث الأول
function memorized() {
  return Object.keys(store.stars).filter(function (k) { return store.stars[k] && CONTENT[k]; }).map(function (k) {
    var p = k.split('-').map(Number); return { key: k, y: p[0], m: p[1], d: p[2], jdn: E.copticToJdn(p[0], p[1], p[2]) };
  }).sort(function (a, b) { return b.jdn - a.jdn; });
}
function screenVerses() {
  var list = memorized(), mastered = list.filter(function (v) { return store.scores[v.key + ':4'] !== undefined; }).length;
  var r = day(), withVerse = 0; for (var d = 1; d <= 30; d++) if (CONTENT[r.coptic.year + '-' + r.coptic.month + '-' + d]) withVerse++;
  var mN = monthStars(r), pct = withVerse ? Math.round(100 * mN / withVerse) : 0;
  var h = '<div class="screen">' + header('آياتي', 'الآيات اللي حفظتها') + '<main>' +
    '<section class="card" style="display:flex;flex-direction:column;gap:14px">' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center">' +
    '<div><b style="display:block;font-family:var(--display);font-size:40px;line-height:50px;color:var(--lapis)">' + ar(list.length) + '</b><span class="muted" style="font-size:14px">آية حفظتها</span></div>' +
    '<div><b style="display:block;font-family:var(--display);font-size:40px;line-height:50px;color:var(--cinnabar)">' + ar(mastered) + '</b><span class="muted" style="font-size:14px">خلصت مراحلها الأربعة</span></div></div>' +
    '<div><div class="row" style="font-size:13px"><span>' + r.coptic.monthName + '</span><span class="muted">' + ar(mN) + ' من ' + ar(withVerse) + '</span></div>' +
    '<div style="height:12px;border-radius:999px;background:var(--papyrus);overflow:hidden;margin-top:6px"><div style="height:100%;width:' + pct + '%;background:var(--gold);border-radius:999px"></div></div></div></section>';
  if (!list.length) {
    var C = CONTENT[r.key];
    h += '<div class="card-soft" style="display:flex;flex-direction:column;gap:12px;text-align:center;align-items:center"><span class="halo" style="width:64px;height:64px;border-radius:999px;background:var(--gold-soft);box-shadow:inset 0 0 0 2px var(--gold),0 0 0 1px var(--ink);display:flex;align-items:center;justify-content:center">' + icon('quill', 30) + '</span>' +
      '<h2>لسه مافيش آيات هنا</h2><p style="margin:0;line-height:26px">كل آية بتخلص المرحلة التانية بتاعتها بتتحفظ هنا، ونجمتها بتنوّر في سماك.</p>' +
      (C ? '<button class="btn" data-act="game" style="align-self:stretch">احفظ آية النهارده</button>' : '') + '</div>';
  } else {
    h += '<h2>آياتك</h2>' + list.map(function (v) {
      var C = CONTENT[v.key];
      return '<article class="card-soft" style="display:flex;flex-direction:column;gap:10px">' +
        '<div class="row"><span class="muted" style="font-size:13px">' + ar(v.d) + ' ' + E.COPTIC_MONTHS[v.m - 1] + '</span>' + levelPips(v.key, false) + '</div>' +
        '<p class="verse" style="font-size:19px;line-height:34px">' + C.verse.words.join(' ') + '</p>' +
        '<div class="row"><span class="ref">' + C.verse.ref + '</span><button class="pill" data-act="review" data-k="' + v.key + '">راجعها</button></div></article>';
    }).join('');
  }
  return h + '</main>' + nav('me') + '</div>';
}
// قراية المزمور كامل
function screenPsalm() {
  var id = feel.ps || feel.pick || MOODS[feel.mood].ps[0], P = PSALMS.psalms[id];
  var h = '<div class="screen">' + header('مز ' + ar(id), P.title + (P.agpeya !== ar(id) ? ' · رقمه ' + P.agpeya + ' في الأجبية' : '')) + '<main style="gap:16px">' +
    '<p class="muted" style="margin:0;font-size:14px;line-height:22px">' + MOODS[feel.view != null ? feel.view : feel.mood].label + '؟ اقرا المزمور ده على مهلك، وخلّيه صلاتك.</p>' +
    '<article class="card" style="display:flex;flex-direction:column;gap:6px">' + P.verses.map(function (v, i) {
      return '<p style="margin:0;font-family:var(--scripture);font-size:21px;line-height:40px"><sup style="font-family:var(--display);font-size:12px;color:var(--gold);margin-inline-end:4px">' + ar(i + 1) + '</sup>' + v + '</p>';
    }).join('') + '<span class="ref" style="align-self:flex-start;margin-top:8px">مز ' + ar(id) + '</span></article>' +
    '<button class="btn" data-act="nav" data-to="feeling">ارجع لـ«حاسس بإيه»</button>' +
    '<p class="note" style="margin:0">لو محتاج تتكلم، كلّم أب اعترافك أو خادمك.</p></main>' + nav('feeling') + '</div>';
  return h;
}
function screenHome() {
  var r = day(), C = CONTENT[r.key], lit = !!store.stars[r.key];
  var hdr = '<header class="hdr" style="justify-content:space-between"><span class="pat"></span>' +
    '<button class="ring" data-act="nav" data-to="home" aria-label="ⲤⲒⲞⲨ · الرئيسية" style="box-shadow:none;gap:12px;color:var(--on-lapis)"><span class="ring" style="width:46px;height:46px">' + lamp(46) + '</span>' +
    '<span dir="ltr" style="display:flex;flex-direction:column;align-items:flex-start;gap:6px">' + wordmark(104, 30) +
    '<span style="font-family:Marcellus,Georgia,serif;font-size:11.5px;line-height:14px;letter-spacing:.18em;opacity:.85">SIOU · <span style="font-family:var(--body);letter-spacing:0">نجمة</span></span></span></button>' +
    '<span style="display:inline-flex;align-items:center;gap:10px">' + installBtn() +
    '<button data-act="nav" data-to="sky" aria-label="' + ar(monthStars(r)) + ' نجوم في ' + r.coptic.monthName + '" style="position:relative;background:none;border:none;color:var(--on-lapis);min-height:44px;display:inline-flex;align-items:center;gap:6px;font-family:var(--display);font-size:18px;font-weight:700;cursor:pointer">' + star(18) + ar(monthStars(r)) + '</button></span></header>';
  var h = '<div class="screen">' + hdr + '<main>' + inAppNote() + seasonCard(r) + demoBar(r, true) + kiahkCard(r);
  if (r.status === 'missing') {
    h += '<div class="card-soft" style="display:flex;flex-direction:column;gap:12px"><h2>قراءات النهارده لسه بتتجهز</h2>' +
      '<p style="margin:0;font-size:15px;line-height:26px">قراءات اليوم ده لسه ما اتضافتش. لحد ما تجهز، جرّب يوم كامل من هاتور.</p>' +
      '<button class="btn" data-act="demo">روح لأول يوم في هاتور</button></div>';
  } else if (C) {
    h += memorizeCard(r, C);
  } else {
    h += '<section style="display:flex;flex-direction:column;gap:12px"><h2>قراءات النهارده</h2><div class="card-soft" style="display:flex;flex-direction:column;gap:10px">' +
      '<p style="margin:0">إنجيل القداس: <b>' + r.display.LG.join('، ') + '</b></p>' +
      '<p class="muted" style="margin:0;font-size:14px;line-height:22px">آية اليوم والتأمل لسه بيتكتبوا للأيام دي. القراءات نفسها جاهزة.</p>' +
      '<button class="btn" data-act="nav" data-to="readings">كل قراءات اليوم</button></div></section>';
  }
  // المكتبة
  var tiles = [['readings', 'القطمارس', icon('calendar', 28)], ['agpeya', 'الأجبية', icon('prayer-book', 28)], ['saint', 'السنكسار', icon('saint', 28)],
    ['bible', 'الكتاب المقدس', icon('chi-rho', 28)], ['verses', 'آياتي', icon('quill', 28)], ['sky', 'السما', star(28, 'var(--gold)', 'var(--ink)')]];
  h += '<section style="display:flex;flex-direction:column;gap:12px"><h2>المكتبة</h2><div class="tiles">' + tiles.map(function (t) {
    return '<button class="tile" data-act="' + (t[0] === 'bible' ? 'soon' : 'nav') + '" data-to="' + t[0] + '"><span class="arch"' + (t[0] === 'sky' ? ' style="background:var(--lapis);box-shadow:inset 0 0 0 1.5px var(--ink)"' : '') + '><span class="halo">' + t[2] + '</span></span>' + t[1] + '</button>';
  }).join('') + '</div></section>';
  if (!store.installHidden && !standalone()) h += '<div class="note" style="display:flex;flex-direction:column;gap:8px"><b style="font-family:var(--display)">ثبّت سيو على موبايلك</b><span>هيبقى ليه أيقونة زي أي تطبيق، ويفتح حتى من غير نت.</span><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pill" data-act="install" style="background:var(--gold);box-shadow:inset 0 0 0 1.5px var(--ink)">' + DL_ICON + 'ثبّت سيو</button><button class="pill" data-act="hideInstall">بعدين</button></div></div>';
  h += '</main>' + nav('home') + infoSheet(r) + pickerSheet() + installSheet() + '</div>';
  return h;
}

// ---------- الإشعارات ----------
// Web Push: الموبايل بيشترك، والاشتراك بيتحفظ في Supabase، ودالة هناك بتبعت كل ساعة للي ميعاده جه.
// لو حفظ الآية أو جزء المزمور الكبير النهارده، بنبلّغ السيرفر فمايبعتش تذكير.
var PUSH_API = 'https://eyjajczgtajvsjwjgnwx.supabase.co/functions/v1/siou-push';
function pushPrefs() { var P = store.push || (store.push = { on: false, verse: true, vh: 20, big: false, bh: 21 }); P.hon = P.hon || []; P.hh = P.hh || {}; return P; }
// مواعيد الصلوات اللي المستخدم عايز تذكير بيها: { prime: 7, ... } (الساعة عنده)
function prayHours() { var P = pushPrefs(), o = {}; P.hon.forEach(function (k) { var H = hourBy(k); if (H) o[k] = P.hh[k] != null ? P.hh[k] : H.h; }); return o; }
// على أندرويد وآيفون: التذكيرات بتتجدول على الموبايل نفسه، من غير سيرفر ومن غير نت
function nativeItems() {
  var P = pushPrefs(), B = bigState(), done = prayedToday(), hrs = prayHours(), out = [];
  if (!P.on) return out;
  if (P.verse) out.push({ kind: 'verse', hour: P.vh, done: !!store.stars[todayCKey()] });
  if (P.big && B.start) out.push({ kind: 'big', hour: P.bh, done: !!B.stars[todayCKey()] });
  Object.keys(hrs).forEach(function (k) { out.push({ kind: k, hour: hrs[k], done: done.indexOf(k) >= 0 }); });
  return out;
}
// أندرويد ١٤+: لو إذن الميعاد بالظبط مقفول، بنوري زرار يفتحه
function exactCheck() {
  if (!NATIVE || !pushPrefs().on) return;
  NATIVE.reminders.exact().then(function (ok) { if (!!ui.exactOff === !ok) return; ui.exactOff = !ok; pushSync(true); if (route === 'me') render(); }).catch(function () {});
}
function pushSupported() { return !!NATIVE || 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
function pushApi(path, body) { return fetch(PUSH_API + path, { method: body ? 'POST' : 'GET', headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined }).then(function (r) { if (!r.ok) throw new Error('push ' + r.status); return r.json(); }); }
function b64key(s) { var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
function pushSub() { return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }); }
// لو مفتاح السيرفر اتغيّر (نقلنا السيرفر)، الاشتراك القديم مابقاش يشتغل: نشترك من جديد من غير ما نسأل تاني (الإذن موجود)
function keyEq(buf, key) { if (!buf) return false; var a = new Uint8Array(buf); if (a.length !== key.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== key[i]) return false; return true; }
function pushFresh() {
  return Promise.all([navigator.serviceWorker.ready, pushApi('/key')]).then(function (x) {
    var reg = x[0], key = b64key(x[1].key);
    return reg.pushManager.getSubscription().then(function (sub) {
      if (sub && keyEq(sub.options && sub.options.applicationServerKey, key)) return sub;
      if (!sub && Notification.permission !== 'granted') return null;
      return (sub ? sub.unsubscribe() : Promise.resolve()).then(function () { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); });
    });
  });
}
// quiet: من غير توست لو فشل (بنستخدمها لما التطبيق يفتح)
function pushSync(quiet) {
  var P = pushPrefs(); if (!P.on || !pushSupported()) return Promise.resolve(false);
  if (NATIVE) return NATIVE.reminders.allowed().then(function (ok) {
    if (!ok) { P.on = false; save(); render(); return false; }
    return NATIVE.reminders.set(nativeItems()).then(function () { return true; });
  }).catch(function () { if (!quiet) toast('ماقدرناش نحفظ الإعدادات. جرّب تاني.'); return false; });
  return pushFresh().then(function (sub) {
    if (!sub) { P.on = false; save(); render(); return false; }
    var tz = 'Africa/Cairo'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) {}
    return pushApi('/subscribe', { sub: sub.toJSON(), tz: tz, verse_on: P.verse, verse_hour: P.vh, big_on: P.big && !!bigState().start, big_hour: P.bh, hours: prayHours() }).then(function () { return true; });
  }).catch(function () { if (!quiet) toast('ماقدرناش نحفظ الإعدادات. جرّب تاني لما النت يرجع.'); return false; });
}
var pushTimer = null;
function pushSyncSoon() { clearTimeout(pushTimer); pushTimer = setTimeout(function () { pushSync(); }, 600); }
// الميعاد اللي اتختار ولسه ما اتأكدش
ui.pushDraft = {};
function pushConfirm(k) {
  var P = pushPrefs(), key = k === 'big' ? 'bh' : 'vh', d = ui.pushDraft[k], h = d === undefined ? P[key] : d;
  ui.pushBusy = true; render();
  var old = P[key]; P[key] = h; save();
  pushSync(true).then(function (ok) {
    ui.pushBusy = false;
    if (ok) { delete ui.pushDraft[k]; toast('تمام. هنفكّرك كل يوم الساعة ' + hourLabel(h) + '.'); }
    else { P[key] = old; save(); toast(NATIVE ? 'ماقدرناش نغيّر الميعاد. جرّب تاني.' : 'ماقدرناش نغيّر الميعاد. اتأكد من النت وجرّب تاني.'); }
    render();
  });
}
function pushOn() {
  if (!pushSupported()) { toast(IOS ? 'ثبّت سيو على الشاشة الرئيسية الأول.' : 'المتصفح ده مش بيدعم الإشعارات.'); return; }
  ui.pushBusy = true; render();
  (NATIVE ? NATIVE.reminders.ask().then(function (ok) { if (!ok) throw new Error('denied'); }) : webPushOn()).then(function () {
    var P = pushPrefs(); P.on = true; if (bigState().start && !P.big) P.big = true; save();
    return pushSync();
  }).then(function () { ui.pushBusy = false; if (pushPrefs().on) toast('تمام. هنفكّرك في الميعاد اللي اخترته.'); render(); exactCheck(); }, function (e) {
    ui.pushBusy = false; render();
    toast(e && e.message === 'denied' ? 'الإشعارات مقفولة من إعدادات الموبايل. افتحها لسيو وجرّب تاني.' : 'حصلت مشكلة. اتأكد من النت وجرّب تاني.');
  });
}
function webPushOn() {
  return Notification.requestPermission().then(function (perm) {
    if (perm !== 'granted') throw new Error('denied');
    return Promise.all([navigator.serviceWorker.ready, pushApi('/key')]);
  }).then(function (x) {
    var key = b64key(x[1].key);
    return x[0].pushManager.getSubscription().then(function (old) {
      if (old && keyEq(old.options && old.options.applicationServerKey, key)) return old;
      return (old ? old.unsubscribe() : Promise.resolve()).then(function () { return x[0].pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); });
    });
  });
}
function pushOff() {
  var P = pushPrefs(); P.on = false; save(); render();
  if (!pushSupported()) return;
  if (NATIVE) { NATIVE.reminders.set([]).catch(function () {}); return; }
  pushSub().then(function (sub) { if (!sub) return; var ep = sub.endpoint; return sub.unsubscribe().then(function () { return pushApi('/unsubscribe', { endpoint: ep }); }); }).catch(function () {});
}
// «خلّصت النهارده»: مايجيلوش تذكير النهارده
function pushDone(kind) {
  if (!pushPrefs().on || !pushSupported()) return;
  if (NATIVE) { pushSync(true); return; }
  pushSub().then(function (sub) { if (sub) return pushApi('/done', { endpoint: sub.endpoint, kind: kind }); }).catch(function () {});
}
function hourLabel(h) {
  var n = h % 12 || 12, part = h < 12 ? 'الصبح' : h < 15 ? 'الضهر' : h < 18 ? 'العصر' : 'بالليل';
  if (h === 0) part = 'نص الليل'; else if (h < 5) part = 'بالليل';
  return ar(n) + ' ' + part;
}
function switchBtn(on, act, label, extra) {
  return '<button role="switch" aria-checked="' + !!on + '" data-act="' + act + '"' + (extra || '') + ' aria-label="' + label + '" style="flex-shrink:0;width:56px;height:32px;border:none;border-radius:999px;cursor:pointer;position:relative;background:' + (on ? 'var(--lapis)' : 'var(--rule)') + ';box-shadow:inset 0 0 0 1.5px var(--ink)"><span style="position:absolute;top:4px;' + (on ? 'right:28px' : 'right:4px') + ';width:24px;height:24px;border-radius:999px;background:var(--page-raised);box-shadow:0 0 0 1.5px var(--ink)"></span></button>';
}
function pushRow(k, title, sub, on, h) {
  var d = ui.pushDraft[k], pick = d === undefined ? h : d, dirty = d !== undefined && d !== h;
  var opts = ''; for (var x = 5; x <= 23; x++) opts += '<option value="' + x + '"' + (x === pick ? ' selected' : '') + '>' + hourLabel(x) + '</option>';
  return '<div style="display:flex;flex-direction:column;gap:8px;padding:12px 0;box-shadow:inset 0 -1px 0 var(--rule)">' +
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><span style="display:flex;flex-direction:column"><b style="font-family:var(--display)">' + title + '</b><span class="muted" style="font-size:13px">' + sub + '</span></span>' + switchBtn(on, 'pushToggle', title, ' data-k="' + k + '"') + '</div>' +
    (on ? '<label style="display:flex;align-items:center;gap:10px;font-size:14px">الميعاد<select data-in="push-' + k + '" style="flex:1;min-height:44px;border-radius:12px;border:1.5px solid var(--ink);background:var(--page-raised);color:var(--ink);font:inherit;padding:0 12px">' + opts + '</select></label>' +
      (dirty ? '<button class="btn" data-act="pushConfirm" data-k="' + k + '"' + (ui.pushBusy ? ' disabled' : '') + '>' + (ui.pushBusy ? 'ثانية واحدة…' : 'أكّد الميعاد الجديد') + '</button>'
        : '<span class="muted" style="font-size:13px">هيوصلك كل يوم الساعة ' + hourLabel(h) + '.</span>') : '') + '</div>';
}
function prayPushRows() {
  var P = pushPrefs(), hrs = prayHours();
  return '<div style="display:flex;flex-direction:column;padding-top:12px"><b style="font-family:var(--display)">مواعيد الصلوات</b><span class="muted" style="font-size:13px">اختار الصلوات اللي عايز سيو يفكّرك بيها. لو صلّيتها ودوست «صلّيت»، مش هيبعتلك.</span>' +
    HOURS.map(function (H) {
      var on = P.hon.indexOf(H.k) >= 0, opts = '';
      if (on) for (var x = 0; x <= 23; x++) opts += '<option value="' + x + '"' + (x === hrs[H.k] ? ' selected' : '') + '>' + hourLabel(x) + '</option>';
      return '<div style="display:flex;flex-direction:column;gap:8px;padding:10px 0;box-shadow:inset 0 -1px 0 var(--rule)"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><span style="display:flex;flex-direction:column"><b>' + H.name + '</b><span class="muted" style="font-size:13px">' + (on ? 'كل يوم الساعة ' + hourLabel(hrs[H.k]) : H.when) + '</span></span>' + switchBtn(on, 'prayPush', 'تذكير صلاة ' + H.name, ' data-k="' + H.k + '"') + '</div>' +
        (on ? '<label style="display:flex;align-items:center;gap:10px;font-size:14px">الميعاد<select data-in="prayh-' + H.k + '" style="flex:1;min-height:44px;border-radius:12px;border:1.5px solid var(--ink);background:var(--page-raised);color:var(--ink);font:inherit;padding:0 12px">' + opts + '</select></label>' : '') + '</div>';
    }).join('') + '</div>';
}
function pushCard() {
  var P = pushPrefs(), h = '<section style="display:flex;flex-direction:column;gap:12px"><h2>الإشعارات</h2><div class="card-soft" style="display:flex;flex-direction:column;gap:10px">';
  if (!pushSupported()) {
    h += '<b style="font-family:var(--display)">تذكير بآية النهارده</b><span class="muted" style="font-size:14px;line-height:22px">' + (IOS && !standalone() ? 'على الآيفون، الإشعارات بتشتغل بس لما سيو يبقى متثبّت على الشاشة الرئيسية. ثبّته من تحت، وافتحه من الأيقونة، وارجع هنا.' : 'المتصفح ده مش بيدعم الإشعارات. جرّب Chrome أو ثبّت سيو على موبايلك.') + '</span>';
  } else if (!P.on) {
    h += '<b style="font-family:var(--display)">تذكير بآية النهارده</b><span class="muted" style="font-size:14px;line-height:22px">سيو يفكّرك تحفظ آية اليوم، وبمواعيد صلوات الأجبية اللي تختارها. ولو خلّصت بدري، مش هيبعتلك حاجة.' + (bigState().start ? ' وهيفكّرك بالمزمور الكبير كمان.' : '') + '</span>' +
      (typeof Notification !== 'undefined' && Notification.permission === 'denied' ? '<span class="note" style="font-size:13px">الإشعارات مقفولة لسيو من إعدادات المتصفح. افتحها من هناك الأول.</span>' : '') +
      '<button class="btn" data-act="pushOn"' + (ui.pushBusy ? ' disabled' : '') + '>' + (ui.pushBusy ? 'ثانية واحدة…' : 'شغّل التذكير') + '</button>';
  } else {
    h += pushRow('verse', 'آية النهارده', 'لو ما حفظتهاش لسه', P.verse, P.vh);
    if (bigState().start) h += pushRow('big', 'المزمور الكبير', 'جزء صغير كل يوم', P.big, P.bh);
    h += prayPushRows();
    if (ui.exactOff) h += '<div class="note" style="display:flex;flex-direction:column;gap:8px"><b style="font-family:var(--display)">التذكير ممكن يتأخر</b><span>أندرويد بيأخّر التذكيرات أحيانًا. لو عايزها في ميعادها بالظبط، افتح إذن المنبّه لسيو.</span><button class="btn" data-act="pushExact">ظبّط الميعاد</button></div>';
    h += '<button class="pill" data-act="pushOff" style="align-self:flex-start">وقّف الإشعارات كلها</button>';
  }
  return h + '</div></section>';
}

// ---------- أنا: الإعدادات والمشاركة والتثبيت ----------
// كل حاجة هنا متخزنة على الموبايل بس. الإشعارات هتتضاف في الكارت بتاعها.
function screenMe() {
  var r = day(), B = bigState(), total = Object.keys(store.stars).filter(function (k) { return store.stars[k]; }).length;
  var bigN = Object.keys(B.done).filter(function (k) { return B.done[k]; }).length;
  function stat(n, label) { return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px"><b style="font-family:var(--display);font-size:26px;line-height:32px">' + ar(n) + '</b><span class="muted" style="font-size:13px">' + label + '</span></div>'; }
  var h = '<div class="screen">' + header('أنا', 'رحلتك وإعداداتك') + '<main>' +
    '<section class="card" style="display:flex;gap:8px;align-items:stretch">' + stat(total, 'نجمة') + '<span style="width:1px;background:var(--rule)"></span>' + stat(memorized().length, 'آية محفوظة') + '<span style="width:1px;background:var(--rule)"></span>' + stat(bigN, 'جزء من المزمور الكبير') + '</section>' +
    '<button class="btn" data-act="nav" data-to="verses" style="background:var(--gold-soft);color:var(--ink);box-shadow:inset 0 0 0 2px var(--gold)">' + icon('quill', 20) + 'آياتي المحفوظة</button>' +
    pushCard() +
    '<section style="display:flex;flex-direction:column;gap:12px"><h2>سجلّ «حاسس بإيه»</h2><div class="card-soft" style="display:flex;flex-direction:column;gap:12px">' +
    '<label style="display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px"><span style="display:flex;flex-direction:column"><b style="font-family:var(--display)">احفظ إحساسي كل يوم</b><span class="muted" style="font-size:13px">عشان تشوفه على الكالندر بعدين</span></span>' +
    '<button role="switch" aria-checked="' + !store.feelOff + '" data-act="feelToggle" aria-label="احفظ إحساسي كل يوم" style="flex-shrink:0;width:56px;height:32px;border:none;border-radius:999px;cursor:pointer;position:relative;background:' + (store.feelOff ? 'var(--rule)' : 'var(--lapis)') + ';box-shadow:inset 0 0 0 1.5px var(--ink)"><span style="position:absolute;top:4px;' + (store.feelOff ? 'right:4px' : 'right:28px') + ';width:24px;height:24px;border-radius:999px;background:var(--page-raised);box-shadow:0 0 0 1.5px var(--ink)"></span></button></label>' +
    (Object.keys(feelLog()).length ? '<button class="pill" data-act="feelClear" style="align-self:flex-start' + (ui.clearAsk ? ';background:var(--cinnabar);color:var(--on-lapis)' : '') + '">' + (ui.clearAsk ? 'دوس تاني عشان تمسح السجل كله' : 'امسح السجل') + '</button>' : '') +
    '</div></section>' +
    motionCard() +
    shareCard();
  if (!standalone()) h += '<section class="card-soft" style="display:flex;flex-direction:column;gap:10px"><h2 style="margin:0">ثبّت سيو على موبايلك</h2><p style="margin:0;font-size:15px;line-height:26px">هيبقى ليه أيقونة زي أي تطبيق، ويفتح حتى من غير نت.' + (IOS ? ' وعلى الآيفون الإشعارات مش هتشتغل غير لو متثبّت.' : '') + '</p><button class="btn" data-act="install">' + DL_ICON + 'ثبّت سيو</button></section>';
  h += '<p class="note" style="margin:0">نجومك وآياتك محفوظة على الموبايل ده بس. لو مسحت ' + (NATIVE ? 'التطبيق' : 'بيانات المتصفح') + ' هتتمسح معاها.</p>' +
    (NATIVE ? '<p class="muted" style="margin:0;text-align:center;font-size:13px;line-height:22px">سيو من سراج · نور لجيل جديد<br>تطوير <bdi>CARET</bdi></p>' : '') +
    '</main>' + nav('me') + installSheet() + '</div>';
  return h;
}

// ---------- الحركة ----------
// لو الموبايل مقفّل الحركة (Reduce motion) التطبيق بيحترمه، إلا لو المستخدم شغّلها من هنا.
// الاختيار بيتحفظ في store.motion، وindex.html بيقراه قبل ما الصفحة تترسم عشان الانترو كمان يتحرك.
function phoneStill() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function motionCard() {
  var on = !!store.motion;
  return '<section style="display:flex;flex-direction:column;gap:12px"><h2>الحركة</h2><div class="card-soft" style="display:flex;flex-direction:column;gap:8px">' +
    '<label style="display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px"><span style="display:flex;flex-direction:column"><b style="font-family:var(--display)">شغّل الحركة دايمًا</b><span class="muted" style="font-size:13px">الانترو والنجوم بيتحركوا حتى لو الموبايل مقفّل الحركة من إعداداته</span></span>' +
    '<button role="switch" aria-checked="' + on + '" data-act="motionToggle" aria-label="شغّل الحركة دايمًا" style="flex-shrink:0;width:56px;height:32px;border:none;border-radius:999px;cursor:pointer;position:relative;background:' + (on ? 'var(--lapis)' : 'var(--rule)') + ';box-shadow:inset 0 0 0 1.5px var(--ink)"><span style="position:absolute;top:4px;' + (on ? 'right:28px' : 'right:4px') + ';width:24px;height:24px;border-radius:999px;background:var(--page-raised);box-shadow:0 0 0 1.5px var(--ink)"></span></button></label>' +
    (phoneStill() && !on ? '<p class="muted" style="margin:0;font-size:13px;line-height:20px">موبايلك دلوقتي مقفّل الحركة، فسيو بيظهر من غيرها.</p>' : '') +
    xmasRow() +
    '</div></section>';
}

// ---------- ثيم الميلاد ----------
// شغّال من ٢٨ كيهك (برامون العيد) لحد ١١ طوبة (الغطاس). تلج خفيف على الهيدر، شريط أحمر، وكارت المذود في الرئيسية.
// للمعاينة قبل ميعاده: افتح سيو بـ ?xmas في اللينك. وفي «أنا» زرار يقفله.
var XMAS_FROM = [2027, 1, 6], XMAS_TO = [2027, 1, 19], XMAS_DAY = [2027, 1, 7];
function xmasPreview() { try { if (/[?&]xmas\b/.test(location.search)) sessionStorage.setItem('siou.xmas', '1'); return sessionStorage.getItem('siou.xmas') === '1'; } catch (e) { return false; } }
function xmasSeason() { var n = dayNum(todayDate()); return n >= dayNum(XMAS_FROM) && n <= dayNum(XMAS_TO); }
function xmasOn() { return !store.xmasOff && (xmasSeason() || xmasPreview()); }
function xmasApply() { document.documentElement.classList.toggle('xmas', xmasOn()); }
function xmasRow() {
  if (!xmasSeason() && !xmasPreview()) return '';
  var on = !store.xmasOff;
  return '<label style="display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding-top:10px;border-top:1px solid var(--rule)"><span style="display:flex;flex-direction:column"><b style="font-family:var(--display)">ثيم الميلاد</b><span class="muted" style="font-size:13px">الأحمر والتلج ونجمة الميلاد</span></span>' +
    switchBtn(on, 'xmasToggle', 'ثيم الميلاد') + '</label>';
}

// ---------- القراءات ----------
function screenReadings() {
  var r = day(), C = CONTENT[r.key];
  var h = '<div class="screen">' + header('قراءات اليوم', r.status !== 'missing' && r.weekday === 0 ? r.title + ' · ' + cLabel(r) : cLabel(r)) + '<main>' + demoBar(r);
  if (r.status === 'missing') return h + '<div class="card-soft"><h2>قراءات النهارده لسه بتتجهز</h2><p>جرّب يوم من هاتور لحد ما اليوم ده يتراجع.</p><button class="btn" data-act="demo">روح لأول يوم في هاتور</button></div></main>' + nav('') + '</div>';
  if (C && C.reflection) {
    h += '<section style="text-align:center;display:flex;flex-direction:column;gap:4px"><h1 style="margin:0;font-family:var(--display);font-size:32px;line-height:46px;color:var(--lapis)">' + C.theme + '</h1>' + (C.gospel ? '<p class="muted" style="margin:0;font-size:14px">إنجيل القداس · ' + C.gospel + '</p>' : C.from ? '<p class="muted" style="margin:0;font-size:14px">من ' + C.from + '</p>' : '') + '</section>' +
      '<section style="display:flex;flex-direction:column;gap:12px">' + (C.opening ? '<p class="muted" style="margin:0;font-size:14px;line-height:24px;text-align:center">' + C.opening + '</p>' : '') +
      '<article class="card"><p class="verse">' + C.verse.words.join(' ') + '</p><span class="ref">' + C.verse.ref + '</span></article></section>' +
      '<section style="display:flex;flex-direction:column;gap:12px"><h2>التأمل</h2><p style="margin:0;line-height:28px">' + C.reflection + '</p>' +
      (C.steps ? '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + C.steps.map(function (s, i) {
        return '<div style="background:var(--page-raised);border-radius:999px 999px 12px 12px;box-shadow:inset 0 0 0 1.5px var(--rule);padding:20px 4px 14px;display:flex;flex-direction:column;align-items:center;gap:6px"><span style="width:36px;height:36px;border-radius:999px;background:var(--ochre-soft);box-shadow:inset 0 0 0 2px var(--ochre);display:flex;align-items:center;justify-content:center;font-family:var(--display);font-weight:700">' + ar(i + 1) + '</span><b>' + s + '</b></div>';
      }).join('') + '</div>' : '') + '</section>' + andMe(C.question);
  } else if (C) {
    h += '<section style="display:flex;flex-direction:column;gap:12px"><h2>آية اليوم</h2>' +
      '<article class="card" style="display:flex;flex-direction:column;gap:12px"><p class="verse">' + C.verse.words.join(' ') + '</p><span class="ref" style="align-self:flex-start">' + C.verse.ref + '</span>' +
      (C.from ? '<p class="muted" style="margin:0;font-size:13px;line-height:20px">من ' + C.from + ' النهارده</p>' : '') + '</article>' +
      '<p class="muted" style="margin:0;font-size:13px;line-height:20px">تأمل اليوم ده لسه عند المراجعة، وهيظهر هنا أول ما يتراجع.</p></section>';
  }
  var groups = [['العشية', [['VP', 'المزمور'], ['VG', 'الإنجيل']]], ['باكر', [['MP', 'المزمور'], ['MG', 'الإنجيل']]], ['القداس', [['PA', 'البولس'], ['CA', 'الكاثوليكون'], ['AC', 'الإبركسيس'], ['LP', 'المزمور'], ['LG', 'الإنجيل']]]];
  h += groups.map(function (g) {
    return '<section style="display:flex;flex-direction:column;gap:8px"><h2>' + g[0] + '</h2><div class="list">' + g[1].map(function (s) {
      return '<div><b style="font-weight:600">' + s[1] + '</b><span class="muted" style="font-size:14px;text-align:left">' + r.display[s[0]].join('<br>') + '</span></div>';
    }).join('') + '</div></section>';
  }).join('');
  if (C) h += '<button class="btn" data-act="game">' + star(20, 'var(--gold)', 'var(--on-lapis)') + 'يلا نحفظ الآية</button>';
  return h + '</main>' + nav('') + '</div>';
}

// ---------- السنكسار ----------
// روابط السيرة الكاملة على موقع الأنبا تكلا (الموقع بيكتب كل شهر بتهجية مختلفة)
var SX_PATH = { 3: '03-Hatoor', 4: '04-Keyahk' };
function synaxFor(c) { for (var i = 0; i < SYNAX.length; i++) if (SYNAX[i].month === c.month && SYNAX[i].days[c.day]) return SYNAX[i].days[c.day]; return null; }
function screenSaint() {
  var r = day(), C = CONTENT[r.key], o = occasion(r);
  var pic = o.img ? '<div style="position:relative;align-self:center"><img src="img/' + o.img + '.jpg" alt="' + esc(IMAGES[o.img].title) + '" data-act="imgView" data-img="' + o.img + '" style="cursor:zoom-in;display:block;width:240px;height:300px;object-fit:cover;object-position:' + IMAGES[o.img].focus + ';border-radius:999px 999px 12px 12px;box-shadow:0 0 0 2px var(--ink),0 0 0 6px var(--page),0 0 0 8px var(--gold)"><button class="info-chip" data-act="info" style="left:50%;bottom:-14px;transform:translateX(-50%)">عن الصورة</button></div>' : '';
  var h = '<div class="screen">' + header('السنكسار', cLabel(r)) + '<main>' + demoBar(r) + pic + '<h1 style="margin:8px 0 0;font-family:var(--display);font-size:24px;color:var(--lapis);text-align:center">تذكارات النهارده</h1>';
  var SX = (C && C.synaxarium) || synaxFor(r.coptic);
  if (SX) h += SX.map(function (s, i) { return '<article class="' + (i ? 'card-soft' : 'card') + '" style="display:flex;flex-direction:column;gap:6px"><span class="muted" style="font-size:13px">' + ar(i + 1) + '</span><b style="font-family:var(--display);font-size:18px;line-height:28px">' + s + '</b></article>'; }).join('') +
    (SX_PATH[r.coptic.month] ? '<a class="btn" href="https://st-takla.org/Full-Free-Coptic-Books/Synaxarium-or-Synaxarion/' + SX_PATH[r.coptic.month] + '/' + pad(r.coptic.day) + '-' + SX_PATH[r.coptic.month].slice(3) + '.html" target="_blank" rel="noopener" style="background:var(--gold-soft);color:var(--ink)">اقرا السير كاملة</a>' : '') ;
  else h += '<div class="card-soft"><p style="margin:0">سنكسار اليوم ده لسه بيتجهز.' + (o.line ? ' النهارده: <b>' + o.line + '</b>.' : '') + '</p></div>';
  return h + '</main>' + nav('') + infoSheet(r) + '</div>';
}

// ---------- الأجبية ----------
// النص من موقع الأنبا تكلا حرف بحرف (engine/data/agpeya.json، بيتعمل بـ scripts/agp_parse.py).
// الملف كبير (~٣٠٠ ك.ب)، فبيتحمّل أول ما حد يفتح صلاة، والـ service worker بيحفظه عشان يشتغل من غير نت.
var HOURS = [
  { k: 'prime', name: 'باكر', mean: 'قيامة المسيح', when: 'الصبح بدري', h: 7 },
  { k: 'terce', name: 'الساعة التالتة', mean: 'حلول الروح القدس، ومحاكمة المسيح', when: '٩ الصبح', h: 9 },
  { k: 'sext', name: 'الساعة السادسة', mean: 'صلب المسيح', when: '١٢ الضهر', h: 12 },
  { k: 'none', name: 'الساعة التاسعة', mean: 'موت المسيح بالجسد على الصليب', when: '٣ العصر', h: 15 },
  { k: 'vespers', name: 'الغروب', mean: 'إنزال جسد المسيح من على الصليب', when: 'المغرب', h: 17 },
  { k: 'compline', name: 'النوم', mean: 'وضع جسد المسيح في القبر', when: 'قبل النوم', h: 21 },
  { k: 'veil', name: 'الستار', mean: 'صلاة أول الليل، خاصة بالآباء الرهبان', when: 'أول الليل', h: 22, night: true },
  { k: 'midnight', name: 'نصف الليل', mean: 'المجيء التاني، وفيها ٣ خدمات', when: 'بالليل', h: 0, night: true }];
function hourBy(k) { for (var i = 0; i < HOURS.length; i++) if (HOURS[i].k === k) return HOURS[i]; return null; }
function currentHour() { var hh = new Date().getHours(); return hh < 5 ? 7 : hh < 9 ? 0 : hh < 12 ? 1 : hh < 15 ? 2 : hh < 17 ? 3 : hh < 20 ? 4 : 5; }
function nightHour(k) { return k === 'compline' || k === 'veil' || k === 'midnight'; }
var AGP = null, agpLoading = false;
function loadAgpeya() {
  if (AGP || agpLoading) return; agpLoading = true;
  fetch('agpeya.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { AGP = d; agpLoading = false; render(); restorePray(); prayLayoutSoon(); })
    .catch(function () { agpLoading = false; ui.agpFail = true; render(); });
}
// سجل الصلوات: store.pray[يوم قبطي] = مفاتيح السواعي اللي اتصلّت
function prayLog() { return store.pray || (store.pray = {}); }
function prayedToday() { return prayLog()[todayKey()] || []; }
function markPrayed(k) {
  var L = prayLog(), d = todayKey(), a = L[d] || (L[d] = []);
  if (a.indexOf(k) < 0) a.push(k); save(); pushDone('h:' + k);
}
function unmarkPrayed(k) { var a = prayLog()[todayKey()]; if (!a) return; var i = a.indexOf(k); if (i >= 0) a.splice(i, 1); save(); if (NATIVE) pushSync(true); }
function agState() { var A = store.agp || (store.agp = {}); A.size = A.size || 22; A.pos = A.pos || {}; if (A.theme === 'light') A.theme = 'paper'; return A; }
var CHECK = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function hourDots(done, onDark) {
  return '<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:4px;text-align:center">' + HOURS.map(function (H) {
    var ok = done.indexOf(H.k) >= 0;
    return '<span style="display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10.5px;line-height:13px;' + (onDark ? 'color:var(--on-lapis);opacity:' + (ok ? 1 : .75) : 'color:var(--ink-muted)') + '"><span style="width:28px;height:28px;border-radius:999px;display:flex;align-items:center;justify-content:center;' +
      (ok ? 'background:var(--gold);color:var(--ink);box-shadow:0 0 0 1.5px var(--ink)' : 'box-shadow:inset 0 0 0 1.5px ' + (onDark ? 'rgba(255,250,240,.5)' : 'var(--rule)')) + '">' + (ok ? CHECK : '') + '</span>' + H.name.replace('الساعة ', '') + '</span>';
  }).join('') + '</div>';
}
function screenAgpeya() {
  var cur = currentHour(), H = HOURS[cur], done = prayedToday(), curDone = done.indexOf(H.k) >= 0;
  var h = '<div class="screen">' + header('الأجبية', 'صلوات السواعي') + '<main>' +
    '<section style="background:var(--lapis);color:var(--on-lapis);border-radius:18px;padding:24px 20px 20px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">' +
    '<span style="width:64px;height:64px;border-radius:999px;background:var(--gold-soft);color:var(--ink);box-shadow:inset 0 0 0 3px var(--gold);display:flex;align-items:center;justify-content:center">' + icon('prayer-book', 34) + '</span>' +
    '<span style="font-size:13px;opacity:.85">الساعة دلوقتي</span><b style="font-family:var(--display);font-size:28px;line-height:40px">صلاة ' + H.name + '</b><span style="font-size:14px">بنفتكر فيها ' + H.mean + '</span>' +
    '<button class="btn" data-act="nav" data-to="pray-' + H.k + '" style="margin-top:8px;background:var(--gold-soft);color:var(--ink);border-radius:999px;align-self:stretch">' + (curDone ? 'صلّيتها النهارده · افتحها تاني' : 'ابدأ الصلاة') + '</button>' +
    '<button data-act="trk" data-k="today" aria-expanded="' + !!ui.trk.today + '" style="align-self:stretch;margin-top:10px;padding:12px 0 0;border:none;border-top:1px solid rgba(255,250,240,.25);background:none;color:inherit;cursor:pointer;display:flex;flex-direction:column;gap:10px;font:inherit"><span style="font-size:13px;opacity:.9">صلواتك النهارده: ' + ar(done.length) + ' من ' + ar(HOURS.length) + '</span>' + (ui.trk.today ? hourDots(done, true) : '') + '</button></section>' +
    '<section style="display:flex;flex-direction:column;gap:8px"><h2>السواعي</h2><div class="list">' + HOURS.map(function (x, i) {
      var ok = done.indexOf(x.k) >= 0;
      return '<button class="list-row" data-act="nav" data-to="pray-' + x.k + '" style="' + (i === cur ? 'background:var(--gold-soft)' : '') + '"><span style="display:flex;align-items:center;gap:12px;min-width:0"><span style="flex-shrink:0;width:26px;height:26px;border-radius:999px;display:flex;align-items:center;justify-content:center;' + (ok ? 'background:var(--gold);box-shadow:0 0 0 1.5px var(--ink)' : 'box-shadow:inset 0 0 0 1.5px var(--rule)') + '">' + (ok ? CHECK : '') + '</span><span style="display:flex;flex-direction:column;min-width:0"><b>' + x.name + '</b><span class="muted" style="font-size:13px">' + x.mean + '</span></span></span>' +
        '<span class="muted" style="font-size:13px;white-space:nowrap">' + (i === cur ? '<b style="color:var(--lapis)">دلوقتي</b>' : x.when) + '</span></button>';
    }).join('') + '</div></section>' +
    '<button class="btn" data-act="nav" data-to="me" style="background:var(--page-raised);color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--rule)">فكّرني بمواعيد الصلوات</button>' +
    bigPsalmCard() + folded('pray', 'سجلّ صلواتك', prayMonthSummary(), prayCalendar()) +
    '</main>' + nav('') + '</div>';
  return h;
}
// السجلات (الإحساس، الصلوات) بتبقى مقفولة: سطر صغير فيه الخلاصة، ولو دوست عليه يفتح الكالندر
ui.trk = {};
var CAL_ICON_S = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>';
function folded(key, title, summary, inner) {
  var open = !!ui.trk[key];
  return '<section style="display:flex;flex-direction:column;gap:10px"><button data-act="trk" data-k="' + key + '" aria-expanded="' + open + '" style="display:flex;align-items:center;gap:10px;min-height:52px;padding:0 16px;border:none;border-radius:16px;background:var(--page-raised);box-shadow:0 0 0 1px var(--rule);color:var(--ink);cursor:pointer;text-align:right;font:inherit">' +
    '<span style="color:var(--lapis);display:flex">' + CAL_ICON_S + '</span><b style="font-family:var(--display);font-size:16px">' + title + '</b>' +
    (summary ? '<span class="muted" style="font-size:13px">' + summary + '</span>' : '') +
    '<span style="margin-inline-start:auto;display:flex;opacity:.6;transition:transform .2s;transform:rotate(' + (open ? 0 : 90) + 'deg)"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>' +
    (open ? inner : '') + '</section>';
}
// كالندر الشهر القبطي: كل يوم عليه عدد السواعي اللي اتصلّت، وكل ما يزيد يغمق
var prayCal = { m: null, sel: null };
function prayMonthSummary() { var L = prayLog(), tp = todayKey().split('-').map(Number), n = 0; for (var d = 1; d <= 30; d++) n += (L[tp[0] + '-' + tp[1] + '-' + d] || []).length; return n ? ar(n) + ' صلاة الشهر ده' : ''; }
function prayCalendar() {
  var L = prayLog(), tk = todayKey(), tp = tk.split('-').map(Number);
  var cm = prayCal.m || [tp[0], tp[1]], y = cm[0], mo = cm[1], days = mo === 13 ? (y % 4 === 3 ? 6 : 5) : 30;
  var first = E.copticToJdn(y, mo, 1), lead = (first + 1) % 7, cells = '', nDays = 0, nAll = 0;
  for (var b = 0; b < lead; b++) cells += '<span></span>';
  for (var d = 1; d <= days; d++) {
    var k = y + '-' + mo + '-' + d, c = (L[k] || []).length, isT = k === tk, sel = prayCal.sel === k;
    if (c) { nDays++; nAll += c; }
    var bg = c >= 7 ? 'var(--lapis)' : c >= 4 ? '#4a64a0' : c >= 2 ? '#93a6d1' : c ? 'var(--lapis-soft)' : '';
    var st = c ? 'background:' + bg + ';color:' + (c >= 4 ? 'var(--on-lapis)' : 'var(--ink)') + ';box-shadow:0 0 0 1.5px var(--ink)' + (sel ? ',0 0 0 4px var(--gold)' : '') : isT ? 'border:2px dashed var(--lapis);color:var(--lapis)' : 'color:var(--ink-muted);box-shadow:inset 0 0 0 1px var(--rule)';
    cells += '<button data-act="prayDay" data-k="' + k + '"' + (c ? '' : ' tabindex="-1"') + ' aria-label="' + ar(d) + ' ' + E.COPTIC_MONTHS[mo - 1] + (c ? '، ' + ar(c) + ' صلوات' : '') + '" style="aspect-ratio:1;border:none;border-radius:999px;font-family:var(--display);font-size:14px;font-weight:700;cursor:' + (c ? 'pointer' : 'default') + ';background:none;display:flex;align-items:center;justify-content:center;' + st + '">' + ar(d) + '</button>';
  }
  var heads = WEEKDAYS.map(function (w) { return '<span class="muted" style="font-size:11px;text-align:center">' + w.replace('ال', '') + '</span>'; }).join('');
  var canNext = y < tp[0] || (y === tp[0] && mo < tp[1]);
  var detail = '';
  if (prayCal.sel && (L[prayCal.sel] || []).length) {
    var sp = prayCal.sel.split('-').map(Number);
    detail = '<div role="status" style="display:flex;flex-direction:column;gap:10px;padding-top:12px;border-top:1px solid var(--rule)"><b style="font-family:var(--display)">' + ar(sp[2]) + ' ' + E.COPTIC_MONTHS[sp[1] - 1] + '</b>' + hourDots(L[prayCal.sel], false) + '</div>';
  }
  var legend = [['var(--lapis-soft)', '١'], ['#93a6d1', '٢–٣'], ['#4a64a0', '٤–٦'], ['var(--lapis)', '٧ وأكتر']].map(function (x) { return '<span style="display:inline-flex;align-items:center;gap:4px;font-size:12px"><span style="width:12px;height:12px;border-radius:999px;background:' + x[0] + ';box-shadow:0 0 0 1px var(--ink)"></span>' + x[1] + '</span>'; }).join('');
  return '<section class="card" style="display:flex;flex-direction:column;gap:12px;text-align:center">' +
    '<div class="row"><button class="ring" data-act="prayMonth" data-n="-1" aria-label="الشهر اللي فات" style="width:40px;height:40px;box-shadow:inset 0 0 0 1.5px var(--rule);color:var(--ink)">' + chev(-1) + '</button>' +
    '<div style="display:flex;flex-direction:column"><h2 style="margin:0">سجلّ صلواتك</h2><span class="muted" style="font-size:13px">' + E.COPTIC_MONTHS[mo - 1] + ' ' + ar(y) + '</span>' + (nDays ? '<span class="muted" style="font-size:13px">' + ar(nAll) + ' صلاة في ' + ar(nDays) + (nDays >= 3 && nDays <= 10 ? ' أيام' : ' يوم') + '</span>' : '') + '</div>' +
    '<button class="ring" data-act="prayMonth" data-n="1" aria-label="الشهر الجاي"' + (canNext ? '' : ' disabled') + ' style="width:40px;height:40px;box-shadow:inset 0 0 0 1.5px var(--rule);color:var(--ink);opacity:' + (canNext ? 1 : .3) + '">' + chev(1) + '</button></div>' +
    '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px">' + heads + cells + '</div>' +
    (nDays ? '<div style="display:flex;gap:6px 12px;flex-wrap:wrap;justify-content:center">' + legend + '</div>' : '<p class="muted" style="margin:0;font-size:14px;line-height:22px">لما تخلّص صلاة وتدوس «صلّيت»، اليوم بيتلوّن هنا. وكل ما تصلّي أكتر، لونه يغمق.</p>') +
    detail + '</section>';
}

// ---------- شاشة الصلاة ----------
// الأقسام: [مستوى، عنوان، فقرات]. ١ = خدمة (نصف الليل)، ٢ = جزء من الصلاة، ٣ = مزمور.
// فقرة بتبدأ بـ «¶» = قطعة (علامتها في المصدر نجمة).
// التنقل: مسطرة على الجنب للتنقل جوه الصلاة (بتسحب عليها وبيطلع اسم الجزء)، وشريط تحت للتنقل بين الصلوات.
// شكل القراءة (حجم الخط والخلفية) من زرار «أأ» فوق، أو بصباعين على الكلام.
var AG_MIN = 18, AG_MAX = 32;
function prayIdx(secs) { var out = []; secs.forEach(function (s, i) { if (s[0] < 3) out.push(i); }); return out; }
function sectionTitle(s) { return s[1].replace(/^\((.*)\)$/, '$1').replace(/:-?$/, '').replace(/^\(\d+\)\s*/, ''); }
function psNum(s) { var m = /^\((\d+)\)/.exec(s[1]); return m ? +m[1] : 0; }
function prayTheme(k) { var A = agState(); return A.theme || (nightHour(k) ? 'dark' : 'paper'); }
var TEXT_ICON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19L8 6l5 13M4.8 14.5h6.4"/><path d="M14 19l3.5-9 3.5 9M15.2 16h4.6"/></svg>';
// الأجزاء اللي المستخدم قفلها (بيفضل باين عنوانها بس). بتتفتكر طول ما التطبيق مفتوح.
var FOLD_ICON = '<svg class="fold" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var prayShutMap = {};
function prayShut(k) { return prayShutMap[k] || (prayShutMap[k] = {}); }
// الردود والإرشادات بلون تاني (من غير ما نغيّر حرف من النص):
// الردود القبطية بنطقها العربي اللي بين قوسين، و«هلليلويا»، وسطور الإرشاد زي «من مزامير معلمنا داود…» و«كيرياليسون ٤١ مرة».
var RUBRIC = /^(من مزامير|من إنجيل|فصل من إنجيل|كيرياليسون|كيري ليسون|كيريى ليسون|اللهم اجعلنا مستحقين|واجعلنا مستحقين|تتلى|تصلى|تقال)/;
function prayPara(p) {
  var piece = p.charAt(0) === '¶'; if (piece) p = p.slice(1);
  var h = ar(esc(p)).replace(/\([^()]*(?:ذكصا|ذوكصا|كي نين|ابنيفماتي)[^()]*\)/g, function (m) { return '<span class="resp">' + m + '</span>'; })
    .replace(/(هلليلويا|هللويا|\(والمجد لله دائما[ًا]?\))/g, '<span class="resp">$1</span>');
  var cls = piece ? 'piece' : RUBRIC.test(p) ? 'rubric' : '';
  return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + h + '</p>';
}
function hourIdx(k) { for (var i = 0; i < HOURS.length; i++) if (HOURS[i].k === k) return i; return 0; }
function screenPray(k) {
  var H = hourBy(k); if (!H) return screenAgpeya();
  var A = agState(), th = prayTheme(k), done = prayedToday().indexOf(k) >= 0, hi = hourIdx(k);
  var top = '<div class="pray-bar"><button class="ring" data-act="nav" data-to="agpeya" aria-label="ارجع للأجبية" style="width:40px;height:40px;box-shadow:inset 0 0 0 1.5px currentColor;opacity:.85">' + chev(1) + '</button>' +
    '<div style="flex:1;min-width:0;display:flex;flex-direction:column"><b style="font-family:var(--display);font-size:18px;line-height:24px">صلاة ' + H.name + '</b><span id="pray-where" style="font-size:12px;line-height:16px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + H.mean + '</span></div>' +
    '<button class="pray-ib" data-act="prayType" aria-haspopup="dialog" aria-label="شكل القراءة">' + TEXT_ICON + '</button>' +
    '<span class="pray-prog"><i id="pray-prog"></i></span></div>';
  var body, rail = '';
  if (!AGP) {
    loadAgpeya();
    body = '<div style="padding:40px 0;text-align:center" class="muted">' + (ui.agpFail ? 'ماقدرناش نحمّل الصلاة. اتأكد من النت وجرّب تاني.<br><button class="btn" data-act="agpRetry" style="margin-top:16px">جرّب تاني</button>' : 'بنجهّز الصلاة…') + '</div>';
  } else {
    var D = AGP[k], secs = D.s, pos = A.pos[k], resume = pos && pos.d === todayKey() && pos.i > 2 && secs[pos.i], n = secs.length;
    body = '<section class="pray-cover"><span class="pray-halo">' + icon('prayer-book', 32) + '</span><h1>صلاة ' + H.name + '</h1><p class="pray-mean">بنفتكر فيها ' + H.mean + '</p>' +
      (D.about ? '<p class="pray-about">' + esc(D.about) + '</p>' : '') +
      (resume ? '<button class="btn" data-act="prayGo" data-i="' + pos.i + '" style="background:var(--gold);color:var(--ink);align-self:stretch">كمّل من «' + ar(esc(sectionTitle(secs[pos.i]))) + '»</button>' : '') + '</section>';
    var shut = prayShut(k);
    secs.forEach(function (s, i) {
      var lvl = s[0], title = ar(esc(lvl === 3 ? sectionTitle(s) : s[1].replace(/:-?$/, ''))), has = s[2].length > 0;
      if (lvl === 1) { body += '<h2 class="pray-svc" id="ps-' + i + '" data-sec="' + i + '"><span>' + title + '</span></h2>'; return; }
      var gospel = /إنجيل/.test(s[1]), card = lvl === 3 || gospel, closed = has && shut[i];
      body += '<section class="pray-sec' + (card ? ' pcard' : ' plain') + (gospel ? ' gospel' : '') + (closed ? ' shut' : '') + '">' +
        (has ? '<button class="pray-sh" id="ps-' + i + '" data-sec="' + i + '" data-act="praySec" data-i="' + i + '" aria-expanded="' + !closed + '"><span>' + title + '</span>' + FOLD_ICON + '</button>'
          : '<h2 class="pray-sh" id="ps-' + i + '" data-sec="' + i + '"><span>' + title + '</span></h2>');
      if (has) body += '<div class="pray-text' + (/القطع|قطع/.test(s[1]) ? ' qeta' : '') + '">' + s[2].map(prayPara).join('') + '</div>';
      body += '</section>';
    });
    body += '<section class="pray-end">' + lamp(56) +
      (done ? '<b style="font-family:var(--display);font-size:20px">صلّيت ' + H.name + ' النهارده</b><button class="pill" data-act="prayUndo" style="align-self:center">مش صلّيتها؟ شيلها من السجل</button>'
        : '<b style="font-family:var(--display);font-size:20px">خلّصت صلاة ' + H.name + '؟</b><button class="btn" data-act="prayDone" data-k="' + k + '" style="align-self:stretch">صلّيت</button>') +
      (hi < HOURS.length - 1 ? '<button class="btn" data-act="nav" data-to="pray-' + HOURS[hi + 1].k + '" style="background:none;color:inherit;box-shadow:inset 0 0 0 1.5px currentColor;align-self:stretch">الصلاة اللي بعدها: ' + HOURS[hi + 1].name + '</button>' : '') + '</section>';
    rail = '<div class="pray-rail" id="pray-rail" aria-hidden="true"><div class="pray-track" id="pray-track"><b id="pray-thumb"></b></div></div><div class="pray-bubble" id="pray-bubble"></div>';
  }
  var bbar = '<div class="pray-bbar" id="pray-bbar"><button data-act="nav" data-to="pray-' + (hi > 0 ? HOURS[hi - 1].k : k) + '"' + (hi > 0 ? '' : ' disabled') + ' aria-label="الصلاة اللي قبلها">' + chev(-1) + '</button>' +
    '<button class="mid" data-act="prayHours" aria-haspopup="dialog" aria-label="كل الصلوات"><b>صلاة ' + H.name + '</b></button>' +
    '<button data-act="nav" data-to="pray-' + (hi < HOURS.length - 1 ? HOURS[hi + 1].k : k) + '"' + (hi < HOURS.length - 1 ? '' : ' disabled') + ' aria-label="الصلاة اللي بعدها">' + chev(1) + '</button></div>';
  return '<div class="screen pray pray-' + th + '" id="pray" style="--ag:' + A.size + 'px">' + top + '<main class="pray-main">' + body + '</main>' + rail + bbar + prayHoursSheet(k) + prayTextPop(th) + '</div>';
}
function prayHoursSheet(k) {
  if (!ui.prayHours) return '';
  var done = prayedToday();
  return '<div class="sheet-wrap" data-act="prayHoursClose"><div class="sheet" data-stop role="dialog" aria-label="الصلوات"><span class="grab"></span><h2 style="margin:0">الصلوات</h2><div class="list">' + HOURS.map(function (x) {
    var ok = done.indexOf(x.k) >= 0;
    return '<button class="list-row" data-act="nav" data-to="pray-' + x.k + '" style="' + (x.k === k ? 'background:var(--gold-soft)' : '') + '"><span style="display:flex;align-items:center;gap:12px;min-width:0"><span style="flex-shrink:0;width:26px;height:26px;border-radius:999px;display:flex;align-items:center;justify-content:center;' + (ok ? 'background:var(--gold);box-shadow:0 0 0 1.5px var(--ink)' : 'box-shadow:inset 0 0 0 1.5px var(--rule)') + '">' + (ok ? CHECK : '') + '</span><span style="display:flex;flex-direction:column;min-width:0"><b>' + x.name + '</b><span class="muted" style="font-size:13px">' + x.mean + '</span></span></span>' + (x.k === k ? '<b style="color:var(--lapis);font-size:13px">انت هنا</b>' : '') + '</button>';
  }).join('') + '</div></div></div>';
}
function prayTextPop(th) {
  if (!ui.prayType) return '';
  var A = agState();
  return '<div class="sheet-wrap pray-popwrap" data-act="prayTypeClose"><div class="pray-pop" data-stop role="dialog" aria-label="شكل القراءة">' +
    '<div style="display:flex;align-items:center;gap:12px"><span style="font-family:var(--scripture);font-size:15px;color:var(--ink-muted)">أ</span><input type="range" data-in="agsize" min="' + AG_MIN + '" max="' + AG_MAX + '" step="1" value="' + A.size + '" aria-label="حجم الخط" style="flex:1;accent-color:var(--lapis);height:32px"><span style="font-family:var(--scripture);font-size:26px;color:var(--ink-muted)">أ</span></div>' +
    '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + [['paper', 'ورق', '#f5ecdc', '#2b1d14'], ['white', 'أبيض', '#ffffff', '#2b1d14'], ['dark', 'ليل', '#121726', '#f4ead8']].map(function (x) {
      return '<button data-act="prayTheme" data-t="' + x[0] + '" aria-pressed="' + (th === x[0]) + '" class="pray-sw" style="background:' + x[2] + ';color:' + x[3] + '"><i>أبانا</i>' + x[1] + '</button>';
    }).join('') + '</div></div></div>';
}
// المكان في الصلاة: أول قسم باين بيتكتب فوق، وبيتحفظ عشان يكمّل منه، والمسطرة وخط التقدّم بيمشوا معاه
var prayScrollT = null, prayLastY = 0, prayScrub = false;
function prayScroll() {
  if (!/^pray-/.test(route) || !AGP) return;
  var doc = document.documentElement, max = doc.scrollHeight - innerHeight, f = max > 0 ? Math.min(1, scrollY / max) : 0;
  var bar = document.getElementById('pray-prog'); if (bar) bar.style.width = f * 100 + '%';
  var th = document.getElementById('pray-thumb'); if (th && !prayScrub) th.style.top = f * 100 + '%';
  var bb = document.getElementById('pray-bbar');
  if (bb && !prayScrub) { if (scrollY > prayLastY + 4 && scrollY > 200) bb.classList.add('hide'); else if (scrollY < prayLastY - 4 || scrollY >= max - 40) bb.classList.remove('hide'); }
  prayLastY = scrollY;
  clearTimeout(prayScrollT);
  prayScrollT = setTimeout(function () {
    var k = route.slice(5), hs = document.querySelectorAll('[data-sec]'), cur = -1;
    for (var i = 0; i < hs.length; i++) { if (hs[i].getBoundingClientRect().top < 100) cur = +hs[i].getAttribute('data-sec'); else break; }
    var w = document.getElementById('pray-where');
    if (w && AGP[k]) w.textContent = cur >= 0 ? ar(sectionTitle(AGP[k].s[cur])) : hourBy(k).mean;
    if (cur >= 0) { agState().pos[k] = { d: todayKey(), i: cur }; save(); }
  }, 150);
}
window.addEventListener('scroll', prayScroll, { passive: true });
function prayGoTo(i) {
  var el = document.getElementById('ps-' + i); if (!el) return;
  window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 76);
}
// المسطرة: زي شريط التمرير بالظبط. مكان صباعك = مكانك في الصلاة كلها، والشَرطات في أماكن الأجزاء الحقيقية.
// بنتحرك مع كل إطار (requestAnimationFrame) عشان مايبقاش فيه تقطيع، وبنقرا اللمس مباشرة عشان الآيفون.
var prayHeads = [];   // [{i, y}] مكان كل جزء في الصفحة
function prayLayoutRail() {
  var tr = document.getElementById('pray-track'); if (!tr || !AGP) return;
  var k = route.slice(5), D = AGP[k], max = document.documentElement.scrollHeight - innerHeight;
  prayHeads = [].map.call(document.querySelectorAll('[data-sec]'), function (el) { return { i: +el.getAttribute('data-sec'), y: el.getBoundingClientRect().top + scrollY - 80 }; });
  var html = prayHeads.map(function (h) { var f = max > 0 ? Math.max(0, Math.min(1, h.y / max)) : 0; return '<span class="' + (D.s[h.i][0] < 3 ? 'big' : '') + '" style="top:' + (f * 100) + '%"></span>'; }).join('');
  [].forEach.call(tr.querySelectorAll('span'), function (s) { s.remove(); });
  tr.insertAdjacentHTML('afterbegin', html);
  var th = document.getElementById('pray-thumb'); if (th && !prayScrub) th.style.top = (max > 0 ? Math.min(1, scrollY / max) : 0) * 100 + '%';
}
function praySecAt(y) { var c = -1; for (var j = 0; j < prayHeads.length; j++) { if (prayHeads[j].y <= y + 4) c = prayHeads[j].i; else break; } return c; }
var scrubY = null, scrubRaf = 0;
function prayScrubFrame() {
  scrubRaf = 0; if (scrubY == null) return;
  var k = route.slice(5), D = AGP && AGP[k], tr = document.getElementById('pray-track'); if (!D || !tr) return;
  var r = tr.getBoundingClientRect(), f = Math.max(0, Math.min(1, (scrubY - r.top) / r.height)), max = document.documentElement.scrollHeight - innerHeight;
  window.scrollTo(0, f * max);
  document.getElementById('pray-thumb').style.top = f * 100 + '%';
  var i = praySecAt(f * max + innerHeight * .3), bub = document.getElementById('pray-bubble');
  bub.textContent = i >= 0 ? ar(sectionTitle(D.s[i])) : 'صلاة ' + hourBy(k).name;
  bub.style.top = Math.max(r.top + 22, Math.min(r.bottom - 22, scrubY)) + 'px'; bub.classList.add('on');
}
function prayScrubMove(y) { scrubY = y; if (!scrubRaf) scrubRaf = requestAnimationFrame(prayScrubFrame); }
function prayScrubStart(y) { prayScrub = true; prayLayoutRail(); var bb = document.getElementById('pray-bbar'); if (bb) bb.classList.add('hide'); prayScrubMove(y); }
function prayScrubEnd() { if (!prayScrub) return; prayScrub = false; scrubY = null; var b = document.getElementById('pray-bubble'); if (b) b.classList.remove('on'); prayScroll(); }
document.addEventListener('touchstart', function (e) { if (e.target.closest && e.target.closest('#pray-rail') && e.touches.length === 1) { e.preventDefault(); prayScrubStart(e.touches[0].clientY); } }, { passive: false });
document.addEventListener('touchmove', function (e) { if (prayScrub && e.touches.length === 1) { e.preventDefault(); prayScrubMove(e.touches[0].clientY); } }, { passive: false });
document.addEventListener('touchend', prayScrubEnd); document.addEventListener('touchcancel', prayScrubEnd);
// الماوس (الكمبيوتر)
document.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; var r = e.target.closest && e.target.closest('#pray-rail'); if (!r) return; e.preventDefault(); prayScrubStart(e.clientY); });
document.addEventListener('pointermove', function (e) { if (prayScrub && e.pointerType === 'mouse') prayScrubMove(e.clientY); });
document.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') prayScrubEnd(); });
// الشَرطات بتتحسب من جديد لما الشكل يتغيّر (الخط، قفل جزء، الشاشة، الفونت)
var prayLayoutT = null;
function prayLayoutSoon() { clearTimeout(prayLayoutT); prayLayoutT = setTimeout(prayLayoutRail, 120); }
window.addEventListener('resize', prayLayoutSoon);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(prayLayoutSoon);
// حجم الخط: المسطرة في «أأ» أو بصباعين على الكلام
function praySetSize(v) { v = Math.max(AG_MIN, Math.min(AG_MAX, Math.round(v))); agState().size = v; var p = document.getElementById('pray'); if (p) p.style.setProperty('--ag', v + 'px'); prayLayoutSoon(); }
var pinch = null;
document.addEventListener('touchstart', function (e) { if (e.touches.length === 2 && /^pray-/.test(route)) pinch = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), s: agState().size }; }, { passive: true });
document.addEventListener('touchmove', function (e) { if (pinch && e.touches.length === 2) praySetSize(pinch.s * Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) / pinch.d); }, { passive: true });
document.addEventListener('touchend', function (e) { if (pinch && e.touches.length < 2) { pinch = null; save(); } }, { passive: true });
document.addEventListener('input', function (e) { if (e.target.getAttribute && e.target.getAttribute('data-in') === 'agsize') { praySetSize(+e.target.value); save(); } });
var prayRestoreTo = null;
function restorePray() { if (prayRestoreTo != null) { var i = prayRestoreTo; prayRestoreTo = null; setTimeout(function () { prayGoTo(i); }, 30); } }

// ---------- المزمور الكبير ----------
// مز ١١٨ في الأجبية: ٢٢ قطعة، قطعة كل أسبوع. الأسبوع بيتحسب من اليوم اللي المستخدم بدأ فيه (مش موحّد).
// كل قطعة متقسمة على أيام الأسبوع: الأيام الأولى جزء جديد كل يوم بلعبة الحفظ، والباقي مراجعة القطعة كلها.
// الجزء بيتحفظ لما يعدّي المرحلة ٢ في اللعبة، وساعتها بتنوّر «نجمة المزمور» (شكلها مختلف) في سما اليوم.
var BIG = /*BIGPSALM*/null;
var BIG_LEVELS = ['اقرا القطعة كلها', 'نص الكلام مستخبي', 'أول كلمة بس من كل جملة', 'من الذاكرة'];
var big = { n: null, level: 0, shown: {} };
var GSRC = null;   // لما لعبة الحفظ شغالة على جزء من المزمور الكبير بدل آية اليوم
function bigState() { var B = store.big || (store.big = {}); B.done = B.done || {}; B.parts = B.parts || {}; B.stars = B.stars || {}; return B; }
function bigDays() { var B = bigState(); if (!B.start) return -1; return dayNum(todayDate()) - dayNum(B.start.split('-').map(Number)); }
function bigWeek() { var d = bigDays(); return d < 0 ? 0 : Math.min(22, Math.floor(d / 7) + 1); }
function bigDayIdx() { var d = bigDays(); return d < 0 ? 0 : d % 7; }
function bigDone() { var B = bigState(), n = 0; for (var k in B.done) if (B.done[k]) n++; return n; }
function bigCurrent() {
  // قطعة الأسبوع، ولو فيه قطعة قبلها لسه ما اتحفظتش بنرجّعه لها الأول
  var w = bigWeek(), B = bigState();
  for (var i = 1; i <= w; i++) if (!B.done[i]) return i;
  return w;
}
function bigSentences(t) { return t.match(/[^.؟!]+[.؟!]+\)?\.?/g).map(function (x) { return x.trim(); }).filter(Boolean); }
function bigParts(n) {
  // الجمل بتتقسم على ٥ أجزاء بالتساوي تقريبًا (أو أقل لو الجمل أقل)
  var s = bigSentences(BIG.stanzas[n - 1]), P = Math.min(5, s.length), out = [], at = 0;
  for (var i = 0; i < P; i++) { var take = Math.round((s.length - at) / (P - i)); out.push(s.slice(at, at + take).join(' ')); at += take; }
  return out;
}
function bigTodayPart(n) { var P = bigParts(n).length, d = bigDayIdx(); return d < P ? d + 1 : 0; }   // ٠ = يوم مراجعة
function partDone(n, p) { return !!bigState().parts[n + ':' + p]; }
function todayCKey() { var t = todayDate(), r = E.readingsFor(t[0], t[1], t[2]); return r.coptic.year + '-' + r.coptic.month + '-' + r.coptic.day; }
function bigRef(n, p) { return 'مز ١١٨ · القطعة ' + ar(n) + ' · الجزء ' + ar(p); }
function bigGame(n, p) {
  var words = bigParts(n)[p - 1].split(' '), gaps = [];
  words.forEach(function (w, i) { if (i % 3 === 1 && norm(w).length > 2) gaps.push(i); });
  if (gaps.length < 3) gaps = words.map(function (_, i) { return i; }).filter(function (i) { return i % 2; });
  GSRC = { n: n, p: p, key: 'big:' + n + ':' + p, V: { words: words, gaps: gaps, ref: bigRef(n, p) } };
  G = gFresh(); go('game');
}
var BIG_PRAY = 'صلّي بالجزء ده النهارده. ردّده طول اليوم كصلاة قصيرة: وانت نازل، وفي الشغل أو المذاكرة، وقبل ما تنام.';
function bigDots(onDark) {
  var B = bigState(), w = bigWeek(), h = '';
  for (var i = 1; i <= 22; i++) {
    var c = B.done[i] ? 'var(--gold)' : i <= w ? 'transparent' : (onDark ? 'rgba(255,250,240,.18)' : 'var(--rule)');
    h += '<span style="width:10px;height:10px;border-radius:999px;background:' + c + ';box-shadow:inset 0 0 0 1.5px ' + (i <= w || B.done[i] ? 'var(--gold)' : 'transparent') + '"></span>';
  }
  return '<div aria-hidden="true" style="display:flex;flex-wrap:wrap;gap:6px">' + h + '</div>';
}
function bigPsalmCard() {
  var B = bigState(), n = bigCurrent(), all = bigDone() === 22;
  var head = '<div class="row"><h2 id="big-t" style="color:var(--gold-soft);display:flex;align-items:center;gap:8px">' + bstar(22) + 'احفظ المزمور الكبير</h2><span style="font-size:13px;opacity:.85">' + ar(bigDone()) + ' من ٢٢</span></div>';
  var body;
  if (!B.start) body = '<p style="margin:0;font-size:15px;line-height:26px">مزمور ١١٨ من صلاة نصف الليل: ٢٢ قطعة، قطعة كل أسبوع، وكل يوم جزء صغير بلعبة. في ٥ شهور هتبقى حافظه كله.</p>' +
    '<button class="btn" data-act="bigStart" style="background:var(--gold);color:var(--ink)">ابدأ من النهارده</button>';
  else if (all) body = '<p style="margin:0;font-size:15px;line-height:26px">حفظت المزمور الكبير كله. تقدر تراجع أي قطعة في أي وقت.</p>' +
    '<button class="btn" data-act="bigOpen" data-n="1" style="background:var(--gold);color:var(--ink)">راجع القطع</button>';
  else {
    var tp = n === bigWeek() ? bigTodayPart(n) : 0;
    body = '<p style="margin:0;font-size:14px;opacity:.9">' + (n < bigWeek() ? 'لسه فاضل في القطعة ' + ar(n) : tp ? 'النهارده: الجزء ' + ar(tp) + ' من القطعة ' + ar(n) : 'النهارده: راجع القطعة ' + ar(n) + ' كلها') + '</p>' +
      '<p style="margin:0;font-family:var(--scripture);font-size:18px;line-height:32px">' + (tp ? bigParts(n)[tp - 1] : bigSentences(BIG.stanzas[n - 1])[0] + ' …') + '</p>' +
      '<button class="btn" data-act="bigOpen" data-n="' + n + '" style="background:var(--gold);color:var(--ink)">' + (tp && !partDone(n, tp) ? 'العب واحفظ الجزء' : 'افتح القطعة') + '</button>';
  }
  return '<section aria-labelledby="big-t" style="background:var(--lapis);color:var(--on-lapis);border-radius:22px;padding:20px;display:flex;flex-direction:column;gap:14px;box-shadow:0 0 0 2px var(--ink),0 0 0 4px var(--cinnabar)">' +
    head + (B.start ? bigDots(true) : '') + body + '</section>';
}
function screenBig() {
  var n = big.n || bigCurrent() || 1, B = bigState(), w = Math.max(1, bigWeek()), parts = bigParts(n), tp = n === bigWeek() ? bigTodayPart(n) : 0;
  var chips = '';
  for (var k = 1; k <= w; k++) chips += '<button class="pill' + (k === n ? ' on' : '') + '" data-act="bigOpen" data-n="' + k + '" style="min-width:44px;justify-content:center">' + (B.done[k] ? bstar(14) : '') + ar(k) + '</button>';
  // الأجزاء: كل جزء ليه لعبته، وجزء النهارده متعلّم
  var list = parts.map(function (t, i) {
    var p = i + 1, done = partDone(n, p), today = p === tp;
    return '<div style="border-radius:18px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;' + (today ? 'background:var(--lapis);color:var(--on-lapis);box-shadow:0 0 0 2px var(--ink),0 0 0 4px var(--cinnabar)' : 'background:var(--page-raised);box-shadow:inset 0 0 0 1.5px var(--rule)') + '">' +
      '<div class="row"><b style="font-family:var(--display);font-size:16px">الجزء ' + ar(p) + (today ? ' · النهارده' : '') + '</b>' + (done ? '<span style="display:inline-flex;align-items:center;gap:4px;font-size:13px">' + bstar(16) + 'اتحفظ</span>' : '') + '</div>' +
      '<p style="margin:0;font-family:var(--scripture);font-size:18px;line-height:32px">' + t + '</p>' +
      '<button data-act="bigPlay" data-n="' + n + '" data-p="' + p + '" style="min-height:44px;border:none;border-radius:999px;cursor:pointer;font-family:var(--display);font-size:16px;font-weight:700;' + (today ? 'background:var(--gold);color:var(--ink)' : 'background:transparent;color:var(--lapis);box-shadow:inset 0 0 0 1.5px var(--rule)') + '">' + (done ? 'العب تاني' : 'العب واحفظ') + '</button></div>';
  }).join('');
  // مراجعة القطعة كلها بالتدريج
  var sents = bigSentences(BIG.stanzas[n - 1]);
  var lines = sents.map(function (s, i) {
    var words = s.split(' '), shown = big.level === 0 || big.shown[i], txt;
    if (shown) txt = s;
    else if (big.level === 1) txt = words.map(function (x, j) { return j % 2 ? '<span style="color:transparent;border-bottom:2px dotted var(--rule)">' + x + '</span>' : x; }).join(' ');
    else if (big.level === 2) txt = words[0] + ' <span style="color:transparent;border-bottom:2px dotted var(--rule)">' + words.slice(1).join(' ') + '</span>';
    else txt = '<span style="color:transparent;border-bottom:2px dotted var(--rule)">' + s + '</span>';
    return '<li><button data-act="bigReveal" data-i="' + i + '" aria-label="' + (shown ? '' : 'ورّيني الجملة ' + ar(i + 1)) + '" style="all:unset;display:block;cursor:' + (big.level ? 'pointer' : 'default') + ';font-family:var(--scripture);font-size:19px;line-height:36px">' + txt + '</button></li>';
  }).join('');
  var tabs = BIG_LEVELS.map(function (l, i) {
    return '<button class="pill' + (big.level === i ? ' on' : '') + '" data-act="bigLevel" data-l="' + i + '" aria-pressed="' + (big.level === i) + '">' + ar(i + 1) + '</button>';
  }).join('');
  var h = '<div class="screen">' + header('المزمور الكبير', 'القطعة ' + ar(n) + ' من ٢٢ · صلاة نصف الليل') + '<main style="gap:16px">' +
    '<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px" aria-label="القطع">' + chips + '</div>' +
    '<p class="note" style="margin:0;display:flex;gap:10px;align-items:flex-start"><span style="flex-shrink:0;color:var(--lapis)">' + icon('candle', 22) + '</span><span><b style="font-family:var(--display)">إرشاد: </b>' + BIG_PRAY + '</span></p>' +
    (tp === 0 && n === bigWeek() ? '<p class="muted" style="margin:0;font-size:14px">النهارده يوم مراجعة: العب أي جزء لسه ما اتحفظش، أو راجع القطعة كلها تحت.</p>' : '') +
    '<section style="display:flex;flex-direction:column;gap:12px"><h2>أجزاء القطعة</h2>' + list + '</section>' +
    '<section style="display:flex;flex-direction:column;gap:10px"><h2>راجع القطعة كلها</h2>' +
    '<div style="display:flex;gap:8px;align-items:center" role="group" aria-label="مستوى المراجعة">' + tabs + '</div>' +
    '<span class="muted" style="font-size:14px">' + BIG_LEVELS[big.level] + (big.level ? '. دوس على أي جملة عشان تظهر.' : '') + '</span>' +
    '<div class="card"><ol style="margin:0;padding-inline-start:28px;list-style-type:arabic-indic;display:flex;flex-direction:column;gap:6px">' + lines + '</ol></div>' +
    (big.level < 3 ? '<button class="btn" data-act="bigLevel" data-l="' + (big.level + 1) + '" style="background:none;color:var(--lapis);box-shadow:inset 0 0 0 2px var(--lapis)">المستوى اللي بعده</button>' : '') + '</section>' +
    (n === w && w < 22 ? '<p class="muted" style="margin:0;font-size:13px;text-align:center">القطعة اللي بعدها بتفتح أول الأسبوع الجاي.</p>' : '') +
    '<button class="btn" data-act="nav" data-to="agpeya" style="background:none;color:var(--lapis)">ارجع للأجبية</button>' +
    '</main>' + nav('') + '</div>';
  return h;
}
function bigFinal() {
  var n = GSRC.n, p = GSRC.p, sd = bigState().done[n];
  return '<div class="screen"><main style="align-items:center;text-align:center;gap:14px;padding-top:40px">' +
    '<div class="rise" style="width:76px;height:76px;border-radius:999px;background:var(--lapis);box-shadow:0 0 0 3px var(--cinnabar),0 0 0 5px var(--gold);display:flex;align-items:center;justify-content:center">' + bstar(50) + '</div>' +
    '<h1 style="margin:0;font-family:var(--display);font-size:24px;line-height:34px">' + (sd ? 'حفظت القطعة ' + ar(n) + ' كلها' : 'نجمة المزمور نوّرت') + '</h1>' +
    '<p class="muted" style="margin:0;font-size:14px">' + (sd ? 'دي ' + ar(bigDone()) + ' من ٢٢ قطعة.' : 'حفظت الجزء ' + ar(p) + ' من القطعة ' + ar(n) + '. النجمة دي هتلاقيها في سماك.') + '</p>' +
    '<p class="verse" style="font-size:19px;line-height:34px;background:var(--page-raised);border-radius:14px;padding:14px 16px;box-shadow:inset 0 0 0 1.5px var(--rule)">' + GSRC.V.words.join(' ') + '</p>' +
    '<p class="note" style="margin:0;text-align:start"><b style="font-family:var(--display)">إرشاد: </b>' + BIG_PRAY + '</p>' +
    '<div style="display:flex;gap:10px;width:100%"><button class="btn" data-act="bigOpen" data-n="' + n + '" style="flex:1;border-radius:999px">ارجع للمزمور</button>' +
    '<button class="btn" data-act="nav" data-to="sky" style="flex:1;background:none;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink);border-radius:999px">شوف سماك</button></div></main>' + nav('') + '</div>';
}

// ---------- السما ----------
function skyPositions() {
  // ٣٠ نجمة في ٥ صفوف بشكل متعرّج، بتبدأ من فوق يمين
  var p = [];
  for (var row = 0; row < 5; row++) for (var col = 0; col < 6; col++) {
    var x = row % 2 === 0 ? 300 - col * 52 : 40 + col * 52, y = 50 + row * 66 + (col % 2 ? 18 : 0);
    p.push([x, y]);
  }
  return p;
}
function screenSky() {
  // الشهر المعروض: الشهر الحالي، أو أي شهر قبله من الأرشيف
  var r = day(), pos = skyPositions(), cur = r.coptic, vm = ui.sky || [cur.year, cur.month];
  var isCur = vm[0] === cur.year && vm[1] === cur.month;
  var c = isCur ? cur : { year: vm[0], month: vm[1], day: 31, monthName: E.COPTIC_MONTHS[vm[1] - 1] }, SD = monthStarD(c.month);
  var n = 0; for (var z = 1; z <= 30; z++) if (store.stars[c.year + '-' + c.month + '-' + z]) n++;
  var svg = '<svg role="img" aria-label="' + ar(n) + ' نجوم منوّرة في ' + c.monthName + '" viewBox="0 0 340 380" width="100%" style="max-width:380px;display:block;margin:0 auto">';
  var lines = '';
  for (var d = 1; d < 30; d++) {
    var a = store.stars[c.year + '-' + c.month + '-' + d], b = store.stars[c.year + '-' + c.month + '-' + (d + 1)];
    if (a && b) lines += '<path d="M' + pos[d - 1][0] + ' ' + pos[d - 1][1] + ' L' + pos[d][0] + ' ' + pos[d][1] + '" stroke="var(--gold)" stroke-width="1.4" stroke-dasharray="3 5" stroke-linecap="round" opacity="0.7"></path>';
  }
  svg += lines;
  for (var dd = 1; dd <= 30; dd++) {
    var p = pos[dd - 1], k = c.year + '-' + c.month + '-' + dd, lit = !!store.stars[k], today = dd === c.day, past = dd < c.day, has = lit || (store.feelLog && store.feelLog[k]) || (store.big && store.big.stars && store.big.stars[k]);
    if (has) svg += '<g data-act="skyDay" data-k="' + k + '" role="button" aria-label="' + ar(dd) + ' ' + c.monthName + '" style="cursor:pointer">';
    // الأنيميشن على جروب جوّه، عشان الـ transform بتاعه ما يمسحش مكان النجمة
    if (lit) svg += '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><g' + (today ? ' class="rise" style="transform-box:fill-box;transform-origin:center"' : '') + '><circle r="' + (today ? 19 : 14) + '" fill="#3b2f16" stroke="var(--gold)" stroke-width="1.5"></circle><path d="' + SD + '" transform="scale(' + (today ? 11 : 8.5) + ')" fill="var(--gold)"></path></g></g>';
    else if (today) svg += '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><circle r="19" fill="#3b2f16" stroke="var(--gold)" stroke-width="2" stroke-dasharray="4 4"></circle><path d="' + SD + '" transform="scale(11)" fill="none" stroke="var(--gold)" stroke-width="0.12"></path></g>';
    else if (past) svg += '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><path d="' + SD + '" transform="scale(8)" fill="none" stroke="var(--vigil-muted)" stroke-width="0.12" stroke-dasharray="0.25 0.2"></path></g>';
    else svg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="var(--vigil-muted)" opacity="0.4"></circle>';
    if (store.big && store.big.stars && store.big.stars[k]) svg += '<g transform="translate(' + (p[0] + 15) + ' ' + (p[1] - 15) + ')"><path d="' + BSTAR_D + '" transform="scale(7)" fill="var(--cinnabar)" stroke="var(--gold)" stroke-width="0.12" stroke-linejoin="round"></path></g>';
    if (c.month === 3 && dd === 12) svg += '<path d="M' + p[0] + ' ' + (p[1] - 16) + ' V' + (p[1] - 8) + ' M' + (p[0] - 4) + ' ' + (p[1] - 12) + ' H' + (p[0] + 4) + '" stroke="var(--gold)" stroke-width="1.5" stroke-linecap="round"></path>';
    svg += '<text x="' + p[0] + '" y="' + (p[1] + (today ? 34 : lit ? 28 : past ? 22 : 16)) + '" text-anchor="middle" font-size="11" fill="' + (today ? 'var(--gold)' : 'var(--vigil-muted)') + '"' + (today ? ' font-weight="700"' : '') + '>' + (today ? 'النهارده' : ar(dd)) + '</text>';
    if (has) svg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="20" fill="transparent"' + (ui.skySel === k ? ' stroke="var(--gold-soft)" stroke-width="1.5" stroke-dasharray="2 4"' : '') + '></circle></g>';
  }
  svg += '</svg>';
  var pastDays = Math.min(30, Math.max(0, c.day - 1)), litPast = 0;
  for (var q = 1; q < Math.min(c.day, 31); q++) if (store.stars[c.year + '-' + c.month + '-' + q]) litPast++;
  var h = '<div class="screen dark" style="background:var(--vigil)">' +
    '<div style="padding-block:24px 0;padding-left:var(--gut-l);padding-right:var(--gut-r);display:flex;align-items:center;justify-content:space-between"><button class="ring" data-act="nav" data-to="home" aria-label="سراج · الرئيسية" style="width:40px;height:40px">' + lamp(40) + '</button>' + wordmark(70, 20, 'var(--vigil-muted)') + '</div>' +
    '<header style="padding:20px 20px 0;display:flex;align-items:flex-end;justify-content:space-between;gap:8px"><div style="display:flex;align-items:center;gap:6px">' +
    '<button class="ring" data-act="skyMonth" data-n="-1" aria-label="الشهر اللي فات"' + (skyCanGo(c, -1) ? '' : ' disabled') + ' style="width:40px;height:40px;color:var(--vigil-ink);box-shadow:inset 0 0 0 1px var(--vigil-rule);opacity:' + (skyCanGo(c, -1) ? 1 : .3) + '">' + chev(-1) + '</button>' +
    '<div><p style="margin:0;font-size:13px;color:var(--vigil-muted)">' + (isCur ? 'سما الشهر' : 'من الأرشيف') + ' · ' + ar(c.year) + ' للشهداء</p><h1 style="margin:0;font-family:var(--display);font-size:32px;line-height:46px">سما ' + c.monthName + '</h1></div>' +
    '<button class="ring" data-act="skyMonth" data-n="1" aria-label="الشهر الجاي"' + (isCur ? ' disabled' : '') + ' style="width:40px;height:40px;color:var(--vigil-ink);box-shadow:inset 0 0 0 1px var(--vigil-rule);opacity:' + (isCur ? .3 : 1) + '">' + chev(1) + '</button></div>' +
    '<div><span style="font-family:var(--display);font-size:44px;font-weight:700;color:var(--gold)">' + ar(n) + '</span> <span style="color:var(--vigil-muted);font-size:14px">من ٣٠</span></div></header>' +
    '<main style="padding-top:12px;gap:16px">' + svg + skyDetail() +
    '<p style="margin:0;text-align:center;font-size:13px;color:var(--vigil-muted)">دوس على أي نجمة منوّرة تشوف اليوم ده</p>' +
    '<div style="background:var(--vigil-raised);border-radius:18px;box-shadow:inset 0 0 0 1px var(--vigil-rule);display:grid;grid-template-columns:1fr 1fr">' +
    '<div style="padding:16px"><b style="font-family:var(--display);font-size:24px">' + ar(litPast) + ' من ' + ar(pastDays) + '</b><br><span style="font-size:13px;color:var(--vigil-muted)">أيام فاتت نوّرت فيها نجمتك</span></div>' +
    '<div style="padding:16px;box-shadow:inset 1px 0 0 var(--vigil-rule)"><b style="font-family:var(--display);font-size:24px">٧ نجوم</b><br><span style="font-size:13px;color:var(--vigil-muted)">ورا بعض تعمل كوكبة</span></div></div>' +
    (function () { var nb = 0, S = (store.big && store.big.stars) || {}; for (var q = 1; q <= 30; q++) if (S[c.year + '-' + c.month + '-' + q]) nb++;
      return nb ? '<div style="background:var(--vigil-raised);border-radius:14px;box-shadow:inset 0 0 0 1px var(--vigil-rule);padding:12px 16px;display:flex;align-items:center;gap:10px;font-size:14px">' + bstar(24) + '<span>' + ar(nb) + ' ' + (nb > 2 && nb < 11 ? 'نجوم' : 'نجمة') + ' للمزمور الكبير ' + (isCur ? 'الشهر ده' : 'في ' + c.monthName) + '</span><button class="pill" data-act="bigOpen" data-n="' + (bigCurrent() || 1) + '" style="margin-inline-start:auto;color:var(--ink)">كمّل</button></div>' : ''; })() +
    (isCur && c.month === 3 && c.day < 16 ? '<div style="background:#3b2f16;border-radius:10px;padding:12px 16px;font-size:14px">صوم الميلاد بيبدأ ١٦ هاتور، الأربع ٢٥ نوفمبر</div>' : '') +
    '</main>' + nav('sky').replace('class="nav"', 'class="nav nav-dark"') + '</div>';
  return h;
}

// أقدم شهر في الأرشيف: هاتور ١٧٤٣ (بداية سيو) أو أقدم نجمة متسجلة
function skyCanGo(c, dir) {
  if (dir > 0) return true;
  var min = 1743 * 13 + 3; Object.keys(store.stars).forEach(function (k) { var p = k.split('-').map(Number); if (store.stars[k]) min = Math.min(min, p[0] * 13 + p[1]); });
  return c.year * 13 + c.month > min;
}
// تفاصيل اليوم: الآية اللي حفظها، وإحساسه، والمزامير، وجزء المزمور الكبير
function skyDetail() {
  var k = ui.skySel; if (!k) return '';
  var p = k.split('-').map(Number), C = CONTENT[k], F = store.feelLog && store.feelLog[k], lit = store.stars[k], bg = store.big && store.big.stars && store.big.stars[k];
  var row = function (label, val) { return '<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;box-shadow:inset 0 -1px 0 var(--vigil-rule)"><span style="color:var(--vigil-muted);font-size:14px">' + label + '</span><span style="font-size:15px;text-align:end">' + val + '</span></div>'; };
  var h = '<section role="status" style="background:var(--vigil-raised);border-radius:18px;box-shadow:inset 0 0 0 1px rgba(212,149,42,.5);padding:14px 16px;display:flex;flex-direction:column">' +
    '<b style="font-family:var(--display);font-size:20px;color:var(--gold)">' + ar(p[2]) + ' ' + E.COPTIC_MONTHS[p[1] - 1] + ' ' + ar(p[0]) + '</b>';
  h += row('آية اليوم', lit && C ? C.verse.ref + ' · حفظتها' : lit ? 'نوّرت النجمة' : 'ما اتحفظتش');
  if (F && F.m != null) h += row('كنت حاسس', MOODS[F.m].label + (F.p && F.p.length ? ' · ' + F.p.map(function (x) { return 'مز ' + ar(x); }).join('، ') : ''));
  if (bg) h += row('المزمور الكبير', 'حفظت جزء');
  if (lit && C) h += '<button class="pill" data-act="review" data-k="' + k + '" style="align-self:center;margin-top:12px;color:var(--ink)">راجع الآية</button>';
  return h + '</section>';
}

// ---------- حاسس بإيه ----------
var MOODS = [
  { label: 'متضايق', ps: ['37', '13', '27', '46', '142'], bg: '#a5321c', fg: '#fffaf0' }, { label: 'قلقان', ps: ['23', '91', '121', '56', '131'], bg: '#e3dcf1', fg: '#2b1d14' },
  { label: 'زعلان', ps: ['42', '6', '31', '34', '86'], bg: '#2f56a6', fg: '#fffaf0' }, { label: 'تعبان', ps: ['62', '61', '40', '55'], bg: '#121726', fg: '#f4ead8' },
  { label: 'عادي', ps: ['1', '15', '112', '139'], bg: '#ead9b9', fg: '#2b1d14' }, { label: 'في سلام', ps: ['4', '16', '63', '133'], bg: '#6c8a35', fg: '#fffaf0' },
  { label: 'فرحان', ps: ['100', '103', '145', '150'], bg: '#d4952a', fg: '#2b1d14' }];
// كل مرة مزمور عشوائي من مزامير الإحساس، من غير ما يتكرر اللي طلع آخر مرة
// السجل: store.feelLog[مفتاح اليوم القبطي] = { m: رقم الإحساس, p: [المزامير اللي اتقرت] } — على الموبايل بس، ويتقفل من «أنا»
function todayKey() { var c = E.jdnToCoptic(E.gregorianToJdn.apply(null, todayDate())); return c.year + '-' + c.month + '-' + c.day; }
function feelLog() { return store.feelLog || (store.feelLog = {}); }
function logMood(i) { if (store.feelOff) return; var L = feelLog(), k = todayKey(); L[k] = L[k] || { p: [] }; L[k].m = i; save(); }
function logPsalm(id) { if (store.feelOff) return; var L = feelLog(), k = todayKey(); L[k] = L[k] || { m: feel.mood, p: [] }; if (L[k].p.indexOf(id) < 0) L[k].p.push(id); save(); }
var feel = { mood: 5, chosen: false, ps: null, pick: null, last: {}, cal: null, sel: null, view: null };
function pickPsalm(i) {
  var list = MOODS[i].ps, opts = list.filter(function (x) { return x !== feel.last[i]; });
  var id = opts[Math.floor(Math.random() * opts.length)]; feel.last[i] = id; return id;
}
function screenFeeling() {
  var m = MOODS[feel.mood];
  return '<div class="screen"><section id="mood-hero" style="position:relative;height:min(440px,52vh);overflow:hidden;border-radius:0 0 28px 28px;background:' + m.bg + ';transition:background 200ms">' +
    '<div style="position:relative;z-index:1;padding:24px 20px 0;display:flex;align-items:center;justify-content:space-between"><button class="ring" data-act="nav" data-to="home" aria-label="سراج · الرئيسية" style="width:40px;height:40px">' + lamp(40) + '</button>' +
    '<span id="mood-fg" style="font-family:var(--display);font-size:16px;font-weight:700;color:' + m.fg + '">شعلة سراجك النهارده</span></div>' +
    '<svg id="mood-svg" role="img" aria-label="' + m.label + '" viewBox="0 0 390 440" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0;width:100%;height:100%">' + PARTS.flames[feel.mood] + '</svg></section>' +
    '<main style="text-align:center;gap:18px;padding-top:24px"><div><h1 style="margin:0;font-family:var(--display);font-size:26px;line-height:38px">حاسس بإيه النهارده؟</h1><p class="muted" style="margin:6px 0 0;font-size:15px;line-height:24px">حرّك الدايرة لحد ما الشعلة تبقى شبهك، وهنديك مزمور تكلّم ربنا بيه.</p></div>' +
    '<p id="mood-label" aria-live="polite" style="margin:0;font-family:var(--display);font-size:22px;font-weight:700;color:var(--lapis)">' + m.label + '</p>' +
    '<div><input class="mood" type="range" min="0" max="6" step="1" value="' + feel.mood + '" data-in="mood" aria-label="مستوى إحساسك" aria-valuetext="' + m.label + '"><div class="row muted" style="font-size:12px"><span>متضايق</span><span>فرحان</span></div></div>' +
    '<button class="btn" data-act="chooseMood" style="align-self:center;border-radius:999px;padding:0 40px">يلا</button>' +
    '<div id="mood-result">' + moodResult() + '</div>' +
    folded('feel', 'سجلّ إحساسك', feelMonthSummary(), feelCalendar()) +
    '<p class="muted" style="margin:auto 0 0;font-size:13px">' + (store.feelOff ? 'الحفظ مقفول. تقدر تشغّله من «أنا».' : 'اختيارك بيتحفظ على موبايلك بس، ومحدش غيرك بيشوفه.') + '</p><p class="note" style="margin:0">لو محتاج تتكلم، كلّم أب اعترافك أو خادمك.</p></main>' + nav('feeling') + '</div>';
}
function moodResult() {
  if (!feel.chosen) return '';
  var m = MOODS[feel.mood], id = feel.pick;
  return '<section role="status" class="card" style="text-align:start;display:flex;flex-direction:column;gap:8px"><span class="muted" style="font-size:13px">' + m.label + '؟ اقرا معانا</span>' +
    '<b style="font-family:var(--display);font-size:24px;color:var(--lapis)">مز ' + ar(id) + '</b>' +
    '<p style="margin:0;font-family:var(--scripture);font-size:19px;line-height:34px">' + PSALMS.psalms[id].verses[0] + ' …</p>' +
    '<button class="btn" data-act="openPsalm" data-p="' + id + '">اقرا المزمور كامل</button>' +
    '<button class="pill" data-act="chooseMood" style="align-self:center">مزمور تاني</button></section>';
}
// كالندر الشهر القبطي: كل يوم بلون الإحساس اللي اخترته، ودوس عليه تشوف قريت إيه
function feelMonthSummary() { var L = feelLog(), tp = todayKey().split('-').map(Number), n = 0; for (var d = 1; d <= 30; d++) { var e = L[tp[0] + '-' + tp[1] + '-' + d]; if (e && e.m != null) n++; } return n ? ar(n) + (n >= 3 && n <= 10 ? ' أيام' : ' يوم') + ' الشهر ده' : ''; }
function feelCalendar() {
  var L = feelLog(), tk = todayKey(), tp = tk.split('-').map(Number);
  var cm = feel.cal || [tp[0], tp[1]], y = cm[0], mo = cm[1], days = mo === 13 ? (y % 4 === 3 ? 6 : 5) : 30;
  var first = E.copticToJdn(y, mo, 1), lead = (first + 1) % 7, cells = '';
  for (var b = 0; b < lead; b++) cells += '<span></span>';
  var n = 0;
  for (var d = 1; d <= days; d++) {
    var k = y + '-' + mo + '-' + d, e = L[k], isT = k === tk, mm = e && e.m != null ? MOODS[e.m] : null, sel = feel.sel === k;
    if (mm) n++;
    var st = mm ? 'background:' + mm.bg + ';color:' + mm.fg + ';box-shadow:0 0 0 1.5px var(--ink)' + (sel ? ',0 0 0 4px var(--gold)' : '') : isT ? 'border:2px dashed var(--lapis);color:var(--lapis)' : 'color:var(--ink-muted);box-shadow:inset 0 0 0 1px var(--rule)';
    cells += '<button data-act="feelDay" data-k="' + k + '"' + (mm ? '' : ' tabindex="-1"') + ' aria-label="' + ar(d) + ' ' + E.COPTIC_MONTHS[mo - 1] + (mm ? '، ' + mm.label : '') + '" style="aspect-ratio:1;border:none;border-radius:999px;font-family:var(--display);font-size:14px;font-weight:700;cursor:' + (mm ? 'pointer' : 'default') + ';background:none;display:flex;align-items:center;justify-content:center;' + st + '">' + ar(d) + '</button>';
  }
  var heads = WEEKDAYS.map(function (w) { return '<span class="muted" style="font-size:11px;text-align:center">' + w.replace('ال', '') + '</span>'; }).join('');
  var canNext = y < tp[0] || (y === tp[0] && mo < tp[1]);
  var detail = '';
  if (feel.sel && L[feel.sel] && L[feel.sel].m != null) {
    var E2 = L[feel.sel], sp = feel.sel.split('-').map(Number);
    detail = '<div role="status" style="display:flex;flex-direction:column;gap:8px;padding-top:12px;border-top:1px solid var(--rule)">' +
      '<b style="font-family:var(--display)">' + ar(sp[2]) + ' ' + E.COPTIC_MONTHS[sp[1] - 1] + ': كنت ' + MOODS[E2.m].label + '</b>' +
      (E2.p.length ? '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">' + E2.p.map(function (id) { return '<button class="pill" data-act="viewPsalm" data-p="' + id + '" data-m="' + E2.m + '">مز ' + ar(id) + '</button>'; }).join('') + '</div>' : '<span class="muted" style="font-size:14px">ما فتحتش مزمور اليوم ده.</span>') + '</div>';
  }
  return '<section class="card" style="display:flex;flex-direction:column;gap:12px;text-align:center">' +
    '<div class="row"><button class="ring" data-act="feelMonth" data-n="-1" aria-label="الشهر اللي فات" style="width:40px;height:40px;box-shadow:inset 0 0 0 1.5px var(--rule);color:var(--ink)">' + chev(-1) + '</button>' +
    '<div style="display:flex;flex-direction:column"><h2 style="margin:0">سجلّ إحساسك</h2><span class="muted" style="font-size:13px">' + E.COPTIC_MONTHS[mo - 1] + ' ' + ar(y) + '</span>' + (n ? '<span class="muted" style="font-size:13px">اخترت إحساسك ' + ar(n) + (n >= 3 && n <= 10 ? ' أيام' : ' يوم') + '</span>' : '') + '</div>' +
    '<button class="ring" data-act="feelMonth" data-n="1" aria-label="الشهر الجاي"' + (canNext ? '' : ' disabled') + ' style="width:40px;height:40px;box-shadow:inset 0 0 0 1.5px var(--rule);color:var(--ink);opacity:' + (canNext ? 1 : .3) + '">' + chev(1) + '</button></div>' +
    '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px">' + heads + cells + '</div>' +
    (n ? '' : '<p class="muted" style="margin:0;font-size:14px;line-height:22px">لما تختار إحساسك وتدوس «يلا»، اليوم بيتلوّن هنا بلونه.</p>') +
    '<div style="display:flex;gap:6px 12px;flex-wrap:wrap;justify-content:center">' + MOODS.map(function (m) { return '<span style="display:inline-flex;align-items:center;gap:4px;font-size:12px"><span style="width:12px;height:12px;border-radius:999px;background:' + m.bg + ';box-shadow:0 0 0 1px var(--ink)"></span>' + m.label + '</span>'; }).join('') + '</div>' +
    detail + '</section>';
}
function updateMood(v) {
  feel.mood = v; feel.chosen = false; var m = MOODS[v];
  var hero = document.getElementById('mood-hero'); if (!hero) return;
  hero.style.background = m.bg; document.getElementById('mood-fg').style.color = m.fg;
  var s = document.getElementById('mood-svg'); s.innerHTML = PARTS.flames[v]; s.setAttribute('aria-label', m.label);
  document.getElementById('mood-label').textContent = m.label;
  document.getElementById('mood-result').innerHTML = '';
  var inp = document.querySelector('[data-in="mood"]'); inp.setAttribute('aria-valuetext', m.label);
}

// ---------- لعبة الحفظ: ٤ مراحل ----------
var LV = [
  { n: 1, label: 'المرحلة ١', title: 'املا الفراغات', sub: 'دوس على الكلمة الناقصة', desc: 'دوس على الكلمات اللي تحت عشان تملا الفراغات بالترتيب.', color: '#6a4f9c', soft: '#e3dcf1' },
  { n: 2, label: 'المرحلة ٢', title: 'ابني الآية', sub: 'رتّب الآية كلها', desc: 'الآية كلها فاضية. اختار الكلمات بالترتيب من تحت لحد ما تبنيها.', color: '#2f56a6', soft: '#dce4f4' },
  { n: 3, label: 'المرحلة ٣', title: 'أول حرف', sub: 'تحدي إضافي · اكتب كلمة كلمة', desc: 'كل كلمة باينة بأول حرف بس. اكتب الكلمة الجاية.', color: '#6c8a35', soft: '#e3ecd0', practice: true, challenge: true },
  { n: 4, label: 'المرحلة ٤', title: 'اكتبها كلها', sub: 'تحدي إضافي · من ذاكرتك، بإيدك أو بصوتك', desc: 'اكتب الآية كلها أو قولها بصوتك. لو جبت ٩٠٪ من الكلمات صح، عدّيت.', color: '#a5321c', soft: '#f6d6cb', practice: true, challenge: true }];
var G = null;
function lvT(t) { return GSRC ? t.replace(/الآية/g, 'الجزء') : t; }
function gFresh() { return { screen: 'levels', level: 1, showPractice: true, right: 0, wrong: 0, pos: 0, flash: -1, helped: -1, tip: '', bad: false, typed: '', hint4: false, peek: false, result4: null, micMsg: '', listening: false }; }
function verseNow() { if (GSRC) return GSRC.V; var C = CONTENT[day().key]; return C && C.verse; }
function scoreKey(n) { return GSRC ? GSRC.key + ':' + n : day().key + ':' + n; }
function gScores() { var o = {}; for (var i = 1; i <= 4; i++) { var v = store.scores[scoreKey(i)]; if (v !== undefined) o[i] = v; } return o; }
function unlocked() { var s = gScores(), u = 1; while (s[u] !== undefined && u < 4) u++; return u; }
function startGame() { GSRC = null; G = gFresh(); go('game'); }
function tokens(s) {
  var a = norm(s).split(' ').filter(Boolean), out = [];
  for (var i = 0; i < a.length; i++) { if (a[i] === 'و' && i + 1 < a.length) { out.push('و' + a[i + 1]); i++; } else out.push(a[i]); }
  return out;
}
function lcsHits(a, b) {
  var m = a.length, n = b.length, dp = [], x, y;
  for (x = 0; x <= m; x++) dp.push(new Array(n + 1).fill(0));
  for (x = m - 1; x >= 0; x--) for (y = n - 1; y >= 0; y--) dp[x][y] = same(a[x], b[y]) ? dp[x + 1][y + 1] + 1 : Math.max(dp[x + 1][y], dp[x][y + 1]);
  var hit = [], i = 0, j = 0;
  while (i < m && j < n) { if (same(a[i], b[j])) { hit.push(i); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return hit;
}
function screenGame() {
  var V = verseNow(); if (!V) { return screenHome(); }
  if (!G) G = gFresh();
  var L = LV[G.level - 1], W = V.words, T = W.map(norm), S = gScores();
  if (G.screen === 'levels') {
    var u = unlocked();
    return '<div class="screen">' + header(GSRC ? 'احفظ الجزء' : 'احفظ الآية', V.ref) + '<main style="gap:14px"><p class="verse" style="font-size:19px;line-height:34px">' + W.join(' ') + '</p>' + LV.map(function (lv) {
      var done = S[lv.n] !== undefined, open = lv.n <= u, cur = open && !done && lv.n === u;
      return '<div style="border-radius:18px;padding:14px 16px;display:flex;flex-direction:column;gap:12px;' + (cur ? 'background:' + lv.color + ';color:#fffaf0' : 'background:var(--page-raised);box-shadow:inset 0 0 0 1.5px var(--rule);' + (open ? '' : 'opacity:.6')) + '">' +
        '<div style="display:flex;align-items:center;gap:12px"><span style="width:40px;height:40px;flex-shrink:0;border-radius:999px;display:flex;align-items:center;justify-content:center;font-family:var(--display);font-size:18px;font-weight:700;color:var(--ink);background:var(--gold-soft);box-shadow:inset 0 0 0 2.5px var(--gold),0 0 0 1px var(--ink)">' + ar(lv.n) + '</span>' +
        '<div style="flex:1"><b style="font-family:var(--display);font-size:17px">' + lvT(lv.title) + '</b><br><span style="font-size:13px;opacity:.8">' + lvT(lv.sub) + '</span></div><b style="font-size:13px">' + (done ? 'خلصت · ' + ar(S[lv.n]) + '٪' : open ? (lv.challenge ? 'تحدي' : '') : 'مقفولة') + '</b></div>' +
        (open ? '<button data-act="gOpen" data-n="' + lv.n + '" style="min-height:44px;border:none;border-radius:999px;cursor:pointer;font-family:var(--display);font-size:16px;font-weight:700;' + (cur ? 'background:' + lv.soft + ';color:var(--ink)' : 'background:transparent;color:var(--lapis);box-shadow:inset 0 0 0 1.5px var(--rule)') + '">' + (done ? 'العب تاني' : 'العب') + '</button>' : '') + '</div>';
    }).join('') + (GSRC ? '<button class="btn" data-act="bigOpen" data-n="' + GSRC.n + '" style="background:none;color:var(--lapis)">ارجع للمزمور الكبير</button>' : '') + '</main>' + nav('') + '</div>';
  }
  if (G.screen === 'intro') {
    return '<div class="screen" style="min-height:var(--vvh,100vh);background:' + L.color + ';color:#fffaf0;align-items:center;justify-content:center;text-align:center;gap:10px;padding:88px 24px 32px;position:relative">' +
      '<button data-act="gLevels" aria-label="رجوع للمراحل" style="position:absolute;top:24px;right:20px;width:40px;height:40px;border-radius:999px;border:none;background:rgba(255,250,240,.25);color:inherit;font-size:20px;cursor:pointer">×</button>' +
      '<p style="margin:0;font-family:var(--display);font-size:18px;opacity:.8">' + L.label + '</p><h1 style="margin:0;font-family:var(--display);font-size:40px;line-height:54px">' + lvT(L.title) + '</h1><p style="margin:0;font-size:15px;max-width:320px">' + lvT(L.desc) + '</p>' +
      (L.practice ? '<div style="width:100%;max-width:420px;text-align:start;background:var(--page-raised);color:var(--ink);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px"><p class="muted" style="margin:0;font-size:14px">تمرين: اقرا الآية بصوت عالي، وبعدين اخفيها وقولها من ذاكرتك.</p>' +
        (G.showPractice ? '<p class="verse" style="font-size:19px;line-height:34px">' + W.join(' ') + ' <span class="muted" style="font-family:var(--body);font-size:13px">(' + V.ref + ')</span></p>' : '') +
        '<button class="pill on" data-act="gPractice" style="align-self:flex-start">' + (G.showPractice ? 'اخفي الآية' : 'وريني الآية') + '</button></div>' : '') +
      '<button data-act="gStart" style="margin-top:16px;min-height:52px;padding:0 44px;border-radius:999px;border:none;background:var(--gold-soft);color:var(--ink);box-shadow:0 0 0 2px var(--ink);font-family:var(--display);font-size:17px;font-weight:700;cursor:pointer">يلا نبدأ</button></div>';
  }
  if (G.screen === 'complete') {
    var sc = S[G.level] || 0;
    var note = GSRC ? (G.level === 1 ? 'فتحت المرحلة ٢: ابني الجزء كله. خلّصها وتنوّر نجمة المزمور.' : G.level === 2 ? 'كده نجمة المزمور نوّرت.' : G.level === 3 ? 'فاضل آخر تحدي: اكتبه كله.' : 'عدّيت المراحل الأربعة.') : G.level === 1 ? 'فتحت المرحلة ٢: ابني الآية. خلّصها وتنوّر نجمة النهارده.' : G.level === 2 ? 'كده نجمة النهارده نوّرت.' : G.level === 3 ? 'فاضل آخر تحدي: اكتبها كلها.' : 'عدّيت المراحل الأربعة.';
    return '<div class="screen" style="min-height:var(--vvh,100vh);background:' + L.soft + ';align-items:center;justify-content:center;gap:14px;text-align:center;padding:40px 24px">' +
      '<span style="width:64px;height:64px;border-radius:999px;background:' + L.color + ';box-shadow:0 0 0 3px var(--gold);display:flex;align-items:center;justify-content:center">' + (GSRC ? bstar(36) : star(34, 'var(--gold)', 'var(--ink)')) + '</span>' +
      '<h1 style="margin:0;font-family:var(--display);font-size:30px;line-height:42px">خلصت ' + L.label + '</h1>' +
      '<div role="img" aria-label="النتيجة ' + ar(sc) + '٪" style="position:relative;width:220px;height:130px"><svg viewBox="0 0 220 130" width="220" height="130" aria-hidden="true"><path d="M30 115 A80 80 0 0 1 190 115" fill="none" stroke="var(--rule)" stroke-width="14" stroke-linecap="round"></path><path d="M30 115 A80 80 0 0 1 190 115" fill="none" stroke="' + L.color + '" stroke-width="14" stroke-linecap="round" pathLength="100" stroke-dasharray="' + sc + ' 100"></path></svg>' +
      '<div style="position:absolute;inset:auto 0 6px 0;display:flex;flex-direction:column;align-items:center;line-height:1.2"><span class="muted" style="font-size:14px">النتيجة</span><b dir="rtl" style="font-family:var(--display);font-size:32px;line-height:40px;unicode-bidi:isolate">' + ar(sc) + '٪</b></div></div>' +
      '<p style="margin:0">' + note + '</p><button class="btn" data-act="gContinue" style="border-radius:999px;padding:0 40px">كمّل</button></div>';
  }
  if (G.screen === 'final' && GSRC) return bigFinal();
  if (G.screen === 'final') {
    var all = S[4] !== undefined;
    return '<div class="screen"><main style="align-items:center;text-align:center;gap:14px;padding-top:40px">' +
      '<div class="rise" style="width:72px;height:72px;border-radius:999px;background:var(--gold-soft);box-shadow:inset 0 0 0 3px var(--gold),0 0 0 1.5px var(--ink);display:flex;align-items:center;justify-content:center">' + star(46, 'var(--gold)', 'var(--ink)') + '</div>' +
      '<h1 style="margin:0;font-family:var(--display);font-size:24px;line-height:34px">' + (all ? 'خلصت التحدي كله' : 'نجمة النهارده نوّرت') + '</h1>' +
      '<p class="muted" style="margin:0;font-size:14px">' + (all ? 'كتبت الآية من ذاكرتك. النجمة نوّرت من بعد المرحلة ٢.' : 'دي نجمتك رقم ' + ar(monthStars(day())) + ' في ' + day().coptic.monthName + '. عايز تثبّتها أكتر؟ جرّب التحدي.') + '</p>' +
      '<div style="display:flex;gap:14px;align-items:center;width:100%">' +
      '<figure aria-label="معاينة صورة الستوري" style="margin:0;width:140px;height:249px;flex-shrink:0;border-radius:12px;background:var(--lapis);padding:10px 12px;display:flex;flex-direction:column;align-items:center;gap:5px">' +
      '<span class="ring" style="width:24px;height:24px;box-shadow:0 0 0 1.5px var(--gold)">' + lamp(24) + '</span>' +
      '<div style="width:100%;flex:1;border-radius:999px 999px 6px 6px;background:var(--page);box-shadow:0 0 0 2px var(--ink),0 0 0 4px var(--gold);padding:24px 8px 8px;display:flex;flex-direction:column;align-items:center;gap:4px"><b style="font-family:var(--display);font-size:10px;color:var(--cinnabar)">' + V.ref + '</b><span style="font-family:var(--scripture);font-size:9px;line-height:15px">' + W.join(' ') + '</span></div>' +
      '<span style="font-size:8px;color:var(--gold-soft)">حفظت الآية دي مع</span>' + wordmark(46, 13, 'var(--gold-soft)') + '</figure>' +
      '<div style="flex:1;display:flex;flex-direction:column;gap:10px"><button class="btn" data-act="share" style="background:var(--ink);color:var(--page-raised);border-radius:999px;font-size:16px">شارك ستوري</button>' +
      '<button class="btn" data-act="nav" data-to="sky" style="background:none;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink);border-radius:999px;font-size:16px">شوف سماك</button>' +
      (all ? '' : '<button class="btn" data-act="gChallenge" style="background:var(--olive);border-radius:999px;font-size:15px">خد التحدي</button>') + '</div></div>' +
      '<button data-act="gLevels" style="background:none;border:none;color:var(--lapis);font-weight:600;min-height:44px;cursor:pointer">المراحل</button></main>' + nav('') + storySheet() + '</div>';
  }
  // اللعب
  var total = G.right + G.wrong, score = total ? Math.round(100 * G.right / total) : 0;
  var h = '<div class="screen" style="background:' + L.soft + ';min-height:var(--vvh,100vh)">' +
    '<div class="row" style="padding:24px 20px 0"><button data-act="gLevels" aria-label="رجوع للمراحل" style="width:40px;height:40px;border-radius:999px;border:none;background:rgba(43,29,20,.08);font-size:20px;cursor:pointer">×</button>' +
    '<div style="display:flex;flex-direction:column;align-items:flex-end"><span class="muted" style="font-size:12px">النتيجة</span><b style="font-family:var(--display);font-size:22px;color:' + L.color + '">' + ar(score) + '٪</b></div></div>' +
    '<div class="row" style="padding:8px 20px 0;align-items:baseline"><h1 style="margin:0;font-family:var(--display);font-size:24px">' + V.ref + '</h1><b class="muted" style="font-size:13px">' + L.label + ' · ' + lvT(L.title) + '</b></div>';
  if (G.level < 4) {
    h += '<p style="margin:12px 20px 0;display:flex;flex-wrap:wrap;align-items:center;gap:8px 6px;font-family:var(--scripture);font-size:20px;line-height:34px">' + W.map(function (w, i) {
      var filled = 'background:var(--page-raised);box-shadow:inset 0 0 0 1.5px ' + L.color;
      var empty = function (now) { return 'min-width:' + Math.max(36, norm(w).length * 9) + 'px;background:rgba(255,250,240,.5);box-shadow:inset 0 0 0 ' + (now ? '2.5px var(--ink)' : '1.5px ' + L.color + '66'); };
      if (G.level === 1) { var g = V.gaps.indexOf(i); if (g === -1) return '<span>' + w + '</span>'; return g < G.pos ? '<span class="slot" style="' + filled + '">' + w + '</span>' : '<span class="slot" style="' + empty(g === G.pos) + '"></span>'; }
      if (G.level === 2) return i < G.pos ? '<span class="slot" style="' + filled + '">' + w + '</span>' : '<span class="slot" style="' + empty(i === G.pos) + '"></span>';
      if (i < G.pos) return '<span class="slot" style="' + filled + '">' + w + '</span>';
      return '<span class="slot" style="' + (i === G.pos ? 'box-shadow:inset 0 0 0 2.5px var(--ink);background:var(--page-raised)' : 'opacity:.55;color:var(--ink-muted)') + '">' + (i === G.helped ? w : norm(w).charAt(0) + 'ـــ') + '</span>';
    }).join('') + '</p>';
  } else {
    var hits = lcsHits(T, tokens(G.typed));
    h += '<div style="margin:12px 20px 0;display:flex;flex-direction:column;gap:10px">' +
      (G.peek ? '<p class="verse" style="margin:0;background:var(--page-raised);border-radius:10px;padding:10px 14px;font-size:18px;line-height:32px">' + W.join(' ') + '</p>' : '') +
      '<div id="g-letters" style="display:' + (G.hint4 ? 'flex' : 'none') + ';flex-wrap:wrap;gap:6px;font-family:var(--scripture);font-size:19px;line-height:28px">' + lettersHtml(W, hits) + '</div>' +
      '<textarea id="g-typed" dir="rtl" rows="5" data-in="typed" aria-label="اكتب الآية كلها" placeholder="اكتب الآية من ذاكرتك، أو قولها بصوتك…" style="width:100%;resize:none;border:none;border-radius:14px;background:var(--page-raised);box-shadow:inset 0 0 0 2px ' + L.color + '55;padding:12px 14px;font-family:var(--scripture);font-size:20px;line-height:36px;color:var(--ink)">' + esc(G.typed) + '</textarea>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pill' + (G.hint4 ? ' on' : '') + '" data-act="gHint4">أول حرف</button><button class="pill' + (G.peek ? ' on' : '') + '" data-act="gPeek">' + (G.peek ? 'اخفي الآية' : 'بُص بصّة') + '</button>' +
      (G.micOff ? '' : '<button class="pill" data-act="gMic" style="' + (G.listening ? 'background:var(--cinnabar);color:#fffaf0;box-shadow:none' : '') + '">' + (G.listening ? 'بيسمعك… دوس توقف' : 'قولها بصوتك') + '</button>') + '</div>' +
      (G.micMsg ? '<p role="status" class="muted" style="margin:0;font-size:13px">' + G.micMsg + '</p>' : '') + '</div>';
  }
  var tip = G.tip || (G.level < 3 ? 'دوس على الكلمة اللي عليها الدور.' : G.level === 3 ? 'اكتب الكلمة الجاية في الآية.' : 'محتاج ٩٠٪ من الكلمات صح عشان تعدّي.');
  h += '<p role="status" id="g-tip" style="margin:12px 20px 0;font-size:14px;font-weight:600;color:' + (G.bad ? 'var(--cinnabar)' : 'var(--ink-muted)') + '">' + tip + '</p>';
  h += '<div style="margin-top:auto;background:' + L.color + ';border-radius:24px 24px 0 0;padding:18px 20px calc(24px + var(--safe-bottom));display:flex;flex-direction:column;gap:14px">';
  if (G.level < 3) {
    var need = G.level === 1 ? V.gaps[G.pos] : G.pos;
    var idx = G.level === 1 ? V.gaps.slice().sort(function (a, b) { return (a * 7) % 11 - (b * 7) % 11; }) : W.map(function (_, i) { return i; }).sort(function (a, b) { return ((a * 7 + 3) % 17) - ((b * 7 + 3) % 17); });
    h += '<div style="display:flex;flex-wrap:wrap;gap:8px">' + idx.map(function (i) {
      var used = G.level === 1 ? V.gaps.indexOf(i) < G.pos : i < G.pos;
      if (used) return '';
      var st = G.flash === i ? 'background:var(--cinnabar);color:#fffaf0' : G.helped === i ? 'background:var(--gold-soft);box-shadow:0 0 0 3px var(--gold)' : 'background:' + L.soft;
      return '<button class="chip" data-act="gPick" data-i="' + i + '" style="' + st + '">' + W[i] + '</button>';
    }).join('') + '</div>';
  }
  if (G.level === 3) h += '<div style="display:flex;gap:8px"><input id="g-word" type="text" dir="rtl" autocomplete="off" autocapitalize="off" data-in="word3" aria-label="اكتب الكلمة الجاية" placeholder="اكتب الكلمة الجاية" style="flex:1;min-width:0;height:48px;border:none;border-radius:12px;padding:0 14px;background:var(--page-raised);box-shadow:inset 0 0 0 2px ' + (G.bad ? 'var(--cinnabar)' : 'var(--rule)') + ';font-family:var(--scripture);font-size:20px;color:var(--ink)"><button data-act="gSubmit3" aria-label="ابعت" style="width:48px;height:48px;flex-shrink:0;border:none;border-radius:999px;background:var(--gold-soft);box-shadow:0 0 0 2px var(--ink);font-size:20px;font-weight:700;cursor:pointer">←</button></div>';
  h += '<div class="row"><button data-act="gHelp" style="min-height:44px;padding:0 18px;border:none;border-radius:999px;background:rgba(255,250,240,.18);color:#fffaf0;box-shadow:inset 0 0 0 1.5px rgba(255,250,240,.5);font-weight:700;cursor:pointer">' + (G.level === 4 ? 'مساعدة: أول حرف' : 'ساعدني') + '</button>' +
    (G.level === 4 ? '<button data-act="gCheck4" style="min-height:48px;padding:0 32px;border:none;border-radius:999px;background:var(--gold-soft);color:var(--ink);box-shadow:0 0 0 2px var(--ink);font-family:var(--display);font-size:16px;font-weight:700;cursor:pointer">اتأكد</button>' : '') + '</div></div>';
  if (G.result4 !== null) {
    var hits4 = lcsHits(T, tokens(G.typed));
    h += '<div class="sheet-wrap" style="background:rgba(43,29,20,.35)"><div role="status" style="background:var(--cinnabar);color:#fffaf0;border-radius:24px 24px 0 0;padding:24px 20px calc(28px + var(--safe-bottom));display:flex;flex-direction:column;gap:12px">' +
      '<b style="font-family:var(--display);font-size:24px">لسه شوية. جبت ' + ar(G.result4) + '٪</b><p style="margin:0;font-family:var(--scripture);font-size:18px;line-height:32px">' + W.map(function (w, i) { return hits4.indexOf(i) !== -1 ? w : '<u style="text-decoration-thickness:2px;text-underline-offset:6px;color:var(--gold-soft);font-weight:700">' + w + '</u>'; }).join(' ') + '</p>' +
      '<p style="margin:0;font-size:13px;opacity:.85">الكلمات اللي تحتها خط هي اللي فاتتك. محتاج ٩٠٪ عشان تعدّي.</p><button data-act="gRetry" style="min-height:48px;border:none;border-radius:999px;background:var(--gold-soft);color:var(--ink);font-family:var(--display);font-size:16px;font-weight:700;cursor:pointer">جرّب تاني</button></div></div>';
  }
  return h + '</div>';
}
function storySheet() {
  if (!ui.story) return '';
  return '<div class="sheet-wrap" data-act="closeStory"><section class="sheet" role="dialog" aria-modal="true" aria-label="صورة الستوري" data-stop="1" style="align-items:center;text-align:center">' +
    '<span class="grab" aria-hidden="true"></span><img src="' + ui.story + '" alt="صورة ستوري بالآية" style="width:min(240px,60vw);border-radius:12px;box-shadow:0 8px 20px -10px rgba(43,29,20,.6)">' +
    '<p style="margin:0;font-size:15px;line-height:24px">دوس «شارك الصورة»، واختار إنستجرام أو احفظها في الصور.</p>' +
    '<button class="btn" data-act="saveStory" style="width:100%;background:var(--ink);color:var(--page-raised);border-radius:999px">شارك الصورة</button>' +
    '<button class="btn" data-act="closeStory" style="width:100%;background:none;color:var(--lapis)">اقفل</button></section></div>';
}
function lettersHtml(W, hits) {
  return W.map(function (w, i) { var ok = hits.indexOf(i) !== -1; return '<span style="min-width:30px;text-align:center;padding:0 6px;border-radius:6px;' + (ok ? 'background:var(--olive-soft);color:var(--olive)' : 'background:var(--gold-soft)') + '">' + norm(w).charAt(0) + 'ـ</span>'; }).join('');
}
function finishLevel(sc) {
  if (GSRC) {
    store.scores[scoreKey(G.level)] = sc;
    if (G.level >= 2) {
      var B = bigState(); B.parts[GSRC.n + ':' + GSRC.p] = true; B.stars[todayCKey()] = true; pushDone('big');
      if (bigParts(GSRC.n).every(function (_, i) { return B.parts[GSRC.n + ':' + (i + 1)]; })) B.done[GSRC.n] = true;
    }
    save(); G.screen = 'complete'; G.tip = ''; render(); return;
  }
  if (!isFuture()) store.scores[scoreKey(G.level)] = sc;   // تمرين على يوم لسه ماجاش مش بيتسجل
  if (G.level >= 2 && !isFuture()) { if (NATIVE) NATIVE.buzz(); store.stars[day().key] = true; if (day().key === todayCKey()) pushDone('verse'); }   // النجمة بتنوّر بعد المرحلة ٢، ومش بتنوّر في يوم لسه ماجاش
  save(); G.screen = 'complete'; G.tip = ''; render();
}
function accept3(val, loose) {
  var V = verseNow(), T = V.words.map(norm), v = norm(val);
  if (!(v === T[G.pos] || (loose && same(v, T[G.pos])))) return false;
  G.pos++; G.right++; G.helped = -1; G.tip = 'اكتب الكلمة الجاية.'; G.bad = false;
  if (G.pos >= T.length) finishLevel(Math.round(100 * G.right / (G.right + G.wrong)));
  else { render(); var i = document.getElementById('g-word'); if (i) i.focus(); }
  return true;
}
var rec = null;
// التسميع بالصوت على أندرويد وآيفون: محرك الكلام بتاع الموبايل نفسه
function nativeMic() {
  var before = G.typed.trim() ? G.typed.trim() + ' ' : '', game = G;
  var me = rec = { stop: function () { NATIVE.speech.stop(); } };
  G.listening = true; G.micMsg = ''; render();
  NATIVE.speech.start({
    text: function (t) { if (rec !== me || G !== game) return; G.typed = before + t; var ta = document.getElementById('g-typed'); if (ta) ta.value = G.typed; refreshLetters(); },
    end: function (code) {
      if (rec !== me) return; rec = null; game.listening = false;
      if (code) game.micMsg = /network/i.test(code) ? 'الكتابة بالصوت محتاجة نت. جرّب تاني، أو اكتبها بإيدك.' : 'مسمعتش حاجة. دوس «قولها بصوتك» وابدأ اتكلم على طول.';
      if (route === 'game') render();
    }
  }).catch(function (e) {
    if (rec !== me) return; rec = null; game.listening = false; game.micOff = true;
    game.micMsg = e && e.message === 'denied' ? 'الميكروفون مقفول لسيو من إعدادات الموبايل. افتحه من هناك، أو اكتبها بإيدك.' : MIC_KEYBOARD;
    if (route === 'game') render();
  });
}
function stopMic() { if (rec) { try { rec.stop(); } catch (e) {} } if (typeof G !== 'undefined' && G) G.listening = false; }
var MIC_KEYBOARD = 'الكتابة بالصوت مش شغالة هنا. دوس في المربع واستخدم زرار الميكروفون اللي في الكيبورد.';

// ---------- صورة الستوري ----------
function shareStory() {
  var V = verseNow(); if (!V) return;
  function lines(x, text, max) { var out = [], cur = ''; text.split(' ').forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t; }); if (cur) out.push(cur); return out; }
  function paint(lampImg) {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1920; var x = c.getContext('2d');
    x.fillStyle = '#1f3a75'; x.fillRect(0, 0, 1080, 1920);
    x.strokeStyle = 'rgba(212,149,42,0.16)'; x.lineWidth = 4; x.lineCap = 'round';
    for (var gx = 36; gx < 1080; gx += 84) for (var gy = 36; gy < 1920; gy += 84) { x.beginPath(); x.moveTo(gx, gy - 14); x.lineTo(gx, gy + 14); x.moveTo(gx - 14, gy); x.lineTo(gx + 14, gy); x.stroke(); }
    if (lampImg) { x.beginPath(); x.arc(540, 175, 104, 0, Math.PI * 2); x.lineWidth = 8; x.strokeStyle = '#d4952a'; x.stroke(); x.drawImage(lampImg, 444, 79, 192, 192); }
    function arch() { x.beginPath(); x.moveTo(110, 760); x.arc(540, 760, 430, Math.PI, 0); x.lineTo(970, 1480); x.lineTo(110, 1480); x.closePath(); }
    arch(); x.fillStyle = '#f5ecdc'; x.fill(); x.lineWidth = 26; x.strokeStyle = '#d4952a'; x.stroke(); arch(); x.lineWidth = 8; x.strokeStyle = '#2b1d14'; x.stroke();
    x.save(); x.translate(540, 470); x.scale(70, 70); x.fillStyle = '#d4952a'; x.fill(new Path2D(starD())); x.lineWidth = 0.06; x.strokeStyle = '#2b1d14'; x.stroke(new Path2D(STAR_D)); x.restore();
    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#a5321c'; x.font = '700 64px "Reem Kufi", Tahoma, sans-serif'; x.fillText(V.ref, 540, 640);
    x.fillStyle = '#2b1d14'; x.font = '60px "Amiri", serif';
    lines(x, V.words.join(' '), 720).forEach(function (l, k) { x.fillText(l, 540, 780 + k * 112); });
    x.fillStyle = '#f6e2b5'; x.font = '700 44px "IBM Plex Sans Arabic", Tahoma, sans-serif'; x.fillText('حفظت الآية دي مع', 540, 1586);
    var sc = 320 / 3129; x.save(); x.translate(540 - 160 - 42 * sc, 1640 + 723 * sc); x.scale(sc, sc); x.fillStyle = '#f6e2b5'; x.fill(new Path2D(PARTS.wordmark)); x.restore();
    x.fillStyle = 'rgba(255,250,240,0.8)'; x.font = '36px "IBM Plex Sans Arabic", Tahoma, sans-serif'; x.fillText('سراج · نور لجيل جديد', 540, 1800);
    ui.story = c.toDataURL('image/png');
    c.toBlob(function (b) { ui.storyBlob = b; }, 'image/png');
    render();
  }
  var img = new Image();
  img.onload = function () { paint(img); }; img.onerror = function () { paint(null); };
  var fontsReady = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('60px "Amiri"'), document.fonts.load('700 64px "Reem Kufi"'), document.fonts.load('700 44px "IBM Plex Sans Arabic"')]) : Promise.resolve();
  fontsReady.then(function () { img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="360" height="360">' + PARTS.lamp + '</svg>'); }, function () { paint(null); });
}

// ---------- الرسم والأحداث ----------
// تصليح ذاتي: أي يوم جه أو فات واتسجلت فيه المرحلة ٢ أو أكتر، نجمته لازم تكون منوّرة.
// (قبل الإطلاق التمرين على ١ هاتور كان بيسجّل المراحل من غير نجمة.)
function healStars() {
  var changed = false, t = todayDate(), tj = dayNum(t);
  Object.keys(store.scores).forEach(function (k) {
    var m = /^(\d+)-(\d+)-(\d+):(\d)$/.exec(k); if (!m || +m[4] < 2) return;
    var dk = m[1] + '-' + m[2] + '-' + m[3]; if (store.stars[dk]) return;
    var g = E.jdnToGregorian(E.copticToJdn(+m[1], +m[2], +m[3]));
    if (dayNum([g.year, g.month, g.day]) <= tj) { store.stars[dk] = true; changed = true; }
  });
  if (changed) save();
}
function render() {
  xmasApply();
  healStars();
  var map = { home: screenHome, readings: screenReadings, saint: screenSaint, agpeya: screenAgpeya, sky: screenSky, feeling: screenFeeling, game: screenGame, verses: screenVerses, psalm: screenPsalm, big: screenBig, me: screenMe };
  var fn = map[route] || screenHome;
  if (/^pray-/.test(route)) { fn = function () { return screenPray(route.slice(5)); }; setTimeout(prayLayoutRail, 0); prayLayoutSoon(); }
  if (route === 'game' && !verseNow()) fn = screenHome;
  app.innerHTML = fn() + imgViewer();
  app.style.minHeight = route === 'game' ? '0' : '';
  if (NATIVE) NATIVE.bars((route === 'sky' && !xmasOn()) || !!document.querySelector('.pray-dark'));
  document.documentElement.style.background = route === 'sky' ? (xmasOn() ? '#f8dfae' : '#121726') : document.querySelector('.pray-dark') ? '#121726' : '';
}
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]'); if (!el) return;
  if (el.classList.contains('sheet-wrap') && e.target.closest('[data-stop]')) return;
  var a = el.getAttribute('data-act'), V = verseNow();
  switch (a) {
    case 'nav': go(el.getAttribute('data-to')); break;
    case 'soon': toast('جاية في نسخة قريبة.'); break;
    case 'demo': setPicked(DEMO_DATE); go('home'); render(); break;
    case 'real': setPicked(null); render(); break;
    case 'dayShift': setPicked(shiftDate(appDate(), +el.getAttribute('data-n'))); render(); break;
    case 'pickOpen': ui.picker = true; render(); var pd = document.getElementById('pick-date'); if (pd) pd.focus(); break;
    case 'pickClose': ui.picker = false; render(); break;
    case 'pickGo': { var pv = (document.getElementById('pick-date') || {}).value; var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(pv || ''); if (!m) { toast('اختار تاريخ الأول.'); break; } setPicked([+m[1], +m[2], +m[3]]); render(); window.scrollTo(0, 0); break; }
    case 'bigStart': var t0 = todayDate(); GSRC = null; bigState().start = t0[0] + '-' + pad(t0[1]) + '-' + pad(t0[2]); save(); if (pushPrefs().on && !pushPrefs().big) { pushPrefs().big = true; save(); pushSyncSoon(); } big.n = 1; big.level = 0; big.shown = {}; go('big'); break;
    case 'bigOpen': big.n = +el.getAttribute('data-n'); big.level = 0; big.shown = {}; if (route === 'big') { render(); window.scrollTo(0, 0); } else go('big'); break;
    case 'bigLevel': big.level = +el.getAttribute('data-l'); big.shown = {}; render(); break;
    case 'bigReveal': if (big.level) { var bi = el.getAttribute('data-i'); big.shown[bi] = !big.shown[bi]; render(); } break;
    case 'bigPlay': bigGame(+el.getAttribute('data-n'), +el.getAttribute('data-p')); break;
    case 'kiahkOpen': store.kiahk = store.kiahk || {}; if (!store.kiahk[el.getAttribute('data-n')]) { store.kiahk[el.getAttribute('data-n')] = true; save(); setTimeout(render, 300); } break;
    case 'install': doInstall(); break;
    case 'shareApp': doShare(); break;
    case 'closeInstall': ui.install = false; render(); break;
    case 'copyLink': (navigator.clipboard ? navigator.clipboard.writeText(location.origin + location.pathname) : Promise.reject()).then(function () { toast('اللينك اتنسخ. افتح المتصفح والزقه.'); }, function () { toast(location.origin + location.pathname); }); break;
    case 'hideInstall': store.installHidden = true; save(); render(); break;
    case 'info': ui.info = true; render(); break;
    case 'imgView': ui.view = el.getAttribute('data-img'); render(); break;
    case 'imgClose': if (e.target.closest('[data-stop]') && !e.target.closest('.viewer-x')) break; ui.view = null; render(); break;
    case 'closeInfo': ui.info = false; render(); break;
    case 'game': startGame(); break;
    case 'openPsalm': feel.ps = el.getAttribute('data-p'); feel.view = null; logPsalm(feel.ps); go('psalm'); break;
    case 'viewPsalm': feel.ps = el.getAttribute('data-p'); feel.view = +el.getAttribute('data-m'); go('psalm'); break;
    case 'feelDay': { var fk = el.getAttribute('data-k'); if (!(feelLog()[fk] && feelLog()[fk].m != null)) break; feel.sel = feel.sel === fk ? null : fk; render(); break; }
    case 'feelMonth': { var tq = todayKey().split('-').map(Number), fc = feel.cal || [tq[0], tq[1]], fm = fc[1] + +el.getAttribute('data-n'), fy = fc[0];
      if (fm < 1) { fm = 13; fy--; } if (fm > 13) { fm = 1; fy++; } if (fy > tq[0] || (fy === tq[0] && fm > tq[1])) break; feel.cal = [fy, fm]; feel.sel = null; render(); break; }
    case 'skyDay': { var sk = el.getAttribute('data-k'); ui.skySel = ui.skySel === sk ? null : sk; render(); break; }
    case 'skyMonth': { var cc = day().coptic, sv = ui.sky || [cc.year, cc.month], sm = sv[1] + +el.getAttribute('data-n'), sy = sv[0];
      if (sm < 1) { sm = 13; sy--; } if (sm > 13) { sm = 1; sy++; } if (sy * 13 + sm > cc.year * 13 + cc.month) break;
      if (+el.getAttribute('data-n') < 0 && !skyCanGo({ year: sv[0], month: sv[1] }, -1)) break;
      ui.sky = (sy === cc.year && sm === cc.month) ? null : [sy, sm]; ui.skySel = null; render(); break; }
    case 'pushOn': pushOn(); break;
    case 'pushOff': pushOff(); break;
    case 'pushExact': NATIVE.reminders.askExact().then(exactCheck, function () {}); break;
    case 'pushConfirm': pushConfirm(el.getAttribute('data-k')); break;
    case 'pushToggle': { var PP = pushPrefs(), pk = el.getAttribute('data-k'); PP[pk] = !PP[pk]; if (!PP.verse && !(PP.big && bigState().start) && !PP.hon.length) { pushOff(); break; } save(); render(); pushSyncSoon(); break; }
    case 'prayPush': { var PH = pushPrefs(), hk = el.getAttribute('data-k'), hi = PH.hon.indexOf(hk); if (hi >= 0) PH.hon.splice(hi, 1); else PH.hon.push(hk);
      if (!PH.verse && !(PH.big && bigState().start) && !PH.hon.length) { pushOff(); break; } save(); render(); pushSyncSoon(); break; }
    case 'feelToggle': store.feelOff = !store.feelOff; save(); render(); break;
    case 'praySec': { var ps = el.closest('.pray-sec'), pi = +el.getAttribute('data-i'), sh = prayShut(route.slice(5)); sh[pi] = !sh[pi]; ps.classList.toggle('shut', sh[pi]); el.setAttribute('aria-expanded', !sh[pi]); if (sh[pi] && el.getBoundingClientRect().top < 0) prayGoTo(pi); prayLayoutRail(); prayScroll(); break; }
    case 'xmasToggle': store.xmasOff = !store.xmasOff; save(); render(); break;
    case 'trk': { var tk = el.getAttribute('data-k'); ui.trk[tk] = !ui.trk[tk]; render(); break; }
    case 'prayHours': ui.prayHours = true; render(); break;
    case 'prayHoursClose': ui.prayHours = false; render(); break;
    case 'prayType': ui.prayType = true; render(); break;
    case 'prayTypeClose': ui.prayType = false; render(); break;
    case 'prayGo': render(); prayGoTo(+el.getAttribute('data-i')); break;
    case 'prayTheme': { var PT = agState(); PT.theme = el.getAttribute('data-t'); save(); render(); break; }
    case 'prayDone': markPrayed(el.getAttribute('data-k')); render(); toast('اتسجّلت في سجلّ صلواتك.'); break;
    case 'prayUndo': unmarkPrayed(route.slice(5)); render(); break;
    case 'agpRetry': ui.agpFail = false; render(); break;
    case 'prayDay': { var pk = el.getAttribute('data-k'); if (!(prayLog()[pk] || []).length) break; prayCal.sel = prayCal.sel === pk ? null : pk; render(); break; }
    case 'prayMonth': { var pq = todayKey().split('-').map(Number), pc = prayCal.m || [pq[0], pq[1]], pm = pc[1] + +el.getAttribute('data-n'), py = pc[0];
      if (pm < 1) { pm = 13; py--; } if (pm > 13) { pm = 1; py++; } if (py > pq[0] || (py === pq[0] && pm > pq[1])) break; prayCal.m = [py, pm]; prayCal.sel = null; render(); break; }
    case 'motionToggle': store.motion = !store.motion; save(); document.documentElement.classList.toggle('motion', store.motion); render(); break;
    case 'feelClear': if (ui.clearAsk) { store.feelLog = {}; save(); ui.clearAsk = false; toast('السجل اتمسح.'); } else { ui.clearAsk = true; } render(); break;
    case 'review': { var kp = el.getAttribute('data-k').split('-').map(Number), gd = E.jdnToGregorian(E.copticToJdn(kp[0], kp[1], kp[2])); setPicked([gd.year, gd.month, gd.day]); startGame(); break; }
    case 'chooseMood': feel.chosen = true; feel.pick = pickPsalm(feel.mood); logMood(feel.mood); render(); var mr = document.getElementById('mood-result'); if (mr) mr.scrollIntoView({ block: 'nearest' }); break;
    case 'gOpen': G.level = +el.getAttribute('data-n'); G.screen = 'intro'; G.showPractice = true; render(); break;
    case 'gLevels': stopMic(); G.screen = 'levels'; render(); break;
    case 'gPractice': G.showPractice = !G.showPractice; render(); break;
    case 'gStart': Object.assign(G, { screen: 'play', right: 0, wrong: 0, pos: 0, flash: -1, helped: -1, tip: '', bad: false, typed: '', hint4: false, peek: false, result4: null, micMsg: '' }); render(); break;
    case 'gPick': {
      var i = +el.getAttribute('data-i'), need = G.level === 1 ? V.gaps[G.pos] : G.pos;
      if (norm(V.words[i]) === norm(V.words[need])) {
        G.pos++; G.right++; G.flash = -1; G.helped = -1; G.tip = ''; G.bad = false;
        var end = G.level === 1 ? G.pos >= V.gaps.length : G.pos >= V.words.length;
        if (end) finishLevel(Math.round(100 * G.right / (G.right + G.wrong))); else render();
      } else { G.wrong++; G.flash = i; G.tip = 'مش دي. بص على الكلمة اللي قبل الفراغ وجرّب تاني.'; G.bad = true; render(); }
      break;
    }
    case 'gSubmit3': {
      var inp = document.getElementById('g-word'), val = inp ? inp.value : '';
      if (!norm(val) || accept3(val, true)) break;
      G.wrong++; G.tip = 'مش هي. الكلمة دي بتبدأ بحرف «' + norm(V.words[G.pos]).charAt(0) + '».'; G.bad = true; render();
      var i2 = document.getElementById('g-word'); if (i2) { i2.value = val; i2.focus(); }
      break;
    }
    case 'gHelp':
      if (G.level < 3) { G.helped = G.level === 1 ? V.gaps[G.pos] : G.pos; G.wrong++; G.tip = 'دي الكلمة اللي عليها الدور، منوّرة تحت.'; G.bad = false; }
      else if (G.level === 3) { G.helped = G.pos; G.wrong++; G.tip = 'الكلمة باينة فوق. اكتبها عشان تكمّل.'; G.bad = false; }
      else { G.hint4 = true; G.tip = 'ظهرلك أول حرف من كل كلمة. الأخضر هو اللي كتبته صح.'; G.bad = false; }
      render(); break;
    case 'gHint4': G.hint4 = !G.hint4; render(); break;
    case 'gPeek': if (!G.peek) G.wrong++; G.peek = !G.peek; render(); break;
    case 'gMic': {
      if (G.listening) { stopMic(); render(); break; }
      if (NATIVE) { nativeMic(); break; }
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      // جوه Claude الصفحة مش بتاخد إذن ميكروفون، فبنحوّل على ميكروفون الكيبورد على طول
      if (!SR || window.top !== window) { G.micOff = true; G.micMsg = MIC_KEYBOARD; render(); break; }
      try {
        var me = new SR(); rec = me; me.lang = 'ar-EG'; me.interimResults = true; me.continuous = true;
        var before = G.typed.trim() ? G.typed.trim() + ' ' : '';
        me.onresult = function (ev) {
          if (rec !== me) return;
          // كل نتيجة جملة لوحدها، فبنحط مسافة بينهم. أندرويد ساعات بيرجّع الكلام كله من الأول في كل نتيجة، فبناخد الأحدث بدل ما نكرره.
          var parts = [];
          for (var k = 0; k < ev.results.length; k++) {
            var t = ev.results[k][0].transcript.trim(); if (!t) continue;
            var last = parts[parts.length - 1];
            if (last && t.indexOf(last) === 0) parts[parts.length - 1] = t; else parts.push(t);
          }
          G.typed = before + parts.join(' ');
          var ta = document.getElementById('g-typed'); if (ta) ta.value = G.typed; refreshLetters();
        };
        me.onerror = function (ev) {
          if (rec !== me) return;
          var c = ev && ev.error;
          if (c === 'not-allowed' || c === 'service-not-allowed' || c === 'audio-capture') { G.micOff = true; G.micMsg = MIC_KEYBOARD; }
          else if (c === 'no-speech' || c === 'aborted') G.micMsg = 'مسمعتش حاجة. دوس «قولها بصوتك» وابدأ اتكلم على طول.';
          else if (c === 'network') G.micMsg = 'الكتابة بالصوت محتاجة نت. جرّب تاني، أو اكتبها بإيدك.';
          else G.micMsg = 'مقدرتش أسمعك. جرّب تاني، أو اكتبها بإيدك.';
        };
        me.onend = function () { if (rec !== me) return; rec = null; G.listening = false; render(); };
        me.start(); G.listening = true; G.micMsg = ''; render();
      } catch (err) { G.micOff = true; G.micMsg = MIC_KEYBOARD; render(); }
      break;
    }
    case 'gCheck4': {
      var T = V.words.map(norm), typed = tokens(G.typed);
      if (!typed.length) { G.tip = 'اكتب الآية الأول، أو دوس على الميكروفون وقولها.'; G.bad = true; render(); break; }
      stopMic();
      var pct = Math.round(100 * lcsHits(T, typed).length / T.length);
      if (pct >= 90) finishLevel(pct); else { G.result4 = pct; G.wrong++; render(); }
      break;
    }
    case 'gRetry': G.result4 = null; G.hint4 = true; render(); break;
    case 'gContinue': if (G.level === 2 || G.level === 4) G.screen = 'final'; else { G.level++; G.screen = 'intro'; G.showPractice = true; } render(); break;
    case 'gChallenge': { var s = gScores(); G.level = s[3] !== undefined ? 4 : 3; G.screen = 'intro'; G.showPractice = true; render(); break; }
    case 'share': shareStory(); break;
    case 'closeStory': ui.story = null; render(); break;
    case 'saveStory': {
      var blob = ui.storyBlob;
      if (!blob) { toast('ثانية واحدة، الصورة لسه بتتجهز.'); break; }
      if (NATIVE) { NATIVE.share.image(ui.story).catch(function () { toast('ماقدرناش نفتح المشاركة. جرّب تاني.'); }); break; }
      var cl = window.claude && window.claude.use ? window.claude.use('downloads') : Promise.resolve(null);
      cl.then(function (dl) {
        if (!dl) { toast('الحفظ مش متاح هنا. خد سكرين شوت للصورة.'); return; }
        return dl.save({ filename: 'siou-verse.png', data: blob }).then(function () { toast('تمام.'); }, function (err) {
          var code = err && err.code;
          if (code === 'declined') return;
          if (code === 'rate_limited') toast('استنى ثانية وجرّب تاني.');
          else toast('الحفظ مش متاح هنا. خد سكرين شوت للصورة.');
        });
      });
      break;
    }
  }
});
function refreshLetters() {
  var V = verseNow(), box = document.getElementById('g-letters'); if (!V || !box) return;
  box.innerHTML = lettersHtml(V.words, lcsHits(V.words.map(norm), tokens(G.typed)));
}
document.addEventListener('input', function (e) {
  var k = e.target.getAttribute('data-in');
  if (k === 'mood') updateMood(+e.target.value);
  else if (k === 'word3') accept3(e.target.value);
  else if (k === 'typed') { G.typed = e.target.value; if (G.bad) { G.bad = false; var t = document.getElementById('g-tip'); if (t) { t.style.color = 'var(--ink-muted)'; } } refreshLetters(); }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && e.target.getAttribute && e.target.getAttribute('data-in') === 'word3') { e.preventDefault(); var b = document.querySelector('[data-act="gSubmit3"]'); if (b) b.click(); }
  if (e.key === 'Escape' && ui.view) { ui.view = null; render(); return; }
  if (e.key === 'Escape' && (ui.info || ui.picker || ui.install || ui.prayHours || ui.prayType)) { ui.info = false; ui.picker = false; ui.install = false; ui.prayHours = false; ui.prayType = false; render(); }
});
function pushPick(e) {
  var k = e.target.getAttribute && e.target.getAttribute('data-in');
  if (k && k.indexOf('prayh-') === 0) { var PH = pushPrefs(), hk = k.slice(6), hv = +e.target.value; if (PH.hh[hk] === hv) return; PH.hh[hk] = hv; save(); pushSync().then(function (ok) { if (ok) toast('تمام. تذكير ' + hourBy(hk).name + ' هيوصلك الساعة ' + hourLabel(hv) + '.'); }); return; }
  if (k !== 'push-verse' && k !== 'push-big') return;
  var kk = k.slice(5), v = +e.target.value; if (ui.pushDraft[kk] === v) return;
  ui.pushDraft[kk] = v; render();
}
document.addEventListener('input', pushPick);
document.addEventListener('change', pushPick);
// لما الكيبورد يفتح، الجزء الظاهر من الشاشة بيصغر. بنخلي شاشة اللعبة بطوله ونرجع لفوق.
function fitViewport() {
  var vv = window.visualViewport; if (!vv) return;
  document.documentElement.style.setProperty('--vvh', Math.round(vv.height) + 'px');
  if (route === 'game') window.scrollTo(0, 0);
}
if (window.visualViewport) window.visualViewport.addEventListener('resize', fitViewport);
fitViewport();
render();
if (pushPrefs().on) setTimeout(function () { pushSync(true); }, 2500);
if (NATIVE) {
  // التطبيق بيفضل مفتوح في الخلفية أيام: لما نرجعله في يوم جديد نرسم اليوم الجديد ونظبط التذكيرات
  var shownDay = todayDate().join('-'); NATIVE.backup(JSON.stringify(store));
  NATIVE.onResume = function () {
    var d = todayDate().join('-');
    if (d !== shownDay) { shownDay = d; if (route !== 'game' && !/^pray-/.test(route)) render(); }
    if (pushPrefs().on) { pushSync(true); exactCheck(); }
  };
  exactCheck();
}
})();
