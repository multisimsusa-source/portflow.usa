"use client"

import Link from "next/link"
import { useActionState } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { signIn, type FormState } from "@/lib/actions/auth"

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState<FormState, FormData>(signIn, {})
  const errors = state.fieldErrors ?? {}

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      {state.error ? <FormAlert>{state.error}</FormAlert> : notice ? <FormAlert>{notice}</FormAlert> : null}
      {next && <input type="hidden" name="next" value={next} />}
      <FieldGroup>
        <Field data-invalid={!!errors.email || undefined}>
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
            aria-invalid={!!errors.email || undefined}
          />
          <FieldError>{errors.email}</FieldError>
        </Field>
        <Field data-invalid={!!errors.password || undefined}>
          <div className="flex items-baseline justify-between gap-4">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Link href="/forgot-password" className="text-sm text-primary underline-offset-4 hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-invalid={!!errors.password || undefined}
          />
          <FieldError>{errors.password}</FieldError>
        </Field>
      </FieldGroup>
      <SubmitButton size="lg" pendingLabel="Signing in">
        Sign in
      </SubmitButton>
    </form>
  )
}
