"use server"

import { revalidatePath, updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { requireAdmin } from "@/lib/auth"
import { createAuthLink } from "@/lib/auth-links"
import { sendEmail } from "@/lib/email"
import { fundsAddedEmail, inviteEmail } from "@/lib/emails"
import { CATALOG_TAG } from "@/lib/data/public"
import { errorMessage } from "@/lib/errors"
import { money as formatMoney, parseDollars } from "@/lib/format"
import { MAX_ORDER_QUANTITY, MAX_PRICE_CENTS } from "@/lib/limits"
import { dollars, fieldErrors as issues, text, typed, validId, type ActionState } from "@/lib/actions/shared"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

/**
 * Owner actions. Each one checks requireAdmin() (signed in, owner, two-step passed) first.
 * Money moves only through the database functions, which check is_admin() again.
 * Creating sign-in accounts needs the service role; nothing else uses it here.
 */

export type { ActionState } from "@/lib/actions/shared"

const badId: ActionState = { error: "That record no longer exists. Reload the page." }
const email = z.string().trim().toLowerCase().min(1, "Enter an email address.").email("Enter a valid email address.").max(254, "Keep this under 254 characters.")
// Funds have no ceiling in the database; any amount a person can type is allowed.
const money = (label: string) =>
  z.string().trim().min(1, `Enter ${label}.`).pipe(dollars(`Enter ${label} in dollars, for example 12.50.`, Number.MAX_SAFE_INTEGER))

const dealerSchema = z.object({
  full_name: text(120, "Enter the contact name."),
  business_name: text(120, "Enter the business name."),
  email,
  phone: text(40),
  note: text(1000),
})

// Accounts ----------------------------------------------------------------------------------

/**
 * Creates the sign-in user, profile and role row, then emails a set-password link. `emailed`
 * is false when the email didn't go out; the account stands and the owner can send it again.
 */
async function createAccount(input: { full_name: string; email: string; role: "dealer" | "agent"; dealer?: { business_name: string; phone: string; note: string } }) {
  const admin = createAdminClient()
  const { data: existing } = await admin.from("profiles").select("id").eq("email", input.email).maybeSingle()
  if (existing) return { error: "An account with this email already exists." }

  let link: string, userId: string
  try {
    ;({ link, userId } = await createAuthLink("invite", input.email))
  } catch (error) {
    console.error("[admin] invite link", error)
    return { error: "The account could not be created. Check the email address and try again." }
  }

  const { error: profileError } = await admin.from("profiles").insert({ id: userId, role: input.role, full_name: input.full_name, email: input.email })
  const { error: dealerError } =
    !profileError && input.dealer ? await admin.from("dealers").insert({ profile_id: userId, ...input.dealer }) : { error: null }
  if (profileError || dealerError) {
    console.error("[admin] create account", profileError ?? dealerError)
    await admin.auth.admin.deleteUser(userId)
    return { error: "The account could not be created. Try again." }
  }

  const emailed = await sendEmail({ to: input.email, ...inviteEmail({ name: input.full_name.split(" ")[0]!, role: input.role, link }) })
  return { userId, emailed }
}

export async function createDealer(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin()
  const parsed = dealerSchema.safeParse(Object.fromEntries(form))
  if (!parsed.success) return { fieldErrors: issues(parsed.error), values: typed(form) }
  const { full_name, email: address, business_name, phone, note } = parsed.data
  const result = await createAccount({ full_name, email: address, role: "dealer", dealer: { business_name, phone, note } })
  if (result.error) return { error: result.error, values: typed(form) }
  revalidatePath("/admin/dealers")
  redirect(`/admin/dealers/${result.userId}?created=${result.emailed ? 1 : "unsent"}`)
}

export async function approveRequest(id: string): Promise<ActionState> {
  const session = await requireAdmin()
  if (!validId(id)) return badId
  const supabase = await createClient()
  // Claim the request first: of two decisions at once (two tabs), only one finds it pending.
  const { data: request, error: claimError } = await supabase
    .from("access_requests")
    .update({ status: "approved", decided_by: session.id, decided_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "pending")
    .select("*")
    .maybeSingle()
  if (claimError) return { error: errorMessage(claimError) }
  if (!request) return { error: "This request was already decided." }
  // No account was made: put the request back so it can be approved or declined again.
  const release = () =>
    supabase.from("access_requests").update({ status: "pending", decided_by: null, decided_at: null }).eq("id", id).eq("status", "approved").is("dealer_id", null)

  const result = await createAccount({
    full_name: request.name,
    email: request.email,
    role: "dealer",
    dealer: { business_name: request.business_name, phone: request.phone, note: [request.carriers && `Carriers: ${request.carriers}`, request.message].filter(Boolean).join("\n") },
  })
  if (result.error) {
    await release()
    return { error: result.error }
  }

  const { error: linkError } = await supabase.from("access_requests").update({ dealer_id: result.userId }).eq("id", id)
  if (linkError) console.error("[admin] link request to dealer", linkError.message)
  revalidatePath("/admin", "layout")
  if (!result.emailed)
    return {
      warning: `${request.business_name} approved and the account was created, but the invite email to ${request.email} couldn't be sent. Send a set-password link from their dealer page.`,
    }
  return { done: `${request.business_name} approved. A set-password link was sent to ${request.email}.` }
}

export async function declineRequest(id: string): Promise<ActionState> {
  const session = await requireAdmin()
  if (!validId(id)) return badId
  const supabase = await createClient()
  const { data: declined, error } = await supabase
    .from("access_requests")
    .update({ status: "declined", decided_by: session.id, decided_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "pending")
    .select("id")
  if (error) return { error: errorMessage(error) }
  if (!declined?.length) return { error: "This request was already decided." }
  revalidatePath("/admin", "layout")
  return { done: "Request declined." }
}

/** A fresh set-password link: for an invite that expired or a dealer who forgot their password. */
export async function sendSignInLink(profileId: string): Promise<ActionState> {
  await requireAdmin()
  if (!validId(profileId)) return badId
  const admin = createAdminClient()
  const { data: profile } = await admin.from("profiles").select("email, full_name, role").eq("id", profileId).maybeSingle()
  if (!profile || profile.role === "admin") return { error: "That account no longer exists." }
  try {
    const { link } = await createAuthLink("recovery", profile.email)
    const sent = await sendEmail({ to: profile.email, ...inviteEmail({ name: profile.full_name.split(" ")[0]!, role: profile.role, link }) })
    if (!sent)
      return { warning: `The account is unchanged, but the set-password email to ${profile.email} couldn't be sent. Try again in a few minutes.` }
  } catch (error) {
    console.error("[admin] sign-in link", error)
    return { error: "The link could not be sent. Try again." }
  }
  return { done: `Set-password link sent to ${profile.email}.` }
}

export async function setAccountActive(profileId: string, active: boolean): Promise<ActionState> {
  const session = await requireAdmin()
  if (!validId(profileId) || typeof active !== "boolean") return badId
  if (profileId === session.id) return { error: "You can't switch off your own account." }
  const supabase = await createClient()
  const { data: updated, error } = await supabase.from("profiles").update({ active }).eq("id", profileId).neq("role", "admin").select("id")
  if (error) return { error: errorMessage(error) }
  if (!updated?.length) return badId
  // Switching off also ends their sessions: a banned user's refresh fails, so they are signed
  // out within the hour their access token still lives, and cannot sign in again.
  const { error: banError } = await createAdminClient().auth.admin.updateUserById(profileId, { ban_duration: active ? "none" : "876000h" })
  if (banError) {
    console.error("[admin] ban", banError.message)
    return { error: "The account was switched, but signing them out failed. Try again." }
  }
  revalidatePath("/admin", "layout")
  return { done: active ? "Account switched on." : "Account switched off. They can no longer sign in or order." }
}

// Dealers -----------------------------------------------------------------------------------

export async function updateDealer(profileId: string, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin()
  if (!validId(profileId)) return badId
  const parsed = dealerSchema.omit({ email: true }).safeParse(Object.fromEntries(form))
  if (!parsed.success) return { fieldErrors: issues(parsed.error), values: typed(form) }
  const supabase = await createClient()
  const { full_name, ...dealer } = parsed.data
  const [a, b] = await Promise.all([
    supabase.from("profiles").update({ full_name }).eq("id", profileId),
    supabase.from("dealers").update(dealer).eq("profile_id", profileId),
  ])
  if (a.error || b.error) return { error: errorMessage(a.error ?? b.error), values: typed(form) }
  revalidatePath(`/admin/dealers/${profileId}`)
  return { done: "Details saved." }
}

const fundsSchema = z.object({
  request_id: z.uuid("Reload the page and try again."),
  amount: money("an amount"),
  reference: text(120),
  note: text(500),
})

/** A form sent twice (double click, retry) adds or removes the money once; other reuse is refused. */
const fundsError = (error: { message?: string }) =>
  error.message === "request_reused" ? "Reload the page and try again." : errorMessage(error)

export async function addFunds(dealerId: string, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin()
  if (!validId(dealerId)) return badId
  const parsed = fundsSchema
    .refine((v) => v.reference.length > 0, { message: "Enter the payment reference.", path: ["reference"] })
    .safeParse(Object.fromEntries(form))
  if (!parsed.success) return { fieldErrors: issues(parsed.error), values: typed(form) }
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("add_funds", {
    p_request_id: parsed.data.request_id,
    p_dealer_id: dealerId,
    p_amount_cents: parsed.data.amount,
    p_reference: parsed.data.reference,
    p_note: parsed.data.note || undefined,
  })
  const result = data?.[0]
  if (error || !result) return { error: fundsError(error ?? {}), values: typed(form) }

  // The dealer is emailed once, when the money is actually added.
  if (!result.repeated) {
    const { data: profile } = await supabase.from("profiles").select("email").eq("id", dealerId).single()
    if (profile) await sendEmail({ to: profile.email, ...fundsAddedEmail(parsed.data.amount, Number(result.balance_cents), parsed.data.reference) })
  }
  revalidatePath(`/admin/dealers/${dealerId}`)
  return { done: "Funds added and the dealer has been emailed." }
}

export async function removeFunds(dealerId: string, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin()
  if (!validId(dealerId)) return badId
  const parsed = fundsSchema
    .refine((v) => v.note.length > 0, { message: "Write why the funds are removed.", path: ["note"] })
    .safeParse(Object.fromEntries(form))
  if (!parsed.success) return { fieldErrors: issues(parsed.error), values: typed(form) }
  const supabase = await createClient()
  const { error } = await supabase.rpc("remove_funds", {
    p_request_id: parsed.data.request_id,
    p_dealer_id: dealerId,
    p_amount_cents: parsed.data.amount,
    p_reason: parsed.data.note,
    p_reference: parsed.data.reference || undefined,
  })
  if (error) return { error: fundsError(error), values: typed(form) }
  revalidatePath(`/admin/dealers/${dealerId}`)
  return { done: "Funds removed." }
}

/** Sets a dealer's own price for one carrier, or clears it to fall back to the default. */
export async function setDealerPrice(dealerId: string, carrierId: string, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin()
  if (!validId(dealerId) || !validId(carrierId)) return badId
  const raw = String(form.get("price") ?? "").trim()
  const supabase = await createClient()
  if (!raw) {
    const { error } = await supabase.from("dealer_prices").delete().eq("dealer_id", dealerId).eq("carrier_id", carrierId)
    if (error) return { error: errorMessage(error) }
  } else {
    const cents = parseDollars(raw)
    if (cents === null) return { fieldErrors: { price: "Enter a price in dollars." }, values: { price: raw } }
    if (cents > MAX_PRICE_CENTS) return { fieldErrors: { price: `Enter at most ${formatMoney(MAX_PRICE_CENTS)}.` }, values: { price: raw } }
    const { error } = await supabase.from("dealer_prices").upsert({ dealer_id: dealerId, carrier_id: carrierId, price_cents: cents })
    if (error) return { error: errorMessage(error) }
  }
  revalidatePath(`/admin/dealers/${dealerId}`)
  return { done: raw ? "Price saved." : "Back to the default price." }
}

// Agents ------------------------------------------------------------------------------------

const agentSchema = z.object({ full_name: text(120, "Enter their name."), email })

/** Agents fill orders from the queue. They get a set-password link by email, like dealers. */
export async function inviteAgent(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin()
  const parsed = agentSchema.safeParse(Object.fromEntries(form))
  if (!parsed.success) return { fieldErrors: issues(parsed.error), values: typed(form) }
  const result = await createAccount({ ...parsed.data, role: "agent" })
  if (result.error) return { error: result.error, values: typed(form) }
  revalidatePath("/admin/agents")
  if (!result.emailed)
    return { warning: `The agent account was created, but the invite email to ${parsed.data.email} couldn't be sent. Send a set-password link from the list.` }
  return { done: `Invite sent to ${parsed.data.email}. The link expires in 1 hour.` }
}

// Settings ----------------------------------------------------------------------------------

const settingsSchema = z.object({
  whatsapp_number: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s().-]/g, ""))
    .refine((v) => v === "" || /^\+?\d{8,15}$/.test(v), "Enter the number with country code, for example +1 312 555 0182."),
  contact_email: z.union([z.literal(""), z.string().trim().toLowerCase().email("Enter a valid email address.").max(254)]),
  supplier_timeout_minutes: z.coerce.number({ error: "Enter the minutes as a number." }).int("Enter whole minutes.").min(1, "At least 1 minute.").max(240, "At most 240 minutes."),
  max_order_quantity: z
    .string()
    .trim()
    .transform((v, ctx) => {
      // Empty means the most the database allows.
      if (!v) return MAX_ORDER_QUANTITY
      const n = Number(v)
      if (!Number.isInteger(n) || n < 1 || n > MAX_ORDER_QUANTITY) {
        ctx.addIssue({ code: "custom", message: `Enter a whole number from 1 to ${MAX_ORDER_QUANTITY.toLocaleString("en-US")}.` })
        return z.NEVER
      }
      return n
    }),
})

export async function saveSettings(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin()
  const parsed = settingsSchema.safeParse(Object.fromEntries(form))
  if (!parsed.success) return { fieldErrors: issues(parsed.error), values: typed(form) }
  const supabase = await createClient()
  const { error } = await supabase.from("settings").update(parsed.data).eq("id", true)
  if (error) return { error: errorMessage(error), values: typed(form) }
  updateTag(CATALOG_TAG)
  revalidatePath("/admin/settings")
  revalidatePath("/portal", "layout")
  return { done: "Settings saved." }
}
