/**
 * Limits the database enforces, mirrored for forms and messages. Keep each in step with its
 * SQL: raising one is a new migration first, then this file.
 */

/** Numbers in one order: `public.order_quantity_ceiling()` in the database. */
export const MAX_ORDER_QUANTITY = 1000

/** Any price in cents: the carriers and dealer_prices checks (0 to 10,000,000). */
export const MAX_PRICE_CENTS = 10_000_000
