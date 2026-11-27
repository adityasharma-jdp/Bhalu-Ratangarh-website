-- Rajasthan-themed Admin Portal + Supabase CMS Schema

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 1. Admin Profiles
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique check (lower(email) = 'adityasankhi20@gmail.com'),
  full_name text,
  role text not null default 'super_admin' check (role in ('super_admin', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_profiles enable row level security;
revoke all on table public.admin_profiles from anon, authenticated;
grant select, update on table public.admin_profiles to authenticated;

-- Helper functions in non-exposed private schema
create or replace function private.is_authorized_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false) is false
    and exists (
      select 1
      from auth.users u
      join public.admin_profiles ap on ap.id = u.id
      where u.id = (select auth.uid())
        and lower(u.email) = 'adityasankhi20@gmail.com'
        and u.email_confirmed_at is not null
        and lower(ap.email) = 'adityasankhi20@gmail.com'
        and ap.role in ('super_admin', 'admin')
    );
$$;

-- RLS policies on public tables invoke this helper for both anonymous reads
-- (published rows) and authenticated CMS operations. Keep the schema out of
-- PostgREST's exposed schemas; grant only the privileges required for policy use.
grant usage on schema private to anon, authenticated;
grant execute on function private.is_authorized_admin() to anon, authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function private.sync_authorized_admin_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is not null
     and lower(new.email) = 'adityasankhi20@gmail.com'
     and new.email_confirmed_at is not null then
    insert into public.admin_profiles (id, email, full_name, role)
    values (
      new.id,
      lower(new.email),
      coalesce(nullif(btrim(new.raw_user_meta_data->>'full_name'), ''), 'Aditya Sankhi'),
      'super_admin'
    )
    on conflict (id) do update
      set email = excluded.email,
          updated_at = now();
  end if;
  return new;
end;
$$;

create trigger on_auth_user_sync_admin
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute function private.sync_authorized_admin_profile();

create policy "Authorized admin can view own profile"
  on public.admin_profiles
  for select
  to authenticated
  using (id = (select auth.uid()) and (select private.is_authorized_admin()));

create policy "Authorized admin can update own profile"
  on public.admin_profiles
  for update
  to authenticated
  using (id = (select auth.uid()) and (select private.is_authorized_admin()))
  with check (
    id = (select auth.uid())
    and lower(email) = 'adityasankhi20@gmail.com'
    and role in ('super_admin', 'admin')
    and (select private.is_authorized_admin())
  );

create trigger set_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute function private.set_updated_at();

-- 2. Village Image Gallery CMS
create table if not exists public.village_gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) >= 2 and char_length(title) <= 180),
  hindi_title text check (hindi_title is null or char_length(hindi_title) <= 180),
  description text not null default '' check (char_length(description) <= 2000),
  category text not null check (
    category in ('Village Life', 'Temples', 'Shops & Markets', 'Festivals & Culture', 'Landscapes')
  ),
  image_path text not null check (char_length(btrim(image_path)) >= 3),
  location_name text check (location_name is null or char_length(location_name) <= 180),
  captured_date date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_village_gallery_published_created
  on public.village_gallery (is_published, created_at desc);

alter table public.village_gallery enable row level security;
revoke all on table public.village_gallery from anon, authenticated;
grant select on table public.village_gallery to anon;
grant select, insert, update, delete on table public.village_gallery to authenticated;

create policy "Public can view published gallery or admin sees all"
  on public.village_gallery
  for select
  to anon, authenticated
  using (is_published = true or (select private.is_authorized_admin()));

create policy "Authorized admin can insert gallery items"
  on public.village_gallery
  for insert
  to authenticated
  with check ((select private.is_authorized_admin()));

create policy "Authorized admin can update gallery items"
  on public.village_gallery
  for update
  to authenticated
  using ((select private.is_authorized_admin()))
  with check ((select private.is_authorized_admin()));

create policy "Authorized admin can delete gallery items"
  on public.village_gallery
  for delete
  to authenticated
  using ((select private.is_authorized_admin()));

create trigger set_village_gallery_updated_at
  before update on public.village_gallery
  for each row execute function private.set_updated_at();

-- 3. Village Places CMS (Map-based places)
create table if not exists public.village_places (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (char_length(btrim(name)) >= 2 and char_length(name) <= 180),
  name_hi text check (name_hi is null or char_length(name_hi) <= 180),
  category text not null check (
    category in (
      'धार्मिक स्थल',
      'मंदिर',
      'ऐतिहासिक स्थल',
      'पर्यटन स्थल',
      'स्कूल एवं शिक्षा',
      'सरकारी संस्थान',
      'सार्वजनिक स्थान',
      'अन्य'
    )
  ),
  short_description text not null check (char_length(btrim(short_description)) >= 5 and char_length(short_description) <= 400),
  description text not null check (char_length(btrim(description)) >= 10 and char_length(description) <= 6000),
  latitude double precision check (latitude is null or (latitude >= -90 and latitude <= 90)),
  longitude double precision check (longitude is null or (longitude >= -180 and longitude <= 180)),
  address text not null check (char_length(btrim(address)) >= 3 and char_length(address) <= 300),
  village_area text not null default 'Bhalu Ratangarh' check (char_length(btrim(village_area)) >= 2 and char_length(village_area) <= 180),
  featured_image text,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_village_places_published_featured
  on public.village_places (is_published, is_featured, created_at desc);

alter table public.village_places enable row level security;
revoke all on table public.village_places from anon, authenticated;
grant select on table public.village_places to anon;
grant select, insert, update, delete on table public.village_places to authenticated;

create policy "Public can view published places or admin sees all"
  on public.village_places
  for select
  to anon, authenticated
  using (is_published = true or (select private.is_authorized_admin()));

create policy "Authorized admin can insert places"
  on public.village_places
  for insert
  to authenticated
  with check ((select private.is_authorized_admin()));

create policy "Authorized admin can update places"
  on public.village_places
  for update
  to authenticated
  using ((select private.is_authorized_admin()))
  with check ((select private.is_authorized_admin()));

create policy "Authorized admin can delete places"
  on public.village_places
  for delete
  to authenticated
  using ((select private.is_authorized_admin()));

create trigger set_village_places_updated_at
  before update on public.village_places
  for each row execute function private.set_updated_at();

-- 4. Place Gallery Images
create table if not exists public.place_images (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.village_places(id) on delete cascade,
  image_path text not null check (char_length(btrim(image_path)) >= 3),
  caption text check (caption is null or char_length(caption) <= 300),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_place_images_place_id
  on public.place_images (place_id, sort_order);

alter table public.place_images enable row level security;
revoke all on table public.place_images from anon, authenticated;
grant select on table public.place_images to anon;
grant select, insert, update, delete on table public.place_images to authenticated;

create policy "Public can view images of published places or admin sees all"
  on public.place_images
  for select
  to anon, authenticated
  using (
    (select private.is_authorized_admin())
    or exists (
      select 1 from public.village_places p
      where p.id = place_id and p.is_published = true
    )
  );

create policy "Authorized admin can insert place images"
  on public.place_images
  for insert
  to authenticated
  with check ((select private.is_authorized_admin()));

create policy "Authorized admin can update place images"
  on public.place_images
  for update
  to authenticated
  using ((select private.is_authorized_admin()))
  with check ((select private.is_authorized_admin()));

create policy "Authorized admin can delete place images"
  on public.place_images
  for delete
  to authenticated
  using ((select private.is_authorized_admin()));

-- 5. Admin Activity Logs
create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  action text not null check (char_length(btrim(action)) >= 2 and char_length(action) <= 120),
  entity_type text not null check (char_length(btrim(entity_type)) >= 2 and char_length(entity_type) <= 80),
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_activity_logs_created
  on public.admin_activity_logs (created_at desc);

create index if not exists idx_admin_activity_logs_admin_id
  on public.admin_activity_logs (admin_id);

alter table public.admin_activity_logs enable row level security;
revoke all on table public.admin_activity_logs from anon, authenticated;
grant select, insert on table public.admin_activity_logs to authenticated;

create policy "Authorized admin can view activity logs"
  on public.admin_activity_logs
  for select
  to authenticated
  using ((select private.is_authorized_admin()));

create policy "Authorized admin can create activity logs"
  on public.admin_activity_logs
  for insert
  to authenticated
  with check (
    (select private.is_authorized_admin())
    and admin_id = (select auth.uid())
  );

-- 6. Village Information CMS Sections
create table if not exists public.village_info (
  id text primary key,
  eyebrow text not null,
  title text not null,
  hindi_title text not null,
  body text[] not null default '{}',
  editable_note text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.village_info enable row level security;
revoke all on table public.village_info from anon, authenticated;
grant select on table public.village_info to anon;
grant select, insert, update, delete on table public.village_info to authenticated;

create policy "Public can view published village info or admin sees all"
  on public.village_info
  for select
  to anon, authenticated
  using (is_published = true or (select private.is_authorized_admin()));

create policy "Authorized admin can insert village info"
  on public.village_info
  for insert
  to authenticated
  with check ((select private.is_authorized_admin()));

create policy "Authorized admin can update village info"
  on public.village_info
  for update
  to authenticated
  using ((select private.is_authorized_admin()))
  with check ((select private.is_authorized_admin()));

create policy "Authorized admin can delete village info"
  on public.village_info
  for delete
  to authenticated
  using ((select private.is_authorized_admin()));

create trigger set_village_info_updated_at
  before update on public.village_info
  for each row execute function private.set_updated_at();

-- 7. Extend existing tables with Admin CMS RLS policies
grant select, insert, update, delete on table public.village_locations to authenticated;

create policy "Authorized admin can view all village locations"
  on public.village_locations
  for select
  to authenticated
  using ((select private.is_authorized_admin()));

create policy "Authorized admin can insert village locations"
  on public.village_locations
  for insert
  to authenticated
  with check ((select private.is_authorized_admin()));

create policy "Authorized admin can update village locations"
  on public.village_locations
  for update
  to authenticated
  using ((select private.is_authorized_admin()))
  with check ((select private.is_authorized_admin()));

create policy "Authorized admin can delete village locations"
  on public.village_locations
  for delete
  to authenticated
  using ((select private.is_authorized_admin()));

create trigger set_village_locations_updated_at
  before update on public.village_locations
  for each row execute function private.set_updated_at();

grant select, update, delete on table public.community_submissions to authenticated;

create policy "Authorized admin can view community submissions"
  on public.community_submissions
  for select
  to authenticated
  using ((select private.is_authorized_admin()));

create policy "Authorized admin can update community submissions"
  on public.community_submissions
  for update
  to authenticated
  using ((select private.is_authorized_admin()))
  with check ((select private.is_authorized_admin()));

create policy "Authorized admin can delete community submissions"
  on public.community_submissions
  for delete
  to authenticated
  using ((select private.is_authorized_admin()));

-- 8. Dedicated Storage Bucket: village-gallery
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'village-gallery',
  'village-gallery',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can view published village-gallery images or admin sees all"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'village-gallery'
    and (
      (select private.is_authorized_admin())
      or (
        storage.allow_any_operation(array['object.get_authenticated_info', 'object.get_authenticated'])
        and (
          exists (select 1 from public.village_gallery g where g.image_path = name and g.is_published = true)
          or exists (select 1 from public.village_places p where p.featured_image = name and p.is_published = true)
          or exists (
            select 1
            from public.place_images pi
            join public.village_places p on p.id = pi.place_id
            where pi.image_path = name and p.is_published = true
          )
        )
      )
    )
  );

create policy "Authorized admin can upload to village-gallery"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'village-gallery'
    and (select private.is_authorized_admin())
  );

create policy "Authorized admin can update village-gallery"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'village-gallery'
    and (select private.is_authorized_admin())
  )
  with check (
    bucket_id = 'village-gallery'
    and (select private.is_authorized_admin())
  );

create policy "Authorized admin can delete from village-gallery"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'village-gallery'
    and (select private.is_authorized_admin())
  );
