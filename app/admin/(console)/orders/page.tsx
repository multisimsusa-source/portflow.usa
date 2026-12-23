import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { VStack } from "@astryxdesign/core/VStack"

import { LinkTabs } from "@/components/patterns/link-tabs"
import { SearchForm } from "@/components/admin/search-form"
import { PageHeader } from "@/components/patterns/page-header"
import { Pager, pageOf } from "@/components/patterns/pager"
import { orderStatus } from "@/components/patterns/status-tag"
import { OrderList } from "@/components/portal/order-list"
import { requireAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Orders" }

const PAGE_SIZE = 25
type Status = keyof typeof orderStatus
const filters: { id: Status | "all"; label: string }[] = [
  { id: "all", label: "All" },
  ...(Object.keys(orderStatus) as Status[]).map((id) => ({
    id,
    label: orderStatus[id].label,
  })),
]

type Props = {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}

export default async function OrdersPage({ searchParams }: Props) {
  await requireAdmin()
  const sp = await searchParams
  const q = (sp.q ?? "").trim().slice(0, 80)
  const status = filters.some((f) => f.id === sp.status)
    ? (sp.status as Status | "all")
    : "all"
  const page = pageOf(sp.page)

  const supabase = await createClient()
  let query = supabase
    .from("orders")
    .select(
      "number, dealer_name, carrier_name, zip, area_code, quantity, delivered_count, refunded_count, total_cents, status, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)
  if (status !== "all") query = query.eq("status", status)
  const orderNumber = /^(pf-?)?(\d{1,12})$/i.exec(q)?.[2]
  if (orderNumber) query = query.eq("number", Number(orderNumber))
  else if (q)
    query = query.ilike(
      "dealer_name",
      `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`
    )
  const { data: orders, count } = await query

  const href = (next: { status?: string; page?: number }) => {
    const params = new URLSearchParams()
    if (q) params.set("q", q)
    const s = next.status ?? status
    if (s !== "all") params.set("status", s)
    if (next.page && next.page > 1) params.set("page", String(next.page))
    const qs = params.toString()
    return `/admin/orders${qs ? `?${qs}` : ""}`
  }

  const filtered = q || status !== "all"
  return (
    <VStack gap={6}>
      <PageHeader
        title="Orders"
        description="Every dealer order, newest first."
      />
      <VStack gap={4}>
        <LinkTabs
          label="Filter by status"
          value={status}
          hasDivider
          tabs={filters.map((f) => ({
            value: f.id,
            label: f.label,
            href: href({ status: f.id }),
          }))}
        />
        <SearchForm
          label="Search orders"
          placeholder="Order number or dealer"
          defaultValue={q}
          keep={status !== "all" ? { status } : {}}
        />
      </VStack>

      {orders?.length ? (
        <>
          <OrderList orders={orders} base="/admin/orders" showDealer />
          <Pager
            page={page}
            pageSize={PAGE_SIZE}
            total={count ?? 0}
            href={(p) => href({ page: p })}
          />
        </>
      ) : (
        <Card>
          <EmptyState
            title={filtered ? "No orders match" : "No orders yet"}
            description={
              filtered
                ? undefined
                : "Dealers place orders from their portal once you approve them and add funds to their wallet."
            }
            actions={
              filtered ? (
                <Button
                  href="/admin/orders"
                  variant="secondary"
                  label="Clear the search and filter"
                />
              ) : undefined
            }
          />
        </Card>
      )}
    </VStack>
  )
}
