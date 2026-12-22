"use client"

import { useActionState } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { ActionState } from "@/lib/actions/admin"

/** Upload or replace a carrier logo. */
export function LogoForm({ action }: { action: (state: ActionState, form: FormData) => Promise<ActionState> }) {
  const [state, formAction] = useActionState(action, {})
  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {state.done && <FormAlert tone="success">{state.done}</FormAlert>}
      <Field>
        <FieldLabel htmlFor="logo">Logo file</FieldLabel>
        <Input id="logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="py-2" required />
        <FieldDescription>PNG, JPG, WebP or SVG under 1 MB. Shown on a white square, so a transparent or white background works best.</FieldDescription>
      </Field>
      <SubmitButton variant="outline" className="self-start" pendingLabel="Uploading">
        Upload logo
      </SubmitButton>
    </form>
  )
}
