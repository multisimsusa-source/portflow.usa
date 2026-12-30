import type { Metadata } from "next"
import NextLink from "next/link"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { List, ListItem } from "@astryxdesign/core/List"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ColumnChart, TrendChart, dollarTick, type ChartPoint } from "@/components/patterns/charts"
import { Elapsed } from "@/components/patterns/elapsed"
import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { ValueChange } from "@/components/patterns/value-change"
import { Skyline } from "@/components/admin/ops/skyline"
import { MoreLink } from "@/components/site/more-link"
import { OrderList } from "@/components/portal/order-list"
import { requireAdmin } from "@/lib/auth"
import { getQueue } from "@/lib/data/console"
import { money, orderRef, plural, renderedAt, TIME_ZONE } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

// A layout's title template skips the page in its own segment, so this title is written in full.
export const metadata: Metadata = { title: { absolute: "Overview | PortFlow USA console" } }

// One call for both charts: orders for the last 14 days, sales for the last 30.
const ORDER_DAYS = 14
const SALES_DAYS = 30
const dayLabel = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" })
const weekday = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short" })
const longDate = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, weekday: "long", month: "long", day: "numeric" })

/**
 * The owner's control room: what needs doing now on tangerine (waiting numbers with every order's
 * wait drawn along the foot, the oldest orders, access requests), orders per day on the open
 * ground, sales on the one lit slab, and the latest orders. Real figures only.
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

      {/* What is waiting, first and largest: the backlog on tangerine, the oldest orders beside it. */}
      <div className="cascade grid gap-4 xl:grid-cols-12">
        <NextLink
          href="/admin/queue"
          className={cn(
            "ops-stage ops-tile-link flex min-h-96 flex-col justify-between gap-8 px-6 pt-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:px-9 md:pt-8 xl:col-span-7",
            waiting > 0 ? "ops-alarm" : "panel pb-8"
          )}
        >
          <HStack justify="between" align="start" gap={4}>
            <Text size="lg" weight="semibold">
              Numbers waiting
            </Text>
            <Text size="lg" weight="semibold" className="text-right">
              {waiting ? `In ${plural(waitingOrders.length, "order")}` : "Queue is clear"}
            </Text>
          </HStack>
          <span className="ops-fit block">
            <span className="figure ops-fit-figure ops-stage-figure block" style={fit(waiting.toLocaleString("en-US"), 2)}>
              <ValueChange value={waiting}>{waiting.toLocaleString("en-US")}</ValueChange>
            </span>
          </span>
          {waiting > 0 && <Skyline since={waitingOrders.flatMap((o) => o.queued_at ?? [])} now={now} />}
        </NextLink>

        <div className="flex min-w-0 flex-col gap-4 xl:col-span-5">
          <VStack as="section" aria-labelledby="longest" gap={3} className="panel flex-1 p-5 md:p-7">
            <HStack justify="between" align="end" gap={3}>
              <Heading level={3} accessibilityLevel={2} id="longest" className="ops-title">
                Waiting longest
              </Heading>
              {oldest?.queued_at && (
                <span className="ops-wait">
                  <Elapsed since={oldest.queued_at} now={now} />
                </span>
              )}
            </HStack>
            {waitingOrders.length ? (
              <>
                <List hasDividers edge="bleed">
                  {waitingOrders.slice(0, 4).map((o) => (
                    <ListItem
                      key={o.id}
                      href={`/admin/queue/${o.number}`}
                      label={
                        <HStack gap={3} justify="between" align="center">
                          <Text weight="bold" size="lg" className="num">
                            {orderRef(o.number)}
                          </Text>
                          <Text>{o.queued_at && <Elapsed since={o.queued_at} now={now} tone="live" />}</Text>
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
                <HStack className="mt-auto">
                  <MoreLink href="/admin/queue">{waitingOrders.length > 4 ? `All ${waitingOrders.length} in the queue` : "Open queue"}</MoreLink>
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
          <NextLink
            href="/admin/requests"
            className={cn(
              "ops-tile-link flex items-center gap-5 rounded-card px-6 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              requests > 0 ? "ops-alarm" : "panel"
            )}
          >
            <span className="figure text-6xl">{requests}</span>
            <VStack className="min-w-0 flex-1">
              <Text size="lg" weight="bold">
                Access requests
              </Text>
              <Text color="secondary">{requests ? "Waiting for your decision" : "None waiting"}</Text>
            </VStack>
            <Glyph name="arrowRight" className="ops-arrow" />
          </NextLink>
        </div>
      </div>

      {/* Orders stand on the open ground, no panel: two figures in the margin, the columns wide beside them. */}
      <section aria-labelledby="per-day" className="grid gap-x-10 gap-y-6 py-6 lg:grid-cols-12 lg:py-10">
        <VStack gap={8} className="lg:col-span-4 xl:col-span-3">
          <VStack gap={1}>
            <Heading level={2} id="per-day" className="ops-title">
              Orders per day
            </Heading>
            <Text color="secondary">
              <Text type="inherit" className="num">
                {fortnight}
              </Text>{" "}
              {fortnight === 1 ? "order" : "orders"} in the last 14 days. Today is lit.
            </Text>
          </VStack>
          <dl className="grid grid-cols-2 gap-6 lg:grid-cols-1">
            <Reading label="Orders today" sub={`${plural(totals.numbersToday, "number")} ordered`} href="/admin/orders" isLarge>
              {totals.ordersToday}
            </Reading>
            <Reading label="Orders this month" sub={`${plural(totals.numbersMonth, "number")} ordered`}>
              {totals.ordersMonth}
            </Reading>
          </dl>
        </VStack>
        <div className="flex min-w-0 lg:col-span-8 xl:col-span-9">
          <ColumnChart data={orderPoints} caption="Orders per day, last 14 days" valueLabel="Orders" detailLabel="Numbers" minHeight={360} />
        </div>
      </section>

      {/* Money: the page's one lit slab. The month is the headline; the thirty days run along its foot. */}
      <section aria-labelledby="sales-per-day" className="surface-bright ops-money grid gap-6 overflow-hidden p-6 md:p-9 lg:grid-cols-12">
        <dl className="flex min-w-0 flex-col gap-4 lg:col-span-8">
          <dt>
            <Text size="lg" weight="semibold">
              Sales this month
            </Text>
          </dt>
          <dd className="ops-fit">
            <span className="figure ops-fit-figure ops-money-figure block" style={fit(money(totals.salesMonth), 5)}>
              {money(totals.salesMonth)}
            </span>
          </dd>
          <dd>
            <Text>After refunds</Text>
          </dd>
        </dl>
        <dl className="ops-money-aside grid min-w-0 grid-cols-2 content-end gap-x-6 lg:col-span-4 lg:grid-cols-1">
          <Reading label="Sales today" sub="After refunds">
            {money(totals.salesToday)}
          </Reading>
          <Reading label="Held in wallets" sub="All dealer balances" href="/admin/dealers">
            {money(totals.held)}
          </Reading>
        </dl>
        <VStack gap={4} className="min-w-0 pt-2 lg:col-span-12">
          <VStack gap={0.5}>
            <Heading level={3} accessibilityLevel={2} id="sales-per-day">
              Sales per day
            </Heading>
            <Text>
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
            minHeight={280}
          />
        </VStack>
      </section>

      <VStack as="section" aria-labelledby="latest" gap={4}>
        <HStack justify="between" align="center">
          <Heading level={2} id="latest" className="ops-title">
            Latest orders
          </Heading>
          <MoreLink href="/admin/orders">All orders</MoreLink>
        </HStack>
        {latest?.length ? (
          <div className="ops-rows">
            <OrderList orders={latest} base="/admin/orders" showDealer />
          </div>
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

/** How many characters a display figure holds, so it can be sized to its box (.ops-fit-figure). */
const fit = (text: string, least: number) => ({ "--len": Math.max(least, text.length) }) as React.CSSProperties

/** A figure with no tile of its own: label, number, one line under it. `href` covers it with a link. */
function Reading({ label, sub, href, isLarge = false, children }: { label: string; sub: string; href?: string; isLarge?: boolean; children: number | string }) {
  const text = typeof children === "number" ? children.toLocaleString("en-US") : children
  return (
    <div className="relative flex min-w-0 flex-col gap-2 py-4">
      <dt>
        {href ? (
          <Link href={href} weight="semibold" color="primary" className="after:absolute after:inset-0">
            {label}
          </Link>
        ) : (
          <Text weight="semibold">{label}</Text>
        )}
      </dt>
      <dd className="ops-fit">
        <span className="figure ops-fit-figure block" style={{ ...fit(text, 3), "--fit-max": isLarge ? "7rem" : "3.25rem" } as React.CSSProperties}>
          {text}
        </span>
      </dd>
      <dd>
        <Text color="secondary">{sub}</Text>
      </dd>
    </div>
  )
}
