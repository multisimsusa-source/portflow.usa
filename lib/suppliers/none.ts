import type { Supplier } from "@/lib/suppliers/types"

/**
 * The adapter for carriers with no supplier API yet (all of them in version one, open item
 * Q3). It always declines, so an Automatic order moves to the queue at once and the team is
 * emailed.
 */
export const noSupplier: Supplier = {
  name: "none",
  async requestLines() {
    return { error: "no supplier connected for this carrier" }
  },
}
