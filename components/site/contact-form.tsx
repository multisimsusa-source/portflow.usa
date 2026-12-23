"use client"

import { useActionState } from "react"
import { CheckIcon } from "lucide-react"
import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { Grid } from "@astryxdesign/core/Grid"
import { Heading } from "@astryxdesign/core/Heading"
import { Icon } from "@astryxdesign/core/Icon"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { useResultKey } from "@/components/patterns/use-result-key"
import {
  CarrierChoice,
  FormGroup,
  Honeypot,
} from "@/components/site/form-parts"
import { sendContactMessage, type PublicFormState } from "@/lib/actions/public"
import { HStack } from "@astryxdesign/core/HStack"

export function ContactForm({ carriers }: { carriers: string[] }) {
  const [state, action] = useActionState<PublicFormState, FormData>(
    sendContactMessage,
    {}
  )
  const key = useResultKey(state)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}

  if (state.done) {
    return (
      <Card padding={0}>
        <VStack gap={5} hAlign="start" className="p-6 md:p-10" role="status">
          <HStack
            as="span"
            justify="center"
            align="center"
            className="size-10 rounded-full bg-primary text-primary-foreground"
          >
            <Icon icon={CheckIcon} size="sm" />
          </HStack>
          <Heading level={2} className="heading-block">
            Message sent
          </Heading>
          <Text
            as="p"
            color="secondary"
            className="max-w-measure-lead text-lg leading-relaxed"
          >
            Thanks. We&apos;ll reply by email or WhatsApp.
          </Text>
        </VStack>
      </Card>
    )
  }

  return (
    <Card padding={0}>
      <form action={action} noValidate className="relative p-5 sm:p-8 md:p-10">
        <VStack gap={10} key={key}>
          {state.error && <FormAlert>{state.error}</FormAlert>}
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
