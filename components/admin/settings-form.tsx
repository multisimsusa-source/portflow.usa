"use client"

import { useActionState, useRef } from "react"
import { Grid } from "@astryxdesign/core/Grid"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { useResultKey } from "@/components/patterns/use-result-key"
import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { useFocusFirstError } from "@/components/patterns/confirm-form"
import { useDoneToast } from "@/components/patterns/notify"
import { SubmitButton } from "@/components/patterns/submit-button"
import type { ActionState } from "@/lib/actions/admin"
import { MAX_ORDER_QUANTITY } from "@/lib/limits"
import { saveSettings } from "@/lib/actions/admin"
import { SettingsSection } from "@/components/patterns/settings-section"

type Values = {
  whatsapp_number: string
  contact_email: string
  supplier_timeout_minutes: string
  max_order_quantity: string
}

export function SettingsForm({ values }: { values: Values }) {
  const [state, formAction] = useActionState(saveSettings, {} as ActionState)
  const key = useResultKey(state)
  const ref = useRef<HTMLFormElement>(null)
  useDoneToast(state)
  useFocusFirstError(ref, state)
  const e = state.fieldErrors ?? {}
  const v = (state.values as Values | undefined) ?? values
  return (
    <form ref={ref} action={formAction} noValidate>
      <VStack gap={6} key={key}>
        {state.error && <FormAlert isFocusOnMount>{state.error}</FormAlert>}

        <SettingsSection
          id="contact-heading"
          title="Contact details"
          description="Shown on the website and in the dealer portal. Leave a field empty to hide it."
        >
          <Grid columns={{ minWidth: 240, max: 2 }} gap={5}>
            <TextField
              name="whatsapp_number"
              label="WhatsApp number"
              optional
              type="tel"
              mono
              hint="With country code: +1 312 555 0182"
              defaultValue={v.whatsapp_number}
              error={e.whatsapp_number}
            />
            <TextField
              name="contact_email"
              label="Contact email"
              optional
              type="email"
              hint="Shown in the footer and Contact page"
              defaultValue={v.contact_email}
              error={e.contact_email}
            />
          </Grid>
        </SettingsSection>

        <SettingsSection
          id="orders-heading"
          title="Orders"
          layout="deck"
          description="Limits for every dealer order, and how long an order waits on the supplier before it joins the queue."
        >
          <Grid
            columns={{ minWidth: 240, max: 2 }}
            gap={5}
            className="setup-dials"
          >
            <TextField
              name="max_order_quantity"
              label="Maximum quantity per order"
              optional
              inputMode="numeric"
              mono
              hint={`1 to ${MAX_ORDER_QUANTITY.toLocaleString("en-US")}. Empty means ${MAX_ORDER_QUANTITY.toLocaleString("en-US")}`}
              defaultValue={v.max_order_quantity}
              error={e.max_order_quantity}
            />
            <TextField
              name="supplier_timeout_minutes"
              label="Supplier timeout (minutes)"
              inputMode="numeric"
              mono
              hint="Wait before an order goes to the queue"
              defaultValue={v.supplier_timeout_minutes}
              error={e.supplier_timeout_minutes}
            />
          </Grid>
          <HStack>
            <SubmitButton pendingLabel="Saving" size="lg">
              Save settings
            </SubmitButton>
          </HStack>
        </SettingsSection>
      </VStack>
    </form>
  )
}
