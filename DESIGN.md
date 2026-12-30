---
name: PortFlow USA
description: Port numbers by area code for US wireless dealers. Night navy, an emerald to cyan light for the one main action, and each carrier in its own colour.
colors:
  night: "oklch(0.148 0.022 245)"
  night-canvas: "oklch(0.178 0.026 243)"
  night-card: "oklch(0.205 0.028 242)"
  day: "oklch(0.968 0.008 225)"
  day-card: "oklch(1 0 0)"
  ink: "oklch(0.255 0.018 242)"
  paper-ink: "oklch(0.975 0.004 242)"
  emerald: "oklch(0.52 0.1 171)"
  emerald-lit: "oklch(0.82 0.16 168)"
  glow-emerald: "oklch(0.83 0.17 165)"
  glow-cyan: "oklch(0.8 0.13 220)"
  live: "oklch(0.76 0.15 60)"
typography:
  display:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 10.5vw, 8.5rem)"
    fontWeight: 800
  page-title:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, 4.4vw, 3.5rem)"
    fontWeight: 700
  body:
    fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  number:
    fontFamily: "Roboto Mono, ui-monospace, SFMono-Regular, monospace"
    fontWeight: 600
    fontFeature: "tnum"
rounded:
  control: "0.625rem"
  card: "1.25rem"
  panel: "1.5rem"
spacing:
  container-site: "72rem"
  container-console: "88rem"
---

# Design System: PortFlow USA

## Overview

One world on every surface, asked for on 30 Dec 2026: the logo's navy taken down to night, its emerald lit up and run into cyan, and carriers in their own colours. Two wrappers carry it:

- **`.site`** (`SiteTheme`): the website and sign-in pages. Always dark.
- **`.console`** (`ConsoleFrame`): the dealer portal, the owner console and the agent console. Dark by default, light on request (theme switch); the nav stays night in both.

The lights both share (`--glow-emerald`, `--glow-cyan`, `--gradient-action`, `--ease-site`, `--on-glow`) and the carrier colours sit on `:root` in `app/globals.css`. Component shape and density live in `src/themes/portflow/portflowTheme.ts`. Looks that belong to one area only live in `app/styles/<area>.css`. A screen never writes a gradient, glow, shadow or colour: it uses a name from those files. Live reference: `/admin/design` (development).

## Colour

- **The action light** (`--gradient-action`): the one main action in a view, the selected nav item, tab and command, step tiles, and progress. Words on it are dark navy (`--on-glow`).
- **Carrier colours** (`data-carrier="<slug>"`): two colours and an ink per carrier, used by `surface-carrier`, table row edges and `CarrierTag`. An unknown carrier falls back to deep emerald. A new carrier needs its colours added in `app/globals.css`, with ink that passes 4.5:1 on both ends.
- **Tangerine** (`live`) means waiting, processing or arriving, and nothing else. The page's count of waiting work may stand on a solid tangerine ground with navy words.
- **Success, danger, info**: a soft tint behind words of the same hue, never a solid fill.
- **Map tints** (`map-1` to `map-5`): the initials tile of a carrier with no logo. Never on controls.
- Carrier logos always stand on white.

## Type

Outfit for words, on every surface; Roboto Mono with tabular figures (`.num`) for what people read out, compare or copy: phone and account numbers, PINs, order numbers, zip and area codes, prices in tables.

- **Website:** `.heading-display` (home h1), `.heading-page`, `.heading-section`, `.heading-block`, `.heading-item`, all fluid; `.heading-statement` for the one large sentence on the home page.
- **Portal and console:** `.page-title` through PageHeader. Headings inside a panel are the 20px step, section headings outside panels 24px.
- **`.figure`**: a price or count set as display type (carrier cards, Stat tiles, totals). The one exception to mono numbers.

Section titles that animate go through SplitText with `split-line`, which keeps room for descenders under the mask.

## Surfaces and depth

- **Website:** `surface-carrier` (carrier cards, the price header), `surface-bright` (the lit panel), `site-panel` (raised dark panel, with a light that follows the mouse), `site-aurora` (page tops, bands, footer), `glass-bar` (the floating nav).
- **Portal and console:** `.panel` and Astryx Card (raised, `rounded-card`), `.panel-live` (tangerine light, waiting work only), `.panel-lift` (a panel that is a link), `surface-bright` (the one tile a page is about: a balance, sales), `surface-carrier` (carrier choices).
- **Overlays:** dialogs, menus and the command menu are frosted panels over a blurred page.

Radii: controls 0.625rem, console panels 1.25rem, website panels 1.5rem. Step tiles keep the logo's 45 degree cut at the bottom right (`cut-sm`); a bordered shape is never cut.

## Layout

- **Website:** `Container` at 72rem, `Split` for 12 column splits, measures from `max-w-measure-title`, `-lead` and `-body`. Every inner page opens with PageIntro and ends with ClosingCta; form pages open with their form.
- **Portal and console:** one width, `max-w-shell` (88rem). No page or form sets its own. SettingsSection puts the name and purpose on a night plate and the fields beside it: `split` (4 and 8 of 12 columns), `stack` (plate on top, for long forms and narrow columns), `deck` (all night, for a few large dials). Stacked on phones.
- Check 375px first, then 820px and 1440px.

## Website components

- **Buttons:** primary is the action light; secondary is glass with a hairline; on a coloured ground every button is white with navy words. The pair is "Become a dealer" then "Chat on WhatsApp" ("Contact us" when no number is set).
- **Scroll film** (`components/site/motion/scroll-film.tsx`, `film-scene.ts`): a pinned section whose 3D scene is drawn live (three.js, loaded only as the section comes near), so each scroll position has its own sharp frame. Do not go back to scrubbing a video: it can only show the frames it has, and it steps. The recorded film (`public/video/map-to-sim-*`) is the fallback for devices without 3D graphics; a still and the full captions are the Reduce Motion version. One per page. Captions stand on a shade of the page ground.
- **Ambient video** (`ambient-video.tsx`): a silent loop behind the hero and the sign-in panel, over a still. Files live in `public/video`, in a wide and a tall cut.
- **Area code map:** the answer under the field is `checkAreaCode()` in `lib/area-codes.ts`, the same sentence the order form shows and the order action enforces. A new overlay code goes into that list when it enters service. The tile grid is one Tab stop; arrow keys move between states.
- **Example Line:** one delivered line, labelled as an example, with a 555-01xx number.
- **StepNumber:** 1, 2, 3 on a lit tile with the cut. No "01", no mono.
- **FAQ list:** an accordion, all closed to start, any number open.
- **Links:** in sentences, medium weight in the sentence's colour, underlined only on hover.

### The SIM card
The brand object. It repeats at every scale: the hero's fan of carrier SIMs, the carrier cards and the Carriers menu (each in its carrier's colour, corner cut), the price on a carrier page (white, with contacts), and the closing panel, which is itself a SIM with one cut corner and gold contacts. Keep the cut at the top or bottom right and the contacts gold.

### Header
Three separate islands (brand, pages, account) over the page; clicks pass between them. Anything that opens from the bar must take clicks back (`.site-bar [popover]`). The phone menu fills the window.

### Home, in order
Hero with the SIM fan, carrier cards, the scroll film, the area code map (the one bright band), the delivered line as wide as the window, bulk ordering, three steps as a staircase, what an account includes, FAQ, the closing SIM, the footer with the name set across the window.

### Inner pages
- **Carrier page:** the carrier's colour wall to wall, the price SIM and estimator sticky beside the page, other carriers as full-width doors.
- **How it works:** six steps as a pinned tunnel of sheets (`step-tunnel.tsx`); a plain list under Reduce Motion, without JavaScript, or in a window under 40rem tall. Example figures are labelled Example.
- **FAQ and legal:** a topic list that follows the reading position, a strip under the header below desktop width.
- **Forms:** one raised slab; each group of fields has a rail that lights when it is filled; carriers are tiles that take their colour when picked.
- **404 and errors:** the area code keys with one knocked out, unlit on error pages.

### Photo
Photographs of phones, stores and dealers, always shaded towards the night ground where words cross them, so text keeps 4.5:1. Home: inside the statement line, bulk ordering, the account panels. How it works: the desk, turning to face the reader. About: the store wall behind the title, the shop, a phone held still behind the commitments. Become a dealer: the dealer photo toned teal behind the title. Contact, FAQ, legal and carrier pages carry none.

## Portal and console components

- **ConsoleFrame** (`components/patterns/console-frame.tsx`): the night nav floating on the lit ground, a frosted command bar that stays over the page, and the page. The nav folds to an icon rail on desktop (counts become a dot) and is a drawer below 1024px, where brand, balance and search move into the phone bar. Agents see the Queue only. When live updates stop, a Banner spans the top until they are back.
- **CommandMenu** (`command-menu.tsx`): Cmd or Ctrl + K. Pages, actions, an order number to jump to, a search in a list, the theme. A new page is added to the shell's `commands`.
- **PageHeader**: every page opens with it: breadcrumbs or a way back, one h1, the status tag, one line of context, actions on the end. `isTitleMono` for order numbers.
- **StatGrid and Stat** (`stat.tsx`): figures as tiles. `isLead` is the page's main figure (two by two), `isWide` spans two, `of` draws a progress bar, `action` holds a button, `tone="live"` for waiting work, `tone="brand"` for the one lit tile, `href` makes the tile a link. At most one lead and one lit tile a page.
- **FactList**: words that are not figures, label over value.
- **Face** (`components/admin/setup/face.tsx`): an account's initials on a lit tile with the logo's cut, one of six lights chosen by its name. Always beside the name.
- **Status board** (Orders): the statuses as tiles with their counts, each a link that filters the list. Waiting stands on solid tangerine.
- **Live card** (new dealer, carrier form): what is being made, redrawn as you type; decorative, from 1280px.
- **CarrierMark, CarrierTag**: the logo on white, or a bar in the carrier's colour beside its name in a row. Rows of carriers take `data-carrier` for a lit edge.
- **Charts** (`charts.tsx`, Recharts underneath, never used directly in a page): one series, one axis, a tooltip and a hidden table with the same figures. Tangerine never colours data.
- **SettingsSection, ListCard, LinkTabs, Pager, AccountMenu**: shared parts; look here before writing a new one.

### Lists and tables
- One Astryx Table in a Card with `padding={0}`. Rows that open a record are links covering the whole row and light up on hover. Below the table width a list becomes stacked rows: order number and status on top, what and total, then date and progress.
- Line tables with many rows use `density="compact"`; the dealer's own Numbers table keeps default rows.
- Status filters are link tabs driven by the address, with search and filters under them.

### Feedback
One way to tell people what happened, the same in the portal, the console and the website. Where a message goes depends on what the person has to do next. Every state is live on `/admin/design`.
- **Toast** (`useNotify()` in components/patterns/notify.tsx): the transient result of an action that worked, or failed with nothing to fix in a field: saved, copied, sent, downloaded, delivered, a new order arrived. A tone glyph leads the words (success check, error, warning, info). Toasts are inverted (`--color-background-inverted`), as in Astryx and Material's inverse surface: the navy ink on a light page, a pale navy-tinted paper on a dark one, so they stand off the page and keep readable text in both themes. Error toasts sit on a deep red (`--color-background-error-inverted`) in both themes, with light text, and screen readers announce them at once. Success and info leave after 5 seconds; errors and warnings stay until closed. A warning is an action that worked with a part that didn't ("approved, but the invite email couldn't be sent"), or a change someone else made while you looked ("Someone filled lines on this order"). Pass an `id` so repeats replace one toast ("copy", "export"). One optional action ("Open queue"). Bottom right. Forms built on `useActionState` call `useDoneToast(state)`. Never for a field problem, never with a PIN or account number in it.
- **Under the field**: what to fix in that field, in the field's own error status. After a server reply with field errors, focus moves to the first one (`useFocusFirstError`).
- **FormAlert** (components/patterns/form-alert.tsx): above a form when the submit failed as a whole ("The account could not be created. Try again."). Pass `isFocusOnMount` after a submit so focus lands on it; leave it off for alerts that appear while typing (a balance running short). Warning and info tones exist; success belongs in a toast.
- **Banner**: a page-level state that lasts until something changes: live updates paused, an account switched off (with "Switch on"), the supplier filling an order, nothing left to fill.
- **Confirmation** (Astryx AlertDialog): before money moves or a change can't be undone: refunds, mark unavailable, add and remove funds, switch off an account or carrier, decline a request, remove a logo, send a set-password link. The title asks the exact question with the amount and the name ("Remove $5.00 from Northside Wireless's wallet?"), the description spells out the consequence (who sees it, whether it can be undone), the action is named for what it does. `ActionButton` for one-click actions; `ConfirmForm` for forms, so Enter in a field asks too.
- **Pending**: every submit shows a spinner with a pending label ("Saving", "Signing in", "Removing") and can't be pressed twice (`SubmitButton`, `ActionButton`, Astryx `isLoading`, which keeps focus).
- **Unavailable**: a button that can't be used yet stays focusable and says why in its tooltip (`disabledReason`: "Paste or upload lines first", "Tick the lines to refund first", "The balance is already zero").
- **Errors from the server** (lib/errors.ts): every key the database raises has a sentence naming the problem and the way out; Postgres codes, expired sessions and network failures map to plain sentences; anything else reads "Something went wrong. Nothing was changed. Try again." Raw error text never reaches the screen. A server action that throws (offline, a deploy) becomes "Couldn't reach PortFlow USA. Check your connection and try again." (`thrownMessage`).
- **Loading, failure, missing**: console routes draw their shape in Skeletons while loading (`loading.tsx`); a page that fails shows an EmptyState with "Try again" inside the shell (`error.tsx`); a record that doesn't exist says so inside the shell (`not-found.tsx`). A redirect that finished an action ("Dealer created") shows its toast once through `UrlNotice` and drops the flag from the address.

### Empty states
Astryx EmptyState in a Card (the portal's `portal-notice.tsx` for a whole page). The title says what is missing; the description says how it gets filled (who does what, where), and an action is offered when the viewer can do it ("New order", "New carrier", "Open access requests", "Show all orders" or "Clear filters" after a search).

### Status
Order: Processing (tangerine, live), Completed (success), Partly completed (navy info tint), Refunded (danger). Line: Waiting (tangerine), Delivered, Refunded. Accounts (dealers, agents) and carriers: Active (success) and Inactive (neutral), always through `ActiveTag`; their actions are "Switch on" and "Switch off". Access requests: Pending, then Approved or Declined. Info is the logo's navy, never a stray blue.

### Forms and keyboard
- The order form: carrier cards (one radio group, arrow keys move), zip code (the hint counts the digits still needed), area code (the hint names the state as soon as the code is valid; an unorderable code is the field's error at once, a short one once the field is left), then the quantity stepper (a visible "Quantity" over the minus, the mono count centred with `.num-center`, and plus), then the summary's Place order. The bar hides its own New order button on this page so Place order is the only emerald action. Below 1024px the summary's button gives way to a sticky bar at the bottom of the form (total, balance after or the amount short, and Place order or the WhatsApp top-up), so the total and the action are always in reach. The order carries the unit price the dealer saw; if the owner changed it meanwhile the database refuses the order, nothing is charged, and the form shows the new price to confirm.
- The fill screen focuses the paste box on arrival; Cmd or Ctrl + Enter delivers (shown as an Astryx `Kbd` beside Deliver from 640px). Example lines in the paste box keep the mono face (`.num-example`).
- Field hints in a two-column form are one short line each, and every field in a row has one, so inputs line up. ChoiceCards takes `columns={2}` to sit side by side from 640px.
- Copy buttons are disabled while there is nothing to copy (`CopyButton isDisabled`).

### Words
One term per concept, the same in the portal, the console, the emails and the public site: order (PF-1042), line, number, wallet, balance, funds added, order charge, refund, valid for / valid until, delivered, waiting, refunded. Fulfilment is "By hand" or "Automatic" ("Automatic, then by hand" when the supplier timed out; "Supplier timeout" in the queue). Money leaves the wallet as "charged", comes back as "refunded". Sentence case, no exclamation marks, no "simply", "just" or "straight away"; helper text says what happens, in one line where it can.

### Emails (lib/emails.ts)
One table layout on the canvas ground: the wordmark ("PortFlow" in navy ink, "USA" in logo green), a 20px heading, an optional one-paragraph intro, label and value rows, one emerald button (#087b61, the theme's primary), and a footer line with the site name and domain. Literal colours are the theme's, converted to hex. Subjects and titles are transactional ("Order PF-1042 completed", "Funds added"); the completion email's title uses the order status name (completed, partly completed, refunded). Account numbers and PINs never appear.

## Motion

Motion says what changed and where it went. The website is cinematic; the portal and console are quick, because people use them all day. Live examples: `/admin/design`, Motion.

### Tokens (as the theme resolves them)
- **Durations:** `--duration-fast-min` 95ms (hover and state colour), `--duration-fast` 125ms, `--duration-medium-min` 225ms (things appearing after load, figure changes), `--duration-medium-max` 400ms (page entrances), `--duration-slow-max` 935ms (the tangerine wash), `--duration-exit` 125ms.
- **Curves:** `--ease-entrance` for arriving, `--ease-move` for moving on screen (both crisp, no overshoot), `--ease-standard` for state changes and hover colour, `--ease-exit` for leaving (the wash fades on it, so the colour holds before it goes).
- Tailwind's `transition-colors`, `transition-transform` and `transition-[...]` default to `--duration-fast-min` on `--ease-standard` (set in `app/globals.css`). Never write `duration-*`, `delay-*`, `ease-*` or `transition-all`; `bun run lint` refuses them, and looping `animate-pulse`/`bounce`/`ping` too.
- Only `transform` and `opacity` travel. The one colour animation is the wash.

### Website (`components/site/motion/site-motion.tsx`)
- Entrances are Web Animations on transform and opacity; parallax and the word-by-word sentence are CSS view timelines. GSAP drives only the film, the step tunnel and the magnetic buttons.
- The data attributes listed at the top of that file (`data-hero-title`, `data-reveal`, `data-split-title`, `data-scrub-text`, ...) are the vocabulary; screens use them and write no animation code. Only the hero is set up during a page change; everything else is prepared off screen, about a screen ahead. Titles are split with `split-text.ts`, never GSAP's SplitText (it measures word by word).
- CSS moves things with `translate` and `scale`; GSAP owns `transform`. Never both on one element.
- The film builds and draws in a worker (`film-worker.ts`), so it can't hold up the scroll. Never call `document.fonts.load()`: a font event re-lays the page.
- Never animate `filter`, `clip-path` over a large area, or a shadow: dim with a dark layer whose opacity changes.
- No scroll event listeners, one film per page.

### Portal and console
- Everything inside `.console` finishes within 250ms, Astryx parts included (the duration tokens are capped there); the tangerine wash and meter fill are the exceptions. Entrances start part-lit, never from nothing.
- `.cascade`: tiles and panels arrive one after another on load. Charts load after the page has settled, into a slot of their own size, and are uncovered from the left once (`.ops-chart`).
- Tabs, the status board and the nav light on the press (`usePressed`), before the server answers.
- Each page has a skeleton in its own shape (`components/admin/console-skeleton.tsx`, `components/portal/skeletons.tsx`), so nothing jumps when it arrives.
- **Something that appears after load** (`.motion-enter`, 8px rise, 225ms): FormAlert (built in), FormSuccess, field errors on the order form, the fill screen's problem and over-count banners, the Live tag on an order, the "Live updates paused" banner, the portal error view. One entrance per container: never wrap an already-entering part in another `.motion-enter`.
- **A new row in a live list** (`.motion-arrive`): an order that joined the queue in the last minute rises in and washes tangerine-soft.
- **A row filled in place** (`.motion-wash`): a delivered line on the dealer's order. It was already on screen, so it only washes.
- **A figure that changes while you look** (`ValueChange` in `components/patterns/value-change.tsx`): the new value slides a quarter of a line in from the side it came from, up when it grew, down when it shrank, 225ms. Stat applies it to every number; the balance and the waiting counts in both navs use it. The first render never moves.
- **Size changes** (Astryx `Collapsible` with `animatedLayout={usePageGlide()}`, `components/patterns/use-page-glide.ts`): FAQ answers and the phone "Search and filter" reveal from their edge while the content below glides down on the move curve. Nothing animates height.
- **Work in progress, app-wide** (`TopLoadBar` in `components/patterns/top-load-bar.tsx`, mounted once in `app/layout.tsx`): 3px of emerald across the top of the window while a page is on its way (an internal link, Back or Forward) or an action runs (SubmitButton, ActionButton and the transitions on the fill, refund, mark-unavailable, two-step and sign-out flows call `useLoadSignal(pending)`). It waits 150ms so a prefetched page never flashes it, creeps towards 90% by `transform` only, runs to the end when the new page renders or the action settles, then fades. Downloads, exports, new tabs and hash links never start it. Under Reduce Motion it shows full width and fades. Decorative (`aria-hidden`): the button's pending label and Next's route announcer carry the meaning. The page itself still swaps at once.

### Pages (`components/patterns/page-transition.tsx`)
`curtain` on the website: the old page sinks and dims on the click, a lit sheet rises over it, the pages change under it, and it dissolves into the new page's own entrance. `settle` in the portal and console: a 200ms lift. Back and Forward change at once. No View Transitions: capturing the page freezes the window.

### Never animates
- Anything that follows typing: the order total, field hints, the ready count.
- Height, width, top or left. No looping pulses, no count-ups.

### Reduce Motion
Astryx's rule, for ours too: nothing travels. With a mouse, things appear at once and our hover fades are instant. Under a finger, entrances and figure changes become a 200ms opacity cross-fade. The tangerine wash stays (colour, not movement). Glides follow Astryx (instant with a mouse, a fade by touch). Scrolling to a form alert is instant. Check with Playwright `reducedMotion: "reduce"`, with and without `hasTouch`.

## Do and don't

- **Do** put one action light in a view; everything else is secondary.
- **Do** keep every gradient, glow and shadow as a named utility in `app/globals.css`, and show new shared parts on `/admin/design`.
- **Do** give every list an empty state that says how it gets filled, and every route a skeleton in its own shape.
- **Don't** use tangerine for anything but waiting, processing or arriving.
- **Don't** invent numbers, reviews, crossed-out prices, or delivery promises beyond the carrier's own delivery text.
- **Don't** put an account number or PIN in a toast, an email, a log or an address.
- **Don't** use em or en dashes, emoji, "01" numerals, or small capital labels over headings.
