import type { Metadata } from "next"
import Link from "next/link"
import { SearchIcon } from "lucide-react"

import { PageHeader } from "@/components/patterns/page-header"
import { Pager, pageOf } from "@/components/patterns/pager"
import { orderStatus } from "@/components/patterns/status-tag"
import { OrderList } from "@/components/portal/order-list"
import { Button, buttonVariants } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { requireDealer } from "@/lib/auth"
import { ORDER_COLUMNS } from "@/lib/data/portal"
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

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
    <div className="flex flex-col gap-6">
      <PageHeader title="Orders" />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter by status" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          {filters.map((f) => (
            <Link
              key={f.label}
              href={href({ status: f.value })}
              aria-current={status === f.value ? "page" : undefined}
              className={cn(buttonVariants({ variant: status === f.value ? "secondary" : "ghost", size: "sm" }), "shrink-0")}
            >
              {f.label}
            </Link>
          ))}
        </nav>
        <form role="search" className="flex gap-2" action="/portal/orders">
          {status && <input type="hidden" name="status" value={status} />}
          <label htmlFor="q" className="sr-only">
            Order number
          </label>
          <Input id="q" name="q" inputMode="numeric" placeholder="Order number, e.g. 1042" defaultValue={q} className="num lg:w-64" />
          <Button type="submit" variant="outline" size="icon" aria-label="Find order">
            <SearchIcon />
          </Button>
        </form>
      </div>

      {orders?.length ? (
        <>
          <OrderList orders={orders} />
          <Pager page={page} pageSize={PAGE_SIZE} total={count ?? 0} href={(p) => href({ page: p })} />
        </>
      ) : (
        <Empty className="rounded-lg border bg-card">
          <EmptyHeader>
            <EmptyTitle>{q ? `No order ${q}` : status || page > 1 ? "No orders here" : "No orders yet"}</EmptyTitle>
            <EmptyDescription>
              {q || status ? (
                <Link href="/portal/orders" className="text-primary underline-offset-4 hover:underline">
                  Show all orders
                </Link>
              ) : (
                <Link href="/portal/new" className="text-primary underline-offset-4 hover:underline">
                  Place your first order
                </Link>
              )}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
