import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { Banner } from "@astryxdesign/core/Banner"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { PageHeader } from "@/components/patterns/page-header"
import {
  LiveOrder,
  LiveOrderStats,
  LiveOrderStatus,
  OrderLines,
  type Line,
} from "@/components/portal/order-lines"
import { requireDealer } from "@/lib/auth"
import { ORDER_COLUMNS } from "@/lib/data/portal"
import {
  dateTime,
  money,
  orderRef,
  orderTitle,
  parseOrderRef,
  plural,
  renderedAt,
} from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

type Props = {
  params: Promise<{ number: string }>
  searchParams: Promise<{ placed?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: orderTitle((await params).number) }
}

export default async function OrderPage({ params, searchParams }: Props) {
  await requireDealer()
  const [{ number }, { placed }] = await Promise.all([params, searchParams])
  const ref = parseOrderRef(number)
  if (!ref) notFound()
  // "PF-1013" (as the number is shown) opens the same page as "1013".
  if (!ref.isCanonical)
    redirect(`/portal/orders/${ref.number}${placed ? "?placed=1" : ""}`)

  const supabase = await createClient()
  const { data: order } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("number", ref.number)
    .maybeSingle()
  if (!order) notFound()
  const { data: lines } = await supabase
    .from("order_lines")
    .select(
      "id, position, status, phone, account_number, pin, valid_until, refund_reason"
    )
    .eq("order_id", order.id)
    .order("position")

  // "Order placed" stays until the dealer dismisses it (it doesn't vanish when the order
  // completes, under a hand reaching for Copy), but not on a bookmarked link days later.
  const justPlaced =
    placed !== undefined &&
    renderedAt() - Date.parse(order.created_at) < 30 * 60_000

  return (
    <LiveOrder orderId={order.id} initial={(lines ?? []) as Line[]}>
      <VStack gap={8}>
        <PageHeader
          breadcrumbs={[{ href: "/portal/orders", label: "Orders" }, { label: orderRef(order.number) }]}
          title={orderRef(order.number)}
          isTitleMono
          status={
            <LiveOrderStatus status={order.status} quantity={order.quantity} />
          }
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

        {justPlaced && (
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

        <LiveOrderStats
          quantity={order.quantity}
          unitPriceCents={order.unit_price_cents}
          totalCents={order.total_cents}
          carrierName={order.carrier_name}
        />

        <OrderLines number={order.number} />
      </VStack>
    </LiveOrder>
  )
}
