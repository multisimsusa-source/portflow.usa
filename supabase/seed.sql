-- Local development data only. Never run against production.
-- Sign in with any of these; password for all: portflow-local-1
--   owner@portflow.test   admin (two-step sign-in is set up on first sign-in)
--   agent@portflow.test   agent
--   dealer@portflow.test  dealer "Northside Wireless" with funds
--   dealer2@portflow.test dealer "Bay Street Mobile", no funds

-- Guard: stop here unless this is the local Supabase stack. The local database is set up with
-- the CLI's well-known demo JWT secret; a hosted project never has it. Anywhere else this
-- raises, so the seed (with its published password and admin account) cannot be loaded into
-- production by `db reset --linked` or `db push --include-seed`.
do $$
begin
  if coalesce(current_setting('app.settings.jwt_secret', true), '') <> 'super-secret-jwt-token-with-at-least-32-characters-long' then
    raise exception 'seed.sql is for the local Supabase stack only; refusing to run here';
  end if;
end $$;

do $$
declare
  v_users jsonb := '[
    {"id": "00000000-0000-4000-a000-000000000001", "email": "owner@portflow.test", "role": "admin", "name": "Portflow owner"},
    {"id": "00000000-0000-4000-a000-000000000002", "email": "agent@portflow.test", "role": "agent", "name": "Night agent"},
    {"id": "00000000-0000-4000-a000-000000000003", "email": "dealer@portflow.test", "role": "dealer", "name": "Marisol Ortega"},
    {"id": "00000000-0000-4000-a000-000000000004", "email": "dealer2@portflow.test", "role": "dealer", "name": "Kwame Asante"}
  ]';
  u jsonb;
begin
  for u in select * from jsonb_array_elements(v_users) loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', (u->>'id')::uuid, 'authenticated', 'authenticated', u->>'email',
      extensions.crypt('portflow-local-1', extensions.gen_salt('bf')), now(),
      '{"provider": "email", "providers": ["email"]}', '{}', now(), now(), '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), (u->>'id')::uuid, u->>'id',
            jsonb_build_object('sub', u->>'id', 'email', u->>'email', 'email_verified', true), 'email', now(), now(), now());
    insert into public.profiles (id, role, full_name, email)
    values ((u->>'id')::uuid, (u->>'role')::public.user_role, u->>'name', u->>'email');
  end loop;
end $$;

insert into public.dealers (profile_id, business_name, phone) values
  ('00000000-0000-4000-a000-000000000003', 'Northside Wireless', '+1 312 555 0182'),
  ('00000000-0000-4000-a000-000000000004', 'Bay Street Mobile', '+1 415 555 0129');

-- Demo carriers. Prices follow the scope document's examples; the client sets real ones.
insert into public.carriers (slug, name, line_type, validity_days, delivery_time, default_price_cents, display_price_cents, fulfilment, active, sort) values
  ('t-mobile', 'T-Mobile', 'Postpaid mobile line', 5, 'Usually within minutes', 1300, 1300, 'manual', true, 1),
  ('verizon', 'Verizon', 'Postpaid mobile line', 5, 'Usually within minutes', 1400, 1400, 'manual', true, 2),
  ('att', 'AT&T', 'Postpaid mobile line', 5, 'Usually within an hour', 1450, 1450, 'manual', true, 3),
  ('boost-mobile', 'Boost Mobile', 'Prepaid mobile line', 7, 'Usually within minutes', 1200, 1200, 'manual', true, 4),
  ('metro', 'Metro by T-Mobile', 'Prepaid mobile line', 7, 'Usually within minutes', 1250, 1250, 'manual', false, 5);

insert into public.dealer_prices (dealer_id, carrier_id, price_cents)
select '00000000-0000-4000-a000-000000000003', id, 1200 from public.carriers where slug = 't-mobile';

insert into public.wallet_ledger (dealer_id, kind, amount_cents, reference, note, created_by) values
  ('00000000-0000-4000-a000-000000000003', 'funds_added', 50000, 'Wire 7781', 'Opening balance', '00000000-0000-4000-a000-000000000001');

update public.settings set whatsapp_number = '+1 555 0100', contact_email = 'hello@portflow.test';
