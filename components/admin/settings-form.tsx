"use client"

import { useActionState } from "react"

import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { TextField } from "@/components/site/form-parts"
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field"
import type { ActionState } from "@/lib/actions/admin"
import { saveSettings } from "@/lib/actions/admin"

type Values = { whatsapp_number: string; contact_email: string; supplier_timeout_minutes: string; max_order_quantity: string }

export function SettingsForm({ values }: { values: Values }) {
  const [state, formAction] = useActionState(saveSettings, {} as ActionState)
  const e = state.fieldErrors ?? {}
  const v = (state.values as Values | undefined) ?? values
  return (
    <form action={formAction} noValidate className="flex max-w-2xl flex-col gap-8">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {state.done && <FormAlert tone="success">{state.done}</FormAlert>}

      <FieldSet>
        <FieldLegend>Contact details</FieldLegend>
        <p className="-mt-1 text-sm text-muted-foreground">Shown on the website and in the dealer portal. Empty hides them.</p>
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          <TextField
            name="whatsapp_number"
            label="WhatsApp number"
            optional
            type="tel"
            className="num"
            hint="With country code, for example +1 312 555 0182."
            defaultValue={v.whatsapp_number}
            error={e.whatsapp_number}
            autoComplete="off"
          />
          <TextField name="contact_email" label="Contact email" optional type="email" defaultValue={v.contact_email} error={e.contact_email} autoComplete="off" />
        </FieldGroup>
      </FieldSet>

      <FieldSet>
        <FieldLegend>Orders</FieldLegend>
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          <TextField
            name="max_order_quantity"
            label="Most numbers in one order"
            optional
            inputMode="numeric"
            className="num"
            hint="Empty means no limit."
            defaultValue={v.max_order_quantity}
            error={e.max_order_quantity}
            autoComplete="off"
          />
          <TextField
            name="supplier_timeout_minutes"
            label="Supplier wait (minutes)"
            inputMode="numeric"
            className="num"
            hint="How long a supplier order may run before it moves to your team's queue."
            defaultValue={v.supplier_timeout_minutes}
            error={e.supplier_timeout_minutes}
            autoComplete="off"
          />
        </FieldGroup>
      </FieldSet>

      <SubmitButton className="self-start" pendingLabel="Saving">
        Save settings
      </SubmitButton>
    </form>
  )
}
