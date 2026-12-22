import "server-only"

export type Email = { to: string | string[]; subject: string; html: string; text: string; replyTo?: string }

const from = () => process.env.EMAIL_FROM ?? "Portflow USA <onboarding@resend.dev>"

/**
 * Sends through Resend's HTTP API. Without RESEND_API_KEY (local development) it logs the
 * subject, recipients and plain text instead. Never throws: a failed email must not fail the action
 * that triggered it.
 */
export async function sendEmail(email: Email) {
  const to = [email.to].flat().filter(Boolean)
  if (!to.length) return
  const key = process.env.RESEND_API_KEY
  if (!key) {
    // Local development: print the plain text so sign-in links can be followed by hand.
    console.info(`[email] ${email.subject} -> ${to.join(", ")}\n${email.text}\n`)
    return
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: from(), to, subject: email.subject, html: email.html, text: email.text, reply_to: email.replyTo }),
    })
    if (!res.ok) console.error(`[email] Resend ${res.status}: ${await res.text()}`)
  } catch (error) {
    console.error("[email] send failed", error)
  }
}
