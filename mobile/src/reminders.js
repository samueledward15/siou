// تذكيرات سيو على الموبايل نفسه (من غير سيرفر ومن غير نت).
// كل تذكير بيتكرر كل يوم. ولو اتعمل بدري النهارده (اتحفظت الآية أو اتصلّت الصلاة قبل الميعاد)،
// بنحوّله لمواعيد متفرقة تبدأ من بكرة، فمايجيش تذكير على حاجة خلصت.
// آيفون بيسمح بـ ٦٤ إشعار متجدول بس للتطبيق، فبنقسم المتاح على التذكيرات المتفرقة.
export const LIMIT = 60;
const MAX_DAYS = 30;

const PRAY = {
  prime: ['باكر', 'قيامة المسيح'], terce: ['الساعة التالتة', 'حلول الروح القدس'], sext: ['الساعة السادسة', 'صلب المسيح'],
  none: ['الساعة التاسعة', 'موت المسيح على الصليب'], vespers: ['الغروب', 'إنزال جسد المسيح من على الصليب'], compline: ['النوم', 'وضع جسد المسيح في القبر'],
  veil: ['الستار', 'صلاة أول الليل'], midnight: ['نصف الليل', 'مجيء المسيح التاني'],
};
const KEYS = Object.keys(PRAY);

export function message(kind) {
  if (kind === 'verse') return { title: 'آية النهارده', body: 'آية النهارده مستنياك. دقيقتين وتنوّر نجمتك.', route: 'home', channel: 'verse' };
  if (kind === 'big') return { title: 'المزمور الكبير', body: 'جزء صغير من المزمور الكبير النهارده، وتقرّب خطوة.', route: 'big', channel: 'verse' };
  const [name, mean] = PRAY[kind];
  return { title: `صلاة ${name}`, body: `وقت صلاة ${name}. بنفتكر فيها ${mean}.`, route: `pray-${kind}`, channel: 'prayers' };
}
const base = (kind) => (kind === 'verse' ? 1000 : kind === 'big' ? 1100 : 2000 + 100 * KEYS.indexOf(kind));

// items: [{ kind, hour, done }] ← done = خلصت النهارده
// exact = إذن الميعاد بالظبط موجود. من غيره لازم تبقى false، لأن الـ plugin بيفتح إعدادات الموبايل لوحده لو طلبناه
export function plan(items, now = new Date(), exact = false) {
  items = items.filter((i) => (i.kind === 'verse' || i.kind === 'big' || PRAY[i.kind]) && Number.isInteger(i.hour) && i.hour >= 0 && i.hour <= 23);
  const early = (i) => i.done && now.getHours() < i.hour;
  const once = items.filter(early), daily = items.filter((i) => !early(i));
  const days = once.length ? Math.min(MAX_DAYS, Math.floor((LIMIT - daily.length) / once.length)) : 0;
  const make = (kind, id, schedule) => {
    const m = message(kind);
    return { id, title: m.title, body: m.body, channelId: m.channel, extra: { route: m.route }, isExactNotification: exact, schedule: { ...schedule, allowWhileIdle: true } };
  };
  const out = daily.map((i) => make(i.kind, base(i.kind), { on: { hour: i.hour, minute: 0 } }));
  for (const i of once) for (let d = 1; d <= days; d++) {
    out.push(make(i.kind, base(i.kind) + d, { at: new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, i.hour, 0, 0) }));
  }
  return out;
}
