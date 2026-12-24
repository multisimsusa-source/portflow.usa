"use client"

import { useActionState, useRef } from "react"
import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { Grid } from "@astryxdesign/core/Grid"
import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { SubmitButton } from "@/components/patterns/submit-button"
import { useResultKey } from "@/components/patterns/use-result-key"
import { useErrorFocus, withOfflineGuard } from "@/components/site/form-feedback"
import { CarrierChoice, FormGroup, FormProblem, Honeypot } from "@/components/site/form-parts"
import { FormSuccess } from "@/components/site/form-success"
import { sendContactMessage, type PublicFormState } from "@/lib/actions/public"

const fields = ["name", "business_name", "email", "phone", "carriers", "quantity", "message"]
const send = withOfflineGuard(sendContactMessage, fields)

export function ContactForm({ carriers }: { carriers: string[] }) {
  const [state, action] = useActionState<PublicFormState, FormData>(send, {})
  const key = useResultKey(state)
  const form = useRef<HTMLFormElement>(null)
  useErrorFocus(form, state)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}

  if (state.done) {
    return <FormSuccess title="Message sent" lead="Thanks. We'll reply by email or WhatsApp." />
  }

  return (
    <Card padding={0}>
      <form ref={form} action={action} noValidate className="relative p-5 sm:p-8 md:p-10">
        <VStack gap={10} key={key}>
          <FormProblem state={state} />
          <Honeypot />
          <FormGroup legend="About you">
            <Grid columns={{ minWidth: 200, max: 2 }} gap={5}>
              <TextField
                name="name"
                label="Your name"
                autoComplete="name"
                defaultValue={v.name}
                error={e.name}
              />
              <TextField
                name="business_name"
                label="Business name"
                optional
                autoComplete="organization"
                defaultValue={v.business_name}
                error={e.business_name}
              />
              <TextField
                name="email"
                label="Email"
                type="email"
                inputMode="email"
                autoComplete="email"
                defaultValue={v.email}
                error={e.email}
              />
              <TextField
                name="phone"
                label="Phone or WhatsApp"
                optional
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                mono
                defaultValue={v.phone}
                error={e.phone}
              />
            </Grid>
          </FormGroup>
          <Divider />
          <FormGroup legend="What you need">
            <CarrierChoice
              legend="Carriers you need"
              carriers={carriers}
              selected={v.carriers}
            />
            <TextField
              name="quantity"
              label="How many numbers"
              optional
              hint="A rough figure is fine, for example 50 per week."
              defaultValue={v.quantity}
              error={e.quantity}
            />
            <TextField
              name="message"
              label="Message"
              multiline
              defaultValue={v.message}
              error={e.message}
            />
          </FormGroup>
          <SubmitButton size="lg" width="100%" pendingLabel="Sending">
            Send message
          </SubmitButton>
        </VStack>
      </form>
    </Card>
  )
}
