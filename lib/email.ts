import "server-only"

export type Email = { to: string | string[]; subject: string; html: string; text: string; replyTo?: string }

const from = () => process.env.EMAIL_FROM ?? "PortFlow USA <onboarding@resend.dev>"

/**
 * False in production when RESEND_API_KEY is missing: nothing can be sent. Actions whose whole
 * point is the email (a reset link) check this first and say so.
 */
export function canSendEmail() {
  return Boolean(process.env.RESEND_API_KEY) || process.env.NODE_ENV !== "production"
}

/**
 * Sends through Resend's HTTP API and says whether it was handed over. In development without
 * RESEND_API_KEY it logs the subject, recipients and plain text instead, so sign-in links can be
 * followed by hand. In production the content (which can hold sign-in links) never goes to the
 * logs: a missing key is logged as an error and nothing is sent. Never throws: a failed email
 * must not fail the action that triggered it.
 */
export async function sendEmail(email: Email): Promise<boolean> {
  const to = [email.to].flat().filter(Boolean)
  if (!to.length) return false
  const key = process.env.RESEND_API_KEY
  if (!key) {
    if (process.env.NODE_ENV === "production") {
      console.error(`[email] RESEND_API_KEY is not set; "${email.subject}" was not sent`)
      return false
    }
    console.info(`[email] ${email.subject} -> ${to.join(", ")}\n${email.text}\n`)
    return true
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: from(), to, subject: email.subject, html: email.html, text: email.text, reply_to: email.replyTo }),
    })
    if (!res.ok) console.error(`[email] Resend ${res.status}: ${await res.text()}`)
    return res.ok
  } catch (error) {
    console.error("[email] send failed", error)
    return false
  }
}
