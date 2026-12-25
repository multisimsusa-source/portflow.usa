import "server-only"

import { headers } from "next/headers"

import { createAdminClient } from "@/lib/supabase/admin"

/**
 * The visitor's IP, from headers the host sets and a visitor cannot forge. On Vercel that is
 * `x-vercel-forwarded-for` (then `x-real-ip`), which the edge overwrites on every request.
 * Anywhere else (local development) every header is whatever the client sent, so all visitors
 * share one bucket rather than letting a made-up `X-Forwarded-For` buy a fresh one.
 */
export async function clientIp() {
  if (!process.env.VERCEL) return "local"
  const h = await headers()
  const ip = h.get("x-vercel-forwarded-for")?.split(",")[0] || h.get("x-real-ip")
  return ip?.trim() || "unknown"
}

/**
 * Counts a hit on `key` and says whether it is still within `max` hits per window. The check and
 * the count are one statement in SQL, so parallel calls cannot all slip under the limit.
 * Fails open if the check errors.
 */
export async function allow(key: string, max: number, windowSeconds: number) {
  const { data, error } = await createAdminClient().rpc("hit_rate_limit", {
    p_key: key,
    p_max: max,
    p_window_seconds: windowSeconds,
  })
  if (error) {
    console.error("[rate-limit]", error.message)
    return true
  }
  return data
}

/**
 * Hands back one hit taken by `allow()`, for limits that count only failures: take the hit before
 * the attempt (so a burst is counted atomically), then return it when the attempt did not fail.
 * A compare-and-swap on the count, so a concurrent hit is never lost; on contention the hit
 * simply stays counted, which errs on the safe side.
 */
export async function refund(key: string) {
  const db = createAdminClient()
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await db.from("rate_limits").select("hits").eq("key", key).maybeSingle()
    if (error || !data || data.hits <= 0) return
    const { data: updated } = await db.from("rate_limits").update({ hits: data.hits - 1 }).eq("key", key).eq("hits", data.hits).select("key")
    if (updated?.length) return
  }
}
