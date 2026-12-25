import "server-only"

import { notifyMovedToQueue, notifyOrderSettled } from "@/lib/notify"
import { supplierFor } from "@/lib/suppliers/registry"
import type { SupplierResult } from "@/lib/suppliers/types"
import { createAdminClient } from "@/lib/supabase/admin"

export type { Supplier, SupplierOrder, SupplierResult } from "@/lib/suppliers/types"

/** How long one supplier request may take before the order goes to the queue. */
const REQUEST_TIMEOUT_MS = 60_000

/**
 * Sends an Automatic order to its carrier's supplier, right after it is placed.
 * Every number that comes back is saved through `fill_lines` (service role). On an error,
 * a shortfall, a timeout or a refused answer, the rest of the order moves to the queue and
 * the team is emailed. The cron at /api/cron/supplier-timeouts is the backstop if this
 * never finishes (for example the server stopped mid-request).
 */
export async function sendToSupplier(orderId: string) {
  const db = createAdminClient()
  const { data: order } = await db
    .from("orders")
    .select("id, number, zip, area_code, quantity, delivered_count, refunded_count, status, fulfilment, queued_at, carriers(slug, name)")
    .eq("id", orderId)
    .maybeSingle()
  if (!order || order.fulfilment !== "automatic" || order.status !== "processing" || order.queued_at) return

  const carrier = order.carriers
  // No carrier row to route by: the team fills it by hand.
  if (!carrier) return void (await queue(order.id))
  const waiting = order.quantity - order.delivered_count - order.refunded_count
  const supplier = supplierFor(carrier.slug)

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  let result: SupplierResult
  try {
    result = await Promise.race([
      supplier.requestLines(
        { id: order.id, number: order.number, carrierSlug: carrier.slug, carrierName: carrier.name, zip: order.zip, areaCode: order.area_code, quantity: waiting },
        controller.signal
      ),
      new Promise<SupplierResult>((resolve) =>
        controller.signal.addEventListener("abort", () => resolve({ error: "timed out" }))
      ),
    ])
  } catch {
    result = { error: "adapter threw" }
  } finally {
    clearTimeout(timer)
  }

  let filled = 0
  if ("lines" in result && result.lines.length) {
    const lines = result.lines.slice(0, waiting)
    const { data, error } = await db.rpc("fill_lines", { p_order_id: order.id, p_lines: lines })
    if (error) {
      // Only the error key: the supplier's lines carry account numbers and PINs.
      console.error(`[supplier] ${supplier.name} answer for order ${order.number} refused: ${error.message.split(":")[0]}`)
    } else {
      filled = data?.[0]?.filled ?? 0
      if (data?.[0]?.status !== "processing") return void (await notifyOrderSettled(order.id))
    }
  } else if ("error" in result && supplier.name !== "none") {
    console.error(`[supplier] ${supplier.name} failed for order ${order.number}: ${result.error}`)
  }

  if (filled < waiting) await queue(order.id)
}

/** Hands what is still waiting to the team's queue and tells them, once. */
async function queue(orderId: string) {
  const { data: moved } = await createAdminClient().rpc("move_to_queue", { p_order_id: orderId })
  if (moved) await notifyMovedToQueue(orderId)
}
