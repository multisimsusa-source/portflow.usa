import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ExportButtons } from "@/components/patterns/export-buttons"
import { PageHeader } from "@/components/patterns/page-header"
import { RefundLines, type AdminLine } from "@/components/admin/refund-lines"
import { FactList, Stat, StatGrid } from "@/components/patterns/stat"
import { OrderStatusTag } from "@/components/patterns/status-tag"
import { requireAdmin } from "@/lib/auth"
import { dateTime, money, orderRef, orderTitle, parseOrderRef, plural } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

type Props = { params: Promise<{ number: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: orderTitle((await params).number) }
}

export default async function AdminOrderPage({ params }: Props) {
  await requireAdmin()
  const { number } = await params
  const ref = parseOrderRef(number)
  if (!ref) notFound()
  if (!ref.isCanonical) redirect(`/admin/orders/${ref.number}`)

  const supabase = await createClient()
  const { data: order } = await supabase
    .from("orders")
    .select(
      "id, number, dealer_id, dealer_name, carrier_name, zip, area_code, quantity, unit_price_cents, total_cents, status, fulfilment, delivered_count, refunded_count, validity_days, created_at, completed_at, queued_at"
    )
    .eq("number", ref.number)
    .maybeSingle()
  if (!order) notFound()
  // A refunded delivered line keeps its account number and PIN only in the owner's table.
  const [{ data: rows }, { data: kept }] = await Promise.all([
    supabase
      .from("order_lines")
      .select("id, position, status, phone, account_number, pin, valid_until, refund_reason")
      .eq("order_id", order.id)
      .order("position"),
    supabase.from("refunded_line_credentials").select("line_id, account_number, pin").eq("order_id", order.id),
  ])
  const keptBy = new Map((kept ?? []).map((k) => [k.line_id, k]))
  const lines: AdminLine[] = (rows ?? []).map((l) => {
    const k = keptBy.get(l.id)
    return k ? { ...l, account_number: k.account_number, pin: k.pin } : l
  })

  const waiting = order.quantity - order.delivered_count - order.refunded_count
  const refundedCents = order.refunded_count * order.unit_price_cents

  return (
    <VStack gap={8}>
      <PageHeader
        breadcrumbs={[{ href: "/admin/orders", label: "Orders" }, { label: orderRef(order.number), isMono: true }]}
        title={orderRef(order.number)}
        isTitleMono
        status={<OrderStatusTag status={order.status} />}
        actions={
          <HStack gap={2} wrap="wrap">
            {order.status === "processing" && order.queued_at && (
              <Button
                href={`/admin/queue/${order.number}`}
                variant="secondary"
                label="Open in queue"
              />
            )}
            <ExportButtons
              href={`/api/export/${order.number}`}
              isDisabled={order.delivered_count === 0}
            />
          </HStack>
        }
        description={
          <>
            <Link
              href={`/admin/dealers/${order.dealer_id}`}
              color="primary"
              weight="medium"
              type="inherit"
            >
              {order.dealer_name}
            </Link>{" "}
            ordered {plural(order.quantity, "number")} of {order.carrier_name}{" "}
            in area code{" "}
            <Text type="inherit" className="num">
              {order.area_code}
            </Text>
            , zip{" "}
            <Text type="inherit" className="num">
              {order.zip}
            </Text>
            . Placed {dateTime(order.created_at)}.
          </>
        }
      />

      <VStack gap={5}>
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
                ? `${money(refundedCents)} refunded`
                : undefined
            }
          />
          <Stat
            label="Total paid"
            value={money(order.total_cents)}
            sub={`${money(order.unit_price_cents)} each`}
          />
        </StatGrid>
        <FactList
          facts={[
            {
              label: "Fulfilment",
              value:
                order.fulfilment === "automatic"
                  ? order.queued_at
                    ? "Automatic, then by hand"
                    : "Automatic"
                  : "By hand",
            },
            {
              label: "Valid for",
              value: `${plural(order.validity_days, "day")} from delivery`,
            },
            {
              label: "Finished",
              value: order.completed_at
                ? dateTime(order.completed_at)
                : "Not yet",
            },
          ]}
        />
      </VStack>

      <RefundLines
        key={`${order.delivered_count}-${order.refunded_count}`}
        orderId={order.id}
        number={order.number}
        lines={lines}
        unitCents={order.unit_price_cents}
      />
    </VStack>
  )
}
