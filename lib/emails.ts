import "server-only"

import { money, orderRef, plural } from "@/lib/format"
import { site } from "@/lib/site"

/**
 * Email templates. Account numbers and PINs never appear in any email: links lead to the
 * portal instead. Colours are literal because email clients cannot read CSS variables.
 */

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

function layout(title: string, rows: [string, string][], cta?: { href: string; label: string }, intro?: string) {
  const table = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#5b6475;font-size:14px;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;color:#141a2b;font-size:14px">${esc(v)}</td></tr>`
    )
    .join("")
  const button = cta
    ? `<p style="margin:24px 0 0"><a href="${cta.href}" style="display:inline-block;background:#2a55c9;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 18px;border-radius:6px">${esc(cta.label)}</a></p>`
    : ""
  const html = `<!doctype html><html><body style="margin:0;background:#f6f7fa;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:520px;background:#ffffff;border:1px solid #e2e5ec;border-radius:8px"><tr><td style="padding:28px">
<p style="margin:0 0 20px;font-weight:800;font-size:15px;color:#2a55c9">${esc(site.name)}</p>
<h1 style="margin:0 0 12px;font-size:20px;color:#141a2b">${esc(title)}</h1>
${intro ? `<p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#141a2b">${esc(intro)}</p>` : ""}
<table role="presentation" cellpadding="0" cellspacing="0">${table}</table>${button}
</td></tr></table></td></tr></table></body></html>`
  const text = [title, intro, ...rows.map(([k, v]) => `${k}: ${v}`), cta ? `${cta.label}: ${cta.href}` : ""]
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
    subject: `New order ${orderRef(o.number)}: ${o.quantity} ${o.carrier_name}`,
    ...layout(`New order ${orderRef(o.number)}`, [...orderRows(o), ["Total", money(o.total_cents)]], {
      href: `${site.url}/admin/orders/${o.number}`,
      label: "Open the order",
    }),
  }
}

export function fillNeededEmail(o: OrderSummary, reason: "manual" | "supplier") {
  const intro =
    reason === "manual"
      ? "This carrier is filled by hand. The order is waiting in the queue."
      : "The supplier could not deliver every number in time, so the rest of the order is waiting in the queue."
  return {
    subject: `Fill by hand: ${orderRef(o.number)}, ${o.quantity} ${o.carrier_name}`,
    ...layout(`Order ${orderRef(o.number)} needs filling`, orderRows(o), { href: `${site.url}/admin/queue/${o.number}`, label: "Open in the queue" }, intro),
  }
}

export function orderCompletedEmail(o: OrderSummary & { delivered: number; refunded: number }) {
  const none = o.delivered === 0
  const intro = none
    ? `None of the numbers could be delivered. The full amount is back in your wallet, so you can order again with another area code.`
    : o.refunded > 0
      ? `${plural(o.delivered, "number")} delivered. ${plural(o.refunded, "number")} could not be delivered and the money for them is back in your wallet.`
      : `All ${plural(o.delivered, "number")} are ready in your portal.`
  const title = none ? `Order ${orderRef(o.number)} was refunded` : `Order ${orderRef(o.number)} is ready`
  return {
    subject: title,
    ...layout(title, orderRows(o).filter(([k]) => k !== "Dealer"), { href: `${site.url}/portal/orders/${o.number}`, label: none ? "Open the order" : "See your numbers" }, intro),
  }
}

export function fundsAddedEmail(amount_cents: number, balance_cents: number, reference: string | null) {
  const rows: [string, string][] = [["Added", money(amount_cents)], ["New balance", money(balance_cents)]]
  if (reference) rows.push(["Reference", reference])
  return {
    subject: `${money(amount_cents)} added to your Portflow wallet`,
    ...layout("Funds added to your wallet", rows, { href: `${site.url}/portal/wallet`, label: "Open your wallet" }),
  }
}

export function accessRequestEmail(r: { name: string; business_name: string; email: string; phone: string; carriers: string; message: string }) {
  return {
    subject: `Access request: ${r.business_name}`,
    ...layout(
      "New dealer access request",
      [["Name", r.name], ["Business", r.business_name], ["Email", r.email], ["Phone or WhatsApp", r.phone], ["Carriers", r.carriers || "Not given"], ["Message", r.message || "None"]],
      { href: `${site.url}/admin/requests`, label: "Review the request" }
    ),
  }
}

export function contactMessageEmail(m: { name: string; business_name: string; email: string; phone: string; carriers: string; quantity: string; message: string }) {
  return {
    subject: `Website message from ${m.name}`,
    ...layout("New message from the website", [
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
      ? `Hi ${p.name}, your dealer account is ready. Set a password to sign in, add funds and place your first order.`
      : `Hi ${p.name}, you have been added as a fulfilment agent. Set a password to open the order queue.`
  return {
    subject: `Your ${site.name} account is ready`,
    ...layout("Set your password", [["Link valid for", "1 hour"], ["Expired?", "Ask us to send a new one"]], { href: p.link, label: "Set your password" }, intro),
  }
}

export function passwordResetEmail(p: { link: string }) {
  return {
    subject: `Reset your ${site.name} password`,
    ...layout(
      "Reset your password",
      [["Link valid for", "1 hour"]],
      { href: p.link, label: "Choose a new password" },
      "Someone asked to reset the password for this account. If it was not you, ignore this email: your password stays the same."
    ),
  }
}
