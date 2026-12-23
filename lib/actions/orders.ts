"use server"

import { after } from "next/server"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"

import { requireDealer } from "@/lib/auth"
import { errorMessage } from "@/lib/errors"
import { notifyOrderPlaced } from "@/lib/notify"
import { sendToSupplier } from "@/lib/suppliers"
import { createClient } from "@/lib/supabase/server"

export type OrderFormState = { error?: string; fieldErrors?: Record<string, string> }

const orderSchema = z.object({
  request_id: z.string().uuid("Reload the page and place the order again."),
  carrier_id: z.string().uuid("Pick a carrier."),
  zip: z.string().trim().regex(/^\d{5}$/, "Enter a 5-digit zip code."),
  area_code: z.string().trim().regex(/^[2-9]\d{2}$/, "Enter a 3-digit US area code."),
  quantity: z.coerce.number({ error: "Enter the quantity as a number." }).int("Enter a whole number.").min(1, "Enter a quantity of 1 or more.").max(100000, "That quantity is too large."),
})

/** Places an order paid from the wallet. The database checks balance and price; this only validates input. */
export async function placeOrder(_: OrderFormState, form: FormData): Promise<OrderFormState> {
  await requireDealer()
  const parsed = orderSchema.safeParse(Object.fromEntries(form))
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message
    return { fieldErrors }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc("place_order", {
    p_request_id: parsed.data.request_id,
    p_carrier_id: parsed.data.carrier_id,
    p_zip: parsed.data.zip,
    p_area_code: parsed.data.area_code,
    p_quantity: parsed.data.quantity,
  })
  const order = data?.[0]
  if (error || !order) return { error: errorMessage(error, "The order could not be placed. Nothing was taken from your wallet.") }

  // A repeated request returns the order it already placed: no second charge and no second email.
  if (!order.repeated)
    after(async () => {
      await notifyOrderPlaced(order.order_id)
      // Automatic carriers ask their supplier first; anything it cannot deliver goes to the queue.
      if (order.fulfilment === "automatic") await sendToSupplier(order.order_id)
    })
  revalidatePath("/portal", "layout")
  redirect(`/portal/orders/${order.order_number}?placed=1`)
}
