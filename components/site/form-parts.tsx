"use client"

import { useState } from "react"
import { CheckIcon } from "lucide-react"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { SelectableCard } from "@astryxdesign/core/SelectableCard"
import { SelectableCardGroup } from "@astryxdesign/core/SelectableCardGroup"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierMark, carrierSlug } from "@/components/patterns/carrier-mark"
import { FormAlert } from "@/components/patterns/form-alert"

/* Website form pieces. Fields themselves come from components/patterns/fields. */

/** One named group of fields in a website form: a fieldset with a large legend, an optional note, and a rail that lights as it is filled. */
export function FormGroup({
  legend,
  note,
  children,
}: {
  legend: string
  note?: string
  children: React.ReactNode
}) {
  return (
    <fieldset className="info-group min-w-0">
      <legend className="mb-6 w-full">
        <Heading level={3} className="heading-block">
          {legend}
        </Heading>
        {note && (
          <Text as="p" type="supporting" className="mt-1">
            {note}
          </Text>
        )}
      </legend>
      <VStack gap={5}>{children}</VStack>
    </fieldset>
  )
}

/**
 * Carriers as tick cards submitted under "carriers", so the owner gets names that match the catalogue.
 * Inside a FormGroup that already names it, pass `isLabelHidden` so the group label is read, not shown twice.
 */
export function CarrierChoice({
  carriers,
  selected,
  legend,
  isLabelHidden = false,
}: {
  carriers: string[]
  selected?: string
  legend: string
  isLabelHidden?: boolean
}) {
  const [picked, setPicked] = useState<string[]>(() =>
    (selected ?? "").split(", ").filter(Boolean)
  )
  if (!carriers.length) return null
  return (
    <>
      <SelectableCardGroup
        type="multiple"
        label={legend}
        isLabelHidden={isLabelHidden}
        description={isLabelHidden ? undefined : "Optional"}
        htmlName="carriers"
        controlClassName="info-carriers"
        value={picked}
        onChange={(v: string[]) => setPicked(v)}
      >
        {carriers.map((carrier, index) => (
          <SelectableCard key={carrier} value={carrier} label={carrier} padding={3} className="info-carrier" data-carrier={carrierSlug(carrier)}>
            <span className="info-carrier-face">
              <HStack as="span" aria-hidden hAlign="between" vAlign="start">
                <CarrierMark name={carrier} slug={carrierSlug(carrier)} logoUrl={null} index={index} className="max-sm:w-16" />
                <span className="info-tick">
                  <Icon icon={CheckIcon} size="sm" color="inherit" />
                </span>
              </HStack>
              <Text type="inherit" weight="bold">
                {carrier}
              </Text>
            </span>
          </SelectableCard>
        ))}
      </SelectableCardGroup>
      {/* Each picked carrier lets its own light into the slab. */}
      {carriers.map((carrier) => (
        <span key={carrier} aria-hidden data-carrier={carrierSlug(carrier)} data-on={picked.includes(carrier) || undefined} className="info-flood" />
      ))}
    </>
  )
}

/**
 * The message above a website form after a failed send: what went wrong with the whole
 * submission, or how many fields need fixing when the problems are field by field.
 */
export function FormProblem({ state }: { state: { error?: string; fieldErrors?: Record<string, string> } }) {
  const count = Object.keys(state.fieldErrors ?? {}).length
  const message = state.error ?? (count === 1 ? "Check the field marked below." : count > 1 ? `Check the ${count} fields marked below.` : null)
  if (!message) return null
  // Field problems send focus to the first marked field (useErrorFocus); a failed send focuses the message.
  return <FormAlert isFocusOnMount={!count}>{message}</FormAlert>
}

/** Hidden from people and assistive tech; bots that fill it are dropped quietly. */
export function Honeypot() {
  return (
    <div
      aria-hidden
      className="absolute -left-[9999px] h-px w-px overflow-hidden"
    >
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  )
}
