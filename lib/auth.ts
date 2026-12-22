import "server-only"

import { cache } from "react"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import type { Database } from "@/lib/database.types"

export type UserRole = Database["public"]["Enums"]["user_role"]

export type Session = {
  id: string
  role: UserRole
  fullName: string
  email: string
  /** Second factor passed in this session (aal2). */
  verified: boolean
}

export const roleHome: Record<UserRole, string> = {
  admin: "/admin",
  agent: "/admin/queue",
  dealer: "/portal",
}

/** The signed-in, active user, verified with Supabase Auth. Cached per request. */
export const getSession = cache(async (): Promise<Session | null> => {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (!claims?.sub) return null

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, full_name, email, active")
    .eq("id", claims.sub)
    .maybeSingle()
  if (!profile?.active) return null

  return {
    id: profile.id,
    role: profile.role,
    fullName: profile.full_name,
    email: profile.email,
    verified: claims.aal === "aal2",
  }
})

/** Where a signed-in user belongs; the owner goes through the code check first. */
export function homeFor(session: Session) {
  if (session.role === "admin" && !session.verified) return "/admin/verify"
  return roleHome[session.role]
}

export async function requireDealer(): Promise<Session> {
  const session = await getSession()
  if (!session) redirect("/login")
  if (session.role !== "dealer") redirect(homeFor(session))
  return session
}

/** The owner, after two-step sign-in. */
export async function requireAdmin(): Promise<Session> {
  const session = await getSession()
  if (!session) redirect("/login")
  if (session.role !== "admin") redirect(homeFor(session))
  if (!session.verified) redirect("/admin/verify")
  return session
}

/** Agents, and the owner stepping in. */
export async function requireStaff(): Promise<Session> {
  const session = await getSession()
  if (!session) redirect("/login")
  if (session.role === "dealer") redirect(homeFor(session))
  if (session.role === "admin" && !session.verified) redirect("/admin/verify")
  return session
}
