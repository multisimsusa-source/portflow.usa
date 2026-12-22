import "server-only"

import { createAdminClient } from "@/lib/supabase/admin"
import { site } from "@/lib/site"

type LinkType = "invite" | "recovery"

/**
 * Creates a one-time sign-in link without Supabase's own mailer, so the email can use our
 * template. The link lands on /auth/confirm, which verifies the token and starts a session.
 * "invite" also creates the auth user and returns its id.
 */
export async function createAuthLink(type: LinkType, email: string) {
  const { data, error } = await createAdminClient().auth.admin.generateLink({ type, email })
  if (error || !data.properties?.hashed_token) throw error ?? new Error("link_failed")
  const url = new URL("/auth/confirm", site.url)
  url.searchParams.set("token_hash", data.properties.hashed_token)
  url.searchParams.set("type", type)
  return { link: url.toString(), userId: data.user.id }
}

/** Accepts only same-site paths, so `next` can never send someone to another domain. */
export function safeNext(next: unknown, fallback: string) {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback
  return next
}
