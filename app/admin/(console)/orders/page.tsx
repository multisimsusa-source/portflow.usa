import type { Metadata } from "next"
import Link from "next/link"
import { SearchIcon } from "lucide-react"

import { PageHeader } from "@/components/patterns/page-header"
import { Pager, pageOf } from "@/components/patterns/pager"
import { orderStatus } from "@/components/patterns/status-tag"
import { OrderList } from "@/components/portal/order-list"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { requireAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Orders" }

const PAGE_SIZE = 25
type Status = keyof typeof orderStatus
const filters: { id: Status | "all"; label: string }[] = [
  { id: "all", label: "All" },
  ...(Object.keys(orderStatus) as Status[]).map((id) => ({ id, label: orderStatus[id].label })),
]

type Props = { searchParams: Promise<{ q?: string; status?: string; page?: string }> }

export default async function OrdersPage({ searchParams }: Props) {
  await requireAdmin()
  const sp = await searchParams
  const q = (sp.q ?? "").trim().slice(0, 80)
  const status = filters.some((f) => f.id === sp.status) ? (sp.status as Status | "all") : "all"
  const page = pageOf(sp.page)

  const supabase = await createClient()
  let query = supabase
    .from("orders")
    .select("number, dealer_name, carrier_name, zip, area_code, quantity, delivered_count, refunded_count, total_cents, status, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)
  if (status !== "all") query = query.eq("status", status)
  const orderNumber = /^(pf-?)?(\d{1,12})$/i.exec(q)?.[2]
  if (orderNumber) query = query.eq("number", Number(orderNumber))
  else if (q) query = query.ilike("dealer_name", `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`)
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

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Orders" description="Every dealer order, newest first." />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <form role="search" className="flex w-full max-w-md gap-2">
          <label htmlFor="q" className="sr-only">
            Search orders
          </label>
          <Input id="q" name="q" defaultValue={q} placeholder="Order number or dealer" />
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <Button type="submit" variant="outline" size="icon" aria-label="Search">
            <SearchIcon />
          </Button>
        </form>
        <nav aria-label="Filter by status" className="-mx-1 flex gap-1 overflow-x-auto px-1">
          {filters.map((f) => (
            <Link
              key={f.id}
              href={href({ status: f.id })}
              aria-current={f.id === status ? "page" : undefined}
              className={cn(
                "inline-flex h-(--control-h) shrink-0 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                f.id === status && "bg-secondary text-foreground"
              )}
            >
              {f.label}
            </Link>
          ))}
        </nav>
      </div>

      {orders?.length ? (
        <>
          <OrderList orders={orders} base="/admin/orders" showDealer />
          <Pager page={page} pageSize={PAGE_SIZE} total={count ?? 0} href={(p) => href({ page: p })} />
        </>
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>{q || status !== "all" ? "No orders match" : "No orders yet"}</EmptyTitle>
            <EmptyDescription>
              {q || status !== "all" ? (
                <Link href="/admin/orders" className="underline underline-offset-4">
                  Clear the search and filter
                </Link>
              ) : (
                "Orders appear here as soon as dealers place them."
              )}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
