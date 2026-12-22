-- Two guarantees the client asked for after problems with his current supplier portal:
-- 1. An order is created once, even when a dealer double-clicks or a request is sent again.
-- 2. Every PIN is checked against its carrier's format before it is saved.

-- 1. One order per request ------------------------------------------------------------------

-- The order form carries a one-time request id. A repeat of the same request finds the
-- order it already made instead of charging the wallet again.
alter table public.orders add column request_id uuid;
create unique index orders_request_once on public.orders (dealer_id, request_id) where request_id is not null;

drop function public.place_order(uuid, text, text, integer);

create function public.place_order(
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
    return query select v_order.id, v_order.number, v_order.fulfilment, true;
    return;
  end if;

  if p_zip !~ '^\d{5}$' then raise exception 'invalid_zip' using errcode = 'P0001'; end if;
  if p_area_code !~ '^[2-9]\d{2}$' then raise exception 'invalid_area_code' using errcode = 'P0001'; end if;
  if p_quantity is null or p_quantity < 1 then raise exception 'invalid_quantity' using errcode = 'P0001'; end if;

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

revoke execute on function public.place_order(uuid, uuid, text, text, integer) from public, anon;
grant execute on function public.place_order(uuid, uuid, text, text, integer) to authenticated;

-- 2. PIN format per carrier ------------------------------------------------------------------

-- PINs are digits only. Each carrier sets how many digits its PINs have; the owner edits
-- this with the carrier. A PIN outside the range is refused before anything is saved.
alter table public.carriers
  add column pin_min_length smallint not null default 4,
  add column pin_max_length smallint not null default 8,
  add constraint carriers_pin_length check (pin_min_length between 1 and 20 and pin_max_length between pin_min_length and 20);

-- Backstop for any path that writes lines: a stored PIN is always 1 to 20 digits.
alter table public.order_lines drop constraint order_lines_pin_check;
alter table public.order_lines add constraint order_lines_pin_check check (pin is null or pin ~ '^\d{1,20}$');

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
   where coalesce(trim(e.value ->> 'pin'), '') !~ ('^\d{' || v_min || ',' || v_max || '}$')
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
