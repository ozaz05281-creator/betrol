-- ============================================================
-- بترولي | Batroli — Supabase schema
-- شغّل الملف ده كامل في Supabase SQL Editor.
-- الملف آمن يتشغّل أكتر من مرة (rerunnable) قدر الإمكان.
-- ما فيه أي مفاتيح سرية.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- الجداول ----------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  role text not null default 'owner' check (role in ('owner', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.stations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  name text not null,
  area text not null default '',
  city text not null default '',
  address text not null default '',
  lat double precision not null default 15.6 check (lat between -90 and 90),
  lng double precision not null default 32.53 check (lng between -180 and 180),
  phone text not null default '',
  whatsapp text not null default '',
  hours text not null default '',
  services text[] not null default '{}',
  photo_url text not null default '',
  featured boolean not null default false,
  slug text,
  operating_status text not null default 'open'
    check (operating_status in ('open', 'crowded', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fuel_status (
  station_id uuid not null references public.stations(id) on delete cascade,
  fuel_type text not null check (fuel_type in ('petrol', 'diesel')),
  status text not null default 'unconfirmed'
    check (status in ('available', 'limited', 'unavailable', 'unconfirmed')),
  price numeric(12,2) check (price is null or price >= 0),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null,
  primary key (station_id, fuel_type)
);

create index if not exists stations_owner_id_idx on public.stations(owner_id);
create index if not exists stations_city_idx on public.stations(city);
create index if not exists stations_featured_idx on public.stations(featured);
create unique index if not exists stations_slug_unique_idx on public.stations(slug) where slug is not null;

-- ---------- دوال مساعدة ----------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- إنشاء profile تلقائياً عند تسجيل مستخدم جديد، والدور الافتراضي owner
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    'owner'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- منع المستخدم يرقّي نفسه لـ admin (الأدمن بس يقدر يغيّر الأدوار)
create or replace function public.prevent_self_promotion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'تغيير الدور مسموح للإدارة بس';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_self_promotion on public.profiles;
create trigger profiles_prevent_self_promotion
  before update on public.profiles
  for each row execute function public.prevent_self_promotion();

-- صاحب الطرمبة ما يقدر يميّز طرمبته بنفسه ولا ينقل ملكيتها
create or replace function public.guard_station_owner_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if tg_op = 'INSERT' then
      new.featured = false;
    elsif tg_op = 'UPDATE' then
      if new.featured is distinct from old.featured then
        raise exception 'تمييز الطرمبة مسموح للإدارة بس';
      end if;
      if new.owner_id is distinct from old.owner_id then
        raise exception 'نقل ملكية الطرمبة مسموح للإدارة بس';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists stations_guard_owner on public.stations;
create trigger stations_guard_owner
  before insert or update on public.stations
  for each row execute function public.guard_station_owner_changes();

drop trigger if exists stations_set_updated_at on public.stations;
create trigger stations_set_updated_at
  before update on public.stations
  for each row execute function public.set_updated_at();

-- تسجيل منو حدّث حالة الوقود ومتين، تلقائياً
create or replace function public.stamp_fuel_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  if auth.uid() is not null then
    new.updated_by = auth.uid();
  end if;
  return new;
end;
$$;

drop trigger if exists fuel_status_stamp on public.fuel_status;
create trigger fuel_status_stamp
  before insert or update on public.fuel_status
  for each row execute function public.stamp_fuel_status();

-- ---------- RLS ----------

alter table public.profiles enable row level security;
alter table public.stations enable row level security;
alter table public.fuel_status enable row level security;

-- profiles: كل زول يشوف ملفه، والأدمن يدير الكل
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert_own_or_admin" on public.profiles;
create policy "profiles_insert_own_or_admin"
  on public.profiles for insert
  with check ((id = auth.uid() and role = 'owner') or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin"
  on public.profiles for delete
  using (public.is_admin());

-- stations: القراءة عامة للزوار، الإضافة/الحذف للأدمن،
-- والتعديل لصاحب الطرمبة في طرمبته بس أو الأدمن
drop policy if exists "stations_select_public" on public.stations;
create policy "stations_select_public"
  on public.stations for select
  using (true);

drop policy if exists "stations_insert_admin" on public.stations;
create policy "stations_insert_admin"
  on public.stations for insert
  with check (public.is_admin());

drop policy if exists "stations_update_owner_or_admin" on public.stations;
create policy "stations_update_owner_or_admin"
  on public.stations for update
  using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists "stations_delete_admin" on public.stations;
create policy "stations_delete_admin"
  on public.stations for delete
  using (public.is_admin());

-- fuel_status: القراءة عامة، والتحديث لصاحب الطرمبة أو الأدمن
drop policy if exists "fuel_select_public" on public.fuel_status;
create policy "fuel_select_public"
  on public.fuel_status for select
  using (true);

drop policy if exists "fuel_insert_owner_or_admin" on public.fuel_status;
create policy "fuel_insert_owner_or_admin"
  on public.fuel_status for insert
  with check (
    public.is_admin()
    or exists (
      select 1 from public.stations s
      where s.id = station_id and s.owner_id = auth.uid()
    )
  );

drop policy if exists "fuel_update_owner_or_admin" on public.fuel_status;
create policy "fuel_update_owner_or_admin"
  on public.fuel_status for update
  using (
    public.is_admin()
    or exists (
      select 1 from public.stations s
      where s.id = station_id and s.owner_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.stations s
      where s.id = station_id and s.owner_id = auth.uid()
    )
  );

drop policy if exists "fuel_delete_admin" on public.fuel_status;
create policy "fuel_delete_admin"
  on public.fuel_status for delete
  using (public.is_admin());

-- ---------- Storage: صور الطرمبات ----------

insert into storage.buckets (id, name, public)
values ('station-photos', 'station-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "station_photos_public_read" on storage.objects;
create policy "station_photos_public_read"
  on storage.objects for select
  using (bucket_id = 'station-photos');

drop policy if exists "station_photos_upload_owner_admin" on storage.objects;
create policy "station_photos_upload_owner_admin"
  on storage.objects for insert
  with check (
    bucket_id = 'station-photos'
    and exists (select 1 from public.profiles where id = auth.uid())
  );

drop policy if exists "station_photos_update_owner_admin" on storage.objects;
create policy "station_photos_update_owner_admin"
  on storage.objects for update
  using (
    bucket_id = 'station-photos'
    and (owner = auth.uid() or public.is_admin())
  )
  with check (
    bucket_id = 'station-photos'
    and (owner = auth.uid() or public.is_admin())
  );

drop policy if exists "station_photos_delete_owner_admin" on storage.objects;
create policy "station_photos_delete_owner_admin"
  on storage.objects for delete
  using (
    bucket_id = 'station-photos'
    and (owner = auth.uid() or public.is_admin())
  );

-- ---------- صلاحيات الوصول (Grants) ----------
grant usage on schema public to anon, authenticated;
grant select on public.stations, public.fuel_status to anon, authenticated;
grant insert, update, delete on public.stations, public.fuel_status to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
