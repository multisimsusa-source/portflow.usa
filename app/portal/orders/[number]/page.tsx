import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import { FormAlert } from "@/components/patterns/form-alert"
import { OrderStatusTag } from "@/components/patterns/status-tag"
import { OrderLines, type Line } from "@/components/portal/order-lines"
import { requireDealer } from "@/lib/auth"
import { ORDER_COLUMNS } from "@/lib/data/portal"
import { dateTime, money, orderRef, plural } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

type Props = { params: Promise<{ number: string }>; searchParams: Promise<{ placed?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Order ${orderRef(Number((await params).number))}` }
}

export default async function OrderPage({ params, searchParams }: Props) {
  await requireDealer()
  const [{ number }, { placed }] = await Promise.all([params, searchParams])
  if (!/^\d+$/.test(number)) notFound()

  const supabase = await createClient()
  const { data: order } = await supabase.from("orders").select(ORDER_COLUMNS).eq("number", Number(number)).maybeSingle()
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
        <Link href="/portal/orders" className="inline-flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon className="size-4" aria-hidden />
          Orders
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="type-page-title num">{orderRef(order.number)}</h1>
          <OrderStatusTag status={order.status} />
        </div>
        <p className="text-sm text-muted-foreground">
          {plural(order.quantity, "number")} of {order.carrier_name} in area code <span className="num">{order.area_code}</span>, placed{" "}
          {dateTime(order.created_at)}
        </p>
      </div>

      {placed && order.status === "processing" && (
        <FormAlert tone="success">
          Order placed. {money(order.total_cents)} was taken from your wallet. Numbers appear below as they are filled; you can leave this page and come back.
        </FormAlert>
      )}

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-4">
        <Stat label="Delivered" value={`${order.delivered_count} of ${order.quantity}`} />
        <Stat label="Waiting" value={String(waiting)} tone={waiting > 0 ? "live" : undefined} />
        <Stat label="Refunded" value={order.refunded_count ? `${order.refunded_count} (${money(refundedCents)})` : "0"} />
        <Stat label="Total paid" value={money(order.total_cents)} sub={`${money(order.unit_price_cents)} each`} />
        <Stat label="Carrier" value={order.carrier_name} sans />
        <Stat label="Zip code" value={order.zip} />
        <Stat label="Area code" value={order.area_code} />
        <Stat label="Valid for" value={plural(order.validity_days, "day")} sans sub="from delivery" />
      </dl>

      <OrderLines orderId={order.id} number={order.number} initial={(lines ?? []) as Line[]} />
    </div>
  )
}

function Stat({ label, value, sub, sans, tone }: { label: string; value: string; sub?: string; sans?: boolean; tone?: "live" }) {
  return (
    <div className="flex flex-col gap-1 bg-card px-4 py-3.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={`${sans ? "" : "num "}font-semibold ${tone === "live" ? "text-live-ink" : ""}`}>{value}</dd>
      {sub && <dd className="text-xs text-muted-foreground">{sub}</dd>}
    </div>
  )
}
