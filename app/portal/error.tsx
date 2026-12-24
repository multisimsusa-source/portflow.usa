"use client"

import { useEffect } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Icon } from "@astryxdesign/core/Icon"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"
import { CloudOffIcon, TriangleAlertIcon } from "lucide-react"

/**
 * A portal page that failed to load. The side nav and balance stay; this says what happened
 * in plain words, offers to try again, and gives the reference our logs know it by. Nothing
 * about the failure (table names, ids, line data) is shown.
 */
export default function PortalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const offline = typeof navigator !== "undefined" && !navigator.onLine
  useEffect(() => {
    // Retry by itself once the connection comes back.
    const onOnline = () => retry()
    window.addEventListener("online", onOnline)
    return () => window.removeEventListener("online", onOnline)
  }, [retry])

  return (
    <VStack gap={3} className="motion-enter">
      <Card>
        <EmptyState
          icon={<Icon icon={offline ? CloudOffIcon : TriangleAlertIcon} size="lg" />}
          title={offline ? "You are offline" : "This page didn't load"}
          headingLevel={1}
          description={
            offline
              ? "Reconnect and the page loads again by itself. Orders you placed are safe."
              : "Something went wrong on our side. Your orders and wallet are not affected. Try again, or go back to the portal home."
          }
          actions={
            <>
              <Button label="Try again" variant="primary" onClick={() => retry()} />
              <Button label="Portal home" href="/portal" />
            </>
          }
        />
      </Card>
      {error.digest && (
        <Text type="supporting" as="p" className="text-center">
          Reference <Text type="inherit" className="num">{error.digest}</Text>
        </Text>
      )}
    </VStack>
  )
}
