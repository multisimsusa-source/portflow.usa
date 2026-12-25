import "server-only"

import { cache } from "react"

import { TIME_ZONE } from "@/lib/format"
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

/**
 * This month so far (US Eastern), summed in the database: numbers delivered, and what the
 * wallet paid for orders after refunds came back. Runs as the signed-in dealer.
 */
export const getMonth = cache(async () => {
  const supabase = await createClient()
  const { data } = await supabase.rpc("dealer_month")
  const row = data?.[0]
  const charged = Number(row?.charged_cents ?? 0)
  const refunded = Number(row?.refunded_cents ?? 0)
  const label = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, month: "long" }).format(new Date())
  return { delivered: Number(row?.delivered ?? 0), spentCents: charged - refunded, refundedCents: refunded, month: label }
})

/** The carriers this dealer can order now, at this dealer's price. */
export const getDealerCarriers = cache(async (dealerId: string) => {
  const supabase = await createClient()
  const { data } = await supabase.rpc("dealer_carriers", { p_dealer_id: dealerId })
  return data ?? []
})
