import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { List, ListItem } from "@astryxdesign/core/List"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ColumnChart, TrendChart, dollarTick, type ChartPoint } from "@/components/patterns/charts"
import { Count } from "@/components/patterns/count"
import { Elapsed } from "@/components/patterns/elapsed"
import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { Stat, StatGrid } from "@/components/patterns/stat"
import { MoreLink } from "@/components/site/more-link"
import { OrderList } from "@/components/portal/order-list"
import { requireAdmin } from "@/lib/auth"
import { getQueue } from "@/lib/data/console"
import { money, orderRef, plural, renderedAt, TIME_ZONE } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

// A layout's title template skips the page in its own segment, so this title is written in full.
export const metadata: Metadata = { title: { absolute: "Overview | PortFlow USA console" } }

// One call for both charts: orders for the last 14 days, sales for the last 30.
const ORDER_DAYS = 14
const SALES_DAYS = 30
const dayLabel = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" })
const weekday = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short" })
const longDate = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, weekday: "long", month: "long", day: "numeric" })

/**
 * The owner's dashboard: what needs doing now (waiting numbers, the oldest wait, access
 * requests), how the business is doing (orders and sales today and this month, money held in
 * wallets), orders per day for two weeks, and the latest orders. Real figures only.
 */
export default async function OverviewPage() {
  await requireAdmin()
  const now = renderedAt()

  // Every figure is summed in the database (US Eastern days); nothing here adds up rows.
  const supabase = await createClient()
  const [queue, { data: daily }, { data: totalsRow }, { count: pending }, { data: latest }] = await Promise.all([
    getQueue(),
    supabase.rpc("admin_daily_orders", { p_days: SALES_DAYS }),
    supabase.rpc("admin_totals"),
    supabase.from("access_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase
      .from("orders")
      .select("number, dealer_name, carrier_name, zip, area_code, quantity, delivered_count, refunded_count, total_cents, status, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
  ])

  const waitingOrders = queue.orders
  const waiting = queue.waiting
  const oldest = waitingOrders[0]

  const totals = {
    ordersToday: Number(totalsRow?.[0]?.orders_today ?? 0),
    numbersToday: Number(totalsRow?.[0]?.numbers_today ?? 0),
    salesToday: Number(totalsRow?.[0]?.sales_today_cents ?? 0),
    ordersMonth: Number(totalsRow?.[0]?.orders_month ?? 0),
    numbersMonth: Number(totalsRow?.[0]?.numbers_month ?? 0),
    salesMonth: Number(totalsRow?.[0]?.sales_month_cents ?? 0),
    held: Number(totalsRow?.[0]?.held_cents ?? 0),
  }
  const days = (daily ?? []).map((d) => {
    const at = new Date(`${d.day}T12:00:00Z`)
    return {
      day: d.day,
      label: dayLabel.format(at),
      title: `${weekday.format(at)} ${dayLabel.format(at)}`,
      orders: Number(d.orders),
      numbers: Number(d.numbers),
      net: Number(d.net_cents),
    }
  })
  const orderPoints: ChartPoint[] = days.slice(-ORDER_DAYS).map((d) => ({
    key: d.day,
    tick: d.label.split(" ")[1]!,
    title: d.title,
    value: d.orders,
    valueText: plural(d.orders, "order"),
    detail: plural(d.numbers, "number"),
  }))
  const salesPoints: ChartPoint[] = days.map((d) => ({
    key: d.day,
    tick: d.label,
    title: d.title,
    value: d.net,
    valueText: money(d.net),
    detail: plural(d.orders, "order"),
  }))
  const fortnight = orderPoints.reduce((n, d) => n + d.value, 0)
  const salesTotal = salesPoints.reduce((n, d) => n + d.value, 0)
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
        <Stat label="Orders today" value={totals.ordersToday} sub={`${plural(totals.numbersToday, "number")} ordered`} href="/admin/orders" />
        <Stat label="Sales today" value={money(totals.salesToday)} sub="After refunds" />
        <Stat
          label="Access requests"
          value={requests}
          sub={requests ? "Waiting for your decision" : "None waiting"}
          href="/admin/requests"
        />
        <Stat label="Orders this month" value={totals.ordersMonth} sub={`${plural(totals.numbersMonth, "number")} ordered`} />
        <Stat label="Sales this month" value={money(totals.salesMonth)} sub="After refunds" />
        <Stat label="Held in wallets" value={money(totals.held)} sub="All dealer balances" href="/admin/dealers" />
      </StatGrid>

      <VStack gap={4} className="lg:grid lg:grid-cols-3 lg:items-stretch">
        <Card height="100%" className="lg:col-span-2">
          <VStack as="section" aria-labelledby="per-day" gap={5} className="h-full">
            <HStack justify="between" align="start" gap={3} wrap="wrap">
              <VStack gap={0.5}>
                <Heading level={3} accessibilityLevel={2} id="per-day">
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
            <ColumnChart data={orderPoints} caption="Orders per day, last 14 days" valueLabel="Orders" detailLabel="Numbers" />
          </VStack>
        </Card>

        <Card>
          <VStack as="section" aria-labelledby="longest" gap={2}>
            <HStack justify="between" align="center" gap={3}>
              <Heading level={3} accessibilityLevel={2} id="longest">
                Waiting longest
              </Heading>
              {waitingOrders.length > 0 && <Count value={waitingOrders.length} tone="live" />}
            </HStack>
            {waitingOrders.length ? (
              <>
                <List hasDividers edge="bleed">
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
                <HStack className="pt-2">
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

      <Card>
        <VStack as="section" aria-labelledby="sales-per-day" gap={5}>
          <VStack gap={0.5}>
            <Heading level={3} accessibilityLevel={2} id="sales-per-day">
              Sales per day
            </Heading>
            <Text type="supporting">
              <Text type="inherit" className="num">
                {money(salesTotal)}
              </Text>{" "}
              in the last 30 days, after refunds.
            </Text>
          </VStack>
          <TrendChart
            data={salesPoints}
            caption="Sales per day after refunds, last 30 days"
            valueLabel="Sales"
            detailLabel="Orders"
            formatTick={dollarTick}
            isMoney
            minHeight={224}
          />
        </VStack>
      </Card>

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
