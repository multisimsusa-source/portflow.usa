import { NextResponse, type NextRequest } from "next/server"

import { createClient } from "@/lib/supabase/server"

/**
 * Landing point for invite and password reset links. Verifies the one-time token, which
 * starts a session, then sends the person to choose a password.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const tokenHash = searchParams.get("token_hash")
  const type = searchParams.get("type")
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url))

  if (!tokenHash || (type !== "invite" && type !== "recovery")) return to("/login?link=invalid")

  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
  if (error) return to(type === "invite" ? "/login?link=invite-expired" : "/forgot-password?link=expired")

  return to(type === "invite" ? "/set-password?welcome=1" : "/set-password")
}
