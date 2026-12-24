import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Banner } from "@astryxdesign/core/Banner"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { PageHeader } from "@/components/patterns/page-header"
import { Stat, StatGrid } from "@/components/patterns/stat"
import { OrderStatusTag } from "@/components/patterns/status-tag"
import { OrderLines, type Line } from "@/components/portal/order-lines"
import { requireDealer } from "@/lib/auth"
import { ORDER_COLUMNS } from "@/lib/data/portal"
import { dateTime, money, orderRef, plural } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

type Props = {
  params: Promise<{ number: string }>
  searchParams: Promise<{ placed?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Order ${orderRef(Number((await params).number))}` }
}

export default async function OrderPage({ params, searchParams }: Props) {
  await requireDealer()
  const [{ number }, { placed }] = await Promise.all([params, searchParams])
  if (!/^\d+$/.test(number)) notFound()

  const supabase = await createClient()
  const { data: order } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("number", Number(number))
    .maybeSingle()
  if (!order) notFound()
  const { data: lines } = await supabase
    .from("order_lines")
    .select(
      "id, position, status, phone, account_number, pin, valid_until, refund_reason"
    )
    .eq("order_id", order.id)
    .order("position")

  const waiting = order.quantity - order.delivered_count - order.refunded_count
  const refundedCents = order.refunded_count * order.unit_price_cents

  return (
    <VStack gap={8}>
      <PageHeader
        back={{ href: "/portal/orders", label: "Orders" }}
        title={orderRef(order.number)}
        isTitleMono
        status={<OrderStatusTag status={order.status} />}
        description={
          <>
            {plural(order.quantity, "number")} of {order.carrier_name} in area
            code{" "}
            <Text type="inherit" className="num">
              {order.area_code}
            </Text>
            , zip{" "}
            <Text type="inherit" className="num">
              {order.zip}
            </Text>
            . Placed {dateTime(order.created_at)}. Valid for{" "}
            {plural(order.validity_days, "day")} from delivery.
          </>
        }
      />

      {placed && order.status === "processing" && (
        <VStack className="motion-enter">
          <Banner
            role="status"
            status="success"
            title={`Order placed. ${money(order.total_cents)} was charged to your wallet.`}
            description="Numbers appear below as they are delivered; you can leave this page and come back."
            collapsible={false}
            isDismissable
            dismissLabel="Dismiss"
          />
        </VStack>
      )}

      <StatGrid>
        <Stat
          label="Delivered"
          value={order.delivered_count}
          of={order.quantity}
        />
        <Stat
          label="Waiting"
          value={waiting}
          tone={waiting > 0 ? "live" : undefined}
        />
        <Stat
          label="Refunded"
          value={order.refunded_count}
          sub={
            order.refunded_count
              ? `${money(refundedCents)} refunded to your wallet`
              : undefined
          }
        />
        <Stat
          label="Total paid"
          value={money(order.total_cents)}
          sub={`${money(order.unit_price_cents)} each`}
        />
      </StatGrid>

      <OrderLines
        orderId={order.id}
        number={order.number}
        initial={(lines ?? []) as Line[]}
      />
    </VStack>
  )
}
