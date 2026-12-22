import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { PageHeader } from "@/components/patterns/page-header"
import { Pager, pageOf } from "@/components/patterns/pager"
import { orderStatus } from "@/components/patterns/status-tag"
import { OrderList } from "@/components/portal/order-list"
import { OrderSearch } from "@/components/portal/order-search"
import { requireDealer } from "@/lib/auth"
import { ORDER_COLUMNS } from "@/lib/data/portal"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Orders" }

const PAGE_SIZE = 20
type Status = keyof typeof orderStatus

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  await requireDealer()
  const params = await searchParams
  const status = params.status && params.status in orderStatus ? (params.status as Status) : undefined
  const q = (params.q ?? "").replace(/\D/g, "")
  const page = pageOf(params.page)

  const supabase = await createClient()
  let query = supabase
    .from("orders")
    .select(ORDER_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)
  if (status) query = query.eq("status", status)
  if (q) query = query.eq("number", Number(q))
  const { data: orders, count } = await query

  const href = (next: { status?: string; page?: number }) => {
    const sp = new URLSearchParams()
    const s = "status" in next ? next.status : status
    if (s) sp.set("status", s)
    if (q) sp.set("q", q)
    if (next.page && next.page > 1) sp.set("page", String(next.page))
    const str = sp.toString()
    return `/portal/orders${str ? `?${str}` : ""}`
  }
  const filters: { value?: Status; label: string }[] = [
    { label: "All" },
    ...(Object.keys(orderStatus) as Status[]).map((value) => ({ value, label: orderStatus[value].label })),
  ]

  return (
    <VStack gap={6}>
      <PageHeader title="Orders" />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <nav aria-label="Filter by status" className="-mx-4 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          <HStack gap={2} className="w-max">
            {filters.map((f) => (
              <Button
                key={f.label}
                label={f.label}
                size="sm"
                variant={status === f.value ? "secondary" : "ghost"}
                href={href({ status: f.value })}
                aria-current={status === f.value ? "page" : undefined}
              />
            ))}
          </HStack>
        </nav>
        <OrderSearch key={q} status={status} q={q} />
      </div>

      {orders?.length ? (
        <>
          <OrderList orders={orders} />
          <Pager page={page} pageSize={PAGE_SIZE} total={count ?? 0} href={(p) => href({ page: p })} />
        </>
      ) : (
        <Card>
          <EmptyState
            title={q ? `No order ${q}` : status || page > 1 ? "No orders here" : "No orders yet"}
            headingLevel={2}
            actions={
              q || status ? (
                <Button label="Show all orders" href="/portal/orders" />
              ) : (
                <Button label="Place your first order" variant="primary" href="/portal/new" />
              )
            }
          />
        </Card>
      )}
    </VStack>
  )
}
