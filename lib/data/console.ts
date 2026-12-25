import "server-only"

import { cache } from "react"

import { createClient } from "@/lib/supabase/server"

/** Console reads shared by the layout and its pages. cache() runs each once per request. */

/** The by-hand queue (no prices), oldest first, with what each order still waits for. */
export const getQueue = cache(async () => {
  const supabase = await createClient()
  const { data } = await supabase.rpc("staff_queue")
  const orders = (data ?? []).map((o) => ({ ...o, waiting: o.quantity - o.delivered_count - o.refunded_count }))
  return { orders, waiting: orders.reduce((n, o) => n + o.waiting, 0) }
})
