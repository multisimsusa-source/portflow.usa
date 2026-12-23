/** Sentences for the short error keys the database functions raise. */
const messages: Record<string, string> = {
  not_allowed: "You don't have access to do that.",
  insufficient_funds: "Your balance is too low for this order. Contact us to add funds.",
  carrier_unavailable: "This carrier is not available right now. Pick another one.",
  invalid_zip: "Enter a 5-digit zip code.",
  invalid_area_code: "Enter a 3-digit US area code.",
  invalid_quantity: "Enter a quantity of 1 or more.",
  quantity_over_limit: "That quantity is above the current limit per order.",
  order_not_open: "This order is no longer waiting for numbers.",
  too_many_lines: "There are more lines than this order is still waiting for.",
  no_lines: "Paste at least one line.",
  duplicate_number: "A number in this paste was already delivered on another order.",
  invalid_pin: "A PIN in this paste doesn't match this carrier's PIN format.",
  missing_request_id: "Reload the page and place the order again.",
  request_reused: "Reload the page and place the order again.",
  lines_changed: "Some of these lines were just filled or refunded by someone else. Nothing was refunded. Check the order and try again.",
  reason_required: "Write a short reason.",
  nothing_to_refund: "There is nothing left to refund on this order.",
  order_not_found: "That order no longer exists.",
  invalid_amount: "Enter an amount above zero.",
  more_than_balance: "You can't remove more than the dealer's balance.",
  dealer_not_found: "That dealer no longer exists.",
}

/** The readable message for a Supabase/Postgres error, falling back to a generic one. */
export function errorMessage(error: { message?: string } | null | undefined, fallback = "Something went wrong. Try again.") {
  const raw = error?.message ?? ""
  const [key, detail] = raw.split(":")
  if (key === "invalid_pin" && detail) return `Line ${detail} has a PIN that doesn't match this carrier's PIN format. Check it and paste again.`
  if (key === "duplicate_number" && detail) return `${detail.replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2-$3")} was already delivered on another order.`
  return messages[key] ?? fallback
}
