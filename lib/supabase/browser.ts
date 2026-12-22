import { createBrowserClient } from "@supabase/ssr"

import type { Database } from "@/lib/database.types"

let client: ReturnType<typeof createBrowserClient<Database>> | undefined

/** One browser client per tab, for realtime subscriptions and MFA calls. */
export function getBrowserClient() {
  client ??= createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  return client
}

/**
 * The browser client for realtime, signed in as the current user. Realtime checks RLS with
 * the token it joined with; without this a channel can join as anon and be refused.
 */
export async function getRealtimeClient() {
  const supabase = getBrowserClient()
  const { data } = await supabase.auth.getSession()
  if (data.session) await supabase.realtime.setAuth(data.session.access_token)
  return supabase
}
