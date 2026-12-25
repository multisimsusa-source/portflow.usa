"use server"

import { redirect } from "next/navigation"
import { z } from "zod"

import { fieldErrors } from "@/lib/actions/shared"
import { getSession, homeFor, roleHome } from "@/lib/auth"
import { createAuthLink, safeNext } from "@/lib/auth-links"
import { canSendEmail, sendEmail } from "@/lib/email"
import { passwordResetEmail } from "@/lib/emails"
import { allow, clientIp, refund } from "@/lib/rate-limit"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

export type FormState = { error?: string; fieldErrors?: Record<string, string>; done?: boolean; values?: Record<string, string> }

const email = z.string().trim().toLowerCase().email("Enter a valid email address.")
const password = z.string().min(10, "Use at least 10 characters.").max(72, "Use 72 characters or fewer.")

const unavailable = "We could not reach the sign-in service. Check your connection and try again in a moment."

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z.object({ email, password: z.string().min(1, "Enter your password.") }).safeParse({
    email: form.get("email"),
    password: form.get("password"),
  })
  const values = { email: String(form.get("email") ?? "") }
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values }

  // Only failed attempts count. Each attempt takes a hit up front (atomic in SQL, so a parallel
  // burst cannot slip under the limit) and hands it back unless the password was wrong.
  // Per email and connection: someone guessing at an email from elsewhere cannot lock its owner
  // out. Per connection across all emails: trying a new email each time does not reset it.
  const ip = await clientIp()
  const keys = [`login:${parsed.data.email}:${ip}`, `login:ip:${ip}`]
  const limits = [10, 20]
  const giveBack = () => Promise.all(keys.map(refund))
  let home: string
  let area: string
  let role: string
  try {
    const allowed = await Promise.all(keys.map((key, i) => allow(key, limits[i], 15 * 60)))
    if (allowed.includes(false)) {
      await giveBack()
      return { error: "Too many attempts. Wait 15 minutes, or reset your password.", values }
    }

    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data)
    if (error || !data.user) {
      // Supabase's own limit, or the service being down, is not a wrong password.
      if (error?.status === 429) {
        await giveBack()
        return { error: "Too many attempts. Wait a few minutes, then try again.", values }
      }
      // A switched-off account is banned in Supabase Auth, which answers only after the
      // password matched: say what it is, and do not count it as a wrong guess.
      if (error?.code === "user_banned" || /banned/i.test(error?.message ?? "")) {
        await giveBack()
        return { error: "This account is switched off. Contact us to turn it back on.", values }
      }
      if (error && (error.status ?? 0) >= 500) {
        await giveBack()
        return { error: unavailable, values }
      }
      return { error: "That email and password do not match an account. Check both, or reset your password.", values }
    }
    await giveBack()

    const { data: profile } = await supabase.from("profiles").select("role, active").eq("id", data.user.id).maybeSingle()
    if (!profile?.active) {
      await supabase.auth.signOut()
      return { error: "This account is switched off. Contact us to turn it back on.", values }
    }
    role = profile.role
    home = profile.role === "admin" ? "/admin/verify" : roleHome[profile.role]
    // Only follow `next` inside the area this role can open; the owner always passes the code check first.
    area = profile.role === "dealer" ? "/portal" : "/admin"
  } catch (error) {
    console.error("[auth] sign in", error)
    // An outage is not a wrong password either.
    await giveBack().catch(() => {})
    return { error: unavailable, values }
  }

  const next = safeNext(form.get("next"), home)
  redirect(role !== "admin" && next.startsWith(area) ? next : home)
}

export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  const parsed = email.safeParse(form.get("email"))
  if (!parsed.success) return { fieldErrors: { email: parsed.error.issues[0].message }, values: { email: String(form.get("email") ?? "") } }

  // Email is not set up (production without a Resend key): say so to everyone alike, which
  // reveals nothing about which accounts exist.
  if (!canSendEmail()) return { error: "Reset emails are not available right now. Contact us and we'll help you sign in.", values: { email: parsed.data } }

  // The same answer whether or not the account exists, so the form cannot be used to find accounts.
  try {
    // Per email and connection, so a stranger cannot use up someone else's links, and per
    // connection, so one visitor cannot mail every address. Both are counted on every request.
    const ip = await clientIp()
    const [perEmail, perIp] = await Promise.all([allow(`reset:${parsed.data}:${ip}`, 3, 60 * 60), allow(`reset:ip:${ip}`, 10, 60 * 60)])
    if (perEmail && perIp) {
      const { data: profile } = await createAdminClient().from("profiles").select("active").eq("email", parsed.data).maybeSingle()
      if (profile?.active) {
        const { link } = await createAuthLink("recovery", parsed.data)
        await sendEmail({ to: parsed.data, ...passwordResetEmail({ link }) })
      }
    }
  } catch (error) {
    // The answer stays the same: saying it failed would tell a stranger the account exists.
    console.error("[auth] reset link failed", error)
  }
  return { done: true, values: { email: parsed.data } }
}

/**
 * The Continue button on /auth/confirm: verifies an invite or reset token, which starts a
 * session, then sends the person to choose a password. A POST only, so a link that is merely
 * fetched (an email scanner, another site) neither spends the token nor signs anyone in.
 */
export async function confirmLink(form: FormData) {
  const tokenHash = form.get("token_hash")
  const type = form.get("type")
  if (typeof tokenHash !== "string" || !tokenHash || (type !== "invite" && type !== "recovery")) redirect("/login?link=invalid")

  let failed = false
  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    failed = Boolean(error)
  } catch (error) {
    console.error("[auth] confirm link", error)
    failed = true
  }
  if (failed) redirect(type === "invite" ? "/login?link=invite-expired" : "/forgot-password?link=expired")
  redirect(type === "invite" ? "/set-password?welcome=1" : "/set-password")
}

export async function setPassword(_: FormState, form: FormData): Promise<FormState> {
  const session = await getSession()
  if (!session) redirect("/login?link=invalid")

  const parsed = z
    .object({ password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { message: "The two passwords are different.", path: ["confirm"] })
    .safeParse({ password: form.get("password"), confirm: form.get("confirm") })
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
    if (error) return { error: passwordError(error, "Choose a password you have not used here before.") }
  } catch (error) {
    console.error("[auth] set password", error)
    return { error: "The password could not be saved. Check your connection and try again." }
  }
  redirect(homeFor(session))
}

/** A readable reason Supabase refused a new password. */
function passwordError(error: { code?: string; status?: number }, samePassword: string) {
  if (error.code === "same_password") return samePassword
  if (error.code === "weak_password") return "That password is too easy to guess. Use a longer one, or mix in words and numbers."
  if (error.code === "insufficient_aal")
    return "Confirm it's you with the code from your authenticator app first. Sign in again, then change your password in Settings."
  if (error.code === "session_expired" || error.code === "session_not_found" || error.status === 401)
    return "Your session has ended. Sign in again, or ask for a new reset link."
  if (error.status === 429) return "Too many tries. Wait a few minutes, then try again."
  return "The password could not be saved. Try again."
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}

/** Change password from inside a portal; the session stays signed in. */
export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const session = await getSession()
  if (!session) redirect("/login")

  const parsed = z
    .object({ password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { message: "The two passwords are different.", path: ["confirm"] })
    .safeParse({ password: form.get("password"), confirm: form.get("confirm") })
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
    if (error) return { error: passwordError(error, "That is your current password. Choose a new one.") }
  } catch (error) {
    console.error("[auth] change password", error)
    return { error: "The password could not be saved. Check your connection and try again." }
  }
  return { done: true }
}
