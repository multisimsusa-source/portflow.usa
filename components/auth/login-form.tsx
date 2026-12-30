"use client"

import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { signIn, type FormState } from "@/lib/actions/auth"
import { useActionState, useRef } from "react"
import { useResultKey } from "@/components/patterns/use-result-key"
import { useErrorFocus, withOfflineGuard } from "@/components/site/form-feedback"

const send = withOfflineGuard(signIn, ["email"])

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState<FormState, FormData>(send, {})
  const key = useResultKey(state)
  const form = useRef<HTMLFormElement>(null)
  // A refused sign in keeps the email and clears the password, so the password is where to type next.
  useErrorFocus(form, state, "password")
  const errors = state.fieldErrors ?? {}

  return (
    <form ref={form} action={action} noValidate className="info-form">
      <VStack gap={6} key={key}>
        {state.error ? (
          // Focus goes to the password instead (see useErrorFocus); the alert is still read out.
          <FormAlert isFocusOnMount={false}>{state.error}</FormAlert>
        ) : notice ? (
          <FormAlert isFocusOnMount={false}>{notice}</FormAlert>
        ) : null}
        {next && <input type="hidden" name="next" value={next} />}
        <TextField
          placeholder=" "
          name="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoFocus={!notice}
          defaultValue={state.values?.email}
          error={errors.email}
        />
        <VStack gap={2}>
          <TextField placeholder=" " name="password" label="Password" type="password" autoComplete="current-password" error={errors.password} />
          <HStack hAlign="end">
            <Link href="/forgot-password" size="sm" color="secondary" className="-my-3 inline-flex min-h-11 items-center hover:text-foreground">
              Reset password
            </Link>
          </HStack>
        </VStack>
        <SubmitButton size="lg" width="100%" pendingLabel="Signing in">
          Sign in
        </SubmitButton>
      </VStack>
    </form>
  )
}
