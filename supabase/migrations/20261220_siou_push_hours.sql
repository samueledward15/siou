-- سيو: تذكير بمواعيد صلوات الأجبية. كل مستخدم بيختار الصلوات وميعاد كل واحدة (بتوقيته).
-- hours = { "prime": 7, "midnight": 0, ... } · hours_done / hours_sent = { "prime": "2026-12-20", ... } آخر يوم صلّاها / اتبعتله تذكيرها
alter table public.siou_push
  add column if not exists hours jsonb not null default '{}'::jsonb check (jsonb_typeof(hours) = 'object' and length(hours::text) < 400),
  add column if not exists hours_on boolean not null default false,
  add column if not exists hours_done jsonb not null default '{}'::jsonb check (length(hours_done::text) < 600),
  add column if not exists hours_sent jsonb not null default '{}'::jsonb check (length(hours_sent::text) < 600);
