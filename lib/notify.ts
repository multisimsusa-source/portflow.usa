import "server-only"

import { sendEmail } from "@/lib/email"
import { fillNeededEmail, newOrderEmail, orderCompletedEmail } from "@/lib/emails"
import { createAdminClient } from "@/lib/supabase/admin"

/** Who gets which email. Recipients come from active profiles, never from user input. */

async function emailsOf(role: "admin" | "agent") {
  const { data } = await createAdminClient().from("profiles").select("email").eq("role", role).eq("active", true)
  return (data ?? []).map((p) => p.email)
}

export const adminEmails = () => emailsOf("admin")

type OrderRow = {
  id: string
  number: number
  dealer_id: string
  dealer_name: string
  carrier_name: string
  zip: string
  area_code: string
  quantity: number
  total_cents: number
  delivered_count: number
  refunded_count: number
  fulfilment: "automatic" | "manual"
}

async function loadOrder(orderId: string): Promise<OrderRow | null> {
  const { data } = await createAdminClient()
    .from("orders")
    .select("id, number, dealer_id, dealer_name, carrier_name, zip, area_code, quantity, total_cents, delivered_count, refunded_count, fulfilment")
    .eq("id", orderId)
    .maybeSingle()
  return data
}

/** A dealer placed an order: the owner always hears; agents only when it needs hands. */
export async function notifyOrderPlaced(orderId: string) {
  const order = await loadOrder(orderId)
  if (!order) return
  const jobs = [sendEmail({ to: await adminEmails(), ...newOrderEmail(order) })]
  if (order.fulfilment === "manual") jobs.push(sendEmail({ to: await emailsOf("agent"), ...fillNeededEmail(order, "manual") }))
  await Promise.all(jobs)
}

/** An automatic order fell back to the queue (supplier error, shortfall or timeout). */
export async function notifyMovedToQueue(orderId: string) {
  const order = await loadOrder(orderId)
  if (!order) return
  const to = [...(await adminEmails()), ...(await emailsOf("agent"))]
  await sendEmail({ to, ...fillNeededEmail(order, "supplier") })
}

/** The order is settled (completed, partly completed or refunded): tell the dealer. */
export async function notifyOrderSettled(orderId: string) {
  const order = await loadOrder(orderId)
  if (!order) return
  const { data: dealer } = await createAdminClient().from("profiles").select("email").eq("id", order.dealer_id).maybeSingle()
  if (!dealer) return
  await sendEmail({
    to: dealer.email,
    ...orderCompletedEmail({ ...order, delivered: order.delivered_count, refunded: order.refunded_count }),
  })
}
