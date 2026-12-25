import { orderStatus } from "@/components/patterns/status-tag"
import { nextDay, startOfDay } from "@/lib/format"

/**
 * Filters shared by the dealer's order history and the owner's order list. They live in the URL
 * (a plain GET form), so a filtered view can be reloaded, shared and exported.
 */

type Status = keyof typeof orderStatus

export type OrderFilters = {
  status?: Status
  q: string
  carrier?: string
  dealer?: string
  from?: string
  to?: string
}

export type OrderFilterParams = Partial<Record<"status" | "q" | "carrier" | "dealer" | "from" | "to", string>>

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const YMD = /^\d{4}-\d{2}-\d{2}$/
const day = (v?: string) => (v && YMD.test(v) && !Number.isNaN(Date.parse(v)) ? v : undefined)

export function parseOrderFilters(params: OrderFilterParams): OrderFilters {
  return {
    status: params.status && params.status in orderStatus ? (params.status as Status) : undefined,
    q: (params.q ?? "").trim().slice(0, 80),
    carrier: params.carrier && UUID.test(params.carrier) ? params.carrier : undefined,
    dealer: params.dealer && UUID.test(params.dealer) ? params.dealer : undefined,
    from: day(params.from),
    to: day(params.to),
  }
}

/** An order number typed as 1042, PF-1042 or pf1042. */
export const orderNumberIn = (q: string) => /^(pf-?)?(\d{1,12})$/i.exec(q.replace(/\s/g, ""))?.[2]

export const hasFilters = (f: OrderFilters) => Boolean(f.status || f.q || f.carrier || f.dealer || f.from || f.to)

/** The query string for a filtered view; `next` overrides single values (undefined removes one). */
export function filterQuery(f: OrderFilters, next: Partial<OrderFilters> & { page?: number } = {}) {
  const merged = { ...f, ...next }
  const sp = new URLSearchParams()
  for (const key of ["status", "q", "carrier", "dealer", "from", "to"] as const) {
    const v = merged[key]
    if (v) sp.set(key, v)
  }
  if (next.page && next.page > 1) sp.set("page", String(next.page))
  const s = sp.toString()
  return s ? `?${s}` : ""
}

type Filterable<Q> = {
  eq(column: string, value: string | number): Q
  gte(column: string, value: string): Q
  lt(column: string, value: string): Q
  ilike(column: string, pattern: string): Q
}

/**
 * Applies the filters to an orders query. The search box matches an order number, or, where
 * `searchDealer` is set (the owner's list), part of the dealer's name.
 */
export function applyOrderFilters<Q extends Filterable<Q>>(query: Q, f: OrderFilters, searchDealer = false): Q {
  let q = query
  if (f.status) q = q.eq("status", f.status)
  if (f.carrier) q = q.eq("carrier_id", f.carrier)
  if (f.dealer) q = q.eq("dealer_id", f.dealer)
  if (f.from) q = q.gte("created_at", startOfDay(f.from))
  if (f.to) q = q.lt("created_at", startOfDay(nextDay(f.to)))
  const number = orderNumberIn(f.q)
  if (number) q = q.eq("number", Number(number))
  else if (f.q && searchDealer) q = q.ilike("dealer_name", `%${f.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`)
  else if (f.q) q = q.eq("number", -1)
  return q
}

/** The same filters (status aside) as arguments for `order_status_counts`, which counts every status tab in one query. */
export function statusCountArgs(f: OrderFilters, searchDealer = false) {
  const number = orderNumberIn(f.q)
  return {
    p_carrier: f.carrier,
    p_dealer: f.dealer,
    p_from: f.from ? startOfDay(f.from) : undefined,
    p_to: f.to ? startOfDay(nextDay(f.to)) : undefined,
    p_number: number ? Number(number) : f.q && !searchDealer ? -1 : undefined,
    p_dealer_name: !number && f.q && searchDealer ? `%${f.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : undefined,
  }
}

/** Order counts per status tab ("all" included) from `order_status_counts` rows. */
export function tabCounts(rows: { status: Status; orders: number }[] | null) {
  const byStatus = Object.fromEntries((rows ?? []).map((r) => [r.status, Number(r.orders)])) as Partial<Record<Status, number>>
  const all = (rows ?? []).reduce((n, r) => n + Number(r.orders), 0)
  return (status?: Status) => (status ? (byStatus[status] ?? 0) : all)
}

/** PostgREST's answer to a page past the last one (range not satisfiable): an empty page, not a failure. */
export const isPastLastPage = (error: { code?: string } | null) => error?.code === "PGRST103"
