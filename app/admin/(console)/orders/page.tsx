import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { VStack } from "@astryxdesign/core/VStack"

import { StatusBoard } from "@/components/admin/ops/status-board"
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
  isPastLastPage,
  parseOrderFilters,
  statusCountArgs,
  tabCounts,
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
  // Every status tab's count under the other filters comes from one grouped query.
  const [{ data: rows, count: pageCount, error }, { data: statusRows }, { data: carriers }, { data: dealers }] =
    await Promise.all([
      applyOrderFilters(query, f, true),
      supabase.rpc("order_status_counts", statusCountArgs(f, true)),
      supabase.from("carriers").select("id, name").order("sort").order("name"),
      supabase.from("dealers").select("profile_id, business_name").order("business_name"),
    ])
  // A page past the last one (an old link, or a filter that shrank the list) is an empty page.
  const pastEnd = isPastLastPage(error)
  if (error && !pastEnd) throw new Error("orders_read_failed")
  const orders = pastEnd ? [] : rows
  const countOf = tabCounts(statusRows)
  const count = pastEnd ? countOf(f.status) : pageCount
  const beyond = page > 1 && (count ?? 0) > 0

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
      <VStack gap={5}>
        <StatusBoard
          label="Filter by status"
          value={f.status ?? "all"}
          tabs={filters.map((t) => ({
            value: t.id,
            label: t.label,
            href: href({ status: t.id === "all" ? undefined : t.id }),
            count: countOf(t.id === "all" ? undefined : t.id),
            tone: t.id === "processing" ? ("live" as const) : undefined,
          }))}
        />
        <VStack className="panel p-3">
          <OrderFilters
            key={JSON.stringify(f)}
            action="/admin/orders"
            values={f}
            carriers={(carriers ?? []).map((c) => ({ value: c.id, label: c.name }))}
            dealers={(dealers ?? []).map((d) => ({
              value: d.profile_id,
              label: d.business_name,
            }))}
            searchPlaceholder="Order or dealer"
          />
        </VStack>
      </VStack>

      {orders?.length ? (
        <>
          <div className="ops-rows">
            <OrderList orders={orders} base="/admin/orders" showDealer />
          </div>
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
            title={beyond ? "No orders on this page" : filtered ? "No orders match" : "No orders yet"}
            description={
              beyond
                ? "This list has fewer pages now."
                : filtered
                  ? undefined
                  : "Orders appear here when dealers place them."
            }
            actions={
              beyond ? (
                <Button href={href({ page: 1 })} variant="secondary" label="Go to the first page" />
              ) : filtered ? (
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
