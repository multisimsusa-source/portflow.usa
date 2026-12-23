import type { Metadata } from "next"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { List, ListItem } from "@astryxdesign/core/List"
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { QueueSoundSwitch } from "@/components/admin/queue-watch"
import { Elapsed } from "@/components/patterns/elapsed"
import { PageHeader } from "@/components/patterns/page-header"
import { requireStaff } from "@/lib/auth"
import { orderRef, plural, renderedAt } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Queue" }

/**
 * Orders waiting to be filled by hand, oldest first. Agents and the owner see the same list,
 * without prices. It refreshes by itself when an order joins, is filled or leaves.
 */
export default async function QueuePage() {
  const session = await requireStaff()
  const owner = session.role === "admin"
  const supabase = await createClient()
  const { data } = await supabase.rpc("staff_queue")
  const orders = (data ?? []).map((o) => ({ ...o, waiting: o.quantity - o.delivered_count - o.refunded_count }))
  const waiting = orders.reduce((n, o) => n + o.waiting, 0)
  const now = renderedAt()

  const source = (o: (typeof orders)[number]) => (o.fulfilment === "automatic" ? "After supplier" : "By hand")

  return (
    <VStack gap={6}>
      <PageHeader
        title="Queue"
        description={orders.length ? `${plural(waiting, "number")} waiting in ${plural(orders.length, "order")}. Oldest first.` : "Orders to fill by hand appear here the moment they are placed."}
        actions={<QueueSoundSwitch />}
      />

      {orders.length === 0 ? (
        <Card>
          <EmptyState title="Nothing waiting" description="New by-hand orders, and supplier orders that need help, show up here without a refresh." />
        </Card>
      ) : (
        <>
          <Card padding={0} className="lg:hidden">
            <List hasDividers>
              {orders.map((o) => (
                <ListItem
                  key={o.id}
                  href={`/admin/queue/${o.number}`}
                  label={
                    <HStack gap={3} justify="between" align="center">
                      <Text weight="semibold" className="num">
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
            </List>
          </Card>

          <Card padding={0} className="hidden lg:block">
            <Table hasHover>
              <TableHeader>
                <TableRow isHeaderRow>
                  <TableHeaderCell scope="col">Order</TableHeaderCell>
                  <TableHeaderCell scope="col">Waiting for</TableHeaderCell>
                  <TableHeaderCell scope="col">Carrier</TableHeaderCell>
                  <TableHeaderCell scope="col">Area code</TableHeaderCell>
                  <TableHeaderCell scope="col">Zip</TableHeaderCell>
                  <TableHeaderCell scope="col" className="text-right">
                    Ordered
                  </TableHeaderCell>
                  <TableHeaderCell scope="col" className="text-right">
                    Still waiting
                  </TableHeaderCell>
                  <TableHeaderCell scope="col">Source</TableHeaderCell>
                  {owner && <TableHeaderCell scope="col">Dealer</TableHeaderCell>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id} className="relative">
                    <TableCell className="whitespace-nowrap">
                      <Link href={`/admin/queue/${o.number}`} weight="semibold" className="num after:absolute after:inset-0">
                        {orderRef(o.number)}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Elapsed since={o.queued_at} now={now} tone="live" />
                    </TableCell>
                    <TableCell>
                      <Text weight="medium">{o.carrier_name}</Text>
                    </TableCell>
                    <TableCell>
                      <Text className="num">{o.area_code}</Text>
                    </TableCell>
                    <TableCell>
                      <Text className="num">{o.zip}</Text>
                    </TableCell>
                    <TableCell className="text-right">
                      <Text className="num">{o.quantity}</Text>
                    </TableCell>
                    <TableCell className="text-right">
                      <Text weight="semibold" color="inherit" className="num text-live-ink">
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
