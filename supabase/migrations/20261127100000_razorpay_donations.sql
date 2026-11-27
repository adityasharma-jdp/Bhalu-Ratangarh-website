-- Razorpay Village Development Donation System
-- Tables: public.donations, public.webhook_events
-- Public transparency RPC: public.get_public_donation_summary()

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  receipt_number text not null unique,
  donor_name text not null check (char_length(btrim(donor_name)) >= 2 and char_length(donor_name) <= 120),
  donor_phone text not null check (char_length(btrim(donor_phone)) >= 8 and char_length(donor_phone) <= 20),
  donor_email text check (donor_email is null or char_length(btrim(donor_email)) <= 180),
  amount_paise integer not null check (amount_paise >= 100 and amount_paise <= 50000000),
  amount_inr numeric(12, 2) generated always as (amount_paise / 100.0) stored,
  currency text not null default 'INR' check (currency = 'INR'),
  purpose text not null check (
    purpose in (
      'General Village Development',
      'Education & School Support',
      'Temple & Cultural Heritage',
      'Water & Sanitation',
      'Roads & Public Infrastructure',
      'Health & Community Welfare'
    )
  ),
  notes text check (notes is null or char_length(notes) <= 500),
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  razorpay_signature text,
  payment_status text not null default 'created' check (
    payment_status in ('created', 'pending', 'captured', 'failed')
  ),
  payment_method text,
  failure_reason text,
  is_verified boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_donations_verified_created
  on public.donations (is_verified, created_at desc);

create index if not exists idx_donations_status_created
  on public.donations (payment_status, created_at desc);

create index if not exists idx_donations_purpose_verified
  on public.donations (purpose)
  where is_verified = true;

alter table public.donations enable row level security;
revoke all on table public.donations from anon, authenticated;
grant select on table public.donations to authenticated;

create policy "Authorized admin can view all donations"
  on public.donations
  for select
  to authenticated
  using ((select private.is_authorized_admin()));

create trigger set_donations_updated_at
  before update on public.donations
  for each row execute function private.set_updated_at();

-- Webhook event log for idempotency and auditability
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_id text not null unique,
  event_type text not null,
  razorpay_order_id text,
  razorpay_payment_id text,
  signature_valid boolean not null default false,
  processing_status text not null default 'received' check (
    processing_status in ('received', 'processed', 'duplicate', 'ignored', 'failed')
  ),
  payload jsonb not null default '{}'::jsonb,
  error_message text,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists idx_webhook_events_order_id
  on public.webhook_events (razorpay_order_id)
  where razorpay_order_id is not null;

alter table public.webhook_events enable row level security;
revoke all on table public.webhook_events from anon, authenticated;
grant select on table public.webhook_events to authenticated;

create policy "Authorized admin can view webhook events"
  on public.webhook_events
  for select
  to authenticated
  using ((select private.is_authorized_admin()));

-- Public Donation Transparency RPC:
-- Exposes ONLY verified, captured donation aggregates and anonymized purpose breakdown.
-- Never exposes donor phone numbers, emails, or unverified totals.
create or replace function public.get_public_donation_summary()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with verified as (
    select
      amount_inr,
      purpose,
      verified_at,
      coalesce(nullif(split_part(btrim(donor_name), ' ', 1), ''), 'Supporter') as donor_first_name,
      donor_phone
    from public.donations
    where is_verified = true
      and payment_status = 'captured'
  ),
  totals as (
    select
      coalesce(sum(amount_inr), 0)::numeric(12, 2) as total_collected_inr,
      count(*)::integer as verified_transactions_count,
      count(distinct donor_phone)::integer as verified_donors_count
    from verified
  ),
  purposes as (
    select
      purpose,
      coalesce(sum(amount_inr), 0)::numeric(12, 2) as total_inr,
      count(*)::integer as count
    from verified
    group by purpose
    order by total_inr desc, purpose asc
  ),
  recent as (
    select
      donor_first_name,
      amount_inr,
      purpose,
      verified_at
    from verified
    order by verified_at desc nulls last
    limit 6
  )
  select jsonb_build_object(
    'total_collected_inr', (select total_collected_inr from totals),
    'verified_transactions_count', (select verified_transactions_count from totals),
    'verified_donors_count', (select verified_donors_count from totals),
    'by_purpose', coalesce((select jsonb_agg(jsonb_build_object('purpose', purpose, 'total_inr', total_inr, 'count', count)) from purposes), '[]'::jsonb),
    'recent_verified', coalesce((select jsonb_agg(jsonb_build_object('donor_first_name', donor_first_name, 'amount_inr', amount_inr, 'purpose', purpose, 'verified_at', verified_at)) from recent), '[]'::jsonb)
  );
$$;

revoke all on function public.get_public_donation_summary() from public;
grant execute on function public.get_public_donation_summary() to anon, authenticated;
