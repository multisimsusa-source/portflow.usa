# PortFlow USA

Port numbers by area code for US wireless dealers. One Next.js app holds three surfaces:

- **Website** (`app/(site)`): carriers and display prices, how it works, FAQ, about, contact, dealer access requests, legal pages. Nobody pays on the website.
- **Dealer portal** (`app/portal`): place an order (carrier, zip, area code, quantity), watch lines arrive live, copy or export them, order history, wallet, account.
- **Owner console** (`app/admin`): dealers and their prices, funds, carriers, all orders, refunds, agents, settings, and the fulfilment queue that agents and the owner fill.

Product context is in `PRODUCT.md`, the plan and phases in `docs/PLAN.md`, the design system in `DESIGN.md` and live at `/admin/design`.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, the Astryx design system (`@astryxdesign/core`) with the Portflow theme in `src/themes/portflow/`, Supabase (Postgres, Auth, Realtime, Storage), Resend for email. Bun is the package manager and script runner.

## Run it locally

Needs Bun, Docker and the Supabase CLI.

```bash
bun install
supabase start                 # local Supabase on ports 55420 to 55429
cp .env.example .env.local     # then fill the keys from `supabase status`
bun run db:reset               # migrations + seed data
bun run dev                    # http://localhost:3000
```

Seed accounts (local only, password `portflow-local-1`):

| Email | Role |
|---|---|
| owner@portflow.test | admin (sets up two-step sign-in on first sign-in) |
| agent@portflow.test | agent (fulfilment queue only) |
| dealer@portflow.test | dealer with funds |
| dealer2@portflow.test | dealer without funds |

Without `RESEND_API_KEY`, emails are printed to the server console instead of sent.

## Checks

```bash
bun run typecheck
bun run lint          # ESLint plus scripts/check-design.mjs (design rules)
bun run test          # unit tests
bun run test:db       # money and fulfilment SQL tests against the local database
bun run build
bunx astryx doctor --built .
```

## How money and orders stay safe

- Balances are never stored: a dealer's balance is the sum of `wallet_ledger`, which is append-only.
- Orders, fills, refunds and funds change only through `security definer` SQL functions. Every table has row level security; dealers only ever see their own rows.
- An order is created once: the order form sends a one-time request id, so a double click or a resent request returns the same order and charges once.
- Every PIN is checked against the carrier's PIN length before it is saved, whichever path it comes from.
- Admin-only functions require the two-step sign-in (`aal2`) inside Postgres, not just in the UI.
- Account numbers and PINs never appear in emails, logs or URLs.

## Deploy (client accounts)

1. **Supabase**: the live project is **Port-flow** (`awfxuxiayrgftnyzcegx`, ap-northeast-2), already linked from this repo and with every migration pushed (24 Dec 2026). After a new migration: `supabase db push --linked`. Do not run the seed in production. Create the owner account in Supabase Auth and set its `role` to `admin` in `profiles`.
   - Production values live in `.env.production.local` (git-ignored) on the dev machine; the public ones are also listed in `.env.example`. Fetch the secret key with `supabase projects api-keys --project-ref awfxuxiayrgftnyzcegx --reveal` (without `--reveal` the CLI prints it masked).
2. **Vercel**: import the GitHub repository. Set the environment variables from `.env.example`:
   - `NEXT_PUBLIC_SITE_URL=https://portflowusa.com`
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` from the Supabase project
   - `RESEND_API_KEY`, `EMAIL_FROM` (a verified sender on portflowusa.com)
   - `CRON_SECRET`, any long random string; Vercel Cron sends it to the supplier timeout job (`vercel.json`). The job is a backup: supplier timeouts are already handled when an order is placed. Vercel's free Hobby plan only allows a daily cron, so `vercel.json` runs it daily; on the Pro plan change the schedule to `*/5 * * * *`.
3. **Resend**: add the portflowusa.com domain and the DNS records Resend lists.
4. **Domain**: in GoDaddy DNS for portflowusa.com, point the apex and `www` at Vercel as the Vercel domain screen instructs.
5. **Supabase Auth**: set the Site URL to `https://portflowusa.com` and add `https://portflowusa.com/**` to the redirect URLs, so invite and password reset links work.
6. Sign in as the owner, set up the two-step code, then fill in Settings (WhatsApp number, contact email), carriers and prices.
7. Add the site to Google Search Console and submit `https://portflowusa.com/sitemap.xml`.

## Still to come from the client

Carrier list with validity days, line types and PIN lengths; the supplier API documentation (Automatic carriers fall back to the queue until an adapter exists in `lib/suppliers/`); the WhatsApp number and contact email; a vector original of the logo.
