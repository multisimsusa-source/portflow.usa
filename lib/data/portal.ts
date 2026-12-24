import "server-only"

import { cache } from "react"

import { startOfDay, TIME_ZONE } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

/** Dealer-side reads. All run as the signed-in dealer, so RLS limits them to their own rows. */

export const getDealer = cache(async (id: string) => {
  const supabase = await createClient()
  const [{ data: dealer }, { data: balance }] = await Promise.all([
    supabase.from("dealers").select("business_name, phone").eq("profile_id", id).single(),
    supabase.rpc("dealer_balance", { p_dealer_id: id }),
  ])
  return { businessName: dealer?.business_name ?? "", phone: dealer?.phone ?? "", balanceCents: Number(balance ?? 0) }
})

export const ORDER_COLUMNS =
  "id, number, carrier_name, zip, area_code, quantity, unit_price_cents, total_cents, status, delivered_count, refunded_count, validity_days, created_at, completed_at" as const

/** Numbers still waiting across the dealer's processing orders: the side nav count and the home figure. */
export const getWaiting = cache(async () => {
  const supabase = await createClient()
  const { data } = await supabase.from("orders").select("quantity, delivered_count, refunded_count").eq("status", "processing")
  const orders = data ?? []
  return {
    orders: orders.length,
    numbers: orders.reduce((n, o) => n + o.quantity - o.delivered_count - o.refunded_count, 0),
  }
})

/** The first day of this month in the business time zone, as YYYY-MM-DD. */
function monthStart(now = new Date()) {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now)
  return `${ymd.slice(0, 7)}-01`
}

/**
 * This month so far, from the dealer's own rows: numbers delivered, and what the wallet paid
 * for orders after refunds came back.
 */
export const getMonth = cache(async (dealerId: string) => {
  const since = startOfDay(monthStart())
  const supabase = await createClient()
  const [{ count: delivered }, { data: entries }] = await Promise.all([
    supabase.from("order_lines").select("id", { count: "exact", head: true }).eq("status", "delivered").gte("delivered_at", since),
    supabase
      .from("wallet_entries")
      .select("kind, amount_cents")
      .eq("dealer_id", dealerId)
      .in("kind", ["order_payment", "refund"])
      .gte("created_at", since)
      .limit(5000),
  ])
  // Ledger amounts are positive; the kind says which way the money went.
  const charged = (entries ?? []).filter((e) => e.kind === "order_payment").reduce((n, e) => n + Number(e.amount_cents), 0)
  const refunded = (entries ?? []).filter((e) => e.kind === "refund").reduce((n, e) => n + Number(e.amount_cents), 0)
  const label = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, month: "long" }).format(new Date())
  return { delivered: delivered ?? 0, spentCents: charged - refunded, refundedCents: refunded, month: label }
})

/** The carriers this dealer can order now, at this dealer's price. */
export const getDealerCarriers = cache(async (dealerId: string) => {
  const supabase = await createClient()
  const { data } = await supabase.rpc("dealer_carriers", { p_dealer_id: dealerId })
  return data ?? []
})
