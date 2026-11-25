create extension if not exists pgcrypto;

create table if not exists public.community_submissions (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  kind text not null check (
    kind in (
      'new-place',
      'photo-submission',
      'village-info',
      'correction',
      'collaboration',
      'contact'
    )
  ),
  name text not null check (char_length(btrim(name)) >= 2 and char_length(name) <= 120),
  contact text not null check (char_length(btrim(contact)) >= 3 and char_length(contact) <= 160),
  category text not null check (char_length(btrim(category)) >= 2 and char_length(category) <= 100),
  place_name text check (place_name is null or char_length(place_name) <= 200),
  description text not null check (char_length(btrim(description)) >= 10 and char_length(description) <= 4000),
  attachment_name text check (attachment_name is null or char_length(attachment_name) <= 255),
  attachment_path text check (attachment_path is null or char_length(attachment_path) <= 500),
  attachment_size integer check (attachment_size is null or (attachment_size > 0 and attachment_size <= 5242880)),
  attachment_type text check (attachment_type is null or attachment_type in ('image/jpeg', 'image/png', 'image/webp')),
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'approved', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists idx_community_submissions_status_created_at
  on public.community_submissions (status, created_at desc);

alter table public.community_submissions enable row level security;

revoke all on table public.community_submissions from anon, authenticated;
grant insert on table public.community_submissions to anon, authenticated;

create policy "Anyone can submit community entries"
  on public.community_submissions
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and char_length(btrim(reference_id)) >= 4
  );

create table if not exists public.village_locations (
  id text primary key,
  slug text not null unique,
  name text not null,
  hindi_name text,
  category text not null check (
    category in ('Shops', 'Temples', 'Government', 'Village Areas', 'Important Places')
  ),
  description text not null,
  latitude double precision,
  longitude double precision,
  address text not null,
  phone text,
  opening_hours text,
  image text not null,
  fallback_theme text not null check (
    fallback_theme in ('temple', 'shop', 'village', 'festival', 'institution', 'social', 'area')
  ),
  verified boolean not null default false,
  coordinate_verified boolean not null default false,
  verification_status text not null default 'pending-verification' check (
    verification_status in ('verified', 'preliminary', 'provisional', 'pending-verification')
  ),
  verification_note text,
  google_maps_url text not null,
  highlights text[] not null default '{}',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_village_locations_published_sort
  on public.village_locations (is_published, sort_order, name);

alter table public.village_locations enable row level security;

revoke all on table public.village_locations from anon, authenticated;
grant select on table public.village_locations to anon, authenticated;

create policy "Published village locations are publicly viewable"
  on public.village_locations
  for select
  to anon, authenticated
  using (is_published = true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'community-uploads',
  'community-uploads',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Anyone can upload community photos"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'community-uploads'
    and (storage.foldername(name))[1] = 'submissions'
  );
