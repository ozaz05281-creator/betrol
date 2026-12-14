-- ============================================================
-- بترولي | إضافة رابط خاص لكل طرمبة (slug)
-- شغّل الملف ده مرة واحدة في Supabase SQL Editor.
-- آمن يتشغّل أكتر من مرة.
-- بعد التشغيل رابط كل طرمبة بيبقى آخره اسمها، مثال:
--   #/station/nile   و   #/owner/nile
-- ============================================================

alter table public.stations
  add column if not exists slug text;

-- تعبئة الروابط للطرمبات الموجودة (المزروعة للتجربة)
update public.stations set slug = case
  when name like '%الحاج يوسف%' then 'haj-yousif'
  when name like '%أم درمان%' or name like '%ام درمان%' then 'omdurman'
  when name like '%العمارات%' then 'amaraat'
  when name like '%بحري%' then 'bahri'
  when name like '%أركويت%' or name like '%اركويت%' then 'arkawit'
  when name like '%الرياض%' then 'riyadh'
  when name like '%النيل%' then 'nile'
  when name like '%سوبا%' then 'soba'
  else 'station-' || left(id::text, 8)
end
where slug is null or slug = '';

-- كل طرمبة رابطها مختلف عن التانية
create unique index if not exists stations_slug_unique_idx
  on public.stations (slug)
  where slug is not null;
