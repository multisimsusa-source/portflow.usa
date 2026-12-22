"use client"

import { ChoiceCards } from "@/components/patterns/fields"

/*
 * Website form pieces. Fields come from components/patterns/fields; TextField is re-exported
 * here so older imports of "@/components/site/form-parts" keep resolving.
 */
export { TextField } from "@/components/patterns/fields"

/** Carriers as tick cards submitted under "carriers", so the owner gets names that match the catalogue. */
export function CarrierChoice({ carriers, selected, legend }: { carriers: string[]; selected?: string; legend: string }) {
  if (!carriers.length) return null
  const picked = (selected ?? "").split(", ").filter(Boolean)
  return (
    <ChoiceCards
      name="carriers"
      label={legend}
      multiple
      optional
      defaultValue={picked}
      choices={carriers.map((carrier) => ({ value: carrier, label: carrier }))}
    />
  )
}

/** Hidden from people and assistive tech; bots that fill it are dropped quietly. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  )
}
