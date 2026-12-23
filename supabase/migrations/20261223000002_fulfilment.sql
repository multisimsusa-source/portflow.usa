-- Phase 7, fulfilment: what the fill screen and the live queue need on top of the order functions.

-- 1. The fill screen checks PINs before saving, so it needs the carrier's PIN length. Agents
--    cannot read carriers (prices live there), so staff_order hands over the two numbers.

drop function public.staff_order(bigint);

create function public.staff_order(p_number bigint)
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
     where o.number = p_number;
end;
$$;

revoke execute on function public.staff_order(bigint) from public, anon;
grant execute on function public.staff_order(bigint) to authenticated;

-- 2. The console's waiting counter is live. Besides an order joining or leaving the queue,
--    staff also hear when a queued order is partly filled or partly refunded, so the count of
--    waiting numbers stays right. "arrived" is true only when an order newly joins the queue:
--    that is what rings the optional sound.

create or replace function public.broadcast_queue_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_arrived boolean := new.queued_at is not null and new.status = 'processing'
    and (tg_op = 'INSERT' or old.queued_at is null);
begin
  if (tg_op = 'INSERT' and new.queued_at is not null)
     or (tg_op = 'UPDATE' and (
          new.queued_at is distinct from old.queued_at
          or new.status is distinct from old.status
          or (new.queued_at is not null and (new.delivered_count <> old.delivered_count or new.refunded_count <> old.refunded_count))
        )) then
    perform realtime.send(
      jsonb_build_object('number', new.number, 'queued', new.queued_at is not null and new.status = 'processing', 'arrived', v_arrived),
      'queue_changed',
      'queue',
      true
    );
  end if;
  return null;
end;
$$;
