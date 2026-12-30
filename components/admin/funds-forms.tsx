"use client"

import { useActionState, useRef, useState } from "react"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { useResultKey } from "@/components/patterns/use-result-key"
import {
  ConfirmForm,
  useFocusFirstError,
} from "@/components/patterns/confirm-form"
import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { useDoneToast } from "@/components/patterns/notify"
import { SubmitButton } from "@/components/patterns/submit-button"
import { withOfflineGuard } from "@/components/site/form-feedback"
import type { ActionState } from "@/lib/actions/admin"
import { money, parseDollars } from "@/lib/format"
import { cn } from "@/lib/utils"

type Action = (state: ActionState, form: FormData) => Promise<ActionState>

/**
 * Add or remove wallet funds. Amounts are typed in dollars; the server converts to cents.
 * Both ask first, with the amount and the dealer named, because money moves and the ledger
 * is append-only: a mistake is corrected with a second entry, never undone.
 */
export function FundsForm({
  action,
  kind,
  requestId,
  dealerName,
  balanceCents,
}: {
  action: Action
  kind: "add" | "remove"
  requestId: string
  dealerName?: string
  balanceCents?: number
}) {
  // One idempotency key per intent. The server's id only seeds it: a router.refresh() (the
  // console refreshes on every queue event) re-renders with a new prop, which must not turn a
  // retry of the same "Add $500" into a second one. A new key only after the money moved.
  const [rid, setRid] = useState(requestId)
  const [state, formAction] = useActionState<ActionState, FormData>(
    withOfflineGuard(
      async (previous, form) => {
        const next = await action(previous, form)
        if (next.done) setRid(crypto.randomUUID())
        return next
      },
      ["amount", "reference", "note"]
    ),
    {}
  )
  const key = useResultKey(state)
  const ref = useRef<HTMLFormElement>(null)
  useDoneToast(state)
  useFocusFirstError(ref, state)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}

  const add = kind === "add"
  const who = dealerName ?? "the dealer"
  return (
    <div
      className={cn(
        "panel setup-fund h-full p-5 md:p-7",
        add ? "setup-fund-in" : "setup-fund-out"
      )}
    >
      <ConfirmForm
        formRef={ref}
        action={formAction}
        confirm={(form) => {
          const cents = parseDollars(String(form.get("amount") ?? ""))
          // Nothing sensible typed: let the server name the problem under the field.
          if (cents === null || cents <= 0) return null
          return add
            ? {
                title: `Add ${money(cents)} to ${who}'s wallet?`,
                description: `The money is available for orders at once and ${who} is emailed that funds were added. To correct a mistake later, remove funds with a reason.`,
                action: `Add ${money(cents)}`,
              }
            : {
                title: `Remove ${money(cents)} from ${who}'s wallet?`,
                description: `The dealer sees this and your reason in their wallet history. It can't be undone; add funds again to correct it.`,
                action: `Remove ${money(cents)}`,
                destructive: true,
              }
        }}
      >
        <input type="hidden" name="request_id" value={rid} />
        <VStack gap={4}>
          <VStack gap={0.5}>
            <Heading level={3} className="setup-heading">
              {add ? "Add funds" : "Remove funds"}
            </Heading>
            {add ? (
              <Text type="supporting">
                Available for orders at once. The dealer is emailed.
              </Text>
            ) : (
              balanceCents !== undefined && (
                <Text type="supporting">
                  Up to the balance,{" "}
                  <Text type="inherit" className="num">
                    {money(balanceCents)}
                  </Text>
                  .
                </Text>
              )
            )}
          </VStack>
          {state.error && <FormAlert isFocusOnMount>{state.error}</FormAlert>}
          <VStack gap={4} key={key}>
            <VStack className="setup-dials">
              <TextField
                name="amount"
                label="Amount in dollars"
                inputMode="decimal"
                mono
                prefix="$"
                defaultValue={v.amount}
                error={e.amount}
              />
            </VStack>
            <TextField
              name="reference"
              label={add ? "Payment reference" : "Reference"}
              optional={!add}
              hint={
                add
                  ? "Bank transfer reference. Visible to the dealer."
                  : undefined
              }
              defaultValue={v.reference}
              error={e.reference}
            />
            <TextField
              name="note"
              label={add ? "Note" : "Reason"}
              optional={add}
              hint={
                add
                  ? undefined
                  : "The dealer sees this in their wallet history."
              }
              defaultValue={v.note}
              error={e.note}
            />
          </VStack>
          <HStack>
            <SubmitButton
              size={add ? "lg" : undefined}
              variant={add ? "primary" : "destructive"}
              pendingLabel={add ? "Adding" : "Removing"}
              disabled={!add && balanceCents === 0}
              disabledReason="The balance is already zero"
            >
              {add ? "Add funds and email dealer" : "Remove funds"}
            </SubmitButton>
          </HStack>
        </VStack>
      </ConfirmForm>
    </div>
  )
}
