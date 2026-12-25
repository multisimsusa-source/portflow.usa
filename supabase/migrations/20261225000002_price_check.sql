-- The order is placed at the price the dealer saw (functional QA F17, 2026-12-25).
--
-- place_order takes p_expected_unit_cents, the unit price shown on the order form. When the
-- dealer's price for that carrier is different by the time the order lands (the owner changed
-- the carrier price or the dealer's special price in between), nothing is charged and it raises
-- 'price_changed:<new unit cents>'. A repeat of the same request id still returns the order it
-- already placed, before any price check, so a double click never turns into an error.
-- The argument defaults to null (no check) for callers that never showed a price.

drop function public.place_order(uuid, uuid, text, text, integer);

create or replace function public.place_order(
  p_request_id uuid,
  p_carrier_id uuid,
  p_zip text,
  p_area_code text,
  p_quantity integer,
  p_expected_unit_cents integer default null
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
  -- The dealer agreed to the price on their screen. If the owner changed it since, nothing is
  -- charged and the error carries the new price so the form can show it.
  if p_expected_unit_cents is not null and p_expected_unit_cents is distinct from v_price then
    raise exception 'price_changed:%', v_price using errcode = 'P0001';
  end if;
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

revoke execute on function public.place_order(uuid, uuid, text, text, integer, integer) from public, anon;
grant execute on function public.place_order(uuid, uuid, text, text, integer, integer) to authenticated;
