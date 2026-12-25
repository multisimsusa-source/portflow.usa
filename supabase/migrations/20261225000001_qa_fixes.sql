-- Fixes from the QA code and security reviews (2026-12-25).
--
--  1. One order holds at most 1,000 numbers (CR-01). Every line read through the API comes back
--     in one response of at most 1,000 rows, so a bigger order lost its later lines on screen,
--     in the export and in refunds. The cap lives in order_quantity_ceiling(): to raise it, a new
--     migration replaces that function (and lib/limits.ts says the same number), after the line
--     reads page through .range().
--  2. A price of $0 places the order without a payment row (CR-03). The ledger only holds
--     movements of money, and refunds already skip a zero amount.
--  3. Agents act only on orders waiting in the queue (CR-16, SEC-06): fill, refund and move.
--  4. Refunds state what each picked line was (CR-10): a mixed refund is refused with
--     'lines_changed' if any line moved since it was picked. Marking lines unavailable passes a
--     count and the database picks the last waiting lines under the order lock (CR-01).
--  5. A refunded delivered line no longer shows its account number and PIN to the dealer
--     (SEC-05). The owner keeps them in refunded_line_credentials.
--  6. Row level security calls its helper functions once per query, not once per row (CR-02).
--  7. Aggregates for the owner's dashboard, the dealer's month and the order list tabs, so
--     nothing is summed from rows capped at 1,000 (CR-06, CR-14).
--  8. One pending access request per email address (CR-08).
--  9. order_in_queue() answers only staff (SEC-14).
-- 10. Nothing subscribes to orders through realtime: it leaves the publication (CR-19).
--
-- New functions: PUBLIC has no EXECUTE (20261223000003), and Supabase's default privileges
-- give authenticated and service_role EXECUTE on every new function in public. Each function
-- below gets exactly the grants it needs.

-- 1. Order size ----------------------------------------------------------------------------

create function public.order_quantity_ceiling()
returns integer
language sql
immutable
set search_path = ''
as $$
  select 1000;
$$;

grant execute on function public.order_quantity_ceiling() to authenticated, service_role;

update public.settings set max_order_quantity = least(coalesce(max_order_quantity, 1000), 1000);
alter table public.settings drop constraint settings_max_order_quantity_check;
alter table public.settings
  alter column max_order_quantity set default 1000,
  alter column max_order_quantity set not null,
  add constraint settings_max_order_quantity_check check (max_order_quantity between 1 and public.order_quantity_ceiling());

-- 1 and 2. place_order: the ceiling, the owner's limit (named in the error), no $0 payment row.
create or replace function public.place_order(
  p_request_id uuid,
  p_carrier_id uuid,
  p_zip text,
  p_area_code text,
  p_quantity integer
)
returns table (order_id uuid, order_number bigint, fulfilment public.fulfilment_mode, repeated boolean)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_dealer uuid := auth.uid();
  v_dealer_name text;
  v_carrier public.carriers;
  v_price integer;
  v_total bigint;
  v_max integer;
  v_timeout integer;
  v_order public.orders;
begin
  if not public.is_dealer() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_request_id is null then
    raise exception 'missing_request_id' using errcode = 'P0001';
  end if;

  -- Serialise every money movement of this dealer. A repeated request waits here for the
  -- first one to commit, then finds its order below.
  select business_name into v_dealer_name from public.dealers where profile_id = v_dealer for update;
  if not found then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  select * into v_order from public.orders where dealer_id = v_dealer and request_id = p_request_id;
  if found then
    -- The same request id with other details is not a repeat: refuse rather than hide it.
    if v_order.carrier_id is distinct from p_carrier_id
       or v_order.zip is distinct from p_zip
       or v_order.area_code is distinct from p_area_code
       or v_order.quantity is distinct from p_quantity then
      raise exception 'request_reused' using errcode = 'P0001';
    end if;
    return query select v_order.id, v_order.number, v_order.fulfilment, true;
    return;
  end if;

  if p_zip !~ '^[0-9]{5}$' then raise exception 'invalid_zip' using errcode = 'P0001'; end if;
  if p_area_code !~ '^[2-9][0-9]{2}$' then raise exception 'invalid_area_code' using errcode = 'P0001'; end if;
  if p_quantity is null or p_quantity < 1 then raise exception 'invalid_quantity' using errcode = 'P0001'; end if;

  -- The owner's limit, never above the ceiling. The error carries the number for the dealer.
  select least(max_order_quantity, public.order_quantity_ceiling()), supplier_timeout_minutes
    into v_max, v_timeout
    from public.settings;
  v_max := coalesce(v_max, public.order_quantity_ceiling());
  if p_quantity > v_max then
    raise exception 'quantity_over_limit:%', v_max using errcode = 'P0001';
  end if;

  select * into v_carrier from public.carriers where id = p_carrier_id and active;
  if not found then
    raise exception 'carrier_unavailable' using errcode = 'P0001';
  end if;

  v_price := coalesce(
    (select price_cents from public.dealer_prices where dealer_id = v_dealer and carrier_id = p_carrier_id),
    v_carrier.default_price_cents
  );
  v_total := v_price::bigint * p_quantity;

  if public.dealer_balance(v_dealer) < v_total then
    raise exception 'insufficient_funds' using errcode = 'P0001';
  end if;

  insert into public.orders (
    dealer_id, dealer_name, carrier_id, carrier_name, validity_days, zip, area_code, quantity,
    unit_price_cents, total_cents, fulfilment, queued_at, supplier_deadline_at, request_id
  )
  values (
    v_dealer, v_dealer_name, v_carrier.id, v_carrier.name, v_carrier.validity_days, p_zip, p_area_code, p_quantity,
    v_price, v_total, v_carrier.fulfilment,
    case when v_carrier.fulfilment = 'manual' then now() end,
    case when v_carrier.fulfilment = 'automatic' then now() + make_interval(mins => v_timeout) end,
    p_request_id
  )
  returning * into v_order;

  insert into public.order_lines (order_id, dealer_id, position)
  select v_order.id, v_dealer, g from generate_series(1, p_quantity) g;

  -- A free order moves no money, so it has no ledger row (amounts there are always above zero).
  if v_total > 0 then
    insert into public.wallet_ledger (dealer_id, kind, amount_cents, order_id, created_by)
    values (v_dealer, 'order_payment', v_total, v_order.id, v_dealer);
  end if;

  return query select v_order.id, v_order.number, v_order.fulfilment, false;
end;
$$;

-- 3. Agents only on queued orders -----------------------------------------------------------

create or replace function public.fill_lines(p_order_id uuid, p_lines jsonb)
returns table (filled integer, status public.order_status)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_order public.orders;
  v_count integer := jsonb_array_length(p_lines);
  v_waiting integer;
  v_valid_until date;
  v_dup text;
  v_min smallint;
  v_max smallint;
  v_bad bigint;
begin
  if not (public.is_staff() or auth.role() = 'service_role') then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if v_count = 0 then
    raise exception 'no_lines' using errcode = 'P0001';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found or v_order.status <> 'processing' then
    raise exception 'order_not_open' using errcode = 'P0001';
  end if;
  -- An agent fills only what the queue shows: an automatic order still with its supplier is not theirs.
  if v_order.queued_at is null and not (public.is_admin() or auth.role() = 'service_role') then
    raise exception 'order_not_open' using errcode = 'P0001';
  end if;

  v_waiting := v_order.quantity - v_order.delivered_count - v_order.refunded_count;
  if v_count > v_waiting then
    raise exception 'too_many_lines' using errcode = 'P0001';
  end if;

  -- Every PIN must have the carrier's format; the error names the first bad line (1-based,
  -- in the order given), so the person filling can fix exactly that row.
  select pin_min_length, pin_max_length into v_min, v_max from public.carriers where id = v_order.carrier_id;
  select e.rn into v_bad
    from jsonb_array_elements(p_lines) with ordinality as e(value, rn)
   where coalesce(trim(e.value ->> 'pin'), '') !~ ('^[0-9]{' || v_min || ',' || v_max || '}$')
   order by e.rn
   limit 1;
  if v_bad is not null then
    raise exception 'invalid_pin:%', v_bad using errcode = 'P0001';
  end if;

  select n.phone into v_dup
    from jsonb_to_recordset(p_lines) as n(phone text)
    join public.order_lines l on l.phone = n.phone and l.status = 'delivered'
   limit 1;
  if v_dup is not null then
    raise exception 'duplicate_number:%', v_dup using errcode = 'P0001';
  end if;

  v_valid_until := (now() at time zone 'America/New_York')::date + v_order.validity_days;

  with waiting as (
    select id, row_number() over (order by position) as rn
      from public.order_lines
     where order_id = p_order_id and status = 'waiting'
     order by position
     limit v_count
  ),
  incoming as (
    select e.value ->> 'phone' as phone, e.value ->> 'account_number' as account_number, e.value ->> 'pin' as pin, e.rn
      from jsonb_array_elements(p_lines) with ordinality as e(value, rn)
  )
  update public.order_lines l
     set status = 'delivered',
         phone = i.phone,
         account_number = trim(i.account_number),
         pin = trim(i.pin),
         delivered_at = now(),
         valid_until = v_valid_until,
         filled_by = auth.uid()
    from waiting w
    join incoming i on i.rn = w.rn
   where l.id = w.id;

  update public.orders set delivered_count = delivered_count + v_count where id = p_order_id;

  return query select v_count, public.recompute_order(p_order_id);
end;
$$;

-- Moving an automatic order to the queue is the server's job (supplier failed or timed out),
-- or the owner's. Agents only work orders already in the queue.
create or replace function public.move_to_queue(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (public.is_admin() or auth.role() = 'service_role') then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.orders
     set queued_at = now(), supplier_deadline_at = null
   where id = p_order_id and status = 'processing' and queued_at is null;
  return found;
end;
$$;

-- 5. Credentials of refunded delivered lines -------------------------------------------------

-- A delivered line that is refunded (the number did not work) loses its account number and
-- PIN on order_lines, which the dealer reads. The owner keeps them here for disputes.
create table public.refunded_line_credentials (
  line_id bigint primary key references public.order_lines (id) on delete restrict,
  order_id uuid not null references public.orders (id) on delete restrict,
  account_number text not null,
  pin text not null,
  refunded_at timestamptz not null default now()
);

create index refunded_line_credentials_order_idx on public.refunded_line_credentials (order_id);

alter table public.refunded_line_credentials enable row level security;
create policy "owner reads refunded credentials" on public.refunded_line_credentials
  for select to authenticated using ((select public.is_admin()));
revoke all on public.refunded_line_credentials from anon, authenticated;
grant select on public.refunded_line_credentials to authenticated;

-- Lines refunded before this migration.
insert into public.refunded_line_credentials (line_id, order_id, account_number, pin, refunded_at)
select id, order_id, account_number, pin, coalesce(refunded_at, now())
  from public.order_lines
 where status = 'refunded' and account_number is not null and pin is not null;
update public.order_lines
   set account_number = null, pin = null
 where status = 'refunded' and (account_number is not null or pin is not null);

-- 4. Refunds ---------------------------------------------------------------------------------

-- The shared second half of every refund: the caller has checked the role, locked the dealer
-- and the order, and picked `p_ids` (lines not yet refunded). Server-internal, no grants.
create function public.apply_refund(p_order_id uuid, p_ids bigint[], p_reason text)
returns table (refunded integer, amount_cents bigint, status public.order_status)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_order public.orders;
  v_count integer := coalesce(cardinality(p_ids), 0);
  v_delivered integer;
  v_amount bigint;
begin
  select * into v_order from public.orders where id = p_order_id;
  select count(*) into v_delivered from public.order_lines where id = any (p_ids) and status = 'delivered';

  insert into public.refunded_line_credentials (line_id, order_id, account_number, pin)
  select id, order_id, account_number, pin
    from public.order_lines
   where id = any (p_ids) and status = 'delivered';

  update public.order_lines
     set status = 'refunded', refunded_at = now(), refund_reason = trim(p_reason),
         account_number = null, pin = null
   where id = any (p_ids);

  v_amount := v_order.unit_price_cents::bigint * v_count;
  if v_amount > 0 then
    insert into public.wallet_ledger (dealer_id, kind, amount_cents, order_id, note, created_by)
    values (v_order.dealer_id, 'refund', v_amount, p_order_id, trim(p_reason), auth.uid());
  end if;

  update public.orders
     set refunded_count = refunded_count + v_count,
         delivered_count = delivered_count - v_delivered
   where id = p_order_id;

  return query select v_count, v_amount, public.recompute_order(p_order_id);
end;
$$;

revoke all on function public.apply_refund(uuid, bigint[], text) from public, anon, authenticated, service_role;

-- Locks the dealer, then the order (the order every money function uses), and checks that the
-- caller may refund on it: the owner on any order, an agent only on an order in the queue.
create function public.lock_for_refund(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id;
  if not found then
    raise exception 'order_not_found' using errcode = 'P0001';
  end if;
  perform 1 from public.dealers where profile_id = v_order.dealer_id for update;
  select * into v_order from public.orders where id = p_order_id for update;
  if not public.is_admin() and (v_order.status <> 'processing' or v_order.queued_at is null) then
    raise exception 'order_not_open' using errcode = 'P0001';
  end if;
  return v_order;
end;
$$;

revoke all on function public.lock_for_refund(uuid) from public, anon, authenticated, service_role;

-- Picked lines: the caller says which were waiting and which delivered when they were picked.
-- If any of them is no longer in that state (filled or refunded meanwhile), nothing is
-- refunded and 'lines_changed' is raised. Waiting lines: staff. Delivered lines: owner only.
drop function public.refund_lines(uuid, bigint[], text, boolean);

create function public.refund_lines(
  p_order_id uuid,
  p_reason text,
  p_waiting_ids bigint[] default '{}',
  p_delivered_ids bigint[] default '{}'
)
returns table (refunded integer, amount_cents bigint, status public.order_status)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_waiting bigint[] := array(select distinct x from unnest(coalesce(p_waiting_ids, '{}')) x where x is not null);
  v_delivered bigint[] := array(select distinct x from unnest(coalesce(p_delivered_ids, '{}')) x where x is not null);
  v_ids bigint[];
begin
  if not public.is_staff() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then
    raise exception 'reason_required' using errcode = 'P0001';
  end if;
  if cardinality(v_delivered) > 0 and not public.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if cardinality(v_waiting) + cardinality(v_delivered) = 0 then
    raise exception 'nothing_to_refund' using errcode = 'P0001';
  end if;

  perform public.lock_for_refund(p_order_id);

  select array_agg(id) into v_ids
    from public.order_lines
   where order_id = p_order_id
     and ((status = 'waiting' and id = any (v_waiting)) or (status = 'delivered' and id = any (v_delivered)));

  -- A line in both lists, or from another order, can never match: also 'lines_changed'.
  if coalesce(cardinality(v_ids), 0) <> cardinality(v_waiting) + cardinality(v_delivered) then
    raise exception 'lines_changed' using errcode = 'P0001';
  end if;

  return query select * from public.apply_refund(p_order_id, v_ids, p_reason);
end;
$$;

-- Mark lines unavailable: refunds the last `p_count` waiting lines (all waiting lines when
-- null), picked here under the order lock, so a count never goes stale between screen and
-- save. Fewer waiting than asked refunds nothing: 'too_few_waiting:<how many are waiting>'.
create function public.refund_waiting(p_order_id uuid, p_count integer, p_reason text)
returns table (refunded integer, amount_cents bigint, status public.order_status)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_ids bigint[];
  v_have integer;
begin
  if not public.is_staff() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then
    raise exception 'reason_required' using errcode = 'P0001';
  end if;
  if p_count is not null and p_count < 1 then
    raise exception 'invalid_quantity' using errcode = 'P0001';
  end if;

  perform public.lock_for_refund(p_order_id);

  select array_agg(id) into v_ids
    from (
      select id from public.order_lines
       where order_id = p_order_id and status = 'waiting'
       order by position desc
       limit p_count
    ) last_waiting;
  v_have := coalesce(cardinality(v_ids), 0);

  if v_have = 0 then
    raise exception 'nothing_to_refund' using errcode = 'P0001';
  end if;
  if p_count is not null and v_have < p_count then
    raise exception 'too_few_waiting:%', v_have using errcode = 'P0001';
  end if;

  return query select * from public.apply_refund(p_order_id, v_ids, p_reason);
end;
$$;

revoke execute on function
  public.refund_lines(uuid, text, bigint[], bigint[]),
  public.refund_waiting(uuid, integer, text)
from public, anon;
grant execute on function
  public.refund_lines(uuid, text, bigint[], bigint[]),
  public.refund_waiting(uuid, integer, text)
to authenticated, service_role;

-- 9. order_in_queue answers staff only -------------------------------------------------------

create or replace function public.order_in_queue(p_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_staff() and exists (
    select 1 from public.orders
     where id = p_order_id and status = 'processing' and queued_at is not null
  );
$$;

-- 6. Row level security, once per query ------------------------------------------------------

-- The ids of orders waiting in the queue, for staff; empty for anyone else. The line policy
-- reads it once per query (agents cannot read orders, which carry prices).
create function public.queued_order_ids()
returns uuid[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(array_agg(id), '{}')
    from public.orders
   where status = 'processing' and queued_at is not null and public.is_staff();
$$;

revoke execute on function public.queued_order_ids() from public, anon;
grant execute on function public.queued_order_ids() to authenticated, service_role;

-- Each helper sits in (select ...): Postgres then runs it once per query as an init plan, rather
-- than once per row, and the order_id index stays usable for the owner and agents.
drop policy "own profile or admin" on public.profiles;
create policy "own profile or admin" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
drop policy "admin updates profiles" on public.profiles;
create policy "admin updates profiles" on public.profiles
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy "own dealer row or admin" on public.dealers;
create policy "own dealer row or admin" on public.dealers
  for select to authenticated using (profile_id = (select auth.uid()) or (select public.is_admin()));
drop policy "admin writes dealers" on public.dealers;
create policy "admin writes dealers" on public.dealers
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy "admin manages carriers" on public.carriers;
create policy "admin manages carriers" on public.carriers
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy "own prices or admin" on public.dealer_prices;
create policy "own prices or admin" on public.dealer_prices
  for select to authenticated using (dealer_id = (select auth.uid()) or (select public.is_admin()));
drop policy "admin writes prices" on public.dealer_prices;
create policy "admin writes prices" on public.dealer_prices
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy "admin manages settings" on public.settings;
create policy "admin manages settings" on public.settings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy "own orders or admin" on public.orders;
create policy "own orders or admin" on public.orders
  for select to authenticated using (dealer_id = (select auth.uid()) or (select public.is_admin()));

drop policy "own lines, owner, or agent on a queued order" on public.order_lines;
create policy "own lines, owner, or agent on a queued order" on public.order_lines
  for select to authenticated
  using (
    dealer_id = (select auth.uid())
    or (select public.is_admin())
    or ((select public.current_role_is('agent')) and order_id = any ((select public.queued_order_ids())::uuid[]))
  );

drop policy "own ledger or admin" on public.wallet_ledger;
create policy "own ledger or admin" on public.wallet_ledger
  for select to authenticated using (dealer_id = (select auth.uid()) or (select public.is_admin()));

drop policy "admin reads requests" on public.access_requests;
create policy "admin reads requests" on public.access_requests
  for select to authenticated using ((select public.is_admin()));
drop policy "admin decides requests" on public.access_requests;
create policy "admin decides requests" on public.access_requests
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy "admin reads messages" on public.contact_messages;
create policy "admin reads messages" on public.contact_messages
  for select to authenticated using ((select public.is_admin()));

drop policy "staff hear the queue" on realtime.messages;
create policy "staff hear the queue" on realtime.messages
  for select to authenticated
  using ((select realtime.topic()) = 'queue' and (select public.is_staff()));

drop policy "admin uploads logos" on storage.objects;
create policy "admin uploads logos" on storage.objects
  for insert to authenticated with check (bucket_id = 'carrier-logos' and (select public.is_admin()));
drop policy "admin updates logos" on storage.objects;
create policy "admin updates logos" on storage.objects
  for update to authenticated using (bucket_id = 'carrier-logos' and (select public.is_admin()));
drop policy "admin deletes logos" on storage.objects;
create policy "admin deletes logos" on storage.objects
  for delete to authenticated using (bucket_id = 'carrier-logos' and (select public.is_admin()));

-- The same once-per-query shape inside dealer_balance's filter.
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
     and (p_dealer_id = (select auth.uid()) or (select public.is_admin()) or (select auth.role()) = 'service_role');
$$;

-- 7. Aggregates --------------------------------------------------------------------------------

-- Orders per calendar day (US Eastern) for the last `p_days` days, oldest first, zero days
-- included. Sales are after refunds. Owner only.
create function public.admin_daily_orders(p_days integer default 14)
returns table (day date, orders bigint, numbers bigint, net_cents bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_today date := (now() at time zone 'America/New_York')::date;
  v_days integer := least(greatest(coalesce(p_days, 14), 1), 92);
begin
  if not public.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  return query
    select d.day,
           count(o.id),
           coalesce(sum(o.quantity), 0)::bigint,
           coalesce(sum(o.total_cents - o.refunded_count::bigint * o.unit_price_cents), 0)::bigint
      from (select v_today - g as day from generate_series(0, v_days - 1) g) d
      left join public.orders o
        on o.created_at >= d.day::timestamp at time zone 'America/New_York'
       and o.created_at < (d.day + 1)::timestamp at time zone 'America/New_York'
     group by d.day
     order by d.day;
end;
$$;

-- Today and this month (US Eastern) for the owner's dashboard, and all money held in wallets.
create function public.admin_totals()
returns table (
  orders_today bigint,
  numbers_today bigint,
  sales_today_cents bigint,
  orders_month bigint,
  numbers_month bigint,
  sales_month_cents bigint,
  held_cents bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_local timestamp := now() at time zone 'America/New_York';
  v_today timestamptz := date_trunc('day', v_local) at time zone 'America/New_York';
  v_month timestamptz := date_trunc('month', v_local) at time zone 'America/New_York';
begin
  if not public.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  return query
    select count(*) filter (where o.created_at >= v_today),
           coalesce(sum(o.quantity) filter (where o.created_at >= v_today), 0)::bigint,
           coalesce(sum(o.total_cents - o.refunded_count::bigint * o.unit_price_cents) filter (where o.created_at >= v_today), 0)::bigint,
           count(*),
           coalesce(sum(o.quantity), 0)::bigint,
           coalesce(sum(o.total_cents - o.refunded_count::bigint * o.unit_price_cents), 0)::bigint,
           (select coalesce(sum(case when l.kind in ('funds_added', 'refund') then l.amount_cents else -l.amount_cents end), 0)::bigint
              from public.wallet_ledger l)
      from public.orders o
     where o.created_at >= v_month;
end;
$$;

-- The calling dealer's month so far (US Eastern): numbers delivered, paid for orders, refunded.
create function public.dealer_month()
returns table (delivered bigint, charged_cents bigint, refunded_cents bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_dealer uuid := auth.uid();
  v_since timestamptz := date_trunc('month', now() at time zone 'America/New_York') at time zone 'America/New_York';
begin
  if not public.is_dealer() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  return query
    select (select count(*) from public.order_lines l
             where l.dealer_id = v_dealer and l.status = 'delivered' and l.delivered_at >= v_since),
           coalesce(sum(w.amount_cents) filter (where w.kind = 'order_payment'), 0)::bigint,
           coalesce(sum(w.amount_cents) filter (where w.kind = 'refund'), 0)::bigint
      from public.wallet_ledger w
     where w.dealer_id = v_dealer and w.kind in ('order_payment', 'refund') and w.created_at >= v_since;
end;
$$;

-- Orders per status under the list filters, for the status tabs: one query instead of one per
-- tab. Runs as the caller, so RLS keeps a dealer to their own orders.
create function public.order_status_counts(
  p_carrier uuid default null,
  p_dealer uuid default null,
  p_from timestamptz default null,
  p_to timestamptz default null,
  p_number bigint default null,
  p_dealer_name text default null
)
returns table (status public.order_status, orders bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select o.status, count(*)
    from public.orders o
   where (p_carrier is null or o.carrier_id = p_carrier)
     and (p_dealer is null or o.dealer_id = p_dealer)
     and (p_from is null or o.created_at >= p_from)
     and (p_to is null or o.created_at < p_to)
     and (p_number is null or o.number = p_number)
     and (p_dealer_name is null or o.dealer_name ilike p_dealer_name)
   group by o.status;
$$;

-- Every carrier the caller has orders of (a dealer: their own), with its latest name. Feeds the
-- dealer's carrier filter, which no longer misses carriers older than the latest 1,000 orders.
create function public.ordered_carriers()
returns table (carrier_id uuid, carrier_name text)
language sql
stable
security invoker
set search_path = ''
as $$
  select distinct on (o.carrier_id) o.carrier_id, o.carrier_name
    from public.orders o
   order by o.carrier_id, o.created_at desc;
$$;

revoke execute on function
  public.admin_daily_orders(integer),
  public.admin_totals(),
  public.dealer_month(),
  public.order_status_counts(uuid, uuid, timestamptz, timestamptz, bigint, text),
  public.ordered_carriers()
from public, anon, service_role;
grant execute on function
  public.admin_daily_orders(integer),
  public.admin_totals(),
  public.dealer_month(),
  public.order_status_counts(uuid, uuid, timestamptz, timestamptz, bigint, text),
  public.ordered_carriers()
to authenticated;

-- 8. One pending access request per address ----------------------------------------------------

-- Duplicates from before (two submits at once): the first stays pending, later ones are closed.
with ranked as (
  select id, row_number() over (partition by lower(email) order by created_at, id) as rn
    from public.access_requests
   where status = 'pending'
)
update public.access_requests r
   set status = 'declined', decided_at = now()
  from ranked
 where ranked.id = r.id and ranked.rn > 1;

create unique index access_requests_pending_once on public.access_requests (lower(email)) where status = 'pending';

-- 10. Realtime: dealers follow order_lines only ------------------------------------------------

do $$
begin
  if exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders') then
    alter publication supabase_realtime drop table public.orders;
  end if;
end $$;
