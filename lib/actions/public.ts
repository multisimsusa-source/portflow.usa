"use server"

import { z } from "zod"

import { sendEmail } from "@/lib/email"
import { accessRequestEmail, contactMessageEmail } from "@/lib/emails"
import { adminEmails } from "@/lib/notify"
import { allow, clientIp } from "@/lib/rate-limit"
import { createAdminClient } from "@/lib/supabase/admin"

/**
 * Website forms. Visitors are anonymous, so these run with the service role after their own
 * checks: Zod validation, a honeypot field and a per-address rate limit.
 */

export type PublicFormState = { done?: boolean; error?: string; fieldErrors?: Record<string, string>; values?: Record<string, string> }

const text = (max: number, required?: string) =>
  required ? z.string().trim().min(1, required).max(max, `Keep this under ${max} characters.`) : z.string().trim().max(max, `Keep this under ${max} characters.`)

const email = z.string().trim().toLowerCase().min(1, "Enter your email address.").email("Enter a valid email address.").max(254)

const contactSchema = z.object({
  name: text(120, "Enter your name."),
  business_name: text(120),
  email,
  phone: text(40),
  carriers: text(300),
  quantity: text(60),
  message: text(4000, "Write a short message."),
})

const accessSchema = z.object({
  name: text(120, "Enter your name."),
  business_name: text(120, "Enter your business name."),
  email,
  phone: text(40, "Enter a phone or WhatsApp number."),
  carriers: text(300),
  message: text(2000),
})

function read(form: FormData, keys: string[]) {
  const values: Record<string, string> = {}
  for (const key of keys) values[key] = key === "carriers" ? form.getAll(key).map(String).filter(Boolean).join(", ") : String(form.get(key) ?? "")
  return values
}

function issues(error: z.ZodError) {
  const out: Record<string, string> = {}
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message
  return out
}

const busy = "We have had a lot of messages from your connection. Wait an hour, or message us on WhatsApp."
const failed = "Your message could not be sent. Nothing you typed is lost: try again, or message us on WhatsApp."
const failedRequest = "Your request could not be sent. Nothing you typed is lost: try again, or message us on WhatsApp."

/** Email the owner about a saved submission. Never throws: the submission is already safe. */
async function notifyOwner(tag: string, replyTo: string, email: { subject: string; html: string; text: string }) {
  try {
    await sendEmail({ to: await adminEmails(), replyTo, ...email })
  } catch (error) {
    console.error(`[${tag}] email`, error)
  }
}

export async function sendContactMessage(_: PublicFormState, form: FormData): Promise<PublicFormState> {
  const values = read(form, Object.keys(contactSchema.shape))
  // Bots fill every field; people never see this one.
  if (form.get("website")) return { done: true }
  const parsed = contactSchema.safeParse(values)
  if (!parsed.success) return { fieldErrors: issues(parsed.error), values }

  // Anything that throws (the database or rate limiter unreachable) keeps what was typed and says so.
  try {
    if (!(await allow(`contact:${await clientIp()}`, 5, 3600))) return { error: busy, values }

    const { error } = await createAdminClient().from("contact_messages").insert(parsed.data)
    if (error) {
      console.error("[contact]", error.message)
      return { error: failed, values }
    }
  } catch (error) {
    console.error("[contact]", error)
    return { error: failed, values }
  }
  // The message is saved; a failed notification email must not tell the visitor it was lost.
  await notifyOwner("contact", parsed.data.email, contactMessageEmail(parsed.data))
  return { done: true }
}

export async function requestAccess(_: PublicFormState, form: FormData): Promise<PublicFormState> {
  const values = read(form, Object.keys(accessSchema.shape))
  if (form.get("website")) return { done: true }
  const parsed = accessSchema.safeParse(values)
  if (!parsed.success) return { fieldErrors: issues(parsed.error), values }

  try {
    if (!(await allow(`access:${await clientIp()}`, 3, 3600))) return { error: busy, values }

    const supabase = createAdminClient()
    // A second request from the same address while one is pending is the same request.
    const { data: pending } = await supabase
      .from("access_requests")
      .select("id")
      .eq("email", parsed.data.email)
      .eq("status", "pending")
      .maybeSingle()
    if (pending) return { done: true }

    const { error } = await supabase.from("access_requests").insert(parsed.data)
    if (error) {
      console.error("[access]", error.message)
      return { error: failedRequest, values }
    }
  } catch (error) {
    console.error("[access]", error)
    return { error: failedRequest, values }
  }
  await notifyOwner("access", parsed.data.email, accessRequestEmail(parsed.data))
  return { done: true }
}
