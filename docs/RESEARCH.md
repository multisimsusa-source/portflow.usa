# Design research

What we studied before designing PortFlow USA, and what we took from each. These are references for judgement, not templates: no layout, copy or asset is copied.

## Products studied

| Product | What it does well | What PortFlow USA takes |
|---|---|---|
| Linear | One accent, dense lists that stay calm, keyboard-first, status named in words with a small glyph, nothing decorative inside the app | Portal lists as plain rows with hairlines, not cards. Status = word + small mark. Restraint inside the working surface. |
| Vercel | Neutral grey scale with one ink, Geist-style tabular numbers, deployment logs that stream in live without a refresh | Live delivery of lines into an order like a log: rows arrive, nothing jumps. Numbers in a mono face. |
| Stripe (Dashboard and Docs) | Money is always legible: amount, status and balance effect on every row; ledgers are append-only and every movement has a reason | The wallet as a ledger with balance-after on every line. Total and balance-after shown before every submit. |
| Raycast | Fast, compact command surfaces; copy actions everywhere; strong empty states | One-click copy of a line, a column or a whole order. Short, useful empty states. |
| Notion | Quiet defaults and generous reading measure for long text | FAQ and legal pages set at a 65ch measure with plain headings. |
| portnumbersforsale.com (client reference) | Bright carrier cards that show price, validity, delivery time and area-code choice at a glance | Carrier cards carry exactly those facts, in our own visual world. |
| portnumbers.com (client reference) | Information site with a Portal Login button into a separate dealer portal | Same information architecture: public site for Google, portal behind Portal login. Client found it too plain and white. |

## Gaps in the category we can close

From the two client references (reviewed 22 December 2026):

- Prices hidden until sign-in on one site; we show a display price for every carrier (client decision, question 5).
- Vague replacement and refund wording; we state exactly what happens when a number cannot be delivered: the money goes back to the wallet automatically.
- Validity hedged ("may expire"); we show a real valid-until date on every delivered line.
- No area-code choice beyond a zip code on most sellers; we ask for both on every order.

## Design direction (chosen 22 December 2026)

The Area Code Map. Every port number starts with three digits, so the brand is drawn from North American area-code maps and tile-grid cartograms: flat colour fields with white boundaries, area codes as type, one cobalt for action, and one tangerine reserved for live state. Chosen through Impeccable's direction round over a scratch-off refill card, a toy-catalogue spread and four other worlds. Full contract: `.impeccable/surfaces/app-page-tsx.md`.

Skills consulted: Impeccable (direction, craft floor, audit), UI/UX Pro Max (pattern: trust and conversion, transparent pricing, low-friction form; accessibility and touch targets), Design Taste (anti-default checks for the public site), shadcn (component composition rules).

## Data sources

- Area-code to state map in `lib/area-codes.ts`: built from the open Area Code Geolocation Database (github.com/ravisorg/Area-Code-Geolocation-Database), state of the most common city per code, plus recent overlay codes added by hand. Used only to light a state on the public map; dealers can request any US area code.
