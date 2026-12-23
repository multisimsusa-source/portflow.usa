import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { Stat, StatGrid } from "@/components/patterns/stat"
import { MoreLink } from "@/components/site/more-link"
import { OrderList } from "@/components/portal/order-list"
import { requireAdmin } from "@/lib/auth"
import { money, plural, startOfToday } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

// A layout's title template skips the page in its own segment, so this title is written in full.
export const metadata: Metadata = { title: { absolute: "Overview | Portflow console" } }

export default async function OverviewPage() {
  await requireAdmin()
  const supabase = await createClient()
  const [
    { data: queue },
    { data: today },
    { data: ledger },
    { count: pending },
    { data: latest },
  ] = await Promise.all([
    supabase.rpc("staff_queue"),
    supabase
      .from("orders")
      .select("quantity, unit_price_cents, total_cents, refunded_count")
      .gte("created_at", startOfToday()),
    supabase.from("dealer_balances").select("balance_cents"),
    supabase
      .from("access_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("orders")
      .select(
        "number, dealer_name, carrier_name, zip, area_code, quantity, delivered_count, refunded_count, total_cents, status, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(8),
  ])

  const waiting = (queue ?? []).reduce(
    (n, o) => n + o.quantity - o.delivered_count - o.refunded_count,
    0
  )
  const ordersToday = today ?? []
  const numbersToday = ordersToday.reduce((n, o) => n + o.quantity, 0)
  const netToday = ordersToday.reduce(
    (n, o) => n + Number(o.total_cents) - o.refunded_count * o.unit_price_cents,
    0
  )
  const held = (ledger ?? []).reduce((n, b) => n + Number(b.balance_cents), 0)

  const stats = [
    {
      label: "Numbers waiting",
      value: String(waiting),
      sub: `${plural(queue?.length ?? 0, "order")} in the queue`,
      href: "/admin/queue",
      live: waiting > 0,
    },
    {
      label: "Orders today",
      value: String(ordersToday.length),
      sub: `${plural(numbersToday, "number")} ordered`,
      href: "/admin/orders",
    },
    { label: "Sales today", value: money(netToday), sub: "After refunds" },
    {
      label: "Held in wallets",
      value: money(held),
      sub: "All dealer balances",
      href: "/admin/dealers",
    },
  ]

  return (
    <VStack gap={8}>
      <PageHeader
        title="Overview"
        actions={
          (pending ?? 0) > 0 && (
            <Button
              href="/admin/requests"
              variant="secondary"
              label={`${plural(pending ?? 0, "access request")} to review`}
              endContent={<Glyph name="arrowRight" size="sm" />}
            />
          )
        }
      />
      <StatGrid>
        {stats.map((s) => (
          <Stat
            key={s.label}
            label={s.label}
            value={s.value}
            sub={s.sub}
            href={s.href}
            tone={s.live ? "live" : undefined}
          />
        ))}
      </StatGrid>

      <section aria-labelledby="latest">
        <VStack gap={4}>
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
      </section>
    </VStack>
  )
}
