"use client"

import { useActionState } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { TextField } from "@/components/site/form-parts"
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import type { ActionState } from "@/lib/actions/admin"

export type CarrierValues = {
  name?: string
  slug?: string
  line_type?: string
  validity_days?: string
  delivery_time?: string
  default_price?: string
  display_price?: string
  fulfilment?: string
}

const choice =
  "flex min-h-(--control-h) cursor-pointer items-start gap-3 rounded-md border border-input bg-card px-3 py-2.5 text-sm transition-colors has-data-checked:border-primary has-data-checked:bg-primary/8 has-focus-visible:ring-3 has-focus-visible:ring-ring/25"

/** Everything the owner sets about a carrier. The web address is made from the name when left empty. */
export function CarrierForm({
  action,
  values = {},
  submitLabel,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>
  values?: CarrierValues
  submitLabel: string
}) {
  const [state, formAction] = useActionState(action, {})
  const e = state.fieldErrors ?? {}
  const v: CarrierValues = state.values ?? values
  return (
    <form action={formAction} noValidate className="flex max-w-2xl flex-col gap-6">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {state.done && <FormAlert tone="success">{state.done}</FormAlert>}
      <FieldGroup className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Carrier name" defaultValue={v.name} error={e.name} autoComplete="off" />
        <TextField
          name="slug"
          label="Web address"
          optional
          hint="portflowusa.com/carriers/… Made from the name if empty."
          defaultValue={v.slug}
          error={e.slug}
          autoComplete="off"
          spellCheck={false}
        />
        <TextField name="line_type" label="Line type" hint="For example: Prepaid mobile line" defaultValue={v.line_type ?? "Mobile line"} error={e.line_type} autoComplete="off" />
        <TextField name="validity_days" label="Valid for (days)" inputMode="numeric" className="num" defaultValue={v.validity_days ?? "30"} error={e.validity_days} autoComplete="off" />
        <TextField
          name="default_price"
          label="Dealer price ($)"
          hint="What dealers pay unless they have their own price."
          inputMode="decimal"
          className="num"
          defaultValue={v.default_price}
          error={e.default_price}
          autoComplete="off"
        />
        <TextField
          name="display_price"
          label="Website price ($)"
          hint="Shown on the public site as “from”."
          inputMode="decimal"
          className="num"
          defaultValue={v.display_price}
          error={e.display_price}
          autoComplete="off"
        />
        <TextField name="delivery_time" label="Delivery time" hint="Shown to dealers and on the website." defaultValue={v.delivery_time ?? "Usually within minutes"} error={e.delivery_time} autoComplete="off" />
      </FieldGroup>

      <FieldSet>
        <FieldLegend variant="label">How numbers are supplied</FieldLegend>
        <RadioGroup name="fulfilment" defaultValue={v.fulfilment ?? "manual"} className="grid gap-2 sm:grid-cols-2">
          <label className={choice}>
            <RadioGroupItem value="manual" className="mt-0.5" />
            <span className="flex flex-col gap-0.5">
              <span className="font-medium">By your team</span>
              <span className="text-muted-foreground">Orders go to the fulfilment queue.</span>
            </span>
          </label>
          <label className={choice}>
            <RadioGroupItem value="automatic" className="mt-0.5" />
            <span className="flex flex-col gap-0.5">
              <span className="font-medium">From a supplier</span>
              <span className="text-muted-foreground">Requested from the supplier first; the queue takes over if it is slow.</span>
            </span>
          </label>
        </RadioGroup>
      </FieldSet>


      <SubmitButton className="self-start" pendingLabel="Saving">
        {submitLabel}
      </SubmitButton>
    </form>
  )
}
