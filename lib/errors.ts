/**
 * What people read when something fails. Every error key the database functions raise has a
 * sentence here that names the problem and the way out; anything else (a Postgres code, a
 * network failure, an unknown message) maps to a safe sentence and never shows raw text,
 * which could carry table names, ids or line data.
 */

/** The generic sentence for anything not recognised. Says nothing about the cause on purpose. */
export const GENERIC_ERROR = "Something went wrong. Nothing was changed. Try again."
/** A server action that could not be reached (offline, deploy in progress, timeout). */
const NETWORK_ERROR = "Couldn't reach PortFlow USA. Check your connection and try again."

/** Keys raised by the database functions (`raise exception 'key'`), one sentence each. */
const messages: Record<string, string> = {
  not_allowed: "You don't have access to do that. Sign in again if this keeps happening.",
  insufficient_funds: "Your balance is too low for this order. Contact us to add funds.",
  price_changed: "The price for this carrier changed. Reload the page, check the total and place the order again.",
  carrier_unavailable: "This carrier is not available right now. Pick another one.",
  invalid_zip: "Enter a 5-digit zip code.",
  invalid_area_code: "Enter a 3-digit US area code.",
  invalid_quantity: "Enter a quantity of 1 or more.",
  quantity_over_limit: "That quantity is above the limit per order.",
  too_few_waiting: "Fewer lines are still waiting than that. Check the order and try again.",
  order_not_open: "This order is no longer waiting for numbers.",
  too_many_lines: "There are more lines than this order is still waiting for.",
  no_lines: "Paste at least one line.",
  duplicate_number: "A number in this paste was already delivered on another order.",
  invalid_pin: "A PIN in this paste doesn't match this carrier's PIN format.",
  missing_request_id: "Reload the page and try again.",
  request_reused: "Reload the page and try again.",
  lines_changed:
    "Some of these lines were just filled or refunded by someone else. Nothing was refunded. Check the order and try again.",
  reason_required: "Write a short reason.",
  nothing_to_refund: "There is nothing left to refund on this order.",
  order_not_found: "That order no longer exists.",
  invalid_amount: "Enter an amount above zero.",
  more_than_balance: "You can't remove more than the dealer's balance.",
  dealer_not_found: "That dealer no longer exists.",
}

/** Postgres and PostgREST codes that can reach a person, with what they mean for them. */
const codes: Record<string, string> = {
  "23505": "That already exists. Reload the page to see the current state.",
  "23503": "Something this depends on was removed. Reload the page and try again.",
  "23514": "One of the values is not allowed. Check the form and try again.",
  "42501": messages.not_allowed!,
  "57014": "That took too long and was stopped. Nothing was changed. Try again.",
  PGRST116: "That record no longer exists. Reload the page.",
  PGRST301: "Your session has ended. Sign in again.",
  PGRST303: "Your session has ended. Sign in again.",
}

type ErrorLike = { message?: string; code?: string } | null | undefined

/** True for a fetch that never reached the server: offline, DNS, a deploy, an aborted request. */
export function isNetworkError(error: unknown) {
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error ?? "")
  return /fetch failed|failed to fetch|networkerror|network request failed|load failed|ECONNREFUSED|ETIMEDOUT|AbortError/i.test(text)
}

/** The readable message for a Supabase/Postgres error, falling back to a generic one. */
export function errorMessage(error: ErrorLike, fallback = GENERIC_ERROR) {
  const raw = error?.message ?? ""
  const [key, detail] = raw.split(":")
  if (key === "invalid_pin" && detail)
    return `Line ${detail.trim()} has a PIN that doesn't match this carrier's PIN format. Check it and paste again.`
  if (key === "quantity_over_limit" && /^\d+$/.test(detail?.trim() ?? ""))
    return `You can order up to ${Number(detail).toLocaleString("en-US")} numbers per order.`
  if (key === "too_few_waiting" && /^\d+$/.test(detail?.trim() ?? ""))
    return `Only ${Number(detail).toLocaleString("en-US")} ${Number(detail) === 1 ? "line is" : "lines are"} still waiting. Enter that many or fewer.`
  if (key === "duplicate_number" && detail)
    return `${detail.trim().replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2-$3")} was already delivered on another order.`
  if (key && messages[key]) return messages[key]
  if (error?.code && codes[error.code]) return codes[error.code]!
  if (/jwt expired|invalid jwt|refresh token/i.test(raw)) return codes.PGRST301!
  if (isNetworkError(raw)) return NETWORK_ERROR
  return fallback
}

/**
 * For a client component calling a server action: the action may throw instead of returning
 * `{ error }` (network, a deploy, a server crash). Turns that into a safe sentence.
 */
export function thrownMessage(error: unknown) {
  return isNetworkError(error) ? NETWORK_ERROR : GENERIC_ERROR
}
