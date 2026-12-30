"use client"

import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { requestPasswordReset, type FormState } from "@/lib/actions/auth"
import { useActionState, useRef } from "react"
import { useResultKey } from "@/components/patterns/use-result-key"
import { useErrorFocus, withOfflineGuard } from "@/components/site/form-feedback"

const send = withOfflineGuard(requestPasswordReset, ["email"])

export function ForgotPasswordForm({ expired }: { expired?: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(send, {})
  const key = useResultKey(state)
  const form = useRef<HTMLFormElement>(null)
  useErrorFocus(form, state, "email")

  if (state.done) {
    return (
      <VStack gap={6}>
        {/* The form is gone, so focus moves to the confirmation and it is read out. */}
        <FormAlert tone="success" isFocusOnMount>
          If{" "}
          <Text type="inherit" color="inherit" weight="semibold">
            {state.values?.email}
          </Text>{" "}
          has an account, a reset link is on its way. It works for one hour.
        </FormAlert>
        <Text as="p" type="supporting">
          Nothing after a few minutes? Check spam, then{" "}
          <Link href="/contact" type="inherit">
            contact us
          </Link>
          .
        </Text>
      </VStack>
    )
  }

  return (
    <form ref={form} action={action} noValidate className="info-form">
      <VStack gap={6} key={key}>
        {state.error && <FormAlert>{state.error}</FormAlert>}
        {expired && !state.error && (
          <FormAlert isFocusOnMount={false}>
            That reset link has expired or was already used. Ask for a new one
            below.
          </FormAlert>
        )}
        <TextField
          placeholder=" "
          name="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoFocus
          hint="The address you sign in with."
          defaultValue={state.values?.email}
          error={state.fieldErrors?.email}
        />
        <SubmitButton size="lg" width="100%" pendingLabel="Sending">
          Send reset link
        </SubmitButton>
      </VStack>
    </form>
  )
}
