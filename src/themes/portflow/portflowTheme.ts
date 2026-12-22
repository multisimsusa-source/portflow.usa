/**
 * Portflow's Astryx theme: minimal white and near-black ink on top of Astryx Neutral.
 * Values mirror the tokens in app/globals.css so Astryx parts and the app's own
 * classes read as one product. Ink is the one action colour; tangerine lives only
 * in the orange role, because it means "waiting" and nothing else.
 *
 * After editing: `bunx astryx theme build src/themes/portflow/portflowTheme.ts`.
 */
import { defineTheme } from "@astryxdesign/core/theme"
import { neutralTheme } from "@astryxdesign/theme-neutral/built"

export const portflowTheme = defineTheme({
  name: "portflow",
  extends: neutralTheme,
  typography: {
    scale: { base: 16, ratio: 1.2 },
    body: { family: "var(--font-geist)", fallbacks: "ui-sans-serif, system-ui, sans-serif" },
    heading: { family: "var(--font-geist)", fallbacks: "ui-sans-serif, system-ui, sans-serif", weight: "semibold" },
    code: { family: "var(--font-geist-mono)", fallbacks: "ui-monospace, SFMono-Regular, monospace" },
  },
  tokens: {
    // Shape: square-ish, like map tiles. Controls 6px, cards 8px, never pills.
    "--radius-inner": "4px",
    "--radius-element": "8px",
    "--radius-container": "12px",
    "--radius-page": "16px",
    "--radius-chat": "8px",

    // Control heights. md is the 44px touch target of the site and dealer
    // portal; the owner console wraps itself in size "sm" for 36px.
    "--size-element-sm": "36px",
    "--size-element-md": "44px",
    "--size-element-lg": "48px",

    "--color-accent": ["oklch(0.2 0.006 265)", "oklch(0.965 0.002 265)"],
    "--color-on-accent": ["oklch(0.99 0.001 265)", "oklch(0.17 0.005 265)"],
    "--color-accent-muted": ["oklch(0.96 0.002 265)", "oklch(0.25 0.005 265)"],
    "--color-text-accent": ["oklch(0.2 0.006 265)", "oklch(0.965 0.002 265)"],
    "--color-icon-accent": ["oklch(0.2 0.006 265)", "oklch(0.965 0.002 265)"],
    "--focus-outline-color": ["oklch(0.55 0.16 255)", "oklch(0.72 0.13 255)"],

    "--color-background-body": ["oklch(0.995 0.001 265)", "oklch(0.155 0.004 265)"],
    "--color-background-surface": ["oklch(0.995 0.001 265)", "oklch(0.155 0.004 265)"],
    "--color-background-card": ["oklch(1 0 0)", "oklch(0.19 0.005 265)"],
    "--color-background-popover": ["oklch(1 0 0)", "oklch(0.215 0.005 265)"],
    "--color-background-muted": ["oklch(0.965 0.002 265)", "oklch(0.225 0.005 265)"],

    "--color-text-primary": ["oklch(0.2 0.006 265)", "oklch(0.965 0.002 265)"],
    "--color-text-secondary": ["oklch(0.5 0.008 265)", "oklch(0.72 0.006 265)"],
    "--color-icon-primary": ["oklch(0.2 0.006 265)", "oklch(0.965 0.002 265)"],
    "--color-icon-secondary": ["oklch(0.5 0.008 265)", "oklch(0.72 0.006 265)"],

    "--color-border": ["oklch(0.92 0.003 265)", "oklch(0.28 0.005 265)"],
    "--color-border-control": ["oklch(0.72 0.005 265)", "oklch(0.48 0.006 265)"],

    "--color-success": ["oklch(0.6 0.14 158)", "oklch(0.7 0.13 158)"],
    "--color-success-muted": ["oklch(0.955 0.035 160)", "oklch(0.28 0.05 160)"],
    "--color-on-success-muted": ["oklch(0.42 0.1 160)", "oklch(0.85 0.09 160)"],
    "--color-error": ["oklch(0.56 0.2 27)", "oklch(0.68 0.17 25)"],
    "--color-error-muted": ["oklch(0.96 0.025 25)", "oklch(0.3 0.07 25)"],
    "--color-on-error-muted": ["oklch(0.48 0.17 27)", "oklch(0.86 0.08 25)"],
    "--color-info": ["oklch(0.52 0.2 263)", "oklch(0.7 0.15 262)"],
    "--color-info-muted": ["oklch(0.95 0.03 263)", "oklch(0.3 0.08 263)"],
    "--color-on-info-muted": ["oklch(0.44 0.18 263)", "oklch(0.85 0.08 262)"],

    // Tangerine is Portflow's "waiting / arriving" colour. It lives in Astryx's
    // orange role, and only StatusTag tone="live" may use that role.
    "--color-background-orange": ["oklch(0.96 0.04 70)", "oklch(0.3 0.06 55)"],
    "--color-text-orange": ["oklch(0.47 0.13 50)", "oklch(0.86 0.1 65)"],
    "--color-icon-orange": ["oklch(0.74 0.16 58)", "oklch(0.76 0.15 60)"],
    "--color-border-orange": ["oklch(0.74 0.16 58)", "oklch(0.76 0.15 60)"],
  },
  components: {
    // Actions: 14px semibold, the weight Portflow's buttons have always had.
    button: {
      base: { fontSize: "0.875rem", fontWeight: "600" },
      // Secondary reads as Portflow's outline button: an opaque card fill with a
      // control edge, so it holds up on coloured grounds (the cobalt band, map tiles).
      "variant:secondary": {
        backgroundColor: "var(--color-background-card)",
        boxShadow: "inset 0 0 0 1px var(--color-border-control)",
      },
      "variant:destructive": { backgroundColor: "var(--color-error-muted)", color: "var(--color-on-error-muted)" },
    },
    // Status words sit on soft tints so a list of them stays calm; colour backs the word.
    badge: {
      base: { fontWeight: "600" },
      "variant:success": { backgroundColor: "var(--color-success-muted)", color: "var(--color-on-success-muted)" },
      "variant:error": { backgroundColor: "var(--color-error-muted)", color: "var(--color-on-error-muted)" },
      "variant:info": { backgroundColor: "var(--color-info-muted)", color: "var(--color-on-info-muted)" },
    },
    // Fields sit on white (the card colour), so they read as places to type.
    "text-input": { base: { backgroundColor: "var(--color-background-card)" } },
    "table-cell": { base: { fontSize: "0.875rem" } },
    // A chosen card is tinted cobalt, not grey, so the choice reads at a glance.
    "selectable-card": { "selected:true": { backgroundColor: "var(--color-accent-muted)" } },
    // Bars line up with page content (16px gutters on phones).
    "app-shell-header": { base: { paddingInline: "var(--spacing-2)" } },
    "table-header-cell": { base: { fontSize: "0.8125rem", fontWeight: "600", color: "var(--color-text-secondary)" } },
    // Labels read as part of the question, not as hints: dark, 14px, semibold.
    "field-label": {
      base: { color: "var(--color-text-primary)", fontSize: "0.875rem", fontWeight: "600" },
    },
  },
})
