"use client"

import { useEffect } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Icon } from "@astryxdesign/core/Icon"
import { CircleAlertIcon } from "lucide-react"

import { isNetworkError } from "@/lib/errors"

/**
 * A console page that failed to load or crashed: the nav stays, the page says so in plain
 * words, and offers to try again. No error text from the server is shown; the digest is
 * logged for whoever reads the server logs.
 */
export default function ConsoleError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[console] page error", error.digest ?? "")
  }, [error])
  const offline = isNetworkError(error)
  return (
    <Card>
      <EmptyState
        headingLevel={1}
        icon={<Icon icon={CircleAlertIcon} size="lg" color="error" />}
        title={offline ? "Couldn't reach PortFlow USA" : "This page didn't load"}
        description={
          offline
            ? "Check your connection, then try again. Nothing you saved was lost."
            : "Something went wrong on our side. Nothing was changed. Try again, or start again from the queue."
        }
        actions={
          <>
            <Button variant="primary" label="Try again" onClick={reset} />
            <Button variant="secondary" label="Go to the queue" href="/admin/queue" />
          </>
        }
      />
    </Card>
  )
}
