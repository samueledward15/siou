-- سيو: مشروع Supabase خاص بيها (siou · eyjajczgtajvsjwjgnwx)، منفصل عن أي مشروع تاني.
-- الجداول مقفولة بـ RLS من غير policies، والـ Edge Function بس (service role) هي اللي بتقرا وتكتب.
create extension if not exists pg_cron;
create extension if not exists pg_net;
create table if not exists public.siou_push (
  endpoint text primary key check (endpoint ~ '^https://' and length(endpoint) < 1024),
  p256dh text not null check (length(p256dh) < 256),
  auth text not null check (length(auth) < 128),
  tz text not null default 'Africa/Cairo' check (length(tz) < 64),
  verse_on boolean not null default true,
  verse_hour smallint not null default 20 check (verse_hour between 0 and 23),
  big_on boolean not null default false,
  big_hour smallint not null default 21 check (big_hour between 0 and 23),
  done_verse date,   -- آخر يوم (بتوقيت المستخدم) حفظ فيه الآية
  done_big date,
  sent_verse date,   -- آخر يوم اتبعتله فيه التذكير (بيتصفّر لو غيّر الميعاد)
  sent_big date,
  fails smallint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.siou_push enable row level security;
create table if not exists public.siou_config (key text primary key, value text not null);
alter table public.siou_config enable row level security;
revoke all on public.siou_push, public.siou_config from anon, authenticated;
-- سر الكرون + كل ساعة على الدقيقة ١ يندَه الـ Edge Function
insert into public.siou_config(key, value) values ('cron', encode(extensions.gen_random_bytes(24), 'hex')) on conflict do nothing;
select cron.schedule('siou-push-hourly', '1 * * * *', $$
  select net.http_post(
    url := 'https://eyjajczgtajvsjwjgnwx.supabase.co/functions/v1/siou-push/send',
    headers := jsonb_build_object('content-type', 'application/json', 'x-siou-cron', (select value from public.siou_config where key = 'cron')),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
$$);
