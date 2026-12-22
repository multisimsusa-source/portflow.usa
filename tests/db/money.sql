-- Money and access checks against the seeded local database. Runs in one transaction and
-- rolls back. Run with: bun run test:db
\set ON_ERROR_STOP on
begin;

create or replace function pg_temp.act_as(p_user uuid, p_aal text default 'aal1')
returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated', 'aal', p_aal)::text, true);
end $$;

create or replace function pg_temp.act_as_anon()
returns void language plpgsql as $$
begin
  perform set_config('role', 'anon', true);
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
end $$;

create or replace function pg_temp.expect_error(p_sql text, p_key text)
returns void language plpgsql as $$
begin
  execute p_sql;
  raise exception 'expected error % but the statement succeeded: %', p_key, p_sql;
exception when others then
  if sqlerrm not like p_key || '%' then
    raise exception 'expected error %, got: %', p_key, sqlerrm;
  end if;
end $$;

-- Seeded ids
\set owner '''00000000-0000-4000-a000-000000000001'''
\set agent '''00000000-0000-4000-a000-000000000002'''
\set dealer '''00000000-0000-4000-a000-000000000003'''
\set dealer2 '''00000000-0000-4000-a000-000000000004'''

-- 1. Dealer orders 10 T-Mobile at their special price (12.00): 120.00 leaves 380.00.
select pg_temp.act_as(:dealer);
create temp table t_order on commit drop as
  select * from public.place_order((select id from public.dealer_carriers() where slug = 't-mobile'), '60601', '312', 10);
grant select on t_order to authenticated, anon;
do $$ begin
  assert (select public.dealer_balance(auth.uid())) = 38000, 'balance after order should be 380.00';
  assert (select count(*) from public.order_lines where status = 'waiting') = 10, '10 waiting lines';
  assert (select queued_at is not null from public.orders where id = (select order_id from t_order)), 'manual order is queued';
  assert (select unit_price_cents from public.orders where id = (select order_id from t_order)) = 1200, 'dealer special price used';
end $$;

-- 2. Overspending is refused.
select pg_temp.expect_error($$select * from public.place_order((select id from public.dealer_carriers() where slug = 'verizon'), '60601', '312', 100)$$, 'insufficient_funds');
select pg_temp.expect_error($$select * from public.place_order((select id from public.dealer_carriers() where slug = 'verizon'), '6060', '312', 1)$$, 'invalid_zip');
-- Switched-off carrier (Metro) cannot be ordered.
reset role;
select pg_temp.act_as(:dealer);
select pg_temp.expect_error($$select * from public.place_order((select id from public.carriers where slug = 'metro'), '60601', '312', 1)$$, 'carrier_unavailable');

-- 3. Another dealer sees nothing of it.
select pg_temp.act_as(:dealer2);
do $$ begin
  assert (select count(*) from public.orders) = 0, 'dealer2 sees no orders';
  assert (select count(*) from public.order_lines) = 0, 'dealer2 sees no lines';
  assert (select count(*) from public.wallet_ledger) = 0, 'dealer2 sees no ledger';
  assert (select public.dealer_balance('00000000-0000-4000-a000-000000000003')) = 0, 'dealer2 cannot read dealer balance';
end $$;

-- 4. Agent: queue without prices, fills 6 lines, cannot read orders or funds.
select pg_temp.act_as(:agent);
do $$ begin
  assert (select count(*) from public.orders) = 0, 'agent cannot read the orders table (prices)';
  assert (select count(*) from public.staff_queue()) = 1, 'agent sees the queued order';
end $$;
select * from public.fill_lines((select order_id from t_order), '[
  {"phone":"3125550101","account_number":"A1","pin":"1111"},
  {"phone":"3125550102","account_number":"A2","pin":"2222"},
  {"phone":"3125550103","account_number":"A3","pin":"3333"},
  {"phone":"3125550104","account_number":"A4","pin":"4444"},
  {"phone":"3125550105","account_number":"A5","pin":"5555"},
  {"phone":"3125550106","account_number":"A6","pin":"6666"}]');
do $$ begin
  assert (select delivered_count from public.staff_queue()) = 6, '6 delivered';
end $$;
select pg_temp.expect_error($$select public.add_funds('00000000-0000-4000-a000-000000000003', 100, 'x')$$, 'not_allowed');
-- Too many lines and duplicates are refused.
select pg_temp.expect_error(format($$select * from public.fill_lines(%L, '[{"phone":"3125550101","account_number":"B","pin":"1"}]')$$, (select order_id from t_order)), 'duplicate_number');
-- Agent cannot refund a delivered line.
select pg_temp.expect_error(format($$select * from public.refund_lines(%L, (select array_agg(id) from public.order_lines where status = 'delivered' limit 1), 'no')$$, (select order_id from t_order)), 'not_allowed');
-- Agent refunds the 4 waiting lines (area code not available): 48.00 back, partly completed.
select * from public.refund_lines((select order_id from t_order), null, 'Area code not available');
select pg_temp.act_as(:dealer);
do $$ begin
  assert (select public.dealer_balance(auth.uid())) = 42800, 'balance after refund should be 428.00';
  assert (select status from public.orders) = 'partly_completed', 'order is partly completed';
  assert (select count(*) from public.order_lines where status = 'refunded') = 4, '4 refunded lines';
  assert (select balance_after_cents from public.wallet_entries order by id desc limit 1) = 42800, 'ledger shows balance after';
end $$;

-- 5. The owner needs the second factor.
select pg_temp.act_as(:owner, 'aal1');
select pg_temp.expect_error($$select public.add_funds('00000000-0000-4000-a000-000000000003', 1000, 'Wire 1')$$, 'not_allowed');
do $$ begin
  assert (select count(*) from public.orders) = 0, 'owner without code sees no orders';
end $$;
select pg_temp.act_as(:owner, 'aal2');
select public.add_funds(:dealer, 1000, 'Wire 1', null);
select pg_temp.expect_error($$select public.remove_funds('00000000-0000-4000-a000-000000000003', 99999999, 'Mistake')$$, 'more_than_balance');
select pg_temp.expect_error($$select public.remove_funds('00000000-0000-4000-a000-000000000003', 100, '')$$, 'reason_required');
-- Owner refunds one delivered number that did not work.
select * from public.refund_lines((select order_id from t_order), (select array_agg(id) from (select id from public.order_lines where status = 'delivered' order by position limit 1) x), 'Number did not port');
do $$ begin
  assert (select public.dealer_balance('00000000-0000-4000-a000-000000000003')) = 42800 + 1000 + 1200, 'funds and refund added';
  assert (select delivered_count from public.orders) = 5, '5 delivered after refunding one';
end $$;

-- 6. The ledger cannot be edited, even by the owner.
reset role;
select pg_temp.expect_error($$update public.wallet_ledger set amount_cents = 1$$, 'wallet_ledger is append-only');

-- 7. Visitors read public carriers and contact details, never internal prices.
select pg_temp.act_as_anon();
do $$ begin
  assert (select count(*) from public.public_carriers) = 4, 'four active carriers are public';
  assert (select count(*) from public.public_settings) = 1, 'contact details are public';
end $$;
select pg_temp.expect_error($$select default_price_cents from public.carriers$$, 'permission denied');

reset role;
rollback;
\echo 'db tests: all passed'
