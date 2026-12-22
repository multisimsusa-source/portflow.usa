import "server-only"

import { cache } from "react"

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
