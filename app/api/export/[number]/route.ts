import { NextResponse, type NextRequest } from "next/server"
import writeExcelFile from "write-excel-file/node"

import { getSession } from "@/lib/auth"
import { orderRef } from "@/lib/format"
import { deliveredRows, LINE_HEADER, toCsv } from "@/lib/line-export"
import { createClient } from "@/lib/supabase/server"

/**
 * Downloads an order's delivered lines as Excel or CSV. Reads run as the signed-in user, so
 * RLS limits a dealer to their own orders. Every value is written as text: account numbers
 * and PINs can start with zero.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ number: string }> }) {
  const session = await getSession()
  if (!session || (session.role === "admin" && !session.verified)) return new NextResponse("Not signed in", { status: 401 })

  const { number } = await params
  if (!/^\d+$/.test(number)) return new NextResponse("Not found", { status: 404 })

  const supabase = await createClient()
  const { data: order } = await supabase.from("orders").select("id, number").eq("number", Number(number)).maybeSingle()
  if (!order) return new NextResponse("Not found", { status: 404 })

  const { data: lines } = await supabase
    .from("order_lines")
    .select("position, status, phone, account_number, pin, valid_until")
    .eq("order_id", order.id)
    .order("position")
  const rows = deliveredRows(lines ?? [])
  const name = `${orderRef(order.number)}-numbers`
  const headers = { "Cache-Control": "private, no-store" }

  if (request.nextUrl.searchParams.get("format") === "csv") {
    return new NextResponse(`﻿${toCsv([[...LINE_HEADER], ...rows])}`, {
      headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"` },
    })
  }

  const sheet = [
    LINE_HEADER.map((value) => ({ value, fontWeight: "bold" as const })),
    ...rows.map((row) => row.map((value) => ({ value, type: String }))),
  ]
  const buffer = await writeExcelFile(sheet, { columns: [{ width: 16 }, { width: 18 }, { width: 10 }, { width: 14 }] }).toBuffer()
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      ...headers,
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${name}.xlsx"`,
    },
  })
}
