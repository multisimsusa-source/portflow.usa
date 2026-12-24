"use client"

import { useActionState, useRef } from "react"
import { Grid } from "@astryxdesign/core/Grid"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { useResultKey } from "@/components/patterns/use-result-key"
import { ChoiceCards, TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { useFocusFirstError } from "@/components/patterns/confirm-form"
import { useDoneToast } from "@/components/patterns/notify"
import { SubmitButton } from "@/components/patterns/submit-button"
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
  pin_min_length?: string
  pin_max_length?: string
}

const supply = [
  {
    value: "manual",
    label: "By hand",
    description: "Orders go straight to the queue.",
  },
  {
    value: "automatic",
    label: "Automatic",
    description:
      "Sent to the supplier first. Moves to the queue after the supplier timeout.",
  },
]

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
  const key = useResultKey(state)
  const ref = useRef<HTMLFormElement>(null)
  useDoneToast(state)
  useFocusFirstError(ref, state)
  const e = state.fieldErrors ?? {}
  const v: CarrierValues = state.values ?? values
  return (
    <form ref={ref} action={formAction} noValidate className="max-w-2xl">
      <VStack gap={6} key={key}>
        {state.error && <FormAlert isFocusOnMount>{state.error}</FormAlert>}
        <Grid columns={{ minWidth: 280, max: 2 }} gap={5}>
          <TextField
            name="name"
            label="Carrier name"
            hint="As dealers and visitors see it"
            defaultValue={v.name}
            error={e.name}
          />
          <TextField
            name="slug"
            label="Web address"
            optional
            hint="Made from the name if empty"
            defaultValue={v.slug}
            error={e.slug}
            spellCheck={false}
          />
          <TextField
            name="line_type"
            label="Line type"
            hint="For example, Prepaid mobile line"
            defaultValue={v.line_type ?? "Mobile line"}
            error={e.line_type}
          />
          <TextField
            name="validity_days"
            label="Valid for (days)"
            hint="Counted from delivery"
            inputMode="numeric"
            mono
            defaultValue={v.validity_days ?? "30"}
            error={e.validity_days}
          />
          <TextField
            name="pin_min_length"
            label="Shortest PIN (digits)"
            hint="Shorter PINs are rejected"
            inputMode="numeric"
            mono
            defaultValue={v.pin_min_length ?? "4"}
            error={e.pin_min_length}
          />
          <TextField
            name="pin_max_length"
            label="Longest PIN (digits)"
            hint="Same as shortest for a fixed length"
            inputMode="numeric"
            mono
            defaultValue={v.pin_max_length ?? "8"}
            error={e.pin_max_length}
          />
          <TextField
            name="default_price"
            label="Default price ($)"
            hint="Applies unless a dealer has their own price"
            inputMode="decimal"
            mono
            defaultValue={v.default_price}
            error={e.default_price}
          />
          <TextField
            name="display_price"
            label="Website price ($)"
            hint="Shown on the website as the starting price"
            inputMode="decimal"
            mono
            defaultValue={v.display_price}
            error={e.display_price}
          />
          <TextField
            name="delivery_time"
            label="Delivery time"
            hint="Shown to dealers and on the website"
            defaultValue={v.delivery_time ?? "Usually within minutes"}
            error={e.delivery_time}
          />
        </Grid>

        <ChoiceCards
          name="fulfilment"
          label="Fulfilment"
          columns={2}
          choices={supply}
          defaultValue={v.fulfilment ?? "manual"}
          error={e.fulfilment}
        />

        <HStack>
          <SubmitButton pendingLabel="Saving">{submitLabel}</SubmitButton>
        </HStack>
      </VStack>
    </form>
  )
}
