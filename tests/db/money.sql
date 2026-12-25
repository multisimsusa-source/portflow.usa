-- Money and access checks against the seeded local database. Runs in one transaction and
-- rolls back. Run with: bun run test:db
\set ON_ERROR_STOP on
begin;

-- Start from the seed's state even when the shared local database holds orders from manual
-- testing: inside this transaction, every order and every ledger row but the seed's opening
-- balance is removed, and carriers are put back as the seed has them. All of it is rolled back
-- at the end. (The append-only trigger is off only for this cleanup; wallet_ledger stays locked
-- for writes by others until the rollback, a few seconds.)
alter table public.wallet_ledger disable trigger wallet_ledger_no_update;
delete from public.refunded_line_credentials;
delete from public.order_lines;
delete from public.wallet_ledger
 where not (dealer_id = '00000000-0000-4000-a000-000000000003' and kind = 'funds_added' and reference = 'Wire 7781' and amount_cents = 50000);
delete from public.orders;
alter table public.wallet_ledger enable trigger wallet_ledger_no_update;
update public.carriers set active = slug in ('t-mobile', 'verizon', 'att', 'boost-mobile'), fulfilment = 'manual', pin_min_length = 4, pin_max_length = 8;
update public.carriers c set default_price_cents = v.cents
  from (values ('t-mobile', 1300), ('verizon', 1400), ('att', 1450), ('boost-mobile', 1200), ('metro', 1250)) as v(slug, cents)
 where c.slug = v.slug;
delete from public.dealer_prices;
insert into public.dealer_prices (dealer_id, carrier_id, price_cents)
select '00000000-0000-4000-a000-000000000003', id, 1200 from public.carriers where slug = 't-mobile';
update public.settings set max_order_quantity = 1000;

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

-- New functions are not executable by PUBLIC (see 20261223000003_hardening.sql): the
-- test helpers run as the signed-in roles, so they are granted explicitly.
grant execute on function pg_temp.act_as(uuid, text), pg_temp.act_as_anon(), pg_temp.expect_error(text, text) to public;

-- Seeded ids
\set owner '''00000000-0000-4000-a000-000000000001'''
\set agent '''00000000-0000-4000-a000-000000000002'''
\set dealer '''00000000-0000-4000-a000-000000000003'''
\set dealer2 '''00000000-0000-4000-a000-000000000004'''

-- 1. Dealer orders 10 T-Mobile at their special price (12.00): 120.00 leaves 380.00.
select pg_temp.act_as(:dealer);
create temp table t_order on commit drop as
  select * from public.place_order('11111111-1111-4111-a111-111111111111', (select id from public.dealer_carriers() where slug = 't-mobile'), '60601', '312', 10, 1200);
grant select on t_order to authenticated, anon;
-- The same request again (a double click) returns the same order and charges nothing more.
do $$ begin
  assert (select repeated from public.place_order('11111111-1111-4111-a111-111111111111', (select id from public.dealer_carriers() where slug = 't-mobile'), '60601', '312', 10)), 'repeat is recognised';
  assert (select count(*) from public.orders) = 1, 'one order only';
end $$;
-- The same request id with other details is refused, not treated as a repeat.
select pg_temp.expect_error($$select * from public.place_order('11111111-1111-4111-a111-111111111111', (select id from public.dealer_carriers() where slug = 't-mobile'), '60601', '312', 11)$$, 'request_reused');
select pg_temp.expect_error($$select * from public.place_order('11111111-1111-4111-a111-111111111111', (select id from public.dealer_carriers() where slug = 't-mobile'), '60602', '312', 10)$$, 'request_reused');
-- The order is placed only at the price the dealer saw: a stale price is refused with the new
-- one and charges nothing (the balance check below still reads 380.00). A repeat of the placed
-- request is still a repeat, whatever price it carries.
select pg_temp.expect_error($$select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 't-mobile'), '60601', '312', 1, 1500)$$, 'price_changed:1200');
do $$ begin
  assert (select repeated from public.place_order('11111111-1111-4111-a111-111111111111', (select id from public.dealer_carriers() where slug = 't-mobile'), '60601', '312', 10, 1500)), 'repeat with a stale price is still a repeat';
  assert (select count(*) from public.orders) = 1, 'still one order only';
end $$;
do $$ begin
  assert (select public.dealer_balance(auth.uid())) = 38000, 'balance after order should be 380.00';
  assert (select count(*) from public.order_lines where status = 'waiting') = 10, '10 waiting lines';
  assert (select queued_at is not null from public.orders where id = (select order_id from t_order)), 'manual order is queued';
  assert (select unit_price_cents from public.orders where id = (select order_id from t_order)) = 1200, 'dealer special price used';
end $$;

-- 2. Overspending is refused.
select pg_temp.expect_error($$select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 'verizon'), '60601', '312', 100)$$, 'insufficient_funds');
select pg_temp.expect_error($$select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 'verizon'), '6060', '312', 1)$$, 'invalid_zip');
-- Digits are ASCII digits: Arabic-Indic or full-width digits are not a zip or area code.
select pg_temp.expect_error($$select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 'verizon'), '٦٠٦٠١', '312', 1)$$, 'invalid_zip');
select pg_temp.expect_error($$select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 'verizon'), '60601', '３１２', 1)$$, 'invalid_area_code');
-- One order holds at most 1,000 numbers (the API returns at most 1,000 rows at a time); the
-- error names the limit. 1,000 itself passes the limit and stops at the balance.
select pg_temp.expect_error($$select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 'verizon'), '60601', '312', 1001)$$, 'quantity_over_limit:1000');
select pg_temp.expect_error($$select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 'verizon'), '60601', '312', 100001)$$, 'quantity_over_limit:1000');
select pg_temp.expect_error($$select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 'verizon'), '60601', '312', 1000)$$, 'insufficient_funds');
-- Switched-off carrier (Metro) cannot be ordered.
reset role;
select pg_temp.act_as(:dealer);
select pg_temp.expect_error($$select * from public.place_order(gen_random_uuid(), (select id from public.carriers where slug = 'metro'), '60601', '312', 1)$$, 'carrier_unavailable');

-- 3. Another dealer sees nothing of it.
select pg_temp.act_as(:dealer2);
do $$ begin
  assert (select count(*) from public.orders) = 0, 'dealer2 sees no orders';
  assert (select count(*) from public.order_lines) = 0, 'dealer2 sees no lines';
  assert (select count(*) from public.wallet_ledger) = 0, 'dealer2 sees no ledger';
  assert (select public.dealer_balance('00000000-0000-4000-a000-000000000003')) = 0, 'dealer2 cannot read dealer balance';
  -- order_in_queue answers staff only: a dealer learns nothing about another dealer's order.
  assert not (select public.order_in_queue((select order_id from t_order))), 'order_in_queue is false for a dealer';
end $$;

-- 4. Agent: queue without prices, fills in two batches (6, then 2), cannot read orders or funds.
select pg_temp.act_as(:agent);
do $$ begin
  assert (select count(*) from public.orders) = 0, 'agent cannot read the orders table (prices)';
  assert (select count(*) from public.staff_queue()) = 1, 'agent sees the queued order';
  assert (select pin_min_length = 4 and pin_max_length = 8 from public.staff_order((select order_number from t_order))), 'fill screen gets the PIN length';
  assert (select count(*) from public.order_lines) = 10, 'agent sees the lines of the queued order';
  assert (select public.order_in_queue((select order_id from t_order))), 'order_in_queue answers staff';
end $$;
-- A PIN in non-ASCII digits is refused.
select pg_temp.expect_error(format($$select * from public.fill_lines(%L, '[{"phone":"3125550190","account_number":"A","pin":"١٢٣٤"}]')$$, (select order_id from t_order)), 'invalid_pin:1');
-- An account number that would run as a spreadsheet formula is refused by the table.
select pg_temp.expect_error(format($$select * from public.fill_lines(%L, '[{"phone":"3125550190","account_number":"=HYPERLINK(1)","pin":"1234"}]')$$, (select order_id from t_order)), 'new row for relation "order_lines" violates check constraint');
-- A PIN outside the carrier's length is refused and names the line; nothing is saved.
select pg_temp.expect_error(format($$select * from public.fill_lines(%L, '[{"phone":"3125550190","account_number":"A","pin":"1234"},{"phone":"3125550191","account_number":"B","pin":"12"}]')$$, (select order_id from t_order)), 'invalid_pin:2');
select * from public.fill_lines((select order_id from t_order), '[
  {"phone":"3125550101","account_number":"A1","pin":"1111"},
  {"phone":"3125550102","account_number":"A2","pin":"2222"},
  {"phone":"3125550103","account_number":"A3","pin":"3333"},
  {"phone":"3125550104","account_number":"A4","pin":"4444"},
  {"phone":"3125550105","account_number":"A5","pin":"5555"},
  {"phone":"3125550106","account_number":"A6","pin":"6666"}]');
do $$ begin
  assert (select delivered_count from public.staff_queue()) = 6, '6 delivered';
  assert (select status from public.staff_order((select order_number from t_order))) = 'processing', 'partly filled order stays processing';
  assert (select count(*) from public.staff_queue()) = 1, 'partly filled order stays in the queue';
end $$;
select pg_temp.expect_error($$select public.add_funds(gen_random_uuid(), '00000000-0000-4000-a000-000000000003', 100, 'x')$$, 'not_allowed');
-- Too many lines and duplicates are refused.
select pg_temp.expect_error(format($$select * from public.fill_lines(%L, '[{"phone":"3125550101","account_number":"B","pin":"1234"}]')$$, (select order_id from t_order)), 'duplicate_number');
select pg_temp.expect_error(format($$select * from public.fill_lines(%L, (select jsonb_agg(jsonb_build_object('phone', '31255502' || lpad(g::text, 2, '0'), 'account_number', 'X', 'pin', '1234')) from generate_series(10, 14) g))$$, (select order_id from t_order)), 'too_many_lines');
-- Second batch: 2 more.
select * from public.fill_lines((select order_id from t_order), '[
  {"phone":"3125550107","account_number":"A7","pin":"7777"},
  {"phone":"3125550108","account_number":"A8","pin":"8888"}]');
do $$ begin
  assert (select delivered_count from public.staff_order((select order_number from t_order))) = 8, '8 delivered after the second batch';
  assert (select array_agg(position order by position) from public.order_lines where order_id = (select order_id from t_order) and status = 'delivered') = array[1,2,3,4,5,6,7,8], 'lines fill in position order';
end $$;
-- Agent cannot refund a delivered line.
select pg_temp.expect_error(format($$select * from public.refund_lines(%L, 'no', '{}', (select array_agg(id) from public.order_lines where status = 'delivered' limit 1))$$, (select order_id from t_order)), 'not_allowed');
-- Marking more lines unavailable than are waiting refunds nothing and says how many wait.
select pg_temp.expect_error(format($$select * from public.refund_waiting(%L, 3, 'Not available')$$, (select order_id from t_order)), 'too_few_waiting:2');
-- Agent marks the 2 waiting lines unavailable (a count, as the queue screen does): 24.00 back.
select * from public.refund_waiting((select order_id from t_order), 2, 'Not available in this area code');
do $$ begin
  assert (select count(*) from public.staff_queue()) = 0, 'settled order leaves the queue';
  -- Once settled, the agent can no longer read its lines (PINs) or open it.
  assert (select count(*) from public.order_lines where order_id = (select order_id from t_order)) = 0, 'agent cannot read lines of a settled order';
  assert (select count(*) from public.staff_order((select order_number from t_order))) = 0, 'agent cannot open a settled order';
end $$;
select pg_temp.act_as(:dealer);
do $$ begin
  assert (select public.dealer_balance(auth.uid())) = 40400, 'balance after refund should be 404.00';
  assert (select status from public.orders) = 'partly_completed', 'order is partly completed';
  assert (select count(*) from public.order_lines where status = 'refunded') = 2, '2 refunded lines';
  assert (select refund_reason from public.order_lines where status = 'refunded' limit 1) = 'Not available in this area code', 'dealer sees the reason';
  assert (select balance_after_cents from public.wallet_entries order by id desc limit 1) = 40400, 'ledger shows balance after';
end $$;
-- Nothing more can be filled once the order is settled.
select pg_temp.act_as(:agent);
select pg_temp.expect_error(format($$select * from public.fill_lines(%L, '[{"phone":"3125550199","account_number":"Z","pin":"1234"}]')$$, (select order_id from t_order)), 'order_not_open');

-- 5. The owner needs the second factor.
select pg_temp.act_as(:owner, 'aal1');
select pg_temp.expect_error($$select public.add_funds(gen_random_uuid(), '00000000-0000-4000-a000-000000000003', 1000, 'Wire 1')$$, 'not_allowed');
do $$ begin
  assert (select count(*) from public.orders) = 0, 'owner without code sees no orders';
end $$;
select pg_temp.act_as(:owner, 'aal2');
do $$ begin
  assert (select count(*) from public.order_lines where order_id = (select order_id from t_order)) = 10, 'owner reads every line of a settled order';
  assert (select count(*) from public.staff_order((select order_number from t_order))) = 1, 'owner opens a settled order';
end $$;
select * from public.add_funds('22222222-2222-4222-a222-222222222222', :dealer, 1000, 'Wire 1', null);
-- The same form sent again adds nothing; reused with another amount it is refused.
do $$ begin
  assert (select repeated from public.add_funds('22222222-2222-4222-a222-222222222222', '00000000-0000-4000-a000-000000000003', 1000, 'Wire 1', null)), 'repeat is recognised';
  assert (select count(*) from public.wallet_ledger where request_id = '22222222-2222-4222-a222-222222222222') = 1, 'funds added once';
end $$;
select pg_temp.expect_error($$select public.add_funds('22222222-2222-4222-a222-222222222222', '00000000-0000-4000-a000-000000000003', 2000, 'Wire 1')$$, 'request_reused');
select pg_temp.expect_error($$select public.remove_funds('22222222-2222-4222-a222-222222222222', '00000000-0000-4000-a000-000000000003', 1000, 'Mistake')$$, 'request_reused');
select pg_temp.expect_error($$select public.add_funds(null, '00000000-0000-4000-a000-000000000003', 1000, 'Wire 1')$$, 'missing_request_id');
select pg_temp.expect_error($$select public.remove_funds(gen_random_uuid(), '00000000-0000-4000-a000-000000000003', 99999999, 'Mistake')$$, 'more_than_balance');
select pg_temp.expect_error($$select public.remove_funds(gen_random_uuid(), '00000000-0000-4000-a000-000000000003', 100, '')$$, 'reason_required');
-- Remove funds once per submission too.
select * from public.remove_funds('33333333-3333-4333-a333-333333333333', :dealer, 500, 'Correction', null);
select * from public.remove_funds('33333333-3333-4333-a333-333333333333', :dealer, 500, 'Correction', null);
select * from public.add_funds(gen_random_uuid(), :dealer, 500, 'Correction back', null);
-- Owner refunds one delivered number that did not work.
create temp table t_complaint on commit drop as
  select id from public.order_lines where order_id = (select order_id from t_order) and status = 'delivered' order by position limit 1;
grant select on t_complaint to authenticated;
select * from public.refund_lines((select order_id from t_order), 'Number did not port', '{}', (select array_agg(id) from t_complaint));
do $$ begin
  assert (select public.dealer_balance('00000000-0000-4000-a000-000000000003')) = 40400 + 1000 + 1200, 'funds and refund added';
  assert (select delivered_count from public.orders) = 7, '7 delivered after refunding one';
  -- The owner keeps the refunded line's account number and PIN.
  assert (select account_number = 'A1' and pin = '1111' from public.refunded_line_credentials where line_id = (select id from t_complaint)), 'owner keeps refunded credentials';
end $$;
-- The dealer no longer reads them (they could still port the number they were refunded for).
select pg_temp.act_as(:dealer);
do $$ begin
  assert (select status = 'refunded' and phone = '3125550101' and account_number is null and pin is null
            from public.order_lines where id = (select id from t_complaint)), 'refunded line hides account number and PIN from the dealer';
  assert (select count(*) from public.refunded_line_credentials) = 0, 'dealer cannot read kept credentials';
end $$;
select pg_temp.act_as(:agent);
do $$ begin
  assert (select count(*) from public.refunded_line_credentials) = 0, 'agent cannot read kept credentials';
end $$;
select pg_temp.act_as(:owner, 'aal2');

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
-- Visitors cannot run any function, not even the harmless ones.
select pg_temp.expect_error($$select public.is_admin()$$, 'permission denied');
select pg_temp.expect_error($$select public.dealer_balance('00000000-0000-4000-a000-000000000003')$$, 'permission denied');
select pg_temp.expect_error($$select * from public.staff_queue()$$, 'permission denied');

-- 8. Automatic carrier: the supplier answers part, the timeout moves the rest to the queue.
reset role;
update public.carriers set fulfilment = 'automatic' where slug = 'verizon';
select pg_temp.act_as(:dealer);
create temp table t_auto on commit drop as
  select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 'verizon'), '60601', '312', 3);
grant select on t_auto to authenticated, anon, service_role;
reset role;
do $$ begin
  assert (select queued_at is null and supplier_deadline_at is not null from public.orders where id = (select order_id from t_auto)), 'automatic order waits for its supplier';
end $$;
-- The agent cannot see it yet, nor run the timeout sweep.
select pg_temp.act_as(:agent);
do $$ begin
  assert (select count(*) from public.staff_queue()) = 0, 'supplier order is not in the queue';
end $$;
-- Nor act on it by id: no fill, no refund, no move to the queue while the supplier has it.
select pg_temp.expect_error(format($$select * from public.fill_lines(%L, '[{"phone":"3125550399","account_number":"Q","pin":"1234"}]')$$, (select order_id from t_auto)), 'order_not_open');
select pg_temp.expect_error(format($$select * from public.refund_waiting(%L, 1, 'Not available')$$, (select order_id from t_auto)), 'order_not_open');
-- (The agent cannot read its lines either, so any line id stands in.)
select pg_temp.expect_error(format($$select * from public.refund_lines(%L, 'Not available', array[1::bigint])$$, (select order_id from t_auto)), 'order_not_open');
select pg_temp.expect_error(format($$select public.move_to_queue(%L)$$, (select order_id from t_auto)), 'not_allowed');
select pg_temp.expect_error($$select public.queue_overdue_orders()$$, 'permission denied');
-- The supplier (server, service role) delivers 1 of 3.
reset role;
select set_config('role', 'service_role', true), set_config('request.jwt.claims', '{"role":"service_role"}', true);
select * from public.fill_lines((select order_id from t_auto), '[{"phone":"3125550301","account_number":"S1","pin":"4321"}]');
reset role;
-- Nothing overdue yet; after the deadline passes the sweep queues it once.
do $$ begin
  assert (select count(*) from public.queue_overdue_orders()) = 0, 'not overdue yet';
end $$;
update public.orders set supplier_deadline_at = now() - interval '1 minute' where id = (select order_id from t_auto);
do $$ begin
  assert (select array_agg(x) from public.queue_overdue_orders() x) = array[(select order_id from t_auto)], 'overdue order moved';
  assert (select count(*) from public.queue_overdue_orders()) = 0, 'moved only once';
end $$;
select pg_temp.act_as(:agent);
do $$ begin
  assert (select quantity - delivered_count from public.staff_queue()) = 2, 'the 2 the supplier missed are in the queue';
end $$;

-- 9. A line filled while someone looked at it is never refunded as "waiting".
select pg_temp.act_as(:dealer);
create temp table t_race on commit drop as
  select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 't-mobile'), '60601', '312', 2);
grant select on t_race to authenticated;
select pg_temp.act_as(:agent);
create temp table t_seen on commit drop as
  select array_agg(id order by position) as ids from public.order_lines where order_id = (select order_id from t_race) and status = 'waiting';
grant select on t_seen to authenticated;
-- Someone else fills line 1 in the meantime.
select * from public.fill_lines((select order_id from t_race), '[{"phone":"3125550401","account_number":"R1","pin":"1234"}]');
-- Marking both unavailable now refunds nothing, for the agent and for the owner alike.
select pg_temp.expect_error(format($$select * from public.refund_lines(%L, 'Not available', %L::bigint[])$$, (select order_id from t_race), (select ids from t_seen)), 'lines_changed');
select pg_temp.act_as(:owner, 'aal2');
select pg_temp.expect_error(format($$select * from public.refund_lines(%L, 'Not available', %L::bigint[])$$, (select order_id from t_race), (select ids from t_seen)), 'lines_changed');
do $$ begin
  assert (select delivered_count || '/' || refunded_count from public.orders where id = (select order_id from t_race)) = '1/0', 'nothing was refunded';
end $$;
-- The line still waiting can be refunded.
select * from public.refund_lines((select order_id from t_race), 'Not available', array[(select ids[2] from t_seen)]);
do $$ begin
  assert (select status from public.orders where id = (select order_id from t_race)) = 'partly_completed', 'race order settled';
end $$;

-- 10. A mixed refund (a delivered complaint and waiting lines) is refused if any picked line
--     changed: a waiting line filled meanwhile is never refunded as a complaint.
select pg_temp.act_as(:dealer);
create temp table t_mixed on commit drop as
  select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 't-mobile'), '60601', '312', 3);
grant select on t_mixed to authenticated;
select pg_temp.act_as(:agent);
select * from public.fill_lines((select order_id from t_mixed), '[{"phone":"3125550501","account_number":"M1","pin":"1234"}]');
-- The owner picks line 1 (delivered, a complaint) and lines 2 and 3 (waiting).
create temp table t_picked on commit drop as
  select array_agg(id order by position) filter (where status = 'delivered') as delivered,
         array_agg(id order by position) filter (where status = 'waiting') as waiting
    from public.order_lines where order_id = (select order_id from t_mixed);
grant select on t_picked to authenticated;
-- An agent fills line 2 before the owner confirms.
select * from public.fill_lines((select order_id from t_mixed), '[{"phone":"3125550502","account_number":"M2","pin":"1234"}]');
select pg_temp.act_as(:owner, 'aal2');
select pg_temp.expect_error(format($$select * from public.refund_lines(%L, 'Did not work', %L::bigint[], %L::bigint[])$$, (select order_id from t_mixed), (select waiting from t_picked), (select delivered from t_picked)), 'lines_changed');
do $$ begin
  assert (select delivered_count || '/' || refunded_count from public.orders where id = (select order_id from t_mixed)) = '2/0', 'mixed refund refunded nothing';
end $$;
-- Picked again as they are now, it goes through.
select * from public.refund_lines((select order_id from t_mixed), 'Did not work',
  array[(select waiting[2] from t_picked)], array[(select delivered[1] from t_picked), (select waiting[1] from t_picked)]);
do $$ begin
  assert (select status from public.orders where id = (select order_id from t_mixed)) = 'refunded', 'all three refunded';
  assert (select count(*) from public.refunded_line_credentials where order_id = (select order_id from t_mixed)) = 2, 'both delivered lines kept for the owner';
end $$;

-- 11. A $0 price places the order without a payment row (the ledger holds only movements).
reset role;
insert into public.dealer_prices (dealer_id, carrier_id, price_cents)
select '00000000-0000-4000-a000-000000000004', id, 0 from public.carriers where slug = 'boost-mobile';
select pg_temp.act_as(:dealer2);
create temp table t_free on commit drop as
  select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 'boost-mobile'), '60601', '312', 2);
do $$ begin
  assert (select total_cents from public.orders where id = (select order_id from t_free)) = 0, 'free order placed';
  assert (select count(*) from public.wallet_ledger) = 0, 'no ledger row for a free order';
  assert (select public.dealer_balance(auth.uid())) = 0, 'balance unchanged';
end $$;

-- 12. The owner's limit per order is at most 1,000.
select pg_temp.act_as(:owner, 'aal2');
select pg_temp.expect_error($$update public.settings set max_order_quantity = 1001$$, 'new row for relation "settings" violates check constraint');
update public.settings set max_order_quantity = 5;
select pg_temp.act_as(:dealer2);
select pg_temp.expect_error($$select * from public.place_order(gen_random_uuid(), (select id from public.dealer_carriers() where slug = 'boost-mobile'), '60601', '312', 6)$$, 'quantity_over_limit:5');

-- 13. Dashboard and month figures are summed in the database.
select pg_temp.act_as(:owner, 'aal2');
do $$ begin
  assert (select orders_today from public.admin_totals()) = 5, 'five orders today';
  assert (select count(*) from public.admin_daily_orders(14)) = 14, 'fourteen days, empty ones included';
  assert (select sum(orders) from public.admin_daily_orders(14)) = 5, 'chart counts every order';
end $$;
select pg_temp.act_as(:dealer);
select pg_temp.expect_error($$select * from public.admin_totals()$$, 'not_allowed');
do $$ begin
  assert (select charged_cents from public.dealer_month()) = 12000 + 1400 * 3 + 1200 * 2 + 1200 * 3, 'dealer month charged';
  assert (select sum(orders) from public.order_status_counts()) = 4, 'status counts see the dealer''s own orders';
end $$;

reset role;
rollback;
\echo 'db tests: all passed'
