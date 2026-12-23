import "server-only"

import { money, orderRef, plural } from "@/lib/format"
import { site } from "@/lib/site"

/**
 * Email templates. Account numbers and PINs never appear in any email: links lead to the
 * portal instead. Colours are literal because email clients cannot read CSS variables; they are
 * the logo's navy (ink), its emerald (action) and the cool neutrals of the app theme.
 */

const ink = "#1b242b"
const secondary = "#5d666d"
const emerald = "#087b61"
const logoGreen = "#10856a"
const hairline = "#e0e5e9"
const canvas = "#f3f5f7"

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const host = site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")

function layout(title: string, rows: [string, string][], cta?: { href: string; label: string }, intro?: string) {
  const table = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:${secondary};font-size:14px;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;color:${ink};font-size:14px">${esc(v)}</td></tr>`
    )
    .join("")
  const button = cta
    ? `<p style="margin:24px 0 0"><a href="${cta.href}" style="display:inline-block;background:${emerald};color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 20px;border-radius:8px">${esc(cta.label)}</a></p>`
    : ""
  const [brand, suffix] = site.name.split(" ")
  const html = `<!doctype html><html><body style="margin:0;background:${canvas};font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:520px;background:#ffffff;border:1px solid ${hairline};border-radius:12px"><tr><td style="padding:28px">
<p style="margin:0 0 24px;font-weight:700;font-size:16px;color:${ink}">${esc(brand ?? site.name)}${suffix ? `<span style="color:${logoGreen}">${esc(suffix)}</span>` : ""}</p>
<h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:${ink}">${esc(title)}</h1>
${intro ? `<p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:${ink}">${esc(intro)}</p>` : ""}
<table role="presentation" cellpadding="0" cellspacing="0">${table}</table>${button}
</td></tr></table>
<p style="margin:16px 0 0;font-size:12px;color:${secondary}">${esc(site.name)}, ${esc(host)}</p>
</td></tr></table></body></html>`
  const text = [title, intro, ...rows.map(([k, v]) => `${k}: ${v}`), cta ? `${cta.label}: ${cta.href}` : "", `${site.name}, ${host}`]
    .filter(Boolean)
    .join("\n")
  return { html, text }
}

type OrderSummary = { number: number; dealer_name: string; carrier_name: string; zip: string; area_code: string; quantity: number }

const orderRows = (o: OrderSummary): [string, string][] => [
  ["Order", orderRef(o.number)],
  ["Dealer", o.dealer_name],
  ["Carrier", o.carrier_name],
  ["Zip code", o.zip],
  ["Area code", o.area_code],
  ["Quantity", plural(o.quantity, "number")],
]

export function newOrderEmail(o: OrderSummary & { total_cents: number }) {
  return {
    subject: `New order ${orderRef(o.number)}: ${o.carrier_name}, ${plural(o.quantity, "number")}`,
    ...layout(`New order ${orderRef(o.number)}`, [...orderRows(o), ["Total", money(o.total_cents)]], {
      href: `${site.url}/admin/orders/${o.number}`,
      label: "View order",
    }),
  }
}

export function fillNeededEmail(o: OrderSummary, reason: "manual" | "supplier") {
  const intro =
    reason === "manual"
      ? "This carrier is filled by hand. The order is waiting in the queue."
      : "The supplier did not deliver every number in time. The remaining numbers are waiting in the queue."
  return {
    subject: `Order ${orderRef(o.number)} needs filling: ${o.carrier_name}, ${plural(o.quantity, "number")}`,
    ...layout(`Order ${orderRef(o.number)} needs filling`, orderRows(o), { href: `${site.url}/admin/queue/${o.number}`, label: "Open in queue" }, intro),
  }
}

/** Sent to the dealer when no line is left waiting. The title uses the order status name. */
export function orderCompletedEmail(o: OrderSummary & { delivered: number; refunded: number }) {
  const none = o.delivered === 0
  const intro = none
    ? "No numbers could be delivered for this order. The full amount has been refunded to your wallet."
    : o.refunded > 0
      ? `${plural(o.delivered, "number")} delivered. ${plural(o.refunded, "number")} could not be delivered and ${o.refunded === 1 ? "was" : "were"} refunded to your wallet.`
      : o.delivered === 1
        ? "Your number has been delivered."
        : `All ${plural(o.delivered, "number")} delivered.`
  const ref = orderRef(o.number)
  const title = none ? `Order ${ref} refunded` : o.refunded > 0 ? `Order ${ref} partly completed` : `Order ${ref} completed`
  return {
    subject: title,
    ...layout(title, orderRows(o).filter(([k]) => k !== "Dealer"), { href: `${site.url}/portal/orders/${o.number}`, label: none ? "View order" : "View numbers" }, intro),
  }
}

export function fundsAddedEmail(amount_cents: number, balance_cents: number, reference: string | null) {
  const rows: [string, string][] = [["Amount", money(amount_cents)], ["Balance", money(balance_cents)]]
  if (reference) rows.push(["Reference", reference])
  return {
    subject: `${money(amount_cents)} added to your wallet`,
    ...layout("Funds added", rows, { href: `${site.url}/portal/wallet`, label: "View wallet" }),
  }
}

export function accessRequestEmail(r: { name: string; business_name: string; email: string; phone: string; carriers: string; message: string }) {
  return {
    subject: `Access request: ${r.business_name}`,
    ...layout(
      "New access request",
      [["Name", r.name], ["Business", r.business_name], ["Email", r.email], ["Phone or WhatsApp", r.phone], ["Carriers", r.carriers || "Not given"], ["Message", r.message || "None"]],
      { href: `${site.url}/admin/requests`, label: "Review request" }
    ),
  }
}

export function contactMessageEmail(m: { name: string; business_name: string; email: string; phone: string; carriers: string; quantity: string; message: string }) {
  return {
    subject: `Contact message from ${m.name}`,
    ...layout("New contact message", [
      ["Name", m.name],
      ["Business", m.business_name || "Not given"],
      ["Email", m.email],
      ["Phone or WhatsApp", m.phone || "Not given"],
      ["Carriers", m.carriers || "Not given"],
      ["Quantity", m.quantity || "Not given"],
      ["Message", m.message],
    ]),
  }
}

/** Sent when the owner approves a dealer or adds an agent. The link sets their password. */
export function inviteEmail(p: { name: string; role: "dealer" | "agent"; link: string }) {
  const intro =
    p.role === "dealer"
      ? `Hi ${p.name}, your dealer account is approved. Set a password to sign in to the portal.`
      : `Hi ${p.name}, you have been added as an agent. Set a password to sign in to the order queue.`
  return {
    subject: `Your ${site.name} account`,
    ...layout("Set your password", [["Link expires", "In 1 hour"], ["Expired link", "Contact us for a new one"]], { href: p.link, label: "Set password" }, intro),
  }
}

export function passwordResetEmail(p: { link: string }) {
  return {
    subject: `Reset your ${site.name} password`,
    ...layout(
      "Reset your password",
      [["Link expires", "In 1 hour"]],
      { href: p.link, label: "Reset password" },
      "We received a request to reset the password for this account. If you did not make it, ignore this email. Your password will not change."
    ),
  }
}
