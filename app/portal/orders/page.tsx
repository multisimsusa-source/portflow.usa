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
  isPastLastPage,
  orderNumberIn,
  parseOrderFilters,
  statusCountArgs,
  tabCounts,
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
  // Three reads: the page, every status tab's count in one query, and the carriers this dealer
  // has ordered for the filter (dealers cannot list carriers directly).
  const filtered = hasFilters({ ...f, status: undefined })
  // With filters on, a fourth read counts every order, so the header can say "3 of 12".
  const [{ data: rows, count: pageCount, error }, { data: statusRows }, { data: ordered }, { data: allRows }] = await Promise.all([
    applyOrderFilters(query, f),
    supabase.rpc("order_status_counts", statusCountArgs(f)),
    supabase.rpc("ordered_carriers"),
    filtered ? supabase.rpc("order_status_counts", statusCountArgs({ q: "" })) : Promise.resolve({ data: null }),
  ])
  // A page past the last one is an empty page; any other failed read goes to the error page
  // with its retry, rather than reading as "No orders yet".
  const pastEnd = isPastLastPage(error)
  if (error && !pastEnd) throw new Error("orders_read_failed")
  const orders = pastEnd ? [] : rows
  const countOf = tabCounts(statusRows)
  const counts = [countOf(), ...(Object.keys(orderStatus) as Status[]).map((s) => countOf(s))]
  const count = pastEnd ? countOf(f.status) : pageCount
  const carriers = [...new Map((ordered ?? []).map((o) => [o.carrier_id, o.carrier_name])).entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label))

  const href = (next: Parameters<typeof filterQuery>[1]) => `/portal/orders${filterQuery(f, next)}`
  const total = filtered ? tabCounts(allRows)() : counts[0]
  const filters: { value?: Status; label: string }[] = [
    { label: "All" },
    ...(Object.keys(orderStatus) as Status[]).map((value) => ({
      value,
      label: orderStatus[value].label,
    })),
  ]
  const number = orderNumberIn(f.q)
  // A page past the end of a list that has orders (an old link, or a filter that shrank it).
  const beyond = page > 1 && (count ?? 0) > 0

  return (
    <VStack gap={6}>
      <PageHeader
        title="Orders"
        description={
          total
            ? filtered
              ? `Showing ${(counts[0] ?? 0).toLocaleString("en-US")} of ${plural(total, "order")}. Open one to copy or export its numbers.`
              : `${plural(total, "order")} in all. Open one to copy or export its numbers.`
            : undefined
        }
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
          // Under filters a tab that matches nothing says 0, so the strip keeps its shape.
          isZeroShown={filtered}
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
          {beyond ? (
            <EmptyState
              title="No orders on this page"
              headingLevel={2}
              description="This list has fewer pages now."
              actions={<Button label="Go to the first page" href={href({ page: 1 })} />}
            />
          ) : (
            <EmptyState
              title={
                number && !filtered
                  ? `No order PF-${number}`
                  : filtered
                    ? "No orders match these filters"
                    : f.status
                      ? `No ${orderStatus[f.status].label.toLowerCase()} orders`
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
          )}
        </Card>
      )}
    </VStack>
  )
}
