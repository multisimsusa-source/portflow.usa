import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { PageHeader } from "@/components/patterns/page-header"
import { OrderList } from "@/components/portal/order-list"
import { buttonVariants } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { requireAdmin } from "@/lib/auth"
import { money, plural, startOfToday } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Overview" }

export default async function OverviewPage() {
  await requireAdmin()
  const supabase = await createClient()
  const [{ data: queue }, { data: today }, { data: ledger }, { count: pending }, { data: latest }] = await Promise.all([
    supabase.rpc("staff_queue"),
    supabase.from("orders").select("quantity, unit_price_cents, total_cents, refunded_count").gte("created_at", startOfToday()),
    supabase.from("dealer_balances").select("balance_cents"),
    supabase.from("access_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase
      .from("orders")
      .select("number, dealer_name, carrier_name, zip, area_code, quantity, delivered_count, refunded_count, total_cents, status, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
  ])

  const waiting = (queue ?? []).reduce((n, o) => n + o.quantity - o.delivered_count - o.refunded_count, 0)
  const ordersToday = today ?? []
  const numbersToday = ordersToday.reduce((n, o) => n + o.quantity, 0)
  const netToday = ordersToday.reduce((n, o) => n + Number(o.total_cents) - o.refunded_count * o.unit_price_cents, 0)
  const held = (ledger ?? []).reduce((n, b) => n + Number(b.balance_cents), 0)

  const stats = [
    { label: "Numbers waiting", value: String(waiting), sub: `${plural(queue?.length ?? 0, "order")} in the queue`, href: "/admin/queue", live: waiting > 0 },
    { label: "Orders today", value: String(ordersToday.length), sub: `${plural(numbersToday, "number")} ordered` },
    { label: "Sales today", value: money(netToday), sub: "After refunds" },
    { label: "Held in wallets", value: money(held), sub: "All dealer balances" },
  ]

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Overview"
        actions={
          (pending ?? 0) > 0 && (
            <Link href="/admin/requests" className={buttonVariants({ variant: "outline" })}>
              {plural(pending ?? 0, "access request")} to review
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          )
        }
      />
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-4">
        {stats.map((s) => {
          const body = (
            <>
              <dt className="text-sm text-muted-foreground">{s.label}</dt>
              <dd className={cn("num text-2xl font-semibold", s.live && "text-live-ink")}>{s.value}</dd>
              <dd className="text-xs text-muted-foreground">{s.sub}</dd>
            </>
          )
          return s.href ? (
            <Link key={s.label} href={s.href} className="flex flex-col gap-1 bg-card p-4 transition-colors hover:bg-muted/50">
              {body}
            </Link>
          ) : (
            <div key={s.label} className="flex flex-col gap-1 bg-card p-4">
              {body}
            </div>
          )
        })}
      </dl>

      <section aria-labelledby="latest" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h2 id="latest" className="type-title text-lg">
            Latest orders
          </h2>
          <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
            All orders
            <ArrowRightIcon className="size-4" aria-hidden />
          </Link>
        </div>
        {latest?.length ? (
          <OrderList orders={latest} base="/admin/orders" showDealer />
        ) : (
          <Empty className="rounded-lg border bg-card">
            <EmptyHeader>
              <EmptyTitle>No orders yet</EmptyTitle>
              <EmptyDescription>Orders from dealers appear here as they are placed.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </section>
    </div>
  )
}
