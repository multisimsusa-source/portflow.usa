"use client"

import { useActionState } from "react"

import { SubmitButton } from "@/components/patterns/submit-button"
import { Input } from "@/components/ui/input"
import type { ActionState } from "@/lib/actions/admin"
import { centsToInput } from "@/lib/format"

/** One carrier's price for one dealer. Empty means the carrier's default price applies. */
export function PriceRow({
  action,
  carrier,
  defaultCents,
  priceCents,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>
  carrier: string
  defaultCents: number
  priceCents: number | null
}) {
  const [state, formAction] = useActionState(action, {})
  const id = `price-${carrier.replace(/\W+/g, "-").toLowerCase()}`
  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <label htmlFor={id} className="sr-only">
        {carrier} price for this dealer
      </label>
      <div className="relative w-32">
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">$</span>
        <Input
          id={id}
          name="price"
          inputMode="decimal"
          defaultValue={state.values?.price ?? (priceCents === null ? "" : centsToInput(priceCents))}
          placeholder={centsToInput(defaultCents)}
          className="num pl-6"
          aria-invalid={!!state.fieldErrors?.price || undefined}
          aria-describedby={`${id}-status`}
        />
      </div>
      <SubmitButton variant="outline" size="sm" pendingLabel="Saving">
        Save
      </SubmitButton>
      <span id={`${id}-status`} role="status" className={state.error || state.fieldErrors ? "text-xs text-danger-ink" : "text-xs text-success-ink"}>
        {state.fieldErrors?.price ?? state.error ?? state.done}
      </span>
    </form>
  )
}
