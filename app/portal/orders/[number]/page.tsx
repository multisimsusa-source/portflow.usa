import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"
import { ArrowLeftIcon } from "lucide-react"

import { FormAlert } from "@/components/patterns/form-alert"
import { Stat } from "@/components/patterns/stat"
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
    <VStack gap={8}>
      <VStack gap={4}>
        <Link href="/portal/orders" color="secondary" className="self-start">
          <HStack gap={1.5} align="center" as="span">
            <ArrowLeftIcon className="size-4" aria-hidden />
            Orders
          </HStack>
        </Link>
        <HStack gap={3} align="center" wrap="wrap">
          <Heading level={1} className="num">
            {orderRef(order.number)}
          </Heading>
          <OrderStatusTag status={order.status} />
        </HStack>
        <Text type="supporting" as="p">
          {plural(order.quantity, "number")} of {order.carrier_name} in area code <Text type="inherit" className="num">{order.area_code}</Text>, placed{" "}
          {dateTime(order.created_at)}
        </Text>
      </VStack>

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
    </VStack>
  )
}
