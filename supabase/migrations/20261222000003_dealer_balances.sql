-- Balance per dealer for the owner's lists. security_invoker keeps wallet_ledger's RLS:
-- the owner sees every dealer, a dealer sees only their own row.
create view public.dealer_balances
with (security_invoker = true)
as
  select dealer_id,
         coalesce(sum(case when kind in ('funds_added', 'refund') then amount_cents else -amount_cents end), 0)::bigint as balance_cents
    from public.wallet_ledger
   group by dealer_id;

revoke all on public.dealer_balances from anon;
grant select on public.dealer_balances to authenticated;
