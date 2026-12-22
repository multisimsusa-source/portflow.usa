"use client"

import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { VStack } from "@astryxdesign/core/VStack"

import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { signIn, type FormState } from "@/lib/actions/auth"
import { useActionState } from "react"
import { useResultKey } from "@/components/patterns/use-result-key"

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState<FormState, FormData>(signIn, {})
  const key = useResultKey(state)
  const errors = state.fieldErrors ?? {}

  return (
    <form action={action} noValidate>
      <VStack gap={6} key={key}>
        {state.error ? <FormAlert>{state.error}</FormAlert> : notice ? <FormAlert>{notice}</FormAlert> : null}
        {next && <input type="hidden" name="next" value={next} />}
        <TextField
          name="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoFocus
          defaultValue={state.values?.email}
          error={errors.email}
        />
        <VStack gap={2}>
          <TextField name="password" label="Password" type="password" autoComplete="current-password" error={errors.password} />
          <HStack hAlign="end">
            <Link href="/forgot-password" size="sm" color="secondary" className="hover:text-foreground">
              Forgot password?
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
