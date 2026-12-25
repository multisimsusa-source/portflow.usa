import { z } from "zod"

import { parseDollars } from "@/lib/format"
import { MAX_PRICE_CENTS } from "@/lib/limits"

/**
 * Helpers shared by the Server Action files. Not a "use server" module: nothing here is an
 * endpoint, and each action still calls requireRole() and validates its own input.
 */

/** `warning`: the action worked but part of it didn't (an email that was not sent); shown instead of `done`. */
export type ActionState = { error?: string; fieldErrors?: Record<string, string>; done?: string; warning?: string; values?: Record<string, string> }

/** What was typed, so a form that failed can show it again (React resets forms after an action). */
export const typed = (form: FormData) =>
  Object.fromEntries([...form.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")).map(([k, v]) => [k, String(v)]))

/** The first message per field, keyed by field name. */
export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {}
  for (const i of error.issues) out[String(i.path[0])] ??= i.message
  return out
}

/** Ids bound into actions come from the page, but a Server Action is a public endpoint: check the shape first. */
const uuid = z.uuid()
export const validId = (value: unknown) => uuid.safeParse(value).success

/** Trimmed text up to `max` characters; `required` is the message when it is empty. */
export const text = (max: number, required?: string) =>
  required ? z.string().trim().min(1, required).max(max, `Keep this under ${max} characters.`) : z.string().trim().max(max, `Keep this under ${max} characters.`)

/** Dollars typed by a person, as cents. `max` defaults to the highest price the database takes. */
export const dollars = (message: string, max = MAX_PRICE_CENTS) =>
  z.string().transform((v, ctx) => {
    const cents = parseDollars(v)
    if (cents === null) {
      ctx.addIssue({ code: "custom", message })
      return z.NEVER
    }
    if (cents > max) {
      ctx.addIssue({ code: "custom", message: `Enter at most ${(max / 100).toLocaleString("en-US", { style: "currency", currency: "USD" })}.` })
      return z.NEVER
    }
    return cents
  })
