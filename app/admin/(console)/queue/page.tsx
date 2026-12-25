import type { Metadata } from "next"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { List, ListItem } from "@astryxdesign/core/List"
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { QueueSoundPrompt, QueueSoundSwitch } from "@/components/admin/queue-watch"
import { Elapsed } from "@/components/patterns/elapsed"
import { PageHeader } from "@/components/patterns/page-header"
import { requireStaff } from "@/lib/auth"
import { getQueue } from "@/lib/data/console"
import { orderRef, plural, renderedAt } from "@/lib/format"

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

  // Room under the list for the arrival toast, so it never sits on the newest (last) row.
  return (
    <VStack gap={6} className="pb-16">
      <PageHeader
        title="Queue"
        description={orders.length ? `${plural(waiting, "number")} waiting in ${plural(orders.length, "order")}. Oldest first.` : "Orders that need filling by hand appear here."}
        actions={<QueueSoundSwitch />}
      />
      <QueueSoundPrompt />

      {orders.length === 0 ? (
        <Card>
          <EmptyState
            title="Nothing waiting"
            description="New orders appear here the moment they arrive, and the page updates by itself. Turn on the sound to hear them."
          />
        </Card>
      ) : (
        <>
          <Card padding={0} className="overflow-hidden lg:hidden">
            <List hasDividers>
              {orders.map((o) => (
                <ListItem
                  key={o.id}
                  className={fresh(o)}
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

          <Card padding={0} className="hidden overflow-hidden lg:block">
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
                  <TableRow key={o.id} className={["relative", fresh(o)].filter(Boolean).join(" ")}>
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
