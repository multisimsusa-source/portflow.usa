"use client"

import { useActionState, useEffect, useRef } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { changePassword, type FormState } from "@/lib/actions/auth"

export function ChangePasswordForm({ email }: { email: string }) {
  const [state, action] = useActionState<FormState, FormData>(changePassword, {})
  const form = useRef<HTMLFormElement>(null)
  const e = state.fieldErrors ?? {}

  useEffect(() => {
    if (state.done) form.current?.reset()
  }, [state])

  return (
    <form ref={form} action={action} noValidate className="flex max-w-sm flex-col gap-6">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {state.done && <FormAlert tone="success">Password changed.</FormAlert>}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <FieldGroup>
        <Field data-invalid={!!e.password || undefined}>
          <FieldLabel htmlFor="password">New password</FieldLabel>
          <Input id="password" name="password" type="password" autoComplete="new-password" aria-invalid={!!e.password || undefined} />
          <FieldDescription>At least 10 characters.</FieldDescription>
          <FieldError>{e.password}</FieldError>
        </Field>
        <Field data-invalid={!!e.confirm || undefined}>
          <FieldLabel htmlFor="confirm">Type it again</FieldLabel>
          <Input id="confirm" name="confirm" type="password" autoComplete="new-password" aria-invalid={!!e.confirm || undefined} />
          <FieldError>{e.confirm}</FieldError>
        </Field>
      </FieldGroup>
      <SubmitButton variant="outline" className="self-start" pendingLabel="Saving">
        Change password
      </SubmitButton>
    </form>
  )
}
