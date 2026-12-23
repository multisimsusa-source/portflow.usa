import { timingSafeEqual } from "node:crypto"
import { NextResponse } from "next/server"

import { notifyMovedToQueue } from "@/lib/notify"
import { createAdminClient } from "@/lib/supabase/admin"

/**
 * Backstop for Automatic orders: any order still with its supplier past the time limit in
 * Settings (default 5 minutes) moves to the queue, and admins and agents are emailed.
 * Vercel Cron calls this with `Authorization: Bearer $CRON_SECRET`. vercel.json runs it once a
 * day, the most the Hobby plan allows; on Pro set the schedule to every 5 minutes (README).
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  const given = request.headers.get("authorization") ?? ""
  const expected = `Bearer ${secret}`
  const ok = !!secret && given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected))
  if (!ok) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

  const { data, error } = await createAdminClient().rpc("queue_overdue_orders")
  if (error) {
    console.error("[cron] supplier timeouts failed:", error.message)
    return NextResponse.json({ error: "failed" }, { status: 500 })
  }
  const ids = (data ?? []) as string[]
  await Promise.all(ids.map((id) => notifyMovedToQueue(id)))
  return NextResponse.json({ moved: ids.length })
}
