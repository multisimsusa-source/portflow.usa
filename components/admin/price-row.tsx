"use client"

import { useActionState, useState } from "react"
import { HStack } from "@astryxdesign/core/HStack"
import { TextInput } from "@astryxdesign/core/TextInput"
import { Text } from "@astryxdesign/core/Text"

import { SubmitButton } from "@/components/patterns/submit-button"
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
  const [price, setPrice] = useState(
    priceCents === null ? "" : centsToInput(priceCents)
  )
  const id = `price-${carrier.replace(/\W+/g, "-").toLowerCase()}`
  const problem = state.fieldErrors?.price ?? state.error
  return (
    <form action={formAction}>
      <HStack gap={2} align="center" wrap="wrap">
        <TextInput
          label={`${carrier} price for this dealer`}
          isLabelHidden
          value={price}
          onChange={setPrice}
          htmlName="price"
          inputMode="decimal"
          autoComplete="off"
          placeholder={centsToInput(defaultCents)}
          startIcon={
            <Text type="inherit" color="secondary">
              $
            </Text>
          }
          status={problem ? { type: "error", message: problem } : undefined}
          width={128}
          containerClassName="num-field"
        />
        <SubmitButton variant="secondary" pendingLabel="Saving">
          Save
        </SubmitButton>
        <Text
          id={`${id}-status`}
          role="status"
          size="sm"
          color="inherit"
          className="text-success-ink"
        >
          {problem ? "" : state.done}
        </Text>
      </HStack>
    </form>
  )
}
