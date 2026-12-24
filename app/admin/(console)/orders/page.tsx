import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { VStack } from "@astryxdesign/core/VStack"

import { LinkTabs } from "@/components/patterns/link-tabs"
import { PageHeader } from "@/components/patterns/page-header"
import { Pager, pageOf } from "@/components/patterns/pager"
import { orderStatus } from "@/components/patterns/status-tag"
import { OrderList } from "@/components/portal/order-list"
import { requireAdmin } from "@/lib/auth"
import { ExportButtons } from "@/components/patterns/export-buttons"
import { OrderFilters } from "@/components/patterns/order-filters"
import {
  applyOrderFilters,
  filterQuery,
  hasFilters,
  parseOrderFilters,
  type OrderFilterParams,
} from "@/lib/order-filters"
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
  searchParams: Promise<OrderFilterParams & { page?: string }>
}

export default async function OrdersPage({ searchParams }: Props) {
  await requireAdmin()
  const sp = await searchParams
  const f = parseOrderFilters(sp)
  const page = pageOf(sp.page)

  const supabase = await createClient()
  const query = supabase
    .from("orders")
    .select(
      "number, dealer_name, carrier_name, zip, area_code, quantity, delivered_count, refunded_count, total_cents, status, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)
  // How many orders each status tab holds under the other filters.
  const counted = (status?: Status) =>
    applyOrderFilters(
      supabase.from("orders").select("id", { count: "exact", head: true }),
      { ...f, status },
      true
    )
  const [{ data: orders, count }, { data: carriers }, { data: dealers }, ...tabCounts] =
    await Promise.all([
      applyOrderFilters(query, f, true),
      supabase.from("carriers").select("id, name").order("sort").order("name"),
      supabase.from("dealers").select("profile_id, business_name").order("business_name"),
      ...filters.map((t) => counted(t.id === "all" ? undefined : t.id)),
    ])

  const href = (next: Parameters<typeof filterQuery>[1]) =>
    `/admin/orders${filterQuery(f, next)}`
  const filtered = hasFilters(f)
  return (
    <VStack gap={6}>
      <PageHeader
        title="Orders"
        description="All dealer orders, newest first."
        actions={
          <ExportButtons
            href={`/api/export/orders${filterQuery(f)}`}
            isDisabled={!count}
          />
        }
      />
      <VStack gap={4}>
        <LinkTabs
          label="Filter by status"
          value={f.status ?? "all"}
          hasDivider
          tabs={filters.map((t, i) => ({
            value: t.id,
            label: t.label,
            href: href({ status: t.id === "all" ? undefined : t.id }),
            count: tabCounts[i]?.count ?? undefined,
            tone: t.id === "processing" ? ("live" as const) : undefined,
          }))}
        />
        <OrderFilters
          key={JSON.stringify(f)}
          action="/admin/orders"
          values={f}
          carriers={(carriers ?? []).map((c) => ({ value: c.id, label: c.name }))}
          dealers={(dealers ?? []).map((d) => ({
            value: d.profile_id,
            label: d.business_name,
          }))}
          searchPlaceholder="Order number or dealer"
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
                : "Orders appear here when dealers place them."
            }
            actions={
              filtered ? (
                <Button
                  href="/admin/orders"
                  variant="secondary"
                  label="Clear filters"
                />
              ) : undefined
            }
          />
        </Card>
      )}
    </VStack>
  )
}
