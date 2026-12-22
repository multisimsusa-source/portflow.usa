"use client"

import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { Grid } from "@astryxdesign/core/Grid"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { CarrierChoice, Honeypot } from "@/components/site/form-parts"
import { requestAccess, type PublicFormState } from "@/lib/actions/public"
import { useActionState } from "react"
import { useResultKey } from "@/components/patterns/use-result-key"

export function AccessForm({ carriers }: { carriers: string[] }) {
  const [state, action] = useActionState<PublicFormState, FormData>(requestAccess, {})
  const key = useResultKey(state)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}

  if (state.done) {
    return (
      <VStack gap={4}>
        <FormAlert tone="success">Request received. We review every dealer personally and reply by email or WhatsApp.</FormAlert>
        <Text as="p" type="supporting">
          Once you are approved, you get an email with a link to set your password. Already approved? <Link href="/login" type="inherit">Sign in</Link>.
        </Text>
      </VStack>
    )
  }

  return (
    <form action={action} noValidate className="relative">
      <VStack gap={8} key={key}>
        {state.error && <FormAlert>{state.error}</FormAlert>}
        <Honeypot />
        <Grid columns={{ minWidth: 240, max: 2 }} gap={6}>
          <TextField name="name" label="Your name" autoComplete="name" defaultValue={v.name} error={e.name} />
          <TextField name="business_name" label="Business name" autoComplete="organization" defaultValue={v.business_name} error={e.business_name} />
          <TextField
            name="email"
            label="Email"
            type="email"
            inputMode="email"
            autoComplete="email"
            hint="Your sign-in link goes here."
            defaultValue={v.email}
            error={e.email}
          />
          <TextField name="phone" label="Phone or WhatsApp" type="tel" inputMode="tel" autoComplete="tel" mono defaultValue={v.phone} error={e.phone} />
        </Grid>
        <CarrierChoice legend="Carriers you need" carriers={carriers} selected={v.carriers} />
        <TextField
          name="message"
          label="Anything else"
          optional
          multiline
          hint="For example where you are based and how many numbers you order in a typical week."
          defaultValue={v.message}
          error={e.message}
        />
        <HStack>
          <SubmitButton size="lg" pendingLabel="Sending">
            Request access
          </SubmitButton>
        </HStack>
      </VStack>
    </form>
  )
}
