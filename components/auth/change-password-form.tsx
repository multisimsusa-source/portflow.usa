"use client"

import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { changePassword, type FormState } from "@/lib/actions/auth"
import { useActionState, useRef } from "react"
import { useResultKey } from "@/components/patterns/use-result-key"
import { useErrorFocus, withOfflineGuard } from "@/components/site/form-feedback"

const send = withOfflineGuard(changePassword)

/** Change the signed-in person's password. Used on /portal/account and /admin/settings. */
export function ChangePasswordForm({ email }: { email: string }) {
  const [state, action] = useActionState<FormState, FormData>(send, {})
  const key = useResultKey(state)
  const form = useRef<HTMLFormElement>(null)
  useErrorFocus(form, state, "password")
  const e = state.fieldErrors ?? {}

  // Every result remounts the fields, so both password boxes start empty again after a change.
  return (
    <form ref={form} action={action} noValidate className="max-w-sm">
      <VStack gap={6} key={key}>
        {state.error && <FormAlert>{state.error}</FormAlert>}
        {state.done && <FormAlert tone="success" isFocusOnMount>Password changed. Use the new one next time you sign in.</FormAlert>}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <TextField name="password" label="New password" type="password" autoComplete="new-password" hint="At least 10 characters." error={e.password} />
        <TextField name="confirm" label="Type it again" type="password" autoComplete="new-password" error={e.confirm} />
        <HStack>
          <SubmitButton variant="secondary" pendingLabel="Saving">
            Change password
          </SubmitButton>
        </HStack>
      </VStack>
    </form>
  )
}
