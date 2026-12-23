# Portflow USA: manual QA

Test plan for every role, run by hand-driven browser sessions (Playwright driving Chromium the way a person would: clicking, typing, tabbing, pasting, uploading files), with screenshots reviewed at each key step.

## Summary

**Run on 23 Dec 2026.** 105 cases: **97 pass, 8 fixed, 0 open.**

Environment: macOS, local Supabase (Docker), `next dev` (Next.js 16.5.1, Turbopack) on http://localhost:3000, Chromium driven by Playwright at 1440x900 and 375x812, light and dark, normal and reduced motion. Every page was opened by each role; screenshots were reviewed by eye. Emails were read from the dev server log (181 emails) and rendered as HTML at 600px and 360px.

Fixed in this run:

- Order history had no carrier or date filter (dealer) and no carrier, dealer or date filter or export (owner). Both lists now share one filter form, and the owner can export the filtered list to Excel or CSV and export any order's numbers from its page.
- Logo upload trusted the file name; a non-image saved as a broken logo. Files are now checked by their first bytes.
- In development the server log printed fill actions with PINs and account numbers. Turned off in `next.config.ts`.
- Email copy for a one-number order, page titles in the portal and console, and the home page canonical link.
- The end-to-end setup now waits for Realtime to accept a subscription, so the live-update tests no longer fail right after a database reset or a Realtime restart (checked by restarting the Realtime container and running them at once).

Owner decisions are noted on D04, D05, D15/O22 and D18.

Also seen: the Turbopack dev server crashed once with an internal panic (a Next.js bug, not app code) and was restarted.

## How to run it

- Local stack: `supabase start`, `bun run db:reset`, `bun run dev` on http://localhost:3000.
- Seed accounts, password `portflow-local-1`: owner@, agent@, dealer@ (funded), dealer2@ (empty wallet) on `portflow.test`. The owner needs the two-step code: `bunx playwright test tests/e2e/auth.spec.ts` enrols a factor and writes its secret to `tests/e2e/.auth/owner-totp-secret.txt`.
- Emails print to the `next dev` console when `RESEND_API_KEY` is unset, including invite and reset emails: the app makes those links itself (`auth.admin.generateLink`) and sends them as its own email, so Mailpit stays empty.
- Check the database with `docker exec supabase_db_portflow psql -U postgres`.

Result values: **Pass**, **Fixed** (failed, fixed in this run, re-tested), **Fail** (open, with a recommendation).

## Visitor (public website)

| ID | Case | Steps | Expected | Result |
|---|---|---|---|---|
| V01 | Home | Open `/` | Heading, hero photo, Become a dealer and WhatsApp buttons, area code map, rate card, sections, footer; no console errors | Pass |
| V02 | Header navigation | Click each header link: Carriers, How it works, FAQ, About, Contact, Portal login, Become a dealer, logo | Each lands on the right page or section | Pass |
| V03 | Area code map | Type 713; type 123; type 31; click New York tile | 713 shows Texas and highlights it; 123 says area codes start with 2 to 9; partial input clears nothing wrongly; clicking a state fills one of its codes | Pass. 713 shows Texas, 123 gets the 2 to 9 message, 999 says it is not on the map but can be requested, New York tile fills 212 |
| V04 | Rate card | Read the carriers table; click a row | Only active carriers, website (display) price, validity, delivery text; row opens the carrier page | Pass. Inactive Metro not listed |
| V05 | Carrier page | Open `/carriers/t-mobile` | Carrier name heading, display price, validity, line type, CTA to request access; no checkout | Pass |
| V06 | Inactive carrier | Open `/carriers/metro` (seed: off) | 404 page | Pass (404) |
| V07 | How it works, About | Open both | Headings, plain copy, closing call to action, no invented figures | Pass |
| V08 | FAQ accordion | Open `/faq`; click a question; press Enter/Space on another with the keyboard | Answers expand and collapse, `aria-expanded` follows | Pass. Mouse, Enter and Space all toggle |
| V09 | Contact form validation | Submit empty; enter a bad email | Field errors next to fields; typed values kept | Pass |
| V10 | Contact form send | Fill name, email, message; send | "Message sent" state; row in `contact_messages`; owner email logged | Pass. Row saved, owner email logged |
| V11 | Request access validation | Submit empty; bad email | Errors for business, name, email, phone; values kept | Pass |
| V12 | Request access send | Fill form, tick carriers by clicking the cards, send | "Request received"; row with status pending and carriers; owner email logged | Pass. Status pending, carriers "Verizon, AT&T" |
| V13 | Form spam guard | Send the contact form more times than the limit | Further sends refused with a plain message | Pass. Sixth send in an hour refused: "We have had a lot of messages from your connection..." |
| V14 | Legal pages | Open Terms, Privacy, Refund policy | Each has a heading and readable sections | Pass |
| V15 | 404 | Open `/does-not-exist` | Custom not-found page with a way home; HTTP 404 | Pass |
| V16 | Theme toggle | Click the moon button; reload; toggle back | Dark theme applies to the whole page, survives reload, toggles back | Pass |
| V17 | Mobile menu | At 375px open the menu, use a link; open again and press Escape | Menu opens with all links, link navigates and closes it, Escape closes it | Pass. Link closes the menu, Escape closes it and returns focus to Open menu |
| V18 | WhatsApp links | Inspect every WhatsApp button | Points to `wa.me/<settings number>` | Pass. Note: the seed number +1 555 0100 is a placeholder; set the real WhatsApp number in Settings before launch |
| V19 | Titles and descriptions | Read `<title>` and meta description on every public page | Unique, descriptive, brand suffix | Fixed. Titles and descriptions unique; the home page had no canonical link, added |
| V20 | sitemap.xml | Open `/sitemap.xml` | Public pages and active carriers only; no portal, admin or inactive carrier | Pass |
| V21 | robots.txt | Open `/robots.txt` | Disallows `/portal`, `/admin`, `/api`; points to the sitemap | Pass. Also disallows /api, /auth and the sign-in pages |
| V22 | Open Graph image | Open `/opengraph-image`; read og meta tags | PNG renders with the brand; `og:image`, `og:title` present | Pass. Branded 1200x630 PNG |
| V23 | Internal links | Follow every internal link found on public pages | No broken link | Pass. 15 internal links, none broken |
| V24 | Honest content | Read every public page | No invented statistics, reviews or delivery claims; nothing reads AI-generated | Pass. No figures or reviews; delivery times are the owner's own text per carrier |

## Sign-in and passwords (all roles)

| ID | Case | Steps | Expected | Result |
|---|---|---|---|---|
| A01 | Wrong password | Sign in with a wrong password | Plain error, stays on `/login` | Pass |
| A02 | Empty fields | Submit the empty form | Field errors, no request lost | Pass |
| A03 | Role landing | Sign in as dealer, agent, owner | `/portal`, `/admin/queue`, `/admin/verify` | Pass |
| A04 | Signed-out guard | Open `/portal`, `/admin` signed out | Sent to `/login` | Pass. Deep links keep `?next=` |
| A05 | Forgot password, real link | Request a reset for dealer@; open the Mailpit email link; set a new password; sign in with it | Neutral confirmation; email arrives; link opens set-password; new password works | Pass. Reused link goes to "link expired" |
| A06 | Forgot password, unknown email | Request a reset for an unknown address | Same neutral message (no account discovery) | Pass. Same wording for known and unknown emails |
| A07 | Set-password validation | On set-password: short password, mismatch | Plain field errors | Pass. "At least 10 characters", "The two passwords are different." |
| A08 | Set-password without a link | Open `/set-password` directly | Back to sign-in with an expired or invalid link message | Pass. "That link is not valid. Sign in, or ask for a new link." |
| A09 | Login rate limit | Fail sign-in many times for one email | Further tries refused with a wait message | Pass. After 10 failures: "Too many attempts. Wait 15 minutes, or reset your password." |
| A10 | Signed-in user on `/login` | Open `/login` while signed in | Sent to the role's home, or the form still works | Pass. Sent to /portal |

## Dealer portal

| ID | Case | Steps | Expected | Result |
|---|---|---|---|---|
| D01 | Home | Open `/portal` | Balance, latest orders, New order button | Pass |
| D02 | Order summary | Pick a carrier, set quantity | Price per number, total, balance now, balance after update as you type | Pass |
| D03 | Zip validation | Enter `606`, `6061a`, `60614` | Short or non-digit zip refused with a message; button disabled until valid | Pass. Letters are dropped as typed; button stays off until 5 digits |
| D04 | Area code validation | Enter `123`, `31`, `312` | Invalid codes refused with a message; 312 shows Illinois | Pass. Note: 999 (unassigned) is accepted, the hint says "Not a US area code"; the line would be refunded if unfillable. Owner decision: block unassigned codes or keep allowing them |
| D05 | Quantity | 0, -1, blank, stepper buttons, more than the settings maximum | Below 1 and over the maximum refused; steppers work | Pass. 0 and empty disable the button, -1 becomes 1, steppers work, over the maximum is refused by the server ("That quantity is above the current limit per order."). Recommendation: show the limit under Quantity before submit (dealers cannot read settings today, so it needs a small database function) |
| D06 | Place order | Submit a valid order | Lands on the order page with "Order placed", lines Waiting, balance down once by the total | Pass |
| D07 | Double submit | Double-click Place order | One order and one wallet payment | Pass. Double click: 1 order, 1 payment |
| D08 | Balance too low | As dealer2 fill an order | Not placed; short-by message with WhatsApp button; forced submit refused | Pass |
| D09 | Live lines | Keep the order page open while an agent fills lines | Lines appear without a reload; counts and status update | Pass. Rows arrive live, stats refresh about 1s later |
| D10 | Copy | Copy line, phone column, whole order | Clipboard holds the right text, tab separated | Pass. Tab separated with header |
| D11 | Export | Download Excel and CSV | Files open; columns as specified; only delivered lines' data; no other dealer can download | Pass. dealer2 gets 404, signed out is redirected |
| D12 | History | Open Orders; status tabs; search by number with and without `PF-`; next page | Newest first; filters work; empty state when nothing matches | Pass. PF-1019, 1019 and pf1019 all find the order |
| D13 | History filters by carrier and date | Filter history by carrier and by date | Only matching orders (scope 5.5) | Fixed. History had only status and order number; added carrier and date range filters (kept in the URL, kept across status tabs) |
| D14 | Wallet | Open Wallet | Balance and every ledger row (top-ups, orders, refunds) with balance after | Pass |
| D15 | Account and password | Read details; change password with mismatch, too short, then valid; sign in with it | Errors then success; new password works | Pass. Note: changing the password does not ask for the current one (recommendation, owner decision) |
| D16 | Sign out | Sign out; press Back | On `/login`; portal not shown from cache | Pass. Back after sign-out shows /login |
| D17 | Access boundaries | Open `/admin/*`, another dealer's order, another dealer's export | Sent home or 404; nothing leaks | Pass. /admin/* sends the dealer home; other dealer's order and export 404. /admin/design opens in development only (404 in production) |
| D18 | Switched-off dealer | Owner switches dealer off; dealer reloads and signs in | Signed out and refused; history kept | Pass (see O07). Note: a switched-off dealer sees "That email and password do not match an account."; recommendation: "This account is switched off. Contact us." |
| D19 | Phone size | Place an order and read lines at 375px | Everything usable, no sideways scroll except the lines table | Pass |

## Agent (queue)

| ID | Case | Steps | Expected | Result |
|---|---|---|---|---|
| G01 | Landing and navigation | Sign in as agent | Queue only; no prices, funds, dealers, settings links | Pass |
| G02 | Queue list | Read the queue | Oldest first; waiting counts; time in queue | Pass |
| G03 | Live counter | Agent on the queue while a dealer places a by-hand order | Counter and list update without a reload | Pass. New order and counter appear without reload |
| G04 | Sound toggle | Switch sound on, reload | Stays on; plays on a new order | Pass. Setting kept after reload, chime plays on a new order |
| G05 | Paste valid lines | Paste tab-separated lines, Deliver | Lines delivered; dealer sees them live | Pass |
| G06 | Paste validation | Bad phone, phone starting 0/1, short PIN, long PIN, letters in PIN, missing column, duplicate phone, more lines than waiting, phone delivered before | Each wrong line named with the reason; Deliver disabled | Pass. Each bad line named ("Line 1: PIN has 2 digits, this carrier uses 4 to 8", "Line 2: repeats the number on line 1", "This order is waiting for 8 numbers. Remove 1 line."); a number delivered before is refused on save ("(924) 445-4820 was already delivered on another order.") |
| G07 | Upload CSV and XLSX | Upload a CSV, then an XLSX, then a wrong file type | Lines load into the box for review; wrong type refused | Pass. CSV with header row and XLSX load for review; a .txt loads and is validated. Note: Excel stores a PIN like 0123 as 123, which is then flagged as too short (no wrong PIN saved); agents should format the PIN column as text |
| G08 | Partial fill | Deliver fewer lines than waiting | Rest stay waiting; order stays in the queue | Pass |
| G09 | Mark unavailable | Mark the rest unavailable, confirm | Dialog; lines refunded; order Partly completed; leaves the queue | Pass. Dialog, refund to wallet, Partly completed, leaves the queue |
| G10 | Boundaries | Open `/admin/orders`, `/admin/dealers`, `/portal`, an export URL | Sent to the queue or refused | Pass. Every console page sends the agent to the queue; export 404 |
| G11 | Keyboard deliver | Cmd/Ctrl+Enter in the paste box | Delivers like the button | Pass |

## Owner console

| ID | Case | Steps | Expected | Result |
|---|---|---|---|---|
| O01 | Two-step sign-in | Password, then a wrong code, then the right code | Wrong code refused; right code opens the overview; console blocked before the code | Pass. "That code did not match. Codes change every 30 seconds..." |
| O02 | Overview | Open `/admin` | Waiting work, requests, balances and recent orders; real figures only | Pass. Held in wallets matches the ledger sum |
| O03 | Approve request, full invite | Approve a pending request; open the invite link from Mailpit; set password; sign in | Dealer created; invite arrives; dealer lands in the portal | Pass. Invite link opened, password set, dealer lands in the portal |
| O04 | Decline request | Decline a request | Moves to Decided as declined; no account created | Pass |
| O05 | Create dealer | New dealer: empty submit, bad email, duplicate email, then valid | Errors, then dealer created and invited | Pass. "An account with this email already exists." |
| O06 | Edit dealer | Change business name and phone on Details | Saved and shown | Pass |
| O07 | Switch dealer off and on | Switch off; switch on | Status follows; dealer blocked while off; history kept | Pass. Open session signed out at once, sign-in refused, back on works |
| O08 | Reset password link | Send a set-password link to a dealer | Confirmation; email in Mailpit | Pass |
| O09 | Add funds | Empty, 0, letters, then 25 with reference | Errors; then balance up by 25, ledger row, dealer emailed | Pass. Empty, 0, letters, -5, 10.005 refused |
| O10 | Add funds double submit | Double-click Add funds | One ledger row | Pass. Double click and two quick submits each add one row |
| O11 | Remove funds | Without reason; more than balance; valid | Errors; then balance down, ledger row with reason | Pass. "Write why the funds are removed.", "You can't remove more than the dealer's balance." |
| O12 | Per-dealer price | Set a dealer price; place orders before and after; clear it | Old order keeps its price; new order uses the new one; clearing falls back to default | Pass. 14.50 before, 15.75 after, back to 14.50 when cleared; old order unchanged |
| O13 | Add carrier | New carrier: empty submit, then valid | Errors; then carrier on the list, site, sitemap and order form | Pass. New carriers start hidden; switched on they appear on the site, sitemap and order form |
| O14 | Edit carrier | Change name, display price, PIN lengths | Site and order form change at once | Pass. Fill screen follows the new 6-digit PIN rule |
| O15 | Reorder carriers | Move a carrier up and down | Order changes on the site and order form | Pass. Note: moving swaps with switched-off carriers too, so a click can look like nothing happened on the site |
| O16 | Carrier on and off | Switch off, then on | Gone from site and order form while off | Pass |
| O17 | Carrier logo | Upload a PNG; upload a non-image | PNG shows everywhere; other file refused | Fixed. A text file renamed .png was stored and showed as a broken logo; uploads now check the file's real bytes |
| O18 | All orders | Status tabs, search by number and dealer, filter by carrier, dealer, date; export | Filters work; export downloads (scope 6.5) | Fixed. Owner list had status and search only; added carrier, dealer and date filters plus Excel/CSV export of the filtered list (order summaries, no PINs), and Excel/CSV buttons on the order page |
| O19 | Refund delivered lines | On an order, refund a delivered line | Dialog; ledger refund; dealer balance up; status updated | Pass. Refund dialog, wallet credited, dealer sees the reason |
| O20 | Agents | Invite an agent (bad then good input); open the link; switch off | Invite arrives; agent signs in to the queue; switched-off agent refused | Pass |
| O21 | Settings | Change WhatsApp, contact email, maximum quantity, timeout | Saved; site and order form use them; bad values refused | Pass. Bad values refused; new WhatsApp number shows on the site at once |
| O22 | Owner password | Change password on Settings | Validation, then success | Pass. Note: no current-password check (same as D15) |
| O23 | Owner fills queue | Owner opens a queued order and delivers | Same fill screen works for the owner | Pass |
| O24 | Design page | Open `/admin/design` | Renders in light and dark | Pass |

## Emails

| ID | Case | Steps | Expected | Result |
|---|---|---|---|---|
| E01 | New order | Dealer places an order | Owner email with order, dealer, carrier, total | Pass |
| E02 | Needs filling | By-hand order placed | Agents emailed with a queue link | Pass |
| E03 | Order completed | Last waiting line handled | Dealer emailed; title follows the status | Fixed. One-number order read "All 1 number delivered."; now "Your number has been delivered." |
| E04 | Funds added | Owner adds funds | Dealer emailed with amount and balance | Pass |
| E05 | Access request, contact | Visitor sends each form | Owner emailed with the details | Pass. HTML in names is escaped |
| E06 | Invites and resets | Approve, add agent, reset password | Set-password email with a working link | Pass |
| E07 | No secrets | Read every email sent in the run | No PIN and no account number in any email | Pass. 181 emails checked against every account number and PIN in the database: none found |

## Across the product

| ID | Case | Steps | Expected | Result |
|---|---|---|---|---|
| X01 | Dark theme | Every page in dark | Readable; no light patches; contrast holds | Pass. 29 pages; the only light area is the intended white plate behind carrier logos |
| X02 | 375px and 1440px | Every page at both widths | No horizontal overflow; nothing cut off | Pass. 0px overflow on every page at both widths |
| X03 | Keyboard | Tab through header, sign-in, order form, fill screen, dialogs | Logical order, visible focus, skip link, dialogs trap and return focus, Escape closes | Pass. Skip link, header, sign-in by keyboard only, carrier cards with arrows, dialogs keep focus, Escape closes and returns focus |
| X04 | Console errors | Every page | None | Pass. Only the expected 404 resource on the not-found page |
| X05 | Touch targets | Public and portal at 375px | Controls at least 44px tall | Fixed. Buttons and fields are 44px. Text links got larger hit areas without moving the layout: footer links 21px to 36px, legal contents links and the back link padded the same way; all now clear the WCAG 2.2 minimum of 24px. Inline links inside sentences and table row links stay at text height, as is standard. The date filter's calendar icon opens the phone's own date picker from the whole field. |
| X06 | Reduced motion | Every public page with reduced motion | All content visible without scrolling animations | Pass |
| X07 | API guards | Export and cron URLs signed out or without the secret | Refused | Pass. Exports redirect to sign-in, cron 401 without the secret |
| X08 | Data isolation | Dealer reads other dealers' rows through the API | Nothing returned | Pass. dealer2 reads only its own rows; add_funds over the API is refused (403) |
| X09 | No secrets in logs | Fill an order, read the server log | No PIN or account number in the log | Fixed. In development Next.js logged every server action with its arguments, so filled PINs and account numbers reached the terminal; `logging.serverFunctions` is now off |
| X10 | Page titles | Read tab titles in the portal and console | One pattern per surface; record names in titles | Fixed. /portal and /admin used the website suffix; dealer and carrier pages said only "Dealer" and "Carrier". Now "Home \| Portflow portal", "Overview \| Portflow console", and the dealer or carrier name |
