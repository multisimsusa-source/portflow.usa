"use client"

import { useFormStatus } from "react-dom"
import { Button } from "@astryxdesign/core/Button"
import { Spinner } from "@astryxdesign/core/Spinner"

import { useLoadSignal } from "@/components/patterns/top-load-bar"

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
 * While pending, the spinner sits beside the pending label ("Placing order"), so sighted
 * people read what is happening, not just a spinner (Astryx's isLoading hides the words).
 */
export function SubmitButton({ children, pendingLabel, variant = "primary", size, width, disabled, disabledReason, icon }: Props) {
  const { pending } = useFormStatus()
  useLoadSignal(pending)
  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      width={width}
      icon={pending ? <Spinner size="sm" shade="inherit" aria-label="" /> : icon}
      isDisabled={disabled || pending}
      aria-busy={pending || undefined}
      tooltip={disabled && !pending && disabledReason ? disabledReason : undefined}
      label={pending ? (pendingLabel ?? children) : children}
    />
  )
}
