// محتوى الشهور (القطمارس والآيات والسنكسار) بييجي مع التطبيق، وبيتحدّث من الموقع من غير تحديث من الستور.
// داتا بس، مفيش كود. وأي ملف ناقص أو غلط بيترفض ونفضل على اللي عندنا.
export const FORMAT = 1;
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x) => typeof x === 'string';
const optStr = (x) => x === undefined || x === null || str(x);
// النصوص دي بتتحط في الصفحة، فمانقبلش أي HTML جاي من بره
const clean = (x) => { if (str(x)) return !/[<>]/.test(x); if (Array.isArray(x)) return x.every(clean); if (isObj(x)) return Object.entries(x).every(([k, v]) => clean(k) && clean(v)); return true; };

export function valid(c) {
  if (!isObj(c) || c.format !== FORMAT || !Number.isInteger(c.version)) return false;
  if (!isObj(c.annual) || !Array.isArray(c.verses) || !Array.isArray(c.synax)) return false;
  const month = (m) => Number.isInteger(m) && m >= 1 && m <= 13;
  if (!Object.entries(c.annual).every(([k, m]) => isObj(m) && month(+k) && m.month === +k && isObj(m.days) && isObj(m.sundays) && Array.isArray(m.flags))) return false;
  if (!c.verses.every((v) => isObj(v) && month(v.month) && Number.isInteger(v.year) && isObj(v.days) && Object.values(v.days).every((d) => isObj(d) && str(d.ref) && str(d.text) && optStr(d.reflection)))) return false;
  if (!c.synax.every((s) => isObj(s) && month(s.month) && isObj(s.days))) return false;
  return clean(c);
}
// الأحدث بين اللي جه مع التطبيق واللي اتحمّل قبل كده
export const newer = (saved, bundled) => (valid(saved) && saved.version > bundled ? saved : null);
