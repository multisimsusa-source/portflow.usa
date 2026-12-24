"use client"

import { useEffect } from "react"
import { Button } from "@astryxdesign/core/Button"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { VStack } from "@astryxdesign/core/VStack"

/**
 * The console frame itself failed (its sign-in check or counts), so there is no nav to keep:
 * a plain page with a way to try again or sign in again. No server text is shown.
 */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[admin] layout error", error.digest ?? "")
  }, [error])
  return (
    <VStack minHeight="100dvh" vAlign="center" hAlign="center" className="px-4">
      <EmptyState
        headingLevel={1}
        title="The console didn't load"
        description="Try again. If it keeps happening, sign in again."
        actions={
          <>
            <Button variant="primary" label="Try again" onClick={reset} />
            <Button variant="secondary" label="Sign in again" href="/login" />
          </>
        }
      />
    </VStack>
  )
}
