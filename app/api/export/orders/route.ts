import { NextResponse, type NextRequest } from "next/server"
import writeExcelFile from "write-excel-file/node"

import { orderStatus } from "@/components/patterns/status-tag"
import { getSession } from "@/lib/auth"
import { centsToInput, dateTime, orderRef } from "@/lib/format"
import { toCsv } from "@/lib/line-export"
import { applyOrderFilters, parseOrderFilters } from "@/lib/order-filters"
import { createClient } from "@/lib/supabase/server"

const HEADER = ["Order", "Placed", "Dealer", "Carrier", "Zip code", "Area code", "Quantity", "Delivered", "Refunded", "Price each", "Total", "Status"]
const LIMIT = 10_000
const PAGE = 1000

/**
 * The owner's order list as Excel or CSV, with the same filters as /admin/orders. Order
 * summaries only: phone numbers, account numbers and PINs stay in each order's own export.
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "admin" || !session.verified) return new NextResponse("Not allowed", { status: 403 })

  const sp = request.nextUrl.searchParams
  const f = parseOrderFilters(Object.fromEntries(sp.entries()))
  const supabase = await createClient()
  // The API answers at most 1,000 rows at a time, so the export reads page by page.
  const orders = []
  for (let from = 0; from < LIMIT; from += PAGE) {
    const { data, error } = await applyOrderFilters(
      supabase
        .from("orders")
        .select("number, created_at, dealer_name, carrier_name, zip, area_code, quantity, delivered_count, refunded_count, unit_price_cents, total_cents, status")
        .order("created_at", { ascending: false })
        .order("number", { ascending: false })
        .range(from, Math.min(from + PAGE, LIMIT) - 1),
      f,
      true
    )
    if (error) return new NextResponse("Could not export", { status: 500 })
    orders.push(...data)
    if (data.length < PAGE) break
  }

  const rows = orders.map((o) => [
    orderRef(o.number),
    dateTime(o.created_at),
    o.dealer_name,
    o.carrier_name,
    o.zip,
    o.area_code,
    String(o.quantity),
    String(o.delivered_count),
    String(o.refunded_count),
    centsToInput(o.unit_price_cents),
    centsToInput(o.total_cents),
    orderStatus[o.status].label,
  ])
  const name = `portflow-orders-${new Date().toISOString().slice(0, 10)}`
  const headers = { "Cache-Control": "private, no-store" }

  if (sp.get("format") === "csv") {
    return new NextResponse(`﻿${toCsv([HEADER, ...rows])}`, {
      headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"` },
    })
  }

  const sheet = [HEADER.map((value) => ({ value, fontWeight: "bold" as const })), ...rows.map((row) => row.map((value) => ({ value, type: String })))]
  const buffer = await writeExcelFile(sheet, { columns: HEADER.map((h) => ({ width: h === "Dealer" ? 28 : h === "Placed" ? 22 : 12 })) }).toBuffer()
  return new NextResponse(new Uint8Array(buffer), {
    headers: { ...headers, "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${name}.xlsx"` },
  })
}
