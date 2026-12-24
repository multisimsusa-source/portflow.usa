"use client"

import { useActionState, useRef } from "react"
import { Grid } from "@astryxdesign/core/Grid"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { useResultKey } from "@/components/patterns/use-result-key"
import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { useFocusFirstError } from "@/components/patterns/confirm-form"
import { useDoneToast } from "@/components/patterns/notify"
import { SubmitButton } from "@/components/patterns/submit-button"
import type { ActionState } from "@/lib/actions/admin"

type Values = {
  full_name?: string
  business_name?: string
  email?: string
  phone?: string
  note?: string
}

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
  const key = useResultKey(state)
  const ref = useRef<HTMLFormElement>(null)
  useDoneToast(state)
  useFocusFirstError(ref, state)
  const e = state.fieldErrors ?? {}
  const v: Values = state.values ?? values
  return (
    <form ref={ref} action={formAction} noValidate className="max-w-2xl">
      <VStack gap={6} key={key}>
        {state.error && <FormAlert isFocusOnMount>{state.error}</FormAlert>}
        <Grid columns={{ minWidth: 280, max: 2 }} gap={5}>
          <TextField
            name="business_name"
            label="Business name"
            defaultValue={v.business_name}
            error={e.business_name}
          />
          <TextField
            name="full_name"
            label="Contact name"
            defaultValue={v.full_name}
            error={e.full_name}
          />
          {withEmail && (
            <TextField
              name="email"
              label="Email"
              type="email"
              hint="Used to sign in. The set-password link is sent here."
              defaultValue={v.email}
              error={e.email}
            />
          )}
          <TextField
            name="phone"
            label="Phone or WhatsApp"
            optional
            type="tel"
            mono
            defaultValue={v.phone}
            error={e.phone}
          />
        </Grid>
        <TextField
          name="note"
          label="Private note"
          optional
          multiline
          hint="Visible only to you."
          defaultValue={v.note}
          error={e.note}
        />
        <HStack>
          <SubmitButton pendingLabel="Saving">{submitLabel}</SubmitButton>
        </HStack>
      </VStack>
    </form>
  )
}
