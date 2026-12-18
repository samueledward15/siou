// سيو · إشعارات الموبايل (Supabase Edge Function)
// GET  /key          → مفتاح VAPID العام (بيتعمل أول مرة ويتخزن في siou_config)
// POST /subscribe    → يحفظ أو يحدّث اشتراك الموبايل وإعداداته
// POST /unsubscribe  → يمسح الاشتراك
// POST /done         → «حفظت آية النهارده» أو «حفظت جزء من المزمور الكبير»، فمانبعتش تذكير النهارده
// done_* = حفظ النهارده (مانبعتش)، sent_* = التذكير اتبعت النهارده. لو الميعاد اتغيّر بنصفّر sent عشان الميعاد الجديد يشتغل من النهارده
// POST /send         → الكرون بيندهه كل ساعة بسر من siou_config، ويبعت للي ميعادهم جه
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

// Supabase بيحط الـ URL ومفتاح الخدمة في البيئة لوحده
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const ORIGINS = [/^https:\/\/siou\.samueledward\.com$/, /^https:\/\/siou(-[a-z0-9-]+)?\.vercel\.app$/, /^http:\/\/localhost(:\d+)?$/];

function cors(req: Request) {
  const o = req.headers.get('origin') || '';
  return { 'Access-Control-Allow-Origin': ORIGINS.some((r) => r.test(o)) ? o : 'https://siou.samueledward.com', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'content-type', Vary: 'Origin' };
}
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...cors(req) } });

async function conf(key: string) { const { data } = await db.from('siou_config').select('value').eq('key', key).maybeSingle(); return data?.value as string | undefined; }
let VAPID: { pub: string; priv: string } | null = null;
async function vapid() {
  if (VAPID) return VAPID;
  let pub = await conf('vapid_public'), priv = await conf('vapid_private');
  if (!pub || !priv) {
    const k = webpush.generateVAPIDKeys();
    // لو طلبين عملوها في نفس اللحظة، الأول بيكسب والتاني بيقرا اللي اتخزن
    await db.from('siou_config').upsert([{ key: 'vapid_public', value: k.publicKey }, { key: 'vapid_private', value: k.privateKey }], { onConflict: 'key', ignoreDuplicates: true });
    pub = await conf('vapid_public'); priv = await conf('vapid_private');
  }
  VAPID = { pub: pub!, priv: priv! };
  webpush.setVapidDetails('https://github.com/samueledward15/siou', VAPID.pub, VAPID.priv);
  return VAPID;
}
// التاريخ والساعة عند المستخدم
function local(tz: string, now = new Date()): { date: string; hour: number } {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(now).map((x) => [x.type, x.value]));
    return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour };
  } catch { return local('Africa/Cairo', now); }
}
const okTz = (tz: unknown) => typeof tz === 'string' && tz.length < 64 && (() => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch { return false; } })();
const hour = (h: unknown, d: number) => (Number.isInteger(h) && (h as number) >= 0 && (h as number) <= 23 ? h as number : d);

const MSG = {
  verse: { title: 'سيو · آية النهارده', body: 'آية النهارده مستنياك. دقيقتين وتنوّر نجمتك.', url: './#home', tag: 'siou-verse' },
  big: { title: 'سيو · المزمور الكبير', body: 'جزء صغير من المزمور الكبير النهارده، وتقرّب خطوة.', url: './#big', tag: 'siou-big' },
};

async function send(req: Request) {
  const secret = await conf('cron');
  if (!secret || req.headers.get('x-siou-cron') !== secret) return json(req, { error: 'forbidden' }, 403);
  await vapid();
  const { data: subs } = await db.from('siou_push').select('*').or('verse_on.eq.true,big_on.eq.true').limit(5000);
  let sent = 0, gone = 0;
  for (const s of subs || []) {
    const L = local(s.tz);
    const due: ('verse' | 'big')[] = [];
    if (s.verse_on && s.verse_hour === L.hour && s.done_verse !== L.date && s.sent_verse !== L.date) due.push('verse');
    if (s.big_on && s.big_hour === L.hour && s.done_big !== L.date && s.sent_big !== L.date) due.push('big');
    for (const kind of due) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(MSG[kind]), { TTL: 3 * 3600, urgency: 'normal' });
        await db.from('siou_push').update({ [kind === 'verse' ? 'sent_verse' : 'sent_big']: L.date, fails: 0 }).eq('endpoint', s.endpoint);
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        // ٤٠٤ و٤١٠: الاشتراك مات (الإشعارات اتقفلت أو التطبيق اتمسح)
        if (code === 404 || code === 410 || s.fails >= 5) { await db.from('siou_push').delete().eq('endpoint', s.endpoint); gone++; }
        else await db.from('siou_push').update({ fails: s.fails + 1 }).eq('endpoint', s.endpoint);
      }
    }
  }
  return json(req, { checked: subs?.length || 0, sent, gone });
}

Deno.serve(async (req) => {
  const path = new URL(req.url).pathname.replace(/^.*\/siou-push/, '') || '/';
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });
  try {
    if (req.method === 'GET' && path === '/key') return json(req, { key: (await vapid()).pub });
    if (req.method !== 'POST') return json(req, { error: 'not found' }, 404);
    if (path === '/send') return await send(req);
    const raw = await req.text();
    if (raw.length > 4000) return json(req, { error: 'too big' }, 413);
    const b = JSON.parse(raw || '{}');
    const ep = b?.sub?.endpoint ?? b?.endpoint;
    if (typeof ep !== 'string' || !/^https:\/\//.test(ep) || ep.length >= 1024) return json(req, { error: 'bad endpoint' }, 400);
    if (path === '/subscribe') {
      const k = b.sub?.keys || {};
      if (typeof k.p256dh !== 'string' || typeof k.auth !== 'string') return json(req, { error: 'bad keys' }, 400);
      const row: Record<string, unknown> = { endpoint: ep, p256dh: k.p256dh, auth: k.auth, tz: okTz(b.tz) ? b.tz : 'Africa/Cairo', verse_on: !!b.verse_on, verse_hour: hour(b.verse_hour, 20), big_on: !!b.big_on, big_hour: hour(b.big_hour, 21), fails: 0, updated_at: new Date().toISOString() };
      const { data: old } = await db.from('siou_push').select('verse_hour,big_hour').eq('endpoint', ep).maybeSingle();
      if (!old || old.verse_hour !== row.verse_hour) row.sent_verse = null;
      if (!old || old.big_hour !== row.big_hour) row.sent_big = null;
      const { error } = await db.from('siou_push').upsert(row, { onConflict: 'endpoint' });
      return error ? json(req, { error: 'save failed' }, 500) : json(req, { ok: true });
    }
    if (path === '/unsubscribe') { await db.from('siou_push').delete().eq('endpoint', ep); return json(req, { ok: true }); }
    if (path === '/done') {
      const { data: s } = await db.from('siou_push').select('tz').eq('endpoint', ep).maybeSingle();
      if (!s) return json(req, { ok: false });
      await db.from('siou_push').update({ [b.kind === 'big' ? 'done_big' : 'done_verse']: local(s.tz).date }).eq('endpoint', ep);
      return json(req, { ok: true });
    }
    return json(req, { error: 'not found' }, 404);
  } catch (_e) {
    return json(req, { error: 'server error' }, 500);
  }
});
