@AGENTS.md

# Portflow USA project rules

Scope: the client-confirmed scope document (outside the repo, `../brief/`). Plan and phases: `docs/PLAN.md`. Product truth: `PRODUCT.md`. Direction contract: `.impeccable/surfaces/app-page-tsx.md`. Design system: `DESIGN.md` (written from the build) and the live reference at `/admin/design`. Not in the scope means not in version one: flag it, don't build it.

## UI

- Build only from tokens in `app/globals.css`, primitives in `components/ui/` and patterns in `components/patterns/`. Missing something: add it to the system and `/admin/design` in the same change.
- No literal or palette colours, gradients, heavy shadows, em or en dashes, emoji, or hand-set control heights in screens. `bun run lint` runs `scripts/check-design.mjs`.
- Tangerine (`live`) means waiting / processing / arriving and nothing else. Map hues (`map-1..5`) are for map tiles and carrier identity, never controls.
- Phone numbers, account numbers, PINs, prices and order numbers use `font-mono tabular-nums`.
- Mobile first: check 375px, then desktop, in light and dark.
- No invented statistics, reviews or delivery claims. Demo data must read as demo.

## Engineering

- Bun only (`bun install`, `bun run`, `bunx`). Next.js 16 App Router without Cache Components; read `node_modules/next/dist/docs/` before using an API you are unsure of.
- Money and fulfilment change only through `security definer` SQL functions; balances are sums of `wallet_ledger`, never stored. RLS on every table. Admin-only functions require `aal2`.
- Server Actions validate with Zod and call `requireRole()` before any RPC. `proxy.ts` only refreshes sessions and does optimistic redirects.
- Account numbers and PINs never leave the portal: not in emails, logs or URLs.
- Schema changes are new files in `supabase/migrations/`; regenerate `lib/database.types.ts` after each.
- Commits as `aamir <aamirdeveloper07@gmail.com>`, no co-author lines; push to `main` after `bun run typecheck && bun run lint && bun run build` pass.
