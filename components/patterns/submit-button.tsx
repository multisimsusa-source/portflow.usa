"use client"

import { useFormStatus } from "react-dom"
import { Button } from "@astryxdesign/core/Button"

type Props = {
  children: string
  /** Shown while the action runs, for example "Saving". */
  pendingLabel?: string
  variant?: "primary" | "secondary" | "ghost" | "destructive"
  size?: "sm" | "md" | "lg"
  width?: string | number
  disabled?: boolean
  /** Why it can't be pressed yet ("Tick the lines to refund"); shown as its tooltip while disabled. */
  disabledReason?: string
  icon?: React.ReactNode
}

/**
 * A form's submit button: shows it is working, cannot be pressed twice, and stays focusable
 * (Astryx uses aria-disabled), so keyboard focus is never dropped while the action runs.
 */
export function SubmitButton({ children, pendingLabel, variant = "primary", size, width, disabled, disabledReason, icon }: Props) {
  const { pending } = useFormStatus()
  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      width={width}
      icon={icon}
      isLoading={pending}
      isDisabled={disabled}
      tooltip={disabled && disabledReason ? disabledReason : undefined}
      label={pending ? (pendingLabel ?? children) : children}
    />
  )
}
