"use client"

import { useActionState } from "react"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { useResultKey } from "@/components/patterns/use-result-key"
import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import type { ActionState } from "@/lib/actions/admin"

type Action = (state: ActionState, form: FormData) => Promise<ActionState>

/** Add or remove wallet funds. Amounts are typed in dollars; the server converts to cents. */
export function FundsForm({
  action,
  kind,
}: {
  action: Action
  kind: "add" | "remove"
}) {
  const [state, formAction] = useActionState(action, {})
  const key = useResultKey(state)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}

  const add = kind === "add"
  return (
    <Card padding={4}>
      <form action={formAction} noValidate>
        <VStack gap={4}>
          <Heading level={3}>{add ? "Add funds" : "Remove funds"}</Heading>
          {state.error && <FormAlert>{state.error}</FormAlert>}
          {state.done && <FormAlert tone="success">{state.done}</FormAlert>}
          <VStack gap={4} key={key}>
            <TextField
              name="amount"
              label="Amount in dollars"
              inputMode="decimal"
              mono
              defaultValue={v.amount}
              error={e.amount}
            />
            <TextField
              name="reference"
              label={add ? "Payment reference" : "Reference"}
              optional={!add}
              hint={
                add
                  ? "For example the bank transfer reference. The dealer sees it."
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
              variant={add ? "primary" : "secondary"}
              pendingLabel="Saving"
            >
              {add ? "Add funds and email dealer" : "Remove funds"}
            </SubmitButton>
          </HStack>
        </VStack>
      </form>
    </Card>
  )
}
