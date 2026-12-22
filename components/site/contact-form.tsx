"use client"

import { useActionState } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { CarrierChoice, Honeypot, TextField } from "@/components/site/form-parts"
import { FieldGroup } from "@/components/ui/field"
import { sendContactMessage, type PublicFormState } from "@/lib/actions/public"

export function ContactForm({ carriers }: { carriers: string[] }) {
  const [state, action] = useActionState<PublicFormState, FormData>(sendContactMessage, {})
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}

  if (state.done) {
    return (
      <FormAlert tone="success">
        Thanks, your message is with us. We reply by email or WhatsApp.
      </FormAlert>
    )
  }

  return (
    <form action={action} noValidate className="relative flex flex-col gap-8">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      <Honeypot />
      <FieldGroup className="grid gap-6 sm:grid-cols-2">
        <TextField name="name" label="Your name" autoComplete="name" defaultValue={v.name} error={e.name} />
        <TextField name="business_name" label="Business name" optional autoComplete="organization" defaultValue={v.business_name} error={e.business_name} />
        <TextField name="email" label="Email" type="email" inputMode="email" autoComplete="email" defaultValue={v.email} error={e.email} />
        <TextField name="phone" label="Phone or WhatsApp" optional type="tel" inputMode="tel" autoComplete="tel" defaultValue={v.phone} error={e.phone} />
      </FieldGroup>
      <CarrierChoice legend="Carriers you need" carriers={carriers} selected={v.carriers} />
      <TextField
        name="quantity"
        label="How many numbers"
        optional
        hint="A rough figure is fine, for example 50 a week."
        defaultValue={v.quantity}
        error={e.quantity}
      />
      <TextField name="message" label="Message" multiline defaultValue={v.message} error={e.message} />
      <SubmitButton size="lg" className="self-start" pendingLabel="Sending">
        Send message
      </SubmitButton>
    </form>
  )
}
