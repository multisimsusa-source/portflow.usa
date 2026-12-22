"use client"

import { useActionState, useEffect, useRef } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { TextField } from "@/components/site/form-parts"
import type { ActionState } from "@/lib/actions/admin"

type Action = (state: ActionState, form: FormData) => Promise<ActionState>

/** Add or remove wallet funds. Amounts are typed in dollars; the server converts to cents. */
export function FundsForm({ action, kind }: { action: Action; kind: "add" | "remove" }) {
  const [state, formAction] = useActionState(action, {})
  const form = useRef<HTMLFormElement>(null)
  const e = state.fieldErrors ?? {}
  const v = state.values ?? {}
  useEffect(() => {
    if (state.done) form.current?.reset()
  }, [state])

  const add = kind === "add"
  return (
    <form ref={form} action={formAction} noValidate className="flex flex-col gap-4 rounded-lg border bg-card p-4">
      <h3 className="font-semibold">{add ? "Add funds" : "Remove funds"}</h3>
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {state.done && <FormAlert tone="success">{state.done}</FormAlert>}
      <TextField name="amount" label="Amount in dollars" inputMode="decimal" className="num" defaultValue={v.amount} error={e.amount} autoComplete="off" />
      <TextField
        name="reference"
        label={add ? "Payment reference" : "Reference"}
        optional={!add}
        hint={add ? "For example the bank transfer reference. The dealer sees it." : undefined}
        defaultValue={v.reference}
        error={e.reference}
        autoComplete="off"
      />
      <TextField
        name="note"
        label={add ? "Note" : "Reason"}
        optional={add}
        hint={add ? undefined : "The dealer sees this in their wallet history."}
        defaultValue={v.note}
        error={e.note}
        autoComplete="off"
      />
      <SubmitButton variant={add ? "default" : "outline"} className="self-start" pendingLabel="Saving">
        {add ? "Add funds and email dealer" : "Remove funds"}
      </SubmitButton>
    </form>
  )
}
