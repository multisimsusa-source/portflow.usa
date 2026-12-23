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
import { OrderFilters } from "@/components/patterns/order-filters"
import { requireDealer } from "@/lib/auth"
import { ORDER_COLUMNS } from "@/lib/data/portal"
import {
  applyOrderFilters,
  filterQuery,
  hasFilters,
  orderNumberIn,
  parseOrderFilters,
  type OrderFilterParams,
} from "@/lib/order-filters"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Orders" }

const PAGE_SIZE = 20
type Status = keyof typeof orderStatus

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<OrderFilterParams & { page?: string }>
}) {
  await requireDealer()
  const params = await searchParams
  const f = parseOrderFilters(params)
  const page = pageOf(params.page)

  const supabase = await createClient()
  const query = supabase
    .from("orders")
    .select(ORDER_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)
  // The carriers this dealer has ordered, for the filter (dealers cannot list carriers directly).
  const [{ data: orders, count }, { data: ordered }] = await Promise.all([
    applyOrderFilters(query, f),
    supabase.from("orders").select("carrier_id, carrier_name").order("created_at", { ascending: false }).limit(1000),
  ])
  const carriers = [...new Map((ordered ?? []).map((o) => [o.carrier_id, o.carrier_name])).entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label))

  const href = (next: Parameters<typeof filterQuery>[1]) => `/portal/orders${filterQuery(f, next)}`
  const filtered = hasFilters({ ...f, status: undefined })
  const filters: { value?: Status; label: string }[] = [
    { label: "All" },
    ...(Object.keys(orderStatus) as Status[]).map((value) => ({
      value,
      label: orderStatus[value].label,
    })),
  ]
  const number = orderNumberIn(f.q)

  return (
    <VStack gap={6}>
      <PageHeader title="Orders" />
      <VStack gap={4}>
        <LinkTabs
          label="Filter by status"
          value={f.status ?? "all"}
          hasDivider
          tabs={filters.map((t) => ({
            value: t.value ?? "all",
            label: t.label,
            href: href({ status: t.value }),
          }))}
        />
        <OrderFilters
          key={JSON.stringify(f)}
          action="/portal/orders"
          values={f}
          carriers={carriers}
          searchPlaceholder="Order number"
        />
      </VStack>

      {orders?.length ? (
        <>
          <OrderList orders={orders} />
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
            title={
              number && !filtered
                ? `No order PF-${number}`
                : filtered
                  ? "No orders match these filters"
                  : f.status
                    ? `No ${orderStatus[f.status].label.toLowerCase()} orders`
                    : page > 1
                      ? "No orders on this page"
                      : "No orders yet"
            }
            headingLevel={2}
            description={
              filtered || f.status
                ? "Check the order number, dates or carrier, or choose another status."
                : "Orders you place appear here with their numbers."
            }
            actions={
              filtered || f.status ? (
                <Button label="Show all orders" href="/portal/orders" />
              ) : (
                <Button label="New order" variant="primary" href="/portal/new" />
              )
            }
          />
        </Card>
      )}
    </VStack>
  )
}
