"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { AlertDialog } from "@astryxdesign/core/AlertDialog"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"

import { useLoadSignal } from "@/components/patterns/top-load-bar"
import { FormAlert } from "@/components/patterns/form-alert"
import { useNotify } from "@/components/patterns/notify"
import { markUnavailable } from "@/lib/actions/queue"
import { thrownMessage } from "@/lib/errors"
import { orderRef, plural } from "@/lib/format"

/**
 * When numbers can't be found: mark some or all of the waiting lines unavailable. The dealer is
 * refunded for them by rule, so agents may do this; refunding a delivered number stays the owner's.
 */
export function MarkUnavailable({
  number,
  waiting,
}: {
  number: number
  waiting: number
}) {
  const router = useRouter()
  const notify = useNotify()
  const [count, setCount] = useState(String(waiting))
  const [reason, setReason] = useState("Not available in this area code")
  const [error, setError] = useState<string>()
  const [fieldErrors, setFieldErrors] = useState<{
    count?: string
    reason?: string
  }>({})
  const [confirming, setConfirming] = useState(false)
  const [pending, start] = useTransition()
  useLoadSignal(pending)
  // Another agent or the supplier filled lines while this was open: the page refreshes with a
  // new count. Keep the form (and the reason typed) and reset the count to what is waiting now;
  // if the dialog was asking about the old count, close it and say why.
  const [seenWaiting, setSeenWaiting] = useState(waiting)
  const [interrupted, setInterrupted] = useState(0)
  if (seenWaiting !== waiting) {
    setSeenWaiting(waiting)
    setCount(String(waiting))
    setFieldErrors((f) => ({ ...f, count: undefined }))
    if (confirming && !pending && waiting < seenWaiting) {
      setConfirming(false)
      setInterrupted((i) => i + 1)
    }
  }
  useEffect(() => {
    if (interrupted)
      notify.warning("Someone filled lines on this order. Check the count and try again.", { id: "lines-changed" })
  }, [interrupted, notify])

  const n = Number(count)
  const valid = /^\d+$/.test(count) && n >= 1 && n <= waiting

  const ask = () => {
    const problems = {
      count: valid ? undefined : `Enter a number from 1 to ${waiting}.`,
      reason: reason.trim()
        ? undefined
        : "Write a short reason. The dealer sees it next to each refunded line.",
    }
    setFieldErrors(problems)
    setError(undefined)
    if (problems.count || problems.reason) return
    setConfirming(true)
  }

  const run = () =>
    start(async () => {
      let result: { error?: string; done?: string }
      try {
        result = await markUnavailable(number, n, reason)
      } catch (e) {
        result = { error: thrownMessage(e) }
      }
      setConfirming(false)
      if (result.error) return setError(result.error)
      notify.success(result.done)
      router.refresh()
    })

  return (
    <Card className="@container">
      <VStack gap={4}>
        <VStack gap={1}>
          <Heading level={3} accessibilityLevel={2}>Mark lines unavailable</Heading>
          <Text type="supporting" as="p">
            Mark waiting lines unavailable and the dealer gets their money back
            for each one. The last lines are marked first.
          </Text>
        </VStack>
        {error && <FormAlert isFocusOnMount>{error}</FormAlert>}
        <VStack gap={4} className="@xl:flex-row @xl:items-end">
          <VStack className="@xl:w-36">
            <TextInput
              label="Lines"
              value={count}
              onChange={(v) => {
                setCount(v.replace(/\D/g, "").slice(0, 6))
                setFieldErrors((f) => ({ ...f, count: undefined }))
              }}
              status={
                fieldErrors.count
                  ? { type: "error", message: fieldErrors.count }
                  : undefined
              }
              containerClassName="num-field"
              inputMode="numeric"
              autoComplete="off"
              description={`Up to ${waiting}`}
            />
          </VStack>
          <VStack width="100%" className="@xl:max-w-md">
            <TextInput
              label="Reason"
              description="The dealer sees this next to each line."
              value={reason}
              onChange={(v) => {
                setReason(v.slice(0, 200))
                setFieldErrors((f) => ({ ...f, reason: undefined }))
              }}
              status={
                fieldErrors.reason
                  ? { type: "error", message: fieldErrors.reason }
                  : undefined
              }
              autoComplete="off"
            />
          </VStack>
          <HStack>
            <Button
              variant="destructive"
              onClick={ask}
              isDisabled={pending}
              label={
                valid
                  ? `Mark ${plural(n, "line")} unavailable`
                  : "Mark unavailable"
              }
            />
          </HStack>
        </VStack>
      </VStack>

      <AlertDialog
        isOpen={confirming}
        title={`Mark ${plural(n, "line")} of ${orderRef(number)} unavailable?`}
        description={`${n === 1 ? "The line leaves" : "The lines leave"} the queue as refunded, and the dealer gets the money back in their wallet with your reason beside each one. This can't be undone.`}
        actionLabel="Mark unavailable"
        actionVariant="destructive"
        isActionLoading={pending}
        onAction={run}
        onOpenChange={(open) => !pending && setConfirming(open)}
      />
    </Card>
  )
}
