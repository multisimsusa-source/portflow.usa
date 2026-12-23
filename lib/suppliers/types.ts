import type { FillLine } from "@/lib/lines"

/** What a supplier is asked for: one order's waiting lines. No prices, no dealer details. */
export type SupplierOrder = {
  id: string
  number: number
  carrierSlug: string
  carrierName: string
  zip: string
  areaCode: string
  /** Lines still waiting; ask for exactly this many. */
  quantity: number
}

/**
 * A supplier's answer. `lines` may be fewer than asked for (a shortfall): what arrives is
 * saved and the rest goes to the queue. `error` sends the whole order to the queue.
 * The error text is for server logs only: never put account numbers or PINs in it.
 */
export type SupplierResult = { lines: FillLine[] } | { error: string }

export interface Supplier {
  /** Short name for logs, e.g. "none" or "acme". */
  readonly name: string
  /**
   * Request numbers for an order. Must resolve; network and parsing failures become
   * `{ error }`. `signal` aborts when the request runs past the time limit.
   */
  requestLines(order: SupplierOrder, signal: AbortSignal): Promise<SupplierResult>
}
