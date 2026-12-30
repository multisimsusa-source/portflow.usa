"use client"

import { useActionState, useRef, useState } from "react"
import { Grid } from "@astryxdesign/core/Grid"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { DealerPreview } from "@/components/admin/setup/live-card"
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
    <form ref={ref} action={formAction} noValidate>
      <DealerFields
        key={key}
        v={v}
        e={e}
        error={state.error}
        submitLabel={submitLabel}
        withEmail={withEmail}
      />
    </form>
  )
}

/** The fields, with the dealer's card drawn beside them as they are typed. */
function DealerFields({
  v,
  e,
  error,
  submitLabel,
  withEmail,
}: {
  v: Values
  e: Record<string, string>
  error?: string
  submitLabel: string
  withEmail?: boolean
}) {
  const [live, setLive] = useState({
    business: v.business_name ?? "",
    contact: v.full_name ?? "",
    email: v.email ?? "",
    phone: v.phone ?? "",
  })
  const follow = (part: keyof typeof live) => (value: string) =>
    setLive((now) => ({ ...now, [part]: value }))
  return (
    <div className="grid gap-8 xl:grid-cols-12 xl:gap-12">
      <VStack gap={6} className="min-w-0 xl:col-span-8">
        {error && <FormAlert isFocusOnMount>{error}</FormAlert>}
        <Grid columns={{ minWidth: 240, max: 2 }} gap={5} align="end">
          <TextField
            name="business_name"
            label="Business name"
            defaultValue={v.business_name}
            error={e.business_name}
            onValueChange={follow("business")}
          />
          <TextField
            name="full_name"
            label="Contact name"
            defaultValue={v.full_name}
            error={e.full_name}
            onValueChange={follow("contact")}
          />
          {withEmail && (
            <TextField
              name="email"
              label="Email"
              type="email"
              hint="For sign-in and the set-password link"
              defaultValue={v.email}
              error={e.email}
              onValueChange={follow("email")}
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
            onValueChange={follow("phone")}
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
          <SubmitButton pendingLabel="Saving" size="lg">
            {submitLabel}
          </SubmitButton>
        </HStack>
      </VStack>
      <div className="max-xl:hidden xl:col-span-4">
        <DealerPreview
          business={live.business}
          contact={live.contact}
          email={live.email}
          phone={live.phone}
        />
      </div>
    </div>
  )
}
