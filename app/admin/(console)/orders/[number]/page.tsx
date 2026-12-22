import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import { RefundLines, type AdminLine } from "@/components/admin/refund-lines"
import { Stat } from "@/components/patterns/stat"
import { OrderStatusTag } from "@/components/patterns/status-tag"
import { requireAdmin } from "@/lib/auth"
import { dateTime, money, orderRef, plural } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

type Props = { params: Promise<{ number: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Order ${orderRef(Number((await params).number))}` }
}

export default async function AdminOrderPage({ params }: Props) {
  await requireAdmin()
  const { number } = await params
  if (!/^\d{1,12}$/.test(number)) notFound()

  const supabase = await createClient()
  const { data: order } = await supabase
    .from("orders")
    .select(
      "id, number, dealer_id, dealer_name, carrier_name, zip, area_code, quantity, unit_price_cents, total_cents, status, fulfilment, delivered_count, refunded_count, validity_days, created_at, completed_at, queued_at"
    )
    .eq("number", Number(number))
    .maybeSingle()
  if (!order) notFound()
  const { data: lines } = await supabase
    .from("order_lines")
    .select("id, position, status, phone, account_number, pin, valid_until, refund_reason")
    .eq("order_id", order.id)
    .order("position")

  const waiting = order.quantity - order.delivered_count - order.refunded_count
  const refundedCents = order.refunded_count * order.unit_price_cents

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Link href="/admin/orders" className="inline-flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon className="size-4" aria-hidden />
          Orders
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="type-page-title num">{orderRef(order.number)}</h1>
          <OrderStatusTag status={order.status} />
        </div>
        <p className="text-sm text-muted-foreground">
          <Link href={`/admin/dealers/${order.dealer_id}`} className="font-medium text-foreground hover:text-primary">
            {order.dealer_name}
          </Link>{" "}
          ordered {plural(order.quantity, "number")} of {order.carrier_name} in area code <span className="num">{order.area_code}</span>,{" "}
          {dateTime(order.created_at)}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-4">
        <Stat label="Delivered" value={`${order.delivered_count} of ${order.quantity}`} />
        <Stat label="Waiting" value={String(waiting)} tone={waiting > 0 ? "live" : undefined} />
        <Stat label="Refunded" value={order.refunded_count ? `${order.refunded_count} (${money(refundedCents)})` : "0"} />
        <Stat label="Total paid" value={money(order.total_cents)} sub={`${money(order.unit_price_cents)} each`} />
        <Stat label="Zip code" value={order.zip} />
        <Stat label="Supplied by" value={order.fulfilment === "automatic" ? (order.queued_at ? "Your team, after the supplier" : "Supplier") : "Your team"} sans />
        <Stat label="Valid for" value={plural(order.validity_days, "day")} sans sub="from delivery" />
        <Stat label="Finished" value={order.completed_at ? dateTime(order.completed_at) : "Not yet"} sans />
      </dl>

      <RefundLines key={`${order.delivered_count}-${order.refunded_count}`} orderId={order.id} lines={(lines ?? []) as AdminLine[]} unitCents={order.unit_price_cents} />
    </div>
  )
}
