import "server-only"

import type { LedgerEntry } from "@/components/patterns/ledger-table"
import { createClient } from "@/lib/supabase/server"

/** One page of a dealer's wallet history, newest first, with order numbers attached. RLS applies. */
export async function getLedgerPage(dealerId: string, page: number, pageSize: number) {
  const supabase = await createClient()
  const { data, count } = await supabase
    .from("wallet_entries")
    .select("id, kind, amount_cents, balance_after_cents, reference, note, created_at, order_id", { count: "exact" })
    .eq("dealer_id", dealerId)
    .order("id", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1)

  const orderIds = [...new Set((data ?? []).map((e) => e.order_id).filter((id): id is string => !!id))]
  const { data: orders } = orderIds.length
    ? await supabase.from("orders").select("id, number").in("id", orderIds)
    : { data: [] as { id: string; number: number }[] }
  const numberOf = new Map((orders ?? []).map((o) => [o.id, o.number]))

  const entries: LedgerEntry[] = (data ?? []).map((e) => ({
    id: e.id!,
    kind: e.kind!,
    amount_cents: Number(e.amount_cents),
    balance_after_cents: Number(e.balance_after_cents),
    reference: e.reference,
    note: e.note,
    created_at: e.created_at!,
    order_number: e.order_id ? (numberOf.get(e.order_id) ?? null) : null,
  }))
  return { entries, total: count ?? 0 }
}
