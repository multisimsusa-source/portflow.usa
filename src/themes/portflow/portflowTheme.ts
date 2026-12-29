/**
 * Portflow's Astryx theme, taken from the client's logo: navy ink (#1B242B) for words
 * and neutrals tinted toward it, emerald (#10856A) as the one action colour. Values
 * mirror the tokens in app/globals.css so Astryx parts and the app's own classes read
 * as one product. Tangerine lives only in the orange role, because it means
 * "waiting" and nothing else.
 *
 * After editing: `bunx astryx theme build src/themes/portflow/portflowTheme.ts`.
 */
import { defineTheme } from "@astryxdesign/core/theme"
import { neutralTheme } from "@astryxdesign/theme-neutral/built"

export const portflowTheme = defineTheme({
  name: "portflow",
  extends: neutralTheme,
  // Quick and settled: a touch faster than Astryx's own, decelerating without overshoot.
  // Our own CSS motion reads the same tokens (--duration-*, --ease-*), so this tunes everything.
  motion: { tempo: 0.9, character: "crisp" },
  typography: {
    scale: { base: 16, ratio: 1.2 },
    body: {
      family: "var(--font-brand)",
      fallbacks: "ui-sans-serif, system-ui, sans-serif",
    },
    heading: {
      family: "var(--font-brand)",
      fallbacks: "ui-sans-serif, system-ui, sans-serif",
      weight: "semibold",
    },
    code: {
      family: "var(--font-brand-mono)",
      fallbacks: "ui-monospace, SFMono-Regular, monospace",
    },
  },
  tokens: {
    // Shape: square-ish, like map tiles. Controls 6px, cards 8px, never pills.
    "--radius-inner": "4px",
    "--radius-element": "8px",
    "--radius-container": "12px",
    "--radius-page": "16px",
    "--radius-chat": "8px",

    // Type scale, set step by step: Astryx derives the small steps from the base and ratio,
    // so a wider heading ratio would shrink captions. Floor: 13px captions, 15px supporting
    // text, 16px body; headings step up a clear 1.2x so a page reads top-down at a glance.
    "--font-size-xs": "0.8125rem",
    "--font-size-sm": "0.9375rem",
    "--font-size-base": "1rem",
    "--font-size-lg": "1.25rem",
    "--font-size-xl": "1.5rem",
    "--font-size-2xl": "1.875rem",
    "--font-size-3xl": "2.25rem",
    "--font-size-4xl": "2.75rem",
    "--font-size-5xl": "3.25rem",

    // Control heights. md is the 44px touch target of the site and dealer
    // portal; the owner console wraps itself in size "sm" for 40px, dense but not cramped.
    "--size-element-sm": "40px",
    "--size-element-md": "44px",
    "--size-element-lg": "48px",

    "--color-accent": ["oklch(0.52 0.1 171)", "oklch(0.72 0.12 171)"],
    "--color-on-accent": ["oklch(0.995 0.002 242)", "oklch(0.2 0.018 242)"],
    "--color-accent-muted": ["oklch(0.955 0.03 171)", "oklch(0.29 0.045 171)"],
    "--color-text-accent": ["oklch(0.255 0.018 242)", "oklch(0.965 0.004 242)"],
    "--color-icon-accent": ["oklch(0.255 0.018 242)", "oklch(0.965 0.004 242)"],
    "--focus-outline-color": ["oklch(0.55 0.1 171)", "oklch(0.72 0.12 171)"],

    "--color-background-body": [
      "oklch(0.995 0.002 242)",
      "oklch(0.175 0.014 242)",
    ],
    "--color-background-surface": [
      "oklch(0.995 0.002 242)",
      "oklch(0.175 0.014 242)",
    ],
    "--color-background-card": ["oklch(1 0 0)", "oklch(0.205 0.016 242)"],
    "--color-background-popover": ["oklch(1 0 0)", "oklch(0.23 0.016 242)"],
    "--color-background-muted": [
      "oklch(0.962 0.004 242)",
      "oklch(0.24 0.015 242)",
    ],

    "--color-text-primary": [
      "oklch(0.255 0.018 242)",
      "oklch(0.965 0.004 242)",
    ],
    "--color-text-secondary": ["oklch(0.5 0.014 242)", "oklch(0.73 0.012 242)"],
    "--color-icon-primary": [
      "oklch(0.255 0.018 242)",
      "oklch(0.965 0.004 242)",
    ],
    "--color-icon-secondary": ["oklch(0.5 0.014 242)", "oklch(0.73 0.012 242)"],

    "--color-border": ["oklch(0.915 0.006 242)", "oklch(0.3 0.016 242)"],
    "--color-border-control": ["oklch(0.72 0.01 242)", "oklch(0.5 0.016 242)"],

    "--color-success": ["oklch(0.6 0.14 158)", "oklch(0.7 0.13 158)"],
    "--color-success-muted": ["oklch(0.955 0.035 160)", "oklch(0.28 0.05 160)"],
    "--color-on-success-muted": ["oklch(0.42 0.1 160)", "oklch(0.85 0.09 160)"],
    "--color-error": ["oklch(0.56 0.2 27)", "oklch(0.68 0.17 25)"],
    "--color-error-muted": ["oklch(0.96 0.025 25)", "oklch(0.3 0.07 25)"],
    "--color-on-error-muted": ["oklch(0.48 0.17 27)", "oklch(0.86 0.08 25)"],
    // Info is the logo's navy, not a stray blue: "Partly completed", the access request
    // count and info banners stay inside the logo's two colours.
    "--color-info": ["oklch(0.4 0.03 242)", "oklch(0.8 0.02 242)"],
    "--color-info-muted": ["oklch(0.94 0.012 242)", "oklch(0.29 0.02 242)"],
    "--color-on-info-muted": ["oklch(0.3 0.025 242)", "oklch(0.9 0.012 242)"],

    // Tangerine is Portflow's "waiting / arriving" colour. It lives in Astryx's
    // orange role, and only StatusTag tone="live" may use that role.
    "--color-background-orange": ["oklch(0.96 0.04 70)", "oklch(0.3 0.06 55)"],
    "--color-text-orange": ["oklch(0.47 0.13 50)", "oklch(0.86 0.1 65)"],
    "--color-icon-orange": ["oklch(0.74 0.16 58)", "oklch(0.76 0.15 60)"],
    "--color-border-orange": ["oklch(0.74 0.16 58)", "oklch(0.76 0.15 60)"],

    // Toasts and tooltips are inverted, as in Astryx and Material's inverse surface: the logo's
    // navy on a light page, a pale navy-tinted paper on a dark one, so they stand off the page in
    // both themes and Astryx sets dark text on the paper. Error toasts keep Astryx's own error
    // surface, a deep red in both themes with light text (Astryx always gives errors the light
    // side, and announces them at once).
    "--color-background-inverted": ["oklch(0.255 0.018 242)", "oklch(0.95 0.008 242)"],
    "--color-background-error-inverted": ["oklch(0.4 0.13 27)", "oklch(0.4 0.13 27)"],

    // The Hairline Rule, for the parts that float (menus, popovers, the mega menu, toasts,
    // dialogs): a 1px navy-tinted hairline carries the edge, and only a very soft, low shadow
    // lifts it off the page. Nothing else in the product has a shadow.
    "--shadow-low":
      "0 0 0 1px light-dark(oklch(0.255 0.018 242 / 8%), oklch(1 0 0 / 8%)), 0 1px 2px light-dark(oklch(0.255 0.018 242 / 6%), oklch(0 0 0 / 30%))",
    "--shadow-med":
      "0 0 0 1px light-dark(oklch(0.255 0.018 242 / 10%), oklch(1 0 0 / 10%)), 0 8px 20px -10px light-dark(oklch(0.255 0.018 242 / 22%), oklch(0 0 0 / 55%))",
    "--shadow-high":
      "0 0 0 1px light-dark(oklch(0.255 0.018 242 / 10%), oklch(1 0 0 / 12%)), 0 16px 32px -16px light-dark(oklch(0.255 0.018 242 / 28%), oklch(0 0 0 / 60%))",
  },
  components: {
    // One card inset everywhere (20px), so sibling cards on a page share a content line.
    card: { base: { padding: "var(--spacing-5)" } },
    // Actions: 15px semibold, the weight Portflow's buttons have always had.
    button: {
      base: { fontSize: "0.9375rem", fontWeight: "600" },
      // Secondary reads as Portflow's outline button: an opaque card fill with a
      // control edge, so it holds up on photos and tinted grounds.
      "variant:secondary": {
        backgroundColor: "var(--color-background-card)",
        boxShadow: "inset 0 0 0 1px var(--color-border-control)",
      },
      "variant:destructive": {
        backgroundColor: "var(--color-error-muted)",
        color: "var(--color-on-error-muted)",
      },
    },
    // Status words sit on soft tints so a list of them stays calm; colour backs the word.
    badge: {
      base: { fontWeight: "600" },
      "variant:success": {
        backgroundColor: "var(--color-success-muted)",
        color: "var(--color-on-success-muted)",
      },
      "variant:error": {
        backgroundColor: "var(--color-error-muted)",
        color: "var(--color-on-error-muted)",
      },
      "variant:info": {
        backgroundColor: "var(--color-info-muted)",
        color: "var(--color-on-info-muted)",
      },
    },
    // Links never underline, at rest or on hover: hover is a colour change, and a standalone
    // link carries its own arrow. Inline links in running text keep hasUnderline.
    link: {
      base: { textDecorationLine: "none", ":hover": { textDecorationLine: "none" } },
    },
    "breadcrumb-item": {
      base: { textDecorationLine: "none", ":hover": { textDecorationLine: "none" } },
    },
    // Fields sit on white (the card colour), so they read as places to type.
    "text-input": { base: { backgroundColor: "var(--color-background-card)" } },
    "table-cell": { base: { fontSize: "0.9375rem" } },
    // A chosen card is tinted emerald, not grey, so the choice reads at a glance.
    "selectable-card": {
      "selected:true": { backgroundColor: "var(--color-accent-muted)" },
    },
    // Console navigation: the side nav sits on the canvas ground, a step back from the work,
    // and the place you are is lit with the logo's emerald tint (the "selected" colour),
    // the same in the dealer portal's top bar.
    "app-shell-sidenav": { base: { backgroundColor: "var(--canvas)" } },
    // Nav rows read at 15px, medium, on 36px rows (the dense app size). The current one is
    // raised a step: the card surface with a hairline edge and an emerald icon, so it reads
    // as "here" without a block of colour. The 8px inline padding puts every icon on the
    // sidebar's 16px content line, with the wordmark and the section labels.
    "side-nav-item": {
      base: {
        fontSize: "0.9375rem",
        fontWeight: "500",
        paddingInline: "var(--spacing-2)",
        minHeight: "2.25rem",
        height: "2.25rem",
      },
      selected: {
        fontWeight: "600",
        backgroundColor: "var(--color-background-card)",
        boxShadow: "inset 0 0 0 1px var(--color-border)",
        color: "var(--color-text-primary)",
      },
    },
    // Group labels sit a size under the rows and close to their own items, with a clear gap
    // above each group, so Operations, Accounts and Setup read as three blocks.
    "side-nav-section": {
      base: {
        "--text-supporting-size": "0.8125rem",
        "--text-supporting-leading": "1.25rem",
        paddingTop: "var(--spacing-4)",
        ":first-child": { paddingTop: "var(--spacing-1)" },
      },
    },
    "top-nav-item": {
      selected: {
        backgroundColor: "var(--color-accent-muted)",
        color: "var(--color-text-primary)",
      },
    },
    // Bars line up with page content (16px gutters on phones).
    "app-shell-header": { base: { paddingInline: "var(--spacing-2)" } },
    // Header rows sit on the canvas tint, so a table's structure reads before its rows do.
    "table-header-cell": {
      base: {
        backgroundColor: "var(--canvas)",
        fontSize: "0.875rem",
        fontWeight: "600",
        color: "var(--color-text-secondary)",
      },
    },
    // Labels read as part of the question, not as hints: dark, 15px, semibold.
    "field-label": {
      base: {
        color: "var(--color-text-primary)",
        fontSize: "0.9375rem",
        fontWeight: "600",
      },
    },
  },
})
