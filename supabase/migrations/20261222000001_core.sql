-- Portflow USA: core schema.
--
-- Roles: admin (owner, two-step sign-in), agent (fills orders by hand), dealer (orders numbers).
-- Money and fulfilment change only through the security definer functions at the end of
-- this file. Each locks the dealer row first, so concurrent orders cannot overspend, and the
-- wallet is an append-only ledger: balances are sums, never stored.

-- Shared helpers --------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Profiles and roles ------------------------------------------------------------------------

create type public.user_role as enum ('admin', 'agent', 'dealer');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  full_name text not null check (length(trim(full_name)) between 1 and 120),
  email text not null check (length(email) <= 254),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.current_role_is(p_role public.user_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
     where id = auth.uid() and role = p_role and active
  );
$$;

-- The owner counts as admin only after the second factor: aal2 in the session token.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.current_role_is('admin') and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2';
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or public.current_role_is('agent');
$$;

create or replace function public.is_dealer()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.current_role_is('dealer');
$$;

-- Dealers -----------------------------------------------------------------------------------

create table public.dealers (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  business_name text not null check (length(trim(business_name)) between 1 and 120),
  phone text not null default '' check (length(phone) <= 40),
  note text not null default '' check (length(note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger dealers_updated_at before update on public.dealers
  for each row execute function public.set_updated_at();

-- Carriers ----------------------------------------------------------------------------------

create type public.fulfilment_mode as enum ('automatic', 'manual');

create table public.carriers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 60),
  name text not null check (length(trim(name)) between 1 and 60),
  logo_path text check (logo_path is null or length(logo_path) <= 300),
  line_type text not null default 'Mobile line' check (length(trim(line_type)) between 1 and 60),
  validity_days integer not null check (validity_days between 1 and 365),
  delivery_time text not null default 'Usually within minutes' check (length(trim(delivery_time)) between 1 and 60),
  default_price_cents integer not null check (default_price_cents between 0 and 10000000),
  display_price_cents integer not null check (display_price_cents between 0 and 10000000),
  fulfilment public.fulfilment_mode not null default 'manual',
  active boolean not null default false,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index carriers_sort_idx on public.carriers (sort, name);

create trigger carriers_updated_at before update on public.carriers
  for each row execute function public.set_updated_at();

-- What the public site may read: active carriers, without internal prices.
create view public.public_carriers
with (security_invoker = false)
as
  select id, slug, name, logo_path, line_type, validity_days, delivery_time, display_price_cents, sort, updated_at
    from public.carriers
   where active;

create table public.dealer_prices (
  dealer_id uuid not null references public.dealers (profile_id) on delete cascade,
  carrier_id uuid not null references public.carriers (id) on delete cascade,
  price_cents integer not null check (price_cents between 0 and 10000000),
  updated_at timestamptz not null default now(),
  primary key (dealer_id, carrier_id)
);

create trigger dealer_prices_updated_at before update on public.dealer_prices
  for each row execute function public.set_updated_at();

-- Settings (one row) --------------------------------------------------------------------------

create table public.settings (
  id boolean primary key default true check (id),
  supplier_timeout_minutes integer not null default 5 check (supplier_timeout_minutes between 1 and 240),
  max_order_quantity integer check (max_order_quantity is null or max_order_quantity >= 1),
  whatsapp_number text not null default '' check (length(whatsapp_number) <= 40),
  contact_email text not null default '' check (length(contact_email) <= 254),
  updated_at timestamptz not null default now()
);

insert into public.settings default values;

create trigger settings_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

create view public.public_settings
with (security_invoker = false)
as
  select whatsapp_number, contact_email from public.settings;

-- Orders and lines --------------------------------------------------------------------------

create type public.order_status as enum ('processing', 'completed', 'partly_completed', 'refunded');
create type public.line_status as enum ('waiting', 'delivered', 'refunded');

create sequence public.order_number_seq start with 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint not null unique default nextval('public.order_number_seq'),
  dealer_id uuid not null references public.dealers (profile_id) on delete restrict,
  dealer_name text not null,                       -- account name at order time
  carrier_id uuid not null references public.carriers (id) on delete restrict,
  carrier_name text not null,                      -- carrier name at order time
  validity_days integer not null,
  zip text not null check (zip ~ '^\d{5}$'),
  area_code text not null check (area_code ~ '^[2-9]\d{2}$'),
  quantity integer not null check (quantity >= 1),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  total_cents bigint not null check (total_cents >= 0),
  fulfilment public.fulfilment_mode not null,
  status public.order_status not null default 'processing',
  delivered_count integer not null default 0 check (delivered_count >= 0),
  refunded_count integer not null default 0 check (refunded_count >= 0),
  queued_at timestamptz,                           -- waiting in the by-hand queue since
  supplier_deadline_at timestamptz,                -- automatic orders move to the queue after this
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  check (delivered_count + refunded_count <= quantity)
);

create index orders_dealer_idx on public.orders (dealer_id, created_at desc);
create index orders_created_idx on public.orders (created_at desc);
create index orders_queue_idx on public.orders (queued_at) where queued_at is not null;
create index orders_deadline_idx on public.orders (supplier_deadline_at) where supplier_deadline_at is not null;

create table public.order_lines (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete restrict,
  dealer_id uuid not null references public.dealers (profile_id) on delete restrict,
  position integer not null check (position >= 1),
  status public.line_status not null default 'waiting',
  phone text check (phone is null or phone ~ '^\d{10}$'),
  account_number text check (account_number is null or length(account_number) between 1 and 40),
  pin text check (pin is null or length(pin) between 1 and 20),
  delivered_at timestamptz,
  valid_until date,
  filled_by uuid references public.profiles (id) on delete set null,
  refunded_at timestamptz,
  refund_reason text check (refund_reason is null or length(refund_reason) <= 200),
  unique (order_id, position),
  check (status <> 'waiting' or phone is null),
  check (status <> 'delivered' or (phone is not null and account_number is not null and pin is not null))
);

create index order_lines_dealer_idx on public.order_lines (dealer_id);
create index order_lines_waiting_idx on public.order_lines (order_id, position) where status = 'waiting';
-- A number is never delivered twice.
create unique index order_lines_phone_once on public.order_lines (phone) where status = 'delivered';

-- Wallet ledger -----------------------------------------------------------------------------

create type public.ledger_kind as enum ('funds_added', 'funds_removed', 'order_payment', 'refund');

create table public.wallet_ledger (
  id bigint generated always as identity primary key,
  dealer_id uuid not null references public.dealers (profile_id) on delete restrict,
  kind public.ledger_kind not null,
  amount_cents bigint not null check (amount_cents > 0),
  order_id uuid references public.orders (id) on delete restrict,
  reference text check (reference is null or length(reference) <= 120),
  note text check (note is null or length(note) <= 500),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (kind not in ('order_payment', 'refund') or order_id is not null),
  check (kind <> 'funds_removed' or length(trim(coalesce(note, ''))) > 0)
);

create index wallet_ledger_dealer_idx on public.wallet_ledger (dealer_id, id desc);
create unique index wallet_ledger_payment_once on public.wallet_ledger (order_id) where kind = 'order_payment';

create or replace function public.ledger_is_append_only()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'wallet_ledger is append-only';
end;
$$;

create trigger wallet_ledger_no_update before update or delete on public.wallet_ledger
  for each row execute function public.ledger_is_append_only();

-- Every wallet movement with the balance after it, newest first by id.
create view public.wallet_entries
with (security_invoker = true)
as
  select l.*,
         sum(case when l.kind in ('funds_added', 'refund') then l.amount_cents else -l.amount_cents end)
           over (partition by l.dealer_id order by l.id) as balance_after_cents
    from public.wallet_ledger l;

create or replace function public.dealer_balance(p_dealer_id uuid)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(case when kind in ('funds_added', 'refund') then amount_cents else -amount_cents end), 0)::bigint
    from public.wallet_ledger
   where dealer_id = p_dealer_id
     and (p_dealer_id = auth.uid() or public.is_admin() or auth.role() = 'service_role');
$$;

-- Website forms -----------------------------------------------------------------------------

create type public.request_status as enum ('pending', 'approved', 'declined');

create table public.access_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120),
  business_name text not null check (length(trim(business_name)) between 1 and 120),
  email text not null check (length(email) <= 254),
  phone text not null check (length(trim(phone)) between 1 and 40),
  carriers text not null default '' check (length(carriers) <= 300),
  message text not null default '' check (length(message) <= 2000),
  status public.request_status not null default 'pending',
  decided_by uuid references public.profiles (id) on delete set null,
  decided_at timestamptz,
  dealer_id uuid references public.dealers (profile_id) on delete set null,
  created_at timestamptz not null default now()
);

create index access_requests_status_idx on public.access_requests (status, created_at desc);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120),
  business_name text not null default '' check (length(business_name) <= 120),
  email text not null check (length(email) <= 254),
  phone text not null default '' check (length(phone) <= 40),
  carriers text not null default '' check (length(carriers) <= 300),
  quantity text not null default '' check (length(quantity) <= 60),
  message text not null check (length(trim(message)) between 1 and 4000),
  created_at timestamptz not null default now()
);

-- Fixed-window rate limits for the public forms, called by the server with the service role.
create table public.rate_limits (
  key text primary key,
  window_start timestamptz not null,
  hits integer not null
);

create or replace function public.hit_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hits integer;
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update
    set hits = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
        window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning hits into v_hits;
  return v_hits <= p_max;
end;
$$;

revoke all on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
