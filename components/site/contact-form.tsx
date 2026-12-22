"use client"

import { Grid } from "@astryxdesign/core/Grid"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { CarrierChoice, Honeypot } from "@/components/site/form-parts"
import { sendContactMessage, type PublicFormState } from "@/lib/actions/public"
import { useActionState } from "react"
import { useResultKey } from "@/components/patterns/use-result-key"

export function ContactForm({ carriers }: { carriers: string[] }) {
  const [state, action] = useActionState<PublicFormState, FormData>(sendContactMessage, {})
  const key = useResultKey(state)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}

  if (state.done) {
    return <FormAlert tone="success">Thanks, your message is with us. We reply by email or WhatsApp.</FormAlert>
  }

  return (
    <form action={action} noValidate className="relative">
      <VStack gap={8} key={key}>
        {state.error && <FormAlert>{state.error}</FormAlert>}
        <Honeypot />
        <Grid columns={{ minWidth: 240, max: 2 }} gap={6}>
          <TextField name="name" label="Your name" autoComplete="name" defaultValue={v.name} error={e.name} />
          <TextField name="business_name" label="Business name" optional autoComplete="organization" defaultValue={v.business_name} error={e.business_name} />
          <TextField name="email" label="Email" type="email" inputMode="email" autoComplete="email" defaultValue={v.email} error={e.email} />
          <TextField name="phone" label="Phone or WhatsApp" optional type="tel" inputMode="tel" autoComplete="tel" mono defaultValue={v.phone} error={e.phone} />
        </Grid>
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
        <HStack>
          <SubmitButton size="lg" pendingLabel="Sending">
            Send message
          </SubmitButton>
        </HStack>
      </VStack>
    </form>
  )
}
