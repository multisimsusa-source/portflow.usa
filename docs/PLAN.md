# Portflow USA: implementation plan

Source of truth for scope: the client-confirmed scope document (Draft 2, 21 December 2026), kept outside the repo in `../brief/`. Product truth: `PRODUCT.md`. Research and design direction: `docs/RESEARCH.md`. If something is not in the scope, it is not in version one: flag it, don't build it.

## 1. Overview and objectives

Portflow USA sells port numbers (phone number + account number + PIN) to approved US dealers, in bulk. Three surfaces in one Next.js app on one Supabase project:

1. **Public website**: information and Google ranking. Nothing is sold. Leads go to a contact form, WhatsApp, or a Request access form.
2. **Dealer portal**: prepaid wallet, bulk ordering by carrier + zip + area code, numbers appear live, copy and export.
3. **Admin portal**: owner (two-step sign-in) manages dealers, funds, prices, carriers, orders; agents fill orders by hand from a queue.

Objectives, in order: speed of delivery, money that always adds up, nothing stuck unseen, a site that ranks.

## 2. Functional requirements

| Area | Requirement | Scope ref |
|---|---|---|
| Roles | visitor, dealer, agent, admin; dealers see only their own data (RLS) | 3, 6.8 |
| Site | Home, carrier pages (auto per carrier), How it works, FAQ, About, Contact, Request access, Terms, Privacy, Refund policy; Portal login on every page | 4.2 |
| Site | Display price per carrier, edited in admin; no checkout anywhere | 4.3, Q5 |
| Site | Titles, descriptions, sitemap, fast on phones; Search Console is a launch task | 4.5 |
| Access | Request access form; admin approves (creates dealer) or declines; admin can also create a dealer directly; dealer gets a set-password email | 5.1, 6.1 |
| Order | One carrier, one zip, one area code, quantity 1 and up (optional max in settings); shows unit price, total, balance now and after | 5.3 |
| Order | Insufficient balance: not placed, message with WhatsApp button | 5.3 |
| Order | Total debited at submit; order Processing; lines Waiting | 5.3, 8 |
| Lines | Columns: phone, account, PIN, zip, area code, carrier, amount, dealer name, status, delivered at, valid until | 5.4 |
| Lines | Appear without refresh; copy one line / a column / the whole order; export XLSX and CSV | 5.4 |
| History | Newest first; search; filter by carrier, status, date; re-export | 5.5 |
| Wallet | Balance and full history (top-ups, orders, refunds) with balance after | 5.6 |
| Account | Details and change password | 5.7 |
| Dealers | Create, edit, reset password, switch off (history kept), open one to see balance, prices, orders, wallet | 6.1 |
| Funds | Add (amount, reference, note); remove with reason; append-only; dealer emailed | 6.2 |
| Carriers | Add, rename, reorder, on/off; logo, line type, validity days, default price, display price, fulfilment (Automatic / By hand); off = gone from site and order form | 6.3 |
| Prices | Per-dealer price per carrier; new orders only | 6.4 |
| Orders | All orders, filters (status, carrier, dealer, date), export | 6.5 |
| Queue | Oldest first; paste lines or upload a spreadsheet; count and format checked, wrong lines pointed out before save; partial fills; mark lines unavailable (refund) | 6.6, 8E |
| Alerts | Admin email per new order, contact message, access request; sound + counter in admin for admin and agents; agents emailed only for by-hand orders | 6.7 |
| Agents | Separate logins; queue only, no prices, funds or dealer accounts | 6.9 |
| Suppliers | Per-carrier Automatic/By hand; automatic sends to supplier, falls back to the queue on error, shortfall or 5-minute timeout (setting) | 7, Q13 |
| Statuses | Order: Processing, Completed, Partly completed, Refunded. Line: Waiting, Delivered, Refunded | 8 |
| Refunds | Unfillable lines refunded to the wallet automatically; admin can refund a delivered number | Q4, Q7 |
| Emails | Dealer: funds added, order completed. Never PINs or account numbers | Q10, 6.8 |

Decisions made where the scope is silent (recorded so they can be changed):

- **Agents may mark waiting lines as unavailable** (which refunds them by rule, Q4). Refunding a *delivered* number is a money decision and stays admin-only.
- **One sign-in page** for all roles; the role decides where you land. Admin additionally passes a TOTP code (Supabase Auth MFA, aal2), and every admin-only database function checks aal2, so the second factor is enforced in Postgres, not just the UI.
- **Carrier card colour** comes from the carrier's position in the list (the map palette cycles), so no extra admin field.
- **Delivery time** on carrier cards is a short admin-edited text per carrier (for example "Usually within minutes"), because by-hand delivery time is the owner's promise, not something the system can measure yet.

## 3. Pages and application structure

```
/                         Home (map hero, carriers, why dealers choose us, how it works, FAQ, contact)
/carriers/[slug]          One page per active carrier
/how-it-works  /faq  /about  /contact  /request-access
/terms  /privacy  /refund-policy
/login  /forgot-password  /set-password            shared auth
/portal                   dealer home (balance, latest orders, New order)
/portal/new               new order
/portal/orders            history     /portal/orders/[number]   order detail (live lines)
/portal/wallet            ledger      /portal/account           details, password
/admin                    overview (admin)          /admin/verify  two-step code
/admin/queue              by-hand queue (admin, agent)   /admin/queue/[number]  fill screen
/admin/orders             all orders  /admin/orders/[number]   detail, refunds (admin)
/admin/dealers            list        /admin/dealers/[id]      balance, prices, orders, wallet, funds
/admin/requests           access requests
/admin/carriers           list, order, on/off   /admin/carriers/[id]  edit
/admin/agents             agents      /admin/settings  timeout, max quantity, contact details, alert emails
/admin/design             living design system (development only)
/api/export/[number]      XLSX/CSV export (owner or admin only)
/api/cron/supplier-timeouts  moves overdue automatic orders to the queue
```

## 4. User flows

Flows A to F from the scope (section 8) are implemented as written. Mapping to code:

- **A. New dealer joins**: `/request-access` → `access_requests` row + admin email → `/admin/requests` approve → service-role invite (`auth.admin.inviteUserByEmail`) → dealer sets password at `/set-password` → `/portal`.
- **B. Adding funds**: `/admin/dealers/[id]` → `add_funds()` RPC (ledger row) → dealer email; balance is a sum of the ledger, never stored.
- **C. Automatic carrier**: `place_order()` RPC → `lib/suppliers` adapter → lines filled via `fill_lines()`; on error, shortfall or timeout the order is queued and agents alerted (continues as D).
- **D. By-hand carrier**: `place_order()` queues it → realtime counter + sound in admin, agent email → `/admin/queue/[number]` paste or upload → `fill_lines()` → dealer sees lines live; all delivered = Completed + dealer email.
- **E. Cannot deliver**: `refund_lines()` (waiting lines: admin or agent; delivered lines: admin) → refund ledger row → statuses recomputed.
- **F. Prices or carriers change**: admin action → `updateTag('carriers')` so the site and order form change at once; orders keep their snapshot price.

## 5. Design references and direction

See `docs/RESEARCH.md`. Direction: **the Area Code Map**: flat cartographic colour fields, white boundaries, area codes as type, cobalt for action, tangerine reserved for live state. The public site carries the world at full volume; the portals inherit it quietly (Operate mode: hairline rows, one accent, map hue only on carrier identity).

## 6. Design system specification

Tokens live only in `app/globals.css` (light and dark). Screens never use literal colours or Tailwind palette colours; `scripts/check-design.mjs` fails the lint on them.

**Colour (light; dark mirrors with designed values)**

| Token | Value (approx.) | Use |
|---|---|---|
| `background` | cool near-white `oklch(0.985 0.004 255)` | page ground |
| `card` | white | panels, inputs, tables |
| `foreground` | blue-black `oklch(0.21 0.025 262)` | text |
| `muted` / `muted-foreground` | `oklch(0.96 0.008 255)` / `oklch(0.49 0.02 262)` | quiet fills / secondary text (AA) |
| `border` | `oklch(0.905 0.01 255)` | 1px hairlines only |
| `primary` (cobalt) | `oklch(0.52 0.2 263)` | primary buttons, links, focus, selection |
| `live` / `live-soft` / `live-ink` | tangerine | **only** waiting, processing, queue counter, arriving lines |
| `success` / `danger` (+ soft, ink) | green / red | delivered, completed / refunded, errors |
| `map-1..5` (+ `-ink`) | blue, mint, rose, sun, sky tints | map tiles, carrier fields, section bands; never on controls |

**Type**: Archivo (variable, width + weight axes) for everything: display at wide width and heavy weight, UI at normal width 400 to 600. Geist Mono for phone numbers, account numbers, PINs, prices, order numbers, always `tabular-nums`. Scale: 13 / 14 / 16 / 18 / 22 / 28 / 40 / 56 px; body 16px, line-height 1.6, measure 65ch; nothing under 13px.

**Spacing**: Tailwind 4px scale. Site sections `py-16 md:py-24`; portal page padding `px-4 md:px-8 py-6 md:py-8`; form fields `gap-2` inside, `gap-5` between.

**Radius**: preset small radius (`--radius: 0.45rem`): controls 6px, cards and panels 8px, map tiles 4px. No pills except status tags.

**Elevation**: flat. Hairline borders separate surfaces; only popovers, menus and dialogs get one soft shadow.

**Layout**: site container `max-w-6xl` (1152px) with `px-5 md:px-8`; reading pages `max-w-[65ch]`; portal content fluid to `max-w-7xl`. Breakpoints: Tailwind defaults (640 / 768 / 1024 / 1280). Mobile first at 375px.

**Components**: shadcn/ui (base-vega preset, Base UI primitives, Lucide icons) customised to the tokens; never shipped in default state. Shared patterns in `components/patterns/` (StatusTag, Money, CopyButton, PageHeader, EmptyState, DataTable shell, Field rows).

**States**: every control has hover, focus-visible (2px cobalt ring), active, disabled, loading (spinner inside the button, label kept), error (inline under the field). Every list has loading (skeleton matching rows), empty, and error states.

**Motion**: CSS only, no animation library. 150ms for state changes, 200 to 250ms for entrances, ease-out `cubic-bezier(0.2, 0, 0, 1)`. Signature: a delivered line arrives with a short tangerine-to-neutral wash. Map tiles cross-fade fill on highlight. Everything collapses under `prefers-reduced-motion`.

## 7. Technical architecture

- **Next.js 16.5 App Router**, React 19, TypeScript strict, Tailwind v4, Bun. No Cache Components: public catalogue reads go through `unstable_cache` with the `carriers` tag (cookie-less client), admin mutations call `updateTag('carriers')`.
- **Supabase**: Postgres with RLS on every table; money and fulfilment happen only in `security definer` SQL functions that lock the dealer row, so concurrent orders cannot overspend and retries cannot double-move money. Realtime (`postgres_changes`, RLS-filtered) drives live lines and the queue counter. Storage bucket `carrier-logos` (public read, admin write). Auth with email + password, invite links, TOTP MFA for admin.
- **Server boundaries**: pages are Server Components; data reads in `lib/data/*` (server-only); mutations are Server Actions in each route's `actions.ts`, validated with Zod, authorised with `requireRole()`, then executed by RPC so the database re-checks. Client Components only for interactivity (forms, live lines, copy, map).
- **proxy.ts**: refreshes the Supabase session and redirects signed-out visitors away from `/portal` and `/admin`. Real authorisation lives in server code and RLS.
- **Email**: Resend HTTP API from server code (`lib/email.ts`), logs to the console when no key is set. Auth emails (invite, reset) go through Supabase Auth SMTP (Resend in production).
- **Suppliers**: `lib/suppliers/` exposes one `Supplier` interface (`requestLines(order)`); version one ships no adapters, so automatic carriers fall back to the queue at once with an alert. Adding an API later is a new adapter file plus a carrier setting.

## 8. Folder structure

```
app/
  (site)/          public pages + layout (header, footer)
  (auth)/          login, forgot-password, set-password
  portal/          dealer portal + layout
  admin/           admin/agent portal + layout
  api/             export, cron
  globals.css  layout.tsx  sitemap.ts  robots.ts  opengraph-image.tsx  icon.tsx
components/
  ui/              shadcn primitives (customised)
  patterns/        shared product patterns (status tag, money, copy, page header, empty state)
  site/            public-site sections (header, footer, area-code map, carrier fields)
  portal/          dealer-portal pieces (order form, line table, wallet ledger)
  admin/           admin pieces (sidebar, queue alerts, fill form, price matrix)
lib/
  supabase/        server, browser, admin (service role), public (cookie-less) clients
  data/            server-only queries per domain
  auth.ts          session profile, requireRole, aal2 check
  format.ts  lines.ts (paste parser)  export.ts  email.ts  emails.ts  area-codes.ts  site.ts
  suppliers/       supplier interface (no adapters in v1)
  database.types.ts  generated from the schema
supabase/
  migrations/      schema, RLS, functions (SQL)
  seed.sql         demo carriers and users for local development only
scripts/           check-design.mjs, create-admin.ts
tests/             unit (bun test) and e2e (Playwright)
docs/              PLAN.md, RESEARCH.md
```

## 9. Component breakdown

- **Site**: `SiteHeader` (wordmark, nav, Portal login), `SiteFooter`, `AreaCodeMap` (client: tile cartogram + area-code field + sample line), `CarrierFields` (carrier cards), `WhyDealers`, `HowItWorksSteps`, `FaqList` (accordion), `ContactForm`, `RequestAccessForm`, `WhatsAppButton`, `LegalPage`.
- **Portal**: `PortalShell` (top bar, nav, balance), `BalanceSummary`, `OrderForm` (client: carrier picker, zip, area code, quantity, live total and balance-after), `OrderLines` (client: realtime rows, copy line/column/all, export), `OrderTable` (history with filters), `WalletLedger`.
- **Admin**: `AdminShell` (sidebar, queue counter + sound), `RequestsTable`, `DealerForm`, `FundsForm`, `PriceMatrix`, `CarrierForm` (logo upload), `CarrierList` (reorder, toggle), `OrdersTable`, `FillForm` (paste/upload, validation preview, partial fill), `RefundDialog`, `AgentForm`, `SettingsForm`, `TotpEnroll` / `TotpChallenge`.
- **Patterns**: `StatusTag`, `Money`, `Mono`, `CopyButton`, `PageHeader`, `EmptyState`, `FieldError`, `Wordmark`.

## 10. Dependencies and integrations

Runtime additions, each with one job: `@supabase/supabase-js`, `@supabase/ssr` (database, auth, realtime), `zod` (validation), `write-excel-file` (XLSX export and nothing else), `server-only`. shadcn components add their own Base UI pieces. No animation, state or date libraries: CSS motion, React state, `Intl` for dates and money.

Dev: Supabase CLI (local stack in Docker), Playwright (e2e), `bun test` (unit).

Integrations (client-owned accounts): Supabase, Vercel, Resend, the domain portflowusa.com, Google Search Console. Supplier APIs later.

## 11. Implementation phases

| # | Phase | Delivers | Depends on | Verified by |
|---|---|---|---|---|
| 0 | Setup | Next app from the client preset on Bun, git remote, docs, PRODUCT.md, direction | none | `bun run build` passes; repo connected |
| 1 | Foundation | Tokens (light/dark), fonts, customised shadcn set, patterns, wordmark, site and portal shells, `/admin/design`, design lint | 0 | typecheck, lint, design page renders in both themes at 375 and 1440 |
| 2 | Database | Migrations: profiles/roles, dealers, carriers, prices, orders, lines, ledger, requests, contact, settings; RLS; RPCs; realtime; storage; seed; generated types | 0 | `supabase db reset` clean; SQL tests for place/fill/refund/funds and RLS isolation |
| 3 | Auth | Login, forgot/set password, role routing, proxy, admin TOTP enrol + challenge, aal2 in DB | 1, 2 | e2e: each role lands right; dealer blocked from admin; admin without code blocked |
| 4 | Public site | All public pages, map hero, carrier pages, forms (with spam guard), SEO files, OG image | 1, 2 | Lighthouse mobile; forms write rows and email; carrier toggle reflects at once |
| 5 | Dealer portal | Home, new order, live order lines, copy/export, history, wallet, account | 2, 3 | e2e: order with enough / too little balance; lines appear live; export opens |
| 6 | Admin | Overview, requests, dealers, funds, prices, carriers, orders, agents, settings | 2, 3 | e2e: approve request → dealer can sign in; add funds → balance + email; price mapping applies to new orders only |
| 7 | Fulfilment | Queue, fill (paste/upload, validation, partial), mark unavailable, refunds, alerts (counter, sound), supplier interface, timeout cron | 5, 6 | e2e: agent fills 60 then 40; dealer sees both batches live; unavailable lines refund |
| 8 | Emails | All templates; PIN/account never included | 4 to 7 | Local Mailpit / console log per event |
| 9 | QA and polish | Unit + e2e suites, accessibility, responsive, impeccable audit + finish review, unslop pass, DESIGN.md | 1 to 8 | All suites green; review findings fixed |
| 10 | Handoff | README, env template, deployment steps for client accounts | 9 | Fresh clone runs from README |

Each phase ends with `bun run typecheck && bun run lint && bun run build` green, then a commit and push to `main`.

## 12. Testing and quality assurance

- **Unit** (`bun test`): paste/spreadsheet line parser, money formatting, validity date maths, export builders.
- **Database**: SQL assertions run against the local stack for the money paths (place order, overspend refusal under concurrency, fill, partial fill, refund, funds add/remove) and RLS isolation between dealers and for agents.
- **End to end** (Playwright, Chromium, local Supabase): flows A to F, each role's access boundaries, live delivery.
- **Accessibility**: keyboard path through every form, visible focus, labels, contrast AA, 44px targets on site and dealer portal, reduced motion.
- **Responsive**: 375, 768, 1280, 1440; light and dark.
- **Design QA**: impeccable detector on changed UI; finish review against the direction contract; unslop pass at the end.

## 13. Deployment and GitHub workflow

- Repo `multisimsusa-source/portflow.usa` (public), branch `main`. Commits as `aamir <aamirdeveloper07@gmail.com>`, pushed with the `aamirdev07` account, one commit per logical milestone with a conventional message.
- Never committed: `.env*` (except `.env.example`), the client scope document (it contains the price), local Supabase state.
- Production (client accounts, when access is given): Supabase project (run migrations, set Auth SMTP to Resend, enable MFA TOTP), Vercel project linked to the repo (env vars from `.env.example`, cron for supplier timeouts), Resend domain verification for portflowusa.com, Search Console + sitemap submission.

## Client requirements from the 22 Dec 2026 call

The client's current supplier portal returns wrong PINs and sometimes places an order twice; his dealers are threatening to leave over it. At about 1,500 numbers a month, Portflow must not repeat either problem.

- **An order is created once.** The order form carries a one-time request id; `place_order` locks the dealer's wallet, finds an existing order for that id and returns it instead of charging again (`orders_request_once`). A double click, a resent request or two racing requests all give one order, one wallet payment and one email. Done in `20261223000001_order_once_pin_format.sql`.
- **Every PIN is checked before it is saved.** PINs are digits only, and each carrier has a shortest and longest PIN length the owner edits on the carrier page. `fill_lines` refuses a paste whose PIN breaks the format and names the line; the table refuses non-digit PINs from any path. The fill screen (Phase 7) and supplier answers both go through `fill_lines`. Defaults are 4 to 8 digits: confirm each carrier's real PIN length with the client.
- **Prices on the website are display only**, as on portnumbersforsale.com. Nobody pays on the website. Each carrier's prices are edited in the console.
- **Domain:** portflowusa.com, bought on the client's GoDaddy account; DNS access to follow.
- **Database:** Supabase. The client will pay for a plan; until then build locally or on a free project.
- **Design:** the client likes one of his dealers' sites (link and portal login to follow). Take ideas from its look only; it is plain HTML and we stay on Next.js.
- **Timeline:** about two weeks.

## Open items from the client

Carrier list with validity days and line types (Q2), supplier API documentation (Q3), WhatsApp number and contact email (Q12), the logo (colours are provisional tokens until it arrives).
