-- YOUPI PG Village Development Donation System Migration
-- Safely migrates public.donations from Razorpay to YOUPI PG without deleting existing records.
-- Adds public.payment_transactions and public.webhook_deliveries with strict RLS.

-- 1. Migrate public.donations columns safely
alter table public.donations
  add column if not exists order_id text,
  add column if not exists payment_id text,
  add column if not exists settlement_status text not null default 'NOT_APPLICABLE',
  add column if not exists utr text,
  add column if not exists gateway text not null default 'YOUPI_PG',
  add column if not exists checkout_url text,
  add column if not exists paid_at timestamptz;

-- Backfill order_id, payment_id, paid_at, gateway, settlement_status from legacy columns if present
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'donations' and column_name = 'razorpay_order_id'
  ) then
    execute $sql$
      update public.donations
      set
        order_id = coalesce(order_id, razorpay_order_id),
        payment_id = coalesce(payment_id, razorpay_payment_id),
        paid_at = coalesce(paid_at, verified_at),
        gateway = case
          when razorpay_order_id is not null and order_id is null then 'RAZORPAY_LEGACY'
          else gateway
        end,
        settlement_status = case
          when is_verified = true and payment_status = 'captured' then 'RECONCILED'
          else settlement_status
        end
      where order_id is null
    $sql$;
  end if;
end $$;

-- Normalize payment_status values to YOUPI PG lifecycle:
-- PENDING | OBSERVED | PAID | FAILED | EXPIRED
alter table public.donations
  drop constraint if exists donations_payment_status_check;

update public.donations
set payment_status = case
  when payment_status = 'captured' then 'PAID'
  when payment_status in ('created', 'pending') then 'PENDING'
  when payment_status = 'failed' then 'FAILED'
  when payment_status in ('PENDING', 'OBSERVED', 'PAID', 'FAILED', 'EXPIRED') then payment_status
  else 'PENDING'
end;

alter table public.donations
  alter column payment_status set default 'PENDING',
  add constraint donations_payment_status_check
    check (payment_status in ('PENDING', 'OBSERVED', 'PAID', 'FAILED', 'EXPIRED'));

alter table public.donations
  drop constraint if exists donations_settlement_status_check;

alter table public.donations
  add constraint donations_settlement_status_check
    check (settlement_status in ('NOT_APPLICABLE', 'NOT_RECONCILED', 'MANUAL_REVIEW', 'RECONCILED'));

-- Enforce NOT NULL and UNIQUE on order_id, UNIQUE on payment_id
alter table public.donations
  alter column order_id set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'donations_order_id_key'
  ) then
    alter table public.donations add constraint donations_order_id_key unique (order_id);
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'donations_payment_id_key'
  ) then
    alter table public.donations add constraint donations_payment_id_key unique (payment_id);
  end if;
end $$;

-- Safely remove obsolete Razorpay columns from public.donations
alter table public.donations
  drop column if exists razorpay_order_id,
  drop column if exists razorpay_payment_id,
  drop column if exists razorpay_signature;

create index if not exists idx_donations_utr
  on public.donations (utr)
  where utr is not null;

-- 2. Create public.payment_transactions table for complete audit history
create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  donation_id uuid not null references public.donations(id) on delete cascade,
  gateway_payment_id text not null,
  gateway_order_id text not null,
  gateway_event_id text not null unique,
  event_type text not null,
  amount_paise integer not null check (amount_paise >= 100 and amount_paise <= 50000000),
  currency text not null default 'INR' check (currency = 'INR'),
  payment_status text not null check (payment_status in ('PENDING', 'OBSERVED', 'PAID', 'FAILED', 'EXPIRED')),
  settlement_status text not null check (settlement_status in ('NOT_APPLICABLE', 'NOT_RECONCILED', 'MANUAL_REVIEW', 'RECONCILED')),
  utr text,
  created_at timestamptz not null default now()
);

create index if not exists idx_payment_transactions_donation_id
  on public.payment_transactions (donation_id, created_at desc);

create index if not exists idx_payment_transactions_order_id
  on public.payment_transactions (gateway_order_id);

alter table public.payment_transactions enable row level security;
revoke all on table public.payment_transactions from anon, authenticated;
grant select on table public.payment_transactions to authenticated;

drop policy if exists "Authorized admin can view payment transactions" on public.payment_transactions;
create policy "Authorized admin can view payment transactions"
  on public.payment_transactions
  for select
  to authenticated
  using ((select private.is_authorized_admin()));

-- 3. Create public.webhook_deliveries table for idempotent webhook processing
create table if not exists public.webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  delivery_id text not null unique,
  order_id text,
  event_type text not null,
  signature_valid boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  error_message text,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  processing_status text not null default 'received' check (
    processing_status in ('received', 'processed', 'duplicate', 'ignored', 'failed')
  )
);

create index if not exists idx_webhook_deliveries_order_id
  on public.webhook_deliveries (order_id)
  where order_id is not null;

alter table public.webhook_deliveries enable row level security;
revoke all on table public.webhook_deliveries from anon, authenticated;
grant select on table public.webhook_deliveries to authenticated;

drop policy if exists "Authorized admin can view webhook deliveries" on public.webhook_deliveries;
create policy "Authorized admin can view webhook deliveries"
  on public.webhook_deliveries
  for select
  to authenticated
  using ((select private.is_authorized_admin()));

-- Drop obsolete Razorpay webhook_events table only if empty or safe; keep if legacy rows exist?
-- Better: drop only if no rows exist, or leave untouched if legacy rows exist.
do $$
declare
  row_count integer;
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'webhook_events'
  ) then
    execute 'select count(*) from public.webhook_events' into row_count;
    if row_count = 0 then
      drop table public.webhook_events;
    end if;
  end if;
end $$;

-- 4. Update Public Donation Transparency RPC to count ONLY reconciled PAID donations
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
      coalesce(paid_at, verified_at) as verified_at,
      coalesce(nullif(split_part(btrim(donor_name), ' ', 1), ''), 'Supporter') as donor_first_name,
      donor_phone
    from public.donations
    where is_verified = true
      and payment_status = 'PAID'
      and settlement_status = 'RECONCILED'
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
