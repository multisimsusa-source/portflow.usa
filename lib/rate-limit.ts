import "server-only"

import { headers } from "next/headers"

import { createAdminClient } from "@/lib/supabase/admin"

/** The visitor's IP as the host reports it: first x-forwarded-for entry, else x-real-ip. */
export async function clientIp() {
  const h = await headers()
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim()
}

/** True while `key` has been hit fewer than `max` times in the window. Fails open if the check errors. */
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
 * True when `key` already has `max` hits in the current window, without counting a new hit.
 * For limits that count only failures: check with this first, then `allow()` on a failure.
 * Fails open if the check errors.
 */
export async function isLimited(key: string, max: number, windowSeconds: number) {
  const { data, error } = await createAdminClient().from("rate_limits").select("hits, window_start").eq("key", key).maybeSingle()
  if (error) {
    console.error("[rate-limit]", error.message)
    return false
  }
  if (!data) return false
  const fresh = Date.parse(data.window_start) > Date.now() - windowSeconds * 1000
  return fresh && data.hits >= max
}
