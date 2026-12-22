"use client"

import { useActionState } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { TextField } from "@/components/site/form-parts"
import { FieldGroup } from "@/components/ui/field"
import type { ActionState } from "@/lib/actions/admin"

type Values = { full_name?: string; business_name?: string; email?: string; phone?: string; note?: string }

/** Create a dealer (with email) or edit one (without: the sign-in email is fixed). */
export function DealerForm({
  action,
  values = {},
  submitLabel,
  withEmail,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>
  values?: Values
  submitLabel: string
  withEmail?: boolean
}) {
  const [state, formAction] = useActionState(action, {})
  const e = state.fieldErrors ?? {}
  const v: Values = state.values ?? values
  return (
    <form action={formAction} noValidate className="flex max-w-2xl flex-col gap-6">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {state.done && <FormAlert tone="success">{state.done}</FormAlert>}
      <FieldGroup className="grid gap-5 sm:grid-cols-2">
        <TextField name="business_name" label="Business name" defaultValue={v.business_name} error={e.business_name} autoComplete="off" />
        <TextField name="full_name" label="Contact name" defaultValue={v.full_name} error={e.full_name} autoComplete="off" />
        {withEmail && (
          <TextField name="email" label="Email" type="email" hint="The set-password link goes here; it is their sign-in." defaultValue={v.email} error={e.email} autoComplete="off" />
        )}
        <TextField name="phone" label="Phone or WhatsApp" optional type="tel" defaultValue={v.phone} error={e.phone} autoComplete="off" />
      </FieldGroup>
      <TextField name="note" label="Private note" optional multiline hint="Only you see this." defaultValue={v.note} error={e.note} />
      <SubmitButton className="self-start" pendingLabel="Saving">
        {submitLabel}
      </SubmitButton>
    </form>
  )
}
