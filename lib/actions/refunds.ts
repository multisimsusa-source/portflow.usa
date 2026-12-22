"use server"

import { revalidatePath } from "next/cache"
import { after } from "next/server"
import { z } from "zod"

import type { ActionState } from "@/lib/actions/admin"
import { requireStaff } from "@/lib/auth"
import { errorMessage } from "@/lib/errors"
import { money, plural } from "@/lib/format"
import { notifyOrderSettled } from "@/lib/notify"
import { createClient } from "@/lib/supabase/server"

const schema = z.object({
  orderId: z.uuid(),
  lineIds: z.array(z.number().int().positive()).max(1000).nullable(),
  reason: z.string().trim().min(1, "Write a short reason.").max(200, "Keep the reason under 200 characters."),
})

/**
 * Refund lines to the dealer's wallet. `lineIds` null refunds every waiting line.
 * Agents may refund waiting lines; refunding a delivered line is the owner's call (checked in SQL).
 */
export async function refundLines(orderId: string, lineIds: number[] | null, reason: string): Promise<ActionState> {
  await requireStaff()
  const parsed = schema.safeParse({ orderId, lineIds, reason })
  if (!parsed.success) return { error: parsed.error.issues[0]!.message }

  const supabase = await createClient()
  const { data: before } = await supabase.from("orders").select("status, number").eq("id", orderId).maybeSingle()
  if (!before) return { error: "Order not found." }
  const { data, error } = await supabase.rpc("refund_lines", {
    p_order_id: orderId,
    p_line_ids: parsed.data.lineIds ?? undefined,
    p_reason: parsed.data.reason,
  })
  if (error) return { error: errorMessage(error) }
  const result = data?.[0]
  if (!result) return { error: "Nothing was refunded." }

  // The dealer hears once, when the order stops processing.
  if (before.status === "processing" && result.status !== "processing") after(() => notifyOrderSettled(orderId))
  revalidatePath(`/admin/orders/${before.number}`)
  revalidatePath("/admin", "layout")
  revalidatePath("/portal", "layout")
  return { done: `${plural(result.refunded, "number")} refunded. ${money(Number(result.amount_cents))} is back in the dealer's wallet.` }
}
