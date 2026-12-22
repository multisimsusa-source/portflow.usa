"use client"

import { useActionState } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { TextField } from "@/components/site/form-parts"
import type { ActionState } from "@/lib/actions/admin"
import { inviteAgent } from "@/lib/actions/admin"

/** Invite one agent by name and email. The form clears after a successful invite. */
export function AgentForm() {
  const [state, formAction] = useActionState(inviteAgent, {} as ActionState)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}
  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {state.done && <FormAlert tone="success">{state.done}</FormAlert>}
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
        <TextField name="full_name" label="Name" defaultValue={v.full_name} error={e.full_name} autoComplete="off" />
        <TextField name="email" label="Email" type="email" defaultValue={v.email} error={e.email} autoComplete="off" />
        <SubmitButton className="sm:mt-6.5" pendingLabel="Sending">
          Send invite
        </SubmitButton>
      </div>
    </form>
  )
}
