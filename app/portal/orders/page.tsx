import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { VStack } from "@astryxdesign/core/VStack"

import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { Pager, pageOf } from "@/components/patterns/pager"
import { orderStatus } from "@/components/patterns/status-tag"
import { OrderList } from "@/components/portal/order-list"
import { FiltersDisclosure } from "@/components/portal/filters-disclosure"
import { StatusTabs } from "@/components/portal/status-tabs"
import { plural } from "@/lib/format"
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
  // How many orders each status tab holds under the other filters.
  const statuses = Object.keys(orderStatus) as Status[]
  const countOf = (status?: Status) =>
    applyOrderFilters(supabase.from("orders").select("id", { count: "exact", head: true }), { ...f, status }).then((r) => r.count ?? 0)
  const [{ data: orders, count, error }, { data: ordered }, counts] = await Promise.all([
    applyOrderFilters(query, f),
    supabase.from("orders").select("carrier_id, carrier_name").order("created_at", { ascending: false }).limit(1000),
    Promise.all([countOf(), ...statuses.map((s) => countOf(s))]),
  ])
  // A failed read goes to the error page with its retry, rather than reading as "No orders yet".
  if (error) throw new Error("orders_read_failed")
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
      <PageHeader
        title="Orders"
        description={counts[0] ? `${plural(counts[0], "order")}${filtered ? " match these filters" : " in all"}. Open one to copy or export its numbers.` : undefined}
        actions={<Button label="New order" variant="primary" href="/portal/new" icon={<Glyph name="plus" />} />}
      />
      <VStack gap={4}>
        <StatusTabs
          value={f.status ?? "all"}
          tabs={filters.map((t, i) => ({
            value: t.value ?? "all",
            label: t.label,
            href: href({ status: t.value }),
            count: counts[i] ?? 0,
          }))}
        />
        <FiltersDisclosure isActive={filtered}>
          <OrderFilters
            key={JSON.stringify(f)}
            action="/portal/orders"
            values={f}
            carriers={carriers}
            searchPlaceholder="Order number"
          />
        </FiltersDisclosure>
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
                <Button label="Start an order" href="/portal/new" />
              )
            }
          />
        </Card>
      )}
    </VStack>
  )
}
