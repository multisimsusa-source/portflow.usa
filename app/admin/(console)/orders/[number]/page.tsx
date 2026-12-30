import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ExportButtons } from "@/components/patterns/export-buttons"
import { PageHeader } from "@/components/patterns/page-header"
import { RefundLines, type AdminLine } from "@/components/admin/refund-lines"
import { LineMap } from "@/components/admin/ops/line-map"
import { OrderSteps, type OrderStep } from "@/components/admin/ops/order-steps"
import { CarrierMark, carrierSlug } from "@/components/patterns/carrier-mark"
import { FactList } from "@/components/patterns/stat"
import { OrderStatusTag } from "@/components/patterns/status-tag"
import { requireAdmin } from "@/lib/auth"
import { dateTime, money, orderRef, orderTitle, parseOrderRef, plural } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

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

  const progress = `${order.delivered_count}/${order.quantity}`
  const settled = [
    `${order.delivered_count} of ${order.quantity} delivered`,
    order.refunded_count ? `${order.refunded_count} refunded` : "",
  ]
    .filter(Boolean)
    .join(", ")
  const steps: OrderStep[] = [
    { label: "Placed", detail: dateTime(order.created_at), state: "done" },
    ...(order.queued_at
      ? [{ label: "Joined the queue", detail: dateTime(order.queued_at), state: "done" as const }]
      : []),
    { label: "Filled", detail: settled, state: waiting > 0 ? "now" : "done" },
    {
      label: "Finished",
      detail: order.completed_at ? dateTime(order.completed_at) : "Not yet",
      state: order.completed_at ? "done" : "next",
    },
  ]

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

      <div className="cascade grid gap-4 lg:grid-cols-12">
        {/* How far it has come: the count, then every line as a cell. The money stands under it. */}
        <div data-carrier={carrierSlug(order.carrier_name)} className="panel ops-record flex min-w-0 flex-col gap-8 p-6 pt-8 md:p-9 lg:col-span-8">
          <HStack justify="between" align="start" gap={4}>
            <VStack gap={1}>
              <Text size="lg" weight="semibold">
                Delivered
              </Text>
              <span className="sr-only">{settled}</span>
            </VStack>
            <CarrierMark name={order.carrier_name} slug={carrierSlug(order.carrier_name)} logoUrl={null} index={0} />
          </HStack>
          <div aria-hidden className="ops-fit">
            <span className="figure ops-fit-figure ops-record-figure block" style={{ "--len": Math.max(4, progress.length) } as React.CSSProperties}>
              {order.delivered_count}
              <span className="text-muted-foreground">/{order.quantity}</span>
            </span>
          </div>
          <LineMap lines={lines.map((l) => l.status)} />
          <dl className="grid grid-cols-2 gap-6 border-t pt-6 md:grid-cols-3">
            <Fact label="Waiting" isLive={waiting > 0}>
              {waiting}
            </Fact>
            <Fact label="Refunded" sub={order.refunded_count ? `${money(refundedCents)} refunded` : undefined}>
              {order.refunded_count}
            </Fact>
            <Fact label="Total paid" sub={`${money(order.unit_price_cents)} each`}>
              {money(order.total_cents)}
            </Fact>
          </dl>
        </div>

        <VStack as="section" aria-labelledby="so-far" gap={6} className="min-w-0 py-2 lg:col-span-4 lg:pl-6">
          <Heading level={2} id="so-far" className="ops-title">
            So far
          </Heading>
          <OrderSteps steps={steps} />
          <div className="border-t pt-6">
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
              ]}
            />
          </div>
        </VStack>
      </div>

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

function Fact({ label, sub, isLive = false, children }: { label: string; sub?: string; isLive?: boolean; children: number | string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 max-md:last:col-span-2">
      <dt>
        <Text color="secondary" weight="medium">
          {label}
        </Text>
      </dt>
      <dd className={cn("figure text-4xl", isLive && "text-live-ink")}>{children}</dd>
      {sub && (
        <dd>
          <Text type="supporting">{sub}</Text>
        </dd>
      )}
    </div>
  )
}
