-- Hardening after a review of money, access and input checks.
--
-- 1. Refunds of waiting lines refund only lines still waiting (a line filled meanwhile is never
--    refunded as if it were delivered).
-- 2. Adding or removing funds happens once per form submission (request id), like orders.
-- 3. Digit checks use [0-9]: Postgres \d also matches non-ASCII digits.
-- 4. Agents see lines (and PINs) only of orders waiting in the queue; the owner sees all.
-- 5. place_order refuses a request id reused with different details, and huge quantities.
-- 6. Account numbers are letters, digits and dashes only (they end up in CSV exports).
-- 7. Carrier logos cannot be SVG (scripts inside SVG run when the file is opened directly).
-- 8. Function privileges: nothing in public is executable by visitors (anon) or by PUBLIC.
--    The earlier "revoke execute ... from anon" in 20261222000002 did not do that on its
--    own, because every function was still executable through PUBLIC.

-- 3. Digits are ASCII digits ---------------------------------------------------------------

alter table public.orders drop constraint orders_zip_check;
alter table public.orders add constraint orders_zip_check check (zip ~ '^[0-9]{5}$');
alter table public.orders drop constraint orders_area_code_check;
alter table public.orders add constraint orders_area_code_check check (area_code ~ '^[2-9][0-9]{2}$');

alter table public.order_lines drop constraint order_lines_phone_check;
alter table public.order_lines add constraint order_lines_phone_check check (phone is null or phone ~ '^[0-9]{10}$');
alter table public.order_lines drop constraint order_lines_pin_check;
alter table public.order_lines add constraint order_lines_pin_check check (pin is null or pin ~ '^[0-9]{1,20}$');

-- 6. Account numbers: the same shape the fill screen accepts.
alter table public.order_lines drop constraint order_lines_account_number_check;
alter table public.order_lines add constraint order_lines_account_number_check
  check (account_number is null or account_number ~ '^[A-Za-z0-9-]{1,40}$');

-- 5. place_order ---------------------------------------------------------------------------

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
  -- Hard ceiling whatever the settings say: one order never creates more than 100,000 lines.
  if p_quantity > 100000 then raise exception 'quantity_over_limit' using errcode = 'P0001'; end if;

  select max_order_quantity, supplier_timeout_minutes into v_max, v_timeout from public.settings;
  if v_max is not null and p_quantity > v_max then
    raise exception 'quantity_over_limit' using errcode = 'P0001';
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

  insert into public.wallet_ledger (dealer_id, kind, amount_cents, order_id, created_by)
  values (v_dealer, 'order_payment', v_total, v_order.id, v_dealer);

  return query select v_order.id, v_order.number, v_order.fulfilment, false;
end;
$$;

-- 3. fill_lines with ASCII digit PIN check ---------------------------------------------------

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

-- 1. Refunds: waiting only -------------------------------------------------------------------

-- p_waiting_only: the caller means "these lines, which were waiting when I looked". If any of
-- them was filled or refunded since, nothing is refunded and 'lines_changed' is raised, so a
-- line delivered a moment ago is never refunded by surprise.
drop function public.refund_lines(uuid, bigint[], text);

create function public.refund_lines(
  p_order_id uuid,
  p_line_ids bigint[] default null,
  p_reason text default null,
  p_waiting_only boolean default false
)
returns table (refunded integer, amount_cents bigint, status public.order_status)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_order public.orders;
  v_ids bigint[];
  v_delivered integer;
  v_count integer;
  v_amount bigint;
begin
  if not public.is_staff() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then
    raise exception 'reason_required' using errcode = 'P0001';
  end if;

  select * into v_order from public.orders where id = p_order_id;
  if not found then
    raise exception 'order_not_found' using errcode = 'P0001';
  end if;
  perform 1 from public.dealers where profile_id = v_order.dealer_id for update;
  select * into v_order from public.orders where id = p_order_id for update;

  select array_agg(id), count(*) filter (where status = 'delivered')
    into v_ids, v_delivered
    from public.order_lines
   where order_id = p_order_id
     and (case when coalesce(p_waiting_only, false) then status = 'waiting' else status <> 'refunded' end)
     and (case when p_line_ids is null then status = 'waiting' else id = any (p_line_ids) end);

  v_count := coalesce(array_length(v_ids, 1), 0);
  if coalesce(p_waiting_only, false) and p_line_ids is not null
     and v_count < (select count(distinct x) from unnest(p_line_ids) x) then
    raise exception 'lines_changed' using errcode = 'P0001';
  end if;
  if v_count = 0 then
    raise exception 'nothing_to_refund' using errcode = 'P0001';
  end if;
  if v_delivered > 0 and not public.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  update public.order_lines
     set status = 'refunded', refunded_at = now(), refund_reason = trim(p_reason)
   where id = any (v_ids);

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

-- 2. Funds once per submission ---------------------------------------------------------------

alter table public.wallet_ledger add column request_id uuid;
create unique index wallet_ledger_request_once on public.wallet_ledger (dealer_id, request_id) where request_id is not null;

drop function public.add_funds(uuid, bigint, text, text);
drop function public.remove_funds(uuid, bigint, text, text);

-- A repeat of the same form submission returns the balance with repeated = true and adds nothing.
create function public.add_funds(p_request_id uuid, p_dealer_id uuid, p_amount_cents bigint, p_reference text, p_note text default null)
returns table (balance_cents bigint, repeated boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_entry public.wallet_ledger;
begin
  if not public.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_request_id is null then
    raise exception 'missing_request_id' using errcode = 'P0001';
  end if;
  if p_amount_cents is null or p_amount_cents <= 0 then
    raise exception 'invalid_amount' using errcode = 'P0001';
  end if;
  perform 1 from public.dealers where profile_id = p_dealer_id for update;
  if not found then
    raise exception 'dealer_not_found' using errcode = 'P0001';
  end if;

  select * into v_entry from public.wallet_ledger where dealer_id = p_dealer_id and request_id = p_request_id;
  if found then
    if v_entry.kind <> 'funds_added' or v_entry.amount_cents <> p_amount_cents then
      raise exception 'request_reused' using errcode = 'P0001';
    end if;
    return query select public.dealer_balance(p_dealer_id), true;
    return;
  end if;

  insert into public.wallet_ledger (dealer_id, kind, amount_cents, reference, note, created_by, request_id)
  values (p_dealer_id, 'funds_added', p_amount_cents, nullif(trim(p_reference), ''), nullif(trim(p_note), ''), auth.uid(), p_request_id);
  return query select public.dealer_balance(p_dealer_id), false;
end;
$$;

create function public.remove_funds(p_request_id uuid, p_dealer_id uuid, p_amount_cents bigint, p_reason text, p_reference text default null)
returns table (balance_cents bigint, repeated boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_entry public.wallet_ledger;
begin
  if not public.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_request_id is null then
    raise exception 'missing_request_id' using errcode = 'P0001';
  end if;
  if p_amount_cents is null or p_amount_cents <= 0 then
    raise exception 'invalid_amount' using errcode = 'P0001';
  end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then
    raise exception 'reason_required' using errcode = 'P0001';
  end if;
  perform 1 from public.dealers where profile_id = p_dealer_id for update;
  if not found then
    raise exception 'dealer_not_found' using errcode = 'P0001';
  end if;

  select * into v_entry from public.wallet_ledger where dealer_id = p_dealer_id and request_id = p_request_id;
  if found then
    if v_entry.kind <> 'funds_removed' or v_entry.amount_cents <> p_amount_cents then
      raise exception 'request_reused' using errcode = 'P0001';
    end if;
    return query select public.dealer_balance(p_dealer_id), true;
    return;
  end if;

  if public.dealer_balance(p_dealer_id) < p_amount_cents then
    raise exception 'more_than_balance' using errcode = 'P0001';
  end if;
  insert into public.wallet_ledger (dealer_id, kind, amount_cents, reference, note, created_by, request_id)
  values (p_dealer_id, 'funds_removed', p_amount_cents, nullif(trim(p_reference), ''), trim(p_reason), auth.uid(), p_request_id);
  return query select public.dealer_balance(p_dealer_id), false;
end;
$$;

-- 4. Agents see only queued orders' lines ----------------------------------------------------

-- Agents cannot read orders (prices), so the line policy asks through this function.
create function public.order_in_queue(p_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.orders
     where id = p_order_id and status = 'processing' and queued_at is not null
  );
$$;

drop policy "own lines or staff" on public.order_lines;
create policy "own lines, owner, or agent on a queued order" on public.order_lines
  for select to authenticated
  using (
    dealer_id = auth.uid()
    or public.is_admin()
    or (public.current_role_is('agent') and public.order_in_queue(order_id))
  );

-- The fill screen: agents open only orders waiting in the queue; the owner opens any.
create or replace function public.staff_order(p_number bigint)
returns table (
  id uuid,
  number bigint,
  dealer_name text,
  carrier_name text,
  zip text,
  area_code text,
  quantity integer,
  delivered_count integer,
  refunded_count integer,
  status public.order_status,
  fulfilment public.fulfilment_mode,
  queued_at timestamptz,
  created_at timestamptz,
  pin_min_length smallint,
  pin_max_length smallint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not public.is_staff() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  return query
    select o.id, o.number, o.dealer_name, o.carrier_name, o.zip, o.area_code, o.quantity,
           o.delivered_count, o.refunded_count, o.status, o.fulfilment, o.queued_at, o.created_at,
           c.pin_min_length, c.pin_max_length
      from public.orders o
      join public.carriers c on c.id = o.carrier_id
     where o.number = p_number
       and (public.is_admin() or (o.status = 'processing' and o.queued_at is not null));
end;
$$;

-- 7. No SVG logos ----------------------------------------------------------------------------

update storage.buckets
   set allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp']
 where id = 'carrier-logos';

-- 8. Function privileges ---------------------------------------------------------------------

-- Visitors call no function: the public site reads two views, and the forms and rate limits
-- run on the server with the service role. Signed-in users get exactly the functions the app
-- calls or the row level security policies use; each one checks the role again inside.
revoke execute on all functions in schema public from public, anon;
-- New functions: PUBLIC's EXECUTE is a global default, which a per-schema "alter default
-- privileges" cannot take away, so it is revoked globally (for functions this role creates);
-- anon's comes from Supabase's per-schema default for public.
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon;

grant execute on function
  public.current_role_is(public.user_role),
  public.is_admin(),
  public.is_staff(),
  public.is_dealer(),
  public.order_in_queue(uuid),
  public.dealer_balance(uuid),
  public.dealer_carriers(uuid),
  public.place_order(uuid, uuid, text, text, integer),
  public.fill_lines(uuid, jsonb),
  public.refund_lines(uuid, bigint[], text, boolean),
  public.add_funds(uuid, uuid, bigint, text, text),
  public.remove_funds(uuid, uuid, bigint, text, text),
  public.move_to_queue(uuid),
  public.staff_queue(),
  public.staff_order(bigint)
to authenticated, service_role;

-- Server only (cron, rate limits, internal recompute): service role, never a signed-in user.
revoke execute on function
  public.recompute_order(uuid),
  public.queue_overdue_orders(),
  public.hit_rate_limit(text, integer, integer)
from authenticated;
grant execute on function
  public.queue_overdue_orders(),
  public.hit_rate_limit(text, integer, integer)
to service_role;
