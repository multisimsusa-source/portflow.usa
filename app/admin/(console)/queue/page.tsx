import type { Metadata } from "next"
import NextLink from "next/link"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { ListItem } from "@astryxdesign/core/List"
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { QueueSoundPrompt, QueueSoundSwitch } from "@/components/admin/queue-watch"
import { TicketCode, TicketSurface, WaitChip } from "@/components/admin/ops/ticket"
import { CarrierTag, carrierSlug } from "@/components/patterns/carrier-mark"
import { ListCard } from "@/components/patterns/list-card"
import { Elapsed } from "@/components/patterns/elapsed"
import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { requireStaff } from "@/lib/auth"
import { getQueue } from "@/lib/data/console"
import { orderRef, plural, renderedAt } from "@/lib/format"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Queue" }

/**
 * Orders waiting to be filled by hand, oldest first. Agents and the owner see the same list,
 * without prices. It refreshes by itself when an order joins, is filled or leaves.
 */
export default async function QueuePage() {
  const session = await requireStaff()
  const owner = session.role === "admin"
  // The console layout reads the same queue in this request; cache() runs it once.
  const { orders, waiting } = await getQueue()
  const now = renderedAt()

  // An order that joined in the last minute rises in with the tangerine wash (under Reduce Motion, only the wash).
  const fresh = (o: (typeof orders)[number]) => (o.queued_at && now - Date.parse(o.queued_at) < 60_000 ? "motion-arrive" : undefined)
  const source = (o: (typeof orders)[number]) => (o.fulfilment === "automatic" ? "Supplier timeout" : "By hand")

  // How long an order has waited against the oldest one, for the line under its time.
  const longest = Math.max(1, ...orders.map((o) => (o.queued_at ? now - Date.parse(o.queued_at) : 0)))
  const age = (o: (typeof orders)[number]) => (o.queued_at ? Math.max(0.03, (now - Date.parse(o.queued_at)) / longest).toFixed(3) : 0)

  // Room under the list (with the frame's own 64px) for the arrival toast, so it never sits on the newest (last) row.
  return (
    <VStack gap={6} className="pb-8">
      <PageHeader
        title="Queue"
        description={orders.length ? `${plural(waiting, "number")} waiting in ${plural(orders.length, "order")}. Oldest first.` : "Orders that need filling by hand appear here."}
        actions={<QueueSoundSwitch />}
      />
      {orders.length === 0 ? (
        <>
          <QueueSoundPrompt />
          <Card>
          <EmptyState
            title="Nothing waiting"
            description="New orders appear here the moment they arrive, and the page updates by itself. Turn on the sound to hear them."
          />
          </Card>
        </>
      ) : (
        <>
          <div className="cascade grid items-stretch gap-4 xl:grid-cols-12">
            <NextUp order={orders[0]!} now={now} dealer={owner ? orders[0]!.dealer_name : undefined} isAlone={orders.length === 1} />
            {orders.length > 1 && <ThenUp orders={orders.slice(1, 4)} now={now} />}
          </div>
          <QueueSoundPrompt />
          <CarrierSplit orders={orders} />
          <ListCard className="overflow-hidden lg:hidden">
            {orders.map((o) => (
              <ListItem
                key={o.id}
                data-carrier={carrierSlug(o.carrier_name)}
                className={cn("ops-row", fresh(o))}
                href={`/admin/queue/${o.number}`}
                label={
                  <HStack gap={3} justify="between" align="center">
                    <Text weight="bold" size="lg" className="num">
                      {orderRef(o.number)}
                    </Text>
                    <Text type="supporting">
                      <Elapsed since={o.queued_at} now={now} tone="live" />
                    </Text>
                  </HStack>
                }
                description={
                  <VStack gap={1}>
                    <HStack gap={3} justify="between" align="center">
                      <Text>
                        {o.carrier_name} <Text type="inherit" color="secondary">in</Text> <Text type="inherit" className="num">{o.area_code}</Text>
                        <Text type="inherit" color="secondary">, zip </Text>
                        <Text type="inherit" className="num">{o.zip}</Text>
                      </Text>
                      <Text color="secondary" className="whitespace-nowrap">
                        <Text type="inherit" weight="semibold" color="inherit" className="num text-live-ink">
                          {o.waiting}
                        </Text>{" "}
                        of <Text type="inherit" className="num">{o.quantity}</Text>
                      </Text>
                    </HStack>
                    <Text type="supporting">
                      {source(o)}
                      {owner ? `, ${o.dealer_name}` : ""}
                    </Text>
                  </VStack>
                }
              />
            ))}
          </ListCard>

          <Card padding={0} className="ops-rows hidden overflow-hidden lg:block">
            <Table hasHover>
              <TableHeader>
                <TableRow isHeaderRow>
                  <TableHeaderCell scope="col">Order</TableHeaderCell>
                  <TableHeaderCell scope="col">In queue</TableHeaderCell>
                  <TableHeaderCell scope="col">Carrier</TableHeaderCell>
                  <TableHeaderCell scope="col">Area code</TableHeaderCell>
                  <TableHeaderCell scope="col">Zip</TableHeaderCell>
                  <TableHeaderCell scope="col" className="text-right">
                    Quantity
                  </TableHeaderCell>
                  <TableHeaderCell scope="col" className="text-right">
                    Waiting
                  </TableHeaderCell>
                  <TableHeaderCell scope="col">Fulfilment</TableHeaderCell>
                  {owner && <TableHeaderCell scope="col">Dealer</TableHeaderCell>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id} data-carrier={carrierSlug(o.carrier_name)} className={["relative", fresh(o)].filter(Boolean).join(" ")}>
                    <TableCell className="whitespace-nowrap">
                      <Link href={`/admin/queue/${o.number}`} weight="semibold" className="num after:absolute after:inset-0">
                        {orderRef(o.number)}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Text weight="semibold">
                        <Elapsed since={o.queued_at} now={now} tone="live" />
                      </Text>
                      <span aria-hidden className="ops-age" style={{ "--part": age(o) } as React.CSSProperties} />
                    </TableCell>
                    <TableCell>
                      <CarrierTag name={o.carrier_name} />
                    </TableCell>
                    <TableCell>
                      <Text weight="bold" size="lg" className="num">{o.area_code}</Text>
                    </TableCell>
                    <TableCell>
                      <Text className="num">{o.zip}</Text>
                    </TableCell>
                    <TableCell className="text-right">
                      <Text className="num">{o.quantity}</Text>
                    </TableCell>
                    <TableCell className="text-right">
                      <Text weight="bold" size="lg" color="inherit" className="num text-live-ink">
                        {o.waiting}
                      </Text>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Text color="secondary">{source(o)}</Text>
                    </TableCell>
                    {owner && (
                      <TableCell>
                        <Text maxLines={1} className="max-w-48">
                          {o.dealer_name}
                        </Text>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </>
      )}
    </VStack>
  )
}

type QueueOrder = Awaited<ReturnType<typeof getQueue>>["orders"][number]

/**
 * The order to fill next, as a ticket in its carrier's colour: the area code to look up is the
 * largest thing on the page, then how many numbers and how long the dealer has waited. The same
 * order leads the list below; this is the short way in.
 */
function NextUp({ order, now, dealer, isAlone }: { order: QueueOrder; now: number; dealer?: string; isAlone: boolean }) {
  return (
    <TicketSurface carrier={order.carrier_name} aria-labelledby="next-up" className={cn("grid md:grid-cols-[1fr_auto]", isAlone ? "xl:col-span-12" : "xl:col-span-8")}>
      <VStack gap={6} className="min-w-0 p-6 md:p-9">
        <HStack gap={3} align="center" wrap="wrap">
          <Text size="lg" weight="semibold" as="h2" id="next-up">
            Next to fill, waiting
          </Text>
          <WaitChip since={order.queued_at} now={now} />
        </HStack>
        <TicketCode carrier={order.carrier_name} areaCode={order.area_code} zip={order.zip} />
      </VStack>
      <VStack gap={6} justify="between" className="ops-stub border-t p-6 md:w-72 md:border-t-0 md:border-l md:p-9">
        <HStack gap={3} align="end" className="md:flex-col md:items-start">
          <span className="figure text-8xl">{order.waiting}</span>
          <VStack>
            <Text size="lg" weight="semibold">
              {order.waiting === 1 ? "number" : "numbers"} waiting
            </Text>
            <Text>
              of <Text type="inherit" className="num">{order.quantity}</Text>
              {dealer ? ` for ${dealer}` : ""}
            </Text>
          </VStack>
        </HStack>
        <VStack gap={3}>
          <Text size="lg" weight="bold" className="num">
            {orderRef(order.number)}
          </Text>
          <Button
            href={`/admin/queue/${order.number}`}
            variant="primary"
            size="lg"
            label="Fill this order"
            endContent={<Glyph name="arrowRight" size="sm" />}
          />
        </VStack>
      </VStack>
    </TicketSurface>
  )
}

/** The orders after the next one, fanned behind it. On narrower screens the list right below says the same. */
function ThenUp({ orders, now }: { orders: QueueOrder[]; now: number }) {
  return (
    <VStack as="section" aria-labelledby="then-up" gap={4} className="hidden xl:col-span-4 xl:flex">
      <Heading level={2} id="then-up" className="ops-title">
        Then
      </Heading>
      <ol className="ops-deck flex flex-1 flex-col">
        {orders.map((o) => (
          <li key={o.id} className="flex-1" data-carrier={carrierSlug(o.carrier_name)}>
            <NextLink href={`/admin/queue/${o.number}`} className="ops-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <VStack gap={1} className="min-w-0">
                <Text weight="bold" className="num">
                  {orderRef(o.number)}
                </Text>
                <Text type="supporting">
                  <Text type="inherit" weight="semibold" color="inherit" className="num text-live-ink">
                    {o.waiting}
                  </Text>{" "}
                  of {o.carrier_name}, <Elapsed since={o.queued_at} now={now} tone="live" />
                </Text>
              </VStack>
              <span className="figure text-5xl">{o.area_code}</span>
            </NextLink>
          </li>
        ))}
      </ol>
    </VStack>
  )
}

/** What the backlog is made of: numbers waiting per carrier, each as wide as its share. */
function CarrierSplit({ orders }: { orders: QueueOrder[] }) {
  const by = new Map<string, number>()
  for (const o of orders) by.set(o.carrier_name, (by.get(o.carrier_name) ?? 0) + o.waiting)
  if (by.size < 2) return null
  return (
    <ul aria-label="Numbers waiting by carrier" className="ops-split overflow-x-auto">
      {[...by]
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => (
          <li key={name} data-carrier={carrierSlug(name)} style={{ "--share": count } as React.CSSProperties} className="flex items-baseline justify-between gap-3">
            <span className="truncate font-semibold">{name}</span>
            <span className="figure text-2xl">{count.toLocaleString("en-US")}</span>
          </li>
        ))}
    </ul>
  )
}
