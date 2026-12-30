"use client"

import { useActionState, useRef, useState } from "react"
import { Grid } from "@astryxdesign/core/Grid"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierPreview, PinGauge } from "@/components/admin/setup/live-card"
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
  logoUrl,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>
  values?: CarrierValues
  submitLabel: string
  /** The uploaded logo, for the card drawn beside the form. */
  logoUrl?: string | null
}) {
  const [state, formAction] = useActionState(action, {})
  const key = useResultKey(state)
  const ref = useRef<HTMLFormElement>(null)
  useDoneToast(state)
  useFocusFirstError(ref, state)
  const e = state.fieldErrors ?? {}
  const v: CarrierValues = state.values ?? values
  return (
    <form ref={ref} action={formAction} noValidate>
      <CarrierFields
        key={key}
        v={v}
        e={e}
        error={state.error}
        logoUrl={logoUrl}
        submitLabel={submitLabel}
      />
    </form>
  )
}

/** The fields, in the order they are saved, with the carrier's own card drawn beside them as they are typed. */
function CarrierFields({
  v,
  e,
  error,
  logoUrl,
  submitLabel,
}: {
  v: CarrierValues
  e: Record<string, string>
  error?: string
  logoUrl?: string | null
  submitLabel: string
}) {
  const [live, setLive] = useState({
    name: v.name ?? "",
    line: v.line_type ?? "Mobile line",
    days: v.validity_days ?? "30",
    min: v.pin_min_length ?? "4",
    max: v.pin_max_length ?? "8",
    price: v.default_price ?? "",
    delivery: v.delivery_time ?? "Usually within minutes",
  })
  const follow = (part: keyof typeof live) => (value: string) =>
    setLive((now) => ({ ...now, [part]: value }))
  return (
    <div className="grid gap-8 xl:grid-cols-12 xl:gap-12">
      <VStack gap={0} className="setup-lanes min-w-0 xl:col-span-8">
        {error && <FormAlert isFocusOnMount>{error}</FormAlert>}
        <Grid columns={{ minWidth: 240, max: 2 }} gap={5}>
          <TextField
            name="name"
            label="Carrier name"
            hint="As dealers and visitors see it"
            defaultValue={v.name}
            error={e.name}
            onValueChange={follow("name")}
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
            hint="Such as Prepaid mobile line"
            defaultValue={v.line_type ?? "Mobile line"}
            error={e.line_type}
            onValueChange={follow("line")}
          />
          <TextField
            name="validity_days"
            label="Valid for (days)"
            hint="Counted from delivery"
            inputMode="numeric"
            mono
            defaultValue={v.validity_days ?? "30"}
            error={e.validity_days}
            onValueChange={follow("days")}
          />
        </Grid>
        <VStack gap={4}>
          <Grid columns={{ minWidth: 240, max: 2 }} gap={5}>
            <TextField
              name="pin_min_length"
              label="Shortest PIN (digits)"
              hint="Shorter PINs are rejected"
              inputMode="numeric"
              mono
              defaultValue={v.pin_min_length ?? "4"}
              error={e.pin_min_length}
              onValueChange={follow("min")}
            />
            <TextField
              name="pin_max_length"
              label="Longest PIN (digits)"
              hint="Same as shortest for a fixed length"
              inputMode="numeric"
              mono
              defaultValue={v.pin_max_length ?? "8"}
              error={e.pin_max_length}
              onValueChange={follow("max")}
            />
          </Grid>
          <PinGauge min={live.min} max={live.max} />
        </VStack>
        <Grid
          columns={{ minWidth: 240, max: 2 }}
          gap={5}
          className="setup-dials"
        >
          <TextField
            name="default_price"
            label="Default price ($)"
            hint="Unless a dealer has their own price"
            inputMode="decimal"
            mono
            prefix="$"
            defaultValue={v.default_price}
            error={e.default_price}
            onValueChange={follow("price")}
          />
          <TextField
            name="display_price"
            label="Website price ($)"
            hint="The starting price on the website"
            inputMode="decimal"
            mono
            prefix="$"
            defaultValue={v.display_price}
            error={e.display_price}
          />
        </Grid>
        <VStack gap={5}>
          <TextField
            name="delivery_time"
            label="Delivery time"
            hint="Shown to dealers and on the website"
            defaultValue={v.delivery_time ?? "Usually within minutes"}
            error={e.delivery_time}
            onValueChange={follow("delivery")}
          />
          <ChoiceCards
            name="fulfilment"
            label="Fulfilment"
            columns={2}
            choices={supply}
            defaultValue={v.fulfilment ?? "manual"}
            error={e.fulfilment}
          />
        </VStack>
        <HStack>
          <SubmitButton pendingLabel="Saving" size="lg">
            {submitLabel}
          </SubmitButton>
        </HStack>
      </VStack>
      <div className="max-xl:hidden xl:col-span-4">
        <div className="sticky top-28">
          <CarrierPreview
            name={live.name}
            slug={v.slug}
            logoUrl={logoUrl}
            lineType={live.line}
            price={live.price}
            days={live.days}
            delivery={live.delivery}
          />
        </div>
      </div>
    </div>
  )
}
