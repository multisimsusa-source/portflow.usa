"use client"

import { useActionState } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { setPassword, type FormState } from "@/lib/actions/auth"

export function SetPasswordForm({ email }: { email: string }) {
  const [state, action] = useActionState<FormState, FormData>(setPassword, {})
  const errors = state.fieldErrors ?? {}

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {/* Lets password managers save the new password against the right account. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <FieldGroup>
        <Field data-invalid={!!errors.password || undefined}>
          <FieldLabel htmlFor="password">New password</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={10}
            autoFocus
            aria-invalid={!!errors.password || undefined}
            aria-describedby="password-help"
          />
          <FieldDescription id="password-help">At least 10 characters.</FieldDescription>
          <FieldError>{errors.password}</FieldError>
        </Field>
        <Field data-invalid={!!errors.confirm || undefined}>
          <FieldLabel htmlFor="confirm">Type it again</FieldLabel>
          <Input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={!!errors.confirm || undefined}
          />
          <FieldError>{errors.confirm}</FieldError>
        </Field>
      </FieldGroup>
      <SubmitButton size="lg" pendingLabel="Saving">
        Save password
      </SubmitButton>
    </form>
  )
}
