"use client"

import { useActionState } from "react"
import { CheckIcon } from "lucide-react"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { Grid } from "@astryxdesign/core/Grid"
import { Heading } from "@astryxdesign/core/Heading"
import { Icon } from "@astryxdesign/core/Icon"
import { Link } from "@astryxdesign/core/Link"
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
import { requestAccess, type PublicFormState } from "@/lib/actions/public"
import { HStack } from "@astryxdesign/core/HStack"

export function AccessForm({ carriers }: { carriers: string[] }) {
  const [state, action] = useActionState<PublicFormState, FormData>(
    requestAccess,
    {}
  )
  const key = useResultKey(state)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}

  if (state.done) {
    return (
      <Card padding={0}>
        <VStack gap={6} hAlign="start" className="p-6 md:p-10" role="status">
          <HStack
            as="span"
            justify="center"
            align="center"
            className="size-10 rounded-full bg-primary text-primary-foreground"
          >
            <Icon icon={CheckIcon} size="sm" />
          </HStack>
          <VStack gap={3}>
            <Heading level={2} className="heading-block">
              Request received
            </Heading>
            <Text
              as="p"
              color="secondary"
              className="max-w-measure-lead text-lg leading-relaxed"
            >
              We&apos;ll review it and reply by email or WhatsApp.
            </Text>
          </VStack>
          <Divider />
          <Text as="p" type="supporting" className="max-w-measure-lead">
            Once you&apos;re approved, we email you a link to set your password.
            Already approved?{" "}
            <Link href="/login" type="inherit" weight="medium">
              Sign in
            </Link>
            .
          </Text>
          <Button href="/" variant="secondary" label="Back to the website" />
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
          <FormGroup legend="Your business">
            <TextField
              name="business_name"
              label="Business name"
              autoComplete="organization"
              defaultValue={v.business_name}
              error={e.business_name}
            />
          </FormGroup>
          <Divider />
          <FormGroup legend="How to reach you">
            <Grid columns={{ minWidth: 200, max: 2 }} gap={5}>
              <TextField
                name="name"
                label="Your name"
                autoComplete="name"
                defaultValue={v.name}
                error={e.name}
              />
              <TextField
                name="phone"
                label="Phone or WhatsApp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                mono
                defaultValue={v.phone}
                error={e.phone}
              />
            </Grid>
            <TextField
              name="email"
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="email"
              hint="We send your sign-in link here."
              defaultValue={v.email}
              error={e.email}
            />
          </FormGroup>
          {carriers.length > 0 && (
            <>
              <Divider />
              <FormGroup
                legend="Carriers you need"
                note="Optional. Select the carriers you plan to order."
              >
                <CarrierChoice
                  legend="Carriers you need"
                  isLabelHidden
                  carriers={carriers}
                  selected={v.carriers}
                />
              </FormGroup>
            </>
          )}
          <Divider />
          <FormGroup legend="Anything else">
            <TextField
              name="message"
              label="Note"
              optional
              multiline
              rows={4}
              hint="For example, where you're based and how many numbers you order per week."
              defaultValue={v.message}
              error={e.message}
            />
          </FormGroup>
          <VStack gap={3}>
            <SubmitButton size="lg" width="100%" pendingLabel="Sending">
              Request access
            </SubmitButton>
            <Text as="p" type="supporting" className="text-center">
              We reply by email or WhatsApp.
            </Text>
          </VStack>
        </VStack>
      </form>
    </Card>
  )
}
