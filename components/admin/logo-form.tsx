"use client"

import { useActionState, useState } from "react"
import { FileInput } from "@astryxdesign/core/FileInput"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { FormAlert } from "@/components/patterns/form-alert"
import { useDoneToast } from "@/components/patterns/notify"
import { SubmitButton } from "@/components/patterns/submit-button"
import type { ActionState } from "@/lib/actions/admin"

/**
 * Upload or replace a carrier logo. Astryx FileInput holds the picked File in
 * state (its native input is emptied after each pick), so the form action puts
 * that File into the FormData under "logo" before the server action runs.
 */
export function LogoForm({
  action,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>
}) {
  const [state, formAction] = useActionState(action, {})
  const [file, setFile] = useState<File | null>(null)
  useDoneToast(state, () => setFile(null))
  const submit = (form: FormData) => {
    if (file) form.set("logo", file)
    formAction(form)
  }
  return (
    <form action={submit}>
      <VStack gap={4}>
        {state.error && <FormAlert isFocusOnMount>{state.error}</FormAlert>}
        <FileInput
          label="Logo file"
          description="PNG, JPG or WebP, up to 1 MB. A transparent or white background works best."
          accept="image/png,image/jpeg,image/webp"
          maxSize={1024 * 1024}
          value={file}
          onChange={(f) => setFile(Array.isArray(f) ? (f[0] ?? null) : f)}
        />
        <HStack>
          <SubmitButton
            variant="secondary"
            pendingLabel="Uploading"
            disabled={!file}
            disabledReason="Choose a logo file first"
          >
            Upload logo
          </SubmitButton>
        </HStack>
      </VStack>
    </form>
  )
}
