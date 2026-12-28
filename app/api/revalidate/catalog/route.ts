import { timingSafeEqual } from "node:crypto"
import { revalidatePath, revalidateTag } from "next/cache"
import { NextResponse } from "next/server"

import { CATALOG_TAG } from "@/lib/data/public"

/**
 * Refreshes the public carrier list and contact details right away, for changes made outside
 * the console (for example directly in Supabase). The console's own saves already do this.
 * Call with `POST` and `Authorization: Bearer $CRON_SECRET`.
 */
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET
  const given = request.headers.get("authorization") ?? ""
  const expected = `Bearer ${secret}`
  const ok = !!secret && given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected))
  if (!ok) return NextResponse.json({ error: "unauthorized" }, { status: 401 })

  // Expire now, so the next visit renders fresh data instead of the stale list.
  revalidateTag(CATALOG_TAG, { expire: 0 })
  revalidatePath("/", "layout")
  return NextResponse.json({ revalidated: CATALOG_TAG })
}
