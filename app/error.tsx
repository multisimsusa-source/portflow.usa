"use client"

import { ErrorView } from "@/components/site/error-view"

/** Any failure outside a segment with its own error page: branded, with a way to try again. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorView error={error} retry={retry} />
}
