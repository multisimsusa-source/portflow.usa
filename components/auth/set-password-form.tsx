"use client"

import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { setPassword, type FormState } from "@/lib/actions/auth"
import { useActionState, useRef } from "react"
import { useResultKey } from "@/components/patterns/use-result-key"
import { useErrorFocus, withOfflineGuard } from "@/components/site/form-feedback"

const send = withOfflineGuard(setPassword)

export function SetPasswordForm({ email }: { email: string }) {
  const [state, action] = useActionState<FormState, FormData>(send, {})
  const key = useResultKey(state)
  const form = useRef<HTMLFormElement>(null)
  useErrorFocus(form, state, "password")
  const errors = state.fieldErrors ?? {}

  return (
    <form ref={form} action={action} noValidate className="info-form">
      <VStack gap={6} key={key}>
        {state.error && <FormAlert>{state.error}</FormAlert>}
        {/* Lets password managers save the new password against the right account. */}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <TextField
          placeholder=" "
          name="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          autoFocus
          hint="At least 10 characters."
          error={errors.password}
        />
        <TextField placeholder=" " name="confirm" label="Type it again" type="password" autoComplete="new-password" error={errors.confirm} />
        <SubmitButton size="lg" width="100%" pendingLabel="Saving">
          Save password
        </SubmitButton>
      </VStack>
    </form>
  )
}
