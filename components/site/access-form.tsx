"use client"

import Link from "next/link"
import { useActionState } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { CarrierChoice, Honeypot, TextField } from "@/components/site/form-parts"
import { FieldGroup } from "@/components/ui/field"
import { requestAccess, type PublicFormState } from "@/lib/actions/public"

export function AccessForm({ carriers }: { carriers: string[] }) {
  const [state, action] = useActionState<PublicFormState, FormData>(requestAccess, {})
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}

  if (state.done) {
    return (
      <div className="flex flex-col gap-4">
        <FormAlert tone="success">
          Request received. We review every dealer personally and reply by email or WhatsApp.
        </FormAlert>
        <p className="text-sm text-muted-foreground">
          Once you are approved, you get an email with a link to set your password. Already approved?{" "}
          <Link href="/login" className="text-primary underline-offset-4 hover:underline">
            Sign in
          </Link>
          .
        </p>
      </div>
    )
  }

  return (
    <form action={action} noValidate className="relative flex flex-col gap-8">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      <Honeypot />
      <FieldGroup className="grid gap-6 sm:grid-cols-2">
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
        <TextField name="phone" label="Phone or WhatsApp" type="tel" inputMode="tel" autoComplete="tel" defaultValue={v.phone} error={e.phone} />
      </FieldGroup>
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
      <SubmitButton size="lg" className="self-start" pendingLabel="Sending">
        Request access
      </SubmitButton>
    </form>
  )
}
