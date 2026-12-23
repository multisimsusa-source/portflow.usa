import { noSupplier } from "@/lib/suppliers/none"
import type { Supplier } from "@/lib/suppliers/types"

/**
 * Which supplier fills which carrier, by carrier slug.
 *
 * WHERE A REAL SUPPLIER PLUGS IN (open item Q3, waiting for the supplier's API docs):
 * 1. Add `lib/suppliers/<name>.ts` exporting a `Supplier`. Its `requestLines` calls the
 *    supplier's API with `fetch(url, { signal })`, maps each number to
 *    `{ phone: "10 digits", account_number, pin }` and returns `{ lines }`, or `{ error }`
 *    on any failure. Keys go in env vars (add them to `.env.example`), never in code.
 * 2. Register it here: `"t-mobile": acmeSupplier`.
 * 3. On the carrier page in the console, set fulfilment to Automatic.
 * Answers are saved through `fill_lines` like a paste, so PIN format, counts and
 * repeated numbers are checked the same way. Anything missing goes to the queue.
 *
 * TODO for whoever adds the first real adapter: when `fill_lines` refuses a supplier answer
 * (bad PIN, duplicate number), the answer is dropped and the order goes to the queue. Keep a
 * record of the refused answer (without account numbers or PINs in logs) so the owner can
 * raise it with the supplier.
 */
const suppliers: Record<string, Supplier> = {}

export function supplierFor(carrierSlug: string): Supplier {
  return suppliers[carrierSlug] ?? noSupplier
}
