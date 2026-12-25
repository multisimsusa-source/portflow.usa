"use server"

import { revalidatePath } from "next/cache"
import { after } from "next/server"
import { z } from "zod"

import type { ActionState } from "@/lib/actions/shared"
import { requireAdmin } from "@/lib/auth"
import { errorMessage } from "@/lib/errors"
import { money, plural } from "@/lib/format"
import { MAX_ORDER_QUANTITY } from "@/lib/limits"
import { notifyOrderSettled } from "@/lib/notify"
import { createClient } from "@/lib/supabase/server"

const ids = z.array(z.number().int().positive()).max(MAX_ORDER_QUANTITY, "Pick fewer lines.")

const schema = z
  .object({
    orderId: z.uuid(),
    waitingIds: ids,
    deliveredIds: ids,
    reason: z.string().trim().min(1, "Write a short reason.").max(200, "Keep the reason under 200 characters."),
  })
  .refine((v) => v.waitingIds.length + v.deliveredIds.length > 0, { message: "Tick the lines to refund first." })

/**
 * The owner refunds picked lines of an order to the dealer's wallet: waiting lines that can't be
 * filled, or delivered lines after a complaint. The lines are sent as they were when picked
 * (waiting or delivered); if any changed since, nothing is refunded and the owner checks again.
 * Agents refund waiting lines from the queue with markUnavailable instead.
 */
export async function refundLines(orderId: string, picked: { waitingIds: number[]; deliveredIds: number[] }, reason: string): Promise<ActionState> {
  await requireAdmin()
  const parsed = schema.safeParse({ orderId, waitingIds: picked?.waitingIds, deliveredIds: picked?.deliveredIds, reason })
  if (!parsed.success) return { error: parsed.error.issues[0]!.message }

  const supabase = await createClient()
  const { data: before } = await supabase.from("orders").select("status, number").eq("id", parsed.data.orderId).maybeSingle()
  if (!before) return { error: "That order no longer exists." }
  const { data, error } = await supabase.rpc("refund_lines", {
    p_order_id: parsed.data.orderId,
    p_reason: parsed.data.reason,
    p_waiting_ids: parsed.data.waitingIds,
    p_delivered_ids: parsed.data.deliveredIds,
  })
  if (error) return { error: errorMessage(error) }
  const result = data?.[0]
  if (!result) return { error: "Nothing was refunded." }

  // The dealer hears once, when the order stops processing.
  if (before.status === "processing" && result.status !== "processing") after(() => notifyOrderSettled(parsed.data.orderId))
  revalidatePath(`/admin/orders/${before.number}`)
  revalidatePath("/admin", "layout")
  revalidatePath("/portal", "layout")
  return { done: `${plural(result.refunded, "number")} refunded. ${money(Number(result.amount_cents))} is back in the dealer's wallet.` }
}
