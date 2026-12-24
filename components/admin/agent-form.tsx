"use client"

import { useActionState, useRef } from "react"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { useFocusFirstError } from "@/components/patterns/confirm-form"
import { useDoneToast } from "@/components/patterns/notify"
import { SubmitButton } from "@/components/patterns/submit-button"
import type { ActionState } from "@/lib/actions/admin"
import { inviteAgent } from "@/lib/actions/admin"
import { useResultKey } from "@/components/patterns/use-result-key"

/** Invite one agent by name and email. After an invite the fields start empty again. */
export function AgentForm() {
  const [state, formAction] = useActionState(inviteAgent, {} as ActionState)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}
  const key = useResultKey(state)
  const ref = useRef<HTMLFormElement>(null)
  // After an invite the fields remount empty (useResultKey) and focus returns to Name for the next one.
  useDoneToast(state, () =>
    requestAnimationFrame(() =>
      ref.current?.querySelector<HTMLInputElement>("input")?.focus()
    )
  )
  useFocusFirstError(ref, state)
  return (
    <form ref={ref} action={formAction} noValidate>
      <VStack gap={4}>
        {state.error && <FormAlert isFocusOnMount>{state.error}</FormAlert>}
        <VStack key={key} gap={4} className="sm:flex-row sm:items-end">
          <VStack className="min-w-0 sm:flex-1">
            <TextField
              name="full_name"
              label="Name"
              defaultValue={v.full_name}
              error={e.full_name}
            />
          </VStack>
          <VStack className="min-w-0 sm:flex-1">
            <TextField
              name="email"
              label="Email"
              type="email"
              defaultValue={v.email}
              error={e.email}
            />
          </VStack>
          <HStack>
            <SubmitButton pendingLabel="Sending">Send invite</SubmitButton>
          </HStack>
        </VStack>
      </VStack>
    </form>
  )
}
