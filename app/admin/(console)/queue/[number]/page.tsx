import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { PageHeader } from "@/components/patterns/page-header"
import { FillLines } from "@/components/admin/fill-lines"
import { MarkUnavailable } from "@/components/admin/mark-unavailable"
import { TicketCode, TicketSurface, WaitChip } from "@/components/admin/ops/ticket"
import { ValueChange } from "@/components/patterns/value-change"
import { LineStatusTag, OrderStatusTag } from "@/components/patterns/status-tag"
import { requireStaff } from "@/lib/auth"
import { dateTime, orderRef, orderTitle, parseOrderRef, phone, plural, renderedAt } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

type Props = { params: Promise<{ number: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: orderTitle((await params).number, "Fill") }
}

/** One queued order: paste or upload its numbers, or mark what can't be found. No prices here. */
export default async function FillOrderPage({ params }: Props) {
  const session = await requireStaff()
  const owner = session.role === "admin"
  const { number } = await params
  const ref = parseOrderRef(number)
  if (!ref) notFound()
  if (!ref.isCanonical) redirect(`/admin/queue/${ref.number}`)

  const supabase = await createClient()
  const { data } = await supabase.rpc("staff_order", {
    p_number: ref.number,
  })
  const order = data?.[0]
  // Agents open only orders waiting in the queue (their lines carry PINs). One they just
  // finished drops out of reach, so they see that it is done rather than a missing page.
  if (!order && !owner)
    return (
      <VStack gap={8}>
        <PageHeader
          breadcrumbs={[{ href: "/admin/queue", label: "Queue" }, { label: orderRef(ref.number), isMono: true }]}
          title={orderRef(ref.number)}
          isTitleMono
        />
        <Banner
          status="success"
          title="Nothing left to fill"
          description="This order is no longer in the queue. Its lines are delivered or refunded, or the supplier is still filling it."
          collapsible={false}
        />
      </VStack>
    )
  if (!order) notFound()
  const { data: lines } = await supabase
    .from("order_lines")
    .select("id, position, status, phone, account_number, pin, refund_reason")
    .eq("order_id", order.id)
    .order("position")

  const waiting = order.quantity - order.delivered_count - order.refunded_count
  const open = order.status === "processing"
  const inQueue = open && order.queued_at
  const now = renderedAt()
  // The same ticket the queue shows: what to look up, how many are left, how long it has waited.
  const ticket = (
    <TicketSurface carrier={order.carrier_name} aria-label="Order to fill" className="ops-ticket-short @container">
      <div className="grid @2xl:grid-cols-[1fr_auto]">
        <div className="p-5 sm:p-6">
          <TicketCode carrier={order.carrier_name} areaCode={order.area_code} zip={order.zip} />
        </div>
        <dl className="ops-stub flex min-w-0 flex-col justify-end gap-4 border-t p-5 sm:p-6 @2xl:w-80 @2xl:border-t-0 @2xl:border-l">
          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-col-reverse gap-2">
              <dt>
                <Text weight="semibold">Waiting</Text>
              </dt>
              <dd className="figure text-7xl">
                <ValueChange value={waiting}>{waiting}</ValueChange>
              </dd>
            </div>
            <div className="flex flex-col items-end gap-2">
              <dt>
                <Text weight="semibold">In queue</Text>
              </dt>
              <dd>{inQueue ? <WaitChip since={order.queued_at!} now={now} /> : <Text>Not queued</Text>}</dd>
            </div>
          </div>
          <div aria-hidden className="meter" style={{ "--part": order.delivered_count / order.quantity } as React.CSSProperties}>
            <span />
          </div>
          <div className="flex justify-between gap-4">
            <div className="flex gap-1.5">
              <dt>
                <Text>Delivered</Text>
              </dt>
              <dd>
                <Text weight="bold" className="num">
                  {order.delivered_count} of {order.quantity}
                </Text>
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt>
                <Text>Refunded</Text>
              </dt>
              <dd>
                <Text weight="bold" className="num">
                  {order.refunded_count}
                </Text>
              </dd>
            </div>
          </div>
        </dl>
      </div>
    </TicketSurface>
  )

  return (
    <VStack gap={8}>
      <PageHeader
        breadcrumbs={[{ href: "/admin/queue", label: "Queue" }, { label: orderRef(order.number), isMono: true }]}
        title={orderRef(order.number)}
        isTitleMono
        status={<OrderStatusTag status={order.status} />}
        actions={
          owner && (
            <Button
              href={`/admin/orders/${order.number}`}
              variant="secondary"
              label="View order"
            />
          )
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
            {owner ? ` for ${order.dealer_name}` : ""}. Placed{" "}
            {dateTime(order.created_at)}.
          </>
        }
      />

      {inQueue ? (
        // The ticket and the way out stand beside the bench on wide screens; on narrower ones the
        // ticket comes first, then the paste box.
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_23rem]">
          <VStack className="min-w-0 xl:col-start-2 xl:row-start-1">{ticket}</VStack>
          <VStack className="min-w-0 xl:col-start-1 xl:row-span-2 xl:row-start-1">
            <FillLines
              number={order.number}
              waiting={waiting}
              pinMin={order.pin_min_length}
              pinMax={order.pin_max_length}
            />
          </VStack>
          <VStack className="min-w-0 xl:col-start-2 xl:row-start-2">
            <MarkUnavailable
              number={order.number}
              waiting={waiting}
            />
          </VStack>
        </div>
      ) : open ? (
        <Banner
          status="info"
          title="The supplier is filling this order"
          description="It moves to the queue if the supplier does not deliver before the timeout."
          collapsible={false}
        />
      ) : (
        <Banner
          status="success"
          title="Nothing left to fill"
          description="All lines are delivered or refunded. The dealer has been emailed."
          collapsible={false}
        />
      )}
      {!inQueue && ticket}

      <VStack as="section" aria-labelledby="lines-heading" gap={4}>
        <Heading level={2} id="lines-heading" className="ops-title">
          Lines
        </Heading>
        <Card padding={0} className="ops-lines">
          <Table density="compact">
            <TableHeader>
              <TableRow isHeaderRow>
                <TableHeaderCell scope="col" className="pl-4">
                  Line
                </TableHeaderCell>
                <TableHeaderCell scope="col">Status</TableHeaderCell>
                <TableHeaderCell scope="col">Phone number</TableHeaderCell>
                <TableHeaderCell scope="col" className="hidden md:table-cell">
                  Account number
                </TableHeaderCell>
                <TableHeaderCell scope="col" className="hidden md:table-cell">
                  PIN
                </TableHeaderCell>
                <TableHeaderCell
                  scope="col"
                  className="hidden pr-4 lg:table-cell"
                >
                  Reason
                </TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(lines ?? []).map((l) => (
                <TableRow key={l.id} data-state={l.status}>
                  <TableCell className="num pl-4 text-muted-foreground">
                    {l.position}
                  </TableCell>
                  <TableCell>
                    <LineStatusTag status={l.status} />
                  </TableCell>
                  {/* On narrow screens the columns that don't fit stack under the number. */}
                  <TableCell>
                    <VStack gap={0.5}>
                      <Text type="inherit" className="num ops-phone whitespace-nowrap">
                        {l.phone ? phone(l.phone) : ""}
                      </Text>
                      {l.account_number && (
                        <Text type="supporting" className="md:hidden">
                          Account <Text type="inherit" className="num">{l.account_number}</Text>, PIN{" "}
                          <Text type="inherit" className="num">{l.pin}</Text>
                        </Text>
                      )}
                      {l.refund_reason && (
                        <Text type="supporting" className="lg:hidden">
                          {l.refund_reason}
                        </Text>
                      )}
                    </VStack>
                  </TableCell>
                  <TableCell className="num hidden md:table-cell">
                    {l.account_number}
                  </TableCell>
                  <TableCell className="num hidden md:table-cell">
                    {l.pin}
                  </TableCell>
                  <TableCell className="hidden pr-4 text-muted-foreground lg:table-cell">
                    {l.refund_reason}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </VStack>
    </VStack>
  )
}
