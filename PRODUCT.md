# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Dealers** (primary, dealer portal). Phone shops and wireless dealers in the US who buy port numbers in bulk, often 100 to 200 at a time, and usually on a phone or a shop-counter laptop. They need numbers fast, in a format they can paste straight into a carrier's port-in screen. Today they wait up to 9 hours on another seller's portal with nobody there at night.
- **Visitors** (public site). Dealers and phone shops arriving from Google searches such as "port numbers", "buy port numbers", "Verizon port numbers". They want to know which carriers are offered, at what price, how fast, and how to get access.
- **Agents** (admin portal, queue only). Staff who fill orders by hand from the supplier's portal when a carrier has no API or the supplier is down. They paste or upload many lines at once. No access to prices, funds or dealer accounts.
- **Owner / admin** (Zafir). Approves dealers, adds wallet funds after bank transfers, sets default and per-dealer prices, manages carriers, watches the queue. Signs in with two-step verification.

## Product Purpose

Portflow USA sells port numbers: a phone number delivered with its account number and transfer PIN so a dealer can port it into a carrier promotion. The product is a public information website that ranks on Google, plus a private ordering portal for approved dealers and an admin portal for the owner and agents. Success is speed: a dealer submits an order and sees numbers within seconds to minutes, and when automation cannot fill it, an agent is alerted immediately so no order sits unseen.

## Positioning

A dedicated port-numbers wholesaler with its own portal: per-dealer pricing, a prepaid wallet, zip code plus area code choice on every order (most sellers ask only for a zip code), no fixed order size, numbers that appear live as they are filled, and automatic refunds to the wallet for anything that cannot be delivered.

## Operating Context

- Separate system from MultiSims (same owner): its own name, domain (portflowusa.com), database, logins. Nothing shared.
- No online payments anywhere. Dealers pay the owner directly (for example bank transfer) and the owner adds funds to their wallet by hand.
- The website sells nothing. "Get numbers" opens the contact form or WhatsApp; "Become a dealer" opens the Request access form; "Portal login" opens the dealer sign-in.
- Order = one carrier, one zip code, one area code, any quantity. Total is debited from the wallet at submit.
- Fulfilment per carrier: Automatic (supplier master-portal API) or By hand (agent queue). Every carrier works by hand from day one; APIs are added later and priced separately. Supplier timeout before an order moves to agents: 5 minutes, editable.
- Order statuses: Processing, Completed, Partly completed, Refunded. Line statuses: Waiting, Delivered, Refunded.
- Emails: owner gets one for every new order, contact message and access request; dealer gets one when funds are added and when an order completes; agents only when an order needs filling by hand. Account numbers and PINs are never emailed.
- Stack (decided in the scope): Next.js, Supabase, Vercel, all owned by the client.

## Capabilities and Constraints

- Public pages: Home, one page per carrier (generated from admin data), How it works, FAQ, About, Contact, Request access, Terms, Privacy, Refund policy.
- Dealer: home (balance, latest orders), new order, order detail with live lines, copy line / column / order, export Excel and CSV, order history with search and filters, wallet history, account and password.
- Admin: access requests, dealers, funds (append-only ledger), carriers (logo, line type, validity days, default price, display price, fulfilment mode, order, on/off), per-dealer price mapping, all orders, fill queue, alerts, agents, settings.
- Dealers only ever see their own data, enforced in Postgres RLS.
- English only. No phone app, SMS or WhatsApp automation, replacements or renewals in version one.
- Undecided: launch carrier list, validity days and line types (client sends later); WhatsApp number and contact email; supplier API documentation.

## Brand Commitments

- Name: Portflow USA. Domain portflowusa.com.
- The client has a Portflow USA logo but it is not available yet. Colours and fonts are to be chosen from it; until it arrives the brand is provisional and every brand colour lives in tokens so the logo palette can replace it.
- Client asked for: colourful, clean and modern, easy on a phone. The website is the more colourful part; the portal is simple and quick but still looks good. Inspired by bright carrier cards (price, validity, delivery time, area code choice) and an information site with a Portal Login button, but an original design that copies no competitor or the NexStar portal.

## Evidence on Hand

- Scope document: `../brief/Port_Numbers_Scope_for_Confirmation_v2.docx` (outside the repo; not committed).
- No real delivery statistics, customer counts, testimonials or accuracy figures. None may be invented; figures go on the site only when the client supplies real ones.
- No carrier prices yet. Demo carriers and prices in seed data must read as demo.

## Product Principles

1. Speed is the product. Every screen shortens the path from "need numbers" to "numbers pasted into the carrier".
2. Money is always legible. Balance, price per number, total and balance after are visible before any submit; every wallet change has a line in the ledger.
3. Nothing gets stuck unseen. Every waiting order is visible, counted and alerted until someone handles it.
4. Bulk first. Paste, copy and export many lines at once; nobody types 100 numbers.
5. Honest by default. No invented figures, no false urgency; the site states plainly what dealers get.

## Accessibility & Inclusion

WCAG 2.2 AA. Mobile first (375px) for the public site and dealer portal. Touch targets at least 44px on public and dealer surfaces. Numbers, account numbers and PINs in a tabular monospace face so they can be compared and read aloud.
