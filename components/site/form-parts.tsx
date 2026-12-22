"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

type Common = { name: string; label: string; error?: string; hint?: string; defaultValue?: string; optional?: boolean }

/** Label above, hint and error below, wired for screen readers. */
export function TextField({
  name,
  label,
  error,
  hint,
  defaultValue,
  optional,
  multiline,
  ...input
}: Common & { multiline?: boolean } & Omit<React.ComponentProps<"input">, "name" | "defaultValue">) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined
  const shared = {
    id: name,
    name,
    defaultValue,
    "aria-invalid": !!error || undefined,
    "aria-describedby": describedBy,
    required: !optional,
  }
  return (
    <Field data-invalid={!!error || undefined}>
      <FieldLabel htmlFor={name}>
        {label}
        {optional && <span className="font-normal text-muted-foreground">(optional)</span>}
      </FieldLabel>
      {multiline ? <Textarea {...shared} rows={5} className="min-h-32" /> : <Input {...shared} {...input} />}
      {hint && <FieldDescription id={`${name}-hint`}>{hint}</FieldDescription>}
      <FieldError id={`${name}-error`}>{error}</FieldError>
    </Field>
  )
}

/** Carriers as tick boxes, so the owner gets names that match the catalogue. */
export function CarrierChoice({ carriers, selected, legend }: { carriers: string[]; selected?: string; legend: string }) {
  const picked = new Set((selected ?? "").split(", ").filter(Boolean))
  if (!carriers.length) return null
  return (
    <FieldSet>
      <FieldLegend variant="label">
        {legend} <span className="font-normal text-muted-foreground">(optional)</span>
      </FieldLegend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {carriers.map((carrier) => (
          <label
            key={carrier}
            className="flex min-h-(--control-h) cursor-pointer items-center gap-3 rounded-md border border-input bg-card px-3 text-sm font-medium transition-colors has-data-checked:border-primary has-data-checked:bg-primary/8 has-focus-visible:ring-3 has-focus-visible:ring-ring/25"
          >
            <Checkbox name="carriers" value={carrier} defaultChecked={picked.has(carrier)} />
            {carrier}
          </label>
        ))}
      </div>
    </FieldSet>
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
