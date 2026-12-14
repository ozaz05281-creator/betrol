-- ============================================================
-- بترولي | رابط رقمي لكل طرمبة (slug)
-- شغّل الملف ده مرة واحدة في Supabase SQL Editor.
-- من غير أسماء: رابط كل طرمبة بيبقى رقم، مثال:
--   #/station/1   و   #/owner/1
-- تنبيه: التشغيل بيبدّل روابط الطرمبات الموجودة كلها لأرقام
-- 1، 2، 3... بترتيب إضافتها.
-- ============================================================

alter table public.stations
  add column if not exists slug text;

-- تصفير الأول عشان ما يحصل تعارض مع فهرس عدم التكرار
update public.stations set slug = null;

-- ترقيم الطرمبات الموجودة
update public.stations s
set slug = numbered.rn::text
from (
  select id, row_number() over (order by created_at, id) as rn
  from public.stations
) numbered
where s.id = numbered.id;

-- كل طرمبة رابطها مختلف عن التانية
create unique index if not exists stations_slug_unique_idx
  on public.stations (slug)
  where slug is not null;
