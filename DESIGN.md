---
name: Portflow USA
description: Port numbers by area code for US wireless dealers, on a quiet white page with the logo's navy ink and emerald actions.
colors:
  ink: "oklch(0.2 0.006 265)"
  on-ink: "oklch(0.99 0.001 265)"
  paper: "oklch(0.995 0.001 265)"
  card-white: "oklch(1 0 0)"
  canvas: "oklch(0.975 0.002 265)"
  muted-fill: "oklch(0.965 0.002 265)"
  ink-soft: "oklch(0.96 0.002 265)"
  secondary-text: "oklch(0.5 0.008 265)"
  hairline: "oklch(0.92 0.003 265)"
  control-edge: "oklch(0.72 0.005 265)"
  focus-ring: "oklch(0.55 0.16 255)"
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
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    height: "{spacing.control-height}"
  button-primary-lg:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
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
    backgroundColor: "{colors.canvas}"
    rounded: "{rounded.panel}"
    padding: "48px"
  photo:
    backgroundColor: "{colors.muted-fill}"
    rounded: "{rounded.panel}"
  map-tile:
    backgroundColor: "{colors.muted-fill}"
    textColor: "{colors.secondary-text}"
    rounded: "{rounded.tile}"
  map-tile-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.tile}"
  status-live:
    backgroundColor: "{colors.live-soft}"
    textColor: "{colors.live-ink}"
---

# Design System: Portflow USA

## Overview

**Creative North Star: "The Quiet Rate Card"**

A white page, the logo's navy as ink, 1px hairlines and a lot of space. The site answers one question (can I get numbers in this area code, on this carrier, at what price) and gets out of the way. The palette comes from the client's PF logo: navy (#1B242B) for words, with every neutral tinted toward it, and emerald (#10856A) as the single action colour (primary buttons, the lit area code, the selected state, the focus ring). Other colour comes only from carrier logos and photographs. Tangerine exists only to say that something is waiting or arriving.

Density is low on the website and rises in the dealer and owner portals, which inherit the same tokens at smaller volume (the owner console tightens controls from 44px to 36px). Type is one family, Geist, in a strict four-step heading scale; every number a dealer reads, compares or copies is set in Geist Mono with tabular figures. Motion is small and short: things rise 8px into place and settle.

The system was built as a full redesign away from an earlier look (Archivo headings, a blue primary, map-coloured carrier fields). None of that survives; the map hues remain only as carrier identity fallbacks and map tints.

**Key Characteristics:**
- White ground, ink text, hairline borders, no shadows.
- One ink button per view, always paired with the outline WhatsApp button.
- Colour only from carrier logos and photographs; tangerine only for live state.
- Geist for words, Geist Mono for numbers dealers read.
- Four heading steps, nothing in between.
- One closing panel per page, the same everywhere.

## Colors

A cool, nearly achromatic grey ramp (hue 265, chroma under 0.01) with no brand hue of its own; status colours appear only as soft tints behind words.

### Primary
- **Ink** (ink): the logo's navy, oklch(0.255 0.018 242). Text and the navy parts of the logo; in dark mode it turns near-white.
- **Emerald** (primary): oklch(0.52 0.1 171), a shade darker than the logo green so white text on it passes 5:1. The primary button fill, the lit state on the area-code map, success marks in forms, selected cards and the focus ring. In dark mode it lightens to oklch(0.72 0.12 171) with navy text.
- **Logo green** (logo): the logo's exact #10856A, used only by the logo (mark and "USA").
- **On Ink** (on-ink): text on ink buttons.

### Neutral
- **Paper** (paper): the page ground.
- **Card White** (card-white): Astryx cards, inputs, the secondary button fill, the area-code map card. Fields sit on pure white so they read as places to type.
- **Canvas** (canvas): banded sections, the closing panel, table and rate-card header rows, row hover.
- **Muted Fill** (muted-fill): idle map tiles, photo placeholders, the estimate total strip.
- **Ink Soft** (ink-soft): text selection and selected cards.
- **Secondary Text** (secondary-text): leads, body copy under headings, captions, step numerals, nav links at rest.
- **Hairline** (hairline): every border and divider.
- **Control Edge** (control-edge): input and outline-button edges, scrollbar thumb.
- **Focus Ring** (focus-ring): the only blue in the system, and only on keyboard focus.

### Status (soft tint plus ink, never solid fills)
- **Live / Tangerine** (live, live-soft, live-ink): waiting, processing, a line arriving. The `live` status tag and the 1.6s arrival wash on a newly delivered line.
- **Success** (success, success-soft, success-ink) and **Danger** (danger, danger-soft, danger-ink): status tags, alerts, destructive buttons (danger-soft fill with danger-ink text).

### Map tints
- **Map 1 to 5** (map-1 to map-5), each with a matching dark ink in `app/globals.css`: the initials tile a carrier gets when it has no logo, cycled by position. Never on controls, never as section colour.

### Named Rules
**The Borrowed Colour Rule.** The interface adds no colour of its own. Colour on a page comes from carrier logos (shown on a white tile, even in dark mode) and from photographs. A coloured band, gradient or tinted headline is off-system.

**The One Ink Rule.** One solid ink button per view. It is always "Become a dealer" (or the page's single main action) and it sits beside the outline WhatsApp button, never beside a second ink button. The header repeats "Become a dealer" as an outline button, so the page's own ink button stays the only one in view.

**The Tangerine Means Waiting Rule.** Tangerine marks waiting, processing or arriving and nothing else: not emphasis, not a highlight, not a badge count.

## Typography

**Display Font:** Geist (via next/font, with ui-sans-serif, system-ui)
**Body Font:** Geist
**Label/Mono Font:** Geist Mono (with ui-monospace, SFMono-Regular)

**Character:** One neutral grotesque carries everything, semibold and tightly tracked at heading sizes, regular at body sizes. Geist Mono is not decoration; it marks the values a dealer types, compares or reads out.

### Hierarchy
- **Display** (600, 2.75rem phone / 3.5rem / 4rem wide, line-height 1.04, -0.035em): the home page h1 only.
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

**The Plain Numeral Rule.** Steps are numbered 1, 2, 3 in plain Geist, semibold, secondary colour. No "01", no mono, no badges. The How it works timeline is the one variant: the same numeral sits in a hairline ring because the ring carries the connecting line.

## Layout

A single centred container of 72rem with 20px gutters on phones and 32px from 768px. Sections breathe at 80px vertical padding, 112px from 768px; a section title block sits 48px (64px) above its content and caps at 60ch. Alternate sections may be banded: canvas ground between top and bottom hairlines. Inner pages open with PageIntro: h1, lead, the button pair, and an optional aside (a photo or a small live element) on the right half from 1024px, below on phones. Layouts use a 12-column grid at large widths (text 6 + visual 6, or title 4 + content 8). The sticky header is 64px tall on a translucent paper ground with a backdrop blur and a hairline bottom edge. Controls are 44px touch targets on the site and dealer portal, 48px for large actions, 36px in the owner console. Design mobile first at 375px, then desktop, in light and dark.

## Elevation & Depth

Flat. There are no box shadows on the website or portals. Depth comes from three things only: hairline borders, the canvas tint on banded sections and panels, and the translucent blurred header over scrolling content. The outline button's edge is an inset 1px control-edge line, not a shadow.

### Named Rules
**The Hairline Rule.** Separate with a 1px hairline or a change to canvas, never with a shadow.

## Shapes

Soft, small corners, square-leaning like map tiles; never pills on controls. Values as built (Tailwind radii derive from a 0.45rem base; Astryx parts use their own tokens):
- **Tile** (about 6px): map tiles, carrier logo tiles.
- **Control** (8px): Astryx buttons, inputs, selects; the area-code carrier chips sit close at about 7px.
- **Card** (about 10px): the rate card, the example line, the price card.
- **Container** (12px): Astryx cards and sections.
- **Panel** (about 13px): photographs, the closing panel, the area-code map card, the home reason cards.
- **Round** (full): the How it works step rings and the small success marks on forms only.

## Components

### Buttons
Quiet and solid. 14px semibold Geist.
- **Shape:** control radius (8px), 44px tall, 48px for page-level actions.
- **Primary:** ink fill, on-ink text. Used once per view.
- **Secondary (outline):** white card fill with an inset 1px control-edge line, ink text. Holds up on canvas and on photographs.
- **WhatsApp:** the secondary button with a message-circle glyph, labelled "Chat on WhatsApp"; falls back to "Contact us" pointing at the contact page when no number is set.
- **Pairing:** "Become a dealer" (primary) then WhatsApp (secondary), in that order, in the hero, every PageIntro, the closing panel and the price card. The 404 page pairs "Back to the home page" with an outline "See carriers and prices".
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
Header: wordmark left, five centred text links (Carriers, How it works, FAQ, About, Contact) from 1024px, "Portal login" as a text link and an outline "Become a dealer" on the right (the emerald button belongs to the page); a menu sheet below 1024px.

### Carrier Mark
The carrier's logo on a white landscape tile with a hairline edge (bundled logos in `public/carriers`, uploaded ones override). With no logo, the carrier's initials on its map tint. Logos stay on white in dark mode.

### Rate Card (CarrierFields)
One bordered card, a canvas header row (Carrier, Line, Valid for, Delivery, Price), one divided row per carrier: logo and name, terms in secondary text, the price in mono semibold on the right, and a trailing arrow that turns ink on hover. Each row opens the carrier page. On phones rows stack with the price top right.

### Area Code Map and Example Line
The home hero's working answer: a mono area-code input over an 11 by 8 grid of state tiles in muted fill; the matching state turns solid ink. Below a hairline, carrier chips show logo and mono price. On phones the grid becomes a picture and the field is the input. The Example Line shows one delivered line (phone, account number, PIN, valid for) in mono, labelled as an example with a 555-01xx number.

### Closing Panel (ClosingCta)
The one way a marketing page ends: a canvas panel with a section heading, one line, the button pair, and the SIM card photograph filling the right half. Identical everywhere; at most one per page.

### Photo
A calm supporting photograph: cropped to fill, 4:3 (5:4 or 4:5 at large widths), panel radius, muted fill while loading, never carrying text. Placement:
- Home: hands-phone.jpg beside "Every line arrives ready to port"; hero-store.jpg in the "Built for dealers who order in bulk" grid. Behind the hero: hero-bg.jpg full width under a paper wash (70% light, 85% dark), decorative only.
- How it works: desk.jpg as the PageIntro aside.
- About: about.jpg (phone store display wall) as the PageIntro aside; hero-store.jpg further down.
- Request access: dealer.jpg.
- Sign-in, password and admin sign-in screens: desk.jpg filling the right half from 1024px.
- Closing panel (home, How it works, FAQ, About): sim-card.jpg.
- Carrier pages, Contact, legal pages and 404 carry no photograph (FAQ has only the closing panel's); carrier pages let the logo carry colour.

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

## Do's and Don'ts

### Do:
- **Do** put exactly one ink button in a view and pair it with the outline WhatsApp button, primary first.
- **Do** set phone numbers, area codes, account numbers, PINs, prices, totals and order numbers in Geist Mono with tabular figures.
- **Do** take every heading size from the four-step scale (page, section, block, item).
- **Do** number steps 1, 2, 3 in plain semibold Geist in secondary colour.
- **Do** end each marketing page with the one closing panel and nothing after it but the footer.
- **Do** separate with hairlines and the canvas band; keep surfaces flat.
- **Do** let carrier logos and photographs bring the colour; show logos on white tiles in both themes.
- **Do** use controls at 8px radius and 44px height, data cards at about 10px, photos and feature panels at about 13px.
- **Do** wrap entrance motion in the motion classes so reduced-motion users get none.

### Don't:
- **Don't** put a permanent underline on a link; links in sentences are medium weight and underline only on hover.
- **Don't** use tangerine for anything but waiting, processing or arriving.
- **Don't** use map tints on controls, sections or text emphasis; they are for map tiles and carrier initials only.
- **Don't** add shadows, gradients, coloured section bands or literal colours outside `app/globals.css` and the theme.
- **Don't** set step numbers as "01", in mono, or in filled badges.
- **Don't** put two ink buttons side by side, or a second closing panel on one page.
- **Don't** put text on photographs or use a photo the page's content doesn't describe.
- **Don't** invent statistics, reviews or delivery claims; demo values read as demo (555-01xx).
- **Don't** use em or en dashes or emoji in interface copy.
