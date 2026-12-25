"use server"

import { after } from "next/server"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"

import { fieldErrors } from "@/lib/actions/shared"
import { checkAreaCode } from "@/lib/area-codes"
import { requireDealer } from "@/lib/auth"
import { errorMessage } from "@/lib/errors"
import { money } from "@/lib/format"
import { MAX_ORDER_QUANTITY } from "@/lib/limits"
import { notifyOrderPlaced } from "@/lib/notify"
import { sendToSupplier } from "@/lib/suppliers"
import { createClient } from "@/lib/supabase/server"

export type OrderFormState = {
  error?: string
  fieldErrors?: Record<string, string>
  /** The carrier's price changed after the form loaded: the new unit price, to show and confirm. */
  priceChanged?: { carrierId: string; unitCents: number }
}

const orderSchema = z.object({
  request_id: z.string().uuid("Reload the page and place the order again."),
  carrier_id: z.string().uuid("Pick a carrier."),
  // The unit price on the dealer's screen; the database refuses the order if it is not the price now.
  unit_cents: z.coerce.number().int().min(0, "Reload the page and place the order again."),
  zip: z.string().trim().regex(/^\d{5}$/, "Enter a 5-digit zip code."),
  area_code: z
    .string()
    .trim()
    .superRefine((code, ctx) => {
      const check = checkAreaCode(code)
      if (check.status !== "valid") ctx.addIssue({ code: "custom", message: check.status === "incomplete" ? "Enter a 3-digit US area code." : `${check.message}.` })
    }),
  quantity: z.coerce
    .number({ error: "Enter the quantity as a number." })
    .int("Enter a whole number.")
    .min(1, "Enter a quantity of 1 or more.")
    .max(MAX_ORDER_QUANTITY, `You can order up to ${MAX_ORDER_QUANTITY.toLocaleString("en-US")} numbers per order.`),
})

/** Places an order paid from the wallet. The database checks balance and price; this only validates input. */
export async function placeOrder(_: OrderFormState, form: FormData): Promise<OrderFormState> {
  await requireDealer()
  const parsed = orderSchema.safeParse(Object.fromEntries(form))
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc("place_order", {
    p_request_id: parsed.data.request_id,
    p_carrier_id: parsed.data.carrier_id,
    p_zip: parsed.data.zip,
    p_area_code: parsed.data.area_code,
    p_quantity: parsed.data.quantity,
    p_expected_unit_cents: parsed.data.unit_cents,
  })
  const order = data?.[0]
  const [key, detail] = (error?.message ?? "").split(":")
  if (key === "price_changed" && /^\d+$/.test(detail?.trim() ?? "")) {
    const unitCents = Number(detail)
    return {
      error: `The price for this carrier changed to ${money(unitCents)}. Check the total and place the order again.`,
      priceChanged: { carrierId: parsed.data.carrier_id, unitCents },
    }
  }
  if (error || !order) return { error: errorMessage(error, "The order could not be placed. Nothing was taken from your wallet.") }

  // A repeated request returns the order it already placed: no second charge and no second email.
  if (!order.repeated)
    after(async () => {
      // Automatic carriers ask their supplier (anything it cannot deliver goes to the queue).
      // It starts first and alongside the emails, so a slow mail provider never delays it.
      await Promise.allSettled([
        order.fulfilment === "automatic" ? sendToSupplier(order.order_id) : undefined,
        notifyOrderPlaced(order.order_id),
      ])
    })
  revalidatePath("/portal", "layout")
  redirect(`/portal/orders/${order.order_number}?placed=1`)
}
