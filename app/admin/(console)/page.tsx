import type { Metadata } from "next"
import NextLink from "next/link"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { OrderList } from "@/components/portal/order-list"
import { requireAdmin } from "@/lib/auth"
import { money, plural, startOfToday } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Overview" }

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
    },
    { label: "Sales today", value: money(netToday), sub: "After refunds" },
    {
      label: "Held in wallets",
      value: money(held),
      sub: "All dealer balances",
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
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-4">
        {stats.map((s) => {
          const body = (
            <>
              <dt>
                <Text type="supporting">{s.label}</Text>
              </dt>
              <dd
                className={cn(
                  "num text-2xl font-semibold",
                  s.live && "text-live-ink"
                )}
              >
                {s.value}
              </dd>
              <dd>
                <Text type="supporting" size="sm">
                  {s.sub}
                </Text>
              </dd>
            </>
          )
          return s.href ? (
            <NextLink
              key={s.label}
              href={s.href}
              className="flex flex-col gap-1 bg-card p-4 transition-colors hover:bg-muted/50"
            >
              {body}
            </NextLink>
          ) : (
            <VStack key={s.label} gap={1} padding={4} className="bg-card">
              {body}
            </VStack>
          )
        })}
      </dl>

      <section aria-labelledby="latest">
        <VStack gap={4}>
          <HStack justify="between" align="end">
            <Heading level={2} id="latest">
              Latest orders
            </Heading>
            <Link href="/admin/orders" weight="medium">
              <HStack as="span" gap={1} align="center">
                All orders
                <Glyph name="arrowRight" size="sm" />
              </HStack>
            </Link>
          </HStack>
          {latest?.length ? (
            <OrderList orders={latest} base="/admin/orders" showDealer />
          ) : (
            <Card>
              <EmptyState
                title="No orders yet"
                description="Orders from dealers appear here as they are placed."
                headingLevel={3}
              />
            </Card>
          )}
        </VStack>
      </section>
    </VStack>
  )
}
