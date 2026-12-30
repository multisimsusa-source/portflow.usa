"use client"

import { useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput"
import { Icon } from "@astryxdesign/core/Icon"
import { InputGroup } from "@astryxdesign/core/InputGroup"
import { SelectableCard } from "@astryxdesign/core/SelectableCard"
import { SelectableCardGroup } from "@astryxdesign/core/SelectableCardGroup"
import { Text } from "@astryxdesign/core/Text"
import { TextArea } from "@astryxdesign/core/TextArea"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"
import { EyeIcon, EyeOffIcon } from "lucide-react"

/*
 * Form fields for server-action forms. Astryx inputs are controlled; these hold
 * their own value from `defaultValue` and submit under `name`, so a <form
 * action={...}> keeps working exactly as with native inputs. After a failed
 * action, pass the typed values back as `defaultValue` and give the form a
 * `key` that changes, or keep the field mounted (state survives).
 */

type InputType = "text" | "password" | "email" | "search" | "tel" | "url"
type InputMode = "none" | "text" | "tel" | "url" | "email" | "numeric" | "decimal" | "search"

export type TextFieldProps = {
  name: string
  label: string
  /** Shown under the label: what to type or why it is asked. */
  hint?: string
  /** Field-level problem from the server, shown in red under the input. */
  error?: string
  defaultValue?: string
  optional?: boolean
  multiline?: boolean
  rows?: number
  type?: InputType
  inputMode?: InputMode
  autoComplete?: string
  placeholder?: string
  /** Phone, account, PIN, money and code values: Roboto Mono, tabular. */
  mono?: boolean
  autoFocus?: boolean
  spellCheck?: boolean
  disabled?: boolean
  readOnly?: boolean
  /** A sign that stands before the value ("$"); seen, not read out (the label names the unit). */
  prefix?: string
  /** Fired with every change, for fields that drive a live summary. */
  onValueChange?: (value: string) => void
}

/** Label above, hint under the label, error under the input; submits under `name`. */
export function TextField({
  name,
  label,
  hint,
  error,
  defaultValue = "",
  optional,
  multiline,
  rows,
  type = "text",
  inputMode,
  autoComplete,
  placeholder,
  mono,
  autoFocus,
  spellCheck,
  disabled,
  readOnly,
  prefix,
  onValueChange,
}: TextFieldProps) {
  const [value, setValue] = useState(defaultValue)
  const [shown, setShown] = useState(false)
  const change = (v: string) => {
    setValue(v)
    onValueChange?.(v)
  }
  const status = error ? ({ type: "error", message: error } as const) : undefined
  if (multiline) {
    return (
      <TextArea
        label={label}
        description={hint}
        value={value}
        onChange={change}
        htmlName={name}
        status={status}
        isOptional={optional}
        isDisabled={disabled}
        isReadOnly={readOnly}
        placeholder={placeholder}
        rows={rows ?? 5}
      />
    )
  }
  if (type === "password") {
    // A show button joined to the field, so a long password can be checked before it is sent.
    return (
      <InputGroup label={label} description={hint} status={status} isOptional={optional} isDisabled={disabled}>
        {/* The group's label names the input; an empty inner label keeps the name "Password", not "Password Password". */}
        <TextInput
          label=""
          isLabelHidden
          value={value}
          onChange={change}
          htmlName={name}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete ?? "off"}
          placeholder={placeholder}
          isReadOnly={readOnly}
          hasAutoFocus={autoFocus}
          hasSpellCheck={false}
        />
        <Button
          label={shown ? "Hide password" : "Show password"}
          isIconOnly
          icon={<Icon icon={shown ? EyeOffIcon : EyeIcon} />}
          aria-pressed={shown}
          onClick={() => setShown((s) => !s)}
        />
      </InputGroup>
    )
  }
  return (
    <TextInput
      label={label}
      description={hint}
      value={value}
      onChange={change}
      htmlName={name}
      type={type}
      inputMode={inputMode}
      autoComplete={autoComplete ?? "off"}
      placeholder={placeholder}
      status={status}
      isOptional={optional}
      isDisabled={disabled}
      isReadOnly={readOnly}
      hasAutoFocus={autoFocus}
      hasSpellCheck={spellCheck}
      startIcon={
        prefix ? (
          <Text type="inherit" color="secondary" aria-hidden>
            {prefix}
          </Text>
        ) : undefined
      }
      containerClassName={mono ? "num-field" : undefined}
    />
  )
}

/** One tick box that submits "on" under `name` when ticked. */
export function CheckField({ name, label, hint, defaultChecked = false }: { name: string; label: string; hint?: string; defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked)
  return <CheckboxInput label={label} description={hint} value={checked} onChange={setChecked} htmlName={name} />
}

export type Choice = { value: string; label: string; description?: string; content?: React.ReactNode }

/**
 * A set of selectable cards: one choice (radio) or several (tick boxes).
 * Submits each chosen value under `name`.
 */
export function ChoiceCards({
  name,
  label,
  hint,
  error,
  choices,
  defaultValue,
  multiple,
  optional,
  columns,
  onValueChange,
}: {
  name: string
  label: string
  hint?: string
  error?: string
  choices: Choice[]
  /** Lay the cards out in equal columns from 640px (stacked on phones). */
  columns?: 2 | 3
  defaultValue?: string | string[]
  multiple?: boolean
  optional?: boolean
  onValueChange?: (value: string | string[]) => void
}) {
  // The group has no optional mark of its own, so "Optional" leads the description under the label.
  const description = optional ? (hint ? `Optional. ${hint}` : "Optional") : hint
  const [single, setSingle] = useState<string | null>(typeof defaultValue === "string" ? defaultValue : null)
  const [many, setMany] = useState<string[]>(Array.isArray(defaultValue) ? defaultValue : [])
  const cards = choices.map((c) => (
    <SelectableCard key={c.value} value={c.value} label={c.label} padding={3}>
      {c.content ?? (
        <VStack gap={0.5}>
          <Text weight="semibold" className="setup-choice">{c.label}</Text>
          {c.description && <Text type="supporting">{c.description}</Text>}
        </VStack>
      )}
    </SelectableCard>
  ))
  const controlClassName = columns ? (columns === 2 ? "grid gap-2 sm:grid-cols-2" : "grid gap-2 sm:grid-cols-3") : undefined
  const group = multiple ? (
    <SelectableCardGroup
      type="multiple"
      label={label}
      description={description}
      htmlName={name}
      controlClassName={controlClassName}
      value={many}
      onChange={(v: string[]) => {
        setMany(v)
        onValueChange?.(v)
      }}
    >
      {cards}
    </SelectableCardGroup>
  ) : (
    <SelectableCardGroup
      type="single"
      label={label}
      description={description}
      htmlName={name}
      controlClassName={controlClassName}
      value={single}
      onChange={(v: string) => {
        setSingle(v)
        onValueChange?.(v)
      }}
    >
      {cards}
    </SelectableCardGroup>
  )
  return (
    <VStack gap={1.5}>
      {group}
      {error && (
        <Text type="supporting" color="inherit" as="p" role="alert" className="text-danger-ink">
          {error}
        </Text>
      )}
    </VStack>
  )
}
