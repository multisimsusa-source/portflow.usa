"use client"

import Link from "next/link"
import { useActionState } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { requestPasswordReset, type FormState } from "@/lib/actions/auth"

export function ForgotPasswordForm({ expired }: { expired?: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(requestPasswordReset, {})

  if (state.done) {
    return (
      <div className="flex flex-col gap-6">
        <FormAlert tone="success">
          If <span className="font-medium">{state.values?.email}</span> has an account, a reset link is on its way. It works
          for one hour.
        </FormAlert>
        <p className="text-sm text-muted-foreground">
          Nothing after a few minutes? Check spam, then{" "}
          <Link href="/contact" className="text-primary underline-offset-4 hover:underline">
            contact us
          </Link>
          .
        </p>
      </div>
    )
  }

  const error = state.fieldErrors?.email
  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      {expired && <FormAlert>That reset link has expired or was already used. Ask for a new one below.</FormAlert>}
      <Field data-invalid={!!error || undefined}>
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          autoFocus
          defaultValue={state.values?.email}
          aria-invalid={!!error || undefined}
          aria-describedby="email-help"
        />
        <FieldDescription id="email-help">The address you sign in with.</FieldDescription>
        <FieldError>{error}</FieldError>
      </Field>
      <SubmitButton size="lg" pendingLabel="Sending">
        Send reset link
      </SubmitButton>
    </form>
  )
}
