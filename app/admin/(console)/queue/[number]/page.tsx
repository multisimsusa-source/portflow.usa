import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { BackLink } from "@/components/admin/back-link"
import { FillLines } from "@/components/admin/fill-lines"
import { MarkUnavailable } from "@/components/admin/mark-unavailable"
import { Elapsed } from "@/components/patterns/elapsed"
import { Stat } from "@/components/patterns/stat"
import { LineStatusTag, OrderStatusTag } from "@/components/patterns/status-tag"
import { requireStaff } from "@/lib/auth"
import { dateTime, orderRef, phone, plural, renderedAt } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

type Props = { params: Promise<{ number: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Fill ${orderRef(Number((await params).number))}` }
}

/** One queued order: paste or upload its numbers, or mark what can't be found. No prices here. */
export default async function FillOrderPage({ params }: Props) {
  const session = await requireStaff()
  const owner = session.role === "admin"
  const { number } = await params
  if (!/^\d{1,12}$/.test(number)) notFound()

  const supabase = await createClient()
  const { data } = await supabase.rpc("staff_order", { p_number: Number(number) })
  const order = data?.[0]
  if (!order) notFound()
  const { data: lines } = await supabase
    .from("order_lines")
    .select("id, position, status, phone, account_number, pin, refund_reason")
    .eq("order_id", order.id)
    .order("position")

  const waiting = order.quantity - order.delivered_count - order.refunded_count
  const open = order.status === "processing"
  const inQueue = open && order.queued_at
  const pinRule = order.pin_min_length === order.pin_max_length ? `${order.pin_min_length} digits` : `${order.pin_min_length} to ${order.pin_max_length}`

  return (
    <VStack gap={8}>
      <VStack gap={4}>
        <BackLink href="/admin/queue">Queue</BackLink>
        <VStack gap={3} className="sm:flex-row sm:items-center sm:justify-between">
          <HStack gap={3} align="center" wrap="wrap">
            <Heading level={1} className="num">
              {orderRef(order.number)}
            </Heading>
            <OrderStatusTag status={order.status} />
          </HStack>
          {owner && <Button href={`/admin/orders/${order.number}`} variant="secondary" label="Open the full order" />}
        </VStack>
        <Text type="supporting" as="p">
          {plural(order.quantity, "number")} of {order.carrier_name} in area code{" "}
          <Text type="inherit" className="num">
            {order.area_code}
          </Text>
          , zip{" "}
          <Text type="inherit" className="num">
            {order.zip}
          </Text>
          {owner ? `, for ${order.dealer_name}` : ""}. Placed {dateTime(order.created_at)}
          {inQueue ? (
            <>
              , in the queue for <Elapsed since={order.queued_at!} now={renderedAt()} />
            </>
          ) : null}
          .
        </Text>
      </VStack>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-4">
        <Stat label="Waiting" value={String(waiting)} tone={waiting > 0 ? "live" : undefined} />
        <Stat label="Delivered" value={`${order.delivered_count} of ${order.quantity}`} />
        <Stat label="Unavailable" value={String(order.refunded_count)} />
        <Stat label="PIN length" value={pinRule} sub="digits only" />
      </dl>

      {inQueue ? (
        <>
          <FillLines number={order.number} waiting={waiting} pinMin={order.pin_min_length} pinMax={order.pin_max_length} />
          <MarkUnavailable key={waiting} number={order.number} waiting={waiting} />
        </>
      ) : open ? (
        <Banner status="info" title="This order is with the supplier" description="It comes to the queue by itself if the supplier can't fill it in time." collapsible={false} />
      ) : (
        <Banner status="success" title="Nothing left to fill" description="Every line on this order is delivered or refunded. The dealer has been emailed." collapsible={false} />
      )}

      <VStack as="section" aria-labelledby="lines-heading" gap={4}>
        <Heading level={2} id="lines-heading">
          Lines
        </Heading>
        <Card padding={0}>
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
                <TableHeaderCell scope="col" className="hidden pr-4 lg:table-cell">
                  Reason
                </TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(lines ?? []).map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="num pl-4 text-muted-foreground">{l.position}</TableCell>
                  <TableCell>
                    <LineStatusTag status={l.status} />
                  </TableCell>
                  <TableCell className="num font-medium whitespace-nowrap">{l.phone ? phone(l.phone) : ""}</TableCell>
                  <TableCell className="num hidden md:table-cell">{l.account_number}</TableCell>
                  <TableCell className="num hidden md:table-cell">{l.pin}</TableCell>
                  <TableCell className="hidden pr-4 text-muted-foreground lg:table-cell">{l.refund_reason}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </VStack>
    </VStack>
  )
}
