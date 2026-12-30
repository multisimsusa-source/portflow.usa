"use client"

import { useActionState, useRef } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { Grid } from "@astryxdesign/core/Grid"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { SubmitButton } from "@/components/patterns/submit-button"
import { useResultKey } from "@/components/patterns/use-result-key"
import { useErrorFocus, withOfflineGuard } from "@/components/site/form-feedback"
import { CarrierChoice, FormGroup, FormProblem, Honeypot } from "@/components/site/form-parts"
import { FormSuccess } from "@/components/site/form-success"
import { requestAccess, type PublicFormState } from "@/lib/actions/public"

const fields = ["name", "business_name", "email", "phone", "carriers", "message"]
const send = withOfflineGuard(requestAccess, fields)

export function AccessForm({ carriers }: { carriers: string[] }) {
  const [state, action] = useActionState<PublicFormState, FormData>(send, {})
  const key = useResultKey(state)
  const form = useRef<HTMLFormElement>(null)
  useErrorFocus(form, state)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}

  if (state.done) {
    return (
      <FormSuccess title="Request received" lead="We'll review it and reply by email or WhatsApp.">
        <Divider />
        <Text as="p" type="supporting" className="max-w-measure-lead">
          Once you&apos;re approved, we email you a link to set your password. Already approved?{" "}
          <Link href="/login" type="inherit" weight="medium">
            Sign in
          </Link>
          .
        </Text>
        <Button href="/" variant="secondary" label="Back to the website" />
      </FormSuccess>
    )
  }

  return (
    <Card padding={0} className="info-slab">
      <form ref={form} action={action} noValidate className="info-form relative p-5 py-8 sm:p-8 md:p-12">
        <VStack gap={10} key={key}>
          <FormProblem state={state} />
          <Honeypot />
          <FormGroup legend="Your business">
            <TextField
              placeholder=" "
              name="business_name"
              label="Business name"
              autoComplete="organization"
              defaultValue={v.business_name}
              error={e.business_name}
            />
          </FormGroup>
          <FormGroup legend="Contact details">
            <Grid columns={{ minWidth: 200, max: 2 }} gap={5}>
              <TextField
                placeholder=" "
                name="name"
                label="Your name"
                autoComplete="name"
                defaultValue={v.name}
                error={e.name}
              />
              <TextField
                placeholder=" "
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
              placeholder=" "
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
          )}
          <FormGroup legend="Anything else">
            <TextField
              placeholder=" "
              name="message"
              label="Note"
              optional
              multiline
              rows={4}
              hint="Your location and typical weekly volume"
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
