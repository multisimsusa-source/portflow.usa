"use server"

import { after } from "next/server"
import { revalidatePath } from "next/cache"
import { z } from "zod"

import type { ActionState } from "@/lib/actions/admin"
import { requireStaff } from "@/lib/auth"
import { errorMessage } from "@/lib/errors"
import { plural } from "@/lib/format"
import { parsePaste, type FillLine } from "@/lib/lines"
import { notifyOrderSettled } from "@/lib/notify"
import { createClient } from "@/lib/supabase/server"

/**
 * Queue actions for agents and the owner. Both read the order through staff_order (no prices)
 * and change it only through fill_lines and refund_lines, which check the role again.
 * Lines are never logged: they carry account numbers and PINs.
 */

const orderNumber = z.number().int().positive().max(1e12)

const lineSchema = z.object({
  phone: z.string().regex(/^\d{10}$/),
  account_number: z.string().regex(/^[A-Za-z0-9-]{1,40}$/),
  pin: z.string().regex(/^\d{1,20}$/),
})

async function openOrder(number: number) {
  const supabase = await createClient()
  const { data } = await supabase.rpc("staff_order", { p_number: number })
  return { supabase, order: data?.[0] }
}

function refresh(number: number) {
  revalidatePath(`/admin/queue/${number}`)
  revalidatePath("/admin", "layout")
  revalidatePath("/portal", "layout")
}

/** Fills the order's next waiting lines. Any number up to what is waiting: 60 now, 40 later. */
export async function fillOrder(number: number, lines: FillLine[]): Promise<ActionState> {
  await requireStaff()
  const parsed = z.object({ number: orderNumber, lines: z.array(lineSchema).min(1, "Paste at least one line.").max(5000) }).safeParse({ number, lines })
  if (!parsed.success) return { error: "Some lines are not in the right format. Paste them again." }

  const { supabase, order } = await openOrder(parsed.data.number)
  if (!order) return { error: "That order no longer exists." }
  const waiting = order.quantity - order.delivered_count - order.refunded_count

  // The same checks the screen ran, against the carrier's PIN length as it is now.
  const recheck = parsePaste(
    parsed.data.lines.map((l) => [l.phone, l.account_number, l.pin].join("\t")).join("\n"),
    { pinMin: order.pin_min_length, pinMax: order.pin_max_length, waiting }
  )
  if (recheck.problems.length) return { error: `Line ${recheck.problems[0].row}: ${recheck.problems[0].text}.` }
  if (recheck.overBy) return { error: `This order is waiting for ${plural(waiting, "number")}. Remove ${recheck.overBy} and save again.` }

  const { data, error } = await supabase.rpc("fill_lines", { p_order_id: order.id, p_lines: recheck.lines })
  if (error) {
    // Two people saving the same number at once: the database's one-delivery rule stops the second.
    if ((error as { code?: string }).code === "23505") return { error: "One of these numbers was just delivered on another order. Check the paste and save again." }
    return { error: errorMessage(error, "The lines could not be saved. Nothing was changed.") }
  }
  const result = data?.[0]
  if (!result) return { error: "The lines could not be saved. Nothing was changed." }

  if (result.status !== "processing") after(() => notifyOrderSettled(order.id))
  refresh(order.number)
  const left = waiting - result.filled
  return {
    done:
      left > 0
        ? `${plural(result.filled, "number")} delivered. ${plural(left, "number")} still waiting.`
        : `${plural(result.filled, "number")} delivered. The order is complete and the dealer has been emailed.`,
  }
}

/**
 * Marks the last `count` waiting lines as unavailable, which refunds them to the dealer's wallet
 * by rule. Delivered lines are never touched here; refunding those is the owner's call.
 */
export async function markUnavailable(number: number, count: number, reason: string): Promise<ActionState> {
  await requireStaff()
  const parsed = z
    .object({
      number: orderNumber,
      count: z.number().int().min(1, "Enter how many lines to mark."),
      reason: z.string().trim().min(1, "Write a short reason.").max(200, "Keep the reason under 200 characters."),
    })
    .safeParse({ number, count, reason })
  if (!parsed.success) return { error: parsed.error.issues[0]!.message }

  const { supabase, order } = await openOrder(parsed.data.number)
  if (!order) return { error: "That order no longer exists." }
  if (order.status !== "processing") return { error: "This order is no longer waiting for numbers." }

  const { data: waiting } = await supabase
    .from("order_lines")
    .select("id")
    .eq("order_id", order.id)
    .eq("status", "waiting")
    .order("position", { ascending: false })
    .limit(parsed.data.count)
  if (!waiting?.length) return { error: "There is nothing left to refund on this order." }
  if (waiting.length < parsed.data.count) return { error: `Only ${plural(waiting.length, "line")} still waiting. Enter that many or fewer.` }

  const { data, error } = await supabase.rpc("refund_lines", {
    p_order_id: order.id,
    p_line_ids: waiting.map((l) => l.id),
    p_reason: parsed.data.reason,
    // Only lines still waiting: if one was filled since we read them, nothing is refunded.
    p_waiting_only: true,
  })
  if (error) return { error: errorMessage(error) }
  const result = data?.[0]
  if (!result) return { error: "Nothing was refunded." }

  if (result.status !== "processing") after(() => notifyOrderSettled(order.id))
  refresh(order.number)
  return { done: `${plural(result.refunded, "line")} marked unavailable and refunded to the dealer.` }
}
