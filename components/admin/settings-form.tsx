"use client"

import { useActionState, useRef } from "react"
import { Grid } from "@astryxdesign/core/Grid"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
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
    <form ref={ref} action={formAction} noValidate className="max-w-2xl">
      <VStack gap={8} key={key}>
        {state.error && <FormAlert isFocusOnMount>{state.error}</FormAlert>}

        <VStack as="section" aria-labelledby="contact-heading" gap={4}>
          <VStack gap={1}>
            <Heading level={2} id="contact-heading">
              Contact details
            </Heading>
            <Text type="supporting" as="p">
              Shown on the website and in the dealer portal. Leave a field empty
              to hide it.
            </Text>
          </VStack>
          <Grid columns={{ minWidth: 280, max: 2 }} gap={5}>
            <TextField
              name="whatsapp_number"
              label="WhatsApp number"
              optional
              type="tel"
              mono
              hint="With country code, for example +1 312 555 0182"
              defaultValue={v.whatsapp_number}
              error={e.whatsapp_number}
            />
            <TextField
              name="contact_email"
              label="Contact email"
              optional
              type="email"
              hint="Shown in the footer and on the Contact page"
              defaultValue={v.contact_email}
              error={e.contact_email}
            />
          </Grid>
        </VStack>

        <VStack as="section" aria-labelledby="orders-heading" gap={4}>
          <Heading level={2} id="orders-heading">
            Orders
          </Heading>
          <Grid columns={{ minWidth: 280, max: 2 }} gap={5}>
            <TextField
              name="max_order_quantity"
              label="Maximum quantity per order"
              optional
              inputMode="numeric"
              mono
              hint={`Up to ${MAX_ORDER_QUANTITY.toLocaleString("en-US")} numbers per order. Leave empty for ${MAX_ORDER_QUANTITY.toLocaleString("en-US")}.`}
              defaultValue={v.max_order_quantity}
              error={e.max_order_quantity}
            />
            <TextField
              name="supplier_timeout_minutes"
              label="Supplier timeout (minutes)"
              inputMode="numeric"
              mono
              hint="Time before an automatic order moves to the queue"
              defaultValue={v.supplier_timeout_minutes}
              error={e.supplier_timeout_minutes}
            />
          </Grid>
        </VStack>

        <HStack>
          <SubmitButton pendingLabel="Saving">Save settings</SubmitButton>
        </HStack>
      </VStack>
    </form>
  )
}
