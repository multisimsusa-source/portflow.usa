import type { Metadata } from "next"
import { Badge } from "@astryxdesign/core/Badge"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { List, ListItem } from "@astryxdesign/core/List"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { OrdersChart, type DayCount } from "@/components/admin/orders-chart"
import { Elapsed } from "@/components/patterns/elapsed"
import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { Stat, StatGrid } from "@/components/patterns/stat"
import { MoreLink } from "@/components/site/more-link"
import { OrderList } from "@/components/portal/order-list"
import { requireAdmin } from "@/lib/auth"
import { money, orderRef, plural, renderedAt, startOfDay, TIME_ZONE } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

// A layout's title template skips the page in its own segment, so this title is written in full.
export const metadata: Metadata = { title: { absolute: "Overview | Portflow console" } }

const DAYS = 14
const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" })
const dayLabel = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" })
const weekday = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short" })
const longDate = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, weekday: "long", month: "long", day: "numeric" })

/** The last `n` calendar days in the business time zone, oldest first, as YYYY-MM-DD. */
function lastDays(n: number, now: number) {
  const today = ymd.format(now)
  return Array.from({ length: n }, (_, i) => new Date(Date.parse(`${today}T12:00:00Z`) - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10))
}

/**
 * The owner's dashboard: what needs doing now (waiting numbers, the oldest wait, access
 * requests), how the business is doing (orders and sales today and this month, money held in
 * wallets), orders per day for two weeks, and the latest orders. Real figures only.
 */
export default async function OverviewPage() {
  await requireAdmin()
  const now = renderedAt()
  const days = lastDays(DAYS, now)
  const today = days.at(-1)!
  const monthStart = startOfDay(`${today.slice(0, 8)}01`)
  const windowStart = startOfDay(days[0]! < `${today.slice(0, 8)}01` ? days[0]! : `${today.slice(0, 8)}01`)

  const supabase = await createClient()
  const [{ data: queue }, { data: recent }, { data: balances }, { count: pending }, { data: latest }] = await Promise.all([
    supabase.rpc("staff_queue"),
    supabase
      .from("orders")
      .select("created_at, quantity, unit_price_cents, total_cents, refunded_count")
      .gte("created_at", windowStart)
      .limit(20_000),
    supabase.from("dealer_balances").select("balance_cents"),
    supabase.from("access_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase
      .from("orders")
      .select("number, dealer_name, carrier_name, zip, area_code, quantity, delivered_count, refunded_count, total_cents, status, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
  ])

  const waitingOrders = (queue ?? []).map((o) => ({ ...o, waiting: o.quantity - o.delivered_count - o.refunded_count }))
  const waiting = waitingOrders.reduce((n, o) => n + o.waiting, 0)
  const oldest = waitingOrders[0]

  const net = (o: { total_cents: number; refunded_count: number; unit_price_cents: number }) =>
    Number(o.total_cents) - o.refunded_count * o.unit_price_cents
  const orders = (recent ?? []).map((o) => ({ ...o, day: ymd.format(new Date(o.created_at)) }))
  const ofToday = orders.filter((o) => o.day === today)
  const ofMonth = orders.filter((o) => o.created_at >= monthStart)
  const sum = (list: typeof orders, f: (o: (typeof orders)[number]) => number) => list.reduce((n, o) => n + f(o), 0)

  const chart: DayCount[] = days.map((day) => {
    const list = orders.filter((o) => o.day === day)
    const d = new Date(`${day}T12:00:00Z`)
    return { day, label: dayLabel.format(d), weekday: weekday.format(d), orders: list.length, numbers: sum(list, (o) => o.quantity) }
  })
  const fortnight = chart.reduce((n, d) => n + d.orders, 0)
  const held = (balances ?? []).reduce((n, b) => n + Number(b.balance_cents), 0)
  const requests = pending ?? 0

  return (
    <VStack gap={8}>
      <PageHeader
        title="Overview"
        description={longDate.format(now)}
        actions={
          <>
            <Button href="/admin/orders" variant="secondary" label="All orders" />
            <Button
              href="/admin/queue"
              variant={waiting > 0 ? "primary" : "secondary"}
              label={waiting > 0 ? "Open queue" : "Queue"}
              endContent={<Glyph name="arrowRight" size="sm" />}
            />
          </>
        }
      />

      <StatGrid>
        <Stat
          label="Numbers waiting"
          value={waiting}
          sub={waiting ? `In ${plural(waitingOrders.length, "order")}` : "Queue is clear"}
          href="/admin/queue"
          tone={waiting > 0 ? "live" : undefined}
        />
        <Stat
          label="Waiting longest"
          value={oldest?.queued_at ? <Elapsed since={oldest.queued_at} now={now} /> : "None"}
          sub={oldest ? <Text type="inherit" className="num">{orderRef(oldest.number)}</Text> : "Nothing in the queue"}
          href={oldest ? `/admin/queue/${oldest.number}` : undefined}
          tone={oldest ? "live" : undefined}
        />
        <Stat label="Orders today" value={ofToday.length} sub={`${plural(sum(ofToday, (o) => o.quantity), "number")} ordered`} href="/admin/orders" />
        <Stat label="Sales today" value={money(sum(ofToday, net))} sub="After refunds" />
        <Stat
          label="Access requests"
          value={requests}
          sub={requests ? "Waiting for your decision" : "None waiting"}
          href="/admin/requests"
        />
        <Stat label="Orders this month" value={ofMonth.length} sub={`${plural(sum(ofMonth, (o) => o.quantity), "number")} ordered`} />
        <Stat label="Sales this month" value={money(sum(ofMonth, net))} sub="After refunds" />
        <Stat label="Held in wallets" value={money(held)} sub="All dealer balances" href="/admin/dealers" />
      </StatGrid>

      <VStack gap={4} className="lg:grid lg:grid-cols-3 lg:items-start">
        <Card padding={5} className="lg:col-span-2">
          <VStack as="section" aria-labelledby="per-day" gap={5}>
            <HStack justify="between" align="start" gap={3} wrap="wrap">
              <VStack gap={0.5}>
                <Heading level={2} id="per-day">
                  Orders per day
                </Heading>
                <Text type="supporting">
                  <Text type="inherit" className="num">
                    {fortnight}
                  </Text>{" "}
                  {fortnight === 1 ? "order" : "orders"} in the last 14 days. Today is lit.
                </Text>
              </VStack>
            </HStack>
            <OrdersChart days={chart} />
          </VStack>
        </Card>

        <Card padding={0}>
          <VStack as="section" aria-labelledby="longest">
            <HStack justify="between" align="center" gap={3} className="px-4 pt-4 pb-2">
              <Heading level={2} id="longest">
                Waiting longest
              </Heading>
              {waitingOrders.length > 0 && <Badge variant="orange" label={<span className="num">{waitingOrders.length}</span>} />}
            </HStack>
            {waitingOrders.length ? (
              <>
                <List hasDividers>
                  {waitingOrders.slice(0, 5).map((o) => (
                    <ListItem
                      key={o.id}
                      href={`/admin/queue/${o.number}`}
                      label={
                        <HStack gap={3} justify="between" align="center">
                          <Text weight="semibold" className="num">
                            {orderRef(o.number)}
                          </Text>
                          <Text size="sm">{o.queued_at && <Elapsed since={o.queued_at} now={now} tone="live" />}</Text>
                        </HStack>
                      }
                      description={
                        <Text type="supporting">
                          <Text type="inherit" weight="semibold" color="inherit" className="num text-live-ink">
                            {o.waiting}
                          </Text>{" "}
                          of {o.carrier_name} in <Text type="inherit" className="num">{o.area_code}</Text>, {o.dealer_name}
                        </Text>
                      }
                    />
                  ))}
                </List>
                <HStack className="border-t border-border px-4 py-3">
                  <MoreLink href="/admin/queue">{waitingOrders.length > 5 ? `All ${waitingOrders.length} in the queue` : "Open queue"}</MoreLink>
                </HStack>
              </>
            ) : (
              <EmptyState
                isCompact
                headingLevel={3}
                title="Nothing waiting"
                description="Orders that need filling by hand appear here the moment they arrive."
              />
            )}
          </VStack>
        </Card>
      </VStack>

      <VStack as="section" aria-labelledby="latest" gap={4}>
        <HStack justify="between" align="center">
          <Heading level={2} id="latest">
            Latest orders
          </Heading>
          <MoreLink href="/admin/orders">All orders</MoreLink>
        </HStack>
        {latest?.length ? (
          <OrderList orders={latest} base="/admin/orders" showDealer />
        ) : (
          <Card>
            <EmptyState
              title="No orders yet"
              description="Dealer orders appear here. You also get an email for each new order."
              headingLevel={3}
            />
          </Card>
        )}
      </VStack>
    </VStack>
  )
}
