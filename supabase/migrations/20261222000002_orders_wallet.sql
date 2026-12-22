-- Portflow USA: ordering, fulfilment and wallet functions, row level security, realtime.
--
-- Errors raised for people to read use errcode P0001 and a short machine key as the message
-- (for example 'insufficient_funds'); the app maps each key to a sentence.

-- Prices --------------------------------------------------------------------------------------

-- Active carriers with the calling dealer's own price (or any dealer's, for an admin).
create or replace function public.dealer_carriers(p_dealer_id uuid default null)
returns table (
  id uuid,
  slug text,
  name text,
  logo_path text,
  line_type text,
  validity_days integer,
  delivery_time text,
  sort integer,
  price_cents integer,
  is_special_price boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_dealer uuid := coalesce(p_dealer_id, auth.uid());
begin
  if not ((v_dealer = auth.uid() and public.is_dealer()) or public.is_admin()) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  return query
    select c.id, c.slug, c.name, c.logo_path, c.line_type, c.validity_days, c.delivery_time, c.sort,
           coalesce(p.price_cents, c.default_price_cents), p.price_cents is not null
      from public.carriers c
      left join public.dealer_prices p on p.carrier_id = c.id and p.dealer_id = v_dealer
     where c.active
     order by c.sort, c.name;
end;
$$;

-- Order status from its counters.
create or replace function public.recompute_order(p_order_id uuid)
returns public.order_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.orders;
  v_status public.order_status;
begin
  select * into v from public.orders where id = p_order_id;
  if v.delivered_count + v.refunded_count < v.quantity then
    v_status := 'processing';
  elsif v.refunded_count = 0 then
    v_status := 'completed';
  elsif v.delivered_count = 0 then
    v_status := 'refunded';
  else
    v_status := 'partly_completed';
  end if;

  update public.orders
     set status = v_status,
         completed_at = case when v_status = 'processing' then null else coalesce(completed_at, now()) end,
         queued_at = case when v_status = 'processing' then queued_at end,
         supplier_deadline_at = case when v_status = 'processing' then supplier_deadline_at end
   where id = p_order_id;
  return v_status;
end;
$$;

revoke all on function public.recompute_order(uuid) from public, anon, authenticated;

-- Placing an order --------------------------------------------------------------------------

create or replace function public.place_order(
  p_carrier_id uuid,
  p_zip text,
  p_area_code text,
  p_quantity integer
)
returns table (order_id uuid, order_number bigint, fulfilment public.fulfilment_mode)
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

  -- Serialise every money movement of this dealer.
  select business_name into v_dealer_name from public.dealers where profile_id = v_dealer for update;
  if not found then
    raise exception 'not_allowed' using errcode = '42501';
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
    unit_price_cents, total_cents, fulfilment, queued_at, supplier_deadline_at
  )
  values (
    v_dealer, v_dealer_name, v_carrier.id, v_carrier.name, v_carrier.validity_days, p_zip, p_area_code, p_quantity,
    v_price, v_total, v_carrier.fulfilment,
    case when v_carrier.fulfilment = 'manual' then now() end,
    case when v_carrier.fulfilment = 'automatic' then now() + make_interval(mins => v_timeout) end
  )
  returning * into v_order;

  insert into public.order_lines (order_id, dealer_id, position)
  select v_order.id, v_dealer, g from generate_series(1, p_quantity) g;

  insert into public.wallet_ledger (dealer_id, kind, amount_cents, order_id, created_by)
  values (v_dealer, 'order_payment', v_total, v_order.id, v_dealer);

  return query select v_order.id, v_order.number, v_order.fulfilment;
end;
$$;

-- Filling lines -------------------------------------------------------------------------------

-- Fills the order's next waiting lines, in position order, with the given lines:
-- [{"phone": "2125550147", "account_number": "...", "pin": "..."}]. Staff, or the server
-- (service role) when a supplier answers.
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

-- Refunds -------------------------------------------------------------------------------------

-- Refunds lines to the dealer's wallet. Without line ids: every waiting line (cancel the rest).
-- Waiting lines (cannot be filled): staff. Delivered lines (number did not work): admin only.
create or replace function public.refund_lines(p_order_id uuid, p_line_ids bigint[] default null, p_reason text default null)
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
     and status <> 'refunded'
     and (case when p_line_ids is null then status = 'waiting' else id = any (p_line_ids) end);

  v_count := coalesce(array_length(v_ids, 1), 0);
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

-- Funds -------------------------------------------------------------------------------------

create or replace function public.add_funds(p_dealer_id uuid, p_amount_cents bigint, p_reference text, p_note text default null)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_amount_cents is null or p_amount_cents <= 0 then
    raise exception 'invalid_amount' using errcode = 'P0001';
  end if;
  perform 1 from public.dealers where profile_id = p_dealer_id for update;
  if not found then
    raise exception 'dealer_not_found' using errcode = 'P0001';
  end if;
  insert into public.wallet_ledger (dealer_id, kind, amount_cents, reference, note, created_by)
  values (p_dealer_id, 'funds_added', p_amount_cents, nullif(trim(p_reference), ''), nullif(trim(p_note), ''), auth.uid());
  return public.dealer_balance(p_dealer_id);
end;
$$;

create or replace function public.remove_funds(p_dealer_id uuid, p_amount_cents bigint, p_reason text, p_reference text default null)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_allowed' using errcode = '42501';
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
  if public.dealer_balance(p_dealer_id) < p_amount_cents then
    raise exception 'more_than_balance' using errcode = 'P0001';
  end if;
  insert into public.wallet_ledger (dealer_id, kind, amount_cents, reference, note, created_by)
  values (p_dealer_id, 'funds_removed', p_amount_cents, nullif(trim(p_reference), ''), trim(p_reason), auth.uid());
  return public.dealer_balance(p_dealer_id);
end;
$$;

-- The by-hand queue ---------------------------------------------------------------------------

-- Move an automatic order to the queue: the supplier failed, fell short, or timed out.
create or replace function public.move_to_queue(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (public.is_staff() or auth.role() = 'service_role') then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  update public.orders
     set queued_at = now(), supplier_deadline_at = null
   where id = p_order_id and status = 'processing' and queued_at is null;
  return found;
end;
$$;

-- Automatic orders past their supplier deadline go to the queue. Returns the ones moved.
create or replace function public.queue_overdue_orders()
returns setof uuid
language sql
security definer
set search_path = ''
as $$
  update public.orders
     set queued_at = now(), supplier_deadline_at = null
   where status = 'processing'
     and queued_at is null
     and supplier_deadline_at is not null
     and supplier_deadline_at <= now()
  returning id;
$$;

revoke all on function public.queue_overdue_orders() from public, anon, authenticated;

-- The queue for staff: no prices, oldest first.
create or replace function public.staff_queue()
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
  fulfilment public.fulfilment_mode,
  queued_at timestamptz,
  created_at timestamptz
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
           o.delivered_count, o.refunded_count, o.fulfilment, o.queued_at, o.created_at
      from public.orders o
     where o.status = 'processing' and o.queued_at is not null
     order by o.queued_at, o.number;
end;
$$;

-- One order for the fill screen, without prices.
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
  created_at timestamptz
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
           o.delivered_count, o.refunded_count, o.status, o.fulfilment, o.queued_at, o.created_at
      from public.orders o
     where o.number = p_number;
end;
$$;

-- Tell signed-in staff the queue changed (private realtime broadcast on topic "queue").
create or replace function public.broadcast_queue_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (tg_op = 'INSERT' and new.queued_at is not null)
     or (tg_op = 'UPDATE' and (new.queued_at is distinct from old.queued_at or new.status is distinct from old.status)) then
    perform realtime.send(
      jsonb_build_object('number', new.number, 'queued', new.queued_at is not null and new.status = 'processing'),
      'queue_changed',
      'queue',
      true
    );
  end if;
  return null;
end;
$$;

create trigger orders_queue_broadcast after insert or update on public.orders
  for each row execute function public.broadcast_queue_change();

-- Row level security ----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.dealers enable row level security;
alter table public.carriers enable row level security;
alter table public.dealer_prices enable row level security;
alter table public.settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_lines enable row level security;
alter table public.wallet_ledger enable row level security;
alter table public.access_requests enable row level security;
alter table public.contact_messages enable row level security;
alter table public.rate_limits enable row level security;

create policy "own profile or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "admin updates profiles" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "own dealer row or admin" on public.dealers
  for select to authenticated using (profile_id = auth.uid() or public.is_admin());
create policy "admin writes dealers" on public.dealers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "admin manages carriers" on public.carriers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "own prices or admin" on public.dealer_prices
  for select to authenticated using (dealer_id = auth.uid() or public.is_admin());
create policy "admin writes prices" on public.dealer_prices
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "admin manages settings" on public.settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "own orders or admin" on public.orders
  for select to authenticated using (dealer_id = auth.uid() or public.is_admin());

create policy "own lines or staff" on public.order_lines
  for select to authenticated using (dealer_id = auth.uid() or public.is_staff());

create policy "own ledger or admin" on public.wallet_ledger
  for select to authenticated using (dealer_id = auth.uid() or public.is_admin());

create policy "admin reads requests" on public.access_requests
  for select to authenticated using (public.is_admin());
create policy "admin decides requests" on public.access_requests
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "admin reads messages" on public.contact_messages
  for select to authenticated using (public.is_admin());

-- rate_limits: no policies; only the service role touches it.

-- Visitors get no table privileges at all, only the two public views.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke execute on all functions in schema public from anon;

grant select on public.public_carriers to anon, authenticated;
grant select on public.public_settings to anon, authenticated;
grant select on public.wallet_entries to authenticated;
revoke all on public.public_carriers, public.public_settings from public;

-- Staff realtime: only staff may join the private "queue" topic.
create policy "staff hear the queue" on realtime.messages
  for select to authenticated
  using (realtime.topic() = 'queue' and public.is_staff());

-- Dealers watch their own lines and orders arrive (postgres_changes respects RLS).
alter publication supabase_realtime add table public.order_lines, public.orders;
alter table public.order_lines replica identity full;

-- Carrier logos -------------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('carrier-logos', 'carrier-logos', true, 1048576, array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']);

create policy "admin uploads logos" on storage.objects
  for insert to authenticated with check (bucket_id = 'carrier-logos' and public.is_admin());
create policy "admin updates logos" on storage.objects
  for update to authenticated using (bucket_id = 'carrier-logos' and public.is_admin());
create policy "admin deletes logos" on storage.objects
  for delete to authenticated using (bucket_id = 'carrier-logos' and public.is_admin());
