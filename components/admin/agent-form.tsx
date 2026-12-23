"use client"

import { useActionState } from "react"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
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
  return (
    <form action={formAction} noValidate>
      <VStack gap={4}>
        {state.error && <FormAlert>{state.error}</FormAlert>}
        {state.done && <FormAlert tone="success">{state.done}</FormAlert>}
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
