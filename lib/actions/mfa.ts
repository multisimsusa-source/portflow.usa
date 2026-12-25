"use server"

import { revalidatePath } from "next/cache"

import { getSession, requireAdmin } from "@/lib/auth"
import { allow, refund } from "@/lib/rate-limit"
import { createClient } from "@/lib/supabase/server"

/**
 * The owner's authenticator codes. Checked here, on the server, so every wrong code counts
 * against an app-side limit (5 per 15 minutes per account) on top of Supabase's own, and the
 * upgraded (aal2) session is written to the same cookies the rest of the app reads.
 */

type Result = { ok?: true; error?: string }
type AuthError = { status?: number; code?: string } | null

const WRONG_CODES = 5
const WINDOW = 15 * 60

const replaced = "This setup code was replaced. Delete the old entry in your app and scan the new code."

function codeError(error: NonNullable<AuthError>) {
  if (error.code === "mfa_factor_not_found" || error.status === 404) return replaced
  if (error.status === 429 || error.code === "over_request_rate_limit") return "Too many codes. Wait 15 minutes."
  if (error.code === "mfa_challenge_expired") return "That code took too long to arrive. Type the one showing now."
  if (error.status === 0 || (error.status ?? 0) >= 500) return "We could not check the code. Check your connection and try again."
  return "That code did not match. Codes change every 30 seconds: use the one showing now."
}

/** A refused code, as opposed to a check that never happened (outage, factor gone). */
const isWrongCode = (error: NonNullable<AuthError>) =>
  error.code === "mfa_verification_failed" || error.status === 422 || error.status === 400

/**
 * Checks a code. With `factorId` it finishes that setup (sign-in or a new phone in Settings);
 * without, the code may come from any of the owner's verified authenticator apps.
 */
export async function verifyTotp(factorId: string | null, code: string): Promise<Result> {
  const session = await getSession()
  if (!session || session.role !== "admin") return { error: "Sign in again to continue." }
  if (!/^\d{6}$/.test(code)) return { error: "Enter all 6 digits." }

  // Taken before the check so a burst is counted at once; handed back unless the code was wrong.
  const key = `mfa:${session.id}`
  if (!(await allow(key, WRONG_CODES, WINDOW))) return { error: "Too many codes. Wait 15 minutes." }

  const supabase = await createClient()
  const { data: factors, error: listError } = await supabase.auth.mfa.listFactors()
  if (listError || !factors) {
    await refund(key)
    return { error: "We could not check the code. Check your connection and try again." }
  }
  const candidates = factorId
    ? factors.all.filter((f) => f.id === factorId && f.factor_type === "totp").map((f) => f.id)
    : factors.totp.map((f) => f.id)
  if (!candidates.length) {
    await refund(key)
    return { error: factorId ? replaced : "No authenticator app is set up. Reload the page." }
  }

  let failure: NonNullable<AuthError> = { status: 422 }
  for (const id of candidates) {
    let error: AuthError = null
    try {
      ;({ error } = await supabase.auth.mfa.challengeAndVerify({ factorId: id, code }))
    } catch {
      error = { status: 0 }
    }
    if (!error) {
      await refund(key)
      // Setups left unfinished in other tabs or on earlier visits are no longer needed.
      const { data: now } = await supabase.auth.mfa.listFactors()
      for (const f of now?.all ?? [])
        if (f.factor_type === "totp" && f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id })
      revalidatePath("/admin/settings")
      return { ok: true }
    }
    failure = error
    if (!isWrongCode(error)) break
  }
  if (!isWrongCode(failure)) await refund(key)
  return { error: codeError(failure) }
}

/** Removes one authenticator app. The last one stays: without it the owner could not sign in. */
export async function removeAuthenticator(factorId: string): Promise<{ error?: string; done?: string }> {
  await requireAdmin()
  const supabase = await createClient()
  const { data, error } = await supabase.auth.mfa.listFactors()
  if (error || !data) return { error: "Could not load your authenticator apps. Reload the page and try again." }
  if (!data.totp.some((f) => f.id === factorId)) return { error: "That authenticator app was already removed. Reload the page." }
  if (data.totp.length <= 1) return { error: "Keep at least one authenticator app, or you could not sign in." }
  const { error: removeError } = await supabase.auth.mfa.unenroll({ factorId })
  if (removeError) return { error: "The authenticator app could not be removed. Try again." }
  revalidatePath("/admin/settings")
  return { done: "Authenticator app removed. Delete its PortFlow USA entry on that phone too." }
}
