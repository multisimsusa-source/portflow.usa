@AGENTS.md

# Portflow USA project rules

Scope: the client-confirmed scope document (outside the repo, `../brief/`). Plan and phases: `docs/PLAN.md`. Product truth: `PRODUCT.md`. Direction contract: `.impeccable/surfaces/app-page-tsx.md`. Design system: `DESIGN.md` (written from the build) and the live reference at `/admin/design`. Not in the scope means not in version one: flag it, don't build it.

## UI

- The design system is Astryx (`@astryxdesign/core`) with the Portflow theme in `src/themes/portflow/portflowTheme.ts`. Build screens from Astryx components (read `bunx astryx component <Name>` first) and Portflow patterns in `components/patterns/`. Look and density changes go in the theme, then `bunx astryx theme build src/themes/portflow/portflowTheme.ts`; never per page.
- shadcn is gone; there is no `components/ui/`. Tailwind stays for page layout with token-backed utilities. App-only roles the theme has no name for (tangerine `live`, map hues, `.num`) stay in `app/globals.css`.
- Missing something: add it to the theme or `components/patterns/` and show it on `/admin/design` in the same change.
- One look on every surface, asked for by the client on 30 Dec 2026: night ground, Outfit, emerald to cyan action light, carrier brand colours, depth and motion. The website and sign-in pages (`SiteTheme`, `.site`) are always dark; the portal and console (`ConsoleFrame`, `.console`) are dark by default with a light theme. Gradients, glows and shadows exist only as named tokens and utilities in `app/globals.css` (shared) and `app/styles/<area>.css` (one area) (`surface-carrier`, `surface-bright`, `site-panel`, `panel`, ...); screens use the names. See DESIGN.md.
- No literal or palette colours, ad hoc gradients, heavy shadows, em or en dashes, emoji, or hand-set control heights in screens. `bun run lint` runs `scripts/check-design.mjs`.
- Tangerine (`live`) means waiting / processing / arriving and nothing else. Map hues (`map-1..5`) are for map tiles and carrier identity, never controls.
- Phone numbers, account numbers, PINs, prices and order numbers use `font-mono tabular-nums`. The one exception is a figure set as display type (`.figure`: prices, Stat tiles, totals).
- Mobile first: check 375px, then desktop; portal and console in light and dark (the website is dark only).
- No invented statistics, reviews or delivery claims. Demo data must read as demo.

## Engineering

- Bun only (`bun install`, `bun run`, `bunx`). Next.js 16 App Router without Cache Components; read `node_modules/next/dist/docs/` before using an API you are unsure of.
- Money and fulfilment change only through `security definer` SQL functions; balances are sums of `wallet_ledger`, never stored. RLS on every table. Admin-only functions require `aal2`.
- Server Actions validate with Zod and call `requireRole()` before any RPC. `proxy.ts` only refreshes sessions and does optimistic redirects.
- Account numbers and PINs never leave the portal: not in emails, logs or URLs.
- Schema changes are new files in `supabase/migrations/`; regenerate `lib/database.types.ts` after each.
- Commits as `aamir <aamirdeveloper07@gmail.com>`, no co-author lines; push to `main` after `bun run typecheck && bun run lint && bun run build` pass.

<!-- ASTRYX:START -->
Astryx v0.7.32 · 180 components
CLI: run every command as `bunx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";
  reset.css makes the page follow the OS light/dark setting. Existing app whose own colors don't follow it (no light-dark() or prefers-color-scheme): add :where(html:not([data-theme])) { color-scheme: light } after the imports, plus .dark { color-scheme: dark } if it puts .dark on <html>. A <Theme> doesn't change the app's own colors.

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
