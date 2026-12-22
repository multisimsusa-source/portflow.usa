"use client"

import { useActionState } from "react"
import { Grid } from "@astryxdesign/core/Grid"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { useResultKey } from "@/components/patterns/use-result-key"
import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import type { ActionState } from "@/lib/actions/admin"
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
  const e = state.fieldErrors ?? {}
  const v = (state.values as Values | undefined) ?? values
  return (
    <form action={formAction} noValidate className="max-w-2xl">
      <VStack gap={8} key={key}>
        {state.error && <FormAlert>{state.error}</FormAlert>}
        {state.done && <FormAlert tone="success">{state.done}</FormAlert>}

        <fieldset>
          <legend className="mb-1">
            <Heading level={2}>Contact details</Heading>
          </legend>
          <VStack gap={4}>
            <Text type="supporting" as="p">
              Shown on the website and in the dealer portal. Empty hides them.
            </Text>
            <Grid columns={{ minWidth: 280, max: 2 }} gap={5}>
              <TextField
                name="whatsapp_number"
                label="WhatsApp number"
                optional
                type="tel"
                mono
                hint="With country code, for example +1 312 555 0182."
                defaultValue={v.whatsapp_number}
                error={e.whatsapp_number}
              />
              <TextField
                name="contact_email"
                label="Contact email"
                optional
                type="email"
                defaultValue={v.contact_email}
                error={e.contact_email}
              />
            </Grid>
          </VStack>
        </fieldset>

        <fieldset>
          <legend className="mb-4">
            <Heading level={2}>Orders</Heading>
          </legend>
          <VStack gap={4}>
            <Grid columns={{ minWidth: 280, max: 2 }} gap={5}>
              <TextField
                name="max_order_quantity"
                label="Most numbers in one order"
                optional
                inputMode="numeric"
                mono
                hint="Empty means no limit."
                defaultValue={v.max_order_quantity}
                error={e.max_order_quantity}
              />
              <TextField
                name="supplier_timeout_minutes"
                label="Supplier wait (minutes)"
                inputMode="numeric"
                mono
                hint="How long a supplier order may run before it moves to your team's queue."
                defaultValue={v.supplier_timeout_minutes}
                error={e.supplier_timeout_minutes}
              />
            </Grid>
          </VStack>
        </fieldset>

        <HStack>
          <SubmitButton pendingLabel="Saving">Save settings</SubmitButton>
        </HStack>
      </VStack>
    </form>
  )
}
