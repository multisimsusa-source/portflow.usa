---
name: Portflow USA
description: Port numbers by area code for US wireless dealers, drawn from the PF logo, with navy ink, emerald actions and the mark's 45 degree cut.
colors:
  ink: "oklch(0.255 0.018 242)"
  navy: "oklch(0.255 0.018 242)"
  emerald: "oklch(0.52 0.1 171)"
  on-emerald: "oklch(0.995 0.002 242)"
  logo-green: "oklch(0.551 0.104 171.4)"
  brand-soft: "oklch(0.955 0.03 171)"
  brand-ink: "oklch(0.45 0.09 171)"
  paper: "oklch(0.995 0.002 242)"
  card-white: "oklch(1 0 0)"
  canvas: "oklch(0.972 0.004 242)"
  muted-fill: "oklch(0.962 0.004 242)"
  secondary-text: "oklch(0.5 0.014 242)"
  hairline: "oklch(0.915 0.006 242)"
  control-edge: "oklch(0.72 0.01 242)"
  focus-ring: "oklch(0.55 0.1 171)"
  live: "oklch(0.74 0.16 58)"
  live-soft: "oklch(0.96 0.04 70)"
  live-ink: "oklch(0.47 0.13 50)"
  success: "oklch(0.6 0.14 158)"
  success-soft: "oklch(0.955 0.035 160)"
  success-ink: "oklch(0.42 0.1 160)"
  danger: "oklch(0.56 0.2 27)"
  danger-soft: "oklch(0.96 0.025 25)"
  danger-ink: "oklch(0.48 0.17 27)"
  map-1: "oklch(0.89 0.06 262)"
  map-2: "oklch(0.91 0.07 165)"
  map-3: "oklch(0.9 0.06 10)"
  map-4: "oklch(0.93 0.09 95)"
  map-5: "oklch(0.91 0.05 225)"
typography:
  display:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "4rem"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  headline-page:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  headline-section:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  title-block:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title-item:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  small:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.375rem
  label:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.125rem
  action:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
  number:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, monospace"
    fontWeight: 600
    letterSpacing: "0em"
    fontFeature: "tnum"
rounded:
  tile: "0.36rem"
  control: "8px"
  card: "0.63rem"
  container: "12px"
  panel: "0.81rem"
  round: "9999px"
spacing:
  gutter: "20px"
  gutter-md: "32px"
  section: "80px"
  section-md: "112px"
  title-gap: "48px"
  title-gap-md: "64px"
  container-max: "72rem"
  control-height: "44px"
  control-height-lg: "48px"
  control-height-dense: "36px"
components:
  button-primary:
    backgroundColor: "{colors.emerald}"
    textColor: "{colors.on-emerald}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    height: "{spacing.control-height}"
  button-primary-lg:
    backgroundColor: "{colors.emerald}"
    textColor: "{colors.on-emerald}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    height: "{spacing.control-height-lg}"
  button-secondary:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    height: "{spacing.control-height}"
  text-input:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "{spacing.control-height}"
  rate-card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.card}"
    padding: "20px 24px"
  closing-panel:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    rounded: "{rounded.panel}"
    padding: "48px"
  step-number:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    rounded: "{rounded.tile}"
    size: "36px"
  photo:
    backgroundColor: "{colors.muted-fill}"
    rounded: "{rounded.panel}"
  map-tile:
    backgroundColor: "{colors.muted-fill}"
    textColor: "{colors.secondary-text}"
    rounded: "{rounded.tile}"
  map-tile-active:
    backgroundColor: "{colors.emerald}"
    textColor: "{colors.on-emerald}"
    rounded: "{rounded.tile}"
  status-live:
    backgroundColor: "{colors.live-soft}"
    textColor: "{colors.live-ink}"
---

# Design System: Portflow USA

## Overview

**Creative North Star: "The Cut Rate Card"**

The page is drawn from the client's PF logo. Its navy (#1B242B) carries every word and tints every neutral; its emerald (#10856A) is the one action colour (primary buttons, the lit area code, the selected state, the focus ring). The mark is built from bars that each end in a 45 degree cut at the bottom right, and that cut is the website's one motif: photographs, the navy closing panel, the sign-in panel, step numbers and the lit map tile all end the same way. Navy also appears once per page as a ground, in the closing panel, so the logo's two colours read as a pair: navy panel, emerald button. Everything else stays a white page with 1px hairlines and a lot of space, answering one question (can I get numbers in this area code, on this carrier, at what price). Other colour comes only from carrier logos and photographs; tangerine says only that something is waiting or arriving.

Density is low on the website and rises in the dealer and owner portals, which inherit the same tokens at smaller volume (the owner console tightens controls from 44px to 36px). Type is one family, Geist, in a strict four-step heading scale; every number a dealer reads, compares or copies is set in Geist Mono with tabular figures. Motion is small and short: things rise 8px into place and settle.

**Key Characteristics:**
- White ground, navy text, hairline borders, no shadows.
- One emerald button per view, always paired with the outline WhatsApp button.
- One shape from the logo: the 45 degree cut at the bottom right, on filled shapes only.
- One navy panel per page: the closing panel (and the sign-in panel on auth screens).
- Geist for words, Geist Mono for numbers dealers read.
- Four heading steps, nothing in between.

## Colors

Navy and emerald from the logo; a cool neutral ramp tinted toward the navy (hue 242, low chroma); status colours appear only as soft tints behind words.

### Primary
- **Ink** (foreground): the logo's navy, oklch(0.255 0.018 242). Text and the navy parts of the logo; in dark mode it turns near-white.
- **Navy** (navy, `.surface-navy`): the same navy used as a ground: the closing panel, the sign-in panel and step-number tiles. `.surface-navy` switches its contents to the dark token set (and re-points Astryx's text, accent, card and border tokens), so headings, secondary text, buttons and the mark read light on it in both themes. In dark mode the navy sits at oklch(0.255 0.024 242), a step above the page.
- **Emerald** (primary): oklch(0.52 0.1 171), a shade darker than the logo green so white text on it passes 5:1. The primary button fill, the lit state on the area-code map, success marks in forms, selected cards and the focus ring. In dark mode it lightens to oklch(0.72 0.12 171) with navy text; inside the navy panel in the light theme it stays the page's own emerald.
- **Logo green** (logo): the logo's exact #10856A, used only by the logo (mark and "USA").
- **Brand soft / brand ink**: emerald tints for text selection and selected cards.

### Neutral
- **Paper** (paper): the page ground.
- **Card White** (card-white): Astryx cards, inputs, the secondary button fill, the area-code map card. Fields sit on pure white so they read as places to type.
- **Canvas** (canvas): banded sections, table and rate-card header rows, row hover.
- **Muted Fill** (muted-fill): idle map tiles, photo placeholders, the estimate total strip.
- **Secondary Text** (secondary-text): leads, body copy under headings, captions, nav links at rest.
- **Hairline** (hairline): every border and divider.
- **Control Edge** (control-edge): input and outline-button edges, scrollbar thumb.
- **Focus Ring** (focus-ring): emerald, on keyboard focus.

### Status (soft tint plus ink, never solid fills)
- **Live / Tangerine** (live, live-soft, live-ink): waiting, processing, a line arriving. The `live` status tag and the 1.6s arrival wash on a newly delivered line.
- **Success** (success, success-soft, success-ink) and **Danger** (danger, danger-soft, danger-ink): status tags, alerts, destructive buttons (danger-soft fill with danger-ink text).
- **Info** (Astryx info role): the logo's navy as a soft tint (oklch(0.94 0.012 242) behind oklch(0.3 0.025 242) ink): "Partly completed", the access request count, info banners.

### Map tints
- **Map 1 to 5** (map-1 to map-5), each with a matching dark ink in `app/globals.css`: the initials tile a carrier gets when it has no logo, cycled by position. Never on controls, never as section colour.

### Named Rules
**The Two Colours Rule.** The interface's own colour is the logo's: navy for words and the one navy panel, emerald for the one action and the lit or selected thing. Everything else comes from carrier logos (on a white tile, even in dark mode) and photographs. Gradients, tinted headlines and coloured section bands other than the navy panel are off-system.

**The One Emerald Rule.** One solid emerald button per view. It is "Become a dealer" (or the page's single main action) and it sits beside the outline WhatsApp button, never beside a second emerald button. The header repeats "Become a dealer" as an outline button, so the page's own emerald button stays the only one in view.

**The Tangerine Means Waiting Rule.** Tangerine marks waiting, processing or arriving and nothing else: not emphasis, not a highlight, not a badge count.

## Typography

**Display Font:** Geist (via next/font, with ui-sans-serif, system-ui)
**Body Font:** Geist
**Label/Mono Font:** Geist Mono (with ui-monospace, SFMono-Regular)

**Character:** One neutral grotesque carries everything, semibold and tightly tracked at heading sizes, regular at body sizes. Geist Mono is not decoration; it marks the values a dealer types, compares or reads out.

### Hierarchy
- **Display** (`.heading-display`; 600, 2.75rem phone / 3.5rem from 640px / 4rem from 1280px, line-height 1.04, -0.035em): the home page h1 only.
- **Page heading** (600, 2.5rem phone / 3.5rem from 768px, 1.04, -0.035em): the h1 of every other page (PageIntro, legal pages, carrier pages, contact, 404).
- **Section heading** (600, 2rem / 2.75rem, 1.1, -0.03em): every h2 that names a section, including the closing panel.
- **Block heading** (600, 1.5rem / 1.75rem, 1.2, -0.02em): sub-areas such as "Other carriers".
- **Item heading** (600, 1.25rem / 1.5rem, 1.25, -0.015em): step titles and list item titles.
- **Lead** (400, 1.125rem / 1.25rem, relaxed): the sentence under an h1 or h2, secondary text, 40 to 60ch.
- **Body** (400, 16px, relaxed): paragraphs, max about 56 to 62ch. The readable floor is 13px captions, 14px small, 16px body.
- **Label** (600, 13px, secondary text): table headers, field captions. Form field labels are 14px semibold ink, part of the question.
- **Action** (600, 14px): every button.
- **Number** (Geist Mono, tabular figures, no tracking): phone numbers, area codes, account numbers, PINs, prices, order numbers and totals, in text and inside inputs that take them.

### Named Rules
**The Four Steps Rule.** Website headings use page, section, block and item sizes and nothing in between. A heading that needs another size is a sign it is the wrong level.

**The Mono Means Data Rule.** Geist Mono with tabular figures for every number a dealer reads or copies; never for words, headings or step numerals.

**The Step Tile Rule.** Every numbered sequence on the website (home How it works, the How it works timeline, About approval, Request access next steps, carrier port steps) numbers its steps 1, 2, 3 in semibold Geist on a StepNumber tile: navy, small radius, the logo's cut at the bottom right. No "01", no mono, no other badge shape.

## Layout

A single centred container of 72rem with 20px gutters on phones and 32px from 768px (`Container` in `components/site/layout.tsx`; the 12-column split is `Split` in the same file, because Astryx Grid has no asymmetric spans). Text measures are three tokens, not per-page `ch` values: `max-w-measure-title` (18ch, headings), `max-w-measure-lead` (46ch, leads and short paragraphs), `max-w-measure-body` (60ch, section intros and long text). Sections breathe at 80px vertical padding, 112px from 768px; a section title block sits 48px (64px) above its content and caps at 60ch. Alternate sections may be banded: canvas ground between top and bottom hairlines. Inner pages open with PageIntro: h1, lead, the button pair, and an optional aside (a photo or a small live element) on the right half from 1024px, below on phones. Layouts use a 12-column grid at large widths (text 6 + visual 6, or title 4 + content 8). The sticky header is 64px tall on a translucent paper ground with a backdrop blur and a hairline bottom edge. Controls are 44px touch targets on the site and dealer portal, 48px for large actions, 36px in the owner console. Design mobile first at 375px, then desktop, in light and dark.

## Elevation & Depth

Flat. There are no box shadows on the website or portals. Depth comes from four things only: hairline borders, the canvas tint on banded sections, the navy panel, and the translucent blurred header over scrolling content. The outline button's edge is an inset 1px control-edge line, not a shadow.

### Named Rules
**The Hairline Rule.** Separate with a 1px hairline or a change to canvas, never with a shadow.

## Shapes

Soft, small corners, square-leaning like map tiles; never pills on controls. Values as built (Tailwind radii derive from a 0.45rem base; Astryx parts use their own tokens):
- **Tile** (about 6px): map tiles, carrier logo tiles, step-number tiles.
- **Control** (8px): Astryx buttons, inputs, selects; the area-code carrier chips sit close at about 7px.
- **Card** (about 10px): the rate card, the example line, the price card.
- **Container** (12px): Astryx cards and sections.
- **Panel** (about 13px): photographs, the closing panel, the sign-in panel, the area-code map card.
- **Round** (full): the small success marks on forms only.

### The Cut
The PF mark's bars each end in a 45 degree cut at the bottom right. Filled shapes take the same cut, from `app/globals.css`:
- `.cut` (24px, 36px from 768px): photographs (Photo, on by default), the closing panel, the sign-in panel.
- `.cut-sm` (8px): StepNumber tiles and the lit area-code tile.
- `.cut-xs` (4px): the lit tile on the small phone map.
Bordered shapes (cards, inputs, the rate card, the map card) never take the cut, because a clip would break their hairline. A photo inside a cut panel turns its own cut off (`isCut={false}`).

### Named Rules
**The One Cut Rule.** There is one shape from the logo and it is always the same corner: bottom right, 45 degrees. Never a different corner, never two corners, never on a bordered shape.

## Components

### Buttons
Quiet and solid. 14px semibold Geist.
- **Shape:** control radius (8px), 44px tall, 48px for page-level actions.
- **Primary:** emerald fill, white text (navy text in dark mode). Used once per view.
- **Secondary (outline):** white card fill with an inset 1px control-edge line, ink text. Holds up on canvas and on photographs.
- **WhatsApp:** the secondary button with a message-circle glyph, labelled "Chat on WhatsApp"; falls back to "Contact us" pointing at the contact page when no number is set.
- **Pairing:** "Become a dealer" (primary) then WhatsApp (secondary), in that order, in the hero, every PageIntro, the closing panel and the price card. The 404 page pairs "Go to the home page" with an outline "See carriers and prices".
- **Destructive:** danger-soft fill with danger-ink text.

### Links
- **In sentences:** medium weight, inherit the sentence colour, no permanent underline (Astryx underlines only on hover).
- **Navigation:** secondary text, medium, 14px; ink on hover.
- **More link:** semibold 14px with a trailing arrow that nudges 2px right on hover; sits under a section's content ("The full process", "All questions").

### Cards / Containers
- **Corner Style:** card (about 10px) for data cards, panel (about 13px) for feature containers.
- **Background:** paper or card white; canvas for header rows and the closing panel.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px hairline.
- **Internal Padding:** 20px phone, 24 to 28px desktop; 32 to 48px in feature panels.

### Inputs / Fields
- **Style:** white fill, 1px control-edge stroke, 8px radius, 44px tall; labels 14px semibold ink above.
- **Focus:** the blue focus ring.
- **Numbers:** inputs for area codes, quantities, PINs and account numbers use Geist Mono tabular figures.

### Navigation
Header: wordmark left, five centred text links (Carriers, How it works, FAQ, About, Contact) from 1024px, the theme toggle, "Portal login" as a text link and an outline "Become a dealer" on the right (the emerald button belongs to the page); a menu sheet below 1024px. Gaps tighten below 640px so the bar fits 375px.

### Carrier Mark
The carrier's logo on a white landscape tile with a hairline edge (bundled logos in `public/carriers`, uploaded ones override). With no logo, the carrier's initials on its map tint. Logos stay on white in dark mode.

### Rate Card (CarrierFields)
One bordered card, a canvas header row (Carrier, Line, Valid for, Delivery, Price), one divided row per carrier: logo and name, terms in secondary text, the price in mono semibold on the right, and a trailing arrow that turns ink on hover. Each row opens the carrier page. On phones rows stack with the price top right.

### Area Code Map and Example Line
The home hero's working answer: a mono area-code input over an 11 by 8 grid of state tiles in muted fill; the matching state lights emerald with the logo's cut. Below a hairline, carrier chips show logo and mono price. On phones the grid becomes a picture and the field is the input. The Example Line shows one delivered line (phone, account number, PIN, valid for) in mono, labelled as an example with a 555-01xx number.

### Step Number (components/patterns/step-number.tsx)
The numeral of a step on a navy tile with the cut: 36px (`md`) in lists, 44 to 48px (`lg`) on the How it works timeline, where a 1px hairline runs between tiles. Headings beside it are item headings.

### Closing Panel (ClosingCta)
The one way a website page ends: a navy `.surface-navy` panel with the cut, a section heading, one line, the emerald action and the outline WhatsApp button, and the SIM card photograph filling the right 5 of 12 columns (below the text on phones). Every public page ends with it: home, How it works, FAQ, About, Contact, Request access, carrier pages and the three legal pages. Request access swaps its action for "Send a message" (to /contact), since the page itself is the dealer form. After a banded section it takes its own top padding (`[data-band] + .closing-cta`). At most one per page.

### Sign-in Panel
Auth screens (sign in, forgot and set password, admin verify) put the form in the left half and, from 1024px, a navy panel with the cut on the right: the PF mark large (its navy parts turn light on navy) and one line, "Port numbers by area code, delivered to your portal."

### Photo
A calm supporting photograph: cropped to fill, 4:3 (5:4, 4:5 or 5:6 at large widths), panel radius with the cut at the bottom right, muted fill while loading, never carrying text. Placement:
- Home: hero-phones.jpg (a dealer checking a stock list on a tablet in front of a wall of phones) in the hero under the headline and buttons, fully visible with the cut, filling the left column down to the foot of the area-code map card (16:10 on phones, between the buttons and the map); hands-phone.jpg beside "What you get with each number"; hero-store.jpg to the right of "Built for dealers who order in bulk" (three reasons as a hairline list, not cards). No photo sits behind text, and none is washed out.
- How it works: desk.jpg as the PageIntro aside.
- About: about.jpg (phone store display wall) as the PageIntro aside; hero-store.jpg further down.
- Request access: dealer.jpg under the next steps.
- Closing panel (every public page): sim-card.jpg.
- Carrier pages, Contact, FAQ, legal pages and 404 carry no photograph of their own; carrier pages let the logo carry colour.

### Status Tag
Status words on soft tints (success, danger, info, live); the live tone is the only tangerine in the product.

### FAQ List
A divided accordion, all closed to start, any number open; questions semibold 16 to 18px, answers secondary text at 62ch.

### Motion
- **Rise:** the first block on a page rises 8px and fades in over 0.7s on the quint ease-out; the PageIntro aside follows 0.12s later.
- **Reveal:** sections fade and rise as they enter the viewport, scroll-driven, where the browser supports it.
- **Arrive:** a newly delivered line washes tangerine-soft and settles to its row colour over 1.6s.
- **Hover:** colour transitions and the 2px arrow nudge, 200ms.
- **Reduced motion:** rise and reveal run only for people with no motion preference; with reduce, all animations and transitions collapse to an instant.

## Consoles (dealer portal and owner console)

The portal and the console are Operate surfaces: the same tokens, quieter. No photographs, no navy panel, no cut; brand shows only in the wordmark, the emerald selected state and the one emerald action. Density rises: tables at 14px, controls 44px in the portal and 36px in the console (`SizeProvider "sm"`).

### Shells
- **Portal:** a top bar with the wordmark, Home, Orders, Wallet, Account, the balance (mono, danger ink at zero or below, links to the wallet), the emerald "New order", the theme toggle and sign out. Below 768px the links, New order, theme and sign out move into the drawer; the balance stays in the bar.
- **Console:** a side nav on the canvas ground (a step back from the work), wordmark on top, the destinations with lucide icons, the queue count (tangerine, because it counts waiting numbers) and the access request count (navy info tint). The footer holds the signed-in name and role, the theme toggle and sign out. Agents see Queue only. Below 1024px the nav is a drawer.
- **Selected:** the current destination in both shells is lit with the emerald tint (accent-muted) and ink text, set in the theme (`side-nav-item`, `top-nav-item`).

### Page Header (components/patterns/page-header.tsx)
Every portal and console page opens with PageHeader: an optional way back ("Orders", arrow left, secondary 13px), optional `media` before the title block (the carrier page puts the large CarrierMark there), one h1 at the console heading size, the status tag beside it, one line of context in secondary text (numbers in it mono), and actions on the end (stacked under the line on phones). Order pages set `isTitleMono` so "PF-1042" is mono. No page builds its own header.

### Figures: StatGrid, Stat, FactList (components/patterns/stat.tsx)
- **StatGrid** is one bordered strip split by hairlines, 2 columns on phones and 4 from 1024px (or 2 or 3).
- **Stat** is a label (13px secondary), the figure (24px semibold Geist Mono) and an optional line under it. `of` renders progress as "3 of 8" with the whole in small secondary text; `tone="live"` (tangerine) only for waiting work; `tone="danger"` for an empty balance; `href` makes the whole cell a link with a canvas hover (overview figures open their lists).
- Words that are not figures (supplied by, valid for, finished) never go in a StatGrid: they go in **FactList**, label over value with no box, or in the header line.
Used on portal home (balance, numbers on the way), wallet, both order pages, the overview and the fill screen.

### Lists and tables
- One Astryx Table in a Card with `padding={0}`, header row 13px semibold secondary, body 14px whatever is inside (a rule in `app/globals.css` makes body Text in a cell take the cell size), first and last columns 16px in from the card edge. Rows that open a record are links covering the whole row, with hover.
- Order numbers, phone, account numbers, PINs, prices, zip and area codes are mono with tabular figures, including inside links (`.num` passes the face to Astryx's inner text span). Dates and words stay sans; Elapsed sets only its digits in mono ("12 min", "Just now").
- Line tables with many rows (fill screen, refunds) use `density="compact"`; the dealer's own Numbers table keeps default rows so the copy buttons sit evenly.
- Below the table width a list becomes stacked rows (List with dividers): order number and status on top, what and total, then date and progress.
- **Filters and search:** status filters are link tabs (`LinkTabs`, URL-driven, hairline divider under them), with the search field under the tabs on the left (max 28rem, an icon-only outline search button). The same arrangement on portal Orders and console Orders; Dealers has search only.
- **Pager:** "21-40 of 132" in mono with previous and next icon buttons.

### Empty states
Astryx EmptyState in a Card. The title says what is missing; the description says how it gets filled (who does what, where), and an action is offered when the viewer can do it ("New order", "New carrier", "Open access requests", "Show all orders" or "Clear filters" after a search).

### Status
Order: Processing (tangerine, live), Completed (success), Partly completed (navy info tint), Refunded (danger). Line: Waiting (tangerine), Delivered, Refunded. Accounts (dealers, agents) and carriers: Active (success) and Inactive (neutral), always through `ActiveTag`; their actions are "Switch on" and "Switch off". Access requests: Pending, then Approved or Declined. Info is the logo's navy, never a stray blue.

### Forms and keyboard
- The order form: carrier cards (one radio group, arrow keys move), zip code, area code (the hint names the state as soon as the code is valid), then the quantity stepper (a visible "Quantity" over the minus, the mono count centred with `.num-center`, and plus), then the summary's Place order. The bar hides its own New order button on this page so Place order is the only emerald action.
- The fill screen focuses the paste box on arrival; Cmd or Ctrl + Enter delivers (shown as an Astryx `Kbd` beside Deliver from 640px). Example lines in the paste box keep the mono face (`.num-example`).
- Field hints in a two-column form are one short line each, and every field in a row has one, so inputs line up. ChoiceCards takes `columns={2}` to sit side by side from 640px.
- Copy buttons are disabled while there is nothing to copy (`CopyButton isDisabled`).

### Words
One term per concept, the same in the portal, the console, the emails and the public site: order (PF-1042), line, number, wallet, balance, funds added, order charge, refund, valid for / valid until, delivered, waiting, refunded. Fulfilment is "By hand" or "Automatic" ("Automatic, then by hand" when the supplier timed out; "Supplier timeout" in the queue). Money leaves the wallet as "charged", comes back as "refunded". Sentence case, no exclamation marks, no "simply", "just" or "straight away"; helper text says what happens, in one line where it can.

### Emails (lib/emails.ts)
One table layout on the canvas ground: the wordmark ("Portflow" in navy ink, "USA" in logo green), a 20px heading, an optional one-paragraph intro, label and value rows, one emerald button (#087b61, the theme's primary), and a footer line with the site name and domain. Literal colours are the theme's, converted to hex. Subjects and titles are transactional ("Order PF-1042 completed", "Funds added"); the completion email's title uses the order status name (completed, partly completed, refunded). Account numbers and PINs never appear.

## Do's and Don'ts

### Do:
- **Do** put exactly one emerald button in a view and pair it with the outline WhatsApp button, primary first.
- **Do** open every inner page with PageIntro (h1, lead, the button pair) and end it with ClosingCta; form pages (Contact, Request access) open with their form instead of the pair.
- **Do** set phone numbers, area codes, account numbers, PINs, prices, totals and order numbers in Geist Mono with tabular figures.
- **Do** take every heading size from the four-step scale (page, section, block, item).
- **Do** number steps on StepNumber tiles.
- **Do** give filled shapes (photos, navy panels, step tiles, the lit tile) the bottom-right cut, and nothing else.
- **Do** separate with hairlines and the canvas band; keep surfaces flat.
- **Do** let carrier logos and photographs bring other colour; show logos on white tiles in both themes.
- **Do** use controls at 8px radius and 44px height, data cards at about 10px, photos and feature panels at about 13px.
- **Do** wrap entrance motion in the motion classes so reduced-motion users get none.
- **Do** open every portal and console page with PageHeader, put figures in StatGrid and words in FactList, and give every empty list a way to fill it.

### Don't:
- **Don't** put a permanent underline on a link; links in sentences are medium weight and underline only on hover.
- **Don't** use tangerine for anything but waiting, processing or arriving.
- **Don't** use map tints on controls, sections or text emphasis; they are for map tiles and carrier initials only.
- **Don't** add shadows, gradients, coloured bands other than the one navy panel, or literal colours outside `app/globals.css` and the theme.
- **Don't** cut a bordered shape, cut a different corner, or cut two corners.
- **Don't** set step numbers as "01", in mono, or on any badge other than StepNumber.
- **Don't** put two emerald buttons side by side, or a second closing panel on one page.
- **Don't** put text on photographs or use a photo the page's content doesn't describe.
- **Don't** invent statistics, reviews or delivery claims; demo values read as demo (555-01xx).
- **Don't** use em or en dashes or emoji in interface copy.
