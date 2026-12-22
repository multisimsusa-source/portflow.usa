import "server-only"

import { createAdminClient } from "@/lib/supabase/admin"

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
