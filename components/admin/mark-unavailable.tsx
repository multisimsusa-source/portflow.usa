"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { AlertDialog } from "@astryxdesign/core/AlertDialog"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"

import { FormAlert } from "@/components/patterns/form-alert"
import { useNotify } from "@/components/patterns/notify"
import { markUnavailable } from "@/lib/actions/queue"
import { plural } from "@/lib/format"

/**
 * When numbers can't be found: mark some or all of the waiting lines unavailable. The dealer is
 * refunded for them by rule, so agents may do this; refunding a delivered number stays the owner's.
 */
export function MarkUnavailable({ number, waiting }: { number: number; waiting: number }) {
  const router = useRouter()
  const notify = useNotify()
  const [count, setCount] = useState(String(waiting))
  const [reason, setReason] = useState("Not available in this area code")
  const [error, setError] = useState<string>()
  const [confirming, setConfirming] = useState(false)
  const [pending, start] = useTransition()

  const n = Number(count)
  const valid = /^\d+$/.test(count) && n >= 1 && n <= waiting

  const ask = () => {
    if (!valid) return setError(`Enter a number from 1 to ${waiting}.`)
    if (!reason.trim()) return setError("Write a short reason. The dealer sees it next to each refunded line.")
    setError(undefined)
    setConfirming(true)
  }

  const run = () =>
    start(async () => {
      const result = await markUnavailable(number, n, reason)
      setConfirming(false)
      if (result.error) return setError(result.error)
      notify.success(result.done)
      router.refresh()
    })

  return (
    <Card padding={5}>
      <VStack gap={4}>
        <VStack gap={1}>
          <Heading level={2}>Can&apos;t find them?</Heading>
          <Text type="supporting" as="p">
            Mark waiting lines unavailable and the dealer gets their money back for each one. The last lines are marked first.
          </Text>
        </VStack>
        {error && <FormAlert>{error}</FormAlert>}
        <VStack gap={4} className="sm:flex-row sm:items-end">
          <VStack className="sm:w-36">
            <TextInput
              label="Lines"
              value={count}
              onChange={(v) => setCount(v.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="off"
              description={`Up to ${waiting}`}
            />
          </VStack>
          <VStack width="100%" className="sm:max-w-md">
            <TextInput
              label="Reason"
              description="The dealer sees this next to each line."
              value={reason}
              onChange={(v) => setReason(v.slice(0, 200))}
              autoComplete="off"
            />
          </VStack>
          <HStack>
            <Button
              variant="destructive"
              onClick={ask}
              isDisabled={pending}
              label={valid ? `Mark ${plural(n, "line")} unavailable` : "Mark unavailable"}
            />
          </HStack>
        </VStack>
      </VStack>

      <AlertDialog
        isOpen={confirming}
        onOpenChange={setConfirming}
        title={`Mark ${plural(n, "line")} unavailable?`}
        description={`The dealer is refunded for ${n === 1 ? "it" : "them"} straight away and ${n === 1 ? "it leaves" : "they leave"} the queue. This cannot be undone.`}
        actionLabel="Mark unavailable"
        actionVariant="destructive"
        isActionLoading={pending}
        onAction={run}
      />
    </Card>
  )
}
