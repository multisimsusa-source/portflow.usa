import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { FoundationCheck } from "./foundation-check"

export const metadata: Metadata = { title: "Design system", robots: { index: false } }

/** Development-only reference: Astryx parts under the Portflow theme beside the current ones. */
export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound()
  return <FoundationCheck />
}
