"use client"

import { useState } from "react"
import { Heading } from "@astryxdesign/core/Heading"
import { SelectableCard } from "@astryxdesign/core/SelectableCard"
import { SelectableCardGroup } from "@astryxdesign/core/SelectableCardGroup"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

/*
 * Website form pieces. Fields come from components/patterns/fields; TextField is re-exported
 * here so older imports of "@/components/site/form-parts" keep resolving.
 */
export { TextField } from "@/components/patterns/fields"

/** One named group of fields in a website form: a fieldset with a quiet legend and optional note. */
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
    <fieldset className="min-w-0">
      <legend className="mb-5 w-full">
        <Heading level={3} className="text-lg font-semibold tracking-tight">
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
    <SelectableCardGroup
      type="multiple"
      label={legend}
      isLabelHidden={isLabelHidden}
      description={isLabelHidden ? undefined : "Optional"}
      htmlName="carriers"
      value={picked}
      onChange={(v: string[]) => setPicked(v)}
    >
      {carriers.map((carrier) => (
        <SelectableCard
          key={carrier}
          value={carrier}
          label={carrier}
          padding={3}
        >
          <Text weight="medium">{carrier}</Text>
        </SelectableCard>
      ))}
    </SelectableCardGroup>
  )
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
